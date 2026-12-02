import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  RequestStatus,
  RentalRequest,
  formatAriary,
  formatDate,
  requestStatusClass,
} from '../shared/admin.models';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-admin-demandes',
  styleUrl: './admin-demandes.css',
  templateUrl: './admin-demandes.html',
})
export class AdminDemandes {
  private readonly fb = inject(FormBuilder);

  protected readonly statuses: RequestStatus[] = ['En attente', 'Approuvée', 'Refusée'];
  protected readonly formatAriary = formatAriary;
  protected readonly formatDate = formatDate;
  protected readonly statusClass = requestStatusClass;

  protected readonly requests = signal<RentalRequest[]>([
    {
      id: 1,
      reference: 'AUR-2026-041',
      client: 'Andry Rakoto',
      phone: '+261 34 12 345 67',
      email: 'andry.rakoto@exemple.mg',
      vehicle: 'Porsche 718 Cayman',
      dailyRate: 450000,
      start: '2026-12-12',
      end: '2026-12-15',
      days: 3,
      place: 'Antananarivo — Ivato',
      total: 1350000,
      status: 'En attente',
      note: '',
    },
    {
      id: 2,
      reference: 'AUR-2026-040',
      client: 'Miora Rasoa',
      phone: '+261 32 45 678 90',
      email: 'miora.rasoa@exemple.mg',
      vehicle: 'Électrique Fastback',
      dailyRate: 400000,
      start: '2026-12-14',
      end: '2026-12-16',
      days: 2,
      place: 'Antananarivo — Centre-ville',
      total: 800000,
      status: 'En attente',
      note: '',
    },
    {
      id: 3,
      reference: 'AUR-2026-038',
      client: 'Andry Rakoto',
      phone: '+261 34 12 345 67',
      email: 'andry.rakoto@exemple.mg',
      vehicle: '4x4 Tout-terrain',
      dailyRate: 380000,
      start: '2026-12-20',
      end: '2026-12-24',
      days: 4,
      place: 'Antananarivo — Centre-ville',
      total: 1520000,
      status: 'Approuvée',
      note: 'Client fidèle — vérifier le permis avant remise des clés.',
    },
    {
      id: 4,
      reference: 'AUR-2026-036',
      client: 'Hery Rabe',
      phone: '+261 33 98 765 43',
      email: 'hery.rabe@exemple.mg',
      vehicle: 'Berline Sport',
      dailyRate: 350000,
      start: '2026-12-03',
      end: '2026-12-05',
      days: 2,
      place: 'Antananarivo — Ivato',
      total: 700000,
      status: 'Approuvée',
      note: '',
    },
  ]);

  protected readonly search = signal('');
  protected readonly vehicleFilter = signal('Tous');
  protected readonly statusFilter = signal('Tous');

  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly selected = signal<RentalRequest | null>(null);
  protected readonly detailNote = signal('');

  protected readonly form = this.fb.nonNullable.group({
    client: ['', Validators.required],
    phone: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    vehicle: ['Porsche 718 Cayman', Validators.required],
    dailyRate: [450000, [Validators.required, Validators.min(1)]],
    start: ['', Validators.required],
    end: ['', Validators.required],
    place: ['Antananarivo — Ivato', Validators.required],
    status: ['En attente' as RequestStatus, Validators.required],
    note: [''],
  });

  protected readonly vehicleOptions = computed(() => {
    return Array.from(new Set(this.requests().map((request) => request.vehicle)));
  });

  protected readonly filteredRequests = computed(() => {
    const query = this.search().trim().toLowerCase();
    const vehicle = this.vehicleFilter();
    const status = this.statusFilter();

    return this.requests().filter((request) => {
      const matchesQuery =
        !query ||
        request.reference.toLowerCase().includes(query) ||
        request.client.toLowerCase().includes(query);
      const matchesVehicle = vehicle === 'Tous' || request.vehicle === vehicle;
      const matchesStatus = status === 'Tous' || request.status === status;
      return matchesQuery && matchesVehicle && matchesStatus;
    });
  });

  protected readonly kpis = computed(() => {
    const list = this.requests();
    return {
      all: list.length,
      waiting: list.filter((request) => request.status === 'En attente').length,
      approved: list.filter((request) => request.status === 'Approuvée').length,
      refused: list.filter((request) => request.status === 'Refusée').length,
    };
  });

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected onVehicleChange(event: Event): void {
    this.vehicleFilter.set((event.target as HTMLSelectElement).value);
  }

  protected onStatusChange(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }

  protected resetFilters(): void {
    this.search.set('');
    this.vehicleFilter.set('Tous');
    this.statusFilter.set('Tous');
  }

  protected openAddForm(): void {
    this.editingId.set(null);
    this.form.reset({
      client: '',
      phone: '',
      email: '',
      vehicle: this.requests()[0]?.vehicle ?? 'Porsche 718 Cayman',
      dailyRate: 450000,
      start: '',
      end: '',
      place: 'Antananarivo — Ivato',
      status: 'En attente',
      note: '',
    });
    this.formOpen.set(true);
  }

  protected openEditForm(request: RentalRequest): void {
    this.editingId.set(request.id);
    this.form.setValue({
      client: request.client,
      phone: request.phone,
      email: request.email,
      vehicle: request.vehicle,
      dailyRate: request.dailyRate,
      start: request.start,
      end: request.end,
      place: request.place,
      status: request.status,
      note: request.note,
    });
    this.formOpen.set(true);
  }

  protected closeForm(): void {
    this.formOpen.set(false);
    this.editingId.set(null);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const days = this.computeDays(value.start, value.end);
    const total = value.dailyRate * days;
    const id = this.editingId();

    if (id !== null) {
      this.requests.update((list) =>
        list.map((request) =>
          request.id === id ? { ...request, ...value, days, total } : request,
        ),
      );
    } else {
      const nextId = Math.max(0, ...this.requests().map((request) => request.id)) + 1;
      this.requests.update((list) => [
        { id: nextId, reference: this.nextReference(), ...value, days, total },
        ...list,
      ]);
    }

    this.closeForm();
  }

  protected openDetail(request: RentalRequest): void {
    this.selected.set(request);
    this.detailNote.set(request.note);
  }

  protected closeDetail(): void {
    this.selected.set(null);
  }

  protected saveNote(): void {
    const current = this.selected();
    if (!current) return;
    this.requests.update((list) =>
      list.map((request) =>
        request.id === current.id ? { ...request, note: this.detailNote() } : request,
      ),
    );
  }

  protected approve(): void {
    this.updateSelectedStatus('Approuvée');
  }

  protected refuse(): void {
    this.updateSelectedStatus('Refusée');
  }

  protected deleteRequest(request: RentalRequest): void {
    const confirmed = confirm(`Supprimer la demande ${request.reference} ?`);
    if (!confirmed) return;
    this.requests.update((list) => list.filter((item) => item.id !== request.id));
    if (this.selected()?.id === request.id) {
      this.selected.set(null);
    }
  }

  private updateSelectedStatus(status: RequestStatus): void {
    const current = this.selected();
    if (!current) return;
    this.requests.update((list) =>
      list.map((request) =>
        request.id === current.id ? { ...request, status, note: this.detailNote() } : request,
      ),
    );
    this.selected.set(null);
  }

  private computeDays(start: string, end: string): number {
    const startDate = new Date(`${start}T00:00:00`).getTime();
    const endDate = new Date(`${end}T00:00:00`).getTime();
    if (Number.isNaN(startDate) || Number.isNaN(endDate) || endDate <= startDate) {
      return 1;
    }
    return Math.ceil((endDate - startDate) / 86400000);
  }

  private nextReference(): string {
    const numbers = this.requests()
      .map((request) => Number(request.reference.split('-').pop()))
      .filter((value) => !Number.isNaN(value));
    const next = Math.max(0, ...numbers) + 1;
    return `AUR-2026-${String(next).padStart(3, '0')}`;
  }
}

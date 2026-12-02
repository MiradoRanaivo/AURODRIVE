import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClientRecord, ClientStatus, clientStatusClass, formatDate } from '../shared/admin.models';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-admin-clients',
  styleUrl: './admin-clients.css',
  templateUrl: './admin-clients.html',
})
export class AdminClients {
  private readonly fb = inject(FormBuilder);

  protected readonly statuses: ClientStatus[] = ['Actif', 'Inactif'];
  protected readonly cities = [
    'Antananarivo',
    'Toamasina',
    'Antsirabe',
    'Nosy Be',
    'Mahajanga',
    'Fianarantsoa',
  ];
  protected readonly formatDate = formatDate;
  protected readonly statusClass = clientStatusClass;

  protected readonly clients = signal<ClientRecord[]>([
    {
      id: 1,
      reference: 'CLI-2026-042',
      name: 'Lova Andriana',
      email: 'lova.andriana@exemple.mg',
      phone: '+261 34 55 123 45',
      city: 'Antananarivo',
      rentals: 3,
      since: '2026-11-29',
      status: 'Actif',
    },
    {
      id: 2,
      reference: 'CLI-2026-041',
      name: 'Andry Rakoto',
      email: 'andry.rakoto@exemple.mg',
      phone: '+261 34 12 345 67',
      city: 'Antananarivo',
      rentals: 7,
      since: '2024-06-14',
      status: 'Actif',
    },
    {
      id: 3,
      reference: 'CLI-2026-039',
      name: 'Miora Rasoa',
      email: 'miora.rasoa@exemple.mg',
      phone: '+261 32 45 678 90',
      city: 'Toamasina',
      rentals: 4,
      since: '2025-02-03',
      status: 'Actif',
    },
    {
      id: 4,
      reference: 'CLI-2026-036',
      name: 'Hery Rabe',
      email: 'hery.rabe@exemple.mg',
      phone: '+261 33 98 765 43',
      city: 'Antsirabe',
      rentals: 2,
      since: '2025-09-21',
      status: 'Actif',
    },
    {
      id: 5,
      reference: 'CLI-2026-031',
      name: 'Fanja Razafindrakoto',
      email: 'fanja.raza@exemple.mg',
      phone: '+261 38 14 258 96',
      city: 'Nosy Be',
      rentals: 1,
      since: '2025-12-10',
      status: 'Inactif',
    },
    {
      id: 6,
      reference: 'CLI-2026-028',
      name: 'Tojo Ramanana',
      email: 'tojo.ramanana@exemple.mg',
      phone: '+261 37 66 741 20',
      city: 'Mahajanga',
      rentals: 5,
      since: '2024-11-05',
      status: 'Actif',
    },
  ]);

  protected readonly search = signal('');
  protected readonly cityFilter = signal('Toutes');
  protected readonly statusFilter = signal('Tous');

  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<number | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    city: ['Antananarivo', Validators.required],
    rentals: [0, [Validators.required, Validators.min(0)]],
    since: ['', Validators.required],
    status: ['Actif' as ClientStatus, Validators.required],
  });

  protected readonly filteredClients = computed(() => {
    const query = this.search().trim().toLowerCase();
    const city = this.cityFilter();
    const status = this.statusFilter();

    return this.clients().filter((client) => {
      const matchesQuery =
        !query ||
        client.name.toLowerCase().includes(query) ||
        client.email.toLowerCase().includes(query) ||
        client.reference.toLowerCase().includes(query);
      const matchesCity = city === 'Toutes' || client.city === city;
      const matchesStatus = status === 'Tous' || client.status === status;
      return matchesQuery && matchesCity && matchesStatus;
    });
  });

  protected readonly kpis = computed(() => {
    const list = this.clients();
    return {
      total: list.length,
      active: list.filter((client) => client.status === 'Actif').length,
      inactive: list.filter((client) => client.status === 'Inactif').length,
      rentals: list.reduce((sum, client) => sum + client.rentals, 0),
    };
  });

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected onCityChange(event: Event): void {
    this.cityFilter.set((event.target as HTMLSelectElement).value);
  }

  protected onStatusChange(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }

  protected resetFilters(): void {
    this.search.set('');
    this.cityFilter.set('Toutes');
    this.statusFilter.set('Tous');
  }

  protected openAddForm(): void {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      email: '',
      phone: '',
      city: 'Antananarivo',
      rentals: 0,
      since: new Date().toISOString().slice(0, 10),
      status: 'Actif',
    });
    this.formOpen.set(true);
  }

  protected openEditForm(client: ClientRecord): void {
    this.editingId.set(client.id);
    this.form.setValue({
      name: client.name,
      email: client.email,
      phone: client.phone,
      city: client.city,
      rentals: client.rentals,
      since: client.since,
      status: client.status,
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
    const id = this.editingId();

    if (id !== null) {
      this.clients.update((list) =>
        list.map((client) => (client.id === id ? { ...client, ...value } : client)),
      );
    } else {
      const nextId = Math.max(0, ...this.clients().map((client) => client.id)) + 1;
      this.clients.update((list) => [
        { id: nextId, reference: this.nextReference(), ...value },
        ...list,
      ]);
    }

    this.closeForm();
  }

  protected deleteClient(client: ClientRecord): void {
    const confirmed = confirm(`Supprimer définitivement le client « ${client.name} » ?`);
    if (!confirmed) return;
    this.clients.update((list) => list.filter((item) => item.id !== client.id));
  }

  private nextReference(): string {
    const numbers = this.clients()
      .map((client) => Number(client.reference.split('-').pop()))
      .filter((value) => !Number.isNaN(value));
    const next = Math.max(0, ...numbers) + 1;
    return `CLI-2026-${String(next).padStart(3, '0')}`;
  }
}

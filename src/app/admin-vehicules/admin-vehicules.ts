import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  VEHICLE_CATEGORIES,
  Vehicle,
  VehicleStatus,
  formatAriary,
  vehicleStatusClass,
} from '../shared/admin.models';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-admin-vehicules',
  styleUrl: './admin-vehicules.css',
  templateUrl: './admin-vehicules.html',
})
export class AdminVehicules {
  private readonly fb = inject(FormBuilder);

  protected readonly categories = VEHICLE_CATEGORIES;
  protected readonly vehicleStatuses: VehicleStatus[] = ['Disponible', 'Loué', 'Maintenance'];
  protected readonly formatAriary = formatAriary;
  protected readonly statusClass = vehicleStatusClass;

  protected readonly vehicles = signal<Vehicle[]>([
    {
      id: 1,
      brand: 'Porsche',
      name: 'Porsche 718 Cayman',
      category: 'Sportive',
      price: 450000,
      seats: 2,
      status: 'Disponible',
    },
    {
      id: 2,
      brand: 'AURODRIVE Select',
      name: 'Électrique Fastback',
      category: 'Électrique',
      price: 400000,
      seats: 5,
      status: 'Disponible',
    },
    {
      id: 3,
      brand: 'AURODRIVE Select',
      name: 'Berline Sport',
      category: 'Berline',
      price: 350000,
      seats: 5,
      status: 'Loué',
    },
    {
      id: 4,
      brand: 'AURODRIVE Select',
      name: 'Compacte Sport',
      category: 'Compacte',
      price: 250000,
      seats: 4,
      status: 'Disponible',
    },
    {
      id: 5,
      brand: 'AURODRIVE Select',
      name: 'Berline Exécutive',
      category: 'Berline',
      price: 320000,
      seats: 5,
      status: 'Maintenance',
    },
    {
      id: 6,
      brand: 'AURODRIVE Select',
      name: '4x4 Tout-terrain',
      category: '4x4',
      price: 380000,
      seats: 5,
      status: 'Disponible',
    },
  ]);

  protected readonly search = signal('');
  protected readonly categoryFilter = signal('Toutes');
  protected readonly statusFilter = signal('Tous');

  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<number | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    brand: ['', Validators.required],
    name: ['', Validators.required],
    category: ['Sportive', Validators.required],
    price: [300000, [Validators.required, Validators.min(1)]],
    seats: [5, [Validators.required, Validators.min(2), Validators.max(9)]],
    status: ['Disponible' as VehicleStatus, Validators.required],
  });

  protected readonly filteredVehicles = computed(() => {
    const query = this.search().trim().toLowerCase();
    const category = this.categoryFilter();
    const status = this.statusFilter();

    return this.vehicles().filter((vehicle) => {
      const matchesQuery =
        !query ||
        vehicle.name.toLowerCase().includes(query) ||
        vehicle.brand.toLowerCase().includes(query);
      const matchesCategory = category === 'Toutes' || vehicle.category === category;
      const matchesStatus = status === 'Tous' || vehicle.status === status;
      return matchesQuery && matchesCategory && matchesStatus;
    });
  });

  protected readonly kpis = computed(() => {
    const list = this.vehicles();
    return {
      total: list.length,
      available: list.filter((vehicle) => vehicle.status === 'Disponible').length,
      rented: list.filter((vehicle) => vehicle.status === 'Loué').length,
      maintenance: list.filter((vehicle) => vehicle.status === 'Maintenance').length,
    };
  });

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected onCategoryChange(event: Event): void {
    this.categoryFilter.set((event.target as HTMLSelectElement).value);
  }

  protected onStatusChange(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }

  protected resetFilters(): void {
    this.search.set('');
    this.categoryFilter.set('Toutes');
    this.statusFilter.set('Tous');
  }

  protected openAddForm(): void {
    this.editingId.set(null);
    this.form.reset({
      brand: '',
      name: '',
      category: 'Sportive',
      price: 300000,
      seats: 5,
      status: 'Disponible',
    });
    this.formOpen.set(true);
  }

  protected openEditForm(vehicle: Vehicle): void {
    this.editingId.set(vehicle.id);
    this.form.setValue({
      brand: vehicle.brand,
      name: vehicle.name,
      category: vehicle.category,
      price: vehicle.price,
      seats: vehicle.seats,
      status: vehicle.status,
    });
    this.formOpen.set(true);
    this.scrollToForm();
  }

  protected closeForm(): void {
    this.formOpen.set(false);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const id = this.editingId();

    if (id !== null) {
      this.vehicles.update((list) =>
        list.map((vehicle) => (vehicle.id === id ? { ...vehicle, ...value } : vehicle)),
      );
    } else {
      const nextId = Math.max(0, ...this.vehicles().map((vehicle) => vehicle.id)) + 1;
      this.vehicles.update((list) => [{ id: nextId, ...value }, ...list]);
    }

    this.formOpen.set(false);
    this.editingId.set(null);
  }

  protected deleteVehicle(vehicle: Vehicle): void {
    const confirmed = confirm(`Supprimer définitivement « ${vehicle.name} » de la flotte ?`);
    if (!confirmed) return;
    this.vehicles.update((list) => list.filter((item) => item.id !== vehicle.id));
  }

  private scrollToForm(): void {
    setTimeout(() => {
      document
        .getElementById('vehicle-form-panel')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}

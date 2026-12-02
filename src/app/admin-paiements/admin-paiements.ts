import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  PAYMENT_METHODS,
  Payment,
  PaymentMethod,
  PaymentStatus,
  formatAriary,
  formatDate,
  paymentStatusClass,
} from '../shared/admin.models';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-admin-paiements',
  styleUrl: './admin-paiements.css',
  templateUrl: './admin-paiements.html',
})
export class AdminPaiements {
  private readonly fb = inject(FormBuilder);

  protected readonly methods = PAYMENT_METHODS;
  protected readonly statuses: PaymentStatus[] = ['En attente', 'Confirmé', 'Remboursé'];
  protected readonly formatAriary = formatAriary;
  protected readonly formatDate = formatDate;
  protected readonly statusClass = paymentStatusClass;

  protected readonly payments = signal<Payment[]>([
    {
      id: 1,
      reference: 'PAY-2026-089',
      client: 'Hery Rabe',
      requestRef: 'AUR-2026-036',
      amount: 700000,
      method: 'MVola',
      date: '2026-12-01',
      status: 'Confirmé',
    },
    {
      id: 2,
      reference: 'PAY-2026-088',
      client: 'Andry Rakoto',
      requestRef: 'AUR-2026-038',
      amount: 760000,
      method: 'Virement',
      date: '2026-11-30',
      status: 'Confirmé',
    },
    {
      id: 3,
      reference: 'PAY-2026-087',
      client: 'Miora Rasoa',
      requestRef: 'AUR-2026-040',
      amount: 400000,
      method: 'Orange Money',
      date: '2026-11-29',
      status: 'En attente',
    },
    {
      id: 4,
      reference: 'PAY-2026-083',
      client: 'Tojo Ramanana',
      requestRef: 'AUR-2026-032',
      amount: 950000,
      method: 'Carte bancaire',
      date: '2026-11-24',
      status: 'Remboursé',
    },
    {
      id: 5,
      reference: 'PAY-2026-081',
      client: 'Lova Andriana',
      requestRef: 'AUR-2026-030',
      amount: 350000,
      method: 'Espèces',
      date: '2026-11-20',
      status: 'Confirmé',
    },
  ]);

  protected readonly search = signal('');
  protected readonly methodFilter = signal('Toutes');
  protected readonly statusFilter = signal('Tous');

  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<number | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    client: ['', Validators.required],
    requestRef: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(1)]],
    method: ['MVola' as PaymentMethod, Validators.required],
    date: ['', Validators.required],
    status: ['En attente' as PaymentStatus, Validators.required],
  });

  protected readonly filteredPayments = computed(() => {
    const query = this.search().trim().toLowerCase();
    const method = this.methodFilter();
    const status = this.statusFilter();

    return this.payments().filter((payment) => {
      const matchesQuery =
        !query ||
        payment.client.toLowerCase().includes(query) ||
        payment.reference.toLowerCase().includes(query) ||
        payment.requestRef.toLowerCase().includes(query);
      const matchesMethod = method === 'Toutes' || payment.method === method;
      const matchesStatus = status === 'Tous' || payment.status === status;
      return matchesQuery && matchesMethod && matchesStatus;
    });
  });

  protected readonly kpis = computed(() => {
    const list = this.payments();
    return {
      received: list
        .filter((payment) => payment.status === 'Confirmé')
        .reduce((sum, payment) => sum + payment.amount, 0),
      pendingCount: list.filter((payment) => payment.status === 'En attente').length,
      pendingAmount: list
        .filter((payment) => payment.status === 'En attente')
        .reduce((sum, payment) => sum + payment.amount, 0),
      refundedCount: list.filter((payment) => payment.status === 'Remboursé').length,
    };
  });

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected onMethodChange(event: Event): void {
    this.methodFilter.set((event.target as HTMLSelectElement).value);
  }

  protected onStatusChange(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }

  protected resetFilters(): void {
    this.search.set('');
    this.methodFilter.set('Toutes');
    this.statusFilter.set('Tous');
  }

  protected openAddForm(): void {
    this.editingId.set(null);
    this.form.reset({
      client: '',
      requestRef: '',
      amount: 0,
      method: 'MVola',
      date: new Date().toISOString().slice(0, 10),
      status: 'En attente',
    });
    this.formOpen.set(true);
  }

  protected openEditForm(payment: Payment): void {
    this.editingId.set(payment.id);
    this.form.setValue({
      client: payment.client,
      requestRef: payment.requestRef,
      amount: payment.amount,
      method: payment.method,
      date: payment.date,
      status: payment.status,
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
      this.payments.update((list) =>
        list.map((payment) => (payment.id === id ? { ...payment, ...value } : payment)),
      );
    } else {
      const nextId = Math.max(0, ...this.payments().map((payment) => payment.id)) + 1;
      this.payments.update((list) => [
        { id: nextId, reference: this.nextReference(), ...value },
        ...list,
      ]);
    }

    this.closeForm();
  }

  protected deletePayment(payment: Payment): void {
    const confirmed = confirm(`Supprimer le paiement ${payment.reference} ?`);
    if (!confirmed) return;
    this.payments.update((list) => list.filter((item) => item.id !== payment.id));
  }

  private nextReference(): string {
    const numbers = this.payments()
      .map((payment) => Number(payment.reference.split('-').pop()))
      .filter((value) => !Number.isNaN(value));
    const next = Math.max(0, ...numbers) + 1;
    return `PAY-2026-${String(next).padStart(3, '0')}`;
  }
}

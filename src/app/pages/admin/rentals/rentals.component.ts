import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Rental } from '../../../core/models';
import { Store } from '../../../core/store';
import { fmtAr, fmtDate, today } from '../../../core/utils';
import { Badge, PageHead, Pager } from '../../../shared/ui';

const TABS = ['Toutes', 'À venir', 'En cours', 'Terminées', 'En retard', 'Annulées'] as const;

@Component({
  selector: 'app-admin-rentals',
  imports: [FormsModule, RouterLink, Badge, PageHead, Pager],
  templateUrl: './rentals.component.html',
  styleUrl: './rentals.component.scss',
})
export class AdminRentals {
  store = inject(Store); fmt = fmtAr; d = fmtDate; tabs = TABS; tab = signal<(typeof TABS)[number]>('Toutes'); page = signal(1); q = signal('');
  private base = computed(() => this.store.rentals().filter(r => r.status !== 'En attente' && r.status !== 'Refusée').sort((a, b) => b.start.localeCompare(a.start)));
  private match(t: string, r: Rental) {
    return t === 'Toutes' || (t === 'À venir' && r.status === 'Approuvée' && r.start >= today()) || (t === 'En cours' && r.status === 'En cours') || (t === 'Terminées' && r.status === 'Terminée') ||
      (t === 'En retard' && this.store.isLate(r)) || (t === 'Annulées' && r.status === 'Annulée');
  }
  count = (t: string) => this.base().filter(r => this.match(t, r)).length;
  list = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.base().filter(r => this.match(this.tab(), r) && (!q || `${r.ref} ${this.store.userName(r.userId)} ${this.store.vehicleName(r.vehicleId)}`.toLowerCase().includes(q)));
  });
  paged = computed(() => this.list().slice((this.page() - 1) * 8, this.page() * 8));
}

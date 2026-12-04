import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '../../../core/store';
import { fmtDate, initials, today, addDays } from '../../../core/utils';
import { Badge, PageHead, Pager, StatCard } from '../../../shared/ui';

@Component({
  selector: 'app-admin-clients',
  imports: [FormsModule, RouterLink, Badge, StatCard, PageHead, Pager],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.scss',
})
export class AdminClients {
  private store = inject(Store); d = fmtDate; ini = initials; q = signal(''); st = signal(''); page = signal(1);
  all = computed(() => this.store.clients());
  fresh = computed(() => this.all().filter(c => c.createdAt.slice(0, 10) >= addDays(today(), -30)).length);
  renters = computed(() => new Set(this.store.rentals().filter(r => ['En cours', 'Terminée'].includes(r.status)).map(r => r.userId)).size);
  n = (id: string) => this.store.rentals().filter(r => r.userId === id && r.status !== 'En attente' && r.status !== 'Refusée' && r.status !== 'Annulée').length;
  list = computed(() => { const q = this.q().trim().toLowerCase();
    return this.all().filter(c => (!q || `${c.firstName} ${c.lastName} ${c.email} ${c.phone}`.toLowerCase().includes(q)) && (!this.st() || (this.st() === 'a') === c.active)); });
  paged = computed(() => this.list().slice((this.page() - 1) * 8, this.page() * 8));
}

import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Store } from '../../../core/store';
import { fmtAr, fmtDate } from '../../../core/utils';
import { Badge, PageHead, Pager, StatCard } from '../../../shared/ui';

@Component({
  selector: 'app-admin-requests',
  imports: [FormsModule, RouterLink, Badge, StatCard, PageHead, Pager],
  templateUrl: './requests.component.html',
  styleUrl: './requests.component.scss',
})
export class AdminRequests {
  store = inject(Store); fmt = fmtAr; d = fmtDate; statuses = ['En attente', 'Approuvée', 'Refusée', 'En cours', 'Terminée', 'Annulée'];
  q = signal(inject(ActivatedRoute).snapshot.queryParamMap.get('q') ?? ''); veh = signal(''); st = signal(''); from = signal(''); page = signal(1);
  all = computed(() => [...this.store.rentals()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  c = (s: string) => this.all().filter(r => r.status === s).length;
  list = computed(() => { const q = this.q().trim().toLowerCase();
    return this.all().filter(r => (!q || r.ref.toLowerCase().includes(q) || this.store.userName(r.userId).toLowerCase().includes(q)) && (!this.veh() || r.vehicleId === this.veh()) && (!this.st() || r.status === this.st()) && (!this.from() || r.start >= this.from())); });
  paged = computed(() => this.list().slice((this.page() - 1) * 8, this.page() * 8));
  reset() { this.q.set(''); this.veh.set(''); this.st.set(''); this.from.set(''); this.page.set(1); }
}

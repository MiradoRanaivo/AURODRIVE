import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Analytics } from '../../../core/analytics';
import { Store } from '../../../core/store';
import { fmtAr, today } from '../../../core/utils';
import { AreaChart, BarChart, PageHead, StatCard } from '../../../shared/ui';

@Component({
  selector: 'app-admin-reports',
  imports: [FormsModule, AreaChart, BarChart, PageHead, StatCard],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss',
})
export class AdminReports {
  an = inject(Analytics); private store = inject(Store); fmt = fmtAr; months = signal(6);
  num = (n: number) => String(n); pct = (n: number) => n + ' %';
  data = computed(() => { this.store.rentals(); this.store.payments(); return this.an.monthly(this.months()); });
  rev = computed(() => this.data().map(m => ({ label: m.label, value: m.revenue })));
  rentals = computed(() => this.data().map(m => ({ label: m.label, value: m.rentals })));
  occ = computed(() => this.data().map(m => ({ label: m.label, value: m.occupancy })));
  clients = computed(() => this.data().map(m => ({ label: m.label, value: m.newClients })));
  totalRev = computed(() => this.data().reduce((s, m) => s + m.revenue, 0));
  newClients = computed(() => this.data().reduce((s, m) => s + m.newClients, 0));
  rank = computed(() => { this.store.rentals(); return this.an.vehicleRanking(); });
  best = computed(() => [...this.rank()].sort((a, b) => b.revenue - a.revenue).slice(0, 5));
  worst = computed(() => [...this.rank()].sort((a, b) => a.count - b.count).slice(0, 4));
  maxRev = computed(() => Math.max(1, ...this.best().map(b => b.revenue)));
  pdf() { window.print(); }
  csv() {
    const rows = [['Mois', 'Revenus (Ar)', 'Locations', 'Occupation (%)', 'Nouveaux clients'], ...this.data().map(m => [m.label, m.revenue, m.rentals, m.occupancy, m.newClients])];
    const blob = new Blob(['\ufeff' + rows.map(r => r.join(';')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `aurodrive-rapport-${today()}.csv`; a.click(); URL.revokeObjectURL(a.href);
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Analytics } from '../../core/analytics';
import { Store } from '../../core/store';
import { fmtAr, today } from '../../core/utils';
import { AreaChart, BarChart, PageHead, StatCard } from '../../shared/ui';

@Component({
  selector: 'app-admin-reports',
  imports: [FormsModule, AreaChart, BarChart, PageHead, StatCard],
  template: `
    <app-page-head title="Rapports et performances" sub="Analysez l'activité sur la période de votre choix.">
      <div class="flex flex-wrap items-end gap-sm print:hidden">
        <label class="flex flex-col gap-xs"><span class="lbl">Période</span><select class="input !min-h-[44px]" [ngModel]="months()" (ngModelChange)="months.set(+$event)"><option [ngValue]="3">3 derniers mois</option><option [ngValue]="6">6 derniers mois</option><option [ngValue]="12">12 derniers mois</option></select></label>
        <button type="button" class="btn-secondary" (click)="pdf()"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">picture_as_pdf</span>Export PDF</button>
        <button type="button" class="btn-secondary" (click)="csv()"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">table_view</span>Export Excel (CSV)</button>
      </div>
    </app-page-head>
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-md">
      <app-stat label="Revenus (période)" [value]="fmt(totalRev())" tone="ok" /><app-stat label="Taux d'annulation" [value]="an.cancellationRate() + ' %'" />
      <app-stat label="Durée moyenne" [value]="an.avgDuration().toFixed(1).replace('.', ',') + ' j'" /><app-stat label="Nouveaux clients" [value]="newClients()" />
    </section>
    <section class="grid grid-cols-1 lg:grid-cols-2 gap-lg">
      <div class="card p-lg md:p-xl flex flex-col gap-md"><div><span class="eyebrow">Finances</span><h2 class="h2">Revenus mensuels (MGA)</h2></div><app-bar-chart [data]="rev()" label="Revenus mensuels" /></div>
      <div class="card p-lg md:p-xl flex flex-col gap-md"><div><span class="eyebrow">Activité</span><h2 class="h2">Évolution des locations</h2></div><app-area-chart [data]="rentals()" [fmt]="num" label="Évolution des locations" /></div>
      <div class="card p-lg md:p-xl flex flex-col gap-md"><div><span class="eyebrow">Flotte</span><h2 class="h2">Taux d'occupation (%)</h2></div><app-area-chart [data]="occ()" [fmt]="pct" label="Taux d'occupation" /></div>
      <div class="card p-lg md:p-xl flex flex-col gap-md"><div><span class="eyebrow">Clients</span><h2 class="h2">Nouveaux clients</h2></div><app-bar-chart [data]="clients()" [fmt]="num" label="Nouveaux clients" /></div>
      <div class="card p-lg md:p-xl flex flex-col gap-md"><h2 class="h2">Véhicules les plus rentables</h2>
        @for (r of best(); track r.v.id) { <div class="flex flex-col gap-xs"><div class="flex justify-between font-body text-body-sm"><span>{{ r.v.name }}</span><span class="font-mono text-mono-sm text-warning tabular-nums">{{ fmt(r.revenue) }}</span></div>
          <div class="h-2 bg-surface-variant rounded-xs"><div class="h-2 bg-accent rounded-xs" [style.width.%]="(r.revenue / maxRev()) * 100"></div></div></div> }</div>
      <div class="card p-lg md:p-xl flex flex-col gap-md"><h2 class="h2">Véhicules les moins loués</h2>
        @for (r of worst(); track r.v.id) { <div class="flex justify-between font-body text-body-sm py-xs border-b border-outline"><span>{{ r.v.name }}</span><span class="font-mono text-mono-sm tabular-nums">{{ r.count }} location{{ r.count > 1 ? 's' : '' }}</span></div> }</div>
    </section>`,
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

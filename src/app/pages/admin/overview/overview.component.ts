import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Analytics, Grain, Period } from '../../../core/analytics';
import { AuthService } from '../../../core/auth';
import { Store } from '../../../core/store';
import { fmtAr } from '../../../core/utils';
import { AreaChart, Badge, Donut, ImgFallback, StatCard } from '../../../shared/ui';

@Component({
  selector: 'app-admin-overview',
  imports: [RouterLink, StatCard, AreaChart, Donut, Badge, ImgFallback],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss',
})
export class AdminOverview {
  private an = inject(Analytics); private store = inject(Store); auth = inject(AuthService); fmt = fmtAr;
  periods: { k: Period; l: string }[] = [{ k: 'today', l: "Aujourd'hui" }, { k: 'week', l: 'Cette semaine' }, { k: 'month', l: 'Ce mois' }, { k: 'year', l: 'Cette année' }];
  grains: { k: Grain; l: string }[] = [{ k: 'day', l: 'Jour' }, { k: 'week', l: 'Semaine' }, { k: 'month', l: 'Mois' }, { k: 'year', l: 'Année' }];
  period = signal<Period>('month'); grain = signal<Grain>('month');
  k = computed(() => this.an.kpis(this.period()));
  delta = computed(() => { const d = this.k().revenueDelta; return d === null ? 'Pas de période précédente' : `${d >= 0 ? '+' : ''}${d} % vs préc.`; });
  series = computed(() => this.an.revenueSeries(this.grain()));
  donut = computed(() => this.an.statusDonut());
  popular = computed(() => this.an.popular(3));
  activity = computed(() => { this.store.rentals(); return this.an.activity(5); });
}

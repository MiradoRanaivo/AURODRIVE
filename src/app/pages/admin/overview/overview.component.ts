import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Analytics, Grain, Period } from '../../../core/analytics';
import { AuthService } from '../../../core/auth';
import { Store } from '../../../core/store';
import { fmtAr } from '../../../core/utils';
import { ImgFallback } from '../../../shared/ui';

@Component({
  selector: 'app-admin-overview',
  imports: [RouterLink, ImgFallback],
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
  chartPoints = computed(() => {
    const data = this.series(), max = Math.max(1, ...data.map(p => p.value));
    const points = data.map((p, i) => ({ ...p, x: data.length === 1 ? 360 : 20 + (680 * i) / (data.length - 1), y: Math.round((195 - (p.value / max) * 150) * 10) / 10 }));
    return { points, line: points.map(p => `${p.x},${p.y}`).join(' '), area: points.length ? `${points.map(p => `${p.x},${p.y}`).join(' ')} ${points.at(-1)!.x},195 ${points[0].x},195` : '' };
  });
  donutSegments = computed(() => {
    const parts = this.donut().parts.filter(p => p.n > 0), total = this.donut().total;
    let acc = 0;
    return parts.map(p => { const len = total ? (p.n / total) * 377 : 0, off = -acc; acc += len; return { color: p.color, len: Math.round(len * 10) / 10, off: Math.round(off * 10) / 10 }; });
  });
}

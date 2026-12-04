import { Component, computed, input } from '@angular/core';
import { Pt } from '../../../core/analytics';
import { fmtAr } from '../../../core/utils';

@Component({
  selector: 'app-area-chart',
  templateUrl: './area-chart.component.html',
  styleUrl: './area-chart.component.scss',
})
export class AreaChart {
  data = input.required<Pt[]>(); label = input('Graphique'); area = input(true); fmt = input<(n: number) => string>(fmtAr);
  pts = computed(() => {
    const d = this.data(), max = Math.max(1, ...d.map(p => p.value)), n = d.length;
    return d.map((p, i) => ({ ...p, x: n === 1 ? 360 : 20 + (680 * i) / (n - 1), y: Math.round((195 - (p.value / max) * 150) * 10) / 10 }));
  });
  linePts = computed(() => this.pts().map(p => `${p.x},${p.y}`).join(' '));
  areaPts = computed(() => { const p = this.pts(); return p.length ? `${this.linePts()} ${p[p.length - 1].x},195 ${p[0].x},195` : ''; });
}

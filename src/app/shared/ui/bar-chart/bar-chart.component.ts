import { Component, computed, input } from '@angular/core';
import { Pt } from '../../../core/analytics';
import { fmtAr } from '../../../core/utils';

@Component({
  selector: 'app-bar-chart',
  templateUrl: './bar-chart.component.html',
  styleUrl: './bar-chart.component.scss',
})
export class BarChart {
  data = input.required<Pt[]>(); label = input('Graphique'); fmt = input<(n: number) => string>(fmtAr);
  bars = computed(() => {
    const d = this.data(), max = Math.max(1, ...d.map(p => p.value)), n = Math.max(1, d.length), slot = 680 / n, w = Math.min(56, slot * 0.55);
    return d.map((p, i) => ({ ...p, w, x: 20 + slot * i + (slot - w) / 2, y: Math.round(195 - (p.value / max) * 150 - (p.value > 0 ? 0 : 0)) }));
  });
}

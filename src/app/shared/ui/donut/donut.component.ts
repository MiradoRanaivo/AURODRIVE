import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-donut',
  templateUrl: './donut.component.html',
  styleUrl: './donut.component.scss',
})
export class Donut {
  parts = input.required<{ n: number; color: string }[]>(); total = input(0); caption = input('DOSSIERS'); label = input('Répartition');
  segs = computed(() => {
    const t = this.parts().reduce((s, p) => s + p.n, 0); let acc = 0;
    return this.parts().filter(p => p.n > 0).map(p => { const len = t ? (p.n / t) * 377 : 0, off = -acc; acc += len; return { color: p.color, len: Math.round(len * 10) / 10, off: Math.round(off * 10) / 10 }; });
  });
}

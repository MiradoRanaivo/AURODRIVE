import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '../../../core/store';
import { fmtAr } from '../../../core/utils';
import { Badge, ImgFallback } from '../../../shared/ui';

@Component({
  selector: 'app-catalogue',
  imports: [FormsModule, RouterLink, Badge, ImgFallback],
  templateUrl: './catalogue.component.html',
  styleUrl: './catalogue.component.scss',
})
export class Catalogue {
  private store = inject(Store);
  fmt = fmtAr;
  q = signal(''); cat = signal(''); fuel = signal(''); seats = signal(0); maxPrice = signal(0); avail = signal('');
  private pub = computed(() => this.store.publicVehicles().filter(v => v.status !== 'Désactivé').map((v, i) => ({
    v, num: String(i + 1).padStart(2, '0'), status: this.store.effectiveStatus(v) === 'Disponible' ? 'Disponible' : 'Sur demande',
  })));
  cats = computed(() => [...new Set(this.pub().map(x => x.v.category))]);
  fuels = computed(() => [...new Set(this.pub().map(x => x.v.fuel))]);
  list = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.pub().filter(({ v, status }) =>
      (!q || v.name.toLowerCase().includes(q) || v.brand.toLowerCase().includes(q)) && (!this.cat() || v.category === this.cat()) && (!this.fuel() || v.fuel === this.fuel()) &&
      v.seats >= this.seats() && (!this.maxPrice() || v.price <= this.maxPrice()) && (!this.avail() || status === this.avail()));
  });
  reset() { this.q.set(''); this.cat.set(''); this.fuel.set(''); this.seats.set(0); this.maxPrice.set(0); this.avail.set(''); }
}

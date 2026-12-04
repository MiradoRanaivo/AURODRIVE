import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { Store } from '../../../core/store';
import { fmtAr } from '../../../core/utils';
import { Badge, ImgFallback } from '../../../shared/ui';

@Component({
  selector: 'app-vehicle-detail',
  imports: [RouterLink, Badge, ImgFallback],
  templateUrl: './vehicle-detail.component.html',
  styleUrl: './vehicle-detail.component.scss',
})
export class VehicleDetail {
  private store = inject(Store); private router = inject(Router); private title = inject(Title);
  id = input.required<string>(); fmt = fmtAr; sel = signal(0);
  v = computed(() => { const v = this.store.publicVehicle(this.id()); return v && v.status !== 'Désactivé' ? v : undefined; });
  options = computed(() => this.store.publicVehicles().filter(v => v.status !== 'Désactivé').map((v, i) => ({ v, num: String(i + 1).padStart(2, '0') })));
  num = computed(() => this.options().find(o => o.v.id === this.id())?.num ?? '01');
  available = computed(() => { const v = this.v(); return !!v && this.store.effectiveStatus(v) === 'Disponible'; });
  photo = computed(() => { const g = this.v()?.gallery ?? []; return g[this.sel()] ?? g[0] ?? { src: '', alt: '' }; });
  specs = computed(() => { const v = this.v(); return v ? [
    { label: 'Nombre de places', value: `${v.seats} places` }, { label: 'Nombre de portes', value: `${v.doors} portes` }, { label: 'Transmission', value: v.transmission },
    { label: 'Carburant', value: v.fuel }, { label: 'Motorisation', value: v.engine }, { label: 'Puissance', value: v.power || 'Non communiquée' },
    { label: 'Consommation', value: v.consumption || 'Non communiquée' }, { label: 'Usage recommandé', value: v.usage },
  ] : []; });
  rentalInfo = computed(() => { const r = this.v()?.rental; return r ? [
    { icon: 'verified_user', label: 'Conditions de location', value: r.conditions }, { icon: 'account_balance_wallet', label: 'Caution', value: r.deposit },
    { icon: 'description', label: 'Documents nécessaires', value: r.docs }, { icon: 'key', label: 'Remise et restitution', value: r.handover },
  ] : []; });
  constructor() {
    effect(() => { const v = this.v(); this.title.setTitle(v ? `${v.name} — AURODRIVE` : 'Véhicule introuvable — AURODRIVE'); });
    effect(() => { this.id(); this.sel.set(0); });
  }
  go(id: string) { this.router.navigate(['/vehicules', id]); }
}

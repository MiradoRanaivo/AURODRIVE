import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { Store } from '../../core/store';
import { fmtAr } from '../../core/utils';
import { Badge, ImgFallback } from '../../shared/ui';

@Component({
  selector: 'app-vehicle-detail',
  imports: [RouterLink, Badge, ImgFallback],
  template: `
    @if (v(); as v) {
      <div class="flex flex-wrap items-center justify-between gap-md pb-lg mb-xl border-b border-outline">
        <a routerLink="/vehicules" class="inline-flex items-center gap-xs min-h-[44px] font-label text-label-lg text-on-surface hover:text-warning transition-colors duration-state-change">
          <span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_back</span><span>Retour au catalogue</span></a>
        <label class="flex items-center gap-sm">
          <span class="font-mono text-mono-sm uppercase text-on-surface-variant">Autre véhicule :</span>
          <select aria-label="Sélectionner un véhicule à afficher" (change)="go($any($event.target).value)"
                  class="min-h-[40px] px-md bg-surface-container text-on-surface border border-outline rounded-sm font-body text-body-sm focus:border-accent focus:ring-0 focus:outline-none">
            @for (o of options(); track o.v.id) { <option [value]="o.v.id" [selected]="o.v.id === v.id">{{ o.num }} / {{ o.v.name }}</option> }
          </select>
        </label>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        <div class="lg:col-span-7 flex flex-col gap-xl">
          <section aria-label="Galerie photographique">
            <div class="relative bg-surface-container border border-outline rounded-xs overflow-hidden aspect-[16/9]">
              <img [src]="photo().src" [alt]="photo().alt" [fallback]="v.fallback" class="w-full h-full object-cover">
            </div>
            @if (v.gallery.length > 1) {
              <div class="grid grid-cols-4 gap-sm mt-sm">
                @for (g of v.gallery; track g.src; let i = $index) {
                  <button type="button" (click)="sel.set(i)" [attr.aria-label]="'Afficher la photo ' + (i + 1)" [attr.aria-current]="sel() === i"
                          class="border rounded-xs overflow-hidden aspect-[16/9] bg-surface-container focus:outline-none focus:border-accent" [class]="sel() === i ? 'border-accent' : 'border-outline'">
                    <img [src]="g.src" [alt]="g.alt" class="w-full h-full object-cover"></button>
                }
              </div>
            }
          </section>

          <section class="card p-lg md:p-xl">
            <div class="flex items-center gap-md mb-md"><span class="w-8 h-px bg-accent" aria-hidden="true"></span><span class="font-mono text-label-sm uppercase text-warning">Présentation</span></div>
            <h2 class="font-headline text-headline-md text-on-surface mb-md">À propos de ce véhicule</h2>
            <p class="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">{{ v.description }}</p>
          </section>

          <section class="card p-lg md:p-xl">
            <div class="flex items-center gap-md mb-md"><span class="w-8 h-px bg-accent" aria-hidden="true"></span><span class="font-mono text-label-sm uppercase text-warning">Données techniques</span></div>
            <h2 class="font-headline text-headline-md text-on-surface mb-lg">Caractéristiques techniques</h2>
            <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-xl gap-y-md border-t border-outline pt-lg">
              @for (s of specs(); track s.label) {
                <div class="flex flex-col gap-xs pb-sm border-b border-outline"><dt class="font-mono text-mono-sm uppercase text-on-surface-variant">{{ s.label }}</dt><dd class="font-title text-title-md text-on-surface">{{ s.value }}</dd></div>
              }
            </dl>
          </section>
        </div>

        <aside class="lg:col-span-5 flex flex-col gap-lg lg:sticky lg:top-28">
          <div class="card p-lg md:p-xl flex flex-col gap-lg">
            <div class="flex flex-col gap-sm border-b border-outline pb-lg">
              <div class="flex items-center justify-between gap-sm">
                <span class="font-mono text-mono-sm uppercase text-on-surface-variant">{{ num() }} / {{ v.brand }} · {{ v.category }}</span>
                <app-badge [label]="available() ? 'Disponible' : 'Sur demande'" />
              </div>
              <h1 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">{{ v.name }}</h1>
              <p class="font-body text-body-md text-on-surface-variant">{{ v.brand }} · Modèle {{ v.model }}</p>
            </div>
            <div class="flex flex-wrap items-baseline justify-between gap-sm border-b border-outline pb-lg">
              <span class="lbl shrink-0">Tarif journalier</span>
              <div class="flex items-baseline gap-xs"><span class="font-headline text-headline-md text-warning tabular-nums">{{ fmt(v.price) }}</span><span class="font-mono text-mono-sm text-on-surface-variant">/ jour</span></div>
            </div>
            <div class="flex flex-col gap-md">
              <h2 class="font-title text-title-md text-on-surface">Informations de location</h2>
              <ul class="flex flex-col gap-md">
                @for (r of rentalInfo(); track r.label) {
                  <li class="flex items-start gap-sm">
                    <span class="material-symbols-outlined text-title-lg text-warning shrink-0" aria-hidden="true">{{ r.icon }}</span>
                    <div class="flex flex-col"><span class="font-label text-label-md text-on-surface">{{ r.label }}</span><span class="font-body text-body-sm text-on-surface-variant">{{ r.value }}</span></div>
                  </li>
                }
              </ul>
            </div>
            <div class="flex flex-col gap-sm pt-md border-t border-outline">
              <a [routerLink]="['/demande', v.id]" class="btn-primary !min-h-[48px]"><span>Demander une location</span><span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_forward</span></a>
              <a routerLink="/vehicules" class="btn-secondary">Retour au catalogue</a>
            </div>
          </div>
        </aside>
      </div>
    } @else {
      <div class="card p-2xl flex flex-col items-center gap-md text-center">
        <h1 class="h2">Véhicule introuvable</h1>
        <p class="font-body text-body-md text-on-surface-variant">Ce véhicule n'existe pas ou n'est plus proposé à la location.</p>
        <a routerLink="/vehicules" class="btn-primary">Retour au catalogue</a>
      </div>
    }`,
})
export class VehicleDetail {
  private store = inject(Store); private router = inject(Router); private title = inject(Title);
  id = input.required<string>(); fmt = fmtAr; sel = signal(0);
  v = computed(() => { const v = this.store.vehicle(this.id()); return v && v.status !== 'Désactivé' ? v : undefined; });
  options = computed(() => this.store.vehicles().filter(v => v.status !== 'Désactivé').map((v, i) => ({ v, num: String(i + 1).padStart(2, '0') })));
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

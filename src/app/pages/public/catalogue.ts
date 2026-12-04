import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '../../core/store';
import { fmtAr } from '../../core/utils';
import { Badge, ImgFallback } from '../../shared/ui';

@Component({
  selector: 'app-catalogue',
  imports: [FormsModule, RouterLink, Badge, ImgFallback],
  template: `
    <div class="flex flex-col gap-xl">
      <div class="flex flex-col gap-sm">
        <div class="flex items-center gap-md"><span class="w-8 h-px bg-accent" aria-hidden="true"></span><span class="font-mono text-label-sm uppercase text-warning">La collection AURODRIVE</span></div>
        <h1 class="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">Nos véhicules</h1>
        <p class="font-body text-body-lg text-on-surface-variant max-w-prose">Sportives, berlines et SUV : choisissez le véhicule qui correspond à votre trajet, votre style et vos envies.</p>
      </div>

      <section class="card p-lg" aria-label="Filtres">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-md items-end">
          <label class="flex flex-col gap-xs lg:col-span-2"><span class="lbl">Rechercher</span>
            <input type="search" class="input" placeholder="Nom ou marque…" [ngModel]="q()" (ngModelChange)="q.set($event)"></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Catégorie</span>
            <select class="input" [ngModel]="cat()" (ngModelChange)="cat.set($event)"><option value="">Toutes</option>@for (c of cats(); track c) { <option [value]="c">{{ c }}</option> }</select></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Type (carburant)</span>
            <select class="input" [ngModel]="fuel()" (ngModelChange)="fuel.set($event)"><option value="">Tous</option>@for (c of fuels(); track c) { <option [value]="c">{{ c }}</option> }</select></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Places min.</span>
            <select class="input" [ngModel]="seats()" (ngModelChange)="seats.set(+$event)"><option [ngValue]="0">Indifférent</option><option [ngValue]="2">2+</option><option [ngValue]="4">4+</option><option [ngValue]="5">5+</option></select></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Prix max. / jour</span>
            <select class="input" [ngModel]="maxPrice()" (ngModelChange)="maxPrice.set(+$event)"><option [ngValue]="0">Tous les prix</option><option [ngValue]="250000">≤ 250 000 Ar</option><option [ngValue]="350000">≤ 350 000 Ar</option><option [ngValue]="400000">≤ 400 000 Ar</option></select></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Disponibilité</span>
            <select class="input" [ngModel]="avail()" (ngModelChange)="avail.set($event)"><option value="">Toutes</option><option value="Disponible">Disponible</option><option value="Sur demande">Sur demande</option></select></label>
          <button type="button" (click)="reset()" class="btn-secondary">Réinitialiser</button>
        </div>
      </section>

      <p class="font-mono text-mono-sm text-on-surface-variant" aria-live="polite">{{ list().length }} véhicule{{ list().length > 1 ? 's' : '' }}</p>

      @if (list().length) {
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-lg">
          @for (v of list(); track v.v.id) {
            <article class="group card flex flex-col overflow-hidden hover:border-outline-strong transition-colors duration-card-hover">
              <a [routerLink]="['/vehicules', v.v.id]" class="block aspect-[16/10] overflow-hidden bg-surface-variant" [attr.aria-label]="'Voir ' + v.v.name">
                <img [src]="v.v.gallery[0].src" [fallback]="v.v.fallback" [alt]="v.v.gallery[0].alt" loading="lazy" class="w-full h-full object-cover transition-transform duration-image-zoom ease-image-zoom group-hover:scale-105">
              </a>
              <div class="p-lg flex flex-col gap-md flex-1">
                <div class="flex items-center justify-between gap-sm">
                  <span class="font-mono text-mono-sm uppercase text-on-surface-variant">{{ v.num }} / {{ v.v.category }} · {{ v.v.seats }} places</span>
                  <app-badge [label]="v.status" />
                </div>
                <div><h2 class="font-headline text-headline-sm text-on-surface">{{ v.v.name }}</h2><p class="font-mono text-mono-sm text-on-surface-variant">{{ v.v.brand }}</p></div>
                <div class="flex items-baseline gap-xs mt-auto"><span class="font-headline text-headline-md text-warning tabular-nums">{{ fmt(v.v.price) }}</span><span class="font-mono text-mono-sm text-on-surface-variant">/ jour</span></div>
                <div class="grid grid-cols-2 gap-sm pt-md border-t border-outline">
                  <a [routerLink]="['/vehicules', v.v.id]" class="btn-secondary !px-md">Voir les détails</a>
                  <a [routerLink]="['/demande', v.v.id]" class="btn-primary !px-md">Réserver</a>
                </div>
              </div>
            </article>
          }
        </div>
      } @else {
        <div class="card p-2xl flex flex-col items-center gap-md text-center">
          <span class="material-symbols-outlined text-headline-md text-on-surface-variant" aria-hidden="true">search_off</span>
          <h2 class="h2">Aucun véhicule ne correspond</h2>
          <p class="font-body text-body-md text-on-surface-variant">Modifiez vos critères ou réinitialisez les filtres.</p>
          <button type="button" class="btn-secondary" (click)="reset()">Réinitialiser les filtres</button>
        </div>
      }
    </div>`,
})
export class Catalogue {
  private store = inject(Store); fmt = fmtAr;
  q = signal(''); cat = signal(''); fuel = signal(''); seats = signal(0); maxPrice = signal(0); avail = signal('');
  private pub = computed(() => this.store.vehicles().filter(v => v.status !== 'Désactivé').map((v, i) => ({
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

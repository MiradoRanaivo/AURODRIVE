import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Analytics, Grain, Period } from '../../core/analytics';
import { Store } from '../../core/store';
import { fmtAr } from '../../core/utils';
import { AreaChart, Badge, Donut, ImgFallback, StatCard } from '../../shared/ui';

@Component({
  selector: 'app-admin-overview',
  imports: [RouterLink, StatCard, AreaChart, Donut, Badge, ImgFallback],
  template: `
    <div class="flex flex-wrap items-end justify-between gap-md">
      <div class="flex flex-col gap-xs">
        <h1 class="h1">Vue d'ensemble</h1>
        <p class="font-body text-body-md text-on-surface-variant">Voici un aperçu de l'activité AURODRIVE (données de démonstration).</p>
      </div>
      <div class="flex flex-wrap items-center gap-xs bg-surface-container border border-outline rounded-xs p-xs" role="group" aria-label="Période">
        @for (p of periods; track p.k) {
          <button type="button" (click)="period.set(p.k)" [attr.aria-pressed]="period() === p.k" class="px-md min-h-[44px] sm:min-h-[36px] rounded-xs font-label text-label-md"
                  [class]="period() === p.k ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'">{{ p.l }}</button>
        }
      </div>
    </div>

    <section aria-label="Indicateurs clés" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-md">
      <app-stat label="Flotte totale" icon="directions_car" [value]="k().fleet" [sub]="k().available + ' disponible(s)'" tone="ok" />
      <app-stat label="Locations actives" icon="calendar_today" [value]="k().active" sub="En circulation" />
      <app-stat label="En attente" icon="pending_actions" [value]="k().pending" sub="À traiter" tone="warn" [accent]="true" />
      <app-stat label="Clients" icon="group" [value]="k().clients" [sub]="'+' + k().newClients + ' sur la période'" tone="ok" />
      <app-stat label="Revenus" icon="payments" [value]="fmt(k().revenue)" [small]="true" [sub]="delta()" [tone]="(k().revenueDelta ?? 0) >= 0 ? 'ok' : 'warn'" />
      <app-stat label="Occupation" icon="donut_large" [value]="k().occupancy + ' %'" sub="Moyenne flotte" />
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-lg">
      <div class="lg:col-span-8 card p-lg md:p-xl flex flex-col gap-lg">
        <div class="flex flex-wrap items-center justify-between gap-md">
          <div><span class="eyebrow">Performance financière</span><h2 class="h2">Évolution des revenus (MGA)</h2></div>
          <div class="flex items-center gap-xs border border-outline rounded-xs p-xs" role="group" aria-label="Granularité">
            @for (g of grains; track g.k) {
              <button type="button" (click)="grain.set(g.k)" [attr.aria-pressed]="grain() === g.k" class="px-sm min-h-[36px] font-mono text-mono-sm rounded-xs"
                      [class]="grain() === g.k ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'">{{ g.l }}</button>
            }
          </div>
        </div>
        <app-area-chart [data]="series()" label="Graphique d'évolution des revenus" />
      </div>

      <div class="lg:col-span-4 card p-lg md:p-xl flex flex-col justify-between gap-lg">
        <div><span class="eyebrow">Statuts</span><h2 class="h2">Répartition des locations</h2></div>
        <div class="flex items-center justify-center"><app-donut [parts]="donut().parts" [total]="donut().total" label="Répartition des locations par statut" /></div>
        <ul class="flex flex-col gap-xs font-body text-body-sm">
          @for (p of donut().parts; track p.label) {
            <li class="flex items-center justify-between"><span class="inline-flex items-center gap-xs"><span class="w-2.5 h-2.5 inline-block" [class]="p.cls"></span>{{ p.label }}</span><span class="font-mono tabular-nums">{{ p.n }}</span></li>
          }
        </ul>
      </div>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-lg">
      <div class="lg:col-span-5 card p-lg md:p-xl flex flex-col gap-md">
        <div class="flex items-center justify-between pb-sm border-b border-outline"><h2 class="h2">Véhicules populaires</h2><a routerLink="/admin/vehicules" class="link-gold">Voir flotte</a></div>
        <ul class="divide-y divide-outline">
          @for (p of popular(); track p.v.id) {
            <li class="py-md flex items-center justify-between gap-md">
              <div class="flex items-center gap-md">
                <img [src]="p.v.gallery[0].src" [fallback]="p.v.fallback" [alt]="p.v.name" class="w-14 h-10 object-cover rounded-xs border border-outline shrink-0">
                <div class="flex flex-col"><span class="font-title text-title-md text-on-surface">{{ p.v.name }}</span><span class="font-mono text-mono-sm text-on-surface-variant">{{ p.count }} location{{ p.count > 1 ? 's' : '' }}</span></div>
              </div>
              <span class="font-mono text-mono-sm text-warning tabular-nums">{{ fmt(p.revenue) }}</span>
            </li>
          }
        </ul>
      </div>

      <div class="lg:col-span-7 card overflow-hidden">
        <div class="p-lg md:px-xl border-b border-outline flex items-center justify-between gap-sm"><h2 class="h2">Activité récente</h2><a routerLink="/admin/demandes" class="link-gold">Demandes</a></div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead><tr class="thead"><th class="th">Activité</th><th class="th">Utilisateur</th><th class="th hidden sm:table-cell">Référence</th><th class="th hidden md:table-cell">Date</th><th class="th">Statut</th></tr></thead>
            <tbody class="tbody">
              @for (a of activity(); track $index) {
                <tr><td class="th text-on-surface">{{ a.label }}</td><td class="th text-on-surface-variant">{{ a.user }}</td><td class="th hidden sm:table-cell font-mono text-mono-sm">{{ a.ref }}</td>
                  <td class="th hidden md:table-cell text-on-surface-variant">{{ a.date }}</td><td class="th"><app-badge [label]="a.badge" /></td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </section>`,
})
export class AdminOverview {
  private an = inject(Analytics); private store = inject(Store); fmt = fmtAr;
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

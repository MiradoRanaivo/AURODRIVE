import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '../../core/store';
import { MONTHS, addDays, fmtDate, parseISO, toISO, today } from '../../core/utils';
import { PageHead } from '../../shared/ui';

type View = 'month' | 'week' | 'day';
type Cell = { state: 'free' | 'booked' | 'rented' | 'maint'; ref?: string; label: string };
const CELL: Record<Cell['state'], string> = {
  free: 'bg-surface-container-low', booked: 'bg-warning-container text-on-warning-container', rented: 'bg-primary text-on-primary',
  maint: 'bg-surface-variant text-on-surface-variant bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(0,0,0,0.06)_4px,rgba(0,0,0,0.06)_8px)]',
};
const SYM: Record<Cell['state'], string> = { free: '', booked: 'R', rented: 'L', maint: 'M' };

@Component({
  selector: 'app-admin-calendar',
  imports: [FormsModule, RouterLink, PageHead],
  template: `
    <app-page-head title="Calendrier des réservations" sub="Disponibilité de la flotte, véhicule par véhicule." />
    <section class="card p-lg flex flex-wrap items-end justify-between gap-md">
      <div class="flex items-center gap-sm">
        <button type="button" class="btn-icon" aria-label="Période précédente" (click)="move(-1)"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">chevron_left</span></button>
        <strong class="font-title text-title-md min-w-[180px] text-center">{{ title() }}</strong>
        <button type="button" class="btn-icon" aria-label="Période suivante" (click)="move(1)"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">chevron_right</span></button>
        <button type="button" class="btn-secondary" (click)="anchor.set(todayIso)">Aujourd'hui</button>
      </div>
      <div class="flex flex-wrap items-end gap-md">
        <div class="flex items-center gap-xs border border-outline rounded-xs p-xs" role="group" aria-label="Vue">
          @for (v of views; track v.k) { <button type="button" (click)="view.set(v.k)" [attr.aria-pressed]="view() === v.k" class="px-sm min-h-[36px] font-mono text-mono-sm rounded-xs" [class]="view() === v.k ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'">{{ v.l }}</button> }
        </div>
        <label class="flex flex-col gap-xs"><span class="lbl">Véhicule</span><select class="input !min-h-[40px]" [ngModel]="veh()" (ngModelChange)="veh.set($event)"><option value="">Toute la flotte</option>@for (v of store.vehicles(); track v.id) { <option [value]="v.id">{{ v.name }}</option> }</select></label>
      </div>
    </section>

    <ul class="flex flex-wrap gap-md font-mono text-mono-sm text-on-surface-variant" aria-label="Légende">
      <li class="flex items-center gap-xs"><span class="w-4 h-4 border border-outline bg-surface-container-low"></span>Disponible</li>
      <li class="flex items-center gap-xs"><span class="w-4 h-4 bg-warning-container border border-outline"></span>Réservé (R)</li>
      <li class="flex items-center gap-xs"><span class="w-4 h-4 bg-primary"></span>En location (L)</li>
      <li class="flex items-center gap-xs"><span class="w-4 h-4 bg-surface-variant border border-outline"></span>Maintenance (M)</li>
    </ul>

    <section class="card overflow-x-auto" aria-label="Planning">
      <div class="min-w-[640px]" [style.display]="'grid'" [style.gridTemplateColumns]="cols()">
        <div class="thead th px-md py-sm sticky left-0 bg-surface-container-low z-10">Véhicule</div>
        @for (d of days(); track d) {
          <div class="thead px-0 py-sm text-center border-l border-outline" [class.!text-warning]="d === todayIso"><div class="font-mono text-mono-sm">{{ dayNum(d) }}</div>@if (view() !== 'month') { <div class="font-mono text-mono-sm normal-case">{{ dow(d) }}</div> }</div>
        }
        @for (row of rows(); track row.v.id) {
          <a [routerLink]="['/admin/vehicules', row.v.id]" class="px-md py-sm border-t border-outline font-body text-body-sm text-on-surface sticky left-0 bg-surface-container z-10 hover:underline truncate">{{ row.v.name }}</a>
          @for (c of row.cells; track $index) {
            <div class="border-t border-l border-outline min-h-[40px] flex items-center justify-center font-mono text-mono-sm" [class]="cls[c.state]" [attr.title]="c.label" [attr.aria-label]="c.label">{{ sym[c.state] }}</div>
          }
        }
      </div>
    </section>

    @if (veh()) {
      <section class="card p-lg"><h2 class="h2 mb-md">Planning de {{ store.vehicleName(veh()) }}</h2>
        <ul class="divide-y divide-outline">
          @for (r of planned(); track r.id) { <li class="py-sm flex flex-wrap justify-between gap-sm font-body text-body-sm"><a [routerLink]="['/admin/locations', r.ref]" class="font-mono text-mono-sm hover:underline">{{ r.ref }}</a><span>{{ fd(r.start) }} → {{ fd(r.end) }}</span><span class="text-on-surface-variant">{{ r.status }} · {{ store.userName(r.userId) }}</span></li> }
          @empty { <li class="py-sm text-on-surface-variant font-body text-body-sm">Aucune réservation à venir.</li> }
        </ul></section>
    }`,
})
export class AdminCalendar {
  store = inject(Store); cls = CELL; sym = SYM; fd = fmtDate; todayIso = today();
  views: { k: View; l: string }[] = [{ k: 'month', l: 'Mois' }, { k: 'week', l: 'Semaine' }, { k: 'day', l: 'Jour' }];
  view = signal<View>('month'); anchor = signal(today()); veh = signal('');
  days = computed(() => {
    const a = parseISO(this.anchor());
    if (this.view() === 'day') return [this.anchor()];
    if (this.view() === 'week') { const s = addDays(this.anchor(), -((a.getDay() + 6) % 7)); return Array.from({ length: 7 }, (_, i) => addDays(s, i)); }
    const n = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(), s = toISO(new Date(a.getFullYear(), a.getMonth(), 1));
    return Array.from({ length: n }, (_, i) => addDays(s, i));
  });
  cols = computed(() => `${this.view() === 'month' ? '170px' : '220px'} repeat(${this.days().length}, minmax(${this.view() === 'month' ? 26 : 56}px, 1fr))`);
  title = computed(() => { const a = parseISO(this.anchor()); return this.view() === 'month' ? `${MONTHS[a.getMonth()]} ${a.getFullYear()}` : this.view() === 'week' ? `${fmtDate(this.days()[0])} – ${fmtDate(this.days()[6])}` : fmtDate(this.anchor()); });
  dayNum = (d: string) => parseISO(d).getDate();
  dow = (d: string) => ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'][parseISO(d).getDay()];
  rows = computed(() => this.store.vehicles().filter(v => v.status !== 'Désactivé' && (!this.veh() || v.id === this.veh())).map(v => ({
    v, cells: this.days().map((d): Cell => {
      if (v.status === 'Maintenance' && d >= today() && d <= addDays(today(), 6)) return { state: 'maint', label: `${v.name} — maintenance` };
      const r = this.store.rentals().find(x => x.vehicleId === v.id && (x.status === 'Approuvée' || x.status === 'En cours') && d >= x.start && d < x.end);
      if (r) return { state: r.status === 'En cours' ? 'rented' : 'booked', ref: r.ref, label: `${v.name} — ${r.status === 'En cours' ? 'en location' : 'réservé'} (${r.ref})` };
      return { state: 'free', label: `${v.name} — disponible` };
    }),
  })));
  planned = computed(() => this.store.rentals().filter(r => r.vehicleId === this.veh() && ['Approuvée', 'En cours'].includes(r.status)).sort((a, b) => a.start.localeCompare(b.start)));
  move(n: number) {
    const a = parseISO(this.anchor());
    if (this.view() === 'month') this.anchor.set(toISO(new Date(a.getFullYear(), a.getMonth() + n, 1)));
    else this.anchor.set(addDays(this.anchor(), n * (this.view() === 'week' ? 7 : 1)));
  }
}

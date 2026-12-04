import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '../../../core/store';
import { MONTHS, addDays, fmtDate, parseISO, toISO, today } from '../../../core/utils';
import { PageHead } from '../../../shared/ui';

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
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.scss',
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

import { Injectable, inject } from '@angular/core';
import { Store } from './store';
import { MONTHS_SHORT, addDays, diffDays, fmtDate, parseISO, toISO, today } from './utils';

export type Period = 'today' | 'week' | 'month' | 'year';
export type Grain = 'day' | 'week' | 'month' | 'year';
export interface Pt { label: string; value: number }
export interface Activity { label: string; user: string; ref: string; date: string; ts: string; badge: string }
const DAYS = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'];

@Injectable({ providedIn: 'root' })
export class Analytics {
  private s = inject(Store);

  /** Fenêtres : aujourd'hui · 7 derniers jours · 30 derniers jours · depuis le 1er janvier. */
  range(p: Period): [string, string] {
    const t = today();
    if (p === 'today') return [t, t];
    if (p === 'week') return [addDays(t, -6), t];
    if (p === 'month') return [addDays(t, -29), t];
    return [`${t.slice(0, 4)}-01-01`, t];
  }

  kpis(p: Period) {
    const [a, b] = this.range(p), len = diffDays(a, b) + 1, pa = addDays(a, -len), pb = addDays(a, -1);
    const rev = this.s.totalsRevenue(a, b), prev = this.s.totalsRevenue(pa, pb);
    const vs = this.s.vehicles(), avail = vs.filter(v => this.s.effectiveStatus(v) === 'Disponible').length;
    return {
      fleet: vs.length, available: avail,
      active: this.s.rentals().filter(r => r.status === 'En cours').length,
      pending: this.s.rentals().filter(r => r.status === 'En attente').length,
      clients: this.s.clients().length, newClients: this.s.clients().filter(c => c.createdAt.slice(0, 10) >= a).length,
      revenue: rev, revenueDelta: prev > 0 ? Math.round(((rev - prev) / prev) * 100) : null,
      occupancy: this.s.occupancy(a, b),
    };
  }

  revenueSeries(g: Grain): Pt[] {
    const t = today(), pays = this.s.payments().filter(p => p.status === 'Confirmé'), out: Pt[] = [];
    const sum = (a: string, b: string) => pays.filter(p => p.date >= a && p.date <= b).reduce((s, p) => s + p.amount, 0);
    if (g === 'day') for (let i = 6; i >= 0; i--) { const d = addDays(t, -i); out.push({ label: DAYS[parseISO(d).getDay()], value: sum(d, d) }); }
    if (g === 'week') for (let i = 6; i >= 0; i--) { const b = addDays(t, -i * 7), a = addDays(b, -6); out.push({ label: `S-${i}`.replace('S-0', 'ACT.'), value: sum(a, b) }); }
    if (g === 'month' || g === 'year') {
      const now = new Date(), n = g === 'month' ? 7 : 12;
      for (let i = n - 1; i >= 0; i--) {
        const d = g === 'month' ? new Date(now.getFullYear(), now.getMonth() - i, 1) : new Date(now.getFullYear(), 11 - i, 1);
        const a = toISO(d), b = toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0));
        out.push({ label: MONTHS_SHORT[d.getMonth()], value: sum(a, b) });
      }
    }
    return out;
  }

  statusDonut() {
    const r = this.s.rentals(), c = (f: (x: typeof r[0]) => boolean) => r.filter(f).length;
    const parts = [
      { label: 'En attente', n: c(x => x.status === 'En attente'), color: '#B58A45', cls: 'bg-accent' },
      { label: 'Approuvées & En cours', n: c(x => x.status === 'Approuvée' || x.status === 'En cours'), color: '#2D6A4F', cls: 'bg-success' },
      { label: 'Terminées', n: c(x => x.status === 'Terminée'), color: '#202329', cls: 'bg-primary' },
      { label: 'Annulées', n: c(x => x.status === 'Annulée' || x.status === 'Refusée'), color: '#9E2A2B', cls: 'bg-error' },
    ];
    return { parts, total: parts.reduce((s, p) => s + p.n, 0) };
  }

  popular(limit = 3) {
    return this.s.vehicles().map(v => {
      const rs = this.s.rentals().filter(r => r.vehicleId === v.id && ['Approuvée', 'En cours', 'Terminée'].includes(r.status));
      return { v, count: rs.length, revenue: rs.reduce((s, r) => s + r.total, 0) };
    }).sort((a, b) => b.count - a.count || b.revenue - a.revenue).slice(0, limit);
  }

  vehicleRanking() {
    return this.s.vehicles().map(v => {
      const rs = this.s.rentals().filter(r => r.vehicleId === v.id && ['En cours', 'Terminée'].includes(r.status));
      return { v, count: rs.length, revenue: rs.reduce((s, r) => s + r.total, 0) };
    });
  }

  activity(limit = 5): Activity[] {
    const s = this.s, out: Activity[] = [];
    for (const r of s.rentals()) {
      const u = s.userName(r.userId);
      if (r.status === 'En attente') out.push({ label: 'Nouvelle demande', user: u, ref: r.ref, ts: r.createdAt, date: fmtDate(r.createdAt), badge: 'En attente' });
      for (const h of r.history) {
        if (h.text === 'Demande approuvée') out.push({ label: 'Location approuvée', user: u, ref: r.ref, ts: h.at, date: fmtDate(h.at), badge: 'Approuvée' });
        if (h.text === 'Retour confirmé') out.push({ label: 'Location terminée', user: u, ref: r.ref, ts: h.at, date: fmtDate(h.at), badge: 'Terminée' });
      }
    }
    for (const p of s.payments()) if (p.status === 'Confirmé') out.push({ label: 'Paiement reçu', user: s.userName(p.userId), ref: p.ref, ts: p.date + 'T12:00:00', date: fmtDate(p.date), badge: 'Confirmé' });
    for (const c of s.clients()) out.push({ label: 'Nouveau client', user: `${c.firstName} ${c.lastName}`, ref: 'CLI-' + c.id.replace('cli-', '').padStart(3, '0'), ts: c.createdAt, date: fmtDate(c.createdAt), badge: 'Actif' });
    const now = new Date().toISOString();
    return out.filter(a => a.ts <= now).sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, limit);
  }

  /** Rapports : n derniers mois */
  monthly(n = 6) {
    const now = new Date(), res = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1), a = toISO(d), b = toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0));
      const rs = this.s.rentals().filter(r => r.start >= a && r.start <= b && r.status !== 'En attente' && r.status !== 'Refusée');
      res.push({
        label: MONTHS_SHORT[d.getMonth()], revenue: this.s.totalsRevenue(a, b), rentals: rs.length,
        occupancy: this.s.occupancy(a, b > today() ? today() : b),
        newClients: this.s.clients().filter(c => c.createdAt.slice(0, 10) >= a && c.createdAt.slice(0, 10) <= b).length,
      });
    }
    return res;
  }
  cancellationRate() { const r = this.s.rentals(); return r.length ? Math.round((r.filter(x => x.status === 'Annulée').length / r.length) * 100) : 0; }
  avgDuration() { const r = this.s.rentals().filter(x => x.status !== 'Annulée' && x.status !== 'Refusée'); return r.length ? r.reduce((s, x) => s + x.days, 0) / r.length : 0; }
}

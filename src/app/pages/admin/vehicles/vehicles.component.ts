import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Vehicle, VehicleStatus } from '../../../core/models';
import { Store } from '../../../core/store';
import { fileToDataUrl, fmtAr } from '../../../core/utils';
import { Badge, Confirm, ImgFallback, PageHead, Pager, StatCard, Toast } from '../../../shared/ui';

const STATUSES: VehicleStatus[] = ['Disponible', 'Loué', 'Réservé', 'Maintenance', 'Désactivé'];

const CATS = ['Sportive', 'Berline', '4x4', 'Électrique', 'Compacte'];

const blank = (): Vehicle => ({ id: '', brand: '', model: '', name: '', year: new Date().getFullYear(), category: 'Berline', price: 0, deposit: undefined, extraFees: '', seats: 5, doors: 4,
  transmission: 'Automatique', fuel: 'Essence', engine: '', power: '', consumption: '', usage: '', description: '', status: 'Disponible', gallery: [], fallback: '',
  rental: { conditions: '', deposit: '', docs: 'CIN ou Passeport, Permis de conduire, Justificatif de domicile.', handover: 'Remise et restitution à Antananarivo.' } });

@Component({
  selector: 'app-admin-vehicles',
  imports: [FormsModule, RouterLink, StatCard, Badge, ImgFallback, PageHead, Pager, Confirm],
  templateUrl: './vehicles.component.html',
  styleUrl: './vehicles.component.scss',
})
export class AdminVehicles {
  store = inject(Store); private toast = inject(Toast); fmt = fmtAr; cats = CATS; statuses = STATUSES; fuels = ['Essence', 'Diesel', 'Hybride', 'Électrique'];
  q = signal(''); cat = signal(''); brand = signal(''); st = signal(''); maxP = signal<number | null>(null); page = signal(1);
  form = signal<Vehicle | null>(null); isNew = signal(true); err = signal(''); toDisable = signal<Vehicle | null>(null); toDelete = signal<Vehicle | null>(null);
  brands = computed(() => [...new Set(this.store.vehicles().map(v => v.brand))]);
  kpi = computed(() => { const s = this.store.vehicles().map(v => this.store.effectiveStatus(v)); return { total: s.length, avail: s.filter(x => x === 'Disponible').length, rented: s.filter(x => x === 'Loué').length, maint: s.filter(x => x === 'Maintenance').length }; });
  list = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.store.vehicles().filter(v => (!q || v.name.toLowerCase().includes(q) || v.model.toLowerCase().includes(q) || v.brand.toLowerCase().includes(q)) && (!this.cat() || v.category === this.cat()) &&
      (!this.brand() || v.brand === this.brand()) && (!this.st() || this.store.effectiveStatus(v) === this.st()) && (!this.maxP() || v.price <= this.maxP()!));
  });
  paged = computed(() => this.list().slice((this.page() - 1) * 8, this.page() * 8));
  reset() { this.q.set(''); this.cat.set(''); this.brand.set(''); this.st.set(''); this.maxP.set(null); this.page.set(1); }
  openNew() { this.isNew.set(true); this.err.set(''); this.form.set(blank()); }
  openEdit(v: Vehicle) { this.isNew.set(false); this.err.set(''); this.form.set(structuredClone(v)); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  async addFiles(e: Event) {
    const f = this.form(); const files = Array.from((e.target as HTMLInputElement).files ?? []); if (!f) return;
    for (const file of files) { try { f.gallery = [...f.gallery, { src: await fileToDataUrl(file), alt: `${f.brand} ${f.model}`.trim() }]; } catch (x) { this.err.set((x as Error).message); } }
    (e.target as HTMLInputElement).value = ''; this.form.set({ ...f });
  }
  addUrl(u: string) { const f = this.form(); if (!f || !/^https:\/\//i.test(u.trim())) return this.err.set("L'URL doit commencer par https://"); this.err.set(''); this.form.set({ ...f, gallery: [...f.gallery, { src: u.trim(), alt: `${f.brand} ${f.model}`.trim() }] }); }
  removeImg(i: number) { const f = this.form()!; this.form.set({ ...f, gallery: f.gallery.filter((_, k) => k !== i) }); }
  save() {
    const f = this.form()!; this.err.set('');
    if (!f.gallery.length) return this.err.set('Ajoutez au moins une photo (image principale).');
    try { this.store.saveVehicle({ ...f, fallback: f.fallback || f.gallery[0].src, price: Number(f.price) }, this.isNew()); this.toast.ok(this.isNew() ? 'Véhicule ajouté.' : 'Véhicule mis à jour.'); this.form.set(null); }
    catch (e) { this.err.set((e as Error).message); }
  }
  setStatus(v: Vehicle, s: VehicleStatus) { try { this.store.setVehicleStatus(v.id, s); this.toast.ok('Statut mis à jour.'); } catch (e) { this.toast.err(e); } }
  disable() { const v = this.toDisable(); this.toDisable.set(null); if (v) this.setStatus(v, 'Désactivé'); }
  remove() {
    const v = this.toDelete(); this.toDelete.set(null);
    if (!v) return;
    try { this.store.deleteVehicle(v.id); this.toast.ok('Véhicule supprimé.'); }
    catch (e) { this.toast.err(e); }
  }
}

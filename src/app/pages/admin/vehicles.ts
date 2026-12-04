import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Vehicle, VehicleStatus } from '../../core/models';
import { Store } from '../../core/store';
import { fileToDataUrl, fmtAr, fmtDate } from '../../core/utils';
import { Badge, Confirm, ImgFallback, PageHead, Pager, StatCard, Toast } from '../../shared/ui';

const STATUSES: VehicleStatus[] = ['Disponible', 'Loué', 'Réservé', 'Maintenance', 'Désactivé'];
const CATS = ['Sportive', 'Berline', '4x4', 'Électrique', 'Compacte'];
const blank = (): Vehicle => ({ id: '', brand: '', model: '', name: '', year: new Date().getFullYear(), category: 'Berline', price: 0, deposit: undefined, extraFees: '', seats: 5, doors: 4,
  transmission: 'Automatique', fuel: 'Essence', engine: '', power: '', consumption: '', usage: '', description: '', status: 'Disponible', gallery: [], fallback: '',
  rental: { conditions: '', deposit: '', docs: 'CIN ou Passeport, Permis de conduire, Justificatif de domicile.', handover: 'Remise et restitution à Antananarivo.' } });

@Component({
  selector: 'app-admin-vehicles',
  imports: [FormsModule, RouterLink, StatCard, Badge, ImgFallback, PageHead, Pager, Confirm],
  template: `
    <app-page-head title="Véhicules" sub="Gérez la flotte automobile AURODRIVE.">
      <button type="button" (click)="openNew()" class="btn-primary uppercase"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">add</span><span>Ajouter un véhicule</span></button>
    </app-page-head>

    <section aria-label="Statistiques flotte" class="grid grid-cols-2 lg:grid-cols-4 gap-md">
      <app-stat label="Total véhicules" [value]="kpi().total" /><app-stat label="Disponibles" [value]="kpi().avail" tone="ok" />
      <app-stat label="Loués" [value]="kpi().rented" tone="warn" /><app-stat label="En maintenance" [value]="kpi().maint" />
    </section>

    <section class="card p-lg"><div class="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-md items-end">
      <label class="flex flex-col gap-xs xl:col-span-2"><span class="lbl">Rechercher</span><input type="search" class="input" placeholder="Nom ou modèle…" [ngModel]="q()" (ngModelChange)="q.set($event); page.set(1)"></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Catégorie</span><select class="input" [ngModel]="cat()" (ngModelChange)="cat.set($event); page.set(1)"><option value="">Toutes</option>@for (c of cats; track c) { <option>{{ c }}</option> }</select></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Marque</span><select class="input" [ngModel]="brand()" (ngModelChange)="brand.set($event); page.set(1)"><option value="">Toutes</option>@for (b of brands(); track b) { <option>{{ b }}</option> }</select></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Disponibilité</span><select class="input" [ngModel]="st()" (ngModelChange)="st.set($event); page.set(1)"><option value="">Tous les statuts</option>@for (s of statuses; track s) { <option>{{ s }}</option> }</select></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Prix max. / jour</span><input type="number" min="0" step="10000" class="input" placeholder="Ex : 400000" [ngModel]="maxP()" (ngModelChange)="maxP.set($event); page.set(1)"></label>
      <button type="button" (click)="reset()" class="btn-secondary md:col-span-3 xl:col-span-6 xl:justify-self-end">Réinitialiser</button>
    </div></section>

    @if (form(); as f) {
      <section class="bg-surface-container border border-accent rounded-xs p-lg md:p-xl flex flex-col gap-lg" aria-label="Formulaire véhicule">
        <div class="flex items-center justify-between border-b border-outline pb-md">
          <div><span class="eyebrow">Fiche flotte</span><h2 class="h2">{{ isNew() ? 'Ajouter un véhicule' : 'Modifier : ' + f.name }}</h2></div>
          <button type="button" (click)="form.set(null)" aria-label="Fermer le formulaire" class="btn-icon"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">close</span></button>
        </div>
        @if (err()) { <div role="alert" class="alert-error">{{ err() }}</div> }
        <form (ngSubmit)="save()" class="flex flex-col gap-lg" novalidate>
          <fieldset class="grid grid-cols-1 md:grid-cols-3 gap-md"><legend class="eyebrow mb-sm">Informations générales</legend>
            <label class="flex flex-col gap-xs"><span class="lbl">Marque</span><input class="input" name="brand" required placeholder="Ex : Porsche" [(ngModel)]="f.brand"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Modèle</span><input class="input" name="model" required placeholder="Ex : 718 Cayman" [(ngModel)]="f.model"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Année</span><input class="input" type="number" name="year" [(ngModel)]="f.year"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Catégorie</span><select class="input" name="cat" [(ngModel)]="f.category">@for (c of cats; track c) { <option>{{ c }}</option> }</select></label>
            <label class="flex flex-col gap-xs md:col-span-2"><span class="lbl">Description</span><textarea class="input py-sm min-h-[88px]" name="desc" rows="3" [(ngModel)]="f.description"></textarea></label>
          </fieldset>
          <fieldset class="grid grid-cols-1 md:grid-cols-3 gap-md"><legend class="eyebrow mb-sm">Caractéristiques</legend>
            <label class="flex flex-col gap-xs"><span class="lbl">Places</span><input class="input" type="number" min="1" max="9" name="seats" [(ngModel)]="f.seats"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Portes</span><input class="input" type="number" min="2" max="5" name="doors" [(ngModel)]="f.doors"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Transmission</span><input class="input" name="tr" [(ngModel)]="f.transmission"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Carburant</span><select class="input" name="fuel" [(ngModel)]="f.fuel">@for (c of fuels; track c) { <option>{{ c }}</option> }</select></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Motorisation</span><input class="input" name="eng" [(ngModel)]="f.engine"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Puissance</span><input class="input" name="pow" placeholder="Laisser vide si non communiquée" [(ngModel)]="f.power"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Consommation</span><input class="input" name="cons" [(ngModel)]="f.consumption"></label>
            <label class="flex flex-col gap-xs md:col-span-2"><span class="lbl">Usage recommandé</span><input class="input" name="use" [(ngModel)]="f.usage"></label>
          </fieldset>
          <fieldset class="grid grid-cols-1 md:grid-cols-3 gap-md"><legend class="eyebrow mb-sm">Tarification et disponibilité</legend>
            <label class="flex flex-col gap-xs"><span class="lbl">Prix par jour (Ar)</span><input class="input" type="number" min="0" name="price" required placeholder="450000" [(ngModel)]="f.price"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Caution (Ar)</span><input class="input" type="number" min="0" name="dep" [(ngModel)]="f.deposit"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Frais supplémentaires</span><input class="input" name="fees" [(ngModel)]="f.extraFees"></label>
            <label class="flex flex-col gap-xs"><span class="lbl">Disponibilité</span><select class="input" name="st" [(ngModel)]="f.status">@for (s of statuses; track s) { <option>{{ s }}</option> }</select></label>
            <label class="flex flex-col gap-xs md:col-span-2"><span class="lbl">Conditions de location</span><input class="input" name="cond" [(ngModel)]="f.rental.conditions"></label>
            <label class="flex flex-col gap-xs md:col-span-3"><span class="lbl">Documents nécessaires</span><input class="input" name="docs" [(ngModel)]="f.rental.docs"></label>
          </fieldset>
          <fieldset class="flex flex-col gap-md"><legend class="eyebrow mb-sm">Médias</legend>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-sm">
              @for (g of f.gallery; track $index; let i = $index) {
                <div class="relative border border-outline rounded-xs overflow-hidden aspect-[16/9]"><img [src]="g.src" [alt]="g.alt" class="w-full h-full object-cover">
                  @if (i === 0) { <span class="absolute left-0 top-0 badge bg-primary text-on-primary">Principale</span> }
                  <button type="button" (click)="removeImg(i)" [attr.aria-label]="'Retirer la photo ' + (i + 1)" class="absolute right-1 top-1 w-8 h-8 bg-surface-container border border-outline rounded-xs inline-flex items-center justify-center"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">close</span></button></div>
              }
            </div>
            <label class="flex flex-col gap-xs max-w-md"><span class="lbl">Ajouter des photos (la première devient l'image principale)</span><input type="file" accept="image/*" multiple (change)="addFiles($event)" class="font-body text-body-sm"></label>
            <div class="flex gap-sm max-w-xl"><input class="input flex-1" #url placeholder="…ou coller une URL d'image (https://)" aria-label="URL d'image"><button type="button" class="btn-secondary" (click)="addUrl(url.value); url.value = ''">Ajouter</button></div>
          </fieldset>
          <div class="flex justify-end gap-sm pt-md border-t border-outline">
            <button type="button" (click)="form.set(null)" class="btn-secondary">Annuler</button><button type="submit" class="btn-primary">Enregistrer</button>
          </div>
        </form>
      </section>
    }

    <section class="card overflow-hidden"><div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead><tr class="thead"><th class="th">Véhicule</th><th class="th hidden md:table-cell">Catégorie</th><th class="th">Prix / jour</th><th class="th hidden sm:table-cell">Places</th><th class="th">Disponibilité</th><th class="th text-right">Actions</th></tr></thead>
        <tbody class="tbody">
          @for (v of paged(); track v.id) {
            <tr class="hover:bg-surface-container-low">
              <td class="th"><div class="flex items-center gap-md">
                <img [src]="v.gallery[0]?.src" [fallback]="v.fallback" [alt]="v.name" class="w-14 h-10 object-cover rounded-xs border border-outline shrink-0 hidden sm:block">
                <div class="flex flex-col"><span class="font-title text-title-md text-on-surface">{{ v.name }}</span><span class="font-mono text-mono-sm text-on-surface-variant">{{ v.brand }}</span></div></div></td>
              <td class="th hidden md:table-cell text-on-surface-variant">{{ v.category }}</td>
              <td class="th font-mono text-mono-sm text-warning tabular-nums">{{ fmt(v.price) }}</td>
              <td class="th hidden sm:table-cell font-mono text-mono-sm tabular-nums">{{ v.seats }}</td>
              <td class="th"><app-badge [label]="store.effectiveStatus(v)" /></td>
              <td class="th text-right"><div class="inline-flex items-center gap-xs">
                <a [routerLink]="['/admin/vehicules', v.id]" class="btn-mini">Voir</a>
                <button type="button" (click)="openEdit(v)" class="btn-mini !text-warning hover:!border-accent">Modifier</button>
                @if (v.status === 'Désactivé') { <button type="button" (click)="setStatus(v, 'Disponible')" class="btn-mini">Réactiver</button> }
                @else { <button type="button" (click)="toDisable.set(v)" class="btn-mini !text-error">Désactiver</button> }
              </div></td>
            </tr>
          } @empty { <tr><td colspan="6" class="py-2xl text-center text-on-surface-variant">Aucun véhicule ne correspond à ces filtres.</td></tr> }
        </tbody>
      </table></div>
      <app-pager [total]="list().length" [page]="page()" [size]="8" (pageChange)="page.set($event)" />
    </section>
    <app-confirm [open]="!!toDisable()" title="Désactiver ce véhicule ?" [message]="'« ' + (toDisable()?.name ?? '') + ' » ne sera plus proposé à la location. Vous pourrez le réactiver à tout moment.'" confirmLabel="Désactiver" [danger]="true" (cancel)="toDisable.set(null)" (confirm)="disable()" />`,
})
export class AdminVehicles {
  store = inject(Store); private toast = inject(Toast); fmt = fmtAr; cats = CATS; statuses = STATUSES; fuels = ['Essence', 'Diesel', 'Hybride', 'Électrique'];
  q = signal(''); cat = signal(''); brand = signal(''); st = signal(''); maxP = signal<number | null>(null); page = signal(1);
  form = signal<Vehicle | null>(null); isNew = signal(true); err = signal(''); toDisable = signal<Vehicle | null>(null);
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
}

@Component({
  selector: 'app-admin-vehicle-detail',
  imports: [RouterLink, Badge, ImgFallback, StatCard],
  template: `
    @if (v(); as v) {
      <a routerLink="/admin/vehicules" class="inline-flex items-center gap-xs min-h-[44px] font-label text-label-lg text-on-surface hover:text-warning w-fit"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_back</span>Véhicules</a>
      <div class="flex flex-wrap items-end justify-between gap-md"><div class="flex flex-col gap-xs"><span class="eyebrow">{{ v.brand }} · {{ v.category }}</span><h1 class="h1">{{ v.name }}</h1></div><app-badge [label]="store.effectiveStatus(v)" /></div>
      <section class="grid grid-cols-2 lg:grid-cols-4 gap-md"><app-stat label="Prix / jour" [value]="fmt(v.price)" /><app-stat label="Locations" [value]="rs().length" /><app-stat label="Revenus générés" [value]="fmt(rev())" tone="warn" /><app-stat label="Places" [value]="v.seats" /></section>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-lg">
        <div class="lg:col-span-7 flex flex-col gap-sm"><div class="card overflow-hidden aspect-[16/9]"><img [src]="v.gallery[0]?.src" [fallback]="v.fallback" [alt]="v.name" class="w-full h-full object-cover"></div>
          <div class="grid grid-cols-4 gap-sm">@for (g of v.gallery.slice(1); track g.src) { <img [src]="g.src" [alt]="g.alt" class="aspect-[16/9] object-cover border border-outline rounded-xs"> }</div></div>
        <div class="lg:col-span-5 card p-lg flex flex-col gap-md"><h2 class="h2">Caractéristiques</h2>
          <dl class="grid grid-cols-2 gap-md">@for (s of specs(); track s[0]) { <div class="flex flex-col"><dt class="font-mono text-mono-sm uppercase text-on-surface-variant">{{ s[0] }}</dt><dd class="font-title text-title-md">{{ s[1] }}</dd></div> }</dl>
          <p class="font-body text-body-sm text-on-surface-variant">{{ v.description }}</p></div>
      </div>
      <section class="card overflow-hidden"><div class="p-lg border-b border-outline"><h2 class="h2">Planning et historique</h2></div>
        <div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead><tr class="thead"><th class="th">Référence</th><th class="th">Client</th><th class="th">Période</th><th class="th">Statut</th></tr></thead>
          <tbody class="tbody">@for (r of rs(); track r.id) { <tr><td class="th font-mono text-mono-sm"><a [routerLink]="['/admin/locations', r.ref]" class="hover:underline">{{ r.ref }}</a></td><td class="th">{{ store.userName(r.userId) }}</td><td class="th tabular-nums text-on-surface-variant">{{ d(r.start) }} → {{ d(r.end) }}</td><td class="th"><app-badge [label]="r.status" /></td></tr> }
          @empty { <tr><td colspan="4" class="py-xl text-center text-on-surface-variant">Aucune location.</td></tr> }</tbody></table></div></section>
    } @else { <div class="card p-2xl text-center"><h1 class="h2">Véhicule introuvable</h1></div> }`,
})
export class AdminVehicleDetail {
  store = inject(Store); fmt = fmtAr; d = fmtDate; id = input.required<string>();
  v = computed(() => this.store.vehicle(this.id()));
  rs = computed(() => this.store.rentals().filter(r => r.vehicleId === this.id()).sort((a, b) => b.start.localeCompare(a.start)));
  rev = computed(() => this.rs().filter(r => ['En cours', 'Terminée'].includes(r.status)).reduce((s, r) => s + r.total, 0));
  specs = computed(() => { const v = this.v(); return v ? [['Portes', v.doors], ['Transmission', v.transmission], ['Carburant', v.fuel], ['Motorisation', v.engine], ['Puissance', v.power || 'Non communiquée'], ['Consommation', v.consumption || 'Non communiquée']] : []; });
}

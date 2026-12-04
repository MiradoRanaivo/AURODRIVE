import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth';
import { Rental } from '../../core/models';
import { Store } from '../../core/store';
import { fmtAr, fmtDate, fmtDateTime, today } from '../../core/utils';
import { Badge, Confirm, ImgFallback, Modal, PageHead, Pager, StatCard, Toast } from '../../shared/ui';

/* ------------------------- Demandes de location ------------------------- */
@Component({
  selector: 'app-admin-requests',
  imports: [FormsModule, RouterLink, Badge, StatCard, PageHead, Pager],
  template: `
    <app-page-head title="Demandes de location" sub="Consultez et traitez les demandes de vos clients." />
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-md">
      <app-stat label="Toutes" [value]="all().length" /><app-stat label="En attente" [value]="c('En attente')" tone="warn" [accent]="true" />
      <app-stat label="Approuvées" [value]="c('Approuvée')" tone="ok" /><app-stat label="Refusées" [value]="c('Refusée')" tone="err" />
    </section>
    <section class="card p-lg"><div class="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-md items-end">
      <label class="flex flex-col gap-xs xl:col-span-2"><span class="lbl">Référence ou client</span><input type="search" class="input" placeholder="Ex : AUR-2026-041, Rakoto…" [ngModel]="q()" (ngModelChange)="q.set($event); page.set(1)"></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Véhicule</span><select class="input" [ngModel]="veh()" (ngModelChange)="veh.set($event); page.set(1)"><option value="">Tous</option>@for (v of store.vehicles(); track v.id) { <option [value]="v.id">{{ v.name }}</option> }</select></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Statut</span><select class="input" [ngModel]="st()" (ngModelChange)="st.set($event); page.set(1)"><option value="">Tous</option>@for (s of statuses; track s) { <option>{{ s }}</option> }</select></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Départ à partir du</span><input type="date" class="input" [ngModel]="from()" (ngModelChange)="from.set($event); page.set(1)"></label>
      <button type="button" (click)="reset()" class="btn-secondary">Réinitialiser</button>
    </div></section>
    <section class="card overflow-hidden"><div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead><tr class="thead"><th class="th">Référence</th><th class="th">Client</th><th class="th hidden md:table-cell">Véhicule</th><th class="th hidden lg:table-cell">Période</th><th class="th hidden xl:table-cell">Demandée le</th><th class="th hidden sm:table-cell">Montant estimé</th><th class="th">Statut</th><th class="th text-right">Actions</th></tr></thead>
        <tbody class="tbody">
          @for (r of paged(); track r.id) {
            <tr class="hover:bg-surface-container-low">
              <td class="th font-mono text-mono-sm text-on-surface">{{ r.ref }}</td><td class="th text-on-surface">{{ store.userName(r.userId) }}</td>
              <td class="th hidden md:table-cell text-on-surface-variant">{{ store.vehicleName(r.vehicleId) }}</td>
              <td class="th hidden lg:table-cell text-on-surface-variant tabular-nums">{{ d(r.start) }} → {{ d(r.end) }}</td>
              <td class="th hidden xl:table-cell text-on-surface-variant tabular-nums">{{ d(r.createdAt) }}</td>
              <td class="th hidden sm:table-cell font-mono text-mono-sm tabular-nums">{{ fmt(r.total) }}</td>
              <td class="th"><app-badge [label]="r.status" /></td>
              <td class="th text-right"><a [routerLink]="['/admin/demandes', r.ref]" class="link-gold">{{ r.status === 'En attente' ? 'Traiter' : 'Voir' }}</a></td>
            </tr>
          } @empty { <tr><td colspan="8" class="py-2xl text-center text-on-surface-variant">Aucune demande ne correspond à ces filtres.</td></tr> }
        </tbody>
      </table></div>
      <app-pager [total]="list().length" [page]="page()" [size]="8" (pageChange)="page.set($event)" />
    </section>`,
})
export class AdminRequests {
  store = inject(Store); fmt = fmtAr; d = fmtDate; statuses = ['En attente', 'Approuvée', 'Refusée', 'En cours', 'Terminée', 'Annulée'];
  q = signal(inject(ActivatedRoute).snapshot.queryParamMap.get('q') ?? ''); veh = signal(''); st = signal(''); from = signal(''); page = signal(1);
  all = computed(() => [...this.store.rentals()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  c = (s: string) => this.all().filter(r => r.status === s).length;
  list = computed(() => { const q = this.q().trim().toLowerCase();
    return this.all().filter(r => (!q || r.ref.toLowerCase().includes(q) || this.store.userName(r.userId).toLowerCase().includes(q)) && (!this.veh() || r.vehicleId === this.veh()) && (!this.st() || r.status === this.st()) && (!this.from() || r.start >= this.from())); });
  paged = computed(() => this.list().slice((this.page() - 1) * 8, this.page() * 8));
  reset() { this.q.set(''); this.veh.set(''); this.st.set(''); this.from.set(''); this.page.set(1); }
}

/* ------------------------------ Locations ------------------------------ */
const TABS = ['Toutes', 'À venir', 'En cours', 'Terminées', 'En retard', 'Annulées'] as const;
@Component({
  selector: 'app-admin-rentals',
  imports: [FormsModule, RouterLink, Badge, PageHead, Pager],
  template: `
    <app-page-head title="Locations" sub="Suivez les véhicules actuellement loués et leur historique." />
    <div role="tablist" aria-label="Filtrer les locations" class="flex flex-wrap gap-xs border-b border-outline">
      @for (t of tabs; track t) {
        <button type="button" role="tab" [attr.aria-selected]="tab() === t" (click)="tab.set(t); page.set(1)" class="px-md min-h-[44px] font-label text-label-lg -mb-px border-b-2"
                [class]="tab() === t ? 'border-accent text-on-surface' : 'border-transparent text-on-surface-variant hover:text-on-surface'">{{ t }} <span class="font-mono text-mono-sm text-on-surface-variant">{{ count(t) }}</span></button>
      }
    </div>
    <section class="card overflow-hidden"><div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead><tr class="thead"><th class="th">Référence</th><th class="th">Client</th><th class="th hidden md:table-cell">Véhicule</th><th class="th hidden lg:table-cell">Départ</th><th class="th hidden lg:table-cell">Retour</th><th class="th hidden sm:table-cell">Montant</th><th class="th">Statut</th><th class="th text-right"><span class="sr-only">Actions</span></th></tr></thead>
        <tbody class="tbody">
          @for (r of paged(); track r.id) {
            <tr class="hover:bg-surface-container-low"><td class="th font-mono text-mono-sm">{{ r.ref }}</td><td class="th">{{ store.userName(r.userId) }}</td><td class="th hidden md:table-cell text-on-surface-variant">{{ store.vehicleName(r.vehicleId) }}</td>
              <td class="th hidden lg:table-cell tabular-nums text-on-surface-variant">{{ d(r.start) }}</td><td class="th hidden lg:table-cell tabular-nums text-on-surface-variant">{{ d(r.end) }}</td>
              <td class="th hidden sm:table-cell font-mono text-mono-sm tabular-nums">{{ fmt(r.total) }}</td><td class="th"><app-badge [label]="store.isLate(r) ? 'En retard' : r.status" /></td>
              <td class="th text-right"><a [routerLink]="['/admin/locations', r.ref]" class="link-gold">Détails</a></td></tr>
          } @empty { <tr><td colspan="8" class="py-2xl text-center text-on-surface-variant">Aucune location dans cette catégorie.</td></tr> }
        </tbody>
      </table></div>
      <app-pager [total]="list().length" [page]="page()" [size]="8" (pageChange)="page.set($event)" />
    </section>`,
})
export class AdminRentals {
  store = inject(Store); fmt = fmtAr; d = fmtDate; tabs = TABS; tab = signal<(typeof TABS)[number]>('Toutes'); page = signal(1);
  private base = computed(() => this.store.rentals().filter(r => r.status !== 'En attente' && r.status !== 'Refusée').sort((a, b) => b.start.localeCompare(a.start)));
  private match(t: string, r: Rental) {
    return t === 'Toutes' || (t === 'À venir' && r.status === 'Approuvée' && r.start >= today()) || (t === 'En cours' && r.status === 'En cours') || (t === 'Terminées' && r.status === 'Terminée') ||
      (t === 'En retard' && this.store.isLate(r)) || (t === 'Annulées' && r.status === 'Annulée');
  }
  count = (t: string) => this.base().filter(r => this.match(t, r)).length;
  list = computed(() => this.base().filter(r => this.match(this.tab(), r)));
  paged = computed(() => this.list().slice((this.page() - 1) * 8, this.page() * 8));
}

/* ------------------- Détail (demande ET location) ------------------- */
@Component({
  selector: 'app-admin-rental-detail',
  imports: [FormsModule, RouterLink, Badge, ImgFallback, Confirm, Modal],
  template: `
    @if (r(); as r) {
      <a [routerLink]="back()" class="inline-flex items-center gap-xs min-h-[44px] font-label text-label-lg text-on-surface hover:text-warning w-fit"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_back</span>Retour à la liste</a>
      <div class="flex flex-wrap items-end justify-between gap-md">
        <div class="flex flex-col gap-xs"><span class="eyebrow">Détail de la demande</span><h1 class="h1 font-mono">{{ r.ref }}</h1></div>
        <app-badge [label]="store.isLate(r) ? 'En retard' : r.status" />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        <div class="card bg-surface-container-low p-md flex flex-col gap-xs"><span class="eyebrow">Client</span>
          <a [routerLink]="['/admin/clients', client()?.id]" class="font-title text-title-md text-on-surface hover:underline">{{ store.userName(r.userId) }}</a>
          <a [href]="'tel:' + client()?.phone" class="font-mono text-mono-sm text-on-surface-variant">{{ client()?.phone }}</a><a [href]="'mailto:' + client()?.email" class="font-body text-body-sm text-on-surface-variant break-all">{{ client()?.email }}</a></div>
        <div class="card bg-surface-container-low p-md flex gap-md"><img [src]="veh()?.gallery?.[0]?.src" [fallback]="veh()?.fallback ?? ''" [alt]="veh()?.name" class="w-20 h-14 object-cover rounded-xs border border-outline shrink-0">
          <div class="flex flex-col gap-xs"><span class="eyebrow">Véhicule</span><strong class="font-title text-title-md">{{ veh()?.name }}</strong><span class="font-mono text-mono-sm text-on-surface-variant">{{ fmt(r.dailyPrice) }} / jour</span></div></div>
        <div class="card bg-surface-container-low p-md flex flex-col gap-xs"><span class="eyebrow">Location</span><strong class="font-body text-body-md">{{ d(r.start) }} → {{ d(r.end) }} ({{ r.days }} j)</strong>
          <span class="font-body text-body-sm text-on-surface-variant">Prise en charge : {{ r.pickup }}</span><span class="font-body text-body-sm text-on-surface-variant">Restitution : {{ r.dropoff }}</span>
          <span class="font-title text-title-md text-warning tabular-nums">{{ fmt(r.total) }}</span></div>
      </div>
      @if (r.extra) { <section class="card p-lg"><span class="eyebrow">Informations du client</span><p class="font-body text-body-md mt-sm">{{ r.extra }}</p></section> }

      <section class="card p-lg flex flex-col gap-md" aria-label="Actions">
        <div class="flex flex-wrap items-center gap-sm">
          @if (r.status === 'En attente') {
            @if (can('requests')) {
              <button type="button" class="btn-danger" (click)="ask('refuse')">Refuser</button>
              <button type="button" class="btn-primary" (click)="ask('approve')">Approuver la demande</button>
            }
          }
          @if (can('rentals')) {
            @if (r.status === 'Approuvée') { <button type="button" class="btn-primary" (click)="ask('start')">Enregistrer le départ</button> }
            @if (r.status === 'En cours') { <button type="button" class="btn-primary" (click)="ask('return')">Confirmer le retour</button><button type="button" class="btn-secondary" (click)="incOpen.set(true)">Signaler un incident</button> }
            @if (r.status === 'Approuvée' || r.status === 'En attente') { <button type="button" class="btn-secondary" (click)="ask('cancel')">Annuler</button> }
          }
          <a [href]="'mailto:' + client()?.email + '?subject=' + r.ref" class="btn-secondary">Contacter le client</a>
          <button type="button" class="btn-secondary" (click)="contract()">Consulter le contrat</button>
        </div>
        @if (can('requests')) {
          <form class="flex flex-wrap items-end gap-sm pt-md border-t border-outline" (ngSubmit)="note()">
            <label class="flex-1 min-w-[240px] flex flex-col gap-xs"><span class="lbl">Note interne</span><input class="input !min-h-[40px]" name="n" placeholder="Ajouter une observation interne…" [(ngModel)]="noteText"></label>
            <button class="btn-secondary" type="submit">Ajouter la note</button>
          </form>
        }
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-lg">
        <section class="card p-lg"><h2 class="h2 mb-md">Paiement</h2>
          @for (p of pays(); track p.id) { <div class="flex flex-wrap items-center justify-between gap-sm py-sm border-b border-outline"><span class="font-mono text-mono-sm">{{ p.ref }} · {{ p.method }}</span><span class="font-mono text-mono-sm tabular-nums">{{ fmt(p.amount) }}</span><app-badge [label]="p.status" /></div> }
          @empty { <p class="font-body text-body-sm text-on-surface-variant">Aucun paiement enregistré. Un paiement en attente est créé à l'approbation.</p> }
          <a routerLink="/admin/paiements" class="link-gold inline-block mt-md">Gérer les paiements</a></section>
        <section class="card p-lg"><h2 class="h2 mb-md">Documents associés</h2>
          <p class="font-body text-body-sm text-on-surface-variant mb-sm">{{ veh()?.rental?.docs }}</p><button type="button" class="btn-mini" (click)="contract()">Contrat de location (aperçu)</button></section>
        <section class="card p-lg"><h2 class="h2 mb-md">Notes internes</h2>
          @for (n of r.notes; track $index) { <div class="py-sm border-b border-outline font-body text-body-sm"><span class="font-mono text-mono-sm text-on-surface-variant">{{ dt(n.at) }} · {{ n.by }}</span><p>{{ n.text }}</p></div> } @empty { <p class="font-body text-body-sm text-on-surface-variant">Aucune note.</p> }
          @for (n of r.incidents; track $index) { <div class="py-sm border-b border-error font-body text-body-sm text-error"><span class="font-mono text-mono-sm">Incident · {{ dt(n.at) }} · {{ n.by }}</span><p>{{ n.text }}</p></div> }</section>
        <section class="card p-lg"><h2 class="h2 mb-md">Historique des modifications</h2>
          <ol class="flex flex-col gap-sm">@for (h of r.history; track $index) { <li class="flex gap-md font-body text-body-sm"><span class="font-mono text-mono-sm text-on-surface-variant w-36 shrink-0">{{ dt(h.at) }}</span><span>{{ h.text }} <span class="text-on-surface-variant">— {{ h.by }}</span></span></li> }</ol></section>
      </div>

      <app-confirm [open]="!!action()" [title]="labels[action() ?? 'approve'].t" [message]="labels[action() ?? 'approve'].m" [confirmLabel]="labels[action() ?? 'approve'].b" [danger]="action() === 'refuse' || action() === 'cancel'" (cancel)="action.set(null)" (confirm)="run()" />
      <app-modal [open]="incOpen()" title="Signaler un incident" eyebrow="Location en cours" (closed)="incOpen.set(false)">
        <textarea class="input py-sm min-h-[110px]" rows="4" aria-label="Description de l'incident" placeholder="Décrivez l'incident…" [(ngModel)]="incText"></textarea>
        <div class="flex justify-end gap-sm"><button class="btn-secondary" type="button" (click)="incOpen.set(false)">Annuler</button><button class="btn-primary" type="button" (click)="incident()">Enregistrer</button></div>
      </app-modal>
    } @else { <div class="card p-2xl text-center"><h1 class="h2">Dossier introuvable</h1></div> }`,
})
export class AdminRentalDetail {
  store = inject(Store); private auth = inject(AuthService); private toast = inject(Toast); private router = inject(Router);
  fmt = fmtAr; d = fmtDate; dt = fmtDateTime; can = this.auth.can;
  ref = input.required<string>();
  action = signal<'approve' | 'refuse' | 'start' | 'return' | 'cancel' | null>(null); incOpen = signal(false); noteText = ''; incText = '';
  labels = {
    approve: { t: 'Approuver la demande ?', m: 'Le client sera informé et un paiement en attente sera créé. Les dates seront bloquées pour ce véhicule.', b: 'Approuver' },
    refuse: { t: 'Refuser la demande ?', m: 'Cette action est définitive : la demande passera au statut « Refusée ».', b: 'Refuser' },
    start: { t: 'Enregistrer le départ ?', m: 'La location passera « En cours » et le véhicule sera marqué comme loué.', b: 'Enregistrer' },
    return: { t: 'Confirmer le retour ?', m: 'La location sera clôturée et le véhicule redeviendra disponible.', b: 'Confirmer' },
    cancel: { t: 'Annuler ce dossier ?', m: 'Les paiements déjà confirmés seront marqués comme remboursés.', b: 'Annuler le dossier' },
  };
  r = computed(() => this.store.rentalByRef(this.ref()));
  client = computed(() => { const r = this.r(); return r ? this.store.user(r.userId) : undefined; });
  veh = computed(() => { const r = this.r(); return r ? this.store.vehicle(r.vehicleId) : undefined; });
  pays = computed(() => { const r = this.r(); return r ? this.store.paymentsOf(r.id) : []; });
  back = () => (this.router.url.includes('/locations') ? '/admin/locations' : '/admin/demandes');
  ask(a: 'approve' | 'refuse' | 'start' | 'return' | 'cancel') { this.action.set(a); }
  run() {
    const a = this.action(), r = this.r(); this.action.set(null); if (!a || !r) return;
    try {
      if (a === 'approve') this.store.decide(r.id, 'Approuvée'); if (a === 'refuse') this.store.decide(r.id, 'Refusée');
      if (a === 'start') this.store.startRental(r.id); if (a === 'return') this.store.returnRental(r.id); if (a === 'cancel') this.store.cancelRental(r.id);
      this.toast.ok('Action enregistrée.');
    } catch (e) { this.toast.err(e); }
  }
  note() { try { this.store.addNote(this.r()!.id, this.noteText); this.noteText = ''; this.toast.ok('Note ajoutée.'); } catch (e) { this.toast.err(e); } }
  incident() { try { this.store.reportIncident(this.r()!.id, this.incText); this.incText = ''; this.incOpen.set(false); this.toast.ok('Incident signalé.'); } catch (e) { this.toast.err(e); } }
  contract() {
    const r = this.r(), c = this.client(), v = this.veh(), s = this.store.settings(); if (!r || !c || !v) return;
    const esc = (t: string) => t.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
    const w = window.open('', '_blank'); if (!w) return this.toast.err(new Error('Autorisez les fenêtres pop-up pour afficher le contrat.'));
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Contrat ${esc(r.ref)}</title><body style="font-family:DM Sans,Arial,sans-serif;max-width:720px;margin:40px auto;color:#202329;line-height:1.6">
      <h1 style="letter-spacing:.1em">${esc(s.company)}</h1><h2>Contrat de location — ${esc(r.ref)}</h2>
      <p><b>Client :</b> ${esc(c.firstName + ' ' + c.lastName)} — ${esc(c.phone)} — ${esc(c.email)}</p>
      <p><b>Véhicule :</b> ${esc(v.name)}</p><p><b>Période :</b> ${fmtDate(r.start)} → ${fmtDate(r.end)} (${r.days} j)</p>
      <p><b>Prise en charge :</b> ${esc(r.pickup)} — <b>Restitution :</b> ${esc(r.dropoff)}</p><p><b>Montant :</b> ${fmtAr(r.total)}</p>
      <h3>Conditions</h3><p>${esc(v.rental.conditions)}</p><p>${esc(v.rental.deposit)}</p><p>${esc(s.conditions)}</p>
      <p style="margin-top:60px">Signature client : ____________________ &nbsp;&nbsp; Signature ${esc(s.company)} : ____________________</p>
      <p style="color:#70757D;font-size:12px">Aperçu de démonstration — document non contractuel.</p></body>`);
    w.document.close();
  }
}

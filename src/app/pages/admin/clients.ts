import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '../../core/store';
import { fmtAr, fmtDate, initials, today, addDays } from '../../core/utils';
import { AuthService } from '../../core/auth';
import { Badge, Confirm, Modal, PageHead, Pager, StatCard, Toast } from '../../shared/ui';

@Component({
  selector: 'app-admin-clients',
  imports: [FormsModule, RouterLink, Badge, StatCard, PageHead, Pager],
  template: `
    <app-page-head title="Clients" sub="Gérez les comptes et les relations clients." />
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-md">
      <app-stat label="Total clients" [value]="all().length" /><app-stat label="Nouveaux (30 j)" [value]="fresh()" tone="ok" />
      <app-stat label="Clients actifs" [value]="all().filter(c => c.active).length" /><app-stat label="Ayant déjà loué" [value]="renters()" />
    </section>
    <section class="card p-lg"><div class="grid grid-cols-1 md:grid-cols-3 gap-md items-end">
      <label class="flex flex-col gap-xs md:col-span-2"><span class="lbl">Rechercher</span><input type="search" class="input" placeholder="Nom, e-mail ou téléphone…" [ngModel]="q()" (ngModelChange)="q.set($event); page.set(1)"></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Statut</span><select class="input" [ngModel]="st()" (ngModelChange)="st.set($event); page.set(1)"><option value="">Tous</option><option value="a">Actif</option><option value="i">Inactif</option></select></label>
    </div></section>
    <section class="card overflow-hidden"><div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead><tr class="thead"><th class="th">Client</th><th class="th hidden md:table-cell">E-mail</th><th class="th hidden lg:table-cell">Téléphone</th><th class="th hidden sm:table-cell">Locations</th><th class="th hidden xl:table-cell">Inscription</th><th class="th">Statut</th><th class="th text-right">Actions</th></tr></thead>
        <tbody class="tbody">
          @for (c of paged(); track c.id) {
            <tr class="hover:bg-surface-container-low">
              <td class="th"><div class="flex items-center gap-sm"><span class="w-8 h-8 rounded-xs bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0">{{ ini(c.firstName, c.lastName) }}</span><span class="text-on-surface">{{ c.firstName }} {{ c.lastName }}</span></div></td>
              <td class="th hidden md:table-cell text-on-surface-variant">{{ c.email }}</td><td class="th hidden lg:table-cell font-mono text-mono-sm">{{ c.phone }}</td>
              <td class="th hidden sm:table-cell font-mono text-mono-sm tabular-nums">{{ n(c.id) }}</td><td class="th hidden xl:table-cell text-on-surface-variant tabular-nums">{{ d(c.createdAt) }}</td>
              <td class="th"><app-badge [label]="c.active ? 'Actif' : 'Inactif'" /></td>
              <td class="th text-right"><a [routerLink]="['/admin/clients', c.id]" class="link-gold">Consulter</a></td>
            </tr>
          } @empty { <tr><td colspan="7" class="py-2xl text-center text-on-surface-variant">Aucun client.</td></tr> }
        </tbody>
      </table></div><app-pager [total]="list().length" [page]="page()" [size]="8" (pageChange)="page.set($event)" /></section>`,
})
export class AdminClients {
  private store = inject(Store); d = fmtDate; ini = initials; q = signal(''); st = signal(''); page = signal(1);
  all = computed(() => this.store.clients());
  fresh = computed(() => this.all().filter(c => c.createdAt.slice(0, 10) >= addDays(today(), -30)).length);
  renters = computed(() => new Set(this.store.rentals().filter(r => ['En cours', 'Terminée'].includes(r.status)).map(r => r.userId)).size);
  n = (id: string) => this.store.rentals().filter(r => r.userId === id && r.status !== 'En attente' && r.status !== 'Refusée' && r.status !== 'Annulée').length;
  list = computed(() => { const q = this.q().trim().toLowerCase();
    return this.all().filter(c => (!q || `${c.firstName} ${c.lastName} ${c.email} ${c.phone}`.toLowerCase().includes(q)) && (!this.st() || (this.st() === 'a') === c.active)); });
  paged = computed(() => this.list().slice((this.page() - 1) * 8, this.page() * 8));
}

@Component({
  selector: 'app-admin-client-profile',
  imports: [FormsModule, RouterLink, Badge, Confirm, Modal],
  template: `
    @if (c(); as c) {
      <a routerLink="/admin/clients" class="inline-flex items-center gap-xs min-h-[44px] font-label text-label-lg text-on-surface hover:text-warning w-fit"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_back</span>Clients</a>
      <div class="flex flex-wrap items-center justify-between gap-md">
        <div class="flex items-center gap-md"><span class="w-16 h-16 rounded-xs bg-primary text-on-primary font-headline text-headline-sm flex items-center justify-center">{{ ini(c.firstName, c.lastName) }}</span>
          <div class="flex flex-col gap-xs"><h1 class="h1">{{ c.firstName }} {{ c.lastName }}</h1><span class="font-mono text-mono-sm text-on-surface-variant">Inscrit le {{ d(c.createdAt) }}</span></div></div>
        <div class="flex flex-wrap gap-sm items-center"><app-badge [label]="c.active ? 'Actif' : 'Inactif'" />
          @if (auth.can('clients')) { <button class="btn-secondary" (click)="edit.set(true)">Modifier</button>
            <button class="btn-danger" (click)="toggle.set(true)">{{ c.active ? 'Désactiver le compte' : 'Réactiver le compte' }}</button> }</div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        <section class="card p-lg flex flex-col gap-xs"><span class="eyebrow">Coordonnées</span><a [href]="'mailto:' + c.email" class="font-body text-body-md break-all">{{ c.email }}</a><a [href]="'tel:' + c.phone" class="font-mono text-mono-sm">{{ c.phone }}</a></section>
        <section class="card p-lg lg:col-span-2 flex flex-col gap-sm"><span class="eyebrow">Notes administratives</span>
          <textarea class="input py-sm min-h-[88px]" rows="3" aria-label="Notes administratives" [(ngModel)]="note" [disabled]="!auth.can('clients')"></textarea>
          @if (auth.can('clients')) { <div><button class="btn-secondary" (click)="saveNote()">Enregistrer la note</button></div> }</section>
      </div>
      <section class="card overflow-hidden"><div class="p-lg border-b border-outline"><h2 class="h2">Demandes et locations</h2></div><div class="overflow-x-auto">
        <table class="w-full text-left border-collapse"><thead><tr class="thead"><th class="th">Référence</th><th class="th">Véhicule</th><th class="th hidden sm:table-cell">Période</th><th class="th hidden sm:table-cell">Montant</th><th class="th">Statut</th></tr></thead>
          <tbody class="tbody">@for (r of rs(); track r.id) { <tr><td class="th font-mono text-mono-sm"><a [routerLink]="['/admin/locations', r.ref]" class="hover:underline">{{ r.ref }}</a></td><td class="th">{{ store.vehicleName(r.vehicleId) }}</td><td class="th hidden sm:table-cell tabular-nums text-on-surface-variant">{{ d(r.start) }} → {{ d(r.end) }}</td><td class="th hidden sm:table-cell font-mono text-mono-sm">{{ fmt(r.total) }}</td><td class="th"><app-badge [label]="r.status" /></td></tr> }
          @empty { <tr><td colspan="5" class="py-xl text-center text-on-surface-variant">Aucun historique.</td></tr> }</tbody></table></div></section>
      <section class="card overflow-hidden"><div class="p-lg border-b border-outline"><h2 class="h2">Paiements</h2></div><div class="overflow-x-auto">
        <table class="w-full text-left border-collapse"><thead><tr class="thead"><th class="th">Référence</th><th class="th">Montant</th><th class="th hidden sm:table-cell">Moyen</th><th class="th">Statut</th></tr></thead>
          <tbody class="tbody">@for (p of ps(); track p.id) { <tr><td class="th font-mono text-mono-sm">{{ p.ref }}</td><td class="th font-mono text-mono-sm">{{ fmt(p.amount) }}</td><td class="th hidden sm:table-cell text-on-surface-variant">{{ p.method }}</td><td class="th"><app-badge [label]="p.status" /></td></tr> }
          @empty { <tr><td colspan="4" class="py-xl text-center text-on-surface-variant">Aucun paiement.</td></tr> }</tbody></table></div></section>

      <app-confirm [open]="toggle()" [title]="c.active ? 'Désactiver ce compte ?' : 'Réactiver ce compte ?'" message="Un compte désactivé ne peut plus se connecter." [confirmLabel]="c.active ? 'Désactiver' : 'Réactiver'" [danger]="c.active" (cancel)="toggle.set(false)" (confirm)="doToggle()" />
      <app-modal [open]="edit()" title="Modifier les informations" eyebrow="Client" (closed)="edit.set(false)">
        <form class="flex flex-col gap-md" (ngSubmit)="saveEdit()">
          <label class="flex flex-col gap-xs"><span class="lbl">Prénom</span><input class="input" name="f" [(ngModel)]="f.firstName"></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Nom</span><input class="input" name="l" [(ngModel)]="f.lastName"></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Téléphone</span><input class="input" name="p" [(ngModel)]="f.phone"></label>
          <div class="flex justify-end gap-sm"><button type="button" class="btn-secondary" (click)="edit.set(false)">Annuler</button><button type="submit" class="btn-primary">Enregistrer</button></div>
        </form></app-modal>
    } @else { <div class="card p-2xl text-center"><h1 class="h2">Client introuvable</h1></div> }`,
})
export class AdminClientProfile {
  store = inject(Store); auth = inject(AuthService); private toast = inject(Toast); d = fmtDate; ini = initials; fmt = fmtAr;
  id = input.required<string>(); toggle = signal(false); edit = signal(false); note = ''; f = { firstName: '', lastName: '', phone: '' };
  c = computed(() => { const c = this.store.user(this.id()); if (c && !this.note && c.adminNote) this.note = c.adminNote; if (c) this.f = { firstName: c.firstName, lastName: c.lastName, phone: c.phone }; return c; });
  rs = computed(() => this.store.rentals().filter(r => r.userId === this.id()).sort((a, b) => b.start.localeCompare(a.start)));
  ps = computed(() => this.store.payments().filter(p => p.userId === this.id()));
  doToggle() { this.toggle.set(false); try { this.store.setUserActive(this.id(), !this.c()!.active); this.toast.ok('Compte mis à jour.'); } catch (e) { this.toast.err(e); } }
  saveNote() { try { this.store.setAdminNote(this.id(), this.note); this.toast.ok('Note enregistrée.'); } catch (e) { this.toast.err(e); } }
  saveEdit() { const c = this.c()!; try { this.store.updateProfile(c.id, { ...this.f, email: c.email }); this.edit.set(false); this.toast.ok('Informations mises à jour.'); } catch (e) { this.toast.err(e); } }
}

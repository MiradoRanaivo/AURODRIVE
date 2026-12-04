import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth';
import { Rental } from '../../core/models';
import { Store } from '../../core/store';
import { fmtAr, fmtDate, fmtDateTime } from '../../core/utils';
import { Badge, Confirm, PageHead, Pager, StatCard, Toast } from '../../shared/ui';

@Component({
  selector: 'app-client-table',
  imports: [RouterLink, Badge],
  template: `
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead><tr class="thead">
          <th class="th">Référence</th><th class="th">Véhicule</th><th class="th hidden md:table-cell">Départ</th><th class="th hidden md:table-cell">Retour</th>
          <th class="th hidden sm:table-cell">Montant estimé</th><th class="th">Statut</th><th class="th hidden lg:table-cell">Soumise le</th><th class="th text-right"><span class="sr-only">Actions</span></th></tr></thead>
        <tbody class="tbody">
          @for (r of rows(); track r.id) {
            <tr class="hover:bg-surface-container-low">
              <td class="th font-mono text-mono-sm text-on-surface">{{ r.ref }}</td>
              <td class="th text-on-surface">{{ store.vehicleName(r.vehicleId) }}</td>
              <td class="th hidden md:table-cell text-on-surface-variant tabular-nums">{{ d(r.start) }}</td>
              <td class="th hidden md:table-cell text-on-surface-variant tabular-nums">{{ d(r.end) }}</td>
              <td class="th hidden sm:table-cell font-mono text-mono-sm tabular-nums">{{ fmt(r.total) }}</td>
              <td class="th"><app-badge [label]="r.status" /></td>
              <td class="th hidden lg:table-cell text-on-surface-variant tabular-nums">{{ d(r.createdAt) }}</td>
              <td class="th text-right"><a [routerLink]="['/espace/demandes', r.ref]" class="link-gold">Détails</a></td>
            </tr>
          } @empty { <tr><td colspan="8" class="py-2xl px-lg text-center text-on-surface-variant">Aucune demande pour le moment.</td></tr> }
        </tbody>
      </table>
    </div>`,
})
export class ClientTable { store = inject(Store); rows = input.required<Rental[]>(); d = fmtDate; fmt = fmtAr; }

abstract class Base {
  store = inject(Store); auth = inject(AuthService); fmt = fmtAr;
  mine = computed(() => this.store.rentals().filter(r => r.userId === this.auth.user()?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

@Component({
  selector: 'app-client-overview',
  imports: [RouterLink, StatCard, ClientTable],
  template: `
    <div class="flex flex-wrap items-end justify-between gap-md">
      <div class="flex flex-col gap-xs"><h1 class="h1">Bonjour {{ auth.user()?.firstName }}</h1><p class="font-body text-body-md text-on-surface-variant">Bienvenue dans votre espace AURODRIVE.</p></div>
      <a routerLink="/vehicules" class="btn-primary">Louer un véhicule</a>
    </div>
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-md" aria-label="Indicateurs">
      <app-stat label="Demandes" [value]="mine().length" />
      <app-stat label="En attente" [value]="count('En attente')" tone="warn" [accent]="true" />
      <app-stat label="Locations approuvées" [value]="count('Approuvée') + count('En cours')" tone="ok" />
      <app-stat label="Locations terminées" [value]="count('Terminée')" />
    </section>
    <section class="card overflow-hidden">
      <div class="p-lg md:px-xl border-b border-outline flex items-center justify-between gap-sm"><h2 class="h2">Dernières demandes</h2><a routerLink="/espace/demandes" class="link-gold">Tout voir</a></div>
      <app-client-table [rows]="mine().slice(0, 4)" />
    </section>`,
})
export class ClientOverview extends Base { count = (s: string) => this.mine().filter(r => r.status === s).length; }

@Component({
  selector: 'app-client-requests',
  imports: [FormsModule, PageHead, ClientTable, Pager],
  template: `
    <app-page-head [title]="history ? 'Historique' : 'Mes demandes'" [sub]="history ? 'Vos anciennes locations et demandes.' : 'Suivez l\\'état de vos demandes de location.'" />
    <section class="card p-lg"><div class="grid grid-cols-1 md:grid-cols-3 gap-md items-end">
      <label class="flex flex-col gap-xs"><span class="lbl">Référence ou véhicule</span><input type="search" class="input" [ngModel]="q()" (ngModelChange)="q.set($event); page.set(1)"></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Statut</span><select class="input" [ngModel]="st()" (ngModelChange)="st.set($event); page.set(1)"><option value="">Tous</option>@for (s of statuses; track s) { <option>{{ s }}</option> }</select></label>
    </div></section>
    <section class="card overflow-hidden"><app-client-table [rows]="paged()" /><app-pager [total]="list().length" [page]="page()" [size]="8" (pageChange)="page.set($event)" /></section>`,
})
export class ClientRequests extends Base {
  history = inject(ActivatedRoute).snapshot.data['history'] === true; q = signal(''); st = signal(''); page = signal(1);
  get statuses() { return this.history ? ['Terminée', 'Annulée', 'Refusée'] : ['En attente', 'Approuvée', 'En cours', 'Terminée', 'Refusée', 'Annulée']; }
  list = computed(() => {
    const q = this.q().toLowerCase();
    return this.mine().filter(r => (!this.history || ['Terminée', 'Annulée', 'Refusée'].includes(r.status)) && (!this.st() || r.status === this.st()) &&
      (!q || r.ref.toLowerCase().includes(q) || this.store.vehicleName(r.vehicleId).toLowerCase().includes(q)));
  });
  paged = computed(() => this.list().slice((this.page() - 1) * 8, this.page() * 8));
}
@Component({
  selector: 'app-client-request-detail',
  imports: [RouterLink, Badge, Confirm],
  template: `
    @if (r(); as r) {
      <a routerLink="/espace/demandes" class="inline-flex items-center gap-xs min-h-[44px] font-label text-label-lg text-on-surface hover:text-warning w-fit"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_back</span>Mes demandes</a>
      <div class="flex flex-wrap items-end justify-between gap-md">
        <div class="flex flex-col gap-xs"><span class="eyebrow">Détail de la demande</span><h1 class="h1 font-mono">{{ r.ref }}</h1></div><app-badge [label]="r.status" />
      </div>
      @if (r.status === 'En attente') { <div class="p-md bg-warning-container text-on-warning-container rounded-xs font-body text-body-sm">Votre demande est en cours d'examen. Ce n'est pas encore une réservation confirmée.</div> }
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        <div class="card bg-surface-container-low p-md flex flex-col gap-xs"><span class="eyebrow">Véhicule</span><strong class="font-title text-title-md">{{ store.vehicleName(r.vehicleId) }}</strong><span class="font-mono text-mono-sm text-on-surface-variant">{{ fmt(r.dailyPrice) }} / jour</span></div>
        <div class="card bg-surface-container-low p-md flex flex-col gap-xs"><span class="eyebrow">Dates</span><strong class="font-body text-body-md">{{ d(r.start) }} → {{ d(r.end) }} ({{ r.days }} j)</strong><span class="font-body text-body-sm text-on-surface-variant">Prise en charge : {{ r.pickup }}</span><span class="font-body text-body-sm text-on-surface-variant">Restitution : {{ r.dropoff }}</span></div>
        <div class="card bg-surface-container-low p-md flex flex-col gap-xs"><span class="eyebrow">Montant estimé</span><strong class="font-title text-title-md text-warning tabular-nums">{{ fmt(r.total) }}</strong><span class="font-body text-body-sm text-on-surface-variant">Soumise le {{ dt(r.createdAt) }}</span></div>
      </div>
      @if (r.extra) { <section class="card p-lg"><span class="eyebrow">Informations complémentaires</span><p class="font-body text-body-md mt-sm">{{ r.extra }}</p></section> }
      <section class="card p-lg"><h2 class="h2 mb-md">Suivi</h2>
        <ol class="flex flex-col gap-sm">@for (h of r.history; track $index) { <li class="flex gap-md font-body text-body-sm"><span class="font-mono text-mono-sm text-on-surface-variant w-36 shrink-0">{{ dt(h.at) }}</span><span>{{ h.text }}</span></li> }</ol></section>
      @if (r.status === 'En attente' || r.status === 'Approuvée') { <div><button type="button" class="btn-danger" (click)="ask.set(true)">Annuler cette demande</button></div> }
      <app-confirm [open]="ask()" title="Annuler la demande ?" message="Cette action est définitive. La demande passera au statut « Annulée »." confirmLabel="Annuler la demande" [danger]="true" (cancel)="ask.set(false)" (confirm)="cancel()" />
    } @else { <div class="card p-2xl text-center"><h1 class="h2">Demande introuvable</h1><a routerLink="/espace/demandes" class="btn-primary mt-md">Mes demandes</a></div> }`,
})
export class ClientRequestDetail extends Base {
  ref = input.required<string>(); d = fmtDate; dt = fmtDateTime; ask = signal(false); private toast = inject(Toast);
  r = computed(() => this.mine().find(x => x.ref === this.ref()));
  cancel() { this.ask.set(false); try { this.store.cancelRental(this.r()!.id, true); this.toast.ok('Demande annulée.'); } catch (e) { this.toast.err(e); } }
}

@Component({
  selector: 'app-client-profile',
  imports: [FormsModule, PageHead],
  template: `
    <app-page-head title="Mon profil" sub="Vos informations personnelles et la sécurité de votre compte." />
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-lg">
      <form class="card p-lg md:p-xl flex flex-col gap-md" (ngSubmit)="save()">
        <h2 class="h2">Informations personnelles</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <label class="flex flex-col gap-xs"><span class="lbl">Nom</span><input class="input" name="l" required [(ngModel)]="p.lastName"></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Prénom</span><input class="input" name="f" required [(ngModel)]="p.firstName"></label>
        </div>
        <label class="flex flex-col gap-xs"><span class="lbl">E-mail</span><input class="input" type="email" name="e" required [(ngModel)]="p.email"></label>
        <label class="flex flex-col gap-xs"><span class="lbl">Téléphone</span><input class="input" type="tel" name="t" required [(ngModel)]="p.phone"></label>
        <p class="font-mono text-mono-sm text-on-surface-variant">Compte créé le {{ d(auth.user()?.createdAt ?? '') }}</p>
        <div class="flex justify-end pt-md border-t border-outline"><button class="btn-primary" type="submit">Enregistrer</button></div>
      </form>
      <form class="card p-lg md:p-xl flex flex-col gap-md" (ngSubmit)="pass()">
        <h2 class="h2">Mot de passe</h2>
        <label class="flex flex-col gap-xs"><span class="lbl">Mot de passe actuel</span><input class="input" type="password" name="c" autocomplete="current-password" [(ngModel)]="cur"></label>
        <label class="flex flex-col gap-xs"><span class="lbl">Nouveau mot de passe</span><input class="input" type="password" name="n" autocomplete="new-password" placeholder="8 caractères min." [(ngModel)]="nw"></label>
        <div class="flex justify-end pt-md border-t border-outline"><button class="btn-primary" type="submit">Modifier</button></div>
      </form>
    </div>`,
})
export class ClientProfile extends Base {
  private toast = inject(Toast); d = fmtDate;
  p = { firstName: this.auth.user()!.firstName, lastName: this.auth.user()!.lastName, email: this.auth.user()!.email, phone: this.auth.user()!.phone };
  cur = ''; nw = '';
  save() {
    if (!this.p.firstName.trim() || !this.p.lastName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.p.email)) return this.toast.err(new Error('Vérifiez le nom, le prénom et l\'e-mail.'));
    try { this.store.updateProfile(this.auth.user()!.id, this.p); this.toast.ok('Profil mis à jour.'); } catch (e) { this.toast.err(e); }
  }
  pass() { try { this.store.changePassword(this.auth.user()!.id, this.cur, this.nw); this.cur = this.nw = ''; this.toast.ok('Mot de passe modifié.'); } catch (e) { this.toast.err(e); } }
}

import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth';
import { PayMethod } from '../../core/models';
import { Store } from '../../core/store';
import { fmtAr, fmtDate } from '../../core/utils';
import { Badge, Confirm, Modal, PageHead, Pager, StatCard, Toast } from '../../shared/ui';

const METHODS: PayMethod[] = ['Espèces', 'Virement bancaire', 'Mobile Money', 'Carte bancaire'];

@Component({
  selector: 'app-admin-payments',
  imports: [FormsModule, Badge, StatCard, PageHead, Pager, Confirm, Modal],
  template: `
    <app-page-head title="Paiements" sub="Suivez les transactions et les revenus de l'entreprise.">
      @if (auth.can('payments')) { <button class="btn-primary" (click)="openNew()"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">add</span>Enregistrer un paiement</button> }
    </app-page-head>
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-md">
      <app-stat label="Revenus totaux" [value]="fmt(k().total)" tone="ok" /><app-stat label="Paiements reçus" [value]="k().count" />
      <app-stat label="En attente" [value]="fmt(k().pending)" tone="warn" [accent]="true" /><app-stat label="Remboursements" [value]="fmt(k().refund)" tone="err" />
    </section>
    <section class="card p-lg"><div class="grid grid-cols-1 md:grid-cols-4 gap-md items-end">
      <label class="flex flex-col gap-xs md:col-span-2"><span class="lbl">Référence, client ou location</span><input type="search" class="input" [ngModel]="q()" (ngModelChange)="q.set($event); page.set(1)"></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Moyen</span><select class="input" [ngModel]="mt()" (ngModelChange)="mt.set($event); page.set(1)"><option value="">Tous</option>@for (m of methods; track m) { <option>{{ m }}</option> }</select></label>
      <label class="flex flex-col gap-xs"><span class="lbl">Statut</span><select class="input" [ngModel]="st()" (ngModelChange)="st.set($event); page.set(1)"><option value="">Tous</option><option>Confirmé</option><option>En attente</option><option>Remboursé</option></select></label>
    </div></section>
    <section class="card overflow-hidden"><div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead><tr class="thead"><th class="th">Référence</th><th class="th">Client</th><th class="th hidden md:table-cell">Location</th><th class="th">Montant</th><th class="th hidden lg:table-cell">Moyen</th><th class="th hidden sm:table-cell">Date</th><th class="th">Statut</th><th class="th text-right">Actions</th></tr></thead>
        <tbody class="tbody">
          @for (p of paged(); track p.id) {
            <tr class="hover:bg-surface-container-low"><td class="th font-mono text-mono-sm">{{ p.ref }}</td><td class="th">{{ store.userName(p.userId) }}</td><td class="th hidden md:table-cell font-mono text-mono-sm text-on-surface-variant">{{ ref(p.rentalId) }}</td>
              <td class="th font-mono text-mono-sm tabular-nums">{{ fmt(p.amount) }}</td><td class="th hidden lg:table-cell text-on-surface-variant">{{ p.method }}</td><td class="th hidden sm:table-cell tabular-nums text-on-surface-variant">{{ d(p.date) }}</td>
              <td class="th"><app-badge [label]="p.status" /></td>
              <td class="th text-right">@if (auth.can('payments')) {
                @if (p.status === 'En attente') { <button class="btn-mini !text-warning" (click)="confirmP.set(p.id)">Confirmer</button> }
                @if (p.status === 'Confirmé') { <button class="btn-mini" (click)="refundP.set(p.id)">Rembourser</button> } }</td></tr>
          } @empty { <tr><td colspan="8" class="py-2xl text-center text-on-surface-variant">Aucune transaction.</td></tr> }
        </tbody>
      </table></div><app-pager [total]="list().length" [page]="page()" [size]="8" (pageChange)="page.set($event)" /></section>

    <app-modal [open]="!!confirmP()" title="Confirmer la réception" eyebrow="Paiement" (closed)="confirmP.set(null)">
      <p class="font-body text-body-sm text-on-surface-variant">Ne confirmez que si les fonds ont réellement été reçus.</p>
      <label class="flex flex-col gap-xs"><span class="lbl">Moyen de paiement</span><select class="input" [(ngModel)]="method">@for (m of methods; track m) { <option>{{ m }}</option> }</select></label>
      <div class="flex justify-end gap-sm"><button class="btn-secondary" (click)="confirmP.set(null)">Annuler</button><button class="btn-primary" (click)="doConfirm()">Paiement reçu</button></div>
    </app-modal>
    <app-confirm [open]="!!refundP()" title="Rembourser ce paiement ?" message="Le paiement passera au statut « Remboursé »." confirmLabel="Rembourser" [danger]="true" (cancel)="refundP.set(null)" (confirm)="doRefund()" />
    <app-modal [open]="newOpen()" title="Enregistrer un paiement" eyebrow="Paiement" (closed)="newOpen.set(false)">
      <form class="flex flex-col gap-md" (ngSubmit)="create()">
        <label class="flex flex-col gap-xs"><span class="lbl">Location</span><select class="input" name="r" [(ngModel)]="nf.rental"><option value="">Choisir…</option>@for (r of rentals(); track r.id) { <option [value]="r.id">{{ r.ref }} — {{ store.userName(r.userId) }}</option> }</select></label>
        <label class="flex flex-col gap-xs"><span class="lbl">Montant (Ar)</span><input class="input" type="number" min="1" name="a" [(ngModel)]="nf.amount"></label>
        <label class="flex flex-col gap-xs"><span class="lbl">Moyen</span><select class="input" name="m" [(ngModel)]="nf.method">@for (m of methods; track m) { <option>{{ m }}</option> }</select></label>
        <label class="flex items-center gap-sm min-h-[44px]"><input type="checkbox" name="c" [(ngModel)]="nf.confirmed" class="w-4 h-4 rounded-xs border-outline-strong text-primary focus:ring-accent"><span class="font-body text-body-sm">Fonds déjà reçus (confirmé)</span></label>
        <div class="flex justify-end gap-sm"><button type="button" class="btn-secondary" (click)="newOpen.set(false)">Annuler</button><button type="submit" class="btn-primary">Enregistrer</button></div>
      </form></app-modal>`,
})
export class AdminPayments {
  store = inject(Store); auth = inject(AuthService); private toast = inject(Toast); fmt = fmtAr; d = fmtDate; methods = METHODS;
  q = signal(''); mt = signal(''); st = signal(''); page = signal(1); confirmP = signal<string | null>(null); refundP = signal<string | null>(null); newOpen = signal(false);
  method: PayMethod = 'Mobile Money'; nf = { rental: '', amount: 0, method: 'Mobile Money' as PayMethod, confirmed: false };
  ref = (id: string) => this.store.rentals().find(r => r.id === id)?.ref ?? '—';
  rentals = computed(() => this.store.rentals().filter(r => ['Approuvée', 'En cours', 'Terminée'].includes(r.status)));
  k = computed(() => { const p = this.store.payments(), s = (x: string) => p.filter(y => y.status === x);
    return { total: s('Confirmé').reduce((a, b) => a + b.amount, 0), count: s('Confirmé').length, pending: s('En attente').reduce((a, b) => a + b.amount, 0), refund: s('Remboursé').reduce((a, b) => a + b.amount, 0) }; });
  list = computed(() => { const q = this.q().trim().toLowerCase();
    return [...this.store.payments()].sort((a, b) => b.date.localeCompare(a.date)).filter(p => (!q || `${p.ref} ${this.store.userName(p.userId)} ${this.ref(p.rentalId)}`.toLowerCase().includes(q)) && (!this.mt() || p.method === this.mt()) && (!this.st() || p.status === this.st())); });
  paged = computed(() => this.list().slice((this.page() - 1) * 8, this.page() * 8));
  openNew() { this.nf = { rental: '', amount: 0, method: 'Mobile Money', confirmed: false }; this.newOpen.set(true); }
  doConfirm() { const id = this.confirmP(); this.confirmP.set(null); if (id) try { this.store.confirmPayment(id, this.method); this.toast.ok('Paiement confirmé.'); } catch (e) { this.toast.err(e); } }
  doRefund() { const id = this.refundP(); this.refundP.set(null); if (id) try { this.store.refundPayment(id); this.toast.ok('Paiement remboursé.'); } catch (e) { this.toast.err(e); } }
  create() { try { this.store.recordPayment(this.nf.rental, Number(this.nf.amount), this.nf.method, this.nf.confirmed); this.newOpen.set(false); this.toast.ok('Paiement enregistré.'); } catch (e) { this.toast.err(e); } }
}

import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/auth';
import { PayMethod } from '../../../core/models';
import { Store } from '../../../core/store';
import { fmtAr, fmtDate } from '../../../core/utils';
import { Badge, Confirm, Modal, PageHead, Pager, StatCard, Toast } from '../../../shared/ui';

const METHODS: PayMethod[] = ['Espèces', 'Virement bancaire', 'Mobile Money', 'Carte bancaire'];

@Component({
  selector: 'app-admin-payments',
  imports: [FormsModule, Badge, StatCard, PageHead, Pager, Confirm, Modal],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss',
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

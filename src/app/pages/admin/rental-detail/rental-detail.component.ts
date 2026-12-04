import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth';
import { Store } from '../../../core/store';
import { fmtAr, fmtDate, fmtDateTime } from '../../../core/utils';
import { Badge, Confirm, ImgFallback, Modal, Toast } from '../../../shared/ui';

@Component({
  selector: 'app-admin-rental-detail',
  imports: [FormsModule, RouterLink, Badge, ImgFallback, Confirm, Modal],
  templateUrl: './rental-detail.component.html',
  styleUrl: './rental-detail.component.scss',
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

import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth';
import { Rental } from '../../../core/models';
import { Store } from '../../../core/store';
import { addDays, diffDays, fmtAr, fmtDate, today } from '../../../core/utils';
import { ImgFallback } from '../../../shared/ui';

const STEPS = ['Véhicule', 'Dates et lieu', 'Vos informations', 'Récapitulatif', 'Soumission'];

const PLACES = ['Antananarivo — Centre-ville', 'Antananarivo — Ivato (aéroport)', 'Antananarivo — Agence AURODRIVE'];

@Component({
  selector: 'app-rental-request',
  imports: [FormsModule, RouterLink, ImgFallback],
  templateUrl: './rental-request.component.html',
  styleUrl: './rental-request.component.scss',
})
export class RentalRequest {
  private store = inject(Store); private auth = inject(AuthService);
  id = input.required<string>(); fmt = fmtAr; fmtD = fmtDate; steps = STEPS; places = PLACES; min = today();
  user = this.auth.user;
  v = computed(() => { const v = this.store.publicVehicle(this.id()); return v && v.status !== 'Désactivé' ? v : undefined; });
  step = signal(1); err = signal(''); submitting = signal(false); done = signal<Rental | null>(null);
  start = ''; end = ''; pickup = PLACES[0]; dropoff = ''; phone = this.auth.user()?.phone ?? ''; extra = ''; terms = false;
  busy = computed(() => this.store.busyPeriods(this.id()));
  private dayTick = signal(0);
  days = computed(() => { this.dayTick(); return this.start && this.end ? Math.max(0, diffDays(this.start, this.end)) : 0; });
  recap = computed(() => { this.dayTick(); const v = this.v(), u = this.user(); return v && u ? [
    { l: 'Véhicule', v: v.name }, { l: 'Durée', v: `${this.days()} jour(s)` }, { l: 'Prix journalier', v: fmtAr(v.price) }, { l: 'Total estimé', v: fmtAr(this.days() * v.price) },
    { l: 'Départ', v: fmtDate(this.start) }, { l: 'Retour', v: fmtDate(this.end) }, { l: 'Prise en charge', v: this.pickup }, { l: 'Restitution', v: this.dropoff || this.pickup },
    { l: 'Client', v: `${u.firstName} ${u.lastName}` }, { l: 'Contact', v: `${u.email} · ${this.phone}` },
  ] : []; });
  onStart() { if (this.start && (!this.end || this.end <= this.start)) this.end = addDays(this.start, 1); this.dayTick.update(n => n + 1); }
  private validate(s: number): string {
    if (s === 2) {
      if (!this.start || !this.end) return 'Renseignez les dates de départ et de retour.';
      if (this.start < today()) return 'La date de départ ne peut pas être dans le passé.';
      if (diffDays(this.start, this.end) < 1) return 'La date de retour doit être postérieure à la date de départ.';
      if (this.store.conflicts(this.id(), this.start, this.end)) return 'Ce véhicule est déjà réservé sur tout ou partie de cette période.';
    }
    if (s === 3 && this.phone.replace(/\D/g, '').length < 8) return 'Veuillez saisir un numéro de téléphone valide.';
    if (s === 5 && !this.terms) return 'Veuillez accepter les conditions pour envoyer votre demande.';
    return '';
  }
  next() { const e = this.validate(this.step()); this.err.set(e); if (!e) { this.dayTick.update(n => n + 1); this.step.update(s => s + 1); } }
  back() { this.err.set(''); this.step.update(s => Math.max(1, s - 1)); }
  submit() {
    if (this.submitting()) return;
    const e = this.validate(5) || this.validate(2) || this.validate(3); if (e) return this.err.set(e);
    this.submitting.set(true);
    try { this.done.set(this.store.submitRequest({ vehicleId: this.id(), start: this.start, end: this.end, pickup: this.pickup, dropoff: this.dropoff, extra: this.extra, phone: this.phone })); }
    catch (x) { this.err.set((x as Error).message); this.submitting.set(false); }
  }
}

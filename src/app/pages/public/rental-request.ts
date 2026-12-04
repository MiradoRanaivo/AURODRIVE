import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth';
import { Rental } from '../../core/models';
import { Store } from '../../core/store';
import { addDays, diffDays, fmtAr, fmtDate, today } from '../../core/utils';
import { ImgFallback } from '../../shared/ui';

const STEPS = ['Véhicule', 'Dates et lieu', 'Vos informations', 'Récapitulatif', 'Soumission'];
const PLACES = ['Antananarivo — Centre-ville', 'Antananarivo — Ivato (aéroport)', 'Antananarivo — Agence AURODRIVE'];

@Component({
  selector: 'app-rental-request',
  imports: [FormsModule, RouterLink, ImgFallback],
  template: `
    @if (v(); as v) {
      @if (done(); as r) {
        <div class="max-w-2xl mx-auto card p-xl md:p-2xl flex flex-col gap-lg text-center items-center">
          <span class="material-symbols-outlined text-headline-md text-success" aria-hidden="true">check_circle</span>
          <span class="eyebrow">Demande envoyée</span>
          <h1 class="font-headline text-headline-md text-on-surface">Merci, votre demande est enregistrée.</h1>
          <p class="font-body text-body-md text-on-surface-variant">Référence : <strong class="font-mono text-on-surface">{{ r.ref }}</strong>. Elle est <strong>en attente de validation</strong> : ce n'est pas encore une réservation confirmée. Notre équipe vous répond rapidement.</p>
          <div class="flex flex-wrap justify-center gap-sm">
            <a [routerLink]="['/espace/demandes', r.ref]" class="btn-primary">Suivre ma demande</a>
            <a routerLink="/vehicules" class="btn-secondary">Retour au catalogue</a>
          </div>
        </div>
      } @else {
        <div class="flex flex-col gap-xl max-w-5xl mx-auto">
          <a [routerLink]="['/vehicules', v.id]" class="inline-flex items-center gap-xs min-h-[44px] font-label text-label-lg text-on-surface hover:text-warning w-fit"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_back</span>Retour à la fiche</a>
          <div class="flex flex-col gap-xs"><span class="eyebrow">Demande de location</span><h1 class="h1">Demander {{ v.name }}</h1></div>

          <ol class="grid grid-cols-5 gap-xs" aria-label="Étapes">
            @for (s of steps; track s; let i = $index) {
              <li class="flex flex-col gap-xs" [attr.aria-current]="step() === i + 1 ? 'step' : null">
                <span class="h-0.5" [class]="step() >= i + 1 ? 'bg-accent' : 'bg-outline'"></span>
                <span class="font-mono text-mono-sm uppercase hidden sm:block" [class]="step() === i + 1 ? 'text-on-surface' : 'text-on-surface-variant'">0{{ i + 1 }} / {{ s }}</span>
                <span class="font-mono text-mono-sm sm:hidden" [class]="step() === i + 1 ? 'text-on-surface' : 'text-on-surface-variant'">0{{ i + 1 }}</span>
              </li>
            }
          </ol>

          @if (err()) { <div role="alert" class="alert-error">{{ err() }}</div> }

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
            <section class="lg:col-span-8 card p-lg md:p-xl flex flex-col gap-lg">
              @switch (step()) {
                @case (1) {
                  <h2 class="h2">Véhicule sélectionné</h2>
                  <div class="flex flex-col sm:flex-row gap-lg">
                    <img [src]="v.gallery[0].src" [fallback]="v.fallback" [alt]="v.gallery[0].alt" class="w-full sm:w-64 aspect-[16/10] object-cover border border-outline rounded-xs">
                    <div class="flex flex-col gap-xs"><span class="font-mono text-mono-sm uppercase text-on-surface-variant">{{ v.brand }} · {{ v.category }}</span>
                      <strong class="font-headline text-headline-sm">{{ v.name }}</strong>
                      <span class="font-headline text-headline-md text-warning tabular-nums">{{ fmt(v.price) }} <span class="font-mono text-mono-sm text-on-surface-variant">/ jour</span></span>
                      <p class="font-body text-body-sm text-on-surface-variant">{{ v.rental.conditions }}</p></div>
                  </div>
                }
                @case (2) {
                  <h2 class="h2">Dates et lieu</h2>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-md">
                    <label class="flex flex-col gap-xs"><span class="lbl">Date de départ</span><input type="date" class="input" [min]="min" [(ngModel)]="start" name="s" (ngModelChange)="onStart()"></label>
                    <label class="flex flex-col gap-xs"><span class="lbl">Date de retour</span><input type="date" class="input" [min]="start || min" [(ngModel)]="end" name="e"></label>
                    <label class="flex flex-col gap-xs"><span class="lbl">Lieu de prise en charge</span>
                      <select class="input" [(ngModel)]="pickup" name="p">@for (p of places; track p) { <option>{{ p }}</option> }</select></label>
                    <label class="flex flex-col gap-xs"><span class="lbl">Lieu de restitution (si différent)</span>
                      <select class="input" [(ngModel)]="dropoff" name="d"><option value="">Identique à la prise en charge</option>@for (p of places; track p) { <option>{{ p }}</option> }</select></label>
                  </div>
                  @if (busy().length) {
                    <div class="p-md bg-warning-container text-on-warning-container rounded-xs font-body text-body-sm">
                      <strong>Périodes déjà réservées :</strong> @for (b of busy(); track b.id; let l = $last) { {{ fmtD(b.start) }} → {{ fmtD(b.end) }}{{ l ? '' : ' · ' }} }
                    </div>
                  }
                }
                @case (3) {
                  <h2 class="h2">Vos informations</h2>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-md">
                    <label class="flex flex-col gap-xs"><span class="lbl">Nom</span><input class="input bg-surface-variant" readonly [value]="user()?.lastName"></label>
                    <label class="flex flex-col gap-xs"><span class="lbl">Prénom</span><input class="input bg-surface-variant" readonly [value]="user()?.firstName"></label>
                    <label class="flex flex-col gap-xs"><span class="lbl">E-mail</span><input class="input bg-surface-variant" readonly [value]="user()?.email"></label>
                    <label class="flex flex-col gap-xs"><span class="lbl">Téléphone</span><input class="input" type="tel" inputmode="tel" [(ngModel)]="phone" name="ph"></label>
                    <label class="flex flex-col gap-xs sm:col-span-2"><span class="lbl">Informations complémentaires</span><textarea class="input py-sm min-h-[96px]" rows="3" maxlength="500" placeholder="Siège enfant, livraison, horaires…" [(ngModel)]="extra" name="x"></textarea></label>
                  </div>
                }
                @case (4) {
                  <h2 class="h2">Récapitulatif</h2>
                  <dl class="grid grid-cols-1 sm:grid-cols-2 gap-md">
                    @for (r of recap(); track r.l) { <div class="flex flex-col gap-xs pb-sm border-b border-outline"><dt class="font-mono text-mono-sm uppercase text-on-surface-variant">{{ r.l }}</dt><dd class="font-title text-title-md text-on-surface">{{ r.v }}</dd></div> }
                  </dl>
                }
                @case (5) {
                  <h2 class="h2">Confirmation</h2>
                  <p class="font-body text-body-md text-on-surface-variant">Votre demande sera étudiée par notre équipe. Le montant est une estimation calculée sur le tarif journalier ; il sera confirmé à la validation.</p>
                  <label class="flex items-start gap-sm cursor-pointer min-h-[44px]"><input type="checkbox" class="mt-1 w-4 h-4 rounded-xs border-outline-strong text-primary focus:ring-accent" [(ngModel)]="terms" name="t">
                    <span class="font-body text-body-sm text-on-surface">Je confirme l'exactitude de ces informations et j'accepte les conditions de location : {{ v.rental.conditions }}</span></label>
                }
              }
              <div class="flex flex-wrap justify-between gap-sm pt-md border-t border-outline">
                <button type="button" class="btn-secondary" [disabled]="step() === 1" (click)="back()">Précédent</button>
                @if (step() < 5) { <button type="button" class="btn-primary" (click)="next()">Continuer</button> }
                @else { <button type="button" class="btn-primary" [disabled]="submitting()" (click)="submit()">{{ submitting() ? 'Envoi…' : 'Envoyer ma demande' }}</button> }
              </div>
            </section>
            <aside class="lg:col-span-4 card p-lg flex flex-col gap-md lg:sticky lg:top-28" aria-label="Estimation">
              <span class="eyebrow">Estimation</span>
              <div class="flex justify-between font-body text-body-sm"><span class="text-on-surface-variant">Tarif journalier</span><span class="font-mono tabular-nums">{{ fmt(v.price) }}</span></div>
              <div class="flex justify-between font-body text-body-sm"><span class="text-on-surface-variant">Durée</span><span class="font-mono tabular-nums">{{ days() > 0 ? days() + ' j' : '—' }}</span></div>
              <div class="flex justify-between items-baseline pt-md border-t border-outline"><span class="lbl">Total estimé</span><span class="font-headline text-headline-sm text-warning tabular-nums">{{ days() > 0 ? fmt(days() * v.price) : '—' }}</span></div>
            </aside>
          </div>
        </div>
      }
    } @else {
      <div class="card p-2xl text-center flex flex-col items-center gap-md"><h1 class="h2">Véhicule introuvable</h1><a routerLink="/vehicules" class="btn-primary">Retour au catalogue</a></div>
    }`,
})
export class RentalRequest {
  private store = inject(Store); private auth = inject(AuthService);
  id = input.required<string>(); fmt = fmtAr; fmtD = fmtDate; steps = STEPS; places = PLACES; min = today();
  user = this.auth.user;
  v = computed(() => { const v = this.store.vehicle(this.id()); return v && v.status !== 'Désactivé' ? v : undefined; });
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

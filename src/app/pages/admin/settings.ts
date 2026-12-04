import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '../../core/store';
import { Confirm, PageHead, Toast } from '../../shared/ui';

@Component({
  selector: 'app-admin-settings',
  imports: [FormsModule, PageHead, Confirm],
  template: `
    <app-page-head title="Paramètres" sub="Informations de l'entreprise et préférences de la plateforme." />
    <form class="flex flex-col gap-lg" (ngSubmit)="save()">
      <section class="card p-lg md:p-xl flex flex-col gap-md"><h2 class="h2">Informations de l'entreprise</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-md">
          <label class="flex flex-col gap-xs"><span class="lbl">Nom</span><input class="input" name="c" [(ngModel)]="s.company"></label>
          <label class="flex flex-col gap-xs"><span class="lbl">E-mail</span><input class="input" type="email" name="e" [(ngModel)]="s.email"></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Téléphone</span><input class="input" name="p" [(ngModel)]="s.phone"></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Adresse</span><input class="input" name="a" [(ngModel)]="s.address"></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Devise</span><select class="input" name="cur" [(ngModel)]="s.currency"><option value="MGA">Ariary malgache (MGA / Ar)</option></select></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Langue</span><select class="input" name="l" [(ngModel)]="s.language"><option value="fr">Français</option></select></label>
        </div></section>
      <section class="card p-lg md:p-xl flex flex-col gap-md"><h2 class="h2">Conditions de location</h2>
        <textarea class="input py-sm min-h-[120px]" name="cond" rows="5" aria-label="Conditions de location" [(ngModel)]="s.conditions"></textarea></section>
      <section class="card p-lg md:p-xl flex flex-col gap-xs"><h2 class="h2 mb-sm">Notifications</h2>
        @for (n of notifs; track n.k) { <label class="flex items-center gap-sm min-h-[44px] cursor-pointer"><input type="checkbox" class="w-4 h-4 rounded-xs border-outline-strong text-primary focus:ring-accent" [name]="n.k" [(ngModel)]="$any(s)[n.k]"><span class="font-body text-body-md">{{ n.l }}</span></label> }</section>
      <div class="flex justify-end"><button type="submit" class="btn-primary">Enregistrer les paramètres</button></div>
    </form>
    <section class="card p-lg md:p-xl flex flex-wrap items-center justify-between gap-md"><div><h2 class="h2">Données de démonstration</h2><p class="font-body text-body-sm text-on-surface-variant">Remet la base de démonstration locale à son état initial.</p></div>
      <button class="btn-danger" type="button" (click)="ask.set(true)">Réinitialiser la démo</button></section>
    <app-confirm [open]="ask()" title="Réinitialiser les données ?" message="Toutes les modifications locales (véhicules, demandes, comptes créés) seront perdues." confirmLabel="Réinitialiser" [danger]="true" (cancel)="ask.set(false)" (confirm)="reset()" />`,
})
export class AdminSettings {
  private store = inject(Store); private toast = inject(Toast);
  s = structuredClone(this.store.settings()); ask = signal(false);
  notifs = [{ k: 'notifNewRequest', l: 'Nouvelle demande de location' }, { k: 'notifPayment', l: 'Paiement reçu' }, { k: 'notifReturn', l: 'Retour de véhicule' }];
  save() { try { this.store.saveSettings({ ...this.s, rolePerms: this.store.settings().rolePerms }); this.toast.ok('Paramètres enregistrés.'); } catch (e) { this.toast.err(e); } }
  reset() { this.ask.set(false); this.store.reset(); this.s = structuredClone(this.store.settings()); this.toast.ok('Données de démonstration réinitialisées.'); }
}

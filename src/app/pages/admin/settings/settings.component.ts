import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '../../../core/store';
import { Confirm, PageHead, Toast } from '../../../shared/ui';

@Component({
  selector: 'app-admin-settings',
  imports: [FormsModule, PageHead, Confirm],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class AdminSettings {
  private store = inject(Store); private toast = inject(Toast);
  s = structuredClone(this.store.settings()); ask = signal(false);
  notifs = [{ k: 'notifNewRequest', l: 'Nouvelle demande de location' }, { k: 'notifPayment', l: 'Paiement reçu' }, { k: 'notifReturn', l: 'Retour de véhicule' }];
  save() { try { this.store.saveSettings({ ...this.s, rolePerms: this.store.settings().rolePerms }); this.toast.ok('Paramètres enregistrés.'); } catch (e) { this.toast.err(e); } }
  reset() { this.ask.set(false); this.store.reset(); this.s = structuredClone(this.store.settings()); this.toast.ok('Données de démonstration réinitialisées.'); }
}

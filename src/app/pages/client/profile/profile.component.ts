import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { fmtDate } from '../../../core/utils';
import { PageHead, Toast } from '../../../shared/ui';
import { Base } from '../client-base';

@Component({
  selector: 'app-client-profile',
  imports: [FormsModule, PageHead],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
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

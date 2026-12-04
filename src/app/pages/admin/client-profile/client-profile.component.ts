import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '../../../core/store';
import { fmtAr, fmtDate, initials } from '../../../core/utils';
import { AuthService } from '../../../core/auth';
import { Badge, Confirm, Modal, Toast } from '../../../shared/ui';

@Component({
  selector: 'app-admin-client-profile',
  imports: [FormsModule, RouterLink, Badge, Confirm, Modal],
  templateUrl: './client-profile.component.html',
  styleUrl: './client-profile.component.scss',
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

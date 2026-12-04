import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/auth';
import { PERMS, Perm, ROLE_LABEL, Role, User } from '../../../core/models';
import { Store } from '../../../core/store';
import { fmtDate, fmtDateTime } from '../../../core/utils';
import { Badge, Confirm, Modal, PageHead, Toast } from '../../../shared/ui';

type AdminRole = Exclude<Role, 'client'>;

const ROLES: AdminRole[] = ['super_admin', 'gestionnaire', 'agent', 'comptable'];

@Component({
  selector: 'app-admin-admins',
  imports: [FormsModule, Badge, PageHead, Modal, Confirm],
  templateUrl: './admins.component.html',
  styleUrl: './admins.component.scss',
})
export class AdminAdmins {
  private store = inject(Store); private auth = inject(AuthService); private toast = inject(Toast);
  me = this.auth.user; roles = ROLES; label = ROLE_LABEL; perms = PERMS; d = fmtDate; dt = fmtDateTime;
  addOpen = signal(false); permOpen = signal(false); toggle = signal<User | null>(null); err = signal(''); q = signal('');
  nf = { firstName: '', lastName: '', email: '', phone: '', role: 'agent' as Role, password: '' };
  list = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.store.admins().filter(a => !q || `${a.firstName} ${a.lastName} ${a.email}`.toLowerCase().includes(q));
  });
  has = (r: AdminRole, p: Perm) => this.store.settings().rolePerms[r].includes(p);
  togglePerm(r: AdminRole, p: Perm) { const cur = this.store.settings().rolePerms[r]; try { this.store.setRolePerms(r, cur.includes(p) ? cur.filter(x => x !== p) : [...cur, p]); } catch (e) { this.toast.err(e); } }
  setRole(a: User, r: Role) { try { this.store.setUserRole(a.id, r); this.toast.ok('Rôle modifié.'); } catch (e) { this.toast.err(e); } }
  doToggle() { const a = this.toggle(); this.toggle.set(null); if (a) try { this.store.setUserActive(a.id, !a.active); this.toast.ok('Compte mis à jour.'); } catch (e) { this.toast.err(e); } }
  create() { this.err.set(''); const n = this.nf;
    if (!n.firstName.trim() || !n.lastName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.email)) return this.err.set('Renseignez prénom, nom et une adresse e-mail valide.');
    try { this.store.createAdmin(n); this.addOpen.set(false); this.nf = { firstName: '', lastName: '', email: '', phone: '', role: 'agent', password: '' }; this.toast.ok('Administrateur créé.'); } catch (e) { this.err.set((e as Error).message); } }
}

import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth';
import { PERMS, Perm, ROLE_LABEL, Role, User } from '../../core/models';
import { Store } from '../../core/store';
import { fmtDate, fmtDateTime } from '../../core/utils';
import { Badge, Confirm, Modal, PageHead, Toast } from '../../shared/ui';

type AdminRole = Exclude<Role, 'client'>;
const ROLES: AdminRole[] = ['super_admin', 'gestionnaire', 'agent', 'comptable'];

@Component({
  selector: 'app-admin-admins',
  imports: [FormsModule, Badge, PageHead, Modal, Confirm],
  template: `
    <app-page-head title="Gestion des administrateurs" sub="Gérez les comptes internes et leurs permissions.">
      <div class="flex flex-wrap gap-sm"><button class="btn-secondary" (click)="permOpen.set(true)">Gérer les permissions</button><button class="btn-primary" (click)="addOpen.set(true)"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">add</span>Ajouter un administrateur</button></div>
    </app-page-head>
    <section class="card overflow-hidden"><div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead><tr class="thead"><th class="th">Nom</th><th class="th hidden md:table-cell">E-mail</th><th class="th">Rôle</th><th class="th hidden lg:table-cell">Créé le</th><th class="th hidden lg:table-cell">Dernière connexion</th><th class="th">Statut</th><th class="th text-right">Actions</th></tr></thead>
        <tbody class="tbody">
          @for (a of list(); track a.id) {
            <tr class="hover:bg-surface-container-low"><td class="th text-on-surface">{{ a.firstName }} {{ a.lastName }}</td><td class="th hidden md:table-cell text-on-surface-variant">{{ a.email }}</td>
              <td class="th"><select class="input !min-h-[36px] !py-0" [attr.aria-label]="'Rôle de ' + a.firstName" [ngModel]="a.role" (ngModelChange)="setRole(a, $event)" [disabled]="a.id === me()?.id">@for (r of roles; track r) { <option [value]="r">{{ label[r] }}</option> }</select></td>
              <td class="th hidden lg:table-cell tabular-nums text-on-surface-variant">{{ d(a.createdAt) }}</td><td class="th hidden lg:table-cell tabular-nums text-on-surface-variant">{{ a.lastLogin ? dt(a.lastLogin) : '—' }}</td>
              <td class="th"><app-badge [label]="a.active ? 'Actif' : 'Inactif'" /></td>
              <td class="th text-right">@if (a.id !== me()?.id) { <button class="btn-mini" [class.!text-error]="a.active" (click)="toggle.set(a)">{{ a.active ? 'Désactiver' : 'Réactiver' }}</button> }</td></tr>
          }
        </tbody>
      </table></div></section>

    <app-modal [open]="addOpen()" title="Ajouter un administrateur" eyebrow="Compte interne" (closed)="addOpen.set(false)">
      @if (err()) { <div role="alert" class="alert-error">{{ err() }}</div> }
      <form class="grid grid-cols-1 sm:grid-cols-2 gap-md" (ngSubmit)="create()">
        <label class="flex flex-col gap-xs"><span class="lbl">Prénom</span><input class="input" name="f" required [(ngModel)]="nf.firstName"></label>
        <label class="flex flex-col gap-xs"><span class="lbl">Nom</span><input class="input" name="l" required [(ngModel)]="nf.lastName"></label>
        <label class="flex flex-col gap-xs sm:col-span-2"><span class="lbl">E-mail</span><input class="input" type="email" name="e" required [(ngModel)]="nf.email"></label>
        <label class="flex flex-col gap-xs"><span class="lbl">Téléphone</span><input class="input" name="p" [(ngModel)]="nf.phone"></label>
        <label class="flex flex-col gap-xs"><span class="lbl">Rôle</span><select class="input" name="r" [(ngModel)]="nf.role">@for (r of roles; track r) { <option [value]="r">{{ label[r] }}</option> }</select></label>
        <label class="flex flex-col gap-xs sm:col-span-2"><span class="lbl">Mot de passe initial</span><input class="input" type="password" name="pw" autocomplete="new-password" placeholder="8 caractères min." [(ngModel)]="nf.password"></label>
        <div class="sm:col-span-2 flex justify-end gap-sm pt-md border-t border-outline"><button type="button" class="btn-secondary" (click)="addOpen.set(false)">Annuler</button><button type="submit" class="btn-primary">Créer le compte</button></div>
      </form></app-modal>

    <app-modal [open]="permOpen()" title="Permissions par rôle" eyebrow="Accès" [wide]="true" (closed)="permOpen.set(false)">
      <div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead><tr class="thead"><th class="th">Module</th>@for (r of roles; track r) { <th class="th text-center">{{ label[r] }}</th> }</tr></thead>
        <tbody class="tbody">@for (p of perms; track p.key) { <tr><td class="th">{{ p.label }}</td>
          @for (r of roles; track r) { <td class="th text-center"><input type="checkbox" class="w-5 h-5 rounded-xs border-outline-strong text-primary focus:ring-accent" [attr.aria-label]="p.label + ' — ' + label[r]" [checked]="has(r, p.key)" [disabled]="r === 'super_admin'" (change)="togglePerm(r, p.key)"></td> }</tr> }</tbody></table></div>
      <p class="font-body text-body-sm text-on-surface-variant">Démo : ces règles sont appliquées dans l'application. En production, elles doivent être vérifiées côté serveur.</p>
    </app-modal>
    <app-confirm [open]="!!toggle()" [title]="toggle()?.active ? 'Désactiver ce compte ?' : 'Réactiver ce compte ?'" message="Un compte désactivé ne peut plus accéder à l'administration." [confirmLabel]="toggle()?.active ? 'Désactiver' : 'Réactiver'" [danger]="!!toggle()?.active" (cancel)="toggle.set(null)" (confirm)="doToggle()" />`,
})
export class AdminAdmins {
  private store = inject(Store); private auth = inject(AuthService); private toast = inject(Toast);
  me = this.auth.user; roles = ROLES; label = ROLE_LABEL; perms = PERMS; d = fmtDate; dt = fmtDateTime;
  addOpen = signal(false); permOpen = signal(false); toggle = signal<User | null>(null); err = signal('');
  nf = { firstName: '', lastName: '', email: '', phone: '', role: 'agent' as Role, password: '' };
  list = computed(() => this.store.admins());
  has = (r: AdminRole, p: Perm) => this.store.settings().rolePerms[r].includes(p);
  togglePerm(r: AdminRole, p: Perm) { const cur = this.store.settings().rolePerms[r]; try { this.store.setRolePerms(r, cur.includes(p) ? cur.filter(x => x !== p) : [...cur, p]); } catch (e) { this.toast.err(e); } }
  setRole(a: User, r: Role) { try { this.store.setUserRole(a.id, r); this.toast.ok('Rôle modifié.'); } catch (e) { this.toast.err(e); } }
  doToggle() { const a = this.toggle(); this.toggle.set(null); if (a) try { this.store.setUserActive(a.id, !a.active); this.toast.ok('Compte mis à jour.'); } catch (e) { this.toast.err(e); } }
  create() { this.err.set(''); const n = this.nf;
    if (!n.firstName.trim() || !n.lastName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.email)) return this.err.set('Renseignez prénom, nom et une adresse e-mail valide.');
    try { this.store.createAdmin(n); this.addOpen.set(false); this.nf = { firstName: '', lastName: '', email: '', phone: '', role: 'agent', password: '' }; this.toast.ok('Administrateur créé.'); } catch (e) { this.err.set((e as Error).message); } }
}

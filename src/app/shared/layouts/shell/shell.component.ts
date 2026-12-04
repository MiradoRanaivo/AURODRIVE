import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../../core/auth';
import { Perm, ROLE_LABEL } from '../../../core/models';
import { Store } from '../../../core/store';
import { fmtDate, initials } from '../../../core/utils';

interface NavItem { label: string; icon: string; link: string; perm?: Perm; exact?: boolean }

interface NavGroup { title: string; items: NavItem[] }

const ADMIN_NAV: NavGroup[] = [
  { title: 'Principal', items: [
    { label: "Vue d'ensemble", icon: 'dashboard', link: '/admin', exact: true },
    { label: 'Calendrier', icon: 'calendar_month', link: '/admin/calendrier', perm: 'rentals' }] },
  { title: 'Gestion', items: [
    { label: 'Véhicules', icon: 'directions_car', link: '/admin/vehicules', perm: 'vehicles' },
    { label: 'Demandes de location', icon: 'assignment', link: '/admin/demandes', perm: 'requests' },
    { label: 'Locations', icon: 'key', link: '/admin/locations', perm: 'rentals' },
    { label: 'Clients', icon: 'group', link: '/admin/clients', perm: 'clients' }] },
  { title: 'Finances', items: [
    { label: 'Paiements', icon: 'payments', link: '/admin/paiements', perm: 'payments' },
    { label: 'Rapports', icon: 'bar_chart', link: '/admin/rapports', perm: 'reports' }] },
  { title: 'Administration', items: [
    { label: 'Administrateurs', icon: 'admin_panel_settings', link: '/admin/administrateurs', perm: 'admins' },
    { label: 'Paramètres', icon: 'settings', link: '/admin/parametres', perm: 'settings' }] },
];

const CLIENT_NAV: NavGroup[] = [
  { title: 'Mon espace', items: [
    { label: "Vue d'ensemble", icon: 'dashboard', link: '/espace', exact: true },
    { label: 'Mes demandes', icon: 'assignment', link: '/espace/demandes' },
    { label: 'Historique', icon: 'history', link: '/espace/historique' },
    { label: 'Mon profil', icon: 'person', link: '/espace/profil' }] },
  { title: 'Catalogue', items: [{ label: 'Nos véhicules', icon: 'directions_car', link: '/vehicules' }] },
];

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class Shell {
  private router = inject(Router); private route = inject(ActivatedRoute); private auth = inject(AuthService);
  store = inject(Store); fmtDate = fmtDate;
  admin = signal(this.route.snapshot.data['mode'] === 'admin');
  open = signal(false); notif = signal(false); menu = signal(false);
  title = signal(''); group = signal('Principal');
  groups = computed(() => (this.admin() ? ADMIN_NAV : CLIENT_NAV).map(g => ({ ...g, items: g.items.filter(i => !i.perm || this.auth.can(i.perm)) })).filter(g => g.items.length));
  pending = computed(() => this.store.rentals().filter(r => r.status === 'En attente').length);
  latest = computed(() => this.store.rentals().filter(r => r.status === 'En attente').sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4));
  ini = computed(() => { const u = this.auth.user(); return u ? initials(u.firstName, u.lastName) : ''; });
  fullName = computed(() => { const u = this.auth.user(); return u ? `${u.firstName} ${u.lastName}` : ''; });
  short = computed(() => { const u = this.auth.user(); return u ? `${u.firstName[0]}. ${u.lastName}` : ''; });
  roleLabel = computed(() => { const r = this.auth.role(); return r ? ROLE_LABEL[r] : ''; });
  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed(inject(DestroyRef))).subscribe(() => this.update());
    this.update();
  }
  private update() {
    let r = this.router.routerState.snapshot.root; while (r.firstChild) r = r.firstChild;
    this.title.set(r.data['title'] ?? ''); this.group.set(r.data['group'] ?? 'Principal');
    this.open.set(false); this.notif.set(false); this.menu.set(false);
  }
  search(q: string) { this.router.navigate(['/admin/demandes'], { queryParams: { q: q.trim() || null } }); }
  logout() { this.auth.logout(); this.router.navigateByUrl('/connexion'); }
}

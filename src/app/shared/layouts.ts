import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth';
import { Perm, ROLE_LABEL } from '../core/models';
import { Store } from '../core/store';
import { fmtDate, initials } from '../core/utils';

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

/** Coque dashboard : sidebar + header (admin et client partagent exactement la même structure visuelle). */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen flex flex-col lg:flex-row">
      <a href="#contenu" class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-primary focus:text-on-primary focus:p-md">Aller au contenu</a>

      <aside id="admin-sidebar" [class]="open() ? 'flex' : 'hidden lg:flex'"
             class="lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-surface-container border-r border-outline flex-col justify-between p-lg">
        <div class="flex flex-col gap-lg">
          <div class="flex items-center justify-between pb-md border-b border-outline">
            <a [routerLink]="admin() ? '/admin' : '/espace'" class="font-headline text-headline-sm tracking-widest text-on-surface uppercase">AURO<span class="text-warning">DRIVE</span></a>
            <span class="px-sm py-xs bg-surface-variant text-warning font-mono text-label-sm uppercase rounded-xs">{{ admin() ? 'Admin' : 'Client' }}</span>
          </div>
          <nav [attr.aria-label]="admin() ? 'Navigation administrateur' : 'Navigation espace client'" class="flex flex-col gap-md">
            @for (g of groups(); track g.title) {
              <div class="flex flex-col gap-xs">
                <span class="px-sm font-mono text-mono-sm uppercase text-on-surface-variant">{{ g.title }}</span>
                @for (i of g.items; track i.link) {
                  <a [routerLink]="i.link" routerLinkActive="bg-surface-container-low border-l-2 border-accent !text-on-surface" #rla="routerLinkActive"
                     [routerLinkActiveOptions]="{ exact: !!i.exact }" [attr.aria-current]="rla.isActive ? 'page' : null"
                     class="flex items-center gap-sm px-sm min-h-[40px] rounded-xs font-label text-label-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors">
                    <span class="material-symbols-outlined text-title-lg" [class.text-warning]="rla.isActive" aria-hidden="true">{{ i.icon }}</span>
                    <span>{{ i.label }}</span>
                    @if (i.link === '/admin/demandes' && pending() > 0) { <span class="ml-auto font-mono text-mono-sm text-warning">{{ pending() }}</span> }
                  </a>
                }
              </div>
            }
          </nav>
        </div>
        <div class="pt-md border-t border-outline flex flex-col gap-sm">
          <div class="flex items-center gap-sm px-sm py-xs">
            <span class="w-8 h-8 rounded-xs bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0">{{ ini() }}</span>
            <div class="flex flex-col min-w-0">
              <span class="font-label text-label-md text-on-surface truncate">{{ fullName() }}</span>
              <span class="font-mono text-mono-sm text-on-surface-variant">{{ roleLabel() }}</span>
            </div>
          </div>
          <button type="button" (click)="logout()" class="flex items-center gap-sm px-sm min-h-[40px] font-body text-body-sm text-error hover:underline text-left">
            <span class="material-symbols-outlined text-title-lg" aria-hidden="true">logout</span><span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <div class="flex-1 flex flex-col min-w-0">
        <header class="sticky top-0 z-20 bg-surface-container border-b border-outline px-lg md:px-xl h-20 flex items-center justify-between gap-md">
          <div class="flex items-center gap-md">
            <button type="button" aria-label="Ouvrir le menu" [attr.aria-expanded]="open()" (click)="open.set(!open())" class="lg:hidden btn-icon !text-on-surface">
              <span class="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>
            </button>
            <div class="flex flex-col">
              <span class="font-mono text-mono-sm uppercase text-on-surface-variant">{{ admin() ? 'AURODRIVE Admin' : 'AURODRIVE Espace client' }} / {{ group() }}</span>
              <span class="font-title text-title-md text-on-surface">{{ title() }}</span>
            </div>
          </div>
          <div class="flex items-center gap-md">
            @if (admin()) {
              <label class="hidden md:flex relative items-center w-64">
                <span class="sr-only">Rechercher</span>
                <span class="material-symbols-outlined absolute left-sm text-title-lg text-on-surface-variant pointer-events-none" aria-hidden="true">search</span>
                <input type="search" placeholder="Rechercher une référence, client…" (keydown.enter)="search($any($event.target).value)"
                       class="w-full min-h-[40px] pl-xl pr-md bg-surface-container-low border border-outline rounded-sm font-body text-body-sm placeholder:text-on-surface-variant focus:border-accent focus:ring-0 focus:outline-none">
              </label>
              <div class="relative">
                <button type="button" aria-label="Notifications" [attr.aria-expanded]="notif()" (click)="notif.set(!notif()); menu.set(false)" class="relative btn-icon">
                  <span class="material-symbols-outlined text-title-lg" aria-hidden="true">notifications</span>
                  @if (pending() > 0) { <span class="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent"></span> }
                </button>
                @if (notif()) {
                  <div class="absolute right-0 mt-sm w-80 max-w-[85vw] card shadow-[0_14px_35px_rgba(25,30,35,0.08)] z-30">
                    <div class="px-md py-sm border-b border-outline font-mono text-mono-sm uppercase text-on-surface-variant">Demandes à traiter ({{ pending() }})</div>
                    <ul class="divide-y divide-outline max-h-72 overflow-y-auto">
                      @for (r of latest(); track r.id) {
                        <li><a [routerLink]="['/admin/demandes', r.ref]" (click)="notif.set(false)" class="flex flex-col px-md py-sm hover:bg-surface-container-low">
                          <span class="font-mono text-mono-sm text-on-surface">{{ r.ref }} · {{ store.vehicleName(r.vehicleId) }}</span>
                          <span class="font-body text-body-sm text-on-surface-variant">{{ store.userName(r.userId) }} · {{ fmtDate(r.start) }}</span></a></li>
                      } @empty { <li class="px-md py-md font-body text-body-sm text-on-surface-variant">Aucune demande en attente.</li> }
                    </ul>
                  </div>
                }
              </div>
            }
            <div class="relative">
              <button type="button" (click)="menu.set(!menu()); notif.set(false)" [attr.aria-expanded]="menu()" aria-haspopup="menu" class="hidden sm:flex items-center gap-sm pl-sm border-l border-outline min-h-[40px]">
                <span class="w-8 h-8 rounded-xs bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center">{{ ini() }}</span>
                <span class="font-label text-label-md text-on-surface">{{ short() }}</span>
              </button>
              @if (menu()) {
                <div role="menu" class="absolute right-0 mt-sm w-48 card shadow-[0_14px_35px_rgba(25,30,35,0.08)] z-30 flex flex-col">
                  <a role="menuitem" [routerLink]="admin() ? '/admin/profil' : '/espace/profil'" (click)="menu.set(false)" class="px-md min-h-[44px] flex items-center font-body text-body-sm hover:bg-surface-container-low">Mon profil</a>
                  <a role="menuitem" routerLink="/" class="px-md min-h-[44px] flex items-center font-body text-body-sm hover:bg-surface-container-low">Voir le site</a>
                  <button role="menuitem" type="button" (click)="logout()" class="px-md min-h-[44px] flex items-center font-body text-body-sm text-error hover:bg-surface-container-low text-left">Déconnexion</button>
                </div>
              }
            </div>
          </div>
        </header>
        <main id="contenu" class="flex-1 p-lg md:p-xl flex flex-col gap-xl max-w-[1440px] w-full"><router-outlet /></main>
      </div>
    </div>`,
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

/* ---------- Coque publique (header + footer de la maquette) ---------- */
@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen flex flex-col">
      <header class="sticky top-0 z-30 bg-surface-container border-b border-outline">
        <div class="max-w-[1440px] mx-auto px-lg md:px-2xl h-20 flex items-center justify-between gap-lg">
          <a routerLink="/" class="font-headline text-headline-sm tracking-widest text-on-surface uppercase">AURO<span class="text-warning">DRIVE</span></a>
          <nav aria-label="Navigation principale" class="hidden lg:flex items-center gap-xl">
            @for (l of links; track l.label) {
              @if (l.route) {
                <a [routerLink]="l.route" routerLinkActive="!text-warning border-b border-accent pb-xs" [routerLinkActiveOptions]="{ exact: l.route === '/' }" class="font-label text-label-lg text-on-surface-variant hover:text-warning transition-colors duration-state-change">{{ l.label }}</a>
              } @else {
                <a [href]="l.href" class="font-label text-label-lg text-on-surface-variant hover:text-warning transition-colors duration-state-change">{{ l.label }}</a>
              }
            }
          </nav>
          <div class="hidden md:flex items-center gap-sm">
            @if (auth.isLoggedIn()) {
              <a [routerLink]="auth.isAdmin() ? '/admin' : '/espace'" class="inline-flex items-center justify-center min-h-[40px] px-md bg-primary text-on-primary border border-primary rounded-xs font-label text-label-md uppercase tracking-wider hover:bg-accent hover:border-accent hover:text-on-accent transition-colors duration-state-change">{{ auth.isAdmin() ? 'Administration' : 'Mon espace' }}</a>
              <button type="button" (click)="logout()" class="inline-flex items-center justify-center min-h-[40px] px-md bg-surface-container text-on-surface border border-outline-strong rounded-xs font-label text-label-md uppercase tracking-wider hover:border-primary transition-colors duration-state-change">Déconnexion</button>
            } @else {
              <a routerLink="/connexion" class="inline-flex items-center justify-center min-h-[40px] px-md bg-surface-container text-on-surface border border-outline-strong rounded-xs font-label text-label-md uppercase tracking-wider hover:border-primary transition-colors duration-state-change">Connexion</a>
              <a routerLink="/inscription" class="inline-flex items-center justify-center min-h-[40px] px-md bg-primary text-on-primary border border-primary rounded-xs font-label text-label-md uppercase tracking-wider hover:bg-accent hover:border-accent hover:text-on-accent transition-colors duration-state-change">Inscription</a>
            }
          </div>
          <button type="button" aria-label="Ouvrir le menu" [attr.aria-expanded]="open()" (click)="open.set(!open())" class="lg:hidden btn-icon"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span></button>
        </div>
        @if (open()) {
          <nav aria-label="Menu mobile" class="lg:hidden bg-surface-container border-t border-outline px-lg py-md flex flex-col gap-sm">
            @for (l of links; track l.label) {
              @if (l.route) { <a [routerLink]="l.route" (click)="open.set(false)" class="py-sm min-h-[44px] flex items-center font-label text-label-lg text-on-surface-variant border-b border-outline">{{ l.label }}</a> }
              @else { <a [href]="l.href" class="py-sm min-h-[44px] flex items-center font-label text-label-lg text-on-surface-variant border-b border-outline">{{ l.label }}</a> }
            }
            @if (auth.isLoggedIn()) {
              <div class="grid grid-cols-2 gap-sm pt-sm">
                <a [routerLink]="auth.isAdmin() ? '/admin' : '/espace'" (click)="open.set(false)" class="inline-flex items-center justify-center min-h-[44px] bg-primary text-on-primary rounded-xs font-label text-label-md uppercase">Mon espace</a>
                <button type="button" (click)="logout()" class="inline-flex items-center justify-center min-h-[44px] border border-outline-strong rounded-xs font-label text-label-md uppercase text-on-surface">Déconnexion</button>
              </div>
            } @else {
              <div class="grid grid-cols-2 gap-sm pt-sm">
                <a routerLink="/connexion" (click)="open.set(false)" class="inline-flex items-center justify-center min-h-[44px] border border-outline-strong rounded-xs font-label text-label-md uppercase text-on-surface">Connexion</a>
                <a routerLink="/inscription" (click)="open.set(false)" class="inline-flex items-center justify-center min-h-[44px] bg-primary text-on-primary rounded-xs font-label text-label-md uppercase">Inscription</a>
              </div>
            }
          </nav>
        }
      </header>

      <main class="flex-1 max-w-[1440px] w-full mx-auto px-lg md:px-2xl pt-xl pb-section"><router-outlet /></main>

      <footer id="contact" class="bg-surface-dark text-on-surface-dark border-t border-outline-strong">
        <div class="max-w-[1440px] mx-auto px-lg md:px-2xl pt-2xl pb-lg">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-xl pb-2xl">
            <div class="flex flex-col gap-md">
              <a routerLink="/" class="font-headline text-headline-sm tracking-widest uppercase text-on-surface-dark">AURO<span class="text-accent">DRIVE</span></a>
              <p class="font-body text-body-sm text-outline-strong max-w-xs">Votre partenaire automobile à Antananarivo. Des véhicules de caractère et une expérience pensée autour de vos envies.</p>
            </div>
            <div class="flex flex-col gap-sm">
              <h3 class="font-label text-label-lg uppercase text-on-surface-dark mb-xs">Navigation</h3>
              <a routerLink="/" class="font-body text-body-sm text-outline-strong hover:text-accent transition-colors">Accueil</a>
              <a routerLink="/vehicules" class="font-body text-body-sm text-outline-strong hover:text-accent transition-colors">Nos véhicules</a>
              <a href="/accueil/index.html#about" class="font-body text-body-sm text-outline-strong hover:text-accent transition-colors">À propos</a>
              <a href="/accueil/index.html#services" class="font-body text-body-sm text-outline-strong hover:text-accent transition-colors">Services</a>
            </div>
            <div class="flex flex-col gap-sm">
              <h3 class="font-label text-label-lg uppercase text-on-surface-dark mb-xs">Services</h3>
              <a routerLink="/vehicules" class="font-body text-body-sm text-outline-strong hover:text-accent transition-colors">Location de véhicules</a>
              <a routerLink="/vehicules" class="font-body text-body-sm text-outline-strong hover:text-accent transition-colors">Demande de location</a>
              <a routerLink="/connexion" class="font-body text-body-sm text-outline-strong hover:text-accent transition-colors">Espace client</a>
            </div>
            <div class="flex flex-col gap-sm">
              <h3 class="font-label text-label-lg uppercase text-on-surface-dark mb-xs">Contact</h3>
              <p class="font-body text-body-sm text-outline-strong">Antananarivo, Madagascar</p>
              <a href="mailto:contact@aurodrive.mg" class="font-mono text-mono-sm text-accent hover:underline">contact@aurodrive.mg</a>
            </div>
          </div>
          <div class="border-t border-outline-strong pt-lg flex flex-wrap items-center justify-between gap-md font-mono text-mono-sm text-outline-strong">
            <span>© 2026 AURODRIVE. Tous droits réservés.</span><span>Antananarivo · Madagascar</span>
          </div>
        </div>
      </footer>
    </div>`,
})
export class PublicLayout {
  auth = inject(AuthService); private router = inject(Router);
  open = signal(false);
  links = [
    { label: 'Accueil', route: '/' }, { label: 'Nos véhicules', route: '/vehicules' },
    { label: 'À propos', href: '/accueil/index.html#about' }, { label: 'Services', href: '/accueil/index.html#services' }, { label: 'Contact', href: '#contact' },
  ] as { label: string; route?: string; href?: string }[];
  logout() { this.auth.logout(); this.open.set(false); this.router.navigateByUrl('/'); }
}

/* ---------- Coque connexion / inscription ---------- */
@Component({
  selector: 'app-auth-shell',
  imports: [RouterLink],
  template: `
    <div class="min-h-screen flex flex-col">
      <header class="bg-surface-container border-b border-outline">
        <div class="max-w-[1440px] mx-auto px-lg md:px-2xl h-20 flex items-center justify-between gap-lg">
          <a routerLink="/" class="font-headline text-headline-sm tracking-widest text-on-surface uppercase">AURO<span class="text-warning">DRIVE</span></a>
          <a routerLink="/vehicules" class="inline-flex items-center gap-xs min-h-[44px] font-label text-label-lg text-on-surface-variant hover:text-warning transition-colors duration-state-change">
            <span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_back</span><span>Retour au catalogue</span>
          </a>
        </div>
      </header>
      <main class="flex-1 grid grid-cols-1 lg:grid-cols-12">
        <aside class="hidden lg:flex lg:col-span-5 relative bg-surface-dark text-on-surface-dark flex-col justify-between p-2xl overflow-hidden">
          <img [src]="img()" [alt]="alt()" class="absolute inset-0 w-full h-full object-cover opacity-30">
          <div class="absolute inset-0 bg-surface-dark/70" aria-hidden="true"></div>
          <div class="relative z-10 flex items-center gap-md"><span class="w-8 h-px bg-accent" aria-hidden="true"></span><span class="font-mono text-label-sm uppercase text-on-surface-dark">{{ eyebrow() }}</span></div>
          <div class="relative z-10 flex flex-col gap-md max-w-md">
            <h2 class="font-headline text-headline-lg text-on-surface-dark text-balance">{{ heading() }}</h2>
            <p class="font-body text-body-md text-on-surface-dark text-pretty">{{ text() }}</p>
          </div>
          <div class="relative z-10 border-t border-outline-strong pt-md flex items-center justify-between font-mono text-mono-sm text-on-surface-dark"><span>Antananarivo · Madagascar</span><span>{{ foot() }}</span></div>
        </aside>
        <section class="lg:col-span-7 flex items-center justify-center p-lg md:p-2xl">
          <div class="w-full bg-surface-container border border-outline rounded-xs p-xl md:p-2xl" [class]="wide() ? 'max-w-lg' : 'max-w-md'"><ng-content /></div>
        </section>
      </main>
    </div>`,
})
export class AuthShell {
  img = input.required<string>(); alt = input(''); eyebrow = input(''); heading = input(''); text = input(''); foot = input(''); wide = input(false);
}

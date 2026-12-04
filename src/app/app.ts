import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from './core/auth';
import { Store } from './core/store';
import { About } from './pages/public/about/about.component';
import { Contact } from './pages/public/contact/contact.component';
import { Liste } from './pages/public/liste/liste.component';
import { Services } from './pages/public/services/services.component';
import { Toasts } from './shared/ui';

/** Pages qui gèrent leur propre en-tête (back-office, espace client, authentification). */
const OWN_HEADER = ['/admin', '/espace', '/connexion', '/inscription', '/reinitialiser'];

/**
 * Racine de l'application : header du site vitrine, route active, sections des menus
 * de l'accueil (véhicules, à propos, services, contact) puis footer.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Toasts, Liste, About, Services, Contact],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  auth = inject(AuthService);
  private router = inject(Router);
  private store = inject(Store);
  open = signal(false);

  /** Menus du header, une page dédiée par entrée. */
  links = [
    { label: 'Accueil', route: '/' },
    { label: 'Nos véhicules', route: '/vehicules' },
    { label: 'À propos', route: '/a-propos' },
    { label: 'Services', route: '/services' },
    { label: 'Contact', route: '/contact' },
  ];

  /** Véhicules affichés dans la section « Nos véhicules » de l'accueil. */
  vehicles = computed(() => this.store.publicVehicles());

  private url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(e => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  /** Le header (et le footer) public reste visible sur toutes les pages sauf le back-office et l'authentification. */
  showHeader = computed(() => !OWN_HEADER.some(p => this.url().startsWith(p)));

  /** Les sections des menus sont affichées sur la page d'accueil. */
  isHome = computed(() => this.url().split(/[?#]/)[0] === '/');

  logout() {
    this.auth.logout();
    this.open.set(false);
    this.router.navigateByUrl('/');
  }
}

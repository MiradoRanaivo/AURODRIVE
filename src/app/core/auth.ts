import { Injectable, Injector, computed, inject, signal } from '@angular/core';
import { Perm, Role, User } from './models';
import { Store } from './store';
import { hashPassword, pad } from './utils';

const SESSION = 'aurodrive.session', RESETS = 'aurodrive.resets', MAX_TRIES = 5, LOCK_MS = 60_000;

export class AuthError extends Error {}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private injector = inject(Injector);
  private store = () => this.injector.get(Store);
  private uid = signal<string | null>(this.readSession());
  private tries = new Map<string, { n: number; until: number }>();

  user = computed<User | null>(() => {
    const id = this.uid(); if (!id) return null;
    const u = this.store().users().find(x => x.id === id);
    return u && u.active ? u : null;
  });
  isLoggedIn = computed(() => !!this.user());
  isAdmin = computed(() => { const u = this.user(); return !!u && u.role !== 'client'; });
  role = computed<Role | null>(() => this.user()?.role ?? null);
  perms = computed<Perm[]>(() => {
    const u = this.user(); if (!u || u.role === 'client') return [];
    return this.store().settings().rolePerms[u.role] ?? [];
  });
  can = (p: Perm) => this.perms().includes(p);

  private readSession(): string | null {
    try {
      const raw = localStorage.getItem(SESSION) ?? sessionStorage.getItem(SESSION);
      if (!raw) return null;
      const s = JSON.parse(raw);
      return s.exp > Date.now() ? s.id : null;
    } catch { return null; }
  }

  login(identifier: string, password: string, remember: boolean): User {
    const key = identifier.trim().toLowerCase(), t = this.tries.get(key);
    if (t && t.until > Date.now()) throw new AuthError(`Trop de tentatives. Réessayez dans ${Math.ceil((t.until - Date.now()) / 1000)} s.`);
    const u = this.store().users().find(x => x.email.toLowerCase() === key || (x.username ?? '').toLowerCase() === key);
    if (key === 'test@gmail.com' && u?.role !== 'client') throw new AuthError('Identifiant ou mot de passe incorrect.');
    if (key === 'admin@gmail.com' && u?.role === 'client') throw new AuthError('Identifiant ou mot de passe incorrect.');
    if (!u || u.passHash !== hashPassword(password)) {
      const n = (t?.n ?? 0) + 1; this.tries.set(key, { n, until: n >= MAX_TRIES ? Date.now() + LOCK_MS : 0 });
      throw new AuthError('Identifiant ou mot de passe incorrect.');
    }
    if (!u.active) throw new AuthError("Ce compte est désactivé. Contactez l'agence AURODRIVE.");
    this.tries.delete(key);
    this.store().users.update(l => l.map(x => (x.id === u.id ? { ...x, lastLogin: new Date().toISOString() } : x)));
    const payload = JSON.stringify({ id: u.id, exp: Date.now() + (remember ? 30 * 864e5 : 8 * 36e5) });
    localStorage.removeItem(SESSION); sessionStorage.removeItem(SESSION);
    (remember ? localStorage : sessionStorage).setItem(SESSION, payload);
    this.uid.set(u.id);
    return u;
  }

  register(d: { firstName: string; lastName: string; email: string; phone: string; password: string }): User {
    const email = d.email.trim().toLowerCase();
    if (this.store().users().some(u => u.email.toLowerCase() === email)) throw new AuthError('Un compte existe déjà avec cette adresse e-mail.');
    const u: User = { id: 'cli-' + Date.now(), firstName: d.firstName.trim(), lastName: d.lastName.trim(), email, phone: d.phone.trim(), role: 'client',
      active: true, createdAt: new Date().toISOString(), passHash: hashPassword(d.password) };
    this.store().users.update(l => [...l, u]);
    return u;
  }

  logout() { localStorage.removeItem(SESSION); sessionStorage.removeItem(SESSION); this.uid.set(null); }

  /** Démo : génère un jeton local (en production, le lien est envoyé par e-mail par le backend). */
  requestReset(email: string): string | null {
    const u = this.store().users().find(x => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u) return null;
    const token = crypto.getRandomValues(new Uint32Array(4)).reduce((s, n) => s + n.toString(36), '');
    const all = JSON.parse(localStorage.getItem(RESETS) ?? '{}'); all[token] = { id: u.id, exp: Date.now() + 30 * 6e4 };
    localStorage.setItem(RESETS, JSON.stringify(all));
    return token;
  }
  resetPassword(token: string, password: string) {
    const all = JSON.parse(localStorage.getItem(RESETS) ?? '{}'), e = all[token];
    if (!e || e.exp < Date.now()) throw new AuthError('Ce lien est invalide ou a expiré.');
    if (password.length < 8) throw new AuthError('Le mot de passe doit contenir au moins 8 caractères.');
    this.store().users.update(l => l.map(u => (u.id === e.id ? { ...u, passHash: hashPassword(password) } : u)));
    delete all[token]; localStorage.setItem(RESETS, JSON.stringify(all));
  }
}
void pad;

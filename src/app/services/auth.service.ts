import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'aurodrive.admin.user';

/**
 * Identifiants administrateur fixes, définis dans le code.
 * Projet de démonstration : aucune base de données ni API d'authentification.
 */
export const ADMIN_CREDENTIALS = {
  identifier: 'Test',
  password: 'azerty',
} as const;

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<string | null>(this.readStoredUser());

  get isAuthenticated(): boolean {
    return this.currentUser() !== null;
  }

  /**
   * Vérifie les identifiants fixes et ouvre la session si elles correspondent.
   */
  authenticate(identifier: string, password: string): boolean {
    const normalizedIdentifier = identifier.trim();
    const isValid =
      normalizedIdentifier === ADMIN_CREDENTIALS.identifier &&
      password === ADMIN_CREDENTIALS.password;

    if (isValid) {
      this.openSession(normalizedIdentifier);
    }

    return isValid;
  }

  logout(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.currentUser.set(null);
  }

  private openSession(identifier: string): void {
    sessionStorage.setItem(STORAGE_KEY, identifier);
    this.currentUser.set(identifier);
  }

  private readStoredUser(): string | null {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem(STORAGE_KEY);
  }
}

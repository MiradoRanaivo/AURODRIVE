import { Injectable, signal } from '@angular/core';

/**
 * État partagé du shell administrateur.
 * Permet au header (App) de piloter la sidebar (AdminAurodrive)
 * sans coupler les deux composants.
 */
@Injectable({ providedIn: 'root' })
export class AdminLayoutService {
  readonly sidebarOpen = signal(false);

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}

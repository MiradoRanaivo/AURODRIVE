import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminLayoutService } from '../services/admin-layout.service';
import { AuthService } from '../services/auth.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-admin-aurodrive',
  styleUrl: './admin-aurodrive.css',
  templateUrl: './admin-aurodrive.html',
})
export class AdminAurodrive {
  protected readonly layout = inject(AdminLayoutService);
  private readonly auth = inject(AuthService);

  protected logout(): void {
    this.auth.logout();
    this.layout.closeSidebar();
  }
}

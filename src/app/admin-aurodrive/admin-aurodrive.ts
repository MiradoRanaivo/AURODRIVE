import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminLayoutService } from '../services/admin-layout.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-admin-aurodrive',
  styleUrl: './admin-aurodrive.css',
  templateUrl: './admin-aurodrive.html',
})
export class AdminAurodrive {
  protected readonly layout = inject(AdminLayoutService);
}

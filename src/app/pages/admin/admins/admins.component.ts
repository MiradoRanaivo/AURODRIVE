import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '../../../core/store';
import { fmtDate, fmtDateTime } from '../../../core/utils';

@Component({
  selector: 'app-admin-admins',
  imports: [FormsModule],
  templateUrl: './admins.component.html',
  styleUrl: './admins.component.scss',
})
export class AdminAdmins {
  private store = inject(Store);
  d = fmtDate; dt = fmtDateTime; q = signal('');
  list = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.store.admins().filter(a => !q || `${a.firstName} ${a.lastName} ${a.email}`.toLowerCase().includes(q));
  });
}

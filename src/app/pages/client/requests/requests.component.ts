import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { PageHead, Pager } from '../../../shared/ui';
import { Base } from '../client-base';
import { ClientTable } from '../client-table/client-table.component';

@Component({
  selector: 'app-client-requests',
  imports: [FormsModule, PageHead, ClientTable, Pager],
  templateUrl: './requests.component.html',
  styleUrl: './requests.component.scss',
})
export class ClientRequests extends Base {
  history = inject(ActivatedRoute).snapshot.data['history'] === true; q = signal(''); st = signal(''); page = signal(1);
  get statuses() { return this.history ? ['Terminée', 'Annulée', 'Refusée'] : ['En attente', 'Approuvée', 'En cours', 'Terminée', 'Refusée', 'Annulée']; }
  list = computed(() => {
    const q = this.q().toLowerCase();
    return this.mine().filter(r => (!this.history || ['Terminée', 'Annulée', 'Refusée'].includes(r.status)) && (!this.st() || r.status === this.st()) &&
      (!q || r.ref.toLowerCase().includes(q) || this.store.publicVehicleName(r.vehicleId).toLowerCase().includes(q)));
  });
  paged = computed(() => this.list().slice((this.page() - 1) * 8, this.page() * 8));
}

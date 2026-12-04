import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { fmtDate, fmtDateTime } from '../../../core/utils';
import { Badge, Confirm, Toast } from '../../../shared/ui';
import { Base } from '../client-base';

@Component({
  selector: 'app-client-request-detail',
  imports: [RouterLink, Badge, Confirm],
  templateUrl: './request-detail.component.html',
  styleUrl: './request-detail.component.scss',
})
export class ClientRequestDetail extends Base {
  ref = input.required<string>(); d = fmtDate; dt = fmtDateTime; ask = signal(false); private toast = inject(Toast);
  r = computed(() => this.mine().find(x => x.ref === this.ref()));
  cancel() { this.ask.set(false); try { this.store.cancelRental(this.r()!.id, true); this.toast.ok('Demande annulée.'); } catch (e) { this.toast.err(e); } }
}

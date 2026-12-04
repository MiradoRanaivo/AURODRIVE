import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../../../core/store';
import { fmtAr, fmtDate } from '../../../core/utils';
import { Badge, ImgFallback, StatCard } from '../../../shared/ui';

@Component({
  selector: 'app-admin-vehicle-detail',
  imports: [RouterLink, Badge, ImgFallback, StatCard],
  templateUrl: './vehicle-detail.component.html',
  styleUrl: './vehicle-detail.component.scss',
})
export class AdminVehicleDetail {
  store = inject(Store); fmt = fmtAr; d = fmtDate; id = input.required<string>();
  v = computed(() => this.store.vehicle(this.id()));
  rs = computed(() => this.store.rentals().filter(r => r.vehicleId === this.id()).sort((a, b) => b.start.localeCompare(a.start)));
  rev = computed(() => this.rs().filter(r => ['En cours', 'Terminée'].includes(r.status)).reduce((s, r) => s + r.total, 0));
  specs = computed(() => { const v = this.v(); return v ? [['Portes', v.doors], ['Transmission', v.transmission], ['Carburant', v.fuel], ['Motorisation', v.engine], ['Puissance', v.power || 'Non communiquée'], ['Consommation', v.consumption || 'Non communiquée']] : []; });
}

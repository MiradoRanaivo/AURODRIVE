import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type Period = 'today' | 'week' | 'month' | 'year';

interface PeriodStats {
  active: string;
  pending: string;
  clients: string;
  revenue: string;
  occupancy: string;
}

interface Activity {
  label: string;
  user: string;
  reference: string;
  date: string;
  status: string;
}

interface PopularVehicle {
  name: string;
  rentals: number;
  revenue: string;
}

@Component({
  imports: [RouterLink],
  selector: 'app-admin-vue-ensemble',
  styleUrl: './admin-vue-ensemble.css',
  templateUrl: './admin-vue-ensemble.html',
})
export class AdminVueEnsemble {
  protected readonly periods: { key: Period; label: string }[] = [
    { key: 'today', label: "Aujourd'hui" },
    { key: 'week', label: 'Cette semaine' },
    { key: 'month', label: 'Ce mois' },
    { key: 'year', label: 'Cette année' },
  ];

  protected readonly period = signal<Period>('month');

  private readonly periodData: Record<Period, PeriodStats> = {
    today: { active: '3', pending: '2', clients: '42', revenue: '850 000 Ar', occupancy: '50 %' },
    week: { active: '3', pending: '4', clients: '42', revenue: '3 420 000 Ar', occupancy: '68 %' },
    month: {
      active: '3',
      pending: '4',
      clients: '42',
      revenue: '12 450 000 Ar',
      occupancy: '74 %',
    },
    year: { active: '3', pending: '4', clients: '42', revenue: '98 600 000 Ar', occupancy: '71 %' },
  };

  protected readonly stats = computed(() => this.periodData[this.period()]);

  protected readonly popularVehicles: PopularVehicle[] = [
    {
      name: 'Porsche 718 Cayman',
      rentals: 9,
      revenue: '4 050 000 Ar',
    },
    {
      name: '4x4 Tout-terrain',
      rentals: 7,
      revenue: '2 660 000 Ar',
    },
    {
      name: 'Berline Sport',
      rentals: 5,
      revenue: '1 750 000 Ar',
    },
  ];

  protected readonly activities: Activity[] = [
    {
      label: 'Nouvelle demande',
      user: 'Andry Rakoto',
      reference: 'AUR-2026-041',
      date: '02/12/2026',
      status: 'En attente',
    },
    {
      label: 'Paiement reçu',
      user: 'Hery Rabe',
      reference: 'PAY-2026-089',
      date: '01/12/2026',
      status: 'Confirmé',
    },
    {
      label: 'Location approuvée',
      user: 'Miora Rasoa',
      reference: 'AUR-2026-038',
      date: '30/11/2026',
      status: 'Approuvée',
    },
    {
      label: 'Nouveau client',
      user: 'Lova Andriana',
      reference: 'CLI-2026-042',
      date: '29/11/2026',
      status: 'Actif',
    },
  ];

  protected periodClass(key: Period): string {
    const base = 'px-md min-h-[36px] rounded-xs font-label text-label-md transition-colors';
    return key === this.period()
      ? `${base} bg-primary text-on-primary`
      : `${base} text-on-surface-variant hover:text-on-surface`;
  }

  protected activityClass(status: string): string {
    if (status === 'Confirmé' || status === 'Approuvée') {
      return 'bg-success-container text-on-success-container';
    }
    if (status === 'En attente') {
      return 'bg-warning-container text-on-warning-container';
    }
    return 'bg-surface-variant text-on-surface';
  }
}

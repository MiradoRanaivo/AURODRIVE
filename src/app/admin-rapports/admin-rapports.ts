import { Component, computed, signal } from '@angular/core';

type ReportPeriod = 'month' | 'quarter' | 'year';

interface ReportSnapshot {
  revenue: number;
  rentals: number;
  occupancy: number;
  averageBasket: number;
  series: number[];
  labels: string[];
}

interface CategoryShare {
  label: string;
  share: number;
  revenue: number;
}

interface TopVehicle {
  name: string;
  rentals: number;
  revenue: number;
}

interface TopClient {
  name: string;
  rentals: number;
  total: number;
}

@Component({
  selector: 'app-admin-rapports',
  styleUrl: './admin-rapports.css',
  templateUrl: './admin-rapports.html',
})
export class AdminRapports {
  protected readonly formatAriary = (amount: number): string =>
    `${Math.round(amount)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} Ar`;

  protected readonly periods: { key: ReportPeriod; label: string }[] = [
    { key: 'month', label: 'Ce mois' },
    { key: 'quarter', label: 'Ce trimestre' },
    { key: 'year', label: 'Cette année' },
  ];

  protected readonly period = signal<ReportPeriod>('month');

  private readonly snapshots: Record<ReportPeriod, ReportSnapshot> = {
    month: {
      revenue: 12450000,
      rentals: 24,
      occupancy: 74,
      averageBasket: 518750,
      series: [165, 140, 152, 105, 88, 62, 45],
      labels: ['JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'],
    },
    quarter: {
      revenue: 38200000,
      rentals: 71,
      occupancy: 71,
      averageBasket: 538028,
      series: [180, 155, 168, 120, 92, 70, 52],
      labels: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7'],
    },
    year: {
      revenue: 98600000,
      rentals: 286,
      occupancy: 71,
      averageBasket: 344755,
      series: [190, 172, 158, 132, 108, 78, 50],
      labels: ['JAN', 'MARS', 'MAI', 'JUIL', 'SEPT', 'NOV', 'DÉC'],
    },
  };

  protected readonly report = computed(() => this.snapshots[this.period()]);

  protected readonly labelX = [20, 135, 250, 365, 480, 595, 680];

  protected readonly linePoints = computed(() =>
    this.report()
      .series.map((y, index) => `${this.labelX[index]},${y}`)
      .join(' '),
  );

  protected readonly areaPoints = computed(() => {
    const lastX = this.labelX[this.report().series.length - 1];
    return `${this.linePoints()} ${lastX},195 20,195`;
  });

  protected readonly categories: CategoryShare[] = [
    { label: 'Sportive', share: 35, revenue: 8280000 },
    { label: 'Berline', share: 28, revenue: 6620000 },
    { label: '4x4', share: 22, revenue: 5200000 },
    { label: 'Électrique', share: 9, revenue: 2130000 },
    { label: 'Compacte', share: 6, revenue: 1420000 },
  ];

  protected readonly topVehicles: TopVehicle[] = [
    { name: 'Porsche 718 Cayman', rentals: 9, revenue: 4050000 },
    { name: '4x4 Tout-terrain', rentals: 7, revenue: 2660000 },
    { name: 'Berline Sport', rentals: 5, revenue: 1750000 },
    { name: 'Électrique Fastback', rentals: 4, revenue: 1600000 },
  ];

  protected readonly topClients: TopClient[] = [
    { name: 'Andry Rakoto', rentals: 7, total: 3180000 },
    { name: 'Tojo Ramanana', rentals: 5, total: 2260000 },
    { name: 'Miora Rasoa', rentals: 4, total: 1680000 },
    { name: 'Lova Andriana', rentals: 3, total: 1120000 },
  ];

  protected periodClass(key: ReportPeriod): string {
    const base = 'px-md min-h-[36px] rounded-xs font-label text-label-md transition-colors';
    return key === this.period()
      ? `${base} bg-primary text-on-primary`
      : `${base} text-on-surface-variant hover:text-on-surface`;
  }

  protected exportReport(): void {
    window.print();
  }
}

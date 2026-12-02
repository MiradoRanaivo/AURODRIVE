export type VehicleStatus = 'Disponible' | 'Loué' | 'Maintenance';
export type RequestStatus = 'En attente' | 'Approuvée' | 'Refusée';
export type ClientStatus = 'Actif' | 'Inactif';
export type PaymentStatus = 'En attente' | 'Confirmé' | 'Remboursé';
export type PaymentMethod = 'MVola' | 'Orange Money' | 'Espèces' | 'Virement' | 'Carte bancaire';

export interface Vehicle {
  id: number;
  brand: string;
  name: string;
  category: string;
  price: number;
  seats: number;
  status: VehicleStatus;
}

export interface RentalRequest {
  id: number;
  reference: string;
  client: string;
  phone: string;
  email: string;
  vehicle: string;
  dailyRate: number;
  start: string;
  end: string;
  days: number;
  place: string;
  total: number;
  status: RequestStatus;
  note: string;
}

export interface ClientRecord {
  id: number;
  reference: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  rentals: number;
  since: string;
  status: ClientStatus;
}

export interface Payment {
  id: number;
  reference: string;
  client: string;
  requestRef: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  status: PaymentStatus;
}

export const VEHICLE_CATEGORIES = ['Sportive', 'Berline', '4x4', 'Électrique', 'Compacte'] as const;

export const PAYMENT_METHODS: PaymentMethod[] = [
  'MVola',
  'Orange Money',
  'Espèces',
  'Virement',
  'Carte bancaire',
];

export function formatAriary(amount: number): string {
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} Ar`;
}

export function formatDate(value: string): string {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('fr-FR');
}

export function vehicleStatusClass(status: VehicleStatus): string {
  if (status === 'Disponible') return 'bg-success-container text-on-success-container';
  if (status === 'Loué') return 'bg-warning-container text-on-warning-container';
  return 'bg-surface-variant text-on-surface-variant';
}

export function requestStatusClass(status: RequestStatus): string {
  if (status === 'Approuvée') return 'bg-success-container text-on-success-container';
  if (status === 'Refusée') return 'bg-error-container text-on-error-container';
  return 'bg-warning-container text-on-warning-container';
}

export function clientStatusClass(status: ClientStatus): string {
  return status === 'Actif'
    ? 'bg-success-container text-on-success-container'
    : 'bg-surface-variant text-on-surface-variant';
}

export function paymentStatusClass(status: PaymentStatus): string {
  if (status === 'Confirmé') return 'bg-success-container text-on-success-container';
  if (status === 'Remboursé') return 'bg-error-container text-on-error-container';
  return 'bg-warning-container text-on-warning-container';
}

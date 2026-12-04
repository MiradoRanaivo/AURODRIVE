export type Role = 'client' | 'super_admin' | 'gestionnaire' | 'agent' | 'comptable';
export const ROLE_LABEL: Record<Role, string> = {
  client: 'Client', super_admin: 'Super Admin', gestionnaire: 'Gestionnaire', agent: 'Agent', comptable: 'Comptable',
};
export type Perm = 'vehicles' | 'requests' | 'rentals' | 'clients' | 'payments' | 'reports' | 'admins' | 'settings';
export const PERMS: { key: Perm; label: string }[] = [
  { key: 'vehicles', label: 'Véhicules' }, { key: 'requests', label: 'Demandes' }, { key: 'rentals', label: 'Locations' },
  { key: 'clients', label: 'Clients' }, { key: 'payments', label: 'Paiements' }, { key: 'reports', label: 'Rapports' },
  { key: 'admins', label: 'Administrateurs' }, { key: 'settings', label: 'Paramètres' },
];

export interface User {
  id: string; firstName: string; lastName: string; email: string; phone: string; role: Role;
  /** Identifiant de connexion facultatif (utilisé pour le compte de démonstration « Test »). */
  username?: string;
  active: boolean; createdAt: string; lastLogin?: string; passHash: string; adminNote?: string;
}

export type VehicleStatus = 'Disponible' | 'Loué' | 'Réservé' | 'Maintenance' | 'Désactivé';
export interface Vehicle {
  id: string; brand: string; model: string; name: string; year?: number; category: string; price: number;
  deposit?: number; extraFees?: string; seats: number; doors: number; transmission: string; fuel: string;
  engine: string; power: string; consumption: string; usage: string; description: string;
  status: VehicleStatus; gallery: { src: string; alt: string }[]; fallback: string;
  rental: { conditions: string; deposit: string; docs: string; handover: string };
}

export type RentalStatus = 'En attente' | 'Approuvée' | 'Refusée' | 'Annulée' | 'En cours' | 'Terminée';
export interface LogEntry { at: string; by: string; text: string }
export interface Rental {
  id: string; ref: string; userId: string; vehicleId: string; start: string; end: string; pickup: string; dropoff: string;
  days: number; dailyPrice: number; total: number; status: RentalStatus; createdAt: string; extra?: string;
  notes: LogEntry[]; history: LogEntry[]; incidents: LogEntry[];
}

export type PayMethod = 'Espèces' | 'Virement bancaire' | 'Mobile Money' | 'Carte bancaire';
export type PayStatus = 'Confirmé' | 'En attente' | 'Remboursé';
export interface Payment { id: string; ref: string; rentalId: string; userId: string; amount: number; method: PayMethod; date: string; status: PayStatus }

export interface Settings {
  company: string; address: string; phone: string; email: string; currency: string; language: string;
  conditions: string; notifNewRequest: boolean; notifPayment: boolean; notifReturn: boolean;
  rolePerms: Record<Exclude<Role, 'client'>, Perm[]>;
}

import { Injectable, Injector, effect, inject, signal } from '@angular/core';
import { LogEntry, Payment, PayMethod, Rental, RentalStatus, Settings, User, Vehicle, VehicleStatus } from './models';
import { DEMO_ADMIN, DEMO_CLIENT, seedFixedAdmin, seedSettings, seedTestUser, seedVehicles } from './seed';
import { addDays, diffDays, hashPassword, slug, today } from './utils';
import { AuthService } from './auth';

const KEY = 'aurodrive.db.v1';
const PAYMENT_HISTORY_CLEANUP_VERSION = 1;
const RENTAL_HISTORY_CLEANUP_VERSION = 1;
export class ApiError extends Error {}
const ACTIVE: RentalStatus[] = ['Approuvée', 'En cours'];

function retainFixedAccounts(users: User[]): User[] {
  const testClient = users.find(u => u.email.trim().toLowerCase() === DEMO_CLIENT.email) ?? seedTestUser();
  const previousAdmin = users.find(u => u.email.trim().toLowerCase() === DEMO_ADMIN.email);
  const admin = { ...seedFixedAdmin(), lastLogin: previousAdmin?.lastLogin };
  const otherUsers = users.filter(u => ![DEMO_CLIENT.email, DEMO_ADMIN.email].includes(u.email.trim().toLowerCase()));
  return [testClient, admin, ...otherUsers];
}

/**
 * Couche de données de démonstration (localStorage).
 *  Toutes les règles métier (prix, conflits de dates, accès) sont centralisées ici afin d'être
 * remplacées telle quelle par des appels HTTP vers le vrai backend : ces contrôles DOIVENT être refaits côté serveur.
 */
@Injectable({ providedIn: 'root' })
export class Store {
  private injector = inject(Injector);
  /** Catalogue administré (CRUD admin). */
  vehicles = signal<Vehicle[]>([]);
  /** Catalogue public/client, volontairement séparé : sans base de données, les deux sites ont leurs propres données. */
  publicVehicles = signal<Vehicle[]>([]);
  users = signal<User[]>([]);
  rentals = signal<Rental[]>([]);
  payments = signal<Payment[]>([]);
  settings = signal<Settings>(seedSettings());
  storageError = signal(false);

  constructor() {
    let ok = false;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        this.vehicles.set(d.vehicles);
        this.publicVehicles.set(d.publicVehicles ?? structuredClone(d.vehicles));
        this.users.set((d.users as Array<User & { role?: string }>).map(({ role: _role, ...user }) => user));
        const rentalHistoryCleaned = d.rentalHistoryCleanupVersion === RENTAL_HISTORY_CLEANUP_VERSION;
        this.rentals.set(rentalHistoryCleaned ? d.rentals ?? [] : []);
        const paymentHistoryCleaned = d.paymentHistoryCleanupVersion === PAYMENT_HISTORY_CLEANUP_VERSION;
        this.payments.set(rentalHistoryCleaned && paymentHistoryCleaned ? d.payments ?? [] : []);
        const { rolePerms: _rolePerms, ...settings } = d.settings;
        this.settings.set(settings);
        ok = true;
      }
    } catch { /* données corrompues : on repart de la démo */ }
    if (!ok) this.reset();
    this.users.update(retainFixedAccounts);
    effect(() => {
      const data = JSON.stringify({ vehicles: this.vehicles(), publicVehicles: this.publicVehicles(), users: this.users(), rentals: this.rentals(), payments: this.payments(), settings: this.settings(), paymentHistoryCleanupVersion: PAYMENT_HISTORY_CLEANUP_VERSION, rentalHistoryCleanupVersion: RENTAL_HISTORY_CLEANUP_VERSION });
      try { localStorage.setItem(KEY, data); this.storageError.set(false); } catch { this.storageError.set(true); }
    });
  }

  reset() {
    const v = seedVehicles();
    this.vehicles.set(v);
    this.publicVehicles.set(structuredClone(v));
    this.users.set(retainFixedAccounts([seedTestUser(), seedFixedAdmin()]));
    this.rentals.set([]); this.payments.set([]); this.settings.set(seedSettings());
  }

  private get auth() { return this.injector.get(AuthService); }
  private need() { if (!this.auth.isAdmin()) throw new ApiError('Action réservée à l’administrateur.'); }
  private actorName() { const u = this.auth.user(); return u ? `${u.firstName} ${u.lastName}` : 'Système'; }

  // ---------- lectures ----------
  vehicle = (id: string) => this.vehicles().find(v => v.id === id);
  publicVehicle = (id: string) => this.publicVehicles().find(v => v.id === id);
  user = (id: string) => this.users().find(u => u.id === id);
  clients = () => this.users().filter(u => u.email.toLowerCase() !== DEMO_ADMIN.email);
  admins = () => this.users().filter(u => u.email.toLowerCase() === DEMO_ADMIN.email);
  rentalByRef = (ref: string) => this.rentals().find(r => r.ref === ref);
  userName = (id: string) => { const u = this.user(id); return u ? `${u.firstName} ${u.lastName}` : '—'; };
  vehicleName = (id: string) => this.vehicle(id)?.name ?? '—';
  publicVehicleName = (id: string) => this.publicVehicle(id)?.name ?? this.vehicleName(id);
  isLate = (r: Rental) => r.status === 'En cours' && r.end < today();
  paymentsOf = (rentalId: string) => this.payments().filter(p => p.rentalId === rentalId);
  /** Statut réel : un véhicule en cours de location apparaît « Loué ». */
  effectiveStatus(v: Vehicle): VehicleStatus {
    if (v.status === 'Maintenance' || v.status === 'Désactivé') return v.status;
    const t = today();
    if (this.rentals().some(r => r.vehicleId === v.id && r.status === 'En cours')) return 'Loué';
    if (v.status === 'Loué') return 'Loué';
    if (this.rentals().some(r => r.vehicleId === v.id && r.status === 'Approuvée' && r.start <= t && r.end >= t)) return 'Réservé';
    return v.status === 'Réservé' ? 'Réservé' : 'Disponible';
  }
  conflicts(vehicleId: string, start: string, end: string, ignoreId?: string) {
    return this.rentals().some(r => r.id !== ignoreId && r.vehicleId === vehicleId && ACTIVE.includes(r.status) && r.start < end && start < r.end);
  }
  /** Périodes déjà prises pour un véhicule (affichage dans le formulaire de demande). */
  busyPeriods = (vehicleId: string) => this.rentals().filter(r => r.vehicleId === vehicleId && ACTIVE.includes(r.status) && r.end >= today());

  // ---------- demandes / locations ----------
  private log(r: Rental, text: string): Rental { return { ...r, history: [...r.history, { at: new Date().toISOString(), by: this.actorName(), text }] }; }
  private patchRental(id: string, fn: (r: Rental) => Rental) { this.rentals.update(l => l.map(r => (r.id === id ? fn(r) : r))); }
  private nextRef() {
    const year = new Date().getFullYear();
    const max = this.rentals().reduce((m, r) => Math.max(m, Number(r.ref.split('-')[2]) || 0), 0);
    return `AUR-${year}-${String(max + 1).padStart(3, '0')}`;
  }

  submitRequest(i: { vehicleId: string; start: string; end: string; pickup: string; dropoff: string; extra?: string; phone?: string }): Rental {
    const user = this.auth.user();
    if (!user || this.auth.isAdmin()) throw new ApiError('Connectez-vous avec un compte client pour envoyer une demande.');
    const v = this.publicVehicle(i.vehicleId);
    if (!v || v.status === 'Désactivé') throw new ApiError("Ce véhicule n'est pas disponible à la location.");
    if (!i.start || !i.end) throw new ApiError('Renseignez les dates de départ et de retour.');
    if (i.start < today()) throw new ApiError('La date de départ ne peut pas être dans le passé.');
    const days = diffDays(i.start, i.end);
    if (days < 1) throw new ApiError('La date de retour doit être postérieure à la date de départ.');
    if (days > 60) throw new ApiError('Durée maximale : 60 jours. Contactez-nous pour une location longue durée.');
    if (!i.pickup.trim()) throw new ApiError('Indiquez le lieu de prise en charge.');
    if (this.conflicts(v.id, i.start, i.end)) throw new ApiError('Ce véhicule est déjà réservé sur tout ou partie de cette période.');
    if (this.rentals().some(r => r.userId === user.id && r.vehicleId === v.id && r.start === i.start && r.end === i.end && r.status === 'En attente'))
      throw new ApiError('Une demande identique est déjà en attente de traitement.');
    if (i.phone && i.phone !== user.phone) this.users.update(l => l.map(u => (u.id === user.id ? { ...u, phone: i.phone! } : u)));
    const at = new Date().toISOString(), ref = this.nextRef();
    const r: Rental = { id: 'r-' + Date.now(), ref, userId: user.id, vehicleId: v.id, start: i.start, end: i.end, pickup: i.pickup.trim(), dropoff: (i.dropoff || i.pickup).trim(),
      days, dailyPrice: v.price, total: v.price * days, status: 'En attente', createdAt: at, extra: i.extra?.trim() || undefined, notes: [],
      history: [{ at, by: `${user.firstName} ${user.lastName}`, text: 'Demande créée' }], incidents: [] };
    this.rentals.update(l => [r, ...l]);
    return r;
  }

  decide(id: string, decision: 'Approuvée' | 'Refusée', note?: string) {
    this.need();
    const r = this.rentals().find(x => x.id === id);
    if (!r) throw new ApiError('Demande introuvable.');
    if (r.status !== 'En attente') throw new ApiError('Cette demande a déjà été traitée.');
    if (decision === 'Approuvée' && this.conflicts(r.vehicleId, r.start, r.end, r.id)) throw new ApiError('Conflit de dates : ce véhicule est déjà engagé sur cette période.');
    this.patchRental(id, x => {
      const n = this.log({ ...x, status: decision }, decision === 'Approuvée' ? 'Demande approuvée' : 'Demande refusée');
      return note?.trim() ? { ...n, notes: [...n.notes, { at: new Date().toISOString(), by: this.actorName(), text: note.trim() }] } : n;
    });
    if (decision === 'Approuvée' && !this.paymentsOf(id).length) this.addPayment(r, r.total, 'Virement bancaire', 'En attente', true);
  }
  startRental(id: string) {
    this.need();
    const r = this.rentals().find(x => x.id === id);
    if (!r || r.status !== 'Approuvée') throw new ApiError("Seule une location approuvée peut démarrer.");
    this.patchRental(id, x => this.log({ ...x, status: 'En cours' }, 'Départ enregistré'));
  }
  returnRental(id: string) {
    this.need();
    const r = this.rentals().find(x => x.id === id);
    if (!r || r.status !== 'En cours') throw new ApiError('Seule une location en cours peut être clôturée.');
    this.patchRental(id, x => this.log({ ...x, status: 'Terminée' }, 'Retour confirmé'));
  }
  cancelRental(id: string, byClient = false) {
    const r = this.rentals().find(x => x.id === id);
    if (!r) throw new ApiError('Demande introuvable.');
    if (byClient) { if (this.auth.user()?.id !== r.userId) throw new ApiError('Action non autorisée.'); } else this.need();
    if (r.status !== 'En attente' && r.status !== 'Approuvée') throw new ApiError("Cette location ne peut plus être annulée.");
    this.patchRental(id, x => this.log({ ...x, status: 'Annulée' }, 'Demande annulée'));
    this.payments.update(l => l.map(p => (p.rentalId === id && p.status === 'Confirmé' ? { ...p, status: 'Remboursé' } : p)));
  }
  addNote(id: string, text: string) {
    this.need();
    if (!text.trim()) throw new ApiError('La note est vide.');
    this.patchRental(id, x => ({ ...x, notes: [...x.notes, { at: new Date().toISOString(), by: this.actorName(), text: text.trim() }] }));
  }
  reportIncident(id: string, text: string) {
    this.need();
    if (!text.trim()) throw new ApiError("Décrivez l'incident.");
    this.patchRental(id, x => this.log({ ...x, incidents: [...x.incidents, { at: new Date().toISOString(), by: this.actorName(), text: text.trim() }] }, 'Incident signalé'));
  }

  // ---------- paiements ----------
  private addPayment(r: Rental, amount: number, method: PayMethod, status: Payment['status'], system = false) {
    const year = new Date().getFullYear(), n = this.payments().length + 1;
    this.payments.update(l => [...l, { id: 'p-' + Date.now() + n, ref: `PAY-${year}-${String(n).padStart(3, '0')}`, rentalId: r.id, userId: r.userId, amount, method, date: today(), status }]);
    void system;
  }
  confirmPayment(id: string, method?: PayMethod) {
    this.need();
    this.payments.update(l => l.map(p => (p.id === id && p.status === 'En attente' ? { ...p, status: 'Confirmé', date: today(), method: method ?? p.method } : p)));
  }
  refundPayment(id: string) {
    this.need();
    this.payments.update(l => l.map(p => (p.id === id && p.status === 'Confirmé' ? { ...p, status: 'Remboursé' } : p)));
  }
  recordPayment(rentalId: string, amount: number, method: PayMethod, confirmed: boolean) {
    this.need();
    const r = this.rentals().find(x => x.id === rentalId);
    if (!r) throw new ApiError('Location introuvable.');
    if (!(amount > 0)) throw new ApiError('Montant invalide.');
    this.addPayment(r, amount, method, confirmed ? 'Confirmé' : 'En attente');
  }

  // ---------- véhicules ----------
  saveVehicle(v: Vehicle, isNew: boolean): Vehicle {
    this.need();
    if (!v.brand.trim() || !v.model.trim()) throw new ApiError('Marque et modèle sont obligatoires.');
    if (!(v.price > 0)) throw new ApiError('Le prix par jour doit être supérieur à 0.');
    if (isNew) {
      let id = slug(`${v.brand} ${v.model}`), k = 2; const base = id;
      while (this.vehicle(id)) id = `${base}-${k++}`;
      const nv = { ...v, id, name: v.brand === 'AURODRIVE Select' ? v.model : `${v.brand} ${v.model}` };
      this.vehicles.update(l => [nv, ...l]); return nv;
    }
    const nv = { ...v, name: v.brand === 'AURODRIVE Select' ? v.model : `${v.brand} ${v.model}` };
    this.vehicles.update(l => l.map(x => (x.id === v.id ? nv : x))); return nv;
  }
  setVehicleStatus(id: string, status: VehicleStatus) {
    this.need();
    this.vehicles.update(l => l.map(v => (v.id === id ? { ...v, status } : v)));
  }
  /** Suppression définitive d'un produit (CRUD admin, sans base de données). */
  deleteVehicle(id: string) {
    this.need();
    if (!this.vehicle(id)) throw new ApiError('Véhicule introuvable.');
    this.vehicles.update(l => l.filter(v => v.id !== id));
  }

  // ---------- utilisateurs ----------
  registerClient(input: { firstName: string; lastName: string; email: string; phone: string; password: string }): User {
    const firstName = input.firstName.trim(), lastName = input.lastName.trim();
    const email = input.email.trim().toLowerCase(), phone = input.phone.trim();
    if (!firstName || !lastName || !phone) throw new ApiError('Renseignez votre nom, votre prénom et votre téléphone.');
    if (firstName.length > 80 || lastName.length > 80 || phone.length > 30) throw new ApiError('Vérifiez la longueur des informations saisies.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError('Veuillez saisir une adresse e-mail valide.');
    if (email.length > 254) throw new ApiError('L’adresse e-mail est trop longue.');
    if (phone.replace(/\D/g, '').length < 7) throw new ApiError('Veuillez saisir un numéro de téléphone valide.');
    if (input.password.length < 8 || input.password.length > 128) throw new ApiError('Le mot de passe doit contenir entre 8 et 128 caractères.');
    if (this.users().some(user => user.email.trim().toLowerCase() === email)) throw new ApiError('Un compte existe déjà avec cette adresse e-mail.');

    const user: User = {
      id: `cli-${crypto.randomUUID()}`,
      firstName,
      lastName,
      email,
      phone,
      active: true,
      createdAt: new Date().toISOString(),
      passHash: hashPassword(input.password),
    };
    this.users.update(users => [user, ...users]);
    return user;
  }

  updateProfile(id: string, p: { firstName: string; lastName: string; phone: string; email?: string }) {
    const me = this.auth.user();
    if (!me || (me.id !== id && !this.auth.isAdmin())) throw new ApiError('Action non autorisée.');
    if (this.auth.isAdmin() && id === me.id && p.email && p.email.trim().toLowerCase() !== DEMO_ADMIN.email) {
      throw new ApiError('L’identifiant administrateur est défini dans le code.');
    }
    if (p.email && this.users().some(u => u.id !== id && u.email.toLowerCase() === p.email!.toLowerCase())) throw new ApiError('Cette adresse e-mail est déjà utilisée.');
    this.users.update(l => l.map(u => (u.id === id ? { ...u, firstName: p.firstName.trim(), lastName: p.lastName.trim(), phone: p.phone.trim(), email: (p.email ?? u.email).trim().toLowerCase() } : u)));
  }
  changePassword(id: string, current: string, next: string) {
    const u = this.user(id);
    if (!u || this.auth.user()?.id !== id || this.auth.isAdmin()) throw new ApiError('Action non autorisée.');
    if (u.passHash !== hashPassword(current)) throw new ApiError('Mot de passe actuel incorrect.');
    if (next.length < 8) throw new ApiError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
    this.users.update(l => l.map(x => (x.id === id ? { ...x, passHash: hashPassword(next) } : x)));
  }
  setUserActive(id: string, active: boolean) {
    const u = this.user(id);
    if (!u) return;
    this.need();
    if (this.auth.user()?.id === id) throw new ApiError('Vous ne pouvez pas désactiver votre propre compte.');
    this.users.update(l => l.map(x => (x.id === id ? { ...x, active } : x)));
  }
  setAdminNote(id: string, text: string) { this.need(); this.users.update(l => l.map(u => (u.id === id ? { ...u, adminNote: text } : u))); }
  saveSettings(s: Settings) { this.need(); this.settings.set(s); }

  // ---------- agrégats ----------
  totalsRevenue(from: string, to: string) { return this.payments().filter(p => p.status === 'Confirmé' && p.date >= from && p.date <= to).reduce((s, p) => s + p.amount, 0); }
  occupancy(from: string, to: string) {
    const span = Math.max(1, diffDays(from, addDays(to, 1))), vs = this.vehicles().filter(v => v.status !== 'Désactivé');
    if (!vs.length) return 0;
    let used = 0;
    for (const r of this.rentals()) {
      if (!['Approuvée', 'En cours', 'Terminée'].includes(r.status)) continue;
      const a = r.start > from ? r.start : from, b = r.end < addDays(to, 1) ? r.end : addDays(to, 1);
      if (b > a) used += diffDays(a, b);
    }
    return Math.min(100, Math.round((used / (span * vs.length)) * 100));
  }
  _logEntry(text: string): LogEntry { return { at: new Date().toISOString(), by: this.actorName(), text }; }
}

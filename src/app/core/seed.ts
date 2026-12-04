import { IMG } from './images';
import { PayMethod, Payment, Rental, RentalStatus, Settings, User, Vehicle } from './models';
import { addDays, hashPassword, pad, parseISO, toISO, today } from './utils';

/** Données de démonstration (clairement fictives). Les dates sont relatives à aujourd'hui pour rester cohérentes. */
export const DEMO_ADMIN = { email: 'admin@gmail.com', password: 'azerty' };
export const DEMO_CLIENT = { email: 'test@gmail.com', password: 'azerty' };
/** Compte client de démonstration demandé pour l'application. */
export const DEMO_TEST = { login: DEMO_CLIENT.email, password: DEMO_CLIENT.password };

const U = 'https://images.unsplash.com/';
const q = '?auto=format&fit=crop&w=1000&q=85';

export function seedVehicles(): Vehicle[] {
  const base = { year: undefined, deposit: undefined, extraFees: '' };
  return [
    { ...base, id: 'porsche-718-cayman', brand: 'Porsche', model: '718 Cayman', name: 'Porsche 718 Cayman', category: 'Sportive', price: 450000, seats: 2, doors: 2,
      transmission: 'Automatique PDK', fuel: 'Essence', engine: '4 cylindres à plat turbo (2.0 L)', power: '300 ch', consumption: '7,9 L / 100 km',
      usage: 'Route asphaltée & déplacements urbains', status: 'Disponible', fallback: U + 'photo-1503376780353-7e6692767b70' + q,
      description: 'Coupé sportif biplace à moteur central, la Porsche 718 Cayman allie équilibre dynamique, précision de direction et confort de conduite pour vos déplacements de prestige à Antananarivo.',
      gallery: [{ src: IMG.porsche, alt: 'Porsche 718 Cayman — Vue trois-quarts avant' }, { src: IMG.porscheInterior, alt: 'Porsche 718 Cayman — Habitacle cuir noir' },
        { src: IMG.porscheRear, alt: 'Porsche 718 Cayman — Vue trois-quarts arrière' }, { src: IMG.porscheDetail, alt: 'Porsche 718 Cayman — Jante et freinage' }],
      rental: { conditions: 'Âge minimum 25 ans, permis B valide depuis au moins 3 ans.', deposit: 'Dépôt de garantie requis à la remise des clés (empreinte bancaire ou chèque certifié).',
        docs: 'CIN ou Passeport en cours de validité, Permis de conduire original, Justificatif de domicile.', handover: 'Remise et restitution à Antananarivo (agence ou aéroport d’Ivato sur rendez-vous).' } },
    { ...base, id: 'electrique-fastback', brand: 'AURODRIVE Select', model: 'Électrique Fastback', name: 'Électrique Fastback', category: 'Électrique', price: 400000, seats: 5, doors: 5,
      transmission: 'Automatique (rapport unique)', fuel: 'Électrique', engine: 'Moteur électrique synchrone', power: 'Non communiquée', consumption: '0 L / 100 km (recharge incluse au départ)',
      usage: 'Urbain & axes périurbains', status: 'Disponible', fallback: U + 'photo-1593941707882-a5bba14938c7' + q,
      description: 'Berline fastback 100 % électrique offrant un silence de fonctionnement remarquable, une accélération linéaire et un habitacle spacieux pour cinq passagers.',
      gallery: [{ src: IMG.electrique, alt: 'Électrique Fastback — Vue principale' }],
      rental: { conditions: 'Âge minimum 23 ans, permis B valide depuis au moins 2 ans.', deposit: 'Dépôt de garantie requis lors de la prise en charge.',
        docs: 'CIN ou Passeport, Permis de conduire, Justificatif de domicile.', handover: 'Véhicule remis chargé à 90 % minimum à Antananarivo.' } },
    { ...base, id: 'berline-sport', brand: 'AURODRIVE Select', model: 'Berline Sport', name: 'Berline Sport', category: 'Berline', price: 350000, seats: 5, doors: 4,
      transmission: 'Automatique', fuel: 'Essence', engine: '4 cylindres turbo', power: 'Non communiquée', consumption: 'Non communiquée',
      usage: 'Affaires & déplacements longue distance', status: 'Disponible', fallback: U + 'photo-1549317661-bd32c8ce0db2' + q,
      description: 'Berline dynamique conjuguant tenue de route incisive et confort de grand tourisme, idéale pour les rendez-vous professionnels et les trajets interurbains.',
      gallery: [{ src: IMG.berlineSport, alt: 'Berline Sport — Vue principale' }],
      rental: { conditions: 'Âge minimum 23 ans, permis B valide depuis 2 ans.', deposit: 'Caution demandée à la signature du contrat.',
        docs: 'CIN ou Passeport, Permis de conduire, Justificatif de domicile.', handover: 'Remise en agence à Antananarivo ou livraison sur demande.' } },
    { ...base, id: 'compacte-sport', brand: 'AURODRIVE Select', model: 'Compacte Sport', name: 'Compacte Sport', category: 'Compacte', price: 250000, seats: 4, doors: 5,
      transmission: 'Manuelle', fuel: 'Essence', engine: '4 cylindres essence', power: 'Non communiquée', consumption: 'Non communiquée',
      usage: 'Urbain & escapades', status: 'Disponible', fallback: U + 'photo-1492144534655-ae79c964c9d7' + q,
      description: 'Compacte agile et vive, pensée pour évoluer avec aisance dans la circulation d’Antananarivo tout en conservant un tempérament affirmé.',
      gallery: [{ src: IMG.compacte, alt: 'Compacte Sport — Vue principale' }],
      rental: { conditions: 'Âge minimum 21 ans, permis B valide depuis 2 ans.', deposit: 'Dépôt de garantie standard.',
        docs: 'CIN ou Passeport, Permis de conduire.', handover: 'Remise et restitution au point convenu à Antananarivo.' } },
    { ...base, id: 'berline-executive', brand: 'AURODRIVE Select', model: 'Berline Exécutive', name: 'Berline Exécutive', category: 'Berline', price: 320000, seats: 5, doors: 4,
      transmission: 'Automatique', fuel: 'Hybride', engine: 'Hybride essence-électrique', power: 'Non communiquée', consumption: 'Non communiquée',
      usage: 'Protocole & déplacements professionnels', status: 'Maintenance', fallback: U + 'photo-1618843479313-40f8afb4b4d8' + q,
      description: 'Berline hybride sobre et silencieuse privilégiant le confort des passagers arrière et la fluidité des trajets officiels.',
      gallery: [{ src: IMG.executive, alt: 'Berline Exécutive — Vue principale' }],
      rental: { conditions: 'Disponible sur demande préalable auprès de notre équipe.', deposit: 'Dépôt de garantie requis à la validation.',
        docs: 'CIN ou Passeport, Permis de conduire, Justificatif de domicile.', handover: 'Remise à Antananarivo avec possibilité de service chauffeur.' } },
    { ...base, id: '4x4-tout-terrain', brand: 'AURODRIVE Select', model: '4x4 Tout-terrain', name: '4x4 Tout-terrain', category: '4x4', price: 380000, seats: 5, doors: 5,
      transmission: 'Automatique 4x4', fuel: 'Diesel', engine: 'Turbo Diesel', power: 'Non communiquée', consumption: 'Non communiquée',
      usage: 'Toutes routes & régions de Madagascar', status: 'Disponible', fallback: U + 'photo-1519641471654-76ce0107ad1b' + q,
      description: 'SUV 4x4 robuste et raffiné, parfaitement adapté aux routes des Hautes Terres comme aux trajets hors de la capitale.',
      gallery: [{ src: IMG.suv, alt: '4x4 Tout-terrain — Vue principale' }],
      rental: { conditions: 'Âge minimum 25 ans, permis B valide depuis 3 ans.', deposit: 'Dépôt de garantie requis à la remise des clés.',
        docs: 'CIN ou Passeport, Permis de conduire, Justificatif de domicile.', handover: 'Remise à Antananarivo — plein de carburant équivalent au retour.' } },
  ];
}

const FIRST = ['Hanta', 'Tojo', 'Fara', 'Nirina', 'Rindra', 'Mamy', 'Voahangy', 'Fidy', 'Soa', 'Haja', 'Njaka', 'Tsiory', 'Mialy', 'Rado'];
const LAST = ['Razafy', 'Randria', 'Rakotoarison', 'Ravelo', 'Rasolofo', 'Andrianina', 'Rafanomezana'];

export function seedTestUser(): User {
  return { id: 'cli-test', firstName: 'Test', lastName: 'Utilisateur', email: DEMO_CLIENT.email, phone: '+261 34 00 000 00',
    role: 'client', username: DEMO_TEST.login, active: true, createdAt: addDays(today(), -1) + 'T08:00:00',
    passHash: hashPassword(DEMO_TEST.password) };
}

export function seedFixedAdmin(): User {
  return { id: 'adm-fixed', firstName: 'Admin', lastName: 'AURODRIVE', email: DEMO_ADMIN.email, phone: '+261 34 00 000 01',
    role: 'super_admin', username: DEMO_ADMIN.email, active: true, createdAt: addDays(today(), -1) + 'T08:00:00',
    passHash: hashPassword(DEMO_ADMIN.password) };
}

export function seedUsers(): User[] {
  const pw = hashPassword(DEMO_CLIENT.password), now = today();
  const mk = (id: string, first: string, last: string, role: User['role'], ago: number, phone: string, email?: string, pass = pw): User => ({
    id, firstName: first, lastName: last, role, email: email ?? `${first}.${last}@exemple.mg`.toLowerCase(), phone, active: true,
    createdAt: addDays(now, -ago) + 'T09:00:00', lastLogin: role === 'client' ? undefined : addDays(now, -Math.min(ago, 2)) + 'T08:30:00', passHash: pass,
  });
  const ap = hashPassword(DEMO_ADMIN.password);
  const users: User[] = [
    seedTestUser(),
    seedFixedAdmin(),
    mk('adm-1', 'Tiana', 'Randria', 'super_admin', 400, '+261 34 11 111 11', 'tiana@aurodrive.mg', ap),
    mk('adm-2', 'Voary', 'Rakotondrabe', 'gestionnaire', 300, '+261 34 22 222 22', 'voary@aurodrive.mg', ap),
    mk('adm-3', 'Faniry', 'Ramanana', 'agent', 120, '+261 34 33 333 33', 'faniry@aurodrive.mg', ap),
    mk('adm-4', 'Ony', 'Rasolonirina', 'comptable', 90, '+261 34 44 444 44', 'ony@aurodrive.mg', ap),
    mk('cli-1', 'Andry', 'Rakoto', 'client', 200, '+261 34 12 345 67', DEMO_CLIENT.email),
    mk('cli-2', 'Miora', 'Rasoa', 'client', 150, '+261 32 45 678 90'),
    mk('cli-3', 'Hery', 'Rabe', 'client', 120, '+261 33 98 765 43'),
    mk('cli-4', 'Lova', 'Andriana', 'client', 3, '+261 34 55 123 45'),
  ];
  for (let i = 0; i < 38; i++) {
    const ago = i < 4 ? [6, 11, 17, 23][i] : 40 + (i - 4) * 9;
    const f = FIRST[i % FIRST.length], l = LAST[(i * 3) % LAST.length];
    users.push(mk(`cli-${i + 5}`, f, l, 'client', ago, `+261 3${2 + (i % 3)} ${pad(10 + i)} ${pad(100 + i * 7).slice(-3)} ${pad(20 + i)}`, `${f}.${l}${i}@exemple.mg`.toLowerCase()));
  }
  return users;
}

/** [n° ref, index client (0-based), véhicule, décalage début (jours), durée, statut, lieu] */
type Row = [number, number, string, number, number, RentalStatus, string];
const IV = 'Antananarivo — Ivato', CV = 'Antananarivo — Centre-ville';
const ROWS: Row[] = [
  [41, 0, 'porsche-718-cayman', 10, 3, 'En attente', IV], [40, 1, 'electrique-fastback', 12, 2, 'En attente', CV],
  [43, 3, 'compacte-sport', 6, 3, 'En attente', CV], [42, 4, 'berline-executive', 8, 2, 'En attente', IV],
  [38, 0, '4x4-tout-terrain', 18, 4, 'Approuvée', CV], [36, 2, 'berline-sport', 1, 2, 'Approuvée', IV],
  [37, 8, 'electrique-fastback', 3, 3, 'Approuvée', CV], [39, 9, 'compacte-sport', 14, 2, 'Approuvée', IV], [32, 10, 'berline-executive', 20, 3, 'Approuvée', CV],
  [35, 5, 'porsche-718-cayman', -1, 3, 'En cours', IV], [34, 6, 'berline-sport', -2, 2, 'En cours', CV], [33, 7, '4x4-tout-terrain', -1, 4, 'En cours', IV],
  [10, 11, 'porsche-718-cayman', -140, 3, 'Terminée', IV], [9, 12, '4x4-tout-terrain', -125, 5, 'Terminée', CV], [8, 13, 'berline-sport', -110, 2, 'Terminée', IV],
  [7, 14, 'electrique-fastback', -95, 4, 'Terminée', CV], [6, 15, 'compacte-sport', -80, 3, 'Terminée', IV], [5, 16, 'porsche-718-cayman', -62, 2, 'Terminée', CV],
  [4, 17, '4x4-tout-terrain', -45, 3, 'Terminée', IV], [3, 18, 'berline-sport', -30, 4, 'Terminée', CV], [2, 19, 'electrique-fastback', -18, 2, 'Terminée', IV],
  [1, 20, 'porsche-718-cayman', -9, 3, 'Terminée', CV], [31, 21, 'compacte-sport', -20, 3, 'Annulée', IV], [30, 22, 'berline-executive', 30, 2, 'Annulée', CV],
];

export function seedRentals(users: User[], vehicles: Vehicle[]): Rental[] {
  const clients = users.filter(u => u.role === 'client'), now = today(), year = new Date().getFullYear();
  return ROWS.map(([n, ci, vid, off, d, status, place], i): Rental => {
    const v = vehicles.find(x => x.id === vid)!, start = addDays(now, off), end = addDays(start, d);
    const created = status === 'En attente' ? addDays(now, -[0, 1, 3, 2][i]) : addDays(start, -6);
    const at = created + 'T10:00:00', admin = 'Tiana Randria', c = clients[ci];
    const history = [{ at, by: `${c.firstName} ${c.lastName}`, text: 'Demande créée' }];
    if (status !== 'En attente') history.push({ at: addDays(created, 1) + 'T09:30:00', by: admin, text: status === 'Annulée' ? 'Demande annulée' : 'Demande approuvée' });
    if (status === 'En cours' || status === 'Terminée') history.push({ at: start + 'T09:00:00', by: admin, text: 'Départ enregistré' });
    if (status === 'Terminée') history.push({ at: end + 'T17:00:00', by: admin, text: 'Retour confirmé' });
    return { id: `r-${n}`, ref: `AUR-${year}-${pad(n).padStart(3, '0')}`, userId: c.id, vehicleId: vid, start, end, pickup: place, dropoff: place, days: d, dailyPrice: v.price,
      total: v.price * d, status, createdAt: at, notes: [], history, incidents: [] };
  });
}

const METHODS: PayMethod[] = ['Mobile Money', 'Virement bancaire', 'Espèces', 'Carte bancaire'];
export function seedPayments(rentals: Rental[]): Payment[] {
  const year = new Date().getFullYear(), out: Payment[] = [];
  [...rentals].filter(r => r.status !== 'En attente').sort((a, b) => a.start.localeCompare(b.start)).forEach((r, i) => {
    const n = out.length + 1;
    const status = r.status === 'Annulée' ? (parseISO(r.start) < new Date() ? 'Remboursé' : null) : r.status === 'Approuvée' ? (i % 2 ? 'En attente' : 'Confirmé') : 'Confirmé';
    if (!status) return;
    out.push({ id: `p-${n}`, ref: `PAY-${year}-${pad(n).padStart(3, '0')}`, rentalId: r.id, userId: r.userId, amount: r.total, method: METHODS[i % 4],
      date: r.status === 'Approuvée' ? addDays(r.createdAt.slice(0, 10), 1) : r.start, status });
  });
  return out;
}

export const DEFAULT_PERMS: Settings['rolePerms'] = {
  super_admin: ['vehicles', 'requests', 'rentals', 'clients', 'payments', 'reports', 'admins', 'settings'],
  gestionnaire: ['vehicles', 'requests', 'rentals', 'clients', 'reports'],
  agent: ['requests', 'rentals', 'clients'],
  comptable: ['payments', 'reports'],
};
export const seedSettings = (): Settings => ({
  company: 'AURODRIVE', address: 'Antananarivo, Madagascar', phone: '+261 20 22 000 00', email: 'contact@aurodrive.mg', currency: 'MGA', language: 'fr',
  conditions: 'Âge minimum et ancienneté de permis selon le véhicule. Dépôt de garantie à la remise des clés. Restitution avec le niveau de carburant convenu.',
  notifNewRequest: true, notifPayment: true, notifReturn: false, rolePerms: DEFAULT_PERMS,
});

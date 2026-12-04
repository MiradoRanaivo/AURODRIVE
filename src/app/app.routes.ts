import { Routes } from '@angular/router';
import { adminGuard, clientGuard, guestGuard, permGuard } from './core/guards';
import { PublicLayout, Shell } from './shared/layouts';

export const routes: Routes = [
  { path: '', pathMatch: 'full', title: 'AURODRIVE — Location de voitures de luxe', loadComponent: () => import('./pages/public/home').then(m => m.Home) },

  // Pages publiques (header + footer du site)
  { path: '', component: PublicLayout, children: [
    { path: 'vehicules', title: 'Nos véhicules — AURODRIVE', loadComponent: () => import('./pages/public/catalogue').then(m => m.Catalogue) },
    { path: 'vehicules/:id', loadComponent: () => import('./pages/public/vehicle-detail').then(m => m.VehicleDetail) },
    { path: 'demande/:id', title: 'Demande de location — AURODRIVE', canActivate: [clientGuard], loadComponent: () => import('./pages/public/rental-request').then(m => m.RentalRequest) },
  ] },

  // Authentification
  { path: 'connexion/client', title: 'Connexion client — AURODRIVE', canActivate: [guestGuard], data: { expectedRole: 'client' }, loadComponent: () => import('./pages/auth/login').then(m => m.Login) },
  { path: 'connexion/admin', title: 'Connexion administrateur — AURODRIVE', canActivate: [guestGuard], data: { expectedRole: 'admin' }, loadComponent: () => import('./pages/auth/login').then(m => m.Login) },
  { path: 'connexion', title: 'Connexion — AURODRIVE', canActivate: [guestGuard], loadComponent: () => import('./pages/auth/login').then(m => m.Login) },
  { path: 'inscription', title: 'Inscription — AURODRIVE', canActivate: [guestGuard], loadComponent: () => import('./pages/auth/register').then(m => m.Register) },
  { path: 'reinitialiser/:token', title: 'Nouveau mot de passe — AURODRIVE', loadComponent: () => import('./pages/auth/reset').then(m => m.Reset) },

  // Espace client
  { path: 'espace', component: Shell, canActivate: [clientGuard], data: { mode: 'client' }, children: [
    { path: '', title: 'Mon espace — AURODRIVE', data: { title: "Vue d'ensemble", group: 'Mon espace' }, loadComponent: () => import('./pages/client/client').then(m => m.ClientOverview) },
    { path: 'demandes', title: 'Mes demandes — AURODRIVE', data: { title: 'Mes demandes', group: 'Mon espace' }, loadComponent: () => import('./pages/client/client').then(m => m.ClientRequests) },
    { path: 'demandes/:ref', title: 'Détail de la demande — AURODRIVE', data: { title: 'Détail de la demande', group: 'Mon espace' }, loadComponent: () => import('./pages/client/client').then(m => m.ClientRequestDetail) },
    { path: 'historique', title: 'Historique — AURODRIVE', data: { title: 'Historique', group: 'Mon espace', history: true }, loadComponent: () => import('./pages/client/client').then(m => m.ClientRequests) },
    { path: 'profil', title: 'Mon profil — AURODRIVE', data: { title: 'Mon profil', group: 'Mon espace' }, loadComponent: () => import('./pages/client/client').then(m => m.ClientProfile) },
  ] },

  // Administration
  { path: 'admin', component: Shell, canActivate: [adminGuard], data: { mode: 'admin' }, children: [
    { path: '', title: "Vue d'ensemble — AURODRIVE Admin", data: { title: "Vue d'ensemble", group: 'Principal' }, loadComponent: () => import('./pages/admin/overview').then(m => m.AdminOverview) },
    { path: 'calendrier', canActivate: [permGuard('rentals')], title: 'Calendrier — AURODRIVE Admin', data: { title: 'Calendrier', group: 'Principal' }, loadComponent: () => import('./pages/admin/calendar').then(m => m.AdminCalendar) },
    { path: 'vehicules', canActivate: [permGuard('vehicles')], title: 'Véhicules — AURODRIVE Admin', data: { title: 'Véhicules', group: 'Gestion' }, loadComponent: () => import('./pages/admin/vehicles').then(m => m.AdminVehicles) },
    { path: 'vehicules/:id', canActivate: [permGuard('vehicles')], title: 'Détails du véhicule — AURODRIVE Admin', data: { title: 'Détails du véhicule', group: 'Gestion' }, loadComponent: () => import('./pages/admin/vehicles').then(m => m.AdminVehicleDetail) },
    { path: 'demandes', canActivate: [permGuard('requests')], title: 'Demandes — AURODRIVE Admin', data: { title: 'Demandes de location', group: 'Gestion' }, loadComponent: () => import('./pages/admin/rentals').then(m => m.AdminRequests) },
    { path: 'demandes/:ref', canActivate: [permGuard('requests')], title: 'Détail de la demande — AURODRIVE Admin', data: { title: 'Détail de la demande', group: 'Gestion' }, loadComponent: () => import('./pages/admin/rentals').then(m => m.AdminRentalDetail) },
    { path: 'locations', canActivate: [permGuard('rentals')], title: 'Locations — AURODRIVE Admin', data: { title: 'Locations', group: 'Gestion' }, loadComponent: () => import('./pages/admin/rentals').then(m => m.AdminRentals) },
    { path: 'locations/:ref', canActivate: [permGuard('rentals')], title: 'Détail de la location — AURODRIVE Admin', data: { title: 'Détail de la location', group: 'Gestion' }, loadComponent: () => import('./pages/admin/rentals').then(m => m.AdminRentalDetail) },
    { path: 'clients', canActivate: [permGuard('clients')], title: 'Clients — AURODRIVE Admin', data: { title: 'Clients', group: 'Gestion' }, loadComponent: () => import('./pages/admin/clients').then(m => m.AdminClients) },
    { path: 'clients/:id', canActivate: [permGuard('clients')], title: 'Profil client — AURODRIVE Admin', data: { title: 'Profil du client', group: 'Gestion' }, loadComponent: () => import('./pages/admin/clients').then(m => m.AdminClientProfile) },
    { path: 'paiements', canActivate: [permGuard('payments')], title: 'Paiements — AURODRIVE Admin', data: { title: 'Paiements', group: 'Finances' }, loadComponent: () => import('./pages/admin/payments').then(m => m.AdminPayments) },
    { path: 'rapports', canActivate: [permGuard('reports')], title: 'Rapports — AURODRIVE Admin', data: { title: 'Rapports', group: 'Finances' }, loadComponent: () => import('./pages/admin/reports').then(m => m.AdminReports) },
    { path: 'administrateurs', canActivate: [permGuard('admins')], title: 'Administrateurs — AURODRIVE Admin', data: { title: 'Administrateurs', group: 'Administration' }, loadComponent: () => import('./pages/admin/admins').then(m => m.AdminAdmins) },
    { path: 'parametres', canActivate: [permGuard('settings')], title: 'Paramètres — AURODRIVE Admin', data: { title: 'Paramètres', group: 'Administration' }, loadComponent: () => import('./pages/admin/settings').then(m => m.AdminSettings) },
    { path: 'profil', title: 'Mon profil — AURODRIVE Admin', data: { title: 'Mon profil', group: 'Administration' }, loadComponent: () => import('./pages/client/client').then(m => m.ClientProfile) },
    { path: 'acces-refuse', title: 'Accès refusé — AURODRIVE Admin', data: { title: 'Accès refusé', group: 'Administration' }, loadComponent: () => import('./pages/admin/denied').then(m => m.Denied) },
  ] },

  { path: '**', redirectTo: '' },
];

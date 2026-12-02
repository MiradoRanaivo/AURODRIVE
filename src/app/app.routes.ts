import { Routes } from '@angular/router';
import { AdminAurodrive } from './admin-aurodrive/admin-aurodrive';
import { AdminClients } from './admin-clients/admin-clients';
import { AdminDemandes } from './admin-demandes/admin-demandes';
import { AdminPaiements } from './admin-paiements/admin-paiements';
import { AdminRapports } from './admin-rapports/admin-rapports';
import { AdminVehicules } from './admin-vehicules/admin-vehicules';
import { AdminVueEnsemble } from './admin-vue-ensemble/admin-vue-ensemble';

export const routes: Routes = [
  {
    path: '',
    component: AdminAurodrive,
    children: [
      { path: '', redirectTo: 'vue-ensemble', pathMatch: 'full' },
      {
        path: 'vue-ensemble',
        component: AdminVueEnsemble,
        data: { section: 'Principal', title: "Vue d'ensemble" },
      },
      {
        path: 'vehicules',
        component: AdminVehicules,
        data: { section: 'Gestion', title: 'Véhicules' },
      },
      {
        path: 'demandes',
        component: AdminDemandes,
        data: { section: 'Gestion', title: 'Demandes de location' },
      },
      {
        path: 'clients',
        component: AdminClients,
        data: { section: 'Gestion', title: 'Clients' },
      },
      {
        path: 'paiements',
        component: AdminPaiements,
        data: { section: 'Finances', title: 'Paiements' },
      },
      {
        path: 'rapports',
        component: AdminRapports,
        data: { section: 'Finances', title: 'Rapports' },
      },
      { path: '**', redirectTo: 'vue-ensemble' },
    ],
  },
];

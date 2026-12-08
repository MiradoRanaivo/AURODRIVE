# AURODRIVE — Angular 22 + Tailwind 3

Portage fidèle des maquettes Stitch (même config Tailwind, mêmes classes) en application Angular fonctionnelle.

## Lancer
    npm install
    npm start          # http://localhost:4200
    npm run build

## Comptes de démonstration
- **Administrateur : `admin@gmail.com` / `azerty`** → accès à `/admin`.
- **Client de démonstration : `test@gmail.com` / `azerty`** → accès à `/espace`.

L'inscription (`/inscription`) crée un compte client enregistré dans le `localStorage` du navigateur.
Ces comptes ne sont pas synchronisés entre appareils et ne constituent pas une authentification de production.
La création d'un compte administrateur est réservée à l'administrateur existant.

## TP Angular
- Branche de travail dédiée : `tp-angular`.
- Extensions VS Code recommandées : Angular Language Service, **Git Graph** (`mhutchie.git-graph`) et **GitLens** (`eamodio.gitlens`).
- Connexion de démonstration : `test@gmail.com` / `azerty`.
- Catalogue public : les véhicules sont définis dans `src/app/core/seed.ts` (tableau `seedVehicles()`), avec recherche et filtres dans `pages/public/catalogue`.
- Administration : CRUD complet des véhicules dans `pages/admin/vehicles` (créer, consulter, modifier, désactiver et supprimer), sans base de données (localStorage).
- Les catalogues **admin** et **public/client** sont deux jeux de données séparés (`vehicles` et `publicVehicles` dans `store.ts`) : les modifications faites dans l'administration ne modifient donc pas le catalogue public.

## Accueil Porsche
`public/accueil/` conserve la page originale (Three.js, `porsche.glb`) accessible sur `/accueil/index.html`.
L'accueil Angular `/` reprend son design (hero 3D, barre de réservation, cartes, sections) sans iframe :
- `pages/public/home` : première section (hero Porsche 3D) uniquement ;
- `pages/public/liste` : composant `app-liste` réutilisable (barre de réservation + cartes) ;
- `pages/public/about`, `services`, `experience`, `promesses`, `cta` : sections de la landing page ;
- `pages/public/vehicle-detail` : composant de détail d'un véhicule (`/vehicules/:id`).

Les liens de navigation utilisent `routerLink`. Les comptes créés à l'inscription sont ajoutés à la liste des clients et conservés dans le navigateur.

## Brancher le vrai backend
Toute la logique est dans `src/app/core/store.ts` (données, prix, conflits de dates, permissions) et `auth.ts`.
Elle utilise localStorage en démo : remplacer ces méthodes par des appels HTTP. Les contrôles (rôles, prix, conflits,
doubles soumissions) doivent être refaits CÔTÉ SERVEUR.

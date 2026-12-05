# AURODRIVE — Angular 22 + Tailwind 3

Portage fidèle des maquettes Stitch (même config Tailwind, mêmes classes) en application Angular fonctionnelle.

## Lancer
    npm install
    npm start          # http://localhost:4200
    npm run build

## Comptes de démonstration
- **Compte TP (demandé par le sujet) : `Test` / `azerty`** → accès à l'administration
- Admin (Super Admin) : admin@aurodrive.mg / Admin#2026  (aussi : voary@ gestionnaire, faniry@ agent, ony@ comptable, mêmes mot de passe, domaine aurodrive.mg)
- Client : andry.rakoto@exemple.mg / Client#2026

> L'inscription (`/inscription`) est une maquette : le formulaire peut être rempli et le bouton
> « Créer mon compte » est cliquable, mais aucune information n'est enregistrée et aucun compte n'est créé.

## TP Angular
- Branche de travail dédiée : `tp-angular`.
- Extensions VS Code recommandées : Angular Language Service, **Git Graph** (`mhutchie.git-graph`) et **GitLens** (`eamodio.gitlens`).
- Connexion test : identifiant `Test`, mot de passe `azerty`.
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

Les liens de navigation utilisent `routerLink`. L'inscription affiche une maquette remplissable sans soumission ni persistance.

## Brancher le vrai backend
Toute la logique est dans `src/app/core/store.ts` (données, prix, conflits de dates, permissions) et `auth.ts`.
Elle utilise localStorage en démo : remplacer ces méthodes par des appels HTTP. Les contrôles (rôles, prix, conflits,
doubles soumissions) doivent être refaits CÔTÉ SERVEUR.

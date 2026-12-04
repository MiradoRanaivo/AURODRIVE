# AURODRIVE — Angular 22 + Tailwind 3

Portage fidèle des maquettes Stitch (même config Tailwind, mêmes classes) en application Angular fonctionnelle.

## Lancer
    npm install
    npm start          # http://localhost:4200
    npm run build

## Comptes de démonstration
- Admin (Super Admin) : admin@aurodrive.mg / Admin#2026  (aussi : voary@ gestionnaire, faniry@ agent, ony@ comptable, mêmes mot de passe, domaine aurodrive.mg)
- Client : andry.rakoto@exemple.mg / Client#2026

## Accueil Porsche
`public/accueil/` = page originale (Three.js, porsche.glb) servie telle quelle dans un iframe plein écran sur `/`.
Seuls 3 liens ont été modifiés (boutons « Réserver », entrée « Connexion »). Le code 3D n'est pas touché.

## Brancher le vrai backend
Toute la logique est dans `src/app/core/store.ts` (données, prix, conflits de dates, permissions) et `auth.ts`.
Elle utilise localStorage en démo : remplacer ces méthodes par des appels HTTP. Les contrôles (rôles, prix, conflits,
doubles soumissions) doivent être refaits CÔTÉ SERVEUR.

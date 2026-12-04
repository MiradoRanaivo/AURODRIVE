# AURODRIVE - Authentification

Contenu exporte :
- Connexion
- Inscription
- Reinitialisation du mot de passe
- AuthShell
- AuthService, Store et composants UI necessaires

Integration :
1. Copier src/app/pages/auth et src/app/shared/layouts/auth-shell dans votre projet.
2. Copier src/app/core/AuthService, Store, guards et modeles selon les erreurs de compilation.
3. Ajouter les routes connexion, inscription et reinitialiser/:token.
4. Conserver FormsModule et Angular Router comme imports Angular standard.

import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth';
import { AUTH_IMG } from '../../core/images';
import { AuthShell } from '../../shared/layouts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD = 'w-full min-h-[44px] pl-md pr-2xl bg-surface-container-low text-on-surface border border-outline rounded-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-accent focus:ring-0 focus:outline-none';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink, AuthShell],
  template: `
    <app-auth-shell [img]="img" alt="Berline Exécutive AURODRIVE" eyebrow="Nouveau membre" [wide]="true" foot="Accès sécurisé"
      heading="Créez votre compte AURODRIVE en quelques instants."
      text="Enregistrez vos coordonnées une seule fois pour soumettre vos demandes de location, suivre leur validation et consulter votre historique.">
      <div class="flex flex-col gap-xs mb-xl">
        <span class="font-mono text-mono-sm uppercase text-warning">Inscription</span>
        <h1 class="font-headline text-headline-md text-on-surface">Créer un compte client</h1>
        <p class="font-body text-body-sm text-on-surface-variant">Renseignez vos informations personnelles pour activer votre espace AURODRIVE.</p>
      </div>
      @if (err()) { <div role="alert" class="mb-lg alert-error">{{ err() }}</div> }
      @if (ok()) { <div role="status" class="mb-lg alert-success">{{ ok() }}</div> }
      <form (ngSubmit)="submit()" novalidate class="flex flex-col gap-md">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <label class="flex flex-col gap-xs"><span class="lbl">Nom</span><input name="ln" type="text" autocomplete="family-name" required placeholder="Rakoto" class="input" [(ngModel)]="d.lastName"></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Prénom</span><input name="fn" type="text" autocomplete="given-name" required placeholder="Andry" class="input" [(ngModel)]="d.firstName"></label>
        </div>
        <label class="flex flex-col gap-xs"><span class="lbl">Adresse e-mail</span><input name="em" type="email" autocomplete="email" required placeholder="andry.rakoto@exemple.mg" class="input" [(ngModel)]="d.email"></label>
        <label class="flex flex-col gap-xs"><span class="lbl">Numéro de téléphone</span><input name="ph" type="tel" autocomplete="tel" inputmode="tel" required placeholder="+261 34 00 000 00" class="input" [(ngModel)]="d.phone"></label>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <div class="flex flex-col gap-xs"><label for="reg-password" class="lbl">Mot de passe</label>
            <div class="relative flex items-center"><input id="reg-password" name="pw" [type]="s1() ? 'text' : 'password'" autocomplete="new-password" required placeholder="8 caractères min." [class]="field" [(ngModel)]="d.password">
              <button type="button" (click)="s1.set(!s1())" [attr.aria-label]="s1() ? 'Masquer le mot de passe' : 'Afficher le mot de passe'" class="absolute right-xs inline-flex items-center justify-center w-10 h-10 text-on-surface-variant hover:text-on-surface"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">{{ s1() ? 'visibility_off' : 'visibility' }}</span></button></div></div>
          <div class="flex flex-col gap-xs"><label for="reg-confirm" class="lbl">Confirmation</label>
            <div class="relative flex items-center"><input id="reg-confirm" name="cf" [type]="s2() ? 'text' : 'password'" autocomplete="new-password" required placeholder="Confirmer" [class]="field" [(ngModel)]="confirm">
              <button type="button" (click)="s2.set(!s2())" [attr.aria-label]="s2() ? 'Masquer la confirmation' : 'Afficher la confirmation'" class="absolute right-xs inline-flex items-center justify-center w-10 h-10 text-on-surface-variant hover:text-on-surface"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">{{ s2() ? 'visibility_off' : 'visibility' }}</span></button></div></div>
        </div>
        <label class="flex items-center gap-sm pt-xs cursor-pointer min-h-[44px]">
          <input name="terms" type="checkbox" [(ngModel)]="terms" class="w-4 h-4 rounded-xs border-outline-strong text-primary focus:ring-accent shrink-0">
          <span class="font-body text-body-sm text-on-surface-variant">J'accepte les <a href="/accueil/index.html#contact" class="text-warning underline">conditions d'utilisation</a> et la politique de confidentialité d'AURODRIVE.</span></label>
        <button type="submit" class="btn-primary !min-h-[48px] mt-sm w-full">Créer mon compte</button>
      </form>
      <div class="mt-xl pt-lg border-t border-outline flex items-center justify-between gap-sm">
        <span class="font-body text-body-sm text-on-surface-variant">Déjà inscrit ?</span>
        <a routerLink="/connexion" class="font-label text-label-lg uppercase text-warning hover:underline min-h-[44px] inline-flex items-center">Se connecter</a>
      </div>
    </app-auth-shell>`,
})
export class Register {
  private auth = inject(AuthService); private router = inject(Router);
  img = AUTH_IMG.register; field = FIELD;
  d = { firstName: '', lastName: '', email: '', phone: '', password: '' }; confirm = ''; terms = false;
  s1 = signal(false); s2 = signal(false); err = signal(''); ok = signal('');
  submit() {
    this.err.set(''); this.ok.set('');
    const d = this.d;
    if (!d.lastName.trim() || !d.firstName.trim()) return this.err.set('Veuillez renseigner votre nom et votre prénom.');
    if (!EMAIL_RE.test(d.email.trim())) return this.err.set('Veuillez saisir une adresse e-mail valide.');
    if (d.phone.replace(/\D/g, '').length < 8) return this.err.set('Veuillez saisir un numéro de téléphone valide.');
    if (d.password.length < 8) return this.err.set('Le mot de passe doit contenir au moins 8 caractères.');
    if (d.password !== this.confirm) return this.err.set('Les deux mots de passe ne correspondent pas.');
    if (!this.terms) return this.err.set('Veuillez accepter les conditions d’utilisation pour créer votre compte.');
    try {
      this.auth.register(d);
      this.ok.set(`Compte créé pour ${d.firstName.trim()} ${d.lastName.trim()}. Redirection vers la connexion…`);
      setTimeout(() => this.router.navigate(['/connexion'], { queryParams: { inscrit: 1, mail: d.email.trim() } }), 1200);
    } catch (e) { this.err.set((e as Error).message); }
  }
}

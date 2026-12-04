import { Component, inject, input, isDevMode, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth';
import { DEMO_ADMIN, DEMO_CLIENT } from '../../core/seed';
import { AUTH_IMG } from '../../core/images';
import { AuthShell } from '../../shared/layouts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, AuthShell],
  template: `
    <app-auth-shell [img]="img" alt="Porsche 718 Cayman AURODRIVE"
      [eyebrow]="expectedRole() === 'admin' ? 'Espace administration' : 'Espace client AURODRIVE'"
      [heading]="expectedRole() === 'admin' ? 'Gérez les locations et la flotte AURODRIVE.' : 'Retrouvez vos demandes et préparez votre prochain trajet.'"
      [text]="expectedRole() === 'admin' ? 'Connectez-vous à votre espace professionnel pour suivre les véhicules, les demandes et les clients.' : 'Accédez au suivi de vos locations à Antananarivo, consultez vos justificatifs et préparez vos prochaines réservations.'"
      [foot]="expectedRole() === 'admin' ? 'Accès réservé au personnel' : 'Service 24/7'">
      @if (!forgot()) {
        <div class="flex flex-col gap-xs mb-xl">
          <span class="font-mono text-mono-sm uppercase text-warning">{{ expectedRole() === 'admin' ? 'Accès administration' : expectedRole() === 'client' ? 'Espace membre' : 'Accès membre' }}</span>
          <h1 class="font-headline text-headline-md text-on-surface">{{ expectedRole() === 'admin' ? 'Connexion administrateur' : expectedRole() === 'client' ? 'Connexion client' : 'Connexion à votre compte' }}</h1>
          <p class="font-body text-body-sm text-on-surface-variant">{{ expectedRole() === 'admin' ? 'Utilisez votre compte professionnel pour accéder au tableau de bord.' : 'Saisissez vos identifiants pour accéder à votre espace personnel.' }}</p>
        </div>
        @if (err()) { <div role="alert" class="mb-lg alert-error">{{ err() }}</div> }
        @if (ok()) { <div role="status" class="mb-lg alert-success">{{ ok() }}</div> }
        <form (ngSubmit)="submit()" novalidate class="flex flex-col gap-lg">
          <label class="flex flex-col gap-xs"><span class="lbl">Identifiant ou adresse e-mail</span>
            <input name="email" type="text" autocomplete="username" required placeholder="Test ou vous@exemple.mg" class="input" [attr.aria-invalid]="!!err()" [(ngModel)]="email"></label>
          <div class="flex flex-col gap-xs">
            <label for="login-password" class="lbl">Mot de passe</label>
            <div class="relative flex items-center">
              <input id="login-password" name="pw" [type]="show() ? 'text' : 'password'" autocomplete="current-password" required placeholder="Votre mot de passe" [(ngModel)]="pw"
                     class="w-full min-h-[44px] pl-md pr-2xl bg-surface-container-low text-on-surface border border-outline rounded-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-accent focus:ring-0 focus:outline-none">
              <button type="button" (click)="show.set(!show())" [attr.aria-label]="show() ? 'Masquer le mot de passe' : 'Afficher le mot de passe'" class="absolute right-xs inline-flex items-center justify-center w-10 h-10 text-on-surface-variant hover:text-on-surface">
                <span class="material-symbols-outlined text-title-lg" aria-hidden="true">{{ show() ? 'visibility_off' : 'visibility' }}</span></button>
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-sm">
            <label class="inline-flex items-center gap-sm cursor-pointer min-h-[44px]">
              <input name="remember" type="checkbox" [(ngModel)]="remember" class="w-4 h-4 rounded-xs border-outline-strong text-primary focus:ring-accent">
              <span class="font-body text-body-sm text-on-surface">Se souvenir de moi</span></label>
            <button type="button" (click)="forgot.set(true); err.set('')" class="min-h-[44px] font-body text-body-sm text-warning hover:underline">Mot de passe oublié ?</button>
          </div>
          <button type="submit" class="btn-primary !min-h-[48px] w-full">Se connecter</button>
        </form>
        @if (dev) {
          <div class="mt-lg p-md bg-surface-container-low border border-outline rounded-xs font-mono text-mono-sm text-on-surface-variant flex flex-col gap-xs">
            <span class="uppercase text-warning">Mode démonstration</span>
            <button type="button" class="text-left hover:text-on-surface" (click)="fillTp()">TP : Test / azerty</button>
            @if (expectedRole() === 'admin') {
              <button type="button" class="text-left hover:text-on-surface" (click)="fill(admin)">Admin : {{ admin.email }} / {{ admin.password }}</button>
            } @else if (expectedRole() === 'client') {
              <button type="button" class="text-left hover:text-on-surface" (click)="fill(client)">Client : {{ client.email }} / {{ client.password }}</button>
            } @else {
              <button type="button" class="text-left hover:text-on-surface" (click)="fill(admin)">Admin : {{ admin.email }} / {{ admin.password }}</button>
              <button type="button" class="text-left hover:text-on-surface" (click)="fill(client)">Client : {{ client.email }} / {{ client.password }}</button>
            }
          </div>
        }
        <div class="mt-xl pt-lg border-t border-outline flex flex-wrap items-center justify-between gap-sm">
          @if (expectedRole() === 'admin') {
            <span class="font-body text-body-sm text-on-surface-variant">Vous êtes client ?</span>
            <a routerLink="/connexion/client" class="font-label text-label-lg uppercase text-warning hover:underline shrink-0 min-h-[44px] inline-flex items-center">Espace client</a>
          } @else if (expectedRole() === 'client') {
            <span class="font-body text-body-sm text-on-surface-variant">Pas encore de compte ?</span>
            <a routerLink="/inscription" class="font-label text-label-lg uppercase text-warning hover:underline shrink-0 min-h-[44px] inline-flex items-center">Créer un compte</a>
            <a routerLink="/connexion/admin" class="w-full font-body text-body-sm text-on-surface-variant hover:text-warning">Accès administrateur</a>
          } @else {
            <span class="font-body text-body-sm text-on-surface-variant">Choisissez votre espace</span>
            <a routerLink="/connexion/client" class="font-label text-label-lg uppercase text-warning hover:underline shrink-0 min-h-[44px] inline-flex items-center">Client</a>
            <a routerLink="/connexion/admin" class="font-label text-label-lg uppercase text-warning hover:underline shrink-0 min-h-[44px] inline-flex items-center">Administration</a>
          }
        </div>
      } @else {
        <div class="flex flex-col gap-xs mb-xl">
          <span class="font-mono text-mono-sm uppercase text-warning">Récupération</span>
          <h2 class="font-headline text-headline-md text-on-surface">Mot de passe oublié</h2>
          <p class="font-body text-body-sm text-on-surface-variant">Entrez l'adresse e-mail associée à votre compte pour recevoir un lien de réinitialisation sécurisé.</p>
        </div>
        @if (err()) { <div role="alert" class="mb-lg alert-error">{{ err() }}</div> }
        @if (ok()) { <div role="status" class="mb-lg alert-success">{{ ok() }}
          @if (link()) { <br><a [routerLink]="link()" class="underline break-all">Mode démonstration : ouvrir le lien de réinitialisation</a> }</div> }
        <form (ngSubmit)="sendReset()" novalidate class="flex flex-col gap-lg">
          <label class="flex flex-col gap-xs"><span class="lbl">Adresse e-mail</span>
            <input name="femail" type="email" autocomplete="email" required placeholder="vous@exemple.mg" class="input" [(ngModel)]="email"></label>
          <button type="submit" class="btn-primary !min-h-[48px] w-full">Envoyer le lien de récupération</button>
        </form>
        <div class="mt-xl pt-lg border-t border-outline">
          <button type="button" (click)="forgot.set(false); err.set(''); ok.set('')" class="inline-flex items-center gap-xs min-h-[44px] font-label text-label-lg text-on-surface hover:text-warning">
            <span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_back</span><span>Retour à la connexion</span></button>
        </div>
      }
    </app-auth-shell>`,
})
export class Login {
  private auth = inject(AuthService); private router = inject(Router);
  retour = input<string>(); inscrit = input<string>(); mail = input<string>(); expectedRole = input<'admin' | 'client'>();
  img = AUTH_IMG.login; dev = isDevMode(); admin = DEMO_ADMIN; client = DEMO_CLIENT;
  email = ''; pw = ''; remember = false;
  show = signal(false); forgot = signal(false); err = signal(''); ok = signal(''); link = signal('');
  ngOnInit() { if (this.mail()) this.email = this.mail()!; if (this.inscrit()) this.ok.set('Compte créé. Vous pouvez maintenant vous connecter.'); }
  fill(d: { email: string; password: string }) { this.email = d.email; this.pw = d.password; }
  fillTp() { this.email = 'Test'; this.pw = 'azerty'; }
  submit() {
    this.err.set(''); this.ok.set('');
    const trainingDemo = this.dev && this.email.trim().toLowerCase() === 'test' && this.pw === 'azerty';
    if (!trainingDemo && !EMAIL_RE.test(this.email.trim())) return this.err.set('Veuillez saisir une adresse e-mail valide.');
    if (!trainingDemo && this.pw.length < 6) return this.err.set('Veuillez saisir votre mot de passe (6 caractères minimum).');
    try {
      const demo = this.expectedRole() === 'admin' ? this.admin : this.client;
      const u = this.auth.login(trainingDemo ? demo.email : this.email, trainingDemo ? demo.password : this.pw, this.remember, this.expectedRole());
      const back = this.retour();
      const safe = back && back.startsWith('/') && !back.startsWith('//') && (u.role === 'client' ? !back.startsWith('/admin') : back.startsWith('/admin'));
      this.router.navigateByUrl(safe ? back! : u.role === 'client' ? '/espace' : '/admin');
    } catch (e) { this.err.set((e as Error).message); }
  }
  sendReset() {
    this.err.set(''); this.ok.set(''); this.link.set('');
    if (!EMAIL_RE.test(this.email.trim())) return this.err.set('Veuillez saisir une adresse e-mail valide.');
    const t = this.auth.requestReset(this.email);
    this.ok.set(`Si un compte existe pour ${this.email.trim()}, un lien de réinitialisation vient d'être envoyé.`);
    if (t && this.dev) this.link.set('/reinitialiser/' + t);
  }
}

import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth';
import { AUTH_IMG } from '../../core/images';
import { AuthShell } from '../../shared/layouts';

@Component({
  selector: 'app-reset',
  imports: [FormsModule, RouterLink, AuthShell],
  template: `
    <app-auth-shell [img]="img" alt="AURODRIVE" eyebrow="Sécurité" heading="Choisissez un nouveau mot de passe." text="Votre lien de réinitialisation est valable 30 minutes." foot="Accès sécurisé">
      <div class="flex flex-col gap-xs mb-xl"><span class="font-mono text-mono-sm uppercase text-warning">Récupération</span><h1 class="font-headline text-headline-md text-on-surface">Nouveau mot de passe</h1></div>
      @if (err()) { <div role="alert" class="mb-lg alert-error">{{ err() }}</div> }
      @if (done()) {
        <div role="status" class="mb-lg alert-success">Mot de passe mis à jour.</div>
        <a routerLink="/connexion" class="btn-primary w-full">Se connecter</a>
      } @else {
        <form (ngSubmit)="submit()" class="flex flex-col gap-lg" novalidate>
          <label class="flex flex-col gap-xs"><span class="lbl">Nouveau mot de passe</span><input name="p" type="password" autocomplete="new-password" class="input" placeholder="8 caractères min." [(ngModel)]="pw"></label>
          <label class="flex flex-col gap-xs"><span class="lbl">Confirmation</span><input name="c" type="password" autocomplete="new-password" class="input" [(ngModel)]="cf"></label>
          <button type="submit" class="btn-primary !min-h-[48px] w-full">Enregistrer</button>
        </form>
      }
    </app-auth-shell>`,
})
export class Reset {
  private auth = inject(AuthService); private router = inject(Router);
  token = input.required<string>(); img = AUTH_IMG.login; pw = ''; cf = ''; err = signal(''); done = signal(false);
  submit() {
    this.err.set('');
    if (this.pw !== this.cf) return this.err.set('Les deux mots de passe ne correspondent pas.');
    try { this.auth.resetPassword(this.token(), this.pw); this.done.set(true); } catch (e) { this.err.set((e as Error).message); }
    void this.router;
  }
}

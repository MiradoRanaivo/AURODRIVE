import { Component, inject, input, isDevMode, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth';
import { Toast } from '../../../shared/ui';
import { AUTH_IMG } from '../../../core/images';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class Login {
  private auth = inject(AuthService); private router = inject(Router); private toast = inject(Toast);
  retour = input<string>(); inscrit = input<string>(); mail = input<string>();
  img = AUTH_IMG.login;
  email = ''; pw = ''; remember = false;
  show = signal(false); forgot = signal(false); err = signal(''); ok = signal(''); link = signal('');
  ngOnInit() { if (this.mail()) this.email = this.mail()!; if (this.inscrit()) this.ok.set('Compte créé. Vous pouvez maintenant vous connecter.'); }
  submit() {
    this.err.set(''); this.ok.set('');
    if (!this.email.trim()) return this.err.set('Veuillez saisir votre identifiant.');
    if (!this.pw) return this.err.set('Veuillez saisir votre mot de passe.');
    try {
      const u = this.auth.login(this.email, this.pw, this.remember);
      const back = this.retour();
      const admin = u.email.toLowerCase() === 'admin@gmail.com';
      const safe = back && back.startsWith('/') && !back.startsWith('//') && (admin ? back.startsWith('/admin') : !back.startsWith('/admin'));
      const destination = safe ? back! : admin ? '/admin' : '/espace';
      this.toast.ok('Vous êtes connecté.');
      this.router.navigateByUrl(destination);
    } catch (e) { this.err.set((e as Error).message); }
  }
  sendReset() {
    this.err.set(''); this.ok.set(''); this.link.set('');
    if (!EMAIL_RE.test(this.email.trim())) return this.err.set('Veuillez saisir une adresse e-mail valide.');
    const t = this.auth.requestReset(this.email);
    this.ok.set(`Si un compte existe pour ${this.email.trim()}, un lien de réinitialisation vient d'être envoyé.`);
    if (t && isDevMode()) this.link.set('/reinitialiser/' + t);
  }
}

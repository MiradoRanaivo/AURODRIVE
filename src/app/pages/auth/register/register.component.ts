import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AUTH_IMG } from '../../../core/images';
import { AuthService } from '../../../core/auth';

const FIELD = 'w-full min-h-[44px] pl-md pr-2xl bg-surface-container-low text-on-surface border border-outline rounded-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-accent focus:ring-0 focus:outline-none';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class Register {
  private auth = inject(AuthService);
  private router = inject(Router);
  img = AUTH_IMG.register; field = FIELD;
  d = { firstName: '', lastName: '', email: '', phone: '', password: '' }; confirm = ''; terms = false;
  s1 = signal(false); s2 = signal(false); err = signal(''); ok = signal('');

  submit() {
    this.err.set(''); this.ok.set('');
    if (!this.d.firstName.trim() || !this.d.lastName.trim()) return this.err.set('Veuillez renseigner votre nom et prénom.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.d.email.trim())) return this.err.set('Veuillez saisir une adresse e-mail valide.');
    if (!this.d.phone.trim()) return this.err.set('Veuillez renseigner votre numéro de téléphone.');
    if (this.d.password.length < 8) return this.err.set('Le mot de passe doit contenir au moins 8 caractères.');
    if (this.d.password !== this.confirm) return this.err.set('Les deux mots de passe ne correspondent pas.');
    if (!this.terms) return this.err.set("Veuillez accepter les conditions d'utilisation.");

    try {
      this.auth.register(this.d);
      this.ok.set('Votre compte a été créé. Vous pouvez maintenant vous connecter.');
      this.router.navigate(['/connexion'], { queryParams: { inscrit: '1', mail: this.d.email.trim() } });
    } catch (e) {
      this.err.set((e as Error).message);
    }
  }
}

import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth';
import { AUTH_IMG } from '../../../core/images';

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
  s1 = signal(false); s2 = signal(false);
  firstName = ''; lastName = ''; email = ''; phone = ''; password = ''; confirmation = '';
  acceptedTerms = false;
  error = signal('');

  submit() {
    this.error.set('');
    if (this.password !== this.confirmation) return this.error.set('Les deux mots de passe ne correspondent pas.');
    if (!this.acceptedTerms) return this.error.set('Veuillez accepter les conditions pour continuer.');

    try {
      const user = this.auth.registerClient({
        firstName: this.firstName,
        lastName: this.lastName,
        email: this.email,
        phone: this.phone,
        password: this.password,
      });
      void this.router.navigate(['/connexion'], { queryParams: { inscrit: '1', mail: user.email } });
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'La création du compte a échoué.');
    }
  }
}

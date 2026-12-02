import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

type AuthView = 'login' | 'forgot';

const REMEMBER_KEY = 'aurodrive.remembered.identifier';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  protected readonly view = signal<AuthView>('login');
  protected readonly showPassword = signal(false);
  protected readonly remember = signal(false);
  protected readonly loginError = signal('');
  protected readonly forgotError = signal('');
  protected readonly forgotSuccess = signal('');

  protected readonly loginForm = this.fb.nonNullable.group({
    identifier: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected readonly forgotForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  ngOnInit(): void {
    const rememberedIdentifier = localStorage.getItem(REMEMBER_KEY);
    if (rememberedIdentifier) {
      this.loginForm.patchValue({ identifier: rememberedIdentifier });
      this.remember.set(true);
    }
  }

  protected togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }

  protected onRememberChange(event: Event): void {
    this.remember.set((event.target as HTMLInputElement).checked);
  }

  protected showForgotView(): void {
    this.loginError.set('');
    this.view.set('forgot');
  }

  protected showLoginView(): void {
    this.forgotError.set('');
    this.forgotSuccess.set('');
    this.view.set('login');
  }

  protected submitLogin(event: Event): void {
    event.preventDefault();
    this.loginError.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.loginError.set('Veuillez saisir votre identifiant et votre mot de passe.');
      return;
    }

    const { identifier, password } = this.loginForm.getRawValue();
    const normalizedIdentifier = identifier.trim();

    if (this.auth.authenticate(normalizedIdentifier, password)) {
      if (this.remember()) {
        localStorage.setItem(REMEMBER_KEY, normalizedIdentifier);
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }

      this.router.navigateByUrl('/vue-ensemble');
      return;
    }

    this.loginError.set(
      'Les identifiants ne correspondent pas. Vérifiez votre identifiant et votre mot de passe.',
    );
  }

  protected submitForgot(event: Event): void {
    event.preventDefault();
    this.forgotError.set('');
    this.forgotSuccess.set('');

    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      this.forgotError.set('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    const email = this.forgotForm.controls.email.value.trim();
    this.forgotSuccess.set(
      `Si un compte existe pour ${email}, un lien de réinitialisation vient d'être envoyé.`,
    );
  }
}

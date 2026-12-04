import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AUTH_IMG } from '../../../core/images';
import { AuthShell } from '../../../shared/layouts';

const FIELD = 'w-full min-h-[44px] pl-md pr-2xl bg-surface-container-low text-on-surface border border-outline rounded-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-accent focus:ring-0 focus:outline-none';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink, AuthShell],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class Register {
  img = AUTH_IMG.register; field = FIELD;
  d = { firstName: '', lastName: '', email: '', phone: '', password: '' }; confirm = ''; terms = false;
  s1 = signal(false); s2 = signal(false);
  // TP Angular : l'inscription est uniquement une interface. Aucun traitement, aucun compte créé.
}

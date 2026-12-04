import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth';
import { AUTH_IMG } from '../../../core/images';
import { AuthShell } from '../../../shared/layouts';

@Component({
  selector: 'app-reset',
  imports: [FormsModule, RouterLink, AuthShell],
  templateUrl: './reset.component.html',
  styleUrl: './reset.component.scss',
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

import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AUTH_IMG } from '../../../core/images';

const FIELD = 'w-full min-h-[44px] pl-md pr-2xl bg-surface-container-low text-on-surface border border-outline rounded-sm font-body text-body-md placeholder:text-on-surface-variant focus:border-accent focus:ring-0 focus:outline-none';

@Component({
  selector: 'app-register',
  imports: [RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class Register {
  img = AUTH_IMG.register; field = FIELD;
  s1 = signal(false); s2 = signal(false);
}

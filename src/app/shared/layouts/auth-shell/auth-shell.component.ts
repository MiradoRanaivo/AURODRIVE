import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-auth-shell',
  imports: [RouterLink],
  templateUrl: './auth-shell.component.html',
  styleUrl: './auth-shell.component.scss',
})
export class AuthShell {
  img = input.required<string>(); alt = input(''); eyebrow = input(''); heading = input(''); text = input(''); foot = input(''); wide = input(false);
}

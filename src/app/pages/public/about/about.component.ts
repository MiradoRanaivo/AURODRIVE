import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Section « À propos » de la landing page. */
@Component({
  selector: 'app-about',
  imports: [RouterLink],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
})
export class About {}

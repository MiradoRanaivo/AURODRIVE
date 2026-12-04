import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Enveloppe des pages publiques : contenu + footer (le header est dans App). */
@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet],
  templateUrl: './public-layout.component.html',
  styleUrl: './public-layout.component.scss',
})
export class PublicLayout {}

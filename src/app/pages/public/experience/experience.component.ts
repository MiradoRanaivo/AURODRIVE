import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Bannière « Prenez la route » de la landing page. */
@Component({
  selector: 'app-experience',
  imports: [RouterLink],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.scss',
})
export class Experience {}

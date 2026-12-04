import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Page « Services » du site. */
@Component({
  selector: 'app-services',
  imports: [RouterLink],
  templateUrl: './services.component.html',
  styleUrl: './services.component.scss',
})
export class Services {}

import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-head',
  templateUrl: './page-head.component.html',
  styleUrl: './page-head.component.scss',
})
export class PageHead { title = input.required<string>(); sub = input(''); }

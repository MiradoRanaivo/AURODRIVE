import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.scss',
})
export class Modal { open = input(false); title = input(''); eyebrow = input(''); wide = input(false); closed = output<void>(); }

import { Component, inject } from '@angular/core';
import { Toast } from '../toast.service';

@Component({
  selector: 'app-toasts',
  templateUrl: './toasts.component.html',
  styleUrl: './toasts.component.scss',
})
export class Toasts { toast = inject(Toast); }

import { Component, input, output } from '@angular/core';
import { Modal } from '../modal/modal.component';

@Component({
  selector: 'app-confirm',
  imports: [Modal],
  templateUrl: './confirm.component.html',
  styleUrl: './confirm.component.scss',
})
export class Confirm {
  open = input(false); title = input('Confirmer'); message = input(''); confirmLabel = input('Confirmer'); danger = input(false);
  confirm = output<void>(); cancel = output<void>();
}

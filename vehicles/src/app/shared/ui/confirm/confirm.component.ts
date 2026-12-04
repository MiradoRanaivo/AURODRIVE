import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm',
  imports: [],
  templateUrl: './confirm.component.html',
  styleUrl: './confirm.component.scss',
})
export class Confirm {
  open = input(false); title = input('Confirmer'); message = input(''); confirmLabel = input('Confirmer'); danger = input(false);
  confirm = output<void>(); cancel = output<void>();
}

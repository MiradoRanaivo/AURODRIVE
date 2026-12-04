import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pager',
  templateUrl: './pager.component.html',
  styleUrl: './pager.component.scss',
})
export class Pager {
  total = input.required<number>(); page = input(1); size = input(8); pageChange = output<number>();
  pages = computed(() => Math.max(1, Math.ceil(this.total() / this.size())));
  from = computed(() => (this.total() ? (this.page() - 1) * this.size() + 1 : 0));
  to = computed(() => Math.min(this.total(), this.page() * this.size()));
}

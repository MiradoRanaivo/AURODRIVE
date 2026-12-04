import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stat',
  host: { class: 'contents' },
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.scss',
})
export class StatCard {
  label = input.required<string>(); value = input.required<string | number>(); sub = input(''); icon = input('');
  tone = input<'ok' | 'warn' | 'err' | 'muted'>('muted'); accent = input(false); small = input(false);
}

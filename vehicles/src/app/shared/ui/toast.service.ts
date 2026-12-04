import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Toast {
  items = signal<{ id: number; text: string; kind: 'ok' | 'err' }[]>([]);
  private n = 0;
  show(text: string, kind: 'ok' | 'err' = 'ok') {
    const id = ++this.n; this.items.update(l => [...l, { id, text, kind }]);
    setTimeout(() => this.items.update(l => l.filter(t => t.id !== id)), 4500);
  }
  ok = (t: string) => this.show(t, 'ok');
  err = (e: unknown) => this.show(e instanceof Error ? e.message : String(e), 'err');
}

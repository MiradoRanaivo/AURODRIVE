import { Component, Directive, ElementRef, HostListener, computed, inject, input, output, signal } from '@angular/core';
import { Injectable } from '@angular/core';
import { Pt } from '../core/analytics';
import { fmtAr } from '../core/utils';

/* ---------- Repli d'image : si l'URL Stitch expire, on bascule sur la photo de secours ---------- */
@Directive({ selector: 'img[fallback]', standalone: true })
export class ImgFallback {
  fallback = input<string>('');
  private el = inject<ElementRef<HTMLImageElement>>(ElementRef);
  @HostListener('error') onError() {
    const f = this.fallback(), img = this.el.nativeElement;
    if (f && img.src !== f && !img.dataset['fb']) { img.dataset['fb'] = '1'; img.src = f; }
  }
}

/* ---------- Toasts ---------- */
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
@Component({
  selector: 'app-toasts',
  template: `
    <div class="fixed bottom-md right-md z-50 flex flex-col gap-sm max-w-sm" role="status" aria-live="polite">
      @for (t of toast.items(); track t.id) {
        <div class="flex items-start gap-sm p-md border rounded-xs font-body text-body-sm shadow-[0_14px_35px_rgba(25,30,35,0.08)]"
             [class]="t.kind === 'ok' ? 'bg-success-container text-on-success-container border-success' : 'bg-error-container text-on-error-container border-error'">
          <span class="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">{{ t.kind === 'ok' ? 'check_circle' : 'error' }}</span>
          <span>{{ t.text }}</span>
        </div>
      }
    </div>`,
})
export class Toasts { toast = inject(Toast); }

/* ---------- Badge de statut (couleurs identiques à la maquette) ---------- */
const BADGES: Record<string, string> = {
  'Disponible': 'bg-success-container text-on-success-container', 'Approuvée': 'bg-success-container text-on-success-container',
  'Confirmé': 'bg-success-container text-on-success-container', 'Actif': 'bg-surface-variant text-on-surface',
  'En attente': 'bg-warning-container text-on-warning-container', 'Loué': 'bg-warning-container text-on-warning-container',
  'Réservé': 'bg-warning-container text-on-warning-container', 'Sur demande': 'bg-warning-container text-on-warning-container',
  'Refusée': 'bg-error-container text-on-error-container', 'En retard': 'bg-error-container text-on-error-container',
  'Inactif': 'bg-error-container text-on-error-container', 'En cours': 'bg-primary text-on-primary',
  'Terminée': 'bg-surface-variant text-on-surface', 'Annulée': 'bg-surface-variant text-on-surface-variant',
  'Maintenance': 'bg-surface-variant text-on-surface-variant', 'Désactivé': 'bg-surface-variant text-on-surface-variant',
  'Remboursé': 'bg-surface-variant text-on-surface-variant',
};
@Component({
  selector: 'app-badge',
  template: `<span class="badge" [class]="cls()">{{ label() }}</span>`,
})
export class Badge {
  label = input.required<string>();
  cls = computed(() => BADGES[this.label()] ?? 'bg-surface-variant text-on-surface');
}

/* ---------- Carte statistique ---------- */
@Component({
  selector: 'app-stat',
  host: { class: 'contents' },
  template: `
    @if (icon()) {
      <article class="bg-surface-container border rounded-xs p-lg flex flex-col gap-sm" [class]="accent() ? 'border-accent' : 'border-outline'">
        <div class="flex items-center justify-between">
          <span class="font-mono text-mono-sm uppercase" [class]="accent() ? 'text-warning' : 'text-on-surface-variant'">{{ label() }}</span>
          <span class="material-symbols-outlined text-title-lg text-warning" aria-hidden="true">{{ icon() }}</span>
        </div>
        <strong class="font-headline text-on-surface tabular-nums" [class]="(small() ? 'text-headline-sm ' : 'text-headline-md ') + (accent() ? 'text-warning' : '')">{{ value() }}</strong>
        <span class="font-mono text-mono-sm" [class]="tone() === 'ok' ? 'text-success' : tone() === 'warn' ? 'text-warning' : 'text-on-surface-variant'">{{ sub() }}</span>
      </article>
    } @else {
      <article class="bg-surface-container border rounded-xs p-lg flex flex-col gap-xs" [class]="accent() ? 'border-accent' : 'border-outline'">
        <span class="font-mono text-mono-sm uppercase" [class]="accent() ? 'text-warning' : 'text-on-surface-variant'">{{ label() }}</span>
        <strong class="font-headline text-headline-md tabular-nums" [class]="tone() === 'ok' ? 'text-success' : tone() === 'warn' ? 'text-warning' : tone() === 'err' ? 'text-error' : 'text-on-surface'">{{ value() }}</strong>
      </article>
    }`,
})
export class StatCard {
  label = input.required<string>(); value = input.required<string | number>(); sub = input(''); icon = input('');
  tone = input<'ok' | 'warn' | 'err' | 'muted'>('muted'); accent = input(false); small = input(false);
}

/* ---------- Titre de page ---------- */
@Component({
  selector: 'app-page-head',
  template: `
    <div class="flex flex-wrap items-end justify-between gap-md">
      <div class="flex flex-col gap-xs">
        <h1 class="h1">{{ title() }}</h1>
        @if (sub()) { <p class="font-body text-body-md text-on-surface-variant">{{ sub() }}</p> }
      </div>
      <ng-content />
    </div>`,
})
export class PageHead { title = input.required<string>(); sub = input(''); }

/* ---------- Pagination ---------- */
@Component({
  selector: 'app-pager',
  template: `
    @if (total() > size()) {
      <div class="flex flex-wrap items-center justify-between gap-sm px-lg py-md border-t border-outline font-mono text-mono-sm text-on-surface-variant">
        <span>{{ from() }}–{{ to() }} sur {{ total() }}</span>
        <div class="flex items-center gap-xs">
          <button type="button" class="btn-icon" aria-label="Page précédente" [disabled]="page() <= 1" (click)="pageChange.emit(page() - 1)"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">chevron_left</span></button>
          <span class="px-sm tabular-nums">{{ page() }} / {{ pages() }}</span>
          <button type="button" class="btn-icon" aria-label="Page suivante" [disabled]="page() >= pages()" (click)="pageChange.emit(page() + 1)"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">chevron_right</span></button>
        </div>
      </div>
    }`,
})
export class Pager {
  total = input.required<number>(); page = input(1); size = input(8); pageChange = output<number>();
  pages = computed(() => Math.max(1, Math.ceil(this.total() / this.size())));
  from = computed(() => (this.total() ? (this.page() - 1) * this.size() + 1 : 0));
  to = computed(() => Math.min(this.total(), this.page() * this.size()));
}

/* ---------- Modale (confirmation, formulaires) ---------- */
@Component({
  selector: 'app-modal',
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-40 flex items-center justify-center p-md bg-surface-dark/60" (click)="closed.emit()" (keydown.escape)="closed.emit()">
        <div role="dialog" aria-modal="true" [attr.aria-label]="title()" tabindex="-1" (click)="$event.stopPropagation()" (keydown.escape)="closed.emit()"
             class="w-full bg-surface-container border border-outline rounded-xs p-lg md:p-xl flex flex-col gap-lg max-h-[90vh] overflow-y-auto" [class]="wide() ? 'max-w-2xl' : 'max-w-md'">
          <div class="flex items-start justify-between gap-md border-b border-outline pb-md">
            <div>
              @if (eyebrow()) { <span class="eyebrow">{{ eyebrow() }}</span> }
              <h2 class="h2">{{ title() }}</h2>
            </div>
            <button type="button" class="btn-icon shrink-0" aria-label="Fermer" (click)="closed.emit()"><span class="material-symbols-outlined text-title-lg" aria-hidden="true">close</span></button>
          </div>
          <ng-content />
        </div>
      </div>
    }`,
})
export class Modal { open = input(false); title = input(''); eyebrow = input(''); wide = input(false); closed = output<void>(); }

@Component({
  selector: 'app-confirm',
  imports: [Modal],
  template: `
    <app-modal [open]="open()" [title]="title()" eyebrow="Confirmation" (closed)="cancel.emit()">
      <p class="font-body text-body-md text-on-surface-variant">{{ message() }}</p>
      <div class="flex justify-end gap-sm pt-md border-t border-outline">
        <button type="button" class="btn-secondary" (click)="cancel.emit()">Annuler</button>
        <button type="button" [class]="danger() ? 'btn-danger min-h-[44px]' : 'btn-primary'" (click)="confirm.emit()">{{ confirmLabel() }}</button>
      </div>
    </app-modal>`,
})
export class Confirm {
  open = input(false); title = input('Confirmer'); message = input(''); confirmLabel = input('Confirmer'); danger = input(false);
  confirm = output<void>(); cancel = output<void>();
}

/* ---------- Graphiques SVG sobres (même géométrie que la maquette) ---------- */
@Component({
  selector: 'app-area-chart',
  template: `
    <div class="w-full overflow-hidden">
      <svg viewBox="0 0 720 220" class="w-full h-56" role="img" [attr.aria-label]="label()">
        <line x1="0" y1="40" x2="720" y2="40" stroke="#E5E5E1" stroke-dasharray="4 4"></line>
        <line x1="0" y1="95" x2="720" y2="95" stroke="#E5E5E1" stroke-dasharray="4 4"></line>
        <line x1="0" y1="150" x2="720" y2="150" stroke="#E5E5E1" stroke-dasharray="4 4"></line>
        <line x1="0" y1="195" x2="720" y2="195" stroke="#E5E5E1"></line>
        @if (area()) { <polygon [attr.points]="areaPts()" fill="#B58A45" fill-opacity="0.10"></polygon> }
        <polyline [attr.points]="linePts()" fill="none" stroke="#B58A45" stroke-width="2.5"></polyline>
        @for (p of pts(); track $index; let last = $last) {
          <circle [attr.cx]="p.x" [attr.cy]="p.y" [attr.r]="last ? 5 : 4" [attr.fill]="last ? '#B58A45' : '#202329'"><title>{{ p.label }} : {{ fmt()(p.value) }}</title></circle>
          <text [attr.x]="last ? p.x - 20 : p.x" y="214" [attr.fill]="last ? '#202329' : '#5A5F66'" font-family="IBM Plex Mono" font-size="11">{{ p.label }}</text>
        }
      </svg>
    </div>`,
})
export class AreaChart {
  data = input.required<Pt[]>(); label = input('Graphique'); area = input(true); fmt = input<(n: number) => string>(fmtAr);
  pts = computed(() => {
    const d = this.data(), max = Math.max(1, ...d.map(p => p.value)), n = d.length;
    return d.map((p, i) => ({ ...p, x: n === 1 ? 360 : 20 + (680 * i) / (n - 1), y: Math.round((195 - (p.value / max) * 150) * 10) / 10 }));
  });
  linePts = computed(() => this.pts().map(p => `${p.x},${p.y}`).join(' '));
  areaPts = computed(() => { const p = this.pts(); return p.length ? `${this.linePts()} ${p[p.length - 1].x},195 ${p[0].x},195` : ''; });
}

@Component({
  selector: 'app-bar-chart',
  template: `
    <div class="w-full overflow-hidden">
      <svg viewBox="0 0 720 220" class="w-full h-56" role="img" [attr.aria-label]="label()">
        <line x1="0" y1="40" x2="720" y2="40" stroke="#E5E5E1" stroke-dasharray="4 4"></line>
        <line x1="0" y1="95" x2="720" y2="95" stroke="#E5E5E1" stroke-dasharray="4 4"></line>
        <line x1="0" y1="150" x2="720" y2="150" stroke="#E5E5E1" stroke-dasharray="4 4"></line>
        <line x1="0" y1="195" x2="720" y2="195" stroke="#E5E5E1"></line>
        @for (b of bars(); track $index; let last = $last) {
          <rect [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="195 - b.y" [attr.fill]="last ? '#B58A45' : '#202329'" rx="1"><title>{{ b.label }} : {{ fmt()(b.value) }}</title></rect>
          <text [attr.x]="b.x + b.w / 2" y="214" text-anchor="middle" fill="#5A5F66" font-family="IBM Plex Mono" font-size="11">{{ b.label }}</text>
        }
      </svg>
    </div>`,
})
export class BarChart {
  data = input.required<Pt[]>(); label = input('Graphique'); fmt = input<(n: number) => string>(fmtAr);
  bars = computed(() => {
    const d = this.data(), max = Math.max(1, ...d.map(p => p.value)), n = Math.max(1, d.length), slot = 680 / n, w = Math.min(56, slot * 0.55);
    return d.map((p, i) => ({ ...p, w, x: 20 + slot * i + (slot - w) / 2, y: Math.round(195 - (p.value / max) * 150 - (p.value > 0 ? 0 : 0)) }));
  });
}

@Component({
  selector: 'app-donut',
  template: `
    <svg viewBox="0 0 160 160" class="w-40 h-40" role="img" [attr.aria-label]="label()">
      <circle cx="80" cy="80" r="60" fill="none" stroke="#EFEFE9" stroke-width="18"></circle>
      @for (s of segs(); track $index) {
        <circle cx="80" cy="80" r="60" fill="none" [attr.stroke]="s.color" stroke-width="18" [attr.stroke-dasharray]="s.len + ' 377'" [attr.stroke-dashoffset]="s.off" transform="rotate(-90 80 80)"></circle>
      }
      <text x="80" y="76" text-anchor="middle" fill="#202329" font-family="Manrope" font-weight="800" font-size="22">{{ total() }}</text>
      <text x="80" y="96" text-anchor="middle" fill="#5A5F66" font-family="IBM Plex Mono" font-size="10">{{ caption() }}</text>
    </svg>`,
})
export class Donut {
  parts = input.required<{ n: number; color: string }[]>(); total = input(0); caption = input('DOSSIERS'); label = input('Répartition');
  segs = computed(() => {
    const t = this.parts().reduce((s, p) => s + p.n, 0); let acc = 0;
    return this.parts().filter(p => p.n > 0).map(p => { const len = t ? (p.n / t) * 377 : 0, off = -acc; acc += len; return { color: p.color, len: Math.round(len * 10) / 10, off: Math.round(off * 10) / 10 }; });
  });
}

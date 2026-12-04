import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';

/** Image de secours ultime si l'URL de repli métier est elle aussi indisponible. */
const GENERIC_FALLBACK = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85';

/* ---------- Repli d'image : si l'URL Stitch expire, on bascule sur la photo de secours ---------- */
@Directive({ selector: 'img[fallback]', standalone: true })
export class ImgFallback {
  fallback = input<string>('');
  private el = inject<ElementRef<HTMLImageElement>>(ElementRef);

  @HostListener('error') onError() {
    const f = this.fallback(), img = this.el.nativeElement;
    if (f && img.src !== f && !img.dataset['fb']) { img.dataset['fb'] = '1'; img.src = f; return; }
    if (img.src !== GENERIC_FALLBACK && img.dataset['fb'] !== '2') { img.dataset['fb'] = '2'; img.src = GENERIC_FALLBACK; }
  }
}

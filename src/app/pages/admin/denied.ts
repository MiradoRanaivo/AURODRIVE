import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-denied', imports: [RouterLink],
  template: `<div class="card p-2xl flex flex-col items-center gap-md text-center"><span class="material-symbols-outlined text-headline-md text-error" aria-hidden="true">lock</span>
    <h1 class="h2">Accès refusé</h1><p class="font-body text-body-md text-on-surface-variant">Votre rôle ne permet pas d'accéder à cette section.</p><a routerLink="/admin" class="btn-primary">Retour à la vue d'ensemble</a></div>`,
})
export class Denied {}

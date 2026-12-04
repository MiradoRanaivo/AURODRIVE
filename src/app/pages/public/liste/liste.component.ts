import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Vehicle } from '../../../core/models';
import { Store } from '../../../core/store';
import { fmtAr } from '../../../core/utils';
import { ImgFallback } from '../../../shared/ui';

/** Liste de véhicules réutilisable (accueil + catalogue), reprise du design de la landing page. */
@Component({
  selector: 'app-liste',
  imports: [RouterLink, ImgFallback],
  templateUrl: './liste.component.html',
  styleUrl: './liste.component.scss',
})
export class Liste {
  private store = inject(Store);
  fmt = fmtAr;

  /** Véhicules à afficher. */
  vehicles = input<Vehicle[]>([]);
  /** Nombre maximum de cartes (0 = toutes). */
  limit = input(0);
  /** Afficher la barre de réservation et l'en-tête de section. */
  showHead = input(true);

  items = computed(() => {
    const list = this.vehicles()
      .filter(v => v.status !== 'Désactivé')
      .map((v, i) => ({
        v,
        num: String(i + 1).padStart(2, '0'),
        status: this.store.effectiveStatus(v) === 'Disponible' ? 'Disponible' : 'Sur demande',
      }));
    const max = this.limit();
    return max > 0 ? list.slice(0, max) : list;
  });
}

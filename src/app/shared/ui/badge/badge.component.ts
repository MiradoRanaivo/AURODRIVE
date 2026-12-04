import { Component, computed, input } from '@angular/core';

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
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.scss',
})
export class Badge {
  label = input.required<string>();
  cls = computed(() => BADGES[this.label()] ?? 'bg-surface-variant text-on-surface');
}

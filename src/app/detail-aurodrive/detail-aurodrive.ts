import { DecimalPipe } from '@angular/common';
import { Component } from '@angular/core';
import { Voiture } from './dossier_model/model';

@Component({
  imports: [DecimalPipe],
  selector: 'app-detail-aurodrive',
  styleUrl: './detail-aurodrive.scss',
  templateUrl: './detail-aurodrive.html',
})
export class DetailAurodrive {
  voitures: Voiture[] = [
    {
      id: 1,
      marque: 'Toyota',
      modele: 'Corolla',
      annee: 2024,
      prixParJour: 85000,
      carburant: 'Essence',
      transmission: 'Automatique',
      places: 5,
      disponible: true,
      imageUrl: 'https://images.unsplash.com/photo-1623869675788-13b9f60c7b9e?auto=format&fit=crop&w=900&q=80',
      description: 'Une berline confortable, économique et idéale pour les trajets en ville comme sur route.',
    },
    {
      id: 2,
      marque: 'Toyota',
      modele: 'Hilux',
      annee: 2023,
      prixParJour: 145000,
      carburant: 'Diesel',
      transmission: 'Automatique',
      places: 5,
      disponible: true,
      imageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80',
      description: 'Un pick-up robuste équipé pour les déplacements exigeants et les longs trajets.',
    },
    {
      id: 3,
      marque: 'Hyundai',
      modele: 'Creta',
      annee: 2024,
      prixParJour: 110000,
      carburant: 'Essence',
      transmission: 'Automatique',
      places: 5,
      disponible: false,
      imageUrl: 'https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=900&q=80',
      description: 'Un SUV moderne offrant un excellent équilibre entre espace, confort et consommation.',
    },
    {
      id: 4,
      marque: 'Suzuki',
      modele: 'Swift',
      annee: 2022,
      prixParJour: 65000,
      carburant: 'Essence',
      transmission: 'Manuelle',
      places: 5,
      disponible: true,
      imageUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80',
      description: 'Une citadine agile, économique et facile à stationner en milieu urbain.',
    },
  ];

  voitureSelectionnee: Voiture | null = null;

  afficherDetails(voiture: Voiture): void {
    this.voitureSelectionnee = voiture;
  }

  fermerDetails(): void {
    this.voitureSelectionnee = null;
  }
}

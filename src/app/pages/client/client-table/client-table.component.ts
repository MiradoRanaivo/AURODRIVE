import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Rental } from '../../../core/models';
import { Store } from '../../../core/store';
import { fmtAr, fmtDate } from '../../../core/utils';
import { Badge } from '../../../shared/ui';

@Component({
  selector: 'app-client-table',
  imports: [RouterLink, Badge],
  templateUrl: './client-table.component.html',
  styleUrl: './client-table.component.scss',
})
export class ClientTable { store = inject(Store); rows = input.required<Rental[]>(); d = fmtDate; fmt = fmtAr; }

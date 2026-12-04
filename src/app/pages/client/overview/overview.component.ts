import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatCard } from '../../../shared/ui';
import { Base } from '../client-base';
import { ClientTable } from '../client-table/client-table.component';

@Component({
  selector: 'app-client-overview',
  imports: [RouterLink, StatCard, ClientTable],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss',
})
export class ClientOverview extends Base { count = (s: string) => this.mine().filter(r => r.status === s).length; }

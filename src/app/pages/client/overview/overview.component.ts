import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Base } from '../client-base';

@Component({
  selector: 'app-client-overview',
  imports: [RouterLink],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss',
})
export class ClientOverview extends Base { count = (s: string) => this.mine().filter(r => r.status === s).length; }

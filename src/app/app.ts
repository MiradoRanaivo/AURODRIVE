import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AdminLayoutService } from './services/admin-layout.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly layout = inject(AdminLayoutService);
  protected readonly section = signal('Principal');
  protected readonly pageTitle = signal("Vue d'ensemble");
  protected readonly showHeader = signal(true);

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.updateBreadcrumb());
  }

  private updateBreadcrumb(): void {
    let route = this.route.snapshot;
    while (route.firstChild) {
      route = route.firstChild;
    }
    this.section.set((route.data['section'] as string | undefined) ?? 'Principal');
    this.pageTitle.set((route.data['title'] as string | undefined) ?? "Vue d'ensemble");
    this.showHeader.set(route.data['hideHeader'] !== true);
  }
}

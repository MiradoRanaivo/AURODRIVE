import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: `
    <iframe
      src="/accueil/index.html"
      title="AURODRIVE — Accueil"
      class="landing-frame">
    </iframe>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100vh;
      overflow: hidden;
    }

    .landing-frame {
      display: block;
      width: 100%;
      height: 100%;
      border: 0;
      background: #f7f7f5;
    }
  `],
})
export class Home {}

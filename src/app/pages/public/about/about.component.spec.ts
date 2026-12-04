import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { About } from './about.component';

describe('About', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [About], providers: [provideRouter([])] }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(About);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

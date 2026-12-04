import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Cta } from './cta.component';

describe('Cta', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Cta], providers: [provideRouter([])] }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Cta);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

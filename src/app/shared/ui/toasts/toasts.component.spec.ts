import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Toasts } from './toasts.component';

describe('Toasts', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Toasts],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Toasts);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

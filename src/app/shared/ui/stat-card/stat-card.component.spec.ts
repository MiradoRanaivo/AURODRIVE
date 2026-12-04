import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { StatCard } from './stat-card.component';

describe('StatCard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatCard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(StatCard);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

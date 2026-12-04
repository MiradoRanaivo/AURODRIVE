import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Donut } from './donut.component';

describe('Donut', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Donut],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Donut);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

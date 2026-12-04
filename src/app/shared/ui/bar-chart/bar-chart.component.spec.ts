import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BarChart } from './bar-chart.component';

describe('BarChart', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarChart],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(BarChart);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AreaChart } from './area-chart.component';

describe('AreaChart', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AreaChart],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AreaChart);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

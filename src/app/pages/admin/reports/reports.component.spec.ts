import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminReports } from './reports.component';

describe('AdminReports', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminReports],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminReports);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

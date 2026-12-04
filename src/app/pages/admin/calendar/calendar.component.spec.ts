import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminCalendar } from './calendar.component';

describe('AdminCalendar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminCalendar],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminCalendar);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

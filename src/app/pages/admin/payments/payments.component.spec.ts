import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminPayments } from './payments.component';

describe('AdminPayments', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPayments],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminPayments);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

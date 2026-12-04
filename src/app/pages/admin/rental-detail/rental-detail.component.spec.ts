import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminRentalDetail } from './rental-detail.component';

describe('AdminRentalDetail', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminRentalDetail],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminRentalDetail);
    fixture.componentRef.setInput('ref', 'demo');
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

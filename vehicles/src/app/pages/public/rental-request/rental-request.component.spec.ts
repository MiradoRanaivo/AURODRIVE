import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RentalRequest } from './rental-request.component';

describe('RentalRequest', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RentalRequest],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(RentalRequest);
    fixture.componentRef.setInput('id', 'demo');
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

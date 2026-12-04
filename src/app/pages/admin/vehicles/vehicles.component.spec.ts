import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminVehicles } from './vehicles.component';

describe('AdminVehicles', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminVehicles],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminVehicles);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

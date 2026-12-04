import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminVehicleDetail } from './vehicle-detail.component';

describe('AdminVehicleDetail', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminVehicleDetail],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminVehicleDetail);
    fixture.componentRef.setInput('id', 'demo');
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

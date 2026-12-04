import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { VehicleDetail } from './vehicle-detail.component';

describe('VehicleDetail', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VehicleDetail],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(VehicleDetail);
    fixture.componentRef.setInput('id', 'demo');
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

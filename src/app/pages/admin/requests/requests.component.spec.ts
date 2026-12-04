import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminRequests } from './requests.component';

describe('AdminRequests', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminRequests],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminRequests);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

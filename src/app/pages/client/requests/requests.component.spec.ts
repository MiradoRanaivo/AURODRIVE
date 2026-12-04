import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClientRequests } from './requests.component';

describe('ClientRequests', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientRequests],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ClientRequests);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

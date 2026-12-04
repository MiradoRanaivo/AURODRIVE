import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClientRequestDetail } from './request-detail.component';

describe('ClientRequestDetail', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientRequestDetail],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ClientRequestDetail);
    fixture.componentRef.setInput('ref', 'demo');
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

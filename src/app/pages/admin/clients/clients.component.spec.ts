import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminClients } from './clients.component';

describe('AdminClients', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminClients],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminClients);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

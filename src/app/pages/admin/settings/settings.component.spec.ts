import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminSettings } from './settings.component';

describe('AdminSettings', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSettings],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminSettings);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

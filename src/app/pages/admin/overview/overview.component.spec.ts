import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminOverview } from './overview.component';

describe('AdminOverview', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminOverview],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminOverview);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

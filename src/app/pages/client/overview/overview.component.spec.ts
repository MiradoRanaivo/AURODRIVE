import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClientOverview } from './overview.component';

describe('ClientOverview', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientOverview],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ClientOverview);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

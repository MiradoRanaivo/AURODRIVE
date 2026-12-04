import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClientProfile } from './profile.component';

describe('ClientProfile', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientProfile],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ClientProfile);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminAdmins } from './admins.component';

describe('AdminAdmins', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminAdmins],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminAdmins);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

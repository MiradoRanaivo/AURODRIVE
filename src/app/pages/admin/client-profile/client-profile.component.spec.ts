import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminClientProfile } from './client-profile.component';

describe('AdminClientProfile', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminClientProfile],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdminClientProfile);
    fixture.componentRef.setInput('id', 'demo');
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

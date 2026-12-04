import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Register } from './register.component';

describe('Register', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Register);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

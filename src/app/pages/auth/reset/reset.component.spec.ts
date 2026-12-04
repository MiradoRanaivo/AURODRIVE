import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Reset } from './reset.component';

describe('Reset', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Reset],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Reset);
    fixture.componentRef.setInput('token', 'demo');
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

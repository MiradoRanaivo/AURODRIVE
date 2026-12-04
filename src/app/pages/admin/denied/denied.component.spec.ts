import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Denied } from './denied.component';

describe('Denied', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Denied],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Denied);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

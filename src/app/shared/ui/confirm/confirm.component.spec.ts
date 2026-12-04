import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Confirm } from './confirm.component';

describe('Confirm', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Confirm],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Confirm);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

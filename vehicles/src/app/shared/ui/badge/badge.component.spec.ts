import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Badge } from './badge.component';

describe('Badge', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Badge],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Badge);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

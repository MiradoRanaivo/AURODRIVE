import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Experience } from './experience.component';

describe('Experience', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Experience], providers: [provideRouter([])] }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Experience);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

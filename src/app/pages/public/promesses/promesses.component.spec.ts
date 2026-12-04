import { TestBed } from '@angular/core/testing';
import { Promesses } from './promesses.component';

describe('Promesses', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Promesses] }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Promesses);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

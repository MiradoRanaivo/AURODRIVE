import { TestBed } from '@angular/core/testing';
import { Services } from './services.component';

describe('Services', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Services] }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Services);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

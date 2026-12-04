import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Pager } from './pager.component';

describe('Pager', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pager],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Pager);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageHead } from './page-head.component';

describe('PageHead', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageHead],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PageHead);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Catalogue } from './catalogue.component';

describe('Catalogue', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Catalogue],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Catalogue);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

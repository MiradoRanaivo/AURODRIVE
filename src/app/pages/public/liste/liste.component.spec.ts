import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Liste } from './liste.component';

describe('Liste', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Liste],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Liste);
    fixture.componentRef.setInput('vehicles', []);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Modal } from './modal.component';

describe('Modal', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Modal],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Modal);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

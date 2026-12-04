import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClientTable } from './client-table.component';

describe('ClientTable', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientTable],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ClientTable);
    fixture.componentRef.setInput('rows', []);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});

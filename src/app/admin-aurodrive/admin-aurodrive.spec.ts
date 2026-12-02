import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminAurodrive } from './admin-aurodrive';

describe('AdminAurodrive', () => {
  let component: AdminAurodrive;
  let fixture: ComponentFixture<AdminAurodrive>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminAurodrive],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAurodrive);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the admin navigation', async () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('nav')?.textContent).toContain('Véhicules');
  });
});

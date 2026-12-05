import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Store } from '../../../core/store';
import { Register } from './register.component';

describe('Register', () => {
  beforeEach(async () => {
    localStorage.removeItem('aurodrive.db.v1');
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Register);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('allows form entry but does not create an account or save the entered details', async () => {
    const fixture = TestBed.createComponent(Register);
    const store = TestBed.inject(Store);
    fixture.detectChanges();
    const usersBefore = JSON.stringify(store.users());
    const savedBefore = localStorage.getItem('aurodrive.db.v1');

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toContain('Créer un compte client');
    expect(element.querySelector('form')).toBeNull();
    const inputs = element.querySelectorAll<HTMLInputElement>('input');
    expect(inputs.length).toBe(7);
    expect([...inputs].every(input => !input.disabled && !input.readOnly)).toBe(true);

    for (const [name, value] of Object.entries({
      ln: 'Rakoto',
      fn: 'Andry',
      em: 'andry@example.mg',
      ph: '+261340000000',
      pw: 'motdepasse123',
      cf: 'motdepasse123',
    })) {
      const input = element.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    const terms = element.querySelector<HTMLInputElement>('input[name="terms"]')!;
    terms.checked = true;
    terms.dispatchEvent(new Event('change'));

    const createButton = [...element.querySelectorAll('button')]
      .find(button => button.textContent?.includes('Créer mon compte'));
    expect(createButton).toBeTruthy();
    expect(createButton?.disabled).toBe(false);
    createButton?.click();

    await fixture.whenStable();
    expect(JSON.stringify(store.users())).toBe(usersBefore);
    expect(localStorage.getItem('aurodrive.db.v1')).toBe(savedBefore);
  });
});

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../../../core/auth';
import { Store } from '../../../core/store';
import { Register } from './register.component';

@Component({ template: '' })
class LoginDestination {}

describe('Register', () => {
  beforeEach(async () => {
    localStorage.removeItem('aurodrive.db.v1');
    localStorage.removeItem('aurodrive.session');
    sessionStorage.removeItem('aurodrive.session');
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([{ path: 'connexion', component: LoginDestination }])],
    }).compileComponents();
  });

  it('creates a client account, persists it, and sends the user to login', async () => {
    const fixture = TestBed.createComponent(Register);
    const component = fixture.componentInstance;
    const store = TestBed.inject(Store);
    const auth = TestBed.inject(AuthService);
    component.lastName = 'Rakoto';
    component.firstName = 'Andry';
    component.email = 'Andry.Rakoto@example.mg';
    component.phone = '+261 34 00 000 00';
    component.password = 'motdepasse123';
    component.confirmation = 'motdepasse123';
    component.acceptedTerms = true;

    fixture.detectChanges();
    component.submit();
    await fixture.whenStable();

    const user = store.clients().find(client => client.email === 'andry.rakoto@example.mg');
    expect(user).toBeTruthy();
    expect(user?.firstName).toBe('Andry');
    expect(user?.lastName).toBe('Rakoto');
    expect(user?.passHash).not.toBe('motdepasse123');
    expect(JSON.parse(localStorage.getItem('aurodrive.db.v1') ?? '{}').users)
      .toContainEqual(expect.objectContaining({ email: 'andry.rakoto@example.mg' }));
    expect(TestBed.inject(Router).parseUrl(TestBed.inject(Router).url).queryParams['mail'])
      .toBe('andry.rakoto@example.mg');

    const reloadedStore = TestBed.runInInjectionContext(() => new Store());
    expect(reloadedStore.clients().some(client => client.email === user?.email)).toBe(true);

    const loggedInUser = auth.login('andry.rakoto@example.mg', 'motdepasse123', false);
    expect(loggedInUser.id).toBe(user?.id);
    expect(auth.isAdmin()).toBe(false);
  });

  it('rejects duplicate emails without creating another client', () => {
    const fixture = TestBed.createComponent(Register);
    const component = fixture.componentInstance;
    const store = TestBed.inject(Store);
    const clientCount = store.clients().length;
    component.firstName = 'Test';
    component.lastName = 'Client';
    component.email = 'TEST@gmail.com';
    component.phone = '+261 34 00 000 00';
    component.password = 'motdepasse123';
    component.confirmation = 'motdepasse123';
    component.acceptedTerms = true;

    component.submit();

    expect(component.error()).toContain('existe déjà');
    expect(store.clients()).toHaveLength(clientCount);
  });

  it('requires matching passwords and accepted terms', () => {
    const fixture = TestBed.createComponent(Register);
    const component = fixture.componentInstance;
    const store = TestBed.inject(Store);
    const clientCount = store.clients().length;
    component.firstName = 'Andry';
    component.lastName = 'Rakoto';
    component.email = 'andry@example.mg';
    component.phone = '+261 34 00 000 00';
    component.password = 'motdepasse123';
    component.confirmation = 'different123';
    component.acceptedTerms = false;

    component.submit();

    expect(component.error()).toContain('ne correspondent pas');
    expect(store.clients()).toHaveLength(clientCount);
  });

  it('routes the fixed administrator and demo client to their respective roles', () => {
    const auth = TestBed.inject(AuthService);

    auth.login('admin@gmail.com', 'azerty', false);
    expect(auth.isAdmin()).toBe(true);

    auth.logout();
    auth.login('test@gmail.com', 'azerty', false);
    expect(auth.isAdmin()).toBe(false);
  });
});

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Perm } from './models';
import { AuthService } from './auth';

export const clientGuard: CanActivateFn = (_r, state) => {
  const a = inject(AuthService), r = inject(Router);
  if (!a.isLoggedIn()) return r.createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
  return a.isAdmin() ? r.createUrlTree(['/admin']) : true;
};
export const adminGuard: CanActivateFn = (_r, state) => {
  const a = inject(AuthService), r = inject(Router);
  if (!a.isLoggedIn()) return r.createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
  return a.isAdmin() ? true : r.createUrlTree(['/espace']);
};
export const loggedGuard: CanActivateFn = (_r, state) => {
  const a = inject(AuthService), r = inject(Router);
  return a.isLoggedIn() ? true : r.createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};
export const guestGuard: CanActivateFn = () => {
  const a = inject(AuthService), r = inject(Router);
  return a.isLoggedIn() ? r.createUrlTree([a.isAdmin() ? '/admin' : '/espace']) : true;
};
export const permGuard = (p: Perm): CanActivateFn => () => {
  const a = inject(AuthService), r = inject(Router);
  return a.can(p) ? true : r.createUrlTree(['/admin/acces-refuse']);
};

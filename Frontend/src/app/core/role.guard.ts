import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAdmin() ? true : router.createUrlTree(['/home']);
};

export const childGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const requestedChild = Number(route.queryParamMap.get('childId'));
  if (auth.isParent() && Number.isInteger(requestedChild) && requestedChild > 0) {
    sessionStorage.setItem('kidsgames-selected-child', String(requestedChild));
  }
  return auth.isParent() && !!sessionStorage.getItem('kidsgames-selected-child')
    ? true
    : auth.isAdmin() ? router.createUrlTree(['/admin'])
      : auth.isParent() ? router.createUrlTree(['/parent']) : router.createUrlTree(['/login']);
};

export const parentGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isParent() ? true : router.createUrlTree(['/login']);
};

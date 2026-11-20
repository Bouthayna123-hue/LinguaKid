import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MockAuthService } from './mock-auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(MockAuthService);
  const router = inject(Router);
  return auth.isAdmin() ? true : router.createUrlTree(['/home']);
};

export const childGuard: CanActivateFn = () => {
  const auth = inject(MockAuthService);
  const router = inject(Router);
  return auth.getRole() === 'Child' ? true : auth.isAdmin() ? router.createUrlTree(['/admin']) : router.createUrlTree(['/login']);
};

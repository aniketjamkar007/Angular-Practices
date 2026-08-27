import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../../services/auth';

export const routeGuard: CanActivateFn = (route, state) => {
  const authService = inject(Auth);
  const router = inject(Router);
  const isLoggedIn = authService.isAuthenticated(); 
  
  if (isLoggedIn) {
    return true;
  }
  
  return router.createUrlTree(['/'])
};

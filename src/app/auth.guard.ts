import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { map, take, tap } from 'rxjs/operators';

// Functional Auth Guard using inject()
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Use the isLoggedIn signal directly
  const loggedIn = authService.isLoggedIn();

  if (loggedIn) {
    return true; // Allow access if logged in
  } else {
    // Redirect to login page if not logged in
    console.log('Auth Guard: User not logged in, redirecting to /login');
    router.navigate(['/auth/login']);
    return false; // Block access
  }

  /* Alternative using the user observable (if needed for more complex checks)
  return authService.user$.pipe(
    take(1), // Take the first emission to avoid ongoing subscription
    map(user => !!user), // Check if user exists
    tap(loggedIn => {
      if (!loggedIn) {
        console.log('Auth Guard: User not logged in, redirecting to /login');
        router.navigate(['/login']); // Redirect if not logged in
      }
    })
  );
  */
};
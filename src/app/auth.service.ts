import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Auth, User, authState, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root' // Service available application-wide
})
export class AuthService {
  // Inject necessary services
  private auth: Auth = inject(Auth);
  private router: Router = inject(Router);

  // --- Signals for Authentication State ---

  // Raw user state observable from Firebase Auth
  private user$: Observable<User | null> = authState(this.auth);

  // Convert user observable to a signal
  // This signal holds the current Firebase User object or null
  readonly currentUser = toSignal(this.user$, { initialValue: undefined }); // Use undefined initially to distinguish from null (logged out)
  readonly currentUserUid = toSignal(
    this.user$.pipe(map(user => user?.uid ?? null)), // Extract UID
    { initialValue: undefined }
  );

  // Signal indicating if the user is logged in
  // Derived from the currentUser signal
  readonly isLoggedIn = signal<boolean>(false); // Start as false
  readonly isLoggedOut = signal<boolean>(true); // Start as true (inverse)

  // --- Constructor ---
  constructor() {
    // Update isLoggedIn/isLoggedOut signals whenever currentUser changes
    this.user$.pipe(
      map(user => !!user) // Map User object/null to true/false
    ).subscribe(loggedIn => {
      this.isLoggedIn.set(loggedIn);
      this.isLoggedOut.set(!loggedIn);
      console.log('Auth State Changed - Logged In:', loggedIn);
       // Optional: Redirect on auth state change if needed (e.g., redirect to login if logged out)
      // if (!loggedIn && this.router.url.startsWith('/dashboard')) { // Example check
      //   this.router.navigate(['/login']);
      // }
    });
  }

  // --- Authentication Methods ---

  // Sign up with email and password
  async signup({ email, password }: any): Promise<User | null> {
    try {
      const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
      console.log('Signup successful', userCredential.user);
      await this.router.navigate(['/dashboard']); // Navigate after successful signup
      return userCredential.user;
    } catch (error) {
      console.error('Signup error:', error);
      // Handle specific errors (e.g., email-already-in-use) and provide user feedback
      return null;
    }
  }

  // Login with email and password
  async login({ email, password }: any): Promise<User | null> {
    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      console.log('Login successful', userCredential.user);
      await this.router.navigate(['/dashboard']); // Navigate after successful login
      return userCredential.user;
    } catch (error) {
      console.error('Login error:', error);
      // Handle specific errors (e.g., wrong-password, user-not-found) and provide user feedback
      return null;
    }
  }

  // Login/Signup with Google
  async loginWithGoogle(): Promise<User | null> {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(this.auth, provider);
      console.log('Google login successful', userCredential.user);
      await this.router.navigate(['/dashboard']); // Navigate after successful login
      return userCredential.user;
    } catch (error) {
      console.error('Google login error:', error);
      // Handle specific errors (e.g., popup-closed-by-user)
      return null;
    }
  }

  // Logout
  async logout(): Promise<void> {
    try {
      await signOut(this.auth);
      console.log('Logout successful');
      await this.router.navigate(['/auth/login']); // Redirect to login page after logout
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  // --- Potential Future Methods ---
  // async resetPassword(email: string): Promise<void> { ... }
  // async deleteAccount(): Promise<void> { ... }
}
import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from './auth.service';

// PrimeNG Button Module (example)
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-root', // Root component selector
  standalone: true, // Mark as standalone
  imports: [
    RouterModule, // Needed to display routed components
    ButtonModule,  // Import PrimeNG ButtonModule
    ToastModule,
  ],
  template: `
    <div class="min-h-screen bg-gray-100 font-sans flex flex-col"> <header class="bg-gradient-to-r from-blue-600 to-cyan-500 text-white p-4 shadow-md sticky top-0 z-50">
        <nav class="container mx-auto flex flex-wrap justify-between items-center">
          <a routerLink="/dashboard" class="text-xl font-bold hover:text-blue-200 transition duration-150">
            Miches Open City
          </a>
          <div class="flex items-center space-x-4 mt-2 sm:mt-0">
            @if (authService.isLoggedIn()) {
              <a routerLink="/dashboard" routerLinkActive="font-semibold underline" [routerLinkActiveOptions]="{exact: true}" class="hover:text-blue-200 transition duration-150">Dashboard</a>
              <a routerLink="/businesses" routerLinkActive="font-semibold underline" class="hover:text-blue-200 transition duration-150">Directory</a>
              <p-button
                label="Logout"
                icon="pi pi-sign-out"
                styleClass="p-button-danger p-button-sm"
                (onClick)="logout()">
              </p-button>
            } @else {
               <a routerLink="/login" routerLinkActive="font-semibold underline" class="hover:text-blue-200 transition duration-150">Login</a>
               <a routerLink="/signup" routerLinkActive="font-semibold underline" class="hover:text-blue-200 transition duration-150">Sign Up</a>
            }
          </div>
        </nav>
      </header>

      <main class="container mx-auto p-4 mt-4 flex-grow">
        <router-outlet></router-outlet>
      </main>

      <footer class="text-center p-4 mt-8 text-gray-600 text-sm bg-gray-200">
        © {{currentYear}} Miches Open City Project
      </footer>

    </div>
    <p-toast position="bottom-right"></p-toast>
  `,
  // Add styles here or link external stylesheet (styles.css)
  styles: [`
    /* Add component-specific styles here if needed */
    /* Tailwind is typically configured globally in styles.css */
  `]
})
export class AppComponent {
  // Inject the AuthService
  authService = inject(AuthService);

  // Get current year for footer
  currentYear = new Date().getFullYear();

  // Method to handle logout
  logout() {
    this.authService.logout(); // Call the logout method from the service
  }
}
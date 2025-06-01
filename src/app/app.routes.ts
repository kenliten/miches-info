import { Routes } from '@angular/router';
import { authGuard } from './auth.guard'; // Import the guard

export const routes: Routes = [
  // Authentication routes
  {
    path: 'auth/login',
    // Lazy load the login component
    loadComponent: () => import('./auth/login.component').then(m => m.LoginComponent),
    title: 'Login - Miches Open City' // Set page title
  },
  {
    path: 'auth/signup',
    // Lazy load the signup component
    loadComponent: () => import('./auth/signup.component').then(m => m.SignupComponent),
    title: 'Sign Up - Miches Open City' // Set page title
  },
  // Protected dashboard route
  {
    path: 'dashboard',
    // Lazy load the dashboard component
    loadComponent: () => import('./dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard], // Apply the auth guard here
    title: 'Dashboard - Miches Open City' // Set page title
  },
  {
    path: 'businesses', // Route for the business directory list
    loadComponent: () => import('./business-list.component').then(m => m.BusinessListComponent),
    canActivate: [authGuard],
    title: 'Business Directory - Miches Open City'
  },
  {
    path: 'businesses/new', // Route to add a new business
    loadComponent: () => import('./business-form.component').then(m => m.BusinessFormComponent),
    canActivate: [authGuard],
    title: 'Add Business - Miches Open City'
  },
  {
    path: 'businesses/:id', // Route for viewing business details
    loadComponent: () => import('./business-detail.component').then(m => m.BusinessDetailComponent), // Create this component
    canActivate: [authGuard],
    title: 'Business Details - Miches Open City'
  },
   {
    path: 'businesses/:id/edit', // Route for editing/requesting update (using same form)
    loadComponent: () => import('./business-form.component').then(m => m.BusinessFormComponent),
    canActivate: [authGuard],
    title: 'Update Business - Miches Open City'
  },
  // Default route: Redirect to dashboard if logged in (handled by guard), otherwise login
  {
    path: '',
    redirectTo: '/auth/login', // Default redirect if no other route matches
    pathMatch: 'full'
  },
  // Wildcard route for 404 Not Found (consider creating a NotFoundComponent)
  {
    path: '**',
    redirectTo: '/auth/login' // Or redirect to a dedicated 404 page
  }
];
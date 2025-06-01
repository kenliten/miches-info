import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service'; // Correct path

// PrimeNG Modules
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessagesModule } from 'primeng/messages';
import { MessageService } from 'primeng/api';
import { DividerModule } from 'primeng/divider';


@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessagesModule,
    DividerModule
  ],
  template: `
    <div class="flex justify-center items-center min-h-[calc(100vh-200px)]">
      <p-card header="Sign Up" styleClass="w-full max-w-md shadow-xl">
        <form #signupForm="ngForm" (ngSubmit)="onSubmit(signupForm.value)">
          <p-messages [(value)]="messages" [enableService]="false" [closable]="true"></p-messages>

          <div class="mb-4">
            <label for="email" class="block text-gray-700 mb-2">Email</label>
            <input
              pInputText
              id="email"
              type="email"
              name="email"
              [(ngModel)]="credentials.email"
              required
              email
              #emailInput="ngModel"
              placeholder="you@example.com"
              class="w-full"
              [ngClass]="{'ng-invalid ng-dirty': emailInput.invalid && (emailInput.dirty || emailInput.touched)}"
            />
            @if (emailInput.invalid && (emailInput.dirty || emailInput.touched)) {
              <small class="p-error block mt-1">
                @if (emailInput.errors?.['required']) { Email is required. }
                @if (emailInput.errors?.['email']) { Please enter a valid email address. }
              </small>
            }
          </div>

          <div class="mb-6">
            <label for="password" class="block text-gray-700 mb-2">Password</label>
            <p-password
              id="password"
              name="password"
              [(ngModel)]="credentials.password"
              required
              minlength="6"
              #passwordInput="ngModel"
              placeholder="Choose a strong password (min 6 chars)"
              styleClass="w-full"
              inputStyleClass="w-full"
              [toggleMask]="true"
              [feedback]="true"
              [ngClass]="{'ng-invalid ng-dirty': passwordInput.invalid && (passwordInput.dirty || passwordInput.touched)}"
            ></p-password>
             @if (passwordInput.invalid && (passwordInput.dirty || passwordInput.touched)) {
              <small class="p-error block mt-1">
                @if (passwordInput.errors?.['required']) { Password is required. }
                @if (passwordInput.errors?.['minlength']) { Password must be at least 6 characters long. }
              </small>
            }
          </div>

          <p-button
            label="Sign Up"
            type="submit"
            icon="pi pi-user-plus"
            styleClass="w-full"
            [loading]="loading()"
            [disabled]="signupForm.invalid || loading()">
          </p-button>
        </form>

         <p-divider align="center" styleClass="my-6">
            <b>OR</b>
        </p-divider>

        <p-button
            label="Sign Up with Google"
            icon="pi pi-google"
            styleClass="w-full p-button-secondary"
            [loading]="loading()"
            (onClick)="signUpWithGoogle()"
            [disabled]="loading()">
        </p-button>


        <div class="mt-6 text-center">
          <span class="text-gray-600">Already have an account?</span>
          <a routerLink="/login" class="text-blue-600 hover:underline ml-1">Login</a>
        </div>
      </p-card>
    </div>
  `,
   styles: [`
    /* Ensure PrimeNG password input takes full width */
    :host ::ng-deep .p-password {
        width: 100%;
    }
     :host ::ng-deep .p-password input {
        width: 100%;
    }
  `]
})
export class SignupComponent {
  // Inject services
  private authService = inject(AuthService);
  private router = inject(Router);

  // Component state signals
  loading = signal(false);
  messages = signal<any[]>([]);

  // Form model
  credentials = {
    email: '',
    password: ''
  };

  // Handle form submission
  async onSubmit(value: any) {
    if (this.loading()) return;
    this.loading.set(true);
    this.messages.set([]);

    const user = await this.authService.signup(value);

    if (!user) {
      // Handle signup failure (e.g., email already exists)
      this.messages.set([{ severity: 'error', summary: 'Signup Failed', detail: 'Could not create account. The email might already be in use.' }]);
    }
     // Navigation is handled within the authService on success

    this.loading.set(false);
  }

   // Handle Google signup/login
  async signUpWithGoogle() {
    if (this.loading()) return;
    this.loading.set(true);
    this.messages.set([]);

    // Use the same Google login method, Firebase handles new vs existing users
    const user = await this.authService.loginWithGoogle();

    if (!user) {
       this.messages.set([{ severity: 'warn', summary: 'Google Sign Up Cancelled', detail: 'The Google sign up process was not completed.' }]);
    }
    // Navigation is handled within the authService on success

    this.loading.set(false);
  }
}
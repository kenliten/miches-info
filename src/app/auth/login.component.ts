import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms'; // Needed for ngModel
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
  selector: 'app-login',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule, // Import FormsModule for ngModel
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessagesModule,
    DividerModule
  ],
  template: `
    <div class="flex justify-center items-center min-h-[calc(100vh-200px)]"> <p-card header="Login" styleClass="w-full max-w-md shadow-xl">
        <form #loginForm="ngForm" (ngSubmit)="onSubmit(loginForm.value)">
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
              [class]="{'ng-invalid ng-dirty': emailInput.invalid && (emailInput.dirty || emailInput.touched)}"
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
              [feedback]="false"
              [toggleMask]="true"
              placeholder="******"
              styleClass="w-full"
              inputStyleClass="w-full"
              [class]="{'ng-invalid ng-dirty': passwordInput.invalid && (passwordInput.dirty || passwordInput.touched)}"
            ></p-password>
             @if (passwordInput.invalid && (passwordInput.dirty || passwordInput.touched)) {
              <small class="p-error block mt-1">
                @if (passwordInput.errors?.['required']) { Password is required. }
                @if (passwordInput.errors?.['minlength']) { Password must be at least 6 characters long. }
              </small>
            }
          </div>

          <p-button
            label="Login"
            type="submit"
            icon="pi pi-sign-in"
            styleClass="w-full"
            [loading]="loading()"
            [disabled]="loginForm.invalid || loading()">
          </p-button>
        </form>

        <p-divider align="center" styleClass="my-6">
            <b>OR</b>
        </p-divider>

        <p-button
            label="Login with Google"
            icon="pi pi-google"
            styleClass="w-full p-button-secondary"
            [loading]="loading()"
            (onClick)="loginWithGoogle()"
            [disabled]="loading()">
        </p-button>

        <div class="mt-6 text-center">
          <span class="text-gray-600">Don't have an account?</span>
          <a routerLink="/auth/signup" class="text-blue-600 hover:underline ml-1">Sign Up</a>
        </div>
      </p-card>
    </div>
  `,
  styles: [`
    /* Ensure PrimeNG password input takes full width */
    :host ::ng-deep .p-password input {
        width: 100%;
    }
  `],
  providers: [MessageService],
})
export class LoginComponent {
  // Inject services
  private authService = inject(AuthService);
  private router = inject(Router); // Inject Router if needed for navigation logic here

  // Component state signals
  loading = signal(false); // Signal for loading state
  messages = signal<any[]>([]); // Signal for PrimeNG messages

  // Form model
  credentials = {
    email: '',
    password: ''
  };

  // Handle form submission
  async onSubmit(value: any) {
    if (this.loading()) return; // Prevent multiple submissions
    this.loading.set(true);
    this.messages.set([]); // Clear previous messages

    const user = await this.authService.login(value);

    if (!user) {
      // Handle login failure
      this.messages.set([{ severity: 'error', summary: 'Login Failed', detail: 'Invalid email or password. Please try again.' }]);
    }
    // Navigation is handled within the authService on success

    this.loading.set(false);
  }

  // Handle Google login
  async loginWithGoogle() {
    if (this.loading()) return;
    this.loading.set(true);
    this.messages.set([]);

    const user = await this.authService.loginWithGoogle();

    if (!user) {
      // Handle Google login failure (e.g., popup closed)
       this.messages.set([{ severity: 'warn', summary: 'Google Login Cancelled', detail: 'The Google login process was not completed.' }]);
    }
    // Navigation is handled within the authService on success

    this.loading.set(false);
  }
}
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router'; // Import RouterLink
import { AuthService } from './auth.service'; // Correct path

// PrimeNG Modules (Example)
import { PanelModule } from 'primeng/panel';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, PanelModule, ButtonModule, RouterLink], // Add RouterLink
  template: `
    <div class="p-4">
      <p-panel header="Dashboard">
        <ng-template pTemplate="header">
            <div class="flex justify-between items-center w-full">
                <span class="font-bold text-lg">Welcome to the Dashboard!</span>
            </div>
        </ng-template>

        <p class="mb-4">This is the main dashboard area for authenticated users.</p>

        @if (authService.currentUser(); as user) {
          <div class="mb-4 p-4 bg-blue-100 border border-blue-300 rounded shadow">
            <h3 class="font-semibold text-blue-800 mb-2">User Information:</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <p><strong>UID:</strong> <span class="break-all">{{ user.uid }}</span></p>
                <p><strong>Email:</strong> {{ user.email ?? 'N/A' }}</p>
                <p><strong>Display Name:</strong> {{ user.displayName ?? 'N/A' }}</p>
                <p><strong>Email Verified:</strong>
                    <span [ngClass]="user.emailVerified ? 'text-green-600' : 'text-orange-600'">
                        {{ user.emailVerified ? 'Yes' : 'No' }}
                    </span>
                </p>
            </div>
          </div>
        } @else if (authService.currentUser() === undefined) {
           <p class="text-gray-500 italic">Loading user information...</p>
        } @else {
           <p class="text-red-600 font-semibold">Error loading user information or user not logged in.</p>
        }

        <div class="mt-6">
            <h3 class="text-lg font-semibold mb-3">Quick Actions</h3>
            <div class="flex flex-wrap gap-3">
                <a routerLink="/businesses">
                    <p-button label="View Business Directory" icon="pi pi-list" styleClass="p-button-info"></p-button>
                </a>
                 <a routerLink="/businesses/new">
                    <p-button label="Add New Business" icon="pi pi-plus" styleClass="p-button-success"></p-button>
                </a>
                </div>
        </div>


        <p class="mt-6 mb-4 text-gray-700">Your main application content sections will be accessible from the navigation bar or here, including:</p>
        <ul class="list-disc list-inside mb-4 ml-4 text-gray-600">
            <li>Interactive Map (Future Feature)</li>
            <li>Insights Request Form & Listing (Future Feature)</li>
            <li>Business Directory (Available Now)</li>
        </ul>

      </p-panel>
    </div>
  `,
  styles: [``] // Add specific styles if needed
})
export class DashboardComponent {
  // Inject AuthService
  authService = inject(AuthService);
}
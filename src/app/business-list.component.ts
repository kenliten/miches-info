import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, BehaviorSubject, switchMap, catchError, of, debounceTime, distinctUntilChanged } from 'rxjs';

import { BusinessService } from './business.service';
import { Business, INDUSTRIES } from './models/business.model'; // Import model and constants

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { PanelModule } from 'primeng/panel';
import { SelectButtonModule } from 'primeng/selectbutton';


@Component({
  selector: 'app-business-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    TagModule,
    TooltipModule,
    ProgressSpinnerModule,
    PanelModule,
    SelectButtonModule
  ],
  template: `
    <div class="p-4">
      <p-panel header="Business Directory">
        <ng-template pTemplate="header">
            <div class="flex justify-between items-center w-full flex-wrap gap-2">
                <span class="font-bold text-lg">Business Directory</span>
                 <a routerLink="/businesses/new">
                    <p-button label="Add New Business" icon="pi pi-plus" styleClass="p-button-success p-button-sm"></p-button>
                </a>
            </div>
        </ng-template>

        <div class="mb-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 border rounded bg-gray-50 shadow-sm">
           <div>
              <label for="industryFilter" class="block text-sm font-medium text-gray-700 mb-1">Industry</label>
              <p-dropdown
                id="industryFilter"
                [options]="industries"
                [(ngModel)]="selectedIndustry"
                (onChange)="applyFilters()"
                placeholder="Select Industry"
                [showClear]="true"
                styleClass="w-full">
              </p-dropdown>
           </div>
           <div>
              <label for="categoryFilter" class="block text-sm font-medium text-gray-700 mb-1">Category/Tag</label>
              <input
                pInputText
                id="categoryFilter"
                type="text"
                [(ngModel)]="selectedCategory"
                (ngModelChange)="categoryFilterSubject.next($event)"
                placeholder="Enter category"
                class="w-full p-inputtext-sm" />
           </div>
            <div>
              <label for="deliveryFilter" class="block text-sm font-medium text-gray-700 mb-1">Delivery</label>
              <p-dropdown
                id="deliveryFilter"
                [options]="deliveryOptions"
                [(ngModel)]="selectedDelivery"
                optionLabel="label"
                optionValue="value"
                (onChange)="applyFilters()"
                placeholder="Delivery Status"
                [showClear]="true"
                styleClass="w-full">
              </p-dropdown>
           </div>
           <div>
              <label for="verifiedFilter" class="block text-sm font-medium text-gray-700 mb-1">Verification</label>
               <p-selectButton
                  id="verifiedFilter"
                  [options]="verifiedOptions"
                  [(ngModel)]="selectedVerified"
                  (onChange)="applyFilters()"
                  optionLabel="label"
                  optionValue="value">
                </p-selectButton>
           </div>
           </div>

        @if (businessService.loading()) {
          <div class="text-center p-4">
            <p-progressSpinner styleClass="w-8 h-8" strokeWidth="4"></p-progressSpinner>
            <p class="mt-2 text-gray-600">Loading businesses...</p>
          </div>
        }

        @if (!businessService.loading() && businesses(); as businessList) {
          @if (businessList.length > 0) {
            <p-table [value]="businessList" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5, 10, 20]" responsiveLayout="scroll" styleClass="p-datatable-sm p-datatable-striped">
              <ng-template pTemplate="header">
                <tr>
                  <th pSortableColumn="name">Name <p-sortIcon field="name"></p-sortIcon></th>
                  <th pSortableColumn="industry">Industry <p-sortIcon field="industry"></p-sortIcon></th>
                  <th>Categories</th>
                  <th>Contact</th>
                  <th pSortableColumn="isVerified">Verified <p-sortIcon field="isVerified"></p-sortIcon></th>
                  <th>Actions</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-business>
                <tr>
                  <td>
                     <a [routerLink]="['/businesses', business.id]" class="text-blue-600 hover:underline font-semibold">{{ business.name }}</a>
                  </td>
                  <td>{{ business.industry }}</td>
                  <td>
                    @for (category of business.categories; track category) {
                      <p-tag styleClass="mr-1 mb-1" [value]="category"></p-tag>
                    }
                  </td>
                   <td>
                     @if(business.phones && business.phones.length > 0) {
                        <span class="mr-2" pTooltip="{{business.phones[0].number}} ({{business.phones[0].type}})" tooltipPosition="top">
                            <i class="pi pi-phone"></i> {{ business.phones[0].number.substring(0, 15) }}{{ business.phones[0].number.length > 15 ? '...' : ''}}
                        </span>
                     }
                     @if(business.email) {
                        <a href="mailto:{{business.email}}" pTooltip="{{business.email}}" tooltipPosition="top">
                            <i class="pi pi-envelope"></i>
                        </a>
                     }
                   </td>
                  <td>
                    <p-tag [severity]="business.isVerified ? 'success' : 'warning'" [value]="business.isVerified ? 'Yes' : 'No'"></p-tag>
                  </td>
                  <td>
                    <a [routerLink]="['/businesses', business.id]">
                        <p-button icon="pi pi-eye" styleClass="p-button-rounded p-button-info p-button-text mr-1" pTooltip="View Details" tooltipPosition="top"></p-button>
                    </a>
                     <a [routerLink]="['/businesses', business.id, 'edit']">
                        <p-button icon="pi pi-pencil" styleClass="p-button-rounded p-button-warning p-button-text" pTooltip="Request Update" tooltipPosition="top"></p-button>
                    </a>
                    </td>
                </tr>
              </ng-template>
               <ng-template pTemplate="emptymessage">
                    <tr>
                        <td colspan="6" class="text-center p-4">No businesses found matching your criteria.</td>
                    </tr>
                </ng-template>
            </p-table>
          } @else {
             <div class="text-center p-5 border rounded bg-gray-50">
                <i class="pi pi-info-circle text-4xl text-gray-400 mb-3"></i>
                <p class="text-gray-600">No businesses found matching your current filters.</p>
                <p class="text-sm text-gray-500 mt-1">Try adjusting the filters or add a new business!</p>
             </div>
          }
        } @else if (!businessService.loading()) {
             <div class="text-center p-5 border rounded bg-red-50 text-red-700">
                <i class="pi pi-exclamation-triangle text-4xl mb-3"></i>
                <p>Could not load businesses. Please try again later.</p>
             </div>
        }

      </p-panel>
    </div>
  `,
  styles: [`
    /* Add custom styles if needed */
     :host ::ng-deep .p-selectbutton .p-button {
        padding: 0.5rem 0.75rem; /* Adjust padding for smaller buttons */
        font-size: 0.875rem; /* Adjust font size */
    }
     :host ::ng-deep .p-dropdown {
        min-width: 150px; /* Ensure dropdowns have a decent minimum width */
    }
  `]
})
export class BusinessListComponent {
  businessService = inject(BusinessService);
  router = inject(Router);

  // --- State for Filters ---
  selectedIndustry = signal<string | null>(null);
  selectedCategory = signal<string | null>(null);
  selectedDelivery = signal<'yes' | 'no' | 'area' | null>(null);
  selectedVerified = signal<boolean | null>(null); // Use null for 'All'
  // searchTerm = signal<string>(''); // For text search later

  // Debounced subject for category filtering
  categoryFilterSubject = new BehaviorSubject<string | null>(null);


  // --- Data ---
  // Use a BehaviorSubject to trigger re-fetching when filters change
  private filterTrigger = new BehaviorSubject<object>({});

  // Observable stream of businesses based on filters
  private businesses$: Observable<Business[]> = this.filterTrigger.pipe(
    switchMap(filters => {
      this.businessService.loading.set(true); // Set loading true before fetch
      return this.businessService.getBusinessesObservable(filters).pipe(
        catchError(error => {
          console.error("Error fetching businesses:", error);
          this.businessService.loading.set(false); // Ensure loading is false on error
          // Optionally show an error message to the user
          return of([]); // Return empty array on error
        })
      );
    }),
    // tap(() => this.businessService.loading.set(false)) // Set loading false after data received - Handled in service now
  );

  // Convert the observable to a signal for the template
  businesses = toSignal(this.businesses$, { initialValue: [] });

  // --- Constants for Filters ---
  industries = INDUSTRIES; // Get list from model
  deliveryOptions = [
      { label: 'Yes', value: 'yes' },
      { label: 'No', value: 'no' },
      { label: 'Specific Area', value: 'area' }
  ];
   verifiedOptions = [
        { label: 'All', value: null },
        { label: 'Verified', value: true },
        { label: 'Not Verified', value: false }
    ];


  constructor() {
    // Debounce category input
    this.categoryFilterSubject.pipe(
      debounceTime(400), // Wait for 400ms pause in typing
      distinctUntilChanged() // Only emit if value changed
    ).subscribe(category => {
      this.selectedCategory.set(category ? category.trim() : null);
      this.applyFilters(); // Trigger filter application
    });

    // Initial fetch
    this.applyFilters();
  }

  // --- Methods ---
  applyFilters() {
    const currentFilters = {
      industry: this.selectedIndustry(),
      category: this.selectedCategory() || undefined, // Send undefined if null/empty
      deliveryAvailable: this.selectedDelivery(),
      isVerified: this.selectedVerified(),
      // Add search term filter later:
      // searchTerm: this.searchTerm()
    };
    // Remove null/undefined filters before triggering
    const activeFilters = Object.fromEntries(
        Object.entries(currentFilters).filter(([_, v]) => v !== null && v !== undefined && v !== '')
    );
    console.log("Applying filters:", activeFilters);
    this.filterTrigger.next(activeFilters);
  }

}
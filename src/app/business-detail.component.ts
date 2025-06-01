import { Component, inject, signal, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap, filter, map, catchError, of } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

import { BusinessService } from './business.service';
import { Business, PhoneInfo, SocialMediaLink, DailyHours, WorkingHours } from './models/business.model'; // Import necessary types

// PrimeNG Modules
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ImageModule } from 'primeng/image'; // For logo preview
import { DividerModule } from 'primeng/divider';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TooltipModule } from 'primeng/tooltip';
import { PanelModule } from 'primeng/panel';


@Component({
  selector: 'app-business-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    ButtonModule,
    TagModule,
    ImageModule,
    DividerModule,
    ProgressSpinnerModule,
    TooltipModule,
    PanelModule
   ],
  template: `
   <div class="p-4">
      @if (business(); as b) {
        <p-card styleClass="shadow-lg">
            <ng-template pTemplate="title">
               <div class="flex justify-between items-start flex-wrap gap-2">
                    <div class="flex items-center gap-4">
                         @if (b.logoUrl) {
                            <p-image [src]="b.logoUrl" alt="{{ b.name }} Logo" width="80" [preview]="true" imageClass="rounded border"></p-image>
                         } @else {
                            <div class="w-20 h-20 bg-gray-200 rounded border flex items-center justify-center text-gray-500">
                                <i class="pi pi-building text-3xl"></i>
                            </div>
                         }
                         <div>
                            <h2 class="text-2xl font-bold text-gray-800">{{ b.name }}</h2>
                             <p-tag [severity]="b.isVerified ? 'success' : 'warning'" [value]="b.isVerified ? 'Verified' : 'Not Verified'" styleClass="mt-1"></p-tag>
                         </div>
                    </div>
                    <a [routerLink]="['/businesses', b.id, 'edit']">
                        <p-button label="Request Update" icon="pi pi-pencil" styleClass="p-button-warning p-button-sm"></p-button>
                    </a>
               </div>
            </ng-template>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                <div class="md:col-span-2 space-y-4">
                    <div>
                        <h3 class="font-semibold text-lg mb-1 text-gray-700">Description</h3>
                        <p class="text-gray-600 whitespace-pre-wrap">{{ b.description }}</p>
                    </div>
                     <p-divider></p-divider>
                    <div>
                        <h3 class="font-semibold text-lg mb-2 text-gray-700">Industry & Categories</h3>
                        <p><strong class="text-gray-600">Industry:</strong> {{b.industry}}</p>
                        <div class="mt-1">
                             <strong class="text-gray-600">Categories:</strong>
                             @if (b.categories && b.categories.length > 0) {
                                @for(cat of b.categories; track cat) {
                                    <p-tag styleClass="mr-1 mb-1" [value]="cat"></p-tag>
                                }
                             } @else { <span class="text-gray-500 italic ml-1">None specified</span> }
                        </div>
                    </div>
                     <p-divider></p-divider>
                    <div>
                        <h3 class="font-semibold text-lg mb-2 text-gray-700">Services & Products</h3>
                         @if (b.servicesOffered && b.servicesOffered.length > 0) {
                            <p><strong class="text-gray-600">Services:</strong> {{ b.servicesOffered.join(', ') }}</p>
                         }
                         @if (b.mainProducts && b.mainProducts.length > 0) {
                             <p class="mt-1"><strong class="text-gray-600">Products:</strong> {{ b.mainProducts.join(', ') }}</p>
                         }
                         @if (!b.servicesOffered?.length && !b.mainProducts?.length) {
                            <p class="text-gray-500 italic">No specific services or products listed.</p>
                         }
                    </div>
                </div>

                <div class="md:col-span-1 space-y-4 border-l md:pl-6 md:border-l-gray-200">
                     <div>
                        <h3 class="font-semibold text-lg mb-2 text-gray-700">Contact & Presence</h3>
                         <div class="space-y-1 text-sm">
                            @for (phone of b.phones; track phone.number) {
                                <p><i class="pi pi-phone mr-2 text-gray-500" [ngClass]="{'pi-whatsapp text-green-500': phone.type === 'WhatsApp'}"></i> {{ phone.number }} ({{phone.type}})</p>
                            }
                            @if (b.email) {
                                <p><i class="pi pi-envelope mr-2 text-gray-500"></i> <a href="mailto:{{b.email}}" class="text-blue-600 hover:underline">{{b.email}}</a></p>
                            }
                            @if (b.website) {
                                <p><i class="pi pi-globe mr-2 text-gray-500"></i> <a [href]="b.website" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline">{{b.website}}</a></p>
                            }
                            @for (social of b.socialMedia || []; track social.url) {
                                 <p><i class="pi pi-{{getSocialIcon(social.platform)}} mr-2 text-gray-500"></i> <a [href]="social.url" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline">{{social.platform}}</a></p>
                            }
                        </div>
                    </div>
                     <p-divider></p-divider>
                     <div>
                        <h3 class="font-semibold text-lg mb-2 text-gray-700">Location & Delivery</h3>
                        <p><i class="pi pi-map-marker mr-2 text-gray-500"></i> {{b.address}}</p>
                         @if (b.latitude && b.longitude) {
                           <a href="[https://www.google.com/maps?q=](https://www.google.com/maps?q=){{b.latitude}},{{b.longitude}}" target="_blank" class="text-sm text-blue-600 hover:underline ml-5">[View on Map]</a>
                         }
                        <p class="mt-1"><strong class="text-gray-600">Delivery:</strong>
                            <span class="ml-1 capitalize">{{b.deliveryAvailable}}</span>
                            @if (b.deliveryAvailable === 'area' && b.deliveryArea) {
                                <span class="text-gray-500 italic ml-1">({{b.deliveryArea}})</span>
                            }
                        </p>
                    </div>
                     <p-divider></p-divider>
                    <div>
                        <h3 class="font-semibold text-lg mb-2 text-gray-700">Working Hours</h3>
                        <pre class="text-xs bg-gray-50 p-2 rounded border">{{ formatWorkingHours(b.workingHours) }}</pre>
                         @if(b.workingHours.specialInstructions) {
                            <p class="text-xs text-gray-500 mt-1 italic">{{b.workingHours.specialInstructions}}</p>
                         }
                    </div>
                     <p-divider></p-divider>
                     <div>
                        <h3 class="font-semibold text-lg mb-2 text-gray-700">Pricing & Payment</h3>
                        <p><strong class="text-gray-600">Type:</strong> {{ b.pricingType }}</p>
                         @if (b.priceRangeMin !== undefined || b.priceRangeMax !== undefined) {
                            <p><strong class="text-gray-600">Range:</strong> {{ formatPriceRange(b.priceRangeMin, b.priceRangeMax, b.currency) }}</p>
                         }
                        <p><strong class="text-gray-600">Methods:</strong> {{ b.paymentMethods.join(', ') || 'N/A' }}</p>
                    </div>
                     <p-divider></p-divider>
                     <div>
                        <h3 class="font-semibold text-lg mb-2 text-gray-700">Other Info</h3>
                        @if (b.rnc) {
                            <p><strong class="text-gray-600">RNC:</strong> {{b.rnc}}</p>
                        }
                         <p class="text-xs text-gray-500 mt-2">
                            Submitted: {{ b.createdAt | date:'medium' }} <br>
                            @if (b.lastUpdatedAt) {
                                Last Updated: {{ b.lastUpdatedAt | date:'medium' }}
                            }
                         </p>
                     </div>
                </div>
            </div>

            </p-card>
      } @else if (isLoading()) {
        <div class="text-center p-10">
            <p-progressSpinner styleClass="w-10 h-10" strokeWidth="3"></p-progressSpinner>
            <p class="mt-3 text-gray-600 text-lg">Loading business details...</p>
        </div>
      } @else {
         <div class="text-center p-10 border rounded bg-red-50 text-red-700">
            <i class="pi pi-exclamation-circle text-5xl mb-3"></i>
            <p class="text-xl font-semibold">Business Not Found</p>
            <p class="mt-2">The requested business could not be found or there was an error loading the data.</p>
             <a routerLink="/businesses" class="mt-4 inline-block">
                <p-button label="Back to Directory" icon="pi pi-arrow-left" styleClass="p-button-secondary"></p-button>
             </a>
         </div>
      }
   </div>
  `,
  styles: [`
    /* Add specific styles if needed */
     p-divider {
        margin-top: 1rem;
        margin-bottom: 1rem;
    }
    .whitespace-pre-wrap {
        white-space: pre-wrap; /* Ensures description formatting is respected */
    }
  `]
})
export class BusinessDetailComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  businessService = inject(BusinessService);

  isLoading = signal(true); // Loading state signal

  // Get business data based on route parameter 'id'
  private business$ = this.route.paramMap.pipe(
    map(params => params.get('id')), // Get 'id' from route params
    filter((id): id is string => !!id), // Ensure id is not null/undefined
    switchMap(id => {
      this.isLoading.set(true); // Set loading before fetching
      return this.businessService.getBusinessById(id).then(business => {
         this.isLoading.set(false); // Set loading false after fetch attempt
         return business;
      });
    }),
    catchError(error => {
        console.error("Error fetching business details:", error);
        this.isLoading.set(false); // Ensure loading is false on error
        return of(null); // Return null on error
    })
  );

  // Convert observable to signal for the template
  business = toSignal(this.business$, { initialValue: null });


  ngOnInit() {
    // Initial load is triggered by the observable pipeline
    console.log("Business Detail Initializing...");
  }

  // --- Helper Methods ---

  getSocialIcon(platform: string): string {
    const lowerPlatform = platform.toLowerCase();
    if (lowerPlatform.includes('facebook')) return 'facebook';
    if (lowerPlatform.includes('instagram')) return 'instagram';
    if (lowerPlatform.includes('twitter')) return 'twitter';
    if (lowerPlatform.includes('linkedin')) return 'linkedin';
    if (lowerPlatform.includes('whatsapp')) return 'whatsapp'; // Although usually in phones
    return 'share-alt'; // Default icon
  }

  formatPriceRange(min?: number, max?: number, currency?: string): string {
    const curr = currency || 'DOP'; // Default currency
    if (min !== undefined && max !== undefined && min !== max) {
        return `${curr} ${min} - ${curr} ${max}`;
    } else if (min !== undefined) {
        return `${curr} ${min}`;
    } else if (max !== undefined) {
        return `${curr} ${max}`; // Less common, but possible
    }
    return 'N/A';
  }

  formatWorkingHours(hours: WorkingHours | undefined): string {
    if (!hours) return 'Not specified';

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    let output = '';

    days.forEach(day => {
        const dayHours = hours[day as keyof WorkingHours] as DailyHours | null | undefined;
        const dayName = day.charAt(0).toUpperCase() + day.slice(1);

        if (dayHours) {
            output += `${dayName}: ${dayHours.open} - ${dayHours.close}`;
            if (dayHours.breakStart && dayHours.breakEnd) {
                output += ` (Break: ${dayHours.breakStart} - ${dayHours.breakEnd})`;
            }
            output += '\n';
        } else if (dayHours === null) { // Explicitly closed
             output += `${dayName}: Closed\n`;
        }
        // If undefined, we can assume not specified or closed, maybe omit
    });

    return output.trim() || 'No specific hours listed.';
  }

}
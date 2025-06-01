import { Component, inject, signal, Input, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms'; // Import NgForm for template-driven forms
import { switchMap, filter, map, catchError, of, tap } from 'rxjs';

import { BusinessService } from './business.service';
import { AuthService } from './auth.service';
import { Business, PhoneInfo, PhoneType, SocialMediaLink, DailyHours, WorkingHours, PricingType, INDUSTRIES, PAYMENT_METHODS } from './models/business.model';

// PrimeNG Modules
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { ChipsModule } from 'primeng/chips'; // For categories/tags
import { SelectButtonModule } from 'primeng/selectbutton';
import { InputMaskModule } from 'primeng/inputmask'; // For phone numbers, times
import { FileUploadModule } from 'primeng/fileupload'; // For logo (basic handler)
import { MessageService } from 'primeng/api'; // For showing success/error messages
import { MessagesModule } from 'primeng/messages'; // If using p-messages instead of toast
import { TooltipModule } from 'primeng/tooltip';
import { DividerModule } from 'primeng/divider';
import { PanelModule } from 'primeng/panel';


@Component({
  selector: 'app-business-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    DropdownModule,
    InputNumberModule,
    CheckboxModule,
    ChipsModule,
    SelectButtonModule,
    InputMaskModule,
    FileUploadModule, // Add FileUploadModule
    MessagesModule,   // Add MessagesModule
    TooltipModule,
    DividerModule,
    PanelModule
  ],
  providers: [], // MessageService is provided in app.config.ts
  template: `
   <div class="p-4">
      <p-card [header]="isEditMode() ? 'Request Business Update' : 'Add New Business'" styleClass="shadow-lg">
         <form #businessForm="ngForm" (ngSubmit)="onSubmit(businessForm)">
            <p-messages [(value)]="formMessages" [enableService]="false" [closable]="true" styleClass="mb-4"></p-messages>

             <p-panel header="1. Basic Information" toggleable="true" styleClass="mb-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 p-fluid">
                    <div class="field">
                        <label for="name" class="block mb-1 font-medium">Business Name <span class="text-red-500">*</span></label>
                        <input pInputText id="name" name="name" [(ngModel)]="businessData().name" required #name="ngModel" class="w-full" [ngClass]="{'ng-invalid ng-dirty': name.invalid && businessForm.submitted}" />
                        @if (name.invalid && businessForm.submitted) { <small class="p-error block mt-1">Name is required.</small> }
                    </div>

                     <div class="field md:col-span-2">
                        <label for="description" class="block mb-1 font-medium">Description <span class="text-red-500">*</span></label>
                        <textarea pInputTextarea id="description" name="description" [(ngModel)]="businessData().description" required rows="4" #desc="ngModel" class="w-full" [ngClass]="{'ng-invalid ng-dirty': desc.invalid && businessForm.submitted}"></textarea>
                         @if (desc.invalid && businessForm.submitted) { <small class="p-error block mt-1">Description is required.</small> }
                    </div>
                </div>
             </p-panel>

             <p-panel header="2. Classification" toggleable="true" [collapsed]="true" styleClass="mb-4">
                 <div class="grid grid-cols-1 md:grid-cols-2 gap-4 p-fluid">
                    <div class="field">
                        <label for="industry" class="block mb-1 font-medium">Industry <span class="text-red-500">*</span></label>
                        <p-dropdown id="industry" name="industry" [options]="industries" [(ngModel)]="businessData().industry" required placeholder="Select Industry" [showClear]="true" styleClass="w-full" #ind="ngModel" [ngClass]="{'ng-invalid ng-dirty': ind.invalid && businessForm.submitted}"></p-dropdown>
                         @if (ind.invalid && businessForm.submitted) { <small class="p-error block mt-1">Industry is required.</small> }
                    </div>
                    <div class="field">
                        <label for="categories" class="block mb-1 font-medium">Categories/Tags <span class="text-red-500">*</span></label>
                        <p-chips id="categories" name="categories" [(ngModel)]="businessData().categories" required separator="," styleClass="w-full" #cats="ngModel" [ngClass]="{'ng-invalid ng-dirty': cats.invalid && businessForm.submitted}" pTooltip="Enter tags separated by commas"></p-chips>
                         @if (cats.invalid && businessForm.submitted) { <small class="p-error block mt-1">At least one category/tag is required.</small> }
                    </div>
                 </div>
             </p-panel>

             <p-panel header="3. Contact & Presence" toggleable="true" [collapsed]="true" styleClass="mb-4">
                <div class="p-fluid space-y-4">
                    <div>
                        <label class="block mb-2 font-medium">Phone Numbers</label>
                        @for (phone of businessData().phones; track $index; let i = $index) {
                            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2 items-center">
                                <input pInputText type="tel" placeholder="Phone Number" name="phoneNum{{i}}" [(ngModel)]="phone.number" required class="w-full" />
                                <p-dropdown [options]="phoneTypes" name="phoneType{{i}}" [(ngModel)]="phone.type" required placeholder="Type" styleClass="w-full"></p-dropdown>
                                <p-button icon="pi pi-trash" styleClass="p-button-danger p-button-sm" (onClick)="removePhone(i)" label="Remove"></p-button>
                            </div>
                        }
                        <p-button label="Add Phone" icon="pi pi-plus" styleClass="p-button-secondary p-button-sm" (onClick)="addPhone()"></p-button>
                         @if (businessData().phones?.length === 0 && businessForm.submitted) {
                            <small class="p-error block mt-1">At least one phone number is required.</small>
                         }
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="field">
                            <label for="email" class="block mb-1 font-medium">Email</label>
                            <input pInputText id="email" name="email" type="email" [(ngModel)]="businessData().email" class="w-full" placeholder="contact@example.com"/>
                        </div>
                        <div class="field">
                            <label for="website" class="block mb-1 font-medium">Website</label>
                            <input pInputText id="website" name="website" type="url" [(ngModel)]="businessData().website" class="w-full" placeholder="https://example.com"/>
                        </div>
                     </div>

                    <div>
                        <label class="block mb-2 font-medium">Social Media Links</label>
                        @for (social of businessData().socialMedia || []; track $index; let i = $index) {
                            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2 items-center">
                                <input pInputText placeholder="Platform (e.g., Facebook)" name="socialPlatform{{i}}" [(ngModel)]="social.platform" required class="w-full" />
                                <input pInputText type="url" placeholder="URL (https://...)" name="socialUrl{{i}}" [(ngModel)]="social.url" required class="w-full" />
                                <p-button icon="pi pi-trash" styleClass="p-button-danger p-button-sm" (onClick)="removeSocial(i)" label="Remove"></p-button>
                            </div>
                        }
                        <p-button label="Add Social Media" icon="pi pi-plus" styleClass="p-button-secondary p-button-sm" (onClick)="addSocial()"></p-button>
                    </div>
                </div>
             </p-panel>

             <p-panel header="4. Location" toggleable="true" [collapsed]="true" styleClass="mb-4">
                 <div class="grid grid-cols-1 md:grid-cols-2 gap-4 p-fluid">
                    <div class="field md:col-span-2">
                        <label for="address" class="block mb-1 font-medium">Address <span class="text-red-500">*</span></label>
                        <input pInputText id="address" name="address" [(ngModel)]="businessData().address" required class="w-full" #addr="ngModel" [ngClass]="{'ng-invalid ng-dirty': addr.invalid && businessForm.submitted}" />
                         @if (addr.invalid && businessForm.submitted) { <small class="p-error block mt-1">Address is required.</small> }
                    </div>
                     <div class="field">
                        <label for="latitude" class="block mb-1 font-medium">Latitude</label>
                        <p-inputNumber inputId="latitude" name="latitude" mode="decimal" [minFractionDigits]="4" [maxFractionDigits]="8" [(ngModel)]="businessData().latitude" class="w-full"></p-inputNumber>
                    </div>
                     <div class="field">
                        <label for="longitude" class="block mb-1 font-medium">Longitude</label>
                        <p-inputNumber inputId="longitude" name="longitude" mode="decimal" [minFractionDigits]="4" [maxFractionDigits]="8" [(ngModel)]="businessData().longitude" class="w-full"></p-inputNumber>
                    </div>
                     <div class="field">
                        <label for="deliveryAvailable" class="block mb-1 font-medium">Delivery Available? <span class="text-red-500">*</span></label>
                        <p-dropdown id="deliveryAvailable" name="deliveryAvailable" [options]="deliveryOptions" [(ngModel)]="businessData().deliveryAvailable" required placeholder="Select Status" styleClass="w-full" #deliv="ngModel" [ngClass]="{'ng-invalid ng-dirty': deliv.invalid && businessForm.submitted}"></p-dropdown>
                         @if (deliv.invalid && businessForm.submitted) { <small class="p-error block mt-1">Delivery status is required.</small> }
                    </div>
                    @if (businessData().deliveryAvailable === 'area') {
                        <div class="field">
                            <label for="deliveryArea" class="block mb-1 font-medium">Delivery Area Description</label>
                            <input pInputText id="deliveryArea" name="deliveryArea" [(ngModel)]="businessData().deliveryArea" class="w-full" placeholder="e.g., Miches Centro, Playa Arriba"/>
                        </div>
                    }
                 </div>
             </p-panel>

             <p-panel header="5. Pricing & Payment" toggleable="true" [collapsed]="true" styleClass="mb-4">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 p-fluid">
                    <div class="field">
                        <label for="pricingType" class="block mb-1 font-medium">Pricing Type <span class="text-red-500">*</span></label>
                        <p-dropdown id="pricingType" name="pricingType" [options]="pricingTypes" [(ngModel)]="businessData().pricingType" required placeholder="Select Type" styleClass="w-full" #prType="ngModel" [ngClass]="{'ng-invalid ng-dirty': prType.invalid && businessForm.submitted}"></p-dropdown>
                         @if (prType.invalid && businessForm.submitted) { <small class="p-error block mt-1">Pricing type is required.</small> }
                    </div>
                    <div class="field">
                        <label for="currency" class="block mb-1 font-medium">Currency <span class="text-red-500">*</span></label>
                        <p-dropdown id="currency" name="currency" [options]="['DOP', 'USD', 'EUR']" [(ngModel)]="businessData().currency" required placeholder="Select Currency" styleClass="w-full" #curr="ngModel" [ngClass]="{'ng-invalid ng-dirty': curr.invalid && businessForm.submitted}"></p-dropdown>
                         @if (curr.invalid && businessForm.submitted) { <small class="p-error block mt-1">Currency is required.</small> }
                    </div>
                     <div class="field">
                        <label for="priceRangeMin" class="block mb-1 font-medium">Price Range Min ({{businessData().currency}})</label>
                        <p-inputNumber inputId="priceRangeMin" name="priceRangeMin" mode="currency" [currency]="businessData().currency" locale="en-US" [(ngModel)]="businessData().priceRangeMin" class="w-full"></p-inputNumber>
                     </div>
                     <div class="field">
                        <label for="priceRangeMax" class="block mb-1 font-medium">Price Range Max ({{businessData().currency}})</label>
                        <p-inputNumber inputId="priceRangeMax" name="priceRangeMax" mode="currency" [currency]="businessData().currency" locale="en-US" [(ngModel)]="businessData().priceRangeMax" class="w-full"></p-inputNumber>
                     </div>
                     <div class="field md:col-span-2">
                        <label for="paymentMethods" class="block mb-1 font-medium">Accepted Payment Methods <span class="text-red-500">*</span></label>
                        <p-chips id="paymentMethods" name="paymentMethods" [(ngModel)]="businessData().paymentMethods" required separator="," styleClass="w-full" #payM="ngModel" [ngClass]="{'ng-invalid ng-dirty': payM.invalid && businessForm.submitted}" [addOnBlur]="true" [allowDuplicate]="false" pTooltip="Enter methods separated by commas (e.g., Cash, Card)"></p-chips>
                        <small class="text-xs text-gray-500 block mt-1">Suggestions: {{paymentMethods.join(', ')}}</small>
                         @if (payM.invalid && businessForm.submitted) { <small class="p-error block mt-1">At least one payment method is required.</small> }
                    </div>
                  </div>
             </p-panel>

             <p-panel header="6. Working Hours" toggleable="true" [collapsed]="true" styleClass="mb-4">
                <div class="space-y-3 p-fluid">
                    @for (day of weekDays; track day.key) {
                        <div class="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center border-b pb-2">
                            <label class="sm:col-span-1 font-medium capitalize">{{day.label}}</label>
                            <p-checkbox name="isOpen{{day.key}}" [(ngModel)]="dayStatus[day.key]" binary="true" label="Open" (onChange)="toggleDay(day.key)"></p-checkbox>
                             @if (dayStatus[day.key]) {
                                <div class="field sm:col-span-3 grid grid-cols-2 gap-2">
                                    <!-- <p-inputMask mask="99:99" placeholder="Open (HH:MM)" name="open{{day.key}}" [(ngModel)]="businessData().workingHours[day.key]!.open"></p-inputMask>
                                    <p-inputMask mask="99:99" placeholder="Close (HH:MM)" name="close{{day.key}}" [(ngModel)]="businessData().workingHours[day.key]!.close"></p-inputMask> -->
                                    </div>
                             } @else {
                                <span class="sm:col-span-3 text-gray-500 italic">Closed</span>
                             }
                        </div>
                    }
                    <div class="field">
                        <label for="specialInstructions" class="block mb-1 font-medium">Special Instructions (Optional)</label>
                        <!-- <input pInputText id="specialInstructions" name="specialInstructions" [(ngModel)]="businessData().workingHours?.specialInstructions" class="w-full" placeholder="e.g., Closed on holidays"/> -->
                    </div>
                </div>
            </p-panel>

             <p-panel header="7. Services & Products" toggleable="true" [collapsed]="true" styleClass="mb-4">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 p-fluid">
                     <div class="field">
                        <label for="servicesOffered" class="block mb-1 font-medium">Services Offered (Optional)</label>
                        <p-chips id="servicesOffered" name="servicesOffered" [(ngModel)]="businessData().servicesOffered" separator="," styleClass="w-full" pTooltip="Enter services separated by commas"></p-chips>
                    </div>
                     <div class="field">
                        <label for="mainProducts" class="block mb-1 font-medium">Main Products (Optional)</label>
                        <p-chips id="mainProducts" name="mainProducts" [(ngModel)]="businessData().mainProducts" separator="," styleClass="w-full" pTooltip="Enter products separated by commas"></p-chips>
                    </div>
                  </div>
             </p-panel>

             <p-panel header="8. Other Information" toggleable="true" [collapsed]="true" styleClass="mb-4">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 p-fluid">
                    <div class="field">
                        <label for="rnc" class="block mb-1 font-medium">RNC (Optional)</label>
                        <input pInputText id="rnc" name="rnc" [(ngModel)]="businessData().rnc" class="w-full" placeholder="Dominican Tax ID"/>
                    </div>
                     @if (isEditMode()) {
                        <div class="field flex items-center gap-2 mt-4">
                             <p-checkbox name="isVerified" [(ngModel)]="businessData().isVerified" binary="true" inputId="isVerified"></p-checkbox>
                             <label for="isVerified" class="font-medium">Mark as Verified (Admin)</label>
                        </div>
                     }
                  </div>
             </p-panel>


            <div class="mt-6 flex justify-end gap-3">
                 <a routerLink="/businesses">
                    <p-button label="Cancel" severity="secondary" [outlined]="true" icon="pi pi-times"></p-button>
                 </a>
                <p-button
                    [label]="isEditMode() ? 'Submit Update Request' : 'Add Business'"
                    [icon]="isEditMode() ? 'pi pi-check' : 'pi pi-plus'"
                    type="submit"
                    [loading]="isLoading()"
                    [disabled]="isLoading()">
                </p-button>
            </div>

         </form>
      </p-card>
   </div>
  `,
  styles: [`
    .field { margin-bottom: 1rem; }
    label { display: block; margin-bottom: 0.25rem; }
    /* Ensure chips input takes full width */
    :host ::ng-deep .p-chips > ul {
        width: 100%;
    }
     /* Adjust file upload button size */
    :host ::ng-deep .p-fileupload .p-button {
        padding: 0.5rem 1rem;
    }
  `]
})
export class BusinessFormComponent implements OnInit {
  // --- Injected Services ---
  businessService = inject(BusinessService);
  authService = inject(AuthService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  messageService = inject(MessageService); // For toast notifications

  // --- State Signals ---
  isLoading = signal(false);
  formMessages = signal<any[]>([]); // For form-level messages
  businessId = signal<string | null>(null); // To store ID in edit mode
  isEditMode = computed(() => !!this.businessId()); // Check if editing

  // --- Form Data ---
  // Initialize with default structure, especially arrays and nested objects
  businessData = signal<Partial<Business>>({
    name: '',
    description: '',
    industry: '',
    categories: [],
    phones: [{ number: '', type: PhoneType.Mobile }], // Start with one phone
    email: '',
    website: '',
    socialMedia: [],
    address: '',
    latitude: undefined,
    longitude: undefined,
    deliveryAvailable: 'no',
    deliveryArea: '',
    pricingType: PricingType.ContactForPrice,
    priceRangeMin: undefined,
    priceRangeMax: undefined,
    currency: 'DOP',
    paymentMethods: [],
    workingHours: this.initializeWorkingHours(), // Initialize properly
    servicesOffered: [],
    mainProducts: [],
    rnc: '',
    // isVerified, submittedByUid, createdAt, lastUpdatedAt are handled by the service/backend
  });

  // --- Constants for Dropdowns/Chips ---
  industries = INDUSTRIES;
  phoneTypes = Object.values(PhoneType); // Get enum values for dropdown
  deliveryOptions: ('yes' | 'no' | 'area')[] = ['yes', 'no', 'area'];
  pricingTypes = Object.values(PricingType);
  paymentMethods = PAYMENT_METHODS; // Suggestions
  weekDays = [
    { key: 'monday', label: 'Monday' }, { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' }, { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' }, { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday' }
  ];

  // Helper state for working hours checkboxes
  dayStatus: { [key: string]: boolean } = {};


  // --- Lifecycle Hooks ---
  ngOnInit() {
    this.route.paramMap.pipe(
      map(params => params.get('id')),
      tap(id => this.businessId.set(id)), // Set the ID signal
      filter((id): id is string => !!id), // Proceed only if ID exists (edit mode)
      switchMap(id => {
        this.isLoading.set(true);
        return this.businessService.getBusinessById(id); // Fetch existing data
      })
    ).subscribe(business => {
      if (business) {
        // Populate form with existing data
        this.businessData.set({ ...business });
        this.initializeDayStatus(business.workingHours); // Set checkbox states
        console.log("Editing business:", business);
      } else {
        // Handle error: business not found for editing
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load business data for editing.' });
        this.router.navigate(['/businesses']); // Redirect back
      }
       this.isLoading.set(false);
    });

     // Initialize day status even for new forms
     if (!this.isEditMode()) {
       this.initializeDayStatus(this.businessData().workingHours);
     }
  }

  // --- Form Submission ---
  async onSubmit(form: NgForm) {
    this.formMessages.set([]); // Clear previous messages
    console.log("Form Submitted", form.valid, form.value);

    if (!form.valid || !this.validatePhones()) {
      this.formMessages.set([{ severity: 'error', summary: 'Validation Error', detail: 'Please fill in all required fields correctly.' }]);
      // Mark fields as touched to show errors
       Object.values(form.controls).forEach(control => {
            control.markAsDirty();
            control.markAsTouched();
       });
      return;
    }

    this.isLoading.set(true);
    const dataToSave = this.prepareDataForSave(this.businessData());

    try {
      let resultId: string | null | boolean;
      if (this.isEditMode() && this.businessId()) {
        // --- Update Logic ---
        // In a real app, this might create an 'update request' instead of direct update
        console.log("Submitting update for:", this.businessId());
        resultId = await this.businessService.updateBusiness(this.businessId()!, dataToSave);
         if (resultId) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Business update request submitted successfully!' }); // Changed message
            this.router.navigate(['/businesses', this.businessId()]); // Navigate back to detail view
         } else {
             throw new Error("Update failed"); // Trigger catch block
         }

      } else {
        // --- Add New Logic ---
        console.log("Submitting new business");
        resultId = await this.businessService.addBusiness(dataToSave as any); // Cast needed as service expects specific omit type
         if (resultId) {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'New business added successfully! It will be reviewed shortly.' });
            this.router.navigate(['/businesses', resultId]); // Navigate to the new detail view
         } else {
             throw new Error("Add failed"); // Trigger catch block
         }
      }

    } catch (error) {
      console.error("Error saving business:", error);
      this.isLoading.set(false);
       this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not save business data. Please try again.' });
       this.formMessages.set([{ severity: 'error', summary: 'Submission Error', detail: 'An unexpected error occurred.' }]);
    } finally {
        // Ensure loading is set to false even if navigation happens quickly
        // Use setTimeout to allow potential navigation to initiate first
        setTimeout(() => this.isLoading.set(false), 0);
    }
  }

   // --- Helper Methods ---

   initializeWorkingHours(): WorkingHours {
      const hours: WorkingHours = this.weekDays.reduce((prev, curr) => {
        return { ...prev, [curr.key]: null };
      }, {} as any as WorkingHours);
     return hours;
   }

   initializeDayStatus(workingHours: WorkingHours | undefined) {
     this.weekDays.forEach(day => {
       this.dayStatus[day.key] = !!(workingHours && workingHours[day.key as keyof WorkingHours]);
     });
   }

   toggleDay(dayKey: string) {
     const currentHours = this.businessData().workingHours || {} as any;
     if (this.dayStatus[dayKey]) {
       // If toggled to open, initialize the object if it doesn't exist
       if (!currentHours[dayKey as keyof WorkingHours]) {
         currentHours[dayKey as keyof WorkingHours] = { open: '', close: '' };
       }
     } else {
       // If toggled to closed, set to null
       currentHours[dayKey as keyof WorkingHours] = null;
     }
     // Update the signal to trigger change detection if needed, though direct mutation might work
     this.businessData.update(data => ({ ...data, workingHours: currentHours }));
   }


   addPhone() {
     this.businessData.update(data => {
        const phones = data.phones ? [...data.phones] : [];
        phones.push({ number: '', type: PhoneType.Mobile });
        return { ...data, phones };
     });
   }

   removePhone(index: number) {
     this.businessData.update(data => {
        const phones = data.phones ? data.phones.filter((_, i) => i !== index) : [];
        return { ...data, phones };
     });
   }

    validatePhones(): boolean {
        const phones = this.businessData().phones;
        if (!phones || phones.length === 0) return false; // Need at least one phone
        return phones.every(p => p.number && p.number.trim() !== '' && p.type); // Ensure number and type are set
    }

   addSocial() {
     this.businessData.update(data => {
        const socialMedia = data.socialMedia ? [...data.socialMedia] : [];
        socialMedia.push({ platform: '', url: '' });
        return { ...data, socialMedia };
     });
   }

   removeSocial(index: number) {
      this.businessData.update(data => {
        const socialMedia = data.socialMedia ? data.socialMedia.filter((_, i) => i !== index) : [];
        return { ...data, socialMedia };
     });
   }

   // Clean up data before saving (e.g., remove empty strings, convert types if needed)
   prepareDataForSave(data: Partial<Business>): Partial<Business> {
        const cleanedData = { ...data };

        // Clean empty strings from optional fields
        if (cleanedData.website === '') cleanedData.website = undefined;
        if (cleanedData.email === '') cleanedData.email = undefined;
        if (cleanedData.rnc === '') cleanedData.rnc = undefined;
        if (cleanedData.deliveryArea === '') cleanedData.deliveryArea = undefined;

        // Clean empty social media entries
        cleanedData.socialMedia = (cleanedData.socialMedia || []).filter(s => s.platform && s.url);
        if (cleanedData.socialMedia.length === 0) cleanedData.socialMedia = undefined;


        // Ensure working hours days that are marked as closed (null) are saved correctly
        // (already handled by toggleDay logic)

        // Remove fields managed by backend if necessary (though service handles this)
        // delete cleanedData.id;
        // delete cleanedData.submittedByUid;
        // delete cleanedData.createdAt;
        // delete cleanedData.lastUpdatedAt;

        console.log("Data prepared for save:", cleanedData);
        return cleanedData;
   }

   // Basic logo handling (replace with actual upload logic to Firebase Storage later)
   // uploadedLogo: File | null = null;
   // onLogoSelect(event: any) {
   //    if (event.files && event.files.length > 0) {
   //       this.uploadedLogo = event.files[0];
   //       console.log("Logo selected:", this.uploadedLogo);
   //       // In a real app: Upload this.uploadedLogo to Firebase Storage,
   //       // get the download URL, and set businessData().logoUrl = downloadURL
   //       // For now, we'll just log it. You'd need Firebase Storage setup.
   //       this.messageService.add({ severity: 'info', summary: 'Info', detail: 'Logo selected. Upload functionality not yet implemented.' });
   //    }
   // }

}
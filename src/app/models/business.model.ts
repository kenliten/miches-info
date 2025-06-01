// Define the structure for Business data
// Enum for Phone Types
export enum PhoneType {
  Mobile = 'Mobile',
  Landline = 'Landline',
  WhatsApp = 'WhatsApp'
}

// Interface for Phone Numbers
export interface PhoneInfo {
  number: string;
  type: PhoneType;
}

// Interface for Social Media Links
export interface SocialMediaLink {
  platform: string; // e.g., 'Facebook', 'Instagram', 'Twitter', 'LinkedIn'
  url: string;
}

// Interface for Working Hours per Day
export interface DailyHours {
  open: string; // e.g., '09:00'
  close: string; // e.g., '17:00'
  breakStart?: string; // Optional break time
  breakEnd?: string; // Optional break time
}

// Interface for Weekly Working Hours
export interface WorkingHours {
  monday?: DailyHours | null; // Use null to indicate closed
  tuesday?: DailyHours | null;
  wednesday?: DailyHours | null;
  thursday?: DailyHours | null;
  friday?: DailyHours | null;
  saturday?: DailyHours | null;
  sunday?: DailyHours | null;
  specialInstructions?: string; // e.g., "Closed on public holidays"
}

// Enum for Pricing Types
export enum PricingType {
  Fixed = 'Fixed',
  Variable = 'Variable',
  Negotiable = 'Negotiable',
  PerItem = 'Per Item',
  PerService = 'Per Service',
  PerHour = 'Per Hour',
  Free = 'Free',
  ContactForPrice = 'Contact for Price'
}

// Main Business Interface
export interface Business {
  id?: string; // Document ID from Firestore (optional in creation)

  // 1. Basic Info
  name: string;
  description: string;
  logoUrl?: string; // URL to the logo image

  // 2. Classification
  industry: string; // Consider a predefined list or enum later
  categories: string[]; // Array of tags/keywords

  // 3. Contact & Presence
  phones: PhoneInfo[];
  email?: string;
  website?: string;
  socialMedia?: SocialMediaLink[];

  // 4. Location
  address: string;
  latitude?: number; // Optional Geo Coordinates
  longitude?: number;
  deliveryAvailable: 'yes' | 'no' | 'area'; // Specific delivery status
  deliveryArea?: string; // Description of delivery area if 'area'

  // 5. Pricing
  pricingType: PricingType;
  priceRangeMin?: number;
  priceRangeMax?: number;
  currency: string; // e.g., 'DOP', 'USD'
  paymentMethods: string[]; // e.g., ['Cash', 'Card', 'Transferencia Banco Popular']

  // 6. Working Hours
  workingHours: WorkingHours;

  // 7. Services & Products
  servicesOffered?: string[]; // List of key services
  mainProducts?: string[]; // List of key products
  // customFields?: { [key: string]: any }; // For industry-specific data (e.g., menuUrl)

  // 8. Verification & Status
  isVerified: boolean; // Has the business been verified by staff?
  submittedByUid: string; // Firebase UID of the user who submitted
  createdAt: Date; // Timestamp of creation
  lastUpdatedAt?: Date; // Timestamp of last update
  rnc?: string; // Registro Nacional de Contribuyentes (Dominican Tax ID)

  // 9. Engagement & Insights (Future Use)
  // averageRating?: number;
  // reviewCount?: number;
  // viewCount?: number;
  // popularityScore?: number;
}

// --- Helper Data ---
// Example list of industries (customize as needed)
export const INDUSTRIES = [
    'Restaurant', 'Cafe', 'Bar', 'Hotel', 'Guesthouse', 'Tour Operator',
    'Transportation', 'Grocery Store', 'Convenience Store', 'Pharmacy',
    'Clothing Store', 'Souvenir Shop', 'Hardware Store', 'Beauty Salon',
    'Barbershop', 'Repair Service', 'Real Estate', 'Construction',
    'Professional Services (Law, Accounting)', 'Other'
];

// Example Payment Methods
export const PAYMENT_METHODS = [
    'Cash (Efectivo)', 'Credit/Debit Card (Tarjeta)', 'Bank Transfer (Transferencia)', 'PayPal', 'Other (Otro)'
];
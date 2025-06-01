import { Injectable, inject, signal } from '@angular/core';
import { Firestore, collection, addDoc, collectionData, doc, getDoc, query, where, orderBy, limit, startAfter, getDocs, QueryConstraint, DocumentData, QueryDocumentSnapshot, updateDoc, serverTimestamp } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Business } from './models/business.model'; // Import the Business model
import { AuthService } from './auth.service'; // To get current user UID

@Injectable({
  providedIn: 'root'
})
export class BusinessService {
  private firestore: Firestore = inject(Firestore);
  private authService: AuthService = inject(AuthService);
  private businessesCollection = collection(this.firestore, 'businesses'); // Reference to the 'businesses' collection

  // Signal for loading state
  loading = signal(false);

  // --- CRUD Operations ---

  // Add a new Business
  async addBusiness(businessData: Omit<Business, 'id' | 'createdAt' | 'submittedByUid' | 'isVerified'>): Promise<string | null> {
    const userUid = this.authService.currentUserUid();
    if (!userUid) {
      console.error("User not logged in. Cannot add business.");
      // Optionally throw an error or return a specific indicator
      return null;
    }

    this.loading.set(true);
    try {
      const docRef = await addDoc(this.businessesCollection, {
        ...businessData,
        isVerified: false, // New businesses start as unverified
        submittedByUid: userUid,
        createdAt: serverTimestamp(), // Use server timestamp for creation time
        lastUpdatedAt: serverTimestamp() // Also set initial update time
      });
      console.log("Business added with ID: ", docRef.id);
      this.loading.set(false);
      return docRef.id; // Return the new document ID
    } catch (error) {
      console.error("Error adding business: ", error);
      this.loading.set(false);
      return null; // Indicate failure
    }
  }

  // Get a single Business by ID
  async getBusinessById(id: string): Promise<Business | null> {
    this.loading.set(true);
    try {
      const docRef = doc(this.firestore, 'businesses', id);
      const docSnap = await getDoc(docRef);
      this.loading.set(false);
      if (docSnap.exists()) {
        // Combine document data and ID
        return { id: docSnap.id, ...docSnap.data() } as Business;
      } else {
        console.log("No such business document!");
        return null;
      }
    } catch (error) {
      console.error("Error getting business:", error);
      this.loading.set(false);
      return null;
    }
  }

  // Get multiple Businesses with filtering and pagination (basic example)
  // Returns an observable for real-time updates, suitable for collectionData
  getBusinessesObservable(filters: any = {}): Observable<Business[]> {
      const queryConstraints: QueryConstraint[] = [];

      // --- Apply Filters ---
      if (filters.industry) {
          queryConstraints.push(where('industry', '==', filters.industry));
      }
      if (filters.isVerified !== undefined) { // Check specifically for true/false
          queryConstraints.push(where('isVerified', '==', filters.isVerified));
      }
      // Add more filters as needed (e.g., categories 'array-contains')
      if (filters.category) {
          queryConstraints.push(where('categories', 'array-contains', filters.category));
      }
       if (filters.deliveryAvailable) {
          queryConstraints.push(where('deliveryAvailable', '==', filters.deliveryAvailable));
      }


      // --- Apply Sorting ---
      // Default sort by name, consider adding more options
      queryConstraints.push(orderBy('name'));

      // --- Create Query ---
      const businessesQuery = query(this.businessesCollection, ...queryConstraints);

      // --- Return Observable ---
      // Use collectionData to get an observable stream of businesses
      // Ensure 'idField' is specified to include the document ID
      return collectionData(businessesQuery, { idField: 'id' }) as Observable<Business[]>;
  }


  // Update a Business (Example - could be more complex for approval workflows)
  async updateBusiness(id: string, data: Partial<Business>): Promise<boolean> {
     this.loading.set(true);
     try {
        const docRef = doc(this.firestore, 'businesses', id);
        await updateDoc(docRef, {
            ...data,
            lastUpdatedAt: serverTimestamp() // Update the timestamp
        });
        console.log("Business updated successfully: ", id);
        this.loading.set(false);
        return true;
     } catch (error) {
        console.error("Error updating business: ", error);
        this.loading.set(false);
        return false;
     }
  }

  // Delete a Business (Use with caution!)
  // async deleteBusiness(id: string): Promise<boolean> { ... }

  // --- Helper Functions ---
  // You might add functions here to get distinct industries or categories from Firestore
  // async getDistinctIndustries(): Promise<string[]> { ... }
}
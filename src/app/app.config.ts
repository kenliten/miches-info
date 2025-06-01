import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';

import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { routes } from './app.routes';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getMessaging, provideMessaging } from '@angular/fire/messaging';
import { getStorage, provideStorage } from '@angular/fire/storage';
import { getRemoteConfig, provideRemoteConfig } from '@angular/fire/remote-config';

// primeNG
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { ConfirmationService, MessageService } from 'primeng/api';

export const appConfig: ApplicationConfig = {
  providers: [
  	provideAnimationsAsync(),

  	provideZoneChangeDetection({
  		eventCoalescing: true
  	}),
  	provideRouter(
		routes,
		withViewTransitions(),
        withComponentInputBinding()
	),
  	provideFirebaseApp(() => 
  		initializeApp({
  			projectId: "miches-info",
  			appId: "1:127744461671:web:b1e57b1d6cc28989bffdc2",
  			storageBucket: "miches-info.firebasestorage.app",
  			apiKey: "AIzaSyDq3Vfn36__7YDI7UKsxtk9Zug_iGKEbI4",
  			authDomain: "miches-info.firebaseapp.com",
  			messagingSenderId: "127744461671"
  		})
  	),
  	provideAuth(() => getAuth()),
  	provideFirestore(() => getFirestore()),
  	provideMessaging(() => getMessaging()),
  	provideStorage(() => getStorage()),
  	provideRemoteConfig(() => getRemoteConfig()),

	MessageService,
	ConfirmationService,
  	providePrimeNG({
  		theme: {
  			preset: Aura,
  		}
  	}),
  ]
};

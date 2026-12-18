import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
  type AppCheck,
} from 'firebase/app-check';
import { getFirestore, type Firestore } from 'firebase/firestore';

export interface FirebaseClientBundle {
  app: FirebaseApp | null;
  db: Firestore | null;
  appCheck: AppCheck | null;
  isConfigured: boolean;
}

let cachedBundle: FirebaseClientBundle | null = null;

function readFirebaseConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim();
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim();
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim();
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim();
  const messagingSenderId =
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim();
  const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim();

  if (!apiKey || !projectId || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain: authDomain || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: storageBucket || undefined,
    messagingSenderId: messagingSenderId || undefined,
    appId,
  };
}

export function getFirebaseClient(): FirebaseClientBundle {
  if (cachedBundle) {
    return cachedBundle;
  }

  const config = readFirebaseConfig();
  if (!config) {
    cachedBundle = {
      app: null,
      db: null,
      appCheck: null,
      isConfigured: false,
    };
    return cachedBundle;
  }

  try {
    const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
    const db = getFirestore(app);

    let appCheck: AppCheck | null = null;
    const appCheckSiteKey = import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY?.trim();
    if (typeof window !== 'undefined' && appCheckSiteKey) {
      try {
        appCheck = initializeAppCheck(app, {
          provider: new ReCaptchaV3Provider(appCheckSiteKey),
          isTokenAutoRefreshEnabled: true,
        });
      } catch {
        // App Check initialization is optional and should never block public reads
        appCheck = null;
      }
    }

    cachedBundle = {
      app,
      db,
      appCheck,
      isConfigured: true,
    };
    return cachedBundle;
  } catch {
    cachedBundle = {
      app: null,
      db: null,
      appCheck: null,
      isConfigured: false,
    };
    return cachedBundle;
  }
}

import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Cast import.meta to any to resolve TS error with 'env' property
const env = (import.meta as any).env;

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID
};

// Singleton App Instance
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);

// Helper to create a secondary app for Admin to create users without logging out
export const getSecondaryAuth = (): Auth => {
  const SECONDARY_APP_NAME = 'secondaryApp';
  let secondaryApp: FirebaseApp;

  const existingApps = getApps();
  const foundApp = existingApps.find(a => a.name === SECONDARY_APP_NAME);

  if (foundApp) {
    secondaryApp = foundApp;
  } else {
    secondaryApp = initializeApp(firebaseConfig, SECONDARY_APP_NAME);
  }

  return getAuth(secondaryApp);
};
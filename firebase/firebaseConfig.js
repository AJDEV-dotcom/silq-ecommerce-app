// Import the functions you need from the SDKs you need
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// 1. Your keys are now loaded securely from the .env file
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID
};

// 2. A safety check to make sure the .env file was loaded
if (!firebaseConfig.apiKey) {
  console.error("------------------------------------------------------------------");
  console.error("Firebase config is missing!");
  console.error("Did you create the .env file in the root directory?");
  console.error("Did you restart the Expo server (npx expo start --clear)?");
  console.error("------------------------------------------------------------------");
}

// 3. Your original initialization logic (unchanged)
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
  console.log("Firebase initialized successfully!");
} else {
  app = getApp();
  console.log("Firebase already initialized.");
}

// Initialize services, including Auth with persistence
const db = getFirestore(app);
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
const storage = getStorage(app); // This was already correct

console.log("Firebase services initialized (Auth with persistence, Storage).");

export { app, auth, db, storage };

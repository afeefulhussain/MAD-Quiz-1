import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Drop in your Firebase Web App credentials from Firebase Console
// (Project: mad-web-assignment-4 or a fresh Firebase project),
// or configure VITE_FIREBASE_* values in a local .env file.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    "mad-web-assignment-4.firebaseapp.com",
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || "mad-web-assignment-4",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    "mad-web-assignment-4.firebasestorage.app",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    "YOUR_MESSAGING_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID",
};

const isPlaceholder = (value) => !value || value.startsWith("YOUR_");

export const isFirebaseConfigured =
  !isPlaceholder(firebaseConfig.apiKey) &&
  !isPlaceholder(firebaseConfig.projectId) &&
  !isPlaceholder(firebaseConfig.appId);

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

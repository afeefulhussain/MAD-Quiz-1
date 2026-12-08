import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBexl5ZWvX1w8fiaLwtwJtJQnr5eJhC5cc",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    "mad-web-assignment-4.firebaseapp.com",
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || "mad-web-assignment-4",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    "mad-web-assignment-4.firebasestorage.app",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "413106882251",
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    "1:413106882251:web:598395adceec6091acbd4e",
};

const isPlaceholder = (value) => !value || value.startsWith("YOUR_");

export const isFirebaseConfigured =
  !isPlaceholder(firebaseConfig.apiKey) &&
  !isPlaceholder(firebaseConfig.projectId) &&
  !isPlaceholder(firebaseConfig.appId);

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
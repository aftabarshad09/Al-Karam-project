// Import Firebase SDKs
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

// ✅ Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDkrGOevaMq7hmGla8-CnSFr9X_TVvJbyQ",
  authDomain: "al-karam-5064c.firebaseapp.com",
  projectId: "al-karam-5064c",
  storageBucket: "al-karam-5064c.appspot.com",
  messagingSenderId: "229520215591",
  appId: "1:229520215591:web:ae59374d530a8d0d19c802",
  measurementId: "G-NSKHZ8H52P",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ Initialize Auth & Google Provider
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// ✅ Initialize Firestore
export const db = getFirestore(app);

// ✅ Initialize Storage
export const storage = getStorage(app);

// (Optional) Enable Analytics only if browser supports it
try {
  getAnalytics(app);
} catch (e) {
  console.log("Analytics not supported on this environment");
}

export default app;
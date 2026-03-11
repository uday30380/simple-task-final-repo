import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getStorage } from "firebase/storage";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyCfmcPN0ugJuP3xRG5UZXCyLCiPbYknAyw",
    authDomain: "task-manager-a5845.firebaseapp.com",
    projectId: "task-manager-a5845",
    storageBucket: "task-manager-a5845.firebasestorage.app",
    messagingSenderId: "608603080600",
    appId: "1:608603080600:web:4c8e5a17ef8193331e4ded",
    measurementId: "G-WN1PMLH7HD"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Firestore
// Using standard getFirestore to avoid "Unexpected state" errors with persistentLocalCache in some environments
import { initializeFirestore, memoryLocalCache } from "firebase/firestore";

// Initialize Firestore with explicit cache settings to avoid internal assertions
// Using memory cache for now to bypass potential IndexedDB corruption
export const db = initializeFirestore(app, {
    localCache: memoryLocalCache()
});

export const storage = getStorage(app);

// Export commonly used auth functions
export {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    updateProfile,
    signInWithPopup
} from "firebase/auth";

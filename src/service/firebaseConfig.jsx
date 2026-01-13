// firebaseConfig.jsx
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, doc, getDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD6kntC6btxogYxQsLkIgOEhw2GrjO4n_M",
  authDomain: "ai-trip-planner-dec79.firebaseapp.com",
  projectId: "ai-trip-planner-dec79",
  storageBucket: "ai-trip-planner-dec79.appspot.com",
  messagingSenderId: "16615254819",
  appId: "1:16615254819:web:fc085406de813be9353a96"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

// Initialize Firebase Authentication
const auth = getAuth(app);

// Export necessary functions and services
export { db, auth, addDoc, collection, getDocs, doc, getDoc };

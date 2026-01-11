// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDIzbTpCHAcu5IhSs-Upmi9wV80E2yBxhQ",
  authDomain: "khsapp28.firebaseapp.com",
  projectId: "khsapp28",
  storageBucket: "khsapp28.firebasestorage.app",
  messagingSenderId: "554944210599",
  appId: "1:554944210599:web:f8f16fa8db858b382fdd82",
  measurementId: "G-7JGFMKJPTS"
}


// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
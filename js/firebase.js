
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

// Replace these values with your Firebase configuration

const firebaseConfig = {
  apiKey: "AIzaSyA1TYxXQzY4yefsVhiLx_itW6wbRhk4qvM",
  authDomain: "urbanthreadsstore-4aa3a.firebaseapp.com",
  projectId: "urbanthreadsstore-4aa3a",
  storageBucket: "urbanthreadsstore-4aa3a.firebasestorage.app",
  messagingSenderId: "1042306687010",
  appId: "1:1042306687010:web:92c01b9199946784b42a7b",
  measurementId: "G-WE4TEW1KWV"
};

// Initialize Firebase

const app = initializeApp(firebaseConfig);

// Initialize Firestore

export const db = getFirestore(app);

// Initialize Authentication

export const auth = getAuth(app);

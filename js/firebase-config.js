import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// =========================================================================
// REPLACE WITH YOUR FIREBASE PROJECT CONFIGURATION
// Find this in Firebase Console > Project Settings > General > Your apps
// =========================================================================
const firebaseConfig = {
  apiKey: "AIzaSyBoeBQnW8Xl7WsQlpZ6OoJYdV1y90NHjqM",
  authDomain: "occupancy-room-system-96e22.firebaseapp.com",
  projectId: "occupancy-room-system-96e22",
  storageBucket: "occupancy-room-system-96e22.firebasestorage.app",
  messagingSenderId: "286584764037",
  appId: "G-TPMNGN7V0X",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

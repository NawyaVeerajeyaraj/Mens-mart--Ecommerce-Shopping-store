
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAEXFxLjKQJ680XpgSMH1AEazpDmI4WWDA",
  authDomain: "mens-mart.firebaseapp.com",
  projectId: "mens-mart",
  storageBucket: "mens-mart.firebasestorage.app",
  messagingSenderId: "547716965156",
  appId: "1:547716965156:web:afb09129ff106817d409b1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Initialize Firebase services
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };

// FILE: js/firebase.js

// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Your web app's Firebase configuration
// REPLACE THE VALUES BELOW WITH YOUR ACTUAL FIREBASE CONFIG KEYS
const firebaseConfig = {
    apiKey: "AIzaSyDaVScLZZN_jNuiuXRcQ2fZ56kzsrgidNg",
    authDomain: "project-management-syste-2fbd4.firebaseapp.com",
    projectId: "project-management-syste-2fbd4",
    storageBucket: "project-management-syste-2fbd4.firebasestorage.app",
    messagingSenderId: "34880443594",
    appId: "1:34880443594:web:c9a4fc8a1086be6e871033",
    measurementId: "G-TJCCSH4Z6Y"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Export auth and db to be used in other files
export { auth, db };
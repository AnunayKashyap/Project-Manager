// FILE: js/auth.js
import { auth, db } from './firebase.js';
import { 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { applyRoleUI } from './roles.js'; // Import the UI helper

const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');

// 1. Handle Login
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        signInWithEmailAndPassword(auth, email, password)
            .then((userCredential) => {
                window.location.href = "dashboard.html";
            })
            .catch((error) => {
                alert("Login Failed: " + error.message);
            });
    });
}

// 2. Handle Logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        signOut(auth).then(() => {
            window.location.href = "index.html";
        });
    });
}

// 3. Auth State & Role Fetching
onAuthStateChanged(auth, async (user) => {
    const path = window.location.pathname;
    const page = path.split("/").pop();

    if (user) {
        // User is logged in
        if (page === "index.html" || page === "") {
            window.location.href = "dashboard.html";
            return;
        }

        // If we are on dashboard, fetch role from Firestore
        if (page === "dashboard.html") {
            try {
                const userDocRef = doc(db, "users", user.uid);
                const userSnap = await getDoc(userDocRef);

                if (userSnap.exists()) {
                    const userData = userSnap.data();
                    document.getElementById('user-display-name').innerText = userData.name + " (" + userData.role + ")";
                    
                    // Call roles.js function to update UI
                    applyRoleUI(userData.role);
                } else {
                    console.error("No such user document in Firestore!");
                    document.getElementById('loading-msg').innerText = "Error: User profile not found in database.";
                }
            } catch (error) {
                console.error("Error fetching user data:", error);
            }
        }

    } else {
        // User is NOT logged in
        if (page === "dashboard.html") {
            window.location.href = "index.html";
        }
    }
});
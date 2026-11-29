// =============================================
// BOOKNEST — AUTHENTICATION UI CONTROLLER
// =============================================

import "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


// =============================================
// FIREBASE AUTHENTICATION
// =============================================

const auth = window.firebaseAuth;


// =============================================
// HTML ELEMENTS
// =============================================

const authActions = document.getElementById("authActions");

const userMenu = document.getElementById("userMenu");

const userAvatar = document.getElementById("userAvatar");

const userName = document.getElementById("userName");

const userEmail = document.getElementById("userEmail");

const logoutBtn = document.getElementById("logoutBtn");


// =============================================
// SHOW LOGGED-OUT STATE
// =============================================

function showLoggedOutState() {

    authActions.classList.remove("hidden");

    userMenu.classList.add("hidden");

}


// =============================================
// SHOW LOGGED-IN STATE
// =============================================

function showLoggedInState(user) {

    authActions.classList.add("hidden");

    userMenu.classList.remove("hidden");

    const name =
        user.displayName ||
        user.email.split("@")[0];

    userName.textContent = name;

    userEmail.textContent = user.email;

    userAvatar.textContent =
        name.charAt(0).toUpperCase();

}


// =============================================
// AUTHENTICATION STATE LISTENER
// =============================================

onAuthStateChanged(auth, (user) => {

    if (user) {

        showLoggedInState(user);

        console.log("Logged in as:", user.email);

    } else {

        showLoggedOutState();

        console.log("No user is logged in.");

    }

});


// =============================================
// LOGOUT FUNCTION
// =============================================

logoutBtn.addEventListener("click", async () => {

    try {

        logoutBtn.disabled = true;

        logoutBtn.textContent = "Logging out...";

        await signOut(auth);

        alert("You have been logged out successfully!");

    }

    catch (error) {

        console.error("Logout error:", error);

        alert("Logout failed. Please try again.");

    }

    finally {

        logoutBtn.disabled = false;

        logoutBtn.textContent = "Log out";

    }

});


// =============================================
// INITIALIZATION MESSAGE
// =============================================

console.log("BOOKNEST Authentication UI initialized.");

// =============================================
// BOOKNEST — AUTHENTICATION SYSTEM
// =============================================

import "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    setDoc,
    getDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// =============================================
// FIREBASE CONNECTION
// =============================================

const auth = window.firebaseAuth;
const db = window.firebaseDB;


// =============================================
// HTML ELEMENTS
// =============================================

const authForm = document.getElementById("authForm");

const loginTab = document.getElementById("loginTab");

const signupTab = document.getElementById("signupTab");

const nameGroup = document.getElementById("nameGroup");

const fullNameInput = document.getElementById("fullName");

const emailInput = document.getElementById("email");

const passwordInput = document.getElementById("password");

const submitBtn = document.getElementById("submitBtn");

const authMessage = document.getElementById("authMessage");

const togglePassword = document.getElementById("togglePassword");


// =============================================
// AUTHENTICATION MODE
// =============================================

let currentMode = "login";

let submitting = false;


// =============================================
// SHOW MESSAGE
// =============================================

function showMessage(message, type = "error") {

    authMessage.textContent = message;

    authMessage.className = `auth-message ${type}`;

}


// =============================================
// CLEAR MESSAGE
// =============================================

function clearMessage() {

    authMessage.textContent = "";

    authMessage.className = "auth-message";

}


// =============================================
// LOADING STATE
// =============================================

function setLoading(isLoading) {

    submitBtn.disabled = isLoading;

    if (isLoading) {

        submitBtn.textContent = "Please wait...";

    } else {

        submitBtn.textContent =
            currentMode === "login"
                ? "Log In"
                : "Create Account";

    }

}


// =============================================
// SWITCH LOGIN / SIGNUP
// =============================================

function switchMode(mode) {

    currentMode = mode;

    clearMessage();

    if (mode === "signup") {

        signupTab.classList.add("active");

        loginTab.classList.remove("active");

        nameGroup.style.display = "block";

        fullNameInput.required = true;

        passwordInput.autocomplete = "new-password";

    } else {

        loginTab.classList.add("active");

        signupTab.classList.remove("active");

        nameGroup.style.display = "none";

        fullNameInput.required = false;

        passwordInput.autocomplete = "current-password";

    }

    submitBtn.textContent =
        mode === "login"
            ? "Log In"
            : "Create Account";

}


// =============================================
// CREATE FIRESTORE USER PROFILE
// =============================================

async function ensureUserProfile(user, name = "") {

    const userRef = doc(db, "users", user.uid);

    const userSnapshot = await getDoc(userRef);

    if (!userSnapshot.exists()) {

        await setDoc(userRef, {

            uid: user.uid,

            name:
                name ||
                user.displayName ||
                user.email.split("@")[0],

            email: user.email,

            photoURL: user.photoURL || "",

            favouriteGenres: [],

            createdAt: serverTimestamp(),

            readingStats: {

                booksRead: 0,

                currentlyReading: 0,

                readingStreak: 0

            }

        });

    }

}


// =============================================
// REGISTER NEW USER
// =============================================

async function registerUser(name, email, password) {

    const userCredential =
        await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

    const user = userCredential.user;


    // Update Firebase Auth profile

    await updateProfile(user, {

        displayName: name

    });


    // Create Firestore profile

    await ensureUserProfile(user, name);


    return user;

}


// =============================================
// LOGIN EXISTING USER
// =============================================

async function loginUser(email, password) {

    const userCredential =
        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

    const user = userCredential.user;


    // Ensure Firestore profile exists

    await ensureUserProfile(user);


    return user;

}


// =============================================
// FIREBASE ERROR MESSAGES
// =============================================

function getErrorMessage(error) {

    switch (error.code) {

        case "auth/email-already-in-use":
            return "This email is already registered. Please log in.";

        case "auth/invalid-email":
            return "Please enter a valid email address.";

        case "auth/weak-password":
            return "Password must contain at least 6 characters.";

        case "auth/invalid-credential":
            return "Incorrect email or password.";

        case "auth/user-not-found":
            return "No account found with this email.";

        case "auth/wrong-password":
            return "Incorrect password.";

        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";

        case "auth/network-request-failed":
            return "Network error. Check your internet connection.";

        case "auth/unauthorized-domain":
            return "This domain is not authorized in Firebase Authentication settings.";

        case "permission-denied":
        case "firestore/permission-denied":
            return "Account authentication succeeded, but Firestore profile access was denied. Please check your Firestore security rules.";

        default:
            return error.message || "Something went wrong. Please try again.";

    }

}


// =============================================
// FORM SUBMISSION
// =============================================

authForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (submitting) return;

    clearMessage();


    const name = fullNameInput.value.trim();

    const email = emailInput.value.trim();

    const password = passwordInput.value;


    // SIGNUP VALIDATION

    if (currentMode === "signup" && name.length < 2) {

        showMessage("Please enter your full name.");

        return;

    }


    if (password.length < 6) {

        showMessage("Password must contain at least 6 characters.");

        return;

    }


    submitting = true;

    setLoading(true);


    try {

        let user;


        if (currentMode === "signup") {

            user = await registerUser(name, email, password);

            showMessage(
                "Your BOOKNEST account has been created successfully!",
                "success"
            );

        } else {

            user = await loginUser(email, password);

            showMessage(
                "Welcome back to BOOKNEST!",
                "success"
            );

        }


        console.log("Authenticated user:", user.uid);


        // REDIRECT TO MAIN APPLICATION

        setTimeout(() => {

            window.location.href = "index.html";

        }, 1000);


    }

    catch (error) {

        console.error("Authentication error:", error);

        showMessage(getErrorMessage(error));

        submitting = false;

        setLoading(false);

    }

});


// =============================================
// TAB EVENTS
// =============================================

loginTab.addEventListener("click", () => {

    switchMode("login");

});


signupTab.addEventListener("click", () => {

    switchMode("signup");

});


// =============================================
// SHOW / HIDE PASSWORD
// =============================================

togglePassword.addEventListener("click", () => {

    const isPassword =
        passwordInput.type === "password";

    passwordInput.type =
        isPassword ? "text" : "password";

    togglePassword.textContent =
        isPassword ? "Hide" : "Show";

});


// =============================================
// CHECK URL MODE
// =============================================

const urlParams = new URLSearchParams(
    window.location.search
);

const requestedMode = urlParams.get("mode");

if (requestedMode === "signup") {

    switchMode("signup");

} else {

    switchMode("login");

}


// =============================================
// AUTHENTICATION STATE LISTENER
// =============================================

onAuthStateChanged(auth, (user) => {

    if (user && !submitting) {

        window.location.href = "index.html";

    }

});


console.log("BOOKNEST Authentication initialized.");

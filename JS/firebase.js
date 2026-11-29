// =============================================
// BOOKNEST — FIREBASE CONFIGURATION
// =============================================

import { initializeApp } from
"https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getAuth } from
"https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { getFirestore } from
"https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// =============================================
// FIREBASE PROJECT CONFIGURATION
// =============================================

const firebaseConfig = {

    apiKey: "AIzaSyCuOXOWaS4MF2ciyy7L2gL1cNQQkhOF1s4",
    authDomain: "booknest-17de1.firebaseapp.com",

    projectId: "booknest-17de1",

    storageBucket: "booknest-17de1.firebasestorage.app",

    messagingSenderId: "457694998022",

    appId: "1:457694998022:web:c089bd8fdf28541b41dd87"

};


// =============================================
// INITIALIZE FIREBASE
// =============================================

const app = initializeApp(firebaseConfig);


// =============================================
// INITIALIZE AUTHENTICATION
// =============================================

const auth = getAuth(app);


// =============================================
// INITIALIZE FIRESTORE
// =============================================

const db = getFirestore(app);


// =============================================
// GLOBAL ACCESS
// =============================================

window.firebaseApp = app;

window.firebaseAuth = auth;

window.firebaseDB = db;


console.log("BOOKNEST Firebase connected successfully!");

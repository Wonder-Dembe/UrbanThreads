
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


// Get HTML elements

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

const signupMessage = document.getElementById("signupMessage");
const loginMessage = document.getElementById("loginMessage");

const userInfo = document.getElementById("user-info");
const logoutBtn = document.getElementById("logoutBtn");


// REGISTER NEW USER

signupForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    signupMessage.textContent = "Creating your account...";

    try {

        const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        const user = userCredential.user;

        // Save customer's name in Firebase Authentication

        await updateProfile(user, {
            displayName: name
        });

        // Save customer information in Firestore

        await setDoc(doc(db, "users", user.uid), {
            name: name,
            email: email,
            createdAt: serverTimestamp()
        });

        alert("Account created successfully!");

        window.location.href = "shop.html";

    } catch (error) {

        console.error("SIGNUP ERROR:", error);

        signupMessage.textContent = error.message;

    }

});


// LOGIN EXISTING USER

loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    loginMessage.textContent = "Logging in...";

    try {

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        alert("Login successful!");

        window.location.href = "shop.html";

    } catch (error) {

        console.error("LOGIN ERROR:", error);

        loginMessage.textContent = error.message;

    }

});


// CHECK AUTHENTICATION STATUS

onAuthStateChanged(auth, (user) => {

    if (user) {

        userInfo.textContent =
            "Logged in as: " + (user.displayName || user.email);

        logoutBtn.hidden = false;

        signupForm.hidden = true;
        loginForm.hidden = true;

    } else {

        userInfo.textContent = "";

        logoutBtn.hidden = true;

        signupForm.hidden = false;
        loginForm.hidden = false;

    }

});


// LOG OUT

logoutBtn.addEventListener("click", async () => {

    try {

        await signOut(auth);

        alert("You have logged out successfully!");

        window.location.href = "index.html";

    } catch (error) {

        console.error("LOGOUT ERROR:", error);

        alert(error.message);

    }

});

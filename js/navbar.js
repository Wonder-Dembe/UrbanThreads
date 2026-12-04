
import { auth } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

// Find the navigation bar
const navbar = document.querySelector("header nav");

if (navbar) {
    // Create customer information area
    const accountArea = document.createElement("div");
    accountArea.classList.add("navbar-account");

    const userInfo = document.createElement("span");
    userInfo.id = "navbar-user-info";

    const logoutButton = document.createElement("button");
    logoutButton.id = "navbar-logout";
    logoutButton.textContent = "Logout";
    logoutButton.style.display = "none";

    accountArea.append(userInfo, logoutButton);
    navbar.appendChild(accountArea);

    // Find the existing Login or Account link
    const accountLink = Array.from(
        navbar.querySelectorAll("a")
    ).find((link) => {
        const text = link.textContent.trim().toLowerCase();
        return text === "login" || text === "account";
    });

    // Monitor Firebase login status
    onAuthStateChanged(auth, (user) => {
        if (user) {
            const displayName =
                user.displayName || user.email || "Customer";

            userInfo.textContent = `Welcome, ${displayName}`;

            logoutButton.style.display = "inline-block";

            if (accountLink) {
                accountLink.style.display = "none";
            }
        } else {
            userInfo.textContent = "";
            logoutButton.style.display = "none";

            if (accountLink) {
                accountLink.style.display = "inline-block";
            }
        }
    });

    // Logout customer
    logoutButton.addEventListener("click", async () => {
        try {
            await signOut(auth);
            window.location.href = "index.html";
        } catch (error) {
            console.error("LOGOUT ERROR:", error);
            alert("Unable to log out: " + error.message);
        }
    });
}

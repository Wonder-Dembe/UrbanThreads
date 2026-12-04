
import { db, auth } from "./firebase.js";

import {
    collection,
    getDocs,
    doc,
    updateDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const cartItemsContainer = document.getElementById("cart-items");
const cartMessage = document.getElementById("cart-message");
const cartSummary = document.getElementById("cart-summary");
const cartTotal = document.getElementById("cart-total");
const checkoutButton = document.getElementById("checkout-button");

let currentUser = null;

// LOAD CUSTOMER CART
async function loadCart() {
    if (!currentUser) return;

    try {
        cartMessage.textContent = "Loading your cart...";
        cartItemsContainer.innerHTML = "";
        cartSummary.style.display = "none";

        const cartRef = collection(
            db,
            "users",
            currentUser.uid,
            "cart"
        );

        const snapshot = await getDocs(cartRef);

        if (snapshot.empty) {
            cartMessage.textContent = "Your shopping cart is empty.";
            return;
        }

        cartMessage.textContent = "";

        let total = 0;

        snapshot.forEach((cartDoc) => {
            const item = cartDoc.data();
            const itemId = cartDoc.id;

            const quantity = Number(item.quantity) || 1;
            const price = Number(item.price) || 0;
            const subtotal = price * quantity;

            total += subtotal;

            const itemElement = document.createElement("div");
            itemElement.classList.add("cart-item");

// Product image
            const image = document.createElement("img");
            image.src = item.imageURL || "";
            image.alt = item.name;
            image.classList.add("cart-product-image");

// Product information
            const itemDetails = document.createElement("div");
            itemDetails.classList.add("cart-item-details");

            const name = document.createElement("h3");
            name.textContent = item.name;

            const priceText = document.createElement("p");
            priceText.textContent = `Price: R${price.toFixed(2)}`;

            const quantityText = document.createElement("p");
            quantityText.textContent = `Quantity: ${quantity}`;

            const subtotalText = document.createElement("p");
            subtotalText.textContent =
                `Subtotal: R${subtotal.toFixed(2)}`;

            const decreaseButton = document.createElement("button");
            decreaseButton.textContent = "-";
            decreaseButton.addEventListener("click", () => {
                changeQuantity(itemId, quantity - 1);
            });

            const increaseButton = document.createElement("button");
            increaseButton.textContent = "+";
            increaseButton.addEventListener("click", () => {
                changeQuantity(itemId, quantity + 1);
            });

            const removeButton = document.createElement("button");
            removeButton.textContent = "Remove";
            removeButton.addEventListener("click", () => {
                removeItem(itemId);
            });

            
            itemDetails.append(
            name,
            priceText,
            quantityText,
            subtotalText,
            decreaseButton,
            increaseButton,
            removeButton
        );

            itemElement.append(
            image,
            itemDetails
        );

            cartItemsContainer.appendChild(itemElement);

        });

        cartTotal.textContent = `R${total.toFixed(2)}`;

        document.getElementById("cart-grand-total").textContent =
            `R${total.toFixed(2)}`;

cartSummary.style.display = "block";

    } catch (error) {
        console.error("CART ERROR:", error);
        cartMessage.textContent =
            "Unable to load your cart: " + error.message;
    }
}

// CHANGE ITEM QUANTITY
async function changeQuantity(itemId, newQuantity) {
    try {
        const itemRef = doc(
            db,
            "users",
            currentUser.uid,
            "cart",
            itemId
        );

        if (newQuantity <= 0) {
            await deleteDoc(itemRef);
        } else {
            await updateDoc(itemRef, {
                quantity: newQuantity
            });
        }

        await loadCart();

    } catch (error) {
        console.error("QUANTITY ERROR:", error);
        alert("Unable to update quantity: " + error.message);
    }
}

// REMOVE ITEM
async function removeItem(itemId) {
    try {
        const itemRef = doc(
            db,
            "users",
            currentUser.uid,
            "cart",
            itemId
        );

        await deleteDoc(itemRef);
        await loadCart();

    } catch (error) {
        console.error("REMOVE ERROR:", error);
        alert("Unable to remove item: " + error.message);
    }
}

// CHECKOUT PLACEHOLDER
checkoutButton.addEventListener("click", () => {
    window.location.href = "checkout.html";
});

// CHECK LOGIN STATUS
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        loadCart();
    } else {
        currentUser = null;
        cartMessage.textContent =
            "Please log in to view your shopping cart.";
        cartItemsContainer.innerHTML = "";
        cartSummary.style.display = "none";
    }
});

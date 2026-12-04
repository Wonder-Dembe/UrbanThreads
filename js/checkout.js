
import { db, auth } from "./firebase.js";

import {
    collection,
    getDocs,
    doc,
    getDoc,
    addDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const checkoutForm = document.getElementById("checkout-form");
const checkoutMessage = document.getElementById("checkout-message");
const checkoutItems = document.getElementById("checkout-items");
const checkoutSubtotal = document.getElementById("checkout-subtotal");
const checkoutTotal = document.getElementById("checkout-total");
const placeOrderButton = document.getElementById("place-order-button");
const checkoutLayout = document.getElementById("checkout-layout");

let currentUser = null;
let cartItems = [];
let orderSubtotal = 0;

const deliveryFee = 0;

// LOAD CUSTOMER AND CART
onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    currentUser = user;

    try {
        // Load customer profile
        const userRef = doc(db, "users", user.uid);
        const userSnapshot = await getDoc(userRef);

        if (userSnapshot.exists()) {
            const profile = userSnapshot.data();

            document.getElementById("customer-name").value =
                profile.name || user.displayName || "";

            document.getElementById("customer-email").value =
                profile.email || user.email || "";
        } else {
            document.getElementById("customer-name").value =
                user.displayName || "";

            document.getElementById("customer-email").value =
                user.email || "";
        }

        await loadCheckoutCart();

    } catch (error) {
        console.error("CHECKOUT LOAD ERROR:", error);
        checkoutMessage.textContent =
            "Unable to load checkout: " + error.message;
    }
});

// LOAD CART ITEMS
async function loadCheckoutCart() {
    const cartRef = collection(
        db,
        "users",
        currentUser.uid,
        "cart"
    );

    const snapshot = await getDocs(cartRef);

    cartItems = [];
    orderSubtotal = 0;
    checkoutItems.innerHTML = "";

    if (snapshot.empty) {
        checkoutMessage.textContent =
            "Your cart is empty. Please add products before checkout.";

        checkoutLayout.style.display = "none";
        return;
    }

    snapshot.forEach((cartDoc) => {
        const item = cartDoc.data();

        const quantity = Number(item.quantity) || 1;
        const price = Number(item.price) || 0;
        const subtotal = price * quantity;

        orderSubtotal += subtotal;

        cartItems.push({
            productId: cartDoc.id,
            name: item.name,
            price: price,
            quantity: quantity,
            imageURL: item.imageURL || "",
            subtotal: subtotal
        });

        const itemElement = document.createElement("div");
        itemElement.classList.add("checkout-item");

        const itemName = document.createElement("p");
        itemName.textContent = `${item.name} × ${quantity}`;

        const itemPrice = document.createElement("strong");
        itemPrice.textContent = `R${subtotal.toFixed(2)}`;

        itemElement.append(itemName, itemPrice);
        checkoutItems.appendChild(itemElement);
    });

    checkoutSubtotal.textContent =
        `R${orderSubtotal.toFixed(2)}`;

    checkoutTotal.textContent =
        `R${(orderSubtotal + deliveryFee).toFixed(2)}`;
}

// PLACE ORDER
checkoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentUser) {
        alert("Please log in before placing an order.");
        return;
    }

    if (cartItems.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    try {
        placeOrderButton.disabled = true;
        placeOrderButton.textContent = "Processing Order...";

        // Prepare customer details
        const customer = {
            name: document.getElementById("customer-name").value.trim(),
            email: document.getElementById("customer-email").value.trim(),
            phone: document.getElementById("customer-phone").value.trim(),
            address: document.getElementById("delivery-address").value.trim(),
            city: document.getElementById("delivery-city").value.trim(),
            postalCode: document.getElementById("delivery-postal").value.trim(),
            notes: document.getElementById("delivery-notes").value.trim()
        };

        // Save order to Firestore
        const orderData = {
            userId: currentUser.uid,
            customer: customer,
            items: cartItems,
            subtotal: orderSubtotal,
            deliveryFee: deliveryFee,
            total: orderSubtotal + deliveryFee,
            status: "Pending",
            paymentStatus: "Not Paid",
            createdAt: serverTimestamp()
        };

        const orderRef = await addDoc(
            collection(db, "orders"),
            orderData
        );

        // Clear customer's cart after order is saved
        const cartRef = collection(
            db,
            "users",
            currentUser.uid,
            "cart"
        );

        const cartSnapshot = await getDocs(cartRef);

        await Promise.all(
            cartSnapshot.docs.map((cartDoc) =>
                deleteDoc(cartDoc.ref)
            )
        );

        // Display confirmation
        checkoutLayout.style.display = "none";

        checkoutMessage.innerHTML = "";

        const successHeading = document.createElement("h2");
        successHeading.textContent = "Thank you for your order!";

        const successText = document.createElement("p");
        successText.textContent =
            "Your order has been successfully placed.";

        const orderNumber = document.createElement("p");
        orderNumber.textContent = `Order Reference: ${orderRef.id}`;

        const status = document.createElement("p");
        status.textContent = "Order Status: Pending";

        const shopLink = document.createElement("a");
        shopLink.href = "shop.html";
        shopLink.textContent = "Continue Shopping";
        shopLink.classList.add("continue-shopping");

        checkoutMessage.append(
            successHeading,
            successText,
            orderNumber,
            status,
            shopLink
        );

    } catch (error) {
        console.error("ORDER ERROR:", error);

        alert("Unable to place order: " + error.message);

        placeOrderButton.disabled = false;
        placeOrderButton.textContent = "Place Order";
    }
});


import { db, auth } from "./firebase.js";

import {
    collection,
    getDocs,
    doc,
    getDoc,
    setDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const productList = document.getElementById("product-list");

// LOAD PRODUCTS FROM FIRESTORE

async function loadProducts() {

    try {

        const querySnapshot = await getDocs(
            collection(db, "products")
        );

        productList.innerHTML = "";

        if (querySnapshot.empty) {
            productList.textContent = "No products available.";
            return;
        }

        querySnapshot.forEach((productDoc) => {

            const product = productDoc.data();
            const productId = productDoc.id;

            const productCard = document.createElement("div");
            productCard.classList.add("product-card");

            const image = document.createElement("img");
            image.src = product.imageURL;
            image.alt = product.name;

            const category = document.createElement("p");
            category.textContent = product.category;

            const name = document.createElement("h3");
            name.textContent = product.name;

            const description = document.createElement("p");
            description.textContent = product.description;

            const price = document.createElement("h4");
            price.textContent =
                `R${Number(product.price).toFixed(2)}`;

            const button = document.createElement("button");
            button.textContent = "Add to Cart";

            // ADD PRODUCT TO CUSTOMER CART

            button.addEventListener("click", async () => {

                const user = auth.currentUser;

                if (!user) {
                    alert("Please log in before adding products to your cart.");
                    window.location.href = "login.html";
                    return;
                }

                try {

                    button.disabled = true;
                    button.textContent = "Adding...";

                    const cartItemRef = doc(
                        db,
                        "users",
                        user.uid,
                        "cart",
                        productId
                    );

                    const cartItemSnapshot = await getDoc(cartItemRef);

                    if (cartItemSnapshot.exists()) {

                        const existingQuantity =
                            Number(cartItemSnapshot.data().quantity) || 1;

                        await setDoc(cartItemRef, {
                            quantity: existingQuantity + 1
                        }, { merge: true });

                    } else {

                        await setDoc(cartItemRef, {
                            productId: productId,
                            name: product.name,
                            price: Number(product.price),
                            category: product.category,
                            imageURL: product.imageURL,
                            quantity: 1
                        });

                    }

                    button.textContent = "Added to Cart!";
                    alert("Product added to your cart!");

                } catch (error) {

                    console.error("ADD TO CART ERROR:", error);

                    alert("Unable to add product: " + error.message);

                    button.textContent = "Add to Cart";

                } finally {

                    button.disabled = false;

                }

            });

            productCard.append(
                image,
                category,
                name,
                description,
                price,
                button
            );

            productList.appendChild(productCard);

        });

    } catch (error) {

        console.error("FIRESTORE ERROR:", error);

        productList.textContent =
            "Error loading products: " + error.message;

    }

}

loadProducts();

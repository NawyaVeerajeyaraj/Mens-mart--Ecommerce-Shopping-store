
import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    setDoc,
    doc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Get cart items from localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Generate a random tracking code
function generateTrackingCode() {
    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const randomValues = new Uint8Array(16);

    crypto.getRandomValues(randomValues);

    let code = "MM-";

    randomValues.forEach(value => {
        code += characters[value % characters.length];
    });

    return code;
}

// Display order summary
function displaySummary() {
    const container = document.getElementById("summaryItems");
    const grandTotal = document.getElementById("grandTotal");

    container.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        container.textContent = "Your cart is empty.";
        grandTotal.textContent = "0";
        return 0;
    }

    cart.forEach(item => {
        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 0;
        const subtotal = price * quantity;

        total += subtotal;

        const itemBox = document.createElement("div");

        const name = document.createElement("p");
        name.textContent = item.name + " × " + quantity;

        const size = document.createElement("p");
        size.textContent = "Size: " + (item.size || "Not specified");

        const color = document.createElement("p");
        color.textContent = "Colour: " + (item.color || "Not specified");

        const amount = document.createElement("p");
        amount.textContent = "Subtotal: ₹" + subtotal;

        itemBox.append(name, size, color, amount);
        container.appendChild(itemBox);
    });

    grandTotal.textContent = total.toLocaleString("en-IN");

    return total;
}

// Display summary when page loads
displaySummary();

// Place order and save to Firebase
document.getElementById("checkoutForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        cart = JSON.parse(localStorage.getItem("cart")) || [];

        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        const submitButton = this.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Placing Order...";
        }

        try {
            const total = displaySummary();

            const trackingCode = generateTrackingCode();

            const order = {
                orderId: "MM" + Date.now(),
                trackingCode: trackingCode,

                customerName: document.getElementById("name").value.trim(),
                phone: document.getElementById("phone").value.trim(),
                address: document.getElementById("address").value.trim(),
                city: document.getElementById("city").value.trim(),
                pincode: document.getElementById("pincode").value.trim(),

                paymentMethod: document.getElementById("payment").value,

                items: cart,
                totalAmount: total,

                orderStatus: "Pending",
                orderDate: new Date().toLocaleString(),
                createdAt: serverTimestamp()
            };

            // Save full order privately
            const docRef = await addDoc(
                collection(db, "orders"),
                order
            );

            // Save only tracking information separately
              await setDoc(
    doc(db, "orderTracking", trackingCode),
    {
        trackingCode: trackingCode,
        orderId: order.orderId,
        orderStatus: "Pending",
        createdAt: serverTimestamp()
    }
);
            order.firebaseId = docRef.id;

            localStorage.setItem(
                "latestOrder",
                JSON.stringify(order)
            );

            localStorage.removeItem("cart");

            alert("Order placed successfully!");

            window.location.href = "order-success.html";

        } catch (error) {
            console.error("Order saving error:", error);

            alert(
                "Unable to place your order. Please try again."
            );

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Place Order";
            }
        }
    });

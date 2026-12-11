
import { db } from "./firebase.js";
import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const container = document.getElementById("products-container");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

let allProducts = [];

// Fetch products from Firebase
async function loadProducts() {
    try {
        const snapshot = await getDocs(collection(db, "products"));

        allProducts = [];

        snapshot.forEach((doc) => {
            allProducts.push({
                id: doc.id,
                ...doc.data()
            });
        });

        displayProducts(allProducts);

    } catch (error) {
        console.error("Error loading products:", error);
        container.innerHTML =
            "<p class='no-products'>Unable to load products.</p>";
    }
}

// Display products
function displayProducts(products) {
    container.innerHTML = "";

    if (products.length === 0) {
        container.innerHTML =
            "<p class='no-products'>No matching products found.</p>";
        return;
    }

    products.forEach(product => displayProduct(product));
}

// Search and category filtering
function filterProducts() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredProducts = allProducts.filter(product => {
        const name = (product.name || "").toLowerCase();
        const category = (product.category || "")
            .toLowerCase()
            .replace(/[-_]/g, " ")
            .trim();

        const matchesSearch =
            name.includes(searchText) ||
            category.includes(searchText);

        const normalizedSelected = selectedCategory
            .replace(/[-_]/g, " ")
            .toLowerCase();

        const matchesCategory =
            selectedCategory === "all" ||
            category === normalizedSelected ||
            category === normalizedSelected.replace(/s$/, "");

        return matchesSearch && matchesCategory;
    });

    displayProducts(filteredProducts);
}

searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);

// Display one product card
function displayProduct(product) {
    const sizes = product.sizes
        ? product.sizes.split(",").map(s => s.trim()).filter(Boolean)
        : [];

    const colors = product.colors
        ? product.colors.split(",").map(c => c.trim()).filter(Boolean)
        : [];

    const card = document.createElement("div");
    card.className = "product-card";

    const image = document.createElement("img");
    image.src = product.imageUrl ||
        "https://placehold.co/300x200?text=No+Image";
    image.alt = product.name || "Product";

    image.onerror = () => {
        image.src = "https://placehold.co/300x200?text=No+Image";
    };

    const name = document.createElement("h3");
    name.textContent = product.name || "Unnamed Product";

    const price = document.createElement("p");
    price.textContent = "Price: ₹" + Number(product.price || 0);

    const stock = document.createElement("p");
    stock.textContent = "Stock: " + (product.stock ?? 0);

    card.append(image, name, price, stock);

    // Size selection
    const sizeSelect = document.createElement("select");
    sizeSelect.innerHTML = "<option value=''>Select Size</option>";

    sizes.forEach(size => {
        const option = document.createElement("option");
        option.value = size;
        option.textContent = size;
        sizeSelect.appendChild(option);
    });

    if (sizes.length > 0) {
        card.appendChild(sizeSelect);
    }

    // Colour selection
    const colorSelect = document.createElement("select");
    colorSelect.innerHTML = "<option value=''>Select Colour</option>";

    colors.forEach(color => {
        const option = document.createElement("option");
        option.value = color;
        option.textContent = color;
        colorSelect.appendChild(option);
    });

    if (colors.length > 0) {
        card.appendChild(colorSelect);
    }

    // Add to Cart
    const button = document.createElement("button");
    button.textContent = "Add to Cart";

    button.addEventListener("click", () => {
        const size = sizes.length > 0 ? sizeSelect.value : "";
        const color = colors.length > 0 ? colorSelect.value : "";

        if (sizes.length > 0 && !size) {
            alert("Please select a size.");
            return;
        }

        if (colors.length > 0 && !color) {
            alert("Please select a colour.");
            return;
        }

        if (Number(product.stock) <= 0) {
            alert("This product is out of stock.");
            return;
        }

        let cart = JSON.parse(localStorage.getItem("cart")) || [];

        const existingItem = cart.find(item =>
            item.id === product.id &&
            item.size === size &&
            item.color === color
        );

        if (existingItem) {
            if (existingItem.quantity >= Number(product.stock)) {
                alert("Available stock limit reached.");
                return;
            }

            existingItem.quantity++;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: Number(product.price),
                size,
                color,
                quantity: 1
            });
        }

        localStorage.setItem("cart", JSON.stringify(cart));

        alert("Product added to cart successfully!");
    });

    card.appendChild(button);
    container.appendChild(card);
}

// Start
loadProducts();

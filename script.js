
/* API URL */

const API_URL = "https://api.npoint.io/b1c2c3366fad7a22b33b";


/* HTML Elements */

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const productSearch = document.getElementById("productSearch");

const categoryFilter = document.getElementById("categoryFilter");
const budgetFilter = document.getElementById("budgetFilter");
const sortFilter = document.getElementById("sortFilter");

const productCount = document.getElementById("productCount");
const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");

const favoritesBtn = document.getElementById("favoritesBtn");
const cartBtn = document.getElementById("cartBtn");

const favoritesOverlay = document.getElementById("favoritesOverlay");
const cartOverlay = document.getElementById("cartOverlay");

const closeFavorites = document.getElementById("closeFavorites");
const closeCart = document.getElementById("closeCart");

const favoritesGrid = document.getElementById("favoritesGrid");
const cartGrid = document.getElementById("cartGrid");

const emptyFavorites = document.getElementById("emptyFavorites");
const emptyCart = document.getElementById("emptyCart");

const favoritesCount = document.getElementById("favoritesCount");
const cartCount = document.getElementById("cartCount");

const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");


/* Variables */

let products = [];

let favorites =
    JSON.parse(localStorage.getItem("petalFavorites")) || [];

let cart =
    JSON.parse(localStorage.getItem("petalCart")) || [];


/* Format Price */

function formatPrice(price) {

    return "Rs. " + Number(price).toLocaleString("en-PK");

}


/* Escape HTML */

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}


/* Load Products From API */

async function loadProducts() {

    try {

        loadingMessage.textContent = "Loading lovely products...";

        errorMessage.textContent = "";

        const response = await fetch(API_URL);

        if (!response.ok) {

            throw new Error("Unable to load products.");

        }

        const data = await response.json();

        if (Array.isArray(data)) {

            products = data;

        } else if (Array.isArray(data.products)) {

            products = data.products;

        } else {

            throw new Error("Invalid product data.");

        }

        loadingMessage.textContent = "";

        applyFilters();

        displayFavorites();

        displayCart();

        updateCounts();

    } catch (error) {

        loadingMessage.textContent = "";

        errorMessage.textContent =
            "Sorry! Products could not be loaded. Please check your internet connection.";

        console.log(error);

    }

}


/* Display Products */

function displayProducts(productList) {

    productGrid.innerHTML = "";

    if (productList.length === 0) {

        productGrid.innerHTML =
            "<p>No products found. Try another search.</p>";

        return;

    }

    for (let i = 0; i < productList.length; i++) {

        const product = productList[i];

        const image = escapeHTML(product.image || "");
        const name = escapeHTML(product.name || "Unnamed Product");
        const description = escapeHTML(product.description || "");
        const imageAlt = escapeHTML(product.imageAlt || name);
        const price = Number(product.price) || 0;

        // Read the product rating from the API
        let rating = Number(product.rating) || 0;
        rating = Math.max(0, Math.min(5, rating));

        const roundedRating = Math.round(rating);

        const stars =
            "★".repeat(roundedRating) +
            "☆".repeat(5 - roundedRating);

        const isFavorite = favorites.some(function(id) {

            return String(id) === String(product.id);

        });

        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `
            <img
                src="${image}"
                alt="${imageAlt}"
                onerror="this.src='https://placehold.co/400x400/f5e7e3/76544e?text=Petal+%26+Thread'"
            >

            <div class="product-details">

                <h3>${name}</h3>

                <p>${description}</p>

                <div class="product-rating">
                    <span class="rating-stars">${stars}</span>
                    <span class="rating-number">${rating.toFixed(1)}</span>
                </div>

                <div class="product-price">
                    ${formatPrice(price)}
                </div>

                <div class="product-actions">

                    <button
                        class="add-to-cart-btn"
                        data-id="${escapeHTML(product.id)}"
                    >
                        Add to Bag
                    </button>

                    <button
                        class="favorite-btn ${isFavorite ? "active" : ""}"
                        data-id="${escapeHTML(product.id)}"
                    >
                        ${isFavorite ? "♥" : "♡"}
                    </button>

                </div>

            </div>
        `;

        productGrid.appendChild(card);

    }

}


/* Apply Filters */

function applyFilters() {

    const searchValue =
        productSearch.value.toLowerCase().trim();

    const headerSearch =
        searchInput.value.toLowerCase().trim();

    const searchText = searchValue || headerSearch;

    const categoryValue = categoryFilter.value;

    const budgetValue = budgetFilter.value;

    const sortValue = sortFilter.value;

    let filteredProducts = [];

    for (let i = 0; i < products.length; i++) {

        const product = products[i];

        const productName =
            String(product.name || "").toLowerCase();

        const productDescription =
            String(product.description || "").toLowerCase();

        const productCategory =
            String(product.category || "");

        const price = Number(product.price) || 0;

        const matchesSearch =
            productName.includes(searchText) ||
            productDescription.includes(searchText);

        const matchesCategory =
            categoryValue === "all" ||
            productCategory === categoryValue;

        let matchesBudget = true;

        if (budgetValue === "under1000") {

            matchesBudget = price < 1000;

        }

        else if (budgetValue === "1000-3000") {

            matchesBudget = price >= 1000 && price <= 3000;

        }

        else if (budgetValue === "3000-6000") {

            matchesBudget = price > 3000 && price <= 6000;

        }

        else if (budgetValue === "above6000") {

            matchesBudget = price > 6000;

        }

        if (matchesSearch && matchesCategory && matchesBudget) {

            filteredProducts.push(product);

        }

    }


    /* Sorting */

    if (sortValue === "low-high") {

        filteredProducts.sort(function(a, b) {

            return Number(a.price) - Number(b.price);

        });

    }

    else if (sortValue === "high-low") {

        filteredProducts.sort(function(a, b) {

            return Number(b.price) - Number(a.price);

        });

    }

    else if (sortValue === "name") {

        filteredProducts.sort(function(a, b) {

            return a.name.localeCompare(b.name);

        });

    }


    productCount.textContent =
        "Showing " + filteredProducts.length + " products";

    displayProducts(filteredProducts);

}


/* Search and Filter Events */

searchInput.addEventListener("input", function() {

    productSearch.value = searchInput.value;

    applyFilters();

});

productSearch.addEventListener("input", function() {

    searchInput.value = productSearch.value;

    applyFilters();

});

categoryFilter.addEventListener("change", applyFilters);

budgetFilter.addEventListener("change", applyFilters);

sortFilter.addEventListener("change", applyFilters);


/* Find Product */

function findProduct(id) {

    return products.find(function(product) {

        return String(product.id) === String(id);

    });

}


/* Add to Cart */

function addToCart(id) {

    const existingItem = cart.find(function(item) {

        return String(item.id) === String(id);

    });

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({

            id: id,

            quantity: 1

        });

    }

    localStorage.setItem("petalCart", JSON.stringify(cart));

    displayCart();

    updateCounts();

}


/* Toggle Favorites */

function toggleFavorite(id) {

    const index = favorites.findIndex(function(item) {

        return String(item) === String(id);

    });

    if (index === -1) {

        favorites.push(id);

    } else {

        favorites.splice(index, 1);

    }

    localStorage.setItem(
        "petalFavorites",
        JSON.stringify(favorites)
    );

    displayFavorites();

    updateCounts();

    applyFilters();

}


/* Display Favorites */

function displayFavorites() {

    favoritesGrid.innerHTML = "";

    if (favorites.length === 0) {

        emptyFavorites.style.display = "block";

        return;

    }

    emptyFavorites.style.display = "none";

    for (let i = 0; i < favorites.length; i++) {

        const product = findProduct(favorites[i]);

        if (!product) {

            continue;

        }

        const item = document.createElement("div");

        item.className = "favorite-item";

        item.innerHTML = `
            <img
                src="${escapeHTML(product.image || "")}"
                alt=""
            >

            <div>
                <h4>${escapeHTML(product.name)}</h4>
                <p>${formatPrice(product.price)}</p>
            </div>

            <button
                class="remove-btn"
                data-id="${escapeHTML(product.id)}"
            >
                Remove
            </button>
        `;

        favoritesGrid.appendChild(item);

    }

}


/* Remove Favorite */

function removeFavorite(id) {

    favorites = favorites.filter(function(item) {

        return String(item) !== String(id);

    });

    localStorage.setItem(
        "petalFavorites",
        JSON.stringify(favorites)
    );

    displayFavorites();

    updateCounts();

    applyFilters();

}


/* Display Cart */

function displayCart() {

    cartGrid.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {

        emptyCart.style.display = "block";

    } else {

        emptyCart.style.display = "none";

    }

    for (let i = 0; i < cart.length; i++) {

        const item = cart[i];

        const product = findProduct(item.id);

        if (!product) {

            continue;

        }

        const quantity = Number(item.quantity) || 1;

        const price = Number(product.price) || 0;

        total += price * quantity;

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <img
                src="${escapeHTML(product.image || "")}"
                alt=""
            >

            <div class="cart-item-details">

                <h4>${escapeHTML(product.name)}</h4>

                <p>${formatPrice(price)}</p>

                <div class="quantity-controls">

                    <button
                        class="decrease-btn"
                        data-id="${escapeHTML(product.id)}"
                    >
                        -
                    </button>

                    <span>${quantity}</span>

                    <button
                        class="increase-btn"
                        data-id="${escapeHTML(product.id)}"
                    >
                        +
                    </button>

                </div>

            </div>

            <button
                class="remove-btn"
                data-id="${escapeHTML(product.id)}"
            >
                ×
            </button>
        `;

        cartGrid.appendChild(cartItem);

    }

    cartTotal.textContent = "Total: " + formatPrice(total);

}


/* Increase Quantity */

function increaseQuantity(id) {

    const item = cart.find(function(product) {

        return String(product.id) === String(id);

    });

    if (item) {

        item.quantity++;

    }

    saveCart();

}


/* Decrease Quantity */

function decreaseQuantity(id) {

    const item = cart.find(function(product) {

        return String(product.id) === String(id);

    });

    if (item) {

        item.quantity--;

        if (item.quantity <= 0) {

            removeFromCart(id);

            return;

        }

    }

    saveCart();

}


/* Remove Cart Item */

function removeFromCart(id) {

    cart = cart.filter(function(item) {

        return String(item.id) !== String(id);

    });

    saveCart();

}


/* Save Cart */

function saveCart() {

    localStorage.setItem("petalCart", JSON.stringify(cart));

    displayCart();

    updateCounts();

}


/* Update Counts */

function updateCounts() {

    let totalQuantity = 0;

    for (let i = 0; i < cart.length; i++) {

        totalQuantity += Number(cart[i].quantity) || 0;

    }

    cartCount.textContent = totalQuantity;

    favoritesCount.textContent = favorites.length;

}


/* Open and Close Panels */

favoritesBtn.addEventListener("click", function() {

    favoritesOverlay.classList.add("active");

});

closeFavorites.addEventListener("click", function() {

    favoritesOverlay.classList.remove("active");

});

cartBtn.addEventListener("click", function() {

    cartOverlay.classList.add("active");

});

closeCart.addEventListener("click", function() {

    cartOverlay.classList.remove("active");

});


/* Close Panels When Clicking Outside */

favoritesOverlay.addEventListener("click", function(event) {

    if (event.target === favoritesOverlay) {

        favoritesOverlay.classList.remove("active");

    }

});

cartOverlay.addEventListener("click", function(event) {

    if (event.target === cartOverlay) {

        cartOverlay.classList.remove("active");

    }

});


/* Product Buttons */

productGrid.addEventListener("click", function(event) {

    const id = event.target.dataset.id;

    if (!id) {

        return;

    }

    if (event.target.classList.contains("add-to-cart-btn")) {

        addToCart(id);

    }

    else if (event.target.classList.contains("favorite-btn")) {

        toggleFavorite(id);

    }

});


/* Favorites Buttons */

favoritesGrid.addEventListener("click", function(event) {

    if (event.target.classList.contains("remove-btn")) {

        removeFavorite(event.target.dataset.id);

    }

});


/* Cart Buttons */

cartGrid.addEventListener("click", function(event) {

    const id = event.target.dataset.id;

    if (!id) {

        return;

    }

    if (event.target.classList.contains("increase-btn")) {

        increaseQuantity(id);

    }

    else if (event.target.classList.contains("decrease-btn")) {

        decreaseQuantity(id);

    }

    else if (event.target.classList.contains("remove-btn")) {

        removeFromCart(id);

    }

});


/* Checkout Demo */

checkoutBtn.addEventListener("click", function() {

    if (cart.length === 0) {

        alert("Your shopping bag is empty!");

    } else {

        alert("Thank you for shopping with Petal & Thread! ♡");

    }

});


/* CUSTOMER REVIEWS */


/* Review HTML Elements */

const reviewForm = document.getElementById("reviewForm");

const reviewName = document.getElementById("reviewName");

const reviewRating = document.getElementById("reviewRating");

const reviewMessage = document.getElementById("reviewMessage");

const reviewMessageStatus =
    document.getElementById("reviewMessageStatus");

const reviewsContainer =
    document.getElementById("reviewsContainer");

const averageRating =
    document.getElementById("averageRating");

const averageStars =
    document.getElementById("averageStars");

const totalReviews =
    document.getElementById("totalReviews");


/* Sample Reviews */

const sampleReviews = [

    {
        name: "Ayesha",
        rating: 5,
        message: "Absolutely loved my crochet flowers! The packaging was so pretty and everything was made with care.",
        date: "12 December 2026"
    },

    {
        name: "Maham",
        rating: 5,
        message: "Such a cute collection! My handbag is beautiful and the quality is amazing.",
        date: "10 December 2026"
    },

    {
        name: "Sara",
        rating: 4,
        message: "Beautiful handmade products. I really love the little details and the vintage aesthetic.",
        date: "8 December 2026"
    }

];


/* Load Reviews */

let reviews = JSON.parse(localStorage.getItem("petalReviews"));

if (reviews === null) {

    reviews = sampleReviews;

    localStorage.setItem(
        "petalReviews",
        JSON.stringify(reviews)
    );

}


/* Display Reviews */

function displayReviews() {

    reviewsContainer.innerHTML = "";

    if (reviews.length === 0) {

        reviewsContainer.innerHTML =
            "<p class='empty-message'>Be the first to share your experience ♡</p>";

        updateAverageRating();

        return;

    }

    for (let i = reviews.length - 1; i >= 0; i--) {

        const review = reviews[i];

        const rating = Number(review.rating) || 0;

        const stars =
            "★".repeat(rating) + "☆".repeat(5 - rating);

        const reviewCard = document.createElement("div");

        reviewCard.className = "review-card";

        reviewCard.innerHTML = `
            <div class="review-stars">${stars}</div>

            <p>${escapeHTML(review.message)}</p>

            <div class="review-author">
                ${escapeHTML(review.name)}
            </div>

            <div class="review-date">
                ${escapeHTML(review.date)}
            </div>
        `;

        reviewsContainer.appendChild(reviewCard);

    }

    updateAverageRating();

}


/* Calculate Average Rating */

function updateAverageRating() {

    if (reviews.length === 0) {

        averageRating.textContent = "0.0";

        averageStars.textContent = "☆☆☆☆☆";

        totalReviews.textContent = "No reviews yet";

        return;

    }

    let total = 0;

    for (let i = 0; i < reviews.length; i++) {

        total += Number(reviews[i].rating) || 0;

    }

    const average = total / reviews.length;

    averageRating.textContent = average.toFixed(1);

    const roundedAverage = Math.round(average);

    averageStars.textContent =
        "★".repeat(roundedAverage) +
        "☆".repeat(5 - roundedAverage);

    totalReviews.textContent =
        reviews.length +
        (reviews.length === 1 ? " Review" : " Reviews");

}


/* Submit Review */

reviewForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = reviewName.value.trim();

    const rating = Number(reviewRating.value);

    const message = reviewMessage.value.trim();

    if (
        name === "" ||
        message === "" ||
        rating < 1 ||
        rating > 5
    ) {

        reviewMessageStatus.textContent =
            "Please complete all review fields.";

        return;

    }

    const newReview = {

        name: name,

        rating: rating,

        message: message,

        date: new Date().toLocaleDateString()

    };

    reviews.push(newReview);

    localStorage.setItem(
        "petalReviews",
        JSON.stringify(reviews)
    );

    displayReviews();

    reviewForm.reset();

    reviewMessageStatus.textContent =
        "Thank you! Your review has been added ♡";

});


/* Start Website */

loadProducts();

displayReviews();

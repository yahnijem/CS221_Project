
// gets the saved cart and wishlist or makes empty ones
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

let currentCategory = "All";


// gets the different sections from the html
const productGrid = document.getElementById("product-grid");
const wishlistItems = document.getElementById("wishlist-items");
const cartItems = document.getElementById("cart-items");
const search = document.getElementById("search");
const checkoutForm = document.getElementById("checkout-form");


// saves the cart and wishlist
function saveData(){
    localStorage.setItem("cart", JSON.stringify(cart));
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
}


// finds a product using its id
function getProduct(id){
    for (let i = 0; i < products.length; i++) {
        if (products[i].id === id) {
            return products[i];
        }
    }
}


// updates the numbers in the navigation bar
function updateCounts(){
    let count = 0;

    for (let i = 0; i < cart.length; i++) {
        count += cart[i].quantity;
    }

    document.getElementById("cart-count").textContent = count;
    document.getElementById("wishlist-count").textContent = wishlist.length;
}


// makes a card for each product
function displayProducts(){

    if (productGrid === null) {
        return;
    }

    productGrid.innerHTML = "";

    let searchText = search.value.toLowerCase();

    for (let i = 0; i < products.length; i++) {

        let product = products[i];

        // checks the category and what the user searched
        if ((currentCategory === "All" || product.category === currentCategory) &&
            product.name.toLowerCase().includes(searchText)) {

            let heart = "♡";
            let active = "";

            // checks if the product is already saved
            if (wishlist.includes(product.id)) {
                heart = "♥";
                active = "active";
            }

            productGrid.innerHTML += `
                <div class="product-card">

                    <img src="${product.image}" alt="${product.name}">

                    <button class="wishlist-button ${active}"
                        onclick="toggleWishlist(${product.id})"
                        aria-label="Save ${product.name}">${heart}</button>

                    <h3>${product.name}</h3>

                    <p class="product-category">${product.category}</p>

                    <p>${product.description}</p>

                    <p class="price">$${product.price.toFixed(2)}</p>

                    <button class="button" onclick="addToCart(${product.id})">
                        Add to Cart
                    </button>

                </div>
            `;
        }
    }

    // if there are no matching products
    if (productGrid.innerHTML === ""){
        productGrid.innerHTML = `
            <p class="empty-message">No products found.</p>
        `;
    }
}

// search bar
if (search !== null) {
    search.addEventListener("input", function() {
        displayProducts();
    });
}


// gets all of the category buttons
const filterButtons = document.querySelectorAll(".filter-button");


// changes the products depending on the button clicked
for (let i = 0; i < filterButtons.length; i++) {

    filterButtons[i].addEventListener("click", function() {

        currentCategory = filterButtons[i].dataset.category;

        // removes the active color from the other buttons
        for (let j = 0; j < filterButtons.length; j++) {
            filterButtons[j].classList.remove("active");
        }

        // highlights the button that was clicked
        filterButtons[i].classList.add("active");

        displayProducts();
    });
}

// Adds  product to the shopping cart
function addToCart(id) {
    let existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    saveData();
    updateCounts();

    alert("Product added to cart!");
}


// adds or removes a product from the wishlist
function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
    } else {
        wishlist.push(id);
    }

    saveData();
    updateCounts();
    displayProducts();
}


//displays the shopping cart
function displayCart() {
    if (cartItems === null) {
        return;
    }

    cartItems.innerHTML = "";

    let subtotal = 0;

    if (cart.length === 0) {
        cartItems.innerHTML =
            '<p class="empty-message">Your cart is empty.</p>';
    }

    for (let i = 0; i < cart.length; i++) {
        let item = cart[i];
        let product = getProduct(item.id);

        if (!product) continue;

        let itemTotal = product.price * item.quantity;
        subtotal += itemTotal;

        cartItems.innerHTML += `
            <div class="cart-item">
                <img src="${product.image}" alt="${product.name}">

                <div class="cart-info">
                    <h3>${product.name}</h3>
                    <p>$${product.price.toFixed(2)}</p>

                    <div class="quantity-controls">
                        <button onclick="changeQuantity(${product.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="changeQuantity(${product.id}, 1)">+</button>
                    </div>

                    <p>Item total: $${itemTotal.toFixed(2)}</p>

                    <button class="remove-button"
                        onclick="removeFromCart(${product.id})">
                        Remove
                    </button>
                </div>
            </div>
        `;
    }

    let subtotalElement = document.getElementById("subtotal");
    let totalElement = document.getElementById("cart-total");

    if (subtotalElement) {
        subtotalElement.textContent = subtotal.toFixed(2);
    }

    if (totalElement) {
        totalElement.textContent = subtotal.toFixed(2);
    }
}


// changes the quantity of a cart item
function changeQuantity(id, amount) {
    let item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeFromCart(id);
        return;
    }

    saveData();
    updateCounts();
    displayCart();
}


// removes a product from the cart
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);

    saveData();
    updateCounts();
    displayCart();
}


// displays the saved wishlist products
function displayWishlist() {
    if (wishlistItems === null) {
        return;
    }

    wishlistItems.innerHTML = "";

    if (wishlist.length === 0) {
        wishlistItems.innerHTML =
            '<p class="empty-message">Your wishlist is empty.</p>';
        return;
    }

    for (let i = 0; i < wishlist.length; i++) {
        let product = getProduct(wishlist[i]);

        if (!product) continue;

        wishlistItems.innerHTML += `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}">

                <h3>${product.name}</h3>

                <p class="product-category">${product.category}</p>

                <p>${product.description}</p>

                <p class="price">$${product.price.toFixed(2)}</p>

                <button class="button"
                    onclick="addToCart(${product.id})">
                    Add to Cart
                </button>

                <button class="remove-button"
                    onclick="toggleWishlist(${product.id})">
                    Remove from Wishlist
                </button>
            </div>
        `;
    }
}




// displays the order summary on the checkout page
function displayCheckout() {
    let checkoutItems = document.getElementById("checkout-items");

    if (checkoutItems === null) {
        return;
    }

    checkoutItems.innerHTML = "";

    let subtotal = 0;

    if (cart.length === 0) {
        checkoutItems.innerHTML =
            '<p class="empty-message">Your cart is empty.</p>';
    }

    for (let i = 0; i < cart.length; i++) {
        let item = cart[i];
        let product = getProduct(item.id);

        if (!product) continue;

        let itemTotal = product.price * item.quantity;
        subtotal += itemTotal;

        checkoutItems.innerHTML += `
            <div class="checkout-item">
                <p>${product.name} x ${item.quantity}</p>
                <p>$${itemTotal.toFixed(2)}</p>
            </div>
        `;
    }

    let subtotalElement = document.getElementById("checkout-subtotal");
    let totalElement = document.getElementById("checkout-total");

    if (subtotalElement) {
        subtotalElement.textContent = subtotal.toFixed(2);
    }

    if (totalElement) {
        totalElement.textContent = subtotal.toFixed(2);
    }
}


// creates confetti when an order is successfully placed
function showConfetti() {
    let confettiContainer = document.createElement("div");
    confettiContainer.className = "confetti-container";

    for (let i = 0; i < 100; i++) {
        let confetti = document.createElement("div");
        confetti.className = "confetti";
        confetti.style.left = Math.random() * 100 + "%";
        confetti.style.animationDelay = Math.random() * 2 + "s";
        confetti.style.animationDuration = (2 + Math.random() * 2) + "s";
        confettiContainer.appendChild(confetti);
    }

    document.body.appendChild(confettiContainer);

    setTimeout(function() {
        confettiContainer.remove();
    }, 5000);
}


// places the order
if (checkoutForm !== null) {
    checkoutForm.addEventListener("submit", function(event) {
        event.preventDefault();

        if (cart.length === 0) {
            document.getElementById("order-message").textContent =
                "Your cart is empty. Please add items before placing an order.";
            return;
        }

        let orderMessage = document.getElementById("order-message");

        orderMessage.textContent = "Order Successfully Placed!";
        orderMessage.classList.add("order-success");

        checkoutForm.style.display = "none";

        // clears the cart after the order is placed
        cart = [];
        saveData();
        updateCounts();

        showConfetti();
    });
}


//displays the items when each page loads
displayProducts();
displayCart();
displayWishlist();
displayCheckout();
updateCounts();



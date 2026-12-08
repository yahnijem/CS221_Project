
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


// adds a product to the cart
function addToCart(id) {

    let found = false;

    // checks if the product is already in the cart
    for (let i = 0; i < cart.length; i++) {

        if (cart[i].id === id) {
            cart[i].quantity++;
            found = true;
            break;
        }
    }

    // if its not already there then add it
    if (found === false) {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    saveData();
    updateCounts();
    displayCart();

    showNotification("Item added to cart!");
}


// removes a product from the cart
function removeFromCart(id) {

    for (let i = 0; i < cart.length; i++) {

        if (cart[i].id === id) {
            cart.splice(i, 1);
            break;
        }
    }

    saveData();
    updateCounts();
    displayCart();

    showNotification("Item removed from cart.");
}


// increases or decreases the quantity
function changeQuantity(id, amount) {

    for (let i = 0; i < cart.length; i++) {

        if (cart[i].id === id) {

            cart[i].quantity += amount;

            // removes the item if the quantity reaches 0
            if (cart[i].quantity <= 0) {
                cart.splice(i, 1);
            }

            break;
        }
    }

    saveData();
    updateCounts();
    displayCart();
}

// calculates the total price of the cart
function calculateTotal() {

    let total = 0;

    for (let i = 0; i < cart.length; i++) {

        let product = getProduct(cart[i].id);

        total += product.price * cart[i].quantity;
    }

    return total;
}


// displays everything in the shopping cart
function displayCart() {

    if (cartItems === null) {
        return;
    }

    cartItems.innerHTML = "";

    // message if there is nothing in the cart
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <p class="empty-message">Keep shopping and add to the cart!</p>
        `;
    }

    for (let i = 0; i < cart.length; i++) {

        let product = getProduct(cart[i].id);

        cartItems.innerHTML += `
            <div class="cart-item">

                <img src="${product.image}" alt="${product.name}">

                <div class="cart-info">

                    <h3>${product.name}</h3>

                    <p>$${product.price.toFixed(2)}</p>

                    <div class="quantity-controls">

                        <button onclick="changeQuantity(${product.id}, -1)">-</button>

                        <span>${cart[i].quantity}</span>

                        <button onclick="changeQuantity(${product.id}, 1)">+</button>

                    </div>

                    <button class="remove-button"
                        onclick="removeFromCart(${product.id})">
                        Remove
                    </button>

                </div>

                <p class="price">
                    $${(product.price * cart[i].quantity).toFixed(2)}
                </p>

            </div>
        `;
    }

    // updates the prices
    let total = calculateTotal();

    document.getElementById("subtotal").textContent = total.toFixed(2);
    document.getElementById("cart-total").textContent = total.toFixed(2);
}


// stops the user from checking out with an empty cart
const checkoutButton = document.getElementById("checkout-button");

if (checkoutButton !== null) {

    checkoutButton.addEventListener("click", function(event) {

        if (cart.length === 0) {
            event.preventDefault();
            showNotification("Keep shopping and add to the cart!");
        }
    });
}

// adds or removes something from the wishlist
function toggleWishlist(id) {

    let position = wishlist.indexOf(id);

    // if the item is not already saved
    if (position === -1) {

        wishlist.push(id);

        showNotification("Item added to wishlist!");

    } else {

        wishlist.splice(position, 1);

        showNotification("Item removed from wishlist.");
    }

    saveData();
    updateCounts();
    displayProducts();
    displayWishlist();
}


// displays the saved products on the wishlist page
function displayWishlist() {

    if (wishlistItems === null) {
        return;
    }

    wishlistItems.innerHTML = "";

    if (wishlist.length === 0) {
        wishlistItems.innerHTML = `
            <p class="empty-message">Your wishlist is empty. Save your favorite products!</p>
        `;
    }

    for (let i = 0; i < wishlist.length; i++) {

        let product = getProduct(wishlist[i]);

        wishlistItems.innerHTML += `
            <div class="product-card">

                <img src="${product.image}" alt="${product.name}">

                <button class="wishlist-button active"
                    onclick="toggleWishlist(${product.id})"
                    aria-label="Remove ${product.name} from wishlist">♥</button>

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


// displays the items on the checkout page
function displayCheckout() {

    if (checkoutForm === null) {
        return;
    }

    let checkoutItems = document.getElementById("checkout-items");

    checkoutItems.innerHTML = "";

    if (cart.length === 0) {
        checkoutItems.innerHTML = "<p>Your cart is empty.</p>";
    }

    for (let i = 0; i < cart.length; i++) {

        let product = getProduct(cart[i].id);

        checkoutItems.innerHTML += `
            <p>
                ${product.name} x ${cart[i].quantity}
                - $${(product.price * cart[i].quantity).toFixed(2)}
            </p>
        `;
    }

    document.getElementById("checkout-total").textContent =
        calculateTotal().toFixed(2);
}


// when the user places their order
if (checkoutForm !== null) {

    checkoutForm.addEventListener("submit", function(event) {

        // stops the page from refreshing
        event.preventDefault();

        if (cart.length === 0) {
            showNotification("Your cart is empty!");
            return;
        }

        let name = document.getElementById("name").value;

        // displays the confirmation message
        document.getElementById("order-message").textContent =
            "Thank you, " + name + "! Your order has been successfully placed.";

        // clears the cart after ordering
        cart = [];

        saveData();
        updateCounts();
        displayCheckout();

        checkoutForm.reset();

        // hides the form and order summary
        document.querySelector(".checkout-layout").style.display = "none";
    });
}


// small message that pops up when the user does something
function showNotification(message) {

    // removes the old message if there is one
    let oldNotification = document.querySelector(".notification");

    if (oldNotification !== null) {
        oldNotification.remove();
    }

    let notification = document.createElement("div");

    notification.className = "notification";
    notification.textContent = message;
    notification.setAttribute("role", "status");

    document.body.appendChild(notification);

    // removes the message after 2 seconds
    setTimeout(function() {
        notification.remove();
    }, 2000);
}

// runs everything when the page opens
updateCounts();
displayProducts();
displayCart();
displayWishlist();
displayCheckout();


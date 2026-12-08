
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

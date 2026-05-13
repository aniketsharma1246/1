/**
 * RedStore Shared JavaScript
 * Handles Cart Persistence, Toast Notifications, and UI updates
 */

// --- UTILITIES ---

function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
}

function updateCartBadge() {
    const cart = getCart();
    const countElements = document.querySelectorAll('#cart-count');
    countElements.forEach(el => {
        el.innerText = cart.length;
    });
}

// --- TOAST NOTIFICATION ---

const toast = document.createElement('div');
toast.className = 'toast';
toast.innerHTML = '<i class="fa fa-check-circle"></i> <span id="toast-msg">Item added to cart!</span>';
document.body.appendChild(toast);

function showToast(message) {
    const msgSpan = document.getElementById('toast-msg');
    msgSpan.innerText = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// --- EVENT LISTENERS ---

// Global click listener for "Add to Cart" buttons
document.addEventListener('click', (e) => {
    if (e.target && e.target.classList.contains('add-to-cart-btn')) {
        const productCard = e.target.closest('.col-4');
        if (productCard) {
            const name = productCard.querySelector('h4').innerText;
            const priceText = productCard.querySelector('p').innerText;
            const img = productCard.querySelector('img').src;
            
            const product = {
                id: Date.now(),
                name: name,
                price: priceText,
                img: img,
                quantity: 1
            };
            
            const cart = getCart();
            cart.push(product);
            saveCart(cart);
            
            showToast(`${name} added to cart!`);
        }
    }
});

// Single product page "Add to Cart"
const detailBtn = document.querySelector('.single-product .btn');
if (detailBtn && detailBtn.innerText.toUpperCase().includes('ADD TO CART')) {
    detailBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const name = document.querySelector('.single-product h1').innerText;
        const price = document.querySelector('.single-product h4').innerText;
        const img = document.querySelector('#ProductImg').src;
        const quantity = document.querySelector('.single-product input').value;
        
        const product = {
            id: Date.now(),
            name: name,
            price: price,
            img: img,
            quantity: parseInt(quantity)
        };
        
        const cart = getCart();
        cart.push(product);
        saveCart(cart);
        
        showToast(`${name} added to cart!`);
    });
}

// --- CART PAGE RENDERING ---

function renderCart() {
    const cartTable = document.querySelector('.cart-page table');
    if (!cartTable) return;

    const cart = getCart();
    
    // Keep the header row
    const header = cartTable.rows[0].outerHTML;
    let rowsHtml = header;
    
    let subtotal = 0;

    cart.forEach((item, index) => {
        const price = parseFloat(item.price.replace(/[₹,]/g, ''));
        const itemTotal = price * item.quantity;
        subtotal += itemTotal;

        rowsHtml += `
        <tr>
            <td>
                <div class="cart-info">
                    <img src="${item.img}">
                    <div>
                        <p>${item.name}</p>
                        <small>Price: ${item.price}</small>
                        <br>
                        <a href="#" onclick="removeFromCart(${index})">Remove</a>
                    </div>
                </div>
            </td>
            <td><input type="number" value="${item.quantity}" onchange="updateQuantity(${index}, this.value)"></td>
            <td>₹${itemTotal.toLocaleString()}</td>
        </tr>`;
    });

    cartTable.innerHTML = rowsHtml;

    // Update Totals
    const tax = subtotal * 0.18; // 18% GST
    const total = subtotal + tax;

    const totalTable = document.querySelector('.total-price table');
    if (totalTable) {
        totalTable.innerHTML = `
            <tr>
                <td>Subtotal</td>
                <td>₹${subtotal.toLocaleString()}</td>
            </tr>
            <tr>
                <td>Tax (18% GST)</td>
                <td>₹${tax.toLocaleString()}</td>
            </tr>
            <tr>
                <td>Total</td>
                <td>₹${total.toLocaleString()}</td>
            </tr>`;
    }
}

window.removeFromCart = function(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
};

window.updateQuantity = function(index, qty) {
    const cart = getCart();
    let newQty = parseInt(qty);
    if (isNaN(newQty) || newQty < 1) newQty = 1; // Prevent zero or negative
    cart[index].quantity = newQty;
    saveCart(cart);
    renderCart();
};

window.processCheckout = function() {
    const cart = getCart();
    if (cart.length === 0) {
        showToast("Your cart is empty!");
        return;
    }
    
    // Redirect to checkout page
    window.location.href = 'checkout.html';
};

// Initial calls
updateCartBadge();
if (document.querySelector('.cart-page')) {
    renderCart();
}

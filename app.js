// State management
let cart = [];

// DOM Elements
const navbar = document.getElementById('navbar');
const menuMobileToggle = document.getElementById('menu-mobile-toggle');
const mobileNav = document.getElementById('mobile-nav');
const cartToggleBtn = document.getElementById('cart-toggle-btn');
const cartCloseBtn = document.getElementById('cart-close-btn');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartCount = document.getElementById('cart-count');
const cartSubtotalPrice = document.getElementById('cart-subtotal-price');
const selectedItemsSummary = document.getElementById('selected-items-summary');
const orderTotalPrice = document.getElementById('order-total-price');
const formTotalWrapper = document.getElementById('form-total-wrapper');
const submitOrderBtn = document.getElementById('submit-order-btn');
const orderForm = document.getElementById('order-form');

// 1. Navigation & Mobile Menu Toggle
menuMobileToggle.addEventListener('click', () => {
    mobileNav.classList.toggle('open');
    const icon = menuMobileToggle.querySelector('i');
    if (mobileNav.classList.contains('open')) {
        icon.className = 'fa-solid fa-xmark';
    } else {
        icon.className = 'fa-solid fa-bars';
    }
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuMobileToggle.querySelector('i').className = 'fa-solid fa-bars';
    });
});

// Scroll Effects (Navbar Change Color & Active Navigation Links)
window.addEventListener('scroll', () => {
    // Navbar background change
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    // Scroll reveal triggers
    revealOnScroll();
});

// 2. Shopping Cart Operations
function openCart() {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('show');
}

function closeCart() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('show');
}

cartToggleBtn.addEventListener('click', openCart);
cartCloseBtn.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Add items to cart
document.querySelectorAll('.add-to-cart-btn').forEach(button => {
    button.addEventListener('click', (e) => {
        const id = button.getAttribute('data-id');
        const name = button.getAttribute('data-name');
        const price = parseFloat(button.getAttribute('data-price'));
        
        addToCart(id, name, price);
        
        // Visual feedback on button
        const originalHTML = button.innerHTML;
        button.innerHTML = '<i class="fa-solid fa-check"></i> Agregado';
        button.style.backgroundColor = 'var(--primary)';
        button.style.color = 'var(--text-dark)';
        
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.style.backgroundColor = '';
            button.style.color = '';
        }, 1200);
    });
});

function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id, name, price, quantity: 1 });
    }
    updateCartUI();
}

function updateCartUI() {
    // Cart Count Badge
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalCount;

    // Render Items
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-message" style="text-align: center; color: var(--text-secondary); margin-top: 40px;">Tu cesta está vacía</p>';
    } else {
        cart.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            itemElement.innerHTML = `
                <div class="cart-item-info">
                    <span class="cart-item-name">${item.name}</span>
                    <span class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                <div class="cart-item-qty-controls">
                    <span class="qty-btn minus-btn" data-id="${item.id}"><i class="fa-solid fa-minus"></i></span>
                    <span class="qty-val">${item.quantity}</span>
                    <span class="qty-btn plus-btn" data-id="${item.id}"><i class="fa-solid fa-plus"></i></span>
                </div>
            `;
            cartItemsContainer.appendChild(itemElement);
        });

        // Add Listeners for qty controls
        cartItemsContainer.querySelectorAll('.minus-btn').forEach(btn => {
            btn.addEventListener('click', () => changeQuantity(btn.getAttribute('data-id'), -1));
        });
        cartItemsContainer.querySelectorAll('.plus-btn').forEach(btn => {
            btn.addEventListener('click', () => changeQuantity(btn.getAttribute('data-id'), 1));
        });
    }

    // Update Subtotal
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartSubtotalPrice.textContent = `$${subtotal.toFixed(2)}`;

    // Update Checkout Form Summary
    updateCheckoutFormSummary(subtotal);
}

function changeQuantity(id, amount) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += amount;
        if (item.quantity <= 0) {
            cart = cart.filter(item => item.id !== id);
        }
        updateCartUI();
    }
}

// 3. Checkout Form Update
function updateCheckoutFormSummary(subtotal) {
    if (cart.length === 0) {
        selectedItemsSummary.innerHTML = 'Tu cesta está vacía. Añade postres del catálogo.';
        formTotalWrapper.style.display = 'none';
        submitOrderBtn.disabled = true;
    } else {
        let summaryHTML = '';
        cart.forEach(item => {
            summaryHTML += `
                <div class="checkout-item-row">
                    <span>${item.name} x ${item.quantity}</span>
                    <span>$${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `;
        });
        selectedItemsSummary.innerHTML = summaryHTML;
        orderTotalPrice.textContent = `$${subtotal.toFixed(2)}`;
        formTotalWrapper.style.display = 'flex';
        submitOrderBtn.disabled = false;
    }
}

// Close checkout panel on direct form anchor click
document.getElementById('cart-checkout-btn').addEventListener('click', () => {
    closeCart();
});

// 4. Submit Order (WhatsApp Integration)
orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('order-name').value;
    const phone = document.getElementById('order-phone').value;
    const address = document.getElementById('order-address').value;
    
    // Construct message
    let message = `¡Hola Melao! Quisiera realizar un pedido:\n\n`;
    message += `👤 *Cliente:* ${name}\n`;
    message += `📞 *Teléfono:* ${phone}\n`;
    message += `📍 *Dirección de Entrega:* ${address}\n\n`;
    message += `*Detalle del Pedido:*\n`;
    
    cart.forEach(item => {
        message += `• ${item.name} x ${item.quantity} ($${(item.price * item.quantity).toFixed(2)})\n`;
    });
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    message += `\n💵 *Total a Pagar al recibir:* $${subtotal.toFixed(2)}\n\n`;
    message += `Quedo a la espera de la confirmación. ¡Muchas gracias!`;
    
    // Send to WhatsApp API (+17379775660)
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/17379775660?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
});

// 5. Scroll Animations Trigger (Scroll Reveal)
function revealOnScroll() {
    const reveals = document.querySelectorAll('.reveal-left, .reveal-right, .reveal-up');
    
    reveals.forEach(element => {
        const windowHeight = window.innerHeight;
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150; // Trigger when 150px of element is visible
        
        if (elementTop < windowHeight - elementVisible) {
            element.classList.add('active');
        }
    });
}

// Initial Call
revealOnScroll();
updateCartUI();

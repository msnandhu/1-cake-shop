// script.js

document.addEventListener('DOMContentLoaded', () => {
    console.log('1+ Cake Shop Website Loaded');

    // 1. Auth Check
    try {
        checkHeaderAuth();
    } catch (err) {
        console.error("Auth Check Failed:", err);
    }

    // 2. Initialize App Features
    initMobileMenu();
    initStickyHeader();

    // 3. Cart & Checkout Initialization
    try {
        updateCartUI();
        setupCartModal();
    } catch (err) {
        console.error("Cart Init Failed:", err);
    }

    // 4. Page-Specific Logic
    initIndexMenu();
    initCustomCakeForm();
    initIndexMenu();
    initCustomCakeForm();
    initGalleryLightbox();
    initOffers();
    initScrollAnimations();
});

function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
}

// --- Feature Initialization Functions ---

function initMobileMenu() {
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.main-nav');
    const overlay = document.querySelector('.mobile-menu-overlay');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            nav.classList.toggle('active');
            menuToggle.classList.toggle('active');
            if (overlay) overlay.classList.toggle('active');

            if (nav.classList.contains('active')) {
                Object.assign(nav.style, {
                    display: 'flex', position: 'fixed', top: '70px', left: '0', right: '0',
                    backgroundColor: 'white', flexDirection: 'column', padding: '20px',
                    boxShadow: '0 10px 15px rgba(0,0,0,0.1)', zIndex: '999'
                });
            } else {
                nav.style.display = '';
            }
        });

        if (overlay) {
            overlay.addEventListener('click', () => {
                nav.classList.remove('active');
                menuToggle.classList.remove('active');
                overlay.classList.remove('active');
                nav.style.display = '';
            });
        }
    }
}

function initStickyHeader() {
    const header = document.querySelector('.site-header');
    if (header) {
        window.addEventListener('scroll', () => {
            header.style.boxShadow = window.scrollY > 50 ? '0 4px 10px rgba(0,0,0,0.1)' : '0 4px 6px rgba(0,0,0,0.05)';
        });
    }
}

function initIndexMenu() {
    const cakeGrid = document.getElementById('cake-grid');
    if (cakeGrid) {
        fetch('/api/products')
            .then(response => response.json())
            .then(json => {
                const cakes = json.data;
                cakeGrid.innerHTML = cakes.map(cake => `
                    <div class="cake-card">
                        <div class="cake-image">
                            <img src="${cake.image}" alt="${cake.name}" loading="lazy">
                        </div>
                        <div class="cake-details">
                            <div>
                                <h3 class="cake-name">${cake.name}</h3>
                                <div class="cake-price">₹${cake.price}</div>
                            </div>
                            <button class="btn btn-secondary" onclick="addToCart('${cake.name}', ${cake.price}, '${cake.image}')">Add to Cart</button>
                        </div>
                    </div>
                `).join('');
            })
            .catch(err => {
                console.error("Error fetching products:", err);
                cakeGrid.innerHTML = "<p>Error loading menu. Please start the server (npm start).</p>";
            });
    }
}

function initCustomCakeForm() {
    const customCakeForm = document.getElementById('cake-builder-form');
    if (!customCakeForm) return;

    console.log("Custom Cake Form Found");

    // Image Preview
    const fileInput = document.getElementById('reference-image');
    const previewContainer = document.getElementById('image-preview-container');
    const previewImage = document.getElementById('image-preview');

    if (fileInput && previewContainer && previewImage) {
        fileInput.addEventListener('change', function () {
            const file = this.files[0];
            if (file) {
                if (!file.type.startsWith('image/')) {
                    alert("Please upload a valid image file (JPG, PNG).");
                    this.value = '';
                    previewContainer.style.display = 'none';
                    return;
                }
                const reader = new FileReader();
                reader.onload = (e) => {
                    previewImage.src = e.target.result;
                    previewContainer.style.display = 'block';
                };
                reader.onerror = () => alert("Error reading file.");
                reader.readAsDataURL(file);
            } else {
                previewContainer.style.display = 'none';
                previewImage.src = '';
            }
        });
    }

    // Form Submit
    customCakeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(customCakeForm);
        const flavor = formData.get('flavor');
        const description = formData.get('description');
        const hasImage = fileInput && fileInput.files.length > 0 ? " (with Image)" : "";

        // Add minimal formatting to cart text
        const cartText = `Custom ${flavor} Cake${hasImage} - ${description.substring(0, 20)}${description.length > 20 ? '...' : ''}`;

        addToCart(cartText, 800, 'assets/images/cake-custom-1.jpg');
        customCakeForm.reset();
        if (previewContainer) previewContainer.style.display = 'none';
    });
}

function initGalleryLightbox() {
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.querySelector('.lightbox-close');

    if (lightbox && lightboxImg && lightboxClose) {
        document.querySelectorAll('.gallery-item img').forEach(img => {
            img.addEventListener('click', () => {
                lightbox.style.display = "block";
                lightboxImg.src = img.src;
            });
        });

        const closeBox = () => { lightbox.style.display = "none"; };
        lightboxClose.addEventListener('click', closeBox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeBox();
        });
    }
}

function initOffers() {
    const container = document.getElementById('offers-container');
    const section = document.getElementById('offers-section');
    if (!container || !section) return;

    fetch('/api/offers')
        .then(res => res.json())
        .then(json => {
            const offers = json.data;
            if (offers && offers.length > 0) {
                section.style.display = 'block';
                container.innerHTML = offers.map(offer => `
                    <div class="offer-card" style="min-width: 300px; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); transition: transform 0.3s ease;">
                        <img src="${offer.image_path}" alt="${offer.title}" style="width: 100%; height: 180px; object-fit: cover;">
                        <div style="padding: 20px; text-align: center;">
                            <h3 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 5px; color: var(--text-dark);">${offer.title}</h3>
                            <div style="font-size: 1.5rem; font-weight: 700; color: var(--primary-color); margin-bottom: 15px;">${offer.discount_percentage}% OFF</div>
                            <button onclick="applyOffer(${offer.id}, '${offer.title}', ${offer.discount_percentage})" class="btn btn-primary" style="width: 100%;">Apply Offer</button>
                        </div>
                    </div>
                `).join('');
            }
        })
        .catch(err => console.error("Error loading offers:", err));
}

window.applyOffer = function (id, title, discount) {
    localStorage.setItem('active_offer', JSON.stringify({ id, title, discount }));
    showToast(`Offer Applied: ${discount}% Off!`);
    updateCartUI();
    // If cart is open, refresh it
    if (document.getElementById('cart-modal').style.display === 'flex') {
        openCart();
    }
};


// --- Global Helper Functions ---

function checkHeaderAuth() {
    const user = JSON.parse(localStorage.getItem('customer_user'));
    const nav = document.querySelector('.main-nav ul');
    if (!nav) return;

    const existing = nav.querySelector('.auth-link-item');
    if (existing) existing.remove();

    const li = document.createElement('li');
    li.className = 'auth-link-item';

    if (user) {
        // Simple logout via inline JS for now to avoid dependency issues
        li.innerHTML = `<a href="#" onclick="localStorage.removeItem('customer_user'); window.location.reload();">Logout (${user.name.split(' ')[0]})</a>`;
    } else {
        li.innerHTML = `<a href="customer-login.html" style="color: var(--primary-color); font-weight: 700;">Login</a>`;
    }
    nav.appendChild(li);
}


// --- Cart & Checkout Logic ---

window.addToCart = function (itemName, price = 0, image = '') {
    const cart = JSON.parse(localStorage.getItem('shopping_cart')) || [];
    const existing = cart.find(item => item.name === itemName);

    if (!existing) {
        cart.push({ name: itemName, price: price || 500, image: image || 'https://placehold.co/100?text=Cake', quantity: 1 });
    } else {
        existing.quantity++;
    }

    localStorage.setItem('shopping_cart', JSON.stringify(cart));
    updateCartUI();
    showToast(`Added ${itemName} to Cart`);
};

window.updateCartUI = function () {
    const cart = JSON.parse(localStorage.getItem('shopping_cart')) || [];
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = totalCount;
        if (totalCount > 0) {
            cartCountElement.style.transform = 'scale(1.2)';
            setTimeout(() => cartCountElement.style.transform = 'scale(1)', 200);
        }
    }
}

window.setupCartModal = function () {
    if (!document.getElementById('cart-modal')) {
        const modalHTML = `
            <div id="cart-modal" class="cart-modal">
                <div class="cart-modal-content">
                    <div class="cart-header">
                        <h3>Your Cart</h3>
                        <button onclick="closeCart()" style="background:none; border:none; font-size: 1.5rem; cursor:pointer;">&times;</button>
                    </div>
                    <div id="cart-items-container" class="cart-items">
                        <p style="text-align:center; margin-top: 20px; color:#888;">Your cart is empty.</p>
                    </div>
                    <div class="cart-footer">
                        <div style="display:flex; justify-content:space-between; margin-bottom:15px; font-weight:600;">
                            <span>Total:</span>
                            <span id="cart-total-price">₹0</span>
                        </div>
                        <button onclick="processBuyNow()" class="btn btn-primary" style="width:100%;">Buy Now</button>
                    </div>
                </div>
            </div>
            <div id="toast" class="toast">Item added to cart</div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    const cartBtn = document.querySelector('.cart-btn');
    if (cartBtn) {
        cartBtn.setAttribute('href', 'javascript:void(0)');
        cartBtn.onclick = openCart;
    }

    // Use named function for event listener to avoid duplicates if re-run (though DOMContentLoaded runs once)
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('cart-modal');
        if (e.target === modal) closeCart();
    });
}

window.openCart = function () {
    const modal = document.getElementById('cart-modal');
    if (!modal) return;

    const cart = JSON.parse(localStorage.getItem('shopping_cart')) || [];
    const container = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total-price');

    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; margin-top: 20px; color:#888;">Your cart is empty.</p>';
        totalEl.textContent = '₹0';
    } else {
        container.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="Cake">
                <div style="flex:1;">
                    <div style="font-weight:500;">${item.name}</div>
                    <div style="font-size:0.9rem; color:#666;">₹${item.price} x ${item.quantity}</div>
                </div>
                <button onclick="removeFromCart('${item.name}')" style="background:none; border:none; color:red; cursor:pointer;">&times;</button>
            </div>
        `).join('');


        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        let discountHtml = '';
        let finalTotal = subtotal;

        const activeOffer = JSON.parse(localStorage.getItem('active_offer'));
        if (activeOffer) {
            const discountAmount = (subtotal * activeOffer.discount / 100);
            finalTotal = subtotal - discountAmount;
            discountHtml = `
                <div style="display:flex; justify-content:space-between; margin-bottom:5px; color: var(--success); font-weight: 500;">
                    <span>Discount (${activeOffer.title}):</span>
                    <span>-₹${Math.round(discountAmount)}</span>
                </div>
                <div style="text-align: right; font-size: 0.8rem; margin-bottom: 15px;">
                    <a href="#" onclick="removeOffer()" style="color: var(--danger); text-decoration: underline;">Remove Offer</a>
                </div>
            `;
        }

        totalEl.innerHTML = `
            ${activeOffer ? `<div style="display:flex; justify-content:space-between; margin-bottom:5px; color:#666; font-size:0.9rem;"><span>Subtotal:</span><span>₹${subtotal}</span></div>` : ''}
            ${discountHtml}
            <div style="font-size: 1.25rem;">₹${Math.round(finalTotal)}</div>
        `;
    }

    modal.style.display = 'flex';
}

window.removeOffer = function () {
    localStorage.removeItem('active_offer');
    openCart();
    showToast("Offer Removed");
};

window.closeCart = function () {
    const modal = document.getElementById('cart-modal');
    if (modal) modal.style.display = 'none';
}

window.removeFromCart = function (name) {
    let cart = JSON.parse(localStorage.getItem('shopping_cart')) || [];
    cart = cart.filter(item => item.name !== name);
    localStorage.setItem('shopping_cart', JSON.stringify(cart));
    updateCartUI();
    openCart();
}

function showToast(message) {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.textContent = message;
        toast.className = "toast show";
        setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 3000);
    }
}

// Checkout Flow
window.processBuyNow = function () {
    const cart = JSON.parse(localStorage.getItem('shopping_cart')) || [];
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const user = JSON.parse(localStorage.getItem('customer_user'));
    if (!user) {
        if (confirm('Please login to complete your purchase. Redirect to login?')) {
            window.location.href = 'customer-login.html';
        }
        return;
    }

    closeCart();
    showOTPModal();
}

window.showOTPModal = function () {
    if (document.getElementById('order-otp-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'order-otp-modal';
    Object.assign(modal.style, {
        position: 'fixed', top: '0', left: '0', width: '100%', height: '100%',
        backgroundColor: 'rgba(0,0,0,0.5)', zIndex: '1200', display: 'flex',
        justifyContent: 'center', alignItems: 'center'
    });

    modal.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: 12px; width: 90%; max-width: 400px; text-align: center;">
            <h3 style="margin-bottom: 10px;">Authentication Verification</h3>
            <p style="color: #666; margin-bottom: 20px;">Please enter the OTP sent to your registered number.</p>
            <input type="text" id="order-otp-input" placeholder="1234" maxlength="4" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 10px; font-size: 1.2rem; text-align: center; letter-spacing: 5px;">
            <small style="display: block; margin-bottom: 20px; color: #999;">Test OTP: 1234</small>
            <div style="display: flex; gap: 10px;">
                <button onclick="document.getElementById('order-otp-modal').remove()" class="btn" style="flex: 1; border: 1px solid #ddd; background: #fff;">Cancel</button>
                <button onclick="verifyOrderOTP()" class="btn btn-primary" style="flex: 1;">Verify</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

window.verifyOrderOTP = function () {
    const otp = document.getElementById('order-otp-input').value;
    if (otp === '1234') {
        document.getElementById('order-otp-modal').remove();
        window.location.href = 'payment.html';
    } else {
        alert('Invalid OTP. Please try again.');
    }
}

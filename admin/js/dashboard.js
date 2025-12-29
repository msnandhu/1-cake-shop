/**
 * Dashboard Logic
 * Handles Rendering of KPIs, Charts, and Tables
 */

document.addEventListener('DOMContentLoaded', async () => {
    // Check Auth first
    if (typeof Auth !== 'undefined') Auth.checkAuth();

    // Navigation and Sidebar - Setup FIRST so it works even if data fails
    setupNavigation();
    setupSidebarToggle();

    try {
        // Initialize Data
        const stats = await MockData.getStats();
        const orders = await MockData.getOrders();

        // Render KPIs
        renderKPIs(stats);

        // Render Charts
        renderCharts();

        // Render Recent Orders
        renderRecentOrders(orders);

        // Render initial data for other tabs
        await renderProducts();
    } catch (err) {
        console.error("Error initializing dashboard data:", err);
    }
});

function renderKPIs(stats) {
    document.getElementById('kpi-today-orders').textContent = stats.todayOrders;
    document.getElementById('kpi-today-revenue').textContent = `₹${stats.todayRevenue.toLocaleString()}`;
    document.getElementById('kpi-pending').textContent = stats.pendingOrders;
    document.getElementById('kpi-total-revenue').textContent = `₹${stats.monthlyRevenue.toLocaleString()}`;

    // Set Date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = new Date().toLocaleDateString('en-US', options);
}

function renderCharts() {
    const ctxSales = document.getElementById('salesChart');
    if (ctxSales) {
        new Chart(ctxSales.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Revenue (₹)',
                    data: [4200, 3800, 5100, 4800, 6500, 8900, 7200],
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    y: { grid: { color: '#475569' }, ticks: { color: '#94a3b8' } },
                    x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                }
            }
        });
    }

    const ctxCakes = document.getElementById('cakesChart');
    if (ctxCakes) {
        new Chart(ctxCakes.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['Chocolate', 'Vanilla', 'Red Velvet', 'Custom'],
                datasets: [{
                    data: [35, 20, 25, 20],
                    backgroundColor: ['#3b82f6', '#10b981', '#ef4444', '#f59e0b'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } }
            }
        });
    }
}

function renderRecentOrders(orders) {
    const tbody = document.getElementById('recent-orders-body');
    if (!tbody) return;
    const recent = orders.slice(0, 5);

    tbody.innerHTML = recent.map(order => `
        <tr>
            <td>${order.id}</td>
            <td>${order.customer}</td>
            <td>${order.cake}</td>
            <td>₹${order.amount}</td>
            <td><span class="status-badge status-${order.status.toLowerCase()}">${order.status}</span></td>
            <td>
                <button class="btn-admin" style="padding: 0.25rem 0.5rem; width: auto; font-size: 0.75rem;">View</button>
            </td>
        </tr>
    `).join('');
}

// --- Order Management ---
async function renderOrders(filter = 'All') {
    const orders = await MockData.getOrders();
    const tbody = document.getElementById('orders-table-body');
    if (!tbody) return;

    let displayOrders = orders;
    if (filter !== 'All') {
        displayOrders = orders.filter(o => o.status === filter);
    }

    tbody.innerHTML = displayOrders.map(order => `
        <tr>
            <td>${order.id}</td>
            <td>${order.customer}</td>
            <td>${order.cake}</td>
            <td>₹${order.amount}</td>
            <td>
                <select onchange="updateOrderStatus('${order.id}', this.value)" class="status-badge status-${order.status.toLowerCase()}" style="border:none; cursor:pointer;">
                    <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Baking" ${order.status === 'Baking' ? 'selected' : ''}>Baking</option>
                    <option value="Ready" ${order.status === 'Ready' ? 'selected' : ''}>Ready</option>
                    <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
            <td>
                <button class="btn-admin" onclick="showOrderDetails('${order.id}')" style="padding: 0.25rem 0.5rem; width: auto; font-size: 0.75rem;">Details</button>
            </td>
        </tr>
    `).join('');
}

// Expose to window for inline HTML events
window.filterOrders = function (status) {
    renderOrders(status);
};

window.updateOrderStatus = async function (id, newStatus) {
    if (await MockData.updateOrderStatus(id, newStatus)) {
        renderOrders();
        // Optimistically update recent orders if visible, or re-fetch
        const orders = await MockData.getOrders();
        renderRecentOrders(orders);
        alert(`Order ${id} updated to ${newStatus}`);
    }
};

// --- Product Management ---
async function renderProducts() {
    const products = await MockData.getProducts();
    const tbody = document.getElementById('products-table-body');
    if (!tbody) return;

    tbody.innerHTML = products.map(p => `
        <tr>
            <td><img src="${p.image}" style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover;"></td>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>₹${p.price}</td>
            <td>
                <button onclick="editProduct('${p.id}')" style="background:none; border:none; cursor:pointer; font-size: 1.2rem;">✏️</button>
                <button onclick="deleteProduct('${p.id}')" style="background:none; border:none; cursor:pointer; font-size: 1.2rem; color: var(--danger);">🗑️</button>
            </td>
        </tr>
    `).join('');
}

window.openProductModal = async function (id = null) {
    const modal = document.getElementById('product-modal');
    const form = document.getElementById('product-form');
    modal.style.display = 'flex';

    if (id) {
        const products = await MockData.getProducts();
        const product = products.find(p => p.id == id); // Loose equality for string/number match
        if (product) {
            document.getElementById('modal-title').textContent = 'Edit Cake';
            document.getElementById('product-id').value = product.id;
            document.getElementById('product-name').value = product.name;
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-category').value = product.category;
        }
    } else {
        document.getElementById('modal-title').textContent = 'Add Cake';
        form.reset();
        document.getElementById('product-id').value = '';
    }
};

window.closeProductModal = function () {
    document.getElementById('product-modal').style.display = 'none';
};

window.editProduct = function (id) {
    openProductModal(id);
};

window.deleteProduct = async function (id) {
    if (confirm('Are you sure you want to delete this product?')) {
        await MockData.deleteProduct(id);
        renderProducts();
    }
};

const productForm = document.getElementById('product-form');
if (productForm) {
    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Use FormData for file upload
        const formData = new FormData();
        const id = document.getElementById('product-id').value;
        if (id) formData.append('id', id); // Not strictly used by POST yet but good practice

        formData.append('name', document.getElementById('product-name').value);
        formData.append('category', document.getElementById('product-category').value);
        formData.append('price', document.getElementById('product-price').value);

        const fileInput = document.getElementById('product-image');
        if (fileInput.files.length > 0) {
            formData.append('productImage', fileInput.files[0]);
        }

        try {
            const url = id ? `/api/products/${id}` : '/api/products';
            const method = id ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method: method,
                body: formData // No Content-Type header needed, browser sets it for FormData
            });

            if (res.ok) {
                alert(id ? 'Product Updated!' : 'Product Saved!');
                closeProductModal();
                renderProducts();
            } else {
                const err = await res.json();
                alert('Error: ' + err.error);
            }
        } catch (error) {
            console.error('Error saving product:', error);
            alert('Failed to save product.');
        }
    });
}

// --- Offers Management ---
async function renderOffers() {
    try {
        const response = await fetch('/api/offers');
        const json = await response.json();
        const offers = json.data || [];

        const tbody = document.getElementById('offers-table-body');
        if (!tbody) return;

        tbody.innerHTML = offers.map(o => `
            <tr>
                <td><img src="/${o.image_path}" style="width: 100px; height: 50px; object-fit: cover; border-radius: 4px;"></td>
                <td>${o.title}</td>
                <td>${o.discount_percentage}%</td>
                <td>
                    <button onclick="deleteOffer('${o.id}')" style="background:none; border:none; cursor:pointer; font-size: 1.2rem; color: var(--danger);">🗑️</button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error("Error fetching offers:", err);
    }
}

window.openOfferModal = function () {
    document.getElementById('offer-modal').style.display = 'flex';
    document.getElementById('offer-form').reset();
};

window.deleteOffer = async function (id) {
    if (confirm('Delete this offer?')) {
        await fetch(`/api/offers/${id}`, { method: 'DELETE' });
        renderOffers();
    }
};

const offerForm = document.getElementById('offer-form');
if (offerForm) {
    offerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('title', document.getElementById('offer-title').value);
        formData.append('discount', document.getElementById('offer-discount').value);
        formData.append('offerImage', document.getElementById('offer-image').files[0]);

        try {
            const response = await fetch('/api/offers', {
                method: 'POST',
                body: formData
            });
            if (response.ok) {
                alert('Offer Added Successfully!');
                document.getElementById('offer-modal').style.display = 'none';
                renderOffers();
            } else {
                const err = await response.json();
                alert('Error: ' + err.error);
            }
        } catch (error) {
            console.error('Error uploading offer:', error);
            alert('Upload failed.');
        }
    });
}


// --- Helper to Switch Views ---
window.navigateTo = function (viewName) {
    const link = document.querySelector(`.nav-link[data-view="${viewName}"]`);
    if (link) link.click();
};


// --- Order Details Modal ---
window.showOrderDetails = function (orderId) {
    // In a real app, fetch full details. Here we mock or find in existing data.
    alert(`Showing details for Order #${orderId}\n\n(This would open a detailed modal in a full implementation)`);
};

// --- Navigation & Sidebar ---
function setupNavigation() {
    const links = document.querySelectorAll('.nav-link[data-view]');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetView = link.dataset.view;

            links.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            document.querySelectorAll('[id^="view-"]').forEach(el => el.style.display = 'none');

            const viewElement = document.getElementById(`view-${targetView}`);
            if (viewElement) {
                viewElement.style.display = 'block';
                if (targetView === 'orders') renderOrders();
                if (targetView === 'products') renderProducts();
                if (targetView === 'offers') renderOffers();

                // On mobile, close sidebar after click
                if (window.innerWidth <= 768) {
                    document.querySelector('.sidebar').classList.remove('open');
                }
            } else {
                console.warn("View not found:", targetView);
            }
        });
    });
}

function setupSidebarToggle() {
    // We need to inject a toggle button if it doesn't exist, or specific logic
    // For this simple implementation, let's assume valid HTML structure or add a floating toggle
    if (!document.querySelector('.sidebar-toggle')) {
        const toggle = document.createElement('button');
        toggle.className = 'sidebar-toggle btn-admin';
        toggle.innerHTML = '☰';
        toggle.style.position = 'fixed';
        toggle.style.bottom = '20px';
        toggle.style.right = '20px';
        toggle.style.width = '50px';
        toggle.style.height = '50px';
        toggle.style.borderRadius = '50%';
        toggle.style.zIndex = '100';
        toggle.style.boxShadow = '0 4px 10px rgba(0,0,0,0.3)';
        toggle.style.display = 'none'; // Hidden on desktop

        document.body.appendChild(toggle);

        // Add basic CSS for toggle visibility via JS or updated CSS
        const checkMobile = () => {
            if (window.innerWidth <= 768) toggle.style.display = 'flex';
            else toggle.style.display = 'none';
        }

        checkMobile();
        window.addEventListener('resize', checkMobile);

        toggle.addEventListener('click', () => {
            document.querySelector('.sidebar').classList.toggle('open');
        });
    }
}


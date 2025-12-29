const MockData = {
    init() {
        console.log("Admin Data Module Initialized (Backend API Mode)");
        // No seeding needed client-side anymore, server handles it
    },

    // --- ORDERS ---
    async getOrders() {
        try {
            const res = await fetch('/api/orders');
            const json = await res.json();
            return json.data || [];
        } catch (err) {
            console.error("Error fetching orders:", err);
            return [];
        }
    },

    generateOrders() { return []; }, // Deprecated

    async updateOrderStatus(orderId, newStatus) {
        try {
            await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            return true;
        } catch (err) {
            console.error("Error updating order:", err);
            return false;
        }
    },

    // --- PRODUCTS ---
    async getProducts() {
        try {
            const res = await fetch('/api/products');
            const json = await res.json();
            return json.data || [];
        } catch (err) {
            console.error("Error fetching products:", err);
            return [];
        }
    },

    async saveProduct(product) {
        if (product.id) {
            // Edit not fully implemented in server.js for simplicity yet, assume add only or implement PUT later
            // For now, let's treat save as Add New for simplicity or we need to add PUT /api/products/:id
            alert("Edit Product feature requires API update. For now, try adding new products.");
        } else {
            // Create
            try {
                const res = await fetch('/api/products', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(product)
                });
                return await res.json();
            } catch (err) {
                console.error("Error saving product:", err);
            }
        }
    },

    async deleteProduct(id) {
        try {
            await fetch(`/api/products/${id}`, { method: 'DELETE' });
            return true;
        } catch (err) {
            console.error("Error deleting product:", err);
            return false;
        }
    },

    // --- STATS ---
    // Calculate stats client-side from the fetched orders for now
    async getStats() {
        const orders = await this.getOrders();
        const totalOrders = orders.length;
        const revenue = orders.reduce((sum, o) => sum + (o.amount || 0), 0);
        const pending = orders.filter(o => o.status === 'Pending').length;

        return {
            todayOrders: orders.filter(o => new Date(o.date).toDateString() === new Date().toDateString()).length,
            totalOrders: totalOrders,
            todayRevenue: 0, // Simplified
            monthlyRevenue: revenue,
            pendingOrders: pending,
            completedOrders: totalOrders - pending
        };
    }
};

MockData.init();

const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');
const multer = require('multer');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, 'assets/uploads/offers');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Config
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, 'offer-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Ensure product upload directory exists
const productUploadDir = path.join(__dirname, 'assets/uploads/products');
if (!fs.existsSync(productUploadDir)) {
    fs.mkdirSync(productUploadDir, { recursive: true });
}

const productStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, productUploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, 'cake-' + Date.now() + path.extname(file.originalname));
    }
});
const uploadProduct = multer({ storage: productStorage });

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve Static Files (Frontend)
app.use(express.static(path.join(__dirname, '/')));

// --- API Endpoints ---

// --- OFFERS ---

// GET All Active Offers
app.get('/api/offers', (req, res) => {
    db.all("SELECT * FROM offers WHERE active = 1 ORDER BY created_at DESC", [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        // Normalize path for frontend
        const offers = rows.map(o => ({
            ...o,
            image_path: o.image_path.replace(/\\/g, '/') // Ensure forward slashes
        }));
        res.json({ data: offers });
    });
});

// POST New Offer (with Image)
app.post('/api/offers', upload.single('offerImage'), (req, res) => {
    const { title, discount } = req.body;
    const file = req.file;

    if (!file) {
        return res.status(400).json({ error: "Please upload an image." });
    }

    // Relative path for storing in DB
    const imagePath = 'assets/uploads/offers/' + file.filename;

    const sql = 'INSERT INTO offers (title, discount_percentage, image_path) VALUES (?,?,?)';
    db.run(sql, [title, discount, imagePath], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: { id: this.lastID, title, discount, image_path: imagePath }
        });
    });
});

// DELETE Offer
app.delete('/api/offers/:id', (req, res) => {
    db.run("DELETE FROM offers WHERE id = ?", [req.params.id], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: "deleted", changes: this.changes });
    });
});


// --- AUTHENTICATION ---

// Register User
app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;

    // Check if user exists
    db.get("SELECT * FROM users WHERE email = ?", [email], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (row) {
            res.status(400).json({ error: "User already exists with this email." });
            return;
        }

        const sql = 'INSERT INTO users (name, email, password) VALUES (?,?,?)';
        db.run(sql, [name, email, password], function (err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                message: "success",
                data: { id: this.lastID, name, email }
            });
        });
    });
});

// Login User
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    db.get("SELECT * FROM users WHERE email = ?", [email], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row || row.password !== password) {
            res.status(401).json({ error: "Invalid email or password" });
            return;
        }
        res.json({
            message: "success",
            user: { id: row.id, name: row.name, email: row.email, type: "email" }
        });
    });
});

// Login Phone (Mock)
app.post('/api/auth/login-phone', (req, res) => {
    const { phone } = req.body;
    // For demo, we just return success and create/find a mockup user
    // In real app, we would verify OTP here.

    // Check/Create simple user
    // We won't store phone users in DB for this simple demo unless requested, 
    // or we can add them to 'users' table with null email/password. 
    // Let's keep it consistent and simpler: Just return successful mock user.

    res.json({
        message: "success",
        user: { name: "Mobile User", phone: phone, type: "phone" }
    });
});

// --- PRODUCTS ---

// GET All Products
app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});

// POST New Product
app.post('/api/products', uploadProduct.single('productImage'), (req, res) => {
    const { name, price, category } = req.body;
    let image = req.body.image; // Fallback or text URL if provided

    if (req.file) {
        image = 'assets/uploads/products/' + req.file.filename;
    } else if (!image) {
        image = 'https://placehold.co/100?text=Cake'; // Default
    }

    const sql = 'INSERT INTO products (name, price, category, image) VALUES (?,?,?,?)';
    const params = [name, price, category, image];
    db.run(sql, params, function (err, result) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": { id: this.lastID, name, price, category, image }
        });
    });
});

// DELETE Product
app.delete('/api/products/:id', (req, res) => {
    const sql = 'DELETE FROM products WHERE id = ?';
    db.run(sql, [req.params.id], function (err, result) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({ "message": "deleted", changes: this.changes });
    });
});

// GET All Orders
app.get('/api/orders', (req, res) => {
    db.all("SELECT * FROM orders ORDER BY created_at DESC", [], (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        // Parse JSON items if needed
        const orders = rows.map(order => ({
            ...order,
            // id is database ID, order_ref is #ORD-XXXX
            id: order.order_ref,
            customer: order.customer_name,
            amount: order.total_amount,
            date: order.created_at
        }));
        res.json({ "data": orders });
    });
});

// POST New Order
app.post('/api/orders', (req, res) => {
    const { id, customer, cake, amount, status } = req.body;
    // We treat 'cake' as a single item string for now to match current frontend logic
    const sql = 'INSERT INTO orders (order_ref, customer_name, items_json, total_amount, status) VALUES (?,?,?,?,?)';
    const params = [id, customer, cake, amount, status];

    db.run(sql, params, function (err, result) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": { db_id: this.lastID, ...req.body }
        });
    });
});

// UPDATE Order Status
app.put('/api/orders/:id', (req, res) => {
    const { status } = req.body;
    const sql = 'UPDATE orders SET status = ? WHERE order_ref = ?';
    db.run(sql, [status, req.params.id], function (err) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({ "message": "success", changes: this.changes });
    });
});

// SEED DATA (If empty)
// Check if products exist, if not, add defaults
// We run this once
db.get("SELECT count(*) as count FROM products", [], (err, row) => {
    if (row && row.count === 0) {
        console.log("Seeding Products...");
        const seedProducts = [
            { name: "Forest Theme Cake", price: 1499, category: "Custom", image: "assets/images/cake-custom-1.jpg" },
            { name: "Jungle Safari Cake", price: 1899, category: "Custom", image: "assets/images/cake-custom-2.jpg" },
            { name: "Lion King Cake", price: 1299, category: "Custom", image: "assets/images/cake-custom-3.jpg" },
            { name: "Elephant & Bear Cake", price: 1599, category: "Custom", image: "assets/images/cake-custom-4.jpg" },
            { name: "Fairy Tale Cake", price: 1699, category: "Custom", image: "assets/images/cake-custom-5.jpg" }
        ];
        const insert = db.prepare('INSERT INTO products (name, price, category, image) VALUES (?,?,?,?)');
        seedProducts.forEach(p => insert.run(p.name, p.price, p.category, p.image));
        insert.finalize();
    }
});


// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

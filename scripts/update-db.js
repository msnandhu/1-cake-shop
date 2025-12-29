const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../shop.db');
const db = new sqlite3.Database(dbPath);

const newImages = [
    { name: "Forest Theme Cake", price: 1499, image: "assets/images/cake-custom-1.jpg" },
    { name: "Jungle Safari Cake", price: 1899, image: "assets/images/cake-custom-2.jpg" },
    { name: "Lion King Cake", price: 1299, image: "assets/images/cake-custom-3.jpg" },
    { name: "Elephant & Bear Cake", price: 1599, image: "assets/images/cake-custom-4.jpg" },
    { name: "Fairy Tale Cake", price: 1699, image: "assets/images/cake-custom-5.jpg" }
];

db.serialize(() => {
    // First, clear existing products to invoke a fresh seed on server restart? 
    // Or just update them. Updating is safer if IDs matter, but replacing is cleaner for "fresh look".
    // Let's delete all and re-insert to match the new "seed" feel exactly.

    console.log("Clearing old products...");
    db.run("DELETE FROM products", [], (err) => {
        if (err) {
            console.error("Error clearing products:", err);
            return;
        }

        console.log("Inserting new products...");
        const insert = db.prepare('INSERT INTO products (name, price, category, image) VALUES (?,?,?,?)');

        newImages.forEach((p) => {
            insert.run(p.name, p.price, "Custom", p.image);
        });

        insert.finalize(() => {
            console.log("Database updated successfully.");
            db.close();
        });
    });
});

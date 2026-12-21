const sqlite3 = require("sqlite3/lib/sqlite3").verbose();
const path = require("path");

const db = new sqlite3.Database(path.join(__dirname, "thenook.db"), (err) => {
    if (err) {
        console.error("Veritabanı bağlantı hatası:", err.message);
    } else {
        console.log("SQLite veritabanına bağlanıldı.");
    }
});

db.run(
    `CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        rating TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    (err) => {
        if (err) {
            console.error("Tablo oluşturma hatası:", err.message);
        }
    }
);

function getAllReviews(callback) {
    db.all(
        "SELECT id, name, rating, text FROM reviews ORDER BY id ASC",
        [],
        callback
    );
}

function addReview(name, rating, text, callback) {
    db.run(
        "INSERT INTO reviews (name, rating, text) VALUES (?, ?, ?)",
        [name, rating, text],
        function (err) {
            if (err) return callback(err);
            callback(null, {
                id: this.lastID,
                name,
                rating,
                text
            });
        }
    );
}

module.exports = { getAllReviews, addReview };
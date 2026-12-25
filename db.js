const sqlite3 = require("sqlite3/lib/sqlite3").verbose();
const path = require("path");

const db = new sqlite3.Database(path.join(__dirname, "thenook.db"), (err) => {
    if (err) {
        console.error("Veritabanı bağlantı hatası:", err.message);
    } else {
        console.log("SQLite veritabanına bağlanıldı.");
    }
});

db.serialize(() => {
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

    db.run("ALTER TABLE reviews ADD COLUMN token_hash TEXT", (err) => {
        if (err && !err.message.includes("duplicate column")) {
            console.error("Sütun ekleme hatası:", err.message);
        }
    });
});

function getAllReviews(callback) {
    db.all(
        "SELECT id, name, rating, text FROM reviews ORDER BY id ASC",
        [],
        callback
    );
}

function addReview(name, rating, text, tokenHash, callback) {
    db.run(
        "INSERT INTO reviews (name, rating, text, token_hash) VALUES (?, ?, ?, ?)",
        [name, rating, text, tokenHash],
        function (err) {
            if (err) return callback(err);
            callback(null, { id: this.lastID, name, rating, text });
        }
    );
}

function updateReview(id, name, rating, text, tokenHash, callback) {
    db.run(
        "UPDATE reviews SET name = ?, rating = ?, text = ? WHERE id = ? AND token_hash = ?",
        [name, rating, text, id, tokenHash],
        function (err) {
            if (err) return callback(err);
            if (this.changes === 0) return callback(null, null);
            callback(null, { id, name, rating, text });
        }
    );
}

function deleteReview(id, tokenHash, callback) {
    db.run(
        "DELETE FROM reviews WHERE id = ? AND token_hash = ?",
        [id, tokenHash],
        function (err) {
            if (err) return callback(err);
            callback(null, this.changes > 0);
        }
    );
}

module.exports = { getAllReviews, addReview, updateReview, deleteReview };
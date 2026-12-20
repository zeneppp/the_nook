const express = require("express");
const path = require("path");
const { getAllReviews, addReview } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "pages", "index.html"));
});

app.get("/api/reviews", (req, res) => {
    getAllReviews((err, rows) => {
        if (err) {
            return res.status(500).json({ error: "Yorumlar alınamadı." });
        }
        res.json(rows);
    });
});

app.post("/api/reviews", (req, res) => {
    const { name, rating, text } = req.body;

    if (!name || !rating || !text || !name.trim() || !text.trim()) {
        return res.status(400).json({ error: "Lütfen tüm alanları doldurun." });
    }

    addReview(name.trim(), rating, text.trim(), (err, savedReview) => {
        if (err) {
            return res.status(500).json({ error: "Yorum kaydedilemedi." });
        }
        res.status(201).json(savedReview);
    });
});

app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
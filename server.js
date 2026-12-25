const express = require("express");
const path = require("path");
const crypto = require("crypto");
const { getAllReviews, addReview, updateReview, deleteReview } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

const hashToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex");

app.use(express.json());
app.use(express.static(path.join(__dirname)));
app.get("/", (req, res) => {
    res.redirect("/pages/index.html");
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

    const token = crypto.randomBytes(32).toString("hex");

    addReview(name.trim(), rating, text.trim(), hashToken(token), (err, savedReview) => {
        if (err) {
            return res.status(500).json({ error: "Yorum kaydedilemedi." });
        }
        res.status(201).json({ ...savedReview, token });
    });
});

app.put("/api/reviews/:id", (req, res) => {
    const id = Number(req.params.id);
    const token = req.get("X-Edit-Token") || "";
    const { name, rating, text } = req.body;

    if (!name || !rating || !text || !name.trim() || !text.trim()) {
        return res.status(400).json({ error: "Lütfen tüm alanları doldurun." });
    }

    updateReview(id, name.trim(), rating, text.trim(), hashToken(token), (err, updated) => {
        if (err) {
            return res.status(500).json({ error: "Yorum güncellenemedi." });
        }
        if (!updated) {
            return res.status(403).json({ error: "Bu yorumu düzenleyemezsin." });
        }
        res.json(updated);
    });
});

app.delete("/api/reviews/:id", (req, res) => {
    const id = Number(req.params.id);
    const token = req.get("X-Edit-Token") || "";

    deleteReview(id, hashToken(token), (err, deleted) => {
        if (err) {
            return res.status(500).json({ error: "Yorum silinemedi." });
        }
        if (!deleted) {
            return res.status(403).json({ error: "Bu yorumu silemezsin." });
        }
        res.sendStatus(204);
    });
});

app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
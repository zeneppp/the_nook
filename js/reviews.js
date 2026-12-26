const reviewForm = document.getElementById("reviewForm");
const reviewsGrid = document.getElementById("reviewsGrid");

if (reviewForm && reviewsGrid) {
    const nameInput = document.getElementById("reviewerName");
    const ratingInput = document.getElementById("reviewerRating");
    const textInput = document.getElementById("reviewerText");
    const submitButton = reviewForm.querySelector("button[type='submit']");

    const tokens = JSON.parse(localStorage.getItem("reviewTokens") || "{}");
    let editing = null; 

    function saveTokens() {
        localStorage.setItem("reviewTokens", JSON.stringify(tokens));
    }

    function resetForm() {
        editing = null;
        submitButton.textContent = "Yorumu Gönder";
        reviewForm.reset();
    }

    function createButton(label, onClick) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.addEventListener("click", onClick);
        return button;
    }

    function createReviewCard(review) {
        const card = document.createElement("article");
        card.className = "review-card guest-review";

        const rating = document.createElement("p");
        rating.className = "review-rating";
        rating.textContent = review.rating;

        const text = document.createElement("p");
        text.className = "review-text";
        text.textContent = `"${review.text}"`;

        const author = document.createElement("h3");
        author.className = "review-author";
        author.textContent = review.name;

        const role = document.createElement("p");
        role.className = "review-role";
        role.textContent = "Misafir";

        card.append(rating, text, author, role);

        if (tokens[review.id]) {
            const editButton = createButton("Düzenle", () => {
                editing = { review, rating, text, author };
                nameInput.value = review.name;
                ratingInput.value = review.rating;
                textInput.value = review.text;
                submitButton.textContent = "Yorumu Güncelle";
                reviewForm.scrollIntoView({ behavior: "smooth" });
            });
            const deleteButton = createButton("Sil", () => deleteReview(review, card));
            editButton.className = "review-btn";
            deleteButton.className = "review-btn review-btn-delete";
            const actions = document.createElement("div");
            actions.className = "review-actions";
            actions.append(editButton, deleteButton);
            card.append(actions);
        }

        reviewsGrid.appendChild(card);
    }

    async function deleteReview(review, card) {
        if (!confirm("Yorumun silinsin mi?")) return;

        try {
            const res = await fetch(`/api/reviews/${review.id}`, {
                method: "DELETE",
                headers: { "X-Edit-Token": tokens[review.id] }
            });

            if (res.ok) {
                if (editing && editing.review.id === review.id) resetForm();
                delete tokens[review.id];
                saveTokens();
                card.remove();
            } else {
                alert("Yorum silinemedi.");
            }
        } catch {
            alert("Sunucuya ulaşılamadı.");
        }
    }

    fetch("/api/reviews")
        .then((res) => res.json())
        .then((reviews) => reviews.forEach(createReviewCard))
        .catch(() => console.error("Yorumlar yüklenemedi."));

    reviewForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const newReview = {
            name: nameInput.value.trim(),
            rating: ratingInput.value,
            text: textInput.value.trim()
        };

        if (!newReview.name || !newReview.rating || !newReview.text) return;

        const current = editing;
        const headers = { "Content-Type": "application/json" };
        if (current) headers["X-Edit-Token"] = tokens[current.review.id];

        try {
            const res = await fetch(
                current ? `/api/reviews/${current.review.id}` : "/api/reviews",
                {
                    method: current ? "PUT" : "POST",
                    headers,
                    body: JSON.stringify(newReview)
                }
            );

            if (!res.ok) {
                alert(current ? "Yorum güncellenemedi." : "Yorum kaydedilemedi.");
                return;
            }

            const saved = await res.json();

            if (current) {
                Object.assign(current.review, saved);
                current.rating.textContent = saved.rating;
                current.text.textContent = `"${saved.text}"`;
                current.author.textContent = saved.name;
            } else {
                tokens[saved.id] = saved.token;
                saveTokens();
                createReviewCard(saved);
                reviewsGrid.scrollTo({ left: reviewsGrid.scrollWidth });
            }
            resetForm();
        } catch {
            alert("Sunucuya ulaşılamadı.");
        }
    });
}
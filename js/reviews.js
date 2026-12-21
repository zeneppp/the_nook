const reviewForm = document.getElementById("reviewForm");
const reviewsGrid = document.getElementById("reviewsGrid");

if (reviewForm && reviewsGrid) {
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
        reviewsGrid.appendChild(card);
    }

    fetch("/api/reviews")
        .then((res) => res.json())
        .then((reviews) => reviews.forEach(createReviewCard))
        .catch(() => console.error("Yorumlar yüklenemedi."));

    reviewForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const newReview = {
            name: document.getElementById("reviewerName").value.trim(),
            rating: document.getElementById("reviewerRating").value,
            text: document.getElementById("reviewerText").value.trim()
        };

        if (!newReview.name || !newReview.rating || !newReview.text) return;

        try {
            const res = await fetch("/api/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newReview)
            });

            if (res.ok) {
                createReviewCard(await res.json());
                reviewForm.reset();
            } else {
                alert("Yorum kaydedilemedi.");
            }
        } catch {
            alert("Sunucuya ulaşılamadı.");
        }
    });
}
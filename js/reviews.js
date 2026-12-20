const reviewForm = document.getElementById("reviewForm");
const reviewsGrid = document.getElementById("reviewsGrid");

if (reviewForm && reviewsGrid) {
    const savedReviews = JSON.parse(localStorage.getItem("theNookReviews")) || [];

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

    savedReviews.forEach(createReviewCard);

    reviewForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const newReview = {
            name: document.getElementById("reviewerName").value.trim(),
            rating: document.getElementById("reviewerRating").value,
            text: document.getElementById("reviewerText").value.trim()
        };

        if (!newReview.name || !newReview.rating || !newReview.text) return;

        createReviewCard(newReview);
        savedReviews.push(newReview);
        localStorage.setItem("theNookReviews", JSON.stringify(savedReviews));

        reviewForm.reset();
    });
}
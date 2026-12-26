const reviewsTrack = document.getElementById("reviewsGrid");
const prevReview = document.getElementById("prevReview");
const nextReview = document.getElementById("nextReview");

if (reviewsTrack && prevReview && nextReview) {
    const gap = 28;

    nextReview.addEventListener("click", () => {
        const end = reviewsTrack.scrollWidth - reviewsTrack.clientWidth;
        const atEnd = reviewsTrack.scrollLeft >= end - 5;
        reviewsTrack.scrollTo({ left: atEnd ? 0 : reviewsTrack.scrollLeft + reviewsTrack.clientWidth + gap });
    });

    prevReview.addEventListener("click", () => {
        const atStart = reviewsTrack.scrollLeft <= 5;
        reviewsTrack.scrollTo({
            left: atStart ? reviewsTrack.scrollWidth : reviewsTrack.scrollLeft - reviewsTrack.clientWidth - gap
        });
    });
}

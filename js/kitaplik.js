const randomBookBtn = document.getElementById("randomBookBtn");
const randomBookResult = document.getElementById("randomBookResult");

if (randomBookBtn && randomBookResult) {
    randomBookBtn.addEventListener("click", () => {
        const allBooks = document.querySelectorAll(".book-card");

        if (allBooks.length === 0) {
            randomBookResult.textContent = "Kitap bulunamadı.";
            randomBookResult.style.display = "block";
            return;
        }

        const randomIndex = Math.floor(Math.random() * allBooks.length);
        const chosenCard = allBooks[randomIndex];

        const title = chosenCard.querySelector("h4").textContent.trim();
        const author = chosenCard.querySelector(".book-author").textContent.trim();

        randomBookResult.textContent = `Bugünün önerisi: ${title} — ${author}`;
        randomBookResult.style.display = "block";
    });

    if (new URLSearchParams(location.search).has("oner")) {
        randomBookBtn.click();
    }
}
const newsList = document.getElementById("news-list");
const newsView = document.getElementById("news-view");
const newsLoadMoreBtn = document.getElementById("newsLoadMoreBtn");

let visibleNews = 3;

function openNews(news) {
    newsView.innerHTML = `
        <img src="${news.image}" alt="">
        <h1>${news.title}</h1>
        <p><b>${news.date}</b> | ${news.time}</p>
        <p>${news.text}</p>
    `;

    if (window.innerWidth <= 768) {
        newsView.scrollIntoView({ behavior: "smooth" });
    }
}

function renderNews() {
    newsList.innerHTML = "";
    window.newsData.slice(0, visibleNews).forEach((news) => {
        const item = document.createElement("div");
        item.classList.add("news-item");
        item.innerHTML = `
            <div>${news.important ? `<strong>${news.title}</strong>` : news.title}</div>
            <div class="news-date">${news.date} | ${news.time}</div>
        `;
        item.addEventListener("click", () => openNews(news));
        newsList.appendChild(item);
    });
}

newsLoadMoreBtn.addEventListener("click", () => {
    visibleNews += 2;
    if (visibleNews >= window.newsData.length) {
        newsLoadMoreBtn.style.display = "none";
    }
    renderNews();
});

document.addEventListener("news:loaded", () => {
    renderNews();
    if (window.newsData.length > 0) {
        openNews(window.newsData[0]);
    } else {
        newsView.innerHTML = "<h2>Новин поки немає</h2>";
        newsLoadMoreBtn.style.display = "none";
    }
});

document.addEventListener("DOMContentLoaded", () => {
    window.loadNewsFromApi();
});

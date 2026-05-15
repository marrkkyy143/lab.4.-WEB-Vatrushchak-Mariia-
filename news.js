window.newsData = [];

function parseNewsDateTime(news) {
    const [day, month, year] = news.date.split(".").map(Number);
    const [hours, minutes] = news.time.split(":").map(Number);
    return new Date(year, month - 1, day, hours, minutes).getTime();
}

async function loadNewsFromApi() {
    try {
        const response = await fetch(window.appApi.API_NEWS_URL);
        if (!response.ok) throw new Error("Failed to load news");
        const data = await response.json();
        window.newsData = Array.isArray(data) ? data : [];
        window.newsData.sort((a, b) => parseNewsDateTime(b) - parseNewsDateTime(a));
        document.dispatchEvent(new CustomEvent("news:loaded", { detail: window.newsData }));
    } catch (error) {
        console.error(error);
        window.newsData = [];
        document.dispatchEvent(new CustomEvent("news:loaded", { detail: window.newsData }));
    }
}

window.loadNewsFromApi = loadNewsFromApi;

const API_BASE_URL = "http://localhost:3000";
const API_PRODUCTS_URL = `${API_BASE_URL}/products`;
const API_USERS_URL = `${API_BASE_URL}/users`;
const API_NEWS_URL = `${API_BASE_URL}/news`;

window.appApi = {
    API_BASE_URL,
    API_PRODUCTS_URL,
    API_USERS_URL,
    API_NEWS_URL
};

window.products = [];

async function loadProductsFromApi() {
    const response = await fetch(API_PRODUCTS_URL);
    if (!response.ok) {
        throw new Error(`Failed to load products: ${response.status}`);
    }
    const data = await response.json();
    window.products = Array.isArray(data) ? data : [];
    document.dispatchEvent(new CustomEvent("products:loaded", { detail: window.products }));
    return window.products;
}

window.loadProductsFromApi = loadProductsFromApi;

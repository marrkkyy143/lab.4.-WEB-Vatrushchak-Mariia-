let currentProducts = [];
let filteredProducts = [];
let currentIndex = 0;
const itemsPerLoad = 3;

let cart = [];
let currentUser = null;

const container = document.getElementById("products");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const filterContainer = document.getElementById("typeFilters");
const searchInput = document.getElementById("searchInput");
const scrollBtn = document.getElementById("scrollTopBtn");

const authModal = document.getElementById("authModal");
const profileIcon = document.getElementById("profileIcon");
const closeModalBtn = document.getElementById("closeModalBtn");
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginMessage = document.getElementById("loginMessage");
const registerMessage = document.getElementById("registerMessage");

const cartPanel = document.getElementById("cartPanel");
const cartOverlay = document.getElementById("cartOverlay");

function isAdmin() {
    return currentUser?.role === "admin";
}

function openAuthModal() {
    authModal.style.display = "flex";
}

function closeAuthModal() {
    authModal.style.display = "none";
}

function showLoginTab() {
    loginForm.style.display = "block";
    registerForm.style.display = "none";
    loginMessage.innerText = "";
}

function showRegisterTab() {
    loginForm.style.display = "none";
    registerForm.style.display = "block";
    registerMessage.innerText = "";
}

function renderProductCard(p) {
    return `
        <div class="col-12 col-md-4 mb-4">
            <div class="card h-100">
                <img src="${p.img}" class="card-img-top" alt="${p.name}">
                <div class="card-body">
                    <h5>${p.name}</h5>
                    <p class="short-desc">${p.desc.length > 60 ? p.desc.slice(0, 60) + "..." : p.desc}</p>
                    ${p.desc.length > 60 ? `<button class="btn btn-link btn-sm" onclick="toggleDesc(this, '${p.desc.replace(/'/g, "\\'")}')">Докладніше</button>` : ""}
                    <p>Price: $${p.price}</p>
                    <button class="btn btn-dark btn-sm" onclick='addToCart(${JSON.stringify(p).replace(/'/g, "\\'")})'>Купити</button>
                    ${isAdmin() ? `
                        <button class="btn btn-warning btn-sm ml-2" onclick="editProduct('${p.id}')">Редагувати</button>
                        <button class="btn btn-danger btn-sm ml-2" onclick="deleteProduct('${p.id}')">Видалити</button>
                    ` : ""}
                </div>
            </div>
        </div>
    `;
}

function renderNextProducts() {
    const nextIndex = currentIndex + itemsPerLoad;
    const toShow = filteredProducts.slice(currentIndex, nextIndex);
    toShow.forEach((p) => {
        container.innerHTML += renderProductCard(p);
    });
    currentIndex = nextIndex;
    loadMoreBtn.style.display = currentIndex >= filteredProducts.length ? "none" : "inline-block";
}

function rerenderProducts(reset = true) {
    if (reset) {
        container.innerHTML = "";
        currentIndex = 0;
    }
    renderNextProducts();
}

function buildTypeFilters() {
    filterContainer.innerHTML = "";
    const types = ["all", ...new Set(currentProducts.map((p) => p.type))];
    types.forEach((type) => {
        const btn = document.createElement("button");
        btn.innerText = type;
        btn.className = "btn btn-light m-1";
        btn.onclick = () => {
            const value = searchInput.value.trim().toLowerCase();
            filteredProducts = currentProducts.filter((p) => {
                const typeMatch = type === "all" || p.type === type;
                const searchMatch = p.name.toLowerCase().includes(value);
                return typeMatch && searchMatch;
            });
            rerenderProducts(true);
        };
        filterContainer.appendChild(btn);
    });
}

async function reloadProducts() {
    currentProducts = await window.loadProductsFromApi();
    filteredProducts = [...currentProducts];
    buildTypeFilters();
    rerenderProducts(true);
    document.dispatchEvent(new CustomEvent("products:updated", { detail: currentProducts }));
}

function toggleDesc(btn, fullDesc) {
    const descEl = btn.previousElementSibling;
    if (btn.innerText === "Докладніше") {
        descEl.innerText = fullDesc;
        btn.innerText = "Згорнути";
    } else {
        descEl.innerText = fullDesc.slice(0, 60) + "...";
        btn.innerText = "Докладніше";
    }
}
window.toggleDesc = toggleDesc;

function addToCart(product) {
    const existing = cart.find((i) => i.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    renderCart();
    openCart();
}
window.addToCart = addToCart;

function removeFromCart(index) {
    cart.splice(index, 1);
    renderCart();
}
window.removeFromCart = removeFromCart;

function updateQuantity(index, value) {
    const quantity = Number(value);
    if (quantity < 1) return;
    cart[index].quantity = quantity;
    renderCart();
}
window.updateQuantity = updateQuantity;

function renderCart() {
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    cartItems.innerHTML = "";
    let total = 0;
    cart.forEach((item, index) => {
        total += item.price * item.quantity;
        cartItems.innerHTML += `
            <div class="cart-item">
                <img src="${item.img}" class="cart-img" alt="${item.name}">
                <div class="cart-info">
                    <h4>${item.name}</h4>
                    <p>${item.price} $</p>
                    <input type="number" min="1" value="${item.quantity}" onchange="updateQuantity(${index}, this.value)">
                    <button class="remove-btn" onclick="removeFromCart(${index})">Видалити</button>
                </div>
            </div>
        `;
    });
    cartTotal.innerText = total;
}

function openCart() {
    cartPanel.classList.add("active");
    cartOverlay.classList.add("active");
}
window.openCart = openCart;

function closeCart() {
    cartPanel.classList.remove("active");
    cartOverlay.classList.remove("active");
}
window.closeCart = closeCart;

async function checkout() {
    if (!currentUser) {
        alert("Замовлення може відправляти лише авторизований користувач.");
        closeCart();
        openAuthModal();
        showLoginTab();
        return;
    }
    alert("Дякуємо за замовлення! Наш менеджер зв'яжеться з вами.");
    cart = [];
    renderCart();
    closeCart();
}
window.checkout = checkout;

async function registerUser(event) {
    event.preventDefault();
    registerMessage.innerHTML = "";

    const username = document.getElementById("registerUsername").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
    const repeatPassword = document.getElementById("repeatPassword").value;

    const errors = [];
    if (username.length < 3) errors.push("Логін має бути не менше 3 символів.");
    if (!email.includes("@")) errors.push("Введіть коректний Email.");
    if (password.length < 6) errors.push("Пароль має бути не менше 6 символів.");
    if (password !== repeatPassword) errors.push("Паролі не збігаються.");

    if (errors.length) {
        registerMessage.style.color = "red";
        registerMessage.innerHTML = errors.join("<br>");
        return;
    }

    const userExists = await fetch(`${window.appApi.API_USERS_URL}?username=${encodeURIComponent(username)}`).then((r) => r.json());
    if (userExists.length > 0) {
        registerMessage.style.color = "red";
        registerMessage.innerText = "Користувач з таким логіном вже існує.";
        return;
    }

    await fetch(window.appApi.API_USERS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username,
            email,
            password,
            role: "user"
        })
    });

    registerMessage.style.color = "green";
    registerMessage.innerText = "Реєстрація успішна! Тепер увійдіть.";
    showLoginTab();
}

async function loginUser(event) {
    event.preventDefault();
    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    const users = await fetch(`${window.appApi.API_USERS_URL}?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`).then((r) => r.json());
    if (!users.length) {
        loginMessage.style.color = "red";
        loginMessage.innerText = "Помилка авторизації. Перевірте логін або пароль.";
        return;
    }

    currentUser = users[0];
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    loginMessage.style.color = "green";
    loginMessage.innerText = `Авторизація успішна (${currentUser.role}).`;
    await reloadProducts();
    ensureAdminButton();
    setTimeout(closeAuthModal, 700);
}

async function deleteProduct(productId) {
    if (!isAdmin()) return;
    await fetch(`${window.appApi.API_PRODUCTS_URL}/${productId}`, { method: "DELETE" });
    await reloadProducts();
}
window.deleteProduct = deleteProduct;

async function editProduct(productId) {
    if (!isAdmin()) return;
    const product = currentProducts.find((p) => String(p.id) === String(productId));
    if (!product) return;

    const name = prompt("Нова назва:", product.name);
    if (!name) return;
    const price = prompt("Нова ціна:", String(product.price));
    if (!price) return;
    const type = prompt("Тип (electric/acoustic):", product.type);
    if (!type) return;
    const desc = prompt("Опис:", product.desc);
    if (!desc) return;
    const img = prompt("URL зображення:", product.img);
    if (!img) return;

    await fetch(`${window.appApi.API_PRODUCTS_URL}/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            ...product,
            name,
            price: Number(price),
            type,
            desc,
            img
        })
    });
    await reloadProducts();
}
window.editProduct = editProduct;

async function createProduct() {
    if (!isAdmin()) return;
    const name = prompt("Назва товару:");
    if (!name) return;
    const price = prompt("Ціна:");
    if (!price) return;
    const type = prompt("Тип (electric/acoustic):", "electric");
    if (!type) return;
    const desc = prompt("Опис:");
    if (!desc) return;
    const img = prompt("URL зображення:");
    if (!img) return;

    await fetch(window.appApi.API_PRODUCTS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name,
            price: Number(price),
            type,
            desc,
            img
        })
    });
    await reloadProducts();
}

function ensureAdminButton() {
    if (!isAdmin()) return;
    if (document.getElementById("adminAddBtn")) return;
    const btn = document.createElement("button");
    btn.id = "adminAddBtn";
    btn.className = "btn btn-primary mb-3";
    btn.innerText = "Додати товар (admin)";
    btn.onclick = createProduct;
    const parent = document.querySelector(".products-sections .container");
    parent.insertBefore(btn, document.getElementById("typeFilters"));
}

function applySavedSession() {
    const saved = localStorage.getItem("currentUser");
    if (saved) {
        currentUser = JSON.parse(saved);
    }
}

function setupUiHandlers() {
    loadMoreBtn.addEventListener("click", () => rerenderProducts(false));

    searchInput.addEventListener("input", () => {
        const value = searchInput.value.trim().toLowerCase();
        filteredProducts = currentProducts.filter((p) => p.name.toLowerCase().includes(value));
        rerenderProducts(true);
    });

    window.addEventListener("scroll", () => {
        scrollBtn.style.display = document.documentElement.scrollTop > 200 ? "block" : "none";
    });
    scrollBtn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });

    profileIcon.addEventListener("click", openAuthModal);
    closeModalBtn.addEventListener("click", closeAuthModal);
    window.addEventListener("click", (event) => {
        if (event.target === authModal) closeAuthModal();
    });

    loginTab.addEventListener("click", showLoginTab);
    registerTab.addEventListener("click", showRegisterTab);
    loginForm.addEventListener("submit", loginUser);
    registerForm.addEventListener("submit", registerUser);

    const cartIcon = document.querySelector(".icons svg:nth-child(2)");
    cartIcon.style.cursor = "pointer";
    cartIcon.addEventListener("click", openCart);
    cartOverlay.addEventListener("click", closeCart);
}

document.addEventListener("DOMContentLoaded", async () => {
    applySavedSession();
    setupUiHandlers();
    showLoginTab();
    await reloadProducts();
    ensureAdminButton();
});

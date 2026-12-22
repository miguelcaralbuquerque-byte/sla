const productCards = [...document.querySelectorAll(".product-card")];
const filterButtons = [...document.querySelectorAll(".tab")];
const searchInput = document.querySelector("#search-input");
const emptyState = document.querySelector("#empty-state");
const cartCount = document.querySelector("#cart-count");
const cartPanel = document.querySelector("#cart-panel");
const cartItemsContainer = document.querySelector("#cart-items");
const cartTotal = document.querySelector("#cart-total");
const resultsCount = document.querySelector("#results-count");
const sortProducts = document.querySelector("#sort-products");
const checkoutLink = document.querySelector(".cart-checkout");
const toast = document.querySelector("#toast");
const productGrid = document.querySelector("#product-grid");
const WHATSAPP_NUMBER = "5500000000000";

let activeFilter = "todos";
let cart = [];
let toastTimeout;

function filterProducts() {
  const normalizeText = (value) => value.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const query = normalizeText(searchInput.value.trim());
  let visibleCount = 0;

  productCards.forEach((card) => {
    const matchesCategory = activeFilter === "todos" || card.dataset.category === activeFilter;
    const searchableText = normalizeText(`${card.dataset.name} ${card.dataset.category}`);
    const matchesSearch = searchableText.includes(query);
    const visible = matchesCategory && matchesSearch;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });

  emptyState.hidden = visibleCount > 0;
  resultsCount.textContent = `${visibleCount} ${visibleCount === 1 ? "produto" : "produtos"}`;
}

function formatPrice(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function sortProductCards() {
  const sortBy = sortProducts.value;
  const sortedCards = [...productCards];

  if (sortBy === "price-asc" || sortBy === "price-desc") {
    const direction = sortBy === "price-asc" ? 1 : -1;
    sortedCards.sort((first, second) => {
      const firstPrice = Number(first.querySelector(".add-cart").dataset.price);
      const secondPrice = Number(second.querySelector(".add-cart").dataset.price);
      return (firstPrice - secondPrice) * direction;
    });
  } else if (sortBy === "name") {
    sortedCards.sort((first, second) => first.dataset.name.localeCompare(second.dataset.name, "pt-BR"));
  }

  productGrid.append(...sortedCards);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = itemCount;
  cartItemsContainer.replaceChildren();
  checkoutLink.hidden = cart.length === 0;

  const orderLines = cart.map((item) => `${item.quantity}x ${item.name} - ${formatPrice(item.price * item.quantity)}`);
  const orderMessage = `Ol%C3%A1%2C%20quero%20finalizar%20meu%20pedido%3A%0A${encodeURIComponent(orderLines.join("\n"))}%0A%0ATotal%3A%20${encodeURIComponent(formatPrice(total))}`;
  checkoutLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${orderMessage}`;

  if (cart.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-state";
    emptyMessage.textContent = "Seu carrinho está vazio.";
    cartItemsContainer.append(emptyMessage);
  } else {
    cart.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      const details = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = item.name;
      const price = document.createElement("small");
      price.textContent = `${item.quantity} × ${formatPrice(item.price)}`;
      details.append(name, price);

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.textContent = "Remover";
      removeButton.setAttribute("aria-label", `Remover ${item.name} do carrinho`);
      removeButton.addEventListener("click", () => {
        cart = cart.filter((cartItem) => cartItem.name !== item.name);
        renderCart();
      });

      row.append(details, removeButton);
      cartItemsContainer.append(row);
    });
  }

  cartTotal.textContent = formatPrice(total);
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((tab) => tab.classList.toggle("active", tab === button));
    filterProducts();
  });
});

sortProducts.addEventListener("change", sortProductCards);

document.querySelectorAll("[data-nav-filter], [data-category]").forEach((link) => {
  link.addEventListener("click", () => {
    const category = link.dataset.navFilter || link.dataset.category;
    if (!category) return;
    activeFilter = category;
    filterButtons.forEach((tab) => tab.classList.toggle("active", tab.dataset.filter === category));
    filterProducts();
  });
});

searchInput.addEventListener("input", filterProducts);
document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#produtos").scrollIntoView({ behavior: "smooth" });
  filterProducts();
});

document.querySelectorAll(".add-cart").forEach((button) => {
  button.addEventListener("click", () => {
    const existing = cart.find((item) => item.name === button.dataset.product);
    if (existing) existing.quantity += 1;
    else cart.push({ name: button.dataset.product, price: Number(button.dataset.price), quantity: 1 });
    renderCart();
    filterProducts();
    showToast(`${button.dataset.product} adicionado ao carrinho.`);
  });
});

document.querySelectorAll(".favorite").forEach((button) => {
  button.addEventListener("click", () => {
    const isFavorite = button.classList.toggle("is-favorite");
    button.textContent = isFavorite ? "♥" : "♡";
    button.setAttribute("aria-pressed", String(isFavorite));
  });
});

document.querySelector("#cart-button").addEventListener("click", () => {
  cartPanel.hidden = !cartPanel.hidden;
});
document.querySelector("#close-cart").addEventListener("click", () => {
  cartPanel.hidden = true;
});

document.querySelector("#promo-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const formMessage = document.querySelector("#form-message");
  formMessage.textContent = "Use o cupom NEXO15 na sua primeira compra.";
  event.currentTarget.reset();
});

renderCart();

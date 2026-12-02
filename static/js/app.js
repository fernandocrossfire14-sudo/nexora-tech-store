let products = [];
let activeCategory = "Todos";
let cart = JSON.parse(localStorage.getItem("nexora_cart") || "[]");

const money = value => value.toLocaleString("pt-BR", {style:"currency", currency:"BRL"});
const grid = document.getElementById("productGrid");

async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("Falha ao carregar catálogo");
    products = await response.json();
    renderProducts();
    renderCart();
  } catch (error) {
    grid.innerHTML = '<div class="no-results">Não foi possível carregar os produtos. Atualize a página.</div>';
  }
}

function renderProducts() {
  const term = document.getElementById("searchInput").value.trim().toLowerCase();
  const filtered = products.filter(p =>
    (activeCategory === "Todos" || p.category === activeCategory) &&
    (p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term))
  );
  if (!filtered.length) {
    grid.innerHTML = '<div class="no-results">Nenhum produto encontrado. Tente outra busca.</div>';
    return;
  }
  grid.innerHTML = filtered.map(p => `
    <article class="product-card">
      <div class="product-visual">${p.tag ? `<span class="tag">${p.tag}</span>` : ""}<img class="product-photo" src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><span class="product-emoji fallback-emoji">${p.emoji}</span></div>
      <div class="product-info">
        <span class="category">${p.category}</span><h3>${p.name}</h3><p>${p.description}</p>
        <div class="price-row"><span class="price">${money(p.price)}</span>${p.oldPrice ? `<span class="old-price">${money(p.oldPrice)}</span>` : ""}</div>
        <button class="add-btn" onclick="addToCart(${p.id})">ADICIONAR AO CARRINHO +</button>
      </div>
    </article>`).join("");
}

function saveCart() {
  localStorage.setItem("nexora_cart", JSON.stringify(cart));
  renderCart();
}
function addToCart(id) {
  const item = cart.find(x => x.id === id);
  if (item) item.qty++;
  else cart.push({id, qty:1});
  saveCart();
  openCart();
}
function changeQty(id, delta) {
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(x => x.id !== id);
  saveCart();
}
function renderCart() {
  const count = cart.reduce((sum, x) => sum + x.qty, 0);
  document.getElementById("cartCount").textContent = count;
  const itemsEl = document.getElementById("cartItems");
  let total = 0;
  if (!cart.length) itemsEl.innerHTML = '<p class="empty-cart">Seu carrinho está vazio.</p>';
  else itemsEl.innerHTML = cart.map(item => {
    const p = products.find(x => x.id === item.id);
    if (!p) return "";
    total += p.price * item.qty;
    return `<div class="cart-item"><div><b>${p.name}</b><small>${money(p.price)} cada</small></div><div class="quantity"><button onclick="changeQty(${p.id},-1)">−</button><span>${item.qty}</span><button onclick="changeQty(${p.id},1)">+</button></div></div>`;
  }).join("");
  document.getElementById("cartTotal").textContent = money(total);
}
function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("backdrop").classList.add("show");
}
function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("backdrop").classList.remove("show");
}
function cartTotalValue() {
  return cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

function submitCheckout(event) {
  event.preventDefault();
  if (!cart.length) { alert("Seu carrinho está vazio."); return; }

  const form = document.getElementById("checkoutForm");
  if (!form.reportValidity()) return;

  const name = document.getElementById("customerName").value.trim();
  const payment = document.getElementById("paymentMethod").value;
  const installments = document.getElementById("installments").value;
  const total = cartTotalValue();
  const orderNumber = "NX-" + Date.now().toString().slice(-8);
  const paymentText = payment === "Cartão de crédito"
    ? payment + " em " + installments + "x"
    : payment;

  // Finalização apenas demonstrativa: não envia dados para serviços externos.
  document.getElementById("orderSuccess").innerHTML =
    '<div class="success-icon">✓</div>' +
    '<div class="eyebrow">COMPRA CONCLUÍDA</div>' +
    '<h3>Pedido confirmado, ' + escapeHtml(name) + '!</h3>' +
    '<p>Seu pedido fictício <b>' + orderNumber + '</b> foi registrado nesta demonstração.</p>' +
    '<div class="success-details"><span>Total</span><b>' + money(total) + '</b><span>Pagamento escolhido</span><b>' + escapeHtml(paymentText) + '</b></div>' +
    '<small>Nenhuma cobrança foi realizada. Obrigado por conhecer a NEXORA TECH STORE!</small>' +
    '<button type="button" class="btn primary full" id="newShopping">Continuar navegando</button>';
  document.getElementById("orderSuccess").hidden = false;
  form.hidden = true;
  cart = [];
  saveCart();
  document.getElementById("newShopping").addEventListener("click", () => {
    document.getElementById("orderSuccess").hidden = true;
    form.reset();
    form.hidden = false;
    document.getElementById("installmentsField").hidden = true;
    closeCart();
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[character]);
}

document.getElementById("searchInput").addEventListener("input", renderProducts);
document.getElementById("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter").forEach(x => x.classList.toggle("active", x === button));
  renderProducts();
});
document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("backdrop").addEventListener("click", closeCart);
document.getElementById("checkout").addEventListener("click", () => {
  document.getElementById("checkoutForm").scrollIntoView({behavior:"smooth", block:"start"});
});
document.getElementById("paymentMethod").addEventListener("change", event => {
  const isCredit = event.target.value === "Cartão de crédito";
  document.getElementById("installmentsField").hidden = !isCredit;
});
document.getElementById("checkoutForm").addEventListener("submit", submitCheckout);
loadProducts();

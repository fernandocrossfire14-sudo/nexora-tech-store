const SUPPORT_NUMBER = "5521992414041";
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
function openCheckout() {
  if (!cart.length) { alert("Adicione pelo menos um produto ao carrinho."); return; }
  document.getElementById("checkoutTotal").textContent = money(cartTotalValue());
  document.getElementById("checkoutModal").classList.add("show");
  document.getElementById("checkoutBackdrop").classList.add("show");
  closeCart();
}
function closeCheckout() {
  document.getElementById("checkoutModal").classList.remove("show");
  document.getElementById("checkoutBackdrop").classList.remove("show");
}
function submitCheckout(event) {
  event.preventDefault();
  if (!cart.length) { alert("Seu carrinho está vazio."); closeCheckout(); return; }
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const payment = document.getElementById("paymentMethod").value;
  const installments = document.getElementById("installments").value;
  if (!name || !phone || !address || !payment) return;
  let total = 0;
  const lines = cart.map(item => {
    const p = products.find(x => x.id === item.id);
    if (!p) return "";
    total += p.price * item.qty;
    return `• ${p.name} — ${item.qty}x — ${money(p.price * item.qty)}`;
  }).filter(Boolean);
  const paymentLine = payment === "Cartão de crédito"
    ? `${payment} — ${installments}x de ${money(total / Number(installments))}`
    : payment;
  const message = `Olá! Quero finalizar meu pedido na NEXORA TECH STORE.\n\n*DADOS DO CLIENTE*\nNome: ${name}\nTelefone: ${phone}\nEndereço/bairro: ${address}\n\n*PRODUTOS*\n${lines.join("\n")}\n\n*Total: ${money(total)}*\nForma de pagamento: ${paymentLine}\n\nPedido demonstrativo, sem cobrança online.`;
  window.open(`https://wa.me/${SUPPORT_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  closeCheckout();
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
document.getElementById("checkout").addEventListener("click", openCheckout);
document.getElementById("closeCheckout").addEventListener("click", closeCheckout);
document.getElementById("checkoutBackdrop").addEventListener("click", closeCheckout);
document.getElementById("paymentMethod").addEventListener("change", event => {
  const isCredit = event.target.value === "Cartão de crédito";
  document.getElementById("installmentsField").hidden = !isCredit;
});
document.getElementById("checkoutForm").addEventListener("submit", submitCheckout);
loadProducts();

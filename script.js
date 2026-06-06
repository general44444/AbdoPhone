/* ===================================================================
   Abdo Phones — script.js
   Shopping cart (LocalStorage) + slide-out sidebar + product catalog
   =================================================================== */

/* ---------- Product Catalog ---------- */
const PRODUCTS = [
  {
    id: "iphone15pro",
    title: "iPhone 15 Pro",
    desc: "Titanyum tasarım, A17 Pro çip ve 48MP ana kamera. Profesyonel performans cebinizde.",
    price: 64999,
    img: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "galaxys24ultra",
    title: "Samsung Galaxy S24 Ultra",
    desc: "200MP kamera, yerleşik S Pen ve Galaxy AI ile sınırları zorlayan bir deneyim.",
    price: 72499,
    img: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "iphone15",
    title: "iPhone 15",
    desc: "Dynamic Island, USB-C ve gelişmiş 48MP kamera sistemi. Renkli ve güçlü.",
    price: 52999,
    img: "https://images.unsplash.com/photo-1592286927505-1def25115558?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "pixel8pro",
    title: "Google Pixel 8 Pro",
    desc: "Google Tensor G3 işlemci ve yapay zeka destekli kamera. Saf Android deneyimi.",
    price: 48999,
    img: "https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "galaxyzflip5",
    title: "Samsung Galaxy Z Flip5",
    desc: "Katlanabilir tasarım, geniş kapak ekranı ve cebe sığan kompakt yapısıyla geleceği keşfedin.",
    price: 56499,
    img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "xiaomi14pro",
    title: "Xiaomi 14 Pro",
    desc: "Leica optikli kamera, Snapdragon 8 Gen 3 ve hızlı şarj teknolojisi ile premium değer.",
    price: 41999,
    img: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80"
  }
];

/* ---------- Currency formatting (Turkish Lira) ---------- */
function formatTRY(amount) {
  return new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount) + " ₺";
}

/* ---------- Cart state (LocalStorage) ---------- */
const CART_KEY = "abdoPhonesCart";

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
  updateCount();
}
function addToCart(id) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (item) { item.qty += 1; }
  else { cart.push({ id, qty: 1 }); }
  saveCart(cart);
  openCart();
  const p = PRODUCTS.find(p => p.id === id);
  showToast(`${p ? p.title : "Ürün"} sepete eklendi`);
}
function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  const next = item.qty <= 0 ? cart.filter(i => i.id !== id) : cart;
  saveCart(next);
}
function removeFromCart(id) {
  saveCart(getCart().filter(i => i.id !== id));
}
function clearCart() {
  saveCart([]);
}

/* ---------- Count badge ---------- */
function updateCount() {
  const total = getCart().reduce((s, i) => s + i.qty, 0);
  const badge = document.getElementById("cartCount");
  if (!badge) return;
  badge.textContent = total;
  badge.classList.toggle("show", total > 0);
}

/* ---------- Render sidebar ---------- */
function renderCart() {
  const wrap = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");
  if (!wrap) return;
  const cart = getCart();

  if (cart.length === 0) {
    wrap.innerHTML = '<div class="cart-empty">Sepetiniz şu anda boş.<br>Premium cihazlarımızı keşfedin.</div>';
    if (totalEl) totalEl.textContent = formatTRY(0);
    return;
  }

  let total = 0;
  wrap.innerHTML = cart.map(ci => {
    const p = PRODUCTS.find(p => p.id === ci.id);
    if (!p) return "";
    total += p.price * ci.qty;
    return `
      <div class="cart-item">
        <img src="${p.img}" alt="${p.title}">
        <div class="ci-info">
          <h4>${p.title}</h4>
          <div class="ci-price">${formatTRY(p.price)}</div>
          <div class="ci-controls">
            <button class="qty-btn" onclick="changeQty('${p.id}', -1)" aria-label="Azalt">−</button>
            <span class="qty-num">${ci.qty}</span>
            <button class="qty-btn" onclick="changeQty('${p.id}', 1)" aria-label="Artır">+</button>
            <button class="ci-remove" onclick="removeFromCart('${p.id}')">Kaldır</button>
          </div>
        </div>
      </div>`;
  }).join("");
  if (totalEl) totalEl.textContent = formatTRY(total);
}

/* ---------- Open / close sidebar ---------- */
function openCart() {
  document.getElementById("cartSidebar")?.classList.add("open");
  document.getElementById("cartOverlay")?.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  document.getElementById("cartSidebar")?.classList.remove("open");
  document.getElementById("cartOverlay")?.classList.remove("open");
  document.body.style.overflow = "";
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  requestAnimationFrame(() => t.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Render product grid (shop page) ---------- */
function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;
  grid.innerHTML = PRODUCTS.map(p => `
    <div class="product-card reveal">
      <div class="product-img"><img src="${p.img}" alt="${p.title}"></div>
      <div class="product-body">
        <h3>${p.title}</h3>
        <p class="desc">${p.desc}</p>
        <div class="product-foot">
          <span class="product-price">${formatTRY(p.price)}</span>
          <button class="btn btn-primary" onclick="addToCart('${p.id}')">Sepete Ekle</button>
        </div>
      </div>
    </div>`).join("");
  observeReveal();
}

/* ---------- Render featured deals (home page) ---------- */
function renderFeatured() {
  const grid = document.getElementById("featuredGrid");
  if (!grid) return;
  const featured = PRODUCTS.slice(0, 3);
  grid.innerHTML = featured.map(p => `
    <div class="product-card reveal">
      <div class="product-img"><img src="${p.img}" alt="${p.title}"></div>
      <div class="product-body">
        <h3>${p.title}</h3>
        <p class="desc">${p.desc}</p>
        <div class="product-foot">
          <span class="product-price">${formatTRY(p.price)}</span>
          <button class="btn btn-primary" onclick="addToCart('${p.id}')">Sepete Ekle</button>
        </div>
      </div>
    </div>`).join("");
  observeReveal();
}

/* ---------- Mobile nav toggle ---------- */
function toggleNav() {
  document.getElementById("navLinks")?.classList.toggle("open");
}

/* ---------- Scroll reveal ---------- */
function observeReveal() {
  const els = document.querySelectorAll(".reveal:not(.in)");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add("in"), i * 80);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

/* ---------- Contact form ---------- */
function handleContact(e) {
  e.preventDefault();
  document.getElementById("formMsg")?.classList.add("show");
  e.target.reset();
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderFeatured();
  renderCart();
  updateCount();
  observeReveal();

  document.getElementById("cartTrigger")?.addEventListener("click", openCart);
  document.getElementById("cartClose")?.addEventListener("click", closeCart);
  document.getElementById("cartOverlay")?.addEventListener("click", closeCart);
  document.getElementById("clearCartBtn")?.addEventListener("click", clearCart);
  document.getElementById("navToggle")?.addEventListener("click", toggleNav);
  document.getElementById("contactForm")?.addEventListener("submit", handleContact);

  // Sync cart across tabs
  window.addEventListener("storage", (e) => {
    if (e.key === CART_KEY) { renderCart(); updateCount(); }
  });
});

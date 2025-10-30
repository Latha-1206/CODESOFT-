// ----- SAMPLE PRODUCTS -----
const PRODUCTS = [
  { id: "p1", title: "Casual Sneakers", price: 1499, desc: "Comfortable everyday sneakers", img: "https://picsum.photos/seed/sneaker/400/300" },
  { id: "p2", title: "Wireless Headphones", price: 2499, desc: "Noise-cancelling over-ear headphones", img: "https://picsum.photos/seed/headphone/400/300" },
  { id: "p3", title: "Smart Watch", price: 3999, desc: "Fitness tracking with heart-rate", img: "https://picsum.photos/seed/watch/400/300" },
  { id: "p4", title: "Classic Tee", price: 499, desc: "Soft cotton t-shirt", img: "https://picsum.photos/seed/tshirt/400/300" },
  { id: "p5", title: "Backpack", price: 1299, desc: "Water-resistant laptop backpack", img: "https://picsum.photos/seed/backpack/400/300" },
  { id: "p6", title: "Sunglasses", price: 799, desc: "UV-protection stylish sunglasses", img: "https://picsum.photos/seed/sunglasses/400/300" }
];

// ----- STATE & STORAGE -----
const CART_KEY = "mini_shop_cart_v1";
let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

// ----- DOM ELEMENTS -----
const productsEl = document.getElementById("products");
const cartBtn = document.getElementById("cartBtn");
const cartCountEl = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const closeCart = document.getElementById("closeCart");
const clearCartBtn = document.getElementById("clearCartBtn");
const checkoutBtn = document.getElementById("checkoutBtn");
const searchInput = document.getElementById("search");

// Modal
const modal = document.getElementById("modal");
const modalImg = document.getElementById("modalImg");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalPrice = document.getElementById("modalPrice");
const addToCartFromModal = document.getElementById("addToCartFromModal");
const closeModal = document.getElementById("closeModal");

let lastViewedProductId = null;

// ----- RENDERING -----
function renderProducts(list = PRODUCTS) {
  productsEl.innerHTML = "";
  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <h4>${p.title}</h4>
      <p>${p.desc}</p>
      <div class="price">₹${p.price}</div>
      <div class="actions">
        <button class="btn btn-outline" data-id="${p.id}" onclick="viewProduct('${p.id}')">View</button>
        <button class="btn btn-primary" onclick="addToCart('${p.id}')">Add to cart</button>
      </div>
    `;
    productsEl.appendChild(card);
  });
}

function renderCart() {
  cartItemsEl.innerHTML = "";
  if (cart.length === 0) {
    cartItemsEl.innerHTML = "<p>Your cart is empty.</p>";
    cartTotalEl.textContent = "0";
    cartCountEl.textContent = "0";
    return;
  }
  cart.forEach(item => {
    const p = PRODUCTS.find(x => x.id === item.id);
    const el = document.createElement("div");
    el.className = "cart-item";
    el.innerHTML = `
      <img src="${p.img}" alt="${p.title}" />
      <div class="meta">
        <div><strong>${p.title}</strong></div>
        <div style="color:#6b7280">₹${p.price} × ${item.qty}</div>
      </div>
      <div style="display:flex; gap:6px; align-items:center;">
        <button onclick="changeQty('${item.id}', -1)" class="muted">-</button>
        <div>${item.qty}</div>
        <button onclick="changeQty('${item.id}', 1)" class="muted">+</button>
        <button onclick="removeItem('${item.id}')" class="muted">🗑</button>
      </div>
    `;
    cartItemsEl.appendChild(el);
  });
  const total = cart.reduce((s, it) => {
    const p = PRODUCTS.find(x => x.id === it.id);
    return s + p.price * it.qty;
  }, 0);
  cartTotalEl.textContent = total;
  cartCountEl.textContent = cart.reduce((c, i) => c + i.qty, 0);
}

// ----- CART OPERATIONS -----
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
}

function addToCart(id, qty = 1) {
  const index = cart.findIndex(i => i.id === id);
  if (index >= 0) cart[index].qty += qty;
  else cart.push({ id, qty });
  saveCart();
  // brief visual feedback
  cartBtn.animate([{ transform: "scale(1.0)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 220 });
  openCart();
}

// called from cart buttons
function changeQty(id, delta) {
  const idx = cart.findIndex(i => i.id === id);
  if (idx < 0) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart();
}

function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
}

function clearCart() {
  if (!confirm("Clear all items from cart?")) return;
  cart = [];
  saveCart();
}

// ----- UI: open/close cart -----
function openCart() {
  renderCart();
  cartDrawer.classList.remove("hidden");
}
function closeCartDrawer() {
  cartDrawer.classList.add("hidden");
}

cartBtn.addEventListener("click", () => {
  renderCart();
  cartDrawer.classList.toggle("hidden");
});
closeCart.addEventListener("click", closeCartDrawer);
clearCartBtn.addEventListener("click", clearCart);

// Checkout (mock)
checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) return alert("Your cart is empty.");
  const name = prompt("Enter your name for the order:");
  if (!name) return;
  // simple simulated order success
  alert(`Thanks ${name}! Your order of ₹${cart.reduce((s,i)=>s + PRODUCTS.find(p=>p.id===i.id).price * i.qty,0)} was placed (demo).`);
  cart = [];
  saveCart();
  closeCartDrawer();
});

// ----- PRODUCT VIEW MODAL -----
function viewProduct(id){
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p) return;
  lastViewedProductId = id;
  modalImg.src = p.img;
  modalTitle.textContent = p.title;
  modalDesc.textContent = p.desc;
  modalPrice.textContent = p.price;
  addToCartFromModal.onclick = ()=> { addToCart(id); closeModalBtn(); };
  modal.classList.remove("hidden");
}
function closeModalBtn(){ modal.classList.add("hidden"); lastViewedProductId = null; }
closeModal.addEventListener("click", closeModalBtn);
modal.addEventListener("click", (e)=> { if(e.target===modal) closeModalBtn(); });

// ----- SEARCH -----
searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) renderProducts();
  else renderProducts(PRODUCTS.filter(p => p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)));
});

// ----- INIT -----
renderProducts();
renderCart();

// expose a few functions for inline onclick handlers
window.addToCart = addToCart;
window.viewProduct = viewProduct;
window.changeQty = changeQty;
window.removeItem = removeItem;

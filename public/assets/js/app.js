const API_BASE = '';

function money(n){
  const x = Number(n || 0);
  return x.toLocaleString('pt-BR', { style:'currency', currency:'BRL' });
}

function normalizeId(p){
  return String(p?.id ?? p?._id);
}

function getCart(){
  try{
    const raw = JSON.parse(localStorage.getItem('cart') || '[]');
    if (!Array.isArray(raw)) return [];
    // expected: [{id, quantity}]
    return raw.map(it => ({ id: String(it.id ?? it._id), quantity: Number(it.quantity ?? 1) }));
  }catch{return []}
}

function setCart(items){
  localStorage.setItem('cart', JSON.stringify(items));
}

function cartCount(){
  return getCart().reduce((s,it)=> s + (Number(it.quantity)||0), 0);
}

function updateHeaderCartCount(){
  const el = document.getElementById('cartCount');
  if (el) el.textContent = cartCount();
}

function renderProducts(list){
  const grid = document.getElementById('productsGrid');
  if(!grid) return;

  grid.innerHTML = list.map(p => {
    const id = normalizeId(p);
    const shortDesc = (p.description || '').slice(0, 88);
    return `
      <article class="product" data-id="${id}">
        <div class="product-media">
          <img src="${p.image}" alt="${escapeHtml(p.name)}">
        </div>
        <div class="product-body">
          <div class="product-top">
            <h4>${escapeHtml(p.name)}</h4>
            <span class="tag">${escapeHtml(p.brand || 'Ateliê')}</span>
          </div>
          <div class="price">${money(p.price)}</div>
          <div class="desc">${escapeHtml(shortDesc)}${(p.description||'').length>88?'…':''}</div>
          <div class="product-actions">
            <button class="btn btn-ghost" onclick="goToProduct('${id}')">View details</button>
            <button class="btn btn-primary" onclick="addToCart('${id}')">Add</button>

          </div>
        </div>
      </article>
    `;
  }).join('');
}

function escapeHtml(str){
  return String(str ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'<','>':'>','"':'"',"'":'&#039;'}[c]));
}

async function loadProducts(){
  const res = await fetch(`${API_BASE}/api/products`);
  return res.json();
}

function applyFilters(products){
  const category = document.getElementById('categorySelect')?.value || '';
  const search = document.getElementById('searchInput')?.value?.trim().toLowerCase() || '';
  const maxPrice = Number(document.getElementById('priceRange')?.value || '500');
  const valEl = document.getElementById('priceValue');
  if(valEl) valEl.textContent = money(maxPrice);

  let list = products;
  if(category) list = list.filter(p => p.category === category);
  if(search) list = list.filter(p => (p.name||'').toLowerCase().includes(search));
  list = list.filter(p => Number(p.price) <= maxPrice);
  return list;
}

function wireIndex(){
  const heroBtn = document.getElementById('seeCollection');
  if(heroBtn) heroBtn.addEventListener('click', () => {
    document.getElementById('collection')?.scrollIntoView({behavior:'smooth'});
  });

  const categorySelect = document.getElementById('categorySelect');
  const searchInput = document.getElementById('searchInput');
  const priceRange = document.getElementById('priceRange');

  let lastProducts = [];

  async function refresh(){
    const list = applyFilters(lastProducts);
    renderProducts(list);
  }

  (async () => {
    updateHeaderCartCount();
    lastProducts = await loadProducts();
    renderProducts(lastProducts);

    categorySelect?.addEventListener('change', refresh);
    priceRange?.addEventListener('input', refresh);
    searchInput?.addEventListener('input', () => {
      window.clearTimeout(window.__searchT);
      window.__searchT = window.setTimeout(refresh, 150);
    });
  })();
}

function goToProduct(id){
  localStorage.setItem('productId', id);
  window.location.href = '/product.html';
}

async function loadProductForDetail(){
  const productId = localStorage.getItem('productId');
  const products = await loadProducts();
  return products.find(p => normalizeId(p) === String(productId));
}

function qtyStepper(){
  const minus = document.getElementById('qtyMinus');
  const plus = document.getElementById('qtyPlus');
  const qty = document.getElementById('qtyValue');
  const addBtn = document.getElementById('addToCartBtn');

  if(!minus || !plus || !qty || !addBtn) return;

  function setQty(n){
    const v = Math.max(1, Math.min(99, n));
    qty.textContent = String(v);
    addBtn.dataset.qty = String(v);
  }

  minus.addEventListener('click', () => setQty(Number(qty.textContent) - 1));
  plus.addEventListener('click', () => setQty(Number(qty.textContent) + 1));
  setQty(1);
}

async function wireProduct(){
  updateHeaderCartCount();

  const p = await loadProductForDetail();
  const mount = document.getElementById('productDetail');
  if(!mount) return;

  if(!p){
    mount.innerHTML = `<div class="empty">Product not found.</div>`;
    return;
  }

  mount.innerHTML = `
    <div class="breadcrumb">
      <a href="/index.html">Home</a> / <span>${escapeHtml(p.category || 'Perfumes')}</span>
    </div>

    <div class="product-layout">
      <div class="gallery">
        <img src="${p.image}" alt="${escapeHtml(p.name)}">
      </div>

      <div class="panel">
        <h2>${escapeHtml(p.name)}</h2>
        <div class="meta">
          <span class="tag">${escapeHtml(p.brand || 'Ateliê')}</span>
          <span class="tag">${escapeHtml(p.category || '')}</span>
        </div>

        <div class="price">${money(p.price)}</div>
        <p>${escapeHtml(p.description || '')}</p>

        <div class="qty-row">
            <button id="qtyMinus" aria-label="Decrease quantity">−</button>
          <span id="qtyValue">1</span>
          <button id="qtyPlus" aria-label="Increase quantity">+</button>
        </div>

        <div class="actions">
          <button class="btn btn-primary" id="addToCartBtn">Add to cart</button>
          <a class="btn" href="/cart.html">View cart</a>
        </div>
      </div>
    </div>
  `;

  qtyStepper();

  const btn = document.getElementById('addToCartBtn');
  btn.onclick = () => addToCart(normalizeId(p), Number(btn.dataset.qty || 1));
}

function addToCart(productId, qty = 1){
  const idStr = String(productId);
  const items = getCart();
  const existing = items.find(it => String(it.id) === idStr);
  if(existing) existing.quantity += Number(qty || 1);
  else items.push({ id: idStr, quantity: Number(qty || 1) });

  setCart(items);
  updateHeaderCartCount();
  flashToast('Added to cart');
}

function flashToast(text){
  const t = document.createElement('div');
  t.textContent = text;
  t.style.position='fixed';
  t.style.left='50%';
  t.style.bottom='24px';
  t.style.transform='translateX(-50%)';
  t.style.padding='12px 16px';
  t.style.borderRadius='999px';
  t.style.background='linear-gradient(135deg, rgba(255,79,216,.95), rgba(124,77,255,.95))';
  t.style.color='white';
  t.style.fontWeight='800';
  t.style.boxShadow='0 20px 60px rgba(0,0,0,.45)';
  t.style.zIndex=999;
  document.body.appendChild(t);
  setTimeout(()=> t.remove(), 1400);
}

async function wireCart(){
  updateHeaderCartCount();

  const mount = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  const emptyEl = document.getElementById('cartEmpty');
  const checkoutBtn = document.getElementById('checkoutBtn');

  const cart = getCart();
  if(!cart.length){
    if(emptyEl) emptyEl.style.display='block';
    if(mount) mount.innerHTML='';
    if(totalEl) totalEl.textContent = money(0);
    return;
  }

  const products = await loadProducts();
  const byId = new Map(products.map(p => [normalizeId(p), p]));

  let total = 0;
  const rows = cart.map(it => {
    const p = byId.get(String(it.id));
    const name = p?.name || 'Produto';
    const image = p?.image || '';
    const price = Number(p?.price || 0);
    const subtotal = price * Number(it.quantity || 0);
    total += subtotal;

    return `
      <div class="cart-item" data-id="${String(it.id)}">
        <img src="${image}" alt="${escapeHtml(name)}">
        <div>
          <h4>${escapeHtml(name)}</h4>
      <div class="muted">${money(price)} • ${p?.brand ? escapeHtml(p.brand) : 'Ateliê'}</div>
          <div class="muted">Subtotal: <b style="color:rgba(255,255,255,.92)">${money(subtotal)}</b></div>

        </div>
        <div class="right">
          <div class="qty">
            <button onclick="changeQty('${String(it.id)}', -1)">−</button>
            <input value="${Number(it.quantity || 0)}" inputmode="numeric" oninput="onQtyInput('${String(it.id)}', this.value)" />
            <button onclick="changeQty('${String(it.id)}', 1)">+</button>
          </div>
          <button class="btn" style="min-width:unset; padding:10px 12px" onclick="removeFromCart('${String(it.id)}')">Remove</button>

        </div>
      </div>
    `;
  }).join('');

  if(mount) mount.innerHTML = rows;
  if(totalEl) totalEl.textContent = money(total);

  if(checkoutBtn){
    checkoutBtn.onclick = () => {
      alert('Checkout demo: implement shipping/payment if desired.');
    };
  }
}

function removeFromCart(id){
  const items = getCart().filter(it => String(it.id) !== String(id));
  setCart(items);
  wireCart();
}

function changeQty(id, delta){
  const items = getCart();
  const it = items.find(x => String(x.id) === String(id));
  if(!it) return;
  it.quantity = Math.max(0, Number(it.quantity || 0) + Number(delta || 0));
  if(it.quantity === 0) {
    const next = items.filter(x => String(x.id) !== String(id));
    setCart(next);
  } else {
    setCart(items);
  }
  updateHeaderCartCount();
  wireCart();
}

function onQtyInput(id, value){
  const n = Math.max(0, Math.min(99, parseInt(String(value||'0'), 10) || 0));
  const items = getCart();
  const it = items.find(x => String(x.id) === String(id));
  if(!it) return;
  it.quantity = n;
  if(n === 0) setCart(items.filter(x => String(x.id) !== String(id)));
  else setCart(items);
  updateHeaderCartCount();
  wireCart();
}

// Init routing by filename
window.addEventListener('DOMContentLoaded', () => {
  if(document.getElementById('productsGrid')) wireIndex();
  if(document.getElementById('productDetail')) wireProduct();
  if(document.getElementById('cartItems')) wireCart();

  // cart badge sync
  updateHeaderCartCount();
});



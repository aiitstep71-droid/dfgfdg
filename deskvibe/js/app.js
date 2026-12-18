import { PRODUCTS, formatPrice } from './data.js';
import { loadCart, saveCart, loadFavorites, saveFavorites } from './storage.js';
import { validatePromoCode, validateOrderForm } from './validators.js';
import {
  renderCategoryButtons,
  renderProducts,
  renderCartItems,
  renderProductModalContent,
  renderOrderErrors,
  showToast
} from './ui.js';

const MAX_QTY = 99;
const productsById = new Map(PRODUCTS.map((item) => [item.id, item]));
const categories = ['Все', ...new Set(PRODUCTS.map((item) => item.category))];

const state = {
  search: '',
  category: 'Все',
  sort: 'popular',
  onlyFavorites: false,
  cart: loadCart(),
  favorites: loadFavorites(),
  promo: null
};

const els = {
  categoryFilters: document.getElementById('categoryFilters'),
  catalogGrid: document.getElementById('catalogGrid'),
  resultsCount: document.getElementById('resultsCount'),
  searchInput: document.getElementById('searchInput'),
  sortSelect: document.getElementById('sortSelect'),
  favoritesFilterBtn: document.getElementById('favoritesFilterBtn'),
  favoritesBadge: document.getElementById('favoritesBadge'),
  cartToggleBtn: document.getElementById('cartToggleBtn'),
  cartBadge: document.getElementById('cartBadge'),
  cartDrawer: document.getElementById('cartDrawer'),
  cartBackdrop: document.getElementById('cartBackdrop'),
  cartCloseBtn: document.getElementById('cartCloseBtn'),
  cartItems: document.getElementById('cartItems'),
  cartSubtotal: document.getElementById('cartSubtotal'),
  cartDiscountRow: document.getElementById('cartDiscountRow'),
  cartDiscount: document.getElementById('cartDiscount'),
  cartTotal: document.getElementById('cartTotal'),
  promoForm: document.getElementById('promoForm'),
  promoInput: document.getElementById('promoInput'),
  promoMessage: document.getElementById('promoMessage'),
  checkoutOpenBtn: document.getElementById('checkoutOpenBtn'),
  productModal: document.getElementById('productModal'),
  productModalBody: document.getElementById('productModalBody'),
  checkoutModal: document.getElementById('checkoutModal'),
  checkoutForm: document.getElementById('checkoutForm'),
  checkoutTotalSummary: document.getElementById('checkoutTotalSummary'),
  orderSuccess: document.getElementById('orderSuccess'),
  orderNumberText: document.getElementById('orderNumberText'),
  orderDoneBtn: document.getElementById('orderDoneBtn'),
  toast: document.getElementById('toast')
};

function getFilteredProducts() {
  const query = state.search.trim().toLowerCase();

  let list = PRODUCTS.filter((product) => {
    const matchesCategory = state.category === 'Все' || product.category === state.category;
    const matchesFavorite = !state.onlyFavorites || state.favorites.includes(product.id);
    const matchesQuery =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);

    return matchesCategory && matchesFavorite && matchesQuery;
  });

  list = [...list];
  switch (state.sort) {
    case 'price-asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'rating-desc':
      list.sort((a, b) => b.rating - a.rating);
      break;
    case 'name-asc':
      list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
      break;
    default:
      list.sort((a, b) => b.rating - a.rating || a.id - b.id);
  }

  return list;
}

function getCartTotals() {
  const subtotal = state.cart.reduce((sum, item) => {
    const product = productsById.get(item.id);
    return product ? sum + product.price * item.qty : sum;
  }, 0);

  const discount = state.promo
    ? (subtotal * state.promo.discountPercent) / 100
    : 0;

  return {
    itemCount: state.cart.reduce((sum, item) => sum + item.qty, 0),
    subtotal,
    discount,
    total: Math.max(0, subtotal - discount)
  };
}

function updateCatalogView() {
  renderCategoryButtons(els.categoryFilters, categories, state.category);
  const filtered = getFilteredProducts();
  renderProducts(els.catalogGrid, filtered, state.favorites);
  els.resultsCount.textContent = `Найдено товаров: ${filtered.length}`;
  els.favoritesBadge.textContent = String(state.favorites.length);
  els.favoritesFilterBtn.classList.toggle('is-active', state.onlyFavorites);
}

function updateCartView() {
  const { itemCount, subtotal, discount, total } = getCartTotals();

  renderCartItems(els.cartItems, state.cart, productsById);
  els.cartBadge.textContent = String(itemCount);
  els.cartSubtotal.textContent = formatPrice(subtotal);
  els.cartTotal.textContent = formatPrice(total);
  els.checkoutOpenBtn.disabled = state.cart.length === 0;

  if (state.promo && discount > 0) {
    els.cartDiscountRow.hidden = false;
    els.cartDiscount.textContent = `−${formatPrice(discount)}`;
  } else {
    els.cartDiscountRow.hidden = true;
    els.cartDiscount.textContent = '−0 ₸';
  }
}

function addToCart(productId) {
  const product = productsById.get(productId);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    const limit = Math.min(MAX_QTY, product.stock);
    if (existing.qty >= limit) {
      showToast(els.toast, `Доступно максимум ${limit} шт. этого товара`, 'error');
      return;
    }
    existing.qty += 1;
  } else {
    state.cart.push({ id: productId, qty: 1 });
  }

  saveCart(state.cart);
  updateCartView();
  showToast(els.toast, `Добавлено в корзину: ${product.name}`);
}

function updateQuantity(productId, delta) {
  const item = state.cart.find((entry) => entry.id === productId);
  const product = productsById.get(productId);
  if (!item || !product) return;

  const nextQty = item.qty + delta;
  const limit = Math.min(MAX_QTY, product.stock);

  if (nextQty <= 0) {
    removeFromCart(productId);
    return;
  }
  if (nextQty > limit) {
    showToast(els.toast, `В наличии только ${limit} шт.`, 'error');
    return;
  }

  item.qty = nextQty;
  saveCart(state.cart);
  updateCartView();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCart(state.cart);
  updateCartView();
}

function toggleFavorite(productId) {
  const product = productsById.get(productId);
  if (!product) return;

  const exists = state.favorites.includes(productId);
  if (exists) {
    state.favorites = state.favorites.filter((id) => id !== productId);
    showToast(els.toast, 'Убрано из избранного');
  } else {
    state.favorites.push(productId);
    showToast(els.toast, `Добавлено в избранное: ${product.name}`);
  }

  saveFavorites(state.favorites);
  updateCatalogView();

  if (els.productModal.classList.contains('is-open')) {
    renderProductModalContent(
      els.productModalBody,
      product,
      state.favorites.includes(productId)
    );
  }
}

function openCart() {
  els.cartDrawer.classList.add('is-open');
  els.cartBackdrop.classList.add('is-open');
  els.cartDrawer.setAttribute('aria-hidden', 'false');
}

function closeCart() {
  els.cartDrawer.classList.remove('is-open');
  els.cartBackdrop.classList.remove('is-open');
  els.cartDrawer.setAttribute('aria-hidden', 'true');
}

function openModal(modal) {
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal(modal) {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

function resetFilters() {
  state.search = '';
  state.category = 'Все';
  state.sort = 'popular';
  state.onlyFavorites = false;
  els.searchInput.value = '';
  els.sortSelect.value = 'popular';
  updateCatalogView();
}

function handleDocumentClick(event) {
  const target = event.target.closest('[data-action], [data-category], [data-close-modal]');
  if (!target) return;

  if (target.dataset.category) {
    state.category = target.dataset.category;
    updateCatalogView();
    return;
  }

  if (target.dataset.closeModal) {
    const modal = document.getElementById(target.dataset.closeModal);
    if (modal) closeModal(modal);
    return;
  }

  const action = target.dataset.action;
  const id = Number(target.dataset.id);

  switch (action) {
    case 'add-to-cart':
      addToCart(id);
      break;
    case 'toggle-fav':
      toggleFavorite(id);
      break;
    case 'view-product': {
      const product = productsById.get(id);
      if (product) {
        renderProductModalContent(els.productModalBody, product, state.favorites.includes(id));
        openModal(els.productModal);
      }
      break;
    }
    case 'inc-qty':
      updateQuantity(id, 1);
      break;
    case 'dec-qty':
      updateQuantity(id, -1);
      break;
    case 'remove-item':
      removeFromCart(id);
      break;
    case 'reset-filters':
      resetFilters();
      break;
  }
}

function bindEvents() {
  document.addEventListener('click', handleDocumentClick);

  els.searchInput.addEventListener('input', (event) => {
    state.search = event.target.value;
    updateCatalogView();
  });

  els.sortSelect.addEventListener('change', (event) => {
    state.sort = event.target.value;
    updateCatalogView();
  });

  els.favoritesFilterBtn.addEventListener('click', () => {
    state.onlyFavorites = !state.onlyFavorites;
    updateCatalogView();
  });

  els.cartToggleBtn.addEventListener('click', openCart);
  els.cartCloseBtn.addEventListener('click', closeCart);
  els.cartBackdrop.addEventListener('click', closeCart);

  els.promoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = validatePromoCode(els.promoInput.value);

    if (!result.valid) {
      state.promo = null;
      els.promoMessage.textContent = result.error;
      els.promoMessage.className = 'promo-message is-error';
      updateCartView();
      return;
    }

    state.promo = {
      code: result.code,
      discountPercent: result.discountPercent
    };
    els.promoMessage.textContent = `Применено: ${result.label}`;
    els.promoMessage.className = 'promo-message is-success';
    updateCartView();
    showToast(els.toast, `Промокод ${result.code} применён`);
  });

  els.checkoutOpenBtn.addEventListener('click', () => {
    const { total } = getCartTotals();
    closeCart();
    els.checkoutForm.hidden = false;
    els.orderSuccess.hidden = true;
    els.checkoutTotalSummary.textContent = formatPrice(total);
    renderOrderErrors(els.checkoutForm, {});
    openModal(els.checkoutModal);
  });

  els.checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(els.checkoutForm);
    const result = validateOrderForm({
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      address: formData.get('address')
    });

    renderOrderErrors(els.checkoutForm, result.errors);
    if (!result.valid) {
      showToast(els.toast, 'Проверьте правильность заполнения формы', 'error');
      return;
    }

    const orderNum = `DV-${Math.floor(100000 + Math.random() * 900000)}`;
    els.orderNumberText.textContent = `Заказ №${orderNum} оформлен на имя ${result.sanitized.name}. Чек отправлен на ${result.sanitized.email}.`;
    els.checkoutForm.hidden = true;
    els.orderSuccess.hidden = false;

    state.cart = [];
    state.promo = null;
    els.promoInput.value = '';
    els.promoMessage.textContent = '';
    els.checkoutForm.reset();
    saveCart(state.cart);
    updateCartView();
  });

  els.orderDoneBtn.addEventListener('click', () => {
    closeModal(els.checkoutModal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeCart();
      closeModal(els.productModal);
      closeModal(els.checkoutModal);
    }
  });
}

function init() {
  bindEvents();
  updateCatalogView();
  updateCartView();
}

init();

import { formatPrice } from './data.js';

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderCategoryButtons(container, categories, activeCategory) {
  container.innerHTML = categories
    .map((category) => {
      const isActive = category === activeCategory;
      return `<button type="button" class="chip ${isActive ? 'is-active' : ''}" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`;
    })
    .join('');
}

export function renderProducts(container, products, favorites) {
  if (products.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>Ничего не найдено</h3>
        <p>Попробуйте изменить поисковый запрос или сбросить фильтры.</p>
        <button type="button" class="btn btn-secondary" data-action="reset-filters">Сбросить фильтры</button>
      </div>
    `;
    return;
  }

  container.innerHTML = products
    .map((product) => {
      const isFav = favorites.includes(product.id);
      const badgeHtml = product.badge
        ? `<span class="product-badge">${escapeHtml(product.badge)}</span>`
        : '';

      return `
        <article class="product-card" data-id="${product.id}">
          <div class="product-media" data-action="view-product" data-id="${product.id}" role="button" tabindex="0" aria-label="Подробнее о ${escapeHtml(product.name)}">
            ${badgeHtml}
            <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />
          </div>
          <div class="product-body">
            <div class="product-meta">
              <span class="product-category">${escapeHtml(product.category)}</span>
              <span class="product-rating">★ ${product.rating.toFixed(1)}</span>
            </div>
            <h3 class="product-title" data-action="view-product" data-id="${product.id}">${escapeHtml(product.name)}</h3>
            <div class="product-footer">
              <strong class="product-price">${formatPrice(product.price)}</strong>
              <div class="product-actions">
                <button
                  type="button"
                  class="icon-btn fav-btn ${isFav ? 'is-active' : ''}"
                  data-action="toggle-fav"
                  data-id="${product.id}"
                  aria-label="${isFav ? 'Убрать из избранного' : 'Добавить в избранное'}"
                  title="${isFav ? 'Убрать из избранного' : 'В избранное'}"
                >
                  ${isFav ? '♥' : '♡'}
                </button>
                <button type="button" class="btn btn-primary btn-sm" data-action="add-to-cart" data-id="${product.id}">
                  В корзину
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderCartItems(container, cart, productsById) {
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <p class="empty-icon">🛒</p>
        <h4>Корзина пока пуста</h4>
        <p>Добавьте товары из каталога, чтобы оформить заказ.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = cart
    .map((item) => {
      const product = productsById.get(item.id);
      if (!product) return '';

      return `
        <div class="cart-item" data-id="${product.id}">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" class="cart-item-img" />
          <div class="cart-item-info">
            <h4 class="cart-item-title">${escapeHtml(product.name)}</h4>
            <p class="cart-item-price">${formatPrice(product.price)}</p>
            <div class="qty-controls">
              <button type="button" class="qty-btn" data-action="dec-qty" data-id="${product.id}" aria-label="Уменьшить количество">−</button>
              <span class="qty-value">${item.qty}</span>
              <button type="button" class="qty-btn" data-action="inc-qty" data-id="${product.id}" aria-label="Увеличить количество">+</button>
              <button type="button" class="remove-btn" data-action="remove-item" data-id="${product.id}">Удалить</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

export function renderProductModalContent(container, product, isFav) {
  container.innerHTML = `
    <div class="modal-product">
      <div class="modal-product-img">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />
      </div>
      <div class="modal-product-info">
        <div class="product-meta">
          <span class="product-category">${escapeHtml(product.category)}</span>
          <span class="product-rating">★ ${product.rating.toFixed(1)} · В наличии: ${product.stock} шт.</span>
        </div>
        <h2>${escapeHtml(product.name)}</h2>
        <p class="modal-description">${escapeHtml(product.description)}</p>
        <p class="modal-price">${formatPrice(product.price)}</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary" data-action="add-to-cart" data-id="${product.id}">
            Добавить в корзину
          </button>
          <button type="button" class="btn btn-secondary" data-action="toggle-fav" data-id="${product.id}">
            ${isFav ? '♥ В избранном' : '♡ В избранное'}
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderOrderErrors(form, errors) {
  const fields = ['name', 'email', 'phone', 'address'];
  fields.forEach((fieldName) => {
    const input = form.querySelector(`[name="${fieldName}"]`);
    const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    const message = errors[fieldName] || '';

    if (input) {
      input.classList.toggle('is-invalid', Boolean(message));
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  });
}

let toastTimer = null;

export function showToast(toastEl, message, type = 'default') {
  toastEl.textContent = message;
  toastEl.className = `toast is-visible ${type === 'error' ? 'is-error' : ''}`;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2600);
}

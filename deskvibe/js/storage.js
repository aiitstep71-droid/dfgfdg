const CART_KEY = 'deskvibe_cart_v1';
const FAVORITES_KEY = 'deskvibe_favorites_v1';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (error) {
    console.warn(`Не удалось прочитать ${key} из localStorage:`, error);
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Не удалось сохранить ${key} в localStorage:`, error);
  }
}

export function loadCart() {
  const data = readJson(CART_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function saveCart(cart) {
  writeJson(CART_KEY, cart);
}

export function loadFavorites() {
  const data = readJson(FAVORITES_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function saveFavorites(favorites) {
  writeJson(FAVORITES_KEY, favorites);
}

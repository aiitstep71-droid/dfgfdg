import { PROMO_CODES } from './data.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_REGEX = /^\d{10,12}$/;

export function validatePromoCode(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();

  if (!code) {
    return { valid: false, error: 'Введите промокод перед применением.' };
  }

  const promo = PROMO_CODES[code];
  if (!promo) {
    return { valid: false, error: 'Промокод не найден. Попробуйте VIBE10 или STUDENT15.' };
  }

  return {
    valid: true,
    code,
    discountPercent: promo.discountPercent,
    label: promo.label
  };
}

export function validateOrderForm(fields) {
  const errors = {};
  const name = String(fields.name || '').trim();
  const email = String(fields.email || '').trim();
  const phoneRaw = String(fields.phone || '').trim();
  const address = String(fields.address || '').trim();

  if (!name) {
    errors.name = 'Укажите ваше имя.';
  } else if (name.length < 2) {
    errors.name = 'Имя должно содержать минимум 2 символа.';
  }

  if (!email) {
    errors.email = 'Укажите email для чека.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Введите корректный email (например, name@example.com).';
  }

  const digitsOnly = phoneRaw.replace(/\D/g, '');
  if (!phoneRaw) {
    errors.phone = 'Укажите номер телефона.';
  } else if (!PHONE_DIGITS_REGEX.test(digitsOnly)) {
    errors.phone = 'Введите от 10 до 12 цифр (например, +7 700 123 45 67).';
  }

  if (!address) {
    errors.address = 'Укажите адрес доставки.';
  } else if (address.length < 8) {
    errors.address = 'Адрес слишком короткий (укажите улицу и дом).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: { name, email, phone: phoneRaw, address }
  };
}

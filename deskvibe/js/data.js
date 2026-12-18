export const PRODUCTS = [
  {
    id: 1,
    name: 'Механическая клавиатура KeyMini 75',
    category: 'Периферия',
    price: 34900,
    rating: 4.9,
    stock: 8,
    image: 'images/keyboard.svg',
    badge: 'Хит',
    description: 'Компактная беспроводная клавиатура формата 75% с тихими линейными свитчами и подсветкой клавиш. Подключается по Bluetooth и USB-C.'
  },
  {
    id: 2,
    name: 'Наушники Studio Quiet ANC',
    category: 'Аудио',
    price: 49500,
    rating: 4.8,
    stock: 5,
    image: 'images/headphones.svg',
    badge: 'Новинка',
    description: 'Накладные наушники с активным шумоподавлением и до 32 часов работы от одного заряда. Отлично подходят для учёбы и созвонов.'
  },
  {
    id: 3,
    name: 'Настольная лампа DeskGlow Pro',
    category: 'Свет и комфорт',
    price: 16900,
    rating: 4.7,
    stock: 12,
    image: 'images/lamp.svg',
    badge: '',
    description: 'Светодиодная лампа с регулировкой яркости и температуры света (2700K–6500K). Бережёт глаза при вечерней работе за ноутбуком.'
  },
  {
    id: 4,
    name: 'Алюминиевая подставка RiseStand',
    category: 'Аксессуары',
    price: 12500,
    rating: 4.8,
    stock: 15,
    image: 'images/stand.svg',
    badge: 'Хит',
    description: 'Прочная складная подставка для ноутбуков 13–17 дюймов. Поднимает экран на уровень глаз и улучшает охлаждение корпуса.'
  },
  {
    id: 5,
    name: 'Беспроводная мышь FlowMouse Silent',
    category: 'Периферия',
    price: 14900,
    rating: 4.6,
    stock: 20,
    image: 'images/mouse.svg',
    badge: '',
    description: 'Эргономичная мышь с бесшумными кнопками, точным сенсором и зарядкой через USB-C. Вес всего 78 граммов.'
  },
  {
    id: 6,
    name: 'Коврик для стола FeltMat XL',
    category: 'Свет и комфорт',
    price: 8900,
    rating: 4.5,
    stock: 18,
    image: 'images/deskmat.svg',
    badge: '',
    description: 'Широкий коврик 90×40 см из плотного войлока с нескользящим основанием. Вмещает клавиатуру, мышь и блокнот.'
  },
  {
    id: 7,
    name: 'Термокружка FocusMug 420 мл',
    category: 'Свет и комфорт',
    price: 7500,
    rating: 4.7,
    stock: 10,
    image: 'images/mug.svg',
    badge: '',
    description: 'Герметичная термокружка из нержавеющей стали. Сохраняет кофе горячим до 6 часов и удобно ложится в руку.'
  },
  {
    id: 8,
    name: 'Веб-камера ClearCam Full HD',
    category: 'Периферия',
    price: 22900,
    rating: 4.6,
    stock: 7,
    image: 'images/webcam.svg',
    badge: '',
    description: 'Чёткое видео 1080p при 60 кадрах в секунду, автофокус и встроенный микрофон с шумоподавлением для онлайн-пар и митингов.'
  },
  {
    id: 9,
    name: 'Рюкзак UrbanCode 16"',
    category: 'Аксессуары',
    price: 26500,
    rating: 4.9,
    stock: 6,
    image: 'images/backpack.svg',
    badge: 'Новинка',
    description: 'Водоотталкивающий городской рюкзак с мягким отделением для ноутбука до 16 дюймов и органайзером для кабелей.'
  },
  {
    id: 10,
    name: 'USB-C хаб Connect 7-в-1',
    category: 'Аксессуары',
    price: 15900,
    rating: 4.8,
    stock: 14,
    image: 'images/hub.svg',
    badge: '',
    description: 'Компактный адаптер с HDMI 4K, тремя портами USB 3.0, слотами SD/microSD и сквозной зарядкой Power Delivery 100 Вт.'
  }
];

export const PROMO_CODES = {
  VIBE10: { discountPercent: 10, label: 'Скидка 10% (VIBE10)' },
  STUDENT15: { discountPercent: 15, label: 'Студенческая скидка 15% (STUDENT15)' }
};

export function formatPrice(amount) {
  return `${new Intl.NumberFormat('ru-RU').format(Math.round(amount))} ₸`;
}

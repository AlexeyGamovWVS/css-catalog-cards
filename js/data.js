/* =====================================================================
   SONUS — данные каталога.
   Обычный скрипт (не ES-модуль): работает и через file://, и на Pages.
   ===================================================================== */
(function (global) {
  "use strict";

  /** Категории фильтра. `key` совпадает с полем category у товара. */
  var CATEGORIES = [
    { key: "all", label: "Все" },
    { key: "headphones", label: "Наушники" },
    { key: "speakers", label: "Колонки" },
    { key: "microphones", label: "Микрофоны" },
    { key: "accessories", label: "Аксессуары" }
  ];

  var PRODUCTS = [
    {
      id: 1,
      name: "Aurora S2",
      category: "headphones",
      categoryLabel: "Наушники",
      price: 23990,
      oldPrice: 29990,
      rating: 4.8,
      reviews: 214,
      badge: "-20%",
      colorway: ["#3B2F63", "#7C5CFF", "#22D3EE"],
      shortDesc: "Закрытые студийные наушники с ровной серединой и глубоким низом",
      inStock: true,
      specs: [
        { label: "Импеданс", value: "32 Ом" },
        { label: "АЧХ", value: "5 Гц — 35 кГц" },
        { label: "Кабель", value: "3 м, съёмный" }
      ]
    },
    {
      id: 2,
      name: "Aurora Open",
      category: "headphones",
      categoryLabel: "Наушники",
      price: 31500,
      oldPrice: null,
      rating: 4.9,
      reviews: 96,
      badge: "Хит",
      colorway: ["#123241", "#22D3EE", "#9AA3B8"],
      shortDesc: "Открытые наушники для сведения: воздух, детали, честная сцена",
      inStock: true,
      specs: [
        { label: "Импеданс", value: "250 Ом" },
        { label: "Вес", value: "290 г" },
        { label: "Амбушюры", value: "Велюр" }
      ]
    },
    {
      id: 3,
      name: "Thread 4",
      category: "headphones",
      categoryLabel: "Наушники",
      price: 12900,
      oldPrice: 15990,
      rating: 4.6,
      reviews: 158,
      badge: null,
      colorway: ["#3A2440", "#C084FC", "#F5F7FF"],
      shortDesc: "Арматурные мониторы для сцены с пассивной шумоизоляцией −26 дБ",
      inStock: true,
      specs: [
        { label: "Драйверы", value: "4 арматурных" },
        { label: "Шумоизоляция", value: "−26 дБ" },
        { label: "Разъём", value: "MMCX" }
      ]
    },
    {
      id: 4,
      name: "Monolith 5",
      category: "speakers",
      categoryLabel: "Колонки",
      price: 62000,
      oldPrice: null,
      rating: 4.7,
      reviews: 41,
      badge: "Новинка",
      colorway: ["#1E2B44", "#4F7CFF", "#22D3EE"],
      shortDesc: "Пятидюймовый монитор с волноводом и парой усилителей класса D",
      inStock: true,
      specs: [
        { label: "Динамик", value: "5¼″" },
        { label: "Мощность", value: "2 × 60 Вт" },
        { label: "Входы", value: "XLR / TRS" }
      ]
    },
    {
      id: 5,
      name: "Pulse Mini",
      category: "speakers",
      categoryLabel: "Колонки",
      price: 34500,
      oldPrice: 39900,
      rating: 4.5,
      reviews: 73,
      badge: null,
      colorway: ["#332A1E", "#E0B26B", "#F5F7FF"],
      shortDesc: "Компактная пара для небольшой комнаты и настольной студии",
      inStock: true,
      specs: [
        { label: "Динамик", value: "4″" },
        { label: "Мощность", value: "2 × 40 Вт" },
        { label: "Нижняя граница", value: "48 Гц" }
      ]
    },
    {
      id: 6,
      name: "Vox C7",
      category: "microphones",
      categoryLabel: "Микрофоны",
      price: 27400,
      oldPrice: null,
      rating: 4.8,
      reviews: 129,
      badge: null,
      colorway: ["#2A1F2E", "#FF7AB6", "#7C5CFF"],
      shortDesc: "Крупномембранный конденсатор для вокала с низким собственным шумом",
      inStock: true,
      specs: [
        { label: "Диафрагма", value: "34 мм" },
        { label: "Шум", value: "−128 дБ" },
        { label: "Направленность", value: "Кардиоида" }
      ]
    },
    {
      id: 7,
      name: "Field M2",
      category: "microphones",
      categoryLabel: "Микрофоны",
      price: 18750,
      oldPrice: null,
      rating: 4.7,
      reviews: 302,
      badge: null,
      colorway: ["#1F2A28", "#7BE7C0", "#9AA3B8"],
      shortDesc: "Динамический микрофон: держит напор, не боится близкой дистанции",
      inStock: false,
      specs: [
        { label: "Тип", value: "Динамический" },
        { label: "АЧХ", value: "50 Гц — 16 кГц" },
        { label: "Разъём", value: "XLR" }
      ]
    },
    {
      id: 8,
      name: "DAC Nord",
      category: "accessories",
      categoryLabel: "Аксессуары",
      price: 39900,
      oldPrice: null,
      rating: 4.9,
      reviews: 58,
      badge: "Новинка",
      colorway: ["#161B2E", "#7C5CFF", "#F5F7FF"],
      shortDesc: "ЦАП с двумя выходами и регулятором на реле, без цифрового зерна",
      inStock: true,
      specs: [
        { label: "Чипы", value: "AK4499 × 2" },
        { label: "Выходы", value: "RCA / XLR" },
        { label: "Поток", value: "до 768 кГц" }
      ]
    }
  ];

  global.SONUS = { categories: CATEGORIES, products: PRODUCTS };
})(window);

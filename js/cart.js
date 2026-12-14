/* =====================================================================
   SONUS — корзина: счётчик, выдвижная панель, количество, итог.
   Данные только в памяти вкладки, сетевых запросов нет.
   ===================================================================== */
(function (global) {
  "use strict";

  var REDUCED = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NUMBER = new Intl.NumberFormat("ru-RU");

  /* items: [{ id: number, qty: number }] — порядок добавления сохраняем. */
  var items = [];
  var lastFocus = null;
  var closeTimer = 0;

  var dom = {
    cart: null,
    count: null,
    grid: null,
    layer: null,
    panel: null,
    list: null,
    empty: null,
    total: null,
    totalLabel: null,
    note: null,
    checkout: null,
    clear: null
  };

  /* --------------------------------------------------------- утилиты */

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function money(value) {
    return NUMBER.format(value) + "\u00A0₽";
  }

  function plural(n, one, few, many) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
  }

  function productById(id) {
    var list = (global.SONUS && global.SONUS.products) || [];
    for (var i = 0; i < list.length; i += 1) {
      if (String(list[i].id) === String(id)) return list[i];
    }
    return null;
  }

  function entryById(id) {
    for (var i = 0; i < items.length; i += 1) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function totals() {
    var count = 0;
    var sum = 0;
    items.forEach(function (entry) {
      var product = productById(entry.id);
      count += entry.qty;
      if (product) sum += product.price * entry.qty;
    });
    return { count: count, sum: sum };
  }

  /* --------------------------------------------------- летящая точка */

  function flyDot(from, to) {
    var dot = document.createElement("span");
    dot.className = "fly-dot";
    dot.setAttribute("aria-hidden", "true");
    document.body.appendChild(dot);

    var x1 = from.left + from.width / 2;
    var y1 = from.top + from.height / 2;
    var x2 = to.left + to.width / 2;
    var y2 = to.top + to.height / 2;
    var midX = x1 + (x2 - x1) * 0.5;
    var midY = Math.min(y1, y2) - 60;

    var path = [
      { transform: "translate(" + x1 + "px," + y1 + "px) scale(.5)", opacity: 0 },
      { transform: "translate(" + midX + "px," + midY + "px) scale(1.15)", opacity: 1, offset: 0.55 },
      { transform: "translate(" + x2 + "px," + y2 + "px) scale(.35)", opacity: 0.2 }
    ];

    if (typeof dot.animate !== "function") {
      dot.remove();
      return;
    }

    var anim = dot.animate(path, {
      duration: 640,
      easing: "cubic-bezier(.22,.61,.36,1)"
    });

    anim.onfinish = function () {
      dot.remove();
    };
    anim.oncancel = function () {
      dot.remove();
    };
  }

  function bumpCart() {
    if (REDUCED || typeof dom.cart.animate !== "function") return;
    dom.cart.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.16)", offset: 0.35 },
        { transform: "scale(1)" }
      ],
      { duration: 420, easing: "cubic-bezier(.34,1.56,.64,1)" }
    );
  }

  /* ---------------------------------------------------------- отрисовка */

  function paintBadge() {
    var t = totals();
    dom.count.textContent = String(t.count);
    dom.cart.setAttribute(
      "aria-label",
      t.count ? "Корзина: товаров " + t.count : "Корзина пуста"
    );
  }

  function artNode(product) {
    var art = document.createElement("span");
    art.className = "cart-item__art";
    art.setAttribute("aria-hidden", "true");
    var colors = (product && product.colorway) || ["#7C5CFF", "#22D3EE"];
    art.style.background =
      "radial-gradient(120% 120% at 20% 15%, " + colors[1] + "55, transparent 60%)," +
      "linear-gradient(140deg, " + colors[0] + ", #0B0D12 70%)";
    return art;
  }

  function rowNode(entry) {
    var product = productById(entry.id);
    if (!product) return null;

    var li = document.createElement("li");
    li.className = "cart-item";
    li.setAttribute("data-id", String(entry.id));

    li.innerHTML =
      '<div class="cart-item__main">' +
        '<span class="cart-item__name">' + esc(product.name) + "</span>" +
        '<span class="cart-item__cat">' + esc(product.categoryLabel || "") + "</span>" +
        '<div class="cart-item__row">' +
          '<span class="cart-item__price">' + money(product.price) + "</span>" +
          '<span class="cart-item__unit">/ шт.</span>' +
        "</div>" +
      "</div>" +
      '<div class="cart-item__side">' +
        '<span class="cart-item__sum">' + money(product.price * entry.qty) + "</span>" +
        '<div class="qty" role="group" aria-label="Количество: ' + esc(product.name) + '">' +
          '<button class="qty__btn" type="button" data-qty="-1" aria-label="Убрать одну штуку">−</button>' +
          '<span class="qty__value" aria-live="polite">' + entry.qty + "</span>" +
          '<button class="qty__btn" type="button" data-qty="1" aria-label="Добавить одну штуку">+</button>' +
        "</div>" +
        '<button class="cart-item__remove" type="button" data-remove>Удалить</button>' +
      "</div>";

    li.insertBefore(artNode(product), li.firstChild);
    return li;
  }

  function renderPanel() {
    var t = totals();
    dom.list.textContent = "";
    items.forEach(function (entry) {
      var node = rowNode(entry);
      if (node) dom.list.appendChild(node);
    });

    dom.empty.hidden = items.length > 0;
    dom.total.textContent = money(t.sum);
    dom.totalLabel.textContent =
      "Итого · " + t.count + " " + plural(t.count, "позиция", "позиции", "позиций");
    dom.checkout.disabled = t.count === 0;
    dom.clear.disabled = t.count === 0;
  }

  function paint() {
    paintBadge();
    if (dom.list) renderPanel();
  }

  /* ---------------------------------------------------------- открытие */

  function isOpen() {
    return dom.layer.classList.contains("is-open");
  }

  function openCart() {
    if (isOpen()) return;
    global.clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    dom.layer.hidden = false;
    document.body.classList.add("is-cart-open");
    renderPanel();

    /* Принудительный пересчёт стилей: без него transition не стартует,
       а requestAnimationFrame в фоновой вкладке не срабатывает вовсе. */
    void dom.layer.offsetWidth;
    dom.layer.classList.add("is-open");
    dom.panel.focus({ preventScroll: true });
  }

  function closeCart() {
    if (!isOpen()) return;
    dom.layer.classList.remove("is-open");
    document.body.classList.remove("is-cart-open");
    closeTimer = global.setTimeout(function () {
      dom.layer.hidden = true;
      var target =
        lastFocus && lastFocus !== document.body && !dom.panel.contains(lastFocus)
          ? lastFocus
          : dom.cart;
      if (target && typeof target.focus === "function") {
        target.focus({ preventScroll: true });
      }
    }, REDUCED ? 20 : 340);
  }

  /* Фокус не уходит из панели, пока она открыта. */
  function trapTab(event) {
    if (event.key !== "Tab" || !isOpen()) return;
    var focusable = dom.panel.querySelectorAll(
      'button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* -------------------------------------------------- работа с составом */

  function addProduct(button) {
    if (button.disabled || button.getAttribute("data-state") === "added") return;

    var card = button.closest(".card");
    var id = Number(button.getAttribute("data-add"));
    var product = productById(id);
    if (!product) return;

    var entry = entryById(id);
    if (entry) {
      entry.qty += 1;
    } else {
      items.push({ id: id, qty: 1 });
    }
    paint();

    var fromRect = button.getBoundingClientRect();
    var toRect = dom.cart.getBoundingClientRect();

    if (!REDUCED) {
      flyDot(fromRect, toRect);
      bumpCart();
      if (card) {
        card.classList.add("is-pressed");
        global.setTimeout(function () {
          card.classList.remove("is-pressed");
        }, 500);
      }
    }

    button.setAttribute("data-state", "added");
    button.disabled = true;
    button.setAttribute("aria-label", product.name + " — добавлено в корзину");

    global.setTimeout(function () {
      button.removeAttribute("data-state");
      button.disabled = false;
      button.removeAttribute("aria-label");
    }, 1200);
  }

  function changeQty(id, delta) {
    var entry = entryById(id);
    if (!entry) return;
    entry.qty += delta;
    if (entry.qty <= 0) {
      removeEntry(id);
      return;
    }
    paint();
  }

  function removeEntry(id) {
    var row = dom.list.querySelector('.cart-item[data-id="' + id + '"]');
    var drop = function () {
      items = items.filter(function (entry) {
        return entry.id !== id;
      });
      paint();
    };

    if (row && !REDUCED) {
      row.classList.add("is-leaving");
      global.setTimeout(drop, 160);
    } else {
      drop();
    }
  }

  /* ------------------------------------------------------------- события */

  function onGridClick(event) {
    var button = event.target.closest("[data-add]");
    if (!button) return;
    addProduct(button);
  }

  function onPanelClick(event) {
    if (event.target.closest("[data-cart-close]")) {
      closeCart();
      return;
    }

    var row = event.target.closest(".cart-item");
    if (!row) return;
    var id = Number(row.getAttribute("data-id"));

    var step = event.target.closest("[data-qty]");
    if (step) {
      changeQty(id, Number(step.getAttribute("data-qty")));
      return;
    }

    if (event.target.closest("[data-remove]")) {
      removeEntry(id);
    }
  }

  function onKeydown(event) {
    if (event.key === "Escape" && isOpen()) {
      event.preventDefault();
      closeCart();
      return;
    }
    trapTab(event);
  }

  function onCheckout() {
    var t = totals();
    if (!t.count) return;
    dom.note.textContent =
      "Заявка собрана: " + t.count + " " +
      plural(t.count, "позиция", "позиции", "позиций") +
      " на " + money(t.sum).replace(/\u00A0/g, " ") +
      ". Покажите этот экран в шоуруме — демо-корзина не отправляет заказы.";
    dom.note.setAttribute("data-state", "done");
  }

  function onClear() {
    if (!items.length) return;
    items = [];
    paint();
    dom.note.textContent = "Корзина очищена.";
  }

  /* --------------------------------------------------------------- старт */

  function init() {
    dom.cart = document.getElementById("cart");
    dom.count = document.getElementById("cartCount");
    dom.grid = document.getElementById("grid");
    dom.layer = document.getElementById("cartLayer");
    dom.panel = document.getElementById("cartPanel");
    dom.list = document.getElementById("cartList");
    dom.empty = document.getElementById("cartEmpty");
    dom.total = document.getElementById("cartTotal");
    dom.totalLabel = document.getElementById("cartTotalLabel");
    dom.note = document.getElementById("cartNote");
    dom.checkout = document.getElementById("cartCheckout");
    dom.clear = document.getElementById("cartClear");

    if (!dom.cart || !dom.count || !dom.grid || !dom.layer || !dom.panel) return;

    dom.grid.addEventListener("click", onGridClick);
    dom.cart.addEventListener("click", function () {
      bumpCart();
      if (isOpen()) closeCart();
      else openCart();
    });
    dom.layer.addEventListener("click", onPanelClick);
    document.addEventListener("keydown", onKeydown);
    if (dom.checkout) dom.checkout.addEventListener("click", onCheckout);
    if (dom.clear) dom.clear.addEventListener("click", onClear);

    renderPanel();
    paintBadge();
  }

  function boot() {
    if (global.SONUS.motion && typeof global.SONUS.motion.init === "function") {
      global.SONUS.motion.init();
    }
    if (global.SONUS.ui && typeof global.SONUS.ui.init === "function") {
      global.SONUS.ui.init();
    }
    init();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);

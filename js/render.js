/* =====================================================================
   SONUS — рендер карточек, фильтр с FLIP, быстрый просмотр.
   ===================================================================== */
(function (global) {
  "use strict";

  var data = global.SONUS;
  var CATEGORIES = data.categories;
  var PRODUCTS = data.products;

  var dom = {
    grid: null,
    skeleton: null,
    filters: null,
    count: null,
    empty: null
  };

  var state = {
    filter: "all",
    cards: [],
    ready: false,
    filtering: false
  };

  var REDUCED = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NUMBER = new Intl.NumberFormat("ru-RU");

  /* ------------------------------------------------------------ утилиты */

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

  /* ------------------------------------------------------------ SVG-арт */

  function artSvg(product, variant) {
    var c0 = product.colorway[0];
    var c1 = product.colorway[1];
    var c2 = product.colorway[2] || product.colorway[1];
    var u = "p" + product.id;

    function ref(id) {
      return "url(#" + id + "-" + u + ")";
    }

    var shape = "";

    if (variant === 0) {
      /* закрытая чашка наушников */
      shape =
        '<g transform="translate(204 148) rotate(-10)">' +
        '<rect x="-84" y="-100" width="168" height="200" rx="60" fill="' + ref("body") + '" stroke="' + c2 + '" stroke-opacity=".28"></rect>' +
        '<rect x="-62" y="-76" width="124" height="152" rx="48" fill="none" stroke="' + c1 + '" stroke-opacity=".45"></rect>' +
        '<circle cx="0" cy="0" r="27" fill="' + ref("core") + '"></circle>' +
        '<circle cx="0" cy="0" r="27" fill="none" stroke="' + c2 + '" stroke-opacity=".6"></circle>' +
        "</g>";
    } else if (variant === 1) {
      /* открытые наушники: дужка и две чашки */
      shape =
        '<path d="M118 172V96c0-38 36-62 82-62s82 24 82 62v76" fill="none" stroke="' + c2 +
        '" stroke-opacity=".5" stroke-width="9" stroke-linecap="round"></path>' +
        '<circle cx="118" cy="176" r="41" fill="' + ref("body") + '" stroke="' + c2 + '" stroke-opacity=".4"></circle>' +
        '<circle cx="118" cy="176" r="17" fill="' + ref("core") + '" opacity=".85"></circle>' +
        '<circle cx="282" cy="176" r="41" fill="' + ref("body") + '" stroke="' + c2 + '" stroke-opacity=".4"></circle>' +
        '<circle cx="282" cy="176" r="17" fill="' + ref("core") + '" opacity=".85"></circle>';
    } else if (variant === 2) {
      /* арматурные мониторы: два корпуса и кабель */
      shape =
        '<path d="M206 74c44 26 66 74 56 128" fill="none" stroke="' + c2 +
        '" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 7"></path>' +
        '<g transform="translate(158 148) rotate(-18)">' +
        '<rect x="-24" y="-46" width="48" height="92" rx="24" fill="' + ref("body") + '" stroke="' + c2 + '" stroke-opacity=".38"></rect>' +
        '<circle cx="0" cy="-12" r="13" fill="' + ref("core") + '"></circle>' +
        "</g>" +
        '<g transform="translate(238 164) rotate(14)">' +
        '<rect x="-20" y="-38" width="40" height="76" rx="20" fill="' + ref("body") + '" stroke="' + c2 + '" stroke-opacity=".3"></rect>' +
        '<circle cx="0" cy="-10" r="11" fill="' + ref("core") + '" opacity=".8"></circle>' +
        "</g>";
    } else if (variant === 3) {
      /* мониторная колонка */
      shape =
        '<rect x="116" y="40" width="168" height="212" rx="16" fill="' + ref("body") + '" stroke="' + c2 + '" stroke-opacity=".3"></rect>' +
        '<circle cx="200" cy="178" r="47" fill="#080A0E" stroke="' + c1 + '" stroke-opacity=".55"></circle>' +
        '<circle cx="200" cy="178" r="21" fill="' + ref("core") + '"></circle>' +
        '<circle cx="200" cy="92" r="19" fill="#080A0E" stroke="' + c2 + '" stroke-opacity=".55"></circle>' +
        '<circle cx="200" cy="92" r="7" fill="' + ref("core") + '" opacity=".8"></circle>' +
        '<rect x="150" y="222" width="100" height="6" rx="3" fill="' + c2 + '" opacity=".18"></rect>';
    } else if (variant === 4) {
      /* конденсаторный микрофон */
      var grille = "";
      for (var i = 0; i < 9; i++) {
        grille +=
          '<rect x="178" y="' + (62 + i * 11) + '" width="44" height="2" rx="1" fill="' + c2 + '" opacity="' + (0.34 - i * 0.02) + '"></rect>';
      }
      shape =
        '<rect x="170" y="38" width="60" height="132" rx="30" fill="' + ref("body") + '" stroke="' + c2 + '" stroke-opacity=".38"></rect>' +
        grille +
        '<rect x="188" y="170" width="24" height="34" rx="6" fill="' + c1 + '" opacity=".28"></rect>' +
        '<path d="M200 204v44" stroke="' + c2 + '" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"></path>' +
        '<rect x="156" y="246" width="88" height="9" rx="4.5" fill="' + ref("body") + '" stroke="' + c2 + '" stroke-opacity=".25"></rect>';
    } else {
      /* ЦАП: корпус, ручка, индикаторы */
      shape =
        '<rect x="98" y="88" width="204" height="124" rx="18" fill="' + ref("body") + '" stroke="' + c2 + '" stroke-opacity=".3"></rect>' +
        '<circle cx="256" cy="150" r="27" fill="#080A0E" stroke="' + c2 + '" stroke-opacity=".5"></circle>' +
        '<path d="M256 150V133" stroke="' + c2 + '" stroke-width="3" stroke-linecap="round" opacity=".9"></path>' +
        '<rect x="124" y="126" width="72" height="3" rx="1.5" fill="' + c1 + '" opacity=".4"></rect>' +
        '<rect x="124" y="146" width="48" height="3" rx="1.5" fill="' + c1 + '" opacity=".26"></rect>' +
        '<rect x="124" y="166" width="60" height="3" rx="1.5" fill="' + c1 + '" opacity=".18"></rect>' +
        '<circle cx="128" cy="194" r="3.5" fill="' + c2 + '"></circle>' +
        '<circle cx="146" cy="194" r="3.5" fill="' + c2 + '" opacity=".4"></circle>';
    }

    return (
      '<svg class="card__art-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      "<defs>" +
      '<linearGradient id="bg-' + u + '" x1="0" y1="0" x2="0.75" y2="1">' +
      '<stop offset="0" stop-color="' + c0 + '"></stop>' +
      '<stop offset="1" stop-color="#080A0E"></stop>' +
      "</linearGradient>" +
      '<radialGradient id="glow-' + u + '" cx="0.72" cy="0.2" r="0.8">' +
      '<stop offset="0" stop-color="' + c2 + '" stop-opacity="0.42"></stop>' +
      '<stop offset="1" stop-color="' + c2 + '" stop-opacity="0"></stop>' +
      "</radialGradient>" +
      '<linearGradient id="body-' + u + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + c1 + '" stop-opacity="0.62"></stop>' +
      '<stop offset="0.6" stop-color="' + c1 + '" stop-opacity="0.2"></stop>' +
      '<stop offset="1" stop-color="' + c2 + '" stop-opacity="0.14"></stop>' +
      "</linearGradient>" +
      '<radialGradient id="core-' + u + '" cx="0.38" cy="0.28" r="0.85">' +
      '<stop offset="0" stop-color="' + c2 + '"></stop>' +
      '<stop offset="1" stop-color="' + c1 + '"></stop>' +
      "</radialGradient>" +
      "</defs>" +
      '<rect width="400" height="300" fill="' + ref("bg") + '"></rect>' +
      '<rect width="400" height="300" fill="' + ref("glow") + '"></rect>' +
      '<path d="M0 232h400" stroke="' + c2 + '" stroke-opacity=".12"></path>' +
      '<ellipse cx="200" cy="256" rx="120" ry="18" fill="#000" opacity=".35"></ellipse>' +
      shape +
      "</svg>"
    );
  }

  /* ------------------------------------------------------------- карточка */

  function ratingMeter(rating) {
    var bars = "";
    for (var i = 1; i <= 5; i++) {
      bars +=
        '<span class="rating__bar' +
        (rating >= i - 0.2 ? " rating__bar--on" : "") +
        '"></span>';
    }
    return bars;
  }

  function badgeMarkup(badge) {
    if (!badge) return "";
    var modifier = badge === "-20%" ? "sale" : badge === "Хит" ? "hot" : "new";
    return '<span class="card__badge card__badge--' + modifier + '">' + esc(badge) + "</span>";
  }

  function specsMarkup(product) {
    return product.specs
      .map(function (spec) {
        return (
          '<div class="specs__row"><dt>' +
          esc(spec.label) +
          "</dt><dd>" +
          esc(spec.value) +
          "</dd></div>"
        );
      })
      .join("");
  }

  function cardMarkup(product, index) {
    var variant = index % 6;
    var panelId = "qv-" + product.id;
    var oldPrice = product.oldPrice
      ? '<s class="price__old">' + money(product.oldPrice) + "</s>"
      : "";
    var outOfStock = !product.inStock;

    return (
      '<li class="card' + (outOfStock ? " card--out" : "") + '" data-id="' + product.id +
      '" data-category="' + product.category + '" >' +
      '<article class="card__inner" aria-labelledby="name-' + product.id + '">' +
      '<div class="card__art">' +
      artSvg(product, variant) +
      '<span class="card__glare" aria-hidden="true"></span>' +
      '<span class="card__shine" aria-hidden="true"></span>' +
      badgeMarkup(product.badge) +
      '<button class="card__quick" type="button" aria-expanded="false" aria-controls="' + panelId +
      '" aria-label="Быстрый просмотр: ' + esc(product.name) + '">' +
      '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false">' +
      '<path d="M1.4 8S3.8 3.6 8 3.6 14.6 8 14.6 8 12.2 12.4 8 12.4 1.4 8 1.4 8Z" fill="none" stroke="currentColor" stroke-width="1.2"></path>' +
      '<circle cx="8" cy="8" r="1.9" fill="none" stroke="currentColor" stroke-width="1.2"></circle>' +
      "</svg>" +
      "<span>Просмотр</span>" +
      "</button>" +
      "</div>" +
      '<div class="card__body">' +
      '<p class="card__cat">' + esc(product.categoryLabel) + "</p>" +
      '<h3 class="card__name" id="name-' + product.id + '">' + esc(product.name) + "</h3>" +
      '<p class="card__desc">' + esc(product.shortDesc) + "</p>" +
      '<div class="rating">' +
      '<span class="rating__meter" aria-hidden="true">' + ratingMeter(product.rating) + "</span>" +
      '<span class="rating__value">' + product.rating.toFixed(1) + "</span>" +
      '<span class="rating__reviews">' + product.reviews + " " +
      plural(product.reviews, "отзыв", "отзыва", "отзывов") + "</span>" +
      "</div>" +
      '<div class="card__reveal" id="' + panelId + '" data-open="false">' +
      "<div><dl class=\"specs\">" + specsMarkup(product) + "</dl></div>" +
      "</div>" +
      '<div class="card__foot">' +
      '<div class="price">' +
      '<span class="price__now">' + money(product.price) + "</span>" +
      oldPrice +
      "</div>" +
      '<button class="add' + (outOfStock ? " add--disabled" : "") + '" type="button" data-add="' +
      product.id + '"' + (outOfStock ? " disabled" : "") + ">" +
      '<span class="add__label">' +
      '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false">' +
      '<path d="M8 3.2v9.6M3.2 8h9.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path>' +
      "</svg>" +
      (outOfStock ? "Под заказ" : "В корзину") +
      "</span>" +
      '<span class="add__done" aria-hidden="true">' +
      '<svg viewBox="0 0 16 16" width="13" height="13" focusable="false">' +
      '<path d="M3.4 8.4 6.4 11.4 12.6 4.9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>' +
      "</svg>" +
      "Добавлено" +
      "</span>" +
      "</button>" +
      "</div>" +
      "</div>" +
      "</article>" +
      "</li>"
    );
  }

  /* ------------------------------------------------------------- фильтры */

  function countFor(key) {
    if (key === "all") return PRODUCTS.length;
    return PRODUCTS.filter(function (p) {
      return p.category === key;
    }).length;
  }

  function buildFilters() {
    dom.filters.innerHTML = CATEGORIES.map(function (cat) {
      return (
        '<button class="chip" type="button" data-filter="' + cat.key +
        '" aria-pressed="' + (cat.key === "all" ? "true" : "false") + '">' +
        esc(cat.label) +
        '<span class="chip__count">' + countFor(cat.key) + "</span>" +
        "</button>"
      );
    }).join("");
  }

  function updateCount() {
    var visible = state.cards.filter(function (card) {
      return !card.classList.contains("is-hidden");
    }).length;
    var total = PRODUCTS.length;
    var word = plural(visible, "позиция", "позиции", "позиций");
    dom.count.textContent =
      visible === total
        ? total + " " + word
        : visible + " из " + total + " " + plural(total, "позиции", "позиций", "позиций");
    dom.empty.hidden = visible !== 0;
  }

  /* --------------------------------------------------- фильтр + FLIP */

  function applyFilter(key) {
    if (state.filtering) return;

    var cards = state.cards;
    var toShow = [];
    var toHide = [];

    cards.forEach(function (card) {
      var match = key === "all" || card.getAttribute("data-category") === key;
      var hidden = card.classList.contains("is-hidden");
      if (match && hidden) toShow.push(card);
      if (!match && !hidden) toHide.push(card);
    });

    state.filter = key;

    if (!toShow.length && !toHide.length) {
      updateCount();
      return;
    }

    state.filtering = true;

    var first = new Map();
    cards.forEach(function (card) {
      if (!card.classList.contains("is-hidden")) {
        first.set(card, card.getBoundingClientRect());
      }
    });

    var exitMs = REDUCED ? 0 : 170;

    toHide.forEach(function (card) {
      if (REDUCED) return;
      card.classList.add("is-exiting");
    });

    global.setTimeout(function () {
      toHide.forEach(function (card) {
        card.classList.remove("is-exiting");
        card.classList.add("is-hidden");
      });

      toShow.forEach(function (card) {
        card.classList.remove("is-hidden");
        if (!REDUCED) card.classList.add("is-entering");
      });

      if (!REDUCED) {
        cards.forEach(function (card) {
          if (card.classList.contains("is-hidden")) return;
          var from = first.get(card);
          if (!from) return;
          var last = card.getBoundingClientRect();
          var dx = from.left - last.left;
          var dy = from.top - last.top;
          if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

          card.classList.add("is-flipping");
          var anim = card.animate(
            [
              { transform: "translate(" + dx + "px," + dy + "px)" },
              { transform: "translate(0,0)" }
            ],
            { duration: 320, easing: "cubic-bezier(.16,1,.3,1)" }
          );
          anim.onfinish = function () {
            card.classList.remove("is-flipping");
          };
        });

        global.requestAnimationFrame(function () {
          global.requestAnimationFrame(function () {
            toShow.forEach(function (card) {
              card.classList.remove("is-entering");
              card.classList.add("is-visible");
            });
          });
        });
      } else {
        toShow.forEach(function (card) {
          card.classList.add("is-visible");
        });
      }

      updateCount();
      state.filtering = false;
    }, exitMs);
  }

  function onFilterClick(event) {
    var chip = event.target.closest(".chip");
    if (!chip) return;
    var key = chip.getAttribute("data-filter");
    if (!key || key === state.filter) return;

    Array.prototype.forEach.call(dom.filters.children, function (item) {
      item.setAttribute("aria-pressed", item === chip ? "true" : "false");
    });

    applyFilter(key);
  }

  /* ----------------------------------------------------- быстрый просмотр */

  function closeAllQuick(except) {
    state.cards.forEach(function (card) {
      if (card === except || card.classList.contains("is-hidden")) return;
      var panel = card.querySelector(".card__reveal");
      var button = card.querySelector(".card__quick");
      if (!panel || panel.getAttribute("data-open") !== "true") return;
      panel.setAttribute("data-open", "false");
      button.setAttribute("aria-expanded", "false");
    });
  }

  function onGridClick(event) {
    var quick = event.target.closest(".card__quick");
    if (!quick) return;

    var card = quick.closest(".card");
    var panel = document.getElementById(quick.getAttribute("aria-controls"));
    if (!card || !panel) return;

    var open = panel.getAttribute("data-open") === "true";
    closeAllQuick(card);
    panel.setAttribute("data-open", open ? "false" : "true");
    quick.setAttribute("aria-expanded", open ? "false" : "true");
  }

  function onDocumentKeydown(event) {
    if (event.key !== "Escape") return;
    var opened = document.querySelector('.card__reveal[data-open="true"]');
    if (!opened) return;
    opened.setAttribute("data-open", "false");
    var card = opened.closest(".card");
    var button = card ? card.querySelector(".card__quick") : null;
    if (button) {
      button.setAttribute("aria-expanded", "false");
      button.focus({ preventScroll: true });
    }
  }

  /* ---------------------------------------------------------------- старт */

  function renderCards() {
    dom.grid.innerHTML = PRODUCTS.map(cardMarkup).join("");
    state.cards = Array.prototype.slice.call(dom.grid.children);
    state.cards.forEach(function (card, index) {
      card.style.setProperty("--i", String(index));
    });
    dom.grid.setAttribute("aria-busy", "false");
  }

  function revealSkeleton(done) {
    var delay = REDUCED ? 0 : 520;
    global.setTimeout(function () {
      dom.skeleton.classList.add("is-done");
      renderCards();
      updateCount();
      global.setTimeout(function () {
        dom.skeleton.hidden = true;
      }, REDUCED ? 0 : 340);
      state.ready = true;
      done();
    }, delay);
  }

  function init() {
    dom.grid = document.getElementById("grid");
    dom.skeleton = document.getElementById("skeleton");
    dom.filters = document.getElementById("filters");
    dom.count = document.getElementById("catalogCount");
    dom.empty = document.getElementById("empty");

    if (!dom.grid || !dom.filters) return;

    buildFilters();
    dom.filters.addEventListener("click", onFilterClick);
    dom.grid.addEventListener("click", onGridClick);
    document.addEventListener("keydown", onDocumentKeydown);

    revealSkeleton(function () {
      if (global.SONUS.motion && typeof global.SONUS.motion.observeCards === "function") {
        global.SONUS.motion.observeCards(state.cards);
      }
    });
  }

  data.ui = {
    init: init,
    getCards: function () {
      return state.cards;
    }
  };
})(window);

/* =====================================================================
   SONUS — движение: появление карточек, наклон, магнит, спотлайт.
   Всё на transform/opacity; уважает prefers-reduced-motion.
   ===================================================================== */
(function (global) {
  "use strict";

  var data = global.SONUS;
  var REDUCED = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = global.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var cardObserver = null;
  var settleTimer = 0;

  /* ------------------------------------------------- появление блоков */

  function revealElement(node) {
    node.classList.add("is-visible");
  }

  function initRevealBlocks() {
    var blocks = document.querySelectorAll(".reveal");
    if (!blocks.length) return;

    if (REDUCED || !("IntersectionObserver" in global)) {
      Array.prototype.forEach.call(blocks, revealElement);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          revealElement(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    Array.prototype.forEach.call(blocks, function (node) {
      observer.observe(node);
    });
  }

  /* --------------------------------------------- наклон карточки (3D) */

  function attachTilt(card) {
    var inner = card.querySelector(".card__inner");
    if (!inner) return;

    var frame = 0;
    var nx = 0.5;
    var ny = 0.5;

    function paint() {
      frame = 0;
      card.style.setProperty("--rx", ((0.5 - ny) * 12).toFixed(2) + "deg");
      card.style.setProperty("--ry", ((nx - 0.5) * 12).toFixed(2) + "deg");
      card.style.setProperty("--mx", (nx * 100).toFixed(2) + "%");
      card.style.setProperty("--my", (ny * 100).toFixed(2) + "%");
    }

    card.addEventListener(
      "pointerenter",
      function () {
        card.classList.add("is-tilting");
      },
      { passive: true }
    );

    card.addEventListener(
      "pointermove",
      function (event) {
        var rect = inner.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
        if (!frame) frame = global.requestAnimationFrame(paint);
      },
      { passive: true }
    );

    card.addEventListener(
      "pointerleave",
      function () {
        if (frame) {
          global.cancelAnimationFrame(frame);
          frame = 0;
        }
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--mx", "50%");
        card.style.setProperty("--my", "50%");
      },
      { passive: true }
    );
  }

  /* ------------------------------------------- магнитная кнопка покупки */

  function attachMagnet(card) {
    var button = card.querySelector(".add");
    if (!button || button.disabled) return;

    var frame = 0;
    var tx = 0;
    var ty = 0;
    var limit = 6;

    function paint() {
      frame = 0;
      button.style.setProperty("--tx", tx.toFixed(1) + "px");
      button.style.setProperty("--ty", ty.toFixed(1) + "px");
    }

    button.addEventListener(
      "pointermove",
      function (event) {
        var rect = button.getBoundingClientRect();
        var dx = event.clientX - (rect.left + rect.width / 2);
        var dy = event.clientY - (rect.top + rect.height / 2);
        tx = Math.max(-limit, Math.min(limit, dx * 0.28));
        ty = Math.max(-limit, Math.min(limit, dy * 0.28));
        if (!frame) frame = global.requestAnimationFrame(paint);
      },
      { passive: true }
    );

    button.addEventListener(
      "pointerleave",
      function () {
        if (frame) {
          global.cancelAnimationFrame(frame);
          frame = 0;
        }
        tx = 0;
        ty = 0;
        button.style.setProperty("--tx", "0px");
        button.style.setProperty("--ty", "0px");
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------ курсор-спотлайт */

  function initSpotlight() {
    var host = document.getElementById("catalog");
    var dot = document.getElementById("spotlight");
    if (!host || !dot) return;

    var targetX = 0;
    var targetY = 0;
    var currentX = 0;
    var currentY = 0;
    var active = false;
    var frame = 0;
    var rect = null;

    function loop() {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      dot.style.setProperty("--sx", currentX.toFixed(1) + "px");
      dot.style.setProperty("--sy", currentY.toFixed(1) + "px");

      if (active || Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
        frame = global.requestAnimationFrame(loop);
      } else {
        frame = 0;
      }
    }

    host.addEventListener(
      "pointerenter",
      function () {
        rect = host.getBoundingClientRect();
        active = true;
        dot.classList.add("is-live");
      },
      { passive: true }
    );

    host.addEventListener(
      "pointermove",
      function (event) {
        if (!rect) rect = host.getBoundingClientRect();
        targetX = event.clientX - rect.left;
        targetY = event.clientY - rect.top;
        if (!currentX && !currentY) {
          currentX = targetX;
          currentY = targetY;
        }
        if (!frame) frame = global.requestAnimationFrame(loop);
      },
      { passive: true }
    );

    host.addEventListener(
      "pointerleave",
      function () {
        active = false;
        dot.classList.remove("is-live");
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------- карточки каталога */

  function settleLater(cards) {
    global.clearTimeout(settleTimer);
    settleTimer = global.setTimeout(function () {
      cards.forEach(function (card) {
        card.classList.add("is-settled");
      });
    }, 1400);
  }

  function bindCard(card) {
    if (card.getAttribute("data-bound") === "true") return;
    card.setAttribute("data-bound", "true");
    if (FINE) {
      attachTilt(card);
      attachMagnet(card);
    }
  }

  function observeCards(cards) {
    if (!cards || !cards.length) return;

    cards.forEach(bindCard);

    if (REDUCED || !("IntersectionObserver" in global)) {
      cards.forEach(function (card) {
        card.classList.add("is-visible", "is-settled");
      });
      return;
    }

    if (!cardObserver) {
      cardObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            cardObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
      );
    }

    cards.forEach(function (card) {
      cardObserver.observe(card);
    });

    settleLater(cards);

    /* страховка: если наблюдатель не сработал, контент всё равно покажем */
    global.setTimeout(function () {
      cards.forEach(function (card) {
        card.classList.add("is-visible");
      });
    }, 2600);
  }

  function init() {
    /* класс ставим только когда JS действительно готов анимировать */
    document.documentElement.classList.add("motion-ready");
    initRevealBlocks();
    if (FINE && !REDUCED) initSpotlight();
  }

  data.motion = {
    init: init,
    observeCards: observeCards,
    reduced: REDUCED
  };
})(window);

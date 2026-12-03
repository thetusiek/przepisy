/* Lista zakupów: wybrane przepisy z liczbą porcji, zsumowane składniki, odhaczanie. Stan w localStorage. */
(function () {
  'use strict';

  var App = window.App, Units = window.Units, esc = App.esc, icon = App.icon;
  var MIN = 1, MAX = 48;

  function svg(path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }
  var CART = svg('<path d="M3 4h2.200l2.300 11h10.300l2-8H6.400"/><circle cx="9" cy="19.500" r="1.400"/><circle cx="16.500" cy="19.500" r="1.400"/>');
  var CLOSE = svg('<path d="M6 6l12 12M18 6 6 18"/>');
  var COPY = svg('<rect x="8.500" y="8.500" width="11" height="11" rx="2.500"/><path d="M15.500 5.500v-0.500a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h0.500"/>');

  /* ---------- Stan ---------- */
  // { recipes: { idPrzepisu: porcje }, checked: { kluczSkładnika: true } }
  function load() {
    var s = App.store.get('zakupy', null) || {};
    return { recipes: s.recipes || {}, checked: s.checked || {} };
  }
  function save(s) { App.store.set('zakupy', s); }
  function recipeById(id) {
    return (window.RECIPES || []).filter(function (r) { return r.id === id; })[0];
  }

  var Shop = {
    has: function (id) { return load().recipes[id] != null; },
    servings: function (id) { return load().recipes[id]; },
    count: function () { return Object.keys(load().recipes).filter(recipeById).length; },
    add: function (id, servings) { var s = load(); s.recipes[id] = servings; save(s); },
    remove: function (id) {
      var s = load();
      delete s.recipes[id];
      if (!Object.keys(s.recipes).length) s.checked = {};
      save(s);
    }
  };

  /* ---------- Sumowanie ---------- */
  function nameKey(name) {
    return String(name).trim().toLowerCase();
  }

  // Zwraca listę pozycji: { key, name, amount, from: [nazwy przepisów] }.
  function merge(state) {
    var byName = {}, order = [];
    Object.keys(state.recipes).forEach(function (id) {
      var r = recipeById(id);
      if (!r) return;
      var factor = state.recipes[id] / r.servings;
      (r.ingredients || []).forEach(function (ing) {
        var key = nameKey(ing.name);
        var item = byName[key];
        if (!item) { item = byName[key] = { key: key, name: ing.name, sums: {}, units: [], loose: [], from: [] }; order.push(key); }
        if (item.from.indexOf(r.name) === -1) item.from.push(r.name);
        var b = Units.base(ing, factor);
        if (b.qty == null) {
          var label = b.unit || 'bez ilości';
          if (item.loose.indexOf(label) === -1) item.loose.push(label);
        } else {
          if (item.sums[b.key] == null) { item.sums[b.key] = 0; item.units.push(b.key); }
          item.sums[b.key] += b.qty;
        }
      });
    });
    return order.map(function (key) {
      var it = byName[key];
      // Ten sam produkt raz w łyżkach, raz w łyżeczkach: licz razem w łyżkach (1 łyżka = 3 łyżeczki).
      if (it.sums['łyżka'] != null && it.sums['łyżeczka'] != null) {
        it.sums['łyżka'] += it.sums['łyżeczka'] / 3;
        delete it.sums['łyżeczka'];
        it.units = it.units.filter(function (u) { return u !== 'łyżeczka'; });
      }
      var parts = it.units.map(function (u) { return Units.total(it.sums[u], u); });
      // „do smaku” przy składniku, który ma już konkretną ilość, nic nie wnosi do zakupów.
      if (!parts.length) parts = it.loose.slice(0, 1);
      return { key: key, name: it.name, amount: parts.join(' + '), measured: it.units.length > 0, from: it.from };
    }).sort(function (a, b) { return a.name.localeCompare(b.name, 'pl'); });
  }

  /* ---------- Przycisk w nagłówku ---------- */
  App.cartButton = function () {
    var n = Shop.count();
    return '<a class="icon-btn cart-btn" href="#/zakupy" aria-label="Lista zakupów' + (n ? ' (' + n + ')' : '') + '">' + CART +
      (n ? '<span class="cart-badge">' + n + '</span>' : '') + '</a>';
  };

  /* ---------- Widok ---------- */
  function portionsWord(n) {
    if (n === 1) return 'porcja';
    var d = n % 10, h = n % 100;
    return (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) ? 'porcje' : 'porcji';
  }

  function bodyHtml(state) {
    var ids = Object.keys(state.recipes).filter(recipeById);
    if (!ids.length) {
      return '<div class="empty"><strong>Lista jest pusta</strong>Otwórz przepis i wybierz „Dodaj do listy zakupów”.</div>';
    }
    var items = merge(state);
    var done = items.filter(function (it) { return state.checked[it.key]; }).length;

    var recipes = ids.map(function (id) {
      var r = recipeById(id), n = state.recipes[id];
      return '<li class="shop-recipe">' +
        '<a href="#/przepis/' + encodeURIComponent(id) + '"><b>' + esc(r.name) + '</b><span>' + n + ' ' + portionsWord(n) + '</span></a>' +
        '<div class="stepper small" role="group" aria-label="Liczba porcji: ' + esc(r.name) + '">' +
          '<button data-shop-serv="-1" data-id="' + esc(id) + '"' + (n <= MIN ? ' disabled' : '') + ' aria-label="Mniej porcji">' + icon('minus') + '</button>' +
          '<output>' + n + '</output>' +
          '<button data-shop-serv="1" data-id="' + esc(id) + '"' + (n >= MAX ? ' disabled' : '') + ' aria-label="Więcej porcji">' + icon('plus') + '</button>' +
        '</div>' +
        '<button class="shop-x" data-shop-remove="' + esc(id) + '" aria-label="Usuń z listy: ' + esc(r.name) + '">' + CLOSE + '</button></li>';
    }).join('');

    var list = items.map(function (it) {
      return '<li class="ing" role="checkbox" tabindex="0" aria-checked="' + !!state.checked[it.key] + '" data-shop-item="' + esc(it.key) + '">' +
        '<span class="check">' + icon('check') + '</span>' +
        '<span><span class="ing-name">' + esc(it.name) + '</span>' +
          (ids.length > 1 ? '<span class="ing-note">' + esc(it.from.join(', ')) + '</span>' : '') + '</span>' +
        '<span class="ing-qty' + (it.measured ? '' : ' muted') + '">' + esc(it.amount) + '</span></li>';
    }).join('');

    return '<section class="panel"><h2>Przepisy</h2><ul class="shop-recipes">' + recipes + '</ul></section>' +
      '<section class="panel">' +
        '<div class="ing-head"><h2>Do kupienia</h2><span class="shop-count">' + done + ' z ' + items.length + '</span></div>' +
        '<div class="shop-actions">' +
          '<button class="link-btn" data-shop-act="copy">' + COPY + '<span>Kopiuj listę</span></button>' +
          (done ? '<button class="link-btn" data-shop-act="uncheck">Odznacz wszystko</button>' : '') +
        '</div>' +
        '<ul class="ing-list">' + list + '</ul>' +
      '</section>' +
      '<p class="foot"><button class="link-btn danger" data-shop-act="clear">Wyczyść całą listę</button></p>';
  }

  function plainText(state) {
    return merge(state).filter(function (it) { return !state.checked[it.key]; }).map(function (it) {
      return '- ' + it.name + (it.amount ? ': ' + it.amount : '');
    }).join('\n');
  }

  App.views.shopping = function (root) {
    document.title = 'Lista zakupów · Przepisy';
    root.innerHTML =
      '<div class="view">' +
        '<div class="topbar">' +
          '<button class="icon-btn" data-action="back" aria-label="Wróć do listy przepisów">' + icon('back') + '</button>' +
          '<div class="right">' + App.themeButton() + '</div>' +
        '</div>' +
        '<header class="hero"><h1>Lista zakupów</h1></header>' +
        '<div class="shop-body"></div>' +
      '</div>';

    var view = root.firstElementChild, body = view.querySelector('.shop-body');
    function paint() { body.innerHTML = bodyHtml(load()); }

    function toggle(el) {
      var s = load(), key = el.dataset.shopItem;
      if (s.checked[key]) delete s.checked[key]; else s.checked[key] = true;
      save(s);
      el.setAttribute('aria-checked', !!s.checked[key]);
      var total = body.querySelectorAll('[data-shop-item]').length;
      body.querySelector('.shop-count').textContent = Object.keys(s.checked).filter(function (k) {
        return body.querySelector('[data-shop-item="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]');
      }).length + ' z ' + total;
    }

    view.addEventListener('click', function (e) {
      var item = e.target.closest('[data-shop-item]');
      if (item) { toggle(item); return; }

      var serv = e.target.closest('[data-shop-serv]');
      if (serv) {
        var s = load(), id = serv.dataset.id;
        s.recipes[id] = Math.min(MAX, Math.max(MIN, s.recipes[id] + Number(serv.dataset.shopServ)));
        save(s); paint(); return;
      }

      var rm = e.target.closest('[data-shop-remove]');
      if (rm) { Shop.remove(rm.dataset.shopRemove); paint(); return; }

      var act = e.target.closest('[data-shop-act]');
      if (!act) return;
      var st = load();
      if (act.dataset.shopAct === 'uncheck') { st.checked = {}; save(st); paint(); }
      else if (act.dataset.shopAct === 'clear') {
        if (window.confirm('Wyczyścić całą listę zakupów?')) { save({ recipes: {}, checked: {} }); paint(); }
      } else if (act.dataset.shopAct === 'copy') {
        var label = act.querySelector('span'), text = plainText(st);
        var ok = function () { label.textContent = 'Skopiowano'; setTimeout(function () { label.textContent = 'Kopiuj listę'; }, 1600); };
        var fail = function () { label.textContent = 'Nie udało się skopiować'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fail);
        else fail();
      }
    });
    view.addEventListener('keydown', function (e) {
      var item = e.target.closest('[data-shop-item]');
      if (item && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); toggle(item); }
    });

    paint();
  };

  window.Shop = Shop;
})();

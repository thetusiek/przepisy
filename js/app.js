/* Rdzeń aplikacji: pomocnicze funkcje, router, strona główna. */
(function () {
  'use strict';

  var RECIPES = window.RECIPES || [];
  var root = document.getElementById('app');

  /* ---------- Pomocnicze ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var store = {
    get: function (key, fallback) {
      try {
        var v = localStorage.getItem('przepisy.' + key);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('przepisy.' + key, JSON.stringify(value)); } catch (e) {}
    }
  };

  // Do wyszukiwania: małe litery, bez polskich znaków.
  function norm(s) {
    return String(s || '').toLowerCase().replace(/ł/g, 'l')
      .normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function fmtTime(min) {
    if (min < 60) return min + ' min';
    var h = Math.floor(min / 60), m = min % 60;
    return h + ' h' + (m ? ' ' + m + ' min' : '');
  }

  var DIFFICULTY = { 1: 'łatwy', 2: 'średni', 3: 'trudny' };

  function icon(name) {
    var p = {
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      heart: '<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.600-7.500 10.200-7.500 10.200Z"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      flame: '<path d="M12 21c-3.600 0-6-2.500-6-5.800 0-2.600 1.700-4.300 3-6 1-1.400 1.600-2.900 1.500-5.200 2.900 1.300 4.700 3.800 5 6.500.700-.500 1.200-1.200 1.500-2.100 1.300 1.700 2 3.800 2 5.900C19 18.900 15.900 21 12 21Z"/>',
      back: '<path d="m15 5-7 7 7 7"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>',
      moon: '<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500Z"/>',
      sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
      minus: '<path d="M5 12h14"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      reset: '<path d="M4 12a8 8 0 1 0 2.600-5.900"/><path d="M4 4v4.500h4.500"/>',
      check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
      chart: '<path d="M5 20v-7M12 20V4M19 20v-10"/>',
      people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.500-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500"/><path d="M16 4.800a3.500 3.500 0 0 1 0 6.400M18.500 14.800c1.700.800 2.700 2.500 3 5.200"/>'
    }[name] || '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  /* ---------- Ulubione ---------- */
  var favs = store.get('ulubione', []);
  function isFav(id) { return favs.indexOf(id) !== -1; }
  function toggleFav(id) {
    var i = favs.indexOf(id);
    if (i === -1) favs.push(id); else favs.splice(i, 1);
    store.set('ulubione', favs);
    return i === -1;
  }

  /* ---------- Motyw ---------- */
  function currentTheme() {
    return document.documentElement.dataset.theme ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  function themeButton() {
    var dark = currentTheme() === 'dark';
    return '<button class="icon-btn" data-action="theme" aria-label="' +
      (dark ? 'Włącz tryb jasny' : 'Włącz tryb ciemny') + '">' + icon(dark ? 'sun' : 'moon') + '</button>';
  }
  function toggleTheme(btn) {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('motyw', next);
    if (btn) btn.outerHTML = themeButton();
  }

  // Tło kafelka bez zdjęcia: spokojny gradient wyliczony z id przepisu.
  function gradient(id) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
    return 'linear-gradient(135deg, hsl(' + h + ' 62% 62%), hsl(' + ((h + 40) % 360) + ' 68% 46%))';
  }

  /* ---------- Strona główna ---------- */
  var filters = { q: '', category: '', cuisine: '', time: '', difficulty: '', fav: false };
  var filtersOpen = false;
  var homeScroll = 0;

  function unique(key) {
    var out = [];
    RECIPES.forEach(function (r) { if (r[key] && out.indexOf(r[key]) === -1) out.push(r[key]); });
    return out;
  }

  function matches(r) {
    if (filters.fav && !isFav(r.id)) return false;
    if (filters.category && r.category !== filters.category) return false;
    if (filters.cuisine && r.cuisine !== filters.cuisine) return false;
    if (filters.difficulty && String(r.difficulty) !== filters.difficulty) return false;
    if (filters.time === '30' && r.time > 30) return false;
    if (filters.time === '60' && r.time > 60) return false;
    if (filters.time === '60+' && r.time <= 60) return false;
    if (filters.q) {
      var hay = norm([r.name, r.category, r.cuisine, r.description]
        .concat((r.ingredients || []).map(function (i) { return i.name; })).join(' '));
      var words = norm(filters.q).split(/\s+/).filter(Boolean);
      for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) === -1) return false;
    }
    return true;
  }

  function activeFilterCount() {
    return ['category', 'cuisine', 'time', 'difficulty'].filter(function (k) { return filters[k]; }).length;
  }

  function chipRow(label, key, options) {
    var html = '<div class="filter-row"><div class="filter-label">' + label + '</div><div class="chips">';
    html += '<button class="chip" data-filter="' + key + '" data-value="" aria-pressed="' + (!filters[key]) + '">Wszystkie</button>';
    options.forEach(function (o) {
      html += '<button class="chip" data-filter="' + key + '" data-value="' + esc(o[0]) + '" aria-pressed="' +
        (filters[key] === o[0]) + '">' + esc(o[1]) + '</button>';
    });
    return html + '</div></div>';
  }

  function cardHtml(r, i) {
    var media = r.image
      ? '<img src="' + esc(r.image) + '" alt="" loading="lazy">'
      : '<span class="initial">' + esc(r.name.charAt(0)) + '</span>';
    return '<a class="card" href="#/przepis/' + encodeURIComponent(r.id) + '" style="--i:' + i + '">' +
      '<div class="card-media" style="background:' + gradient(r.id) + '">' + media + '</div>' +
      '<button class="fav-btn" data-fav="' + esc(r.id) + '" aria-pressed="' + isFav(r.id) + '" aria-label="Ulubione">' + icon('heart') + '</button>' +
      '<div class="card-body">' +
        '<div class="card-kicker">' + esc(r.cuisine || '') + '</div>' +
        '<div class="card-title">' + esc(r.name) + '</div>' +
        '<div class="card-meta">' +
          '<span>' + icon('clock') + fmtTime(r.time) + '</span>' +
          (r.nutrition ? '<span>' + icon('flame') + '≈ ' + r.nutrition.kcal + ' kcal / porcja</span>' : '') +
        '</div>' +
      '</div></a>';
  }

  function resultsHtml() {
    var list = RECIPES.filter(matches);
    if (!list.length) {
      return '<div class="empty"><strong>Nic nie znaleziono</strong>Zmień wyszukiwanie albo wyczyść filtry.</div>';
    }
    var html = '', n = 0;
    unique('category').forEach(function (cat) {
      var items = list.filter(function (r) { return r.category === cat; });
      if (!items.length) return;
      html += '<section class="section"><h2 class="section-title">' + esc(cat) + ' <span>' + items.length + '</span></h2><div class="grid">';
      items.forEach(function (r) { html += cardHtml(r, n++); });
      html += '</div></section>';
    });
    return html;
  }

  function filtersHtml() {
    return chipRow('Kategoria', 'category', unique('category').map(function (c) { return [c, c]; })) +
      chipRow('Kuchnia', 'cuisine', unique('cuisine').map(function (c) { return [c, c]; })) +
      chipRow('Czas', 'time', [['30', 'do 30 min'], ['60', 'do 1 h'], ['60+', 'ponad 1 h']]) +
      chipRow('Trudność', 'difficulty', [['1', 'łatwy'], ['2', 'średni'], ['3', 'trudny']]);
  }

  function filterButtonHtml() {
    var n = activeFilterCount();
    return icon('sliders') + '<span class="label">Filtry</span>' + (n ? '<span class="badge">' + n + '</span>' : '');
  }

  function renderHome() {
    document.title = 'Przepisy';
    root.innerHTML =
      '<div class="view">' +
        '<header class="home-head"><h1>Przepisy</h1><div class="right">' +
          (App.cartButton ? App.cartButton() : '') + themeButton() + '</div></header>' +
        '<div class="toolbar">' +
          '<label class="search">' + icon('search') +
            '<input type="search" id="q" placeholder="Szukaj przepisu lub składnika" autocomplete="off" value="' + esc(filters.q) + '" aria-label="Szukaj">' +
          '</label>' +
          '<button class="pill-btn" data-action="fav-filter" aria-pressed="' + filters.fav + '" aria-label="Tylko ulubione">' + icon('heart') + '</button>' +
          '<button class="pill-btn" data-action="filters" aria-expanded="' + filtersOpen + '">' + filterButtonHtml() + '</button>' +
        '</div>' +
        '<div class="filters' + (filtersOpen ? ' open' : '') + '"><div class="filters-inner" id="filters">' + filtersHtml() + '</div></div>' +
        '<div id="results">' + resultsHtml() + '</div>' +
        '<p class="foot">' + RECIPES.length + ' ' + (RECIPES.length === 1 ? 'przepis' : (RECIPES.length < 5 ? 'przepisy' : 'przepisów')) + ' · wartości odżywcze są szacunkowe</p>' +
      '</div>';

    root.querySelector('#q').addEventListener('input', function (e) {
      filters.q = e.target.value;
      refreshResults();
    });
    window.scrollTo(0, homeScroll);
  }

  function refreshResults() {
    var el = document.getElementById('results');
    if (el) el.innerHTML = resultsHtml();
  }

  /* ---------- Zdarzenia wspólne ---------- */
  document.addEventListener('click', function (e) {
    var fav = e.target.closest('[data-fav]');
    if (fav) {
      e.preventDefault();
      var on = toggleFav(fav.dataset.fav);
      fav.setAttribute('aria-pressed', on);
      fav.classList.remove('pop');
      void fav.offsetWidth;
      if (on) fav.classList.add('pop');
      if (filters.fav && !on && document.getElementById('results')) refreshResults();
      return;
    }

    var chip = e.target.closest('[data-filter]');
    if (chip) {
      filters[chip.dataset.filter] = chip.dataset.value;
      document.getElementById('filters').innerHTML = filtersHtml();
      root.querySelector('[data-action="filters"]').innerHTML = filterButtonHtml();
      refreshResults();
      return;
    }

    var act = e.target.closest('[data-action]');
    if (!act) return;
    switch (act.dataset.action) {
      case 'theme':
        toggleTheme(act);
        break;
      case 'filters':
        filtersOpen = !filtersOpen;
        act.setAttribute('aria-expanded', filtersOpen);
        root.querySelector('.filters').classList.toggle('open', filtersOpen);
        break;
      case 'fav-filter':
        filters.fav = !filters.fav;
        act.setAttribute('aria-pressed', filters.fav);
        refreshResults();
        break;
      case 'back':
        if (history.length > 1 && App.cameFromHome) history.back(); else location.hash = '#/';
        break;
    }
  });

  /* ---------- Router ---------- */
  var views = {};
  var onHome = false;
  var shown = null;   // id przepisu, który jest teraz narysowany

  function route() {
    var hash = location.hash.replace(/^#\/?/, '');
    var parts = hash.split('/').filter(Boolean).map(decodeURIComponent);

    if (onHome) homeScroll = window.scrollY;

    if (parts[0] === 'przepis' && parts[1]) {
      var recipe = RECIPES.filter(function (r) { return r.id === parts[1]; })[0];
      if (recipe && views.recipe) {
        // Wejście w tryb gotowania i wyjście z niego nie przerysowuje przepisu.
        if (shown !== recipe.id) {
          App.cameFromHome = onHome;
          onHome = false;
          shown = recipe.id;
          views.recipe(recipe, root);
          window.scrollTo(0, 0);
        }
        if (window.Cook) {
          if (parts[2] === 'gotowanie') window.Cook.open(recipe); else window.Cook.close();
        }
        return;
      }
    }
    if (window.Cook) window.Cook.close();
    shown = null;
    if (parts[0] === 'zakupy' && views.shopping) {
      App.cameFromHome = onHome;
      onHome = false;
      views.shopping(root);
      window.scrollTo(0, 0);
      return;
    }
    onHome = true;
    renderHome();
  }

  var App = window.App = {
    views: views, esc: esc, store: store, icon: icon, fmtTime: fmtTime,
    DIFFICULTY: DIFFICULTY, isFav: isFav, themeButton: themeButton, cameFromHome: false
  };

  window.addEventListener('hashchange', route);
  document.addEventListener('DOMContentLoaded', route);
})();

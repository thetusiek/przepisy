/* Widok przepisu: składniki, kalkulator porcji, wartości odżywcze, kroki, notatki. */
(function () {
  'use strict';

  var App = window.App, Units = window.Units;
  var esc = App.esc, icon = App.icon;
  var MIN = 1, MAX = 48;

  function fmtTimer(sec) {
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return h + ' h' + (m ? ' ' + m + ' min' : '');
    if (m) return m + ' min' + (s ? ' ' + s + ' s' : '');
    return s + ' s';
  }

  function portionsWord(n) {
    if (n === 1) return 'porcja';
    var d = n % 10, h = n % 100;
    return (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) ? 'porcje' : 'porcji';
  }

  /* ---------- Wartości odżywcze ---------- */
  function nutritionHtml(r) {
    var n = r.nutrition;
    if (!n) return '';
    var kP = n.protein * 4, kF = n.fat * 9, kC = n.carbs * 4;
    var sum = kP + kF + kC || 1;
    var R = 52, C = 2 * Math.PI * R, gap = 4;
    var parts = [
      { cls: 'protein', share: kP / sum },
      { cls: 'fat', share: kF / sum },
      { cls: 'carbs', share: kC / sum }
    ];
    var offset = 0, circles = '';
    parts.forEach(function (p) {
      var len = Math.max(0, p.share * C - gap);
      circles += '<circle cx="64" cy="64" r="' + R + '" stroke="var(--' + p.cls + ')" ' +
        'stroke-dasharray="0 ' + C + '" data-dash="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" ' +
        'stroke-dashoffset="' + (-(offset + gap / 2)).toFixed(2) + '"/>';
      offset += p.share * C;
    });

    function macro(cls, label, grams, share) {
      return '<div class="macro"><i style="background:var(--' + cls + ')"></i><span>' + label + '</span>' +
        '<b>' + grams + ' g<small>' + Math.round(share * 100) + '%</small></b></div>';
    }

    return '<section class="panel nutrition" aria-label="Wartości odżywcze na porcję">' +
      '<div class="ring"><svg viewBox="0 0 128 128"><circle class="track" cx="64" cy="64" r="' + R + '"/>' + circles + '</svg>' +
        '<div class="ring-center"><b><i>≈</i>' + n.kcal + '</b><small>kcal / porcja</small></div></div>' +
      '<div class="macros">' +
        macro('protein', 'Białko', n.protein, parts[0].share) +
        macro('fat', 'Tłuszcze', n.fat, parts[1].share) +
        macro('carbs', 'Węglowodany', n.carbs, parts[2].share) +
      '</div>' +
      '<div class="nutri-foot">Całe danie (<span data-total-servings></span>): <b>≈ <span data-total-kcal></span> kcal</b> · ' +
        'B <b data-total="protein"></b> g · T <b data-total="fat"></b> g · W <b data-total="carbs"></b> g' +
        '<br>Wartości szacunkowe, uśrednione, liczone ze składników.</div>' +
    '</section>';
  }

  /* ---------- Składniki ---------- */
  function ingredientsHtml(r) {
    var html = '', group = null, open = false;
    (r.ingredients || []).forEach(function (ing) {
      var g = ing.group || '';
      if (g !== group || !open) {
        if (open) html += '</ul>';
        if (g) html += '<div class="ing-group">' + esc(g) + '</div>';
        html += '<ul class="ing-list">';
        group = g; open = true;
      }
      html += '<li class="ing" role="checkbox" tabindex="0" aria-checked="false" data-ing="' + esc(ing.id) + '">' +
        '<span class="check">' + icon('check') + '</span>' +
        '<span><span class="ing-name">' + esc(ing.name) + '</span>' +
          (ing.note ? '<span class="ing-note">' + esc(ing.note) + '</span>' : '') + '</span>' +
        '<span class="ing-qty" data-qty="' + esc(ing.id) + '"></span></li>';
    });
    if (open) html += '</ul>';
    return html;
  }

  /* ---------- Kroki ---------- */
  function stepText(text) {
    // {id} → miejsce na przeliczoną ilość składnika.
    return esc(text).replace(/\{([\w-]+)\}/g, '<span class="qty" data-qty="$1"></span>');
  }

  function stepsHtml(r) {
    return (r.steps || []).map(function (s) {
      return '<li class="step"><div><p>' + stepText(s.text) + '</p>' +
        (s.timer ? '<span class="timer-tag">' + icon('clock') + fmtTimer(s.timer) + '</span>' : '') +
        '</div></li>';
    }).join('');
  }

  /* ---------- Zakładki i plating ---------- */
  function hasPlating(r) {
    return !!(r.plating && r.plating.steps && r.plating.steps.length && window.Plating);
  }
  function tabsHtml(r) {
    if (!hasPlating(r)) return '';
    return '<div class="seg" role="tablist">' +
      '<button class="seg-btn" role="tab" data-tab="przepis" aria-selected="true">Przepis</button>' +
      '<button class="seg-btn" role="tab" data-tab="plating" aria-selected="false">Plating</button></div>';
  }
  function platingHtml(r) {
    if (!hasPlating(r)) return '';
    var p = r.plating;
    return '<div data-pane="plating" hidden>' +
      '<section class="panel plating-panel"><h2>Podanie</h2>' +
        (p.plateNote ? '<p class="plating-note"><b>Naczynie.</b> ' + esc(p.plateNote) + '</p>' : '') +
        '<div data-plating></div></section>' +
      (p.tips && p.tips.length
        ? '<section class="panel"><h2>Zasady</h2><ul class="notes">' +
            p.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>'
        : '') +
      '</div>';
  }

  /* ---------- Widok ---------- */
  App.views.recipe = function (r, root) {
    var saved = App.store.get('porcje', {});
    var servings = saved[r.id] || r.servings;
    var byId = {};
    (r.ingredients || []).forEach(function (i) { byId[i.id] = i; });

    document.title = r.name + ' · Przepisy';
    root.innerHTML =
      '<article class="view">' +
        '<div class="topbar">' +
          '<button class="icon-btn" data-action="back" aria-label="Wróć do listy">' + icon('back') + '</button>' +
          '<div class="right">' +
            '<button class="icon-btn fav" data-fav="' + esc(r.id) + '" aria-pressed="' + App.isFav(r.id) + '" aria-label="Ulubione">' + icon('heart') + '</button>' +
            App.themeButton() +
          '</div>' +
        '</div>' +
        '<header class="hero">' +
          (r.image ? '<img class="hero-img" src="' + esc(r.image) + '" alt="">' : '') +
          '<div class="card-kicker">' + esc([r.category, r.cuisine].filter(Boolean).join(' · ')) + '</div>' +
          '<h1>' + esc(r.name) + '</h1>' +
          (r.description ? '<p class="desc">' + esc(r.description) + '</p>' : '') +
          '<div class="facts">' +
            '<span class="fact">' + icon('clock') + App.fmtTime(r.time) + (r.timeNote ? ' <em>' + esc(r.timeNote) + '</em>' : '') + '</span>' +
            '<span class="fact">' + icon('chart') + esc(App.DIFFICULTY[r.difficulty] || '') + '</span>' +
            '<span class="fact">' + icon('people') + r.servings + ' ' + portionsWord(r.servings) + '</span>' +
          '</div>' +
          (r.steps && r.steps.length
            ? '<button class="primary-btn" data-cook>' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor"/></svg>Tryb gotowania</button>'
            : '') +
          (window.Shop ? '<button class="ghost-btn" data-shop></button>' : '') +
        '</header>' +
        tabsHtml(r) +
        '<div data-pane="przepis">' +
        nutritionHtml(r) +
        '<div class="cols">' +
          '<section class="panel ingredients">' +
            '<div class="ing-head"><h2>Składniki</h2>' +
              '<div class="stepper" role="group" aria-label="Liczba porcji">' +
                '<button data-serv="-1" aria-label="Mniej porcji">' + icon('minus') + '</button>' +
                '<output aria-live="polite"></output>' +
                '<button data-serv="1" aria-label="Więcej porcji">' + icon('plus') + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="serv-line"><span data-serv-label></span>' +
              '<button class="reset" data-serv="reset" hidden>' + icon('reset') + 'Resetuj</button></div>' +
            ingredientsHtml(r) +
          '</section>' +
          '<div class="right-col">' +
            '<section class="panel"><h2>Przygotowanie</h2><ol class="steps">' + stepsHtml(r) + '</ol></section>' +
            (r.notes && r.notes.length
              ? '<section class="panel"><h2>Notatki</h2><ul class="notes">' +
                  r.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></section>'
              : '') +
          '</div>' +
        '</div>' +
        '</div>' +
        platingHtml(r) +
      '</article>';

    var view = root.firstElementChild;
    var out = view.querySelector('.stepper output');
    var resetBtn = view.querySelector('.reset');

    function update(animate) {
      var factor = servings / r.servings;
      out.textContent = servings;
      view.querySelector('[data-serv="-1"]').disabled = servings <= MIN;
      view.querySelector('[data-serv="1"]').disabled = servings >= MAX;
      resetBtn.hidden = servings === r.servings;
      view.querySelector('[data-serv-label]').textContent =
        servings === r.servings ? 'Przepis bazowy' : 'Przeliczono z ' + r.servings + ' na ' + servings + ' ' + portionsWord(servings);

      view.querySelectorAll('[data-qty]').forEach(function (el) {
        var ing = byId[el.dataset.qty];
        if (!ing) return;
        var f = Units.format(ing, factor);
        var txt = (f.amount + ' ' + f.unit).trim();
        if (el.textContent === txt) return;
        el.textContent = txt;
        if (el.classList.contains('ing-qty')) {
          el.classList.toggle('muted', !f.amount);
          if (animate) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
        }
      });

      var n = r.nutrition;
      if (n) {
        view.querySelector('[data-total-servings]').textContent = servings + ' ' + portionsWord(servings);
        view.querySelector('[data-total-kcal]').textContent = (n.kcal * servings).toLocaleString('pl-PL');
        ['protein', 'fat', 'carbs'].forEach(function (k) {
          view.querySelector('[data-total="' + k + '"]').textContent = (n[k] * servings).toLocaleString('pl-PL');
        });
      }
    }

    function setServings(v) {
      servings = Math.min(MAX, Math.max(MIN, v));
      var all = App.store.get('porcje', {});
      if (servings === r.servings) delete all[r.id]; else all[r.id] = servings;
      App.store.set('porcje', all);
      // Przepis na liście zakupów idzie za liczbą porcji wybraną tutaj.
      if (window.Shop && window.Shop.has(r.id)) { window.Shop.add(r.id, servings); paintShop(false); }
      update(true);
    }

    view.addEventListener('click', function (e) {
      if (e.target.closest('[data-cook]')) { window.Cook.start(r.id); return; }
      if (e.target.closest('[data-shop]')) {
        if (window.Shop.has(r.id)) window.Shop.remove(r.id); else window.Shop.add(r.id, servings);
        paintShop(true);
        return;
      }
      var tab = e.target.closest('[data-tab]');
      if (tab) { showTab(tab.dataset.tab); return; }
      var s = e.target.closest('[data-serv]');
      if (s) {
        setServings(s.dataset.serv === 'reset' ? r.servings : servings + Number(s.dataset.serv));
        return;
      }
      var ing = e.target.closest('.ing');
      if (ing) ing.setAttribute('aria-checked', ing.getAttribute('aria-checked') !== 'true');
    });
    view.addEventListener('keydown', function (e) {
      var ing = e.target.closest('.ing');
      if (ing && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        ing.setAttribute('aria-checked', ing.getAttribute('aria-checked') !== 'true');
      }
    });

    var shopBtn = view.querySelector('[data-shop]');
    function paintShop(animate) {
      if (!shopBtn) return;
      var on = window.Shop.has(r.id), n = window.Shop.servings(r.id);
      shopBtn.setAttribute('aria-pressed', on);
      shopBtn.innerHTML = on
        ? icon('check') + 'Na liście zakupów · ' + n + ' ' + portionsWord(n)
        : icon('plus') + 'Dodaj do listy zakupów';
      if (animate) { shopBtn.classList.remove('pop'); void shopBtn.offsetWidth; shopBtn.classList.add('pop'); }
    }
    paintShop(false);

    // Schemat platingu budowany dopiero przy pierwszym wejściu w zakładkę.
    var player = null;
    function showTab(name) {
      view.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === name); });
      view.querySelectorAll('[data-pane]').forEach(function (p) { p.hidden = p.dataset.pane !== name; });
      if (name === 'plating') {
        if (!player) player = window.Plating.mount(view.querySelector('[data-plating]'), r.plating, 'Schemat podania: ' + r.name);
        player.play();
      } else if (player) player.stop();
    }

    update(false);

    // Pierścień makro rysuje się po wejściu na stronę.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        view.querySelectorAll('.ring circle[data-dash]').forEach(function (c) {
          c.setAttribute('stroke-dasharray', c.dataset.dash);
        });
      });
    });
  };
})();

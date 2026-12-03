/* Tryb gotowania: jeden krok naraz, minutniki z dźwiękiem, gesty, blokada wygaszania. */
(function () {
  'use strict';

  var App = window.App, Units = window.Units, esc = App.esc;
  var el = null;        // nakładka
  var state = null;     // { r, factor, i, timers, byId, viaButton }
  var audio = null, ticker = null, alarm = null, wake = null, chipsKey = '';

  function svg(path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }
  var ICON = {
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    prev: svg('<path d="m15 5-7 7 7 7"/>'),
    next: svg('<path d="m9 5 7 7-7 7"/>'),
    play: svg('<path d="M8 5.500v13l11-6.500Z" fill="currentColor"/>'),
    pause: svg('<path d="M8 5v14M16 5v14"/>'),
    reset: svg('<path d="M4 12a8 8 0 1 0 2.600-5.900"/><path d="M4 4v4.500h4.500"/>'),
    check: svg('<path d="m5 12.500 4.500 4.500L19 7.500"/>')
  };

  /* ---------- Dźwięk ---------- */
  // Przeglądarki pozwalają grać dopiero po dotknięciu ekranu, stąd unlock() w obsłudze kliknięć.
  function unlock() {
    try {
      if (!audio) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audio = new AC();
      }
      if (audio && audio.state === 'suspended') audio.resume();
    } catch (e) {}
  }

  function beep() {
    if (!audio) return;
    var t = audio.currentTime;
    [0, 0.22, 0.44].forEach(function (d) {
      var osc = audio.createOscillator(), gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, t + d);
      gain.gain.exponentialRampToValueAtTime(0.4, t + d + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.18);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(t + d);
      osc.stop(t + d + 0.2);
    });
  }

  function startAlarm() {
    stopAlarm();
    var n = 0;
    beep();
    if (navigator.vibrate) { try { navigator.vibrate([250, 120, 250, 120, 250]); } catch (e) {} }
    alarm = setInterval(function () {
      if (++n >= 20) { stopAlarm(); return; }
      beep();
    }, 1500);
  }
  function stopAlarm() {
    if (alarm) { clearInterval(alarm); alarm = null; }
  }

  /* ---------- Blokada wygaszania ---------- */
  function setWakeLabel(on) {
    var w = el && el.querySelector('.cook-wake');
    if (!w) return;
    w.textContent = on ? 'Ekran nie zgaśnie' : 'Ekran może zgasnąć';
    w.classList.toggle('on', on);
  }
  function requestWake() {
    if (!navigator.wakeLock || !navigator.wakeLock.request) { setWakeLabel(false); return; }
    navigator.wakeLock.request('screen').then(function (lock) {
      if (!state) { lock.release(); return; }
      wake = lock;
      setWakeLabel(true);
      lock.addEventListener('release', function () {
        if (wake === lock) { wake = null; setWakeLabel(false); }
      });
    }).catch(function () { setWakeLabel(false); });
  }
  // Po powrocie do karty blokada wygasa, trzeba poprosić ponownie.
  document.addEventListener('visibilitychange', function () {
    if (state && document.visibilityState === 'visible' && !wake) requestWake();
  });

  /* ---------- Minutniki ---------- */
  function fmt(sec) {
    sec = Math.max(0, Math.ceil(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    var ss = (s < 10 ? '0' : '') + s;
    return h ? h + ':' + (m < 10 ? '0' : '') + m + ':' + ss : m + ':' + ss;
  }
  function timer(i) {
    var step = state.r.steps[i];
    if (!step || !step.timer) return null;
    if (!state.timers[i]) state.timers[i] = { total: step.timer, left: step.timer, endAt: null, done: false };
    return state.timers[i];
  }
  function remaining(t) {
    return t.endAt ? Math.max(0, (t.endAt - Date.now()) / 1000) : t.left;
  }
  function timerAction(i, action) {
    var t = timer(i);
    if (!t) return;
    stopAlarm();
    if (action === 'toggle') {
      if (t.endAt) { t.left = remaining(t); t.endAt = null; }
      else {
        if (t.done || t.left <= 0) { t.left = t.total; t.done = false; }
        t.endAt = Date.now() + t.left * 1000;
      }
    } else if (action === 'add') {
      if (t.endAt) t.endAt += 60000;
      else { t.left = (t.done ? 0 : t.left) + 60; t.done = false; }
    } else if (action === 'reset') {
      t.left = t.total; t.endAt = null; t.done = false;
    }
    paintTimers();
  }

  function tick() {
    if (!state) return;
    Object.keys(state.timers).forEach(function (k) {
      var t = state.timers[k];
      if (t.endAt && t.endAt <= Date.now()) {
        t.endAt = null; t.left = 0; t.done = true;
        startAlarm();
      }
    });
    paintTimers();
  }

  function paintTimers() {
    if (!el) return;
    // Minutnik bieżącego kroku
    var box = el.querySelector('.cook-timer');
    if (box) {
      var t = timer(state.i);
      var running = !!t.endAt;
      box.classList.toggle('running', running);
      box.classList.toggle('done', t.done);
      box.querySelector('.cook-time').textContent = t.done ? 'Gotowe' : fmt(remaining(t));
      box.querySelector('.cook-bar i').style.width = (t.done ? 100 : 100 - (remaining(t) / Math.max(t.total, remaining(t))) * 100) + '%';
      var btn = box.querySelector('[data-t="toggle"]');
      var label = running ? 'Pauza' : (t.done ? 'Jeszcze raz' : (t.left < t.total ? 'Wznów' : 'Start'));
      if (btn.dataset.label !== label) {
        btn.dataset.label = label;
        btn.innerHTML = (running ? ICON.pause : ICON.play) + label;
      }
    }
    // Minutniki z innych kroków
    var others = Object.keys(state.timers).map(Number).filter(function (i) {
      var t = state.timers[i];
      return i !== state.i && (t.endAt || t.done);
    });
    var wrap = el.querySelector('.cook-chips');
    var key = others.join(',');
    if (key !== chipsKey) {
      chipsKey = key;
      wrap.innerHTML = others.map(function (i) {
        return '<button class="cook-chip" data-goto="' + i + '">Krok ' + (i + 1) + ' · <b></b></button>';
      }).join('');
    }
    others.forEach(function (i, n) {
      var chip = wrap.children[n], t = state.timers[i];
      chip.classList.toggle('done', t.done);
      chip.querySelector('b').textContent = t.done ? 'gotowe' : fmt(remaining(t));
    });
  }

  /* ---------- Widok kroku ---------- */
  function stepHtml(text) {
    return esc(text).replace(/\{([\w-]+)\}/g, function (m, id) {
      var ing = state.byId[id];
      return ing ? '<b>' + esc(Units.text(ing, state.factor)) + '</b>' : m;
    });
  }

  function show(dir) {
    var steps = state.r.steps, i = state.i, total = steps.length;
    var body = el.querySelector('.cook-body');
    var html;

    if (i >= total) {
      html = '<div class="cook-step cook-finish"><div class="cook-finish-mark">' + ICON.check + '</div>' +
        '<p class="cook-text">Smacznego!</p><p class="cook-sub">' + esc(state.r.name) + ' — wszystkie kroki za Tobą.</p></div>';
    } else {
      var s = steps[i];
      html = '<div class="cook-step"><p class="cook-text">' + stepHtml(s.text) + '</p>';
      if (s.timer) {
        html += '<div class="cook-timer"><div class="cook-time"></div><div class="cook-bar"><i></i></div>' +
          '<div class="cook-timer-btns">' +
            '<button class="cook-btn primary" data-t="toggle"></button>' +
            '<button class="cook-btn" data-t="add">+1 min</button>' +
            '<button class="cook-btn round" data-t="reset" aria-label="Zeruj minutnik">' + ICON.reset + '</button>' +
          '</div></div>';
      }
      var uses = (s.uses || []).map(function (id) { return state.byId[id]; }).filter(Boolean);
      if (uses.length) {
        html += '<div class="cook-ings"><div class="cook-label">Teraz potrzebujesz</div><ul>' +
          uses.map(function (ing) {
            var f = Units.format(ing, state.factor);
            var qty = (f.amount + ' ' + f.unit).trim();
            return '<li><span>' + esc(ing.name) + '</span><b' + (f.amount ? '' : ' class="muted"') + '>' + esc(qty) + '</b></li>';
          }).join('') + '</ul></div>';
      }
      html += '</div>';
    }

    body.innerHTML = html;
    body.scrollTop = 0;
    var stepEl = body.firstElementChild;
    stepEl.classList.add(dir < 0 ? 'from-left' : (dir > 0 ? 'from-right' : 'fade'));

    el.querySelector('.cook-count').textContent = i >= total ? 'Koniec' : 'Krok ' + (i + 1) + ' z ' + total;
    el.querySelector('.cook-progress i').style.width = (Math.min(i + 1, total) / total * 100) + '%';
    el.querySelector('[data-nav="-1"]').disabled = i === 0;
    var next = el.querySelector('[data-nav="1"]');
    next.innerHTML = i >= total ? 'Zakończ' : (i === total - 1 ? 'Gotowe' + ICON.check : 'Dalej' + ICON.next);

    chipsKey = '\u0000';
    paintTimers();
  }

  // Zakończony minutnik, który już widziałeś, wraca do stanu początkowego przy wyjściu z kroku.
  function clearDone() {
    var t = state.timers[state.i];
    if (t && t.done) { t.done = false; t.left = t.total; }
  }

  function go(delta) {
    if (!state) return;
    var total = state.r.steps.length;
    var n = state.i + delta;
    if (n < 0) return;
    if (n > total) { leave(); return; }
    clearDone();
    state.i = n;
    show(delta);
  }

  /* ---------- Otwieranie i zamykanie ---------- */
  function onKey(e) {
    if (!state) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
    else if (e.key === 'Escape') { leave(); }
    else if (e.key === ' ' && timer(state.i) && !e.target.closest('button')) { e.preventDefault(); timerAction(state.i, 'toggle'); }
  }

  // Wyjście przez zmianę adresu – router wywoła potem close().
  function leave() {
    if (!state) return;
    if (state.viaButton && history.length > 1) history.back();
    else location.replace('#/przepis/' + encodeURIComponent(state.r.id));
  }

  var pendingViaButton = false;

  function open(r) {
    if (state && state.r === r) return;
    close();
    if (!r.steps || !r.steps.length) return;

    var saved = App.store.get('porcje', {});
    var servings = saved[r.id] || r.servings;
    var byId = {};
    (r.ingredients || []).forEach(function (ing) { byId[ing.id] = ing; });
    state = { r: r, factor: servings / r.servings, i: 0, timers: {}, byId: byId, viaButton: pendingViaButton };
    pendingViaButton = false;

    el = document.createElement('div');
    el.className = 'cook';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Tryb gotowania: ' + r.name);
    el.innerHTML =
      '<div class="cook-top">' +
        '<button class="cook-btn round" data-close aria-label="Zamknij tryb gotowania">' + ICON.close + '</button>' +
        '<div class="cook-head"><div class="cook-count" aria-live="polite"></div>' +
          '<div class="cook-title">' + esc(r.name) + ' · ' + servings + ' porc.</div></div>' +
        '<span class="cook-wake"></span>' +
      '</div>' +
      '<div class="cook-progress"><i></i></div>' +
      '<div class="cook-chips"></div>' +
      '<div class="cook-body"></div>' +
      '<div class="cook-nav">' +
        '<button class="cook-btn big" data-nav="-1" aria-label="Poprzedni krok">' + ICON.prev + 'Wstecz</button>' +
        '<button class="cook-btn big primary" data-nav="1"></button>' +
      '</div>';
    document.body.appendChild(el);
    document.body.classList.add('cook-open');

    el.addEventListener('click', function (e) {
      unlock();
      stopAlarm();
      var t = e.target.closest('[data-t]');
      if (t) { timerAction(state.i, t.dataset.t); return; }
      var nav = e.target.closest('[data-nav]');
      if (nav) { go(Number(nav.dataset.nav)); return; }
      var chip = e.target.closest('[data-goto]');
      if (chip) { var to = Number(chip.dataset.goto); var d = to - state.i; clearDone(); state.i = to; show(d); return; }
      if (e.target.closest('[data-close]')) leave();
    });

    // Przesuwanie palcem: w lewo = dalej, w prawo = wstecz.
    var sx = 0, sy = 0, tracking = false;
    el.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
    }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    }, { passive: true });

    document.addEventListener('keydown', onKey);
    ticker = setInterval(tick, 250);
    setWakeLabel(false);
    requestWake();
    show(0);
    el.querySelector('[data-nav="1"]').focus({ preventScroll: true });
  }

  function close() {
    if (!state) return;
    state = null;
    stopAlarm();
    clearInterval(ticker); ticker = null;
    document.removeEventListener('keydown', onKey);
    if (wake) { var w = wake; wake = null; try { w.release(); } catch (e) {} }
    if (el) { el.remove(); el = null; }
    document.body.classList.remove('cook-open');
  }

  // Wywoływane w kliknięciu przycisku „Tryb gotowania”: odblokowuje dźwięk i przechodzi pod adres trybu.
  function start(id) {
    unlock();
    pendingViaButton = true;
    location.hash = '#/przepis/' + encodeURIComponent(id) + '/gotowanie';
  }

  window.Cook = { open: open, close: close, start: start };
})();

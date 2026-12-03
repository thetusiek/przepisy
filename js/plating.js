/*
 * Plating: schemat podania w stylu szkicu szefa kuchni.
 * Widok z góry, cienka kreska, lekki kolor wypełnienia, numerowane oznaczenia kroków.
 * To celowo schemat, nie obrazek jedzenia: pokazuje, co gdzie położyć i w jakiej kolejności.
 *
 * Układ współrzędnych 0–100 (środek talerza to 50,50; godzina 6 = strona gościa).
 * Opis dania:
 *   { plate: 'flat', steps: [ { text: '...', add: [ { el: 'swoosh', x, y, size, color, rotate, ... } ] } ] }
 */
(function () {
  'use strict';

  var K = 2;          // współrzędne 0–100 → jednostki rysunku 0–200
  var LINE = 1.25;    // grubość kreski elementów

  /* ---------- Narzędzia ---------- */
  function rng(seed) {
    var a = seed >>> 0 || 1;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function f(n) { return +n.toFixed(1); }

  // Kolor składnika → ton kreski czytelny na jasnym i ciemnym tle (stała jasność, stonowane nasycenie).
  function tone(hex) {
    if (!hex || hex[0] !== '#') return hex || 'var(--pl-line)';
    if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    var r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, h = 0, l = (max + min) / 2;
    var s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    if (d) {
      if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h = Math.round(h * 60); if (h < 0) h += 360;
    }
    if (s < 0.1) return 'hsl(0 0% 52%)';
    return 'hsl(' + h + ' ' + Math.round(Math.min(0.62, Math.max(0.4, s)) * 100) + '% 47%)';
  }

  /* ---------- Ścieżki ---------- */
  function circle(cx, cy, r) {
    return 'M' + f(cx - r) + ' ' + f(cy) + 'a' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(r * 2) + ' 0a' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(-r * 2) + ' 0Z';
  }
  function ellipse(cx, cy, rx, ry) {
    return 'M' + f(cx - rx) + ' ' + f(cy) + 'a' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(rx * 2) + ' 0a' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(-rx * 2) + ' 0Z';
  }
  // Łagodnie nieregularny, zamknięty kształt.
  function blob(cx, cy, r, jit, rand, n, ry) {
    n = n || 8; ry = ry || r;
    var pts = [], i;
    for (i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, k = 1 - jit + rand() * jit * 2;
      pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * ry * k]);
    }
    var d = '';
    for (i = 0; i < n; i++) {
      var p = pts[i], q = pts[(i + 1) % n];
      if (i === 0) { var l = pts[n - 1]; d = 'M' + f((l[0] + p[0]) / 2) + ' ' + f((l[1] + p[1]) / 2); }
      d += 'Q' + f(p[0]) + ' ' + f(p[1]) + ' ' + f((p[0] + q[0]) / 2) + ' ' + f((p[1] + q[1]) / 2);
    }
    return d + 'Z';
  }
  function inDisc(rand, r) {
    var a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * r;
    return [Math.cos(a) * d, Math.sin(a) * d];
  }
  // Punkty rozłożone równo wokół środka (bez nakładania się), z lekkim rozrzutem.
  function scatter(rand, n, r) {
    var out = [], phi = rand() * Math.PI * 2;
    for (var i = 0; i < n; i++) {
      var d = n === 1 ? 0 : r * Math.sqrt((i + 0.6) / n), a = phi + i * 2.39996;
      out.push([Math.cos(a) * d + (rand() - 0.5) * r * 0.12, Math.sin(a) * d + (rand() - 0.5) * r * 0.12]);
    }
    return out;
  }

  /* ---------- Rysowanie kształtu: zakrycie tła + lekki kolor + kreska ---------- */
  function st(t) { return ' style="--d:' + Math.round(t) + 'ms"'; }
  function shape(d, col, t, tf) {
    var g = tf ? ' transform="' + tf + '"' : '';
    return '<g' + g + '><path d="' + d + '" class="pl-paper pl-fade"' + st(t) + '/>' +
      '<path d="' + d + '" fill="' + col + '" class="pl-tint pl-fade"' + st(t + 250) + '/>' +
      '<path d="' + d + '" pathLength="1" fill="none" stroke="' + col + '" stroke-width="' + LINE + '" stroke-linejoin="round" stroke-linecap="round" class="pl-draw"' + st(t) + '/></g>';
  }
  function line(d, col, t, w, extra) {
    return '<path d="' + d + '" pathLength="1" fill="none" stroke="' + col + '" stroke-width="' + (w || 0.8) + '" stroke-linecap="round" stroke-linejoin="round" class="pl-draw' + (extra || '') + '"' + st(t) + '/>';
  }
  function rot(deg, x, y) { return 'rotate(' + f(deg) + ' ' + f(x) + ' ' + f(y) + ')'; }

  /* ---------- Naczynia ---------- */
  var PLATES = {
    flat: { label: 'płaski biały', paper: 'var(--pl-plate)', draw: function () {
      return '<circle cx="100" cy="100" r="92" class="pl-plate"/><circle cx="100" cy="100" r="66" class="pl-well"/>';
    } },
    rim: { label: 'głęboki z szerokim rantem', paper: 'var(--pl-plate)', draw: function () {
      return '<circle cx="100" cy="100" r="92" class="pl-plate"/><circle cx="100" cy="100" r="54" class="pl-well"/><circle cx="100" cy="100" r="50" class="pl-well dash"/>';
    } },
    bowl: { label: 'miska', paper: 'var(--pl-plate)', draw: function () {
      return '<circle cx="100" cy="100" r="88" class="pl-plate"/><circle cx="100" cy="100" r="82" class="pl-well"/><circle cx="100" cy="100" r="60" class="pl-well dash"/>';
    } },
    dark: { label: 'ciemny, matowy', paper: 'var(--pl-dark)', dark: true, draw: function () {
      return '<circle cx="100" cy="100" r="92" class="pl-plate dark"/><circle cx="100" cy="100" r="66" class="pl-well dark"/>';
    } },
    board: { label: 'deska drewniana', paper: 'var(--pl-board)', noClock: true, draw: function () {
      return '<rect x="10" y="38" width="180" height="124" rx="14" class="pl-plate board"/>' +
        '<path d="M22 62h132M22 84h150M22 106h140M22 128h150M22 148h120" class="pl-well dash"/>' +
        '<circle cx="176" cy="100" r="4" class="pl-well"/>';
    } }
  };

  // Tarcza zegara wokół talerza: kreski godzin, dłuższe na 12/3/6/9, i strona gościa.
  function clock() {
    var out = '';
    for (var h = 0; h < 12; h++) {
      var a = h / 12 * Math.PI * 2, main = h % 3 === 0, r1 = 95.5, r2 = main ? 100 : 97.5;
      out += '<path d="M' + f(100 + Math.sin(a) * r1) + ' ' + f(100 - Math.cos(a) * r1) + 'L' + f(100 + Math.sin(a) * r2) + ' ' + f(100 - Math.cos(a) * r2) + '" class="pl-tick' + (main ? ' main' : '') + '"/>';
    }
    return out + '<path d="M97.500 99.999h5M100 97.500v5" class="pl-tick"/>' +
      '<text x="100" y="211" class="pl-guest">GOŚĆ</text><path d="M96.500 201.500 100 205.500l3.500-4" class="pl-tick main" fill="none"/>';
  }

  /* ---------- Elementy ---------- */
  // draw(o, rand, t): o = parametry w jednostkach rysunku (x, y, size, piece, width), col = ton kreski.
  var EL = {};

  EL.pool = { label: 'plama sosu', draw: function (o, rand, t) {
    return shape(blob(o.x, o.y, o.size / 2, 0.1, rand, 9), o.col, t);
  } };

  EL.swoosh = { label: 'pociągnięcie łyżką', draw: function (o, rand, t) {
    var L = o.size, W = o.width || L * 0.13, R = W * 1.35;
    var c = [L * 0.5, -L * 0.34], e = [L, -L * 0.1], left = [], right = [], mid = [];
    for (var i = 0; i <= 16; i++) {
      var u = i / 16, v = 1 - u;
      var px = 2 * v * u * c[0] + u * u * e[0], py = 2 * v * u * c[1] + u * u * e[1];
      var dx = 2 * v * c[0] + 2 * u * (e[0] - c[0]), dy = 2 * v * c[1] + 2 * u * (e[1] - c[1]);
      var len = Math.sqrt(dx * dx + dy * dy) || 1, w = W * Math.pow(v, 0.75);
      left.push(f(px - dy / len * w) + ' ' + f(py + dx / len * w));
      right.unshift(f(px + dy / len * w) + ' ' + f(py - dx / len * w));
      if (i >= 1 && i <= 11) mid.push(f(px) + ' ' + f(py));
    }
    // Jeden obrys: główka (ślad łyżki) przechodzi płynnie w zwężający się ogon.
    var d = 'M' + left.join('L') + 'L' + right.join('L') + 'A' + f(R) + ' ' + f(R) + ' 0 1 0 ' + left[0] + 'Z';
    return '<g transform="translate(' + f(o.x) + ' ' + f(o.y) + ')">' + shape(d, o.col, t) +
      line('M' + mid.join('L'), o.col, t + 500, 0.7, ' faint') + '</g>';
  } };

  EL.dots = { label: 'kropki sosu', draw: function (o, rand, t) {
    var n = o.count || 5, out = '', r0 = o.piece || o.size * 0.085;
    for (var i = 0; i < n; i++) {
      var u = n === 1 ? 0.5 : i / (n - 1);
      var x = o.x - o.size / 2 + u * o.size, y = o.y - Math.sin(u * Math.PI) * o.size * 0.16;
      out += shape(circle(x, y, r0 * (1 - u * 0.6)), o.col, t + i * 130);
    }
    return out;
  } };

  EL.ring = { label: 'okrąg z sosu', draw: function (o, rand, t) {
    return '<g transform="' + rot(-90, o.x, o.y) + '">' + line(circle(o.x, o.y, o.size / 2), o.col, t, o.width || 2.2, ' slow') + '</g>';
  } };

  EL.drizzle = { label: 'polanie zygzakiem', draw: function (o, rand, t) {
    var n = o.count || 7, w = o.size / 2, h = o.size * 0.7, pts = [], d, i;
    for (i = 0; i <= n; i++) pts.push([o.x + (i % 2 ? w : -w), o.y - h / 2 + i / n * h]);
    d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (i = 1; i < n; i++) d += 'Q' + f(pts[i][0]) + ' ' + f(pts[i][1]) + ' ' + f((pts[i][0] + pts[i + 1][0]) / 2) + ' ' + f((pts[i][1] + pts[i + 1][1]) / 2);
    d += 'L' + f(pts[n][0]) + ' ' + f(pts[n][1]);
    return line(d, o.col, t, o.width || 1.8, ' slow');
  } };

  // Kopczyk: warstwice jak na mapie pokazują, że rośnie w górę.
  EL.mound = { label: 'kopczyk', draw: function (o, rand, t) {
    var r = o.size / 2;
    return shape(blob(o.x, o.y, r, 0.07, rand, 9), o.col, t) +
      line(blob(o.x - r * 0.06, o.y - r * 0.06, r * 0.66, 0.07, rand, 8), o.col, t + 350, 0.7, ' faint') +
      line(blob(o.x - r * 0.12, o.y - r * 0.12, r * 0.34, 0.08, rand, 7), o.col, t + 550, 0.7, ' faint');
  } };

  EL.nest = { label: 'gniazdo makaronu', draw: function (o, rand, t) {
    var r = o.size / 2, d = '', turns = 3.25, n = 90;
    for (var i = 0; i <= n; i++) {
      var a = i / n * turns * Math.PI * 2, rr = r * 0.84 * (i / n);
      d += (i ? 'L' : 'M') + f(o.x + Math.cos(a) * rr) + ' ' + f(o.y + Math.sin(a) * rr);
    }
    return shape(circle(o.x, o.y, r), o.col, t) + line(d, o.col, t + 300, 0.9, ' slow');
  } };

  EL.slices = { label: 'plastry w wachlarz', draw: function (o, rand, t) {
    var n = o.count || 5, out = '', step = o.size / (n + 1), rx = o.size * 0.16, ry = o.piece || o.size * 0.26;
    for (var i = 0; i < n; i++) {
      var x = o.x - o.size / 2 + step * (i + 1), y = o.y - Math.sin(i / Math.max(1, n - 1) * Math.PI) * o.size * 0.06;
      out += shape(ellipse(x, y, rx, ry), o.col, t + i * 130, rot(-12, x, y));
    }
    return out;
  } };

  EL.pieces = { label: 'kawałki', draw: function (o, rand, t) {
    var n = o.count || 5, out = '', ps = o.piece || 7, pts = scatter(rand, n, o.size / 2);
    var cols = (o.colors || []).map(tone);
    for (var i = 0; i < n; i++) {
      var x = o.x + pts[i][0], y = o.y + pts[i][1], col = cols.length ? cols[i % cols.length] : o.col, d;
      if (o.shape === 'strip') {
        var w = ps * 1.6, h = ps * 0.42;
        d = 'M' + f(x - w + h) + ' ' + f(y - h) + 'H' + f(x + w - h) + 'a' + f(h) + ' ' + f(h) + ' 0 0 1 0 ' + f(h * 2) + 'H' + f(x - w + h) + 'a' + f(h) + ' ' + f(h) + ' 0 0 1 0 ' + f(-h * 2) + 'Z';
      } else if (o.shape === 'cube') {
        var q = ps * 0.85, c = q * 0.3;
        d = 'M' + f(x - q + c) + ' ' + f(y - q) + 'H' + f(x + q - c) + 'Q' + f(x + q) + ' ' + f(y - q) + ' ' + f(x + q) + ' ' + f(y - q + c) + 'V' + f(y + q - c) +
          'Q' + f(x + q) + ' ' + f(y + q) + ' ' + f(x + q - c) + ' ' + f(y + q) + 'H' + f(x - q + c) + 'Q' + f(x - q) + ' ' + f(y + q) + ' ' + f(x - q) + ' ' + f(y + q - c) +
          'V' + f(y - q + c) + 'Q' + f(x - q) + ' ' + f(y - q) + ' ' + f(x - q + c) + ' ' + f(y - q) + 'Z';
      } else {
        d = blob(x, y, ps, 0.16, rand, 6);
      }
      out += shape(d, col, t + i * 90, rot(rand() * 360, x, y));
    }
    return out;
  } };

  EL.rounds = { label: 'krążki', draw: function (o, rand, t) {
    var n = o.count || 5, out = '', r = o.piece || 6, pts = scatter(rand, n, o.size / 2);
    for (var i = 0; i < n; i++) {
      var x = o.x + pts[i][0], y = o.y + pts[i][1], rr = r * (0.8 + rand() * 0.4);
      out += shape(circle(x, y, rr), o.col, t + i * 100) + line(circle(x, y, rr * 0.58), o.col, t + i * 100 + 250, 0.7);
    }
    return out;
  } };

  EL.sprinkle = { label: 'posypka', draw: function (o, rand, t) {
    var n = o.count || 15, out = '', s = Math.max(0.7, (o.piece || 1.8) * 0.6);
    for (var i = 0; i < n; i++) {
      var p = inDisc(rand, o.size / 2);
      out += '<circle cx="' + f(o.x + p[0]) + '" cy="' + f(o.y + p[1]) + '" r="' + f(s) + '" fill="' + o.col + '" class="pl-pop"' + st(t + i * 30) + '/>';
    }
    return out;
  } };

  EL.leaves = { label: 'listki ziół', draw: function (o, rand, t) {
    var n = o.count || 3, out = '', l = o.piece || 10, w = l * 0.4, pts = scatter(rand, n, o.size / 2);
    for (var i = 0; i < n; i++) {
      var x = o.x + pts[i][0], y = o.y + pts[i][1];
      var d = 'M' + f(x - l / 2) + ' ' + f(y) + 'Q' + f(x - l * 0.05) + ' ' + f(y - w) + ' ' + f(x + l / 2) + ' ' + f(y) + 'Q' + f(x - l * 0.05) + ' ' + f(y + w) + ' ' + f(x - l / 2) + ' ' + f(y) + 'Z';
      out += '<g transform="' + rot(rand() * 360, x, y) + '">' + shape(d, o.col, t + i * 130) +
        line('M' + f(x - l * 0.66) + ' ' + f(y) + 'H' + f(x + l * 0.3), o.col, t + i * 130 + 250, 0.7) + '</g>';
    }
    return out;
  } };

  EL.bun = { label: 'burger / bułka z góry', draw: function (o, rand, t) {
    var r = o.size / 2, out = '', i;
    if (o.under) {
      // Sałata: falbanka wystająca spod bułki.
      var n = 13, R = r * 1.1, d = '';
      for (i = 0; i <= n; i++) {
        var a = i / n * Math.PI * 2, x = o.x + Math.cos(a) * R, y = o.y + Math.sin(a) * R, rs = Math.PI * R / n * 0.78;
        d += i ? 'A' + f(rs) + ' ' + f(rs) + ' 0 0 1 ' + f(x) + ' ' + f(y) : 'M' + f(x) + ' ' + f(y);
      }
      out += shape(d + 'Z', tone(o.under), t);
    }
    out += shape(circle(o.x, o.y, r), o.col, t + 250);
    // Łuk połysku i kilka ziaren sezamu.
    var a0 = Math.PI * 1.08, a1 = Math.PI * 1.52, hr = r * 0.74;
    out += line('M' + f(o.x + Math.cos(a0) * hr) + ' ' + f(o.y + Math.sin(a0) * hr) + 'A' + f(hr) + ' ' + f(hr) + ' 0 0 1 ' + f(o.x + Math.cos(a1) * hr) + ' ' + f(o.y + Math.sin(a1) * hr), o.col, t + 600, 0.8, ' faint');
    var seeds = scatter(rand, 9, r * 0.56);
    for (i = 0; i < 9; i++) {
      var sx = o.x + seeds[i][0] + r * 0.06, sy = o.y + seeds[i][1] + r * 0.06;
      out += '<g transform="' + rot(rand() * 180, sx, sy) + '">' + line('M' + f(sx - 1.5) + ' ' + f(sy) + 'h3', o.col, t + 650 + i * 40, 1.1) + '</g>';
    }
    return out;
  } };

  EL.roll = { label: 'połówka burrito / rolki', draw: function (o, rand, t) {
    var L = o.size, W = o.width || L * 0.42, h = W / 2, x0 = -L / 2, x1 = L / 2, rx = W * 0.26, out;
    // Korpus: zaokrąglony koniec zawinięcia, prosty koniec przy przekroju.
    var body = 'M' + f(x0 + h) + ' ' + f(-h) + 'H' + f(x1) + 'V' + f(h) + 'H' + f(x0 + h) + 'A' + f(h) + ' ' + f(h) + ' 0 0 1 ' + f(x0 + h) + ' ' + f(-h) + 'Z';
    out = shape(body, o.col, t) +
      line('M' + f(x0 + h * 0.9) + ' ' + f(-h * 0.36) + 'Q0 ' + f(-h * 0.62) + ' ' + f(x1 - rx) + ' ' + f(-h * 0.42), o.col, t + 450, 0.7, ' faint') +
      shape(ellipse(x1, 0, rx, h), o.col, t + 300) +
      line(ellipse(x1, 0, rx * 0.66, h * 0.76), o.col, t + 550, 0.7);
    // Nadzienie: kilka kropek w kolorach składników.
    var cols = (o.fill || []).map(tone), pts = scatter(rand, cols.length ? 6 : 0, 1);
    pts.forEach(function (p, i) {
      out += '<circle cx="' + f(x1 + p[0] * rx * 0.5) + '" cy="' + f(p[1] * h * 0.58) + '" r="' + f(Math.max(0.9, h * 0.11)) + '" fill="' + cols[i % cols.length] + '" class="pl-pop"' + st(t + 700 + i * 50) + '/>';
    });
    return '<g transform="translate(' + f(o.x) + ' ' + f(o.y) + ')">' + out + '</g>';
  } };

  EL.ramekin = { label: 'kokilka z sosem', draw: function (o, rand, t) {
    var r = o.size / 2;
    return shape(circle(o.x, o.y, r), 'var(--pl-line-strong)', t) + shape(circle(o.x, o.y, r * 0.76), o.col, t + 250);
  } };

  EL.wedge = { label: 'ćwiartka cytrusa', draw: function (o, rand, t) {
    var r = o.size / 2, out, i;
    // Półksiężyc: skórka po łuku, miąższ podzielony na cząstki.
    out = shape('M' + f(-r) + ' 0A' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(r) + ' 0Z', o.col, t) +
      line('M' + f(-r * 0.8) + ' 0A' + f(r * 0.8) + ' ' + f(r * 0.8) + ' 0 0 1 ' + f(r * 0.8) + ' 0', o.col, t + 300, 0.7, ' faint');
    for (i = 1; i <= 3; i++) {
      var a = Math.PI + i * Math.PI / 4;
      out += line('M0 0L' + f(Math.cos(a) * r * 0.8) + ' ' + f(Math.sin(a) * r * 0.8), o.col, t + 350 + i * 70, 0.7, ' faint');
    }
    return '<g transform="translate(' + f(o.x) + ' ' + f(o.y) + ')">' + out + '</g>';
  } };

  /* ---------- Składanie rysunku ---------- */
  function drawElement(e, seedKey, delay) {
    var def = EL[e.el];
    if (!def) return '';
    var o = {};
    for (var k in e) o[k] = e[k];
    o.x = (e.x == null ? 50 : e.x) * K;
    o.y = (e.y == null ? 50 : e.y) * K;
    o.size = (e.size == null ? 20 : e.size) * K;
    if (e.piece != null) o.piece = e.piece * K;
    if (e.width != null) o.width = e.width * K;
    o.col = tone(e.color || '#888888');
    var inner = def.draw(o, rng(hash(seedKey) + (e.seed || 0)), delay);
    return e.rotate ? '<g transform="' + rot(e.rotate, o.x, o.y) + '">' + inner + '</g>' : inner;
  }

  // Numer kroku na obrzeżu + linia prowadząca do pierwszego elementu kroku.
  function marker(step, si, used, delay) {
    var e = (step.add || [])[0];
    if (!e || step.mark === false) return '';
    var ex = (e.x == null ? 50 : e.x) * K, ey = (e.y == null ? 50 : e.y) * K;
    var dx = ex - 100, dy = ey - 100, dist = Math.sqrt(dx * dx + dy * dy);
    var ang = step.mark != null ? step.mark * Math.PI / 180 : (dist < 12 ? (-70 + si * 55) * Math.PI / 180 : Math.atan2(dy, dx));
    // Rozsuń numery, które wypadłyby zbyt blisko siebie.
    for (var guard = 0; guard < 12; guard++) {
      var clash = used.some(function (u) { var d = Math.abs(Math.atan2(Math.sin(u - ang), Math.cos(u - ang))); return d < 0.42; });
      if (!clash) break;
      ang += 0.45;
    }
    used.push(ang);
    var R = 108, bx = 100 + Math.cos(ang) * R, by = 100 + Math.sin(ang) * R;
    var tx = ex - bx, ty = ey - by, tl = Math.sqrt(tx * tx + ty * ty) || 1;
    var stop = Math.min(tl - 2, Math.max(8, tl - (e.size == null ? 20 : e.size) * K * 0.5 - 2));
    return '<g class="pl-mark">' +
      '<path d="M' + f(bx + tx / tl * 7.5) + ' ' + f(by + ty / tl * 7.5) + 'L' + f(bx + tx / tl * stop) + ' ' + f(by + ty / tl * stop) + '" pathLength="1" class="pl-lead pl-draw"' + st(delay + 150) + '/>' +
      '<circle cx="' + f(bx + tx / tl * stop) + '" cy="' + f(by + ty / tl * stop) + '" r="1.300" class="pl-lead-dot pl-pop"' + st(delay + 600) + '/>' +
      '<g class="pl-pop"' + st(delay) + '><circle cx="' + f(bx) + '" cy="' + f(by) + '" r="7.500" class="pl-badge"/>' +
      '<text x="' + f(bx) + '" y="' + f(by + 2.9) + '" class="pl-badge-text">' + (si + 1) + '</text></g></g>';
  }

  // Zwraca kod SVG całego dania; każdy krok to osobna grupa .pl-step.
  function svg(plating, label, opts) {
    opts = opts || {};
    var p = PLATES[plating.plate] || PLATES.flat;
    var used = p.noClock ? [] : [Math.PI / 2]; // dół talerza zajmuje podpis „GOŚĆ”
    var body = (p.noClock || opts.clock === false ? '' : clock()) + p.draw();
    (plating.steps || []).forEach(function (s, si) {
      body += '<g class="pl-step" data-step="' + si + '">';
      (s.add || []).forEach(function (e, ei) { body += drawElement(e, si + ':' + ei + ':' + e.el, ei * 420); });
      if (opts.marks !== false) body += marker(s, si, used, 0);
      body += '</g>';
    });
    return '<svg class="pl-svg' + (p.dark ? ' on-dark' : '') + '" viewBox="-18 -18 236 236" role="img" style="--pl-paper:' + p.paper + '" aria-label="' + (label || 'Schemat podania') + '">' + body + '</svg>';
  }

  /* ---------- Odtwarzacz krok po kroku ---------- */
  function mount(container, plating, label) {
    var steps = plating.steps || [], cur = 0, timer = null;
    container.innerHTML =
      '<div class="pl-player">' +
        '<div class="pl-stage">' + svg(plating, label) + '</div>' +
        '<div class="pl-side">' +
          '<ol class="pl-list">' + steps.map(function (s, i) {
            return '<li class="pl-item" data-pl-go="' + i + '" tabindex="0"><span class="pl-n">' + (i + 1) + '</span><span class="pl-t"></span></li>';
          }).join('') + '</ol>' +
          '<div class="pl-controls">' +
            '<button class="pl-btn" data-pl="prev" aria-label="Poprzedni krok"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>' +
            '<button class="pl-btn" data-pl="next" aria-label="Następny krok"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>' +
            '<button class="pl-replay" data-pl="play"><svg viewBox="0 0 24 24"><path d="M8 5.500v13l11-6.500Z" fill="currentColor" stroke="none"/></svg>Odtwórz</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var groups = container.querySelectorAll('.pl-step');
    var items = container.querySelectorAll('.pl-item');
    items.forEach(function (li, i) { li.querySelector('.pl-t').textContent = steps[i].text || ''; });

    function show(i) {
      cur = Math.max(0, Math.min(steps.length - 1, i));
      groups.forEach(function (g, n) { g.classList.toggle('show', n <= cur); g.classList.toggle('cur', n === cur); });
      items.forEach(function (li, n) { li.classList.toggle('on', n === cur); li.classList.toggle('todo', n > cur); });
      container.querySelector('.pl-svg').classList.toggle('final', cur === steps.length - 1);
      container.querySelector('[data-pl="prev"]').disabled = cur === 0;
      container.querySelector('[data-pl="next"]').disabled = cur === steps.length - 1;
    }
    function stop() { if (timer) { clearTimeout(timer); timer = null; } }
    function play() {
      stop();
      groups.forEach(function (g) { g.classList.remove('show', 'cur'); });
      void container.offsetWidth;
      var i = 0;
      (function nextStep() {
        show(i);
        var n = (steps[i].add || []).length;
        if (++i < steps.length) timer = setTimeout(nextStep, 1900 + n * 420);
      })();
    }

    container.addEventListener('click', function (e) {
      var go = e.target.closest('[data-pl-go]');
      if (go) { stop(); show(Number(go.dataset.plGo)); return; }
      var b = e.target.closest('[data-pl]');
      if (!b) return;
      if (b.dataset.pl === 'play') play();
      else { stop(); show(cur + (b.dataset.pl === 'next' ? 1 : -1)); }
    });
    container.addEventListener('keydown', function (e) {
      var go = e.target.closest('[data-pl-go]');
      if (go && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); stop(); show(Number(go.dataset.plGo)); }
    });

    show(0);
    return { show: show, play: play, stop: stop };
  }

  window.Plating = { svg: svg, mount: mount, elements: EL, plates: PLATES };
})();

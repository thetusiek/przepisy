/* Skalowanie i formatowanie ilości składników. */
(function () {
  'use strict';

  var NO_SCALE = ['szczypta', 'na oko', 'do smaku'];
  var FRACTIONS = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
  var PLURALS = {
    'łyżka': ['łyżka', 'łyżki', 'łyżek'],
    'łyżeczka': ['łyżeczka', 'łyżeczki', 'łyżeczek'],
    'szczypta': ['szczypta', 'szczypty', 'szczypt']
  };

  // Polska odmiana: 1 łyżka, 2 łyżki, 5 łyżek, 1½ łyżki.
  function plural(n, forms) {
    if (!Number.isInteger(n)) return forms[1];
    if (n === 1) return forms[0];
    var d = n % 10, h = n % 100;
    if (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) return forms[1];
    return forms[2];
  }

  // Zaokrąglenie do kroku (¼ albo ½) i zapis z ułamkiem: 1.5 → "1½".
  function frac(n, step) {
    var r = Math.round(n / step) * step;
    if (r <= 0) r = step;
    var whole = Math.floor(r);
    var rest = r - whole;
    return { value: r, text: (whole ? String(whole) : '') + (FRACTIONS[rest] || '') };
  }

  function dec(n) {
    return String(+n.toFixed(2)).replace('.', ',');
  }

  // "Ludzkie" zaokrąglenie gramów i mililitrów po przeliczeniu.
  function nice(v) {
    if (v < 10) return Math.max(1, Math.round(v));
    if (v < 250) return Math.round(v / 5) * 5;
    if (v < 1000) return Math.round(v / 10) * 10;
    return Math.round(v / 50) * 50;
  }

  function isFixed(ing) {
    return ing.qty == null || ing.scale === false || NO_SCALE.indexOf(ing.unit) !== -1;
  }

  /**
   * Zwraca { amount, unit, fixed } gotowe do wyświetlenia.
   * factor = wybrane porcje / bazowe porcje.
   */
  function format(ing, factor) {
    var unit = ing.unit || '';
    var fixed = isFixed(ing);
    var f = fixed ? 1 : factor;

    if (ing.qty == null) return { amount: '', unit: unit, fixed: true };

    var q = ing.qty * f;

    if (unit === 'g' || unit === 'kg' || unit === 'ml' || unit === 'l') {
      var mass = unit === 'g' || unit === 'kg';
      var v = (unit === 'kg' || unit === 'l') ? q * 1000 : q;
      if (f !== 1 || ing.round) v = nice(v);
      if (v >= 1000) return { amount: dec(v / 1000), unit: mass ? 'kg' : 'l', fixed: fixed };
      return { amount: dec(v), unit: mass ? 'g' : 'ml', fixed: fixed };
    }

    if (PLURALS[unit]) {
      var s = frac(q, 0.25);
      if (unit === 'szczypta' && s.value === 1) return { amount: '', unit: 'szczypta', fixed: fixed };
      return { amount: s.text, unit: plural(s.value, PLURALS[unit]), fixed: fixed };
    }

    if (unit === 'szt') {
      return { amount: frac(q, 0.5).text, unit: 'szt.', fixed: fixed };
    }

    // Jednostka spoza listy: traktuj jak sztuki, pokaż nazwę bez zmian.
    return { amount: frac(q, 0.5).text, unit: unit, fixed: fixed };
  }

  function text(ing, factor) {
    var r = format(ing, factor);
    return (r.amount + ' ' + r.unit).trim();
  }

  /* ---------- Lista zakupów ---------- */
  // Sprowadza ilość do jednostki bazowej (kg → g, l → ml), żeby dało się sumować między przepisami.
  // Dla „do smaku”, „na oko”, szczypty i składników bez ilości zwraca qty = null.
  function base(ing, factor) {
    var unit = ing.unit || '';
    if (ing.qty == null || NO_SCALE.indexOf(unit) !== -1) return { key: 'x:' + unit, qty: null, unit: unit };
    var q = ing.qty * (ing.scale === false ? 1 : factor);
    if (unit === 'kg') return { key: 'g', qty: q * 1000, unit: 'g' };
    if (unit === 'l') return { key: 'ml', qty: q * 1000, unit: 'ml' };
    return { key: unit, qty: q, unit: unit };
  }
  // Zapis zsumowanej ilości, z „ludzkim” zaokrągleniem.
  function total(qty, unit) {
    return text({ qty: qty, unit: unit, round: true }, 1);
  }

  window.Units = { format: format, text: text, isFixed: isFixed, base: base, total: total, NO_SCALE: NO_SCALE };
})();

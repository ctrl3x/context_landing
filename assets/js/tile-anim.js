/* ============================================================
   КОНТЕКСТ — анимации точечных плиток (adv / step)
   ------------------------------------------------------------
   Самодостаточный модуль: строит SVG-дотматрицу плитки и проигрывает
   интро (появление) + постоянную (лёгкая анимация в покое).

   Данные  — assets/js/tiles-data.js  (window.CONTEXT_TILES, только точки)
   Конфиг  — таблица CONFIG ниже (какая плитка какой вариант играет)
   Подключение в main.js — одна строка: ContextTiles.show(media, name, alt)

   Принципы:
   - только яркость: геометрия точек не двигается (opacity-анимации);
   - уважает prefers-reduced-motion → модуль выключается, остаётся PNG;
   - анимирует только когда плитка в кадре (IntersectionObserver),
     вне кадра анимация останавливается (не жжёт CPU);
   - SVG строится лениво и кэшируется на контейнер.

   Как добавить свою плитку: положить точки в tiles-data.js и строку в CONFIG.
   ============================================================ */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var DATA = window.CONTEXT_TILES || {};

  /* ---------- Что какая плитка играет (утверждено 2026-12-19) ----------
     Интро: A0 без интро · A1 сборка · A2 волна · A3 проявление ·
            A4 импульс · A5 слева направо · A6 циферблат.
     Постоянная: B0 стоп-кадр · B1 дыхание · B2 мерцание · B3 блик · B4 пульс.
     Плитки, которых нет здесь (adv-3, step-3), остаются на PNG. */
  var CONFIG = {
    "adv-1":  { intro: "A1", idle: "B4" },
    "adv-2":  { intro: "A1", idle: "B4" },
    "adv-4":  { intro: "A5", idle: "B4" },
    "step-1": { intro: "A1", idle: "B4" },
    "step-2": { intro: "A6", idle: "B4" },
    "step-4": { intro: "A0", idle: "B0" },
    "step-5": { intro: "A5", idle: "B4" }
  };

  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var enabled = !!(DATA["adv-1"] && !(reduce && reduce.matches));

  /* ---------- Утилиты ---------- */
  function svgEl(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  /* "cx,cy,r[,op]" → массив точек */
  function parseDots(str) {
    var arr = [], parts = (str || "").split(";"), i, v;
    for (i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      v = parts[i].split(",");
      arr.push({ x: +v[0], y: +v[1], r: +v[2], op: v[3] == null ? 1 : +v[3] });
    }
    return arr;
  }
  /* Точки узора → «строки» по y (сверху вниз; внутри строки слева направо). */
  function featureRows(feature) {
    var map = {}, rows = [], i, r;
    for (i = 0; i < feature.length; i++) {
      var d = feature[i], key = Math.round(d.y);
      if (!map[key]) { map[key] = []; rows.push({ y: key, dots: map[key] }); }
      map[key].push(d);
    }
    rows.sort(function (a, b) { return a.y - b.y; });
    for (r = 0; r < rows.length; r++) rows[r].dots.sort(function (a, b) { return a.x - b.x; });
    return rows;
  }

  /* ---------- Активный контекст: анимируем одну плитку за раз ---------- */
  var A = { inst: null, tile: null, name: null, intro: null, idle: null, gen: 0, active: [], timers: [], rafId: 0 };

  /* Единственная точка масштабирования всех длительностей/задержек —
     сейчас 1:1 (сохранены тайминги утверждённых демо). */
  function tm(ms) { return ms; }
  function anim(el, keyframes, opts) {
    opts = opts || {};
    var o = { fill: opts.fill || "none" };
    if (opts.duration != null) o.duration = tm(opts.duration);
    if (opts.delay != null) o.delay = tm(opts.delay);
    if (opts.iterations != null) o.iterations = opts.iterations;
    if (opts.easing) o.easing = opts.easing;
    var a = el.animate(keyframes, o);
    A.active.push(a);
    return a;
  }
  function stopAll() {
    for (var i = 0; i < A.active.length; i++) { try { A.active[i].cancel(); } catch (e) {} }
    A.active.length = 0;
    cancelAnimationFrame(A.rafId);
  }
  function clearTimers() { for (var i = 0; i < A.timers.length; i++) clearTimeout(A.timers[i]); A.timers.length = 0; }
  function later(ms, fn) { var id = setTimeout(fn, tm(ms)); A.timers.push(id); return id; }
  function resetTile(t) {
    if (!t) return;
    for (var i = 0; i < t.dots.length; i++) t.dots[i].el.style.opacity = "";
    if (t.inner) t.inner.style.opacity = "";
    if (t.label) t.label.style.opacity = "";
  }
  function clearInline() { resetTile(A.tile); }
  function bump() { A.gen++; stopAll(); clearTimers(); clearInline(); }

  /* ---------- ИНТРО (только яркость) ---------- */
  var INTRO = {
    A0: function () {
      /* без интро: сразу статичный кадр дизайна */
      return 0;
    },
    A1: function (t) {
      /* сборка: сначала узор (по удалению от центра), затем сетка */
      var feat = t.feature.slice().sort(function (a, b) { return a.dist - b.dist; });
      for (var i = 0; i < feat.length; i++)
        anim(feat[i].el, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: i * 9, easing: "ease-out", fill: "both" });
      var grid = t.dots.filter(function (d) { return !d.feature; });
      for (var k = 0; k < grid.length; k++)
        anim(grid[k].el, [{ opacity: 0 }, { opacity: 1 }],
          { duration: 420, delay: 240 + ((grid[k].x + grid[k].y) / (t.w * 2)) * 200 + Math.random() * 30, easing: "ease-out", fill: "both" });
      if (t.label) anim(t.label, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 200, easing: "ease-out", fill: "both" });
      return 900;
    },
    A2: function (t) {
      /* волна по диагонали (x + y) */
      var maxS = 0, i;
      for (i = 0; i < t.dots.length; i++) maxS = Math.max(maxS, t.dots[i].x + t.dots[i].y);
      for (i = 0; i < t.dots.length; i++) {
        var d = t.dots[i];
        anim(d.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: ((d.x + d.y) / maxS) * 420 + Math.random() * 40, easing: "ease-out", fill: "both" });
      }
      if (t.label) anim(t.label, [{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 120, easing: "ease-out", fill: "both" });
      return 900;
    },
    A3: function (t) {
      /* проявление целиком по яркости */
      anim(t.inner, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease-out", fill: "both" });
      return 720;
    },
    A4: function (t) {
      /* импульс: узор вспыхивает раньше сетки; если узор распадается на
         несколько чистых строк — строки идут одной последовательностью. */
      var grid = t.dots.filter(function (d) { return !d.feature; }), i;
      var rows = featureRows(t.feature);
      var byRows = rows.length <= 8 && t.feature.length > 12;
      if (byRows) {
        var rowStep = 78;
        for (var r = 0; r < rows.length; r++) {
          var row = rows[r].dots;
          for (var k = 0; k < row.length; k++) {
            var across = (row[k].x / t.w) * 60;
            anim(row[k].el, [{ opacity: 0 }, { opacity: 1 }, { offset: 0.6, opacity: 0.75 }, { opacity: 1 }],
              { duration: 520, delay: r * rowStep + across, easing: "ease-out", fill: "both" });
          }
        }
      } else {
        for (i = 0; i < t.feature.length; i++)
          anim(t.feature[i].el, [{ opacity: 0 }, { opacity: 1 }, { offset: 0.6, opacity: 0.75 }, { opacity: 1 }],
            { duration: 520, delay: i * 6, easing: "ease-out", fill: "both" });
      }
      for (i = 0; i < grid.length; i++)
        anim(grid[i].el, [{ opacity: 0 }, { opacity: 1 }], { duration: 460, delay: 260 + Math.random() * 220, easing: "ease-out", fill: "both" });
      if (t.label) anim(t.label, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 180, easing: "ease-out", fill: "both" });
      return byRows ? 1010 : 900;
    },
    A5: function (t) {
      /* сборка слева направо: чёткий фронт идёт колонка за колонкой */
      for (var i = 0; i < t.dots.length; i++) {
        var d = t.dots[i];
        anim(d.el, [{ opacity: 0 }, { opacity: 1 }],
          { duration: 380, delay: (d.x / t.w) * 520 + (d.y / t.h) * 30, easing: "ease-out", fill: "both" });
      }
      if (t.label) anim(t.label, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 320, easing: "ease-out", fill: "both" });
      return 960;
    },
    A6: function (t) {
      /* Циферблат: стрелка на 6 часах → полный оборот 360° со следом-кометой
         → возврат к кадру дизайна (стрелка снова на 6 часах). Только яркость. */
      var cx = t.w / 2, cy = t.h / 2;
      var dots = t.dots, i;
      for (i = 0; i < dots.length; i++) {
        var dd = dots[i], dx = dd.x - cx, dy = dd.y - cy;
        dd._rad = Math.sqrt(dx * dx + dy * dy);
        dd._ang = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360; /* 90° — 6 часов */
      }
      var START = 90, REVEAL = 280, SWEEP = 1900, BLOOM = 440;
      var HAND = 4, HAND_FADE = 44, TRAIL = 62, EDGE = 10, FIELD = 0.32;
      var total = REVEAL + SWEEP + BLOOM;
      var t0 = performance.now(), myGen = A.gen;

      function inHand(dot) {
        if (dot._rad < t.w * 0.08) return false;
        var diff = Math.abs(((dot._ang - START + 540) % 360) - 180);
        return diff <= HAND;
      }
      function fieldOpacity(dot, swept) {
        var passed = (dot._ang - START + 360) % 360;
        var u = swept - passed;
        if (u < -EDGE) return 0;
        if (u < 0) return (1 + u / EDGE) * 0.7;
        if (u >= TRAIL) return FIELD;
        return FIELD + (1 - FIELD) * (1 - u / TRAIL);
      }

      if (t.label) t.label.style.opacity = "0";
      function frame() {
        if (myGen !== A.gen) return;
        var el = performance.now() - t0, k, e;
        if (el < REVEAL) {
          k = el / REVEAL; e = k * k * (3 - 2 * k);
          for (i = 0; i < dots.length; i++) dots[i].el.style.opacity = inHand(dots[i]) ? e.toFixed(3) : "0";
          if (t.label) t.label.style.opacity = e.toFixed(3);
        } else if (el < REVEAL + SWEEP) {
          var swept = 360 * ((el - REVEAL) / SWEEP);
          var handLevel = Math.max(0, 1 - swept / HAND_FADE);
          for (i = 0; i < dots.length; i++) {
            var op = fieldOpacity(dots[i], swept);
            if (handLevel > 0 && inHand(dots[i])) op = Math.max(op, handLevel);
            dots[i].el.style.opacity = op.toFixed(3);
          }
          if (t.label) t.label.style.opacity = Math.min(1, swept / 90).toFixed(3);
        } else {
          k = Math.min(1, (el - REVEAL - SWEEP) / BLOOM); e = k * k * (3 - 2 * k);
          for (i = 0; i < dots.length; i++) {
            var from = fieldOpacity(dots[i], 360);
            dots[i].el.style.opacity = (from + (1 - from) * e).toFixed(3);
          }
          if (t.label) t.label.style.opacity = Math.min(1, 0.6 + 0.4 * e).toFixed(3);
        }
        if (el < total) A.rafId = requestAnimationFrame(frame);
        else resetTile(t);
      }
      A.rafId = requestAnimationFrame(frame);
      return total + 60;
    }
  };

  /* ---------- ПОСТОЯННАЯ (только яркость) ---------- */
  var IDLE = {
    B0: function () {},
    B1: function (t) {
      anim(t.inner, [{ opacity: 0.9 }, { offset: 0.5, opacity: 1 }, { opacity: 0.9 }],
        { duration: 4500, iterations: Infinity, easing: "ease-in-out", fill: "both" });
    },
    B2: function (t) {
      t.dots.forEach(function (d) {
        if (d.feature) return;
        var dur = 2200 + Math.random() * 3000;
        anim(d.el, [{ opacity: 1 }, { offset: 0.5, opacity: 0.25 }, { opacity: 1 }],
          { duration: dur, delay: -Math.random() * dur, iterations: Infinity, easing: "ease-in-out" });
      });
    },
    B3: function (t) {
      var dots = t.dots, myGen = A.gen, t0 = performance.now(), per = 6000;
      function frame() {
        if (myGen !== A.gen) return;
        var ph = ((performance.now() - t0) / tm(per)) % 1;
        var c = -0.3 + ph * 1.6;
        for (var i = 0; i < dots.length; i++) {
          var d = dots[i];
          var u = (d.x * 0.88 + d.y * 0.12) / t.w;
          var k = 1 - Math.min(1, Math.abs(u - c) / 0.26);
          d.el.style.opacity = (0.72 + 0.28 * k).toFixed(3);
        }
        A.rafId = requestAnimationFrame(frame);
      }
      A.rafId = requestAnimationFrame(frame);
    },
    B4: function (t) {
      var targets = t.feature.length ? t.feature : t.dots;
      targets.forEach(function (d, i) {
        anim(d.el, [{ opacity: 1 }, { offset: 0.5, opacity: 0.5 }, { opacity: 1 }],
          { duration: 3400, delay: -((i * 30) % 400), iterations: Infinity, easing: "ease-in-out" });
      });
    }
  };

  function idleStart() { IDLE[A.idle](A.tile); }
  function playIntro() {
    bump();
    var d = INTRO[A.intro](A.tile);
    later(d + 40, function () { stopAll(); clearInline(); idleStart(); });
  }

  /* ---------- Построение SVG-плитки (лениво, кэшируется) ---------- */
  function buildTile(name) {
    var t = DATA[name];
    var vb = t.vb || [0, 0, 200, 200];
    var w = vb[2], h = vb[3];
    var root = svgEl("svg", { viewBox: "0 0 " + w + " " + h, role: "img", class: "card__img" });
    var inner = svgEl("g", { class: "inner" });
    if (t.bg) inner.appendChild(svgEl("rect", { x: t.bg.x, y: t.bg.y, width: t.bg.w, height: t.bg.h, rx: t.bg.rx, fill: t.bg.fill }));

    var dotsG = svgEl("g", { class: "dots" });
    var dots = parseDots(t.dots);
    var feature = [], cx = 0, cy = 0, fn = 0, i;
    for (i = 0; i < dots.length; i++) {
      var d = dots[i];
      var c = svgEl("circle", { cx: d.x, cy: d.y, r: d.r, fill: "#fff", "fill-opacity": d.op });
      dotsG.appendChild(c);
      var o = { x: d.x, y: d.y, r: d.r, op: d.op, el: c, feature: d.r > 0.6 };
      dots[i] = o;
      if (o.feature) { feature.push(o); cx += d.x; cy += d.y; fn++; }
    }
    if (fn) { cx /= fn; cy /= fn; }
    for (i = 0; i < dots.length; i++) {
      dots[i].dist = Math.sqrt((dots[i].x - cx) * (dots[i].x - cx) + (dots[i].y - cy) * (dots[i].y - cy));
    }
    inner.appendChild(dotsG);

    var label = null;
    if (t.extra) { label = svgEl("g", { class: "label" }); label.innerHTML = t.extra; inner.appendChild(label); }
    root.appendChild(inner);

    return { name: name, root: root, inner: inner, dots: dots, feature: feature, label: label, w: w, h: h };
  }

  /* ---------- Инстанс на контейнер .card__media ---------- */
  function makeInstance(host) {
    var inst = { host: host, built: {}, want: null, visible: false, img: null, io: null };
    if ("IntersectionObserver" in window) {
      /* Реагируем только на реальную смену видимости: иначе дрожание
         пересечения на границе порога перезапускало бы интро. */
      inst.io = new IntersectionObserver(function (entries) {
        var e = entries[entries.length - 1];
        var was = inst.visible;
        inst.visible = !!e.isIntersecting;
        if (inst.visible === was) return;
        if (inst.visible) start(inst);
        else stopActive(inst);
      }, { threshold: 0.25 });
      inst.io.observe(host);
    } else {
      inst.visible = true;   /* без наблюдателя — считаем, что в кадре */
    }
    return inst;
  }
  function instFor(host) {
    if (!host._ctxTiles) host._ctxTiles = makeInstance(host);
    return host._ctxTiles;
  }

  function ensure(inst, name) {
    var t = inst.built[name];
    if (!t) { t = buildTile(name); inst.host.appendChild(t.root); inst.built[name] = t; }
    return t;
  }
  function showOnly(inst, name) {
    for (var k in inst.built) if (inst.built.hasOwnProperty(k)) inst.built[k].root.style.display = (k === name ? "" : "none");
    if (inst.img) inst.img.style.display = "none";
  }

  /* force=false — не перезапускать интро, если эта же плитка уже играет
     (например, вернулись в кадр во время анимации); force=true — явная
     смена плитки, интро играет заново. */
  function start(inst, force) {
    if (!enabled || !inst.want) return;
    var t = inst.built[inst.want];
    if (!t) return;
    if (!force && A.inst === inst && A.name === inst.want) return;
    if (A.inst && A.inst !== inst) { A.gen++; stopAll(); clearTimers(); }
    A.inst = inst;
    A.name = inst.want;
    A.tile = t;
    A.intro = CONFIG[inst.want].intro;
    A.idle = CONFIG[inst.want].idle;
    playIntro();
  }
  function stopActive(inst) {
    if (A.inst !== inst) return;
    A.gen++; stopAll(); clearTimers(); clearInline();
    A.inst = null; A.tile = null; A.name = null;
  }

  /* ---------- Публичное API ---------- */
  function supports(name) { return enabled && !!DATA[name] && !!CONFIG[name]; }

  function show(media, name, alt) {
    if (!enabled) return false;
    if (!DATA[name] || !CONFIG[name]) return false;
    var host = media.parentNode;
    if (!host) return false;
    var inst = instFor(host);
    inst.img = media;
    var t = ensure(inst, name);
    if (alt) t.root.setAttribute("aria-label", alt);
    showOnly(inst, name);
    inst.want = name;
    if (inst.visible) start(inst, true);   /* явная смена плитки — интро играет заново */
    else { resetTile(t); }
    return true;
  }

  /* Вернуть PNG-фолбэк (когда плитка без анимации) — прячем дотматрицы. */
  function restore(media) {
    var host = media && media.parentNode;
    if (!host || !host._ctxTiles) return false;
    var inst = host._ctxTiles;
    for (var k in inst.built) if (inst.built.hasOwnProperty(k)) inst.built[k].root.style.display = "none";
    media.style.display = "";
    if (inst.want) { stopActive(inst); inst.want = null; }
    return true;
  }

  window.ContextTiles = { enabled: enabled, supports: supports, show: show, restore: restore };
})();

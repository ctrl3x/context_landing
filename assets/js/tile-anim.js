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

   Плитка «скоринг» (data.type === "score", adv-3) — особая: у неё есть
   дуга-шкала, которая заливается пропорционально значению, и число, набранное
   точечным шрифтом 5×7 (в макете это отдельный векторный слой «200»). Для неё
   движок берёт свой набор вариантов (SCORE_INTRO / SCORE_IDLE), но имена те же
   (A1…, B0…), поэтому CONFIG остаётся единственным местом выбора.

   Плитка «данные» (data.type === "planet", step-3) — тоже особая и
   ЕДИНСТВЕННАЯ, где двигается геометрия точек (утверждённое исключение):
   постоянная P4 берёт собственные точки узора плитки и честно вращает их по
   сфере — качание ±10° (синус, без полного оборота), поверх плывут светлые
   континенты. Диск плитки трактуется как сфера (центр ≈ (138, 135), R ≈ 105);
   фоновая сетка (вне диска) остаётся неподвижной. Интро у неё общее — A1.

   Как добавить свою плитку: положить точки в tiles-data.js и строку в CONFIG.
   ============================================================ */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var DATA = window.CONTEXT_TILES || {};

  /* ---------- Что какая плитка играет (утверждено 2026-12-19) ----------
     Интро: A0 без интро · A1 сборка · A2 волна · A3 проявление ·
            A4 импульс · A5 слева направо · A6 циферблат ·
            A7 заливка кольца.
     Постоянная: B0 стоп-кадр · B1 дыхание · B2 мерцание · B3 блик · B4 пульс ·
                 B5 бег по кольцу.
     У «скоринга» (adv-3) те же коды, но свой смысл: A1 — набор по шкале
     (счётчик 0→значение и заливка дуги), B2 — мерцание фоновых точек.
     У «данных» (step-3) своя постоянная P0/P4: P4 — вращение точек узора
     плитки по сфере с качанием ±10° (единственный вариант, где двигается
     геометрия).
     Здесь все 9 плиток страницы. */
  var CONFIG = {
    "adv-1":  { intro: "A1", idle: "B4" },
    "adv-2":  { intro: "A1", idle: "B4" },
    "adv-3":  { intro: "A1", idle: "B2" },
    "adv-4":  { intro: "A5", idle: "B4" },
    "step-1": { intro: "A1", idle: "B4" },
    "step-2": { intro: "A6", idle: "B4" },
    "step-3": { intro: "A1", idle: "P4" },
    "step-4": { intro: "A7", idle: "B5" },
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
  /* Разбор «кольца» плитки-шкалы (step-4): крупные точки дальше RING_R от центра —
     кольцо, крупные точки ближе к центру — ядро, остальное — сетка. Точки кольца
     нумеруются по углу: 0 — верх, рост по часовой стрелке (нужно для заливки и бега). */
  var RING_R = 42;
  function ringParts(t) {
    var cx = t.w / 2, cy = t.h / 2;
    var dots = t.dots, i, d, dx, dy, ring = [], hub = [], grid = [];
    for (i = 0; i < dots.length; i++) {
      d = dots[i];
      if (!d.feature) { grid.push(d); continue; }
      dx = d.x - cx; dy = d.y - cy;
      (Math.sqrt(dx * dx + dy * dy) >= RING_R ? ring : hub).push(d);
    }
    /* центр уточняем по самому кольцу (ядро смещено, оно не в центре) */
    var sx = 0, sy = 0;
    for (i = 0; i < ring.length; i++) { sx += ring[i].x; sy += ring[i].y; }
    cx = sx / ring.length; cy = sy / ring.length;
    for (i = 0; i < ring.length; i++) {
      d = ring[i];
      d._a = ((Math.atan2(d.y - cy, d.x - cx) * 180 / Math.PI) + 90 + 360) % 360;
    }
    ring.sort(function (a, b) { return a._a - b._a; });
    return { ring: ring, hub: hub, grid: grid };
  }

  /* ---------- Плитка «скоринг» (adv-3): шкала-дуга и счётчик ----------
     В макете число «200» — отдельный векторный слой; в движке его набирает
     точечный шрифт 5×7 (значение задаётся в данных, по умолчанию 650 — конец
     интро, где дуга залита полностью). Дуга-шкала — это крупные точки узора;
     их порядок вдоль дуги считает orderAlongArc. */
  var SCORE_VALUE = 650;

  var FONT = {
    "0": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
    "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"]
  };
  var COLS = 5, ROWS = 7, GAPC = 2;
  var PITCH_X = 5.0, PITCH_Y = 4.6, NUM_R = 1.6, STRIDE = COLS + GAPC;
  var NUM_CX = 104.5, NUM_CY = 122, MAX_DIGITS = 4;   /* «1000» = 4 знака */
  var NUM_Y0 = NUM_CY - (ROWS - 1) * PITCH_Y / 2;

  /* Число: MAX_DIGITS «пулов» по 35 точек; setText рисует по фактической
     длине строки и центрирует («200» как в макете, «1000» — четыре знака). */
  function makeNumber() {
    var g = svgEl("g", { class: "number" });
    var pools = [], i, k;
    for (i = 0; i < MAX_DIGITS; i++) {
      var pool = [];
      for (k = 0; k < COLS * ROWS; k++) {
        var c = svgEl("circle", { r: NUM_R, fill: "#fff", opacity: 0 });
        g.appendChild(c);
        pool.push(c);
      }
      pools.push(pool);
    }
    function blank(pool) { for (var n = 0; n < pool.length; n++) pool[n].setAttribute("opacity", 0); }
    function setDigit(pool, ch, x0) {
      var glyph = FONT[ch] || FONT["0"], n = 0;
      for (var r = 0; r < ROWS; r++)
        for (var c = 0; c < COLS; c++)
          if (glyph[r][c] === "1") {
            var cc = pool[n++];
            cc.setAttribute("cx", x0 + c * PITCH_X);
            cc.setAttribute("cy", NUM_Y0 + r * PITCH_Y);
            cc.setAttribute("opacity", 1);
          }
      for (; n < pool.length; n++) pool[n].setAttribute("opacity", 0);
    }
    function setText(str) {
      str = String(str);
      if (str.length > MAX_DIGITS) str = str.slice(str.length - MAX_DIGITS);
      var L = str.length, totalCols = L * COLS + (L - 1) * GAPC;
      var x0 = NUM_CX - (totalCols - 1) * PITCH_X / 2;
      for (var d = 0; d < MAX_DIGITS; d++) {
        if (d < L) setDigit(pools[d], str[d], x0 + d * STRIDE * PITCH_X);
        else blank(pools[d]);
      }
    }
    return { g: g, setText: setText };
  }

  /* Порядок точек вдоль дуги шкалы: вписываем окружность (метод Каса) и
     сортируем точки по углу от её центра — так ряд начинается у одного конца
     дуги и идёт к другому (0 — один конец, max — другой). */
  function orderAlongArc(dots) {
    var n = dots.length;
    if (n < 3) { for (var q = 0; q < n; q++) dots[q].order = q; return dots; }
    var Sx = 0, Sy = 0, Sxx = 0, Syy = 0, Sxy = 0, Sxz = 0, Syz = 0, Sz = 0;
    dots.forEach(function (d) {
      var z = d.x * d.x + d.y * d.y;
      Sx += d.x; Sy += d.y; Sxx += d.x * d.x; Syy += d.y * d.y;
      Sxy += d.x * d.y; Sxz += d.x * z; Syz += d.y * z; Sz += z;
    });
    var det = Sxx * (Syy * n - Sy * Sy) - Sxy * (Sxy * n - Sy * Sx) + Sx * (Sxy * Sy - Syy * Sx);
    var cx = 0, cy = 0;
    if (Math.abs(det) > 1e-9) {
      var A1 = Sxz * (Syy * n - Sy * Sy) - Sxy * (Syz * n - Sy * Sz) + Sx * (Syz * Sy - Syy * Sz);
      var B1 = Sxx * (Syz * n - Sy * Sz) - Sxz * (Sxy * n - Sy * Sx) + Sx * (Sxy * Sz - Syz * Sx);
      cx = A1 / (2 * det); cy = B1 / (2 * det);
    }
    dots.forEach(function (d) { d.a = (Math.atan2(d.y - cy, d.x - cx) * 180 / Math.PI + 360) % 360; });
    dots.sort(function (p, q2) { return p.a - q2.a; });
    dots.forEach(function (d, i) { d.order = i; });
    return dots;
  }

  /* Заливка дуги: меняется только яркость точек. max — вся дуга; у мягкого
     фронта ширина GAUGE_W. Заодно обновляет число. */
  var GAUGE_W = 0.12;
  function paintGauge(t, value, max) {
    if (!t || !t.gauge) return;
    var gauge = t.gauge, N = gauge.length;
    var f = max > 0 ? Math.max(0, Math.min(1, value / max)) : 1;
    if (t.num) t.num.setText(String(value));
    for (var i = 0; i < N; i++) {
      var q = N > 1 ? i / (N - 1) : 0;
      var a = (f * (1 + GAUGE_W) - q) / GAUGE_W;
      a = a < 0 ? 0 : (a > 1 ? 1 : a);
      gauge[i].el.style.opacity = (0.28 + 0.72 * a).toFixed(3);
    }
  }
  function scoreValue(t) { return t.value != null ? t.value : SCORE_VALUE; }

  /* ---------- Плитка «данные» (step-3): планета P4 (без глобуса) ----------
     Диск плитки трактуется как сфера (центр ≈ (138, 135), R ≈ 105). Постоянная
     P4 берёт СОБСТВЕННЫЕ точки узора плитки и честно вращает их по сфере:
     у каждой точки считается lat/lon и глубина, позиция пересчитывается как
     x = R·cosφ·sin(λ+θ); у лимба точка гаснет и уходит за край, на обратной
     стороне показывается её «двойник». Качание ±10° (синус, без полного
     оборота), поверх плывут светлые континенты. Это единственное место в
     движке, где меняется геометрия точек — утверждённое исключение.
     Фоновая сетка (точки вне диска) и фон остаются неподвижными. */
  var PLANET = {
    cx: 138, cy: 135, r: 105,
    amp: 10 * Math.PI / 180,     /* качание ±10° */
    dotScale: 0.65,              /* «средние» точки, зафиксировано */
    period: 10000                /* цикл качания, мс (средний) */
  };
  var PLANET_TAU = Math.PI * 2;

  /* Континенты — мягкие пятна в координатах сферы (lat, lon, размер, вес). */
  var CONT = [
    { lat: 0.30, lon: 0.15, s: 0.50, a: 1.10 },
    { lat: -0.40, lon: 0.95, s: 0.34, a: 0.95 },
    { lat: 0.08, lon: -1.35, s: 0.42, a: 1.00 },
    { lat: -0.20, lon: 2.90, s: 0.30, a: 0.80 },
    { lat: 0.62, lon: -2.55, s: 0.34, a: 0.85 },
    { lat: -0.68, lon: 1.90, s: 0.26, a: 0.70 }
  ];
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function wrapPi(a) { a = a % PLANET_TAU; if (a > Math.PI) a -= PLANET_TAU; if (a < -Math.PI) a += PLANET_TAU; return a; }
  function continentField(lat, lon) {
    var acc = 0, i, c, dLat, dLon;
    for (i = 0; i < CONT.length; i++) {
      c = CONT[i];
      dLat = lat - c.lat;
      dLon = wrapPi(lon - c.lon) * Math.cos(lat * 0.7);
      acc += c.a * Math.exp(-(dLat * dLat + dLon * dLon) / (2 * c.s * c.s));
    }
    return clamp01(acc);
  }

  /* Готовим точки узора к вращению: у точек внутри диска считаем сферические
     координаты (lat/lon0/cosLat) и заводим «двойника» — ту же точку для
     обратной стороны сферы, чтобы вращение шло по кругу, без «опустошения». */
  function buildPlanet(t) {
    var dots = t.dots, i;
    for (i = 0; i < dots.length; i++) {
      var d = dots[i];
      var pdx = d.x - PLANET.cx, pdy = d.y - PLANET.cy;
      var rho = Math.sqrt(pdx * pdx + pdy * pdy);
      d.inside = rho < PLANET.r;
      if (!d.inside) continue;
      /* глубина и долгота из ортографической проекции */
      var zz = Math.sqrt(PLANET.r * PLANET.r - rho * rho);
      d.cosLat = Math.sqrt(1 - (pdy / PLANET.r) * (pdy / PLANET.r));
      d.lat = Math.asin(Math.max(-1, Math.min(1, pdy / PLANET.r)));
      d.lon0 = Math.atan2(pdx, zz);
      var tw = svgEl("circle", { cx: d.x, cy: d.y, r: d.r, fill: "#fff", "fill-opacity": d.op, opacity: 0 });
      tw.style.display = "none";
      t.dotsG.appendChild(tw);
      d.tw = tw;
    }
  }

  /* Одна точка узора на сфере: позиция, «материк» и лимб-затемнение. */
  function emitSphereDot(d, el, lon, depth) {
    var c = continentField(d.lat, lon);
    var shade = depth > 0 ? (0.12 + 0.88 * Math.pow(depth, 0.55)) : 0;
    el.setAttribute("cx", (PLANET.cx + PLANET.r * d.cosLat * Math.sin(lon)).toFixed(2));
    el.setAttribute("r", (d.r * (1 + 0.55 * c) * PLANET.dotScale).toFixed(2));
    el.style.opacity = (shade * (0.34 + 0.66 * c) * (0.72 + 0.28 * d.op)).toFixed(3);
  }

  /* Кадр планеты: собственные точки узора вращаются по сфере (без глобуса);
     на обратной стороне показывается «двойник» точки. */
  function paintRotation(t, phase) {
    var dots = t.dots, i;
    for (i = 0; i < dots.length; i++) {
      var d = dots[i];
      if (!d.inside) continue;                          /* фоновая сетка стоит */
      var lon = d.lon0 + phase;
      var depth = d.cosLat * Math.cos(lon);
      emitSphereDot(d, d.el, lon, depth);
      if (-depth > 0) {                                 /* точка ушла за край */
        d.tw.style.display = "";
        emitSphereDot(d, d.tw, lon + Math.PI, -depth);
      } else {
        d.tw.style.display = "none";
      }
    }
  }
  /* Возврат к кадру дизайна: позиции/радиусы точек узора как в данных,
     «двойники» спрятаны (яркость вернёт resetTile, очистив inline-opacity). */
  function restorePlanet(t) {
    var dots = t.dots, i;
    for (i = 0; i < dots.length; i++) {
      var d = dots[i];
      if (!d.inside) continue;
      d.el.setAttribute("cx", d.x);
      d.el.setAttribute("r", d.r);
      if (d.tw) { d.tw.style.display = "none"; d.tw.style.opacity = "0"; d.tw.setAttribute("r", d.r); }
    }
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
    /* «скоринг»: кадр покоя — полная дуга и число по значению */
    if (t.scoring) paintGauge(t, scoreValue(t), scoreValue(t));
    /* «данные»: кадр покоя — дизайн плитки, точки на исходных местах */
    if (t.planet) restorePlanet(t);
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
      /* Радар: луч-комета обегает диск на 360°, проявляя узор, и кадр
         доводится до дизайна. Статичную стрелку на 6 часах в начале НЕ рисуем
         (в первые ~0,5 с она выглядела лишней) — узор проявляет только луч.
         Только яркость. */
      var cx = t.w / 2, cy = t.h / 2;
      var dots = t.dots, i;
      for (i = 0; i < dots.length; i++) {
        var dd = dots[i], dx = dd.x - cx, dy = dd.y - cy;
        dd._ang = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360; /* 90° — 6 часов */
      }
      var START = 90, SWEEP = 1900, BLOOM = 440;
      var TRAIL = 62, EDGE = 10, FIELD = 0.32;
      var total = SWEEP + BLOOM;
      var t0 = performance.now(), myGen = A.gen;

      function fieldOpacity(dot, swept) {
        var passed = (dot._ang - START + 360) % 360;
        var u = swept - passed;
        if (u < -EDGE) return 0;
        if (u < 0) return (1 + u / EDGE) * 0.7;
        if (u >= TRAIL) return FIELD;
        return FIELD + (1 - FIELD) * (1 - u / TRAIL);
      }

      /* гасим узор синхронно, чтобы до первого rAF не мигнул кадр дизайна */
      for (i = 0; i < dots.length; i++) dots[i].el.style.opacity = "0";
      if (t.label) t.label.style.opacity = "0";
      function frame() {
        if (myGen !== A.gen) return;
        var el = performance.now() - t0, k, e;
        if (el < SWEEP) {
          var swept = 360 * (el / SWEEP);
          for (i = 0; i < dots.length; i++) dots[i].el.style.opacity = fieldOpacity(dots[i], swept).toFixed(3);
          if (t.label) t.label.style.opacity = Math.min(1, swept / 90).toFixed(3);
        } else {
          k = Math.min(1, (el - SWEEP) / BLOOM); e = k * k * (3 - 2 * k);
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
    },
    A7: function (t) {
      /* Заливка кольца (step-4 «скоринг»): шкала-кольцо заполняется по часовой
         стрелке от верхнего разрыва (мягкий фронт), параллельно проявляется
         ядро, в конце — сетка. Только яркость. */
      var p = ringParts(t), ring = p.ring, hub = p.hub, grid = p.grid, N = ring.length, i;
      var DUR = 1500, FW = 0.12;                    /* FW — ширина мягкого фронта, доли кольца */
      var HUB_D = 260, GRID_D = 1120, GRID_F = 620, total = 1800;
      var myGen = A.gen, t0 = performance.now();

      /* гасим узор синхронно, чтобы до первого rAF не мигнул кадр дизайна */
      for (i = 0; i < t.dots.length; i++) t.dots[i].el.style.opacity = "0";
      if (t.label) t.label.style.opacity = "0";
      function frame() {
        if (myGen !== A.gen) return;
        var el = performance.now() - t0;
        var k = Math.min(1, el / tm(DUR));
        var head = k * (1 + FW);
        for (i = 0; i < N; i++) {
          var q = N > 1 ? i / (N - 1) : 0;
          ring[i].el.style.opacity = Math.min(1, Math.max(0, (head - q) / FW)).toFixed(3);
        }
        var hk = Math.min(1, Math.max(0, el / tm(HUB_D)));
        for (i = 0; i < hub.length; i++) hub[i].el.style.opacity = hk.toFixed(3);
        var gk = Math.min(1, Math.max(0, (el - tm(GRID_D)) / tm(GRID_F)));
        for (i = 0; i < grid.length; i++) grid[i].el.style.opacity = gk.toFixed(3);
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
    },
    B5: function (t) {
      /* Бег по кольцу (step-4): по шкале бежит световой сектор, ядро и сетка
         стоят. Только яркость. */
      var ring = ringParts(t).ring;
      var myGen = A.gen, t0 = performance.now(), per = 4200, TAIL = 0.18;
      function frame() {
        if (myGen !== A.gen) return;
        var ph = ((performance.now() - t0) / tm(per)) % 1;
        for (var i = 0; i < ring.length; i++) {
          var d = ring[i];
          var rel = ((d._a / 360) - ph + 1) % 1;     /* 0 — у «головы» */
          var db = (1 - rel) % 1;                    /* расстояние позади головы */
          d.el.style.opacity = (0.55 + 0.45 * (1 - Math.min(1, db / TAIL))).toFixed(3);
        }
        A.rafId = requestAnimationFrame(frame);
      }
      A.rafId = requestAnimationFrame(frame);
    }
  };

  /* ---------- «Скоринг»: интро и постоянная (adv-3) ---------- */
  var SCORE_INTRO = {
    A1: function (t) {
      /* набор по шкале: счётчик 0 → значение, дуга заливается пропорционально
         (значение = вся дуга); остальные точки проявляются по яркости */
      var MAX = scoreValue(t), dur = 1800, myGen = A.gen, t0 = performance.now();
      function frame() {
        if (myGen !== A.gen) return;
        var p = Math.min(1, (performance.now() - t0) / tm(dur));
        var e = p * p * (3 - 2 * p);
        paintGauge(t, Math.round(MAX * e), MAX);
        if (p < 1) A.rafId = requestAnimationFrame(frame);
        else paintGauge(t, MAX, MAX);
      }
      A.rafId = requestAnimationFrame(frame);
      var maxT = dur;
      t.dots.forEach(function (d) {
        if (d.gauge) return;
        var delay = ((d.x + d.y) / 400) * 160 + Math.random() * 40;
        anim(d.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: delay, easing: "ease-out", fill: "both" });
        maxT = Math.max(maxT, delay + 260);
      });
      return maxT;
    },
    A2: function (t) {
      var maxT = 0;
      t.dots.forEach(function (d) {
        var delay = ((d.x + d.y) / 400) * 520 + Math.random() * 30;
        anim(d.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: delay, easing: "ease-out", fill: "both" });
        maxT = Math.max(maxT, delay + 320);
      });
      if (t.num) anim(t.num.g, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 380, easing: "ease-out", fill: "both" });
      return maxT;
    },
    A3: function (t) {
      var maxT = 0;
      t.dots.forEach(function (d) {
        var isPattern = d.kind !== "grid";
        var delay = isPattern ? Math.random() * 240 : 220 + ((d.x + d.y) / 400) * 300 + Math.random() * 60;
        anim(d.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 280, delay: delay, easing: "ease-out", fill: "both" });
        maxT = Math.max(maxT, delay + 280);
      });
      if (t.num) anim(t.num.g, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: 180, easing: "ease-out", fill: "both" });
      return maxT;
    },
    A4: function (t) {
      anim(t.inner, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "cubic-bezier(.22,.61,.36,1)", fill: "both" });
      return 760;
    }
  };

  var SCORE_IDLE = {
    B0: function (t) { paintGauge(t, scoreValue(t), scoreValue(t)); },
    B1: function (t) {
      anim(t.inner, [{ opacity: 0.9 }, { offset: 0.5, opacity: 1 }, { opacity: 0.9 }],
        { duration: 4500, iterations: Infinity, easing: "ease-in-out", fill: "both" });
    },
    B2: function (t) {
      /* мерцают фоновые точки (сетка и мелкий узор); дуга и число держатся */
      t.dots.forEach(function (d) {
        if (d.gauge) return;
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
      /* пульс ядра: дышат только дуга и число */
      var targets = t.gauge && t.gauge.length ? t.gauge : t.dots;
      targets.forEach(function (d, i) {
        anim(d.el, [{ opacity: 1 }, { offset: 0.5, opacity: 0.55 }, { opacity: 1 }],
          { duration: 3400, delay: -((i * 30) % 400), iterations: Infinity, easing: "ease-in-out" });
      });
      if (t.num) anim(t.num.g, [{ opacity: 1 }, { offset: 0.5, opacity: 0.55 }, { opacity: 1 }],
        { duration: 3400, iterations: Infinity, easing: "ease-in-out" });
    },
    B5: function (t) {
      /* шкала 0 ⇄ значение: дуга заполняется пропорционально, число читается */
      var MAX = scoreValue(t), per = 12000, myGen = A.gen, t0 = performance.now();
      function frame() {
        if (myGen !== A.gen) return;
        var ph = ((performance.now() - t0) / tm(per)) % 1;
        var tri = ph < 0.5 ? ph * 2 : 2 - ph * 2;
        var e = tri * tri * (3 - 2 * tri);
        paintGauge(t, Math.round(MAX * e), MAX);
        A.rafId = requestAnimationFrame(frame);
      }
      A.rafId = requestAnimationFrame(frame);
    }
  };

  /* ---------- «Данные»: постоянная планеты (step-3) ---------- */
  var PLANET_IDLE = {
    /* P0 — стоп-кадр дизайна (без движения); кадр уже вернул resetTile */
    P0: function () {},
    /* P4 — планета: собственные точки узора вращаются по сфере, качание ±10°
       туда-обратно (синус), континенты плывут вместе с ними. Двигается
       геометрия точек — утверждённое исключение; вне кадра rAF
       останавливается движком. */
    P4: function (t) {
      var per = PLANET.period, myGen = A.gen, t0 = performance.now();
      function frame() {
        if (myGen !== A.gen) return;
        var el = performance.now() - t0;
        paintRotation(t, PLANET.amp * Math.sin((el / tm(per)) * PLANET_TAU));
        A.rafId = requestAnimationFrame(frame);
      }
      A.rafId = requestAnimationFrame(frame);
    }
  };

  function idleStart() {
    var t = A.tile;
    if (!t) return;
    if (t.scoring) {
      if (A.idle !== "B5") paintGauge(t, scoreValue(t), scoreValue(t));
      (SCORE_IDLE[A.idle] || IDLE[A.idle])(t);
    } else if (t.planet) {
      var pf = PLANET_IDLE[A.idle];
      if (pf) pf(t); else resetTile(t);
    } else {
      IDLE[A.idle](t);
    }
  }
  function playIntro() {
    bump();
    var t = A.tile;
    var fn = (t.scoring && SCORE_INTRO[A.intro]) || INTRO[A.intro];
    var d = fn(t);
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
    var scoring = t.type === "score";
    var planet = t.type === "planet";
    var feature = [], cx = 0, cy = 0, fn = 0, i;
    for (i = 0; i < dots.length; i++) {
      var d = dots[i];
      var c = svgEl("circle", { cx: d.x, cy: d.y, r: d.r, fill: "#fff", "fill-opacity": d.op });
      dotsG.appendChild(c);
      var o = { x: d.x, y: d.y, r: d.r, op: d.op, el: c, feature: d.r > 0.6 };
      if (scoring) {
        /* у «скоринга» три роли точек: фоновая сетка, мелкий узор и дуга-шкала */
        o.kind = d.r <= 0.5 ? "grid" : (d.r >= 2 ? "gauge" : "texture");
        o.gauge = o.kind === "gauge";
      }
      dots[i] = o;
      if (o.feature) { feature.push(o); cx += d.x; cy += d.y; fn++; }
    }
    if (fn) { cx /= fn; cy /= fn; }
    for (i = 0; i < dots.length; i++) {
      dots[i].dist = Math.sqrt((dots[i].x - cx) * (dots[i].x - cx) + (dots[i].y - cy) * (dots[i].y - cy));
    }
    inner.appendChild(dotsG);

    var label = null, num = null, gauge = null;
    if (scoring) {
      num = makeNumber();
      inner.appendChild(num.g);
      gauge = orderAlongArc(dots.filter(function (x) { return x.kind === "gauge"; }));
    } else if (t.extra) {
      label = svgEl("g", { class: "label" });
      label.innerHTML = t.extra;
      inner.appendChild(label);
    }
    root.appendChild(inner);

    var built = {
      name: name, root: root, inner: inner, dots: dots, feature: feature, label: label,
      w: w, h: h, scoring: scoring, planet: planet, dotsG: dotsG,
      num: num, gauge: gauge, value: t.value != null ? t.value : SCORE_VALUE
    };
    if (scoring) paintGauge(built, built.value, built.value);   /* стартовый кадр — как в макете */
    if (planet) buildPlanet(built);                             /* карта сферы и «двойники», спрятаны */
    return built;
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

/* ============================================================
   КОНТЕКСТ — landing interactions
   - Advantage / "how it works" tab switchers
   - Scrollytelling for those two sections (pinned panel, scroll-driven step)
   - Contact form (demo submit)
   All progressive: the first tab's content is already in the HTML, and the
   pinned layout is only switched on when the script runs.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Tab data ---------- */
  var DATA = {
    adv: [
      {
        img: "assets/img/adv-1.png",
        alt: "Одно окно для проверки",
        desc: 'Вставьте новость, цитату, статистику или громкое утверждение. <span class="brand">КОНТЕКСТ</span> самостоятельно соберёт источники и подготовит результат проверки.'
      },
      {
        img: "assets/img/adv-2.png",
        alt: "ИИ-поиск",
        desc: 'Сервис найдёт связанные научные исследования и поможет быстро перейти от утверждения к первоисточникам.'
      },
      {
        img: "assets/img/adv-3.png",
        alt: "Скоринг",
        desc: 'Сервис показывает степень надёжности утверждения по понятной шкале и дополняет оценку кратким объяснением.'
      },
      {
        img: "assets/img/adv-4.png",
        alt: "Понятный инструмент",
        desc: '<span class="brand">КОНТЕКСТ</span> делает фактчекинг не закрытой экспертизой, а инструментом, которым можно пользоваться самостоятельно.<br><br>Вы получаете быстрый фактчекинг с понятным объяснением.'
      }
    ],
    how: [
      {
        img: "assets/img/step-1.png",
        alt: "Ввод тезиса",
        desc: "Добавьте новость, цитату, статистику или научное утверждение, которое хотите проверить.",
        desc2: "Сервис принимает тезис в свободной форме и использует его как основу для поиска."
      },
      {
        img: "assets/img/step-2.png",
        alt: "Поиск источников",
        desc: '<span class="brand">КОНТЕКСТ</span> подберёт исследования и публикации, связанные с утверждением.',
        desc2: "Сервис помогает быстро перейти от громкого заявления к его возможным первоисточникам"
      },
      {
        img: "assets/img/step-3.png",
        alt: "Сравнение данных",
        desc: "Сервис сравнивает содержание тезиса с результатами найденных исследований:",
        desc2: "что именно проверяли, на какой группе участников и в каких условиях"
      },
      {
        img: "assets/img/step-4.png",
        alt: "Скоринг результата",
        desc: "Система показывает, насколько данные поддерживают утверждение и насколько уверенным может быть результат.",
        desc2: "подтверждено · частично подтверждено · преувеличено · недостаточно данных"
      },
      {
        img: "assets/img/step-5.png",
        alt: "Формирование вывода",
        desc: "Проверка представлена по понятной структуре:",
        desc2: "тезис → источник → метод → ограничение → вывод<br><br>Вы видите не только итоговую оценку, но и основания, на которых она построена"
      }
    ]
  };

  /* ---------- Tab switchers ---------- */
  function setupTabs(root) {
    var key = root.getAttribute("data-tabs");
    var items = DATA[key];
    if (!items) return null;

    var buttons = Array.prototype.slice.call(root.querySelectorAll(".tab"));
    var media = root.querySelector("[data-media]");
    var text = root.querySelector("[data-text]");
    var isSteps = key === "how";
    var current = -1;

    function activate(index) {
      var item = items[index];
      if (!item || index === current) return;
      current = index;

      buttons.forEach(function (btn, i) {
        var on = i === index;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-selected", on ? "true" : "false");
        btn.tabIndex = on ? 0 : -1;
        if (isSteps) btn.classList.toggle("is-done", i <= index);
      });

      if (media) {
        media.src = item.img;
        media.alt = item.alt || "";
      }

      if (text) {
        var html = "<p>" + item.desc + "</p>";
        if (item.desc2) html += "<p>" + item.desc2 + "</p>";
        text.innerHTML = html;
      }
    }

    /* The scrollytelling layer installs `jump` while a panel is pinned: a
       step click then moves the page onto that step, which is what keeps the
       highlight and the scroll position in agreement. */
    var ctrl = {
      root: root,
      count: buttons.length,
      activate: activate,
      jump: null,
      select: function (index) {
        if (ctrl.jump && ctrl.jump(index)) return;
        activate(index);
      }
    };

    buttons.forEach(function (btn, i) {
      btn.addEventListener("click", function () { ctrl.select(i); });
      btn.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % buttons.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + buttons.length) % buttons.length;
        if (next !== null) {
          e.preventDefault();
          buttons[next].focus();
          ctrl.select(next);
        }
      });
    });

    activate(0);
    root._tabs = ctrl;
    return ctrl;
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-tabs]"), setupTabs);

  /* ---------- Scrollytelling (advantages / how it works) ----------
     While a panel is pinned (CSS `.is-scrolly`), the active step follows the
     scroll position. Switched on only where the pinned card fits the viewport
     and motion is welcome; everywhere else the tabs keep working as before. */
  var motionQuery = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var panels = Array.prototype.map.call(
    document.querySelectorAll(".scrolly__panel"),
    function (panel) {
      var section = panel.parentElement;
      var card = panel.querySelector("[data-tabs]");
      if (!section || !card || !card._tabs) return null;
      section.style.setProperty("--scrolly-steps", card._tabs.count);
      return { section: section, panel: panel, ctrl: card._tabs, steps: card._tabs.count, on: false };
    }
  ).filter(Boolean);

  if (panels.length) {
    /* Height the pinned panel would need. Measured with the pinned layout
       applied, so the smaller pinned padding (see the stylesheet) is what we
       compare against the viewport. */
    var neededHeight = function (p) {
      var section = p.section;
      var wasOn = section.classList.contains("is-scrolly");
      section.classList.add("is-scrolly");
      var cs = getComputedStyle(p.panel);
      var h = p.panel.querySelector(".wrap").offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      if (!wasOn) section.classList.remove("is-scrolly");
      return h;
    };

    var fits = function (p) { return neededHeight(p) <= window.innerHeight + 1; };

    var makeJump = function (p) {
      return function (index) {
        var r = p.section.getBoundingClientRect();
        var runway = Math.max(1, r.height - window.innerHeight);
        window.scrollTo({ top: window.scrollY + r.top + ((index + 0.5) / p.steps) * runway, behavior: "smooth" });
        return true;
      };
    };

    var render = function () {
      for (var i = 0; i < panels.length; i++) {
        var p = panels[i];
        if (!p.on) continue;
        var r = p.section.getBoundingClientRect();
        var runway = Math.max(1, r.height - window.innerHeight);
        var progress = Math.min(1, Math.max(0, -r.top / runway));
        p.ctrl.activate(Math.min(p.steps - 1, Math.floor(progress * p.steps)));
      }
    };

    var sync = function () {
      /* one decision for both sections so they never behave differently */
      var on = !motionQuery.matches && window.innerWidth >= 900 && panels.every(fits);
      panels.forEach(function (p) {
        if (on === p.on) return;
        p.on = on;
        p.section.classList.toggle("is-scrolly", on);
        p.ctrl.jump = on ? makeJump(p) : null;
      });
      render();
    };

    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { render(); ticking = false; });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", sync);
    window.addEventListener("load", sync);
    if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener("change", sync);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
    sync();
  }

  /* ---------- Testimonial rails (duplicate cards for a seamless loop) ----------
     The CSS shifts the track by -33.33% (one of three identical sets), so two
     extra copies make the marquee loop without a visible seam. */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  Array.prototype.forEach.call(document.querySelectorAll("[data-marquee]"), function (track) {
    if (reduceMotion) return; /* keep a single, scrollable list */
    var originals = Array.prototype.slice.call(track.children);
    for (var copy = 0; copy < 2; copy++) {
      originals.forEach(function (node) {
        var clone = node.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
      });
    }
  });

  /* ---------- Nav tone (light pill over light sections) ---------- */
  var nav = document.querySelector(".nav");
  if (nav) {
    var lightSections = document.querySelectorAll(".section--light");
    var toneTick = false;
    var updateTone = function () {
      var y = nav.getBoundingClientRect().top + 21;
      var onLight = false;
      for (var i = 0; i < lightSections.length; i++) {
        var r = lightSections[i].getBoundingClientRect();
        if (r.top <= y && r.bottom >= y) { onLight = true; break; }
      }
      nav.classList.toggle("is-on-light", onLight);
    };
    var onScroll = function () {
      if (toneTick) return;
      toneTick = true;
      requestAnimationFrame(function () { updateTone(); toneTick = false; });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    updateTone();
  }

  /* ---------- Contact form (demo) ---------- */
  var form = document.querySelector(".contact__form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var done = form.querySelector(".contact__done");
      if (done) done.hidden = false;
      form.reset();
    });
  }
})();

/* ============================================================
   КОНТЕКСТ — landing interactions
   - Hero tagline typewriter (types, holds, erases, repeats; caret rides the edge)
   - Advantage / "how it works" tab switchers
   - Scrollytelling for those two sections (pinned panel, scroll-driven step)
   - Contact form (demo submit)
   All progressive: the first tab's content is already in the HTML, and the
   pinned layout is only switched on when the script runs.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Tab data ----------
     `tile` — имя дотматрицы в assets/js/tiles-data.js; `img` — PNG-фолбэк
     (нет JS / выключена анимация / плитка пока не перенесена в движок). */
  var DATA = {
    adv: [
      {
        tile: "adv-1",
        img: "assets/img/adv-1.png",
        alt: "Одно окно для проверки",
        desc: 'Вставьте новость, цитату, статистику или громкое утверждение. <span class="brand">КОНТЕКСТ</span> самостоятельно соберёт источники и подготовит результат проверки.'
      },
      {
        tile: "adv-2",
        img: "assets/img/adv-2.png",
        alt: "ИИ-поиск",
        desc: 'Сервис найдёт связанные научные исследования и поможет быстро перейти от утверждения к первоисточникам.'
      },
      {
        tile: "adv-3",
        img: "assets/img/adv-3.png",
        alt: "Скоринг",
        desc: 'Сервис показывает степень надёжности утверждения по понятной шкале и дополняет оценку кратким объяснением.'
      },
      {
        tile: "adv-4",
        img: "assets/img/adv-4.png",
        alt: "Понятный инструмент",
        desc: '<span class="brand">КОНТЕКСТ</span> делает фактчекинг не закрытой экспертизой, а инструментом, которым можно пользоваться самостоятельно.<br><br>Вы получаете быстрый фактчекинг с понятным объяснением.'
      }
    ],
    how: [
      {
        tile: "step-1",
        img: "assets/img/step-1.png",
        alt: "Ввод тезиса",
        desc: "Добавьте новость, цитату, статистику или научное утверждение, которое хотите проверить.",
        desc2: "Сервис принимает тезис в свободной форме и использует его как основу для поиска."
      },
      {
        tile: "step-2",
        img: "assets/img/step-2.png",
        alt: "Поиск источников",
        desc: '<span class="brand">КОНТЕКСТ</span> подберёт исследования и публикации, связанные с утверждением.',
        desc2: "Сервис помогает быстро перейти от громкого заявления к его возможным первоисточникам"
      },
      {
        tile: "step-3",
        img: "assets/img/step-3.png",
        alt: "Сравнение данных",
        desc: "Сервис сравнивает содержание тезиса с результатами найденных исследований:",
        desc2: "что именно проверяли, на какой группе участников и в каких условиях"
      },
      {
        tile: "step-4",
        img: "assets/img/step-4.png",
        alt: "Скоринг результата",
        desc: "Система показывает, насколько данные поддерживают утверждение и насколько уверенным может быть результат.",
        desc2: "подтверждено · частично подтверждено · преувеличено · недостаточно данных"
      },
      {
        tile: "step-5",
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
        /* дотматрица, если для плитки есть движок и анимация разрешена;
           иначе — вернуть PNG-фолбэк (img) */
        var handled = window.ContextTiles && item.tile &&
          window.ContextTiles.show(media, item.tile, item.alt);
        if (!handled) {
          if (window.ContextTiles) window.ContextTiles.restore(media);
          media.src = item.img;
        }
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
        if (ctrl.jump) {
          /* Show the target step at once — jumping 01/ → 04/ must not flash
             02/ and 03/ on the way — then move the page onto it (jump mutes the
             scroll-driven switching so the intermediate steps stay hidden). */
          activate(index);
          ctrl.jump(index);
          return;
        }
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

  /* ---------- Hero tagline typewriter ----------
     Types the slogan into the live layer one character at a time, holds the
     finished line for a beat, then erases it at the same speed and starts over.
     The caret is a sibling of that text, so it rides along both ways. The full
     slogan is already in the HTML — it is what a script-less (or reduced-motion)
     visitor sees, and the invisible ghost keeps the final size so nothing
     reflows while the line is typed and cleared. */
  var typewriter = document.querySelector("[data-typewriter]");
  if (typewriter) {
    var typewriterReduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!typewriterReduce) {
      var slogan = typewriter.textContent;
      var STEP_MS = 48;        /* per character, typing and erasing alike */
      var START_DELAY = 320;   /* let the hero settle before the first keystroke */
      var HOLD_MS = 3000;      /* pause on the finished line before erasing */
      var RESTART_MS = 900;    /* empty beat before typing it again */
      var typedChars = 0;
      typewriter.textContent = "";
      var typeNextChar = function () {
        typewriter.textContent = slogan.slice(0, ++typedChars);
        if (typedChars < slogan.length) window.setTimeout(typeNextChar, STEP_MS);
        else window.setTimeout(erasePrevChar, HOLD_MS);
      };
      var erasePrevChar = function () {
        typewriter.textContent = slogan.slice(0, --typedChars);
        if (typedChars > 0) window.setTimeout(erasePrevChar, STEP_MS);
        else window.setTimeout(typeNextChar, RESTART_MS);
      };
      /* Wait for the mono webfont first: typing in the fallback face would make
         the line jump when IBM Plex Mono swaps in mid-word. */
      var startTyping = function () { window.setTimeout(typeNextChar, START_DELAY); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(startTyping, startTyping);
      else startTyping();
    }
  }

  /* ---------- Hero CTA: «swipe to start» ----------
     The white disc of «Проверить утверждение» behaves as a thumb: drag it to
     the right cap and the CTA fires (running the same in-page glide a click
     would); release it early and it springs back. A plain click is untouched —
     the drag only takes over once the pointer has actually moved. */
  var cta = document.querySelector(".hero__cta");
  if (cta) {
    var ctaThumb = cta.querySelector(".hero__cta-thumb");
    var ctaLabel = cta.querySelector(".hero__cta-label");
    if (ctaThumb && ctaLabel) {
      var ctaPid = null;
      var ctaStartX = 0;
      var ctaDx = 0;
      var ctaMoved = false;
      var ctaSuppressClick = false;

      /* How far the disc travels: to the mirrored cap on the right, keeping the
         same inset it has on the left. */
      var ctaTravel = function () {
        var inset = ctaThumb.offsetLeft;
        return Math.max(0, cta.clientWidth - inset * 2 - ctaThumb.offsetWidth);
      };

      /* Move the disc and clip the label to everything to the right of it, so
         the label disappears under the disc instead of showing through its
         cut-out arrow. */
      var ctaPaint = function (dx) {
        ctaThumb.style.transform = "translateX(" + dx + "px)";
        var cover = dx + ctaThumb.offsetLeft + ctaThumb.offsetWidth - ctaLabel.offsetLeft;
        cover = Math.min(Math.max(cover, 0), ctaLabel.offsetWidth);
        var clip = cover > 0 ? "inset(0 0 0 " + cover + "px)" : "";
        ctaLabel.style.clipPath = clip;
        ctaLabel.style.webkitClipPath = clip;
      };

      var ctaReset = function () {
        cta.classList.remove("is-dragging");
        ctaPaint(0);
      };

      var ctaFire = function () {
        ctaSuppressClick = false; /* our own synthetic click must go through */
        cta.click();
      };

      /* A drag still yields one native click on the pill — swallow exactly that
         one; the fire path issues its own click when the disc reaches the cap. */
      cta.addEventListener("click", function (e) {
        if (!ctaSuppressClick) return;
        ctaSuppressClick = false;
        e.preventDefault();
        e.stopPropagation();
      }, true);

      ctaThumb.addEventListener("pointerdown", function (e) {
        if (e.button && e.button !== 0) return; /* primary button / touch only */
        ctaPid = e.pointerId;
        ctaStartX = e.clientX;
        ctaDx = 0;
        ctaMoved = false;
        cta.classList.add("is-dragging");
        ctaThumb.setPointerCapture(e.pointerId);
      });

      ctaThumb.addEventListener("pointermove", function (e) {
        if (ctaPid === null || e.pointerId !== ctaPid) return;
        var dx = e.clientX - ctaStartX;
        if (!ctaMoved && Math.abs(dx) < 4) return; /* a click, not a drag yet */
        ctaMoved = true;
        if (e.cancelable) e.preventDefault();
        ctaDx = Math.min(Math.max(dx, 0), ctaTravel());
        ctaPaint(ctaDx);
      });

      var ctaEnd = function (e) {
        if (ctaPid === null || (e && e.pointerId !== ctaPid)) return;
        ctaPid = null;
        if (ctaThumb.hasPointerCapture && ctaThumb.hasPointerCapture(e.pointerId)) {
          ctaThumb.releasePointerCapture(e.pointerId);
        }
        if (!ctaMoved) { ctaReset(); return; } /* let the click through */
        ctaSuppressClick = true;
        if (ctaDx >= ctaTravel() - 2) {
          cta.classList.remove("is-dragging"); /* ease to the cap */
          ctaPaint(ctaTravel());
          window.setTimeout(ctaFire, 200);
          window.setTimeout(ctaReset, 700);
        } else {
          ctaReset(); /* spring back */
          /* A touch drag fires no click, so drop the guard in case it is never consumed. */
          window.setTimeout(function () { ctaSuppressClick = false; }, 400);
        }
      };
      ctaThumb.addEventListener("pointerup", ctaEnd);
      ctaThumb.addEventListener("pointercancel", ctaEnd);

      window.addEventListener("resize", function () {
        if (ctaPid === null) ctaReset();
      });
    }
  }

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
        var dest = window.scrollY + r.top + ((index + 0.5) / p.steps) * runway;
        /* slide to the step with switching muted (see `mute`) so render() does
           not flash the highlight through the steps in between */
        mute();
        glideTo(dest);
        return true;
      };
    };

    var render = function () {
      if (muted) return; /* a programmatic smooth scroll is in flight */
      for (var i = 0; i < panels.length; i++) {
        var p = panels[i];
        if (!p.on) continue;
        var r = p.section.getBoundingClientRect();
        var runway = Math.max(1, r.height - window.innerHeight);
        var progress = Math.min(1, Math.max(0, -r.top / runway));
        p.ctrl.activate(Math.min(p.steps - 1, Math.floor(progress * p.steps)));
      }
    };

    /* ---- Programmatic-scroll guard ----
       An in-page jump (menu link, CTA, footer link, step click) is driven by our
       own tween (see `glideTo`). While it runs, scroll-driven step switching is
       frozen — otherwise the runways the page flies past would "play" every step
       — and the settled position is applied when the tween lands. The guard is
       released by the tween itself when it arrives, or immediately if the user
       takes over with a real wheel / touch gesture.

       Note there is deliberately NO `scrollend` listener: the tween moves the
       page with one instant `scrollTo` per frame, and the browser treats each of
       those as a completed scroll and fires `scrollend` — so that listener would
       drop the guard on the very first frame. Completion is owned by the tween's
       rAF loop instead (which the browser also pauses in a background tab, so a
       merely throttled tab can never finish the guard early). */
    var muted = false;
    var maxScroll = function () {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };
    var unmute = function () {
      if (!muted) return;
      muted = false;
      glideToken++; /* abort a tween still in flight */
      document.documentElement.style.scrollBehavior = ""; /* back to the CSS value */
      render();
    };
    var mute = function () {
      muted = true;
    };
    /* a real scroll gesture means the user took over — resume at once */
    ["wheel", "touchstart"].forEach(function (type) {
      window.addEventListener(type, unmute, { passive: true });
    });

    /* ---- Fast in-page glide ----
       Chrome's own smooth scroll runs for up to ~1.6 s on a full-page hop, and a
       pinned panel does not move while it runs, so the screen just looks frozen.
       Drive in-page hops with a shorter, distance-bounded tween instead. The
       duration is the knob: 0.35 s per 1000 px, bounded to 260–650 ms (and
       skipped entirely under reduced motion). */
    var glideToken = 0; /* bumped to abort a running glide */
    var easeInOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var glideTo = function (dest, href) {
      var token = ++glideToken;
      var start = window.scrollY;
      var delta = Math.min(Math.max(dest, 0), maxScroll()) - start;
      var root = document.documentElement;
      var finish = function () {
        unmute(); /* clears the inline scroll-behavior override and renders */
        /* keep the URL in step with the jump, like a plain anchor would. Use
           pushState, not `location.hash =`: assigning the hash would make the
           browser scroll to the target *again* (with the now-restored smooth
           behaviour), fighting the tween we just finished. */
        if (href && location.hash !== href) history.pushState(null, "", href);
      };
      var frame = function (now) {
        if (token !== glideToken) return; /* superseded by a newer glide / gesture */
        var p = Math.min(1, (now - t0) / duration);
        window.scrollTo(0, start + delta * easeInOut(p));
        if (p < 1) requestAnimationFrame(frame);
        else finish();
      };
      if (motionQuery.matches || Math.abs(delta) < 2) {
        if (Math.abs(delta) > 0) {
          root.style.scrollBehavior = "auto";
          window.scrollTo(0, start + delta);
        }
        finish();
        return;
      }
      var duration = Math.min(650, Math.max(260, Math.abs(delta) * 0.35));
      var t0 = performance.now();
      root.style.scrollBehavior = "auto"; /* the tween must not re-trigger smooth */
      requestAnimationFrame(frame);
    };
    /* How far above the target the landing spot sits, read straight off the
       target's own `scroll-margin-top`: 0 for a design section (it fills the
       screen, ADR 0005) and `--anchor-offset` for targets that are not a padded
       section, such as the contact card. Reading the resolved property keeps the
       tween in step with the stylesheet — including the smaller `--nav-top` on
       narrow screens — instead of parsing the `calc()` token by hand. */
    var landingOffset = function (target) {
      var v = parseFloat(getComputedStyle(target).scrollMarginTop);
      return isNaN(v) ? 0 : v;
    };

    /* Which pinned section an in-page link points at, if any. */
    var pinnedFor = function (href) {
      for (var i = 0; i < panels.length; i++) {
        if (panels[i].on && "#" + panels[i].section.id === href) return panels[i];
      }
      return null;
    };
    document.addEventListener("click", function (e) {
      var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      var href = link && link.getAttribute("href");
      var target = href && href !== "#" ? document.querySelector(href) : null;
      if (!target) return;
      var p = pinnedFor(href);
      if (p) {
        var r = p.section.getBoundingClientRect();
        /* A pinned section stops flush with the top of the viewport, so
           "already arrived" is r.top ≈ 0 — not r.top ≈ the anchor offset, as it
           is for ordinary targets. The whole pinned screen is "open" while the
           viewport sits inside the runway: r.top at or above the top of the
           screen and the section still reaching past the bottom of it. Then
           clicking its own menu item does nothing at all — not even reset it to
           the first step. Above the runway (r.top larger) or past it (r.bottom
           above the fold) the click still goes to the start. */
        if (r.top <= 1 && r.bottom >= window.innerHeight - 2) {
          e.preventDefault();
          return;
        }
        /* Otherwise (coming from above or below) fall through to the normal
           anchor scroll, which lands on the runway start = step 01. */
      }
      /* Own the jump: work out the landing spot the stylesheet defines, freeze
         the scroll-driven switching (mute) and glide there quickly. */
      e.preventDefault();
      var dest = target.getBoundingClientRect().top + window.scrollY - landingOffset(target);
      mute();
      glideTo(dest, href);
    });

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

  /* ---------- Mobile nav: burger menu (≤780px) ---------- */
  if (nav) {
    var burger = nav.querySelector(".nav__burger");
    var links = nav.querySelector(".nav__links");
    if (burger && links) {
      var setOpen = function (open) {
        nav.classList.toggle("is-open", open);
        burger.setAttribute("aria-expanded", open ? "true" : "false");
      };
      burger.addEventListener("click", function () {
        setOpen(!nav.classList.contains("is-open"));
      });
      /* Pick a link → close the panel (the anchor glide runs as usual). */
      links.addEventListener("click", function (e) {
        if (e.target.closest("a")) setOpen(false);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) {
          setOpen(false);
          burger.focus();
        }
      });
      document.addEventListener("click", function (e) {
        if (nav.classList.contains("is-open") && !nav.contains(e.target)) setOpen(false);
      });
      /* Back to the desktop link row → drop the open state. */
      var wide = window.matchMedia && window.matchMedia("(min-width: 781px)");
      if (wide) {
        var onWide = function (e) { if (e.matches) setOpen(false); };
        if (wide.addEventListener) wide.addEventListener("change", onWide);
        else if (wide.addListener) wide.addListener(onWide);
      }
    }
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

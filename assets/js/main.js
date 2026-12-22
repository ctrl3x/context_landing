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
        desc: 'Вставьте новость, цитату, статистику или\u00A0громкое утверждение. <span class="brand">КОНТЕКСТ</span> самостоятельно соберёт источники и\u00A0подготовит результат проверки.'
      },
      {
        tile: "adv-2",
        img: "assets/img/adv-2.png",
        alt: "ИИ-поиск",
        desc: 'Сервис найдёт связанные научные исследования и поможет быстро перейти<br>от утверждения к первоисточникам.'
      },
      {
        tile: "adv-3",
        img: "assets/img/adv-3.png",
        alt: "Скоринг",
        desc: 'Сервис показывает степень надёжности утверждения по понятной шкале<br>и дополняет оценку кратким объяснением.'
      },
      {
        tile: "adv-4",
        img: "assets/img/adv-4.png",
        alt: "Понятный инструмент",
        desc: '<span class="brand">КОНТЕКСТ</span> делает фактчекинг не\u00A0закрытой экспертизой, а инструментом, которым можно пользоваться самостоятельно.<br><br>Вы получаете быстрый фактчекинг<br>с понятным объяснением.'
      }
    ],
    how: [
      {
        tile: "step-1",
        img: "assets/img/step-1.png",
        alt: "Ввод тезиса",
        desc: "Добавьте новость, цитату, статистику или\u00A0научное утверждение, которое хотите проверить.",
        desc2: "Сервис принимает тезис в свободной форме и использует его как основу<br>для поиска."
      },
      {
        tile: "step-2",
        img: "assets/img/step-2.png",
        alt: "Поиск источников",
        desc: '<span class="brand">КОНТЕКСТ</span> подберёт исследования<br>и публикации, связанные с утверждением.',
        desc2: "Сервис помогает быстро перейти<br>от громкого заявления к его возможным первоисточникам."
      },
      {
        tile: "step-3",
        img: "assets/img/step-3.png",
        alt: "Сравнение данных",
        desc: "Сервис сравнивает содержание тезиса с\u00A0результатами найденных исследований:",
        desc2: "что именно проверяли, на какой группе участников и в каких условиях."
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
        desc2: "тезис → источник → метод → ограничение → вывод<br><br>Вы видите не только итоговую оценку,<br>но и&nbsp;основания, на которых она построена."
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

  /* ---------- Mobile: unfold the tab cards ----------
     On phones the design drops the tab widget entirely and shows every item as
     its own white card (illustration + numbered title + copy), 50px apart — all
     four advantages and all five steps at once. The stack is rebuilt from the
     very same data (DATA) and markup (the tab labels / numbers / checks), so
     there is one source of truth, and it is swapped in below 780px by toggling
     `is-stacked` on the section (see the stylesheet). Without JS the tab widget
     stays as the fallback. */
  function buildStack(key) {
    var card = document.querySelector('[data-tabs="' + key + '"]');
    var items = DATA[key];
    if (!card || !items) return null;
    var tabs = Array.prototype.slice.call(card.querySelectorAll(".tab"));
    var isSteps = key === "how";

    var stack = document.createElement("div");
    stack.className = "mstack";
    stack.setAttribute("data-stack", key);

    tabs.forEach(function (tab, i) {
      var item = items[i];
      if (!item) return;

      var mcard = document.createElement("article");
      mcard.className = "mcard";

      /* numbered head — num (+ the step's done-check) + label, lifted from the
         tab so the labels and the two-part fraction stay in one place */
      var head = document.createElement("div");
      head.className = "mcard__head";
      var num = tab.querySelector(".tab__num");
      if (num) {
        var mn = document.createElement("span");
        mn.className = "mcard__num";
        mn.innerHTML = num.innerHTML;
        head.appendChild(mn);
      }
      var check = tab.querySelector(".tab__check");
      if (isSteps && check) head.appendChild(check.cloneNode(true));
      var label = tab.querySelector(".tab__label");
      if (label) {
        var ml = document.createElement("span");
        ml.className = "mcard__label";
        ml.textContent = label.textContent;
        head.appendChild(ml);
      }

      var media = document.createElement("div");
      media.className = "mcard__media";
      var img = document.createElement("img");
      img.className = "mcard__img";
      img.src = item.img;
      img.width = isSteps ? 256 : 200;
      img.height = isSteps ? 256 : 200;
      img.alt = item.alt || "";
      /* the dot-matrix name, so the stack can play the same animated tile as
         the desktop tab (see applyStacks). The PNG stays as the fallback. */
      if (item.tile) img.setAttribute("data-tile", item.tile);
      media.appendChild(img);

      var text = document.createElement("div");
      text.className = "mcard__text";
      text.innerHTML = "<p>" + item.desc + "</p>" +
        (item.desc2 ? "<p>" + item.desc2 + "</p>" : "");

      mcard.appendChild(head);
      mcard.appendChild(media);
      mcard.appendChild(text);
      stack.appendChild(mcard);
    });

    card.parentNode.insertBefore(stack, card.nextSibling);
    return stack;
  }

  var stackQuery = window.matchMedia && window.matchMedia("(max-width: 780px)");
  var stacks = ["adv", "how"].map(function (key) {
    var card = document.querySelector('[data-tabs="' + key + '"]');
    var stack = buildStack(key);
    if (!card || !stack) return null;
    return { section: card.closest("section") || card.parentNode, stack: stack };
  }).filter(Boolean);

  if (stacks.length) {
    var applyStacks = function () {
      var on = !!(stackQuery && stackQuery.matches);
      stacks.forEach(function (s) {
        s.section.classList.toggle("is-stacked", on);
        /* Play the animated dot-matrix in the unfolded cards too — the same
           tiles the desktop tabs use. Swapped only when the breakpoint state
           actually changes, so a mere resize never restarts an intro. */
        if (s.on === on) return;
        s.on = on;
        if (!window.ContextTiles) return;
        Array.prototype.forEach.call(s.stack.querySelectorAll(".mcard__img"), function (img) {
          var tile = img.getAttribute("data-tile");
          if (on) {
            /* show() hides the PNG and hands the slot to the dot-matrix */
            var handled = tile && window.ContextTiles.show(img, tile, img.alt);
            if (!handled) window.ContextTiles.restore(img);
          } else {
            window.ContextTiles.restore(img);
          }
        });
      });
    };
    applyStacks();
    if (stackQuery) {
      if (stackQuery.addEventListener) stackQuery.addEventListener("change", applyStacks);
      else if (stackQuery.addListener) stackQuery.addListener(applyStacks);
    }
    window.addEventListener("resize", applyStacks);
  }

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

  /* ---------- Wordmark wheels: one "click" per letter, on scroll ----------
     Used by the hero wordmark and the footer [КОНТЕКСТ] alike.
     Each letter of «[контекст]» becomes a wheel of a combination lock that
     ticks exactly once — from the letter... to the same letter (К → К) — when
     the page is scrolled down, letter by letter, К first → Т last. The wheel is
     a clipping window (see `.drum*` in the stylesheet) holding a reel with three
     copies of the letter; rolling it by one glyph reads as a mechanical click
     with no other letter ever showing, and it lands back on itself. A hidden
     twin (.drum__ghost) keeps the design metrics, so nothing reflows.
     Progressive: the plain word in the HTML is what a script-less / reduced-
     motion visitor sees. The hero word arms from the top of the page; the
     footer word is pinned behind the page until the end (see “Footer reveal”),
     so it arms over the final screenful and lands fully clicked at the bottom. */
  var drumReduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var drumWords = document.querySelectorAll("[data-drum-word]");
  if (drumWords.length && !drumReduce.matches) {
    var initDrumWord = function (drumWord, isFooter) {
      var COPIES = 3;      /* the reel is the same letter repeated: one glyph = one click */
      var letters = drumWord.textContent.replace(/\s+/g, "").split("");
      var drums = [];      /* the wheels, in reading order */

      drumWord.textContent = "";
      letters.forEach(function (ch) {
        var drum = document.createElement("span");
        drum.className = "drum";
        /* invisible twin: gives the wheel its width and its baseline, so the
           wordmark keeps the very metrics it had as plain text */
        var ghost = document.createElement("span");
        ghost.className = "drum__ghost";
        ghost.textContent = ch;
        var reel = document.createElement("span");
        reel.className = "drum__reel";
        for (var c = 0; c < COPIES; c++) {
          var glyph = document.createElement("span");
          glyph.className = "drum__glyph";
          glyph.textContent = ch;
          reel.appendChild(glyph);
        }
        drum.appendChild(ghost);
        drum.appendChild(reel);
        drumWord.appendChild(drum);
        drums.push(drum);
      });

      /* The wheels are driven **by scroll position**, not by a timer: every
         DRUM_PX_PER_LETTER of downward travel arms the next wheel (К first →
         Т last), and scrolling back up rolls them home in reverse. So a small
         nudge only arms the first letter — the rest wait for the scroll to
         carry them in. The armed wheel does not roll at once, though: each one
         is queued behind the previous roll with a chained transition delay, so
         the letters click over one after another in a tight, mechanical wave.
         The next wheel starts DRUM_OVERLAP_MS before the one before it lands —
         with a roll of DRUM_ROLL_MS the letters are only DRUM_ROLL_MS −
         DRUM_OVERLAP_MS apart, so the cascade flows into itself instead of
         pausing between clicks. A "clicked" wheel lands one glyph down on an
         identical copy, so it reads exactly like a resting one. DRUM_ROLL_MS
         must match the `.drum__reel` transition in the stylesheet. */
      var DRUM_PX_PER_LETTER = 64;
      var DRUM_ROLL_MS = 480;  /* one roll — long enough that each click reads */
      var DRUM_OVERLAP_MS = 240; /* the next letter starts this long before the previous lands */
      /* Hero word arms from where the page sat when the script ran (the top);
         the footer word is pinned behind the page until the very end, so it
         arms over the final screenful and lands fully clicked at the bottom. */
      var heroAnchor = window.scrollY; /* the hero word arms from where the page sat */
      var mainEl = document.querySelector("main");
      var footEl = document.querySelector(".footer");
      /* How many wheels should be rolled down right now. The hero word counts
         scroll distance from the top; the footer word follows its own reveal —
         the fixed footer is uncovered from behind `main`, so its progress is
         the exposed slice over the footer's height (0 → 1). Reading live rects
         keeps it correct no matter how the document height settles. */
      var drumWant = function () {
        if (!isFooter) {
          return Math.floor((window.scrollY - heroAnchor) / DRUM_PX_PER_LETTER);
        }
        if (!mainEl || !footEl) return 0;
        var fh = footEl.getBoundingClientRect().height || 1;
        var exposed = window.innerHeight - mainEl.getBoundingClientRect().bottom;
        return Math.round(Math.max(0, Math.min(1, exposed / fh)) * letters.length);
      };
      var drumTicked = 0;              /* how many wheels are currently rolled down */
      var drumChainEnd = 0;            /* when the roll playing right now is due to finish */
      var drumDir = 0;                 /* +1 rolling down, -1 rolling back home */

      var drumNow = function () { return (window.performance || Date).now(); };

      /* Roll one wheel, queued behind whatever is still rolling: a change of
         direction starts at once, otherwise this roll waits out all but the
         last DRUM_OVERLAP_MS of the previous one — so the next letter picks up
         just before the last finishes and the click cascade overlaps. */
      var drumRoll = function (index, tick) {
        var now = drumNow();
        var dir = tick ? 1 : -1;
        if (dir !== drumDir) { drumDir = dir; drumChainEnd = now; }
        var delay = Math.max(0, drumChainEnd - now);
        var wheel = drums[index];
        /* The transition lives on `.drum__reel`, not on the wheel, so the delay
           must be handed down as a custom property the reel reads. */
        wheel.style.setProperty("--drum-delay", delay + "ms");
        wheel.classList.toggle("is-ticked", tick);
        drumChainEnd = now + delay + DRUM_ROLL_MS - DRUM_OVERLAP_MS;
      };

      var drumSync = function () {
        var want = drumWant();
        want = Math.max(0, Math.min(letters.length, want));
        while (drumTicked < want) {
          drumRoll(drumTicked, true);
          drumTicked++;
        }
        while (drumTicked > want) {
          drumTicked--;
          drumRoll(drumTicked, false);
        }
      };
      drumSync();
      window.addEventListener("scroll", drumSync, { passive: true });
      window.addEventListener("resize", drumSync);
      /* The footer's height (and so the slice it is uncovered over) settles
         only after the webfont and the last layout pass — re-check once it does. */
      window.addEventListener("load", drumSync);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(drumSync);
    };

    var footerEl = document.querySelector(".footer");
    drumWords.forEach(function (wordEl) {
      initDrumWord(wordEl, !!(footerEl && footerEl.contains(wordEl)));
    });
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
        clone.classList.add("rail__clone");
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

  /* ---------- Footer reveal ----------
     The footer is fixed behind the page (see the stylesheet); reserve its exact
     height as body padding so the document ends the moment the footer is fully
     revealed, and keep that in step with resize / webfont swap / content
     reflow. `position: fixed` is only switched on once this class is added, so
     a script-less page keeps the footer in normal flow. */
  var footer = document.querySelector(".footer");
  if (footer) {
    document.documentElement.classList.add("footer-reveal");
    var setFooterHeight = function () {
      document.documentElement.style.setProperty("--footer-h", footer.offsetHeight + "px");
    };
    setFooterHeight();
    window.addEventListener("resize", setFooterHeight);
    window.addEventListener("load", setFooterHeight);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setFooterHeight);
    if (window.ResizeObserver) new ResizeObserver(setFooterHeight).observe(footer);
    /* Keyboard focus can land on a footer link while it is still tucked behind
       the page (a fixed element is always "in view", so the browser will not
       scroll it into sight). Bring the footer fully out when that happens. */
    var main = document.querySelector("main");
    if (main) {
      footer.addEventListener("focusin", function () {
        if (main.getBoundingClientRect().bottom > footer.getBoundingClientRect().top + 1) {
          window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
        }
      });
    }
  }

  /* ---------- How-it-works card: step list ↔ description ----------
     In the design the step list (five rows) and the description share one top
     edge. That edge sits 60px below the card's top (Figma `Frame 01`: the list
     and the description both start at y=60 in a 300px card), NOT centred on the
     256px illustration — centring it read too low. The grid cell already starts
     at the card's top padding, so we only add the remainder. Applied on desktop
     only via `--how-indent` (see the stylesheet); without JS it stays 0. */
  var howCard = document.querySelector(".card--how");
  if (howCard) {
    var howList = howCard.querySelector(".card__list--steps");
    var howMedia = howCard.querySelector(".card__media--how");
    var setHowIndent = function () {
      if (!howList || !howMedia) return;
      var padTop = parseFloat(getComputedStyle(howCard).paddingTop) || 0;
      var indent = Math.max(0, Math.round(60 - padTop));
      howCard.style.setProperty("--how-indent", indent + "px");
    };
    setHowIndent();
    window.addEventListener("resize", setHowIndent);
    window.addEventListener("load", setHowIndent);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setHowIndent);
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

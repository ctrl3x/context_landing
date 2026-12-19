/* ============================================================
   КОНТЕКСТ — landing interactions
   - Advantage / "how it works" tab switchers
   - Contact form (demo submit)
   All progressive: the first tab's content is already in the HTML.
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
    if (!items) return;

    var buttons = Array.prototype.slice.call(root.querySelectorAll(".tab"));
    var media = root.querySelector("[data-media]");
    var text = root.querySelector("[data-text]");
    var isSteps = key === "how";

    function activate(index) {
      var item = items[index];
      if (!item) return;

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

    buttons.forEach(function (btn, i) {
      btn.addEventListener("click", function () { activate(i); });
      btn.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % buttons.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + buttons.length) % buttons.length;
        if (next !== null) {
          e.preventDefault();
          buttons[next].focus();
          activate(next);
        }
      });
    });

    activate(0);
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-tabs]"), setupTabs);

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

/* Scene: September 5 — Study Date in Cafe ("Матча и конспекты") */
(function () {
  const PAIRS = [
    { id: "matcha",  icon: "🍵", label: "Матча" },
    { id: "mac",     icon: "💻", label: "Макбук" },
    { id: "ipad",    icon: "📱", label: "iPad" },
    { id: "kuromi",  icon: "🎀", label: "Куроми" },
    { id: "notes",   icon: "📝", label: "Конспект" },
    { id: "love",    icon: "❤️", label: "Мы" }
  ];

  let ovEl = null;
  let cards = [];
  let flipped = [];
  let matched = {};
  let moves = 0;
  let busy = false;
  let t = 0;

  function cleanupUI() {
    if (ovEl && ovEl.parentNode) ovEl.remove();
    ovEl = null;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  Game.registerScene({
    id: "study_date",
    order: 11,
    dateLabel: "5 сентября",
    title: "Матча и конспекты 🍵",
    bg: "study",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_beige", x: 68, y: 274, facing: "right" },
      { who: "amerlana", hair: "honey", outfit: "black_top_brown_pants", x: 112, y: 274, facing: "left" }
    ],
    intro: [
      { speaker: "Амерлана", text: "Учёба учёбой, а две айс-матчи и блокнот Куроми — обязательно! 🍵" },
      { speaker: "Эмир", text: "Давай найдём все пары на нашем столике!" }
    ],
    minigame: {
      hint: "Открывай карточки по две и найди все 6 пар!",
      done: false,
      init(G) {
        cleanupUI();
        const mg = this;
        const deck = [];
        PAIRS.forEach((p) => { deck.push(Object.assign({}, p)); deck.push(Object.assign({}, p)); });
        cards = shuffle(deck);
        flipped = [];
        matched = {};
        moves = 0;
        busy = false;
        t = 0;

        ovEl = G.ui.el("div", { className: "memory-overlay" }, document.getElementById("ui-layer"));
        const statsEl = G.ui.el("div", { className: "memory-stats", text: "" }, ovEl);
        const gridEl = G.ui.el("div", { className: "memory-grid" }, ovEl);

        function render() {
          const foundPairs = Object.keys(matched).length;
          statsEl.textContent = `Найдено пар: ${foundPairs}/${PAIRS.length} · Ходов: ${moves}`;
          gridEl.innerHTML = "";
          cards.forEach((c, i) => {
            const isMatch = !!matched[c.id];
            const isOpen = isMatch || flipped.includes(i);
            const btn = G.ui.el("button", {
              type: "button",
              className: "mem-card" + (isMatch ? " matched" : (isOpen ? " open" : ""))
            }, gridEl);
            if (isOpen) {
              G.ui.el("span", { className: "mem-icon", text: c.icon }, btn);
              G.ui.el("span", { className: "mem-lbl", text: c.label }, btn);
            } else {
              G.ui.el("span", { className: "mem-q", text: "♥" }, btn);
            }
            btn.disabled = isMatch;
            btn.addEventListener("click", () => {
              if (busy || isMatch || flipped.includes(i) || mg.done) return;
              flipped.push(i);
              G.audio.sfx("tap");
              if (flipped.length === 2) {
                moves++;
                const [a, b] = flipped;
                if (cards[a].id === cards[b].id) {
                  matched[cards[a].id] = true;
                  flipped = [];
                  G.audio.sfx("sparkle");
                  G.fx.hearts(G.W / 2, 160, 8);
                  if (Object.keys(matched).length >= PAIRS.length) {
                    render();
                    busy = true;
                    setTimeout(() => {
                      cleanupUI();
                      G.ui.toast("Весь столик собран! 🍵", true);
                      mg.done = true;
                    }, 520);
                    return;
                  }
                } else {
                  busy = true;
                  render();
                  setTimeout(() => {
                    flipped = [];
                    busy = false;
                    if (!mg.done && ovEl) render();
                  }, 620);
                  return;
                }
              }
              render();
            });
          });
        }

        // Brief 0.6s peek button for cozy play
        const peekBtn = G.ui.el("button", {
          type: "button",
          className: "px-btn small dark",
          text: "Подсмотреть 👁",
          style: "min-height:34px;font-size:12px;",
          onClick: () => {
            if (busy || mg.done) return;
            busy = true;
            G.audio.sfx("tap");
            flipped = cards.map((_, idx) => idx);
            render();
            setTimeout(() => {
              flipped = [];
              busy = false;
              if (!mg.done && ovEl) render();
            }, 900);
          }
        }, ovEl);
        peekBtn.setAttribute("aria-label", "Подсмотреть карточки");

        render();
      },
      update(dt) {
        if (this.done) { cleanupUI(); return; }
        t += dt;
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "study", "#2c221d", "#1e1714");
        ctx.fillStyle = "rgba(17, 15, 28, 0.56)";
        ctx.fillRect(0, 0, G.W, G.H);
        const f = Math.floor(t * 2);
        G.Sprites.drawChar(ctx, "emir", 54, 304, { hair: "dark", outfit: "tee_beige", pose: "idle", frame: f, facing: "right" });
        G.Sprites.drawChar(ctx, "amerlana", 126, 304, { hair: "honey", outfit: "black_top_brown_pants", pose: "idle", frame: f, facing: "left" });
      }
    },
    outro(G, next) {
      cleanupUI();
      next();
    },
    photos: [
      { src: "assets/photos/IMG_8527.jpg", caption: "5 сентября — лекции, блокнот Куроми и две айс-матчи 🍵" }
    ],
    caption: "5 сентября — уютный столик, конспекты и две айс-матчи на двоих"
  });
})();

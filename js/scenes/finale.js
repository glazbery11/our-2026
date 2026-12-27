/* Scene 11: December — New Year Finale */
(function () {
  const MESSAGE = "Спасибо за этот год. Увидимся в следующем, и после него, и так до конца жизни. Ты — лучшее, что произошло со мной в этом году.";
  const SIGNATURE = "— Эмир";

  let step = "walk"; // walk | hug | polaroid | card
  let emirX = -12;
  let amerX = 192;
  let t = 0;
  let hugTimer = 0;
  let typeTimer = null;
  let cardShown = false;

  function clearTypeTimer() {
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
  }

  function showGreetingCard(G) {
    if (cardShown) return;
    cardShown = true;
    step = "card";
    G.fx.fireworks(true);
    G.fx.confetti(34);
    G.audio.sfx("sparkle");

    const uiLayer = document.getElementById("ui-layer");
    if (!uiLayer) return;

    const wrap = G.ui.el("div", {
      style: "position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:34px 12px 14px;pointer-events:none;z-index:35;"
    }, uiLayer);

    const card = G.ui.el("div", {
      style: "width:100%;max-width:320px;background:rgba(27,31,59,0.95);border:2px solid #f4f0e8;box-shadow:4px 4px 0 #0b0d1b;padding:14px 12px 12px;text-align:center;color:#f4f0e8;pointer-events:auto;"
    }, wrap);

    const badge = G.ui.el("div", {
      className: "scene-date",
      text: "Декабрь · 2026",
      style: "margin-bottom:10px;"
    }, card);
    badge.style.background = "#b83b4a";

    const msgEl = G.ui.el("div", {
      text: "",
      style: "font-size:16.5px;line-height:1.35;min-height:84px;color:#f4f0e8;text-shadow:1px 1px 0 #0b0d1b;text-align:center;"
    }, card);

    const sigEl = G.ui.el("div", {
      text: SIGNATURE,
      style: "margin-top:8px;font-size:16px;font-weight:700;color:#f29bb5;opacity:0;transition:opacity 0.5s ease;"
    }, card);

    const goldEl = G.ui.el("div", {
      text: "С Новым 2027 годом! 🎆",
      style: "margin-top:10px;font-size:19px;font-weight:700;color:#ffcf6b;text-shadow:2px 2px 0 #0b0d1b;opacity:0;transition:opacity 0.6s ease;"
    }, card);

    const btns = G.ui.el("div", {
      style: "margin-top:14px;display:flex;flex-direction:column;gap:8px;width:100%;opacity:0;pointer-events:none;transition:opacity 0.5s ease;"
    }, card);

    G.ui.el("button", {
      className: "px-btn",
      type: "button",
      text: "Наши воспоминания 📸",
      style: "width:100%;min-height:46px;font-size:16px;",
      onClick: (e) => {
        e.stopPropagation();
        G.audio.sfx("tap");
        G.ui.showGallery();
      }
    }, btns);

    G.ui.el("button", {
      className: "px-btn pink",
      type: "button",
      text: "Сыграть снова ↺",
      style: "width:100%;min-height:44px;font-size:16px;",
      onClick: (e) => {
        e.stopPropagation();
        G.audio.sfx("tap");
        clearTypeTimer();
        G.goScene("title");
      }
    }, btns);

    let idx = 0;
    let finished = false;

    function finishTyping() {
      if (finished) return;
      finished = true;
      clearTypeTimer();
      msgEl.textContent = MESSAGE;
      sigEl.style.opacity = "1";
      goldEl.style.opacity = "1";
      btns.style.opacity = "1";
      btns.style.pointerEvents = "auto";
      G.fx.hearts(90, 224, 14);
    }

    card.addEventListener("click", () => {
      if (!finished) {
        G.audio.sfx("tap");
        finishTyping();
      }
    });

    clearTypeTimer();
    typeTimer = setInterval(() => {
      idx++;
      msgEl.textContent = MESSAGE.slice(0, idx);
      if (idx % 3 === 0) {
        G.audio.playTone(620 + (idx % 5) * 35, 0.025, "triangle", 0.015);
      }
      if (idx >= MESSAGE.length) {
        finishTyping();
      }
    }, 42);
  }

  Game.registerScene({
    id: "finale",
    order: 11,
    dateLabel: "Декабрь",
    title: "Новый год ❄️",
    bg: "newyear",
    photos: [
      { src: "assets/photos/IMG_0010.jpg", caption: "А + Э — наш 2026" }
    ],
    run(G) {
      clearTypeTimer();
      step = "walk";
      emirX = -12;
      amerX = 192;
      t = 0;
      hugTimer = 0;
      cardShown = false;
      G.fx.snow(true);
      G.fx.fireworks(false);
    },
    update(dt, G) {
      t += dt;

      if (step === "walk") {
        const speed = 34;
        emirX = Math.min(79, emirX + speed * dt);
        amerX = Math.max(101, amerX - speed * dt);
        if (emirX >= 79 && amerX <= 101) {
          step = "hug";
          hugTimer = 1.9;
          G.audio.sfx("success");
          G.fx.hearts(90, 228, 26);
          G.fx.hearts(90, 186, 12);
          G.fx.flash(0.35);
        }
      } else if (step === "hug") {
        hugTimer -= dt;
        if (hugTimer <= 0) {
          step = "polaroid";
          G.ui.showPolaroids(
            [{ src: "assets/photos/IMG_0010.jpg", caption: "А + Э" }],
            "",
            () => { showGreetingCard(G); },
            { buttonText: "Открыть поздравление 🎆" }
          );
        }
      }
    },
    draw(ctx, G) {
      G.assets.drawBg(ctx, "newyear", "#111428", "#1b1f3b");

      // Soft warm ground glow near center
      ctx.fillStyle = "rgba(255,207,107,0.08)";
      ctx.fillRect(46, 258, 88, 16);

      if (step === "walk") {
        const f = Math.floor(t * 6) % 2;
        G.Sprites.drawChar(ctx, "emir", emirX, 268, {
          hair: "dark",
          outfit: "winter",
          pose: "walk",
          frame: f,
          facing: "right"
        });
        G.Sprites.drawChar(ctx, "amerlana", amerX, 268, {
          hair: "pinkpurple",
          outfit: "winter",
          pose: "walk",
          frame: f,
          facing: "left"
        });
      } else {
        const f = Math.floor(t * 2) % 2;
        G.Sprites.drawPair(ctx, "hug", 90, 268, {
          hair: "pinkpurple",
          emirOutfit: "winter",
          amerOutfit: "winter",
          frame: f
        });
      }
    }
  });
})();

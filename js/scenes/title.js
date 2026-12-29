/* Title screen — live counter, continue/chapters, tappable cast & sky easter egg */
(function () {
  let skyTaps = 0;
  let easterTriggered = false;
  let castBounce = { emir: 0, amerlana: 0 };
  let bubbleIdx = 0;
  const TITLE_BUBBLES = [
    "С Новым 2027! ❄️",
    "Мой 2026 — это ты ❤️",
    "Готова играть? ✨",
    "А + Э навсегда 💕"
  ];

  function pluralDays(n) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return "день";
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "дня";
    return "дней";
  }

  function daysTogether() {
    const start = new Date(2026, 2, 29); // March 29, 2026
    const now = new Date();
    const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const nowUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(1, Math.floor((nowUtc - startUtc) / 86400000));
  }

  Game.registerScene({
    id: "title",
    order: 0,
    bg: "title",
    cast: [
      { who: "emir", hair: "dark", outfit: "winter", x: 74, y: 266, facing: "right" },
      { who: "amerlana", hair: "pinkpurple", outfit: "winter", x: 106, y: 266, facing: "left" }
    ],
    run(G, next) {
      skyTaps = 0;
      easterTriggered = false;
      castBounce = { emir: 0, amerlana: 0 };
      G.fx.snow(true);
      G.ui.clear();

      const wrap = G.ui.el("div", { className: "title-screen" }, document.getElementById("ui-layer"));
      const top = G.ui.el("div", {}, wrap);
      G.ui.el("div", { className: "title-badge", text: "НОВОГОДНИЙ ПОДАРОК" }, top);
      G.ui.el("h1", { className: "title-main", text: "Амерлана & Эмир" }, top);
      G.ui.el("div", { className: "title-sub", text: "Наш 2026" }, top);

      const d = daysTogether();
      G.ui.el("div", {
        className: "title-days",
        text: `Вместе с 29 марта · ${d} ${pluralDays(d)} ❤️`
      }, top);

      const footer = G.ui.el("div", { className: "title-footer" }, wrap);
      const maxIdx = G.save ? G.save.getMaxIndex() : 1;
      const order = G.getSceneOrder ? G.getSceneOrder() : [];
      const hasProgress = maxIdx > 1 && order.length > 2;

      if (hasProgress) {
        const resumeId = order[Math.min(maxIdx, order.length - 1)];
        G.ui.el("button", {
          className: "px-btn",
          type: "button",
          text: "Продолжить ▶",
          onClick: () => {
            G.audio.unlock();
            G.audio.sfx("success");
            G.audio.playSong();
            G.goScene(resumeId);
          }
        }, footer);

        const subRow = G.ui.el("div", { className: "title-sub-actions" }, footer);
        G.ui.el("button", {
          className: "px-btn small pink",
          type: "button",
          text: "Сначала ❄️",
          onClick: () => {
            G.audio.unlock();
            G.audio.sfx("success");
            G.audio.playSong();
            next();
          }
        }, subRow);
        G.ui.el("button", {
          className: "px-btn small dark",
          type: "button",
          text: "Главы 📖",
          onClick: () => {
            G.audio.unlock();
            G.audio.sfx("tap");
            G.ui.showChapters();
          }
        }, subRow);
      } else {
        G.ui.el("button", {
          className: "px-btn",
          type: "button",
          text: "Начать ❄️",
          onClick: () => {
            G.audio.unlock();
            G.audio.sfx("success");
            G.audio.playSong();
            next();
          }
        }, footer);
      }

      G.ui.el("div", { className: "title-hint", text: "Включи звук для атмосферы 🎵" }, footer);
    },
    update(dt, G) {
      ["emir", "amerlana"].forEach((k) => {
        if (castBounce[k] > 0) {
          castBounce[k] = Math.max(0, castBounce[k] - dt);
        }
      });

      const tap = G.input.tap;
      if (!tap) return;

      // Check tap on Emir or Amerlana
      const cast = G.util.getCast();
      for (const ch of cast) {
        const cy = ch.y || 266;
        if (tap.x >= ch.x - 14 && tap.x <= ch.x + 14 && tap.y >= cy - 44 && tap.y <= cy + 4) {
          castBounce[ch.who] = 0.55;
          G.audio.sfx("sparkle");
          G.fx.hearts(ch.x, cy - 36, 7);
          G.fx.bubble(ch.x, cy - 42, TITLE_BUBBLES[bubbleIdx % TITLE_BUBBLES.length], 1400);
          bubbleIdx++;
          return;
        }
      }

      // Secret easter egg: 5 taps on the night sky
      if (tap.y < 140) {
        skyTaps++;
        G.fx.burst(tap.x, tap.y, skyTaps >= 5 ? "#f29bb5" : "#ffcf6b", 6);
        G.audio.playTone(620 + skyTaps * 65, 0.05, "sine", 0.03);
        if (skyTaps >= 5 && !easterTriggered) {
          easterTriggered = true;
          G.fx.heartFirework(90, 92);
          setTimeout(() => G.fx.heartFirework(52, 118), 260);
          setTimeout(() => G.fx.heartFirework(128, 112), 480);
          G.fx.confetti(32);
          G.audio.sfx("success");
          if (G.achieve) G.achieve("sky");
          G.ui.toast("Секрет найден! А + Э ❤️", true);
        } else if (skyTaps > 5) {
          G.fx.heartFirework(tap.x, Math.max(55, Math.min(130, tap.y)));
        }
      }
    },
    draw(ctx, G) {
      G.assets.drawBg(ctx, "title", "#111632", "#1f2447");
      // Twinkling garland strip along top
      const cols = ["#ffcf6b", "#f29bb5", "#69c98c", "#7fb8ff"];
      for (let i = 0; i < 12; i++) {
        const gx = 8 + i * 15;
        const gy = 14 + Math.round(Math.sin(i * 0.7) * 3);
        ctx.fillStyle = "rgba(244,240,232,0.4)";
        ctx.fillRect(gx - 7, 13, 15, 1);
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect(gx, gy, 3, 4);
      }

      const cast = G.util.getCast().map((ch) => ({
        who: ch.who,
        hair: ch.hair,
        outfit: ch.outfit,
        x: ch.x,
        y: ch.y,
        facing: ch.facing,
        pose: castBounce[ch.who] > 0 ? "happy" : (ch.pose || "idle")
      }));
      G.util.drawCast(ctx, cast);
    }
  });
})();

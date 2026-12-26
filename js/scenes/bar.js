/* Scene 3: May — Underground bar hidden-object minigame */
(function () {
  // 6 carefully placed cozy items on bar.png (180x320)
  // All within x:[18..162], y:[52..245], well below top hint banner and above cast (y=268)
  const ITEM_DEFS = [
    { id: "vinyl",      label: "Винил",    x: 50,  y: 108, w: 14, h: 14 },
    { id: "headphones", label: "Наушники", x: 64,  y: 150, w: 14, h: 13 },
    { id: "cassette",   label: "Кассета",  x: 58,  y: 192, w: 16, h: 11 },
    { id: "heart",      label: "Сердечко", x: 106, y: 122, w: 12, h: 10 },
    { id: "candle",     label: "Свеча",    x: 22,  y: 152, w: 10, h: 15 },
    { id: "glasses",    label: "Бокалы",   x: 154, y: 152, w: 16, h: 14 }
  ];

  const HIT_HALF = 14; // 28x28 forgiving hitbox (>= 24px)

  let items = [];
  let foundCount = 0;
  let misses = 0;
  let elapsed = 0;
  let autoHelp = false;
  let popups = [];
  let ripples = [];
  let trayEl = null;
  let countEl = null;
  let chipEls = {};
  let happyTimer = 0;

  function px(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawItem(ctx, id, cx, cy, t) {
    const x = Math.round(cx);
    const y = Math.round(cy);

    if (id === "vinyl") {
      // 14x14 vinyl record with red/gold label
      px(ctx, x - 5, y - 7, 10, 14, "#0b0d1b");
      px(ctx, x - 7, y - 5, 14, 10, "#0b0d1b");
      px(ctx, x - 6, y - 4, 12, 8, "#1e1f26");
      px(ctx, x - 4, y - 6, 8, 12, "#1e1f26");
      // Subtle groove highlights
      px(ctx, x - 4, y - 4, 2, 1, "#4a4d5c");
      px(ctx, x + 2, y + 3, 2, 1, "#4a4d5c");
      px(ctx, x - 5, y - 2, 1, 2, "#3a3d4a");
      px(ctx, x + 4, y, 1, 2, "#3a3d4a");
      // Label
      px(ctx, x - 2, y - 2, 4, 4, "#b83b4a");
      px(ctx, x - 1, y - 1, 2, 2, "#ffcf6b");
      px(ctx, x, y, 1, 1, "#0b0d1b");
    } else if (id === "cassette") {
      // 16x11 retro cassette tape
      px(ctx, x - 8, y - 5, 16, 11, "#0b0d1b");
      px(ctx, x - 7, y - 4, 14, 9, "#36394c");
      // Label strip
      px(ctx, x - 6, y - 3, 12, 4, "#f4f0e8");
      px(ctx, x - 6, y - 3, 12, 1, "#f29bb5");
      // Reels window
      px(ctx, x - 5, y, 10, 3, "#1b1f3b");
      px(ctx, x - 4, y, 2, 2, "#ffcf6b");
      px(ctx, x + 2, y, 2, 2, "#ffcf6b");
      // Bottom holes
      px(ctx, x - 5, y + 3, 2, 2, "#141624");
      px(ctx, x + 3, y + 3, 2, 2, "#141624");
    } else if (id === "candle") {
      // 10x15 cozy candle with flickering flame
      const fl = Math.floor(t * 7) % 2;
      // Soft halo
      ctx.fillStyle = "rgba(255,207,107," + (fl ? "0.24" : "0.16") + ")";
      ctx.fillRect(x - 6, y - 9, 12, 12);
      // Flame
      px(ctx, x - 1, y - 7 - fl, 2, 3 + fl, "#ff8c42");
      px(ctx, x - 1, y - 5, 2, 2, "#ffcf6b");
      px(ctx, x, y - 5, 1, 1, "#fff6d6");
      // Wick
      px(ctx, x, y - 2, 1, 2, "#1e1a18");
      // Wax body
      px(ctx, x - 3, y - 1, 6, 8, "#0b0d1b");
      px(ctx, x - 2, y, 4, 6, "#f4f0e8");
      px(ctx, x + 1, y, 1, 6, "#d9cfc0");
      px(ctx, x - 2, y, 2, 2, "#fff8eb");
      // Holder dish
      px(ctx, x - 4, y + 6, 8, 2, "#0b0d1b");
      px(ctx, x - 3, y + 6, 6, 1, "#ffcf6b");
    } else if (id === "glasses") {
      // 16x14 pair of clinking cocktail/wine glasses
      // Sparkle between rims
      if (Math.floor(t * 3) % 2 === 0) {
        px(ctx, x, y - 6, 1, 2, "#fff6d6");
        px(ctx, x - 1, y - 5, 3, 1, "#ffcf6b");
      }
      // Left glass
      px(ctx, x - 7, y - 4, 6, 6, "#0b0d1b");
      px(ctx, x - 6, y - 3, 4, 4, "#e6eff5");
      px(ctx, x - 6, y - 1, 4, 2, "#f29bb5");
      px(ctx, x - 5, y - 2, 1, 1, "#fff8f8");
      px(ctx, x - 5, y + 2, 2, 4, "#c9d4de");
      px(ctx, x - 6, y + 6, 4, 1, "#f4f0e8");
      // Right glass
      px(ctx, x + 1, y - 4, 6, 6, "#0b0d1b");
      px(ctx, x + 2, y - 3, 4, 4, "#e6eff5");
      px(ctx, x + 2, y - 1, 4, 2, "#ffcf6b");
      px(ctx, x + 3, y - 2, 1, 1, "#fff8e6");
      px(ctx, x + 3, y + 2, 2, 4, "#c9d4de");
      px(ctx, x + 2, y + 6, 4, 1, "#f4f0e8");
    } else if (id === "heart") {
      // 12x10 glowing pixel heart
      px(ctx, x - 5, y - 4, 10, 6, "#0b0d1b");
      px(ctx, x - 4, y - 5, 3, 2, "#0b0d1b");
      px(ctx, x + 1, y - 5, 3, 2, "#0b0d1b");
      px(ctx, x - 3, y + 2, 6, 2, "#0b0d1b");
      px(ctx, x - 1, y + 4, 2, 1, "#0b0d1b");
      // Fill
      px(ctx, x - 4, y - 4, 3, 2, "#e85d7e");
      px(ctx, x + 1, y - 4, 3, 2, "#e85d7e");
      px(ctx, x - 4, y - 2, 8, 3, "#f29bb5");
      px(ctx, x - 3, y + 1, 6, 1, "#e85d7e");
      px(ctx, x - 2, y + 2, 4, 1, "#e85d7e");
      px(ctx, x - 1, y + 3, 2, 1, "#b83b4a");
      // Highlight
      px(ctx, x - 3, y - 3, 1, 1, "#fff0f5");
    } else if (id === "headphones") {
      // 14x13 over-ear headphones
      px(ctx, x - 5, y - 6, 10, 3, "#0b0d1b");
      px(ctx, x - 4, y - 5, 8, 1, "#a6adc8");
      px(ctx, x - 6, y - 4, 2, 5, "#0b0d1b");
      px(ctx, x + 4, y - 4, 2, 5, "#0b0d1b");
      px(ctx, x - 5, y - 3, 1, 3, "#a6adc8");
      px(ctx, x + 4, y - 3, 1, 3, "#a6adc8");
      // Left earcup
      px(ctx, x - 7, y, 4, 6, "#0b0d1b");
      px(ctx, x - 6, y + 1, 2, 4, "#f29bb5");
      px(ctx, x - 7, y + 1, 1, 4, "#4e5478");
      // Right earcup
      px(ctx, x + 3, y, 4, 6, "#0b0d1b");
      px(ctx, x + 4, y + 1, 2, 4, "#f29bb5");
      px(ctx, x + 6, y + 1, 1, 4, "#4e5478");
    }
  }

  function cleanupUI() {
    if (trayEl && trayEl.parentNode) {
      trayEl.remove();
    }
    trayEl = null;
    countEl = null;
    chipEls = {};
  }

  function buildTray(G) {
    cleanupUI();
    const uiLayer = document.getElementById("ui-layer");
    trayEl = G.ui.el("div", {}, uiLayer);
    Object.assign(trayEl.style, {
      position: "absolute",
      left: "8px",
      right: "8px",
      bottom: "8px",
      background: "rgba(17, 20, 40, 0.92)",
      border: "2px solid #f4f0e8",
      boxShadow: "3px 3px 0 #0b0d1b",
      padding: "5px 7px 6px",
      pointerEvents: "none",
      zIndex: "26"
    });

    const hdr = G.ui.el("div", {}, trayEl);
    Object.assign(hdr.style, {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: "4px"
    });
    const title = G.ui.el("span", { text: "Найди вайб:" }, hdr);
    Object.assign(title.style, {
      fontSize: "11px",
      fontWeight: "700",
      color: "#ffcf6b"
    });
    countEl = G.ui.el("span", { text: "0/6" }, hdr);
    Object.assign(countEl.style, {
      fontSize: "11px",
      fontWeight: "700",
      padding: "0 5px",
      background: "#1f2447",
      border: "1px solid #f4f0e8",
      color: "#f4f0e8"
    });

    const grid = G.ui.el("div", {}, trayEl);
    Object.assign(grid.style, {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "4px"
    });

    ITEM_DEFS.forEach((def) => {
      const chip = G.ui.el("div", {}, grid);
      Object.assign(chip.style, {
        display: "flex",
        alignItems: "center",
        gap: "3px",
        padding: "2px 4px",
        background: "rgba(31,36,71,0.9)",
        border: "1px solid rgba(244,240,232,0.4)",
        fontSize: "9.5px",
        fontWeight: "700",
        color: "#f4f0e8",
        lineHeight: "1"
      });

      const mini = G.ui.el("canvas", { width: "18", height: "16" }, chip);
      Object.assign(mini.style, {
        width: "16px",
        height: "14px",
        flexShrink: "0",
        imageRendering: "pixelated"
      });
      const mctx = mini.getContext("2d");
      mctx.imageSmoothingEnabled = false;
      drawItem(mctx, def.id, 9, 8, 0);

      const lbl = G.ui.el("span", { text: def.label }, chip);
      Object.assign(lbl.style, {
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis"
      });

      chipEls[def.id] = { chip, lbl };
    });
  }

  function updateTrayUI() {
    if (countEl) {
      countEl.textContent = foundCount + "/6";
      countEl.style.background = foundCount === 6 ? "#69c98c" : "#1f2447";
      countEl.style.color = foundCount === 6 ? "#0b0d1b" : "#f4f0e8";
    }
    items.forEach((it) => {
      const ref = chipEls[it.id];
      if (!ref) return;
      if (it.found) {
        ref.chip.style.borderColor = "#69c98c";
        ref.chip.style.background = "rgba(105,201,140,0.22)";
        ref.chip.style.opacity = "0.78";
        ref.lbl.style.textDecoration = "line-through";
        ref.lbl.style.color = "#69c98c";
      } else if (autoHelp) {
        ref.chip.style.borderColor = "#ffcf6b";
        ref.chip.style.background = "rgba(255,207,107,0.14)";
        ref.lbl.style.color = "#ffcf6b";
      }
    });
  }

  Game.registerScene({
    id: "bar",
    order: 3,
    dateLabel: "Май",
    title: "Подземный бар",
    bg: "bar",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_print", x: 68, y: 268, facing: "right" },
      { who: "amerlana", hair: "dark", outfit: "black_top_brown_pants", x: 112, y: 268, facing: "left" }
    ],
    intro: [
      "Однажды мы просто спустились в подземный бар — повайбовать.",
      "Давай найдём 6 мелочей, которые создали тот самый вайб!"
    ],
    minigame: {
      hint: "Найди и нажми на 6 деталей бара (0/6)",
      done: false,
      init(G) {
        items = ITEM_DEFS.map((d) => Object.assign({}, d, { found: false }));
        foundCount = 0;
        misses = 0;
        elapsed = 0;
        autoHelp = false;
        popups = [];
        ripples = [];
        happyTimer = 0;
        buildTray(G);
        updateTrayUI();
      },
      update(dt, G) {
        if (this.done) return;
        elapsed += dt;
        if (happyTimer > 0) happyTimer = Math.max(0, happyTimer - dt);

        // Auto-help after 15s or 3 misses
        if (!autoHelp && (elapsed >= 15 || misses >= 3) && foundCount < items.length) {
          autoHelp = true;
          updateTrayUI();
          G.ui.toast("Подсветил, что осталось ✨", true);
        }

        // Handle tap on logical 180x320 canvas
        const tap = G.input.tap;
        if (tap) {
          let hit = null;
          let bestDist = Infinity;
          items.forEach((it) => {
            if (it.found) return;
            const dx = tap.x - it.x;
            const dy = tap.y - it.y;
            if (Math.abs(dx) <= HIT_HALF && Math.abs(dy) <= HIT_HALF) {
              const dist = dx * dx + dy * dy;
              if (dist < bestDist) {
                bestDist = dist;
                hit = it;
              }
            }
          });

          if (hit) {
            hit.found = true;
            foundCount++;
            happyTimer = 0.55;
            G.audio.sfx("sparkle");
            G.fx.hearts(hit.x, hit.y - 4, 7);
            G.fx.burst(hit.x, hit.y, "#ffcf6b", 10);
            popups.push({
              x: G.util.clamp(hit.x, 28, G.W - 28),
              y: hit.y - 10,
              text: hit.label + "!",
              life: 0.9
            });
            updateTrayUI();
            G.ui.hint("Найди и нажми на 6 деталей бара (" + foundCount + "/6)");

            if (foundCount >= items.length) {
              cleanupUI();
              this.done = true;
              return;
            }
          } else if (tap.y >= 46 && tap.y <= 262) {
            misses++;
            G.audio.sfx("tap");
            ripples.push({ x: tap.x, y: tap.y, life: 0.35 });
            if (misses >= 3 && !autoHelp) {
              autoHelp = true;
              updateTrayUI();
              G.ui.toast("Подсветил, что осталось ✨", true);
            }
          }
        }

        popups.forEach((p) => {
          p.life -= dt;
          p.y -= 14 * dt;
        });
        popups = popups.filter((p) => p.life > 0);

        ripples.forEach((r) => { r.life -= dt; });
        ripples = ripples.filter((r) => r.life > 0);
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "bar", "#1b1414", "#231917");

        // Warm hanging lamp shimmer near ceiling
        const glow = 0.05 + Math.sin(elapsed * 2.4) * 0.025;
        ctx.fillStyle = "rgba(255,207,107," + glow.toFixed(3) + ")";
        ctx.fillRect(0, 0, G.W, 110);

        // Draw unfound hidden items
        const pulseOn = Math.floor(elapsed * 3.5) % 2 === 0;
        items.forEach((it) => {
          if (it.found) return;

          // Golden pulsing hint frame when auto-help is active
          if (autoHelp) {
            const pad = 10;
            const a = 0.55 + Math.sin(elapsed * 5) * 0.4;
            ctx.fillStyle = "rgba(255,207,107," + (a * 0.18).toFixed(2) + ")";
            ctx.fillRect(it.x - pad, it.y - pad, pad * 2, pad * 2);

            ctx.fillStyle = "rgba(255,207,107," + a.toFixed(2) + ")";
            // Corner brackets (pixel retro frame)
            ctx.fillRect(it.x - pad, it.y - pad, 5, 1);
            ctx.fillRect(it.x - pad, it.y - pad, 1, 5);
            ctx.fillRect(it.x + pad - 5, it.y - pad, 5, 1);
            ctx.fillRect(it.x + pad - 1, it.y - pad, 1, 5);
            ctx.fillRect(it.x - pad, it.y + pad - 1, 5, 1);
            ctx.fillRect(it.x - pad, it.y + pad - 5, 1, 5);
            ctx.fillRect(it.x + pad - 5, it.y + pad - 1, 5, 1);
            ctx.fillRect(it.x + pad - 1, it.y + pad - 5, 1, 5);

            if (pulseOn) {
              px(ctx, it.x - pad - 1, it.y - pad - 1, 1, 1, "#fff6d6");
              px(ctx, it.x + pad, it.y + pad, 1, 1, "#fff6d6");
            }
          }

          drawItem(ctx, it.id, it.x, it.y, elapsed);
        });

        // Characters standing below in the bar (reacting happily on find)
        const pose = happyTimer > 0 ? "happy" : "idle";
        const frame = Math.floor(elapsed * 2);
        G.Sprites.drawChar(ctx, "emir", 68, 268, {
          hair: "dark", outfit: "tee_print", pose, frame, facing: "right"
        });
        G.Sprites.drawChar(ctx, "amerlana", 112, 268, {
          hair: "dark", outfit: "black_top_brown_pants", pose, frame, facing: "left"
        });

        // Gentle miss ripples
        ripples.forEach((r) => {
          const a = r.life / 0.35;
          ctx.fillStyle = "rgba(244,240,232," + (a * 0.65).toFixed(2) + ")";
          const rad = Math.round((1 - a) * 6);
          ctx.fillRect(Math.round(r.x) - rad, Math.round(r.y), 2, 2);
          ctx.fillRect(Math.round(r.x) + rad - 1, Math.round(r.y), 2, 2);
          ctx.fillRect(Math.round(r.x), Math.round(r.y) - rad, 2, 2);
          ctx.fillRect(Math.round(r.x), Math.round(r.y) + rad - 1, 2, 2);
        });

        // Floating item names on discovery
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        popups.forEach((p) => {
          const a = Math.min(1, p.life / 0.4);
          ctx.globalAlpha = a;
          ctx.fillStyle = "#0b0d1b";
          ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
          ctx.fillStyle = "#ffcf6b";
          ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
          ctx.globalAlpha = 1;
        });
      }
    },
    outro(G, next) {
      // Defensive cleanup in case minigame was skipped in debug mode
      cleanupUI();
      next();
    },
    photos: [
      { src: "assets/photos/IMG_6863.jpg", caption: "Подземный бар — май" },
      { src: "assets/photos/IMG_7907.jpg", caption: "Просто пошли повайбовать" }
    ],
    caption: "Тот самый подземный бар. Просто пошли повайбовать — а запомнили навсегда"
  });
})();

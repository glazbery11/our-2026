/* Scene 3: May — Underground bar "Bartender for a Night" (hold-to-pour cocktail mixer) */
(function () {
  const RECIPES = [
    {
      name: "Подземный вайб",
      speed: 0.36,
      drip: 0.008,
      tol: 0.07,
      garnish: "lime",
      layers: [
        { name: "Ягодный сироп", color: "#b83b4a", hi: "#e85d7e", target: 0.48 },
        { name: "Тоник и лайм",  color: "#69c98c", hi: "#a3e8bc", target: 0.86 }
      ]
    },
    {
      name: "Вечер в Алматы",
      speed: 0.45,
      drip: 0.015,
      tol: 0.055,
      garnish: "cherry",
      layers: [
        { name: "Гренадин",    color: "#c93b52", hi: "#f27488", target: 0.30 },
        { name: "Апельсин",    color: "#e8943a", hi: "#ffcf6b", target: 0.62 },
        { name: "Ночная мята", color: "#4a8bd1", hi: "#8cc4ff", target: 0.90 }
      ]
    },
    {
      name: "Для Амерланы",
      speed: 0.52,
      drip: 0.018,
      tol: 0.048,
      garnish: "umbrella",
      layers: [
        { name: "Малина",   color: "#c84c8c", hi: "#f29bb5", target: 0.28 },
        { name: "Персик",   color: "#f0a46c", hi: "#ffd4a3", target: 0.60 },
        { name: "Игристое", color: "#ffcf6b", hi: "#fff2b8", target: 0.90 }
      ]
    }
  ];

  // Glass geometry in logical 180x320 coords
  const GX = 68;
  const GY = 122;
  const GW = 44;
  const GH = 82;
  const LIQUID_BOT = GY + GH - 4; // 200
  const LIQUID_TOP = GY + 8;      // 130
  const LIQUID_H = LIQUID_BOT - LIQUID_TOP; // 70

  let recipeIdx = 0;
  let layerIdx = 0;
  let fill = 0;            // 0..1
  let baseFill = 0;        // locked level after previous layers
  let lockedLayers = [];   // [{from, to, color, hi}]
  let overpours = 0;       // on current layer
  let assist = false;
  let pouring = false;
  let wasPouring = false;
  let btnHeld = false;
  let tilt = 0;            // bottle tilt 0..1
  let pourSoundTimer = 0;
  let cocktailDoneTimer = 0;
  let resetLockTimer = 0;
  let bubbles = [];
  let splashes = [];
  let elapsed = 0;
  let happyTimer = 0;
  let controlsWrap = null;
  let headerEl = null;
  let headerTitleEl = null;
  let headerDotsEl = null;
  let pourBtn = null;
  let windowUpHandler = null;

  function px(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function currentRecipe() {
    return RECIPES[recipeIdx] || RECIPES[RECIPES.length - 1];
  }

  function currentLayer() {
    const r = currentRecipe();
    return r.layers[layerIdx] || r.layers[r.layers.length - 1];
  }

  function effectiveTol() {
    return assist ? 0.085 : currentRecipe().tol;
  }

  function effectiveSpeed() {
    const r = currentRecipe();
    return assist ? r.speed * 0.62 : r.speed;
  }

  function fillToY(f) {
    return LIQUID_BOT - Math.max(0, Math.min(1.12, f)) * LIQUID_H;
  }

  function cleanupUI() {
    if (windowUpHandler) {
      window.removeEventListener("pointerup", windowUpHandler);
      window.removeEventListener("pointercancel", windowUpHandler);
      windowUpHandler = null;
    }
    if (controlsWrap && controlsWrap.parentNode) controlsWrap.remove();
    if (headerEl && headerEl.parentNode) headerEl.remove();
    controlsWrap = null;
    headerEl = null;
    headerTitleEl = null;
    headerDotsEl = null;
    pourBtn = null;
    btnHeld = false;
    pouring = false;
    wasPouring = false;
  }

  function updateHeader() {
    if (!headerTitleEl || !headerDotsEl) return;
    const r = currentRecipe();
    const l = currentLayer();
    if (cocktailDoneTimer > 0) {
      headerTitleEl.textContent = `«${r.name}» готов! 🍸`;
    } else {
      headerTitleEl.textContent = `${recipeIdx + 1}/3 · ${l.name}`;
    }
    headerDotsEl.innerHTML = "";
    RECIPES.forEach((_, i) => {
      const d = document.createElement("span");
      d.style.display = "inline-block";
      d.style.width = "10px";
      d.style.height = "10px";
      d.style.border = "1px solid #0b0d1b";
      d.style.background = (i < recipeIdx || (i === recipeIdx && cocktailDoneTimer > 0))
        ? "#69c98c"
        : (i === recipeIdx ? "#ffcf6b" : "#3a3f63");
      headerDotsEl.appendChild(d);
    });
  }

  function buildUI(G) {
    cleanupUI();
    const uiLayer = document.getElementById("ui-layer");

    // Compact recipe/layer header bar placed cleanly above the hold button
    headerEl = G.ui.el("div", {}, uiLayer);
    Object.assign(headerEl.style, {
      position: "absolute",
      bottom: "76px",
      left: "14px",
      right: "14px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "6px",
      padding: "5px 8px",
      background: "rgba(27, 31, 59, 0.92)",
      border: "2px solid #f4f0e8",
      boxShadow: "2px 2px 0 #0b0d1b",
      pointerEvents: "none",
      zIndex: "25"
    });
    headerTitleEl = G.ui.el("span", { text: "" }, headerEl);
    Object.assign(headerTitleEl.style, {
      fontSize: "12.5px",
      fontWeight: "700",
      color: "#ffcf6b",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis"
    });
    headerDotsEl = G.ui.el("div", {}, headerEl);
    Object.assign(headerDotsEl.style, {
      display: "flex",
      gap: "4px",
      flexShrink: "0"
    });

    // Large hold-to-pour button at bottom
    controlsWrap = G.ui.el("div", {}, uiLayer);
    Object.assign(controlsWrap.style, {
      position: "absolute",
      left: "14px",
      right: "14px",
      bottom: "14px",
      display: "flex",
      justifyContent: "center",
      pointerEvents: "none",
      zIndex: "32"
    });

    pourBtn = G.ui.el("button", {
      type: "button",
      className: "px-btn",
      text: "🍸 ДЕРЖИ, ЧТОБЫ НАЛИТЬ"
    }, controlsWrap);
    Object.assign(pourBtn.style, {
      width: "100%",
      minHeight: "52px",
      fontSize: "15px",
      touchAction: "none",
      pointerEvents: "auto"
    });

    const pressStart = (e) => {
      e.preventDefault();
      e.stopPropagation();
      btnHeld = true;
      G.audio.unlock();
      if (pourBtn) pourBtn.style.background = "#f29bb5";
    };
    const pressEnd = () => {
      btnHeld = false;
      if (pourBtn) pourBtn.style.background = "#ffcf6b";
    };

    pourBtn.addEventListener("pointerdown", pressStart);
    pourBtn.addEventListener("contextmenu", (e) => e.preventDefault());
    windowUpHandler = pressEnd;
    window.addEventListener("pointerup", windowUpHandler);
    window.addEventListener("pointercancel", windowUpHandler);

    updateHeader();
  }

  function spawnSplashes(color, count) {
    for (let i = 0; i < count; i++) {
      splashes.push({
        x: GX + 6 + Math.random() * (GW - 12),
        y: GY + 2,
        vx: (Math.random() - 0.5) * 68,
        vy: -24 - Math.random() * 44,
        life: 0.55 + Math.random() * 0.25,
        c: i % 2 === 0 ? color : "#fff6d6"
      });
    }
  }

  function triggerOverpour(G) {
    const l = currentLayer();
    spawnSplashes(l.hi, 16);
    G.fx.shake(0.28, 2.2);
    G.audio.sfx("fail");
    fill = baseFill;
    resetLockTimer = 0.42;
    btnHeld = false;
    pouring = false;
    wasPouring = false;
    if (pourBtn) pourBtn.style.background = "#ffcf6b";

    overpours++;
    if (overpours >= 3 && !assist) {
      assist = true;
      G.ui.toast("Лью помедленнее ✨", true);
    } else {
      G.ui.toast("Перелил! Слой заново 😅", false);
    }
  }

  function onRelease(G, mg) {
    if (cocktailDoneTimer > 0 || resetLockTimer > 0) return;
    if (fill <= baseFill + 0.015) return; // accidental tiny tap

    const r = currentRecipe();
    const l = currentLayer();
    const tol = effectiveTol();

    // Realistic final drip when releasing
    fill += r.drip;
    const diff = fill - l.target;

    if (Math.abs(diff) <= tol) {
      // Layer accepted!
      lockedLayers.push({ from: baseFill, to: fill, color: l.color, hi: l.hi });
      baseFill = fill;
      overpours = 0;
      assist = false;

      const isPerfect = Math.abs(diff) <= tol * 0.5;
      G.audio.sfx("sparkle");
      G.fx.burst(90, fillToY(fill), l.hi, isPerfect ? 14 : 9);

      if (layerIdx + 1 < r.layers.length) {
        layerIdx++;
        G.ui.toast(isPerfect ? "Идеально! ✨" : "Ровно! 🍸", true);
        updateHeader();
      } else {
        // Cocktail complete!
        happyTimer = 1.05;
        cocktailDoneTimer = 1.15;
        G.audio.sfx("success");
        G.fx.hearts(90, GY - 4, 16);
        G.ui.toast(recipeIdx + 1 === RECIPES.length ? "Все коктейли готовы! 🥂" : `«${r.name}» готов! 🍸`, true);
        updateHeader();
      }
    } else if (diff < -tol) {
      // Underpoured — keep current progress so player can top up
      G.audio.sfx("tap");
      G.ui.toast("Ещё чуть-чуть! 💧", false);
    } else {
      triggerOverpour(G);
    }
  }

  function drawBottle(ctx, layer, tiltAmt, isPouring) {
    const bx = 90 + Math.round(tiltAmt * 18);
    const by = 86 - Math.round(tiltAmt * 4);
    const angle = -0.35 - tiltAmt * 1.65;

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(angle);

    // Bottle body (dark glass)
    px(ctx, -6, -18, 12, 24, "#0b0d1b");
    px(ctx, -5, -17, 10, 22, "#243038");
    px(ctx, -4, -16, 2, 18, "#4c6370"); // glass gleam
    // Colored liquid inside bottle
    px(ctx, -4, -4, 8, 8, layer.color);
    // Label matching current layer
    px(ctx, -5, -12, 10, 7, "#f4f0e8");
    px(ctx, -4, -10, 8, 3, layer.hi);
    // Bottle neck
    px(ctx, -3, 6, 6, 9, "#0b0d1b");
    px(ctx, -2, 6, 4, 8, "#2b3b45");
    px(ctx, -3, 13, 6, 2, "#e8c468"); // gold cap collar
    ctx.restore();

    // Animated pouring stream from bottle mouth into glass center
    if (isPouring) {
      const topY = 92;
      const surfY = Math.min(LIQUID_BOT, Math.max(LIQUID_TOP - 8, fillToY(fill)));
      const wobble = Math.floor(elapsed * 20) % 2;
      px(ctx, 89 + wobble, topY, 3, surfY - topY, layer.color);
      px(ctx, 90, topY, 1, surfY - topY, layer.hi);
      // Tiny splash ring at liquid surface
      px(ctx, 85, surfY - 2, 10, 2, layer.hi);
      px(ctx, 87 + wobble, surfY - 3, 2, 1, "#fff6d6");
    }
  }

  function drawGarnish(ctx, kind) {
    const topY = Math.round(fillToY(Math.min(0.96, fill)));
    if (kind === "lime") {
      // Pixel lime slice on right rim
      px(ctx, GX + GW - 6, GY - 6, 12, 12, "#0b0d1b");
      px(ctx, GX + GW - 5, GY - 5, 10, 10, "#4ea86d");
      px(ctx, GX + GW - 4, GY - 4, 8, 8, "#a3e8bc");
      px(ctx, GX + GW - 1, GY - 4, 1, 8, "#f4f0e8");
      px(ctx, GX + GW - 4, GY - 1, 8, 1, "#f4f0e8");
    } else if (kind === "cherry") {
      // Cherry on cocktail pick
      px(ctx, GX + GW - 10, GY - 16, 1, 18, "#e8c468");
      px(ctx, GX + GW - 13, GY - 8, 6, 6, "#0b0d1b");
      px(ctx, GX + GW - 12, GY - 7, 4, 4, "#b83b4a");
      px(ctx, GX + GW - 11, GY - 6, 1, 1, "#fff0f5");
    } else {
      // Festive umbrella + cherry
      px(ctx, GX + GW - 12, GY - 18, 1, 20, "#e8c468");
      px(ctx, GX + GW - 20, GY - 21, 16, 4, "#f29bb5");
      px(ctx, GX + GW - 18, GY - 23, 12, 2, "#ffcf6b");
      px(ctx, GX + GW - 14, GY - 25, 4, 2, "#e85d7e");
      px(ctx, GX + 8, GY - 6, 5, 5, "#b83b4a");
      px(ctx, GX + 9, GY - 5, 1, 1, "#fff0f5");
    }

    // Floating ice cubes
    px(ctx, GX + 8, topY + 2, 7, 7, "rgba(244,240,232,0.55)");
    px(ctx, GX + 9, topY + 3, 2, 2, "rgba(255,255,255,0.8)");
    px(ctx, GX + 26, topY + 4, 6, 6, "rgba(244,240,232,0.48)");
    px(ctx, GX + 27, topY + 5, 2, 1, "rgba(255,255,255,0.75)");
  }

  function drawGlass(ctx, r, l) {
    // Glass shadow on counter
    ctx.fillStyle = "rgba(11,13,27,0.45)";
    ctx.fillRect(GX - 3, GY + GH, GW + 6, 3);

    // Translucent glass interior
    ctx.fillStyle = "rgba(27, 31, 59, 0.45)";
    ctx.fillRect(GX + 2, GY + 2, GW - 4, GH - 4);

    // Locked layers
    lockedLayers.forEach((sl) => {
      const yTop = Math.round(fillToY(sl.to));
      const yBot = Math.round(fillToY(sl.from));
      if (yBot > yTop) {
        px(ctx, GX + 3, yTop, GW - 6, yBot - yTop, sl.color);
        px(ctx, GX + 3, yTop, GW - 6, 2, sl.hi);
      }
    });

    // Active layer rising
    if (fill > baseFill + 0.002) {
      const yTop = Math.round(fillToY(fill));
      const yBot = Math.round(fillToY(baseFill));
      if (yBot > yTop) {
        px(ctx, GX + 3, yTop, GW - 6, yBot - yTop, l.color);
        px(ctx, GX + 3, yTop, GW - 6, 2, l.hi);
      }
    }

    // Bubbles inside liquid
    bubbles.forEach((b) => {
      ctx.fillStyle = "rgba(255,252,240,0.75)";
      ctx.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
    });

    // Garnish when cocktail is complete
    if (cocktailDoneTimer > 0) {
      drawGarnish(ctx, r.garnish);
    } else {
      // Glowing target zone band on the glass walls
      const tol = effectiveTol();
      const yMin = Math.round(fillToY(l.target + tol));
      const yMax = Math.round(fillToY(l.target - tol));
      const yMid = Math.round(fillToY(l.target));
      const inZone = Math.abs(fill - l.target) <= tol;

      ctx.fillStyle = inZone ? "rgba(105,201,140,0.34)" : "rgba(255,207,107,0.22)";
      ctx.fillRect(GX + 3, yMin, GW - 6, Math.max(2, yMax - yMin));

      // Center crisp target line
      ctx.fillStyle = inZone ? "#69c98c" : "#ffcf6b";
      ctx.fillRect(GX - 4, yMid, GW + 8, 1);

      // Side gold tick brackets
      const bracketColor = inZone ? "#69c98c" : (assist ? "#ffcf6b" : "#f4f0e8");
      px(ctx, GX - 5, yMin, 5, 1, bracketColor);
      px(ctx, GX - 5, yMax, 5, 1, bracketColor);
      px(ctx, GX - 5, yMin, 1, Math.max(2, yMax - yMin + 1), bracketColor);

      px(ctx, GX + GW, yMin, 5, 1, bracketColor);
      px(ctx, GX + GW, yMax, 5, 1, bracketColor);
      px(ctx, GX + GW + 4, yMin, 1, Math.max(2, yMax - yMin + 1), bracketColor);
    }

    // Thick glass walls & heavy bottom
    px(ctx, GX, GY, 2, GH, "#f4f0e8");
    px(ctx, GX + GW - 2, GY, 2, GH, "#f4f0e8");
    px(ctx, GX, GY + GH - 4, GW, 4, "#f4f0e8");
    px(ctx, GX + 2, GY + GH - 2, GW - 4, 2, "#b7c4d6");

    // Dark pixel outline
    px(ctx, GX - 1, GY, 1, GH + 1, "#0b0d1b");
    px(ctx, GX + GW, GY, 1, GH + 1, "#0b0d1b");
    px(ctx, GX - 1, GY + GH, GW + 2, 1, "#0b0d1b");

    // Glass specular highlight streak
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(GX + 6, GY + 8, 2, GH - 18);
    ctx.fillRect(GX + 9, GY + 10, 1, GH - 28);
  }

  function drawCounter(ctx) {
    const cy = GY + GH;
    px(ctx, 20, cy, 140, 4, "#8a5a3c");
    px(ctx, 20, cy, 140, 1, "#c28c62");
    px(ctx, 24, cy + 4, 132, 14, "#4e3324");
    px(ctx, 24, cy + 4, 132, 2, "#352116");
    px(ctx, 20, cy + 18, 140, 2, "#0b0d1b");
    // Coaster under glass
    px(ctx, GX - 6, cy - 1, GW + 12, 2, "#b83b4a");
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
      { speaker: "Эмир", text: "Однажды мы просто спустились в подземный бар — повайбовать." },
      { speaker: "Амерлана", text: "Смешаем для нас три фирменных коктейля? 🍸" }
    ],
    minigame: {
      hint: "Удерживай кнопку (или экран / Пробел) и отпусти в золотой зоне!",
      done: false,
      init(G) {
        recipeIdx = 0;
        layerIdx = 0;
        fill = 0;
        baseFill = 0;
        lockedLayers = [];
        overpours = 0;
        assist = false;
        pouring = false;
        wasPouring = false;
        btnHeld = false;
        tilt = 0;
        pourSoundTimer = 0;
        cocktailDoneTimer = 0;
        resetLockTimer = 0;
        bubbles = [];
        splashes = [];
        elapsed = 0;
        happyTimer = 0;
        buildUI(G);
      },
      update(dt, G) {
        if (this.done) return;
        elapsed += dt;
        if (happyTimer > 0) happyTimer = Math.max(0, happyTimer - dt);

        // Update bubbles & splashes
        bubbles.forEach((b) => {
          b.y -= b.vy * dt;
          b.x += Math.sin(elapsed * 6 + b.seed) * 6 * dt;
          b.life -= dt;
        });
        bubbles = bubbles.filter((b) => b.life > 0 && b.y >= fillToY(fill));

        splashes.forEach((s) => {
          s.vy += 150 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.life -= dt;
        });
        splashes = splashes.filter((s) => s.life > 0);

        if (cocktailDoneTimer > 0) {
          cocktailDoneTimer -= dt;
          tilt = Math.max(0, tilt - dt * 5);
          if (cocktailDoneTimer <= 0) {
            if (recipeIdx + 1 >= RECIPES.length) {
              cleanupUI();
              this.done = true;
              return;
            }
            recipeIdx++;
            layerIdx = 0;
            fill = 0;
            baseFill = 0;
            lockedLayers = [];
            overpours = 0;
            assist = false;
            bubbles = [];
            updateHeader();
          }
          return;
        }

        if (resetLockTimer > 0) {
          resetLockTimer -= dt;
          tilt = Math.max(0, tilt - dt * 6);
          return;
        }

        const holdCanvas = G.input.held && G.input.pointer.y >= 46;
        const holdKey = !!G.input.keys[" "];
        pouring = btnHeld || holdCanvas || holdKey;

        const r = currentRecipe();
        const l = currentLayer();
        const tol = effectiveTol();

        if (pouring) {
          tilt = Math.min(1, tilt + dt * 7);
          fill += effectiveSpeed() * dt;

          // Spawn fizzy bubbles
          if (Math.random() < 0.45) {
            bubbles.push({
              x: GX + 6 + Math.random() * (GW - 12),
              y: LIQUID_BOT - 2,
              vy: 28 + Math.random() * 26,
              life: 0.7 + Math.random() * 0.5,
              seed: Math.random() * 6
            });
          }

          // Rising pour tone
          pourSoundTimer -= dt;
          if (pourSoundTimer <= 0) {
            pourSoundTimer = 0.11;
            G.audio.playTone(260 + fill * 420, 0.06, "sine", 0.03);
          }

          // Instant overpour during hold
          if (fill > l.target + tol) {
            triggerOverpour(G);
            return;
          }
        } else {
          tilt = Math.max(0, tilt - dt * 6);
          if (wasPouring) {
            onRelease(G, this);
          }
        }

        wasPouring = pouring;
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "bar", "#1b1414", "#231917");

        // Cozy dim layer so glass, target zone & stream pop cleanly
        ctx.fillStyle = "rgba(14, 10, 12, 0.40)";
        ctx.fillRect(0, 0, G.W, G.H);

        // Warm Edison bulb pulse near ceiling
        const glow = 0.06 + Math.sin(elapsed * 2.2) * 0.025;
        ctx.fillStyle = "rgba(255,207,107," + glow.toFixed(3) + ")";
        ctx.fillRect(0, 0, G.W, 108);

        const r = currentRecipe();
        const l = currentLayer();

        // Draw wooden counter, glass, bottle & splashes
        drawCounter(ctx);
        drawGlass(ctx, r, l);
        drawBottle(ctx, l, tilt, pouring && resetLockTimer <= 0 && cocktailDoneTimer <= 0);

        splashes.forEach((s) => {
          px(ctx, s.x, s.y, 2, 2, s.c);
        });

        // Characters flanking the bar counter
        const pose = (happyTimer > 0 || cocktailDoneTimer > 0) ? "happy" : "idle";
        const frame = Math.floor(elapsed * 2);
        G.Sprites.drawChar(ctx, "emir", 30, 260, {
          hair: "dark", outfit: "tee_print", pose, frame, facing: "right"
        });
        G.Sprites.drawChar(ctx, "amerlana", 150, 260, {
          hair: "dark", outfit: "black_top_brown_pants", pose, frame, facing: "left"
        });
      }
    },
    outro(G, next) {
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

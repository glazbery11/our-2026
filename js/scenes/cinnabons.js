/* Scene 10: November — Cinnabons (3-stage minigame) */
(function () {
  const OVEN_BAR_X = 24;
  const OVEN_BAR_W = 132;
  const OVEN_BAR_Y = 166;
  const OVEN_BAR_H = 14;

  // Top-down pan geometry for Stage 3
  const PAN_CX = 90;
  const PAN_CY = 152;
  const PAN_OUTER_R = 52;
  const PAN_INNER_R = 46;

  function makeBuns() {
    const list = [{ x: PAN_CX, y: PAN_CY, glazed: false, glazeAnim: 0, sparkT: 0 }];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      list.push({
        x: Math.round(PAN_CX + Math.cos(a) * 27),
        y: Math.round(PAN_CY + Math.sin(a) * 27),
        glazed: false,
        glazeAnim: 0,
        sparkT: 0
      });
    }
    return list;
  }

  let stage = 1; // 1 = scripted burn, 2 = real timing, 3 = glazing
  let t = 0;
  let pos = 0.08;
  let dir = 1;
  let locked = false;
  let overshootAnim = false;
  let waitTimer = 0;
  let polaroidShown = false;
  let stage2Misses = 0;
  let stage2Freeze = 0;
  let stage2Success = false;
  let stageCooldown = 0;
  let smokeTimer = 0;
  let buns = makeBuns();
  let emirPose = "idle";
  let amerPose = "idle";
  let actionWrap = null;
  let actionBtn = null;
  let stageAlive = true;

  function removeActionBtn() {
    if (actionWrap && actionWrap.parentNode) {
      actionWrap.parentNode.removeChild(actionWrap);
    }
    actionWrap = null;
    actionBtn = null;
  }

  function ensureActionBtn(G, label, cls, onClick) {
    removeActionBtn();
    const uiLayer = document.getElementById("ui-layer");
    if (!uiLayer) return;
    actionWrap = G.ui.el("div", {
      style: "position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;pointer-events:none;z-index:35;"
    }, uiLayer);
    actionBtn = G.ui.el("button", {
      className: "px-btn " + (cls || ""),
      type: "button",
      text: label,
      style: "min-width:170px;min-height:44px;font-size:16px;",
      onClick: (e) => {
        e.stopPropagation();
        onClick();
      }
    }, actionWrap);
  }

  function getZone() {
    if (stage === 1) {
      return { start: 0.34, end: 0.62, badStart: 0.72 };
    }
    if (stage2Misses >= 2) {
      return { start: 0.22, end: 0.78, badStart: 0.88 };
    }
    return { start: 0.33, end: 0.67, badStart: 0.80 };
  }

  function triggerStage1Fail(G) {
    if (locked || polaroidShown) return;
    locked = true;
    overshootAnim = true;
    removeActionBtn();
    G.audio.sfx("fail");
    G.fx.smoke(90, 150, 18);
    G.fx.shake(0.32, 2.5);
    G.ui.toast("Ой, передержали… 😅🔥", false);
    waitTimer = 1.05;
    smokeTimer = 0.25;
  }

  function enterStage2(G) {
    if (!stageAlive) return;
    stage = 2;
    pos = 0.06;
    dir = 1;
    locked = false;
    overshootAnim = false;
    stage2Misses = 0;
    stage2Freeze = 0;
    stage2Success = false;
    waitTimer = 0;
    stageCooldown = 0.32;
    G.ui.hint("Попытка №2: останови указатель в золотой зоне!");
    ensureActionBtn(G, "ДОСТАТЬ! ✨", "", () => triggerStage2Stop(G));
  }

  function triggerStage2Stop(G) {
    if (locked || stage2Freeze > 0 || stage2Success || stageCooldown > 0) return;
    const z = getZone();
    const hit = pos >= z.start - 0.02 && pos <= z.end + 0.02;
    if (hit) {
      stage2Success = true;
      locked = true;
      removeActionBtn();
      G.audio.sfx("success");
      G.fx.burst(90, 134, "#ffcf6b", 18);
      G.ui.toast("Золотистые! ✨", true);
      emirPose = "happy";
      amerPose = "happy";
      waitTimer = 0.75;
    } else {
      stage2Misses++;
      stage2Freeze = 0.45;
      G.audio.sfx("fail");
      G.fx.shake(0.18, 1.5);
      if (stage2Misses === 2) {
        G.ui.hint("Сделал зону шире и медленнее — теперь точно поймаешь! ✨");
        G.ui.toast("Чуть медленнее! ⏱️", false);
      } else {
        G.ui.toast("Чуть мимо, попробуй ещё раз! ⏱️", false);
      }
    }
  }

  function enterStage3(G) {
    stage = 3;
    locked = false;
    waitTimer = 0;
    stageCooldown = 0.25;
    buns = makeBuns();
    removeActionBtn();
    G.ui.hint("Проведи или тапни по всем 7 булочкам, чтобы полить глазурью! (0/7)");
  }

  function glazeBun(G, b) {
    if (b.glazed) return;
    b.glazed = true;
    b.glazeAnim = 0.01;
    b.sparkT = 0.6;
    const count = buns.filter((it) => it.glazed).length;
    G.audio.playTone(540 + count * 52, 0.08, "triangle", 0.055);
    G.fx.burst(b.x, b.y, "#f4f0e8", 6);
    G.ui.hint(`Полей все булочки глазурью! (${count}/7)`);
  }

  function drawOvenScene(ctx, G) {
    // Cozy oven cabinet
    const ox = 20;
    const oy = 68;
    const ow = 140;
    const oh = 128;

    // Shadow
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(ox + 3, oy + 3, ow, oh);

    // Body
    ctx.fillStyle = "#3c394d";
    ctx.fillRect(ox, oy, ow, oh);
    ctx.fillStyle = "#f4f0e8";
    ctx.fillRect(ox, oy, ow, 2);
    ctx.fillRect(ox, oy + oh - 2, ow, 2);
    ctx.fillRect(ox, oy, 2, oh);
    ctx.fillRect(ox + ow - 2, oy, 2, oh);

    // Control strip
    ctx.fillStyle = "#262336";
    ctx.fillRect(ox + 4, oy + 4, ow - 8, 18);

    // Three knobs
    [40, 90, 140].forEach((kx, idx) => {
      ctx.fillStyle = "#0b0d1b";
      ctx.fillRect(kx - 5, oy + 8, 10, 10);
      ctx.fillStyle = idx === 1 ? (stage === 1 && locked ? "#b83b4a" : "#ffcf6b") : "#a6adc8";
      ctx.fillRect(kx - 4, oy + 9, 8, 8);
      ctx.fillStyle = "#1b1f3b";
      ctx.fillRect(kx - 1, oy + 10, 2, 4);
    });

    // Oven window
    const wx = 34;
    const wy = 94;
    const ww = 112;
    const wh = 62;
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

    // Interior glow depends on state
    if (stage === 1 && locked) {
      ctx.fillStyle = "#4d171c";
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = "rgba(184,59,74,0.45)";
      ctx.fillRect(wx, wy + 8, ww, wh - 8);
    } else if (stage === 2 && stage2Success) {
      ctx.fillStyle = "#6e4620";
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = "rgba(255,207,107,0.38)";
      ctx.fillRect(wx, wy + 12, ww, wh - 12);
    } else {
      const pulse = 0.2 + 0.08 * Math.sin(t * 4);
      ctx.fillStyle = "#4a2c18";
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = `rgba(255,180,84,${pulse.toFixed(2)})`;
      ctx.fillRect(wx, wy + 6, ww, wh - 6);
    }

    // Baking tray inside oven
    ctx.fillStyle = "#2b2a33";
    ctx.fillRect(wx + 10, wy + 44, ww - 20, 6);
    ctx.fillStyle = "#615e6e";
    ctx.fillRect(wx + 10, wy + 44, ww - 20, 2);

    // Mini buns on tray
    for (let i = 0; i < 5; i++) {
      const bx = wx + 22 + i * 17;
      const by = wy + 34;
      let crust = "#c9833a";
      let swirl = "#6b3b1e";
      if (stage === 1 && locked) {
        crust = "#231e24";
        swirl = "#110e12";
      } else if (stage === 1 && pos > 0.68) {
        crust = "#7a3b20";
        swirl = "#3b1b12";
      } else if (stage === 2 && stage2Success) {
        crust = "#f0bc68";
        swirl = "#9c5624";
      }
      ctx.fillStyle = crust;
      ctx.fillRect(bx - 6, by, 12, 10);
      ctx.fillRect(bx - 5, by - 2, 10, 2);
      ctx.fillStyle = swirl;
      ctx.fillRect(bx - 3, by + 2, 6, 2);
      ctx.fillRect(bx - 1, by + 4, 2, 2);
    }

    // Glass glare lines
    ctx.fillStyle = "rgba(244,240,232,0.16)";
    ctx.fillRect(wx + 6, wy + 4, 4, wh - 8);
    ctx.fillRect(wx + 13, wy + 4, 2, wh - 8);

    // Handle bar
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(wx + 8, wy - 6, ww - 16, 4);
    ctx.fillStyle = "#d9d4cc";
    ctx.fillRect(wx + 8, wy - 7, ww - 16, 3);

    // Timer bar
    const z = getZone();
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(OVEN_BAR_X - 2, OVEN_BAR_Y - 2, OVEN_BAR_W + 4, OVEN_BAR_H + 4);
    ctx.fillStyle = "#2b2f4d";
    ctx.fillRect(OVEN_BAR_X, OVEN_BAR_Y, OVEN_BAR_W, OVEN_BAR_H);

    // Target zone
    const zx = Math.round(OVEN_BAR_X + z.start * OVEN_BAR_W);
    const zw = Math.round((z.end - z.start) * OVEN_BAR_W);
    ctx.fillStyle = stage === 1 ? "#69c98c" : "#ffcf6b";
    ctx.fillRect(zx, OVEN_BAR_Y, zw, OVEN_BAR_H);
    if (stage === 2 && stage2Misses >= 2) {
      const a = 0.25 + 0.2 * Math.sin(t * 7);
      ctx.fillStyle = `rgba(244,240,232,${a.toFixed(2)})`;
      ctx.fillRect(zx, OVEN_BAR_Y, zw, OVEN_BAR_H);
    }

    // Overbaked red zone on right
    const rx = Math.round(OVEN_BAR_X + z.badStart * OVEN_BAR_W);
    const rw = OVEN_BAR_X + OVEN_BAR_W - rx;
    ctx.fillStyle = "#b83b4a";
    ctx.fillRect(rx, OVEN_BAR_Y, rw, OVEN_BAR_H);

    // Tick marks
    ctx.fillStyle = "rgba(11,13,27,0.35)";
    for (let i = 1; i < 6; i++) {
      ctx.fillRect(OVEN_BAR_X + Math.round((OVEN_BAR_W * i) / 6), OVEN_BAR_Y, 1, OVEN_BAR_H);
    }

    // Border highlight
    ctx.strokeStyle = "#f4f0e8";
    ctx.lineWidth = 1;
    ctx.strokeRect(OVEN_BAR_X - 1.5, OVEN_BAR_Y - 1.5, OVEN_BAR_W + 3, OVEN_BAR_H + 3);

    // Pointer indicator
    const px = Math.round(OVEN_BAR_X + pos * OVEN_BAR_W);
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(px - 3, OVEN_BAR_Y - 4, 6, OVEN_BAR_H + 8);
    ctx.fillStyle = "#f4f0e8";
    ctx.fillRect(px - 2, OVEN_BAR_Y - 3, 4, OVEN_BAR_H + 6);
    ctx.fillStyle = stage === 1 && locked ? "#b83b4a" : "#ffcf6b";
    ctx.fillRect(px - 1, OVEN_BAR_Y - 1, 2, OVEN_BAR_H + 2);

    // Label under bar
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4f0e8";
    if (stage === 1) {
      ctx.fillText("ПОПЫТКА №1", 90, OVEN_BAR_Y + OVEN_BAR_H + 10);
    } else {
      ctx.fillText(stage2Success ? "ГОТОВО! ✨" : "ПОПЫТКА №2", 90, OVEN_BAR_Y + OVEN_BAR_H + 10);
    }
  }

  function drawPixelCircle(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    const r2 = r * r;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) {
          ctx.fillRect(cx + dx, cy + dy, 1, 1);
        }
      }
    }
  }

  function drawCinnabon(ctx, b) {
    const cx = b.x;
    const cy = b.y;

    // Baked shadow
    drawPixelCircle(ctx, cx + 1, cy + 1, 11, "#2b160d");
    // Golden outer dough
    drawPixelCircle(ctx, cx, cy, 11, "#d99241");
    // Warm top rim
    drawPixelCircle(ctx, cx, cy, 9, "#f0bc68");

    // Cinnamon swirl pixels
    ctx.fillStyle = "#6b3b1e";
    const swirlPts = [
      [0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [-1, 2], [-2, 2],
      [-3, 1], [-3, 0], [-3, -1], [-3, -2], [-2, -3], [-1, -3], [0, -3], [1, -3],
      [2, -3], [3, -2], [4, -1], [4, 0], [4, 1], [4, 2], [3, 3], [2, 4], [1, 4],
      [0, 4], [-1, 4], [-2, 4], [-4, 3], [-5, 2], [-5, 0], [-5, -2], [-4, -4],
      [-2, -5], [0, -5], [2, -5], [4, -4], [5, -2], [6, 0], [5, 2], [4, 4]
    ];
    for (let i = 0; i < swirlPts.length; i++) {
      ctx.fillRect(cx + swirlPts[i][0], cy + swirlPts[i][1], 1, 1);
    }

    // Subtle unglazed guide pulse
    if (!b.glazed) {
      const a = 0.22 + 0.2 * Math.sin(t * 5 + cx * 0.1 + cy * 0.1);
      ctx.fillStyle = `rgba(255,207,107,${a.toFixed(2)})`;
      ctx.fillRect(cx - 3, cy - 8, 6, 1);
      ctx.fillRect(cx - 8, cy - 2, 1, 4);
      ctx.fillRect(cx + 8, cy - 2, 1, 4);
      return;
    }

    // Animated glossy white icing glaze
    const p = b.glazeAnim;
    const gr = Math.max(2, Math.round(9 * p));
    drawPixelCircle(ctx, cx, cy, gr, "#e6d9c8");
    drawPixelCircle(ctx, cx, cy, Math.max(1, gr - 1), "#f7f3eb");

    // Cute icing drips when mostly filled
    if (p > 0.6) {
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(cx - 6, cy + gr - 1, 2, 3);
      ctx.fillRect(cx + 3, cy + gr - 1, 2, 2);
      ctx.fillRect(cx - 1, cy - gr - 1, 3, 2);
      ctx.fillRect(cx + gr - 1, cy - 2, 2, 3);
      ctx.fillRect(cx - gr - 1, cy + 1, 2, 2);
    }

    // Glossy specular shine
    if (p > 0.35) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 4, cy - 4, 3, 1);
      ctx.fillRect(cx - 5, cy - 3, 2, 1);
      ctx.fillRect(cx - 4, cy - 2, 1, 1);
      ctx.fillRect(cx + 2, cy + 2, 2, 1);
    }

    // Subtle cinnamon dust dot
    if (p > 0.85) {
      ctx.fillStyle = "#b5743c";
      ctx.fillRect(cx + 1, cy - 1, 1, 1);
      ctx.fillRect(cx - 2, cy + 2, 1, 1);
    }
  }

  function drawGlazeStage(ctx) {
    // Tabletop dim backdrop
    ctx.fillStyle = "rgba(17,20,40,0.52)";
    ctx.fillRect(0, 0, 180, 320);

    // Subtle wooden baking board
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(28, 92, 128, 122);
    ctx.fillStyle = "#5c3b24";
    ctx.fillRect(26, 90, 128, 122);
    ctx.fillStyle = "#704a2f";
    ctx.fillRect(28, 92, 124, 118);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    for (let y = 100; y < 204; y += 14) {
      ctx.fillRect(30, y, 120, 2);
    }

    // Round ceramic baking pan
    drawPixelCircle(ctx, PAN_CX + 2, PAN_CY + 3, PAN_OUTER_R, "#0b0d1b");
    drawPixelCircle(ctx, PAN_CX, PAN_CY, PAN_OUTER_R, "#f4f0e8");
    drawPixelCircle(ctx, PAN_CX, PAN_CY, PAN_OUTER_R - 2, "#d8cfbe");
    drawPixelCircle(ctx, PAN_CX, PAN_CY, PAN_INNER_R, "#3d271a");
    // Parchment bottom
    drawPixelCircle(ctx, PAN_CX, PAN_CY, PAN_INNER_R - 2, "#c7ab82");

    // 7 golden buns
    for (let i = 0; i < buns.length; i++) {
      drawCinnabon(ctx, buns[i]);
    }

    // Progress bar below board
    const glazedCount = buns.filter((b) => b.glazed).length;
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(43, 217, 94, 14);
    ctx.fillStyle = "#1b1f3b";
    ctx.fillRect(44, 218, 92, 12);
    ctx.fillStyle = "#f4f0e8";
    ctx.fillRect(45, 219, Math.round((90 * glazedCount) / 7), 10);
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = glazedCount >= 4 ? "#1b1f3b" : "#ffcf6b";
    ctx.fillText(`ГЛАЗУРЬ: ${glazedCount}/7`, 90, 227);
  }

  Game.registerScene({
    id: "cinnabons",
    order: 10,
    dateLabel: "Ноябрь",
    title: "Синнабоны",
    bg: "kitchen",
    cast: [
      { who: "emir", hair: "dark", outfit: "home", x: 68, y: 272, facing: "right" },
      { who: "amerlana", hair: "blonde", outfit: "home", x: 112, y: 272, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "Ноябрь. Ночью решили испечь синнабоны." },
      { speaker: "Амерлана", text: "Главное — не сжечь первую партию! 🥐" }
    ],
    minigame: {
      hint: "Останови таймер в зелёной зоне!",
      done: false,
      init(G) {
        stageAlive = true;
        stage = 1;
        t = 0;
        pos = 0.08;
        dir = 1;
        locked = false;
        overshootAnim = false;
        polaroidShown = false;
        waitTimer = 0;
        smokeTimer = 0;
        stage2Misses = 0;
        stage2Freeze = 0;
        stage2Success = false;
        stageCooldown = 0.25;
        buns = makeBuns();
        emirPose = "idle";
        amerPose = "idle";
        G.ui.hint("Попытка №1: останови таймер в зелёной зоне!");
        ensureActionBtn(G, "СТОП! ⏰", "red", () => triggerStage1Fail(G));
      },
      update(dt, G) {
        if (this.done) return;
        t += dt;
        if (stageCooldown > 0) stageCooldown = Math.max(0, stageCooldown - dt);

        if (stage === 1) {
          if (!locked) {
            pos += dir * 0.92 * dt;
            if (pos >= 0.96) { pos = 0.96; dir = -1; }
            if (pos <= 0.04) { pos = 0.04; dir = 1; }

            if (stageCooldown <= 0 && (G.input.tap || G.input.keyTap === " " || G.input.keyTap === "Enter")) {
              triggerStage1Fail(G);
            }
          } else {
            if (overshootAnim) {
              // Indicator visibly overshoots straight into the red overbaked zone
              pos = G.util.lerp(pos, 0.93, Math.min(1, dt * 11));
            }
            if (!polaroidShown) {
              smokeTimer -= dt;
              if (smokeTimer <= 0) {
                smokeTimer = 0.28;
                G.fx.smoke(90, 146, 5);
              }
              waitTimer -= dt;
              if (waitTimer <= 0) {
                polaroidShown = true;
                G.ui.hint(null);
                G.ui.showPolaroids(
                  [{ src: "assets/photos/IMG_9616.jpg", caption: "Попытка №1 — сгорели 😅" }],
                  "",
                  () => { enterStage2(G); },
                  { buttonText: "Попробовать снова! 🔥" }
                );
              }
            }
          }
          return;
        }

        if (stage === 2) {
          if (!locked) {
            if (stage2Freeze > 0) {
              stage2Freeze -= dt;
            } else {
              const spd = stage2Misses >= 2 ? 0.60 : 0.92;
              pos += dir * spd * dt;
              if (pos >= 0.96) { pos = 0.96; dir = -1; }
              if (pos <= 0.04) { pos = 0.04; dir = 1; }

              if (stageCooldown <= 0 && (G.input.tap || G.input.keyTap === " " || G.input.keyTap === "Enter")) {
                triggerStage2Stop(G);
              }
            }
          } else if (stage2Success) {
            waitTimer -= dt;
            if (waitTimer <= 0) {
              enterStage3(G);
            }
          }
          return;
        }

        if (stage === 3) {
          for (let i = 0; i < buns.length; i++) {
            const b = buns[i];
            if (b.glazed && b.glazeAnim < 1) {
              b.glazeAnim = Math.min(1, b.glazeAnim + dt * 4.5);
            }
          }

          if (stageCooldown <= 0) {
            const p = G.input.tap || (G.input.held ? G.input.pointer : null);
            if (p) {
              for (let i = 0; i < buns.length; i++) {
                const b = buns[i];
                if (b.glazed) continue;
                const dx = p.x - b.x;
                const dy = p.y - b.y;
                if (dx * dx + dy * dy <= 15 * 15) {
                  glazeBun(G, b);
                }
              }
            }
            if (G.input.keyTap === " " || G.input.keyTap === "Enter") {
              const nextBun = buns.find((b) => !b.glazed);
              if (nextBun) glazeBun(G, nextBun);
            }
          }

          if (buns.every((b) => b.glazed)) {
            stageAlive = false;
            removeActionBtn();
            G.fx.hearts(90, 170, 16);
            G.ui.toast("Попытка №2 — идеально ✨", true);
            this.done = true;
          }
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "kitchen", "#1e1a2e", "#2b2028");
        ctx.fillStyle = "rgba(17,20,40,0.34)";
        ctx.fillRect(0, 0, G.W, G.H);

        if (stage === 1 || stage === 2) {
          drawOvenScene(ctx, G);
        } else {
          drawGlazeStage(ctx);
        }

        // Characters reacting at bottom
        const bob = Math.floor(t * 3) % 2;
        G.Sprites.drawChar(ctx, "emir", 68, 272, {
          hair: "dark",
          outfit: "home",
          pose: emirPose,
          frame: bob,
          facing: "right"
        });
        G.Sprites.drawChar(ctx, "amerlana", 112, 272, {
          hair: "blonde",
          outfit: "home",
          pose: amerPose,
          frame: bob,
          facing: "left"
        });
      }
    },
    photos: [
      { src: "assets/photos/IMG_9661.jpg", caption: "Попытка №2 — идеально! ✨" }
    ],
    outro(G, next) {
      stageAlive = false;
      removeActionBtn();
      next();
    },
    caption: "Первый раз мы их сожгли, второй — получилось. Вместе у нас всё получается"
  });
})();

/* Scene 4: Mirror at the old house — timing selfie minigame */
(function () {
  // Wavy mirror glass interior bounds in assets/bg/mirror.png (180x320)
  const MIRROR_CX = 49;
  const MIRROR_TOP = 103;
  const MIRROR_BOT = 214;
  const MIRROR_REF_Y = 201; // feet baseline inside mirror
  const REF_SCALE = 0.86;
  const BAR_X = 20;
  const BAR_W = 140;
  const BAR_Y = 288;
  const BAR_H = 10;

  // Game state
  let t = 0;
  let cursor = 0.15;
  let dir = 1;
  let shots = 0;
  let zoneCenter = 0.5;
  let zoneWidth = 0.28;
  let cursorSpeed = 0.92;
  let consecutiveMisses = 0;
  let assist = false;
  let lockTimer = 0;
  let finishDelay = 0;
  let lastResult = null; // "hit" | "miss" | null
  let lastResultTimer = 0;
  let pose = "idle";
  let shutterGlow = 0;
  let flyingPolaroids = [];

  function configureStage() {
    if (assist) {
      zoneWidth = 0.42;
      cursorSpeed = 0.56;
    } else if (shots === 0) {
      zoneWidth = 0.28;
      cursorSpeed = 0.92;
    } else if (shots === 1) {
      zoneWidth = 0.22;
      cursorSpeed = 1.15;
    } else {
      zoneWidth = 0.17;
      cursorSpeed = 1.38;
    }

    if (shots === 0) {
      zoneCenter = 0.5;
    } else {
      const margin = zoneWidth / 2 + 0.08;
      const minC = Math.max(margin, 0.26);
      const maxC = Math.min(1 - margin, 0.74);
      let nextC = minC + Math.random() * Math.max(0.05, maxC - minC);
      if (Math.abs(nextC - zoneCenter) < 0.12) {
        nextC = zoneCenter > 0.5 ? minC + 0.05 : maxC - 0.05;
      }
      zoneCenter = Math.max(minC, Math.min(maxC, nextC));
    }
  }

  function resetMinigame() {
    t = 0;
    cursor = 0.12;
    dir = 1;
    shots = 0;
    consecutiveMisses = 0;
    assist = false;
    lockTimer = 0;
    finishDelay = 0;
    lastResult = null;
    lastResultTimer = 0;
    pose = "idle";
    shutterGlow = 0;
    flyingPolaroids = [];
    configureStage();
  }

  function traceWavyMirrorClip(ctx) {
    ctx.beginPath();
    // Follow the actual wave contour (period ~26px, crest at y=106,132,158,184,210)
    const step = 3;
    for (let y = MIRROR_TOP; y <= MIRROR_BOT; y += step) {
      const wave = Math.cos(((y - 106) * Math.PI * 2) / 26);
      const lx = 31 - wave * 2;
      if (y === MIRROR_TOP) ctx.moveTo(lx, y);
      else ctx.lineTo(lx, y);
    }
    for (let y = MIRROR_BOT; y >= MIRROR_TOP; y -= step) {
      const wave = Math.cos(((y - 106) * Math.PI * 2) / 26);
      const rx = 68 + wave * 2;
      ctx.lineTo(rx, y);
    }
    ctx.closePath();
  }

  function drawMirrorReflection(ctx, G, castList, frameVal) {
    if (!castList || !castList.length) return;

    ctx.save();
    traceWavyMirrorClip(ctx);
    ctx.clip();

    // Subtle cool depth tint inside mirror glass
    ctx.fillStyle = "rgba(180, 200, 228, 0.06)";
    ctx.fillRect(26, MIRROR_TOP, 48, MIRROR_BOT - MIRROR_TOP);

    // Draw characters reflected (horizontally flipped & slightly smaller, alpha 0.55)
    ctx.save();
    ctx.translate(MIRROR_CX, MIRROR_REF_Y);
    ctx.scale(-REF_SCALE, REF_SCALE);
    ctx.globalAlpha = 0.55;

    castList.forEach((ch) => {
      const rx = (ch.x - 90) * 0.44;
      G.Sprites.drawChar(ctx, ch.who, rx, 0, {
        hair: ch.hair,
        outfit: ch.outfit,
        pose: ch.pose || "idle",
        frame: frameVal !== undefined ? frameVal : (ch.frame !== undefined ? ch.frame : 0),
        facing: ch.facing || "right",
        headphones: !!ch.headphones,
        alpha: 1
      });
    });

    ctx.restore();

    // Soft diagonal glass sheen streaks over the reflection
    ctx.fillStyle = "rgba(244, 240, 232, 0.09)";
    ctx.beginPath();
    ctx.moveTo(27, 134);
    ctx.lineTo(35, 134);
    ctx.lineTo(72, 103);
    ctx.lineTo(64, 103);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(244, 240, 232, 0.06)";
    ctx.beginPath();
    ctx.moveTo(27, 178);
    ctx.lineTo(31, 178);
    ctx.lineTo(72, 144);
    ctx.lineTo(68, 144);
    ctx.closePath();
    ctx.fill();

    // Shutter sparkle inside mirror when a good photo lands
    if (shutterGlow > 0.02) {
      ctx.fillStyle = `rgba(255, 250, 232, ${(shutterGlow * 0.45).toFixed(2)})`;
      ctx.fillRect(26, MIRROR_TOP, 48, MIRROR_BOT - MIRROR_TOP);
    }

    ctx.restore();
  }

  function drawFlyingPolaroids(ctx) {
    flyingPolaroids.forEach((fp) => {
      const p = 1 - Math.max(0, fp.life / fp.maxLife);
      const alpha = p < 0.7 ? 1 : Math.max(0, (1 - p) / 0.3);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(fp.x), Math.round(fp.y));
      ctx.rotate(fp.rot);
      ctx.fillStyle = "#0b0d1b";
      ctx.fillRect(-13, -15, 28, 34);
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(-13, -16, 26, 32);
      // Dark photo interior + tiny pixel silhouette pair
      ctx.fillStyle = "#252b4a";
      ctx.fillRect(-10, -13, 20, 20);
      ctx.fillStyle = "#ffcf6b";
      ctx.fillRect(-8, -11, 3, 2);
      ctx.fillRect(4, -9, 2, 2);
      ctx.fillStyle = "#69c98c";
      ctx.fillRect(-5, -4, 4, 8);
      ctx.fillStyle = "#f29bb5";
      ctx.fillRect(1, -3, 4, 7);
      ctx.fillStyle = "#f0d0b8";
      ctx.fillRect(-5, -8, 4, 4);
      ctx.fillRect(1, -7, 4, 4);
      // Little gold dot caption
      ctx.fillStyle = "#b83b4a";
      ctx.fillRect(-4, 10, 8, 2);
      ctx.restore();
    });
  }

  function drawViewfinder(ctx, G) {
    const half = zoneWidth / 2;
    const inGreen = lockTimer <= 0 && cursor >= zoneCenter - half && cursor <= zoneCenter + half;
    const col = (lastResult === "hit" && lastResultTimer > 0) || inGreen
      ? "#69c98c"
      : (lastResult === "miss" && lastResultTimer > 0 ? "#b83b4a" : "rgba(244, 240, 232, 0.72)");
    ctx.fillStyle = col;
    const len = 10;
    const thick = 2;
    const left = 14;
    const right = G.W - 14;
    const top = 62;
    const bot = 278;

    // Top-left
    ctx.fillRect(left, top, len, thick);
    ctx.fillRect(left, top, thick, len);
    // Top-right
    ctx.fillRect(right - len, top, len, thick);
    ctx.fillRect(right - thick, top, thick, len);
    // Bottom-left
    ctx.fillRect(left, bot - thick, len, thick);
    ctx.fillRect(left, bot - len, thick, len);
    // Bottom-right
    ctx.fillRect(right - len, bot - thick, len, thick);
    ctx.fillRect(right - thick, bot - len, thick, len);

    // Green [AF OK] badge when cursor is inside the sweet zone
    if (inGreen) {
      ctx.fillStyle = "#0b0d1b";
      ctx.fillRect(left + 4, top + 4, 34, 10);
      ctx.fillStyle = "#69c98c";
      ctx.fillRect(left + 5, top + 5, 32, 8);
      ctx.fillStyle = "#0b0d1b";
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "left";
      ctx.fillText("AF OK", left + 8, top + 11);
    }

    // Subtle REC/CAM pixel dot
    if (Math.floor(t * 2) % 2 === 0) {
      ctx.fillStyle = "#b83b4a";
      ctx.fillRect(right - 16, top + 6, 3, 3);
    }
    ctx.fillStyle = "rgba(244, 240, 232, 0.85)";
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "right";
    ctx.fillText("REC", right - 20, top + 10);
  }

  function drawTimingBar(ctx, G) {
    // Bar backing
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(BAR_X - 2, BAR_Y - 2, BAR_W + 4, BAR_H + 4);
    ctx.fillStyle = "#1b1f3b";
    ctx.fillRect(BAR_X, BAR_Y, BAR_W, BAR_H);

    // Green target zone
    const zStart = Math.max(0, zoneCenter - zoneWidth / 2);
    const zEnd = Math.min(1, zoneCenter + zoneWidth / 2);
    const zx = Math.round(BAR_X + zStart * BAR_W);
    const zw = Math.max(6, Math.round((zEnd - zStart) * BAR_W));

    if (assist) {
      const pulse = Math.sin(t * 7) * 0.15 + 0.85;
      ctx.fillStyle = `rgba(105, 201, 140, ${pulse.toFixed(2)})`;
      ctx.fillRect(zx - 1, BAR_Y - 1, zw + 2, BAR_H + 2);
    }
    ctx.fillStyle = "#69c98c";
    ctx.fillRect(zx, BAR_Y, zw, BAR_H);
    // Sweet-spot inner highlight
    ctx.fillStyle = "#98e5b4";
    ctx.fillRect(zx + 2, BAR_Y + 2, Math.max(2, zw - 4), 2);

    // Subtle ticks
    ctx.fillStyle = "rgba(244, 240, 232, 0.22)";
    ctx.fillRect(BAR_X + Math.round(BAR_W * 0.25), BAR_Y, 1, BAR_H);
    ctx.fillRect(BAR_X + Math.round(BAR_W * 0.5), BAR_Y, 1, BAR_H);
    ctx.fillRect(BAR_X + Math.round(BAR_W * 0.75), BAR_Y, 1, BAR_H);

    // Moving cursor
    const cx = Math.round(BAR_X + cursor * BAR_W);
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(cx - 3, BAR_Y - 4, 6, BAR_H + 8);
    ctx.fillStyle = "#ffcf6b";
    ctx.fillRect(cx - 2, BAR_Y - 3, 4, BAR_H + 6);
    ctx.fillStyle = "#f4f0e8";
    ctx.fillRect(cx - 1, BAR_Y - 2, 2, BAR_H + 4);

    // Counter pill (0/3..3/3) below bar
    ctx.fillStyle = "rgba(17, 20, 40, 0.88)";
    ctx.fillRect(58, 302, 64, 14);
    ctx.strokeStyle = "#f4f0e8";
    ctx.lineWidth = 1;
    ctx.strokeRect(58.5, 302.5, 63, 13);

    // 3 little shot indicator squares + count
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < shots ? "#ffcf6b" : "#3a3f5c";
      ctx.fillRect(65 + i * 9, 306, 6, 6);
    }
    ctx.fillStyle = "#f4f0e8";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${shots}/3`, 117, 312);
  }

  Game.registerScene({
    id: "mirror",
    order: 4,
    dateLabel: "Май",
    title: "Зеркало у старого дома",
    bg: "mirror",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_white", x: 68, y: 272, facing: "right" },
      { who: "amerlana", hair: "dark", outfit: "black_top_brown_pants", x: 112, y: 272, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "Возле моего старого дома было зеркало…" },
      { speaker: "Амерлана", text: "Мы просто любили там фоткаться 📸" }
    ],
    drawExtra(ctx, G, phase) {
      if (phase === "card") return;
      shutterGlow = 0;
      const cast = G.util.getCast();
      drawMirrorReflection(ctx, G, cast, undefined);
    },
    minigame: {
      hint: "Тапай (или Пробел), когда бегунок в зелёной зоне! Нужно 3 кадра 📸",
      done: false,
      init(G) {
        resetMinigame();
        // Sync scene cast pose cleanly
        const cast = G.util.getCast();
        cast.forEach((ch) => { ch.pose = "idle"; });
      },
      update(dt, G) {
        if (this.done) return;
        t += dt;
        if (lastResultTimer > 0) lastResultTimer = Math.max(0, lastResultTimer - dt);
        if (shutterGlow > 0) shutterGlow = Math.max(0, shutterGlow - dt * 2.2);
        flyingPolaroids.forEach((fp) => {
          fp.life -= dt;
          fp.y -= 26 * dt;
          fp.x += fp.vx * dt;
        });
        flyingPolaroids = flyingPolaroids.filter((fp) => fp.life > 0);

        if (finishDelay > 0) {
          finishDelay -= dt;
          if (finishDelay <= 0) {
            this.done = true;
          }
          return;
        }

        if (lockTimer > 0) {
          lockTimer -= dt;
          return;
        }

        // Move cursor back and forth
        cursor += dir * cursorSpeed * dt;
        if (cursor >= 1) {
          cursor = 1;
          dir = -1;
        } else if (cursor <= 0) {
          cursor = 0;
          dir = 1;
        }

        const pressed = !!G.input.tap || G.input.keyTap === " " || G.input.keyTap === "Enter";
        if (!pressed) return;

        const half = zoneWidth / 2;
        const inZone = cursor >= zoneCenter - half && cursor <= zoneCenter + half;

        if (inZone) {
          shots++;
          consecutiveMisses = 0;
          lastResult = "hit";
          lastResultTimer = 0.6;
          shutterGlow = 1;
          pose = shots === 1 ? "selfie" : "happy";

          const cast = G.util.getCast();
          cast.forEach((ch) => { ch.pose = pose; });

          G.fx.flash(0.95);
          G.fx.hearts(90, 218, 12);
          G.fx.hearts(MIRROR_CX, 152, 6);
          G.audio.sfx("sparkle");
          G.ui.toast("Щёлк! Идеально ✨", true);
          flyingPolaroids.push({
            x: 138,
            y: 112,
            vx: -4 + Math.random() * 8,
            rot: (shots % 2 === 0 ? -0.14 : 0.14),
            life: 1.1,
            maxLife: 1.1
          });

          if (shots >= 3) {
            finishDelay = 0.55;
          } else {
            lockTimer = 0.5;
            configureStage();
          }
        } else {
          consecutiveMisses++;
          lastResult = "miss";
          lastResultTimer = 0.4;
          G.fx.shake(0.18, 2);
          G.audio.sfx("fail");

          if (consecutiveMisses >= 3 && !assist) {
            assist = true;
            configureStage();
            G.ui.toast("Почти! Лови зелёную зону — сделал её шире ✨", false);
          } else {
            G.ui.toast("Почти! Лови зелёную зону", false);
          }
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "mirror", "#1d2238", "#2d2a3d");

        const frameVal = Math.floor(t * 2.5);
        const currentCast = [
          { who: "emir", hair: "dark", outfit: "tee_white", x: 68, y: 272, facing: "right", pose },
          { who: "amerlana", hair: "dark", outfit: "black_top_brown_pants", x: 112, y: 272, facing: "left", pose }
        ];

        // Reflected pair inside wavy mirror
        drawMirrorReflection(ctx, G, currentCast, frameVal);

        // Foreground pair
        currentCast.forEach((ch) => {
          G.Sprites.drawChar(ctx, ch.who, ch.x, ch.y, {
            hair: ch.hair,
            outfit: ch.outfit,
            pose: ch.pose,
            frame: frameVal,
            facing: ch.facing
          });
        });

        drawViewfinder(ctx, G);
        drawFlyingPolaroids(ctx);
        drawTimingBar(ctx, G);
      }
    },
    photos: [
      { src: "assets/photos/IMG_6892.jpg", caption: "То самое зеркало у старого дома" },
      { src: "assets/photos/IMG_7728.jpg", caption: "И снова здесь летом" }
    ],
    caption: "То самое зеркало. Там у нас всегда получались лучшие фото"
  });
})();

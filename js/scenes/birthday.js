/* Scene 7: July 25 — Amerlana's birthday ("Задуй свечи") */
(function () {
  const CANDLE_COUNT = 5;
  const CANDLE_OFFSETS = [-24, -12, 0, 12, 24];
  const CANDLE_COLORS = [
    ["#f29bb5", "#fff0f4"],
    ["#ffcf6b", "#fff7d6"],
    ["#7fb8ff", "#e6f2ff"],
    ["#69c98c", "#e4f9ec"],
    ["#f29bb5", "#ffe5ef"]
  ];

  let t = 0;
  let breath = 0;
  let candles = [];        // true = lit, false = out
  let candlesOut = 0;
  let blowPulse = 0;
  let assist = false;
  let assistToastShown = false;
  let elapsed = 0;
  let idleTime = 0;
  let stallCount = 0;
  let puffs = [];
  let wisps = [];
  let btnEl = null;
  let winDelay = -1;

  function cleanupUI() {
    if (btnEl && btnEl.parentNode) btnEl.remove();
    btnEl = null;
  }

  function spawnPuff(x, y) {
    for (let i = 0; i < 4; i++) {
      puffs.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 8,
        vx: (90 - x) * (1.5 + Math.random() * 0.7),
        vy: -16 - Math.random() * 22,
        s: Math.random() < 0.5 ? 2 : 3,
        life: 0.35 + Math.random() * 0.2,
        maxLife: 0.55
      });
    }
  }

  function spawnWisp(cx, cy) {
    wisps.push({
      x: cx,
      y: cy - 2,
      vx: (Math.random() - 0.5) * 8,
      vy: -12 - Math.random() * 10,
      life: 1.1 + Math.random() * 0.6,
      maxLife: 1.7,
      s: Math.random() < 0.5 ? 2 : 3
    });
  }

  function doBlow(G, mg) {
    if (mg.done || winDelay >= 0) return;
    idleTime = 0;
    const gain = assist ? 8 : 7;
    breath = Math.min(100, breath + gain);
    blowPulse = 1;
    G.audio.playTone(220 + breath * 1.4, 0.055, "sine", 0.04, 150);

    // Cute wind puffs blowing from both sides toward the flames
    spawnPuff(48, 152);
    spawnPuff(132, 152);

    // Extinguish one candle per 20% milestone (kept out once extinguished)
    while (candlesOut < CANDLE_COUNT && breath >= (candlesOut + 1) * 20) {
      const idx = candlesOut;
      candles[idx] = false;
      candlesOut++;
      const cx = 90 + CANDLE_OFFSETS[idx];
      const cy = 132;
      G.fx.smoke(cx, cy, 8);
      G.fx.burst(cx, cy, "#ffcf6b", 10);
      G.audio.sfx("sparkle");
      for (let k = 0; k < 5; k++) spawnWisp(cx, cy);
    }

    if (candlesOut >= CANDLE_COUNT) {
      cleanupUI();
      G.fx.confetti(55);
      G.fx.hearts(26, 196, 10);
      G.fx.hearts(154, 196, 10);
      G.ui.toast("С днём рождения, Амерлана! 🎂", true);
      winDelay = 1.25;
    }
  }

  function drawFestiveBackdrop(ctx, G) {
    // Soft ambient fairy-light string along upper frame
    ctx.strokeStyle = "rgba(244,240,232,0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.quadraticCurveTo(90, 82, 180, 62);
    ctx.stroke();

    const bulbColors = ["#ffcf6b", "#f29bb5", "#7fb8ff", "#69c98c", "#ffcf6b", "#f29bb5", "#fff0c2"];
    for (let i = 0; i < bulbColors.length; i++) {
      const u = (i + 0.5) / bulbColors.length;
      const bx = u * 180;
      const by = (1 - u) * (1 - u) * 62 + 2 * (1 - u) * u * 82 + u * u * 62;
      const glow = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.1);
      ctx.fillStyle = `rgba(255,215,120,${(glow * 0.25).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bx, by + 2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bulbColors[i];
      ctx.fillRect(Math.round(bx) - 1, Math.round(by), 3, 4);
    }

    // Subtle floating balloons on left & right margins
    const balloons = [
      { x: 20, y: 112 + Math.sin(t * 1.5) * 3, c: "#f29bb5" },
      { x: 158, y: 108 + Math.sin(t * 1.4 + 1.4) * 3, c: "#ffcf6b" }
    ];
    balloons.forEach((b) => {
      const bx = Math.round(b.x);
      const by = Math.round(b.y);
      ctx.fillStyle = "rgba(244,240,232,0.45)";
      ctx.fillRect(bx, by + 9, 1, 20);
      ctx.fillStyle = "#0b0d1b";
      ctx.beginPath();
      ctx.ellipse(bx, by, 7, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.ellipse(bx, by, 6, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff8f0";
      ctx.fillRect(bx - 3, by - 4, 2, 3);
    });
  }

  function drawCake(ctx) {
    const cx = 90;
    const baseY = 198;

    // Warm candlelight glow radiating across the scene based on lit candles
    const litCount = candles.filter(Boolean).length;
    if (litCount > 0) {
      const rad = 36 + litCount * 10 + Math.sin(t * 8) * 3;
      const alpha = 0.08 + litCount * 0.045;
      const grad = ctx.createRadialGradient(cx, 132, 6, cx, 148, rad);
      grad.addColorStop(0, `rgba(255, 224, 140, ${(alpha + 0.14).toFixed(2)})`);
      grad.addColorStop(0.55, `rgba(255, 175, 92, ${(alpha * 0.7).toFixed(2)})`);
      grad.addColorStop(1, "rgba(255, 175, 92, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(cx - rad, 148 - rad, rad * 2, rad * 2);
    }

    // Small festive table beneath cake
    ctx.fillStyle = "#3a2638";
    ctx.fillRect(38, baseY + 6, 104, 34);
    ctx.fillStyle = "#5c3b55";
    ctx.fillRect(36, baseY + 4, 108, 5);
    ctx.fillStyle = "#f29bb5";
    ctx.fillRect(42, baseY + 9, 96, 3);
    ctx.fillStyle = "#ffcf6b";
    for (let x = 44; x < 136; x += 12) {
      ctx.fillRect(x, baseY + 13, 3, 2);
    }

    // Pedestal cake stand
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(cx - 42, baseY - 1, 84, 6);
    ctx.fillStyle = "#f4f0e8";
    ctx.fillRect(cx - 41, baseY, 82, 4);
    ctx.fillStyle = "#c9c4b8";
    ctx.fillRect(cx - 39, baseY + 3, 78, 1);

    // Lower cake body (big lush pixel sponge cake)
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(cx - 36, baseY - 26, 72, 26);
    ctx.fillStyle = "#e2b087";
    ctx.fillRect(cx - 35, baseY - 25, 70, 24);
    // Shading & sponge texture
    ctx.fillStyle = "#c99268";
    ctx.fillRect(cx - 35, baseY - 6, 70, 5);
    // Pink cream filling stripe
    ctx.fillStyle = "#f29bb5";
    ctx.fillRect(cx - 35, baseY - 14, 70, 4);
    ctx.fillStyle = "#ffd9e4";
    ctx.fillRect(cx - 35, baseY - 14, 70, 1);

    // Lower frosted top + drips
    ctx.fillStyle = "#f4f0e8";
    ctx.fillRect(cx - 36, baseY - 28, 72, 6);
    const dripXs = [-32, -22, -11, 0, 11, 21, 30];
    dripXs.forEach((dx, i) => {
      const dh = 4 + (i % 2) * 3;
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(cx + dx, baseY - 22, 5, dh);
      ctx.fillStyle = "#e5d7e0";
      ctx.fillRect(cx + dx + 1, baseY - 22 + dh - 1, 3, 1);
    });

    // Upper cake tier
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(cx - 30, baseY - 48, 60, 22);
    ctx.fillStyle = "#f7dce6";
    ctx.fillRect(cx - 29, baseY - 47, 58, 20);
    ctx.fillStyle = "#e6b8cb";
    ctx.fillRect(cx - 29, baseY - 32, 58, 5);

    // Cream crown on top tier
    ctx.fillStyle = "#fffaf4";
    ctx.fillRect(cx - 30, baseY - 50, 60, 7);
    ctx.fillStyle = "#f4f0e8";
    for (let dx = -28; dx <= 24; dx += 8) {
      ctx.fillRect(cx + dx, baseY - 44, 5, 4 + ((dx + 28) % 16 === 0 ? 2 : 0));
    }

    // Little sprinkles & peony-pink berries along cake
    const sprinkles = [
      [-22, -19, "#ffcf6b"], [-6, -18, "#7fb8ff"], [14, -19, "#69c98c"], [24, -17, "#e85d7e"],
      [-18, -39, "#e85d7e"], [-4, -37, "#ffcf6b"], [10, -40, "#7fb8ff"], [20, -37, "#69c98c"]
    ];
    sprinkles.forEach(([sx, sy, c]) => {
      ctx.fillStyle = c;
      ctx.fillRect(cx + sx, baseY + sy, 2, 2);
    });

    // Five candles
    for (let i = 0; i < CANDLE_COUNT; i++) {
      const x = cx + CANDLE_OFFSETS[i];
      const topY = baseY - 66;
      const [cMain, cStripe] = CANDLE_COLORS[i];

      // Candle outline & body
      ctx.fillStyle = "#0b0d1b";
      ctx.fillRect(x - 3, topY, 6, 17);
      ctx.fillStyle = cMain;
      ctx.fillRect(x - 2, topY + 1, 4, 15);
      // Stripes
      ctx.fillStyle = cStripe;
      ctx.fillRect(x - 2, topY + 4, 4, 2);
      ctx.fillRect(x - 2, topY + 10, 4, 2);

      // Wick
      ctx.fillStyle = "#2b2430";
      ctx.fillRect(x, topY - 3, 1, 3);

      if (candles[i]) {
        // Animated flickering flame (leans gently when blowing)
        const flick = Math.sin(t * 16 + i * 2.1);
        const lean = blowPulse > 0 ? Math.round((Math.sin(t * 30 + i) * 2) + blowPulse * 2 * (i % 2 === 0 ? 1 : -1)) : (flick > 0.4 ? 1 : (flick < -0.4 ? -1 : 0));
        const fh = 7 + (Math.abs(flick) > 0.6 ? 1 : 0) - Math.round(blowPulse * 2);

        // Warm outer halo
        ctx.fillStyle = "rgba(255, 207, 107, 0.3)";
        ctx.beginPath();
        ctx.arc(x + lean * 0.5, topY - 6, 7, 0, Math.PI * 2);
        ctx.fill();

        // Outer orange flame
        ctx.fillStyle = "#ff8a4c";
        ctx.fillRect(x - 2 + lean, topY - fh - 1, 5, fh);
        ctx.fillRect(x - 1 + lean, topY - fh - 3, 3, 2);
        // Inner yellow flame
        ctx.fillStyle = "#ffcf6b";
        ctx.fillRect(x - 1 + lean, topY - fh, 3, Math.max(3, fh - 2));
        // Bright white core
        ctx.fillStyle = "#fffdf2";
        ctx.fillRect(x, topY - 5, 1, 3);
      } else {
        // Soft fading ember on dark wick
        ctx.fillStyle = "#8a7a7a";
        ctx.fillRect(x, topY - 4, 1, 1);
      }
    }
  }

  Game.registerScene({
    id: "birthday",
    order: 7,
    dateLabel: "25 июля",
    title: "Твой день рождения 🎂",
    bg: "birthday",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_white", x: 68, y: 272, facing: "right" },
      { who: "amerlana", hair: "blonde", outfit: "white_dress", x: 112, y: 272, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "25 июля — твой день. Ровно в полночь: пионы, шары и гирлянды 🎈" },
      { speaker: "Амерлана", text: "Загадываю желание! 🎂" }
    ],
    minigame: {
      hint: "Часто тапай по кнопке или экрану, чтобы задуть все 5 свечей!",
      done: false,
      init(G) {
        const mg = this;
        t = 0;
        breath = 0;
        candles = [true, true, true, true, true];
        candlesOut = 0;
        blowPulse = 0;
        assist = false;
        assistToastShown = false;
        elapsed = 0;
        idleTime = 0;
        stallCount = 0;
        puffs = [];
        wisps = [];
        winDelay = -1;
        cleanupUI();

        // Big thumb-friendly DOM button in #ui-layer
        btnEl = G.ui.el("button", {
          className: "px-btn pink",
          type: "button",
          text: "💨 ДУТЬ!",
          onClick: (e) => {
            e.stopPropagation();
            doBlow(G, mg);
          }
        }, document.getElementById("ui-layer"));
        btnEl.style.position = "absolute";
        btnEl.style.left = "50%";
        btnEl.style.bottom = "18px";
        btnEl.style.transform = "translateX(-50%)";
        btnEl.style.minWidth = "190px";
        btnEl.style.minHeight = "50px";
        btnEl.style.fontSize = "18px";
        btnEl.style.zIndex = "35";
      },
      update(dt, G) {
        if (this.done) {
          cleanupUI();
          return;
        }
        t += dt;
        elapsed += dt;
        idleTime += dt;
        if (blowPulse > 0) blowPulse = Math.max(0, blowPulse - dt * 3.8);

        // Update puffs and smoke wisps
        puffs.forEach((p) => {
          p.life -= dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        });
        puffs = puffs.filter((p) => p.life > 0);

        wisps.forEach((w) => {
          w.life -= dt;
          w.x += (w.vx + Math.sin(t * 6 + w.y * 0.2) * 8) * dt;
          w.y += w.vy * dt;
        });
        wisps = wisps.filter((w) => w.life > 0);

        if (winDelay >= 0) {
          winDelay -= dt;
          if (winDelay <= 0) {
            cleanupUI();
            this.done = true;
          }
          return;
        }

        // Enable soft auto-assist after 5 seconds or if player pauses multiple times
        if (idleTime > 1.8 && breath > 0) {
          stallCount++;
          idleTime = 0;
        }
        if (!assist && (elapsed >= 5 || stallCount >= 2)) {
          assist = true;
          if (!assistToastShown) {
            assistToastShown = true;
            G.ui.toast("Ещё чуть-чуть — свечи почти погасли! 💨", true);
          }
        }

        // Tap anywhere on canvas or press Space / Enter / ArrowUp
        const keyBlow =
          G.input.keyTap === " " ||
          G.input.keyTap === "Enter" ||
          G.input.keyTap === "ArrowUp";
        if (G.input.tap || keyBlow) {
          doBlow(G, this);
        }

        // Gradual breath decay (never drops below a gentle floor behind already-lit candles)
        const decayRate = assist ? 2.8 : 9;
        const floor = Math.max(0, candlesOut * 16);
        if (breath > floor) {
          breath = Math.max(floor, breath - decayRate * dt);
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "birthday", "#1b1f3b", "#2a1e38");
        ctx.fillStyle = "rgba(17, 16, 36, 0.28)";
        ctx.fillRect(0, 0, G.W, G.H);

        drawFestiveBackdrop(ctx, G);

        // Emir & Amerlana standing happily beside the birthday cake
        const bob = Math.floor(t * 3) % 2;
        G.Sprites.drawChar(ctx, "emir", 26, 232, {
          hair: "dark", outfit: "tee_white", pose: candlesOut >= CANDLE_COUNT ? "happy" : "idle", frame: bob, facing: "right"
        });
        G.Sprites.drawChar(ctx, "amerlana", 154, 232, {
          hair: "blonde", outfit: "white_dress", pose: candlesOut >= CANDLE_COUNT ? "happy" : "idle", frame: bob, facing: "left"
        });

        drawCake(ctx);

        // Warm golden wish glow + badge once all 5 candles are blown out
        if (candlesOut >= CANDLE_COUNT) {
          const wg = ctx.createRadialGradient(90, 152, 8, 90, 152, 72);
          wg.addColorStop(0, "rgba(255, 224, 140, 0.34)");
          wg.addColorStop(0.6, "rgba(242, 155, 181, 0.14)");
          wg.addColorStop(1, "rgba(255, 224, 140, 0)");
          ctx.fillStyle = wg;
          ctx.fillRect(18, 80, 144, 144);

          ctx.fillStyle = "#0b0d1b";
          ctx.fillRect(24, 96, 132, 18);
          ctx.fillStyle = "#1f2447";
          ctx.fillRect(23, 95, 132, 18);
          ctx.strokeStyle = "#ffcf6b";
          ctx.lineWidth = 1;
          ctx.strokeRect(23.5, 95.5, 131, 17);
          ctx.fillStyle = "#ffcf6b";
          ctx.font = "bold 8px monospace";
          ctx.textAlign = "center";
          ctx.fillText("Загадай желание… ✨", 89, 107);
        }

        // Smoke wisps rising from blown-out candles
        wisps.forEach((w) => {
          const a = Math.max(0, w.life / w.maxLife) * 0.7;
          ctx.fillStyle = `rgba(220,218,228,${a.toFixed(2)})`;
          ctx.fillRect(Math.round(w.x), Math.round(w.y), w.s, w.s);
        });

        // Air puffs streaming toward candles
        puffs.forEach((p) => {
          const a = Math.max(0, p.life / p.maxLife) * 0.8;
          ctx.fillStyle = `rgba(244,240,232,${a.toFixed(2)})`;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
        });

        // Breath power bar (0..100) with 20% candle markers
        const bx = 28;
        const by = 244;
        const bw = 124;
        const bh = 14;
        ctx.fillStyle = "rgba(17,20,40,0.92)";
        ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        ctx.strokeStyle = "#f4f0e8";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx - 0.5, by - 0.5, bw + 1, bh + 1);

        const fillW = Math.round((bw - 2) * (G.util.clamp(breath, 0, 100) / 100));
        ctx.fillStyle = candlesOut >= CANDLE_COUNT ? "#69c98c" : "#ffcf6b";
        ctx.fillRect(bx + 1, by + 1, fillW, bh - 2);
        if (fillW > 2) {
          ctx.fillStyle = "#fff5cc";
          ctx.fillRect(bx + 1, by + 1, fillW, 3);
        }

        // Milestone notches at 20, 40, 60, 80%
        ctx.fillStyle = "rgba(17,20,40,0.65)";
        for (let m = 1; m < CANDLE_COUNT; m++) {
          const mx = bx + Math.round((bw * m) / CANDLE_COUNT);
          ctx.fillRect(mx, by + 1, 1, bh - 2);
        }

        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#0b0d1b";
        ctx.fillText(`СВЕЧИ ${candlesOut}/5`, bx + bw / 2 + 1, by + 10);
        ctx.fillStyle = "#f4f0e8";
        ctx.fillText(`СВЕЧИ ${candlesOut}/5`, bx + bw / 2, by + 9);
      }
    },
    photos: [
      { src: "assets/photos/IMG_7874.jpg", caption: "Пионы в полночь под гирляндами" },
      { src: "assets/photos/birthday_cake.jpg", caption: "Торт со свечой в караоке" },
      { src: "assets/photos/IMG_8041.jpg", caption: "Ты — самая красивая ✨" }
    ],
    caption: "25 июля — пионы в полночь, торт в караоке и ты — самая красивая"
  });
})();

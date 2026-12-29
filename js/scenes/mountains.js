/* Scene 6: July 6 — Mountains trio ("Перейди ручей") */
(function () {
  const STONES = [
    { x: 78, y: 230, r: 14, ry: 8, period: 4.9, phase: 0.0 },
    { x: 108, y: 207, r: 14, ry: 8, period: 4.7, phase: 1.6 },
    { x: 68, y: 185, r: 13, ry: 8, period: 5.1, phase: 3.1 },
    { x: 110, y: 163, r: 13, ry: 7, period: 4.6, phase: 0.8 },
    { x: 74, y: 142, r: 13, ry: 7, period: 4.8, phase: 2.5 },
    { x: 96, y: 120, r: 14, ry: 7, period: 5.0, phase: 4.0 }
  ];

  const BANK_START = { x: 90, y: 266 };
  const BANK_END = { x: 90, y: 98 };
  const FRIEND_LINES = [
    "Холодная вода!",
    "Осторожно, скользко!",
    "Красавцы!"
  ];

  let t = 0;
  let step = -1;            // -1 = near bank, 0..5 = stones
  let friendStep = -2;      // follows behind couple
  let splashes = 0;
  let assist = false;
  let cheerIdx = 0;
  let lastCheerTime = -10;
  let winDelay = -1;

  // Jump animation state
  let anim = null;          // { kind: "ok"|"splash"|"win", from, to, p, dur, splashFired }
  let fxRipples = [];
  let fxDrops = [];
  let waterLines = [];
  let birds = [];

  function initBirds() {
    birds = [
      { x: 18, y: 54, spd: 12, phase: 0.2 },
      { x: 86, y: 70, spd: 9.5, phase: 1.8 },
      { x: 146, y: 60, spd: 14, phase: 3.4 }
    ];
  }

  function drawBirds(ctx) {
    birds.forEach((b) => {
      const bx = Math.round(b.x);
      const by = Math.round(b.y + Math.sin(t * 2.2 + b.phase) * 2);
      const flap = Math.sin(t * 7 + b.phase) > 0 ? -1 : 1;
      ctx.fillStyle = "rgba(24, 34, 58, 0.85)";
      // Tiny V-shaped pixel bird
      ctx.fillRect(bx, by, 1, 1);
      ctx.fillRect(bx - 2, by + flap, 2, 1);
      ctx.fillRect(bx + 1, by + flap, 2, 1);
      ctx.fillRect(bx - 4, by + flap * 2, 2, 1);
      ctx.fillRect(bx + 3, by + flap * 2, 2, 1);
    });
  }

  function initWater() {
    waterLines = [];
    for (let i = 0; i < 24; i++) {
      waterLines.push({
        x: Math.random() * 180,
        y: 112 + (i * 5.6) + (Math.random() - 0.5) * 3,
        w: 10 + Math.floor(Math.random() * 16),
        spd: 14 + Math.random() * 14,
        light: i % 3 === 0
      });
    }
  }

  function getStoneState(s, now) {
    // Normal: long dry window, clear warning ripples, moderate underwater window
    // Assist (after 3 splashes): stones stay above water much longer
    const dryFrac = assist ? 0.68 : 0.54;
    const warnFrac = assist ? 0.18 : 0.18;
    const cycle = ((now + s.phase) % s.period) / s.period;
    if (cycle < dryFrac) return { state: "dry", u: cycle / dryFrac };
    if (cycle < dryFrac + warnFrac) return { state: "warn", u: (cycle - dryFrac) / warnFrac };
    return { state: "under", u: (cycle - dryFrac - warnFrac) / (1 - dryFrac - warnFrac) };
  }

  function getPosForStep(idx) {
    if (idx <= -1) return { x: BANK_START.x, y: BANK_START.y };
    if (idx >= STONES.length) return { x: BANK_END.x, y: BANK_END.y };
    return { x: STONES[idx].x, y: STONES[idx].y + 2 };
  }

  function spawnRipple(x, y, maxR, color) {
    fxRipples.push({ x, y, r: 4, maxR: maxR || 20, life: 0.75, maxLife: 0.75, c: color || "#e6f8ff" });
  }

  function spawnDrops(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const spd = 22 + Math.random() * 38;
      fxDrops.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y - 2,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.25,
        c: i % 2 === 0 ? "#e6f8ff" : "#7bd7ef"
      });
    }
  }

  function streamBounds(x) {
    const waveTop = Math.round(Math.sin(x * 0.04 + 0.6) * 5);
    const waveBot = Math.round(Math.sin(x * 0.035 + 2.2) * 6);
    return { top: 108 + waveTop, bot: 244 + waveBot };
  }

  function drawStream(ctx, G) {
    // Bank edges + icy water gradient built column-by-column in pixel steps
    for (let x = 0; x < G.W; x += 2) {
      const { top, bot } = streamBounds(x);
      // Far bank shadow & grass highlight
      ctx.fillStyle = "#3f6e33";
      ctx.fillRect(x, top - 16, 2, 16);
      ctx.fillStyle = "#6fa34f";
      ctx.fillRect(x, top - 8, 2, 5);
      ctx.fillStyle = "#b89f74";
      ctx.fillRect(x, top - 3, 2, 3);

      // Near bank sandy rim + lush meadow
      ctx.fillStyle = "#b89f74";
      ctx.fillRect(x, bot, 2, 4);
      ctx.fillStyle = "#619143";
      ctx.fillRect(x, bot + 4, 2, 6);
      ctx.fillStyle = "rgba(69, 110, 48, 0.55)";
      ctx.fillRect(x, bot + 10, 2, 14);

      // Icy water body
      ctx.fillStyle = "#2b7fa6";
      ctx.fillRect(x, top, 2, bot - top);
      ctx.fillStyle = "#3a9fc4";
      ctx.fillRect(x, top + 6, 2, Math.max(4, bot - top - 16));
      ctx.fillStyle = "#246c91";
      ctx.fillRect(x, bot - 8, 2, 8);

      // Foam edge
      if (((x + Math.floor(t * 14)) % 8) < 4) {
        ctx.fillStyle = "#d9f6ff";
        ctx.fillRect(x, top, 2, 2);
      }
      if (((x - Math.floor(t * 12) + 800) % 10) < 4) {
        ctx.fillStyle = "#c4effc";
        ctx.fillRect(x, bot - 2, 2, 2);
      }
    }

    // Little wildflowers on near and far banks
    const flowers = [
      [24, 92, "#ffcf6b"], [40, 96, "#f4f0e8"], [136, 94, "#f4f0e8"], [156, 98, "#f29bb5"],
      [20, 260, "#ffcf6b"], [34, 276, "#f4f0e8"], [148, 262, "#f29bb5"], [162, 278, "#ffcf6b"]
    ];
    flowers.forEach(([fx, fy, c]) => {
      ctx.fillStyle = c;
      ctx.fillRect(fx, fy, 2, 2);
    });

    // Moving water shimmer streaks
    waterLines.forEach((wl) => {
      const bounds = streamBounds(wl.x);
      if (wl.y > bounds.top + 3 && wl.y < bounds.bot - 4) {
        ctx.fillStyle = wl.light ? "rgba(220,248,255,0.68)" : "rgba(123,215,239,0.5)";
        ctx.fillRect(Math.round(wl.x), Math.round(wl.y), wl.w, 1);
      }
    });
  }

  function drawStone(ctx, s, idx, st, isNext) {
    const wobX = st.state === "warn" ? Math.round(Math.sin(t * 28 + idx) * 1.4) : 0;
    const sinkY = st.state === "warn" ? Math.round(st.u * 2) : (st.state === "under" ? 3 : 0);
    const cx = Math.round(s.x + wobX);
    const cy = Math.round(s.y + sinkY);

    // Next-target pulsing ring & subtle arrow marker
    if (isNext && st.state !== "under") {
      const pulse = Math.sin(t * 8) * 1.5;
      ctx.strokeStyle = assist ? "#69c98c" : "#ffcf6b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.r + 3 + pulse, s.ry + 3 + pulse * 0.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Warning blue ripples before submerging
    if (st.state === "warn") {
      const rr = st.u * 11;
      ctx.strokeStyle = `rgba(180,235,255,${(1 - st.u * 0.65).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 1, s.r + rr * 0.8, s.ry + rr * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 1, s.r + rr * 0.35, s.ry + rr * 0.25, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (st.state === "under") {
      // Submerged translucent shadow + animated foam ring
      ctx.fillStyle = "rgba(18, 62, 86, 0.55)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, s.r - 1, s.ry - 1, 0, 0, Math.PI * 2);
      ctx.fill();
      const pulse = (t * 2 + idx * 0.4) % 1;
      ctx.strokeStyle = `rgba(215,245,255,${(0.75 - pulse * 0.55).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.r * (0.55 + pulse * 0.65), s.ry * (0.55 + pulse * 0.65), 0, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }

    // Water shadow beneath dry/warning stone
    ctx.fillStyle = "rgba(14, 48, 68, 0.6)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 3, s.r + 1, s.ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft bright outline when dry
    ctx.fillStyle = st.state === "dry" ? "#f4f0e8" : "#9ec6e0";
    ctx.beginPath();
    ctx.ellipse(cx, cy, s.r + 1, s.ry + 1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stone body
    ctx.fillStyle = st.state === "dry" ? "#b6afa2" : "#6c8ea8";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 1, s.r, s.ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sunlit top surface
    ctx.fillStyle = st.state === "dry" ? "#e8e3d6" : "#96b5cc";
    ctx.beginPath();
    ctx.ellipse(cx - 1, cy - 1, s.r - 2, s.ry - 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle stone highlight pixels
    ctx.fillStyle = st.state === "dry" ? "#fffcf4" : "#cbe0ee";
    ctx.fillRect(cx - 5, cy - 3, 4, 1);
    ctx.fillRect(cx - 2, cy - 4, 3, 1);

    // Next-stone tiny bobbing chevron above target
    if (isNext) {
      const ay = Math.round(cy - s.ry - 9 + Math.sin(t * 7) * 2);
      ctx.fillStyle = "#0b0d1b";
      ctx.fillRect(cx - 4, ay - 1, 8, 5);
      ctx.fillStyle = "#ffcf6b";
      ctx.fillRect(cx - 3, ay, 6, 1);
      ctx.fillRect(cx - 2, ay + 1, 4, 1);
      ctx.fillRect(cx - 1, ay + 2, 2, 1);
    }
  }

  Game.registerScene({
    id: "mountains",
    order: 6,
    dateLabel: "6 июля",
    title: "Горы втроём",
    bg: "mountains",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_beige", x: 52, y: 272, facing: "right" },
      { who: "amerlana", hair: "blonde", outfit: "black_crop", x: 92, y: 272, facing: "left" },
      { who: "friend", x: 132, y: 272, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "Июль. Горы. Мы и мой друг." },
      { speaker: "Друг", text: "Вода ледяная, осторожно!" },
      { speaker: "Амерлана", text: "Попробуем перейти ручей? 🏔️" }
    ],
    minigame: {
      hint: "Тапай, когда следующий камень сухой — перейдём ручей!",
      done: false,
      init() {
        t = 0;
        step = -1;
        friendStep = -2;
        splashes = 0;
        assist = false;
        cheerIdx = 0;
        lastCheerTime = -10;
        winDelay = -1;
        anim = null;
        fxRipples = [];
        fxDrops = [];
        initWater();
        initBirds();
      },
      update(dt, G) {
        if (this.done) return;
        t += dt;

        // Animate stream shimmer
        waterLines.forEach((wl) => {
          wl.x += wl.spd * dt;
          if (wl.x > G.W + 4) wl.x = -wl.w - 4;
        });

        // Animate tiny mountain birds across blue sky
        birds.forEach((b) => {
          b.x += b.spd * dt;
          if (b.x > G.W + 10) b.x = -10;
        });

        // Update ripple & droplet effects
        fxRipples.forEach((r) => {
          r.life -= dt;
          const p = 1 - Math.max(0, r.life / r.maxLife);
          r.r = 4 + (r.maxR - 4) * p;
        });
        fxRipples = fxRipples.filter((r) => r.life > 0);

        fxDrops.forEach((d) => {
          d.life -= dt;
          d.vy += 120 * dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
        });
        fxDrops = fxDrops.filter((d) => d.life > 0);

        // Victory pause after reaching far bank
        if (winDelay >= 0) {
          winDelay -= dt;
          if (winDelay <= 0) {
            this.done = true;
          }
          return;
        }

        // Advance jump animation
        if (anim) {
          anim.p += dt / anim.dur;
          if (anim.kind === "splash" && !anim.splashFired && anim.p >= 0.45) {
            anim.splashFired = true;
            const target = getPosForStep(anim.to);
            spawnRipple(target.x, target.y, 26, "#e6f8ff");
            spawnDrops(target.x, target.y, 12);
            G.fx.burst(target.x, target.y - 4, "#9be8ff", 12);
            G.fx.shake(0.18, 2);
            G.audio.sfx("fail");
            splashes++;
            if (splashes === 3 && !assist) {
              assist = true;
              G.ui.toast("Ой, холодный ручей! Камни держатся дольше 💦", false);
            } else {
              G.ui.toast("Ой, холодный ручей! 💦", false);
            }
          }
          if (anim.p >= 1) {
            if (anim.kind === "ok") {
              step = anim.to;
              friendStep = step - 1;
              const landed = getPosForStep(step);
              spawnRipple(landed.x, landed.y, 16, "#d9f6ff");
              G.audio.sfx("sparkle");

              // Occasional encouraging speech bubble above Friend
              const shouldCheer = (step === 1 || step === 3 || step === 5) && (t - lastCheerTime > 1.4);
              if (shouldCheer) {
                lastCheerTime = t;
                const line = FRIEND_LINES[cheerIdx % FRIEND_LINES.length];
                cheerIdx++;
                const fp = friendStep < -1 ? { x: 132, y: 272 } : getPosForStep(friendStep);
                G.fx.bubble(fp.x, fp.y - 42, line, 1400);
              }

              // Reached 6th stone -> short hop celebration to far bank
              if (step === STONES.length - 1) {
                anim = { kind: "win", from: step, to: STONES.length, p: 0, dur: 0.42, splashFired: false };
                return;
              }
            } else if (anim.kind === "win") {
              step = STONES.length;
              friendStep = STONES.length - 1;
              G.fx.hearts(BANK_END.x, BANK_END.y - 22, 10);
              winDelay = 0.42;
            }
            anim = null;
          }
          return;
        }

        // Player input: tap anywhere or Space / ArrowUp / W / Enter
        const keyJump =
          G.input.keyTap === " " ||
          G.input.keyTap === "ArrowUp" ||
          G.input.keyTap === "w" ||
          G.input.keyTap === "W" ||
          G.input.keyTap === "Enter";

        if (G.input.tap || keyJump) {
          const nextIdx = step + 1;
          if (nextIdx >= STONES.length) return;
          const st = getStoneState(STONES[nextIdx], t);
          G.audio.sfx("tap");
          if (st.state === "under") {
            anim = { kind: "splash", from: step, to: nextIdx, p: 0, dur: 0.46, splashFired: false };
          } else {
            anim = { kind: "ok", from: step, to: nextIdx, p: 0, dur: 0.28, splashFired: false };
          }
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "mountains", "#689ed4", "#598c44");
        drawBirds(ctx);
        // Gentle darkening behind stream area for clear figure-ground contrast
        ctx.fillStyle = "rgba(18, 32, 48, 0.2)";
        ctx.fillRect(0, 96, G.W, 180);

        drawStream(ctx, G);

        // Draw all 6 stepping stones
        const nextIdx = anim ? -1 : step + 1;
        STONES.forEach((s, idx) => {
          const st = getStoneState(s, t);
          drawStone(ctx, s, idx, st, idx === nextIdx);
        });

        // Ripples on water
        fxRipples.forEach((r) => {
          const a = Math.max(0, r.life / r.maxLife);
          ctx.strokeStyle = `rgba(230,248,255,${a.toFixed(2)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, r.r, r.r * 0.55, 0, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Compute character positions
        let couplePos = getPosForStep(step);
        let coupleArc = 0;
        let couplePose = step >= STONES.length ? "happy" : "idle";
        let friendPos = friendStep < -1 ? { x: 132, y: 272 } : getPosForStep(friendStep);
        let friendArc = 0;

        if (anim) {
          const p = G.util.clamp(anim.p, 0, 1);
          if (anim.kind === "ok" || anim.kind === "win") {
            const a = getPosForStep(anim.from);
            const b = getPosForStep(anim.to);
            couplePos = { x: G.util.lerp(a.x, b.x, p), y: G.util.lerp(a.y, b.y, p) };
            coupleArc = Math.sin(p * Math.PI) * 14;
            couplePose = "walk";

            const fa = anim.from - 1 < -1 ? { x: 132, y: 272 } : getPosForStep(anim.from - 1);
            const fb = anim.to - 1 < -1 ? { x: 132, y: 272 } : getPosForStep(anim.to - 1);
            friendPos = { x: G.util.lerp(fa.x, fb.x, p), y: G.util.lerp(fa.y, fb.y, p) };
            friendArc = Math.sin(p * Math.PI) * 11;
          } else if (anim.kind === "splash") {
            const a = getPosForStep(anim.from);
            const b = getPosForStep(anim.to);
            const reach = p < 0.45 ? p / 0.45 : 1 - (p - 0.45) / 0.55;
            const k = reach * 0.85;
            couplePos = { x: G.util.lerp(a.x, b.x, k), y: G.util.lerp(a.y, b.y, k) };
            coupleArc = Math.sin(reach * Math.PI) * 10;
            couplePose = "walk";
          }
        }

        // Draw characters sorted by y (painter's order)
        const actors = [
          {
            who: "friend",
            x: friendPos.x,
            y: friendPos.y - friendArc,
            sortY: friendPos.y,
            opts: { pose: anim && (anim.kind === "ok" || anim.kind === "win") ? "walk" : (step >= STONES.length ? "happy" : "idle"), frame: t * 4, facing: "left" }
          },
          {
            who: "emir",
            x: couplePos.x - 10,
            y: couplePos.y - coupleArc,
            sortY: couplePos.y,
            opts: { hair: "dark", outfit: "tee_beige", pose: couplePose, frame: t * 4, facing: "right" }
          },
          {
            who: "amerlana",
            x: couplePos.x + 10,
            y: couplePos.y - coupleArc,
            sortY: couplePos.y + 0.1,
            opts: { hair: "blonde", outfit: "black_crop", pose: couplePose, frame: t * 4, facing: "left" }
          }
        ];
        actors.sort((a, b) => a.sortY - b.sortY);
        actors.forEach((ac) => G.Sprites.drawChar(ctx, ac.who, ac.x, ac.y, ac.opts));

        // Splash droplets
        fxDrops.forEach((d) => {
          ctx.fillStyle = d.c;
          ctx.fillRect(Math.round(d.x), Math.round(d.y), 2, 2);
        });

        // Progress HUD at bottom
        const cleared = Math.max(0, Math.min(STONES.length, step + 1));
        ctx.fillStyle = "rgba(17,20,40,0.88)";
        ctx.fillRect(36, 294, 108, 18);
        ctx.strokeStyle = "#f4f0e8";
        ctx.lineWidth = 1;
        ctx.strokeRect(36.5, 294.5, 107, 17);

        ctx.fillStyle = "#f4f0e8";
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "left";
        ctx.fillText(`КАМНИ ${cleared}/6`, 43, 306);

        for (let i = 0; i < STONES.length; i++) {
          ctx.fillStyle = i < cleared ? "#69c98c" : (i === cleared ? "#ffcf6b" : "#3f466e");
          ctx.fillRect(101 + i * 6, 300, 4, 6);
        }

        if (assist) {
          ctx.fillStyle = "rgba(105,201,140,0.9)";
          ctx.font = "bold 7px monospace";
          ctx.textAlign = "center";
          ctx.fillText("ПОМОЩЬ ВКЛ", G.W / 2, 289);
        }
      }
    },
    photos: [
      { src: "assets/photos/IMG_7631.jpg", caption: "Ледяной горный ручей" },
      { src: "assets/photos/mountains_trio.jpg", caption: "6 июля — мы втроём в горах" },
      { src: "assets/photos/mountains_meadow.jpg", caption: "Солнечная поляна" }
    ],
    caption: "6 июля — горы, ручей, солнце и мы втроём"
  });
})();

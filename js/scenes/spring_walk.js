/* Scene 2: April night walks — sample rhythm minigame */
(function () {
  const LANE_X = [56, 124];
  const HIT_Y = 236;
  let notes = [];
  let hits = 0;
  let total = 16;
  let spawned = 0;
  let spawnTimer = 0;
  let misses = 0;
  let attempts = 0;
  let feedback = [];
  let t = 0;

  function resetWave() {
    notes = [];
    hits = 0;
    misses = 0;
    spawned = 0;
    spawnTimer = 0.4;
    feedback = [];
    t = 0;
  }

  Game.registerScene({
    id: "spring_walk",
    order: 2,
    dateLabel: "Апрель",
    title: "Ночные прогулки",
    bg: "street",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_white", headphones: true, x: 56, y: 274, facing: "right" },
      { who: "amerlana", hair: "dark", outfit: "black_top_brown_pants", x: 124, y: 274, facing: "left" }
    ],
    intro: [
      "Апрель. Мы гуляли до глубокой ночи…",
      "Наушники на двоих? Нет — две пары 🎧",
      "Лови ноты в такт на наших дорожках!"
    ],
    minigame: {
      hint: "Тапай левую или правую сторону, когда нота дойдёт до линии (нужно 10/16)",
      done: false,
      init(G) {
        attempts = 0;
        resetWave();
      },
      update(dt, G) {
        if (this.done) return;
        t += dt;
        const speed = attempts >= 2 ? 62 : (attempts === 1 ? 74 : 84);
        const hitWin = attempts >= 2 ? 32 : (attempts === 1 ? 26 : 22);
        const interval = attempts >= 2 ? 0.85 : 0.68;

        if (spawned < total) {
          spawnTimer -= dt;
          if (spawnTimer <= 0) {
            spawnTimer = interval;
            const lane = (spawned * 3 + (Math.random() < 0.5 ? 0 : 1)) % 2;
            notes.push({ lane, y: 48, hit: false, missed: false });
            spawned++;
          }
        }

        // Check tap or arrow keys
        let tapLane = -1;
        if (G.input.tap) tapLane = G.input.tap.x < G.W / 2 ? 0 : 1;
        if (G.input.keyTap === "ArrowLeft" || G.input.keyTap === "a") tapLane = 0;
        if (G.input.keyTap === "ArrowRight" || G.input.keyTap === "d") tapLane = 1;

        if (tapLane !== -1) {
          let best = null;
          let bestDist = hitWin + 1;
          for (const n of notes) {
            if (n.hit || n.missed || n.lane !== tapLane) continue;
            const d = Math.abs(n.y - HIT_Y);
            if (d <= hitWin && d < bestDist) {
              bestDist = d;
              best = n;
            }
          }
          if (best) {
            best.hit = true;
            hits++;
            G.audio.playTone(tapLane === 0 ? 523 : 659, 0.08, "triangle", 0.055);
            G.fx.hearts(LANE_X[tapLane], HIT_Y - 8, 3);
            feedback.push({ x: LANE_X[tapLane], y: HIT_Y - 12, text: "♪", c: "#69c98c", life: 0.5 });
          } else {
            G.audio.sfx("tap");
            feedback.push({ x: LANE_X[tapLane], y: HIT_Y - 12, text: "•", c: "#a6adc8", life: 0.28 });
          }
        }

        for (const n of notes) {
          if (n.hit || n.missed) continue;
          n.y += speed * dt;
          if (n.y > HIT_Y + hitWin + 6) {
            n.missed = true;
            misses++;
          }
        }

        feedback.forEach((f) => { f.life -= dt; f.y -= 18 * dt; });
        feedback = feedback.filter((f) => f.life > 0);

        if (hits >= 10) {
          this.done = true;
          return;
        }
        if (spawned >= total && notes.every((n) => n.hit || n.missed)) {
          attempts++;
          G.ui.toast(attempts >= 2 ? "Сделаю чуть медленнее! 🎵" : "Ещё раз, ты сможешь! 🎧", false);
          resetWave();
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "street", "#141831", "#1d2238");

        // Dim overlay so lanes pop cleanly
        ctx.fillStyle = "rgba(17,20,40,0.42)";
        ctx.fillRect(0, 0, G.W, G.H);

        // Two vertical tracks
        LANE_X.forEach((lx, i) => {
          ctx.fillStyle = i === 0 ? "rgba(127,184,255,0.16)" : "rgba(242,155,181,0.16)";
          ctx.fillRect(lx - 18, 42, 36, HIT_Y - 36);
          ctx.fillStyle = i === 0 ? "#7fb8ff" : "#f29bb5";
          ctx.fillRect(lx - 18, HIT_Y, 36, 3);
        });

        // Falling pixel notes
        for (const n of notes) {
          if (n.hit || n.missed) continue;
          const x = LANE_X[n.lane];
          const c = n.lane === 0 ? "#7fb8ff" : "#f29bb5";
          ctx.fillStyle = "#0b0d1b";
          ctx.fillRect(x - 7, Math.round(n.y) - 5, 14, 10);
          ctx.fillStyle = c;
          ctx.fillRect(x - 6, Math.round(n.y) - 4, 12, 8);
          ctx.fillStyle = "#f4f0e8";
          ctx.fillRect(x - 2, Math.round(n.y) - 2, 2, 4);
          ctx.fillRect(x - 2, Math.round(n.y) - 2, 5, 1);
          ctx.fillRect(x + 2, Math.round(n.y) - 2, 2, 4);
        }

        // Floating feedback
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        feedback.forEach((f) => {
          ctx.fillStyle = f.c;
          ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
        });

        // Characters bouncing under their lanes
        const b = Math.floor(t * 4) % 2;
        G.Sprites.drawChar(ctx, "emir", LANE_X[0], 290, {
          hair: "dark", outfit: "tee_white", headphones: true, pose: "idle", frame: b, facing: "right"
        });
        G.Sprites.drawChar(ctx, "amerlana", LANE_X[1], 290, {
          hair: "dark", outfit: "black_top_brown_pants", pose: "idle", frame: b, facing: "left"
        });

        // Score strip
        ctx.fillStyle = "rgba(27,31,59,0.92)";
        ctx.fillRect(58, 300, 64, 14);
        ctx.strokeStyle = "#f4f0e8";
        ctx.lineWidth = 1;
        ctx.strokeRect(58.5, 300.5, 63, 13);
        ctx.fillStyle = "#ffcf6b";
        ctx.fillRect(59, 301, Math.round(62 * Math.min(1, hits / 10)), 12);
        ctx.font = "bold 8px monospace";
        ctx.fillStyle = hits >= 5 ? "#0b0d1b" : "#f4f0e8";
        ctx.fillText(`${hits}/10`, 90, 310);
      }
    },
    photos: [
      { src: "assets/photos/IMG_6118.jpg", caption: "Ночные прогулки и две пары наушников" },
      { src: "assets/photos/IMG_6323.jpg", caption: "Чай на солнечной террасе" },
      { src: "assets/photos/IMG_6391.jpg", caption: "Ночные огни города" }
    ],
    caption: "Наша весна: ночные улицы, чай на солнечной террасе и огни города"
  });
})();

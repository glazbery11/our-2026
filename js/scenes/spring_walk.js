/* Scene 2: April night walks — upgraded rhythm minigame with combo, accuracy & equalizers */
(function () {
  const LANE_X = [56, 124];
  const HIT_Y = 236;
  let notes = [];
  let hits = 0;
  let combo = 0;
  let maxCombo = 0;
  let total = 16;
  let spawned = 0;
  let spawnTimer = 0;
  let misses = 0;
  let attempts = 0;
  let feedback = [];
  let laneFlash = [0, 0];
  let eqLevels = [0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2];
  let t = 0;
  let choosing = false;
  let choiceEl = null;

  function cleanupChoice() {
    if (choiceEl && choiceEl.parentNode) choiceEl.remove();
    choiceEl = null;
    choosing = false;
  }

  function resetWave() {
    notes = [];
    hits = 0;
    combo = 0;
    misses = 0;
    spawned = 0;
    spawnTimer = 0.4;
    feedback = [];
    laneFlash = [0, 0];
    t = 0;
  }

  Game.registerScene({
    id: "spring_walk",
    order: 2,
    dateLabel: "Апрель",
    title: "Ночные прогулки",
    bg: "street",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_white", x: 56, y: 274, facing: "right" },
      { who: "amerlana", hair: "dark", outfit: "black_top_brown_pants", x: 124, y: 274, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "Апрель. Ночная Алматы, фонари и тёплый воздух…" },
      { speaker: "Амерлана", text: "И никуда не хочется спешить ✨" }
    ],
    minigame: {
      hint: "Тапай левую или правую сторону, когда нота дойдёт до линии (нужно 10/16)",
      done: false,
      init(G) {
        attempts = 0;
        maxCombo = 0;
        resetWave();
        cleanupChoice();
        choosing = true;
        G.ui.hint(null);
        choiceEl = G.ui.choice({
          speaker: "Эмир",
          prompt: "Куда свернём на прогулке?",
          options: [
            { label: "По ночному проспекту ✨", value: "Ночной проспект", reply: "Огни, музыка и мы — идеально!", replySpeaker: "Амерлана" },
            { label: "На террасу за чаем ☕", value: "Терраса с чаем", reply: "Тёплый чай и наши разговоры ❤️", replySpeaker: "Амерлана" },
            { label: "Просто идти за руки ❤️", value: "Просто за руки", reply: "Это мой любимый маршрут ✨", replySpeaker: "Амерлана" }
          ],
          onDone: () => {
            cleanupChoice();
            if (!this.done) G.ui.hint(this.hint);
          }
        }, (opt) => {
          if (G.save) G.save.setFlag("walkChoice", opt.value);
          G.fx.bubble(124, 218, "Пойдём! ❤️", 1200);
        });
      },
      update(dt, G) {
        if (this.done) { cleanupChoice(); return; }
        t += dt;
        if (choosing) return;
        const speed = attempts >= 2 ? 62 : (attempts === 1 ? 74 : 84);
        const hitWin = attempts >= 2 ? 32 : (attempts === 1 ? 26 : 22);
        const interval = attempts >= 2 ? 0.85 : 0.68;

        laneFlash[0] = Math.max(0, laneFlash[0] - dt * 4.5);
        laneFlash[1] = Math.max(0, laneFlash[1] - dt * 4.5);

        for (let i = 0; i < eqLevels.length; i++) {
          eqLevels[i] = Math.max(0.15, eqLevels[i] - dt * 2.2);
        }

        if (spawned < total) {
          spawnTimer -= dt;
          if (spawnTimer <= 0) {
            spawnTimer = interval;
            const lane = (spawned * 3 + (Math.random() < 0.5 ? 0 : 1)) % 2;
            notes.push({ lane, y: 48, hit: false, missed: false });
            spawned++;
          }
        }

        let tapLane = -1;
        if (G.input.tap) tapLane = G.input.tap.x < G.W / 2 ? 0 : 1;
        if (G.input.keyTap === "ArrowLeft" || G.input.keyTap === "a") tapLane = 0;
        if (G.input.keyTap === "ArrowRight" || G.input.keyTap === "d") tapLane = 1;

        if (tapLane !== -1) {
          laneFlash[tapLane] = 1;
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
            combo++;
            if (combo > maxCombo) maxCombo = combo;
            const perfect = bestDist <= 8;
            // Bounce the 5 equalizer bars under that lane
            for (let b = 0; b < 5; b++) {
              eqLevels[tapLane * 5 + b] = Math.min(1, 0.55 + Math.random() * 0.45);
            }
            G.audio.playTone(tapLane === 0 ? (perfect ? 587 : 523) : (perfect ? 784 : 659), 0.09, "triangle", 0.055);
            G.fx.hearts(LANE_X[tapLane], HIT_Y - 8, perfect ? 5 : 3);
            feedback.push({
              x: LANE_X[tapLane],
              y: HIT_Y - 12,
              text: perfect ? "ИДЕАЛЬНО!" : "ХОРОШО!",
              c: perfect ? "#ffcf6b" : "#69c98c",
              life: 0.65
            });
          } else {
            combo = 0;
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
            combo = 0;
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
          G.ui.toast(attempts >= 2 ? "Сделаю чуть медленнее! 🎵" : "Ещё раз, ты сможешь! 🎵", false);
          resetWave();
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "street", "#141831", "#1d2238");

        ctx.fillStyle = "rgba(17,20,40,0.42)";
        ctx.fillRect(0, 0, G.W, G.H);

        // Two vertical tracks with tap flash
        LANE_X.forEach((lx, i) => {
          ctx.fillStyle = i === 0 ? "rgba(127,184,255,0.16)" : "rgba(242,155,181,0.16)";
          ctx.fillRect(lx - 18, 42, 36, HIT_Y - 36);

          if (laneFlash[i] > 0.02) {
            const a = laneFlash[i] * 0.28;
            ctx.fillStyle = i === 0
              ? `rgba(127,184,255,${a.toFixed(2)})`
              : `rgba(242,155,181,${a.toFixed(2)})`;
            ctx.fillRect(lx - 18, 42, 36, HIT_Y - 36);
          }

          ctx.fillStyle = laneFlash[i] > 0.2 ? "#fff6d6" : (i === 0 ? "#7fb8ff" : "#f29bb5");
          ctx.fillRect(lx - 18, HIT_Y, 36, 3);

          // 5-bar mini equalizer beneath the hit line
          for (let b = 0; b < 5; b++) {
            const h = Math.round(eqLevels[i * 5 + b] * 12);
            const bx = lx - 14 + b * 6;
            ctx.fillStyle = i === 0 ? "rgba(127,184,255,0.75)" : "rgba(242,155,181,0.75)";
            ctx.fillRect(bx, HIT_Y + 4, 4, h);
          }
        });

        // Combo badge when streak >= 2
        if (combo >= 2) {
          ctx.fillStyle = "rgba(27,31,59,0.92)";
          ctx.fillRect(62, 54, 56, 13);
          ctx.strokeStyle = combo >= 5 ? "#f29bb5" : "#ffcf6b";
          ctx.lineWidth = 1;
          ctx.strokeRect(62.5, 54.5, 55, 12);
          ctx.font = "bold 7px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = combo >= 5 ? "#f29bb5" : "#ffcf6b";
          ctx.fillText(combo >= 5 ? `КОМБО ×${combo}!` : `КОМБО ×${combo}`, 90, 63);
        }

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

        // Floating accuracy feedback
        ctx.font = "bold 7px monospace";
        ctx.textAlign = "center";
        feedback.forEach((f) => {
          ctx.fillStyle = "#0b0d1b";
          ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
          ctx.fillStyle = f.c;
          ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
        });

        // Characters bouncing under their lanes
        const b = Math.floor(t * 4) % 2;
        G.Sprites.drawChar(ctx, "emir", LANE_X[0], 290, {
          hair: "dark", outfit: "tee_white", pose: laneFlash[0] > 0.3 ? "happy" : "idle", frame: b, facing: "right"
        });
        G.Sprites.drawChar(ctx, "amerlana", LANE_X[1], 290, {
          hair: "dark", outfit: "black_top_brown_pants", pose: laneFlash[1] > 0.3 ? "happy" : "idle", frame: b, facing: "left"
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
    outro(G, next) {
      cleanupChoice();
      next();
    },
    photos: [
      { src: "assets/photos/IMG_6118.jpg", caption: "Ночные прогулки по Алматы" },
      { src: "assets/photos/IMG_6323.jpg", caption: "Чай на солнечной террасе" },
      { src: "assets/photos/IMG_6391.jpg", caption: "Ночные огни города" }
    ],
    caption: "Наша весна: ночные улицы, чай на солнечной террасе и огни города"
  });
})();

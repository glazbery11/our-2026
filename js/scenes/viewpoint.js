/* Scene: April 27–28 — Viewpoint over Almaty lights ("Созвездие А + Э") */
(function () {
  // 7 numbered stars arranged in a symmetric heart constellation in the night sky
  const STARS = [
    { id: 1, x: 90,  y: 96 },
    { id: 2, x: 64,  y: 74 },
    { id: 3, x: 44,  y: 98 },
    { id: 4, x: 64,  y: 132 },
    { id: 5, x: 90,  y: 158 },
    { id: 6, x: 116, y: 132 },
    { id: 7, x: 136, y: 98 },
    { id: 8, x: 116, y: 74 }
  ];
  // Use 7 crisp connected heart stars (1..7 -> closes back to 1)
  const HEART_STARS = [
    { id: 1, x: 90,  y: 94 },
    { id: 2, x: 62,  y: 74 },
    { id: 3, x: 44,  y: 102 },
    { id: 4, x: 90,  y: 156 },
    { id: 5, x: 136, y: 102 },
    { id: 6, x: 118, y: 74 },
    { id: 7, x: 90,  y: 122 }
  ];
  // Better intuitive heart loop 1..7 around the perimeter (no crossing)
  const NODES = [
    { id: 1, x: 90,  y: 94 },
    { id: 2, x: 64,  y: 74 },
    { id: 3, x: 42,  y: 100 },
    { id: 4, x: 62,  y: 134 },
    { id: 5, x: 90,  y: 158 },
    { id: 6, x: 118, y: 134 },
    { id: 7, x: 138, y: 100 }
  ];
  // Extra decorative arc to close cleanly when star 7 finishes
  const TOP_RIGHT_APEX = { x: 116, y: 74 };

  let nextIdx = 0; // 0..6
  let misses = 0;
  let t = 0;
  let winDelay = -1;
  let cityBlink = [];

  function initCity() {
    cityBlink = [];
    for (let i = 0; i < 18; i++) {
      cityBlink.push({
        x: 8 + Math.random() * 164,
        y: 174 + Math.random() * 44,
        p: Math.random() * Math.PI * 2,
        c: i % 3 === 0 ? "#ffcf6b" : (i % 3 === 1 ? "#f29bb5" : "#fff6d6")
      });
    }
  }

  Game.registerScene({
    id: "viewpoint",
    order: 3,
    dateLabel: "27–28 апреля",
    title: "Огни Алматы 🌃",
    bg: "viewpoint",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_white", x: 68, y: 270, facing: "right" },
      { who: "amerlana", hair: "dark", outfit: "black_top_brown_pants", x: 112, y: 270, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "Весь ночной город — как на ладони. Смотри, как светится Есентай!" },
      { speaker: "Амерлана", text: "Давай найдём наше созвездие в небе? ✨" }
    ],
    minigame: {
      hint: "Нажимай на звёзды по порядку (1 → 7), чтобы зажечь созвездие ✨",
      done: false,
      init() {
        nextIdx = 0;
        misses = 0;
        t = 0;
        winDelay = -1;
        initCity();
      },
      update(dt, G) {
        if (this.done) return;
        t += dt;

        if (winDelay >= 0) {
          winDelay -= dt;
          if (winDelay <= 0) this.done = true;
          return;
        }

        const keyNext = G.input.keyTap === " " || G.input.keyTap === "Enter";
        if (keyNext && nextIdx < NODES.length) {
          const st = NODES[nextIdx];
          nextIdx++;
          misses = 0;
          G.audio.playTone(480 + nextIdx * 65, 0.1, "triangle", 0.06);
          G.fx.burst(st.x, st.y, "#ffcf6b", 10);
          if (nextIdx >= NODES.length) {
            G.fx.heartFirework(90, 114);
            G.fx.hearts(90, 224, 16);
            G.audio.sfx("success");
            G.ui.toast("Созвездие А + Э зажглось! ✨", true);
            winDelay = 1.2;
          }
          return;
        }

        const tap = G.input.tap;
        if (!tap) return;

        // Check tap against current target star first (generous 20px radius)
        const target = NODES[nextIdx];
        if (!target) return;
        const dist = Math.hypot(tap.x - target.x, tap.y - target.y);
        if (dist <= 22) {
          nextIdx++;
          misses = 0;
          G.audio.playTone(480 + nextIdx * 65, 0.1, "triangle", 0.06);
          G.fx.burst(target.x, target.y, "#ffcf6b", 12);
          G.fx.hearts(target.x, target.y - 4, 3);
          if (nextIdx >= NODES.length) {
            G.fx.heartFirework(90, 114);
            G.fx.hearts(90, 224, 16);
            G.audio.sfx("success");
            G.ui.toast("Созвездие А + Э зажглось! ✨", true);
            winDelay = 1.25;
          }
        } else {
          // Check if player tapped a different star
          const wrongStar = NODES.some((s, i) => i > nextIdx && Math.hypot(tap.x - s.x, tap.y - s.y) <= 18);
          if (wrongStar) {
            misses++;
            G.audio.sfx("fail");
            G.fx.shake(0.14, 1.5);
            G.ui.toast(`Ищи звезду №${target.id}! ✨`, false);
          }
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "viewpoint", "#111428", "#202749");

        // Soft upper sky darken for crisp constellation lines
        ctx.fillStyle = "rgba(11, 14, 30, 0.35)";
        ctx.fillRect(0, 0, G.W, 178);

        // Sparkling city lights below
        cityBlink.forEach((b) => {
          const a = 0.35 + 0.55 * Math.abs(Math.sin(t * 2.2 + b.p));
          ctx.fillStyle = b.c;
          ctx.globalAlpha = a;
          ctx.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
        });
        ctx.globalAlpha = 1;

        // Connected golden constellation lines
        if (nextIdx >= 2) {
          ctx.strokeStyle = winDelay >= 0 ? "#f29bb5" : "#ffcf6b";
          ctx.lineWidth = winDelay >= 0 ? 2 : 1.5;
          ctx.beginPath();
          ctx.moveTo(NODES[0].x, NODES[0].y);
          for (let i = 1; i < nextIdx; i++) {
            ctx.lineTo(NODES[i].x, NODES[i].y);
          }
          if (winDelay >= 0) {
            ctx.lineTo(TOP_RIGHT_APEX.x, TOP_RIGHT_APEX.y);
            ctx.lineTo(NODES[0].x, NODES[0].y);
          }
          ctx.stroke();
        }

        // Glow heart badge after completing
        if (winDelay >= 0) {
          const glowA = 0.22 + 0.12 * Math.sin(t * 6);
          ctx.fillStyle = `rgba(242,155,181,${glowA.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(90, 112, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffcf6b";
          ctx.font = "bold 12px monospace";
          ctx.textAlign = "center";
          ctx.fillText("А + Э", 90, 116);
        }

        // Draw numbered stars
        NODES.forEach((s, i) => {
          const done = i < nextIdx;
          const isCur = i === nextIdx && winDelay < 0;
          const pulse = Math.sin(t * 6 + i);

          if (isCur) {
            const rad = (misses >= 2 ? 13 : 10) + pulse * 2.5;
            ctx.strokeStyle = misses >= 2 ? "#69c98c" : "#ffcf6b";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(s.x, s.y, rad, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Star diamond pixels
          const sz = done ? 4 : (isCur ? 5 : 3);
          ctx.fillStyle = done ? "#ffcf6b" : (isCur ? "#fff6d6" : "rgba(244,240,232,0.75)");
          ctx.fillRect(s.x - sz, s.y - 1, sz * 2 + 1, 3);
          ctx.fillRect(s.x - 1, s.y - sz, 3, sz * 2 + 1);

          // Tiny number badge
          if (!done) {
            ctx.fillStyle = "#0b0d1b";
            ctx.fillRect(s.x - 5, s.y - 16, 10, 9);
            ctx.fillStyle = isCur ? "#ffcf6b" : "#a6adc8";
            ctx.font = "bold 7px monospace";
            ctx.textAlign = "center";
            ctx.fillText(String(s.id), s.x, s.y - 9);
          }
        });

        // Subtle apex star when completed
        if (winDelay >= 0) {
          ctx.fillStyle = "#ffcf6b";
          ctx.fillRect(TOP_RIGHT_APEX.x - 3, TOP_RIGHT_APEX.y - 1, 7, 3);
          ctx.fillRect(TOP_RIGHT_APEX.x - 1, TOP_RIGHT_APEX.y - 3, 3, 7);
        }

        // Couple admiring the view
        const pose = winDelay >= 0 ? "happy" : "idle";
        const f = Math.floor(t * 2.5);
        G.Sprites.drawChar(ctx, "emir", 68, 270, { hair: "dark", outfit: "tee_white", pose, frame: f, facing: "right" });
        G.Sprites.drawChar(ctx, "amerlana", 112, 270, { hair: "dark", outfit: "black_top_brown_pants", pose, frame: f, facing: "left" });

        // Progress strip at bottom
        ctx.fillStyle = "rgba(17,20,40,0.9)";
        ctx.fillRect(46, 294, 88, 15);
        ctx.strokeStyle = "#f4f0e8";
        ctx.lineWidth = 1;
        ctx.strokeRect(46.5, 294.5, 87, 14);
        ctx.fillStyle = "#ffcf6b";
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`ЗВЁЗДЫ ${nextIdx}/${NODES.length}`, 90, 305);
      }
    },
    photos: [
      { src: "assets/photos/IMG_6379.jpg", caption: "27 апреля — огни Алматы и ты" },
      { src: "assets/photos/IMG_6455.jpg", caption: "Вид на Есентай с высоты" },
      { src: "assets/photos/IMG_6456.jpg", caption: "Ночной город у наших ног" },
      { src: "assets/photos/IMG_6391.jpg", caption: "28 апреля — смотровая над огнями" }
    ],
    caption: "27–28 апреля — ночная смотровая, Есентай и весь город для двоих"
  });
})();

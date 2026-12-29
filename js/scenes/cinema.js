/* Scene: July 27 — Movie Theater ("Попкорн в темноте") */
(function () {
  const TARGET = 12;
  const MIN_X = 24;
  const MAX_X = 156;
  const BUCKET_Y = 244;

  let items = [];
  let popups = [];
  let score = 0;
  let phoneHits = 0;
  let assist = false;
  let spawned = 0;
  let cornSpawned = 0;
  let spawnTimer = 0.4;
  let playerX = 90;
  let targetX = 90;
  let bounce = 0;
  let t = 0;

  function spawn() {
    const phoneChance = spawned < 3 ? 0 : (assist ? 0.1 : 0.24);
    const isPhone = Math.random() < phoneChance;
    let kind = isPhone ? "phone" : "corn";
    if (!isPhone) {
      cornSpawned++;
      if (cornSpawned % 4 === 0) kind = "caramel";
    }
    const x = 22 + Math.random() * 136;
    items.push({
      kind,
      x,
      y: 98,
      vy: isPhone ? (assist ? 48 : 66) : 60 + Math.random() * 18,
      done: false
    });
    spawned++;
  }

  function drawCorn(ctx, x, y, caramel) {
    const ox = Math.round(x);
    const oy = Math.round(y);
    ctx.fillStyle = caramel ? "#6e3b14" : "#806626";
    ctx.fillRect(ox - 4, oy - 4, 8, 8);
    ctx.fillStyle = caramel ? "#ff9d3b" : "#fff0a8";
    ctx.fillRect(ox - 3, oy - 3, 6, 6);
    ctx.fillStyle = caramel ? "#ffcf6b" : "#fffdf2";
    ctx.fillRect(ox - 2, oy - 3, 3, 2);
    ctx.fillRect(ox + 1, oy - 1, 2, 2);
  }

  function drawPhone(ctx, x, y) {
    const ox = Math.round(x);
    const oy = Math.round(y);
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(ox - 4, oy - 6, 8, 12);
    ctx.fillStyle = "#e8f2ff";
    ctx.fillRect(ox - 3, oy - 5, 6, 9);
    // Annoying red notification flash
    ctx.fillStyle = Math.floor(t * 10) % 2 === 0 ? "#ff4d6d" : "#7fb8ff";
    ctx.fillRect(ox - 2, oy - 3, 4, 3);
  }

  function drawBucket(ctx, x, y) {
    const ox = Math.round(x);
    const oy = Math.round(y - bounce * 3);
    // Popcorn mound on top
    ctx.fillStyle = "#ffcf6b";
    ctx.fillRect(ox - 11, oy - 6, 22, 6);
    ctx.fillStyle = "#fff5cc";
    ctx.fillRect(ox - 9, oy - 8, 6, 4);
    ctx.fillRect(ox - 1, oy - 9, 6, 5);
    ctx.fillRect(ox + 5, oy - 7, 5, 3);
    // Striped red-and-white bucket
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(ox - 12, oy - 1, 24, 18);
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = s % 2 === 0 ? "#b83b4a" : "#f4f0e8";
      ctx.fillRect(ox - 11 + s * 4.4, oy, 4.4, 16);
    }
    ctx.fillStyle = "#ffcf6b";
    ctx.fillRect(ox - 12, oy - 1, 24, 2);
  }

  Game.registerScene({
    id: "cinema",
    order: 10,
    dateLabel: "27 июля",
    title: "Поход в кино 🎬",
    bg: "cinema",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_dark", x: 68, y: 274, facing: "right" },
      { who: "amerlana", hair: "blonde", outfit: "black_dress", x: 112, y: 274, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "Большой экран, темнота в зале и лучшее место рядом с тобой 🎬" },
      { speaker: "Амерлана", text: "Главное — не уронить наш попкорн! 🍿" }
    ],
    minigame: {
      hint: "Двигай ведёрко влево-вправо: поймай 12 попкорнок, уворачивайся от телефонов!",
      done: false,
      init() {
        items = [];
        popups = [];
        score = 0;
        phoneHits = 0;
        assist = false;
        spawned = 0;
        cornSpawned = 0;
        spawnTimer = 0.35;
        playerX = 90;
        targetX = 90;
        bounce = 0;
        t = 0;
      },
      update(dt, G) {
        if (this.done) return;
        t += dt;
        if (bounce > 0) bounce = Math.max(0, bounce - dt * 5);

        if (G.input.held) targetX = G.util.clamp(G.input.pointer.x, MIN_X, MAX_X);
        else if (G.input.tap) targetX = G.util.clamp(G.input.tap.x, MIN_X, MAX_X);
        if (G.input.keys.ArrowLeft || G.input.keys.a) targetX = G.util.clamp(targetX - 140 * dt, MIN_X, MAX_X);
        if (G.input.keys.ArrowRight || G.input.keys.d) targetX = G.util.clamp(targetX + 140 * dt, MIN_X, MAX_X);

        playerX = G.util.lerp(playerX, targetX, Math.min(1, dt * 13));

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = assist ? 0.5 : 0.62;
          spawn();
        }

        const hitX = assist ? 22 : 17;
        for (const it of items) {
          if (it.done) continue;
          it.y += it.vy * dt;
          if (Math.abs(it.x - playerX) <= hitX && Math.abs(it.y - BUCKET_Y) <= 13) {
            it.done = true;
            if (it.kind === "phone") {
              score = Math.max(0, score - 1);
              phoneHits++;
              G.audio.sfx("fail");
              G.fx.shake(0.2, 2);
              popups.push({ x: playerX, y: BUCKET_Y - 10, text: "-1", c: "#ff4d6d", life: 0.6 });
              if (phoneHits >= 3 && !assist) {
                assist = true;
                G.ui.toast("Тссс! Уберём телефоны подальше 🤫", false);
              } else {
                G.ui.toast("Тссс, убери телефон в зале! 🤫", false);
              }
            } else {
              const caramel = it.kind === "caramel";
              score = Math.min(TARGET, score + (caramel ? 2 : 1));
              bounce = 1;
              G.audio.playTone(caramel ? 740 : 560, 0.08, "triangle", 0.055, caramel ? 980 : 680);
              G.fx.burst(playerX, BUCKET_Y - 4, caramel ? "#ff9d3b" : "#fff0a8", caramel ? 10 : 5);
              popups.push({ x: playerX, y: BUCKET_Y - 12, text: caramel ? "+2 ✨" : "+1", c: caramel ? "#ffcf6b" : "#69c98c", life: 0.6 });
            }
          } else if (it.y > G.H + 12) {
            it.done = true;
          }
        }

        items = items.filter((it) => !it.done);
        popups.forEach((p) => { p.life -= dt; p.y -= 18 * dt; });
        popups = popups.filter((p) => p.life > 0);

        if (score >= TARGET) this.done = true;
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "cinema", "#0f0d1c", "#1c1222");

        // Gentle projector flicker beam over top screen
        const flick = 0.08 + Math.sin(t * 14) * 0.025 + Math.sin(t * 3.1) * 0.025;
        ctx.fillStyle = `rgba(255, 224, 150, ${Math.max(0.03, flick).toFixed(3)})`;
        ctx.fillRect(14, 48, 152, 56);
        ctx.strokeStyle = "rgba(244,240,232,0.28)";
        ctx.lineWidth = 1;
        ctx.strokeRect(14.5, 48.5, 151, 55);

        // Couple peeking from seats
        const f = Math.floor(t * 2);
        G.Sprites.drawChar(ctx, "emir", playerX - 18, 286, { hair: "dark", outfit: "tee_dark", pose: "idle", frame: f, facing: "right" });
        G.Sprites.drawChar(ctx, "amerlana", playerX + 18, 286, { hair: "blonde", outfit: "black_dress", pose: "idle", frame: f, facing: "left" });

        // Falling popcorn & phones
        items.forEach((it) => {
          if (it.kind === "phone") drawPhone(ctx, it.x, it.y);
          else drawCorn(ctx, it.x, it.y, it.kind === "caramel");
        });

        drawBucket(ctx, playerX, BUCKET_Y);

        // Floating popups
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        popups.forEach((p) => {
          ctx.fillStyle = "#0b0d1b";
          ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
          ctx.fillStyle = p.c;
          ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
        });

        // Score HUD
        ctx.fillStyle = "rgba(17,20,40,0.92)";
        ctx.fillRect(44, 297, 92, 14);
        ctx.strokeStyle = "#f4f0e8";
        ctx.lineWidth = 1;
        ctx.strokeRect(44.5, 297.5, 91, 13);
        ctx.fillStyle = "#ffcf6b";
        ctx.fillRect(45, 298, Math.round(90 * Math.min(1, score / TARGET)), 12);
        ctx.fillStyle = score >= 6 ? "#0b0d1b" : "#f4f0e8";
        ctx.font = "bold 8px monospace";
        ctx.fillText(`ПОПКОРН ${score}/${TARGET}`, 90, 307);
      }
    },
    photos: [
      { src: "assets/photos/IMG_8098.jpg", caption: "27 июля — кино в темноте 🎬" }
    ],
    caption: "27 июля — поход в кино, темнота в зале и большой попкорн на двоих"
  });
})();

/* Scene: May–August — Toy Store Claw Machine ("Охота за плюшами") */
(function () {
  const BOX_X = 20;
  const BOX_Y = 72;
  const BOX_W = 140;
  const BOX_H = 152;
  const FLOOR_Y = BOX_Y + BOX_H - 18; // 206
  const RAIL_Y = BOX_Y + 14;          // 86

  let plushies = [];
  let clawX = 90;
  let clawY = RAIL_Y;
  let clawDir = 1;
  let state = "sweep"; // sweep | drop | grab | lift | win
  let grabbed = null;
  let misses = 0;
  let t = 0;
  let btnWrap = null;
  let alive = true;

  function makePlushies() {
    return [
      { id: "capy",    name: "Капибара",          x: 48,  y: FLOOR_Y, caught: false, toast: "Капибара наша! 🧸" },
      { id: "alien",   name: "Зелёный мишка",     x: 90,  y: FLOOR_Y, caught: false, toast: "Зелёный инопланетянин наш! 👽" },
      { id: "hamster", name: "Крутой хомяк",      x: 132, y: FLOOR_Y, caught: false, toast: "Крутой хомяк в кожанке наш! 😎" }
    ];
  }

  function cleanupUI() {
    if (btnWrap && btnWrap.parentNode) btnWrap.remove();
    btnWrap = null;
  }

  function drawPlushie(ctx, p, cx, cy) {
    const x = Math.round(cx);
    const y = Math.round(cy);
    if (p.id === "capy") {
      // Chubby brown capybara with tiny yuzu orange on head
      ctx.fillStyle = "#2b1b12";
      ctx.fillRect(x - 11, y - 10, 22, 18);
      ctx.fillStyle = "#8a5c3a";
      ctx.fillRect(x - 10, y - 9, 20, 16);
      ctx.fillStyle = "#a8764d";
      ctx.fillRect(x - 8, y - 8, 14, 9);
      // Snout
      ctx.fillStyle = "#613d24";
      ctx.fillRect(x - 5, y - 2, 10, 5);
      // Cute dark eyes & nose
      ctx.fillStyle = "#15100c";
      ctx.fillRect(x - 6, y - 5, 2, 2);
      ctx.fillRect(x + 4, y - 5, 2, 2);
      ctx.fillRect(x - 2, y - 1, 1, 2);
      ctx.fillRect(x + 1, y - 1, 1, 2);
      // Ears
      ctx.fillStyle = "#613d24";
      ctx.fillRect(x - 9, y - 12, 4, 3);
      ctx.fillRect(x + 5, y - 12, 4, 3);
      // Cute yellow yuzu orange on top!
      ctx.fillStyle = "#ff9d3b";
      ctx.fillRect(x - 2, y - 14, 5, 5);
      ctx.fillStyle = "#ffcf6b";
      ctx.fillRect(x - 1, y - 13, 2, 2);
      ctx.fillStyle = "#4fa85a";
      ctx.fillRect(x, y - 15, 2, 1);
    } else if (p.id === "alien") {
      // Lime-green alien bear plush with white face & cute antenna
      ctx.fillStyle = "#1c3318";
      ctx.fillRect(x - 10, y - 11, 20, 19);
      ctx.fillStyle = "#7dd959";
      ctx.fillRect(x - 9, y - 10, 18, 17);
      // Cute antenna & ears
      ctx.fillStyle = "#7dd959";
      ctx.fillRect(x - 10, y - 14, 4, 4);
      ctx.fillRect(x + 6, y - 14, 4, 4);
      ctx.fillRect(x - 1, y - 16, 2, 5);
      ctx.fillStyle = "#a8f07d";
      ctx.fillRect(x - 2, y - 18, 4, 3);
      // White plush face & tummy
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(x - 6, y - 7, 12, 8);
      ctx.fillRect(x - 5, y + 2, 10, 5);
      // Eyes & nose
      ctx.fillStyle = "#161418";
      ctx.fillRect(x - 3, y - 4, 2, 2);
      ctx.fillRect(x + 2, y - 4, 2, 2);
      ctx.fillRect(x - 1, y - 1, 2, 1);
    } else {
      // Cool hamster pillow in sunglasses & black biker jacket
      ctx.fillStyle = "#1a1412";
      ctx.fillRect(x - 10, y - 11, 20, 19);
      // Ears
      ctx.fillStyle = "#c98a4a";
      ctx.fillRect(x - 9, y - 14, 4, 4);
      ctx.fillRect(x + 5, y - 14, 4, 4);
      ctx.fillStyle = "#f2a7b5";
      ctx.fillRect(x - 8, y - 13, 2, 2);
      ctx.fillRect(x + 6, y - 13, 2, 2);
      // Fluffy head
      ctx.fillStyle = "#d99d5e";
      ctx.fillRect(x - 9, y - 10, 18, 10);
      ctx.fillStyle = "#f4e6d2";
      ctx.fillRect(x - 5, y - 4, 10, 4);
      // Dark sunglasses!
      ctx.fillStyle = "#0b0d1b";
      ctx.fillRect(x - 8, y - 8, 7, 4);
      ctx.fillRect(x + 1, y - 8, 7, 4);
      ctx.fillRect(x - 1, y - 7, 2, 1);
      ctx.fillStyle = "#7fb8ff";
      ctx.fillRect(x - 7, y - 7, 2, 1);
      ctx.fillRect(x + 2, y - 7, 2, 1);
      // Pink nose
      ctx.fillStyle = "#e8788a";
      ctx.fillRect(x - 1, y - 4, 2, 1);
      // Black biker jacket
      ctx.fillStyle = "#1c1c24";
      ctx.fillRect(x - 9, y, 18, 7);
      ctx.fillStyle = "#8a92a8";
      ctx.fillRect(x - 3, y, 1, 7);
      ctx.fillRect(x + 2, y, 1, 7);
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(x - 1, y + 1, 2, 6);
    }
  }

  function triggerDrop(G) {
    if (state !== "sweep") return;
    state = "drop";
    G.audio.playTone(360, 0.08, "square", 0.035, 220);
  }

  Game.registerScene({
    id: "plushies",
    order: 6,
    dateLabel: "Май · Лето",
    title: "Охота за плюшами 🧸",
    bg: "plushies",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_white", x: 30, y: 274, facing: "right" },
      { who: "amerlana", hair: "dark", outfit: "black_top_brown_pants", x: 150, y: 274, facing: "left" }
    ],
    intro: [
      { speaker: "Амерлана", text: "Смотри, какие плюши! Капибары, зелёный мишка и даже крутой хомяк!" },
      { speaker: "Эмир", text: "Держись — сейчас достанем всех троих 🧸" }
    ],
    minigame: {
      hint: "Жми «ХВАТАЙ!» (или экран / Пробел), когда клешня над игрушкой!",
      done: false,
      init(G) {
        alive = true;
        plushies = makePlushies();
        clawX = 90;
        clawY = RAIL_Y;
        clawDir = 1;
        state = "sweep";
        grabbed = null;
        misses = 0;
        t = 0;
        cleanupUI();

        btnWrap = G.ui.el("div", {
          style: "position:absolute;left:16px;right:16px;bottom:14px;display:flex;justify-content:center;pointer-events:none;z-index:35;"
        }, document.getElementById("ui-layer"));
        G.ui.el("button", {
          type: "button",
          className: "px-btn pink",
          text: "🧸 ХВАТАЙ!",
          style: "width:100%;max-width:260px;min-height:46px;font-size:16px;pointer-events:auto;",
          onClick: (e) => {
            e.stopPropagation();
            triggerDrop(G);
          }
        }, btnWrap);
      },
      update(dt, G) {
        if (this.done) { cleanupUI(); return; }
        t += dt;

        if (state === "sweep") {
          const spd = misses >= 2 ? 48 : 66;
          clawX += clawDir * spd * dt;
          if (clawX >= BOX_X + BOX_W - 18) { clawX = BOX_X + BOX_W - 18; clawDir = -1; }
          if (clawX <= BOX_X + 18) { clawX = BOX_X + 18; clawDir = 1; }

          if ((G.input.tap && G.input.pointer.y < 260) || G.input.keyTap === " " || G.input.keyTap === "Enter") {
            triggerDrop(G);
          }
        } else if (state === "drop") {
          clawY += 118 * dt;
          if (clawY >= FLOOR_Y - 12) {
            clawY = FLOOR_Y - 12;
            const tol = misses >= 2 ? 22 : 16;
            const hit = plushies.find((p) => !p.caught && Math.abs(p.x - clawX) <= tol);
            if (hit) {
              grabbed = hit;
              state = "lift";
              misses = 0;
              G.audio.sfx("sparkle");
            } else {
              misses++;
              G.audio.sfx("fail");
              G.fx.shake(0.16, 1.5);
              G.ui.toast(misses >= 2 ? "Чуть-чуть точнее — захват стал шире! 🧸" : "Промах! Попробуй ещё раз", false);
              state = "lift";
            }
          }
        } else if (state === "lift") {
          clawY -= 105 * dt;
          if (clawY <= RAIL_Y) {
            clawY = RAIL_Y;
            if (grabbed) {
              grabbed.caught = true;
              G.audio.sfx("success");
              G.fx.hearts(clawX, RAIL_Y + 20, 12);
              G.fx.burst(clawX, RAIL_Y + 18, "#ffcf6b", 12);
              G.ui.toast(grabbed.toast, true);
              grabbed = null;
              if (plushies.every((p) => p.caught)) {
                cleanupUI();
                state = "win";
                this.done = true;
                return;
              }
            }
            state = "sweep";
          }
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "plushies", "#1f1833", "#2e1f3a");
        ctx.fillStyle = "rgba(17,14,30,0.36)";
        ctx.fillRect(0, 0, G.W, G.H);

        // Claw machine cabinet shell
        ctx.fillStyle = "#0b0d1b";
        ctx.fillRect(BOX_X - 4, BOX_Y - 12, BOX_W + 8, BOX_H + 20);
        // Header neon marquee
        ctx.fillStyle = "#b83b4a";
        ctx.fillRect(BOX_X - 2, BOX_Y - 10, BOX_W + 4, 14);
        ctx.fillStyle = "#ffcf6b";
        ctx.font = "bold 7px monospace";
        ctx.textAlign = "center";
        const caughtCount = plushies.filter((p) => p.caught).length;
        ctx.fillText(`ИГРУШКИ  ${caughtCount}/3`, 90, BOX_Y);

        // Glass interior
        ctx.fillStyle = "rgba(27, 34, 64, 0.88)";
        ctx.fillRect(BOX_X, BOX_Y + 4, BOX_W, BOX_H - 4);
        // Subtle floor shelf
        ctx.fillStyle = "#3a2d4d";
        ctx.fillRect(BOX_X, FLOOR_Y + 6, BOX_W, 14);
        ctx.fillStyle = "#f29bb5";
        ctx.fillRect(BOX_X, FLOOR_Y + 6, BOX_W, 2);

        // Top rail
        ctx.fillStyle = "#616a8f";
        ctx.fillRect(BOX_X + 4, RAIL_Y - 3, BOX_W - 8, 3);

        // Remaining plushies on floor
        plushies.forEach((p) => {
          if (p.caught || p === grabbed) return;
          drawPlushie(ctx, p, p.x, p.y);
        });

        // Guide laser line while sweeping
        if (state === "sweep") {
          ctx.fillStyle = "rgba(255, 207, 107, 0.25)";
          ctx.fillRect(Math.round(clawX), RAIL_Y + 6, 1, FLOOR_Y - RAIL_Y - 12);
        }

        // Claw cable & carriage
        const cx = Math.round(clawX);
        const cy = Math.round(clawY);
        ctx.fillStyle = "#d9d9e6";
        ctx.fillRect(cx - 1, RAIL_Y, 2, cy - RAIL_Y + 2);
        ctx.fillStyle = "#ffcf6b";
        ctx.fillRect(cx - 5, RAIL_Y - 5, 10, 6);
        // Claw prongs
        const spread = state === "drop" ? 8 : (grabbed ? 4 : 6);
        ctx.fillStyle = "#e8ecf5";
        ctx.fillRect(cx - spread, cy + 2, 2, 8);
        ctx.fillRect(cx + spread - 2, cy + 2, 2, 8);
        ctx.fillRect(cx - spread, cy + 2, spread * 2, 2);
        if (grabbed) {
          drawPlushie(ctx, grabbed, cx, cy + 16);
        }

        // Glass glare streaks
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(BOX_X + 8, BOX_Y + 10, 6, BOX_H - 22);
        ctx.fillRect(BOX_X + 18, BOX_Y + 10, 3, BOX_H - 36);

        // Cabinet gold frame
        ctx.strokeStyle = "#f4f0e8";
        ctx.lineWidth = 2;
        ctx.strokeRect(BOX_X, BOX_Y + 4, BOX_W, BOX_H - 4);

        // Emir & Amerlana cheering beside cabinet
        const pose = caughtCount > 0 && state === "lift" ? "happy" : "idle";
        const f = Math.floor(t * 2.5);
        G.Sprites.drawChar(ctx, "emir", 18, 258, { hair: "dark", outfit: "tee_white", pose, frame: f, facing: "right" });
        G.Sprites.drawChar(ctx, "amerlana", 162, 258, { hair: "dark", outfit: "black_top_brown_pants", pose, frame: f, facing: "left" });
      }
    },
    outro(G, next) {
      alive = false;
      cleanupUI();
      next();
    },
    photos: [
      { src: "assets/photos/IMG_6985.jpg", caption: "21 мая — две гигантские капибары!" },
      { src: "assets/photos/IMG_8092.jpg", caption: "26 июля — зелёный инопланетянин 👽" },
      { src: "assets/photos/IMG_8391.jpg", caption: "19 августа — крутой хомяк в кожанке 😎" }
    ],
    caption: "Капибары, зелёный мишка и крутой хомяк — наши любимые находки!"
  });
})();

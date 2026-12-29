/* Scene: August — Evening Picnic ("Вечерний пикник") */
(function () {
  const ITEMS = [
    { id: "quesadilla", label: "🌮 Кесадильи", x: 90,  y: 162, bubble: "Горячие кесадильи! 🌮" },
    { id: "cookies",    label: "🍪 Печенье",   x: 128, y: 176, bubble: "Ммм, печеньки топ! 🍪" },
    { id: "apricots",   label: "🍑 Абрикосы",  x: 52,  y: 146, bubble: "Сладкие абрикосы! 🍑" },
    { id: "lantern",    label: "🕯️ Фонарик",   x: 124, y: 138, bubble: "Идеальный вечер ❤️" }
  ];

  let stage = 1; // 1 = place items | 2 = share treats
  let placed = {};
  let shared = {};
  let btnWrap = null;
  let t = 0;
  let winDelay = -1;

  function cleanupUI() {
    if (btnWrap && btnWrap.parentNode) btnWrap.remove();
    btnWrap = null;
  }

  function buildButtons(G) {
    cleanupUI();
    btnWrap = G.ui.el("div", {
      style: "position:absolute;left:12px;right:12px;bottom:14px;display:grid;grid-template-columns:1fr 1fr;gap:6px;pointer-events:none;z-index:35;"
    }, document.getElementById("ui-layer"));

    ITEMS.forEach((it) => {
      const b = G.ui.el("button", {
        type: "button",
        className: "px-btn small dark",
        text: it.label,
        style: "width:100%;min-width:0;min-height:42px;font-size:12.5px;pointer-events:auto;"
      }, btnWrap);
      b.addEventListener("click", () => {
        if (stage !== 1 || placed[it.id]) return;
        placed[it.id] = true;
        b.disabled = true;
        b.className = "px-btn small green";
        b.textContent = "✓ " + it.label;
        const n = Object.keys(placed).length;
        G.audio.playTone(480 + n * 65, 0.09, "triangle", 0.055);
        G.fx.burst(it.x, it.y, "#ffcf6b", 10);
        G.fx.hearts(it.x, it.y - 6, 4);

        if (n >= ITEMS.length) {
          cleanupUI();
          stage = 2;
          G.audio.sfx("success");
          G.ui.hint("А теперь угости друг друга — тапни по вкусняшкам на пледе! ✨");
          G.fx.bubble(112, 206, "Как же уютно! 🧺", 1400);
        }
      });
    });
  }

  function shareItem(G, it) {
    if (shared[it.id]) return;
    shared[it.id] = true;
    const n = Object.keys(shared).length;
    G.audio.sfx("sparkle");
    G.fx.hearts(68, 224, 6);
    G.fx.hearts(112, 224, 6);
    G.fx.burst(it.x, it.y, "#f29bb5", 8);
    G.fx.bubble(n % 2 === 0 ? 112 : 68, 206, it.bubble, 1300);

    if (n >= ITEMS.length) {
      G.audio.sfx("success");
      G.fx.confetti(30);
      G.ui.toast("Лучший вечерний пикник! 🧺❤️", true);
      winDelay = 0.95;
    }
  }

  function drawBlanket(ctx) {
    // Cozy cream-and-holiday-red patterned blanket on the park grass
    const x = 24, y = 114, w = 132, h = 98;
    ctx.fillStyle = "rgba(11, 13, 27, 0.45)";
    ctx.fillRect(x + 2, y + 3, w, h);
    ctx.fillStyle = "#e6dac6";
    ctx.fillRect(x, y, w, h);
    // Warm beige subtle weave & little festive stripes
    ctx.fillStyle = "#d4c3aa";
    for (let ry = y + 8; ry < y + h - 4; ry += 16) {
      ctx.fillRect(x + 2, ry, w - 4, 2);
    }
    for (let rx = x + 10; rx < x + w - 4; rx += 20) {
      ctx.fillRect(rx, y + 2, 2, h - 4);
    }
    // Red-and-gold trim matching the festive blanket
    ctx.fillStyle = "#b83b4a";
    ctx.fillRect(x, y, w, 3);
    ctx.fillRect(x, y + h - 3, w, 3);
    ctx.fillStyle = "#d99d5e";
    ctx.fillRect(x + 12, y + 10, 8, 8);
    ctx.fillRect(x + 108, y + 76, 8, 8);
    ctx.fillStyle = "#b83b4a";
    ctx.fillRect(x + 56, y + 86, 5, 5);
    ctx.fillRect(x + 28, y + 74, 4, 4);
  }

  function drawItem(ctx, it) {
    const ox = Math.round(it.x);
    const oy = Math.round(it.y);
    const isPlaced = !!placed[it.id];
    const isShared = !!shared[it.id];

    if (!isPlaced) {
      // Subtle pulsing target ring on the blanket
      const pulse = 0.25 + 0.2 * Math.sin(t * 5 + ox * 0.1);
      ctx.strokeStyle = `rgba(184, 59, 74, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(ox - 12.5, oy - 10.5, 25, 21);
      return;
    }

    if (stage === 2 && !isShared) {
      const p = 0.4 + 0.35 * Math.sin(t * 7 + ox);
      ctx.fillStyle = `rgba(255, 207, 107, ${p.toFixed(2)})`;
      ctx.fillRect(ox - 15, oy - 13, 30, 26);
    }

    if (it.id === "quesadilla") {
      // Foil tray + 3 grilled folded quesadilla triangles with grill marks
      ctx.fillStyle = "#9aa4b8";
      ctx.fillRect(ox - 18, oy - 13, 36, 26);
      ctx.fillStyle = "#dce3f0";
      ctx.fillRect(ox - 16, oy - 11, 32, 22);
      // Warm tortilla triangles
      ctx.fillStyle = "#d99d4e";
      ctx.fillRect(ox - 13, oy - 9, 26, 18);
      ctx.fillStyle = "#f2cf8d";
      ctx.fillRect(ox - 11, oy - 7, 11, 13);
      ctx.fillRect(ox + 1, oy - 6, 10, 12);
      // Grill marks + tiny tomato red filling
      ctx.fillStyle = "#8a4f1f";
      ctx.fillRect(ox - 9, oy - 5, 1, 9);
      ctx.fillRect(ox - 5, oy - 5, 1, 9);
      ctx.fillRect(ox + 4, oy - 4, 1, 8);
      ctx.fillStyle = "#c93838";
      ctx.fillRect(ox - 3, oy + 4, 3, 2);
      ctx.fillRect(ox + 7, oy + 2, 2, 2);
    } else if (it.id === "cookies") {
      // Clear container with chocolate-chip cookies
      ctx.fillStyle = "rgba(180, 198, 218, 0.55)";
      ctx.fillRect(ox - 14, oy - 12, 28, 24);
      ctx.fillStyle = "#5c4028";
      ctx.fillRect(ox - 11, oy - 9, 22, 18);
      // 3 crisp cookies
      [[-5, -3], [4, -4], [0, 3]].forEach(([dx, dy]) => {
        ctx.fillStyle = "#b87e4b";
        ctx.fillRect(ox + dx - 5, oy + dy - 4, 10, 8);
        ctx.fillStyle = "#d9a570";
        ctx.fillRect(ox + dx - 4, oy + dy - 3, 8, 6);
        // Chocolate chips
        ctx.fillStyle = "#2b1a10";
        ctx.fillRect(ox + dx - 2, oy + dy - 1, 2, 2);
        ctx.fillRect(ox + dx + 2, oy + dy + 1, 2, 1);
      });
    } else if (it.id === "apricots") {
      // 4 plump orange apricots in clear bag
      ctx.fillStyle = "rgba(244, 240, 232, 0.25)";
      ctx.fillRect(ox - 13, oy - 11, 26, 22);
      [[-5, -4], [4, -5], [-4, 4], [5, 3]].forEach(([dx, dy]) => {
        ctx.fillStyle = "#d96b27";
        ctx.fillRect(ox + dx - 4, oy + dy - 4, 8, 8);
        ctx.fillStyle = "#ff9d3b";
        ctx.fillRect(ox + dx - 3, oy + dy - 3, 6, 6);
        ctx.fillStyle = "#ffcf6b";
        ctx.fillRect(ox + dx - 2, oy + dy - 2, 2, 2);
      });
    } else if (it.id === "lantern") {
      // Warm glowing mini picnic lantern
      const glowA = 0.22 + 0.1 * Math.sin(t * 7);
      ctx.fillStyle = `rgba(255, 207, 107, ${glowA.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(ox, oy, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#3a2e2a";
      ctx.fillRect(ox - 5, oy - 8, 10, 3);
      ctx.fillRect(ox - 6, oy + 5, 12, 3);
      ctx.fillStyle = "#ffcf6b";
      ctx.fillRect(ox - 4, oy - 5, 8, 10);
      ctx.fillStyle = "#fff6d6";
      ctx.fillRect(ox - 2, oy - 3, 4, 6);
    }

    if (isShared) {
      ctx.fillStyle = "#69c98c";
      ctx.fillRect(ox + 9, oy - 11, 5, 5);
    }
  }

  Game.registerScene({
    id: "picnic",
    order: 11,
    dateLabel: "Август",
    title: "Вечерний пикник 🧺",
    bg: "picnic",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_beige", x: 68, y: 266, facing: "right" },
      { who: "amerlana", hair: "blonde", outfit: "black_top_brown_pants", x: 112, y: 266, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "Августовский вечер, тёплый плед и никакой спешки…" },
      { speaker: "Амерлана", text: "Кесадильи, абрикосы и печеньки — накрываем наш пикник! 🧺" }
    ],
    minigame: {
      hint: "Этап 1: разложи всё на пледе!",
      done: false,
      init(G) {
        stage = 1;
        placed = {};
        shared = {};
        t = 0;
        winDelay = -1;
        buildButtons(G);
      },
      update(dt, G) {
        if (this.done) { cleanupUI(); return; }
        t += dt;
        if (winDelay >= 0) {
          winDelay -= dt;
          if (winDelay <= 0) this.done = true;
          return;
        }
        if (stage === 2) {
          if (G.input.tap) {
            const p = G.input.tap;
            const hit = ITEMS.find((it) => !shared[it.id] && Math.hypot(p.x - it.x, p.y - it.y) <= 22);
            if (hit) shareItem(G, hit);
          }
          if (G.input.keyTap === " " || G.input.keyTap === "Enter") {
            const nextIt = ITEMS.find((it) => !shared[it.id]);
            if (nextIt) shareItem(G, nextIt);
          }
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "picnic", "#161936", "#1f3328");
        drawBlanket(ctx);
        ITEMS.forEach((it) => drawItem(ctx, it));

        const pose = winDelay >= 0 ? "happy" : "idle";
        const f = Math.floor(t * 2.5);
        G.Sprites.drawChar(ctx, "emir", 68, 258, { hair: "dark", outfit: "tee_beige", pose, frame: f, facing: "right" });
        G.Sprites.drawChar(ctx, "amerlana", 112, 258, { hair: "blonde", outfit: "black_top_brown_pants", pose, frame: f, facing: "left" });

        if (stage === 2) {
          const n = Object.keys(shared).length;
          ctx.fillStyle = "rgba(17,20,40,0.9)";
          ctx.fillRect(46, 294, 88, 15);
          ctx.strokeStyle = "#f4f0e8";
          ctx.lineWidth = 1;
          ctx.strokeRect(46.5, 294.5, 87, 14);
          ctx.fillStyle = "#ffcf6b";
          ctx.font = "bold 8px monospace";
          ctx.textAlign = "center";
          ctx.fillText(`УГОЩЕНО ${n}/${ITEMS.length}`, 90, 305);
        }
      }
    },
    outro(G, next) {
      cleanupUI();
      next();
    },
    photos: [
      { src: "assets/photos/picnic.jpg", caption: "Вечерний пикник на пледе: кесадильи, абрикосы и печенье 🍪" }
    ],
    caption: "Вечерний пикник на пледе: кесадильи, абрикосы, печенье и мы"
  });
})();

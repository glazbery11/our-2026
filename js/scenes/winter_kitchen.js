/* Scene: December — Winter Kitchen ("Баклажаны и пельмени") */
(function () {
  const SALAD_STEPS = [
    { id: "eggplant", label: "🍆 Баклажаны", color: "#5e3059", hi: "#914d8a" },
    { id: "tomato",   label: "🍅 Черри",     color: "#c93838", hi: "#ff6b6b" },
    { id: "feta",     label: "🧀 Фета",      color: "#f4f0e8", hi: "#ffffff" },
    { id: "arugula",  label: "🥬 Руккола",   color: "#4d9148", hi: "#78c96b" }
  ];

  const BOARD_CX = 90;
  const BOARD_CY = 158;
  const BOARD_R = 46;

  function makePelmeni() {
    const list = [];
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      list.push({
        x: Math.round(BOARD_CX + Math.cos(a) * 26),
        y: Math.round(BOARD_CY + Math.sin(a) * 26),
        folded: false,
        anim: 0
      });
    }
    return list;
  }

  let stage = 1; // 1 = eggplant salad | 2 = midnight pelmeni
  let saladAdded = [];
  let pelmeni = [];
  let btnWrap = null;
  let t = 0;
  let winDelay = -1;

  function cleanupUI() {
    if (btnWrap && btnWrap.parentNode) btnWrap.remove();
    btnWrap = null;
  }

  function buildSaladUI(G) {
    cleanupUI();
    btnWrap = G.ui.el("div", {
      style: "position:absolute;left:12px;right:12px;bottom:14px;display:grid;grid-template-columns:1fr 1fr;gap:6px;pointer-events:none;z-index:35;"
    }, document.getElementById("ui-layer"));

    SALAD_STEPS.forEach((st, idx) => {
      const b = G.ui.el("button", {
        type: "button",
        className: "px-btn small dark",
        text: st.label,
        style: "width:100%;min-width:0;min-height:42px;font-size:12.5px;pointer-events:auto;"
      }, btnWrap);
      b.addEventListener("click", () => {
        if (stage !== 1 || saladAdded.includes(st.id)) return;
        const expected = SALAD_STEPS[saladAdded.length];
        if (st.id === expected.id) {
          saladAdded.push(st.id);
          b.disabled = true;
          b.className = "px-btn small green";
          b.textContent = "✓ " + st.label;
          G.audio.playTone(460 + saladAdded.length * 70, 0.08, "triangle", 0.055);
          G.fx.burst(90, 152, st.hi, 10);
          if (saladAdded.length >= SALAD_STEPS.length) {
            G.audio.sfx("success");
            G.ui.toast("Салат готов — как в ресторане! 🥗", true);
            cleanupUI();
            setTimeout(() => {
              stage = 2;
              pelmeni = makePelmeni();
              G.ui.hint("Этап 2: тапни или проведи по всем 8 пельмешкам, чтобы слепить! (0/8)");
            }, 650);
          }
        } else {
          G.audio.sfx("fail");
          G.fx.shake(0.15, 1.5);
          G.ui.toast(`Сначала добавь: ${expected.label}!`, false);
        }
      });
      b.dataset.order = String(idx);
    });
  }

  function foldDumpling(G, p) {
    if (p.folded) return;
    p.folded = true;
    p.anim = 0.01;
    const count = pelmeni.filter((d) => d.folded).length;
    G.audio.playTone(500 + count * 48, 0.075, "triangle", 0.055);
    G.fx.burst(p.x, p.y, "#f4f0e8", 6);
    G.ui.hint(`Слепи все пельмешки под кино! (${count}/8)`);
  }

  function drawCircle(ctx, cx, cy, r, c) {
    ctx.fillStyle = c;
    const r2 = r * r;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) ctx.fillRect(cx + dx, cy + dy, 1, 1);
      }
    }
  }

  function drawSaladBowl(ctx) {
    // Glass baking dish in center
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(42, 126, 98, 66);
    ctx.fillStyle = "rgba(218, 232, 245, 0.35)";
    ctx.fillRect(41, 125, 98, 66);
    ctx.fillStyle = "#2b2533";
    ctx.fillRect(46, 130, 88, 56);

    // Draw added ingredients as crisp pixel chunks
    if (saladAdded.includes("eggplant")) {
      const pts = [[54, 140], [72, 148], [94, 138], [112, 152], [60, 166], [84, 168], [106, 166], [76, 136]];
      pts.forEach(([x, y]) => {
        ctx.fillStyle = "#4c2247";
        ctx.fillRect(x, y, 10, 9);
        ctx.fillStyle = "#7d446e";
        ctx.fillRect(x + 1, y + 1, 6, 4);
      });
    }
    if (saladAdded.includes("tomato")) {
      const pts = [[62, 146], [88, 154], [114, 140], [72, 170], [100, 170]];
      pts.forEach(([x, y]) => {
        ctx.fillStyle = "#c93838";
        ctx.fillRect(x, y, 7, 6);
        ctx.fillStyle = "#ff8585";
        ctx.fillRect(x + 1, y + 1, 3, 2);
      });
    }
    if (saladAdded.includes("feta")) {
      const pts = [[56, 154], [82, 142], [104, 146], [92, 164], [118, 160]];
      pts.forEach(([x, y]) => {
        ctx.fillStyle = "#f4f0e8";
        ctx.fillRect(x, y, 8, 7);
        ctx.fillStyle = "#d9d2c4";
        ctx.fillRect(x, y + 6, 8, 1);
      });
    }
    if (saladAdded.includes("arugula")) {
      const pts = [[52, 136], [70, 158], [98, 134], [116, 144], [64, 162], [86, 148], [108, 162]];
      pts.forEach(([x, y]) => {
        ctx.fillStyle = "#4d9148";
        ctx.fillRect(x, y, 10, 3);
        ctx.fillStyle = "#78c96b";
        ctx.fillRect(x + 2, y - 1, 5, 2);
      });
    }

    // Rim highlight
    ctx.strokeStyle = "#f4f0e8";
    ctx.lineWidth = 2;
    ctx.strokeRect(41, 125, 98, 66);

    // Recipe order label above bowl
    ctx.fillStyle = "rgba(17,20,40,0.9)";
    ctx.fillRect(28, 92, 124, 18);
    ctx.strokeStyle = "#ffcf6b";
    ctx.lineWidth = 1;
    ctx.strokeRect(28.5, 92.5, 123, 17);
    ctx.fillStyle = "#ffcf6b";
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`САЛАТ: ${saladAdded.length}/4 · 🍆→🍅→🧀→🥬`, 90, 104);
  }

  function drawPelmeniBoard(ctx) {
    // Cozy movie laptop silhouette at top of table
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(56, 68, 68, 34);
    ctx.fillStyle = "#2b324f";
    ctx.fillRect(58, 70, 64, 28);
    const screenPulse = 0.25 + Math.sin(t * 5) * 0.08;
    ctx.fillStyle = `rgba(255, 198, 112, ${screenPulse.toFixed(2)})`;
    ctx.fillRect(60, 72, 60, 24);
    ctx.fillStyle = "#c9c9d4";
    ctx.fillRect(52, 101, 76, 4);

    // Carved wooden Kazakh board
    drawCircle(ctx, BOARD_CX + 2, BOARD_CY + 3, BOARD_R, "#0b0d1b");
    drawCircle(ctx, BOARD_CX, BOARD_CY, BOARD_R, "#c9a57a");
    drawCircle(ctx, BOARD_CX, BOARD_CY, BOARD_R - 2, "#dfc19a");
    // Subtle carved ring
    ctx.strokeStyle = "rgba(130, 88, 48, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(BOARD_CX, BOARD_CY, BOARD_R - 7, 0, Math.PI * 2);
    ctx.stroke();

    pelmeni.forEach((p) => {
      if (!p.folded) {
        // Flat dough circle + dark meat filling dot
        drawCircle(ctx, p.x, p.y, 9, "#f4ebd8");
        drawCircle(ctx, p.x, p.y, 4, "#8a463f");
        ctx.fillStyle = "#b86b5e";
        ctx.fillRect(p.x - 2, p.y - 2, 2, 2);
        // Pulsing guide dot
        if (Math.floor(t * 4) % 2 === 0) {
          ctx.fillStyle = "#ffcf6b";
          ctx.fillRect(p.x - 1, p.y - 10, 2, 2);
        }
      } else {
        // Plump folded pelmeni crescent!
        drawCircle(ctx, p.x + 1, p.y + 1, 8, "rgba(80,50,25,0.25)");
        drawCircle(ctx, p.x, p.y, 8, "#f0dfc0");
        drawCircle(ctx, p.x - 1, p.y - 1, 6, "#fff7e8");
        ctx.fillStyle = "#c9a87c";
        ctx.fillRect(p.x - 4, p.y + 2, 8, 2);
        ctx.fillRect(p.x - 1, p.y - 1, 2, 3);
      }
    });

    const count = pelmeni.filter((p) => p.folded).length;
    ctx.fillStyle = "rgba(17,20,40,0.92)";
    ctx.fillRect(42, 212, 96, 15);
    ctx.strokeStyle = "#f4f0e8";
    ctx.lineWidth = 1;
    ctx.strokeRect(42.5, 212.5, 95, 14);
    ctx.fillStyle = "#ffcf6b";
    ctx.fillRect(43, 213, Math.round((94 * count) / 8), 13);
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#0b0d1b";
    ctx.fillText(`ПЕЛЬМЕНИ ${count}/8`, 91, 224);
    ctx.fillStyle = "#f4f0e8";
    ctx.fillText(`ПЕЛЬМЕНИ ${count}/8`, 90, 223);
  }

  Game.registerScene({
    id: "winter_kitchen",
    order: 15,
    dateLabel: "Декабрь",
    title: "Баклажаны и пельмени 🥟",
    bg: "winter_kitchen",
    cast: [
      { who: "emir", hair: "dark", outfit: "home", x: 68, y: 274, facing: "right" },
      { who: "amerlana", hair: "pinkpurple", outfit: "home", x: 112, y: 274, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "Холодный декабрь — лучшее время готовить дома вместе!" },
      { speaker: "Амерлана", text: "Сначала наш салат с баклажанами, а потом пельмени под кино 🥟" }
    ],
    minigame: {
      hint: "Этап 1: добавь ингредиенты в салат по порядку (🍆 → 🍅 → 🧀 → 🥬)",
      done: false,
      init(G) {
        stage = 1;
        saladAdded = [];
        pelmeni = makePelmeni();
        t = 0;
        winDelay = -1;
        buildSaladUI(G);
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
          const ptr = G.input.tap || (G.input.held ? G.input.pointer : null);
          if (ptr) {
            pelmeni.forEach((p) => {
              if (!p.folded && Math.hypot(ptr.x - p.x, ptr.y - p.y) <= 13) {
                foldDumpling(G, p);
              }
            });
          }
          if (G.input.keyTap === " " || G.input.keyTap === "Enter") {
            const nextP = pelmeni.find((p) => !p.folded);
            if (nextP) foldDumpling(G, nextP);
          }
          if (pelmeni.every((p) => p.folded)) {
            G.audio.sfx("success");
            G.fx.hearts(90, 158, 18);
            G.ui.toast("Ужин готов — приятного аппетита! 🥟❤️", true);
            winDelay = 0.85;
          }
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "winter_kitchen", "#181d33", "#2b2024");
        ctx.fillStyle = "rgba(17, 15, 28, 0.36)";
        ctx.fillRect(0, 0, G.W, G.H);

        if (stage === 1) drawSaladBowl(ctx);
        else drawPelmeniBoard(ctx);

        const pose = winDelay >= 0 ? "happy" : "idle";
        const f = Math.floor(t * 2.5);
        G.Sprites.drawChar(ctx, "emir", 30, 258, { hair: "dark", outfit: "home", pose, frame: f, facing: "right" });
        G.Sprites.drawChar(ctx, "amerlana", 150, 258, { hair: "pinkpurple", outfit: "home", pose, frame: f, facing: "left" });
      }
    },
    outro(G, next) {
      cleanupUI();
      next();
    },
    photos: [
      { src: "assets/photos/IMG_9838.jpg", caption: "6 декабря — хрустящие баклажаны с фетой" },
      { src: "assets/photos/IMG_9840.jpg", caption: "С рукколой и черри — как в ресторане!" },
      { src: "assets/photos/IMG_0039.jpg", caption: "28 декабря — лепим пельмени ночью под кино" },
      { src: "assets/photos/IMG_0040.jpg", caption: "Идеальные пельмешки на доске 🥟" }
    ],
    caption: "Декабрь дома: хрустящие баклажаны, кино на ноутбуке и домашние пельмени"
  });
})();

/* Scene: 2027 — Our Future Home (live interactive pixel room decorator) */
(function () {
  const STEPS = [
    {
      key: "sofa",
      title: "Выбери наш диван:",
      opts: [
        { id: "beige", label: "Бежевый уют", color: "#d9c3a3", sh: "#b59d7a" },
        { id: "pink",  label: "Пыльно-розовый", color: "#d98ca4", sh: "#ad627a" },
        { id: "navy",  label: "Тёмно-синий", color: "#3d4f80", sh: "#293659" }
      ]
    },
    {
      key: "light",
      title: "Какой свет включим?",
      opts: [
        { id: "garland", label: "Гирлянда ✨" },
        { id: "lamp",    label: "Торшер-луна 🌙" },
        { id: "candles", label: "Свечи 🕯️" }
      ]
    },
    {
      key: "corner",
      title: "Что поставим в уголок?",
      opts: [
        { id: "capy",   label: "Капибара 🧸" },
        { id: "plant",  label: "Цветок 🌿" },
        { id: "books",  label: "Книги 📚" }
      ]
    },
    {
      key: "wall",
      title: "Что повесим на стену?",
      opts: [
        { id: "hands",     label: "«А + Э» 🎨" },
        { id: "polaroids", label: "Полароиды 📸" },
        { id: "neon",      label: "Неон «2027» ✨" }
      ]
    }
  ];

  let stepIdx = 0;
  let picks = {};
  let uiWrap = null;
  let t = 0;
  let finishDelay = -1;

  function cleanupUI() {
    if (uiWrap && uiWrap.parentNode) uiWrap.remove();
    uiWrap = null;
  }

  function drawDecorations(ctx) {
    // 1. Sofa (center floor x: 48..132, y: 188..218)
    if (picks.sofa) {
      const def = STEPS[0].opts.find((o) => o.id === picks.sofa) || STEPS[0].opts[0];
      ctx.fillStyle = "#0b0d1b";
      ctx.fillRect(47, 189, 86, 30);
      ctx.fillStyle = def.sh;
      ctx.fillRect(48, 190, 84, 28);
      ctx.fillStyle = def.color;
      ctx.fillRect(52, 192, 76, 16);
      ctx.fillRect(48, 198, 84, 14);
      // Armrests & cushions
      ctx.fillStyle = def.sh;
      ctx.fillRect(48, 198, 7, 16);
      ctx.fillRect(125, 198, 7, 16);
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(58, 196, 10, 9);
      ctx.fillStyle = "#f29bb5";
      ctx.fillRect(112, 196, 10, 9);
    }

    // 2. Lighting
    if (picks.light === "garland") {
      ctx.strokeStyle = "rgba(244,240,232,0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(10, 74);
      ctx.quadraticCurveTo(90, 98, 170, 74);
      ctx.stroke();
      const cols = ["#ffcf6b", "#f29bb5", "#fff6d6", "#ffcf6b", "#7fb8ff", "#ffcf6b", "#f29bb5"];
      cols.forEach((c, i) => {
        const u = (i + 0.5) / cols.length;
        const bx = 10 + u * 160;
        const by = (1 - u) * (1 - u) * 74 + 2 * (1 - u) * u * 98 + u * u * 74;
        ctx.fillStyle = `rgba(255, 214, 118, ${(0.22 + 0.1 * Math.sin(t * 4 + i)).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(bx, by + 2, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c;
        ctx.fillRect(Math.round(bx) - 1, Math.round(by), 3, 4);
      });
    } else if (picks.light === "lamp") {
      ctx.fillStyle = "#4d3e38";
      ctx.fillRect(26, 152, 2, 78);
      ctx.fillRect(20, 228, 14, 3);
      ctx.fillStyle = "rgba(255, 224, 148, 0.25)";
      ctx.beginPath(); ctx.arc(27, 148, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff3cc";
      ctx.fillRect(20, 142, 14, 12);
      ctx.fillStyle = "#ffcf6b";
      ctx.fillRect(22, 144, 10, 8);
    } else if (picks.light === "candles") {
      [[24, 218], [32, 222], [148, 218], [156, 222]].forEach(([x, y], i) => {
        ctx.fillStyle = "rgba(255,207,107,0.28)";
        ctx.beginPath(); ctx.arc(x + 2, y - 4, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f4f0e8";
        ctx.fillRect(x, y, 4, 9);
        ctx.fillStyle = Math.floor(t * 10 + i) % 2 === 0 ? "#ffcf6b" : "#ff9d3b";
        ctx.fillRect(x + 1, y - 4, 2, 4);
      });
    }

    // 3. Cozy corner (right side x: 140..164, y: 194..232)
    if (picks.corner === "capy") {
      ctx.fillStyle = "#8a5c3a";
      ctx.fillRect(142, 214, 18, 14);
      ctx.fillStyle = "#a8764d";
      ctx.fillRect(144, 215, 12, 8);
      ctx.fillStyle = "#15100c";
      ctx.fillRect(146, 218, 2, 2);
      ctx.fillRect(154, 218, 2, 2);
      ctx.fillStyle = "#ff9d3b";
      ctx.fillRect(149, 210, 4, 4);
    } else if (picks.corner === "plant") {
      ctx.fillStyle = "#b86a4b";
      ctx.fillRect(144, 216, 14, 14);
      ctx.fillStyle = "#4d9148";
      ctx.fillRect(148, 198, 6, 18);
      ctx.fillRect(140, 204, 8, 6);
      ctx.fillRect(154, 202, 8, 6);
      ctx.fillStyle = "#78c96b";
      ctx.fillRect(144, 194, 12, 5);
    } else if (picks.corner === "books") {
      ctx.fillStyle = "#6e472d";
      ctx.fillRect(140, 182, 22, 48);
      ctx.fillStyle = "#4d301d";
      ctx.fillRect(142, 184, 18, 12);
      ctx.fillRect(142, 199, 18, 12);
      ctx.fillRect(142, 214, 18, 12);
      const bookCols = ["#b83b4a", "#7fb8ff", "#69c98c", "#ffcf6b", "#f29bb5"];
      bookCols.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(143 + i * 3, 187, 2, 9);
        ctx.fillRect(144 + i * 3, 202, 2, 9);
      });
    }

    // 4. Wall art (center wall y: 120..158)
    if (picks.wall === "hands") {
      ctx.fillStyle = "#6e472d";
      ctx.fillRect(72, 122, 36, 40);
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(75, 125, 30, 34);
      ctx.fillStyle = "#4eb877";
      ctx.fillRect(80, 134, 10, 14);
      ctx.fillStyle = "#ea86a8";
      ctx.fillRect(88, 136, 10, 12);
      ctx.fillStyle = "#1b1f3b";
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillText("А+Э", 90, 156);
    } else if (picks.wall === "polaroids") {
      [[64, 124, "#f29bb5"], [86, 120, "#ffcf6b"], [108, 126, "#7fb8ff"]].forEach(([x, y, c]) => {
        ctx.fillStyle = "#f4f0e8";
        ctx.fillRect(x, y, 16, 20);
        ctx.fillStyle = c;
        ctx.fillRect(x + 2, y + 2, 12, 12);
      });
    } else if (picks.wall === "neon") {
      ctx.fillStyle = "rgba(242,155,181,0.22)";
      ctx.fillRect(62, 126, 56, 20);
      ctx.strokeStyle = "#f29bb5";
      ctx.lineWidth = 1;
      ctx.strokeRect(62.5, 126.5, 55, 19);
      ctx.fillStyle = "#ffcf6b";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText("2027 ♥", 90, 140);
    }
  }

  function renderStep(G, mg) {
    cleanupUI();
    if (stepIdx >= STEPS.length) {
      G.save.setFlag("dreamRoom", Object.assign({}, picks));
      G.audio.sfx("success");
      G.fx.hearts(90, 200, 18);
      G.fx.confetti(30);
      G.ui.toast("Наш уютный дом мечты готов! 🏠✨", true);
      finishDelay = 1.15;
      return;
    }

    const st = STEPS[stepIdx];
    uiWrap = G.ui.el("div", { className: "dreams-bar" }, document.getElementById("ui-layer"));
    G.ui.el("div", { className: "dreams-title", text: `${stepIdx + 1}/${STEPS.length} · ${st.title}` }, uiWrap);
    const row = G.ui.el("div", { className: "dreams-opts" }, uiWrap);
    st.opts.forEach((opt) => {
      const btn = G.ui.el("button", {
        type: "button",
        className: "px-btn small dark",
        text: opt.label,
        onClick: () => {
          picks[st.key] = opt.id;
          G.audio.sfx("sparkle");
          G.fx.burst(90, 180, "#ffcf6b", 10);
          stepIdx++;
          renderStep(G, mg);
        }
      }, row);
      btn.style.flex = "1";
      btn.style.minWidth = "0";
      btn.style.fontSize = "11px";
      btn.style.padding = "4px 3px";
      btn.style.minHeight = "38px";
    });
  }

  Game.registerScene({
    id: "dreams",
    order: 16,
    dateLabel: "2027",
    title: "Наш будущий дом 🏠",
    bg: "dreams",
    cast: [
      { who: "emir", hair: "dark", outfit: "winter", x: 68, y: 274, facing: "right" },
      { who: "amerlana", hair: "pinkpurple", outfit: "winter", x: 112, y: 274, facing: "left" }
    ],
    intro: [
      { speaker: "Амерлана", text: "А представь нашу уютную комнату в 2027…" },
      { speaker: "Эмир", text: "Давай прямо сейчас обустроим её вместе! 🏠" }
    ],
    minigame: {
      hint: "Выбирай детали — комната меняется прямо на глазах!",
      done: false,
      init(G) {
        stepIdx = 0;
        picks = G.save.getFlag("dreamRoom") || {};
        // Start fresh for interactive fun
        picks = {};
        t = 0;
        finishDelay = -1;
        renderStep(G, this);
      },
      update(dt) {
        if (this.done) { cleanupUI(); return; }
        t += dt;
        if (finishDelay >= 0) {
          finishDelay -= dt;
          if (finishDelay <= 0) this.done = true;
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "dreams", "#161932", "#2b2438");
        drawDecorations(ctx);
        const pose = finishDelay >= 0 ? "happy" : "idle";
        const f = Math.floor(t * 2.5);
        G.Sprites.drawChar(ctx, "emir", 68, 260, { hair: "dark", outfit: "winter", pose, frame: f, facing: "right" });
        G.Sprites.drawChar(ctx, "amerlana", 112, 260, { hair: "pinkpurple", outfit: "winter", pose, frame: f, facing: "left" });
      }
    },
    outro(G, next) {
      cleanupUI();
      next();
    },
    photos: [],
    caption: ""
  });
})();

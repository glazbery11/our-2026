/* Scene 11: December — New Year Finale + downloadable 1080x1920 story postcard */
(function () {
  const MESSAGE = "Спасибо за этот год. Увидимся в следующем, и после него, и так до конца жизни. Ты — лучшее, что произошло со мной в этом году.";
  const SIGNATURE = "— Эмир";

  let step = "walk"; // walk | hug | handprints | polaroid | card
  let handStage = 0; // 0 = empty | 1 = Emir green | 2 = + Amerlana pink | 3 = signed
  let handBtnWrap = null;
  let handBtnEl = null;
  let handFinishTimer = -1;
  let emirX = -12;
  let amerX = 192;
  let t = 0;
  let hugTimer = 0;
  let typeTimer = null;
  let cardShown = false;

  function cleanupHandUI() {
    if (handBtnWrap && handBtnWrap.parentNode) handBtnWrap.remove();
    handBtnWrap = null;
    handBtnEl = null;
  }

  function drawPixelHand(ctx, cx, cy, scale, colMain, colLight, colShadow) {
    const s = scale || 1;
    const ox = Math.round(cx);
    const oy = Math.round(cy);
    const px = (x, y, w, h, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(ox + x * s), Math.round(oy + y * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)));
    };
    // Subtle dark shadow for contrast
    px(-11, -2, 22, 16, colShadow);
    // Palm
    px(-10, -3, 20, 16, colMain);
    px(-8, 13, 16, 4, colMain);
    px(-7, -1, 10, 10, colLight);
    // 5 fingers (thumb, index, middle, ring, pinky)
    px(-15, 2, 5, 10, colMain);
    px(-16, -2, 4, 6, colMain);
    px(-10, -18, 4, 16, colMain);
    px(-5, -23, 4, 21, colMain);
    px(1, -21, 4, 19, colMain);
    px(6, -15, 4, 13, colMain);
    // Finger highlights
    px(-9, -16, 2, 8, colLight);
    px(-4, -21, 2, 10, colLight);
    px(2, -19, 2, 9, colLight);
    px(7, -13, 2, 6, colLight);
    px(-14, -1, 2, 4, colLight);
  }

  function drawHandprintsFrame(ctx, G) {
    // Soft night dim so the keepsake frame pops
    ctx.fillStyle = "rgba(11, 13, 27, 0.56)";
    ctx.fillRect(0, 0, G.W, G.H);

    // Outer wooden pixel frame (x: 32..148, y: 80..220)
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(32, 80, 118, 142);
    ctx.fillStyle = "#6e472d";
    ctx.fillRect(31, 79, 118, 142);
    ctx.fillStyle = "#946341";
    ctx.fillRect(32, 80, 116, 4);
    ctx.fillRect(32, 80, 4, 140);
    ctx.fillStyle = "#4d301d";
    ctx.fillRect(32, 216, 116, 4);
    ctx.fillRect(144, 80, 4, 140);

    // White sheet (x: 36..144, y: 84..216)
    ctx.fillStyle = "#f4f0e8";
    ctx.fillRect(36, 84, 108, 132);
    ctx.fillStyle = "#e8e0d0";
    ctx.fillRect(36, 212, 108, 4);
    ctx.fillRect(140, 84, 4, 132);

    // Top tiny title strip when empty
    if (handStage === 0) {
      ctx.fillStyle = "#8a8599";
      ctx.font = "bold 7px monospace";
      ctx.textAlign = "center";
      ctx.fillText("НАША ПАМЯТЬ 2026", 90, 148);
      ctx.fillStyle = "#c9c0b1";
      ctx.fillRect(58, 156, 64, 1);
    }

    // Step 1: Emir's green handprint
    if (handStage >= 1) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      drawPixelHand(ctx, 84, 152, 1.32, "#4eb877", "#7ad69c", "rgba(25,75,45,0.22)");
      ctx.restore();
    }

    // Step 2: Amerlana's smaller pink handprint layered slightly on top
    if (handStage >= 2) {
      ctx.save();
      ctx.globalAlpha = 0.86;
      drawPixelHand(ctx, 96, 158, 1.0, "#ea86a8", "#ffc2d6", "rgba(120,40,70,0.2)");
      ctx.restore();
    }

    // Step 3: Fingerprints at top + "А + Э" signature & hearts at bottom
    if (handStage >= 3) {
      // Magenta & blue fingerprints
      ctx.fillStyle = "#d95b96";
      ctx.fillRect(56, 97, 8, 11);
      ctx.fillRect(57, 95, 6, 15);
      ctx.fillStyle = "#f29bb5";
      ctx.fillRect(58, 98, 2, 5);
      ctx.fillStyle = "#5c8ee6";
      ctx.fillRect(114, 97, 8, 11);
      ctx.fillRect(115, 95, 6, 15);
      ctx.fillStyle = "#8fb8ff";
      ctx.fillRect(116, 98, 2, 5);

      // Tiny hearts between fingerprints
      G.util.drawHeart(ctx, 79, 98, "#e85d7e", 1);
      G.util.drawHeart(ctx, 93, 98, "#ffcf6b", 1);

      // Signature at bottom
      ctx.fillStyle = "#1b1f3b";
      ctx.font = "bold 14px monospace";
      ctx.textAlign = "center";
      ctx.fillText("А + Э", 90, 204);
      G.util.drawHeart(ctx, 50, 195, "#e85d7e", 1);
      G.util.drawHeart(ctx, 123, 195, "#e85d7e", 1);
    }

    // Caption above frame
    ctx.fillStyle = "#ffcf6b";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillText("ОСТАВИМ СЛЕД НА ПАМЯТЬ", 90, 68);
  }

  function advanceHandprints(G) {
    if (step !== "handprints" || handStage >= 3) return;
    handStage++;
    G.audio.sfx("sparkle");
    G.fx.vibrate(18);
    if (handStage === 1) {
      G.fx.hearts(84, 146, 8);
      if (handBtnEl) {
        handBtnEl.textContent = "Приложить ладонь Амерланы 🩷";
        handBtnEl.className = "px-btn pink";
      }
    } else if (handStage === 2) {
      G.fx.hearts(96, 152, 12);
      if (handBtnEl) {
        handBtnEl.textContent = "Подписать «А + Э» ✨";
        handBtnEl.className = "px-btn";
      }
    } else if (handStage === 3) {
      G.fx.flash(0.85);
      G.fx.hearts(90, 142, 18);
      G.fx.burst(90, 150, "#ffcf6b", 14);
      cleanupHandUI();
      handFinishTimer = 0.95;
    }
  }

  function startHandprints(G) {
    step = "handprints";
    handStage = 0;
    handFinishTimer = -1;
    cleanupHandUI();
    const uiLayer = document.getElementById("ui-layer");
    if (!uiLayer) return;
    handBtnWrap = G.ui.el("div", {
      style: "position:absolute;left:12px;right:12px;bottom:24px;display:flex;justify-content:center;pointer-events:none;z-index:38;"
    }, uiLayer);
    handBtnEl = G.ui.el("button", {
      className: "px-btn green",
      type: "button",
      text: "Приложить ладонь Эмира 💚",
      style: "width:100%;max-width:292px;min-height:46px;font-size:14.5px;pointer-events:auto;",
      onClick: (e) => {
        e.stopPropagation();
        advanceHandprints(G);
      }
    }, handBtnWrap);
  }

  function clearTypeTimer() {
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
  }

  function pluralDays(n) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return "день";
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "дня";
    return "дней";
  }

  function daysTogether() {
    const start = new Date(2026, 2, 29);
    const now = new Date();
    const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const nowUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(1, Math.floor((nowUtc - startUtc) / 86400000));
  }

  function wrapText(c, text, maxW) {
    const words = text.split(" ");
    const lines = [];
    let line = "";
    words.forEach((w) => {
      const test = line ? line + " " + w : w;
      if (c.measureText(test).width > maxW && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function generatePostcardDataUrl(G) {
    const cw = 1080;
    const ch = 1920;
    const oc = document.createElement("canvas");
    oc.width = cw;
    oc.height = ch;
    const c = oc.getContext("2d");
    c.imageSmoothingEnabled = false;

    // 1. Background (crisp scaled pixel art)
    const bg = G.assets.loadImage("assets/bg/newyear.png");
    if (bg && bg._loaded) {
      c.drawImage(bg, 0, 0, cw, ch);
    } else {
      const g = c.createLinearGradient(0, 0, 0, ch);
      g.addColorStop(0, "#111428");
      g.addColorStop(1, "#1b1f3b");
      c.fillStyle = g;
      c.fillRect(0, 0, cw, ch);
    }

    // Soft top vignette so text pops
    const topGrad = c.createLinearGradient(0, 0, 0, 1080);
    topGrad.addColorStop(0, "rgba(17,20,40,0.68)");
    topGrad.addColorStop(1, "rgba(17,20,40,0)");
    c.fillStyle = topGrad;
    c.fillRect(0, 0, cw, 1080);

    // 2. Pixel snowflakes & heart fireworks
    const snowCoords = [
      [120, 140], [260, 88], [410, 190], [640, 110], [890, 155], [980, 90],
      [160, 340], [920, 310], [80, 520], [990, 560], [210, 960], [870, 990]
    ];
    snowCoords.forEach(([x, y], i) => {
      c.fillStyle = i % 3 === 0 ? "rgba(255,207,107,0.85)" : "rgba(244,240,232,0.85)";
      c.fillRect(x, y, i % 2 === 0 ? 12 : 8, i % 2 === 0 ? 12 : 8);
    });

    // Heart fireworks on left/right sky
    const drawSkyBurst = (bx, by, col) => {
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        const dist = 54 + (i % 2) * 18;
        c.fillStyle = col;
        c.fillRect(Math.round(bx + Math.cos(a) * dist), Math.round(by + Math.sin(a) * dist), 10, 10);
      }
      c.fillStyle = "#fff6d6";
      c.fillRect(bx - 6, by - 6, 12, 12);
    };
    drawSkyBurst(210, 220, "#ffcf6b");
    drawSkyBurst(875, 250, "#f29bb5");

    // 3. Outer pixel frame
    c.strokeStyle = "#f4f0e8";
    c.lineWidth = 10;
    c.strokeRect(42, 42, cw - 84, ch - 84);
    c.strokeStyle = "rgba(255,207,107,0.55)";
    c.lineWidth = 4;
    c.strokeRect(60, 60, cw - 120, ch - 120);

    // 4. Top header badge & days counter
    const fontFamily = '"PixelBody", "PixelRetro", monospace';
    c.textAlign = "center";

    // Red badge
    c.fillStyle = "#0b0d1b";
    c.fillRect(cw / 2 - 200 + 10, 140 + 10, 400, 74);
    c.fillStyle = "#b83b4a";
    c.fillRect(cw / 2 - 200, 140, 400, 74);
    c.strokeStyle = "#f4f0e8";
    c.lineWidth = 6;
    c.strokeRect(cw / 2 - 200, 140, 400, 74);
    c.fillStyle = "#f4f0e8";
    c.font = `700 40px ${fontFamily}`;
    c.fillText("А + Э · 2026", cw / 2, 190);

    // Couple title
    c.fillStyle = "#0b0d1b";
    c.font = `700 78px ${fontFamily}`;
    c.fillText("Амерлана & Эмир", cw / 2 + 6, 316 + 6);
    c.fillStyle = "#f4f0e8";
    c.fillText("Амерлана & Эмир", cw / 2, 316);

    const d = daysTogether();
    c.fillStyle = "#f29bb5";
    c.font = `700 42px ${fontFamily}`;
    c.fillText(`Вместе ${d} ${pluralDays(d)} · с 29 марта`, cw / 2, 386);

    // 5. Center message card
    const cardX = 104;
    const cardY = 470;
    const cardW = cw - 208;
    const cardH = 540;
    c.fillStyle = "#0b0d1b";
    c.fillRect(cardX + 14, cardY + 14, cardW, cardH);
    c.fillStyle = "rgba(27,31,59,0.94)";
    c.fillRect(cardX, cardY, cardW, cardH);
    c.strokeStyle = "#f4f0e8";
    c.lineWidth = 8;
    c.strokeRect(cardX, cardY, cardW, cardH);

    c.fillStyle = "#f4f0e8";
    c.font = `700 46px ${fontFamily}`;
    const lines = wrapText(c, MESSAGE, cardW - 96);
    let ty = cardY + 110;
    lines.forEach((ln) => {
      c.fillText(ln, cw / 2, ty);
      ty += 62;
    });

    c.fillStyle = "#f29bb5";
    c.font = `700 48px ${fontFamily}`;
    c.fillText(SIGNATURE, cw / 2, cardY + cardH - 110);

    c.fillStyle = "#ffcf6b";
    c.font = `700 54px ${fontFamily}`;
    c.fillText("С Новым 2027 годом!", cw / 2, cardY + cardH - 42);

    // 6. Scaled 6x crisp hugging pixel couple in the snow
    c.save();
    c.imageSmoothingEnabled = false;
    c.translate(cw / 2, 1620);
    c.scale(6, 6);
    G.Sprites.drawPair(c, "hug", 0, 0, {
      hair: "pinkpurple",
      emirOutfit: "winter",
      amerOutfit: "winter",
      frame: 0,
      blink: false
    });
    c.restore();

    // Footer link signature
    c.fillStyle = "#0b0d1b";
    c.font = `700 32px ${fontFamily}`;
    c.fillText("НАШ 2026 · АЛМАТЫ", cw / 2 + 2, 1812 + 2);
    c.fillStyle = "#f4f0e8";
    c.fillText("НАШ 2026 · АЛМАТЫ", cw / 2, 1812);

    return oc.toDataURL("image/png");
  }

  function showPostcardModal(G) {
    let dataUrl = "";
    try {
      dataUrl = generatePostcardDataUrl(G);
    } catch (e) {
      G.ui.toast("Не удалось собрать открытку 😅", false);
      return;
    }

    const uiLayer = document.getElementById("ui-layer");
    const ov = G.ui.el("div", { className: "postcard-overlay" }, uiLayer);
    const img = G.ui.el("img", {
      className: "postcard-preview",
      src: dataUrl,
      alt: "Новогодняя открытка Амерлана и Эмир"
    }, ov);
    img.style.pointerEvents = "auto";

    G.ui.el("div", {
      className: "postcard-hint",
      text: "На iPhone можно зажать картинку → «Сохранить в Фото»"
    }, ov);

    const actions = G.ui.el("div", { className: "postcard-actions" }, ov);
    const dl = G.ui.el("a", {
      className: "px-btn small",
      href: dataUrl,
      download: "amerlana-emir-2026.png",
      text: "Скачать PNG ⬇"
    }, actions);
    dl.addEventListener("click", () => G.audio.sfx("success"));

    G.ui.el("button", {
      className: "px-btn small red",
      type: "button",
      text: "Закрыть",
      onClick: () => {
        G.audio.sfx("tap");
        ov.remove();
      }
    }, actions);
  }

  function showGreetingCard(G) {
    if (cardShown) return;
    cardShown = true;
    step = "card";
    G.fx.fireworks(true);
    G.fx.confetti(34);
    G.audio.sfx("sparkle");

    const uiLayer = document.getElementById("ui-layer");
    if (!uiLayer) return;

    const wrap = G.ui.el("div", {
      style: "position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:46px 12px 10px;pointer-events:none;z-index:35;"
    }, uiLayer);

    const card = G.ui.el("div", {
      style: "width:100%;max-width:320px;background:rgba(27,31,59,0.95);border:2px solid #f4f0e8;box-shadow:4px 4px 0 #0b0d1b;padding:10px 11px 10px;text-align:center;color:#f4f0e8;pointer-events:auto;"
    }, wrap);

    const badge = G.ui.el("div", {
      className: "scene-date",
      text: "Декабрь · 2026",
      style: "margin-bottom:6px;padding:3px 9px;font-size:12px;"
    }, card);
    badge.style.background = "#b83b4a";

    const msgEl = G.ui.el("div", {
      text: "",
      style: "font-size:14.5px;line-height:1.28;min-height:72px;color:#f4f0e8;text-shadow:1px 1px 0 #0b0d1b;text-align:center;"
    }, card);

    const sigEl = G.ui.el("div", {
      text: SIGNATURE,
      style: "margin-top:4px;font-size:14.5px;font-weight:700;color:#f29bb5;opacity:0;transition:opacity 0.5s ease;"
    }, card);

    const goldEl = G.ui.el("div", {
      text: "С Новым 2027 годом! 🎆",
      style: "margin-top:5px;font-size:16.5px;font-weight:700;color:#ffcf6b;text-shadow:2px 2px 0 #0b0d1b;opacity:0;transition:opacity 0.6s ease;"
    }, card);

    const btns = G.ui.el("div", {
      style: "margin-top:8px;display:flex;flex-direction:column;gap:5px;width:100%;opacity:0;pointer-events:none;transition:opacity 0.5s ease;"
    }, card);

    G.ui.el("button", {
      className: "px-btn",
      type: "button",
      text: "Наши воспоминания 📸",
      style: "width:100%;min-height:38px;font-size:14px;padding:5px 8px;",
      onClick: (e) => {
        e.stopPropagation();
        G.audio.sfx("tap");
        G.ui.showGallery();
      }
    }, btns);

    const row = G.ui.el("div", {
      style: "display:flex;gap:5px;width:100%;"
    }, btns);

    G.ui.el("button", {
      className: "px-btn small dark",
      type: "button",
      text: "Сохранить открытку 💌",
      style: "flex:1.25;min-height:36px;font-size:12px;padding:4px 5px;",
      onClick: (e) => {
        e.stopPropagation();
        G.audio.sfx("tap");
        showPostcardModal(G);
      }
    }, row);

    G.ui.el("button", {
      className: "px-btn small pink",
      type: "button",
      text: "Снова ↺",
      style: "flex:0.75;min-height:36px;font-size:12.5px;padding:4px 5px;",
      onClick: (e) => {
        e.stopPropagation();
        G.audio.sfx("tap");
        clearTypeTimer();
        G.goScene("title");
      }
    }, row);

    const row2 = G.ui.el("div", {
      style: "display:flex;gap:5px;width:100%;"
    }, btns);

    G.ui.el("button", {
      className: "px-btn small green",
      type: "button",
      text: "Итоги 🏆",
      style: "flex:1;min-width:0;min-height:36px;font-size:11.5px;padding:4px 3px;",
      onClick: (e) => {
        e.stopPropagation();
        G.audio.sfx("tap");
        G.ui.showWrapped();
      }
    }, row2);

    G.ui.el("button", {
      className: "px-btn small dark",
      type: "button",
      text: "Конвертик 💌",
      style: "flex:1.15;min-width:0;min-height:36px;font-size:11.5px;padding:4px 3px;border-color:#f29bb5;",
      onClick: (e) => {
        e.stopPropagation();
        G.audio.sfx("tap");
        G.ui.showReasons();
      }
    }, row2);

    G.ui.el("button", {
      className: "px-btn small dark",
      type: "button",
      text: "Сейф 🔐",
      style: "flex:0.95;min-width:0;min-height:36px;font-size:11.5px;padding:4px 3px;border-color:#ffcf6b;",
      onClick: (e) => {
        e.stopPropagation();
        G.audio.sfx("tap");
        if (G.ui.showVault) G.ui.showVault();
      }
    }, row2);

    let idx = 0;
    let finished = false;

    function finishTyping() {
      if (finished) return;
      finished = true;
      clearTypeTimer();
      msgEl.textContent = MESSAGE;
      sigEl.style.opacity = "1";
      goldEl.style.opacity = "1";
      btns.style.opacity = "1";
      btns.style.pointerEvents = "auto";
      G.fx.heartFirework(90, 212);
    }

    card.addEventListener("click", () => {
      if (!finished) {
        G.audio.sfx("tap");
        finishTyping();
      }
    });

    clearTypeTimer();
    typeTimer = setInterval(() => {
      idx++;
      msgEl.textContent = MESSAGE.slice(0, idx);
      if (idx % 3 === 0) {
        G.audio.playTone(620 + (idx % 5) * 35, 0.025, "triangle", 0.015);
      }
      if (idx >= MESSAGE.length) {
        finishTyping();
      }
    }, 42);
  }

  Game.registerScene({
    id: "finale",
    order: 11,
    dateLabel: "Декабрь",
    title: "Новый год ❄️",
    bg: "newyear",
    photos: [
      { src: "assets/photos/IMG_0010.jpg", caption: "А + Э — наш 2026" }
    ],
    run(G) {
      clearTypeTimer();
      cleanupHandUI();
      step = "walk";
      handStage = 0;
      handFinishTimer = -1;
      emirX = -12;
      amerX = 192;
      t = 0;
      hugTimer = 0;
      cardShown = false;
      G.fx.snow(true);
      G.fx.fireworks(false);
    },
    update(dt, G) {
      t += dt;

      if (step === "walk") {
        const speed = 34;
        emirX = Math.min(79, emirX + speed * dt);
        amerX = Math.max(101, amerX - speed * dt);
        if (emirX >= 79 && amerX <= 101) {
          step = "hug";
          hugTimer = 1.9;
          G.audio.sfx("success");
          G.fx.hearts(90, 228, 26);
          G.fx.hearts(90, 186, 12);
          G.fx.flash(0.35);
        }
      } else if (step === "hug") {
        hugTimer -= dt;
        if (hugTimer <= 0) {
          startHandprints(G);
        }
      } else if (step === "handprints") {
        if (handFinishTimer >= 0) {
          handFinishTimer -= dt;
          if (handFinishTimer <= 0) {
            handFinishTimer = -1;
            step = "polaroid";
            G.ui.showPolaroids(
              [{ src: "assets/photos/IMG_0010.jpg", caption: "А + Э" }],
              "А + Э",
              () => { showGreetingCard(G); },
              { buttonText: "Открыть поздравление 🎆" }
            );
          }
        } else if (G.input.tap || G.input.keyTap === " " || G.input.keyTap === "Enter") {
          advanceHandprints(G);
        }
      } else if (step === "card" && G.input.tap) {
        const tp = G.input.tap;
        if (tp.x >= 72 && tp.x <= 108 && tp.y >= 224 && tp.y <= 274) {
          const lines = ["С Новым 2027! ❤️", "Я люблю тебя ✨", "А + Э навсегда 💕"];
          const msg = lines[Math.floor(t * 2) % lines.length];
          G.audio.sfx("sparkle");
          G.fx.hearts(90, 224, 14);
          G.fx.bubble(90, 214, msg, 1400);
        } else {
          G.fx.heartFirework(tp.x, Math.min(220, Math.max(110, tp.y)));
          G.audio.playTone(720 + Math.random() * 240, 0.08, "sine", 0.035);
          G.fx.vibrate(12);
        }
      }
    },
    draw(ctx, G) {
      G.assets.drawBg(ctx, "newyear", "#111428", "#1b1f3b");
      if (step === "walk") {
        const frame = Math.floor(t * 6);
        G.Sprites.drawChar(ctx, "emir", emirX, 268, {
          hair: "dark", outfit: "winter", pose: "walk", frame, facing: "right"
        });
        G.Sprites.drawChar(ctx, "amerlana", amerX, 268, {
          hair: "pinkpurple", outfit: "winter", pose: "walk", frame, facing: "left"
        });
      } else {
        G.Sprites.drawPair(ctx, "hug", 90, 268, {
          hair: "pinkpurple",
          emirOutfit: "winter",
          amerOutfit: "winter",
          frame: Math.floor(t * 2.4)
        });
        if (step === "handprints") {
          drawHandprintsFrame(ctx, G);
        }
      }
    }
  });
})();

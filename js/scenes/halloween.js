/* Scene 9: Halloween — Find Emir among 8 MISSING posters */
(function () {
  const COLS = 2;
  const ROWS = 4;
  const CARD_W = 68;
  const CARD_H = 48;
  const START_X = 16;
  const START_Y = 66;
  const GAP_X = 12;
  const GAP_Y = 6;
  const TOTAL_ROUNDS = 3;

  const SKIN = "#f2ccb0";
  const SKIN_SH = "#dfb092";
  const EYE = "#1a171c";
  const MOUTH = "#a86a62";

  // 1 true Emir + 7 distinct decoys
  const PROFILES = [
    { id: "emir",      label: "EMIR",  isEmir: true },
    { id: "blonde_gl", label: "M-01",  isEmir: false }, // blonde hair + glasses
    { id: "bangs_no",  label: "M-02",  isEmir: false }, // black bangs, NO glasses
    { id: "ginger_gl", label: "M-03",  isEmir: false }, // curly ginger hair + glasses
    { id: "cap_no",    label: "M-04",  isEmir: false }, // red cap, NO glasses
    { id: "shades",    label: "M-05",  isEmir: false }, // black hair + dark sunglasses
    { id: "brown_gl",  label: "M-06",  isEmir: false }, // wavy brown longer hair + glasses
    { id: "spiky_mu",  label: "M-07",  isEmir: false }  // spiky black hair, NO glasses, mustache
  ];

  let cards = [];
  let round = 0;          // 0..2
  let lastEmirSlot = -1;
  let errorsInRound = 0;
  let t = 0;
  let foundTimer = 0;
  let foundSlot = -1;

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function setupRound() {
    let shuffled = shuffleArray(PROFILES);
    // Ensure Emir moves to a different slot each round
    let emirIdx = shuffled.findIndex((p) => p.isEmir);
    if (emirIdx === lastEmirSlot) {
      const swapWith = (emirIdx + 1 + Math.floor(Math.random() * 7)) % 8;
      const tmp = shuffled[emirIdx];
      shuffled[emirIdx] = shuffled[swapWith];
      shuffled[swapWith] = tmp;
      emirIdx = swapWith;
    }
    lastEmirSlot = emirIdx;

    cards = shuffled.map((profile, idx) => {
      const col = idx % COLS;
      const row = Math.floor(idx / COLS);
      return {
        profile,
        x: START_X + col * (CARD_W + GAP_X),
        y: START_Y + row * (CARD_H + GAP_Y),
        w: CARD_W,
        h: CARD_H,
        tilt: (idx % 3 === 0 ? -1 : (idx % 3 === 1 ? 1 : 0)) * 0.025,
        shake: 0,
        wrong: false,
        code: "№0" + (idx + 1)
      };
    });

    errorsInRound = 0;
    foundTimer = 0;
    foundSlot = -1;
  }

  // Helper: draw pixel block in 2× portrait grid (14×14 -> 28×28 logical px)
  function pp(ctx, ox, oy, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + x * 2), Math.round(oy + y * 2), Math.round(w * 2), Math.round(h * 2));
  }

  function drawPortrait(ctx, id, ox, oy) {
    // Portrait backdrop
    ctx.fillStyle = "#2b2535";
    ctx.fillRect(ox, oy, 28, 28);
    ctx.fillStyle = "#3a3147";
    ctx.fillRect(ox + 1, oy + 1, 26, 26);

    // Shoulders / jacket base
    if (id === "emir") {
      pp(ctx, ox, oy, 2, 12, 10, 2, "#7a6f62");
      pp(ctx, ox, oy, 5, 12, 4, 2, "#f0efea");
    } else if (id === "blonde_gl") {
      pp(ctx, ox, oy, 2, 12, 10, 2, "#3f4c6b");
    } else if (id === "ginger_gl") {
      pp(ctx, ox, oy, 2, 12, 10, 2, "#3d6b52");
    } else if (id === "cap_no") {
      pp(ctx, ox, oy, 2, 12, 10, 2, "#b83b4a");
    } else if (id === "shades") {
      pp(ctx, ox, oy, 2, 12, 10, 2, "#222026");
    } else if (id === "brown_gl") {
      pp(ctx, ox, oy, 2, 12, 10, 2, "#594338");
    } else {
      pp(ctx, ox, oy, 2, 12, 10, 2, "#363847");
    }

    // Neck
    pp(ctx, ox, oy, 6, 11, 2, 1, SKIN_SH);

    // Face shape (10x8 centered)
    pp(ctx, ox, oy, 3, 4, 8, 7, SKIN);
    pp(ctx, ox, oy, 2, 5, 1, 3, SKIN_SH); // left ear
    pp(ctx, ox, oy, 11, 5, 1, 3, SKIN_SH); // right ear
    pp(ctx, ox, oy, 4, 10, 6, 1, SKIN_SH); // chin shade

    // Smile / mouth
    if (id === "spiky_mu") {
      pp(ctx, ox, oy, 4, 8, 6, 1, "#1d1b20"); // cheeky mustache
      pp(ctx, ox, oy, 5, 9, 4, 1, "#1d1b20");
    } else {
      pp(ctx, ox, oy, 6, 9, 2, 1, MOUTH);
    }

    // Hair & accessories per profile
    if (id === "emir") {
      // Short straight black hair + straight bangs + signature grey glasses
      pp(ctx, ox, oy, 3, 1, 8, 2, "#1d1b20");
      pp(ctx, ox, oy, 2, 2, 10, 2, "#1d1b20");
      pp(ctx, ox, oy, 2, 4, 1, 2, "#1d1b20");
      pp(ctx, ox, oy, 11, 4, 1, 2, "#1d1b20");
      // Straight bangs fringe
      pp(ctx, ox, oy, 3, 4, 3, 1, "#1d1b20");
      pp(ctx, ox, oy, 8, 4, 3, 1, "#1d1b20");
      pp(ctx, ox, oy, 6, 3, 2, 1, "#33303d"); // sheen
      // Eyes
      pp(ctx, ox, oy, 4, 6, 2, 2, EYE);
      pp(ctx, ox, oy, 8, 6, 2, 2, EYE);
      // Thin gold metal glasses
      pp(ctx, ox, oy, 3, 5, 3, 1, "#e8c468");
      pp(ctx, ox, oy, 8, 5, 3, 1, "#e8c468");
      pp(ctx, ox, oy, 6, 6, 2, 1, "#e8c468"); // bridge
      pp(ctx, ox, oy, 3, 7, 3, 1, "#c49635");
      pp(ctx, ox, oy, 8, 7, 3, 1, "#c49635");
      pp(ctx, ox, oy, 2, 6, 1, 1, "#c49635");
      pp(ctx, ox, oy, 11, 6, 1, 1, "#c49635");
    } else if (id === "blonde_gl") {
      // Light blonde hair + glasses
      pp(ctx, ox, oy, 3, 1, 8, 2, "#e6cf99");
      pp(ctx, ox, oy, 2, 2, 10, 2, "#d8ba78");
      pp(ctx, ox, oy, 2, 4, 1, 3, "#b89b5d");
      pp(ctx, ox, oy, 11, 4, 1, 3, "#b89b5d");
      pp(ctx, ox, oy, 4, 4, 2, 1, "#e6cf99");
      pp(ctx, ox, oy, 8, 4, 2, 1, "#e6cf99");
      pp(ctx, ox, oy, 4, 6, 2, 2, EYE);
      pp(ctx, ox, oy, 8, 6, 2, 2, EYE);
      pp(ctx, ox, oy, 3, 5, 3, 1, "#c8ceda");
      pp(ctx, ox, oy, 8, 5, 3, 1, "#c8ceda");
      pp(ctx, ox, oy, 6, 6, 2, 1, "#c8ceda");
      pp(ctx, ox, oy, 3, 7, 3, 1, "#8d93a1");
      pp(ctx, ox, oy, 8, 7, 3, 1, "#8d93a1");
    } else if (id === "bangs_no") {
      // Black bangs, clearly NO glasses
      pp(ctx, ox, oy, 3, 1, 8, 2, "#1d1b20");
      pp(ctx, ox, oy, 2, 2, 10, 2, "#1d1b20");
      pp(ctx, ox, oy, 3, 4, 3, 1, "#1d1b20");
      pp(ctx, ox, oy, 8, 4, 3, 1, "#1d1b20");
      pp(ctx, ox, oy, 2, 4, 1, 2, "#1d1b20");
      pp(ctx, ox, oy, 11, 4, 1, 2, "#1d1b20");
      // Bare brows + eyes
      pp(ctx, ox, oy, 4, 5, 2, 1, "#1d1b20");
      pp(ctx, ox, oy, 8, 5, 2, 1, "#1d1b20");
      pp(ctx, ox, oy, 4, 6, 2, 2, EYE);
      pp(ctx, ox, oy, 8, 6, 2, 2, EYE);
      // Rosy cheeks to emphasize no frames
      pp(ctx, ox, oy, 3, 8, 1, 1, "#e88da1");
      pp(ctx, ox, oy, 10, 8, 1, 1, "#e88da1");
    } else if (id === "ginger_gl") {
      // Curly ginger hair + glasses
      pp(ctx, ox, oy, 2, 0, 10, 2, "#d46233");
      pp(ctx, ox, oy, 1, 1, 12, 3, "#bf4f24");
      pp(ctx, ox, oy, 1, 4, 2, 3, "#a8411c");
      pp(ctx, ox, oy, 11, 4, 2, 3, "#a8411c");
      pp(ctx, ox, oy, 4, 3, 2, 1, "#eb8150");
      pp(ctx, ox, oy, 8, 2, 2, 1, "#eb8150");
      pp(ctx, ox, oy, 4, 6, 2, 2, EYE);
      pp(ctx, ox, oy, 8, 6, 2, 2, EYE);
      pp(ctx, ox, oy, 3, 5, 3, 1, "#c8ceda");
      pp(ctx, ox, oy, 8, 5, 3, 1, "#c8ceda");
      pp(ctx, ox, oy, 6, 6, 2, 1, "#c8ceda");
      pp(ctx, ox, oy, 3, 7, 3, 1, "#8d93a1");
      pp(ctx, ox, oy, 8, 7, 3, 1, "#8d93a1");
    } else if (id === "cap_no") {
      // Red baseball cap + NO glasses
      pp(ctx, ox, oy, 3, 1, 8, 2, "#b83b4a");
      pp(ctx, ox, oy, 2, 2, 10, 2, "#d14b5b");
      pp(ctx, ox, oy, 2, 3, 11, 1, "#8c2835"); // visor
      pp(ctx, ox, oy, 6, 1, 2, 1, "#ffcf6b"); // badge
      pp(ctx, ox, oy, 2, 4, 1, 2, "#2f2724");
      pp(ctx, ox, oy, 11, 4, 1, 2, "#2f2724");
      pp(ctx, ox, oy, 4, 6, 2, 2, EYE);
      pp(ctx, ox, oy, 8, 6, 2, 2, EYE);
    } else if (id === "shades") {
      // Black hair + thick opaque dark sunglasses
      pp(ctx, ox, oy, 3, 1, 8, 2, "#1d1b20");
      pp(ctx, ox, oy, 2, 2, 10, 2, "#1d1b20");
      pp(ctx, ox, oy, 3, 4, 3, 1, "#1d1b20");
      pp(ctx, ox, oy, 8, 4, 3, 1, "#1d1b20");
      // Opaque shades
      pp(ctx, ox, oy, 2, 5, 10, 1, "#111218");
      pp(ctx, ox, oy, 3, 6, 3, 2, "#0b0d1b");
      pp(ctx, ox, oy, 8, 6, 3, 2, "#0b0d1b");
      pp(ctx, ox, oy, 6, 6, 2, 1, "#111218");
      pp(ctx, ox, oy, 4, 6, 1, 1, "#5c657d"); // glare
      pp(ctx, ox, oy, 9, 6, 1, 1, "#5c657d");
    } else if (id === "brown_gl") {
      // Longer wavy brown hair + glasses
      pp(ctx, ox, oy, 3, 1, 8, 2, "#6e472d");
      pp(ctx, ox, oy, 2, 2, 10, 3, "#5e3b24");
      pp(ctx, ox, oy, 1, 4, 2, 6, "#4d2f1c");
      pp(ctx, ox, oy, 11, 4, 2, 6, "#4d2f1c");
      pp(ctx, ox, oy, 4, 6, 2, 2, EYE);
      pp(ctx, ox, oy, 8, 6, 2, 2, EYE);
      pp(ctx, ox, oy, 3, 5, 3, 1, "#c8ceda");
      pp(ctx, ox, oy, 8, 5, 3, 1, "#c8ceda");
      pp(ctx, ox, oy, 6, 6, 2, 1, "#c8ceda");
      pp(ctx, ox, oy, 3, 7, 3, 1, "#8d93a1");
      pp(ctx, ox, oy, 8, 7, 3, 1, "#8d93a1");
    } else {
      // Spiky black hair + NO glasses + mustache
      pp(ctx, ox, oy, 3, 0, 2, 2, "#1d1b20");
      pp(ctx, ox, oy, 6, 0, 2, 2, "#1d1b20");
      pp(ctx, ox, oy, 9, 1, 2, 2, "#1d1b20");
      pp(ctx, ox, oy, 2, 2, 10, 2, "#1d1b20");
      pp(ctx, ox, oy, 4, 5, 2, 1, "#1d1b20");
      pp(ctx, ox, oy, 8, 5, 2, 1, "#1d1b20");
      pp(ctx, ox, oy, 4, 6, 2, 2, EYE);
      pp(ctx, ox, oy, 8, 6, 2, 2, EYE);
    }

    // Inner pixel border around portrait
    ctx.strokeStyle = "#1b141a";
    ctx.lineWidth = 1;
    ctx.strokeRect(ox + 0.5, oy + 0.5, 27, 27);
  }

  function drawPoster(ctx, card, idx) {
    const isAssist = errorsInRound >= 3 && card.profile.isEmir && foundSlot === -1;
    const isFound = foundSlot === idx;
    const sx = card.shake > 0 ? Math.round(Math.sin(card.shake * 55) * 3) : 0;

    ctx.save();
    const cx = card.x + card.w / 2 + sx;
    const cy = card.y + card.h / 2;
    ctx.translate(cx, cy);
    ctx.rotate(card.tilt);

    const hw = -card.w / 2;
    const hh = -card.h / 2;

    // Poster drop shadow
    ctx.fillStyle = "rgba(11,13,27,0.58)";
    ctx.fillRect(hw + 2, hh + 3, card.w, card.h);

    // Golden assist glow
    if (isAssist) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 7);
      ctx.fillStyle = "rgba(255,207,107," + pulse.toFixed(2) + ")";
      ctx.fillRect(hw - 3, hh - 3, card.w + 6, card.h + 6);
    } else if (isFound) {
      ctx.fillStyle = "#69c98c";
      ctx.fillRect(hw - 3, hh - 3, card.w + 6, card.h + 6);
    }

    // Aged parchment paper
    ctx.fillStyle = card.wrong ? "#bfb4a3" : "#ede4d0";
    ctx.fillRect(hw, hh, card.w, card.h);
    ctx.strokeStyle = isAssist ? "#ffcf6b" : (isFound ? "#69c98c" : "#261d24");
    ctx.lineWidth = isAssist || isFound ? 2 : 1;
    ctx.strokeRect(hw + 0.5, hh + 0.5, card.w - 1, card.h - 1);

    // Top red "MISSING" banner
    ctx.fillStyle = card.wrong ? "#6e4247" : "#9c2f3b";
    ctx.fillRect(hw + 2, hh + 2, card.w - 4, 11);

    // Pushpin at top center
    ctx.fillStyle = "#0b0d1b";
    ctx.fillRect(-2, hh - 1, 5, 5);
    ctx.fillStyle = isAssist ? "#ffcf6b" : "#e85d7e";
    ctx.fillRect(-1, hh, 3, 3);

    // MISSING text
    ctx.fillStyle = "#f4f0e8";
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    ctx.fillText("MISSING", 0, hh + 10);

    // Crisp 28x28 portrait on the left side
    drawPortrait(ctx, card.profile.id, hw + 5, hh + 16);

    // Authentic fake poster details on right side
    const rx = hw + 38;
    ctx.fillStyle = "#3a2f35";
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "left";
    ctx.fillText(card.code, rx, hh + 23);

    ctx.fillStyle = "#6e625d";
    ctx.fillRect(rx, hh + 27, 22, 2);
    ctx.fillRect(rx, hh + 32, 18, 2);
    ctx.fillRect(rx, hh + 37, 24, 2);
    ctx.fillStyle = "#9c2f3b";
    ctx.fillRect(rx, hh + 42, 12, 2);

    // Subtle red cross if already checked wrong
    if (card.wrong) {
      ctx.strokeStyle = "rgba(184,59,74,0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hw + 8, hh + 18);
      ctx.lineTo(hw + 30, hh + 40);
      ctx.moveTo(hw + 30, hh + 18);
      ctx.lineTo(hw + 8, hh + 40);
      ctx.stroke();
    }

    // Little sparkle corner on assist
    if (isAssist && Math.floor(t * 5) % 2 === 0) {
      ctx.fillStyle = "#ffcf6b";
      ctx.fillRect(hw + card.w - 6, hh + 14, 3, 3);
      ctx.fillRect(hw + 3, hh + card.h - 6, 3, 3);
    }

    ctx.restore();
  }

  Game.registerScene({
    id: "halloween",
    order: 9,
    dateLabel: "Хэллоуин",
    title: "Хэллоуин 🎃",
    bg: "halloween",
    cast: [
      { who: "emir", hair: "dark", outfit: "jacket", x: 68, y: 272, facing: "right" },
      { who: "amerlana", hair: "dark_pink", outfit: "fur", x: 112, y: 272, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "Хэллоуин. Паутина, плакаты «MISSING»…" },
      { speaker: "Амерлана", text: "Сейчас тебя точно найду 🕸️" }
    ],
    minigame: {
      hint: "Найди Эмира среди плакатов! (3 раунда)",
      done: false,
      init() {
        round = 0;
        lastEmirSlot = -1;
        t = 0;
        setupRound();
      },
      update(dt, G) {
        if (this.done) return;
        t += dt;

        cards.forEach((c) => {
          if (c.shake > 0) c.shake = Math.max(0, c.shake - dt);
        });

        if (foundTimer > 0) {
          foundTimer -= dt;
          if (foundTimer <= 0) {
            if (round + 1 >= TOTAL_ROUNDS) {
              this.done = true;
            } else {
              round++;
              setupRound();
            }
          }
          return;
        }

        if (G.input.tap) {
          const p = G.input.tap;
          for (let i = 0; i < cards.length; i++) {
            const c = cards[i];
            if (G.util.hitRect(p, c.x - 2, c.y - 2, c.w + 4, c.h + 4)) {
              if (c.profile.isEmir) {
                foundSlot = i;
                foundTimer = 0.65;
                G.audio.sfx("success");
                G.fx.hearts(c.x + c.w / 2, c.y + 18, 10);
                G.fx.burst(c.x + c.w / 2, c.y + 18, "#ffcf6b", 10);
                G.ui.toast("Нашла меня! " + (round + 1) + "/" + TOTAL_ROUNDS + " 🎃", true);
              } else {
                c.shake = 0.34;
                c.wrong = true;
                errorsInRound++;
                G.audio.sfx("fail");
                G.fx.shake(0.18, 1.4);
                if (errorsInRound === 3) {
                  G.ui.toast("Приглядись — рамочка светится! ✨", false);
                } else {
                  G.ui.toast("Не я, поищи ещё! 👻", false);
                }
              }
              break;
            }
          }
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "halloween", "#1c1229", "#0f0a17");

        // Dim corkboard backing slightly so posters pop crisply
        ctx.fillStyle = "rgba(18,12,26,0.52)";
        ctx.fillRect(0, 0, G.W, G.H);

        // Subtle Halloween web corner lines
        ctx.strokeStyle = "rgba(244,240,232,0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(36, 0);
        ctx.moveTo(0, 0); ctx.lineTo(0, 36);
        ctx.moveTo(0, 0); ctx.lineTo(26, 26);
        ctx.moveTo(G.W, 0); ctx.lineTo(G.W - 34, 0);
        ctx.moveTo(G.W, 0); ctx.lineTo(G.W, 34);
        ctx.moveTo(G.W, 0); ctx.lineTo(G.W - 24, 24);
        ctx.stroke();

        // Draw all 8 posters
        for (let i = 0; i < cards.length; i++) {
          drawPoster(ctx, cards[i], i);
        }

        // Bottom HUD: mini reference + round counter
        ctx.fillStyle = "rgba(27,31,59,0.92)";
        ctx.fillRect(16, 283, 148, 28);
        ctx.strokeStyle = errorsInRound >= 3 ? "#ffcf6b" : "#f4f0e8";
        ctx.lineWidth = 1;
        ctx.strokeRect(16.5, 283.5, 147, 27);

        // Mini Amerlana inside the HUD box (scaled to fit y: 283..311 cleanly)
        const frame = Math.floor(t * 3) % 2;
        ctx.save();
        ctx.translate(34, 309);
        ctx.scale(0.6, 0.6);
        G.Sprites.drawChar(ctx, "amerlana", 0, 0, {
          hair: "dark_pink", outfit: "fur", pose: "idle", frame: frame, facing: "right"
        });
        ctx.restore();

        ctx.textAlign = "center";
        ctx.font = "bold 9px monospace";
        ctx.fillStyle = "#ffcf6b";
        ctx.fillText("РАУНД " + (round + 1) + "/" + TOTAL_ROUNDS, 102, 295);

        // 3 progress dots
        for (let r = 0; r < TOTAL_ROUNDS; r++) {
          const dx = 88 + r * 14;
          const dy = 301;
          ctx.fillStyle = r < round || (r === round && foundSlot !== -1) ? "#69c98c" : (r === round ? "#ffcf6b" : "#3a3f63");
          ctx.fillRect(dx - 3, dy, 6, 6);
          ctx.strokeStyle = "#0b0d1b";
          ctx.strokeRect(dx - 3 + 0.5, dy + 0.5, 5, 5);
        }
      }
    },
    photos: [
      { src: "assets/photos/IMG_9354.jpg", caption: "Хэллоуин — доска MISSING" },
      { src: "assets/photos/IMG_9358.jpg", caption: "Паутина и вспышки" },
      { src: "assets/photos/IMG_9556.jpg", caption: "Ночная прогулка 🎃" }
    ],
    caption: "Хэллоуин: паутина, вспышки и ночная прогулка"
  });
})();

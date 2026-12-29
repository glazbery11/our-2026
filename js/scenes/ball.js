/* Scene 8: Autumn Ball — Simon says dance minigame */
(function () {
  const DIRS = [
    { id: 0, key: "ArrowLeft",  alt: "a", label: "←", freq: 392.00, color: "#7fb8ff", glow: "rgba(127,184,255,0.45)" },
    { id: 1, key: "ArrowUp",    alt: "w", label: "↑", freq: 523.25, color: "#69c98c", glow: "rgba(105,201,140,0.45)" },
    { id: 2, key: "ArrowRight", alt: "d", label: "→", freq: 659.25, color: "#f29bb5", glow: "rgba(242,155,181,0.45)" },
    { id: 3, key: "ArrowDown",  alt: "s", label: "↓", freq: 587.33, color: "#ffcf6b", glow: "rgba(255,207,107,0.45)" }
  ];

  const ROUND_LENGTHS = [3, 4, 5];

  let roundIdx = 0;       // 0..2
  let seq = [];
  let state = "show";     // "pre" | "show" | "input" | "between" | "won"
  let timer = 0;
  let showIdx = 0;
  let showLit = false;
  let inputIdx = 0;
  let errorsInRound = 0;
  let activeDir = -1;     // currently lit button / dancer move
  let activeTimer = 0;
  let totalTime = 0;
  let lastPulse = -1;
  let won = false;
  let dipFrame = 0;
  let heartsTimer = 0;

  // Dance motion offsets for characters
  let moveDir = -1;
  let moveTimer = 0;

  // DOM controls
  let padEl = null;
  let btnEls = [];
  let statusEl = null;

  function makeSequence(len) {
    const arr = [];
    for (let i = 0; i < len; i++) {
      let next = Math.floor(Math.random() * 4);
      // Avoid 3 identical arrows in a row for nicer choreography
      if (i >= 2 && arr[i - 1] === next && arr[i - 2] === next) {
        next = (next + 1 + Math.floor(Math.random() * 3)) % 4;
      }
      arr.push(next);
    }
    return arr;
  }

  function cleanupUI() {
    if (padEl && padEl.parentNode) {
      padEl.parentNode.removeChild(padEl);
    }
    padEl = null;
    btnEls = [];
    statusEl = null;
  }

  function buildUI(G, onPress) {
    cleanupUI();
    const uiLayer = document.getElementById("ui-layer");
    if (!uiLayer) return;

    padEl = G.ui.el("div", {
      className: "ball-pad",
      style: [
        "position:absolute",
        "left:8px",
        "right:8px",
        "bottom:10px",
        "display:flex",
        "flex-direction:column",
        "gap:6px",
        "pointer-events:auto",
        "z-index:35"
      ].join(";")
    }, uiLayer);

    statusEl = G.ui.el("div", {
      style: [
        "align-self:center",
        "padding:2px 10px",
        "background:rgba(27,31,59,0.88)",
        "border:2px solid #f4f0e8",
        "box-shadow:2px 2px 0 #0b0d1b",
        "font-size:12px",
        "font-weight:700",
        "color:#ffcf6b",
        "text-align:center",
        "letter-spacing:0.02em"
      ].join(";")
    }, padEl);

    const row = G.ui.el("div", {
      style: [
        "display:grid",
        "grid-template-columns:repeat(4,1fr)",
        "gap:7px",
        "width:100%"
      ].join(";")
    }, padEl);

    btnEls = DIRS.map((d) => {
      const btn = G.ui.el("button", {
        type: "button",
        text: d.label,
        "aria-label": d.label,
        style: [
          "height:58px",
          "padding:0",
          "margin:0",
          "font-family:var(--font)",
          "font-size:26px",
          "font-weight:700",
          "line-height:1",
          "color:#f4f0e8",
          "background:#1f2447",
          "border:2px solid #f4f0e8",
          "box-shadow:2px 3px 0 #0b0d1b",
          "cursor:pointer",
          "touch-action:manipulation",
          "transition:transform 0.06s, background 0.08s, box-shadow 0.08s"
        ].join(";")
      }, row);

      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        G.audio.unlock();
        onPress(d.id);
      });

      return btn;
    });
  }

  function refreshUI() {
    if (!padEl) return;

    if (statusEl) {
      if (state === "pre" || state === "show") {
        statusEl.textContent = "Смотри • Танец " + (roundIdx + 1) + "/3";
        statusEl.style.color = "#ffcf6b";
      } else if (state === "input") {
        statusEl.textContent = errorsInRound >= 3
          ? "Подсказка • " + (roundIdx + 1) + "/3"
          : "Повторяй • " + (roundIdx + 1) + "/3";
        statusEl.style.color = errorsInRound >= 3 ? "#69c98c" : "#f29bb5";
      } else if (state === "between") {
        statusEl.textContent = "Браво! • " + (roundIdx + 1) + "/3";
        statusEl.style.color = "#69c98c";
      }
    }

    const helpTarget = (state === "input" && errorsInRound >= 3) ? seq[inputIdx] : -1;
    const pulseOn = Math.floor(totalTime * 6) % 2 === 0;

    btnEls.forEach((btn, i) => {
      const d = DIRS[i];
      const isLit = activeDir === i;
      const isHelp = helpTarget === i && !isLit;

      if (isLit) {
        btn.style.background = d.color;
        btn.style.color = "#0b0d1b";
        btn.style.borderColor = "#f4f0e8";
        btn.style.boxShadow = "0 0 12px " + d.color + ", 1px 1px 0 #0b0d1b";
        btn.style.transform = "translateY(2px)";
      } else if (isHelp) {
        btn.style.background = pulseOn ? "#2d3563" : "#1f2447";
        btn.style.color = d.color;
        btn.style.borderColor = "#ffcf6b";
        btn.style.boxShadow = pulseOn
          ? "0 0 10px " + d.glow + ", 2px 3px 0 #0b0d1b"
          : "2px 3px 0 #0b0d1b";
        btn.style.transform = "translateY(0)";
      } else {
        btn.style.background = state === "show" || state === "pre" ? "#191d3a" : "#1f2447";
        btn.style.color = state === "show" || state === "pre" ? "#a6adc8" : "#f4f0e8";
        btn.style.borderColor = "#f4f0e8";
        btn.style.boxShadow = "2px 3px 0 #0b0d1b";
        btn.style.transform = "translateY(0)";
      }
    });
  }

  function triggerStep(G, dirId, dur) {
    const d = DIRS[dirId];
    activeDir = dirId;
    activeTimer = dur;
    moveDir = dirId;
    moveTimer = Math.max(0.28, dur);
    G.audio.playTone(d.freq, Math.min(0.22, dur * 0.85), "triangle", 0.065);
  }

  function startRound(keepErrors) {
    if (!keepErrors) {
      errorsInRound = 0;
      seq = makeSequence(ROUND_LENGTHS[roundIdx]);
    }
    state = "pre";
    timer = 0.55;
    showIdx = 0;
    showLit = false;
    inputIdx = 0;
    activeDir = -1;
    activeTimer = 0;
    refreshUI();
  }

  function drawSpotlightBeam(ctx) {
    let targetX = 90 + Math.sin(totalTime * 1.4) * 14;
    if (moveTimer > 0 && moveDir === 0) targetX = 76;
    else if (moveTimer > 0 && moveDir === 2) targetX = 104;
    else if (moveTimer > 0 && moveDir === 1) targetX = 90;
    else if (moveTimer > 0 && moveDir === 3) targetX = 90;

    ctx.save();
    const grad = ctx.createLinearGradient(targetX, 18, targetX, 272);
    grad.addColorStop(0, "rgba(255, 232, 168, 0.22)");
    grad.addColorStop(0.55, "rgba(255, 207, 107, 0.11)");
    grad.addColorStop(1, "rgba(242, 155, 181, 0.03)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(74, 18);
    ctx.lineTo(106, 18);
    ctx.lineTo(targetX + 46, 272);
    ctx.lineTo(targetX - 46, 272);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDancePair(ctx, G) {
    // Base positions
    let ex = 72, ey = 266;
    let ax = 108, ay = 266;
    let ePose = "idle", aPose = "idle";
    let eRot = 0, aRot = 0;

    if (moveTimer > 0 && moveDir !== -1) {
      const k = Math.min(1, moveTimer / 0.28);
      if (moveDir === 0) {
        // Left sway
        ex -= Math.round(9 * k);
        ax -= Math.round(7 * k);
        eRot = -0.14 * k;
        aRot = -0.10 * k;
        ePose = "walk";
        aPose = "walk";
      } else if (moveDir === 1) {
        // Graceful lift / hop
        ey -= Math.round(7 * k);
        ay -= Math.round(7 * k);
        ePose = "happy";
        aPose = "happy";
      } else if (moveDir === 2) {
        // Right sway
        ex += Math.round(7 * k);
        ax += Math.round(9 * k);
        eRot = 0.10 * k;
        aRot = 0.14 * k;
        ePose = "walk";
        aPose = "walk";
      } else if (moveDir === 3) {
        // Bow / slight dip
        ex += Math.round(4 * k);
        ax -= Math.round(4 * k);
        ey += Math.round(3 * k);
        ay += Math.round(3 * k);
        eRot = 0.14 * k;
        aRot = -0.18 * k;
      }
    } else {
      // Gentle idle waltz bob
      const bob = Math.sin(totalTime * 3.6);
      ex += Math.round(bob * 1.5);
      ax += Math.round(bob * 1.5);
    }

    // Soft spotlight under the dancing couple
    ctx.fillStyle = "rgba(255,207,107,0.14)";
    ctx.fillRect(46, 258, 88, 14);
    ctx.fillStyle = "rgba(242,155,181,0.12)";
    ctx.fillRect(58, 260, 64, 10);

    const frame = Math.floor(totalTime * 4) % 2;

    // Draw Emir with gentle tilt
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(eRot);
    G.Sprites.drawChar(ctx, "emir", 0, 0, {
      hair: "dark", outfit: "suit", pose: ePose, frame: frame, facing: "right"
    });
    ctx.restore();

    // Draw Amerlana with gentle tilt
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(aRot);
    G.Sprites.drawChar(ctx, "amerlana", 0, 0, {
      hair: "honey", outfit: "black_gown", pose: aPose, frame: frame, facing: "left"
    });
    ctx.restore();

    // Subtle floating note/heart cue on step
    if (moveTimer > 0.08 && moveDir !== -1) {
      const d = DIRS[moveDir];
      G.util.drawHeart(ctx, 86, 206 - Math.round((0.35 - moveTimer) * 20), d.color, 1);
    }
  }

  function drawDipWithHearts(ctx, G) {
    // Warm romantic ballroom glow behind the dip pose
    ctx.fillStyle = "rgba(255,207,107,0.16)";
    ctx.fillRect(52, 248, 76, 24);
    ctx.fillStyle = "rgba(242,155,181,0.18)";
    ctx.fillRect(62, 252, 56, 16);

    G.Sprites.drawPair(ctx, "dip", 90, 266, {
      hair: "honey",
      frame: Math.floor(dipFrame * 2)
    });

    // Floating pixel hearts framing the couple
    for (let i = 0; i < 4; i++) {
      const angle = dipFrame * 1.6 + i * (Math.PI / 2);
      const hx = 90 + Math.cos(angle) * 26 - 3;
      const hy = 228 + Math.sin(angle * 1.5) * 6 - ((dipFrame * 10 + i * 7) % 14);
      const col = i % 2 === 0 ? "#f29bb5" : "#ffcf6b";
      G.util.drawHeart(ctx, hx, hy, col, 1);
    }
  }

  Game.registerScene({
    id: "ball",
    order: 8,
    dateLabel: "3 октября",
    title: "Бал",
    bg: "ball",
    cast: [
      { who: "emir", hair: "dark", outfit: "suit", x: 72, y: 270, facing: "right" },
      { who: "amerlana", hair: "honey", outfit: "black_gown", x: 108, y: 270, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "А потом был бал…" },
      { speaker: "Амерлана", text: "Станцуем? 💃" },
      { speaker: "Эмир", text: "Ты — причина, по которой бьётся моё сердце ✨" }
    ],
    minigame: {
      hint: "Запомни движения и повтори стрелками",
      done: false,
      init(G) {
        roundIdx = 0;
        totalTime = 0;
        won = false;
        dipFrame = 0;
        moveDir = -1;
        moveTimer = 0;
        activeDir = -1;
        activeTimer = 0;
        errorsInRound = 0;

        const self = this;
        const handleInput = (dirId) => {
          if (self.done || won || state !== "input") return;

          const expected = seq[inputIdx];
          if (dirId === expected) {
            triggerStep(G, dirId, 0.24);
            G.fx.hearts(90, 214, 2);
            inputIdx++;

            if (inputIdx >= seq.length) {
              if (roundIdx + 1 >= ROUND_LENGTHS.length) {
                // All 3 rounds cleared!
                won = true;
                state = "won";
                cleanupUI();
                G.util.setCast([]);
                G.fx.confetti(30);
                G.fx.hearts(90, 215, 16);
                G.audio.sfx("sparkle");
                self.done = true;
              } else {
                state = "between";
                timer = 0.85;
                G.fx.hearts(90, 212, 7);
                G.audio.sfx("success");
                G.ui.toast("Красивый шаг! " + (roundIdx + 1) + "/3", true);
              }
            }
          } else {
            errorsInRound++;
            activeDir = -1;
            activeTimer = 0;
            moveDir = -1;
            moveTimer = 0;
            G.fx.shake(0.25, 2.2);
            G.audio.sfx("fail");
            if (errorsInRound >= 3) {
              G.ui.toast("Помедленнее и с подсказкой! 💃", false);
            } else {
              G.ui.toast("Попробуем ещё разок! 💃", false);
            }
            startRound(true);
          }
          refreshUI();
        };

        buildUI(G, handleInput);
        this._handleInput = handleInput;
        startRound(false);
      },
      update(dt, G) {
        totalTime += dt;
        dipFrame += dt;

        if (this.done) {
          cleanupUI();
          return;
        }

        if (activeTimer > 0) {
          activeTimer -= dt;
          if (activeTimer <= 0) {
            activeDir = -1;
            refreshUI();
          }
        }
        if (moveTimer > 0) {
          moveTimer = Math.max(0, moveTimer - dt);
        }

        // Keyboard support
        if (G.input.keyTap && state === "input" && this._handleInput) {
          const k = G.input.keyTap;
          for (let i = 0; i < DIRS.length; i++) {
            if (k === DIRS[i].key || k === DIRS[i].alt) {
              this._handleInput(DIRS[i].id);
              break;
            }
          }
        }

        if (state === "pre") {
          timer -= dt;
          if (timer <= 0) {
            state = "show";
            showIdx = 0;
            showLit = false;
            timer = 0.12;
          }
        } else if (state === "show") {
          const slow = errorsInRound >= 3;
          const onDur = slow ? 0.62 : 0.42;
          const gapDur = slow ? 0.30 : 0.20;

          timer -= dt;
          if (timer <= 0) {
            if (!showLit) {
              const stepDir = seq[showIdx];
              triggerStep(G, stepDir, onDur);
              showLit = true;
              timer = onDur;
              refreshUI();
            } else {
              showLit = false;
              activeDir = -1;
              showIdx++;
              if (showIdx >= seq.length) {
                state = "input";
                inputIdx = 0;
                timer = 0;
              } else {
                timer = gapDur;
              }
              refreshUI();
            }
          }
        } else if (state === "between") {
          timer -= dt;
          if (timer <= 0) {
            roundIdx++;
            startRound(false);
          }
        } else if (state === "input" && errorsInRound >= 3) {
          // Update pulsing assist highlight only when blink state flips
          const pulse = Math.floor(totalTime * 6) % 2;
          if (pulse !== lastPulse) {
            lastPulse = pulse;
            refreshUI();
          }
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "ball", "#241932", "#141022");

        // Warm vignette so couple & sequence dots stand out
        ctx.fillStyle = "rgba(17,12,28,0.28)";
        ctx.fillRect(0, 0, G.W, G.H);

        drawSpotlightBeam(ctx);

        // Soft animated ballroom sparkles
        for (let i = 0; i < 6; i++) {
          const sx = 22 + i * 28 + Math.sin(totalTime * 1.1 + i) * 6;
          const sy = 104 + ((i * 29) % 52) + Math.cos(totalTime * 1.5 + i * 2) * 3;
          const alpha = 0.35 + 0.45 * Math.abs(Math.sin(totalTime * 2.2 + i));
          ctx.fillStyle = "rgba(255,207,107," + alpha.toFixed(2) + ")";
          ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
        }

        // Sequence progress dots near upper-middle area
        const len = seq.length || ROUND_LENGTHS[roundIdx];
        const gap = 22;
        const startX = Math.round(G.W / 2 - ((len - 1) * gap) / 2);
        const dotY = 72;

        // Backing strip
        const stripW = len * gap + 14;
        ctx.fillStyle = "rgba(27,31,59,0.82)";
        ctx.fillRect(Math.round(G.W / 2 - stripW / 2), dotY - 11, stripW, 22);
        ctx.strokeStyle = "#f4f0e8";
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(G.W / 2 - stripW / 2) + 0.5, dotY - 10.5, stripW - 1, 21);

        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        for (let i = 0; i < len; i++) {
          const dx = startX + i * gap;
          const isShown = (state === "show" && i === showIdx && showLit);
          const isDone = (state === "input" && i < inputIdx) || state === "between" || state === "won";
          const isCurrent = (state === "input" && i === inputIdx);

          ctx.fillStyle = isShown
            ? DIRS[seq[i]].color
            : (isDone ? "#69c98c" : (isCurrent ? "#383e69" : "#1f2447"));
          ctx.fillRect(dx - 8, dotY - 8, 16, 16);

          ctx.strokeStyle = isCurrent ? "#ffcf6b" : "#f4f0e8";
          ctx.strokeRect(dx - 8 + 0.5, dotY - 8 + 0.5, 15, 15);

          if (isShown || isDone) {
            ctx.fillStyle = "#0b0d1b";
            ctx.fillText(DIRS[seq[i]].label, dx, dotY + 1);
          } else if (isCurrent && errorsInRound >= 3) {
            ctx.fillStyle = DIRS[seq[i]].color;
            ctx.fillText(DIRS[seq[i]].label, dx, dotY + 1);
          } else {
            ctx.fillStyle = "#a6adc8";
            ctx.fillText("•", dx, dotY + 1);
          }
        }
        ctx.textBaseline = "alphabetic";

        if (won) {
          drawDipWithHearts(ctx, G);
        } else {
          drawDancePair(ctx, G);
        }
      }
    },
    drawExtra(ctx, G, phase) {
      if (phase === "outro" || phase === "polaroids") {
        dipFrame += 0.016;
        heartsTimer += 0.016;
        drawDipWithHearts(ctx, G);
        if (phase === "outro" && heartsTimer > 0.45) {
          heartsTimer = 0;
          G.fx.hearts(90, 212, 4);
        }
      }
    },
    outro(G, next) {
      cleanupUI();
      G.util.setCast([]);
      heartsTimer = 0;
      G.fx.hearts(90, 210, 14);
      G.audio.sfx("sparkle");
      setTimeout(() => {
        G.fx.flash(0.65);
      }, 750);
      setTimeout(() => {
        next();
      }, 1350);
    },
    photos: [
      { src: "assets/photos/IMG_8899.jpg", caption: "3 октября — бал! Смокинг и чёрное платье ✨" },
      { src: "assets/photos/IMG_8975.jpg", caption: "Как кадр из кино 💃" },
      { src: "assets/photos/IMG_8987.jpg", caption: "Наше фото в круглом зеркале" },
      { src: "assets/photos/ball.jpg", caption: "Танец, который я никогда не забуду" }
    ],
    caption: "3 октября — бал и танец, который я никогда не забуду"
  });
})();

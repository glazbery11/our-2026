/* Scene 1: February 28 — Daivinchik match minigame */
(function () {
  const PROFILES = [
    {
      id: "timur",
      name: "Тимур, 23",
      bio: "Ищу соседа по шаурме. Без лука не знакомлюсь.",
      tag: "🍖 Любит поесть",
      isEmir: false,
      bg: "#3b2c3d",
      accent: "#e8a86b",
      hair: "#241c1a",
      shirt: "#c95b42",
      skin: "#ecc2a1",
      prop: "shawarma"
    },
    {
      id: "max",
      name: "Макс, 21",
      bio: "Сплю до 16:00, просыпаюсь к ужину. Режим — огонь.",
      tag: "😴 Профи сна",
      isEmir: false,
      bg: "#232e4a",
      accent: "#7fb8ff",
      hair: "#5e4630",
      shirt: "#4e6485",
      skin: "#f0c9ad",
      prop: "sleep"
    },
    {
      id: "arman",
      name: "Арман, 22",
      bio: "Коллекционирую крышки от колы. Уже 47 штук!",
      tag: "🥤 Коллекционер",
      isEmir: false,
      bg: "#3e2228",
      accent: "#f26b6b",
      hair: "#1b181b",
      shirt: "#2d2f38",
      skin: "#e3b590",
      prop: "caps"
    },
    {
      id: "danya",
      name: "Даня, 24",
      bio: "Люблю говорить о криптовалюте на первом свидании 📈",
      tag: "📊 Инвестор",
      isEmir: false,
      bg: "#1f3833",
      accent: "#69c98c",
      hair: "#8c6d46",
      shirt: "#2e4057",
      skin: "#f3cfb3",
      prop: "chart"
    },
    {
      id: "roma",
      name: "Рома, 20",
      bio: "Мама говорит, я самый классный. Спроси у неё.",
      tag: "👑 Сын маминой подруги",
      isEmir: false,
      bg: "#33294a",
      accent: "#ffcf6b",
      hair: "#422c20",
      shirt: "#6e4c85",
      skin: "#f2cbb0",
      prop: "crown"
    },
    {
      id: "emir",
      name: "Эмир",
      bio: "Очки, две пары наушников 🎧",
      tag: "💌 Совпадение?",
      isEmir: true,
      bg: "#1d2645",
      accent: "#f29bb5"
    }
  ];

  let deck = [];
  let wrongLikes = 0;
  let emirDislikes = 0;
  let seenCount = 0;
  let overlayEl = null;
  let cardEl = null;
  let avatarTimer = null;
  let animT = 0;
  let styleEl = null;
  let locked = false;

  function px(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function ensureStyle() {
    if (styleEl && styleEl.parentNode) return;
    styleEl = document.createElement("style");
    styleEl.id = "match-scene-style";
    styleEl.textContent = [
      "@keyframes matchPulseGold {",
      "  0%, 100% { box-shadow: 0 0 0 2px #ffcf6b, 3px 3px 0 #0b0d1b; transform: scale(1); }",
      "  50% { box-shadow: 0 0 12px #ffcf6b, 3px 3px 0 #0b0d1b; transform: scale(1.04); }",
      "}",
      "@keyframes matchPopIn {",
      "  from { opacity: 0; transform: translateY(8px) scale(0.96); }",
      "  to { opacity: 1; transform: translateY(0) scale(1); }",
      "}",
      ".match-pulse-like { animation: matchPulseGold 0.85s ease-in-out infinite; }",
      ".match-pop-in { animation: matchPopIn 0.22s ease-out; }"
    ].join("\n");
    document.head.appendChild(styleEl);
  }

  function cleanupUI() {
    if (avatarTimer) {
      clearInterval(avatarTimer);
      avatarTimer = null;
    }
    if (overlayEl && overlayEl.parentNode) {
      overlayEl.remove();
    }
    overlayEl = null;
    cardEl = null;
    if (styleEl && styleEl.parentNode) {
      styleEl.remove();
    }
    styleEl = null;
  }

  function drawFakeAvatar(c, w, h, p, frame) {
    // Cozy backdrop
    c.fillStyle = p.bg;
    c.fillRect(0, 0, w, h);

    // Subtle pixel pattern
    c.fillStyle = "rgba(244,240,232,0.08)";
    for (let y = 4; y < h; y += 8) {
      for (let x = (y % 16 === 4 ? 4 : 8); x < w; x += 8) {
        c.fillRect(x, y, 2, 2);
      }
    }

    // Soft vignette floor
    c.fillStyle = "rgba(11,13,27,0.35)";
    c.fillRect(0, h - 9, w, 9);

    const cx = Math.floor(w / 2);
    const bob = frame % 2 === 1 ? 1 : 0;
    const by = 41 + bob;

    // Shoulders & shirt
    px(c, cx - 9, by - 12, 18, 12, "#0b0d1b");
    px(c, cx - 8, by - 11, 16, 11, p.shirt);
    px(c, cx - 8, by - 11, 2, 11, "rgba(11,13,27,0.22)");
    px(c, cx + 6, by - 11, 2, 11, "rgba(244,240,232,0.14)");

    // Neck
    px(c, cx - 2, by - 15, 4, 4, p.skin);

    // Head
    px(c, cx - 7, by - 28, 14, 14, "#0b0d1b");
    px(c, cx - 6, by - 27, 12, 12, p.skin);
    px(c, cx - 6, by - 17, 12, 2, "rgba(150,90,65,0.22)");
    // Ears
    px(c, cx - 7, by - 23, 1, 3, p.skin);
    px(c, cx + 6, by - 23, 1, 3, p.skin);

    // Hair
    px(c, cx - 7, by - 31, 14, 5, p.hair);
    px(c, cx - 8, by - 28, 16, 4, p.hair);
    px(c, cx - 7, by - 24, 2, 2, p.hair);
    px(c, cx + 5, by - 24, 2, 2, p.hair);
    px(c, cx - 2, by - 29, 4, 1, "rgba(244,240,232,0.18)");

    // Eyes & quirky expression per guy
    if (p.prop === "sleep") {
      // Half-closed sleepy eyes
      px(c, cx - 4, by - 22, 3, 1, "#1a171c");
      px(c, cx + 1, by - 22, 3, 1, "#1a171c");
      // Tiny yawn mouth
      px(c, cx - 1, by - 18, 2, 2, "#8f4d4d");
      // Floating Zz
      const zy = 9 - (frame % 2) * 2;
      c.fillStyle = "#7fb8ff";
      c.fillRect(34, zy, 5, 1);
      c.fillRect(36, zy + 1, 2, 1);
      c.fillRect(35, zy + 2, 2, 1);
      c.fillRect(34, zy + 3, 5, 1);
      c.fillRect(39, zy - 4, 3, 1);
      c.fillRect(40, zy - 3, 1, 1);
      c.fillRect(39, zy - 2, 3, 1);
    } else if (p.prop === "chart") {
      // Smug glasses
      px(c, cx - 4, by - 22, 2, 2, "#1a171c");
      px(c, cx + 2, by - 22, 2, 2, "#1a171c");
      px(c, cx - 5, by - 23, 4, 1, "#ffcf6b");
      px(c, cx + 1, by - 23, 4, 1, "#ffcf6b");
      px(c, cx - 1, by - 22, 2, 1, "#ffcf6b");
      px(c, cx - 2, by - 18, 4, 1, "#8c544b");
      // Little green stock arrow in corner
      const gy = 14 - (frame % 2);
      px(c, 33, gy + 4, 2, 4, "#69c98c");
      px(c, 35, gy + 2, 2, 6, "#69c98c");
      px(c, 37, gy, 3, 8, "#69c98c");
      px(c, 36, gy - 2, 5, 2, "#a8f0c0");
    } else if (p.prop === "shawarma") {
      px(c, cx - 4, by - 22, 2, 2, "#1a171c");
      px(c, cx + 2, by - 22, 2, 2, "#1a171c");
      px(c, cx - 2, by - 18, 5, 2, "#a85c52");
      px(c, cx - 1, by - 18, 3, 1, "#f4f0e8");
      // Wrapped shawarma in hand on side
      px(c, 33, 27 + bob, 8, 12, "#0b0d1b");
      px(c, 34, 28 + bob, 6, 10, "#e6c38d");
      px(c, 34, 32 + bob, 6, 6, "#f4f0e8");
      px(c, 35, 28 + bob, 2, 2, "#69c98c");
      px(c, 37, 29 + bob, 2, 1, "#c95b42");
    } else if (p.prop === "caps") {
      px(c, cx - 4, by - 22, 2, 2, "#1a171c");
      px(c, cx + 2, by - 22, 2, 2, "#1a171c");
      px(c, cx - 1, by - 18, 3, 1, "#8c544b");
      // Red cap on head
      px(c, cx - 7, by - 31, 14, 4, "#c93b47");
      px(c, cx - 9, by - 27, 11, 2, "#a32833");
      // Floating cola cap token
      px(c, 34, 10 + bob, 7, 7, "#0b0d1b");
      px(c, 35, 11 + bob, 5, 5, "#e04855");
      px(c, 36, 12 + bob, 3, 3, "#f4f0e8");
      px(c, 37, 13 + bob, 1, 1, "#e04855");
    } else if (p.prop === "crown") {
      px(c, cx - 4, by - 22, 2, 2, "#1a171c");
      px(c, cx + 2, by - 22, 2, 2, "#1a171c");
      px(c, cx - 2, by - 18, 4, 1, "#a85c52");
      px(c, cx - 5, by - 20, 2, 1, "#f29bb5");
      px(c, cx + 3, by - 20, 2, 1, "#f29bb5");
      // Little gold crown
      px(c, cx - 5, by - 33, 10, 4, "#0b0d1b");
      px(c, cx - 4, by - 32, 8, 2, "#ffcf6b");
      px(c, cx - 4, by - 34, 2, 2, "#ffcf6b");
      px(c, cx - 1, by - 35, 2, 3, "#ffcf6b");
      px(c, cx + 2, by - 34, 2, 2, "#ffcf6b");
      px(c, cx - 1, by - 31, 2, 1, "#b83b4a");
    }
  }

  function drawEmirAvatar(c, w, h, G, frame) {
    // Starry cozy frame for Emir
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#192140");
    g.addColorStop(1, "#2a2346");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);

    // Subtle soft glow behind Emir
    c.fillStyle = "rgba(242,155,181,0.16)";
    c.fillRect(10, 8, 28, 30);
    c.fillStyle = "rgba(255,207,107,0.12)";
    c.fillRect(14, 12, 20, 22);

    // Twinkling mini pixels
    const blink = frame % 2 === 0;
    px(c, 6, 8, 2, 2, blink ? "#ffcf6b" : "rgba(255,207,107,0.45)");
    px(c, 39, 10, 2, 2, blink ? "rgba(242,155,181,0.5)" : "#f29bb5");
    px(c, 8, 32, 1, 1, "#f4f0e8");
    px(c, 41, 28, 1, 1, "#f4f0e8");

    // Draw real pixel sprite of Emir (glasses + TWO pairs of headphones!)
    if (G.Sprites && typeof G.Sprites.drawChar === "function") {
      G.Sprites.drawChar(c, "emir", 24, 44, {
        hair: "dark",
        outfit: "tee_white",
        headphones: true,
        pose: "idle",
        frame: frame,
        facing: "right"
      });
    }

    // Little floating heart in top-right
    G.util.drawHeart(c, 35, 6 + (blink ? 0 : 1), "#f29bb5", 1);
  }

  function renderCurrentCard(G, mg) {
    if (!overlayEl) return;
    if (avatarTimer) {
      clearInterval(avatarTimer);
      avatarTimer = null;
    }

    overlayEl.innerHTML = "";
    locked = false;
    const current = deck[0];
    if (!current) {
      cleanupUI();
      mg.done = true;
      return;
    }

    const total = PROFILES.length;
    const displayNum = Math.min(total, seenCount + 1);

    const card = G.ui.el("div", { className: "match-pop-in" }, overlayEl);
    cardEl = card;
    Object.assign(card.style, {
      width: "100%",
      maxWidth: "306px",
      background: "rgba(27, 31, 59, 0.96)",
      border: current.isEmir ? "2px solid #ffcf6b" : "2px solid #f4f0e8",
      boxShadow: "4px 4px 0 #0b0d1b",
      padding: "10px 10px 12px",
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      pointerEvents: "auto"
    });

    // Header row (app title + counter)
    const hdr = G.ui.el("div", {}, card);
    Object.assign(hdr.style, {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottom: "2px solid rgba(244,240,232,0.18)",
      paddingBottom: "5px"
    });
    const brand = G.ui.el("span", { text: "💌 Дайвинчик" }, hdr);
    Object.assign(brand.style, {
      fontSize: "13px",
      fontWeight: "700",
      color: "#ffcf6b"
    });
    const cnt = G.ui.el("span", { text: displayNum + "/" + total }, hdr);
    Object.assign(cnt.style, {
      fontSize: "12px",
      fontWeight: "700",
      padding: "1px 6px",
      background: "#111428",
      border: "1px solid #f4f0e8",
      color: "#f4f0e8"
    });

    // Avatar frame with pixel mini canvas
    const avatarWrap = G.ui.el("div", {}, card);
    Object.assign(avatarWrap.style, {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#111428",
      border: current.isEmir ? "2px solid #f29bb5" : "2px solid #f4f0e8",
      padding: "4px",
      position: "relative"
    });

    const avCanvas = G.ui.el("canvas", { width: "48", height: "48" }, avatarWrap);
    Object.assign(avCanvas.style, {
      width: "124px",
      height: "124px",
      display: "block",
      imageRendering: "pixelated"
    });
    const actx = avCanvas.getContext("2d");
    actx.imageSmoothingEnabled = false;

    let frame = 0;
    const paintAvatar = () => {
      if (current.isEmir) drawEmirAvatar(actx, 48, 48, G, frame);
      else drawFakeAvatar(actx, 48, 48, current, frame);
    };
    paintAvatar();
    avatarTimer = setInterval(() => {
      frame = (frame + 1) % 4;
      paintAvatar();
    }, 480);

    // Profile tag badge on top-left of avatar
    const tag = G.ui.el("div", { text: current.tag }, avatarWrap);
    Object.assign(tag.style, {
      position: "absolute",
      left: "6px",
      bottom: "6px",
      padding: "2px 6px",
      background: "rgba(17,20,40,0.88)",
      border: "1px solid " + (current.accent || "#ffcf6b"),
      color: "#f4f0e8",
      fontSize: "10.5px",
      fontWeight: "700"
    });

    // Name & bio
    const info = G.ui.el("div", {}, card);
    Object.assign(info.style, {
      textAlign: "left",
      padding: "2px 2px 0"
    });
    const nameEl = G.ui.el("div", { text: current.name }, info);
    Object.assign(nameEl.style, {
      fontSize: "19px",
      fontWeight: "700",
      color: current.isEmir ? "#ffcf6b" : "#f4f0e8",
      lineHeight: "1.15"
    });
    const bioEl = G.ui.el("div", { text: current.bio }, info);
    Object.assign(bioEl.style, {
      marginTop: "4px",
      fontSize: "13.5px",
      lineHeight: "1.32",
      color: "#e6e1d6",
      minHeight: "36px"
    });

    // Gentle auto-help hint after 3 wrong likes
    if (wrongLikes >= 3 && !current.isEmir) {
      const helpEl = G.ui.el("div", {
        text: "Подсказка: ищи очки и наушники 🎧"
      }, card);
      Object.assign(helpEl.style, {
        fontSize: "11.5px",
        fontWeight: "700",
        color: "#ffcf6b",
        background: "rgba(255,207,107,0.12)",
        border: "1px solid #ffcf6b",
        padding: "3px 6px",
        textAlign: "center"
      });
    }

    // Buttons row (large tap targets, min-height >= 48px)
    const btns = G.ui.el("div", {}, card);
    Object.assign(btns.style, {
      display: "flex",
      gap: "10px",
      marginTop: "2px"
    });

    const btnNo = G.ui.el("button", {
      className: "px-btn dark",
      type: "button",
      text: "👎"
    }, btns);
    Object.assign(btnNo.style, {
      flex: "1",
      minWidth: "0",
      minHeight: "52px",
      fontSize: "24px",
      padding: "6px 0"
    });

    const btnYes = G.ui.el("button", {
      className: "px-btn pink" + (current.isEmir && emirDislikes >= 1 ? " match-pulse-like" : ""),
      type: "button",
      text: "❤️"
    }, btns);
    Object.assign(btnYes.style, {
      flex: "1",
      minWidth: "0",
      minHeight: "52px",
      fontSize: "24px",
      padding: "6px 0",
      background: current.isEmir && emirDislikes >= 1 ? "#ffcf6b" : "#f29bb5"
    });

    const triggerShake = () => {
      if (!cardEl) return;
      cardEl.classList.remove("shake");
      void cardEl.offsetWidth;
      cardEl.classList.add("shake");
    };

    btnNo.addEventListener("click", (e) => {
      e.stopPropagation();
      if (locked || mg.done) return;
      if (current.isEmir) {
        emirDislikes++;
        G.audio.sfx("fail");
        G.fx.shake(0.18, 2);
        triggerShake();
        G.ui.toast("Эй, подожди! Попробуй ещё раз 😉", false);
        // Highlight ❤️ so it's impossible to miss
        btnYes.style.background = "#ffcf6b";
        btnYes.classList.add("match-pulse-like");
      } else {
        G.audio.sfx("tap");
        deck.shift();
        seenCount++;
        renderCurrentCard(G, mg);
      }
    });

    btnYes.addEventListener("click", (e) => {
      e.stopPropagation();
      if (locked || mg.done) return;
      if (current.isEmir) {
        locked = true;
        G.audio.sfx("sparkle");
        G.ui.toast("Взаимная симпатия! 💌", true);
        cleanupUI();
        mg.done = true;
      } else {
        locked = true;
        wrongLikes++;
        G.audio.sfx("fail");
        G.fx.shake(0.22, 2);
        triggerShake();
        G.ui.toast(
          wrongLikes === 3 ? "Не тот 😅 Ищи очки и 🎧!" : "Не тот 😅",
          false
        );
        // Send this profile to the back of the deck
        const rejected = deck.shift();
        deck.push(rejected);

        // Soft auto-help after 3 wrong likes: bring Emir right up next
        if (wrongLikes >= 3) {
          const emirIdx = deck.findIndex((p) => p.isEmir);
          if (emirIdx > 0) {
            const em = deck.splice(emirIdx, 1)[0];
            deck.unshift(em);
          }
        }
        setTimeout(() => {
          if (!mg.done && overlayEl) renderCurrentCard(G, mg);
        }, 280);
      }
    });
  }

  Game.registerScene({
    id: "match",
    order: 1,
    dateLabel: "28 февраля",
    title: "Дайвинчик",
    bg: "phone",
    walkIn: false,
    cast: [],
    intro: [
      "Всё началось с одного бота в телеграме…",
      "Дайвинчик. Тысячи анкет — и одна та самая."
    ],
    minigame: {
      hint: "Листай анкеты: 👎 мимо или ❤️ лайк",
      done: false,
      init(G) {
        cleanupUI();
        ensureStyle();
        deck = PROFILES.map((p) => Object.assign({}, p));
        wrongLikes = 0;
        emirDislikes = 0;
        seenCount = 0;
        animT = 0;

        const uiLayer = document.getElementById("ui-layer");
        overlayEl = G.ui.el("div", {}, uiLayer);
        Object.assign(overlayEl.style, {
          position: "absolute",
          left: "0",
          right: "0",
          top: "74px",
          bottom: "14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 12px",
          pointerEvents: "none",
          zIndex: "32"
        });

        renderCurrentCard(G, this);
      },
      update(dt) {
        animT += dt;
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "phone", "#141831", "#201b2e");

        // Cozy warm lamp glow pulse at the desk lamp on the right
        const pulse = 0.08 + Math.sin(animT * 2.2) * 0.03;
        ctx.fillStyle = "rgba(255,207,107," + pulse.toFixed(3) + ")";
        ctx.fillRect(108, 210, 68, 70);

        // Twinkling stars in the night window
        const stars = [
          [56, 46], [72, 34], [98, 52], [116, 40], [64, 72], [108, 78]
        ];
        stars.forEach((s, i) => {
          const a = 0.35 + Math.max(0, Math.sin(animT * 2.5 + i * 1.3)) * 0.55;
          ctx.fillStyle = "rgba(244,240,232," + a.toFixed(2) + ")";
          ctx.fillRect(s[0], s[1], 1, 1);
        });

        // Subtle soft backdrop dimmer behind card for crisp contrast
        ctx.fillStyle = "rgba(17,20,40,0.42)";
        ctx.fillRect(0, 0, G.W, G.H);
      }
    },
    outro(G, next) {
      // Defensive cleanup in case minigame was skipped in debug mode
      cleanupUI();

      G.fx.hearts(G.W / 2, 128, 16);
      const ov = G.ui.el("div", { className: "modal-overlay" }, document.getElementById("ui-layer"));
      const box = G.ui.el("div", { className: "px-box" }, ov);
      Object.assign(box.style, {
        maxWidth: "292px",
        width: "100%",
        padding: "16px 14px",
        border: "2px solid #ffcf6b",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "10px"
      });

      const heartsRow = G.ui.el("div", { text: "💖  💌  💖" }, box);
      Object.assign(heartsRow.style, {
        fontSize: "20px",
        letterSpacing: "4px"
      });

      const badge = G.ui.el("div", { className: "scene-date", text: "Взаимная симпатия" }, box);
      badge.style.marginBottom = "2px";

      const title = G.ui.el("div", {
        text: "29 марта 2026 — мы начали встречаться ❤️"
      }, box);
      Object.assign(title.style, {
        fontSize: "19px",
        fontWeight: "700",
        lineHeight: "1.28",
        color: "#ffcf6b",
        textShadow: "2px 2px 0 #0b0d1b"
      });

      const sub = G.ui.el("div", {
        text: "Один лайк в Дайвинчике — и началась наша история."
      }, box);
      Object.assign(sub.style, {
        fontSize: "13px",
        lineHeight: "1.35",
        color: "#f4f0e8",
        opacity: "0.92"
      });

      let outroDone = false;
      const btn = G.ui.el("button", {
        className: "px-btn",
        type: "button",
        text: "Дальше ▶",
        onClick: () => {
          if (outroDone) return;
          outroDone = true;
          G.audio.sfx("tap");
          if (ov.parentNode) ov.remove();
          next();
        }
      }, box);
      btn.style.marginTop = "4px";
    },
    photos: [
      { src: "assets/photos/IMG_6957.jpg", caption: "28.02 — «Кому-то понравилась твоя анкета»" }
    ],
    caption: "28 февраля — Дайвинчик, а 29 марта — мы вместе"
  });
})();

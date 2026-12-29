/* v7 Extras: Secret Vault (2903), Photo Puzzle, Heart Circuit, Future Letter, Lookbook, Settings */
(function () {
  const G = window.Game;
  if (!G || !G.ui) return;

  const ui = G.ui;
  const uiLayer = () => document.getElementById("ui-layer");

  function makeOverlay(cls, title, onClose, closeLabel) {
    const old = uiLayer().querySelector("." + cls);
    if (old) old.remove();
    const ov = ui.el("div", { className: "extras-overlay " + cls }, uiLayer());
    const hdr = ui.el("div", { className: "chapters-header" }, ov);
    ui.el("div", { className: "chapters-title", text: title }, hdr);
    ui.el("button", {
      className: "px-btn small red",
      type: "button",
      text: closeLabel || "Закрыть",
      style: "min-width:68px;padding:4px 8px;",
      onClick: () => {
        G.audio.sfx("tap");
        ov.remove();
        if (onClose) onClose();
      }
    }, hdr);
    return ov;
  }

  // ---------- 1. Secret Safe (code: 2903) ----------
  ui.showVault = function (onClose) {
    const SAFE_CODE = "2903";
    let keyHandler = null;
    const cleanup = () => {
      if (keyHandler) {
        window.removeEventListener("keydown", keyHandler);
        keyHandler = null;
      }
    };
    const ov = makeOverlay("vault-overlay", "Секретный сейф 🔐", () => {
      cleanup();
      if (onClose) onClose();
    });
    const body = ui.el("div", { className: "extras-body" }, ov);

    function renderCapsule() {
      cleanup();
      body.innerHTML = "";
      const card = ui.el("div", { className: "capsule-card pop-in" }, body);
      ui.el("div", { className: "capsule-badge", text: "КАПСУЛА А + Э · 2903" }, card);
      ui.el("div", { className: "capsule-heart", text: "💝" }, card);
      ui.el("div", { className: "capsule-title", text: "Секрет открыт!" }, card);
      ui.el("div", {
        className: "capsule-msg",
        text: "Ты помнишь нашу дату — 29 марта. Спасибо, что сохранила каждую секунду нашего 2026 ❤️ Это наша секретная капсула."
      }, card);

      // Bonus meme proof polaroid inside secret capsule
      const meme = ui.el("div", { className: "capsule-meme" }, card);
      ui.el("img", { src: "assets/photos/IMG_6691.jpg", alt: "Тест на жену 0%" }, meme);
      ui.el("span", { text: "Секретный тест: 0% неудача = 100% идеальная жена 😂❤️" }, meme);

      const grid = ui.el("div", { className: "bonus-grid", style: "width:100%;" }, card);
      [
        { icon: "🌠", title: "Письмо в 2027", sub: "3 желания", fn: () => ui.showFutureLetter() },
        { icon: "🧩", title: "Фотопазл", sub: "Собери фото", fn: () => ui.showPhotoPuzzle() },
        { icon: "⚡", title: "Мост сердец", sub: "Мини-игра", fn: () => ui.showHeartCircuit() },
        { icon: "👗", title: "Наши образы", sub: "11 эпох 2026", fn: () => ui.showLookbook() }
      ].forEach((b) => {
        const el = ui.el("button", {
          type: "button",
          className: "bonus-card",
          onClick: () => { G.audio.sfx("tap"); b.fn(); }
        }, grid);
        ui.el("div", { className: "bonus-icon", text: b.icon }, el);
        ui.el("div", { className: "bonus-title", text: b.title }, el);
        ui.el("div", { className: "bonus-sub", text: b.sub }, el);
      });

      const replay = ui.el("button", {
        type: "button",
        className: "vault-replay-link",
        text: "Ввести код снова",
        onClick: () => { G.audio.sfx("tap"); renderKeypad(); }
      }, body);
      replay.setAttribute("aria-label", "Ввести код снова");
    }

    function renderKeypad() {
      cleanup();
      body.innerHTML = "";
      let pin = "";
      let hintOn = false;

      ui.el("div", {
        className: "extras-sub",
        text: "Собирай цифры по ходу глав или вспомни нашу дату:"
      }, body);

      const strip = ui.el("div", { className: "clue-strip", style: "width:100%;max-width:240px;" }, body);
      for (let i = 0; i < 4; i++) {
        const has = G.save.hasClue(i + 1) || G.save.getFlag("vaultUnlocked");
        ui.el("div", {
          className: "clue-slot" + (has ? " found" : ""),
          text: has ? SAFE_CODE[i] : "?"
        }, strip);
      }

      const display = ui.el("div", { className: "vault-display" }, body);
      const hintEl = ui.el("div", { className: "extras-hint", text: "" }, body);

      function updateDisplay() {
        display.innerHTML = "";
        for (let i = 0; i < 4; i++) {
          ui.el("span", { text: pin[i] || "·" }, display);
        }
        hintEl.textContent = hintOn ? "День и месяц, когда мы начали встречаться ❤️ (ДДММ)" : "";
      }

      function checkPin() {
        if (pin === SAFE_CODE) {
          G.save.setFlag("vaultUnlocked", true);
          G.achieve("vault");
          G.audio.sfx("success");
          G.fx.confetti(48);
          G.fx.heartFirework(90, 120);
          ui.toast("Сейф открыт! 🔐❤️", true);
          renderCapsule();
        } else {
          G.audio.sfx("fail");
          G.fx.shake(0.24, 2);
          display.classList.remove("shake");
          void display.offsetWidth;
          display.classList.add("shake");
          ui.toast("Не тот код, попробуй ещё раз!", false);
          pin = "";
          updateDisplay();
        }
      }

      const pad = ui.el("div", { className: "vault-keypad" }, body);
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "OK"].forEach((k) => {
        const btn = ui.el("button", {
          type: "button",
          className: "px-btn small " + (k === "OK" ? "green" : (k === "⌫" ? "red" : "dark")),
          text: k
        }, pad);
        btn.addEventListener("click", () => {
          G.audio.sfx("tap");
          if (k === "⌫") {
            pin = pin.slice(0, -1);
            updateDisplay();
          } else if (k === "OK") {
            checkPin();
          } else if (pin.length < 4) {
            pin += k;
            updateDisplay();
          }
        });
      });

      const hintBtn = ui.el("button", {
        type: "button",
        className: "px-btn small",
        text: "Подсказка 💡",
        onClick: () => {
          G.audio.sfx("tap");
          hintOn = true;
          updateDisplay();
        }
      }, body);
      hintBtn.style.marginTop = "4px";

      keyHandler = (e) => {
        if (!ov.parentNode) { cleanup(); return; }
        if (/^[0-9]$/.test(e.key) && pin.length < 4) {
          pin += e.key;
          updateDisplay();
        } else if (e.key === "Backspace") {
          pin = pin.slice(0, -1);
          updateDisplay();
        } else if (e.key === "Enter") {
          checkPin();
        }
      };
      window.addEventListener("keydown", keyHandler);
      updateDisplay();
    }

    if (G.save.getFlag("vaultUnlocked")) renderCapsule();
    else renderKeypad();
  };

  // ---------- 2. Photo Puzzle (3x3 / 4x4 tile swap) ----------
  ui.showPhotoPuzzle = function (onClose) {
    const PHOTOS = [
      { label: "Бал", src: "assets/photos/IMG_8987.jpg" },
      { label: "ДР", src: "assets/photos/IMG_7874.jpg" },
      { label: "Горы", src: "assets/photos/mountains_trio.jpg" },
      { label: "А + Э", src: "assets/photos/IMG_0010.jpg" }
    ];
    let photoIdx = 0;
    let size = 3;
    let order = [];
    let selected = -1;
    let moves = 0;
    let preview = false;
    let solved = false;

    const ov = makeOverlay("puzzle-overlay", "Фотопазл 🧩", onClose);
    const body = ui.el("div", { className: "extras-body puzzle-body" }, ov);

    function shuffled(n) {
      const len = n * n;
      const arr = Array.from({ length: len }, (_, i) => i);
      do {
        for (let i = len - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        }
      } while (arr.every((v, i) => v === i));
      return arr;
    }

    function resetBoard() {
      order = shuffled(size);
      selected = -1;
      moves = 0;
      preview = false;
      solved = false;
      render();
    }

    function render() {
      body.innerHTML = "";
      const p = PHOTOS[photoIdx];

      // Photo selector row
      const pRow = ui.el("div", { className: "puzzle-selectors" }, body);
      PHOTOS.forEach((it, idx) => {
        ui.el("button", {
          type: "button",
          className: "px-btn small " + (idx === photoIdx ? "pink" : "dark"),
          text: it.label,
          style: "min-height:30px;min-width:0;padding:3px 6px;font-size:11.5px;flex:1;",
          onClick: () => {
            G.audio.sfx("tap");
            photoIdx = idx;
            resetBoard();
          }
        }, pRow);
      });

      // Mode toggle (3x3 / 4x4)
      const sRow = ui.el("div", { className: "puzzle-size-row" }, body);
      [3, 4].forEach((n) => {
        ui.el("button", {
          type: "button",
          className: "px-btn small " + (size === n ? "" : "dark"),
          text: `${n}×${n}`,
          style: "min-height:28px;min-width:68px;padding:2px 8px;font-size:11.5px;",
          onClick: () => {
            G.audio.sfx("tap");
            size = n;
            resetBoard();
          }
        }, sRow);
      });

      const stageWrap = ui.el("div", { className: "puzzle-stage" }, body);

      if (solved) {
        ui.el("img", { className: "puzzle-complete-img pop-in", src: p.src, alt: p.label }, stageWrap);
        ui.el("div", { className: "extras-sub", text: `Собрано за ${moves} ходов! ✨`, style: "color:var(--garland);font-weight:700;" }, body);
        ui.el("button", {
          type: "button",
          className: "px-btn small green",
          text: "Собрать другое фото 🔄",
          onClick: () => {
            G.audio.sfx("tap");
            photoIdx = (photoIdx + 1) % PHOTOS.length;
            resetBoard();
          }
        }, body);
        return;
      }

      if (preview) {
        const prevImg = ui.el("img", { className: "puzzle-complete-img", src: p.src, alt: "Образец" }, stageWrap);
        prevImg.addEventListener("click", () => { preview = false; render(); });
      } else {
        const grid = ui.el("div", { className: "puzzle-grid" }, stageWrap);
        grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
        grid.style.gridTemplateRows = `repeat(${size}, 1fr)`;
        const bgPct = size * 100;
        const denom = Math.max(1, size - 1);

        order.forEach((val, idx) => {
          const col = val % size;
          const row = Math.floor(val / size);
          const tile = ui.el("button", {
            type: "button",
            className: "puzzle-tile" + (selected === idx ? " selected" : "") + (val === idx ? " correct" : ""),
            "aria-label": `Фрагмент ${idx + 1}`
          }, grid);
          tile.style.backgroundImage = `url("${p.src}")`;
          tile.style.backgroundSize = `${bgPct}% ${bgPct}%`;
          tile.style.backgroundPosition = `${(col * 100) / denom}% ${(row * 100) / denom}%`;
          tile.addEventListener("click", () => {
            if (selected === -1) {
              selected = idx;
              G.audio.sfx("tap");
              render();
              return;
            }
            if (selected === idx) {
              selected = -1;
              render();
              return;
            }
            const tmp = order[idx];
            order[idx] = order[selected];
            order[selected] = tmp;
            selected = -1;
            moves++;
            G.audio.sfx("tap");
            if (order.every((v, i) => v === i)) {
              solved = true;
              G.save.setFlag("puzzleSolved", true);
              G.audio.sfx("success");
              G.fx.confetti(40);
              ui.toast("Пазл собран! ✨", true);
            }
            render();
          });
        });
      }

      const rightCount = order.filter((v, i) => v === i).length;
      const stats = ui.el("div", {
        className: "puzzle-stats",
        text: `Верно: ${rightCount}/${size * size} · Ходов: ${moves}`
      }, body);
      stats.style.color = "var(--snow)";

      const actions = ui.el("div", { className: "chapters-footer", style: "width:100%;max-width:288px;" }, body);
      ui.el("button", {
        type: "button",
        className: "px-btn small dark",
        text: preview ? "К пазлу 🧩" : "Образец 👁",
        onClick: () => {
          G.audio.sfx("tap");
          preview = !preview;
          render();
        }
      }, actions);
      ui.el("button", {
        type: "button",
        className: "px-btn small",
        text: "Перемешать 🔄",
        onClick: () => {
          G.audio.sfx("tap");
          resetBoard();
        }
      }, actions);
    }

    resetBoard();
  };

  // ---------- 3. Heart Circuit (4x4 rotating wires) ----------
  ui.showHeartCircuit = function (onClose) {
    const N = 4;
    const GLYPHS = { 0: "·", 1: "╵", 2: "╶", 3: "└", 4: "╷", 5: "│", 6: "┌", 7: "├", 8: "╴", 9: "┘", 10: "─", 11: "┴", 12: "┐", 13: "┤", 14: "┬", 15: "┼" };
    const rot = (v) => ((v << 1) & 15) | (v >> 3);
    const PATH = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [1, 2], [1, 3], [2, 3], [3, 3]];

    let wires = [];
    let moves = 0;
    let won = false;

    const ov = makeOverlay("circuit-overlay", "Мост сердец ⚡", onClose);
    const body = ui.el("div", { className: "extras-body" }, ov);

    function buildPuzzle() {
      const solution = Array(N * N).fill(0);
      const flag = (a, b) => (b[0] > a[0] ? 2 : b[0] < a[0] ? 8 : b[1] > a[1] ? 4 : 1);
      for (let i = 0; i < PATH.length; i++) {
        const [x, y] = PATH[i];
        const idx = y * N + x;
        solution[idx] = (i ? flag(PATH[i], PATH[i - 1]) : 8) | (i < PATH.length - 1 ? flag(PATH[i], PATH[i + 1]) : 2);
      }
      wires = solution.map((v, i) => {
        if (v === 0) return [3, 5, 6, 9, 10, 12][i % 6];
        const spins = 1 + ((i * 3) % 3);
        let cur = v;
        for (let s = 0; s < spins; s++) cur = rot(cur);
        return cur;
      });
      moves = 0;
      won = false;
      render();
    }

    function getConnected() {
      if (!(wires[0] & 8)) return new Set();
      const vis = new Set([0]);
      const q = [0];
      const dirs = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
      for (let i = 0; i < q.length; i++) {
        const k = q[i];
        const x = k % N;
        const y = Math.floor(k / N);
        const v = wires[k];
        for (const [dx, dy, bit, rev] of dirs) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
          const next = ny * N + nx;
          if ((v & bit) && (wires[next] & rev) && !vis.has(next)) {
            vis.add(next);
            q.push(next);
          }
        }
      }
      return vis;
    }

    function render() {
      body.innerHTML = "";
      ui.el("div", {
        className: "extras-sub",
        text: "Поворачивай линии, чтобы соединить сердце Эмира и сердце Амерланы"
      }, body);

      const ends = ui.el("div", { className: "circuit-ends" }, body);
      ui.el("span", { className: "circuit-badge", text: "Э ♥ вход слева" }, ends);
      ui.el("span", { className: "circuit-badge pink", text: "выход справа ♥ А" }, ends);

      const live = getConnected();
      const grid = ui.el("div", { className: "circuit-grid" }, body);
      grid.style.gridTemplateColumns = `repeat(${N}, 1fr)`;

      wires.forEach((v, i) => {
        const isEnd = i === 0 || i === N * N - 1;
        const cell = ui.el("button", {
          type: "button",
          className: "circuit-cell" + (live.has(i) ? " connected" : "") + (isEnd ? " endpoint" : ""),
          text: GLYPHS[v] || "·",
          "aria-label": `Повернуть плитку ${i + 1}`
        }, grid);
        cell.addEventListener("click", () => {
          if (won) return;
          wires[i] = rot(wires[i]);
          moves++;
          G.audio.sfx("tap");
          const conn = getConnected();
          if (conn.has(N * N - 1) && (wires[N * N - 1] & 2)) {
            won = true;
            G.save.setFlag("circuitSolved", true);
            G.audio.sfx("success");
            G.fx.confetti(42);
            G.fx.hearts(90, 140, 18);
            ui.toast("Сердца соединены! ❤️", true);
          }
          render();
        });
      });

      if (won) {
        ui.el("div", { className: "circuit-win pop-in", text: `Сердца соединены за ${moves} ходов! ✨❤️` }, body);
        ui.el("button", {
          type: "button",
          className: "px-btn small green",
          text: "Сыграть ещё раз 🔄",
          onClick: () => { G.audio.sfx("tap"); buildPuzzle(); }
        }, body);
      } else {
        ui.el("div", { className: "puzzle-stats", text: `Ходов: ${moves} · Линии светятся золотым` }, body);
      }
    }

    buildPuzzle();
  };

  // ---------- 4. Future Letter (2027) + 3 Wishes ----------
  ui.showFutureLetter = function (onClose) {
    const WISH_LIST = [
      "Больше путешествий ✈️",
      "Походы в горы 🏔️",
      "Новые рецепты на кухне 🥐",
      "Тысячи смешных фото 📸",
      "Долгие ночные прогулки 🌙",
      "Просто быть рядом ❤️"
    ];
    let picked = (G.save.getFlag("wishes2027") || []).slice(0, 3);
    let sent = false;

    const ov = makeOverlay("letter-overlay", "Письмо в 2027 🌠", onClose);
    const body = ui.el("div", { className: "extras-body letter-body" }, ov);

    function render() {
      body.innerHTML = "";
      const card = ui.el("div", { className: "letter-card pop-in" }, body);
      ui.el("div", { className: "reason-date", text: "Алматы · 2027" }, card);
      ui.el("div", {
        className: "letter-text",
        text: "Дорогая Амерлана, наш 2026 был полон смеха, ночных улиц, горного ветра и самых тёплых моментов. В 2027 я хочу продолжать открывать новые места, фотографироваться в зеркалах, смеяться на кухне и просто держать тебя за руку — каждый день."
      }, card);
      ui.el("div", { className: "letter-sig", text: "— Эмир ❤️" }, card);

      if (sent) {
        const doneBox = ui.el("div", { className: "letter-sent-box pop-in" }, body);
        ui.el("div", { className: "letter-sent-title", text: "Желания отправлены в 2027 ✨" }, doneBox);
        ui.el("div", { className: "letter-sent-list", text: picked.join("\n") }, doneBox);
        ui.el("button", {
          type: "button",
          className: "px-btn small dark",
          text: "Изменить желания",
          onClick: () => { G.audio.sfx("tap"); sent = false; render(); }
        }, body);
        return;
      }

      ui.el("div", {
        className: "extras-sub",
        text: `Выбери 3 желания на наш 2027 (${picked.length}/3):`
      }, body);

      const chips = ui.el("div", { className: "wish-chips" }, body);
      WISH_LIST.forEach((w) => {
        const on = picked.includes(w);
        const btn = ui.el("button", {
          type: "button",
          className: "wish-chip" + (on ? " selected" : ""),
          text: (on ? "✓ " : "") + w
        }, chips);
        btn.addEventListener("click", () => {
          G.audio.sfx("tap");
          if (picked.includes(w)) {
            picked = picked.filter((x) => x !== w);
          } else if (picked.length < 3) {
            picked.push(w);
          } else {
            ui.toast("Можно выбрать 3 желания ✨", false);
            return;
          }
          render();
        });
      });

      const sendBtn = ui.el("button", {
        type: "button",
        className: "px-btn pink",
        text: "Запустить в небо 🎆",
        style: "width:100%;max-width:296px;min-height:42px;font-size:14.5px;"
      }, body);
      sendBtn.disabled = picked.length < 3;
      if (picked.length < 3) sendBtn.style.opacity = "0.5";
      sendBtn.addEventListener("click", () => {
        if (picked.length < 3) return;
        G.save.setFlag("wishes2027", picked.slice());
        sent = true;
        G.audio.sfx("success");
        G.fx.heartFirework(90, 110);
        G.fx.confetti(36);
        ui.toast("Желания отправлены в 2027! 🌠", true);
        render();
      });
    }

    render();
  };

  // ---------- 5. Lookbook (9 eras of 2026) ----------
  ui.showLookbook = function (onClose) {
    const ERAS = [
      { label: "Апрель · Прогулка",  emir: "tee_white", hair: "dark",       amer: "black_top_brown_pants", pair: null },
      { label: "Май · Бар",          emir: "tee_print", hair: "dark",       amer: "black_top_brown_pants", pair: null },
      { label: "Июнь · Розы",        emir: "tee_dark",  hair: "blonde",     amer: "black_dress",           pair: null },
      { label: "Июль · Горы",        emir: "tee_beige", hair: "blonde",     amer: "black_crop",            pair: null },
      { label: "25 июля · ДР",       emir: "tee_white", hair: "blonde",     amer: "white_dress",           pair: null },
      { label: "Сентябрь · Кофейня", emir: "tee_beige", hair: "honey",      amer: "black_top_brown_pants", pair: null },
      { label: "3 окт. · Бал",       emir: "suit",      hair: "honey",      amer: "black_gown",            pair: "dip", pairLabel: "Танец 💃" },
      { label: "Хэллоуин",           emir: "jacket",    hair: "dark_pink",  amer: "fur",                   pair: null },
      { label: "Ноябрь · Кухня",     emir: "home",      hair: "blonde",     amer: "home",                  pair: null },
      { label: "Декабрь · Пельмени", emir: "home",      hair: "pinkpurple", amer: "home",                  pair: null },
      { label: "Декабрь · НГ",       emir: "winter",    hair: "pinkpurple", amer: "winter",                pair: "hug", pairLabel: "Обнять ❤️" }
    ];
    let idx = 0;
    let usePair = false;
    let happyTimer = 0;
    let rafId = 0;
    let lastTs = performance.now();
    let t = 0;

    const stopLoop = () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    };
    const ov = makeOverlay("lookbook-overlay", "Образы 2026 👗", () => {
      stopLoop();
      if (onClose) onClose();
    });
    const body = ui.el("div", { className: "extras-body" }, ov);

    const card = ui.el("div", { className: "lookbook-card" }, body);
    const eraTitle = ui.el("div", { className: "lookbook-era", text: "" }, card);
    const eraCount = ui.el("div", { className: "reason-count", text: "" }, card);

    const cv = ui.el("canvas", { className: "lookbook-canvas", width: "110", height: "84" }, card);
    const cctx = cv.getContext("2d");
    cctx.imageSmoothingEnabled = false;

    cv.addEventListener("click", () => {
      happyTimer = 1.0;
      G.audio.sfx("sparkle");
      G.fx.hearts(G.W / 2, 165, 8);
    });

    const poseBtn = ui.el("button", {
      type: "button",
      className: "px-btn small pink",
      text: "Прыжок ✨",
      style: "min-height:36px;"
    }, body);

    const nav = ui.el("div", { className: "reason-nav" }, body);
    const prevBtn = ui.el("button", { type: "button", className: "px-btn small dark", text: "◀" }, nav);
    const dotsBox = ui.el("div", { className: "polaroid-dots" }, nav);
    const nextBtn = ui.el("button", { type: "button", className: "px-btn small", text: "▶" }, nav);

    function syncMeta() {
      const e = ERAS[idx];
      eraTitle.textContent = e.label;
      eraCount.textContent = `${idx + 1} / ${ERAS.length}`;
      poseBtn.textContent = e.pair ? (usePair ? "Стоять рядом" : e.pairLabel) : "Прыжок ✨";
      dotsBox.innerHTML = "";
      ERAS.forEach((_, i) => {
        ui.el("div", { className: "polaroid-dot" + (i === idx ? " active" : "") }, dotsBox);
      });
    }

    poseBtn.addEventListener("click", () => {
      const e = ERAS[idx];
      G.audio.sfx("sparkle");
      if (e.pair) {
        usePair = !usePair;
        syncMeta();
      } else {
        happyTimer = 1.0;
        G.fx.hearts(G.W / 2, 165, 8);
      }
    });
    prevBtn.addEventListener("click", () => {
      G.audio.sfx("tap");
      idx = (idx - 1 + ERAS.length) % ERAS.length;
      usePair = false;
      syncMeta();
    });
    nextBtn.addEventListener("click", () => {
      G.audio.sfx("tap");
      idx = (idx + 1) % ERAS.length;
      usePair = false;
      syncMeta();
    });

    function frame(ts) {
      if (!ov.parentNode) { stopLoop(); return; }
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      t += dt;
      if (happyTimer > 0) happyTimer = Math.max(0, happyTimer - dt);

      const e = ERAS[idx];
      const grad = cctx.createLinearGradient(0, 0, 0, 84);
      grad.addColorStop(0, "#141831");
      grad.addColorStop(1, "#2a2346");
      cctx.fillStyle = grad;
      cctx.fillRect(0, 0, 110, 84);
      cctx.fillStyle = "rgba(244,240,232,0.12)";
      cctx.fillRect(0, 70, 110, 14);
      // Twinkles
      for (let i = 0; i < 6; i++) {
        const sx = 12 + i * 17;
        const sy = 10 + ((i * 11) % 24);
        const on = Math.floor(t * 2 + i) % 2 === 0;
        cctx.fillStyle = on ? "#ffcf6b" : "rgba(242,155,181,0.5)";
        cctx.fillRect(sx, sy, 2, 2);
      }

      if (e.pair && usePair) {
        G.Sprites.drawPair(cctx, e.pair, 55, 72, {
          hair: e.hair,
          emirOutfit: e.emir,
          amerOutfit: e.amer,
          frame: Math.floor(t * 2.5)
        });
      } else {
        const pose = happyTimer > 0 ? "happy" : "idle";
        const f = Math.floor(t * 2.5);
        G.Sprites.drawChar(cctx, "emir", 38, 72, { hair: "dark", outfit: e.emir, pose, frame: f, facing: "right" });
        G.Sprites.drawChar(cctx, "amerlana", 72, 72, { hair: e.hair, outfit: e.amer, pose, frame: f, facing: "left" });
      }
      rafId = requestAnimationFrame(frame);
    }

    syncMeta();
    rafId = requestAnimationFrame(frame);
  };

  // ---------- 6. Settings (Music / SFX / Reset) ----------
  ui.showSettings = function (onClose) {
    const ov = makeOverlay("settings-overlay", "Настройки ⚙", onClose);
    const body = ui.el("div", { className: "extras-body" }, ov);
    const card = ui.el("div", { className: "settings-card" }, body);

    const prefs = G.save.getAudioPrefs();

    // Music slider
    const mRow = ui.el("div", { className: "settings-row" }, card);
    const mLbl = ui.el("div", { className: "settings-label", text: `Музыка · ${Math.round(prefs.musicVol * 100)}%` }, mRow);
    const mInput = ui.el("input", {
      className: "settings-slider",
      type: "range",
      min: "0",
      max: "100",
      value: String(Math.round(prefs.musicVol * 100))
    }, mRow);
    mInput.addEventListener("input", () => {
      const v = Number(mInput.value) / 100;
      mLbl.textContent = `Музыка · ${mInput.value}%`;
      G.audio.setMusicVol(v);
    });

    // SFX slider
    const sRow = ui.el("div", { className: "settings-row" }, card);
    const sLbl = ui.el("div", { className: "settings-label", text: `Эффекты · ${Math.round(prefs.sfxVol * 100)}%` }, sRow);
    const sInput = ui.el("input", {
      className: "settings-slider",
      type: "range",
      min: "0",
      max: "100",
      value: String(Math.round(prefs.sfxVol * 100))
    }, sRow);
    sInput.addEventListener("input", () => {
      const v = Number(sInput.value) / 100;
      sLbl.textContent = `Эффекты · ${sInput.value}%`;
      G.audio.setSfxVol(v);
    });
    sInput.addEventListener("change", () => G.audio.sfx("tap"));

    // Mute toggle
    const muteToggle = ui.el("button", {
      type: "button",
      className: "px-btn small",
      style: "width:100%;",
      text: G.audio.muted ? "Без звука 🔇 (включить)" : "Звук включён 🔊 (выключить)"
    }, card);
    muteToggle.addEventListener("click", () => {
      G.audio.toggleMute();
      muteToggle.textContent = G.audio.muted ? "Без звука 🔇 (включить)" : "Звук включён 🔊 (выключить)";
    });

    // 2-click safe reset
    let confirmReset = false;
    const resetBtn = ui.el("button", {
      type: "button",
      className: "px-btn small red",
      style: "width:100%;margin-top:8px;",
      text: "Сбросить прогресс"
    }, card);
    resetBtn.addEventListener("click", () => {
      if (!confirmReset) {
        confirmReset = true;
        G.audio.sfx("tap");
        resetBtn.textContent = "Точно сбросить? Нажми ещё раз";
        return;
      }
      G.save.reset();
      confirmReset = false;
      resetBtn.textContent = "Прогресс сброшен ✓";
      G.audio.sfx("success");
      ui.toast("Прогресс сброшен", true);
    });

    ui.el("div", {
      className: "extras-sub",
      text: "Настройки сохраняются автоматически на этом устройстве."
    }, body);
  };
})();

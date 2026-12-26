/* Core engine for "Амерлана & Эмир — Наш 2026" */
(function () {
  const W = 180;
  const H = 320;

  const params = new URLSearchParams(window.location.search);
  const DEBUG = params.get("debug") === "1";
  const START_SCENE = params.get("scene") || null;
  const NO_SONG = params.get("nosong") === "1";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const uiLayer = document.getElementById("ui-layer");
  const garlandEl = document.getElementById("garland");
  const muteBtn = document.getElementById("btn-mute");
  const skipBtn = document.getElementById("btn-skip");

  if (DEBUG) {
    skipBtn.classList.remove("hidden");
    document.body.classList.add("debug");
  }

  // ---------- Scene registry ----------
  const sceneMap = {};
  let sceneOrder = [];
  let currentIndex = 0;
  let currentScene = null;
  let sceneToken = 0;
  let phase = "boot"; // boot | custom | card | walk | intro | minigame | outro | polaroids
  let phaseTime = 0;
  let castState = [];
  let bgImage = null;
  let bgCache = {};
  let activeMinigame = null;
  let gameTime = 0;
  let shakeTime = 0;
  let shakeAmp = 0;
  let flashAlpha = 0;
  let snowOn = false;
  let fireworksOn = false;
  let fireworksTimer = 0;
  let particles = [];
  let snowflakes = [];
  let hintEl = null;
  let pendingSkip = null;
  let allPhotosCache = [];

  function guard(fn) {
    const t = sceneToken;
    return (...args) => {
      if (t === sceneToken && typeof fn === "function") return fn(...args);
    };
  }

  for (let i = 0; i < 42; i++) {
    snowflakes.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vy: 10 + Math.random() * 18,
      vx: -4 + Math.random() * 8,
      s: Math.random() < 0.25 ? 2 : 1,
      a: 0.45 + Math.random() * 0.55
    });
  }

  // ---------- Input ----------
  const input = {
    tap: null,       // { x, y } for single frame
    down: false,
    held: false,
    pointer: { x: W / 2, y: H / 2 },
    keyTap: null,    // string key for single frame
    keys: {}
  };
  let queuedTap = null;
  let queuedKey = null;

  function clientToLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    const p = clientToLogical(e.clientX, e.clientY);
    input.pointer = p;
    input.down = true;
    input.held = true;
    queuedTap = { x: p.x, y: p.y };
    audio.unlock();
  });

  window.addEventListener("pointermove", (e) => {
    if (e.target === canvas || input.held) {
      const p = clientToLogical(e.clientX, e.clientY);
      input.pointer = {
        x: Math.max(0, Math.min(W, p.x)),
        y: Math.max(0, Math.min(H, p.y))
      };
    }
  });

  window.addEventListener("pointerup", () => {
    input.down = false;
    input.held = false;
  });

  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) {
      e.preventDefault();
    }
    if (!input.keys[e.key]) queuedKey = e.key;
    input.keys[e.key] = true;
    audio.unlock();
  });

  window.addEventListener("keyup", (e) => {
    input.keys[e.key] = false;
  });

  // ---------- Audio ----------
  const audio = {
    ctx: null,
    muted: false,
    songEl: null,
    songStarted: false,
    chipTimer: null,
    chipStep: 0,
    chipGain: null,
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    },
    setMuted(m) {
      this.muted = m;
      muteBtn.textContent = m ? "🔇" : "🔊";
      if (this.songEl) this.songEl.muted = m;
      if (this.chipGain && this.ctx) {
        this.chipGain.gain.setValueAtTime(m ? 0 : 0.045, this.ctx.currentTime);
      }
    },
    toggleMute() {
      this.setMuted(!this.muted);
    },
    playTone(freq, dur, type, vol, endFreq) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      gain.gain.setValueAtTime(vol || 0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    sfx(kind) {
      if (kind === "tap") this.playTone(520, 0.05, "square", 0.035, 620);
      else if (kind === "success") {
        this.playTone(523, 0.09, "triangle", 0.07);
        setTimeout(() => this.playTone(659, 0.09, "triangle", 0.07), 70);
        setTimeout(() => this.playTone(784, 0.16, "triangle", 0.08), 140);
      } else if (kind === "fail") {
        this.playTone(260, 0.14, "sawtooth", 0.04, 170);
      } else if (kind === "sparkle") {
        this.playTone(880, 0.08, "sine", 0.05, 1320);
        setTimeout(() => this.playTone(1174, 0.1, "sine", 0.05, 1568), 60);
      } else if (kind === "flash") {
        this.playTone(1200, 0.06, "triangle", 0.05, 420);
      }
    },
    playSong() {
      if (NO_SONG || this.songStarted) return;
      this.songStarted = true;
      this.unlock();

      // Create and play synchronously inside user gesture (required for iOS Safari)
      const el = new Audio("assets/audio/song.mp3");
      el.loop = true;
      el.volume = 0.55;
      el.muted = this.muted;
      el.preload = "auto";
      this.songEl = el;

      let fellBack = false;
      const fallback = () => {
        if (fellBack) return;
        fellBack = true;
        this.songEl = null;
        this.startChiptune();
      };

      el.addEventListener("error", fallback, { once: true });

      const p = el.play();
      if (p && typeof p.catch === "function") {
        p.catch((err) => {
          if (err && err.name === "AbortError") return;
          if (el.error) {
            fallback();
          } else {
            // Autoplay blocked: retry on next user gesture
            const retry = () => {
              if (!this.songEl || fellBack) return;
              this.songEl.muted = this.muted;
              const rp = this.songEl.play();
              if (rp && typeof rp.catch === "function") {
                rp.catch(() => {
                  if (this.songEl && this.songEl.error) fallback();
                });
              }
            };
            document.addEventListener("pointerdown", retry, { once: true });
          }
        });
      }
    },
    startChiptune() {
      if (this.chipTimer || NO_SONG) return;
      this.unlock();
      if (!this.ctx) return;

      this.chipGain = this.ctx.createGain();
      this.chipGain.gain.setValueAtTime(this.muted ? 0 : 0.04, this.ctx.currentTime);
      this.chipGain.connect(this.ctx.destination);

      // Gentle original major pentatonic winter loop (C - Am - F - G)
      const melody = [
        523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
        440.00, 0, 523.25, 659.25, 587.33, 0, 523.25, 440.00,
        349.23, 0, 440.00, 523.25, 659.25, 0, 587.33, 523.25,
        392.00, 0, 493.88, 587.33, 659.25, 0, 587.33, 0
      ];
      const bass = [
        130.81, 0, 0, 0, 196.00, 0, 0, 0,
        110.00, 0, 0, 0, 164.81, 0, 0, 0,
        174.61, 0, 0, 0, 130.81, 0, 0, 0,
        196.00, 0, 0, 0, 146.83, 0, 0, 0
      ];

      this.chipTimer = setInterval(() => {
        if (this.muted || !this.ctx || this.ctx.state !== "running") return;
        const idx = this.chipStep % melody.length;
        const now = this.ctx.currentTime;
        const mf = melody[idx];
        const bf = bass[idx];
        if (mf > 0) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(mf, now);
          g.gain.setValueAtTime(0.6, now);
          g.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
          osc.connect(g);
          g.connect(this.chipGain);
          osc.start(now);
          osc.stop(now + 0.3);
        }
        if (bf > 0) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(bf, now);
          g.gain.setValueAtTime(0.7, now);
          g.gain.exponentialRampToValueAtTime(0.01, now + 0.65);
          osc.connect(g);
          g.connect(this.chipGain);
          osc.start(now);
          osc.stop(now + 0.68);
        }
        this.chipStep++;
      }, 240);
    }
  };

  muteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    audio.toggleMute();
  });

  // ---------- Effects ----------
  const fx = {
    snow(on) { snowOn = !!on; },
    fireworks(on) { fireworksOn = !!on; },
    flash(alpha) {
      flashAlpha = alpha !== undefined ? alpha : 0.95;
      audio.sfx("flash");
    },
    shake(dur, amp) {
      shakeTime = Math.max(shakeTime, dur || 0.25);
      shakeAmp = Math.max(shakeAmp, amp || 2);
    },
    hearts(x, y, n) {
      const count = n || 14;
      for (let i = 0; i < count; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
        const spd = 24 + Math.random() * 44;
        particles.push({
          kind: "heart",
          x: x,
          y: y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 10,
          g: 28,
          life: 0.9 + Math.random() * 0.7,
          maxLife: 1.6,
          c: i % 3 === 0 ? "#ffcf6b" : (i % 2 === 0 ? "#f29bb5" : "#e85d7e")
        });
      }
    },
    confetti(n) {
      const colors = ["#ffcf6b", "#f29bb5", "#69c98c", "#f4f0e8", "#7fb8ff", "#e85d7e"];
      const count = n || 42;
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: "rect",
          x: Math.random() * W,
          y: -10 - Math.random() * 40,
          vx: (Math.random() - 0.5) * 32,
          vy: 30 + Math.random() * 42,
          g: 12,
          s: Math.random() < 0.5 ? 2 : 3,
          life: 2.2 + Math.random() * 1.4,
          maxLife: 3.6,
          c: colors[i % colors.length]
        });
      }
    },
    smoke(x, y, n) {
      const count = n || 12;
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: "smoke",
          x: x + (Math.random() - 0.5) * 16,
          y: y + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 14,
          vy: -14 - Math.random() * 18,
          g: -4,
          s: 3 + Math.floor(Math.random() * 4),
          life: 0.9 + Math.random() * 0.6,
          maxLife: 1.5,
          c: i % 2 === 0 ? "#5a565e" : "#807b85"
        });
      }
    },
    burst(x, y, color, n) {
      const count = n || 18;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const spd = 28 + Math.random() * 46;
        particles.push({
          kind: "rect",
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          g: 26,
          s: 2,
          life: 0.8 + Math.random() * 0.5,
          maxLife: 1.3,
          c: color || "#ffcf6b"
        });
      }
    }
  };

  // ---------- UI Helpers ----------
  const ui = {
    clear() {
      uiLayer.innerHTML = "";
      hintEl = null;
    },
    el(tag, attrs, parent) {
      const node = document.createElement(tag);
      if (attrs) {
        Object.keys(attrs).forEach((k) => {
          if (k === "text") node.textContent = attrs[k];
          else if (k === "html") node.innerHTML = attrs[k];
          else if (k === "className") node.className = attrs[k];
          else if (k.startsWith("on") && typeof attrs[k] === "function") {
            node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
          } else {
            node.setAttribute(k, attrs[k]);
          }
        });
      }
      if (parent) parent.appendChild(node);
      return node;
    },
    hint(text) {
      if (hintEl) hintEl.remove();
      if (!text) { hintEl = null; return null; }
      hintEl = ui.el("div", { className: "hint-banner", text }, uiLayer);
      return hintEl;
    },
    toast(text, good) {
      const t = ui.el("div", { className: "toast" + (good ? " good" : ""), text }, uiLayer);
      setTimeout(() => { if (t.parentNode) t.remove(); }, 1250);
    },
    showCard(dateLabel, title, ms, onDone) {
      ui.clear();
      const wrap = ui.el("div", { className: "scene-card-overlay" }, uiLayer);
      if (dateLabel) ui.el("div", { className: "scene-date", text: dateLabel }, wrap);
      ui.el("h2", { className: "scene-title", text: title || "" }, wrap);
      let finished = false;
      let autoTimer = null;
      let fadeTimer = null;
      const done = guard(() => {
        if (finished) return;
        finished = true;
        if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
        wrap.classList.add("fade-out");
        fadeTimer = setTimeout(guard(() => {
          fadeTimer = null;
          if (wrap.parentNode) wrap.remove();
          if (onDone) onDone();
        }), 380);
      });
      wrap.addEventListener("click", done);
      pendingSkip = done;
      autoTimer = setTimeout(done, ms || 1900);
    },
    dialog(lines, onDone) {
      const arr = Array.isArray(lines) ? lines : [lines];
      if (!arr.length) { if (onDone) onDone(); return; }
      let idx = 0;
      let charIdx = 0;
      let typing = true;
      let timer = null;
      let doneCalled = false;

      const wrap = ui.el("div", { className: "dialog-wrap" }, uiLayer);
      const speaker = ui.el("div", { className: "dialog-speaker", text: "Эмир" }, wrap);
      const box = ui.el("div", { className: "dialog-box" }, wrap);
      const textSpan = ui.el("span", { text: "" }, box);
      const arrow = ui.el("span", { className: "dialog-next", text: "▼" }, box);

      function getItem(i) {
        const it = arr[i];
        if (typeof it === "string") return { speaker: "Эмир", text: it };
        return { speaker: it.speaker || "Эмир", text: it.text || "" };
      }

      function showLine(i) {
        const it = getItem(i);
        speaker.textContent = it.speaker;
        speaker.style.display = it.speaker ? "inline-block" : "none";
        textSpan.textContent = "";
        arrow.style.visibility = "hidden";
        charIdx = 0;
        typing = true;
        if (timer) clearInterval(timer);
        timer = setInterval(() => {
          charIdx++;
          textSpan.textContent = it.text.slice(0, charIdx);
          if (charIdx >= it.text.length) {
            clearInterval(timer);
            timer = null;
            typing = false;
            arrow.style.visibility = "visible";
          }
        }, 24);
      }

      function finish() {
        if (doneCalled) return;
        doneCalled = true;
        if (timer) clearInterval(timer);
        if (wrap.parentNode) wrap.remove();
        if (onDone) onDone();
      }

      wrap.addEventListener("click", (e) => {
        e.stopPropagation();
        audio.sfx("tap");
        const it = getItem(idx);
        if (typing) {
          if (timer) clearInterval(timer);
          timer = null;
          textSpan.textContent = it.text;
          typing = false;
          arrow.style.visibility = "visible";
        } else {
          idx++;
          if (idx >= arr.length) finish();
          else showLine(idx);
        }
      });

      pendingSkip = finish;
      showLine(0);
    },
    showPolaroids(photos, caption, onDone, opts) {
      opts = opts || {};
      const list = (photos || []).slice();
      if (!list.length) { if (onDone) onDone(); return; }
      let idx = 0;

      const ov = ui.el("div", { className: "polaroid-overlay" }, uiLayer);
      const card = ui.el("div", { className: "polaroid-card" }, ov);
      const imgWrap = ui.el("div", { className: "polaroid-img-wrap" }, card);
      const img = ui.el("img", { alt: "Фото" }, imgWrap);
      const cap = ui.el("div", { className: "polaroid-caption" }, card);
      const dots = ui.el("div", { className: "polaroid-dots" }, ov);
      const actions = ui.el("div", { className: "polaroid-actions" }, ov);
      const nextBtn = ui.el("button", { className: "px-btn", type: "button", text: "Дальше ▶" }, actions);

      function render() {
        const p = list[idx];
        img.src = p.src;
        cap.textContent = p.caption || (idx === list.length - 1 ? caption : "") || "";
        card.className = "polaroid-card" + (idx % 2 === 1 ? " tilt-r" : "");
        dots.innerHTML = "";
        if (list.length > 1) {
          list.forEach((_, i) => {
            ui.el("div", { className: "polaroid-dot" + (i === idx ? " active" : "") }, dots);
          });
        }
        nextBtn.textContent = idx < list.length - 1 ? `Ещё фото (${idx + 1}/${list.length}) ▶` : (opts.buttonText || "Дальше ▶");
      }

      const advance = () => {
        audio.sfx("tap");
        if (idx < list.length - 1) {
          idx++;
          render();
        } else {
          if (ov.parentNode) ov.remove();
          if (onDone) onDone();
        }
      };

      card.addEventListener("click", advance);
      nextBtn.addEventListener("click", advance);
      pendingSkip = () => {
        if (ov.parentNode) ov.remove();
        if (onDone) onDone();
      };
      render();
    },
    showGallery(onClose) {
      const ov = ui.el("div", { className: "gallery-overlay" }, uiLayer);
      const hdr = ui.el("div", { className: "gallery-header" }, ov);
      ui.el("div", { className: "gallery-title", text: "Наши воспоминания 2026" }, hdr);
      const closeBtn = ui.el("button", {
        className: "px-btn small red",
        type: "button",
        text: "Закрыть",
        onClick: () => {
          audio.sfx("tap");
          if (ov.parentNode) ov.remove();
          if (onClose) onClose();
        }
      }, hdr);
      const grid = ui.el("div", { className: "gallery-grid" }, ov);

      allPhotosCache.forEach((p) => {
        const item = ui.el("div", { className: "gallery-item" }, grid);
        const im = ui.el("img", { src: p.src, alt: p.caption || "Фото" }, item);
        im.loading = "lazy";
        ui.el("span", { text: p.short || p.sceneTitle || "" }, item);
        item.addEventListener("click", () => {
          audio.sfx("tap");
          const lb = ui.el("div", { className: "lightbox" }, uiLayer);
          ui.el("img", { src: p.src, alt: p.caption || "" }, lb);
          ui.el("div", { className: "lightbox-cap", text: p.caption || p.sceneTitle || "" }, lb);
          ui.el("button", {
            className: "px-btn small",
            type: "button",
            text: "Назад",
            onClick: () => { lb.remove(); }
          }, lb);
          lb.addEventListener("click", (e) => { if (e.target === lb) lb.remove(); });
        });
      });
      return closeBtn;
    }
  };

  // ---------- Assets ----------
  const assets = {
    loadImage(src) {
      if (bgCache[src]) return bgCache[src];
      const img = new Image();
      img._loaded = false;
      img._failed = false;
      img.onload = () => { img._loaded = true; };
      img.onerror = () => { img._failed = true; };
      img.src = src;
      bgCache[src] = img;
      return img;
    },
    drawBg(c, id, fallbackTop, fallbackBot) {
      const src = "assets/bg/" + id + ".png";
      const img = bgCache[src] || assets.loadImage(src);
      if (img._loaded) {
        c.drawImage(img, 0, 0, W, H);
      } else {
        // Stylized cozy fallback gradient
        const g = c.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, fallbackTop || "#1b1f3b");
        g.addColorStop(0.65, "#2d2a4a");
        g.addColorStop(1, fallbackBot || "#252033");
        c.fillStyle = g;
        c.fillRect(0, 0, W, H);
        // Distant stars
        c.fillStyle = "rgba(244,240,232,0.5)";
        for (let i = 0; i < 18; i++) {
          const sx = (i * 37 + 13) % W;
          const sy = (i * 23 + 7) % 120;
          c.fillRect(sx, sy, 1, 1);
        }
        // Soft ground horizon
        c.fillStyle = "rgba(17,20,40,0.45)";
        c.fillRect(0, 232, W, H - 232);
      }
    }
  };

  // ---------- Garland ----------
  function updateGarland() {
    const storyIds = sceneOrder.filter((id) => id !== "title");
    if (!currentScene || currentScene.id === "title") {
      garlandEl.classList.add("hidden");
      return;
    }
    garlandEl.classList.remove("hidden");
    const activeIdx = storyIds.indexOf(currentScene.id);
    garlandEl.innerHTML = "";
    storyIds.forEach((_, i) => {
      const b = document.createElement("div");
      b.className = "bulb" + (i < activeIdx ? " done" : (i === activeIdx ? " active" : ""));
      garlandEl.appendChild(b);
    });
  }

  // ---------- Drawing helpers ----------
  const util = {
    W, H,
    drawHeart(c, x, y, color, s) {
      s = s || 1;
      c.fillStyle = color || "#f29bb5";
      const ox = Math.round(x), oy = Math.round(y);
      c.fillRect(ox + s, oy, s * 2, s);
      c.fillRect(ox + s * 4, oy, s * 2, s);
      c.fillRect(ox, oy + s, s * 7, s * 2);
      c.fillRect(ox + s, oy + s * 3, s * 5, s);
      c.fillRect(ox + s * 2, oy + s * 4, s * 3, s);
      c.fillRect(ox + s * 3, oy + s * 5, s, s);
    },
    clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },
    lerp(a, b, t) { return a + (b - a) * t; },
    hitRect(p, x, y, w, h) {
      return p && p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
    },
    drawCast(c, list) {
      (list || castState).forEach((ch) => {
        Sprites.drawChar(c, ch.who, ch.x, ch.y || 268, {
          hair: ch.hair,
          outfit: ch.outfit,
          pose: ch.pose || "idle",
          frame: ch.frame !== undefined ? ch.frame : gameTime * 2,
          facing: ch.facing || "right",
          headphones: !!ch.headphones,
          alpha: ch.alpha
        });
      });
    },
    getCast() { return castState; },
    setCast(list) { castState = list; },
    drawBg(c, bgId) { assets.drawBg(c, bgId); }
  };

  // ---------- Scene lifecycle ----------
  function buildPhotoGallery() {
    allPhotosCache = [];
    const seen = {};
    sceneOrder.forEach((id) => {
      const sc = sceneMap[id];
      if (!sc || !sc.photos) return;
      sc.photos.forEach((p) => {
        if (seen[p.src]) return;
        seen[p.src] = true;
        allPhotosCache.push({
          src: p.src,
          caption: p.caption || sc.caption || sc.title,
          short: sc.dateLabel || sc.title,
          sceneTitle: sc.title
        });
      });
    });
  }

  function nextScene() {
    if (currentIndex + 1 < sceneOrder.length) {
      goScene(sceneOrder[currentIndex + 1]);
    } else {
      goScene(sceneOrder[0]);
    }
  }

  function goScene(id) {
    sceneToken++;
    const idx = sceneOrder.indexOf(id);
    if (idx === -1) {
      console.warn("Unknown scene:", id);
      return;
    }
    currentIndex = idx;
    currentScene = sceneMap[id];
    phase = "boot";
    phaseTime = 0;
    activeMinigame = null;
    pendingSkip = null;
    particles = [];
    fireworksOn = false;
    snowOn = id === "title" || id === "finale";
    ui.clear();
    updateGarland();

    bgImage = currentScene.bg ? assets.loadImage("assets/bg/" + currentScene.bg + ".png") : null;
    castState = (currentScene.cast || []).map((ch, i) => ({
      who: ch.who,
      hair: ch.hair || "dark",
      outfit: ch.outfit || "tee_white",
      headphones: !!ch.headphones,
      targetX: ch.x !== undefined ? ch.x : (i === 0 ? 74 : 108),
      x: ch.startX !== undefined ? ch.startX : (ch.x !== undefined ? ch.x : (i === 0 ? 74 : 108)),
      y: ch.y || 268,
      facing: ch.facing || (i === 0 ? "right" : "left"),
      pose: ch.pose || "idle"
    }));

    if (typeof currentScene.run === "function") {
      phase = "custom";
      currentScene.run(G, nextScene);
      return;
    }

    // Standard flow: title card -> walk -> intro -> minigame -> hearts -> outro/polaroids
    phase = "card";
    ui.showCard(currentScene.dateLabel, currentScene.title, 1850, guard(() => {
      if (phase !== "card") return;
      if (currentScene.walkIn !== false && castState.length > 0) {
        phase = "walk";
        phaseTime = 0;
        pendingSkip = null;
        castState.forEach((ch, i) => {
          ch.x = i === 0 ? Math.max(-18, ch.targetX - 50) : Math.min(W + 18, ch.targetX + 50);
          ch.pose = "walk";
        });
      } else {
        startIntro();
      }
    }));
  }

  function startIntro() {
    if (phase === "intro" || phase === "minigame" || phase === "outro" || phase === "polaroids") return;
    phase = "intro";
    phaseTime = 0;
    pendingSkip = null;
    castState.forEach((ch) => {
      ch.x = ch.targetX;
      ch.pose = "idle";
    });
    if (currentScene.intro && currentScene.intro.length) {
      ui.dialog(currentScene.intro, guard(startMinigame));
    } else {
      startMinigame();
    }
  }

  function startMinigame() {
    if (phase === "minigame") return;
    if (!currentScene.minigame) {
      startOutro();
      return;
    }
    phase = "minigame";
    phaseTime = 0;
    pendingSkip = null;
    activeMinigame = currentScene.minigame;
    activeMinigame.done = false;
    if (activeMinigame.hint) ui.hint(activeMinigame.hint);
    if (typeof activeMinigame.init === "function") {
      activeMinigame.init(G);
    }
  }

  function startOutro() {
    if (phase === "outro" || phase === "polaroids") return;
    phase = "outro";
    phaseTime = 0;
    activeMinigame = null;
    pendingSkip = null;
    ui.hint(null);
    fx.hearts(W / 2, 165, 22);
    audio.sfx("success");
    castState.forEach((ch) => { ch.pose = "happy"; });

    const showEnd = guard(() => {
      if (typeof currentScene.outro === "function") {
        currentScene.outro(G, guard(() => showScenePolaroids()));
      } else {
        showScenePolaroids();
      }
    });
    setTimeout(showEnd, 850);
  }

  function showScenePolaroids() {
    if (phase === "polaroids") return;
    phase = "polaroids";
    if (currentScene.photos && currentScene.photos.length) {
      ui.showPolaroids(currentScene.photos, currentScene.caption, guard(nextScene));
    } else {
      nextScene();
    }
  }

  skipBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    audio.sfx("tap");
    if (phase === "minigame" && activeMinigame) {
      activeMinigame.done = true;
    } else if (typeof pendingSkip === "function") {
      const fn = pendingSkip;
      pendingSkip = null;
      fn();
    } else if (phase === "walk") {
      ui.clear();
      startIntro();
    } else if (phase === "card") {
      // handled by pendingSkip above; fallback safety
      ui.clear();
      startIntro();
    } else {
      nextScene();
    }
  });

  // Public API object passed to scenes & minigames
  const G = {
    W, H, DEBUG,
    input, ui, fx, audio, assets, util,
    Sprites: window.Sprites,
    goScene,
    nextScene,
    getAllPhotos: () => allPhotosCache.slice(),
    getCurrentScene: () => currentScene,
    registerScene(def) {
      if (!def || !def.id) return;
      sceneMap[def.id] = def;
    },
    start(order) {
      sceneOrder = order.slice();
      buildPhotoGallery();
      const first = START_SCENE && sceneMap[START_SCENE] ? START_SCENE : sceneOrder[0];
      goScene(first);
      lastTs = performance.now();
      requestAnimationFrame(loop);
    }
  };

  // ---------- Main loop ----------
  let lastTs = performance.now();

  function updateParticles(dt) {
    if (snowOn) {
      snowflakes.forEach((f) => {
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(gameTime * 1.4 + f.y * 0.05) * 4) * dt;
        if (f.y > H + 4) { f.y = -3; f.x = Math.random() * W; }
        if (f.x < -3) f.x = W + 2;
        if (f.x > W + 3) f.x = -2;
      });
    }
    if (fireworksOn) {
      fireworksTimer -= dt;
      if (fireworksTimer <= 0) {
        fireworksTimer = 0.7 + Math.random() * 0.9;
        const colors = ["#ffcf6b", "#f29bb5", "#7fb8ff", "#69c98c", "#f4f0e8"];
        const c = colors[Math.floor(Math.random() * colors.length)];
        fx.burst(28 + Math.random() * (W - 56), 34 + Math.random() * 90, c, 20);
        audio.playTone(600 + Math.random() * 400, 0.09, "sine", 0.025, 220);
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy += (p.g || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 2.4);
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
  }

  function drawParticles() {
    if (snowOn) {
      snowflakes.forEach((f) => {
        ctx.fillStyle = `rgba(244,240,232,${f.a.toFixed(2)})`;
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
      });
    }
    particles.forEach((p) => {
      const a = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.45)));
      ctx.save();
      ctx.globalAlpha = a;
      if (p.kind === "heart") {
        util.drawHeart(ctx, p.x - 3, p.y - 3, p.c, 1);
      } else {
        ctx.fillStyle = p.c;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s || 2, p.s || 2);
      }
      ctx.restore();
    });
    if (flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255,252,244,${flashAlpha.toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    gameTime += dt;
    phaseTime += dt;

    // Latch single-frame input
    input.tap = queuedTap;
    queuedTap = null;
    input.keyTap = queuedKey;
    queuedKey = null;

    // Update
    if (phase === "walk") {
      let arrived = true;
      castState.forEach((ch) => {
        const diff = ch.targetX - ch.x;
        if (Math.abs(diff) > 1.2) {
          ch.x += Math.sign(diff) * Math.min(Math.abs(diff), 62 * dt);
          ch.facing = diff > 0 ? "right" : "left";
          arrived = false;
        } else {
          ch.x = ch.targetX;
          ch.pose = "idle";
        }
      });
      if (arrived || phaseTime > 1.6) {
        if (castState.length >= 2) {
          castState[0].facing = "right";
          castState[1].facing = "left";
        }
        startIntro();
      }
    } else if (phase === "minigame" && activeMinigame) {
      if (typeof activeMinigame.update === "function") {
        activeMinigame.update(dt, G);
      }
      if (activeMinigame.done) {
        startOutro();
      }
    } else if (phase === "custom" && currentScene && typeof currentScene.update === "function") {
      currentScene.update(dt, G);
    }

    updateParticles(dt);

    // Draw
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (shakeTime > 0) {
      const dx = Math.round((Math.random() - 0.5) * 2 * shakeAmp);
      const dy = Math.round((Math.random() - 0.5) * 2 * shakeAmp);
      ctx.translate(dx, dy);
    }

    if (currentScene) {
      if (phase === "minigame" && activeMinigame && typeof activeMinigame.draw === "function") {
        activeMinigame.draw(ctx, G);
      } else if (phase === "custom" && typeof currentScene.draw === "function") {
        currentScene.draw(ctx, G);
      } else {
        assets.drawBg(ctx, currentScene.bg || "title");
        if (typeof currentScene.drawExtra === "function") {
          currentScene.drawExtra(ctx, G, phase);
        }
        if (phase !== "card") {
          util.drawCast(ctx);
        }
      }
    }

    drawParticles();
    ctx.restore();

    requestAnimationFrame(loop);
  }

  window.Game = G;
})();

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
  const chaptersBtn = document.getElementById("btn-chapters");
  const skipBtn = document.getElementById("btn-skip");

  if (DEBUG) {
    skipBtn.classList.remove("hidden");
    document.body.classList.add("debug");
  }

  // ---------- Save progress (localStorage) ----------
  const SAVE_KEY = "our2026_save_v1";
  const SAFE_CODE = "2903";
  const ACHIEVEMENTS = [
    { id: "match",          icon: "💌", title: "Судьба в боте",       desc: "Нашла Эмира в Дайвинчике" },
    { id: "viewpoint",      icon: "🌃", title: "Звёзды Алматы",       desc: "Зажгла созвездие А + Э над городом" },
    { id: "bar",            icon: "🍸", title: "Шеф-бармен",          desc: "Смешала 3 коктейля в подземном баре" },
    { id: "mirror",         icon: "📸", title: "Идеальный кадр",      desc: "Сделала 3 снимка у зеркала" },
    { id: "plushies",       icon: "🧸", title: "Королева плюшей",     desc: "Достала капибару, мишку и хомяка" },
    { id: "roses",          icon: "🌹", title: "Королева роз",        desc: "Собрала букет для мамы" },
    { id: "cinnabons",      icon: "🥐", title: "Синнабон-мастер",     desc: "Спасла вторую партию булочек" },
    { id: "picnic",         icon: "🧺", title: "Уютный пикник",       desc: "Накрыла плед с кесадильями и печеньем" },
    { id: "winter_kitchen", icon: "🥟", title: "Шеф-повар зимы",      desc: "Приготовила салат и 8 пельмешек" },
    { id: "vault",          icon: "🔐", title: "Хранитель секретов",  desc: "Открыла сейф 2903" },
    { id: "sky",            icon: "✨", title: "Звездопад для двоих", desc: "Нашла секрет звёздного неба" }
  ];
  const SCENE_CLUES = {
    match:     { slot: "1", digit: "2" },
    mirror:    { slot: "2", digit: "9" },
    birthday:  { slot: "3", digit: "0" },
    cinnabons: { slot: "4", digit: "3" }
  };
  const SCENE_ACHS = {
    match: "match",
    viewpoint: "viewpoint",
    bar: "bar",
    mirror: "mirror",
    plushies: "plushies",
    roses: "roses",
    picnic: "picnic",
    cinnabons: "cinnabons",
    winter_kitchen: "winter_kitchen"
  };

  function defaultSave() {
    return {
      maxIndex: 1,
      completed: {},
      finishedAll: false,
      clues: {},
      achievements: {},
      vaultUnlocked: false,
      puzzleSolved: false,
      circuitSolved: false,
      walkChoice: "",
      wishes2027: [],
      musicVol: 0.55,
      sfxVol: 1.0
    };
  }

  let saveData = defaultSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          saveData = Object.assign(defaultSave(), {
            maxIndex: Math.max(1, Number(parsed.maxIndex) || 1),
            completed: parsed.completed && typeof parsed.completed === "object" ? parsed.completed : {},
            finishedAll: !!parsed.finishedAll,
            clues: parsed.clues && typeof parsed.clues === "object" ? parsed.clues : {},
            achievements: parsed.achievements && typeof parsed.achievements === "object" ? parsed.achievements : {},
            vaultUnlocked: !!parsed.vaultUnlocked,
            puzzleSolved: !!parsed.puzzleSolved,
            circuitSolved: !!parsed.circuitSolved,
            walkChoice: typeof parsed.walkChoice === "string" ? parsed.walkChoice : "",
            wishes2027: Array.isArray(parsed.wishes2027) ? parsed.wishes2027.slice(0, 3) : [],
            musicVol: typeof parsed.musicVol === "number" ? Math.max(0, Math.min(1, parsed.musicVol)) : 0.55,
            sfxVol: typeof parsed.sfxVol === "number" ? Math.max(0, Math.min(1, parsed.sfxVol)) : 1.0
          });
        }
      }
    } catch (_) {}
    return saveData;
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (_) {}
  }

  loadSave();

  const save = {
    load: loadSave,
    getMaxIndex: () => saveData.maxIndex,
    isFinished: () => !!saveData.finishedAll,
    getCompletedCount: () => Object.keys(saveData.completed || {}).filter((k) => saveData.completed[k]).length,
    isCompleted: (id) => !!saveData.completed[id],
    unlockClue(slot) {
      const k = String(slot);
      if (saveData.clues[k]) return false;
      saveData.clues[k] = true;
      persistSave();
      return true;
    },
    hasClue: (slot) => !!saveData.clues[String(slot)],
    getClues: () => Object.assign({}, saveData.clues),
    unlockAch(id) {
      if (!id || saveData.achievements[id]) return false;
      saveData.achievements[id] = true;
      persistSave();
      return true;
    },
    hasAch: (id) => !!saveData.achievements[id],
    getAchCount: () => ACHIEVEMENTS.filter((a) => !!saveData.achievements[a.id]).length,
    setFlag(k, v) {
      saveData[k] = v;
      persistSave();
    },
    getFlag: (k) => saveData[k],
    getAudioPrefs: () => ({ musicVol: saveData.musicVol, sfxVol: saveData.sfxVol }),
    setAudioPrefs(musicVol, sfxVol) {
      if (typeof musicVol === "number") saveData.musicVol = Math.max(0, Math.min(1, musicVol));
      if (typeof sfxVol === "number") saveData.sfxVol = Math.max(0, Math.min(1, sfxVol));
      persistSave();
    },
    markDone(id) {
      if (!id || id === "title") return;
      saveData.completed[id] = true;
      const idx = sceneOrder.indexOf(id);
      if (idx !== -1 && idx + 1 < sceneOrder.length) {
        saveData.maxIndex = Math.max(saveData.maxIndex, idx + 1);
      }
      if (id === "finale") {
        saveData.finishedAll = true;
        saveData.maxIndex = Math.max(saveData.maxIndex, sceneOrder.length - 1);
      }
      persistSave();
    },
    reset() {
      const prefs = { musicVol: saveData.musicVol, sfxVol: saveData.sfxVol };
      saveData = Object.assign(defaultSave(), prefs);
      persistSave();
    }
  };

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
  let transitionAlpha = 0;
  let snowOn = false;
  let fireworksOn = false;
  let fireworksTimer = 0;
  let ambientMode = "none";
  let ambientItems = [];
  let shootingStar = null;
  let shootingStarTimer = 4.2;
  let particles = [];
  let snowflakes = [];
  let hintEl = null;
  let pendingSkip = null;
  let allPhotosCache = [];
  let nowPlayingShown = false;
  let charBounceTimers = {};
  let bubbleIdx = 0;
  const CUTE_BUBBLES = [
    "Люблю тебя ❤️",
    "Мой 2026 ✨",
    "Улыбнись! 😊",
    "Эй, щекотно! 😄",
    "А + Э ❤️"
  ];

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
    musicVol: saveData.musicVol !== undefined ? saveData.musicVol : 0.55,
    sfxVol: saveData.sfxVol !== undefined ? saveData.sfxVol : 1.0,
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
    setMusicVol(v) {
      this.musicVol = Math.max(0, Math.min(1, Number(v)));
      if (this.songEl && !this.muted) this.songEl.volume = this.musicVol;
      if (this.chipGain && this.ctx && !this.muted) {
        this.chipGain.gain.setValueAtTime(0.045 * (this.musicVol / 0.55), this.ctx.currentTime);
      }
      save.setAudioPrefs(this.musicVol, undefined);
    },
    setSfxVol(v) {
      this.sfxVol = Math.max(0, Math.min(1, Number(v)));
      save.setAudioPrefs(undefined, this.sfxVol);
    },
    setMuted(m) {
      this.muted = m;
      muteBtn.textContent = m ? "🔇" : "🔊";
      if (this.songEl) this.songEl.muted = m;
      if (this.chipGain && this.ctx) {
        this.chipGain.gain.setValueAtTime(m ? 0 : 0.045 * (this.musicVol / 0.55), this.ctx.currentTime);
      }
      this.syncMuteIndicator();
    },
    syncMuteIndicator() {
      const playing = !this.muted && (
        (this.songEl && !this.songEl.paused && !this.songEl.ended) ||
        !!this.chipTimer
      );
      muteBtn.classList.toggle("playing", !!playing);
    },
    toggleMute() {
      this.setMuted(!this.muted);
    },
    playTone(freq, dur, type, vol, endFreq) {
      if (this.muted || this.sfxVol <= 0) return;
      this.unlock();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      const v = Math.max(0.001, (vol || 0.06) * this.sfxVol);
      gain.gain.setValueAtTime(v, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    sfx(kind) {
      if (kind === "tap") {
        this.playTone(520, 0.05, "square", 0.035, 620);
        fx.vibrate(8);
      } else if (kind === "success") {
        this.playTone(523, 0.09, "triangle", 0.07);
        setTimeout(() => this.playTone(659, 0.09, "triangle", 0.07), 70);
        setTimeout(() => this.playTone(784, 0.16, "triangle", 0.08), 140);
        fx.vibrate([16, 35, 22]);
      } else if (kind === "fail") {
        this.playTone(260, 0.14, "sawtooth", 0.04, 170);
        fx.vibrate(30);
      } else if (kind === "sparkle") {
        this.playTone(880, 0.08, "sine", 0.05, 1320);
        setTimeout(() => this.playTone(1174, 0.1, "sine", 0.05, 1568), 60);
      } else if (kind === "flash") {
        this.playTone(1200, 0.06, "triangle", 0.05, 420);
        fx.vibrate(18);
      }
    },
    showNowPlaying(label) {
      if (nowPlayingShown || this.muted) return;
      nowPlayingShown = true;
      const stage = document.getElementById("stage");
      if (!stage) return;
      const pill = document.createElement("div");
      pill.className = "now-playing";
      const eq = document.createElement("div");
      eq.className = "eq-bars";
      eq.innerHTML = "<span></span><span></span><span></span>";
      const txt = document.createElement("span");
      txt.textContent = label;
      pill.appendChild(eq);
      pill.appendChild(txt);
      stage.appendChild(pill);
      setTimeout(() => {
        pill.classList.add("hide");
        setTimeout(() => { if (pill.parentNode) pill.remove(); }, 400);
      }, 3800);
    },
    playSong() {
      if (NO_SONG || this.songStarted) return;
      this.songStarted = true;
      this.unlock();

      // Create and play synchronously inside user gesture (required for iOS Safari)
      const el = new Audio("assets/audio/song.mp3");
      el.loop = true;
      el.volume = 0.02;
      el.muted = this.muted;
      el.preload = "auto";
      this.songEl = el;

      const fadeIn = () => {
        if (!this.songEl || this.songEl !== el) return;
        let v = 0.02;
        const target = Math.max(0.0, this.musicVol);
        if (target <= 0.02) { el.volume = target; return; }
        const iv = setInterval(() => {
          if (!this.songEl || this.songEl !== el) { clearInterval(iv); return; }
          v = Math.min(this.musicVol, v + 0.028);
          el.volume = v;
          if (v >= this.musicVol) clearInterval(iv);
        }, 60);
      };

      let fellBack = false;
      const fallback = () => {
        if (fellBack) return;
        fellBack = true;
        this.songEl = null;
        this.startChiptune();
      };

      el.addEventListener("error", fallback, { once: true });

      const p = el.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          fadeIn();
          this.syncMuteIndicator();
          this.showNowPlaying("Дайте танк (!) — Утро");
        }).catch((err) => {
          if (err && err.name === "AbortError") return;
          if (el.error) {
            fallback();
          } else {
            // Autoplay blocked: retry on next user gesture
            const retry = () => {
              if (!this.songEl || fellBack) return;
              this.songEl.muted = this.muted;
              const rp = this.songEl.play();
              if (rp && typeof rp.then === "function") {
                rp.then(() => {
                  fadeIn();
                  this.syncMuteIndicator();
                  this.showNowPlaying("Дайте танк (!) — Утро");
                }).catch(() => {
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
      this.chipGain.gain.setValueAtTime(this.muted ? 0 : 0.04 * (this.musicVol / 0.55), this.ctx.currentTime);
      this.chipGain.connect(this.ctx.destination);
      this.syncMuteIndicator();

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

  function seedAmbient(mode) {
    ambientMode = mode || "none";
    ambientItems = [];
    let count = 0;
    if (mode === "bokeh") count = 14;
    else if (mode === "petals") count = 12;
    else if (mode === "sunmotes") count = 10;
    else if (mode === "embers") count = 10;
    else if (mode === "warm") count = 8;

    for (let i = 0; i < count; i++) {
      if (mode === "bokeh") {
        ambientItems.push({
          x: Math.random() * W, y: 20 + Math.random() * (H - 40),
          vx: -3 + Math.random() * 6, vy: -5 - Math.random() * 5,
          s: Math.random() < 0.35 ? 3 : 2,
          c: i % 3 === 0 ? "#f29bb5" : "#ffcf6b",
          phase: Math.random() * Math.PI * 2
        });
      } else if (mode === "petals") {
        ambientItems.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: -6 + Math.random() * 10, vy: 12 + Math.random() * 14,
          s: Math.random() < 0.4 ? 3 : 2,
          c: i % 2 === 0 ? "#f29bb5" : "#ffc7d9",
          phase: Math.random() * Math.PI * 2
        });
      } else if (mode === "sunmotes") {
        ambientItems.push({
          x: Math.random() * W, y: 15 + Math.random() * 210,
          vx: -4 + Math.random() * 8, vy: -2 + Math.random() * 4,
          s: Math.random() < 0.4 ? 2 : 1,
          c: i % 2 === 0 ? "#fff6d6" : "#ffcf6b",
          phase: Math.random() * Math.PI * 2
        });
      } else if (mode === "embers") {
        ambientItems.push({
          x: Math.random() * W, y: 60 + Math.random() * (H - 60),
          vx: -5 + Math.random() * 10, vy: -14 - Math.random() * 14,
          s: Math.random() < 0.35 ? 2 : 1,
          c: i % 3 === 0 ? "#e05a9a" : (i % 2 === 0 ? "#ff9d3b" : "#ffcf6b"),
          phase: Math.random() * Math.PI * 2
        });
      } else if (mode === "warm") {
        ambientItems.push({
          x: Math.random() * W, y: 40 + Math.random() * 220,
          vx: -2 + Math.random() * 4, vy: -4 - Math.random() * 4,
          s: Math.random() < 0.3 ? 2 : 1,
          c: "#ffcf6b",
          phase: Math.random() * Math.PI * 2
        });
      }
    }
  }

  function defaultAmbientFor(id) {
    if (["spring_walk", "viewpoint", "bar", "mirror", "birthday", "cinema", "picnic", "ball"].includes(id)) return "bokeh";
    if (id === "roses") return "petals";
    if (id === "mountains" || id === "study_date") return "sunmotes";
    if (id === "halloween") return "embers";
    if (id === "plushies" || id === "cinnabons" || id === "winter_kitchen" || id === "dreams") return "warm";
    return "none";
  }

  // ---------- Effects ----------
  const fx = {
    snow(on) { snowOn = !!on; },
    ambient(mode) { seedAmbient(mode); },
    fireworks(on) { fireworksOn = !!on; },
    vibrate(pattern) {
      try {
        if (navigator && typeof navigator.vibrate === "function") {
          navigator.vibrate(pattern);
        }
      } catch (_) {}
    },
    bubble(x, y, text, dur) {
      const b = document.createElement("div");
      b.className = "speech-bubble";
      b.textContent = text;
      b.style.left = Math.max(18, Math.min(82, (x / W) * 100)) + "%";
      b.style.top = Math.max(18, Math.min(82, (y / H) * 100)) + "%";
      uiLayer.appendChild(b);
      const t = dur || 1400;
      setTimeout(() => {
        b.classList.add("fade");
        setTimeout(() => { if (b.parentNode) b.remove(); }, 320);
      }, t);
    },
    heartFirework(cx, cy) {
      const colors = ["#f29bb5", "#ffcf6b", "#e85d7e", "#fff0f5"];
      const pts = 24;
      for (let i = 0; i < pts; i++) {
        const a = (Math.PI * 2 * i) / pts;
        const hx = 16 * Math.pow(Math.sin(a), 3);
        const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        particles.push({
          kind: "rect",
          x: cx,
          y: cy,
          vx: hx * 2.5,
          vy: hy * 2.5,
          g: 16,
          s: i % 2 === 0 ? 3 : 2,
          life: 1.4 + Math.random() * 0.4,
          maxLife: 1.8,
          c: colors[i % colors.length]
        });
      }
    },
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
      const box = ui.el("div", { className: "dialog-box has-portrait" }, wrap);
      const pCanvas = ui.el("canvas", { className: "dialog-portrait", width: "24", height: "24" }, box);
      const pCtx = pCanvas.getContext("2d");
      pCtx.imageSmoothingEnabled = false;
      const textCol = ui.el("div", { className: "dialog-text-col" }, box);
      const textSpan = ui.el("span", { text: "" }, textCol);
      const arrow = ui.el("span", { className: "dialog-next", text: "▼" }, box);

      function resolvePortrait(it) {
        const sp = (it.speaker || "").toLowerCase();
        const who = it.who || (sp.includes("амерлан") ? "amerlana" : (sp.includes("друг") ? "friend" : "emir"));
        const castMatch = currentScene && Array.isArray(currentScene.cast)
          ? currentScene.cast.find((c) => c.who === who)
          : null;
        return {
          who,
          hair: it.hair || (castMatch && castMatch.hair) || (who === "amerlana" ? "dark" : "dark"),
          outfit: it.outfit || (castMatch && castMatch.outfit) || (who === "amerlana" ? "black_top_brown_pants" : "tee_white")
        };
      }

      function getItem(i) {
        const it = arr[i];
        const raw = typeof it === "string"
          ? { speaker: "Эмир", text: it }
          : { speaker: it.speaker || "Эмир", who: it.who, hair: it.hair, outfit: it.outfit, text: it.text || "" };
        return Object.assign(raw, resolvePortrait(raw));
      }

      function showLine(i) {
        const it = getItem(i);
        speaker.textContent = it.speaker;
        speaker.style.display = it.speaker ? "inline-block" : "none";
        speaker.style.background = it.who === "amerlana" ? "var(--pink)" : (it.who === "friend" ? "var(--green)" : "var(--garland)");
        if (window.Sprites && typeof window.Sprites.drawPortrait === "function") {
          window.Sprites.drawPortrait(pCtx, it.who, { hair: it.hair, outfit: it.outfit, blink: false });
          pCanvas.style.display = "block";
        } else {
          pCanvas.style.display = "none";
        }
        textSpan.textContent = "";
        arrow.style.visibility = "hidden";
        charIdx = 0;
        typing = true;
        if (timer) clearInterval(timer);
        timer = setInterval(() => {
          charIdx++;
          textSpan.textContent = it.text.slice(0, charIdx);
          if (charIdx % 3 === 0) {
            audio.playTone(540 + (charIdx % 4) * 35, 0.02, "triangle", 0.012);
          }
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
    choice(opts, onPick) {
      opts = opts || {};
      const options = opts.options || [];
      if (!options.length) { if (opts.onDone) opts.onDone(); return null; }

      const sp = (opts.speaker || "Эмир");
      const spLow = sp.toLowerCase();
      const who = opts.who || (spLow.includes("амерлан") ? "amerlana" : (spLow.includes("друг") ? "friend" : "emir"));
      const castMatch = currentScene && Array.isArray(currentScene.cast)
        ? currentScene.cast.find((c) => c.who === who)
        : null;
      const hair = opts.hair || (castMatch && castMatch.hair) || "dark";
      const outfit = opts.outfit || (castMatch && castMatch.outfit) || (who === "amerlana" ? "black_top_brown_pants" : "tee_white");

      const wrap = ui.el("div", { className: "dialog-wrap choice-wrap" }, uiLayer);
      const speaker = ui.el("div", { className: "dialog-speaker", text: sp }, wrap);
      speaker.style.background = who === "amerlana" ? "var(--pink)" : (who === "friend" ? "var(--green)" : "var(--garland)");
      const box = ui.el("div", { className: "dialog-box has-portrait choice-box" }, wrap);
      const pCanvas = ui.el("canvas", { className: "dialog-portrait", width: "24", height: "24" }, box);
      const pCtx = pCanvas.getContext("2d");
      pCtx.imageSmoothingEnabled = false;
      if (window.Sprites && typeof window.Sprites.drawPortrait === "function") {
        window.Sprites.drawPortrait(pCtx, who, { hair, outfit, blink: false });
      }
      const textCol = ui.el("div", { className: "dialog-text-col" }, box);
      ui.el("div", { className: "choice-prompt", text: opts.prompt || "Выбери вариант:" }, textCol);

      const list = ui.el("div", { className: "choice-btns" }, wrap);
      let picked = false;
      options.forEach((opt) => {
        const b = ui.el("button", {
          className: "px-btn small dark choice-btn",
          type: "button",
          text: opt.label
        }, list);
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          if (picked) return;
          picked = true;
          audio.sfx("sparkle");
          fx.hearts(W / 2, 220, 8);
          if (wrap.parentNode) wrap.remove();
          if (typeof onPick === "function") onPick(opt);
          if (opt.reply) {
            ui.dialog([{ speaker: opt.replySpeaker || "Амерлана", text: opt.reply }], () => {
              if (opts.onDone) opts.onDone(opt);
            });
          } else if (opts.onDone) {
            opts.onDone(opt);
          }
        });
      });
      return wrap;
    },
    showPolaroids(photos, caption, onDone, opts) {
      opts = opts || {};
      const list = (photos || []).slice();
      if (!list.length) { if (onDone) onDone(); return; }
      let idx = 0;

      const ov = ui.el("div", { className: "polaroid-overlay" }, uiLayer);
      const card = ui.el("div", { className: "polaroid-card pop-in" }, ov);
      const imgWrap = ui.el("div", { className: "polaroid-img-wrap" }, card);
      const img = ui.el("img", { alt: "Фото" }, imgWrap);
      const stamp = ui.el("div", { className: "polaroid-date-stamp", text: "" }, imgWrap);
      const cap = ui.el("div", { className: "polaroid-caption" }, card);
      const dots = ui.el("div", { className: "polaroid-dots" }, ov);
      const swipeHint = list.length > 1
        ? ui.el("div", { className: "polaroid-swipe-hint", text: "← свайпай фото →" }, ov)
        : null;
      const actions = ui.el("div", { className: "polaroid-actions" }, ov);
      const nextBtn = ui.el("button", { className: "px-btn", type: "button", text: "Дальше ▶" }, actions);

      function render() {
        const p = list[idx];
        img.src = p.src;
        cap.textContent = p.caption || (idx === list.length - 1 ? caption : "") || "";
        const dateTxt = p.date || (currentScene && currentScene.dateLabel ? currentScene.dateLabel + " · 2026" : "");
        stamp.textContent = dateTxt;
        stamp.style.display = dateTxt ? "block" : "none";
        card.className = "polaroid-card pop-in" + (idx % 2 === 1 ? " tilt-r" : "");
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

      const prev = () => {
        if (idx > 0) {
          audio.sfx("tap");
          idx--;
          render();
        }
      };

      // Swipe left / right support
      let sx = 0;
      let swiped = false;
      const onStart = (x) => { sx = x; swiped = false; };
      const onEnd = (x) => {
        const dx = x - sx;
        if (Math.abs(dx) >= 36) {
          swiped = true;
          if (dx < 0) advance();
          else prev();
        }
      };
      card.addEventListener("touchstart", (e) => { if (e.touches[0]) onStart(e.touches[0].clientX); }, { passive: true });
      card.addEventListener("touchend", (e) => { if (e.changedTouches[0]) onEnd(e.changedTouches[0].clientX); }, { passive: true });
      card.addEventListener("pointerdown", (e) => { onStart(e.clientX); });
      card.addEventListener("pointerup", (e) => { onEnd(e.clientX); });

      card.addEventListener("click", () => {
        if (swiped) { swiped = false; return; }
        advance();
      });
      nextBtn.addEventListener("click", advance);
      if (swipeHint && list.length <= 1) swipeHint.remove();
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

      function openLightbox(startIdx) {
        let idx = startIdx;
        const lb = ui.el("div", { className: "lightbox" }, uiLayer);
        const counter = ui.el("div", { className: "lightbox-counter", text: "" }, lb);
        const im = ui.el("img", { alt: "Фото" }, lb);
        const cap = ui.el("div", { className: "lightbox-cap", text: "" }, lb);
        const nav = ui.el("div", { className: "lightbox-nav" }, lb);

        const renderLb = () => {
          const item = allPhotosCache[idx];
          im.src = item.src;
          im.alt = item.caption || "Фото";
          cap.textContent = item.caption || item.sceneTitle || "";
          counter.textContent = `${idx + 1} / ${allPhotosCache.length}`;
        };

        const stepLb = (dir) => {
          audio.sfx("tap");
          idx = (idx + dir + allPhotosCache.length) % allPhotosCache.length;
          renderLb();
        };

        ui.el("button", { className: "px-btn small dark", type: "button", text: "◀", onClick: (e) => { e.stopPropagation(); stepLb(-1); } }, nav);
        ui.el("button", { className: "px-btn small", type: "button", text: "Назад", onClick: (e) => { e.stopPropagation(); audio.sfx("tap"); lb.remove(); } }, nav);
        ui.el("button", { className: "px-btn small dark", type: "button", text: "▶", onClick: (e) => { e.stopPropagation(); stepLb(1); } }, nav);

        let sx = 0;
        lb.addEventListener("touchstart", (e) => { if (e.touches[0]) sx = e.touches[0].clientX; }, { passive: true });
        lb.addEventListener("touchend", (e) => {
          if (!e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - sx;
          if (Math.abs(dx) >= 36) stepLb(dx < 0 ? 1 : -1);
        }, { passive: true });

        lb.addEventListener("click", (e) => { if (e.target === lb) lb.remove(); });
        renderLb();
      }

      allPhotosCache.forEach((p, idx) => {
        const item = ui.el("div", { className: "gallery-item" }, grid);
        const im = ui.el("img", { src: p.src, alt: p.caption || "Фото" }, item);
        im.loading = "lazy";
        ui.el("span", { text: p.short || p.sceneTitle || "" }, item);
        item.addEventListener("click", () => {
          audio.sfx("tap");
          openLightbox(idx);
        });
      });
      return closeBtn;
    },
    showChapters(onClose, initialTab) {
      const existing = uiLayer.querySelector(".chapters-overlay");
      if (existing) { existing.remove(); if (onClose) onClose(); return; }

      const storyIds = sceneOrder.filter((id) => id !== "title");
      const JOURNAL_BLURBS = {
        match: "Знакомство в боте «Дайвинчик» — один лайк, который изменил год.",
        spring_walk: "Ночные прогулки по Алматы, фонари и тёплый весенний воздух.",
        viewpoint: "Ночная смотровая, Есентай и созвездие А + Э над огнями города.",
        bar: "Подземный бар, наш вайб и три фирменных коктейля.",
        mirror: "Зеркало возле старого дома — там всегда выходили лучшие фото.",
        plushies: "Гигантские капибары, зелёный инопланетянин и крутой хомяк в кожанке!",
        roses: "Огромный букет розовых роз на день рождения твоей мамы.",
        mountains: "Горы втроём с другом, солнце и ледяной ручей.",
        birthday: "Пионы в полночь, гирлянды, торт в караоке и твои глаза.",
        cinema: "Кино в темноте и большое ведёрко попкорна на двоих.",
        picnic: "Вечерний пикник на пледе: кесадильи, абрикосы и печенье.",
        study_date: "Айс-матча, конспекты и блокнот Куроми в уютной кофейне.",
        ball: "3 октября — бал, круглое зеркало и наш самый красивый танец.",
        halloween: "Паутина, вспышки и доска MISSING.",
        cinnabons: "Первый противень сожгли, второй вышел золотым и идеальным.",
        winter_kitchen: "Хрустящие баклажаны с фетой и ночная лепка пельменей под кино.",
        dreams: "Комната нашей мечты на будущий 2027 год.",
        finale: "Новый год вместе — спасибо за этот 2026 ❤️"
      };

      let tab = initialTab || "chapters";
      const ov = ui.el("div", { className: "chapters-overlay" }, uiLayer);
      const hdr = ui.el("div", { className: "chapters-header" }, ov);
      const titleBox = ui.el("div", {}, hdr);
      ui.el("div", { className: "chapters-title", text: "Наш 2026 📖" }, titleBox);
      ui.el("div", { className: "chapters-progress", text: `Пройдено ${save.getCompletedCount()} из ${storyIds.length} · ${save.getAchCount()}/${ACHIEVEMENTS.length} 🏆` }, titleBox);

      const hdrBtns = ui.el("div", { className: "chapters-hdr-btns" }, hdr);
      ui.el("button", {
        className: "px-btn small dark",
        type: "button",
        text: "⚙",
        "aria-label": "Настройки",
        style: "min-width:36px;padding:4px 6px;",
        onClick: () => {
          audio.sfx("tap");
          if (typeof ui.showSettings === "function") ui.showSettings();
        }
      }, hdrBtns);
      ui.el("button", {
        className: "px-btn small red",
        type: "button",
        text: "Закрыть",
        style: "min-width:68px;padding:4px 8px;",
        onClick: () => {
          audio.sfx("tap");
          ov.remove();
          if (onClose) onClose();
        }
      }, hdrBtns);

      const tabsBar = ui.el("div", { className: "hub-tabs" }, ov);
      const tabDefs = [
        { id: "chapters", label: "Главы" },
        { id: "journal",  label: "Дневник" },
        { id: "bonuses",  label: "Бонусы 🔐" }
      ];
      const tabBtns = {};
      tabDefs.forEach((td) => {
        tabBtns[td.id] = ui.el("button", {
          type: "button",
          className: "hub-tab",
          text: td.label,
          onClick: () => {
            audio.sfx("tap");
            tab = td.id;
            renderTab();
          }
        }, tabsBar);
      });

      const body = ui.el("div", { className: "chapter-list" }, ov);
      const footer = ui.el("div", { className: "chapters-footer" }, ov);

      function renderTab() {
        Object.keys(tabBtns).forEach((k) => {
          tabBtns[k].classList.toggle("active", k === tab);
        });
        body.innerHTML = "";
        footer.innerHTML = "";

        if (tab === "chapters") {
          storyIds.forEach((id) => {
            const sc = sceneMap[id];
            if (!sc) return;
            const orderIdx = sceneOrder.indexOf(id);
            const done = save.isCompleted(id);
            const isCurrent = currentScene && currentScene.id === id;
            const unlocked = DEBUG || done || isCurrent || orderIdx <= save.getMaxIndex();

            const btn = ui.el("button", {
              type: "button",
              className: "chapter-item" + (done ? " done" : "") + (isCurrent ? " current" : "") + (!unlocked ? " locked" : "")
            }, body);

            const meta = ui.el("div", { className: "chapter-meta" }, btn);
            ui.el("span", { className: "chapter-date", text: sc.dateLabel || "" }, meta);
            ui.el("span", { className: "chapter-name", text: sc.title || id }, meta);
            ui.el("span", { className: "chapter-status", text: done ? "✅" : (unlocked ? "▶" : "🔒") }, btn);

            btn.addEventListener("click", () => {
              if (!unlocked) {
                audio.sfx("fail");
                ui.toast("Сначала пройди предыдущую главу!", false);
                return;
              }
              audio.sfx("tap");
              audio.playSong();
              ov.remove();
              goScene(id);
            });
          });
          if (allPhotosCache.length > 0) {
            ui.el("button", {
              className: "px-btn small",
              type: "button",
              text: "Альбом 📸",
              onClick: () => { audio.sfx("tap"); ui.showGallery(); }
            }, footer);
          }
          ui.el("button", {
            className: "px-btn small dark",
            type: "button",
            text: "На главную",
            onClick: () => { audio.sfx("tap"); ov.remove(); goScene("title"); }
          }, footer);
        } else if (tab === "journal") {
          // Safe clues strip (2 · 9 · 0 · 3)
          const clueSec = ui.el("div", { className: "journal-section" }, body);
          ui.el("div", { className: "journal-sec-title", text: "Код от секретного сейфа 🔐" }, clueSec);
          const strip = ui.el("div", { className: "clue-strip" }, clueSec);
          for (let i = 0; i < 4; i++) {
            const has = save.hasClue(i + 1) || save.getFlag("vaultUnlocked");
            ui.el("div", {
              className: "clue-slot" + (has ? " found" : ""),
              text: has ? SAFE_CODE[i] : "?"
            }, strip);
          }
          ui.el("button", {
            className: "px-btn small pink",
            type: "button",
            text: save.getFlag("vaultUnlocked") ? "Открыть капсулу ✨" : "Открыть сейф 🔐",
            style: "width:100%;min-height:36px;margin-top:6px;",
            onClick: () => { audio.sfx("tap"); if (ui.showVault) ui.showVault(); }
          }, clueSec);

          // Saved walk choice & 2027 wishes
          const walkChoice = save.getFlag("walkChoice");
          const wishes = save.getFlag("wishes2027") || [];
          if (walkChoice || wishes.length) {
            const pickSec = ui.el("div", { className: "journal-section" }, body);
            ui.el("div", { className: "journal-sec-title", text: "Твои выборы ✨" }, pickSec);
            if (walkChoice) {
              ui.el("div", { className: "journal-note", text: `Апрельская прогулка: ${walkChoice}` }, pickSec);
            }
            if (wishes.length) {
              ui.el("div", { className: "journal-note", text: `Желания на 2027: ${wishes.join(" · ")}` }, pickSec);
            }
          }

          // Achievements grid
          const achSec = ui.el("div", { className: "journal-section" }, body);
          ui.el("div", { className: "journal-sec-title", text: `Значки · ${save.getAchCount()} / ${ACHIEVEMENTS.length} 🏆` }, achSec);
          const aGrid = ui.el("div", { className: "ach-grid" }, achSec);
          ACHIEVEMENTS.forEach((a) => {
            const got = save.hasAch(a.id);
            const card = ui.el("div", { className: "ach-card" + (got ? " unlocked" : "") }, aGrid);
            ui.el("div", { className: "ach-icon", text: got ? a.icon : "🔒" }, card);
            const tx = ui.el("div", { className: "ach-text" }, card);
            ui.el("div", { className: "ach-name", text: a.title }, tx);
            ui.el("div", { className: "ach-desc", text: a.desc }, tx);
          });

          // Memory log
          const memSec = ui.el("div", { className: "journal-section" }, body);
          ui.el("div", { className: "journal-sec-title", text: "Книга воспоминаний" }, memSec);
          let shown = 0;
          storyIds.forEach((id) => {
            const sc = sceneMap[id];
            if (!sc) return;
            const unlocked = DEBUG || save.isCompleted(id) || sceneOrder.indexOf(id) <= save.getMaxIndex();
            if (!unlocked) return;
            shown++;
            const row = ui.el("div", { className: "journal-mem-row" }, memSec);
            ui.el("span", { className: "chapter-date", text: sc.dateLabel || "" }, row);
            ui.el("div", { className: "journal-mem-text", text: JOURNAL_BLURBS[id] || sc.title }, row);
          });
          if (!shown) {
            ui.el("div", { className: "journal-note", text: "История только начинается…" }, memSec);
          }

          ui.el("button", {
            className: "px-btn small pink",
            type: "button",
            text: "Конвертик 💌",
            onClick: () => { audio.sfx("tap"); ui.showReasons(); }
          }, footer);
          ui.el("button", {
            className: "px-btn small green",
            type: "button",
            text: "Итоги 2026 🏆",
            onClick: () => { audio.sfx("tap"); ui.showWrapped(); }
          }, footer);
        } else {
          const grid = ui.el("div", { className: "bonus-grid" }, body);
          const cards = [
            { icon: "🔐", title: "Секретный сейф", sub: save.getFlag("vaultUnlocked") ? "Открыт ✅" : "Код 4 цифры", fn: () => ui.showVault && ui.showVault() },
            { icon: "🧩", title: "Фотопазл", sub: save.getFlag("puzzleSolved") ? "Собран ✅" : "3×3 и 4×4", fn: () => ui.showPhotoPuzzle && ui.showPhotoPuzzle() },
            { icon: "⚡", title: "Мост сердец", sub: save.getFlag("circuitSolved") ? "Соединён ✅" : "Линии и логика", fn: () => ui.showHeartCircuit && ui.showHeartCircuit() },
            { icon: "👗", title: "Наши образы", sub: "11 эпох 2026", fn: () => ui.showLookbook && ui.showLookbook() },
            { icon: "💌", title: "Конвертик", sub: "8 причин", fn: () => ui.showReasons() },
            { icon: "🏆", title: "Итоги 2026", sub: "Наш год в цифрах", fn: () => ui.showWrapped() },
            { icon: "📸", title: "Фотоальбом", sub: `${allPhotosCache.length} фото`, fn: () => ui.showGallery() },
            { icon: "🌠", title: "Письмо в 2027", sub: "3 желания", fn: () => ui.showFutureLetter && ui.showFutureLetter() }
          ];
          cards.forEach((c) => {
            const btn = ui.el("button", {
              type: "button",
              className: "bonus-card",
              onClick: () => { audio.sfx("tap"); c.fn(); }
            }, grid);
            ui.el("div", { className: "bonus-icon", text: c.icon }, btn);
            ui.el("div", { className: "bonus-title", text: c.title }, btn);
            ui.el("div", { className: "bonus-sub", text: c.sub }, btn);
          });

          ui.el("button", {
            className: "px-btn small dark",
            type: "button",
            text: "Настройки ⚙",
            onClick: () => { audio.sfx("tap"); ui.showSettings && ui.showSettings(); }
          }, footer);
          ui.el("button", {
            className: "px-btn small dark",
            type: "button",
            text: "На главную",
            onClick: () => { audio.sfx("tap"); ov.remove(); goScene("title"); }
          }, footer);
        }
      }

      renderTab();
    },
    showReasons(onClose) {
      const existing = uiLayer.querySelector(".reasons-overlay");
      if (existing) { existing.remove(); if (onClose) onClose(); return; }

      const REASONS = [
        { date: "28 февраля", title: "Анкета в «Дайвинчике»", text: "Тот самый вечер в Телеграме, с которого всё и началось — один свайп, который изменил весь мой год." },
        { date: "29 марта", title: "Начало нашего «мы»", text: "День, когда мы начали встречаться. С тех пор каждый обычный день стал особенным." },
        { date: "Весна · Май", title: "Ночные прогулки и зеркало", text: "Алматы после заката, наши разговоры обо всём и то самое зеркало у старого дома." },
        { date: "Подземный бар", title: "Наш вайб и коктейли", text: "Когда не нужно никуда спешить — просто смеяться, пробовать слоистые коктейли и ловить момент." },
        { date: "6 июля", title: "Горы и ледяной ручей", text: "Мы втроём, солнце над вершинами, холодная вода, смех и тёплые воспоминания на всю жизнь." },
        { date: "25 июля", title: "Твой день рождения", text: "Пионы в полночь, гирлянды и твои счастливые глаза, когда ты задувала свечи." },
        { date: "Осень · Зима", title: "Бал и синнабоны", text: "Наш красивый танец на балу и домашняя кухня — даже первый сожжённый противень был идеальным." },
        { date: "Всегда", title: "Просто ты", text: "За то, что ты — это ты ❤️" }
      ];

      let opened = false;
      let idx = 0;

      const ov = ui.el("div", { className: "reasons-overlay" }, uiLayer);
      const hdr = ui.el("div", { className: "reasons-header" }, ov);
      ui.el("div", { className: "reasons-title", text: "8 причин · 2026" }, hdr);
      ui.el("button", {
        className: "px-btn small red",
        type: "button",
        text: "Закрыть",
        onClick: () => {
          audio.sfx("tap");
          ov.remove();
          if (onClose) onClose();
        }
      }, hdr);

      const body = ui.el("div", { className: "reasons-body" }, ov);

      function renderCards() {
        body.innerHTML = "";
        const card = ui.el("div", { className: "reason-card pop-in" }, body);
        const r = REASONS[idx];
        ui.el("div", { className: "reason-count", text: `Причина ${idx + 1} / ${REASONS.length}` }, card);
        ui.el("div", { className: "reason-date", text: r.date }, card);
        ui.el("div", { className: "reason-heading", text: r.title }, card);
        ui.el("div", { className: "reason-text", text: r.text }, card);
        ui.el("div", { className: "reason-swipe", text: "← свайпай или жми кнопки →" }, body);

        const nav = ui.el("div", { className: "reason-nav" }, body);
        ui.el("button", {
          className: "px-btn small dark",
          type: "button",
          text: "◀",
          onClick: () => {
            audio.sfx("tap");
            idx = (idx - 1 + REASONS.length) % REASONS.length;
            renderCards();
          }
        }, nav);
        ui.el("div", { className: "polaroid-dots" }, nav);
        const dotsBox = nav.querySelector(".polaroid-dots");
        REASONS.forEach((_, i) => {
          ui.el("div", { className: "polaroid-dot" + (i === idx ? " active" : "") }, dotsBox);
        });
        ui.el("button", {
          className: "px-btn small pink",
          type: "button",
          text: "▶",
          onClick: () => {
            audio.sfx("tap");
            idx = (idx + 1) % REASONS.length;
            renderCards();
          }
        }, nav);

        let sx = 0;
        card.addEventListener("touchstart", (e) => { if (e.touches[0]) sx = e.touches[0].clientX; }, { passive: true });
        card.addEventListener("touchend", (e) => {
          if (!e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - sx;
          if (Math.abs(dx) >= 34) {
            audio.sfx("tap");
            idx = (idx + (dx < 0 ? 1 : -1) + REASONS.length) % REASONS.length;
            renderCards();
          }
        }, { passive: true });
      }

      // Sealed pixel envelope view
      const envWrap = ui.el("div", { className: "envelope-wrap" }, body);
      const env = ui.el("div", { className: "envelope" }, envWrap);
      ui.el("div", { className: "envelope-flap" }, env);
      const seal = ui.el("div", { className: "envelope-seal", text: "❤️" }, env);
      ui.el("div", { className: "envelope-label", text: "Для Амерланы" }, env);
      ui.el("div", { className: "envelope-hint", text: "Нажми на печать, чтобы открыть 💌" }, envWrap);

      env.addEventListener("click", () => {
        if (opened) return;
        opened = true;
        audio.sfx("sparkle");
        fx.hearts(W / 2, H / 2 - 20, 18);
        fx.burst(W / 2, H / 2 - 12, "#ffcf6b", 16);
        seal.classList.add("broken");
        env.classList.add("opened");
        setTimeout(() => renderCards(), 420);
      });
    },
    showWrapped(onClose) {
      const existing = uiLayer.querySelector(".wrapped-overlay");
      if (existing) { existing.remove(); if (onClose) onClose(); return; }

      const start = new Date(2026, 2, 29);
      const now = new Date();
      const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
      const nowUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      const days = Math.max(1, Math.floor((nowUtc - startUtc) / 86400000));
      const m10 = days % 10;
      const m100 = days % 100;
      const dWord = (m10 === 1 && m100 !== 11) ? "день" : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "дня" : "дней");

      const ov = ui.el("div", { className: "wrapped-overlay" }, uiLayer);
      const hdr = ui.el("div", { className: "chapters-header" }, ov);
      ui.el("div", { className: "chapters-title", text: "Итоги нашего 2026 🏆" }, hdr);
      ui.el("button", {
        className: "px-btn small red",
        type: "button",
        text: "Закрыть",
        onClick: () => {
          audio.sfx("tap");
          ov.remove();
          if (onClose) onClose();
        }
      }, hdr);

      const card = ui.el("div", { className: "wrapped-card pop-in" }, ov);
      ui.el("div", { className: "wrapped-hero-num", text: `${days} ${dWord}` }, card);
      ui.el("div", { className: "wrapped-hero-sub", text: "вместе с 29 марта 2026" }, card);

      const stats = [
        { val: "18", lbl: "глав пройдено" },
        { val: "15", lbl: "роз для мамы" },
        { val: "3", lbl: "коктейля в баре" },
        { val: "5", lbl: "желаний у торта" },
        { val: "1 + 7", lbl: "сожжённый и золотые синнабоны" },
        { val: "3 + 8", lbl: "плюша и пельмешек" }
      ];
      const grid = ui.el("div", { className: "wrapped-stat-grid" }, card);
      stats.forEach((s) => {
        const box = ui.el("div", { className: "wrapped-stat" }, grid);
        ui.el("div", { className: "wrapped-stat-val", text: s.val }, box);
        ui.el("div", { className: "wrapped-stat-lbl", text: s.lbl }, box);
      });

      const track = ui.el("div", { className: "wrapped-track" }, card);
      ui.el("div", { className: "wrapped-kicker", text: "Топ-трек года 🎵" }, track);
      ui.el("div", { className: "wrapped-val-main", text: "Дайте танк (!) — Утро" }, track);

      const person = ui.el("div", { className: "wrapped-person" }, card);
      ui.el("div", { className: "wrapped-kicker", text: "Главный человек года" }, person);
      ui.el("div", { className: "wrapped-person-name", text: "Амерлана ❤️" }, person);

      const walkChoice = save.getFlag("walkChoice");
      const achPill = ui.el("div", {
        className: "wrapped-ach-pill",
        text: `Значков собрано: ${save.getAchCount()} / ${ACHIEVEMENTS.length} 🏆` + (walkChoice ? ` · Маршрут: ${walkChoice}` : "")
      }, card);
      if (walkChoice) achPill.style.fontSize = "11px";

      const actions = ui.el("div", { className: "chapters-footer", style: "width:100%;max-width:310px;" }, ov);
      ui.el("button", {
        className: "px-btn small pink",
        type: "button",
        text: "Конвертик 💌",
        onClick: () => {
          audio.sfx("tap");
          ov.remove();
          ui.showReasons();
        }
      }, actions);
      ui.el("button", {
        className: "px-btn small",
        type: "button",
        text: "Альбом 📸",
        onClick: () => {
          audio.sfx("tap");
          ov.remove();
          ui.showGallery();
        }
      }, actions);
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
      if (chaptersBtn) chaptersBtn.classList.add("hidden");
      return;
    }
    garlandEl.classList.remove("hidden");
    if (chaptersBtn) chaptersBtn.classList.remove("hidden");
    const activeIdx = storyIds.indexOf(currentScene.id);
    garlandEl.innerHTML = "";
    storyIds.forEach((_, i) => {
      const b = document.createElement("div");
      b.className = "bulb" + (i < activeIdx ? " done" : (i === activeIdx ? " active" : ""));
      garlandEl.appendChild(b);
    });
  }

  if (chaptersBtn) {
    chaptersBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.sfx("tap");
      ui.showChapters();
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
    // Bonus standalone memories in Photo Album
    [
      { src: "assets/photos/IMG_6691.jpg", short: "5 мая", caption: "5 мая — Тест на жену: 0% неудача = 100% идеальная 😂" },
      { src: "assets/photos/IMG_9611.jpg", short: "7 нояб.", caption: "7 ноября — Подарок: набор ресничек 🎀" },
      { src: "assets/photos/IMG_9726.jpg", short: "18 нояб.", caption: "18 ноября — Блёстки, бантик и колечко ✨" }
    ].forEach((b) => {
      if (seen[b.src]) return;
      seen[b.src] = true;
      allPhotosCache.push({ src: b.src, caption: b.caption, short: b.short, sceneTitle: "Бонус" });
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
    shootingStar = null;
    shootingStarTimer = 3.5 + Math.random() * 2.5;
    transitionAlpha = 0.95;
    charBounceTimers = {};
    snowOn = id === "title" || id === "finale";
    seedAmbient(defaultAmbientFor(id));
    if (id === "finale") save.markDone("finale");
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
    if (currentScene) {
      save.markDone(currentScene.id);
      const achId = SCENE_ACHS[currentScene.id];
      if (achId) achieve(achId);
      const clue = SCENE_CLUES[currentScene.id];
      if (clue && save.unlockClue(clue.slot)) {
        setTimeout(() => {
          ui.toast(`🔐 Найдена цифра сейфа: ${clue.digit}`, true);
        }, achId ? 450 : 50);
      }
    }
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

  function achieve(id) {
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return false;
    if (!save.unlockAch(id)) return false;
    audio.sfx("sparkle");
    const stage = document.getElementById("stage");
    if (stage) {
      const old = stage.querySelector(".ach-toast");
      if (old) old.remove();
      const pill = document.createElement("div");
      pill.className = "ach-toast";
      pill.textContent = `${def.icon} Значок: ${def.title}`;
      stage.appendChild(pill);
      setTimeout(() => {
        pill.classList.add("hide");
        setTimeout(() => { if (pill.parentNode) pill.remove(); }, 380);
      }, 3000);
    }
    return true;
  }

  // Public API object passed to scenes & minigames
  const G = {
    W, H, DEBUG,
    input, ui, fx, audio, assets, util, save,
    Sprites: window.Sprites,
    achieve,
    getAchievements: () => ACHIEVEMENTS.slice(),
    goScene,
    nextScene,
    getSceneOrder: () => sceneOrder.slice(),
    getAllPhotos: () => allPhotosCache.slice(),
    getCurrentScene: () => currentScene,
    registerScene(def) {
      if (!def || !def.id) return;
      sceneMap[def.id] = def;
    },
    start(order) {
      sceneOrder = order.slice();
      buildPhotoGallery();
      ["title", "phone", "street", "bar", "newyear"].forEach((id) => {
        assets.loadImage("assets/bg/" + id + ".png");
      });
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
      const repelling = !!(input.held || input.tap);
      const px = input.pointer.x;
      const py = input.pointer.y;
      snowflakes.forEach((f) => {
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(gameTime * 1.4 + f.y * 0.05) * 4) * dt;
        if (repelling) {
          const dx = f.x - px;
          const dy = f.y - py;
          const dist = Math.hypot(dx, dy);
          if (dist < 28 && dist > 0.1) {
            const push = (1 - dist / 28) * 110 * dt;
            f.x += (dx / dist) * push;
            f.y += (dy / dist) * push;
          }
        }
        if (f.y > H + 4) { f.y = -3; f.x = Math.random() * W; }
        if (f.x < -3) f.x = W + 2;
        if (f.x > W + 3) f.x = -2;
      });
      // Shooting star across night sky
      if (shootingStar) {
        shootingStar.x += shootingStar.vx * dt;
        shootingStar.y += shootingStar.vy * dt;
        shootingStar.life -= dt;
        if (shootingStar.life <= 0) shootingStar = null;
      } else {
        shootingStarTimer -= dt;
        if (shootingStarTimer <= 0) {
          shootingStarTimer = 5.0 + Math.random() * 2.5;
          shootingStar = {
            x: 10 + Math.random() * 80,
            y: 16 + Math.random() * 68,
            vx: 115 + Math.random() * 40,
            vy: 38 + Math.random() * 18,
            life: 0.72,
            maxLife: 0.72
          };
        }
      }
    }
    if (ambientMode !== "none") {
      ambientItems.forEach((a) => {
        a.x += (a.vx + Math.sin(gameTime * 1.2 + a.phase) * (ambientMode === "petals" ? 10 : 3)) * dt;
        a.y += a.vy * dt;
        if (ambientMode === "petals") {
          if (a.y > H + 4) { a.y = -4; a.x = Math.random() * W; }
          if (a.x < -4) a.x = W + 3;
          if (a.x > W + 4) a.x = -3;
        } else if (ambientMode === "bokeh" || ambientMode === "embers" || ambientMode === "warm") {
          if (a.y < -6) { a.y = H + 4; a.x = Math.random() * W; }
          if (a.x < -4) a.x = W + 3;
          if (a.x > W + 4) a.x = -3;
        } else {
          if (a.x < -4) a.x = W + 3;
          if (a.x > W + 4) a.x = -3;
          if (a.y < 10) a.y = 220;
          if (a.y > 225) a.y = 12;
        }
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
    if (transitionAlpha > 0) transitionAlpha = Math.max(0, transitionAlpha - dt * 2.7);
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
  }

  function drawParticles() {
    if (ambientMode !== "none") {
      ambientItems.forEach((a) => {
        const pulse = 0.35 + 0.3 * Math.sin(gameTime * 2.2 + a.phase);
        ctx.save();
        ctx.globalAlpha = ambientMode === "petals" ? 0.85 : pulse;
        ctx.fillStyle = a.c;
        ctx.fillRect(Math.round(a.x), Math.round(a.y), a.s, a.s);
        ctx.restore();
      });
    }
    if (snowOn) {
      if (shootingStar) {
        const a = Math.max(0, shootingStar.life / shootingStar.maxLife);
        ctx.save();
        for (let k = 0; k < 6; k++) {
          ctx.globalAlpha = a * (1 - k * 0.16);
          ctx.fillStyle = k === 0 ? "#fff6d6" : "#ffcf6b";
          ctx.fillRect(
            Math.round(shootingStar.x - k * 4),
            Math.round(shootingStar.y - k * 1.4),
            k === 0 ? 2 : 1,
            k === 0 ? 2 : 1
          );
        }
        ctx.restore();
      }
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
    if (transitionAlpha > 0.01) {
      ctx.fillStyle = `rgba(17,20,40,${transitionAlpha.toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function handleCastTap(tap) {
    if (!tap || !castState.length) return false;
    for (let i = 0; i < castState.length; i++) {
      const ch = castState[i];
      const cy = ch.y || 268;
      if (tap.x >= ch.x - 14 && tap.x <= ch.x + 14 && tap.y >= cy - 44 && tap.y <= cy + 4) {
        charBounceTimers[i] = 0.48;
        ch.pose = "happy";
        audio.sfx("sparkle");
        fx.hearts(ch.x, cy - 36, 5);
        fx.bubble(ch.x, cy - 42, CUTE_BUBBLES[bubbleIdx % CUTE_BUBBLES.length], 1300);
        bubbleIdx++;
        return true;
      }
    }
    return false;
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

    // Update character tap bounce timers
    Object.keys(charBounceTimers).forEach((k) => {
      charBounceTimers[k] -= dt;
      if (charBounceTimers[k] <= 0) {
        delete charBounceTimers[k];
        const ch = castState[Number(k)];
        if (ch && (phase === "intro" || phase === "custom")) ch.pose = "idle";
      }
    });

    if (phase === "intro" && input.tap) {
      handleCastTap(input.tap);
    }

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

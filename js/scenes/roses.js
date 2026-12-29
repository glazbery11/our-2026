/* Scene 5: Bouquet for mom (June 17) — catching falling pink roses minigame */
(function () {
  const TARGET_ROSES = 15;
  const PLAYER_Y = 264;
  const BOUQUET_OFFSET_Y = -20;
  const MIN_X = 18;
  const MAX_X = 162;

  let items = [];
  let popups = [];
  let caught = 0;
  let thornHits = 0;
  let assist = false;
  let spawned = 0;
  let rosesSpawned = 0;
  let bubble5Shown = false;
  let bubble10Shown = false;
  let amerJumpTimer = 0;
  let spawnTimer = 0.35;
  let playerX = 90;
  let targetX = 90;
  let facing = "right";
  let bounceTimer = 0;
  let hurtTimer = 0;
  let t = 0;

  function resetMinigame() {
    items = [];
    popups = [];
    caught = 0;
    thornHits = 0;
    assist = false;
    spawned = 0;
    rosesSpawned = 0;
    bubble5Shown = false;
    bubble10Shown = false;
    amerJumpTimer = 0;
    spawnTimer = 0.32;
    playerX = 90;
    targetX = 90;
    facing = "right";
    bounceTimer = 0;
    hurtTimer = 0;
    t = 0;
  }

  function spawnItem() {
    // First 3 drops are always roses for a friendly start
    const thornChance = spawned < 3 ? 0 : (assist ? 0.08 : 0.24);
    const isThorn = Math.random() < thornChance;
    let kind = isThorn ? "thorn" : "rose";
    if (!isThorn) {
      rosesSpawned++;
      if (rosesSpawned % 5 === 0) kind = "gold_rose";
    }
    const x = 18 + Math.random() * 144;
    const baseSpeed = isThorn
      ? (assist ? 42 + Math.random() * 10 : 62 + Math.random() * 20)
      : (kind === "gold_rose" ? 54 + Math.random() * 14 : (assist ? 50 + Math.random() * 14 : 58 + Math.random() * 22));

    items.push({
      kind,
      x,
      baseX: x,
      y: 36,
      vy: baseSpeed,
      sway: Math.random() * Math.PI * 2,
      swayAmp: isThorn ? 2 : 5,
      done: false
    });
    spawned++;
  }

  function drawGoldRose(ctx, x, y) {
    const ox = Math.round(x);
    const oy = Math.round(y);
    // Warm twinkle halo
    if (Math.floor(t * 9) % 2 === 0) {
      ctx.fillStyle = "rgba(255, 242, 184, 0.5)";
      ctx.fillRect(ox - 6, oy - 6, 12, 12);
    }
    ctx.fillStyle = "#3d754a";
    ctx.fillRect(ox - 1, oy + 3, 2, 5);
    ctx.fillStyle = "#69c98c";
    ctx.fillRect(ox - 4, oy + 3, 3, 2);
    ctx.fillRect(ox + 1, oy + 2, 3, 2);
    ctx.fillStyle = "#382a10";
    ctx.fillRect(ox - 4, oy - 4, 8, 8);
    ctx.fillStyle = "#ffcf6b";
    ctx.fillRect(ox - 3, oy - 3, 6, 6);
    ctx.fillRect(ox - 4, oy - 2, 8, 4);
    ctx.fillRect(ox - 2, oy - 4, 4, 8);
    ctx.fillStyle = "#fff2b8";
    ctx.fillRect(ox - 2, oy - 3, 3, 2);
    ctx.fillStyle = "#d9922b";
    ctx.fillRect(ox - 1, oy - 1, 2, 2);
    // Sparkle pixels
    ctx.fillStyle = "#fffcf0";
    ctx.fillRect(ox + 5, oy - 5, 1, 1);
    ctx.fillRect(ox - 6, oy - 2, 1, 1);
  }

  function drawRose(ctx, x, y) {
    const ox = Math.round(x);
    const oy = Math.round(y);
    // Short stem & leaves
    ctx.fillStyle = "#3d754a";
    ctx.fillRect(ox - 1, oy + 3, 2, 5);
    ctx.fillStyle = "#5ea66e";
    ctx.fillRect(ox - 4, oy + 3, 3, 2);
    ctx.fillRect(ox + 1, oy + 2, 3, 2);
    // Dark subtle outline for contrast against warm lanterns
    ctx.fillStyle = "#2b1c26";
    ctx.fillRect(ox - 4, oy - 4, 8, 8);
    // Pink spray rose petals (#f29bb5)
    ctx.fillStyle = "#f29bb5";
    ctx.fillRect(ox - 3, oy - 3, 6, 6);
    ctx.fillRect(ox - 4, oy - 2, 8, 4);
    ctx.fillRect(ox - 2, oy - 4, 4, 8);
    // Highlights & rose center
    ctx.fillStyle = "#ffc7d9";
    ctx.fillRect(ox - 2, oy - 3, 3, 2);
    ctx.fillStyle = "#cf6789";
    ctx.fillRect(ox - 1, oy - 1, 2, 2);
  }

  function drawThorn(ctx, x, y) {
    const ox = Math.round(x);
    const oy = Math.round(y);
    // Dark thorny angled branch (#4d3b32)
    ctx.fillStyle = "#1c1412";
    ctx.fillRect(ox - 6, oy - 2, 12, 5);
    ctx.fillStyle = "#4d3b32";
    ctx.fillRect(ox - 5, oy - 1, 10, 3);
    ctx.fillRect(ox - 3, oy - 3, 2, 2);
    ctx.fillRect(ox + 1, oy + 1, 2, 2);
    // Sharp thorns / twigs
    ctx.fillStyle = "#362720";
    ctx.fillRect(ox - 4, oy + 2, 1, 2);
    ctx.fillRect(ox, oy - 3, 1, 2);
    ctx.fillRect(ox + 4, oy - 2, 1, 2);
    // Red warning dots
    ctx.fillStyle = "#d94352";
    ctx.fillRect(ox - 4, oy - 2, 2, 2);
    ctx.fillRect(ox + 2, oy - 1, 2, 2);
    ctx.fillRect(ox - 1, oy + 1, 2, 1);
  }

  function drawBouquet(ctx, x, y, count) {
    const ox = Math.round(x);
    const oy = Math.round(y);
    const fullness = Math.min(1, count / TARGET_ROSES);

    // Subtle soft glow ring when auto-assist is active
    if (assist) {
      ctx.fillStyle = `rgba(255, 207, 107, ${(0.14 + Math.sin(t * 6) * 0.06).toFixed(2)})`;
      ctx.fillRect(ox - 18, oy - 10, 36, 16);
    }

    // Kraft wrapping cone
    ctx.fillStyle = "#2b1f19";
    ctx.fillRect(ox - 7, oy + 1, 14, 9);
    ctx.fillStyle = "#c9a27e";
    ctx.fillRect(ox - 6, oy + 1, 12, 5);
    ctx.fillRect(ox - 4, oy + 6, 8, 3);
    ctx.fillRect(ox - 2, oy + 9, 4, 2);
    // Red ribbon bow
    ctx.fillStyle = "#b83b4a";
    ctx.fillRect(ox - 5, oy + 5, 10, 2);
    ctx.fillRect(ox - 1, oy + 4, 2, 4);

    // Leaves bed
    const leafW = 10 + Math.round(fullness * 10);
    ctx.fillStyle = "#3d754a";
    ctx.fillRect(ox - Math.floor(leafW / 2), oy - 3, leafW, 5);
    ctx.fillStyle = "#5ea66e";
    ctx.fillRect(ox - Math.floor(leafW / 2) + 1, oy - 4, leafW - 2, 3);

    // Roses accumulating visually inside the bouquet
    const shownRoses = Math.min(7, Math.max(1, Math.ceil((count / TARGET_ROSES) * 7)));
    const roseCoords = [
      [0, -4], [-4, -3], [4, -3], [-2, -7], [3, -6], [-6, -5], [6, -5]
    ];
    for (let i = 0; i < (count === 0 ? 1 : shownRoses); i++) {
      const rx = ox + roseCoords[i][0];
      const ry = oy + roseCoords[i][1];
      ctx.fillStyle = "#f29bb5";
      ctx.fillRect(rx - 2, ry - 2, 4, 4);
      ctx.fillStyle = "#ffc7d9";
      ctx.fillRect(rx - 1, ry - 2, 2, 1);
      ctx.fillStyle = "#cf6789";
      ctx.fillRect(rx, ry, 1, 1);
    }
  }

  function drawHud(ctx) {
    // Score bar at bottom
    const barX = 44;
    const barY = 297;
    const barW = 92;
    const barH = 14;
    ctx.fillStyle = "rgba(17, 20, 40, 0.9)";
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.strokeStyle = "#f4f0e8";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX - 0.5, barY - 0.5, barW + 1, barH + 1);

    const fillW = Math.round((barW - 2) * Math.min(1, caught / TARGET_ROSES));
    if (fillW > 0) {
      ctx.fillStyle = "#f29bb5";
      ctx.fillRect(barX + 1, barY + 1, fillW, barH - 2);
      ctx.fillStyle = "#ffc7d9";
      ctx.fillRect(barX + 1, barY + 1, fillW, 3);
    }

    // Tiny rose icon to the left of the bar
    drawRose(ctx, barX - 10, barY + 6);

    ctx.fillStyle = "#0b0d1b";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${caught}/${TARGET_ROSES}`, 91, barY + 10);
    ctx.fillStyle = "#f4f0e8";
    ctx.fillText(`${caught}/${TARGET_ROSES}`, 90, barY + 9);
  }

  Game.registerScene({
    id: "roses",
    order: 5,
    dateLabel: "17 июня",
    title: "Букет для мамы",
    bg: "roses",
    cast: [
      { who: "emir", hair: "dark", outfit: "tee_dark", x: 68, y: 272, facing: "right" },
      { who: "amerlana", hair: "blonde", outfit: "black_dress", x: 112, y: 272, facing: "left" }
    ],
    intro: [
      { speaker: "Эмир", text: "У твоей мамы был день рождения." },
      { speaker: "Амерлана", text: "И ты подарил огромный букет роз 🌹" }
    ],
    minigame: {
      hint: "Двигай Эмира влево-вправо (пальцем или стрелками) и поймай 15 роз 🌹",
      done: false,
      init() {
        resetMinigame();
      },
      update(dt, G) {
        if (this.done) return;
        t += dt;
        if (bounceTimer > 0) bounceTimer = Math.max(0, bounceTimer - dt);
        if (hurtTimer > 0) hurtTimer = Math.max(0, hurtTimer - dt);
        if (amerJumpTimer > 0) amerJumpTimer = Math.max(0, amerJumpTimer - dt);

        // Input: drag/hold pointer, single tap, or Left/Right arrow keys
        if (G.input.held) {
          targetX = G.util.clamp(G.input.pointer.x, MIN_X, MAX_X);
        } else if (G.input.tap) {
          targetX = G.util.clamp(G.input.tap.x, MIN_X, MAX_X);
        }
        const keySpeed = assist ? 145 : 135;
        if (G.input.keys.ArrowLeft || G.input.keys.a || G.input.keys.A) {
          targetX = G.util.clamp(targetX - keySpeed * dt, MIN_X, MAX_X);
        }
        if (G.input.keys.ArrowRight || G.input.keys.d || G.input.keys.D) {
          targetX = G.util.clamp(targetX + keySpeed * dt, MIN_X, MAX_X);
        }

        const prevX = playerX;
        playerX = G.util.lerp(playerX, targetX, Math.min(1, dt * 13));
        if (playerX - prevX > 0.35) facing = "right";
        else if (playerX - prevX < -0.35) facing = "left";

        // Spawn falling items
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = assist ? 0.46 : 0.62;
          spawnItem();
        }

        const catchY = PLAYER_Y + BOUQUET_OFFSET_Y;
        const roseHitX = assist ? 24 : 18;
        const roseHitY = assist ? 19 : 15;
        const thornHitX = assist ? 10 : 12;
        const thornHitY = assist ? 9 : 11;

        for (const it of items) {
          if (it.done) continue;
          it.y += it.vy * dt;
          it.x = G.util.clamp(it.baseX + Math.sin(t * 2.4 + it.sway) * it.swayAmp, 10, G.W - 10);

          const dx = Math.abs(it.x - playerX);
          const dy = Math.abs(it.y - catchY);

          if ((it.kind === "rose" || it.kind === "gold_rose") && dx <= roseHitX && dy <= roseHitY) {
            it.done = true;
            const isGold = it.kind === "gold_rose";
            caught = Math.min(TARGET_ROSES, caught + (isGold ? 2 : 1));
            bounceTimer = isGold ? 0.26 : 0.18;
            const pitch = (isGold ? 660 : 520) + (caught / TARGET_ROSES) * 260;
            if (isGold) {
              G.audio.sfx("sparkle");
              G.fx.hearts(playerX, catchY - 6, 8);
              G.fx.burst(playerX, catchY - 4, "#ffcf6b", 10);
              popups.push({ x: playerX, y: catchY - 12, text: "+2 ✨", c: "#ffcf6b", life: 0.72 });
            } else {
              G.audio.playTone(pitch, 0.08, "triangle", 0.055, pitch + 90);
              G.fx.hearts(playerX, catchY - 6, 3);
              popups.push({ x: playerX, y: catchY - 12, text: "+1", c: "#69c98c", life: 0.55 });
            }

            if (caught >= 5 && !bubble5Shown) {
              bubble5Shown = true;
              amerJumpTimer = 0.7;
              G.fx.bubble(132, 198, "Ого, какой букет! 🌹", 1450);
            } else if (caught >= 10 && !bubble10Shown) {
              bubble10Shown = true;
              amerJumpTimer = 0.7;
              G.fx.bubble(132, 198, "Маме точно понравится!", 1500);
            }
          } else if (it.kind === "thorn" && dx <= thornHitX && dy <= thornHitY) {
            it.done = true;
            caught = Math.max(0, caught - 1);
            thornHits++;
            hurtTimer = 0.35;
            G.fx.shake(0.2, 2.5);
            G.audio.sfx("fail");
            popups.push({ x: playerX, y: catchY - 12, text: "-1", c: "#d94352", life: 0.65 });

            if (thornHits >= 3 && !assist) {
              assist = true;
              G.ui.toast("Ой, шипы! 😅 Сделаю ветки реже, а розы — больше!", false);
            } else {
              G.ui.toast("Ой, шипы! 😅", false);
            }
          } else if (it.y > G.H + 14) {
            it.done = true;
          }
        }

        items = items.filter((it) => !it.done);
        popups.forEach((p) => {
          p.life -= dt;
          p.y -= 20 * dt;
        });
        popups = popups.filter((p) => p.life > 0);

        if (caught >= TARGET_ROSES) {
          this.done = true;
        }
      },
      draw(ctx, G) {
        G.assets.drawBg(ctx, "roses", "#181d38", "#2d2838");

        // Slight top dimming so pink roses stand out clearly
        ctx.fillStyle = "rgba(17, 20, 40, 0.22)";
        ctx.fillRect(0, 0, G.W, 130);

        // Amerlana cheering from the lit stone landing near the stairs
        const amerY = 240 - (amerJumpTimer > 0 ? Math.abs(Math.sin(t * 14)) * 5 : 0);
        G.Sprites.drawChar(ctx, "amerlana", 132, amerY, {
          hair: "blonde",
          outfit: "black_dress",
          pose: (caught >= 12 || amerJumpTimer > 0) ? "happy" : "idle",
          frame: Math.floor(t * 2.5),
          facing: "left"
        });

        // Falling roses & thorny branches
        for (const it of items) {
          if (it.kind === "gold_rose") drawGoldRose(ctx, it.x, it.y);
          else if (it.kind === "rose") drawRose(ctx, it.x, it.y);
          else drawThorn(ctx, it.x, it.y);
        }

        // Emir moving at bottom carrying the growing bouquet
        const moving = Math.abs(targetX - playerX) > 2;
        const emirPose = hurtTimer > 0 ? "idle" : (moving ? "walk" : (bounceTimer > 0 ? "happy" : "idle"));
        const emirY = PLAYER_Y - (bounceTimer > 0 ? 2 : 0);

        G.Sprites.drawChar(ctx, "emir", playerX, emirY, {
          hair: "dark",
          outfit: "tee_dark",
          pose: emirPose,
          frame: Math.floor(t * (moving ? 8 : 3)),
          facing
        });

        drawBouquet(ctx, playerX, emirY + BOUQUET_OFFSET_Y, caught);

        // Floating +1 / -1 popups
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        popups.forEach((p) => {
          ctx.fillStyle = "#0b0d1b";
          ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
          ctx.fillStyle = p.c;
          ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
        });

        drawHud(ctx);
      }
    },
    photos: [
      { src: "assets/photos/IMG_7242.jpg", caption: "17 июня — букет на ДР твоей мамы" },
      { src: "assets/photos/IMG_7377.jpg", caption: "Огромные розовые розы 🌹" }
    ],
    caption: "17 июня — букет на день рождения твоей мамы"
  });
})();

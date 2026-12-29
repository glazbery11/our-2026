/* Procedural pixel-art sprites for Emir, Amerlana, and Friend */
(function () {
  const SKIN = "#f2ccb0";
  const SKIN_SH = "#dfb092";
  const BLUSH = "#e88da1";
  const EYE = "#1a171c";
  const OUTLINE = "#12101a";

  const EMIR_OUTFITS = {
    tee_white: { top: "#f0efea", topSh: "#d4d2c9", sleeve: "#f0efea", pants: "#6b6e73", pantsSh: "#52555a", shoe: "#2a2b30", trim: "#c2c0b8", open: false },
    tee_print: { top: "#f0efea", topSh: "#d5d3ca", sleeve: "#f0efea", pants: "#2b2d34", pantsSh: "#1d1e24", shoe: "#202026", trim: "#252528", print: true },
    tee_dark:  { top: "#3b3e46", topSh: "#2b2d34", sleeve: "#6c6458", pants: "#26282f", pantsSh: "#1a1b20", shoe: "#202026", trim: "#847a6c", shirt: true },
    tee_beige: { top: "#ddd6c8", topSh: "#c2baa9", sleeve: "#ddd6c8", pants: "#383a42", pantsSh: "#272930", shoe: "#f0efea", trim: "#b7af9f" },
    suit:      { top: "#f4f2ee", topSh: "#dcd8cf", sleeve: "#1c1d24", pants: "#1c1d24", pantsSh: "#111218", shoe: "#141418", trim: "#2b2c36", suit: true },
    jacket:    { top: "#f0efea", topSh: "#d8d5cc", sleeve: "#7a6f62", pants: "#2a2b32", pantsSh: "#1d1e24", shoe: "#222226", trim: "#62584d", jacket: true },
    home:      { top: "#353844", topSh: "#262832", sleeve: "#353844", pants: "#72767e", pantsSh: "#585c63", shoe: "#f2ccb0", trim: "#4c505c" },
    winter:    { top: "#2c3245", topSh: "#1f2433", sleeve: "#2c3245", pants: "#262832", pantsSh: "#1a1b23", shoe: "#3a2e28", trim: "#b83b4a", scarf: true }
  };

  const AMER_HAIR = {
    dark:       { main: "#201b1d", shade: "#141114", hi: "#3a3236", streak: null, root: null, wavy: false },
    blonde:     { main: "#c9b290", shade: "#a88f6c", hi: "#e6d4b5", streak: null, root: "#4a3c31", wavy: false },
    honey:      { main: "#c99a5b", shade: "#9e723d", hi: "#e6be82", streak: null, root: "#5a422b", wavy: true },
    dark_pink:  { main: "#201b1d", shade: "#141114", hi: "#3b3236", streak: "#e05a9a", root: null, wavy: false },
    pinkpurple: { main: "#c84c8c", shade: "#9a336a", hi: "#e980b4", streak: null, root: "#b59d7e", wavy: false }
  };

  const AMER_OUTFITS = {
    black_top_brown_pants: { top: "#1e1e23", topSh: "#141418", sleeve: "#1e1e23", bottom: "#4e392e", bottomSh: "#3a2920", shoe: "#1c1c20", pants: true, crop: true },
    black_crop:            { top: "#1b1b20", topSh: "#121216", sleeve: "#1b1b20", bottom: "#464a52", bottomSh: "#33363d", shoe: "#f0efea", pants: true, crop: true, shades: true },
    white_dress:           { top: "#f4f0e8", topSh: "#dfd8cc", sleeve: SKIN,      bottom: "#f4f0e8", bottomSh: "#d9d1c4", shoe: "#e8dfd2", dress: true, short: true },
    black_dress:           { top: "#1b1b1e", topSh: "#111114", sleeve: SKIN,      bottom: "#1b1b1e", bottomSh: "#111114", shoe: "#b83b4a", dress: true, short: true },
    black_gown:            { top: "#19191d", topSh: "#101014", sleeve: SKIN,      bottom: "#19191d", bottomSh: "#101014", shoe: "#dccab5", dress: true, short: false },
    fur:                   { top: "#dfd5c6", topSh: "#c0b4a2", sleeve: "#dfd5c6", bottom: "#262328", bottomSh: "#19171c", shoe: "#1d1b20", coat: true, pants: false },
    home:                  { top: "#222227", topSh: "#17171b", sleeve: "#222227", bottom: "#a9927a", bottomSh: "#87715c", shoe: "#f2ccb0", pants: true, crop: false },
    winter:                { top: "#b83b4a", topSh: "#8c2835", sleeve: "#b83b4a", bottom: "#252630", bottomSh: "#191a22", shoe: "#40312c", scarf: true, pants: true }
  };

  function isBlinking(who, opts) {
    if (opts && opts.blink === false) return false;
    const offset = who === "amerlana" ? 1400 : (who === "friend" ? 2600 : 0);
    return ((Date.now() + offset) % 3800) > 3670;
  }

  function px(ctx, x, y, w, h, c) {
    if (!c) return;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawEmir(ctx, ox, oy, opts) {
    const outfit = EMIR_OUTFITS[opts.outfit] || EMIR_OUTFITS.tee_white;
    const pose = opts.pose || "idle";
    const frame = Math.floor(opts.frame || 0);
    const bob = pose === "idle" ? (frame % 2 === 1 ? 1 : 0) : (pose === "walk" ? (frame % 2 === 1 ? -1 : 0) : 0);
    const walkPhase = pose === "walk" ? frame % 4 : -1;

    // Shadow on ground
    ctx.fillStyle = "rgba(11,13,27,0.38)";
    ctx.fillRect(ox - 7, oy - 1, 14, 2);

    const by = oy + bob; // feet baseline

    // Legs & shoes (height 14px from by-14 to by)
    let lx = ox - 4, rx = ox + 1;
    let lLift = 0, rLift = 0;
    if (walkPhase === 1) { lx -= 1; rx += 1; lLift = 1; }
    else if (walkPhase === 3) { lx += 1; rx -= 1; rLift = 1; }

    // Left leg
    px(ctx, lx, by - 14, 3, 12 - lLift, outfit.pants);
    px(ctx, lx, by - 14, 1, 12 - lLift, outfit.pantsSh);
    px(ctx, lx - 1, by - 2 - lLift, 4, 2, outfit.shoe);
    // Right leg
    px(ctx, rx, by - 14, 3, 12 - rLift, outfit.pants);
    px(ctx, rx + 2, by - 14, 1, 12 - rLift, outfit.pantsSh);
    px(ctx, rx, by - 2 - rLift, 4, 2, outfit.shoe);

    // Torso (y: by-26 .. by-13)
    px(ctx, ox - 5, by - 25, 10, 12, outfit.top);
    px(ctx, ox - 5, by - 25, 1, 12, outfit.topSh);
    px(ctx, ox + 4, by - 25, 1, 12, outfit.topSh);
    px(ctx, ox - 4, by - 14, 8, 1, outfit.trim);

    if (outfit.print) {
      // Monochrome graphic print on white tee
      px(ctx, ox - 3, by - 22, 6, 5, "#252528");
      px(ctx, ox - 2, by - 21, 2, 2, "#8a8d96");
      px(ctx, ox + 1, by - 20, 2, 2, "#cfcfd6");
      px(ctx, ox - 1, by - 19, 2, 1, "#555");
    } else if (outfit.shirt || outfit.jacket) {
      // Open overshirt/jacket flanks
      px(ctx, ox - 5, by - 25, 3, 12, outfit.sleeve);
      px(ctx, ox + 2, by - 25, 3, 12, outfit.sleeve);
      px(ctx, ox - 2, by - 25, 1, 12, outfit.trim);
      px(ctx, ox + 1, by - 25, 1, 12, outfit.trim);
    } else if (outfit.suit) {
      px(ctx, ox - 5, by - 25, 3, 12, "#1c1d24");
      px(ctx, ox + 2, by - 25, 3, 12, "#1c1d24");
      // Lapels & bowtie
      px(ctx, ox - 2, by - 25, 1, 5, "#2d2f3a");
      px(ctx, ox + 1, by - 25, 1, 5, "#2d2f3a");
      px(ctx, ox - 2, by - 25, 4, 2, "#111218");
      px(ctx, ox, by - 25, 1, 1, "#2b2c36");
      // Jacket button
      px(ctx, ox - 1, by - 18, 2, 1, "#3d3f4d");
    } else if (outfit.scarf) {
      px(ctx, ox - 4, by - 26, 8, 3, "#b83b4a");
      px(ctx, ox + 1, by - 23, 3, 6, "#b83b4a");
      px(ctx, ox + 2, by - 17, 2, 1, "#ffcf6b");
    }

    // Arms
    const armCol = (outfit.suit || outfit.jacket || outfit.shirt || outfit.winter) ? outfit.sleeve : outfit.sleeve;
    const armEnd = (outfit.suit || outfit.jacket || outfit.shirt || outfit.winter) ? armCol : SKIN;
    if (pose === "happy") {
      px(ctx, ox - 8, by - 31, 3, 7, SKIN);
      px(ctx, ox - 7, by - 25, 2, 3, armCol);
      px(ctx, ox + 5, by - 31, 3, 7, SKIN);
      px(ctx, ox + 5, by - 25, 2, 3, armCol);
    } else if (pose === "selfie") {
      px(ctx, ox - 7, by - 24, 2, 9, armCol);
      px(ctx, ox - 7, by - 17, 2, 3, SKIN);
      px(ctx, ox + 5, by - 28, 3, 5, armCol);
      px(ctx, ox + 6, by - 31, 3, 4, "#25262e"); // phone
      px(ctx, ox + 7, by - 30, 1, 1, "#8bd6ff");
    } else {
      const sw = walkPhase === 1 ? -1 : (walkPhase === 3 ? 1 : 0);
      px(ctx, ox - 7, by - 25 + sw, 2, 4, armCol);
      px(ctx, ox - 7, by - 21 + sw, 2, 5, armEnd);
      px(ctx, ox + 5, by - 25 - sw, 2, 4, armCol);
      px(ctx, ox + 5, by - 21 - sw, 2, 5, armEnd);
      if (armEnd !== SKIN) {
        px(ctx, ox - 7, by - 16 + sw, 2, 2, SKIN);
        px(ctx, ox + 5, by - 16 - sw, 2, 2, SKIN);
      }
    }

    // Neck
    px(ctx, ox - 1, by - 27, 2, 2, SKIN_SH);

    // Head (y: by-37 .. by-27, width 10)
    px(ctx, ox - 5, by - 36, 10, 9, SKIN);
    px(ctx, ox - 4, by - 37, 8, 1, SKIN);
    px(ctx, ox - 4, by - 27, 8, 1, SKIN_SH);
    // Ears
    px(ctx, ox - 6, by - 33, 1, 3, SKIN_SH);
    px(ctx, ox + 5, by - 33, 1, 3, SKIN_SH);

    // Hair (short straight black with bangs)
    px(ctx, ox - 5, by - 39, 10, 3, "#1d1b20");
    px(ctx, ox - 6, by - 37, 12, 3, "#1d1b20");
    px(ctx, ox - 6, by - 34, 1, 2, "#1d1b20");
    px(ctx, ox + 5, by - 34, 1, 2, "#1d1b20");
    // Bangs fringe
    px(ctx, ox - 4, by - 34, 3, 1, "#1d1b20");
    px(ctx, ox + 1, by - 34, 3, 1, "#1d1b20");
    px(ctx, ox - 1, by - 35, 2, 1, "#2f2c36"); // subtle sheen

    // Eyes (with natural blink)
    if (isBlinking("emir", opts)) {
      px(ctx, ox - 3, by - 31, 2, 1, EYE);
      px(ctx, ox + 1, by - 31, 2, 1, EYE);
    } else {
      px(ctx, ox - 3, by - 32, 2, 2, EYE);
      px(ctx, ox + 1, by - 32, 2, 2, EYE);
    }
    // Glasses (signature thin gold metal frame)
    px(ctx, ox - 4, by - 33, 4, 1, "#e8c468");
    px(ctx, ox,     by - 32, 1, 1, "#e8c468"); // bridge
    px(ctx, ox + 1, by - 33, 4, 1, "#e8c468");
    px(ctx, ox - 4, by - 30, 4, 1, "#c49635");
    px(ctx, ox + 1, by - 30, 4, 1, "#c49635");
    px(ctx, ox - 5, by - 32, 1, 2, "#c49635");
    px(ctx, ox + 4, by - 32, 1, 2, "#c49635");

    // Soft smile
    px(ctx, ox - 1, by - 29, 2, 1, "#a86a62");
  }

  function drawAmerlana(ctx, ox, oy, opts) {
    const hair = AMER_HAIR[opts.hair] || AMER_HAIR.dark;
    const outfit = AMER_OUTFITS[opts.outfit] || AMER_OUTFITS.black_top_brown_pants;
    const pose = opts.pose || "idle";
    const frame = Math.floor(opts.frame || 0);
    const bob = pose === "idle" ? (frame % 2 === 1 ? 1 : 0) : (pose === "walk" ? (frame % 2 === 1 ? -1 : 0) : 0);
    const walkPhase = pose === "walk" ? frame % 4 : -1;

    // Ground shadow
    ctx.fillStyle = "rgba(11,13,27,0.38)";
    ctx.fillRect(ox - 6, oy - 1, 12, 2);

    const by = oy + bob;

    // Long hair back layer (flows behind shoulders)
    px(ctx, ox - 6, by - 31, 12, 13, hair.shade);
    if (hair.wavy) {
      px(ctx, ox - 7, by - 27, 2, 5, hair.main);
      px(ctx, ox + 5, by - 27, 2, 5, hair.main);
      px(ctx, ox - 6, by - 21, 1, 3, hair.shade);
      px(ctx, ox + 5, by - 21, 1, 3, hair.shade);
    }

    // Legs / skirt / dress (shorter overall height: 36px box)
    let lx = ox - 3, rx = ox + 1;
    let lLift = 0, rLift = 0;
    if (walkPhase === 1) { lx -= 1; rx += 1; lLift = 1; }
    else if (walkPhase === 3) { lx += 1; rx -= 1; rLift = 1; }

    if (outfit.dress) {
      const skirtTop = by - 17;
      const skirtLen = outfit.short ? 8 : 14;
      // Legs under dress
      px(ctx, lx, by - 10, 2, 8 - lLift, SKIN);
      px(ctx, rx, by - 10, 2, 8 - rLift, SKIN);
      px(ctx, lx - 1, by - 2 - lLift, 3, 2, outfit.shoe);
      px(ctx, rx, by - 2 - rLift, 3, 2, outfit.shoe);
      // Skirt flare
      px(ctx, ox - 4, skirtTop, 8, Math.floor(skirtLen * 0.5), outfit.bottom);
      px(ctx, ox - 5, skirtTop + Math.floor(skirtLen * 0.4), 10, Math.ceil(skirtLen * 0.6), outfit.bottom);
      px(ctx, ox - 5, skirtTop + skirtLen - 2, 10, 2, outfit.bottomSh);
    } else if (outfit.coat) {
      // Legs in dark tights
      px(ctx, lx, by - 11, 2, 9 - lLift, outfit.bottom);
      px(ctx, rx, by - 11, 2, 9 - rLift, outfit.bottom);
      px(ctx, lx - 1, by - 2 - lLift, 3, 2, outfit.shoe);
      px(ctx, rx, by - 2 - rLift, 3, 2, outfit.shoe);
    } else {
      // Wide pants
      px(ctx, lx - 1, by - 12, 4, 10 - lLift, outfit.bottom);
      px(ctx, rx - 1, by - 12, 4, 10 - rLift, outfit.bottom);
      px(ctx, lx - 1, by - 12, 1, 10 - lLift, outfit.bottomSh);
      px(ctx, rx + 2, by - 12, 1, 10 - rLift, outfit.bottomSh);
      px(ctx, lx - 1, by - 2 - lLift, 4, 2, outfit.shoe);
      px(ctx, rx, by - 2 - rLift, 4, 2, outfit.shoe);
    }

    // Torso (y: by-22 .. by-12)
    if (outfit.coat) {
      // Fluffy cream fur coat
      px(ctx, ox - 6, by - 22, 12, 14, outfit.top);
      px(ctx, ox - 6, by - 22, 2, 14, outfit.topSh);
      px(ctx, ox + 4, by - 22, 2, 14, outfit.topSh);
      px(ctx, ox - 2, by - 22, 4, 10, "#1c1a1f");
      px(ctx, ox - 5, by - 10, 10, 2, outfit.topSh);
    } else {
      px(ctx, ox - 4, by - 21, 8, 9, outfit.top);
      px(ctx, ox - 4, by - 21, 1, 9, outfit.topSh);
      px(ctx, ox + 3, by - 21, 1, 9, outfit.topSh);
      if (outfit.crop) {
        px(ctx, ox - 4, by - 13, 8, 1, SKIN);
      }
      if (outfit.dress) {
        // Thin straps
        px(ctx, ox - 3, by - 23, 1, 2, outfit.top);
        px(ctx, ox + 2, by - 23, 1, 2, outfit.top);
        px(ctx, ox - 4, by - 22, 8, 1, SKIN);
      }
      if (outfit.scarf) {
        px(ctx, ox - 4, by - 23, 8, 3, "#f4f0e8");
        px(ctx, ox - 3, by - 20, 2, 5, "#f4f0e8");
      }
    }

    // Arms
    const armCol = outfit.coat ? outfit.top : (outfit.dress ? SKIN : (outfit.sleeve === SKIN ? SKIN : outfit.top));
    if (pose === "happy") {
      px(ctx, ox - 6, by - 27, 2, 7, armCol);
      px(ctx, ox + 4, by - 27, 2, 7, armCol);
      px(ctx, ox - 6, by - 28, 2, 2, SKIN);
      px(ctx, ox + 4, by - 28, 2, 2, SKIN);
    } else if (pose === "selfie") {
      px(ctx, ox - 6, by - 20, 2, 7, armCol);
      px(ctx, ox + 4, by - 25, 2, 5, armCol);
      px(ctx, ox + 5, by - 28, 3, 4, "#25262e"); // phone
      px(ctx, ox + 6, by - 27, 1, 1, "#ffcf6b");
    } else {
      const sw = walkPhase === 1 ? -1 : (walkPhase === 3 ? 1 : 0);
      px(ctx, ox - 6, by - 21 + sw, 2, 8, armCol);
      px(ctx, ox + 4, by - 21 - sw, 2, 8, armCol);
      if (armCol !== SKIN) {
        px(ctx, ox - 6, by - 14 + sw, 2, 2, SKIN);
        px(ctx, ox + 4, by - 14 - sw, 2, 2, SKIN);
      }
    }

    // Neck + signature thin black choker
    px(ctx, ox - 1, by - 24, 2, 2, SKIN);
    px(ctx, ox - 2, by - 23, 4, 1, "#18161a");

    // Head (y: by-33 .. by-24, width 9..10)
    px(ctx, ox - 5, by - 32, 10, 8, SKIN);
    px(ctx, ox - 4, by - 24, 8, 1, SKIN_SH);

    // Blush
    px(ctx, ox - 4, by - 27, 2, 1, BLUSH);
    px(ctx, ox + 2, by - 27, 2, 1, BLUSH);

    // Hair front & sides framing face
    px(ctx, ox - 5, by - 35, 10, 3, hair.root || hair.main);
    px(ctx, ox - 6, by - 33, 12, 2, hair.main);
    px(ctx, ox - 6, by - 31, 2, 10, hair.main);
    px(ctx, ox + 4, by - 31, 2, 10, hair.main);
    // Subtle center highlight
    px(ctx, ox - 3, by - 34, 2, 1, hair.hi);
    px(ctx, ox + 2, by - 34, 2, 1, hair.hi);
    // Pink streaks for dark_pink Halloween hair
    if (hair.streak) {
      px(ctx, ox - 5, by - 30, 1, 9, hair.streak);
      px(ctx, ox + 4, by - 30, 1, 9, hair.streak);
    }

    // Eyes (with natural blink unless hidden behind sunglasses)
    if (outfit.shades) {
      px(ctx, ox - 4, by - 29, 8, 2, "#15141a");
      px(ctx, ox - 3, by - 29, 1, 1, "#5c657d");
      px(ctx, ox + 2, by - 29, 1, 1, "#5c657d");
    } else if (isBlinking("amerlana", opts)) {
      px(ctx, ox - 3, by - 28, 2, 1, EYE);
      px(ctx, ox + 1, by - 28, 2, 1, EYE);
    } else {
      px(ctx, ox - 3, by - 29, 2, 2, EYE);
      px(ctx, ox + 1, by - 29, 2, 2, EYE);
      px(ctx, ox - 3, by - 29, 1, 1, "#fff"); // sparkle
      px(ctx, ox + 1, by - 29, 1, 1, "#fff");
    }

    // Smile
    px(ctx, ox - 1, by - 26, 2, 1, "#b86470");
  }

  function drawFriend(ctx, ox, oy, opts) {
    const pose = opts.pose || "idle";
    const frame = Math.floor(opts.frame || 0);
    const bob = pose === "idle" ? (frame % 2 === 1 ? 1 : 0) : (pose === "walk" ? (frame % 2 === 1 ? -1 : 0) : 0);
    const by = oy + bob;

    ctx.fillStyle = "rgba(11,13,27,0.35)";
    ctx.fillRect(ox - 7, oy - 1, 14, 2);

    // Legs in grey shorts
    px(ctx, ox - 4, by - 14, 3, 7, "#7c818a");
    px(ctx, ox + 1, by - 14, 3, 7, "#7c818a");
    px(ctx, ox - 4, by - 7, 3, 5, SKIN);
    px(ctx, ox + 1, by - 7, 3, 5, SKIN);
    px(ctx, ox - 5, by - 2, 4, 2, "#2a2b30");
    px(ctx, ox + 1, by - 2, 4, 2, "#2a2b30");

    // Black tee
    px(ctx, ox - 5, by - 25, 10, 11, "#22232a");
    px(ctx, ox - 5, by - 25, 1, 11, "#16171c");
    px(ctx, ox + 4, by - 25, 1, 11, "#16171c");

    // Arms
    if (pose === "happy") {
      px(ctx, ox - 7, by - 30, 2, 8, SKIN);
      px(ctx, ox + 5, by - 30, 2, 8, SKIN);
    } else {
      px(ctx, ox - 7, by - 24, 2, 9, SKIN);
      px(ctx, ox + 5, by - 24, 2, 9, SKIN);
    }

    // Neck & head
    px(ctx, ox - 1, by - 27, 2, 2, SKIN_SH);
    px(ctx, ox - 5, by - 36, 10, 9, SKIN);
    // Voluminous dark hair (no glasses)
    px(ctx, ox - 6, by - 40, 12, 5, "#232024");
    px(ctx, ox - 6, by - 35, 12, 2, "#232024");
    px(ctx, ox - 3, by - 39, 4, 1, "#3b353c");

    // Eyes & grin (with natural blink)
    if (isBlinking("friend", opts)) {
      px(ctx, ox - 3, by - 31, 2, 1, EYE);
      px(ctx, ox + 1, by - 31, 2, 1, EYE);
    } else {
      px(ctx, ox - 3, by - 32, 2, 2, EYE);
      px(ctx, ox + 1, by - 32, 2, 2, EYE);
    }
    px(ctx, ox - 2, by - 29, 4, 1, "#a86a62");
  }

  function drawChar(ctx, who, x, y, opts) {
    opts = opts || {};
    const rx = Math.round(x);
    const ry = Math.round(y);
    const facing = opts.facing || "right";

    ctx.save();
    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
    if (facing === "left") {
      ctx.translate(rx, 0);
      ctx.scale(-1, 1);
      ctx.translate(-rx, 0);
    }

    if (who === "emir") drawEmir(ctx, rx, ry, opts);
    else if (who === "amerlana") drawAmerlana(ctx, rx, ry, opts);
    else drawFriend(ctx, rx, ry, opts);

    ctx.restore();
  }

  function drawPair(ctx, kind, x, y, opts) {
    opts = opts || {};
    const ox = Math.round(x);
    const oy = Math.round(y);
    const hair = AMER_HAIR[opts.hair] || AMER_HAIR.honey;
    const frame = Math.floor(opts.frame || 0);
    const bob = frame % 2 === 1 ? 1 : 0;

    ctx.save();
    ctx.fillStyle = "rgba(11,13,27,0.42)";
    ctx.fillRect(ox - 16, oy - 1, 32, 2);

    if (kind === "dip") {
      // Ball dance dip: Emir in suit leaning right, Amerlana dipped in black gown with honey wavy hair
      // Emir legs
      px(ctx, ox - 9, oy - 14, 3, 12, "#1c1d24");
      px(ctx, ox - 3, oy - 13, 3, 11, "#111218");
      px(ctx, ox - 10, oy - 2, 4, 2, "#141418");
      px(ctx, ox - 3, oy - 2, 4, 2, "#141418");
      // Emir torso leaning
      px(ctx, ox - 8, oy - 26 + bob, 9, 13, "#1c1d24");
      px(ctx, ox - 3, oy - 25 + bob, 3, 5, "#f4f2ee");
      px(ctx, ox - 2, oy - 25 + bob, 2, 1, "#111218");
      // Emir head tilted down
      px(ctx, ox - 5, oy - 35 + bob, 9, 8, SKIN);
      px(ctx, ox - 6, oy - 37 + bob, 11, 3, "#1d1b20");
      px(ctx, ox - 1, oy - 31 + bob, 4, 1, "#e8c468"); // glasses profile
      px(ctx, ox, oy - 30 + bob, 2, 1, EYE);
      // Supporting arm
      px(ctx, ox + 1, oy - 22 + bob, 7, 3, "#1c1d24");
      px(ctx, ox + 7, oy - 22 + bob, 2, 2, SKIN);

      // Amerlana dipped diagonally
      // Gown sweeping left-down
      px(ctx, ox + 2, oy - 16 + bob, 7, 13, "#19191d");
      px(ctx, ox + 7, oy - 14 + bob, 4, 11, "#19191d");
      px(ctx, ox + 4, oy - 3, 4, 2, "#dccab5");
      // Torso arched
      px(ctx, ox + 3, oy - 24 + bob, 8, 9, "#19191d");
      px(ctx, ox + 1, oy - 26 + bob, 6, 4, SKIN); // shoulders/back
      // Head tilted back
      px(ctx, ox + 4, oy - 32 + bob, 8, 7, SKIN);
      // Flowing wavy honey hair cascading down-right
      px(ctx, ox + 8, oy - 31 + bob, 6, 13, hair.main);
      px(ctx, ox + 11, oy - 28 + bob, 4, 9, hair.shade);
      px(ctx, ox + 9, oy - 29 + bob, 2, 10, hair.hi);
      // Her arm reaching up around Emir
      px(ctx, ox - 1, oy - 30 + bob, 5, 2, SKIN);

      // Small floating pixel heart above
      const hy = oy - 42 - (frame % 2);
      px(ctx, ox + 1, hy, 2, 1, "#f29bb5");
      px(ctx, ox + 4, hy, 2, 1, "#f29bb5");
      px(ctx, ox, hy + 1, 7, 2, "#f29bb5");
      px(ctx, ox + 1, hy + 3, 5, 1, "#f29bb5");
      px(ctx, ox + 2, hy + 4, 3, 1, "#f29bb5");
      px(ctx, ox + 3, hy + 5, 1, 1, "#f29bb5");
    } else {
      // Hug pose: Emir & Amerlana standing close embracing
      const emOut = EMIR_OUTFITS[opts.emirOutfit || "winter"] || EMIR_OUTFITS.winter;
      const amOut = AMER_OUTFITS[opts.amerOutfit || "winter"] || AMER_OUTFITS.winter;
      // Emir left side
      px(ctx, ox - 8, oy - 14, 3, 12, emOut.pants);
      px(ctx, ox - 4, oy - 14, 3, 12, emOut.pantsSh);
      px(ctx, ox - 9, oy - 2, 4, 2, emOut.shoe);
      px(ctx, ox - 4, oy - 2, 4, 2, emOut.shoe);
      px(ctx, ox - 9, oy - 26 + bob, 9, 13, emOut.top);
      if (emOut.scarf) px(ctx, ox - 8, oy - 26 + bob, 8, 3, "#b83b4a");
      px(ctx, ox - 9, oy - 36 + bob, 9, 9, SKIN);
      px(ctx, ox - 10, oy - 39 + bob, 11, 4, "#1d1b20");
      px(ctx, ox - 4, oy - 32 + bob, 4, 1, "#e8c468");
      px(ctx, ox - 3, oy - 31 + bob, 2, 1, EYE);

      // Amerlana right side pressed close
      px(ctx, ox + 1, oy - 12, 3, 10, amOut.bottom);
      px(ctx, ox + 5, oy - 12, 3, 10, amOut.bottomSh);
      px(ctx, ox + 1, oy - 2, 3, 2, amOut.shoe);
      px(ctx, ox + 5, oy - 2, 3, 2, amOut.shoe);
      px(ctx, ox, oy - 23 + bob, 8, 12, amOut.top);
      if (amOut.scarf) px(ctx, ox, oy - 23 + bob, 8, 3, "#f4f0e8");
      // Hair back
      px(ctx, ox + 1, oy - 31 + bob, 9, 11, hair.shade);
      px(ctx, ox, oy - 32 + bob, 8, 8, SKIN);
      px(ctx, ox, oy - 35 + bob, 9, 4, hair.main);
      px(ctx, ox + 5, oy - 32 + bob, 4, 11, hair.main);
      px(ctx, ox + 2, oy - 28 + bob, 2, 1, EYE);
      px(ctx, ox + 1, oy - 26 + bob, 2, 1, BLUSH);

      // Emir arm hugging across her
      px(ctx, ox - 3, oy - 20 + bob, 9, 3, emOut.sleeve);
      px(ctx, ox + 5, oy - 20 + bob, 2, 2, SKIN);

      // Floating heart
      const hy = oy - 44 - (frame % 2);
      px(ctx, ox - 2, hy, 2, 1, "#f29bb5");
      px(ctx, ox + 1, hy, 2, 1, "#f29bb5");
      px(ctx, ox - 3, hy + 1, 7, 2, "#f29bb5");
      px(ctx, ox - 2, hy + 3, 5, 1, "#f29bb5");
      px(ctx, ox - 1, hy + 4, 3, 1, "#f29bb5");
      px(ctx, ox, hy + 5, 1, 1, "#f29bb5");
    }

    ctx.restore();
  }

  function drawPortrait(ctx, who, opts) {
    opts = opts || {};
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // Cozy dark-navy backdrop with 1px inner border
    px(ctx, 0, 0, 24, 24, "#151933");
    px(ctx, 0, 0, 24, 1, "#3d4470");
    px(ctx, 0, 23, 24, 1, "#3d4470");
    px(ctx, 0, 0, 1, 24, "#3d4470");
    px(ctx, 23, 0, 1, 24, "#3d4470");
    // Subtle corner twinkle pixels
    px(ctx, 2, 2, 1, 1, "rgba(255,207,107,0.45)");
    px(ctx, 21, 3, 1, 1, "rgba(242,155,181,0.45)");

    if (who === "amerlana") {
      const hair = AMER_HAIR[opts.hair] || AMER_HAIR.dark;
      const outfit = AMER_OUTFITS[opts.outfit] || AMER_OUTFITS.black_top_brown_pants;
      // Long hair back layer
      px(ctx, 4, 4, 16, 17, hair.shade);
      px(ctx, 5, 3, 14, 3, hair.root || hair.main);
      // Shoulders
      const topCol = outfit.coat ? outfit.top : outfit.top;
      px(ctx, 5, 19, 14, 4, topCol);
      px(ctx, 5, 19, 2, 4, outfit.topSh);
      px(ctx, 17, 19, 2, 4, outfit.topSh);
      if (outfit.dress) {
        px(ctx, 7, 18, 10, 2, SKIN);
        px(ctx, 7, 18, 1, 5, topCol);
        px(ctx, 16, 18, 1, 5, topCol);
      } else if (outfit.scarf) {
        px(ctx, 6, 18, 12, 3, "#f4f0e8");
        px(ctx, 7, 20, 3, 3, "#e5ddd0");
      } else if (outfit.coat) {
        px(ctx, 10, 19, 4, 4, "#1c1a1f");
      }
      // Neck & signature black choker
      px(ctx, 10, 16, 4, 3, SKIN);
      px(ctx, 9, 17, 6, 1, "#18161a");
      // Face
      px(ctx, 6, 7, 12, 9, SKIN);
      px(ctx, 7, 16, 10, 1, SKIN_SH);
      // Rosy blush
      px(ctx, 7, 13, 2, 1, BLUSH);
      px(ctx, 15, 13, 2, 1, BLUSH);
      // Front hair & side locks framing face
      px(ctx, 5, 4, 14, 3, hair.root || hair.main);
      px(ctx, 4, 6, 16, 2, hair.main);
      px(ctx, 4, 8, 2, 12, hair.main);
      px(ctx, 18, 8, 2, 12, hair.main);
      px(ctx, 7, 5, 3, 1, hair.hi);
      px(ctx, 14, 5, 3, 1, hair.hi);
      if (hair.streak) {
        px(ctx, 5, 8, 1, 11, hair.streak);
        px(ctx, 18, 8, 1, 11, hair.streak);
      }
      // Eyes (or shades)
      if (outfit.shades) {
        px(ctx, 6, 10, 12, 3, "#15141a");
        px(ctx, 7, 10, 2, 1, "#6b748f");
        px(ctx, 14, 10, 2, 1, "#6b748f");
      } else if (isBlinking("amerlana", opts)) {
        px(ctx, 8, 12, 2, 1, EYE);
        px(ctx, 14, 12, 2, 1, EYE);
      } else {
        px(ctx, 8, 10, 2, 3, EYE);
        px(ctx, 14, 10, 2, 3, EYE);
        px(ctx, 8, 10, 1, 1, "#fff");
        px(ctx, 14, 10, 1, 1, "#fff");
      }
      // Smile
      px(ctx, 10, 14, 4, 1, "#b86470");
    } else if (who === "friend") {
      // Shoulders (black tee)
      px(ctx, 4, 19, 16, 4, "#22232a");
      px(ctx, 4, 19, 2, 4, "#16171c");
      px(ctx, 18, 19, 2, 4, "#16171c");
      // Neck
      px(ctx, 10, 16, 4, 3, SKIN_SH);
      // Face & ears
      px(ctx, 6, 7, 12, 9, SKIN);
      px(ctx, 5, 10, 1, 3, SKIN_SH);
      px(ctx, 18, 10, 1, 3, SKIN_SH);
      px(ctx, 7, 16, 10, 1, SKIN_SH);
      // Voluminous dark hair (no glasses)
      px(ctx, 5, 2, 14, 5, "#232024");
      px(ctx, 4, 5, 16, 4, "#232024");
      px(ctx, 8, 3, 5, 1, "#3b353c");
      // Eyes & friendly grin
      if (isBlinking("friend", opts)) {
        px(ctx, 8, 12, 2, 1, EYE);
        px(ctx, 14, 12, 2, 1, EYE);
      } else {
        px(ctx, 8, 10, 2, 2, EYE);
        px(ctx, 14, 10, 2, 2, EYE);
      }
      px(ctx, 9, 14, 6, 1, "#a86a62");
    } else {
      // Emir close-up bust
      const outfit = EMIR_OUTFITS[opts.outfit] || EMIR_OUTFITS.tee_white;
      // Shoulders & collar
      px(ctx, 4, 19, 16, 4, outfit.top);
      px(ctx, 4, 19, 2, 4, outfit.topSh);
      px(ctx, 18, 19, 2, 4, outfit.topSh);
      if (outfit.suit) {
        px(ctx, 4, 19, 4, 4, "#1c1d24");
        px(ctx, 16, 19, 4, 4, "#1c1d24");
        px(ctx, 8, 19, 2, 4, "#2d2f3a");
        px(ctx, 14, 19, 2, 4, "#2d2f3a");
        px(ctx, 10, 19, 4, 2, "#111218");
      } else if (outfit.scarf) {
        px(ctx, 5, 18, 14, 4, "#b83b4a");
        px(ctx, 13, 20, 3, 3, "#ffcf6b");
      } else if (outfit.jacket || outfit.shirt) {
        px(ctx, 4, 19, 4, 4, outfit.sleeve);
        px(ctx, 16, 19, 4, 4, outfit.sleeve);
        px(ctx, 8, 19, 1, 4, outfit.trim);
        px(ctx, 15, 19, 1, 4, outfit.trim);
      }
      // Neck
      px(ctx, 10, 16, 4, 3, SKIN_SH);
      // Face & ears
      px(ctx, 6, 7, 12, 9, SKIN);
      px(ctx, 5, 10, 1, 3, SKIN_SH);
      px(ctx, 18, 10, 1, 3, SKIN_SH);
      px(ctx, 7, 16, 10, 1, SKIN_SH);
      // Short straight black hair with bangs
      px(ctx, 5, 3, 14, 3, "#1d1b20");
      px(ctx, 4, 5, 16, 3, "#1d1b20");
      px(ctx, 5, 8, 4, 1, "#1d1b20");
      px(ctx, 15, 8, 4, 1, "#1d1b20");
      px(ctx, 10, 4, 4, 1, "#2f2c36");
      // Eyes
      if (isBlinking("emir", opts)) {
        px(ctx, 8, 11, 2, 1, EYE);
        px(ctx, 14, 11, 2, 1, EYE);
      } else {
        px(ctx, 8, 10, 2, 2, EYE);
        px(ctx, 14, 10, 2, 2, EYE);
      }
      // Signature thin gold metal glasses (#e8c468 top/bridge, #c49635 bottom/sides)
      px(ctx, 6, 9, 5, 1, "#e8c468");
      px(ctx, 11, 10, 2, 1, "#e8c468");
      px(ctx, 13, 9, 5, 1, "#e8c468");
      px(ctx, 6, 12, 5, 1, "#c49635");
      px(ctx, 13, 12, 5, 1, "#c49635");
      px(ctx, 6, 10, 1, 2, "#c49635");
      px(ctx, 17, 10, 1, 2, "#c49635");
      // Soft smile
      px(ctx, 10, 14, 4, 1, "#a86a62");
    }

    ctx.restore();
  }

  window.Sprites = {
    drawChar,
    drawPair,
    drawPortrait,
    EMIR_OUTFITS,
    AMER_HAIR,
    AMER_OUTFITS
  };
})();

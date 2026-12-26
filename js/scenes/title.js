/* Title screen */
Game.registerScene({
  id: "title",
  order: 0,
  bg: "title",
  cast: [
    { who: "emir", hair: "dark", outfit: "winter", x: 74, y: 266, facing: "right" },
    { who: "amerlana", hair: "pinkpurple", outfit: "winter", x: 106, y: 266, facing: "left" }
  ],
  run(G, next) {
    G.fx.snow(true);
    G.ui.clear();
    const wrap = G.ui.el("div", { className: "title-screen" }, document.getElementById("ui-layer"));
    const top = G.ui.el("div", {}, wrap);
    G.ui.el("div", { className: "title-badge", text: "НОВОГОДНИЙ ПОДАРОК" }, top);
    G.ui.el("h1", { className: "title-main", text: "Амерлана & Эмир" }, top);
    G.ui.el("div", { className: "title-sub", text: "Наш 2026" }, top);

    const footer = G.ui.el("div", { className: "title-footer" }, wrap);
    G.ui.el("button", {
      className: "px-btn",
      type: "button",
      text: "Начать ❄️",
      onClick: () => {
        G.audio.unlock();
        G.audio.sfx("success");
        G.audio.playSong();
        next();
      }
    }, footer);
    G.ui.el("div", { className: "title-hint", text: "Включи звук для атмосферы 🎵" }, footer);
  },
  draw(ctx, G) {
    G.assets.drawBg(ctx, "title", "#111632", "#1f2447");
    // Twinkling garland strip along top
    const cols = ["#ffcf6b", "#f29bb5", "#69c98c", "#7fb8ff"];
    for (let i = 0; i < 12; i++) {
      const gx = 8 + i * 15;
      const gy = 14 + Math.round(Math.sin(i * 0.7) * 3);
      ctx.fillStyle = "rgba(244,240,232,0.4)";
      ctx.fillRect(gx - 7, 13, 15, 1);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(gx, gy, 3, 4);
    }
    G.util.drawCast(ctx);
  }
});

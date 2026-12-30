/* T, Tad's tent: the pole goes down, the bar goes across the top, and up goes the tent. Drawing from teaching-plans/letter-t/friend.svg (Tad sits a little to the right here, so the pole shows). */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.T = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#1f5f5a", W = "#5b3a22", O = "#e0a868", TE = "#3c5524";
  return friend({
    letter: "T", app: "big line down, little line across the top", box: [46, -246, 156, -20], head: [159, 220],
    strokes: [[[101, -32], [101, -232]], [[46, -32], [156, -32]]], draws: [[1.75, 3.4], [4.7, 5.8]], aEnds: 4.45, bFrom: 4.8, whole: 7.0, traceFor: 5.2, says: ["“t,", "t,", "t,”"], last: "tent!", at: [850, 240], jump: 5,
    a: [["Down,", 1.75], ["lift,", 3.6]], b: [["and", 4.75], ["across", 4.95], ["on", 5.35], ["top,", 5.55], ["up", 6.0], ["it", 6.2], ["went!", 6.35]], sizeB: 66,
    draw: function (ctx, t, p, a, s) {
      var up = a.smooth(a.prog(t, 5.95, 6.8)), w = s.whole(0), y = 32 + 200 * p[0], x = 46 + 110 * p[1];
      ctx.beginPath(); ctx.ellipse(101 + 58 * (1 - up), 248, 50 + 62 * up, 11 + 2 * up, 0, 0, 7); ctx.fillStyle = "#b9d9a4"; ctx.fill();
      if (up > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-40, 246 - 214 * up, 290, 230 * up + 20); ctx.clip(); ctx.translate(101, 242); ctx.scale(0.35 + 0.65 * up, 1); ctx.translate(-101, -242);
        if (up >= 1) { a.path(ctx, "M46 34 L-6 242 M156 34 L208 242", { line: "#8a765a", w: 2.6 }); a.path(ctx, "M-10 236 l8 14 M212 236 l-8 14", { line: W, w: 5 }); }
        a.path(ctx, "M101 36 L198 242 H4 Z", { fill: "#3fa39a", line: E, w: 3.2 }); a.path(ctx, "M101 36 L52 242 H28 Z M101 36 L150 242 H174 Z", { fill: "#8fd3c6" }); a.path(ctx, "M101 84 L146 242 H56 Z", { fill: "#2c3352" }); a.path(ctx, "M101 84 L56 242 L40 242 C52 196 74 140 101 84 Z M101 84 L146 242 L162 242 C150 196 128 140 101 84 Z", { fill: "#f2c65b", line: E, w: 2.4 }); a.path(ctx, "M4 242 H56 M146 242 H198", { line: E, w: 3.2 }); ctx.restore(); }
      [[W, 25], [O, 19]].forEach(function (c) { if (p[0] > 0) a.path(ctx, "M101 32 V" + y, { line: c[0], w: c[1] }); if (p[1] > 0) a.path(ctx, "M46 32 H" + x, { line: c[0], w: c[1] }); });
      if (w > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, w); a.path(ctx, "M98 60 v46 M104 126 v40 M60 30 h26 M118 35 h24", { line: "#b57c3f", w: 2.8 }); ctx.restore(); }
      ctx.save(); ctx.translate(42, 0); a.path(ctx, "M104 246 C104 214 150 210 156 246 Z", { fill: "#7a9a4e", line: TE, w: 2.6 }); a.path(ctx, "M120 236 l9 -12 h9 l8 12 Z", { fill: "#a9c57c", line: TE, w: 2 }); [[146, 250, 10, 6], [103, 243, 10, 7]].forEach(function (f) { ctx.beginPath(); ctx.ellipse(f[0], f[1], f[2], f[3], 0, 0, 7); ctx.fillStyle = "#a9cf8f"; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = TE; ctx.stroke(); });
      ctx.beginPath(); ctx.arc(117, 218, 22, 0, 7); ctx.fillStyle = "#a9cf8f"; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = TE; ctx.stroke(); a.face(ctx, 117, 220, 1, s.shut, s.look, "#22330f", "#f0a58f"); ctx.restore();
    } });
});

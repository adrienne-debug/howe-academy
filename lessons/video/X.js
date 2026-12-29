/* X, Rex's box: one ribbon slides down, then the other from the OTHER top corner crosses it, and the box shows up. Drawing from teaching-plans/letter-x/friend.svg. "ks" is the sound at the end of box. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.X = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var Y = "#7a5a10";
  function oval(ctx, x, y, rx, ry, rot, fill, line, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (rot || 0) * Math.PI / 180, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.stroke(); } }
  function ribbon(ctx, a, x0, x1, f, dark, c) { if (f <= 0) return; var d = "M" + x0 + " 32 L" + (x0 + (x1 - x0) * f) + " " + (32 + 200 * f); a.path(ctx, d, { line: dark, w: 29 }); a.path(ctx, d, { line: c, w: 23 }); if (f > 0.12) { ctx.save(); ctx.setLineDash([7, 10]); a.path(ctx, "M" + (x0 + (x1 - x0) * 0.06) + " 44 L" + (x0 + (x1 - x0) * (f - 0.06)) + " " + (32 + 200 * (f - 0.06)), { line: "#fff", w: 3 }); ctx.restore(); } }
  return friend({
    letter: "X", app: "big slide down, jump to the other top corner, big slide down", box: [46, -246, 156, -18], head: [101, 132],
    strokes: [[[46, -32], [156, -232]], [[156, -32], [46, -232]]], draws: [[1.75, 3.6], [5.1, 6.95]], aEnds: 3.75, bFrom: 5.2, whole: 7.5, traceFor: 5.8, says: ["“ks,", "ks,", "ks,”"], lead: ["like", "the", "end", "of"], last: "\u00a0box!", lastSize: 82, at: [830, 250], jump: 8,
    a: [["Slide", 1.75], ["down.", 2.2]], mid: { from: 3.95, to: 4.9, words: [["Other", 4.05], ["corner,", 4.35]] }, b: [["slide,", 5.25], ["crossed", 5.95], ["like", 6.35], ["blocks.", 6.6]], sizeB: 74,
    draw: function (ctx, t, p, a, s) {
      var w = s.whole(0), v = t > s.T.last && t < s.T.last + 1.7 ? 0.05 * Math.sin((t - s.T.last) * 12) : 0;
      if (w > 0) { ctx.save(); ctx.translate(101, 132); ctx.scale(w, w); ctx.translate(-101, -132); a.path(ctx, "M22 34 q0 -14 14 -14 h130 q14 0 14 14 v196 q0 14 -14 14 h-130 q-14 0 -14 -14 Z", { fill: "#e6c08a", line: "#7a5426", w: 3.2 }); a.path(ctx, "M33 40 q0 -9 9 -9 h118 q9 0 9 9 v184 q0 9 -9 9 h-118 q-9 0 -9 -9 Z", { fill: "#f3d9ae" }); [[101, 58], [101, 206], [56, 131], [146, 131]].forEach(function (d) { oval(ctx, d[0], d[1], 5, 5, 0, "#e0b070"); }); ctx.restore(); }
      ribbon(ctx, a, 46, 156, p[0], "#17434a", "#2f7f86"); ribbon(ctx, a, 156, 46, p[1], "#6b1f1a", "#d9584f");
      ctx.save(); ctx.translate(101, 132); ctx.rotate(v); ctx.translate(-101, -132); a.path(ctx, "M92 126 C64 98 52 122 60 134 C52 146 66 166 94 140 Z M110 126 C138 98 150 122 142 134 C150 146 136 166 108 140 Z", { fill: "#f2c65b", line: Y, w: 2.8 }); oval(ctx, 101, 132, 25, 25, 0, "#f7d98a", Y, 2.8); a.face(ctx, 101, 133, 1.02, s.shut, s.look, "#4a3506", "#ee9a6a"); ctx.restore();
    } });
});

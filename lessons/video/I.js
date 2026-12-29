/* I, Izzy the insect: her body goes down, her feelers go across the top and her feet across the bottom. Drawing from teaching-plans/letter-i/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.I = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#23512f", G = "#7fbf6d", Y = "#f2c65b", YE = "#7a5a10";
  function oval(ctx, x, y, rx, ry, rot, fill, line, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (rot || 0) * Math.PI / 180, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.stroke(); } }
  return friend({
    letter: "I", app: "big line down, little line across the top, little line across the bottom", box: [54, -252, 148, -14], head: [101, 68],
    strokes: [[[101, -32], [101, -232]], [[66, -32], [136, -32]], [[66, -232], [136, -232]]], draws: [[1.75, 3.2], [4.25, 5.15], [5.95, 6.85]], aEnds: 3.4, bFrom: 4.0, whole: 8.0, traceFor: 6.0, says: ["“ih,", "ih,", "ih,”"], last: "itch!", at: [780, 250], jump: 6,
    a: [["Down,", 1.75]], b: [["line", 4.1], ["on", 4.4], ["top,", 4.6], ["line", 5.85], ["below,", 6.1]], b2: [["stitch,", 6.8], ["stitch!", 7.15]], sizeB: 70,
    draw: function (ctx, t, p, a, s) {
      var w = s.whole(0), y = 32 + 200 * p[0], itch = t > s.T.last && t < s.T.last + 1.9 ? 1 : 0, sc = itch * 4 * Math.sin((t - s.T.last) * 20);
      if (p[1] > 0) { var x = 62 + 78 * p[1]; a.path(ctx, "M62 32 H" + x, { line: E, w: 17 }); a.path(ctx, "M62 32 H" + x, { line: G, w: 11 }); oval(ctx, 58, 32, 11, 11, 0, Y, YE, 2.6); if (p[1] > 0.9) oval(ctx, 144, 32, 11 * Math.min(1, (p[1] - 0.9) * 10), 11 * Math.min(1, (p[1] - 0.9) * 10), 0, Y, YE, 2.6); }
      if (p[2] > 0) { var x2 = 68 + 66 * p[2]; a.path(ctx, "M68 232 H" + x2, { line: E, w: 24 }); a.path(ctx, "M68 232 H" + x2, { line: "#e0793f", w: 18 }); }
      if (w > 0) [[-1, 67, 14], [1, 135, -14]].forEach(function (q) { ctx.save(); ctx.translate(101, 104); ctx.scale(w, w); ctx.translate(-101, -104); oval(ctx, q[1], 136, 13, 42, q[2] + q[0] * -sc * 0.6, "#eef8fd", "#7fb3d0", 2.6); ctx.restore(); });
      if (p[0] > 0.05) { var yy = Math.max(48, Math.min(222, y)); a.path(ctx, "M101 46 V" + yy, { line: E, w: 37 }); a.path(ctx, "M101 46 V" + yy, { line: G, w: 31 }); [112, 140, 168, 196].forEach(function (v) { if (y > v + 14) a.path(ctx, "M88 " + v + " q13 7 26 0", { line: "#4f8f47", w: 4.6 }); }); }
      var arm = a.smooth(a.prog(t, s.T.last - 0.25, s.T.last + 0.05)); if (arm > 0) { ctx.save(); ctx.globalAlpha *= arm; [[E, 11], [G, 6]].forEach(function (c) { a.path(ctx, "M116 118 q30 -6 " + (22 + sc * 0.4) + " " + (-30 + sc) + " q-4 -10 -14 -10", { line: c[0], w: c[1] }); }); a.path(ctx, "M136 60 l8 -6 M140 70 l11 -1", { line: "#d9622a", w: 3.6 }); ctx.restore(); }
      oval(ctx, 101, 68, 29, 29, 0, G, E, 2.8); a.face(ctx, 101, 70, 1.1, s.shut, s.look, "#17331c", "#f0a58f");
    } });
});

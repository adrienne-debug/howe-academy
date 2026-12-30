/* R, Ria the rabbit: her body goes down, hop, then her round head curves in and one leg slides out to run. Drawing from teaching-plans/letter-r/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.R = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#5f4a63", G = "#d9c3dc", D = "#33200f", SH = "#e0704f", SL = "#7a2f1c", way = null, CUT = 0;
  function oval(ctx, x, y, rx, ry, rot, fill, line, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (rot || 0) * Math.PI / 180, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.stroke(); } }
  function grow(p) { var x = Math.min(1, Math.max(0, (p[1] - 0.2) / 0.42)); return x * x * (3 - 2 * x); }
  function at(p) { var g = grow(p); return [54 + 32 * g, 40 + 40 * g]; }
  return friend({
    letter: "R", app: "big line down, jump to the top, little curve to the middle, slide down", box: [50, -244, 160, -2], head: at,
    strokes: [[[50, -32], [50, -232]], [[50, -32], [158, -20, 162, -138, 50, -132], [160, -232]]], draws: [[1.75, 3.1], [4.45, 8.2]], aEnds: 3.08, hop: [3.5, 4.4], bFrom: 4.83, whole: 8.5, traceFor: 7.4, says: ["“rrr,", "rrr,”"], last: "run!", at: [845, 260], jump: 10,
    a: [["Down,", 1.75]], b: [["curve,", 4.95], ["slide", 6.75], ["out,", 7.05], ["you’re", 7.45], ["done!", 7.7]], sizeB: 70,
    draw: function (ctx, t, p, a, s) {
      if (!way) { var c = a.measure([[50, 32], [158, 20, 162, 138, 50, 132]], function (q) { return q; }); CUT = c.len; way = a.measure([[50, 32], [158, 20, 162, 138, 50, 132], [160, 232]], function (q) { return q; }); }
      var y = 32 + 200 * p[0], e = way.len * p[1], w = s.whole(0), g = grow(p), h = at(p), u = a.clamp((e - CUT) / (way.len - CUT), 0, 1), kick = t > s.T.last && t < s.T.last + 1.7 ? 5 * Math.sin((t - s.T.last) * 11) : 0;
      if (w > 0) oval(ctx, 24, 176, 14 * w, 14 * w, 0, "#fff", E, 2.6);
      if (e > 0 && g < 0.97) { var z = Math.min(e, CUT); [[E, 26], [G, 20]].forEach(function (q) { a.trace(ctx, way, 0, z); a.line(ctx, q[0], q[1]); }); }
      if (u > 0) { var x1 = 58 + 98 * u, y1 = 136 + 90 * u + kick * 0.6; [[E, 35], [G, 29]].forEach(function (q) { a.path(ctx, "M58 136 L" + x1 + " " + y1, { line: q[0], w: q[1] }); }); if (u > 0.85) { var k = (u - 0.85) / 0.15; ctx.save(); ctx.translate(166, 232 + kick); ctx.scale(k, k); oval(ctx, 0, 0, 20, 11, 12, SH, SL, 2.6); a.path(ctx, "M-14 4 q14 6 32 4", { line: "#fff", w: 3 }); ctx.restore(); } }
      if (p[0] > 0.02) { [[E, 36], [G, 30]].forEach(function (q) { a.path(ctx, "M50 46 V" + Math.max(48, Math.min(226, y)), { line: q[0], w: q[1] }); }); if (w > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, w); a.path(ctx, "M54 146 V210", { line: "#fbf3fb", w: 12 }); ctx.restore(); } }
      if (w > 0) { oval(ctx, 56, 240, 22 * w, 10 * w, 0, SH, SL, 2.6); a.path(ctx, "M38 244 h" + 36 * w, { line: "#fff", w: 3 }); }
      ctx.save(); ctx.translate(h[0], h[1]); ctx.scale(0.55 + 0.45 * g, 0.55 + 0.45 * g); ctx.translate(-86, -80);
      [[62, -14], [94, 10]].forEach(function (r, i) { ctx.save(); ctx.translate(r[0], 20); ctx.rotate((r[1] + (i ? 1 : -1) * kick) * Math.PI / 180); oval(ctx, 0, -20, 11, 34, 0, G, E, 2.8); oval(ctx, 0, -18, 4.6, 23, 0, "#f3b6c4"); ctx.restore(); });
      a.path(ctx, "M34 82 C34 34 60 18 88 22 C124 24 142 52 138 84 C134 118 106 138 70 136 C46 134 34 112 34 82 Z", { fill: G, line: E, w: 2.8 }); oval(ctx, 98, 98, 25, 18, 0, "#fbf3fb"); a.eye(ctx, 73, 72, s.shut, s.look, D); a.eye(ctx, 111, 72, s.shut, s.look, D);
      a.path(ctx, "M91 86 h14 l-7 8 Z", { fill: "#e58aa0" }); a.path(ctx, "M98 95 v5 M98 100 q-6 7 -12 2 M98 100 q6 7 12 2", { line: D, w: 2.4 }); oval(ctx, 62, 92, 6, 6, 0, "#f3a9b8"); ctx.restore();
      if (w > 0) { ctx.save(); ctx.translate(50, 140); ctx.scale(w, w); ctx.translate(-50, -140); a.path(ctx, "M34 134 q20 14 46 6 l3 11 q-26 10 -50 -3 Z", { fill: "#3f8f86", line: "#1d4f49", w: 2.4 }); a.path(ctx, "M36 140 l-30 -4 l7 12 l-9 9 l34 -3 Z", { fill: "#3f8f86", line: "#1d4f49", w: 2.4 }); ctx.restore(); }
    } });
});

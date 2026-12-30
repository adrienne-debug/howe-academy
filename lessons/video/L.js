/* L, Lola the llama: her long neck goes down, then her back goes along the ground. Drawing from teaching-plans/letter-l/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.L = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#7a5a3a", W = "#f3e3c8", D = "#33200f", way = null, WOOL = [[45, 88.8], [45, 100.5], [45, 128.1], [45, 139.7], [45, 167.4], [45, 179], [45, 206.6], [45, 218.3], [54.9, 236], [74.5, 228], [94, 236], [113.8, 228], [133.4, 236]];
  function oval(ctx, x, y, rx, ry, rot, fill, line, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (rot || 0) * Math.PI / 180, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.stroke(); } }
  return friend({
    letter: "L", app: "big line down, little line across the bottom", box: [52, -238, 154, -14], head: [58, 42],
    strokes: [[[52, -32], [52, -232], [154, -232]]], draws: [[1.75, 6.8]], aEnds: 4.85, bFrom: 5.25, whole: 7.3, traceFor: 4.6, says: ["“lll,", "lll,”"], last: "llama!", at: [650, 300], jump: 7,
    a: [["Down", 1.75], ["her", 2.35], ["long", 2.65], ["neck,", 3.15]], b: [["then", 5.25], ["across", 5.45], ["to", 5.95], ["her", 6.1], ["mama!", 6.3]], sizeB: 74,
    draw: function (ctx, t, p, a, s) {
      way = way || a.measure([[52, 32], [52, 232], [154, 232]], function (q) { return q; });
      var e = way.len * p[0], w = s.whole(0), w2 = s.whole(0.15);
      if (w > 0) { [55, 85, 115, 139].forEach(function (x) { a.path(ctx, "M" + (x + 7) + " 236 V" + (236 + 19 * w), { line: E, w: 16 }); a.path(ctx, "M" + (x + 7) + " 236 V" + (236 + 19 * w), { line: "#d9bd94", w: 11.5 }); }); var wag = t > s.T.last && t < s.T.last + 1.6 ? 3 * Math.sin((t - s.T.last) * 14) : 0; oval(ctx, 170, 222 + wag, 11 * w, 11 * w, 0, W, E, 2.6); }
      if (e > 0) { a.trace(ctx, way, 0, e); a.line(ctx, E, 42); a.trace(ctx, way, 0, e); a.line(ctx, W, 36); }
      WOOL.forEach(function (q, i) { var at = i < 8 ? q[1] - 32 : 200 + q[0] - 52, z = a.clamp((e - at - 12) / 16, 0, 1); if (z > 0) { ctx.save(); ctx.globalAlpha *= z; a.path(ctx, "M" + q[0] + " " + q[1] + " q3.5 -8 7 0 q3.5 8 7 0", { line: "#d9bd94", w: 2.8 }); ctx.restore(); } });
      if (w2 > 0) { ctx.save(); ctx.translate(112, 212); ctx.scale(1, w2); ctx.translate(-112, -212); a.path(ctx, "M92 210 H132 V250 H92 Z", { fill: "#c8527a", line: "#6d2342", w: 2.6 }); a.path(ctx, "M99 212 V248 M125 212 V248", { line: "#f2c65b", w: 4, cap: "butt" }); a.path(ctx, "M112 220 l8 10 l-8 10 l-8 -10 Z", { fill: "#7fc4c0" }); ctx.restore();
        ctx.save(); ctx.translate(52, 89); ctx.scale(w2, w2); ctx.translate(-52, -89); a.path(ctx, "M36 89 H68", { line: "#6d2342", w: 12.4 }); a.path(ctx, "M36 89 H68", { line: "#c8527a", w: 7.6 }); [40, 52, 64].forEach(function (x, i) { oval(ctx, x, 98, 5, 5, 0, i === 1 ? "#7fc4c0" : "#f2c65b", "#6d2342", 1.8); }); ctx.restore(); }
      var ear = t > s.T.last && t < s.T.last + 1.6 ? 7 * Math.sin((t - s.T.last) * 11) : 0;
      [[36, -10 - ear], [66, 12 + ear]].forEach(function (r) { ctx.save(); ctx.translate(r[0], 22); ctx.rotate(r[1] * Math.PI / 180); oval(ctx, 0, -18, 7.5, 19, 0, W, E, 2.6); oval(ctx, 0, -16, 3, 11, 0, "#f0b9b0"); ctx.restore(); });
      oval(ctx, 56, 42, 31, 28, 0, W, E, 2.8); oval(ctx, 68, 52, 21, 15, 0, "#fffaf0", E, 2); a.eye(ctx, 47, 34, s.shut, s.look, D); a.eye(ctx, 71, 32, s.shut, s.look, D);
      a.path(ctx, "M62 57 q7 5 14 0", { line: D, w: 2.4 }); oval(ctx, 69, 49, 4.6, 3, 0, D); oval(ctx, 41, 49, 4.6, 4.6, 0, "#f0a58f"); oval(ctx, 40, 18, 9, 9, 0, W, E, 2.2); oval(ctx, 68, 18, 9, 9, 0, W, E, 2.2); oval(ctx, 54, 13, 11, 11, 0, W, E, 2.2);
    } });
});

/* W, Willa the wave: down, up, down, up, with a puff of foam on each top. Drawing from teaching-plans/letter-w/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.W = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#1c5f8c", G = "#4aa3d6", way = null;
  function oval(ctx, x, y, rx, ry, rot, fill, line, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (rot || 0) * Math.PI / 180, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.stroke(); } }
  function foam(ctx, a, x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); a.path(ctx, "M-20 6 a10 10 0 0 1 4 -17 a12 12 0 0 1 21 -3 a11 11 0 0 1 14 14 a8 8 0 0 1 -5 9 q-6 6 -12 0 q-6 6 -11 0 q-7 4 -11 -3 Z", { fill: "#fff", line: E, w: 2.4 }); ctx.restore(); }
  return friend({
    letter: "W", app: "big slide down, big slide up, big slide down, big slide up", box: [10, -240, 192, -6], head: [26, 46],
    strokes: [[[24, -32], [62, -232], [101, -32], [140, -232], [178, -32]]], draws: [[1.75, 7.2]], aEnds: 4.25, bFrom: 4.55, whole: 7.6, traceFor: 7.4, says: ["“w,", "w,", "w,”"], last: "wave!", at: [900, 260], jump: 10,
    a: [["Slide", 1.75], ["down,", 2.1], ["up,", 3.15]], b: [["down,", 4.6], ["up,", 5.85], ["you’re", 6.2], ["so", 6.45], ["brave!", 6.65]], sizeB: 74,
    draw: function (ctx, t, p, a, s) {
      way = way || a.measure([[24, 40], [62, 232], [101, 44], [140, 232], [178, 40]], function (q) { return q; });
      var e = way.len * p[0], L = way.len, roll = t > s.T.last && t < s.T.last + 1.7 ? 3 * Math.sin((t - s.T.last) * 11) : 0;
      if (e > 0) { a.trace(ctx, way, 0, e); a.line(ctx, E, 34); a.trace(ctx, way, 0, e); a.line(ctx, G, 29); ctx.save(); ctx.setLineDash([1, 15]); a.trace(ctx, way, 26, Math.max(26, e - 8)); a.line(ctx, "#a9dcf3", 6); ctx.restore(); }
      foam(ctx, a, 101, 42 + roll, a.pop(p[0] * 10, 5.02)); foam(ctx, a, 178, 38 - roll, 0.95 * a.pop(p[0] * 10, 9.6));
      oval(ctx, 26, 46, 23, 23, 0, G, E, 2.6); foam(ctx, a, 24, 24 - roll, 1.05); a.face(ctx, 27, 49, 0.92, s.shut, s.look, "#123a55", "#f6b3a4");
    } });
});

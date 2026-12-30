/* Z, Zuzu the zipper: she zips across, slides down and zips across, and the zipper closes behind her. Drawing from teaching-plans/letter-z/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.Z = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#7a5a10", Y = "#f2c14e", L1 = 110, L2 = Math.hypot(110, 200), way = null;
  function at(p) { var d = p[0] * (2 * L1 + L2); return d < L1 ? [46 + d, 32] : d < L1 + L2 ? [156 - 110 * (d - L1) / L2, 32 + 200 * (d - L1) / L2] : [46 + d - L1 - L2, 232]; }
  return friend({
    letter: "Z", app: "little line across the top, big slide down, little line across the bottom", box: [40, -250, 164, -14], head: at,
    strokes: [[[46, -32], [156, -32], [46, -232], [156, -232]]], draws: [[1.75, 7.0]], aEnds: 5.4, bFrom: 5.75, whole: 7.3, traceFor: 5.8, says: ["“zzz,", "zzz,”"], last: "zoom!", at: [860, 250], jump: 7,
    a: [["Across,", 1.75], ["slide", 3.15], ["down,", 3.55]], b: [["then", 5.65], ["across", 5.8], ["the", 6.2], ["room!", 6.4]], sizeB: 78,
    draw: function (ctx, t, p, a, s) {
      way = way || a.measure([[46, 32], [156, 32], [46, 232], [156, 232]], function (q) { return q; });
      var e = way.len * p[0], h = at(p), i = 1, d;
      if (e > 0) { [["#23406b", 40], ["#5f8fd0", 34], ["#2b4a78", 13]].forEach(function (c) { a.trace(ctx, way, 0, e); a.line(ctx, c[0], c[1]); }); for (d = 11.2; d < e - 4; d += 11.2, i++) { var q = a.pointAt(way, d), n = a.pointAt(way, Math.min(way.len, d + 1)), dx = n.x - q.x, dy = n.y - q.y, r = Math.hypot(dx, dy) || 1, f = i % 2 ? 1 : -1; a.path(ctx, "M" + (q.x + dy / r * f) + " " + (q.y - dx / r * f) + " L" + (q.x - dy / r * 8 * f) + " " + (q.y + dx / r * 8 * f), { line: "#f4d98a", w: 4.6 }); } }
      // the pull trails behind her as she goes
      var turn = 90 * a.smooth(a.clamp(e / 26, 0, 1)) + 119 * a.smooth(a.clamp((e - L1 + 12) / 24, 0, 1)) - 119 * a.smooth(a.clamp((e - L1 - L2 + 12) / 24, 0, 1));
      ctx.save(); ctx.translate(h[0], h[1]); ctx.save(); ctx.rotate(turn * Math.PI / 180); a.path(ctx, "M0 20 v14", { line: E, w: 6 }); a.path(ctx, "M-11 40 q0 -10 10 -10 h2 q10 0 10 10 v14 q0 10 -10 10 h-2 q-10 0 -10 -10 Z", { fill: Y, line: E, w: 2.6 }); ctx.beginPath(); ctx.arc(0, 52, 5, 0, 7); ctx.fillStyle = "#fff6df"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = E; ctx.stroke(); ctx.restore();
      a.path(ctx, "M-29 -7 q0 -19 19 -19 h20 q19 0 19 19 v12 q0 19 -19 19 h-20 q-19 0 -19 -19 Z", { fill: Y, line: E, w: 3 }); a.face(ctx, 0, 0, 1.15, s.shut, s.look, "#4a3506", "#ee9a6a"); ctx.restore();
    } });
});

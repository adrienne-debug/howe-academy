/* J, Jem the jellyfish: one long arm goes down and curls, then the cap spreads across the top. Drawing from teaching-plans/letter-j/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.J = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#5b3a86", G = "#c3a5e6", P = "#e6d5f8", way = null;
  return friend({
    letter: "J", app: "big line down, curve to the left, little line across the top", box: [48, -238, 186, -10], head: [118, 34],
    strokes: [[[118, -32], [118, -178], [118, -248, 48, -248, 48, -188]], [[78, -32], [158, -32]]], draws: [[1.75, 5.5], [6.45, 7.5]], aEnds: 5.7, bFrom: 6.1, whole: 8.0, traceFor: 5.8, says: ["“j,", "j,", "j,”"], last: "jellyfish!", at: [815, 190], jump: 9,
    a: [["Down,", 1.75], ["curl", 3.6], ["to", 4.0], ["the", 4.2], ["left,", 4.4]], b: [["then", 6.15], ["across", 6.4], ["the", 6.75], ["top,", 6.9], ["swish!", 7.2]], sizeB: 74,
    draw: function (ctx, t, p, a, s) {
      way = way || a.measure([[118, 32], [118, 178], [118, 248, 48, 248, 48, 188]], function (q) { return q; });
      var e = way.len * p[0], w = s.whole(0), sw = t > s.T.whole ? 1 : 0, L = 0.5 + 0.5 * a.smooth(a.clamp(p[1] * 4, 0, 1)), R = 0.5 + 0.5 * p[1], i, X = function (x) { return x < 118 ? 118 - (118 - x) * L : 118 + (x - 118) * R; };
      if (e > 0) { a.trace(ctx, way, 0, e); a.line(ctx, E, 31); a.trace(ctx, way, 0, e); a.line(ctx, G, 25); for (i = 0; i < 11; i++) { var d = 49 + i * 21, z = a.clamp((e - d - 8) / 12, 0, 1); if (z > 0) { var q = a.pointAt(way, d); ctx.beginPath(); ctx.arc(q.x, q.y, 5 * z, 0, 7); ctx.fillStyle = "#f3e6ff"; ctx.fill(); } } }
      if (w > 0) [66, 86, 146, 166].forEach(function (x, i) { var v = 4 * Math.sin((t - s.T.whole) * 3.2 + i) * sw, d = "M" + x + " 52 q" + (-7 + v) + " " + 12 * w + " 0 " + 21 * w + " q" + (7 + v) + " " + 10 * w + " " + v + " " + 20 * w; a.path(ctx, d, { line: E, w: 9 }); a.path(ctx, d, { line: P, w: 5 }); });
      ctx.beginPath(); ctx.moveTo(X(50), 56); ctx.bezierCurveTo(X(46), 10, X(80), 2, 118, 2); ctx.bezierCurveTo(X(156), 2, X(190), 10, X(186), 56); for (i = 0; i < 8; i++) ctx.quadraticCurveTo(X(186 - 17 * i - 8.5), 67, X(186 - 17 * (i + 1)), 56); ctx.closePath(); ctx.fillStyle = G; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = 2.8; ctx.strokeStyle = E; ctx.stroke();
      if (w > 0) [[70, 26, 5], [84, 14, 3.4], [160, 22, 5], [148, 12, 3]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], c[2] * w, 0, 7); ctx.fillStyle = P; ctx.fill(); });
      a.face(ctx, 118, 34, 1.15, s.shut, s.look, "#3a2160", "#f28ab0");
      [[34, 120, 6, 0], [22, 98, 4, 0.2], [164, 150, 6, 0.1], [176, 126, 4, 0.3]].forEach(function (b) { var z = s.whole(b[3]); if (z <= 0) return; ctx.beginPath(); ctx.arc(b[0], b[1], b[2] * z, 0, 7); ctx.fillStyle = "#e2f2fb"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#7fb3d0"; ctx.stroke(); });
    } });
});

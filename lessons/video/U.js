/* U, Upsy the umbrella: upside down, she goes down, curves and comes back up, and the rain fills her like a cup. Drawing from teaching-plans/letter-u/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.U = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#5a2a6b", P = ["#e98a7a", "#f3c65b", "#7fb7a6", "#b58ac9"], N = 12, way = null;
  function oval(ctx, x, y, rx, ry, rot, fill, line, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (rot || 0) * Math.PI / 180, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.stroke(); } }
  function drop(ctx, a, x, y, z) { if (z <= 0) return; ctx.save(); ctx.translate(x, y + 12); ctx.scale(z, z); a.path(ctx, "M0 -12 c-9 13 -5 19 0 19 c5 0 9 -6 0 -19 Z", { fill: "#7fbfe0", line: "#3d7fa6", w: 1.8 }); ctx.restore(); }
  return friend({
    letter: "U", app: "big line down, turn, big line up", box: [46, -268, 156, -18], head: [101, 176],
    strokes: [[[46, -32], [46, -166], [46, -254, 156, -254, 156, -166], [156, -32]]], draws: [[1.75, 6.6]], aEnds: 4.35, bFrom: 4.7, whole: 7.2, traceFor: 5.2, says: ["“uh,", "uh,", "uh,”"], last: "up!", at: [800, 240], jump: 17,
    a: [["Down,", 1.75], ["curve,", 3.1]], b: [["and", 4.7], ["go", 4.85], ["back", 5.05], ["to", 5.35], ["the", 5.5], ["top,", 5.7]], b2: [["like", 6.05], ["a", 6.25], ["cup.", 6.35]], sizeB: 70,
    draw: function (ctx, t, p, a, s) {
      way = way || a.measure([[46, 32], [46, 166], [46, 254, 156, 254, 156, 166], [156, 32]], function (q) { return q; });
      var e = way.len * p[0], w = s.whole(0), top = 146 - 28 * a.smooth(a.prog(t, s.T.whole, s.T.last)), d = way.len / N, i;
      a.path(ctx, "M52 " + top + " q9 -8 18 0 t20 0 t20 0 t20 0 t20 0 V166 C150 246 52 246 52 166 Z", { fill: "#a9d6ee" });
      if (w > 0) { a.path(ctx, "M101 238 v" + 18 * w, { line: "#7a5a3a", w: 8 }); oval(ctx, 101, 262, 7 * w, 7 * w, 0, "#b98a5e", "#5b3a22", 2.4); [[78, 20], [118, 8], [100, 52], [134, 50], [82, 78], [120, 88]].forEach(function (q, j) { drop(ctx, a, q[0], q[1], s.whole(0.07 * j)); }); }
      if (e > 0) { a.trace(ctx, way, 0, e); a.line(ctx, E, 34); for (i = 0; i * d < e; i++) { a.trace(ctx, way, i * d, Math.min(e, (i + 1) * d + (i < N - 1 ? 0.6 : 0))); a.line(ctx, P[i % 4], 28, "butt"); } [[0, 0], [e, Math.min(N - 1, Math.floor(e / d - 0.001))]].forEach(function (q) { var c = a.pointAt(way, q[0]); ctx.beginPath(); ctx.arc(c.x, c.y, 14, 0, 7); ctx.fillStyle = P[Math.max(0, q[1]) % 4]; ctx.fill(); }); }
      a.face(ctx, 101, 180, 1.3, s.shut, s.look, "#22455c", "#f0a5a5");
    } });
});

/* V, Val the van: she drives down one side of the valley and up the other, and the road is the letter. Drawing from teaching-plans/letter-v/friend.svg. The valley is in _places.js. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.V = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#40256e", way = null;
  function at(p) { var u = p[0] * 2; return u < 1 ? [40 + 61 * u, 32 + 200 * u] : [101 + 61 * (u - 1), 232 - 200 * (u - 1)]; }
  return friend({
    letter: "V", app: "big slide down, big slide up", box: [40, -240, 162, -14], head: at,
    strokes: [[[40, -32], [101, -232], [162, -32]]], draws: [[1.75, 7.0]], aEnds: 4.35, bFrom: 4.7, whole: 7.3, traceFor: 5.6, says: ["“vvv,", "vvv,”"], last: "van!", at: [945, 330], jump: 6,
    a: [["Slide", 1.75], ["down,", 2.3]], b: [["then", 4.6], ["slide", 4.75], ["up,", 5.05]], b2: [["just", 5.5], ["as", 5.7], ["fast", 5.85], ["as", 6.15], ["you", 6.3], ["can!", 6.45]], sizeB: 70,
    draw: function (ctx, t, p, a, s) {
      way = way || a.measure([[40, 32], [101, 232], [162, 32]], function (q) { return q; });
      var e = way.len * p[0], h = at(p), k = Math.PI / 180, ang = 16 + 57 * a.smooth(a.clamp(p[0] / 0.1, 0, 1)) - 146 * a.smooth(a.clamp((p[0] - 0.44) / 0.12, 0, 1)) + 58 * a.smooth(a.clamp((p[0] - 0.9) / 0.1, 0, 1)), spin = e / 8.5;
      if (e > 0) { [["#3f4650", 34], ["#6b7280", 29]].forEach(function (c) { a.trace(ctx, way, 0, e); a.line(ctx, c[0], c[1]); }); ctx.save(); ctx.setLineDash([11, 11]); a.trace(ctx, way, 0, e); a.line(ctx, "#ffe08a", 3.4, "butt"); ctx.restore(); }
      ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang * k); ctx.scale(1.12, 1.12);
      a.path(ctx, "M-36 14 V-14 Q-36 -23 -27 -23 H12 Q20 -23 25 -14 L35 0 Q38 4 38 8 V14 Z", { fill: "#8a63c9", line: E, w: 2.8 }); a.path(ctx, "M11 -16 H15 Q18 -16 20 -12 L26 -2 H11 Z", { fill: "#e4f3fa", line: E, w: 2 }); a.path(ctx, "M-26 -16 h11 q2 0 2 2 v8 q0 2 -2 2 h-11 q-2 0 -2 -2 v-8 q0 -2 2 -2 Z M-7 -16 h11 q2 0 2 2 v8 q0 2 -2 2 h-11 q-2 0 -2 -2 v-8 q0 -2 2 -2 Z", { fill: "#e4f3fa", line: E, w: 2 });
      [-20, 21].forEach(function (x) { ctx.beginPath(); ctx.arc(x, 15, 8.5, 0, 7); ctx.fillStyle = "#2b2f36"; ctx.fill(); ctx.save(); ctx.translate(x, 15); ctx.rotate(spin); ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, 7); ctx.fillStyle = "#d7dbe0"; ctx.fill(); a.path(ctx, "M-6 0 H6", { line: "#d7dbe0", w: 1.8 }); ctx.restore(); });
      ctx.beginPath(); ctx.arc(35, 7, 3.4, 0, 7); ctx.fillStyle = "#ffe08a"; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = E; ctx.stroke();
      ctx.save(); ctx.translate(1, 2.5); ctx.scale(0.72, 0.72); a.eye(ctx, -6, 0, s.shut, s.look[0] || s.look[1] ? [0.6, 0] : [0.6, 0], "#25124a"); a.eye(ctx, 10, 0, s.shut, [0.6, 0], "#25124a"); a.path(ctx, "M-5 9 q7 6 14 0", { line: "#fff", w: 2.8 }); ctx.restore(); ctx.restore();
    } });
});

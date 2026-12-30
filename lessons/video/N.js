/* N, Nia the noodle: one noodle, down, then a slide, then up. Drawing from teaching-plans/build/big4.py (nia). */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.N = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var L = "#a8741a", G = "#f6d77a", A = null, B = null;
  return friend({
    letter: "N", app: "big line down, jump to the top, big line slides down, big line up", box: [42, -232, 159, -32], head: [42, 40],
    strokes: [[[42, -32], [42, -232]], [[42, -32], [159, -232], [159, -32]]],
    draws: [[1.75, 3.1], [4.45, 8.2]], aEnds: 3.08, hop: [3.5, 4.4], bFrom: 4.83, whole: 8.4, traceFor: 7.0, says: ["“nnn,", "nnn,”"], last: "noodle!", at: [856, 230], jump: 5,
    a: [["Down,", 1.75]], b: [["slide,", 4.9], ["then", 6.35], ["up,", 6.6], ["like", 6.95], ["a", 7.15], ["doodle.", 7.3]], sizeB: 68,
    draw: function (ctx, t, p, a, s) {
      A = A || a.measure([[42, 32], [42, 232]], function (q) { return q; }); B = B || a.measure([[42, 32], [159, 232], [159, 32]], function (q) { return q; });
      var w = s.whole(0), i;
      if (w > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, w); ctx.beginPath(); ctx.ellipse(101, 238, 100, 20, 0, 0, 7); ctx.fillStyle = "#cfe0f0"; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = "#7d9cbd"; ctx.stroke(); ctx.restore(); }
      [[L, 30], [G, 25]].forEach(function (c) { if (p[0] > 0) { a.trace(ctx, A, 0, A.len * p[0]); a.line(ctx, c[0], c[1]); } if (p[1] > 0) { a.trace(ctx, B, 0, B.len * p[1]); a.line(ctx, c[0], c[1]); } });
      if (w > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, w); a.path(ctx, "M36 224 L36 64 M56 72 L150 230 M154 214 L154 40", { line: "#fdf0bf", w: 4 });
        [[46, 120], [90, 120], [118, 166], [163, 150], [163, 92], [46, 178]].forEach(function (d) { ctx.beginPath(); ctx.ellipse(d[0], d[1], 4.6, 2.6, 35 * Math.PI / 180, 0, 7); ctx.fillStyle = "#5c9a56"; ctx.fill(); });
        a.path(ctx, "M12 238 q89 42 178 0 q-6 34 -40 34 h-98 q-34 0 -40 -34 Z", { fill: "#8db3d6", line: "#4f7499", w: 2.6 }); a.path(ctx, "M34 256 q67 18 134 0", { line: "#e6f0f9", w: 3 }); ctx.restore(); }
      ctx.save(); ctx.translate(0, s.nod); ctx.beginPath(); ctx.arc(42, 38, 25, 0, 7); ctx.fillStyle = G; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = L; ctx.stroke(); a.face(ctx, 42, 40, 0.98, s.shut, s.look, "#3a2a0a", "#f0a58f");
      ctx.translate(42, 12); ctx.rotate(-7 * Math.PI / 180); a.path(ctx, "M-11 -8 h22 a4 4 0 0 1 4 4 v8 a4 4 0 0 1 -4 4 h-22 a4 4 0 0 1 -4 -4 v-8 a4 4 0 0 1 4 -4 Z", { fill: "#fff3a6", line: "#c9a227", w: 2.2 }); ctx.restore();
    } });
});

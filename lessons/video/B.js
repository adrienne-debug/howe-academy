/* B, Bo the big boot: a tall back, hop, then around for the cuff and around for the toe. Drawing from teaching-plans/letter-b/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.B = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#6b231a", R = "#c8513f", Y = "#f2c14e", c1 = null, c2 = null;
  return friend({
    letter: "B", app: "big line down, jump to the top, little curve to the middle, little curve to the bottom", box: [50, -246, 136, -16], head: [88, 184],
    strokes: [[[50, -32], [50, -232]], [[50, -32], [142, -22, 142, -130, 50, -128], [162, -126, 164, -240, 50, -232]]], draws: [[1.75, 3.1], [4.45, 8.5]], aEnds: 3.08, hop: [3.5, 4.4], bFrom: 4.83, whole: 8.8, traceFor: 7.6, says: ["“b,", "b,", "b,”"], last: "boot!", at: [830, 220], jump: 9,
    a: [["Down,", 1.75]], b: [["then", 4.9], ["around,", 5.1], ["around,", 6.4], ["scoot!", 7.75]], sizeB: 72,
    draw: function (ctx, t, p, a, s) {
      c1 = c1 || a.measure([[50, 32], [142, 22, 142, 130, 50, 128]], function (q) { return q; }); c2 = c2 || a.measure([[50, 128], [162, 126, 164, 240, 50, 232]], function (q) { return q; });
      var y = 32 + 200 * p[0], e = (c1.len + c2.len) * p[1], w = s.whole(0), e2 = e - c1.len;
      a.path(ctx, "M28 240 H132 q10 0 10 9 v5 q0 6 -7 6 H76 v-6 H62 v6 H34 q-7 0 -7 -6 Z", { fill: "#4a3226", line: "#2c1a12", w: 2.4 });
      a.path(ctx, "M50 128 C162 126 164 240 50 232 Z", { fill: "#e58a74" }); if (e > c1.len) { ctx.save(); ctx.globalAlpha *= a.clamp((e - c1.len) / 30, 0, 1); a.path(ctx, "M50 32 C142 22 142 130 50 128 Z", { fill: "#d9705a" }); ctx.restore(); }
      if (e2 > 0) { [[E, 33], [R, 27]].forEach(function (c) { a.trace(ctx, c2, 0, e2); a.line(ctx, c[0], c[1]); }); ctx.save(); ctx.setLineDash([7, 9]); a.trace(ctx, c2, 24, Math.max(24, e2 - 16)); a.line(ctx, "#f2a08c", 4, "butt"); ctx.restore(); }
      if (e > 0) { var e1 = Math.min(e, c1.len); [["#8a765a", 33], ["#fff3df", 27]].forEach(function (c) { a.trace(ctx, c1, 0, e1); a.line(ctx, c[0], c[1]); }); ctx.save(); ctx.setLineDash([3, 10]); a.trace(ctx, c1, 22, Math.max(22, e1 - 16)); a.line(ctx, "#dcc8a4", 4, "butt"); ctx.restore(); }
      if (p[0] > 0) [[E, 33], [R, 27]].forEach(function (c) { a.path(ctx, "M50 32 V" + y, { line: c[0], w: c[1] }); });
      [62, 90, 118].forEach(function (v, i) { var z = s.whole(0.08 * i); if (z > 0) { ctx.save(); ctx.translate(50, v + 5); ctx.scale(z, z); a.path(ctx, "M-8 -5 l16 10 M8 -5 l-16 10", { line: Y, w: 3.6 }); ctx.restore(); } }); if (w > 0) [42, 58].forEach(function (x) { ctx.beginPath(); ctx.arc(x, 152, 7 * w, 0, 7); ctx.fillStyle = Y; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#7a5a10"; ctx.stroke(); });
      a.face(ctx, 88, 184, 1.15, s.shut, s.look, "#3a0f0a", "#f7b5a4");
    } });
});

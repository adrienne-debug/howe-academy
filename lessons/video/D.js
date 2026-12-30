/* D, Dill the dinosaur: his back is the straight line, his tummy is the curve. Drawing from teaching-plans/build/big4.py (dill). */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.D = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var L = "#2f6b4f", G = "#6fb98f", back = null, belly = null;
  return friend({
    letter: "D", app: "big line down, jump to the top, big curve around to the bottom", box: [50, -232, 165, -32], head: [62, 26],
    strokes: [[[50, -32], [50, -232]], [[50, -32], [69, -32], [126, -32, 165, -73, 165, -132], [165, -191, 126, -232, 69, -232], [50, -232]]],
    draws: [[1.75, 3.7], [5.05, 7.75]], aEnds: 3.68, hop: [4.1, 5.05], bFrom: 5.47, whole: 7.95, traceFor: 6.0, says: ["“d,", "d,", "d,”"], last: "dinosaur!", at: [760, 190],
    a: [["Down,", 1.75]], b: [["then", 5.5], ["curve", 5.75], ["to", 6.5], ["the", 6.7], ["floor.", 6.9]], sizeB: 78,
    draw: function (ctx, t, p, a, s) {
      back = back || a.measure([[50, 32], [50, 232]], function (q) { return q; }); belly = belly || a.measure([[50, 32], [136, 24, 172, 74, 172, 132], [172, 190, 136, 240, 50, 232]], function (q) { return q; });
      var w = s.whole(0), i;
      if (w > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, w); a.path(ctx, "M50 32 C136 24 172 74 172 132 C172 190 136 240 50 232 Z", { fill: "#f6ecc9" }); [104, 134, 164].forEach(function (y) { a.path(ctx, "M92 " + y + " q28 8 52 0", { line: "#e3d29a", w: 3 }); }); ctx.restore();
        ctx.save(); ctx.translate(44, 222); ctx.scale(w, w); ctx.translate(-44, -222); a.path(ctx, "M44 222 q-30 6 -36 -20", { line: L, w: 20 }); a.path(ctx, "M44 222 q-30 6 -36 -20", { line: G, w: 15 }); ctx.restore(); }
      for (i = 0; i < 6; i++) { var y = 76 + 27 * i, z = a.pop(t, 1.75 + 1.95 * (y - 20) / 200); if (z > 0) { ctx.save(); ctx.translate(36, y); ctx.scale(z, z); a.path(ctx, "M0 -11 L-21 0 L0 11 Z", { fill: "#f2a65a", line: "#a45a1c", w: 2.2 }); ctx.restore(); } }   // the plates pop out as the line goes past
      [[L, 32], [G, 27]].forEach(function (c) { if (p[1] > 0) { a.trace(ctx, belly, 0, belly.len * p[1]); a.line(ctx, c[0], c[1]); } if (p[0] > 0) { a.trace(ctx, back, 0, back.len * p[0]); a.line(ctx, c[0], c[1]); } });
      if (w > 0) { [[118, 46], [160, 96], [163, 150], [128, 214]].forEach(function (d) { ctx.beginPath(); ctx.arc(d[0], d[1], 4.6 * w, 0, 7); ctx.fillStyle = "#a9dcbf"; ctx.fill(); });
        [72, 118].forEach(function (x) { ctx.beginPath(); ctx.ellipse(x, 246, 19 * w, 9 * w, 0, 0, 7); ctx.fillStyle = G; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = L; ctx.stroke(); });
        ctx.save(); ctx.translate(56, 118); ctx.scale(w, w); a.path(ctx, "M0 0 q22 2 26 16", { line: L, w: 12 }); a.path(ctx, "M0 0 q22 2 26 16", { line: G, w: 7.5 }); ctx.restore(); }
      ctx.save(); ctx.translate(0, s.nod); a.path(ctx, "M24 34 C22 4 58 -4 74 8 C92 6 108 18 104 34 C100 50 72 52 52 52 C34 52 25 46 24 34 Z", { fill: G, line: L, w: 2.8 });
      a.eye(ctx, 50, 22, s.shut, s.look, "#17322a"); a.eye(ctx, 71, 22, s.shut, s.look, "#17322a"); a.path(ctx, "M66 38 q14 6 30 -4", { line: "#17322a", w: 2.5 }); ctx.beginPath(); ctx.arc(95, 20, 2, 0, 7); ctx.fillStyle = "#17322a"; ctx.fill(); ctx.beginPath(); ctx.arc(46, 35, 4, 0, 7); ctx.fillStyle = "#f0a58f"; ctx.fill(); ctx.restore();
    } });
});

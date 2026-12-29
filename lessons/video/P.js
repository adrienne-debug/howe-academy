/* P, Pom the pom-pom: the stick first, then the puff up top. Drawing from teaching-plans/build/big4.py (pom). */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.P = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var B = null;
  return friend({
    letter: "P", app: "big line down, jump to the top, little curve to the middle", box: [50, -232, 131, -32], head: [70, 60], headAt: [50, 30],
    strokes: [[[50, -32], [50, -232]], [[50, -32], [71, -32], [108, -32, 131, -50, 131, -82], [131, -114, 108, -132.5, 71, -132.5], [50, -132.5]]],
    draws: [[1.75, 3.7], [5.05, 7.6]], aEnds: 3.68, hop: [4.1, 5.05], bFrom: 5.47, whole: 7.85, traceFor: 5.6, says: ["“p,", "p,", "p,”"], last: "puff!", at: [800, 200],
    a: [["Down,", 1.75]], b: [["one", 5.5], ["small", 5.7], ["curve,", 5.95], ["that’s", 6.6], ["enough!", 6.85]], sizeB: 63,
    draw: function (ctx, t, p, a, s) {
      B = B || a.measure([[50, 32], [158, 20, 162, 142, 50, 136]], function (q) { return q; });
      var i, u, q = p[1], rnd = function (i) { var v = Math.sin(i * 12.9898) * 43758.5453; return 0.8 + 0.32 * (v - Math.floor(v)); };
      if (q > 0) { [[27, "#d9508f", 9], [20, "#f07fb2", 12]].forEach(function (r, n) { for (i = 8; i < 393; i += r[2]) { u = i / 400; var z = a.clamp((q - u) * 9, 0, 1); if (z <= 0) continue; var o = a.pointAt(B, B.len * u), dx = o.x - 74, dy = o.y - 82, d = Math.hypot(dx, dy), k = rnd(i + n) * r[0] * z; dx /= d; dy /= d;
          a.path(ctx, "M" + o.x + " " + o.y + " q" + (dx * k * 0.5 + dy * 4) + " " + (dy * k * 0.5 - dx * 4) + " " + dx * k + " " + dy * k, { line: r[1], w: 5 }); } });
        ctx.save(); ctx.globalAlpha *= a.smooth(a.prog(q, 0.45, 1)); a.path(ctx, "M50 32 C158 20 162 142 50 136 Z", { fill: "#fbd3e4" }); ctx.restore();
        a.trace(ctx, B, B.len * 0.03, B.len * Math.max(0.031, q * 0.97)); a.line(ctx, "#a72e68", 28); a.trace(ctx, B, B.len * 0.03, B.len * Math.max(0.031, q * 0.97)); a.line(ctx, "#f07fb2", 23); if (q > 0.12) { ctx.save(); ctx.setLineDash([6, 10]); a.trace(ctx, B, B.len * 0.08, B.len * Math.min(0.92, q - 0.03)); a.line(ctx, "#fbd3e4", 3.5); ctx.restore(); } }
      if (p[0] > 0) { var y1 = 32 + 202 * p[0]; a.path(ctx, "M50 32 L50 " + y1, { line: "#23406b", w: 26 }); a.path(ctx, "M50 32 L50 " + y1, { line: "#fff", w: 21 });
        ctx.save(); ctx.beginPath(); ctx.roundRect(39.5, 21.5, 21, y1 - 11, 10.5); ctx.clip(); for (var y = 44; y < 250; y += 26) a.path(ctx, "M39.5 " + (y + 8) + " L60.5 " + (y - 4) + " V" + (y + 8) + " L39.5 " + (y + 20) + " Z", { fill: "#4d7fc4" }); ctx.restore(); }
      // he starts as a little puff on top of the stick, then settles into the big one
      var m = a.smooth(a.prog(q, 0.25, 0.95)), x = 50 + 38 * m, yy = 30 + 52 * m, r = 27 * (1 - a.smooth(a.prog(q, 0.55, 0.95)));
      if (r > 0.5) { for (i = 0; i < 26; i++) { var g = i / 26 * Math.PI * 2, e = r + 9 * rnd(i) * r / 27; a.path(ctx, "M" + x + " " + yy + " L" + (x + Math.cos(g) * e) + " " + (yy + Math.sin(g) * e), { line: i % 2 ? "#d9508f" : "#f07fb2", w: 5 }); } ctx.beginPath(); ctx.arc(x, yy, r, 0, 7); ctx.fillStyle = "#fbd3e4"; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = "#a72e68"; ctx.stroke(); }
      a.face(ctx, x, yy + s.nod, 0.98, s.shut, s.look, "#5a1435", "#f28ab0");
    } });
});

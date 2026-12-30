/* K, Kiki the koala: the tree goes down, then Kiki slides in from the other top corner to hug it, and out goes her leg. Drawing from teaching-plans/letter-k/friend.svg.
 * No hop here: line 2 starts at the OTHER top corner. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.K = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#4c5563", G = "#a9b3c1", IN = 141.53, OUT = 151.38, way = null;
  function at(p) { var s = Math.min(Math.max(0, (IN + OUT) * p[1] - 39), IN - 39), f = s / IN; return [154 - 104 * f, 32 + 96 * f + 3 * f]; }   // her face slides just behind the pencil until she reaches the tree
  function heart(ctx, a, x, y, z, c, d) { if (z <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(z * d, z * d); a.path(ctx, "M0 -2 c-8 -11 -22 0 -11 11 l11 10 l11 -10 c11 -11 -3 -22 -11 -11 Z", { fill: c }); ctx.restore(); }
  return friend({
    letter: "K", app: "big line down, jump to the other top corner, slide in, slide out", box: [50, -234, 160, -16], head: at,
    strokes: [[[50, -32], [50, -232]], [[154, -32], [50, -128], [160, -232]]],
    draws: [[1.75, 3.2], [4.9, 7.8]], aEnds: 3.25, bFrom: 5.0, whole: 8.0, traceFor: 6.4, says: ["“k,", "k,", "k,”"], last: "kiss!", at: [820, 400], jump: 5,
    a: [["Down.", 1.75]], mid: { from: 3.6, to: 4.62, words: [["Other", 3.7], ["top", 3.95], ["corner,", 4.15]] }, b: [["slide", 5.1], ["in,", 5.45], ["out", 6.45], ["like", 6.8], ["this.", 7.05]], sizeB: 78,
    draw: function (ctx, t, p, a, s) {
      way = way || a.measure([[154, 32], [50, 128], [160, 232]], function (q) { return q; });
      var y = 32 + 200 * p[0], e = way.len * p[1], hugged = a.smooth(a.prog(e, IN - 6, IN + 18)), h = at(p), i;
      [[26, 28, -30], [74, 16, 28], [48, 6, 0], [20, 52, -55]].forEach(function (l, i) { var z = a.pop(t, 0.5 + 0.12 * i); if (z <= 0) return; ctx.save(); ctx.translate(48, 34); ctx.scale(z, z); ctx.translate(-48, -34); ctx.beginPath(); ctx.ellipse(l[0], l[1], 9, 20, l[2] * Math.PI / 180, 0, 7); ctx.fillStyle = "#8fbf86"; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = "#4a7a45"; ctx.stroke(); ctx.restore(); });
      a.path(ctx, "M50 32 L50 " + y, { line: "#5b3a22", w: 34 }); a.path(ctx, "M50 32 L50 " + y, { line: "#b98a5e", w: 28 });
      [[44, 60, 34], [56, 150, 30], [44, 190, 26]].forEach(function (b) { if (y > b[1] + 6) a.path(ctx, "M" + b[0] + " " + b[1] + " v" + Math.min(b[2], y - b[1]), { line: "#8f6640", w: 3.4 }); });
      if (e > IN + 24) { var u = Math.min(1, (e - IN) / OUT), lx = 50 + 110 * u - 4 * u, ly = 128 + 104 * u - 4 * u; [[E, 34], [G, 28]].forEach(function (c) { a.path(ctx, "M66 142 L" + lx + " " + ly, { line: c[0], w: c[1] }); }); if (u > 0.93) { ctx.save(); ctx.globalAlpha *= a.prog(u, 0.93, 1); a.path(ctx, "M148 220 l14 14", { line: "#7d8898", w: 15 }); ctx.restore(); } }
      if (e > 0) { var f = Math.min(1, e / IN), ax = 150 - 84 * f, ay = 36 + 78 * f; [[E, 32], [G, 26]].forEach(function (c) { a.path(ctx, "M150 36 L" + ax + " " + ay, { line: c[0], w: c[1] }); }); ctx.beginPath(); ctx.arc(152, 34, 11, 0, 7); ctx.fillStyle = "#7d8898"; ctx.fill(); }
      if (hugged > 0) { ctx.save(); ctx.translate(74, 122); ctx.scale(hugged, hugged); ctx.translate(-74, -122); ctx.beginPath(); ctx.ellipse(78, 140, 24, 26, 0, 0, 7); ctx.fillStyle = G; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = E; ctx.stroke(); ctx.beginPath(); ctx.ellipse(82, 146, 13, 15, 0, 0, 7); ctx.fillStyle = "#e8ecf1"; ctx.fill(); ctx.restore(); }
      ctx.save(); ctx.translate(h[0] - 80, h[1] - 106);
      [50, 110].forEach(function (x) { [[17, G, 1], [9.5, "#f3d3d6", 0]].forEach(function (r) { ctx.beginPath(); ctx.arc(x, 84, r[0], 0, 7); ctx.fillStyle = r[1]; ctx.fill(); if (r[2]) { ctx.lineWidth = 2.8; ctx.strokeStyle = E; ctx.stroke(); } }); });
      ctx.beginPath(); ctx.ellipse(80, 106, 31, 27, 0, 0, 7); ctx.fillStyle = G; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = E; ctx.stroke();
      a.eye(ctx, 66, 101, s.shut, s.look, "#1f2937"); a.eye(ctx, 95, 101, s.shut, s.look, "#1f2937");
      ctx.beginPath(); ctx.ellipse(80.5, 109, 7, 10, 0, 0, 7); ctx.fillStyle = "#374151"; ctx.fill(); [62, 99].forEach(function (x) { ctx.beginPath(); ctx.arc(x, 114, 5, 0, 7); ctx.fillStyle = "#f0a5a5"; ctx.fill(); });
      var kiss = a.fade(t, s.T.last - 0.1, s.T.last + 0.15, s.T.last + 1.2, s.T.last + 1.6); ctx.beginPath(); ctx.arc(81, 125, 2.6 + 1.6 * kiss, 0, 7); ctx.fillStyle = "#d9508f"; ctx.fill(); ctx.restore();
      if (hugged > 0) { ctx.save(); ctx.translate(62, 146); ctx.scale(hugged, 1); ctx.translate(-62, -146); a.path(ctx, "M36 146 h26", { line: E, w: 18 }); a.path(ctx, "M36 146 h26", { line: G, w: 13 }); ctx.restore(); }
      [[142, 122, 1, "#e8607f", 0.05], [170, 96, 0.64, "#f29bb0", 0.35]].forEach(function (v) { var g = a.smooth(a.prog(t, s.T.last + v[4], s.T.last + v[4] + 0.8)); heart(ctx, a, 88 + (v[0] - 88) * g, 125 + (v[1] - 125) * g, g > 0 ? 0.25 + 0.75 * g : 0, v[3], v[2]); });   // she blows her kiss on the word
    } });
});

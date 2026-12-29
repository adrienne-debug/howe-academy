/* A, Addie the ant: one leg slides down, the other leg slides down, and her belt goes across. Drawing from teaching-plans/letter-a/friend.svg.
 * The rhyme has no hop here (the chart says so too), so the pencil simply lifts back to her head. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.A = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#5b2140", G = "#c25b86";
  function oval(ctx, x, y, rx, ry, rot, fill, line, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (rot || 0) * Math.PI / 180, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.stroke(); } }
  return friend({
    letter: "A", noHop: true, app: "big slide down, jump to the top, big slide down, little line across", box: [42, -254, 160, 8], head: [101, 40],
    strokes: [[[101, -32], [42, -232]], [[101, -32], [160, -232]], [[62, -164], [140, -164]]], draws: [[1.75, 3.25], [3.95, 5.45], [6.35, 7.35]], aEnds: 5.6, bFrom: 6.0, whole: 7.9, traceFor: 6.2, says: ["“aaa,", "aaa,”"], last: "ant!", at: [850, 270], jump: 9,
    a: [["Slide", 1.75], ["down,", 2.15], ["slide", 3.95], ["down,", 4.35]], b: [["then", 6.05], ["across,", 6.35], ["and", 6.85], ["we", 7.0], ["chant:", 7.15]], sizeA: 76, sizeB: 74,
    draw: function (ctx, t, p, a, s) {
      var w = s.whole(0), wig = t > s.T.last && t < s.T.last + 1.7 ? 5 * Math.sin((t - s.T.last) * 12) : 0;
      [[E, 33], [G, 27]].forEach(function (c) { if (p[0] > 0) a.path(ctx, "M101 32 L" + (101 - 59 * p[0]) + " " + (32 + 200 * p[0]), { line: c[0], w: c[1] }); if (p[1] > 0) a.path(ctx, "M101 32 L" + (101 + 59 * p[1]) + " " + (32 + 200 * p[1]), { line: c[0], w: c[1] }); });
      ctx.save(); ctx.setLineDash([8, 11]); if (p[0] > 0.8) a.path(ctx, "M77 112 L64 156", { line: "#e59ab6", w: 4 }); if (p[1] > 0.8) a.path(ctx, "M125 112 L138 156", { line: "#e59ab6", w: 4 }); ctx.restore();
      if (p[2] > 0) { var x = 58 + 86 * p[2]; a.path(ctx, "M58 164 H" + x, { line: "#23406b", w: 27 }); a.path(ctx, "M58 164 H" + x, { line: "#5f8fd0", w: 21 }); }
      if (w > 0) { ctx.save(); ctx.translate(101, 164); ctx.scale(w, w); a.path(ctx, "M-13 -7 q0 -5 5 -5 h16 q5 0 5 5 v14 q0 5 -5 5 h-16 q-5 0 -5 -5 Z", { fill: "#f2c65b", line: "#7a5a10", w: 2.6 }); ctx.fillStyle = "#5f8fd0"; ctx.fillRect(-6, -6, 12, 12); ctx.restore(); oval(ctx, 34, 242, 22 * w, 11 * w, 0, "#3f8f86", "#1d4f49", 2.6); oval(ctx, 168, 242, 22 * w, 11 * w, 0, "#3f8f86", "#1d4f49", 2.6); }
      a.path(ctx, "M92 14 Q" + (86 + wig) + " -10 " + (64 + wig) + " -8 M110 14 Q" + (116 - wig) + " -10 " + (138 - wig) + " -8", { line: E, w: 5 }); oval(ctx, 62 + wig, -8, 6, 6, 0, "#f2c65b", E, 2.4); oval(ctx, 140 - wig, -8, 6, 6, 0, "#f2c65b", E, 2.4);
      oval(ctx, 101, 40, 32, 32, 0, G, E, 3); a.face(ctx, 101, 42, 1.2, s.shut, s.look, "#33101f", "#f7b9cc");
    } });
});

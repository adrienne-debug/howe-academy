/* H, Hattie and Hal: two tall friends, then their arms reach across for a hug. Drawing from teaching-plans/letter-h/friend.svg. Line 2 starts at the OTHER top corner, so no hop. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.H = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var D = "#33200f", DOG = [{ x: 46, d: 1, fur: "#c98f5a", ear: "#9c6434", line: "#6b3f1c", band: "#3f8f86" }, { x: 156, d: -1, fur: "#b4bccb", ear: "#8590a8", line: "#48536a", band: "#e0793f" }];
  function oval(ctx, x, y, rx, ry, fill, line, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.stroke(); } }
  return friend({
    letter: "H", app: "big line down, big line down, little line across the middle", box: [46, -232, 156, -32], head: function (p) { return p[0] < 1 ? [46, 42] : [156, 42]; },
    strokes: [[[46, -32], [46, -232]], [[156, -32], [156, -232]], [[46, -131], [156, -131]]], draws: [[1.75, 3.1], [3.9, 5.25], [6.05, 7.15]], aEnds: 5.35, bFrom: 5.75, whole: 7.6, traceFor: 6.0, says: ["“h,", "h,", "h,”"], last: "hug!", at: [890, 200], jump: 7,
    a: [["Down,", 1.75], ["then", 3.65], ["down,", 3.95]], b: [["then", 5.75], ["across,", 6.0], ["nice", 6.5], ["and", 6.75], ["snug.", 6.9]], sizeB: 72,
    draw: function (ctx, t, p, a, s) {
      var w = s.whole(0), hug = a.fade(t, s.T.last - 0.05, s.T.last + 0.3, s.T.last + 1.7, s.T.last + 2.2);
      DOG.forEach(function (g, i) { var y = 32 + 200 * p[i]; if (p[i] <= 0.02) return;
        a.path(ctx, "M" + g.x + " 50 V" + Math.max(52, Math.min(226, y)), { line: g.line, w: 38 }); a.path(ctx, "M" + g.x + " 50 V" + Math.max(52, Math.min(226, y)), { line: g.fur, w: 32 }); if (y > 118) a.path(ctx, "M" + (g.x + 5 * g.d) + " 112 V" + Math.min(208, y - 6), { line: "#fff6e8", w: 13 });
        if (w > 0) [-10, 10].forEach(function (x) { oval(ctx, g.x + x, 242, 12 * w, 8 * w, g.line); }); });
      if (p[2] > 0) { ctx.save(); if (p[2] < 1) { ctx.beginPath(); ctx.rect(0, 100, 46 + 116 * p[2] + 6, 60); ctx.clip(); }
        a.path(ctx, "M40 131 H108", { line: DOG[0].line, w: 28 }); a.path(ctx, "M40 131 H108", { line: DOG[0].fur, w: 22 }); a.path(ctx, "M96 131 H162", { line: DOG[1].line, w: 28 }); a.path(ctx, "M96 131 H162", { line: DOG[1].fur, w: 22 }); a.path(ctx, "M90 124 v14", { line: DOG[1].line, w: 2.6 }); ctx.restore(); }
      DOG.forEach(function (g, i) { ctx.save(); ctx.translate(g.x, 70); ctx.rotate(g.d * 0.13 * hug); ctx.translate(-46, -70); if (i) { ctx.translate(92, 0); ctx.scale(-1, 1); }
        oval(ctx, 46, 42, 30, 28, g.fur, g.line, 2.8); a.path(ctx, "M26 20 C4 18 0 62 12 78 C22 78 24 50 26 20 Z", { fill: g.ear, line: g.line, w: 2.6 }); a.path(ctx, "M66 20 C88 18 92 62 80 78 C70 78 68 50 66 20 Z", { fill: g.ear, line: g.line, w: 2.6 });
        oval(ctx, 50, 54, 15, 11, "#fff6e8"); oval(ctx, 50, 48, 6, 4.4, D); a.path(ctx, "M44 56 q6 6 12 0", { line: D, w: 2.4 }); var k = i ? [-s.look[0], s.look[1]] : s.look, sh = Math.max(s.shut, hug > 0.6 ? 1 : 0); a.eye(ctx, 37, 35, sh, k, D); a.eye(ctx, 57, 35, sh, k, D);
        if (w > 0) { ctx.save(); ctx.translate(46, 81); ctx.scale(w, w); ctx.translate(-46, -81); a.path(ctx, "M32 81 H60", { line: g.line, w: 12.2 }); a.path(ctx, "M32 81 H60", { line: g.band, w: 7.8 }); ctx.restore(); } ctx.restore(); });
      var z = a.pop(t, s.T.last); if (z > 0) { ctx.save(); ctx.translate(101, 104); ctx.scale(z, z); ctx.translate(-101, -104); a.path(ctx, "M101 98 c-9 -12 -24 0 -12 12 l12 11 l12 -11 c12 -12 -3 -24 -12 -12 Z", { fill: "#e8607f" }); ctx.restore(); }
    } });
});

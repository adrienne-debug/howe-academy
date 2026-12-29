/* C, Cam the cat: he curls round to the left and stops before he closes. Drawing from teaching-plans/letter-c/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.C = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#4b4458", G = "#8f86a3", way = null;
  function oval(ctx, x, y, rx, ry, rot, fill, line, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (rot || 0) * Math.PI / 180, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.stroke(); } }
  return friend({
    letter: "C", app: "big curve around, stop at the bottom", box: [40, -240, 186, -8], head: [150, 58],
    strokes: [[[152, -64], [142, -40, 124, -28, 102, -28], [66, -28, 46, -70, 46, -131], [46, -192, 66, -234, 102, -234], [124, -234, 142, -222, 153, -198]]], draws: [[1.75, 6.5]], aEnds: 4.45, bFrom: 4.8, whole: 7.0, traceFor: 4.6, says: ["“c,", "c,", "c,”"], last: "cat!", at: [850, 250], jump: 8,
    a: [["One", 1.75], ["big", 2.05], ["curve", 2.35], ["to", 3.2], ["the", 3.4], ["left,", 3.6]], b: [["and", 4.75], ["we", 4.95], ["stop", 5.2], ["just", 5.8], ["like", 6.0], ["that.", 6.2]], sizeA: 74, sizeB: 72,
    draw: function (ctx, t, p, a, s) {
      way = way || a.measure([[152, 64], [142, 40, 124, 28, 102, 28], [66, 28, 46, 70, 46, 131], [46, 192, 66, 234, 102, 234], [124, 234, 142, 222, 153, 198]], function (q) { return q; });
      var e = way.len * p[0], w = s.whole(0), wag = t > s.T.last && t < s.T.last + 1.7 ? 4 * Math.sin((t - s.T.last) * 11) : 0;
      if (e > 0) { a.trace(ctx, way, 0, e); a.line(ctx, E, 36); a.trace(ctx, way, 0, e); a.line(ctx, G, 30);
        [[55.2, 38.7, 64.1, 45.3], [41, 67, 51.4, 70.5], [34.3, 96.2, 45.2, 97.7], [32.1, 125.1, 43.1, 125.4], [33, 154, 43.9, 153.1], [37.6, 183.1, 48.3, 180.5], [48.2, 212, 57.9, 206.9], [69.8, 237.8, 76.2, 228.8]].forEach(function (l, i) { var z = a.clamp((e - 118 - i * 29) / 14, 0, 1); if (z > 0) { ctx.save(); ctx.globalAlpha *= z; a.path(ctx, "M" + l[0] + " " + l[1] + " L" + l[2] + " " + l[3], { line: "#6c6380", w: 6 }); ctx.restore(); } });
        var z = a.clamp((e - way.len + 30) / 26, 0, 1); if (z > 0) { ctx.save(); ctx.globalAlpha *= z; a.trace(ctx, way, way.len - 24, e); a.line(ctx, "#fff", 26); ctx.restore(); } }
      ctx.save(); ctx.translate(150, 58); ctx.rotate(wag * Math.PI / 180); ctx.translate(-150, -58);
      a.path(ctx, "M142 32 L123 12 L119 50 Z M158 32 L177 12 L181 50 Z", { fill: G, line: E, w: 2.8 }); a.path(ctx, "M135 32 L126 22 L124 42 Z M165 32 L174 22 L176 42 Z", { fill: "#f3b6c4" });
      oval(ctx, 150, 58, 33, 28, 0, G, E, 2.8); oval(ctx, 150, 69, 18, 12, 0, "#f4f0f8"); a.eye(ctx, 136, 52, s.shut, s.look, "#241d30"); a.eye(ctx, 164, 52, s.shut, s.look, "#241d30");
      a.path(ctx, "M145 62 h10 l-5 6 Z", { fill: "#e58aa0" }); a.path(ctx, "M142 70 q4 4 8 0 q4 4 8 0", { line: "#241d30", w: 2.3 }); a.path(ctx, "M128 66 l-18 -4 M128 72 l-18 4 M172 66 l18 -4 M172 72 l18 4", { line: E, w: 1.8 }); ctx.restore();
    } });
});

/* O, Ollie the otter: he curls all the way round, nose to tail. Drawing from teaching-plans/letter-o/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.O = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#5b3a22", G = "#a8744b", C = "#e6c9a3", D = "#3a2414", way = null;
  function oval(ctx, x, y, rx, ry, rot, fill, line, w) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (rot || 0) * Math.PI / 180, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (line) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.stroke(); } }
  return friend({
    letter: "O", app: "big curve all the way around, close it at the top", box: [42, -246, 164, 4], head: [100, 34],
    strokes: [[[103, -28], [66, -28, 42, -72, 42, -131], [42, -190, 66, -234, 103, -234], [140, -234, 164, -190, 164, -131], [164, -72, 140, -28, 103, -28]]], draws: [[1.75, 6.7]], aEnds: 3.7, bFrom: 4.05, whole: 7.2, traceFor: 5.0, says: ["“ah,", "ah,", "ah,”"], last: "otter!", at: [810, 230], jump: 7,
    a: [["One", 1.75], ["big", 2.05], ["curve,", 2.35]], b: [["all", 4.1], ["the", 4.35], ["way", 4.55], ["round", 4.85], ["in", 5.8], ["the", 5.95], ["water.", 6.15]], sizeB: 66,
    draw: function (ctx, t, p, a, s) {
      way = way || a.measure([[103, 28], [66, 28, 42, 72, 42, 131], [42, 190, 66, 234, 103, 234], [140, 234, 164, 190, 164, 131], [164, 72, 140, 28, 103, 28]], function (q) { return q; });
      var L = way.len, e = L * p[0], w = s.whole(0), pat = t > s.T.last && t < s.T.last + 1.7 ? 5 * Math.sin((t - s.T.last) * 11) : 0;
      if (e > 0) { a.trace(ctx, way, 0, e); a.line(ctx, E, 35); a.trace(ctx, way, 0, e); a.line(ctx, G, 30); if (e > 40) { a.trace(ctx, way, 26, Math.min(L * 0.72, e - 12)); a.line(ctx, C, 10); }
        if (e > L * 0.84) { a.trace(ctx, way, L * 0.84, Math.min(e, L)); a.line(ctx, E, 21); a.trace(ctx, way, L * 0.82, Math.min(e, L)); a.line(ctx, G, 16); } }
      if (w > 0) [[138, 195.1], [148.4, 148.8]].forEach(function (f, i) { oval(ctx, f[0], f[1], 12 * w, 7 * w, 25 + (i ? 1 : -1) * pat * 2, "#8a5a36", E, 2.2); });
      oval(ctx, 80, 17, 7, 7, 0, G, E, 2.4); oval(ctx, 120, 17, 7, 7, 0, G, E, 2.4); oval(ctx, 100, 34, 29, 25, 0, G, E, 2.6); oval(ctx, 100, 43, 17, 12, 0, C); a.eye(ctx, 87, 27, s.shut, s.look, D); a.eye(ctx, 113, 27, s.shut, s.look, D); oval(ctx, 100, 37, 5, 3.6, 0, D);
      a.path(ctx, "M94 45 q6 5 12 0", { line: D, w: 2.3 }); a.path(ctx, "M86 42 l-15 -2 M86 46 l-14 4 M114 42 l15 -2 M114 46 l14 4", { line: E, w: 1.3 });
    } });
});

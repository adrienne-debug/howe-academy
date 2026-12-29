/* Y, Yara the yarn: a short strand, then a long one from the OTHER top corner that slides all the way down to her. Drawing from teaching-plans/letter-y/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.Y = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#8a2f4f", G = "#ee8fa9", P = "#fbd0db", M1 = null, M2 = null;
  function strand(ctx, a, m, e, slope) { a.trace(ctx, m, 0, e); a.line(ctx, E, 31); a.trace(ctx, m, 0, e); a.line(ctx, G, 25); for (var d = 13; d < e - 6; d += 13) { var q = a.pointAt(m, d); a.path(ctx, "M" + (q.x - slope[0]) + " " + (q.y - slope[1]) + " L" + (q.x + slope[0]) + " " + (q.y + slope[1]), { line: P, w: 3 }); } }
  return friend({
    letter: "Y", app: "little slide down to the middle, jump to the other top corner, big slide down to the left", box: [40, -258, 166, -20], head: [54, 220],
    strokes: [[[46, -32], [107, -132]], [[160, -32], [54, -232]]], draws: [[1.75, 3.5], [5.05, 7.4]], aEnds: 3.65, bFrom: 5.2, whole: 7.75, traceFor: 5.6, says: ["“y,", "y,", "y,”"], last: "yarn!", at: [870, 250], jump: 8,
    a: [["Short", 1.75], ["slide.", 2.2]], mid: { from: 3.9, to: 4.85, words: [["Other", 4.0], ["corner,", 4.3]] }, b: [["long", 5.25], ["slide", 5.65], ["to", 6.4], ["the", 6.55], ["barn.", 6.75]], sizeB: 78,
    draw: function (ctx, t, p, a, s) {
      M1 = M1 || a.measure([[46, 32], [107, 132]], function (q) { return q; }); M2 = M2 || a.measure([[160, 32], [54, 232]], function (q) { return q; });
      if (p[0] > 0) strand(ctx, a, M1, M1.len * p[0], [11.5, -1.2]); if (p[1] > 0) strand(ctx, a, M2, M2.len * p[1], [7, 9.4]);
      var roll = t > s.T.last && t < s.T.last + 1.7 ? 0.1 * Math.sin((t - s.T.last) * 11) : 0; ctx.save(); ctx.translate(54, 220); ctx.rotate(roll); ctx.translate(-54, -220);
      ctx.beginPath(); ctx.arc(54, 220, 37, 0, 7); ctx.fillStyle = G; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = E; ctx.stroke(); a.path(ctx, "M26 200 q30 -18 56 -2 M21 211 q34 -22 66 0 M22 236 q34 20 64 2 M30 246 q26 12 48 0", { line: P, w: 3 });
      a.face(ctx, 54, 222, 1.1, s.shut, s.look, "#4a1228", "#d9508f"); ctx.restore();
    } });
});

/* M, Mo the mountain: down, hop back, then two slides make the valley and the last side goes down. Drawing from teaching-plans/letter-m/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.M = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var E = "#33425f", G = "#7f93bd", way = null;
  function tree(ctx, a, x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y + 10); ctx.scale(k, k); ctx.translate(0, -10); a.path(ctx, "M0 -40 L15 -14 H8 L18 2 H-18 L-8 -14 H-15 Z", { fill: "#5c9a6b", line: "#2c5a3a", w: 2.4 }); ctx.fillStyle = "#7a5a3a"; ctx.fillRect(-3, 2, 6, 8); ctx.restore(); }
  function snow(ctx, a) { a.path(ctx, "M19 74 V36 C19 8 50 8 56 26 L74 84 L62 76 L54 92 L45 76 L34 90 L27 74 Z", { fill: "#ffffff", line: E, w: 2.8 }); }
  return friend({
    letter: "M", app: "big line down, jump to the top, big slide down, big slide up, big line down", box: [38, -238, 164, -18], head: [40, 46],
    strokes: [[[38, -32], [38, -232]], [[38, -32], [101, -232], [164, -32], [164, -232]]], draws: [[1.75, 3.1], [4.45, 8.75]], aEnds: 3.08, hop: [3.5, 4.4], bFrom: 4.83, whole: 9.0, traceFor: 8.0, says: ["“mmm,", "mmm,”"], last: "mountain!", at: [905, 300], jump: 6,
    a: [["Down,", 1.75]], b: [["slide,", 4.95], ["slide,", 6.0], ["down,", 7.35], ["countin’!", 7.8]], sizeB: 70,
    draw: function (ctx, t, p, a, s) {
      way = way || a.measure([[38, 32], [101, 232], [164, 32], [164, 232]], function (q) { return q; });
      var y = 32 + 200 * p[0], e = way.len * p[1], w = s.whole(0), up = a.smooth(a.prog(t, s.T.last - 0.1, s.T.last + 0.9));
      if (up > 0) { ctx.save(); ctx.beginPath(); ctx.rect(38, -30, 126, 262); ctx.clip(); ctx.translate(101, 170 - 122 * up); ctx.strokeStyle = "#f2b84b"; ctx.lineWidth = 4; ctx.lineCap = "round"; for (var i = 0; i < 10; i++) { ctx.save(); ctx.rotate(i * Math.PI / 5 + (t - s.T.last) * 0.25); ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(0, -32); ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.arc(0, 0, 19, 0, 7); ctx.fillStyle = "#ffd76a"; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = "#c9a227"; ctx.stroke(); ctx.restore(); }   // the sun comes up between the tops, on the word
      [[E, 38], [G, 32]].forEach(function (c) { if (p[0] > 0) a.path(ctx, "M38 32 V" + y, { line: c[0], w: c[1] }); if (e > 0) { a.trace(ctx, way, 0, e); a.line(ctx, c[0], c[1]); } });
      if (w > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, w); ctx.setLineDash([12, 12]); a.path(ctx, "M38 120 V218 M164 120 V218 M88 180 L99 214 M114 180 L103 214", { line: "#a9b8d8", w: 4 }); ctx.restore(); }
      snow(ctx, a); var c = a.clamp((e - 405) / 26, 0, 1); if (c > 0) { ctx.save(); ctx.translate(202, 0); ctx.scale(-1, 1); ctx.translate(38, 88); ctx.scale(c, c); ctx.translate(-38, -88); snow(ctx, a); ctx.restore(); }
      a.face(ctx, 40, 46, 0.95, s.shut, s.look, "#22304a", "#f0a5a5");
      tree(ctx, a, 8, 250, w); tree(ctx, a, 68, 254, 0.85 * s.whole(0.1)); tree(ctx, a, 134, 254, 0.85 * s.whole(0.2)); tree(ctx, a, 192, 250, s.whole(0.3));
    } });
});

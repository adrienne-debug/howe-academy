/* E, Ebby the elf: her body is the line down, then hat, hand, shoe. Drawing from teaching-plans/build/big4.py (ebby). */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.E = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var L = "#22533a", G = "#4f9e6d", SK = "#f1c7a3", SL = "#8a5a3a";
  function wipe(ctx, x0, x1, p, f) { if (p <= 0) return; ctx.save(); if (p < 1) { ctx.beginPath(); ctx.rect(x0 - 40, -60, 40 + (52 - x0) * Math.min(1, p * 12) + (x1 - 52) * p, 400); ctx.clip(); } f(); ctx.restore(); }   // shows a part from left to right, with the pencil
  return friend({
    letter: "E", app: "big line down, jump to the top, little lines across: top, middle, bottom", box: [52, -232, 133, -32], head: [52, 78],
    strokes: [[[52, -32], [52, -232]], [[52, -32], [133, -32]], [[52, -132], [130, -132]], [[52, -232], [133, -232]]],
    draws: [[1.75, 3.1], [4.45, 5.4], [5.9, 6.75], [7.25, 8.2]], aEnds: 3.08, hop: [3.5, 4.4], bFrom: 4.83, whole: 8.4, traceFor: 7.2, says: ["“eh,", "eh,", "eh,”"], last: "elf!", at: [690, 300],
    a: [["Down,", 1.75]], b: [["three", 4.95], ["across,", 5.4], ["like", 6.3], ["a", 6.55], ["shelf.", 7.25]], sizeB: 78,
    draw: function (ctx, t, p, a, s) {
      var y = 32 + 200 * p[0], w = s.whole(0);
      if (y > 98) { ["L", "G"].forEach(function (c, i) { a.path(ctx, "M52 96 L52 " + Math.min(226, y), { line: i ? G : L, w: i ? 28 : 33 }); }); }
      wipe(ctx, 52, 158, p[2], function () { a.path(ctx, "M60 131 L122 131", { line: L, w: 28 }); a.path(ctx, "M60 131 L122 131", { line: G, w: 23 }); if (p[0] >= 1) a.path(ctx, "M52 112 L52 150", { line: G, w: 24, cap: "butt" }); a.path(ctx, "M117 116 h1 a5 5 0 0 1 5 5 v20 a5 5 0 0 1 -5 5 h-1 a5 5 0 0 1 -5 -5 v-20 a5 5 0 0 1 5 -5 Z", { fill: "#fff4dc", line: L, w: 2.2 }); ctx.beginPath(); ctx.arc(136, 131, 13, 0, 7); ctx.fillStyle = SK; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = SL; ctx.stroke(); a.path(ctx, "M146 126 l10 -2", { line: SL, w: 12 }); a.path(ctx, "M146 126 l10 -2", { line: SK, w: 8 }); });
      if (w > 0) { ctx.save(); ctx.translate(52, 172); ctx.scale(w, w); ctx.translate(-52, -172); ctx.fillStyle = "#5b3a22"; ctx.fillRect(35, 166, 34, 12); ctx.lineWidth = 3; ctx.strokeStyle = "#f2c14e"; ctx.strokeRect(45, 164, 14, 16); ctx.restore(); }
      wipe(ctx, 36, 166, p[3], function () { a.path(ctx, "M36 214 H118 C140 214 148 206 148 192 C148 182 162 182 162 194 C164 224 148 246 120 246 H50 C40 246 36 240 36 230 Z", { fill: "#b5483a", line: "#6b231a", w: 2.8 }); ctx.beginPath(); ctx.arc(155, 186, 7.5, 0, 7); ctx.fillStyle = "#f2c14e"; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = "#8a6414"; ctx.stroke(); });
      ctx.save(); ctx.translate(0, s.nod);
      a.path(ctx, "M30 78 L10 66 L30 90 Z", { fill: SK, line: SL, w: 2.4 }); a.path(ctx, "M74 78 L95 66 L74 90 Z", { fill: SK, line: SL, w: 2.4 });
      ctx.beginPath(); ctx.arc(52, 76, 25, 0, 7); ctx.fillStyle = SK; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = SL; ctx.stroke(); a.face(ctx, 52, 79, 0.95, s.shut, s.look, "#3a2414", "#ee9a86");
      wipe(ctx, 22, 168, p[1], function () { a.path(ctx, "M24 56 C24 22 44 14 70 16 L150 24 C158 25 158 37 150 38 L104 46 C90 49 84 52 80 56 Z", { fill: G, line: L, w: 2.8 }); ctx.beginPath(); ctx.arc(157, 31, 10, 0, 7); ctx.fillStyle = "#f2c14e"; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = "#8a6414"; ctx.stroke(); });
      a.path(ctx, "M26 50 h52 a6 6 0 0 1 0 12 h-52 a6 6 0 0 1 0 -12 Z", { fill: "#fff4dc", line: L, w: 2.4 }); ctx.restore();
    } });
});

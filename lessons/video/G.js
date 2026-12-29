/* G, Gus the goose: he curls up round, then his wing tucks in. The only letter that says goodnight, so he falls asleep on the word. Drawing from teaching-plans/letter-g/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.G = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var L = "#3d5673", body = null;
  return friend({
    letter: "G", app: "big curve like C, up to the middle, little line across", box: [46, -234, 170, -28], head: [146, 54], sleep: true,
    strokes: [[[150, -56], [140, -38, 124, -28, 104, -28], [66, -28, 46, -70, 46, -131], [46, -192, 66, -234, 104, -234], [138, -234, 156, -196, 156, -131]], [[104, -131], [170, -131]]],
    draws: [[1.75, 5.5], [6.5, 7.5]], aEnds: 5.75, bFrom: 6.15, whole: 8.0, traceFor: 5.8, says: ["“g,", "g,", "g,”"], last: "goodnight!", at: [842, 150],
    a: [["One", 1.75], ["big", 2.05], ["curve,", 2.35], ["go", 4.6], ["up,", 4.85]], b: [["then", 6.2], ["across,", 6.5], ["tucked", 7.0], ["in", 7.25], ["tight.", 7.4]], sizeB: 72,
    draw: function (ctx, t, p, a, s) {
      body = body || a.measure([[150, 56], [140, 38, 124, 28, 104, 28], [66, 28, 46, 70, 46, 131], [46, 192, 66, 234, 104, 234], [138, 234, 156, 196, 156, 131]], function (q) { return q; });
      var w = s.whole(0), e = body.len * p[0];
      if (w > 0) { [86, 124].forEach(function (x) { ctx.beginPath(); ctx.ellipse(x, 254, 17 * w, 7 * w, 0, 0, 7); ctx.fillStyle = "#f2a13c"; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = "#a45a1c"; ctx.stroke(); }); }
      if (e > 0) { a.trace(ctx, body, 0, e); a.line(ctx, L, 33); a.trace(ctx, body, 0, e); a.line(ctx, "#ffffff", 27);
        if (e > body.len * 0.36) { ctx.save(); ctx.setLineDash([9, 12]); a.trace(ctx, body, body.len * 0.34, Math.min(e, body.len * 0.985)); a.line(ctx, "#dbe6f1", 4); ctx.restore(); } }
      if (p[1] > 0) { ctx.save(); if (p[1] < 1) { ctx.beginPath(); ctx.rect(80, 90, 24 + 88 * p[1], 80); ctx.clip(); } a.path(ctx, "M92 131 C96 116 118 114 140 116 L184 118 L174 128 L188 134 L172 140 L180 148 L138 149 C112 150 94 146 92 131 Z", { fill: "#c3d5e8", line: L, w: 2.8 }); a.path(ctx, "M106 131 L164 131", { line: "#ffffff", w: 4 }); ctx.restore(); }
      ctx.save(); ctx.translate(0, s.nod);
      a.path(ctx, "M160 52 q24 2 30 14 q-14 10 -34 6 Z", { fill: "#f2a13c", line: "#a45a1c", w: 2.6 }); a.path(ctx, "M163 63 h20", { line: "#a45a1c", w: 2 });
      ctx.beginPath(); ctx.arc(146, 54, 22, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = L; ctx.stroke();
      a.eye(ctx, 151, 50, s.shut, s.look, "#1f2937"); ctx.beginPath(); ctx.arc(146, 62, 4.6, 0, 7); ctx.fillStyle = "#f0a58f"; ctx.fill();
      var c = a.pop(t, s.T.last - 0.15); if (c > 0) { ctx.save(); ctx.translate(146, 42); ctx.scale(c, c); ctx.translate(-146, -42);   // his nightcap, on the word goodnight
        a.path(ctx, "M124 48 C124 22 146 16 166 36 Z", { fill: "#7a86c8", line: "#3a4380", w: 2.6 }); a.path(ctx, "M125 48 L167 37", { line: "#fff", w: 7 }); a.path(ctx, "M136 26 q-16 -14 -30 2", { line: "#3a4380", w: 11 }); a.path(ctx, "M136 26 q-16 -14 -30 2", { line: "#7a86c8", w: 7 }); ctx.beginPath(); ctx.arc(104, 31, 7, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = "#3a4380"; ctx.stroke(); ctx.restore(); }
      ctx.restore();
    } });
});

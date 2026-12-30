/* F, Finn the fox: down goes his body, then his nose and his sock both point right. Drawing from teaching-plans/letter-f/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.F = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var L = "#7a3512", O = "#ec8a45", D = "#33200f";
  return friend({
    letter: "F", app: "big line down, jump to the top, little lines across: top, middle", box: [52, -236, 154, -12], head: [56, 34],
    strokes: [[[52, -32], [52, -232]], [[52, -32], [154, -32]], [[52, -131], [138, -131]]],
    draws: [[1.75, 3.1], [4.45, 5.5], [6.2, 7.2]], aEnds: 3.08, hop: [3.5, 4.4], bFrom: 4.83, whole: 7.6, traceFor: 6.6, says: ["“fff,", "fff,”"], last: "fox!", at: [790, 300], jump: 6,
    a: [["Down,", 1.75]], b: [["two", 4.95], ["across,", 5.2], ["like", 6.1], ["striped", 6.35], ["socks.", 6.8]], sizeB: 64,
    draw: function (ctx, t, p, a, s) {
      var y = Math.max(60, 32 + 200 * p[0]), w = s.whole(0), m = 0.34 + 0.66 * p[1], X = function (x) { return x <= 60 ? x : 60 + (x - 60) * m; };
      function P(cmds) { return cmds.map(function (c) { return typeof c === "string" ? c : X(c[0]) + " " + c[1]; }).join(" "); }
      if (w > 0) { ctx.save(); ctx.translate(42, 214); ctx.scale(w, w); ctx.translate(-42, -214); a.path(ctx, "M42 214 C8 214 0 178 14 150", { line: L, w: 31 }); a.path(ctx, "M42 214 C8 214 0 178 14 150", { line: O, w: 25 }); a.path(ctx, "M10 162 C10 156 12 152 14 148", { line: "#fff4e6", w: 19 }); ctx.restore(); }
      if (p[0] > 0.1) { var yy = Math.min(222, y); a.path(ctx, "M52 50 L52 " + yy, { line: L, w: 35 }); a.path(ctx, "M52 50 L52 " + yy, { line: O, w: 29 }); if (yy > 104) a.path(ctx, "M56 96 L56 " + Math.min(200, yy - 6), { line: "#fff4e6", w: 13 }); }
      if (w > 0) [42, 63].forEach(function (x) { ctx.beginPath(); ctx.ellipse(x, 238, 11 * w, 8 * w, 0, 0, 7); ctx.fillStyle = "#5b2a12"; ctx.fill(); });
      if (p[2] > 0) { ctx.save(); if (p[2] < 1) { ctx.beginPath(); ctx.rect(40, 100, 12 + 98 * p[2], 60); ctx.clip(); }
        a.path(ctx, "M60 131 L132 131", { line: L, w: 26 }); a.path(ctx, "M60 131 L132 131", { line: "#fff", w: 20 }); a.path(ctx, "M60 131 L100 131", { line: O, w: 20 }); ctx.save(); ctx.beginPath(); ctx.ellipse(104, 131, 10, 10, 0, 0, 7); ctx.rect(104, 121, 28, 20); ctx.fillStyle = "#fff"; ctx.fill(); ctx.restore();
        ctx.fillStyle = "#3f7fbf"; [100, 112, 124].forEach(function (x) { ctx.fillRect(x, 121, 6, 20); }); a.path(ctx, "M136 121.8 a10 10 0 0 1 0 18.4 Z", { fill: "#3f7fbf" }); ctx.restore(); }
      a.path(ctx, "M22 26 L20 -10 L46 12 Z", { fill: O, line: L, w: 2.8 }); a.path(ctx, "M50 10 L70 -14 L76 18 Z", { fill: O, line: L, w: 2.8 }); a.path(ctx, "M27 16 L26 2 L37 12 Z M57 8 L67 -3 L69 11 Z", { fill: "#5b2a12" });
      a.path(ctx, P(["M", [22, 34], "C", [20, 12], [42, 4], [60, 8], "C", [76, 10], [84, 18], [98, 21], "L", [146, 24], "C", [158, 25], [158, 41], [146, 42], "L", [100, 47], "C", [86, 58], [72, 62], [54, 62], "C", [34, 62], [23, 50], [22, 34], "Z"]), { fill: O, line: L, w: 2.8 });
      a.path(ctx, P(["M", [50, 60], "C", [62, 49], [84, 40], [102, 37], "L", [148, 35], "C", [150, 39], [148, 41], [146, 40.6], "L", [99, 45.6], "C", [86, 56], [70, 60.6], [50, 60.4], "Z"]), { fill: "#fff4e6" });
      ctx.beginPath(); ctx.arc(X(151), 31, 9, 0, 7); ctx.fillStyle = D; ctx.fill();
      a.eye(ctx, 43, 31, s.shut, s.look, D); a.eye(ctx, 65, 30, s.shut, s.look, D); ctx.beginPath(); ctx.arc(46, 46, 4.8, 0, 7); ctx.fillStyle = "#f7b9a0"; ctx.fill();
    } });
});

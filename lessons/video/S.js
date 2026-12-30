/* S, the sleepy snake. The snake matches the printed S page (teaching-plans/letter-s/snake.svg): green, pale spots, a striped sock on its tail.
 * His head stays on the starting point and his tail stretches out along the writing path, so the tail tip moves the way the pencil does
 * and the finished snake lies the same way as on the printed page. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_places.js")); else (root.LETTERS = root.LETTERS || {}).S = make(root.LETTERS._places); })(this, function (places) {
  "use strict";
  var T = { left: 1.7, right: 4.6, lies: 7.4, whole: 7.9, line2: 7.7, sss: 8.6, last: 9.9, storyEnds: 12.4, traceFrom: 13.7, traceEnds: 17.9, end: 19.3 };
  var G = { body: "#6bb58a", edge: "#1f5a3d", spot: "#d8efdf", sock: "#fff6df", stripe: "#e07a3f", sockEdge: "#1e3a5f", cuff: "#f2b84b", ink: "#17322a", cheek: "#f0a58f", tongue: "#d9574b" };
  var GOLD, EDGE;
  var K = 600 / 206, SOCK = 78 * K;               // K: the printed page's drawing units, in our pixels

  function head(ctx, t, p, a, look) {
    var nod = 0, sleep = 0;
    ctx.save(); ctx.translate(p.x + 2 * K, p.y + 4 * K + nod); ctx.rotate(12 * Math.PI / 180 * (0.35 + 0.65 * sleep)); ctx.scale(K, K); ctx.lineCap = "round"; ctx.lineJoin = "round";
    var out = a.smooth(a.prog(t, T.sss - 0.15, T.sss + 0.2));   // the tongue comes out for "sss"
    if (out > 0) { ctx.save(); ctx.translate(14, 14); ctx.scale(out, out); ctx.translate(-14, -14); ctx.beginPath(); ctx.moveTo(14, 14); ctx.bezierCurveTo(24, 18, 26, 24, 25, 31); ctx.lineTo(20, 37); ctx.moveTo(25, 31); ctx.lineTo(31, 36); ctx.strokeStyle = G.tongue; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(3, 2, 25, 20, 0, 0, 7); ctx.fillStyle = G.body; ctx.fill(); ctx.strokeStyle = G.edge; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.globalAlpha *= 0.8; ctx.fillStyle = G.cheek; [[-13, 6], [19, 5]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], 3.6, 0, 7); ctx.fill(); }); ctx.globalAlpha /= 0.8;
    var blink = a.fade(t, 0.8, 0.88, 0.92, 1.02) + a.fade(t, 6.9, 7.0, 7.04, 7.16) + a.fade(t, 11.7, 11.78, 11.82, 11.92), open = 1 - Math.max(blink, sleep);
    [[-6, -3], [11, -3]].forEach(function (e) {
      if (open > 0.22) { ctx.beginPath(); ctx.ellipse(e[0], e[1], 4.1, 5 * open, 0, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = G.edge; ctx.stroke();
        ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(e[0] + look[0] * 1.5, e[1] + look[1] * 1.8, 2.7, 0, 7); ctx.fillStyle = G.ink; ctx.fill(); ctx.beginPath(); ctx.arc(e[0] + look[0] * 1.5 + 0.9, e[1] + look[1] * 1.8 - 1, 0.9, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.restore(); }
      else { ctx.beginPath(); ctx.moveTo(e[0] - 5, e[1] - 1); ctx.quadraticCurveTo(e[0], e[1] + 4, e[0] + 5, e[1] - 1); ctx.strokeStyle = G.ink; ctx.lineWidth = 2.4; ctx.stroke(); }
    });
    ctx.beginPath(); ctx.moveTo(-4, 9); ctx.quadraticCurveTo(3, 15, 11, 9); ctx.strokeStyle = G.ink; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.restore();
  }

  function snake(ctx, t, m, a) {
    var s = m.len * (0.5 * a.glide(a.prog(t, T.left - 0.25, T.right), 0.10) + 0.5 * a.glide(a.prog(t, T.right, T.lies), 0.10));
    var br = 1, w = 28 * K * br, e = 33 * K * br;
    var sockFrom = Math.max(0, s - SOCK), tip = a.pointAt(m, s);
    if (s > 2) {
      a.trace(ctx, m, 0, s); a.line(ctx, EDGE, e + 16);                                 // a soft edge so he shows against the night
      a.trace(ctx, m, sockFrom, s); a.line(ctx, EDGE, 37 * K * br + 16, sockFrom > 0 ? "butt" : "round"); ctx.beginPath(); ctx.arc(tip.x, tip.y, 18.5 * K * br + 8, 0, 7); ctx.fillStyle = EDGE; ctx.fill();
      if (sockFrom > 0) { a.trace(ctx, m, 0, sockFrom + 4); a.line(ctx, G.edge, e); a.trace(ctx, m, 0, sockFrom + 4); a.line(ctx, G.body, w); }
      for (var d = 34 * K; d < sockFrom - 9 * K; d += 17 * K) { a.trace(ctx, m, d, d + K); a.line(ctx, G.spot, 7 * K); }
      a.trace(ctx, m, sockFrom, s); a.line(ctx, G.sockEdge, 37 * K * br, sockFrom > 0 ? "butt" : "round");
      ctx.beginPath(); ctx.arc(tip.x, tip.y, 18.5 * K * br, 0, 7); ctx.fillStyle = G.sockEdge; ctx.fill();
      a.trace(ctx, m, sockFrom, s); a.line(ctx, G.sock, 32 * K * br, "butt");
      for (var q = 20 * K; q < SOCK - 8 * K; q += 17 * K) if (s - q > 0) { a.trace(ctx, m, Math.max(0, s - q - 8 * K), s - q); a.line(ctx, G.stripe, 32 * K * br, "butt"); }
      ctx.beginPath(); ctx.arc(tip.x, tip.y, 16 * K * br, 0, 7); ctx.fillStyle = G.stripe; ctx.fill();
      if (sockFrom > 0) { a.trace(ctx, m, sockFrom - 1.5 * K, sockFrom + 6 * K); a.line(ctx, G.sockEdge, 42 * K * br, "butt"); a.trace(ctx, m, sockFrom, sockFrom + 4.5 * K); a.line(ctx, G.cuff, 38 * K * br, "butt"); }
      var pen = 1 - a.smooth(a.prog(t, T.lies, T.lies + 0.5));                                 // the bright dot is where the pencil would be
      if (pen > 0) { ctx.save(); ctx.globalAlpha *= pen; ctx.beginPath(); ctx.arc(tip.x, tip.y, 15, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.restore(); }
    }
    var p = a.pointAt(m, 0), back = a.smooth(a.prog(t, T.lies, T.lies + 0.7)), out = a.smooth(a.prog(t, 1.1, 1.5)), dx = tip.x - p.x, dy = tip.y - p.y, r = Math.hypot(dx, dy) || 1;
    head(ctx, t, p, a, s > 2 ? [dx / r * (1 - back), dy / r * (1 - back) + back * 0.2] : [-0.7 * out, -0.4 * out]);
  }

  function arrow(ctx, x, y, ang, al) {
    if (al <= 0) return; ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(36, 0); ctx.moveTo(8, -26); ctx.lineTo(36, 0); ctx.lineTo(8, 26);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore();
  }

  function story(ctx, t, M, a) {
    GOLD = a.C.gold; EDGE = a.C.page ? "rgba(255,255,255,0)" : "#5b6290";
    ctx.save(); a.cheer(ctx, t, T.last, 540, 860, 26);
    snake(ctx, t, M[0], a);
    arrow(ctx, 262, 262, 2.2, a.fade(t, T.left, T.left + 0.4, T.right - 0.3, T.right));
    arrow(ctx, 806, 520, 0.95, a.fade(t, T.right, T.right + 0.4, T.lies - 0.3, T.lies));
    var p = a.pointAt(M[0], 0);                                                               // "sss" floats up from him
    for (var i = 0; i < 3; i++) {
      var f = a.fade(t, T.sss + i * 0.22, T.sss + 0.35 + i * 0.22, T.sss + 1.9 + i * 0.22, T.sss + 2.7 + i * 0.22), u = t - T.sss - i * 0.22;
      if (f > 0) { ctx.save(); ctx.globalAlpha *= f; ctx.fillStyle = a.C.cream; ctx.font = "700 " + (58 + i * 12) + "px " + a.FONT; ctx.textAlign = "center"; ctx.fillText("s", p.x + 128 + i * 52, p.y - 14 - i * 30 - u * 7 + Math.sin(u * 1.6 + i) * 4); ctx.restore(); }
    }
    ctx.restore();
  }

  return {
    letter: "S", place: places.S, box: [66, 7, 432, 692], times: T, story: story,
    // The middle of the app's own handwriting S: one stroke, start at the top right.
    strokes: [[[427, 631], [383, 671, 326, 692, 258, 692], [160, 692, 102, 638, 102, 552], [102, 452, 170, 402, 255, 350], [345, 295, 432, 250, 432, 163], [432, 68, 370, 7, 262, 7], [170, 7, 117, 38, 66, 89]]],
    words: [
      { from: 1.6, to: 4.25, lines: [[["Around", 1.75], ["to", 2.45], ["the", 2.7], ["left,", 2.95]]] },
      { from: 4.6, to: 7.3, size: 70, lines: [[["then", 4.65], ["the", 4.9], ["right,", 5.1], ["wide", 6.1], ["awake!", 6.4]]] },
      { from: 7.65, to: T.storyEnds, size: 78, sizes: [78, 98], lines: [[["S", 7.75], ["says", 8.1], ["“sss,", 8.65], ["sss,”", 9.25]], [["snake!", T.last, "#f2b84b"]]] },
      { from: T.storyEnds + 0.7, to: 99, size: 70, lines: [["Now", "trace", "it", "in", "the", "air."].map(function (x) { return [x, T.storyEnds + 0.7]; })] }
    ]
  };
});

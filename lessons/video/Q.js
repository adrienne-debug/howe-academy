/* Q, Quilla the quilt: her patches roll up round, then one corner sticks out. Drawing from teaching-plans/letter-q/friend.svg. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_friend.js")); else root.LETTERS.Q = make(root.LETTERS._friend); })(this, function (friend) {
  "use strict";
  var L = "#3b3f73", P = ["#e98a7a", "#f3c65b", "#7fb7a6", "#8aa6dc"], N = 16, ring = null;
  function side(m, s, off, a) { var p = a.pointAt(m, s), q = a.pointAt(m, Math.min(m.len, s + 1)), o = a.pointAt(m, Math.max(0, s - 1)), dx = q.x - o.x, dy = q.y - o.y, r = Math.hypot(dx, dy) || 1; return { x: p.x - dy / r * off, y: p.y + dx / r * off, r: Math.atan2(dy, dx) }; }
  return friend({
    letter: "Q", app: "big circle, little line", box: [42, -240, 170, -28], head: [103, 112],
    strokes: [[[103, -28], [66, -28, 42, -72, 42, -131], [42, -190, 66, -234, 103, -234], [140, -234, 164, -190, 164, -131], [164, -72, 140, -28, 103, -28]], [[122, -186], [170, -240]]],
    draws: [[1.75, 5.3], [6.1, 7.4]], aEnds: 5.35, bFrom: 5.75, whole: 7.9, traceFor: 5.8, says: ["“kw,", "kw,", "kw,”"], last: "quilt!", at: [742, 165], jump: 6,
    a: [["Around", 1.75], ["till", 3.2], ["it’s", 3.55], ["closed,", 3.9]], b: [["then", 5.85], ["a", 6.05], ["tail", 6.2], ["with", 6.6], ["a", 6.8], ["tilt.", 7.0]], sizeB: 78,
    draw: function (ctx, t, p, a, s) {
      ring = ring || a.measure([[103, 28], [66, 28, 42, 72, 42, 131], [42, 190, 66, 234, 103, 234], [140, 234, 164, 190, 164, 131], [164, 72, 140, 28, 103, 28]], function (q) { return q; });
      var e = ring.len * p[0], i, d = ring.len / N, b, g;
      ctx.beginPath(); ctx.ellipse(103, 131, 50, 92, 0, 0, 7); ctx.fillStyle = "#fdf6e6"; ctx.fill();
      if (e > 0) {
        a.trace(ctx, ring, 0, e); a.line(ctx, L, 40);
        for (i = 0; i * d < e; i++) { a.trace(ctx, ring, i * d, Math.min(e, (i + 1) * d + (i < N - 1 ? 0.6 : 0))); a.line(ctx, P[i % 4], 33, "butt"); }
        if (p[0] < 1) { b = a.pointAt(ring, 0); g = a.pointAt(ring, e); ctx.beginPath(); ctx.arc(b.x, b.y, 16.5, -Math.PI / 2, Math.PI / 2); ctx.fillStyle = P[0]; ctx.fill(); ctx.beginPath(); ctx.arc(g.x, g.y, 16.5, 0, 7); ctx.fillStyle = P[Math.min(N - 1, Math.floor(e / d)) % 4]; ctx.fill(); }
        for (i = 0; i < N; i++) { var c = (i + 0.5) * d, z = a.clamp((e - c) / 12, 0, 1); if (z <= 0) continue; var q = side(ring, c, 0, a); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r + Math.PI / 4); ctx.scale(z, z); ctx.fillStyle = "#fff6df"; if (i % 2) { ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, 7); ctx.fill(); } else ctx.fillRect(-5, -5, 10, 10); ctx.restore(); }
        [13.5, -13.5].forEach(function (o) { ctx.save(); ctx.beginPath(); for (var u = 0; u <= e; u += 2) { var v = side(ring, u, o, a); if (u) ctx.lineTo(v.x, v.y); else ctx.moveTo(v.x, v.y); } ctx.setLineDash([4, 4]); ctx.lineWidth = 1.8; ctx.strokeStyle = "#fff6df"; ctx.lineCap = "round"; ctx.stroke(); ctx.restore(); });   // the stitches
      }
      if (p[1] > 0) { ctx.save(); if (p[1] < 1) { ctx.translate(124, 181); ctx.rotate(Math.atan2(64, 53)); ctx.beginPath(); ctx.rect(-20, -60, 20 + 16 + 72 * p[1], 120); ctx.rotate(-Math.atan2(64, 53)); ctx.translate(-124, -181); ctx.clip(); }
        a.path(ctx, "M112 192 L136 170 L190 232 L164 258 Z", { fill: "#fff1c9", line: L, w: 3.2 }); a.path(ctx, "M131 213 L156 193 L174 213 L149 237 Z", { fill: "#e98a7a" }); ctx.setLineDash([4, 4]); a.path(ctx, "M119 192 L136 177 L184 232 L164 251 Z", { line: "#b5483a", w: 1.8 }); ctx.restore(); }
      a.face(ctx, 103, 112 + s.nod, 1.25, s.shut, s.look, L, "#f0a58f");
    } });
});

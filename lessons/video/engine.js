/* Letter videos: the shared engine.
 * Everything is drawn from the time t alone, on an ordinary canvas 2D context, so the same file can
 *   - draw frames that render.js turns into an MP4, or
 *   - draw live in a web page (requestAnimationFrame + drawLetter(ctx, size, t, spec)).
 * A letter's own file (letters/S.js) holds its strokes, its words with their times, and its character.
 */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.LetterVideo = make(); })(this, function () {
  "use strict";
  var V = 1080;                                   // the drawing is laid out on a 1080 x 1080 square
  var NIGHT = { skyTop: "#27315c", skyLow: "#515c93", cream: "#fff6df", guide: "rgba(255,246,223,.15)", dash: "rgba(255,246,223,.8)", gold: "#f2b84b", dot: "#2d6a4f", ink: "#fff6df" }, C = NIGHT;   // C is swapped for the letter's own place (letters/_places.js)
  var FONT = "'LV Sans','DM Sans',sans-serif";

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function prog(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function smooth(x) { return x * x * (3 - 2 * x); }
  function fade(t, a, b, c, d) { return smooth(prog(t, a, b)) * (1 - smooth(prog(t, c, d))); }   // in a..b, out c..d
  // steady pace with a soft start and stop (e = share of the time spent speeding up, and again slowing down)
  function glide(x, e) { x = clamp(x, 0, 1); var k = 1 / (1 - e); return x < e ? k * x * x / (2 * e) : x > 1 - e ? 1 - k * (1 - x) * (1 - x) / (2 * e) : k * (x - e / 2); }

  // A stroke = [[x,y], [c1x,c1y,c2x,c2y,x,y], ...] in font units (y up). Becomes evenly measured points on the square.
  function measure(stroke, map) {
    var pts = [], p0 = stroke[0], N = 80;
    pts.push(map(p0));
    for (var i = 1; i < stroke.length; i++) {
      var c = stroke[i];
      if (c.length === 2) c = [p0[0] + (c[0] - p0[0]) / 3, p0[1] + (c[1] - p0[1]) / 3, p0[0] + (c[0] - p0[0]) * 2 / 3, p0[1] + (c[1] - p0[1]) * 2 / 3, c[0], c[1]];
      for (var k = 1; k <= N; k++) {
        var u = k / N, v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u;
        pts.push(map([a * p0[0] + b * c[0] + d * c[2] + e * c[4], a * p0[1] + b * c[1] + d * c[3] + e * c[5]]));
      }
      p0 = [c[4], c[5]];
    }
    var L = [0];
    for (var j = 1; j < pts.length; j++) L.push(L[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
    return { pts: pts, at: L, len: L[L.length - 1] };
  }
  function pointAt(m, s) {
    s = clamp(s, 0, m.len); var lo = 0, hi = m.at.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (m.at[mid] <= s) lo = mid; else hi = mid; }
    var f = (s - m.at[lo]) / ((m.at[hi] - m.at[lo]) || 1), A = m.pts[lo], B = m.pts[hi];
    return { x: A[0] + (B[0] - A[0]) * f, y: A[1] + (B[1] - A[1]) * f, a: Math.atan2(B[1] - A[1], B[0] - A[0]), i: lo };
  }
  function trace(ctx, m, a, b) {                  // the part of a stroke from distance a to distance b
    a = clamp(a, 0, m.len); b = clamp(b, a, m.len);
    var A = pointAt(m, a), B = pointAt(m, b);
    ctx.beginPath(); ctx.moveTo(A.x, A.y);
    for (var i = A.i + 1; i <= B.i; i++) ctx.lineTo(m.pts[i][0], m.pts[i][1]);
    ctx.lineTo(B.x + 0.01, B.y);
  }
  function line(ctx, color, width, cap) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = cap || "round"; ctx.lineJoin = "round"; ctx.stroke(); }

  // --- shared by the letter friends, which are drawn in the printed page's own units (api.unit) ---
  function pop(t, a) { var x = prog(t, a, a + 0.4); return x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); }
  function path(ctx, d, o) { var p = new Path2D(d); if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(p); } if (o.w) { ctx.lineCap = o.cap || "round"; ctx.lineJoin = "round"; ctx.lineWidth = o.w; ctx.strokeStyle = o.line; ctx.stroke(p); } }
  // the pages' sleepy face, with open eyes until shut = 1. look = where the eyes point, -1 to 1
  function face(ctx, x, y, s, shut, look, ink, cheek) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    [-8, 9].forEach(function (e) { eye(ctx, e, -2, shut, look, ink); });
    path(ctx, "M-6 8 q7 6 14 0", { line: ink, w: 2.4 }); [-15, 16].forEach(function (c) { ctx.beginPath(); ctx.arc(c, 6, 3.6, 0, 7); ctx.fillStyle = cheek; ctx.fill(); }); ctx.restore();
  }
  function eye(ctx, x, y, shut, look, ink) {
    if (shut > 0.75) return path(ctx, "M" + (x - 5) + " " + (y - 1) + " q5 5 10 0", { line: ink, w: 2.6 });
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 4.2, 5 * (1 - shut), 0, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = ink; ctx.stroke(); ctx.clip();
    ctx.beginPath(); ctx.arc(x + look[0] * 1.4, y + look[1] * 1.7, 2.8, 0, 7); ctx.fillStyle = ink; ctx.fill(); ctx.beginPath(); ctx.arc(x + look[0] * 1.4 + 0.9, y + look[1] * 1.7 - 1, 0.9, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.restore();
  }
  // the letter's sound floats up beside the friend (in pixels of the square)
  function sounds(ctx, t, from, list, x, y, step) {
    ctx.save(); var at = 0, xs = list.map(function (s, i) { ctx.font = "700 " + (60 + i * 10) + "px " + FONT; var w = ctx.measureText(s).width, c = at + w / 2; at += w + 20; return c; }); ctx.restore(); var x0 = xs[0], tall = x - x0 + at > 1075;   // too wide for the space: one above the other
    list.forEach(function (s, i) { var d = i * (step || 0.22), f = fade(t, from + d, from + 0.35 + d, from + 2.1 + d, from + 2.8 + d), u = t - from - d; if (f <= 0) return;
      ctx.save(); ctx.globalAlpha *= f; ctx.fillStyle = C.cream; ctx.font = "700 " + (60 + i * 10) + "px " + FONT; ctx.textAlign = "center"; ctx.fillText(s, tall ? x + i * 8 : x + xs[i] - x0, y + i * (tall ? 76 : -28) - u * 7); ctx.restore(); });
  }
  // the friend's little dance on the letter's own word: two soft hops and a sway, around a point on the ground
  function cheer(ctx, t, at, x, y, h) { var u = t - at; if (u <= 0 || u > 1.7) return; var v = 1 - smooth(prog(u, 1.1, 1.7)), j = Math.abs(Math.sin(u * Math.PI / 0.55)) * v, q = 0.05 * Math.cos(u * Math.PI * 2 / 0.55) * v;
    ctx.translate(x, y - h * j); ctx.rotate(0.035 * Math.sin(u * Math.PI / 0.55) * v); ctx.scale(1 + q * 0.6, 1 - q * 0.6); ctx.translate(-x, -y); }
  function pen(ctx, p, al) { if (al <= 0) return; ctx.save(); ctx.globalAlpha *= al; ctx.beginPath(); ctx.arc(p.x, p.y, 17, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.skyTop; ctx.stroke(); ctx.restore(); }

  // Between strokes the pencil is in the air. Back up to the start of the letter it HOPS (dotted arc on the left, nothing is written); anywhere else it just moves over.
  function isHop(M, i) { if (i < 1 || M.noHop) return false; var a = pointAt(M[i - 1], M[i - 1].len), b = pointAt(M[i], 0), o = pointAt(M[0], 0); return Math.hypot(b.x - o.x, b.y - o.y) < 40 && Math.hypot(a.x - b.x, a.y - b.y) > 200; }
  function airAt(a, b, hop, u) { var h = Math.hypot(b.x - a.x, b.y - a.y), cx = (a.x + b.x) / 2 - (hop ? h * 0.66 : 0), cy = (a.y + b.y) / 2 - (hop ? 0 : 0), v = 1 - u; return { x: v * v * a.x + 2 * v * u * cx + u * u * b.x, y: v * v * a.y + 2 * v * u * cy + u * u * b.y }; }
  // t0 to t1 is the whole time in the air. Returns where the dot is.
  function air(ctx, t, t0, t1, a, b, hop, wide) {
    if (!hop) return airAt(a, b, false, smooth(prog(t, t0, t1)));
    var up = t0 + 0.22 * (t1 - t0), dn = t1 - 0.12 * (t1 - t0), x = prog(t, up, dn), u = 1 - Math.pow(1 - x, 1.7), al = fade(t, up, up + 0.1, t1 + 0.35, t1 + 0.7), p = airAt(a, b, true, u);
    if (al > 0) { ctx.save(); ctx.globalAlpha *= al; ctx.fillStyle = C.gold; for (var i = 1; i < 15; i++) if (i / 15 <= u) { var q = airAt(a, b, true, i / 15); ctx.beginPath(); ctx.arc(q.x, q.y, 6.5, 0, 7); ctx.fill(); }
      if (t > dn) { var r = prog(t, dn, dn + 0.45); ctx.globalAlpha *= 1 - r; ctx.beginPath(); ctx.arc(b.x, b.y, (wide || 24) + 40 * r, 0, 7); ctx.lineWidth = 7; ctx.strokeStyle = C.gold; ctx.stroke(); } ctx.restore(); }
    var crouch = Math.sin(Math.PI * prog(t, t0, up)) - 0.7 * Math.sin(Math.PI * prog(t, up, up + 0.3)) + 0.8 * Math.sin(Math.PI * prog(t, dn, t1 + 0.12)); p.sq = crouch; p.y += Math.max(0, crouch) * 9; return p;
  }
  function hopper(ctx, p, al) { if (al <= 0) return; ctx.save(); ctx.globalAlpha *= al; ctx.translate(p.x, p.y); ctx.scale(1 + 0.3 * (p.sq || 0), 1 - 0.3 * (p.sq || 0)); ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#fff"; ctx.stroke(); ctx.restore(); }

  function sky(ctx) {
    var g = ctx.createLinearGradient(0, 0, 0, V); g.addColorStop(0, C.skyTop); g.addColorStop(1, C.skyLow);
    ctx.fillStyle = g; ctx.fillRect(0, 0, V, V);
    [[96, 420, 4], [178, 640, 3], [930, 560, 4], [866, 716, 3], [1000, 380, 3], [1006, 176, 4], [420, 60, 3], [70, 780, 3], [1010, 800, 3]].forEach(function (s) {
      ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, 7); ctx.fillStyle = "rgba(255,246,223,.55)"; ctx.fill(); });
    ctx.save(); ctx.translate(140, 140); ctx.rotate(-0.35);   // a thin moon
    ctx.beginPath(); ctx.arc(0, 0, 58, Math.PI * 0.5, Math.PI * 1.5); ctx.bezierCurveTo(-36, -34, -36, 34, 0, 58); ctx.closePath();
    ctx.fillStyle = "#f7e3ae"; ctx.fill(); ctx.restore();
  }

  // Words light up one at a time as they are said. A word is [text, time it is said].
  function words(ctx, t, ph) {
    var al = fade(t, ph.from - 0.2, ph.from, ph.to, ph.to + 0.2); if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    var size = ph.size || 78, gap = size * (ph.sizes ? 1.32 : 1.22), y0 = 962 - (ph.lines.length - 1) * gap / 2 + (ph.sizes ? 22 : ph.lines.length > 1 ? 14 : 0);
    ctx.font = "700 " + size + "px " + FONT;
    ph.lines.forEach(function (ln, r) {
      ctx.font = "700 " + ((ph.sizes && ph.sizes[r]) || size) + "px " + FONT;
      var sp = ctx.measureText(" ").width, w = ln.map(function (q) { return ctx.measureText(q[0]).width; });
      var x = (V - w.reduce(function (a, b) { return a + b; }, 0) - sp * (ln.length - 1)) / 2;
      ln.forEach(function (q, i) {
        ctx.globalAlpha = al * (0.42 + 0.58 * smooth(prog(t, q[1] - 0.12, q[1] + 0.16)));
        var cx = x + w[i] / 2, z = q[2] ? 1 + 0.16 * Math.sin(Math.PI * prog(t, q[1] - 0.05, q[1] + 0.45)) : 1; ctx.save(); ctx.translate(cx, y0 + r * gap); ctx.scale(z, z); ctx.fillStyle = q[2] || ph.color ? C.gold : C.cream; ctx.fillText(q[0], -w[i] / 2, 0); ctx.restore(); x += w[i] + sp;
      });
    });
    ctx.restore();
  }

  function hopWords(t, gap) { return ["Hop", "back", "to", "the", "top!"].map(function (w, i) { return [w, t + i * gap]; }); }

  function startDot(ctx, p, n, al) {
    ctx.save(); ctx.globalAlpha *= al; ctx.beginPath(); ctx.arc(p.x, p.y, 31, 0, 7); ctx.fillStyle = C.dot; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.page || C.cream; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "700 38px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillText(String(n), p.x, p.y + 13); ctx.restore();
  }

  function setup(spec) {
    if (spec._m) return spec._m;
    var b = spec.box, k = Math.min(600 / (b[3] - b[1]), 620 / (b[2] - b[0])), ox = V / 2 - k * (b[0] + b[2]) / 2, oy = 146 + 600 / 2 + k * (b[1] + b[3]) / 2;
    spec._m = spec.strokes.map(function (s) { return measure(s, function (p) { return [ox + k * p[0], oy - k * p[1]]; }); }); spec._m.noHop = spec.noHop; return spec._m;
  }

  // makeCanvas(w,h) gives a spare canvas; it is only used for the second in which the character fades away.
  function drawLetter(ctx, size, t, spec, makeCanvas) {
    var pl = spec.place; C = pl ? { skyTop: pl.ink, cream: pl.ink, guide: pl.guide, dash: pl.dash, gold: pl.hi, dot: NIGHT.dot, ink: pl.ink, page: "#fff" } : NIGHT;
    var M = setup(spec), T = spec.times, scene = function (c, p, al) { if (al === 1 || !makeCanvas) return p.scene(c); var l = makeCanvas(size, size), k = l.getContext("2d"); k.scale(size / V, size / V); p.scene(k); c.drawImage(l, 0, 0, V, V); }, api = { C: C, FONT: FONT, clamp: clamp, prog: prog, smooth: smooth, fade: fade, glide: glide, pointAt: pointAt, trace: trace, line: line, measure: measure, pop: pop, path: path, face: face, eye: eye, isHop: isHop, air: air, hopper: hopper, sounds: sounds, cheer: cheer, pen: pen, unit: function (c) { var b = spec.box, k = Math.min(600 / (b[3] - b[1]), 620 / (b[2] - b[0])); c.translate(V / 2 - k * (b[0] + b[2]) / 2, 446 + k * (b[1] + b[3]) / 2); c.scale(k, k); return k; } };
    ctx.save(); ctx.scale(size / V, size / V);
    if (pl) { var g = ctx.createLinearGradient(0, 0, 0, V); g.addColorStop(0, pl.top); g.addColorStop(1, pl.low); ctx.fillStyle = g; ctx.fillRect(0, 0, V, V); var there = 1 - smooth(prog(t, T.storyEnds, T.storyEnds + 0.9)); if (there > 0) { ctx.save(); ctx.globalAlpha = there; scene(ctx, pl, there); ctx.restore(); } }
    else sky(ctx);
    ctx.save(); if (T.whole) ctx.globalAlpha = 1 - fade(t, T.whole - 0.3, T.whole, T.storyEnds, T.storyEnds + 0.9);   // the guide rests while the friend is whole
    M.forEach(function (m) { trace(ctx, m, 0, m.len); line(ctx, C.guide, 74); });          // where the letter will go
    ctx.save(); ctx.setLineDash([1, 22]); M.forEach(function (m) { trace(ctx, m, 0, m.len); line(ctx, C.dash, 7); }); ctx.restore(); ctx.restore();
    // 1. the story
    var gone = smooth(prog(t, T.storyEnds, T.storyEnds + 0.9));
    if (gone === 0) spec.story(ctx, t, M, api);
    else if (gone < 1) {
      var lay = makeCanvas ? makeCanvas(size, size) : document.createElement("canvas"); lay.width = lay.height = size;
      var lc = lay.getContext("2d"); lc.scale(size / V, size / V); spec.story(lc, t, M, api);
      ctx.save(); ctx.globalAlpha = 1 - gone; ctx.drawImage(lay, 0, 0, V, V); ctx.restore();
    }
    // 2. the plain letter, slowly, stroke after stroke
    var total = M.reduce(function (a, m) { return a + m.len; }, 0), gap = function (i) { return i < 1 ? 0 : isHop(M, i) ? 1.15 : 0.55; }, gaps = M.reduce(function (a, m, i) { return a + gap(i); }, 0), span = T.traceEnds - T.traceFrom - gaps, at = T.traceFrom, tip = null, n = 0, fly = null, hopFrom = 0, hopTo = 0;
    M.forEach(function (m, i) {
      if (i) { var t0 = at, t1 = at + gap(i); if (isHop(M, i)) { hopFrom = t0; hopTo = t1; } if (t >= t0 && t < t1 + 0.7) { var f = air(ctx, t, t0, t1, pointAt(M[i - 1], M[i - 1].len), pointAt(m, 0), isHop(M, i)); if (t < t1) fly = f; } at = t1; }
      var d = span * m.len / total, x = prog(t, at, at + d);
      if (x > 0) { var s = m.len * glide(x, 0.12); trace(ctx, m, 0, s); line(ctx, C.cream, 46); tip = pointAt(m, s); n = i; }
      at += d;
    });
    var on = smooth(prog(t, T.storyEnds + 0.5, T.storyEnds + 1.1));
    if (on > 0) { startDot(ctx, pointAt(M[n], 0), n + 1, on);
      if (fly) hopper(ctx, fly, 1); else if (tip && t < T.traceEnds + 0.5) { ctx.save(); ctx.globalAlpha = 1 - smooth(prog(t, T.traceEnds, T.traceEnds + 0.5)); ctx.beginPath(); ctx.arc(tip.x, tip.y, 17, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); if (C.page) { ctx.lineWidth = 5; ctx.strokeStyle = C.page; ctx.stroke(); } ctx.restore(); } }
    spec.words.forEach(function (p) {
      if (p.trace && hopTo) { [[p.from, hopFrom - 0.32], [hopTo + 0.82, 99]].forEach(function (z) { words(ctx, t, { from: z[0], to: z[1], size: p.size, lines: p.lines }); }); words(ctx, t, { from: hopFrom + 0.1, to: hopTo + 0.4, size: 78, color: C.gold, lines: [hopWords(hopFrom + 0.1, 0.16)] }); }
      else words(ctx, t, p); });
    ctx.restore();
  }
  return { drawLetter: drawLetter, V: V, GOLD: C.gold, hopWords: hopWords };
});

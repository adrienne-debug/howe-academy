/* The Gon family videos. Same idea as engine.js: the picture depends on the time t alone, so it can be an MP4 or be drawn live.
 * Shapes, colors, faces, cheers and moves come from the printed shapes pages (teaching-plans/build/shapes.py);
 * the green side, the big orange number that turns green and the check mark come from the app's shape drill (SHAPE_SIDES in index.html). */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.GonVideo = make(); })(this, function () {
  "use strict";
  var V = 1080, GREEN = "#16a34a", ORANGE = "#c2410c", DEEP = "#1b4332", INK = "#1f2937", BG = "#fff7ed";
  var SER = "'LV Serif','Fraunces',serif", SAN = "'LV Sans','DM Sans',sans-serif", CX = 540, CY = 505, R = 240, STEP = 0.7, C1 = 1.6;
  var W = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  // n: name start, fill, line, where the corners start (degrees), which corner side 1 starts on, cheer words (after the count), move, how long the cheer lasts
  var G = {
    5: { nm: "Penta", f: "#38bdf8", s: "#0284c7", rot: -90, k: 0, cheer: [["Penta", "gon", "’s"], ["alive!"]], say: "High five!", hold: 2.7 },
    6: { nm: "Hexa", f: "#3b82f6", s: "#1d4ed8", rot: -90, k: 0, cheer: [["Hexa", "gon"], ["does"], ["tricks!"]], say: "Arms in an X!", hold: 2.7 },
    7: { nm: "Hepta", f: "#a78bfa", s: "#7c3aed", rot: -90, k: 0, cheer: [["Hepta,"], ["hepta,"], ["hepta", "gon", "!"]], say: "March seven steps!", hold: 4.2 },
    8: { nm: "Octa", f: "#22d3ee", s: "#0891b2", rot: 22.5, k: 5, cheer: [["Octa", "gon"], ["says"], ["wait!"]], say: "Stop hand up!", hold: 2.7 },
    9: { nm: "Nona", f: "#f472b6", s: "#db2777", rot: -90, k: 0, cheer: [["Nona", "gon"], ["looks"], ["fine!"]], say: "Clap nine times!", hold: 4.6 },
    10: { nm: "Deca", f: "#fb923c", s: "#ea580c", rot: 0, k: 7, cheer: [["Deca", "gon", ","], ["count"], ["again!"]], say: "Wiggle ten fingers!", hold: 3.0 }
  };
  var ODD = { 5: [[10, 12], [70, 12], [70, 42], [40, 70], [10, 42]], 6: [[5, 40], [22, 16], [58, 10], [76, 32], [58, 60], [22, 64]], 7: [[8, 30], [26, 8], [48, 24], [74, 16], [66, 50], [38, 70], [14, 58]],
    8: [[6, 24], [24, 10], [52, 16], [74, 8], [70, 40], [76, 64], [40, 56], [14, 68]], 9: [[6, 36], [16, 14], [36, 20], [50, 6], [74, 22], [66, 42], [74, 64], [42, 58], [16, 70]], 10: [[5, 30], [20, 10], [36, 22], [52, 8], [74, 18], [64, 36], [76, 56], [52, 60], [34, 72], [10, 58]] };

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function prog(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function smooth(x) { return x * x * (3 - 2 * x); }
  function ease(t, a, b) { return smooth(prog(t, a, b)); }
  function fade(t, a, b, c, d) { return ease(t, a, b) * (1 - ease(t, c, d)); }
  function pop(t, a) { var x = prog(t, a, a + 0.4); return x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); }

  function regular(n, r) { var g = G[n], q = []; for (var i = 0; i < n; i++) { var a = (g.rot + 360 * i / n) * Math.PI / 180; q.push([r * Math.cos(a), r * Math.sin(a)]); } return q.slice(g.k).concat(q.slice(0, g.k)); }
  function lopsided(n, r) {                       // the page's own lopsided shape, centred and sized to match
    var p = ODD[n], xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; }), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys), k = 2 * r * 1.04 / (x1 - x0);
    return p.map(function (q) { return [(q[0] - (x0 + x1) / 2) * k, (q[1] - (y0 + y1) / 2) * k]; });
  }
  function dist(p, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy); }
  function inside(p, q) { var c = false; for (var i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; }
  function middle(q) {                            // the roomiest spot for the face
    var best = [0, 0], bd = -1; for (var x = -120; x <= 120; x += 6) for (var y = -120; y <= 120; y += 6) { if (!inside([x, y], q)) continue; var d = 1e9; for (var i = 0; i < q.length; i++) d = Math.min(d, dist([x, y], q[i], q[(i + 1) % q.length])); d -= Math.hypot(x, y) * 0.12; if (d > bd) { bd = d; best = [x, y]; } } return best;
  }
  // the squish: corners slide to the nearest corners of the lopsided one, no corner added or lost
  var MEM = {};
  function squish(n) {
    if (MEM[n]) return MEM[n];
    var a = regular(n, R), b = lopsided(n, R), bk = 0, bd = 1e12;
    for (var k = 0; k < n; k++) { var d = 0; for (var i = 0; i < n; i++) d += Math.pow(a[i][0] - b[(i + k) % n][0], 2) + Math.pow(a[i][1] - b[(i + k) % n][1], 2); if (d < bd) { bd = d; bk = k; } }
    return (MEM[n] = { a: a, b: b, to: a.map(function (_, i) { return b[(i + bk) % n]; }), fa: [0, 0], fb: middle(b) });
  }

  function face(ctx, x, y, k, blink, happy) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = ctx.strokeStyle = INK; ctx.lineCap = "round";
    [-8, 8].forEach(function (e) { if (blink) { ctx.beginPath(); ctx.moveTo(e - 3, -4); ctx.lineTo(e + 3, -4); ctx.lineWidth = 1.6; ctx.stroke(); } else { ctx.beginPath(); ctx.arc(e, -4, 2.7, 0, 7); ctx.fill(); } });
    ctx.beginPath(); ctx.moveTo(-8, 5); ctx.quadraticCurveTo(0, 13 + happy * 3, 8, 5); if (happy > 0.5) { ctx.closePath(); ctx.fillStyle = "#7f1d1d"; ctx.fill(); } ctx.lineWidth = 2.3; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore();
  }
  function notch(q, i) { var n = q.length, a = q[(i + n - 1) % n], b = q[i], c = q[(i + 1) % n]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < 0 ? 1 : 0; }   // 1 where the corner points inward
  // body with its counted sides. lit(i) = how much of side i is green, 0 to 1. label(i) = how strongly its number shows.
  function body(ctx, q, g, lit, label, sw, fs) {
    var n = q.length, i, a, b;
    ctx.beginPath(); q.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fillStyle = g.f; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = sw * 0.5; ctx.strokeStyle = g.s; ctx.stroke();
    for (i = 0; i < n; i++) { var u = lit(i); if (u <= 0) continue; a = q[i]; b = q[(i + 1) % n]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u); ctx.lineCap = "round"; ctx.lineWidth = sw; ctx.strokeStyle = GREEN; ctx.stroke(); }
    ctx.font = "700 " + fs + "px " + SAN; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    for (i = 0; i < n; i++) { var s = label(i); if (s <= 0) continue; a = q[i]; b = q[(i + 1) % n]; var L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, o = sw / 2 + fs * 0.62;   // clockwise, so this points out
      var h = 0.5 + 0.2 * notch(q, i) - 0.2 * notch(q, (i + 1) % n);   // beside a notch the number slides away, so two numbers never read as one
      ctx.save(); ctx.translate(a[0] + (b[0] - a[0]) * h + nx * o, a[1] + (b[1] - a[1]) * h + ny * o); ctx.scale(s, s); ctx.fillStyle = "#15803d"; ctx.fillText(String(i + 1), 0, fs * 0.36); ctx.restore(); }
  }

  // --- arms, hands and feet: only for the cheer ---
  function limb(ctx, pts, g, w, bent) { [[w + 10, g.s], [w, g.f]].forEach(function (z) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); if (bent) { ctx.arcTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], 70); ctx.lineTo(pts[2][0], pts[2][1]); } else if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = z[0]; ctx.strokeStyle = z[1]; ctx.stroke(); }); }
  // a hand with exactly five fingers. side: 1 = thumb on the left, -1 = thumb on the right. wig(i) bends finger i.
  function hand(ctx, x, y, ang, side, g, k, wig) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k * side, k); ctx.lineCap = "round";
    var F = [[-34, -8, -62, -34], [-22, -28, -34, -84], [-7, -34, -10, -98], [9, -33, 15, -94], [24, -24, 38, -76]];
    [[34, g.s, 47], [22, g.f, 41]].forEach(function (z) { ctx.strokeStyle = ctx.fillStyle = z[1]; ctx.lineWidth = z[0]; F.forEach(function (f, i) { var w = wig ? wig(i) : 0; ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(f[2] + w, f[3] + Math.abs(w) * 0.4); ctx.stroke(); }); ctx.beginPath(); ctx.arc(0, 0, z[2], 0, 7); ctx.fill(); });
    ctx.restore();
  }
  function mitt(ctx, x, y, g, r) { ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.fillStyle = g.s; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g.f; ctx.fill(); }
  function limbsBehind(ctx, n, t, z) {            // t: seconds since the cheer began, z: 0 to 1, how far the arms are out
    var g = G[n], mix = function (a, b) { return [a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z]; };
    if (z <= 0) return;
    if (n === 5) { var w = Math.sin(t * 6.2) * 0.20, h = mix([170, -40], [352 + w * 60, -196]); limb(ctx, [[170, -40], [290, -60], h], g, 30); hand(ctx, h[0], h[1], 0.12 + w, 1, g, 0.95 * z);
      var e = mix([-170, -30], [-316, 96]); limb(ctx, [[-170, -30], [-290, 0], e], g, 30); mitt(ctx, e[0], e[1], g, 30); }
    if (n === 6) { var sq = Math.sin(t * 4) * 6; [1, -1].forEach(function (s) { var sh = [s * 205, -60], el = mix(sh, [s * 214, -268 + sq]), tip = mix(sh, [-s * 150, -520 + sq]); limb(ctx, [sh, el, tip], g, 46, true); mitt(ctx, tip[0], tip[1], g, 48); }); }
    if (n === 7) { [-1, 1].forEach(function (s, i) { var step = clamp(t - 0.35, 0, 7 * 0.46), up = Math.abs(Math.sin(Math.PI * step / 0.46)) * ((Math.floor(step / 0.46) % 2) === i ? 1 : 0), foot = [s * 78, 215 + 95 * z - up * 48]; limb(ctx, [[s * 78, 180], foot], g, 32); ctx.beginPath(); ctx.ellipse(foot[0] + s * 12, foot[1] + 6, 44, 25, 0, 0, 7); ctx.fillStyle = g.f; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = g.s; ctx.stroke();
      var a = mix([s * 200, 0], [s * (300 - 16 * up), 60 - up * 110]); limb(ctx, [[s * 200, 0], [s * 290, 30], a], g, 30); mitt(ctx, a[0], a[1], g, 30); }); }
    if (n === 8) { var o = mix([200, -30], [352, -150]); limb(ctx, [[200, -30], [320, -30], o], g, 30); hand(ctx, o[0], o[1], 0.05, 1, g, 1.05 * z); var q = mix([-200, 0], [-316, 110]); limb(ctx, [[-200, 0], [-300, 20], q], g, 30); mitt(ctx, q[0], q[1], g, 30); }
    if (n === 10) [-1, 1].forEach(function (s) { var p = mix([s * 200, -20], [s * 356, -150]); limb(ctx, [[s * 200, -20], [s * 330, -20], p], g, 30); hand(ctx, p[0], p[1], s * 0.10, s, g, 0.92 * z, function (i) { return Math.sin(t * 7 + i * 1.3) * 9; }); });
  }
  function limbsFront(ctx, n, t, z) { if (n !== 9 || z <= 0) return; var g = G[9], c = clamp(t - 0.4, 0, 9 * 0.42), open = c >= 9 * 0.42 || c <= 0 ? 1 : 0.5 + 0.5 * Math.cos(2 * Math.PI * c / 0.42);   // nine claps: closed at the middle of each beat
    [-1, 1].forEach(function (s) { var a = [s * 215, 40], p = [a[0] + (s * (32 + 120 * open) - a[0]) * z, a[1] + (128 - a[1]) * z]; limb(ctx, [a, [s * 255, 150], p], g, 28); mitt(ctx, p[0], p[1], g, 32); }); }

  // --- words ---
  // a word is [text] or [start, "gon", rest]; when(i) is the time it lights up
  function line(ctx, t, ws, when, y, size, al, font) {
    if (al <= 0) return; ctx.save(); ctx.font = "700 " + size + "px " + (font || SER); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    var sp = ctx.measureText(" ").width, w = ws.map(function (p) { return p.reduce(function (a, s) { return a + ctx.measureText(s).width; }, 0); }), x = (V - w.reduce(function (a, b) { return a + b; }, 0) - sp * (ws.length - 1)) / 2;
    ws.forEach(function (p, i) { ctx.globalAlpha = al * (0.3 + 0.7 * ease(t, when(i) - 0.1, when(i) + 0.15)); var u = x; p.forEach(function (s) { ctx.fillStyle = s === "gon" ? ORANGE : DEEP; ctx.fillText(s, u, y); u += ctx.measureText(s).width; }); x += w[i] + sp; }); ctx.restore();
  }
  function plain(s) { return s.split(" ").map(function (w) { var m = /^(.*?)(gon)([^a-z]*)$/i.exec(w); return m && m[1] ? [m[1], "gon", m[3]] : [w]; }); }
  function counter(ctx, k, n, al, pulse, y) { if (k < 1 || al <= 0) return; ctx.save(); ctx.globalAlpha = al; ctx.translate(CX, y || 118); ctx.scale(1 + pulse, 1 + pulse); ctx.font = "700 150px " + SER; ctx.textAlign = "center"; ctx.fillStyle = k === n ? GREEN : ORANGE; ctx.fillText(String(k), k === n ? (k > 9 ? -84 : -46) : 0, 52);
    if (k === n) { ctx.beginPath(); var o = n > 9 ? 22 : 0; ctx.moveTo(48 + o, 8); ctx.lineTo(74 + o, 36); ctx.lineTo(124 + o, -30); ctx.lineWidth = 17; ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = GREEN; ctx.stroke(); } ctx.restore(); }

  function times(n) { var e1 = C1 + n * STEP, sq = e1 + G[n].hold, c2 = sq + 1.35, e2 = c2 + n * STEP; return { c1: C1, e1: e1, sq: sq, c2: c2, e2: e2, end: e2 + 2.0 }; }
  function counted(t, c, n) { return clamp(Math.floor((t - c) / STEP + 1e-6) + 1, 0, n); }

  function draw(ctx, size, t, n) {
    var g = G[n], T = times(n), M = squish(n), m = ease(t, T.sq + 0.1, T.sq + 0.8), second = t >= T.sq, c = second ? T.c2 : T.c1, k = counted(t, c, n);
    ctx.save(); ctx.scale(size / V, size / V); ctx.fillStyle = BG; ctx.fillRect(0, 0, V, V);
    // which corners: the regular one, on its way, or the lopsided one numbered from its own first side
    var q = m <= 0 ? M.a : m >= 1 ? M.b : M.a.map(function (p, i) { return [p[0] + (M.to[i][0] - p[0]) * m, p[1] + (M.to[i][1] - p[1]) * m]; });
    var inn = ease(t, 0, 0.95), hop = Math.abs(Math.sin(prog(t, 0, 0.95) * Math.PI * 2)) * 34 * (1 - prog(t, 0, 1.0)), z = pop(t, T.e1 + 0.15) * (1 - ease(t, T.sq - 0.3, T.sq)), ct = t - T.e1 - 0.15;
    var low = z * (n === 6 ? 88 : n === 7 ? -28 : 40) + (n === 5 ? 34 * m : 0), sc = 1 - z * (n === 6 ? 0.24 : 0), sway = n === 7 ? 0 : z * Math.sin(ct * 3) * 0.025, xy = [CX - (1 - inn) * 600, CY - hop + low];
    ctx.save(); ctx.globalAlpha = 0.10; ctx.beginPath(); ctx.ellipse(xy[0], 814 + z * (n === 7 ? 22 : 0), 190, 14, 0, 0, 7); ctx.fillStyle = "#7c2d12"; ctx.fill(); ctx.restore();
    var off = second ? 1 : 1 - ease(t, T.sq - 0.3, T.sq), lab = second ? 1 : 1 - ease(t, T.e1 + 0.05, T.e1 + 0.3);
    ctx.save(); ctx.translate(xy[0], xy[1]); ctx.rotate(sway); ctx.scale(sc, sc); limbsBehind(ctx, n, ct, z);
    body(ctx, q, g, function (i) { return i < k ? (second ? ease(t, c + i * STEP, c + i * STEP + 0.22) : ease(t, c + i * STEP, c + i * STEP + 0.22) * (t < T.sq - 0.3 ? 1 : off > 0.5 ? 1 : 0)) : 0; }, function (i) { return i < k ? pop(t, c + i * STEP + 0.05) * lab : 0; }, 36, 62);
    var fc = [M.fb[0] * m, M.fb[1] * m], bl = [0.75, T.e1 - 0.4, T.sq + 1.0, T.e2 + 0.9].some(function (b) { return t > b && t < b + 0.13; });
    face(ctx, fc[0], fc[1], 5.6 - 0.5 * m, bl, Math.max(z, ease(t, T.e2, T.e2 + 0.3))); limbsFront(ctx, n, ct, z); ctx.restore();
    var last = c + (n - 1) * STEP + 0.05, pulse = k === n ? 0.16 * Math.sin(Math.PI * prog(t, last, last + 0.5)) : 0;
    counter(ctx, k, n, (second ? 1 : 1 - ease(t, T.e1 + 0.05, T.e1 + 0.3)), pulse);
    // words
    var say = function (s, a, b, y, sz, gap, f) { line(ctx, t, plain(s), function (i) { return a + 0.05 + i * (gap || 0); }, y, sz, fade(t, a - 0.25, a, b, b + 0.25), f); };
    say("Count my sides!", 0.8, T.e1 - 0.05, 960, 88, 0.2);
    line(ctx, t, g.cheer, function (i) { return T.e1 + 0.3 + i * 0.42; }, 938, n === 7 ? 80 : 90, fade(t, T.e1 + 0.2, T.e1 + 0.4, T.sq - 0.3, T.sq - 0.05));
    say(g.say, T.e1 + 1.25, T.sq - 0.3, 1024, 56, 0.16, SAN);
    say("Squish! Still " + (n === 8 ? "an " : "a ") + g.nm.toLowerCase() + "gon?", T.sq + 0.3, T.e2 - 0.05, 960, 74, 0.2);
    say(W[n] + " sides!", T.e2 + 0.2, 99, 930, 82, 0.3); say("Still " + (n === 8 ? "an " : "a ") + g.nm.toLowerCase() + "gon!", T.e2 + 0.75, 99, 1022, 82, 0.25);
    ctx.restore();
  }
  return { draw: draw, limbsBehind: limbsBehind, limbsFront: limbsFront, times: times, G: G, regular: regular, lopsided: lopsided, squish: squish, body: body, face: face, line: line, plain: plain, counter: counter, counted: counted, util: { clamp: clamp, prog: prog, ease: ease, fade: fade, pop: pop }, K: { V: V, CX: CX, CY: CY, R: R, STEP: STEP, GREEN: GREEN, ORANGE: ORANGE, DEEP: DEEP, INK: INK, BG: BG, SER: SER, SAN: SAN } };
});

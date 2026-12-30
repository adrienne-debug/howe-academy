/* What the letter friends share: timing, words, and when each stroke is drawn. The friend itself is in the letter's own file. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./_places.js")); else (root.LETTERS = root.LETTERS || {})._friend = make(root.LETTERS._places); })(this, function (places) {
  "use strict";
  // o: letter, box, strokes, app (the app's own stroke words), draws: [[from, to] for each stroke], a, b: the two halves of line 1 with times, noun: ["a","dinosaur"], says, sound(ctx,t,api), traceLen, draw(...)
  return function (o) {
    var w = o.whole, T = { whole: w, sss: w + 1.15, last: w + 1.15 + 0.5 * o.says.length + 0.25 + (o.lead ? o.lead.length * 0.24 : 0) }; T.storyEnds = T.last + 2.5; T.traceFrom = T.storyEnds + 1.3; T.traceEnds = T.traceFrom + o.traceFor; T.end = T.traceEnds + 1.4;
    return { letter: o.letter, place: places[o.letter], box: o.box, strokes: o.strokes, noHop: o.noHop, times: T, app: o.app,
      words: [{ from: 1.6, to: o.aEnds, size: o.sizeA || 78, lines: [o.a] }]
        .concat(o.hop ? [{ from: o.hop[0], to: o.hop[1], size: 78, color: "#f2b84b", lines: [["hop", "to", "the", "top,"].map(function (x, i) { return [x, o.hop[0] + 0.08 + i * 0.2]; })] }] : [])
        .concat(o.mid ? [{ from: o.mid.from, to: o.mid.to, size: o.mid.size || 78, color: "#f2b84b", lines: [o.mid.words] }] : []).concat([{ from: o.bFrom, to: w - 0.4, size: o.sizeB || 78, lines: o.b2 ? [o.b, o.b2] : [o.b] }].concat([
        { from: w + 0.15, to: T.storyEnds, size: 78, sizes: [78, o.lastSize || 98], lines: [[[o.letter, w + 0.25], ["says", w + 0.6]].concat(o.says.map(function (x, i) { return [x, T.sss + 0.5 * i]; })), (o.lead || []).map(function (x, i) { return [x, T.last - (o.lead.length - i) * 0.24]; }).concat([[o.last, T.last, "#f2b84b"]])] },
        { from: T.storyEnds + 0.7, to: 99, trace: true, size: 70, lines: [["Now", "trace", "it", "in", "the", "air."].map(function (x) { return [x, T.storyEnds + 0.7]; })] }])),
      story: function (ctx, t, M, a) {
        var p = o.draws.map(function (d) { return a.glide(a.prog(t, d[0], d[1]), 0.12); }), tip = null, al = 0;
        var fly = null, H = null, head = typeof o.head === "function" ? o.head(p) : o.head, headAt = typeof o.head === "function" ? head : o.headAt || o.head;
        o.draws.forEach(function (d, i) { if (i && t >= o.draws[i - 1][1] && t < d[0]) fly = i; if (i && a.isHop(M, i)) H = i; if (t >= d[0] - 0.25) { tip = a.pointAt(M[i], M[i].len * p[i]); al = Math.min(a.smooth(a.prog(t, d[0] - 0.25, d[0])), 1 - a.smooth(a.prog(t, d[1], d[1] + 0.2))); } });
        if (fly !== null || (H && t >= o.draws[H][0] && t < o.draws[H][0] + 0.7)) { var j = fly === null ? H : fly, f = a.air(ctx, t, o.draws[j - 1][1], o.draws[j][0], a.pointAt(M[j - 1], M[j - 1].len), a.pointAt(M[j], 0), a.isHop(M, j), 78); if (fly !== null) tip = f; }
        var shut = o.sleep ? a.smooth(a.prog(t, T.last, T.last + 0.8)) : 0, blink = [0.8, w + 0.9, T.last + 1.9].some(function (b) { return t > b && t < b + 0.14; }) ? 1 : 0;
        ctx.save(); var k = a.unit(ctx), look = [0, 0.2];
        if (tip && t < T.whole) look = null;
        if (!look) { var u = o.box, ox = 540 - k * (u[0] + u[2]) / 2, oy = 446 + k * (u[1] + u[3]) / 2, X = tip.x - (ox + k * head[0]), Y = tip.y - (oy + k * head[1]), r = Math.hypot(X, Y) || 1, f = Math.min(1, r / 60) * (1 - a.smooth(a.prog(t, T.whole - 0.3, T.whole))); look = [X / r * f, Y / r * f]; }
        if (!o.sleep) a.cheer(ctx, t, T.last, (o.box[0] + o.box[2]) / 2, 240, o.jump || 9);
        o.draw(ctx, t, p, a, { shut: Math.max(shut, blink), look: look, whole: function (d) { return a.pop(t, T.whole + (d || 0)); }, nod: o.sleep && t > T.last ? Math.sin((t - T.last) * 1.6) * 1.2 : 0, t: t, T: T }); ctx.restore();
        if (tip) { var hx = 540 - k * (o.box[0] + o.box[2]) / 2 + k * headAt[0], hy = 446 + k * (o.box[1] + o.box[3]) / 2 + k * headAt[1]; var near = Math.hypot(tip.x - hx, tip.y - hy); if (fly !== null) a.hopper(ctx, tip, a.smooth(a.prog(near, 60, 95))); else a.pen(ctx, tip, al * a.smooth(a.prog(Math.hypot(tip.x - hx, tip.y - hy), 62, 92))); }   // the dot hides while it is over the face
        a.sounds(ctx, t, T.sss, o.says.map(function (x) { return x.replace(/[,!.“”]/g, ""); }), o.at[0], o.at[1], 0.5);
      } };
  };
});

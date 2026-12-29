// draw.js — 🎨 Draw in Kids' Corner: a blank page to draw on, and each kid's 🖼 My Art shelf (her ask 2026-11-30: "add that app's
// blank-page drawing feature as a button for each kid in Kids' Corner, let kids save their pages in the app to see later, print them,
// and show Mom"; her picks 2026-11-30: saved pages in the family cloud, two Mom switches, every family).
//   · Loaded lazily (HA_LAZY_FILES.draw, LAZYSPLIT) the first time a kid taps 🎨 Draw (KCDRAW in index.html is the door) — new code,
//     born lazy, so it weighs on no device that never draws.
//   · test_src.js puts the block back at its marker in index.html (`// ⇢ draw.js: KCDRAWPAGE`) for the tests.
// ── end of header ──
// KCDRAWPAGE_START — 🎨 the Draw page and the 🖼 My Art shelf (her words + picks 2026-11-30, above). What it does:
//   · THE PAGE — a full-screen layer over Kids' Corner (nothing under it is redrawn while a kid draws). A blank sheet, 1275×1650, or
//     1650×1275 when the screen is wider than tall; marker / paint brush / pencil / eraser, a colour palette, brush sizes, ✍️ draw or
//     🪣 tap-to-fill, undo / redo, 🗑 clear (asks first), ⬅️ back to Kids' Corner. A little kid (kcLittle) gets big icon-only
//     buttons and 10 colours; nobody needs to read. No sound.
//   · THE ENGINE — coloring.js from Adrienne's coloring app (~/Desktop/coloring-app, CONTRACT.md), copied VERBATIM inside kcdEngine()
//     except its last line: it returns {create} instead of setting window.Coloring, and nothing runs until the first board is made —
//     and the lines marked "NBTCOLOR": a board can say what the last stroke was and draw it again (nbcolor.js, coloring a notebook page).
//     A blank page has one region (the whole sheet), so just before each fill tap kcdRegionAt() works out the patch the finger is
//     in from what is drawn so far (a paint bucket) and the engine fills that.
//   · AUTOSAVE — the unfinished page, per kid, on this device (IndexedDB ha-kcdraw / wip / <kid>, through a hidden blank frame: the app
//     hides window.indexedDB for the sign-in): 0.9 s after each change, when
//     the page hides, and on ⬅️. Coming back opens it again.
//   · 💾 SAVE — the page as a JPEG (composite on white, quality 0.88) goes on the device first (ha-kcdraw / art / <kid>/<id>), then
//     up to Firebase Storage kidArt/<kid>/<id>.jpg and ONE targeted record kidArt/<kid>/<id> = {ts, url, w, h} (db && !_dryRun()
//     only — a dry run uploads nothing and writes nothing). If that fails the page stays on the device with a 📱 "on this tablet
//     only" mark and goes up the next time the shelf opens. 40 pages per kid: a full shelf says so and to ask Mom — a kid's art is
//     never deleted by the app.
//   · 🖼 MY ART — this device's pages ∪ the cloud list (kidArt/<kid>, read ONCE when the shelf opens or on Save — never at boot, no
//     listener), newest first. A tap opens it big ("show Mom"): 🖨 Print (a page of its own, fit to one sheet, portrait / landscape
//     from the picture), 🎨 Keep colouring (back on the board — the device's copy, else the cloud copy: Storage links answer with
//     Access-Control-Allow-Origin *), 🗑 Delete — Mom, or Dad unlocked (_cuMomOk), never a kid alone; it removes the device copy,
//     the record (remove of that one path) and the Storage file.
//   · Writes nothing else. No kid's name in code.

// ── the engine: coloring.js (Color My Photo), copied as it is ──
/* coloring.js — the drawing board for "Color My Photo".
 * window.Coloring.create(stageEl, { W, H, linesCanvas, regions }) → board
 * See CONTRACT.md. Plain script, no modules, no network.
 *
 * How it works
 *  - Three W×H canvases inside a transformed wrapper: paint (white), live stroke, lines (top).
 *  - A stroke is drawn into a hidden MASK canvas with the 'lighten' blend (per-channel max), so
 *    overlapping segments never build up dots:   R = coverage / darkness,  G = darker shade,
 *    B = lighter shade.  Each frame the dirty rect of the mask is "shaded" (per tool, with
 *    textures anchored to canvas coordinates) into the live canvas. On pointer-up the live
 *    canvas is committed onto paint once (marker = multiply, others = normal).
 *  - Fill: pixels of regions.id === r inside the region's bbox are replaced with a texture.
 *  - Undo/redo: bounding-box ImageData patches, capped at ~80 MB.
 */
let _kcdEng=null;
function kcdEngine(){
  if(_kcdEng) return _kcdEng;
  _kcdEng=(function () {
  'use strict';

  var BASE_PX = { marker: 26, paint: 34, pencil: 10, eraser: 40 }; // at slider 50, 1650-px canvas
  var MEM_CAP = 80 * 1024 * 1024;
  var TILE = 512, TM = 511, TSH = 9;
  var PEN_GRACE_MS = 500;   // touches ignored this long after the pen was last seen
  var TAP_SLOP = 10;        // screen px before a fill-mode tap turns into a pan
  var MAX_ZOOM = 8;         // × fit

  // ---------- shared textures (canvas-anchored, periodic 512×512 tiles) ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // periodic value noise, smooth interpolation, added into out[] with amplitude amp
  function addNoise(out, cellX, cellY, amp, rnd) {
    var nx = TILE / cellX, ny = TILE / cellY, lat = new Float32Array(nx * ny), i, x, y;
    for (i = 0; i < lat.length; i++) lat[i] = rnd() * 2 - 1;
    var fxs = new Float32Array(TILE), ix0 = new Int32Array(TILE), ix1 = new Int32Array(TILE);
    for (x = 0; x < TILE; x++) {
      var gx = x / cellX, ix = Math.floor(gx), f = gx - ix;
      fxs[x] = f * f * (3 - 2 * f); ix0[x] = ix % nx; ix1[x] = (ix + 1) % nx;
    }
    for (y = 0; y < TILE; y++) {
      var gy = y / cellY, iy = Math.floor(gy), fy = gy - iy;
      fy = fy * fy * (3 - 2 * fy);
      var r0 = (iy % ny) * nx, r1 = ((iy + 1) % ny) * nx, row = y * TILE;
      for (x = 0; x < TILE; x++) {
        var a = lat[r0 + ix0[x]], b = lat[r0 + ix1[x]], c = lat[r1 + ix0[x]], d = lat[r1 + ix1[x]];
        var fx = fxs[x], top = a + (b - a) * fx, bot = c + (d - c) * fx;
        out[row + x] += (top + (bot - top) * fy) * amp;
      }
    }
  }
  var tiles = null;
  function getTiles() {
    if (tiles) return tiles;
    var rnd = mulberry32(20261126), N = TILE * TILE, i;
    // paper grain for pencil: 0..255, mean ~0.58
    var g = new Float32Array(N);
    addNoise(g, 2, 2, 0.30, rnd);
    addNoise(g, 4, 4, 0.45, rnd);
    addNoise(g, 8, 8, 0.20, rnd);
    addNoise(g, 16, 2, 0.18, rnd);   // faint horizontal paper fibres
    addNoise(g, 32, 32, 0.12, rnd);
    var grain = new Uint8Array(N);
    for (i = 0; i < N; i++) {
      var v = 0.58 + g[i] * 0.62 + (rnd() - 0.5) * 0.1;
      grain[i] = v <= 0 ? 0 : v >= 1 ? 255 : (v * 255) | 0;
    }
    // soft painterly blotches + brush streaks: -1..1
    var blotch = new Float32Array(N);
    addNoise(blotch, 128, 128, 0.50, rnd);
    addNoise(blotch, 64, 64, 0.30, rnd);
    addNoise(blotch, 32, 32, 0.12, rnd);
    addNoise(blotch, 128, 8, 0.28, rnd);  // long horizontal brush streaks
    addNoise(blotch, 32, 4, 0.10, rnd);
    for (i = 0; i < N; i++) blotch[i] = blotch[i] < -1 ? -1 : blotch[i] > 1 ? 1 : blotch[i];
    // marker band shades / fine streaks
    var band = new Float32Array(16), fine = new Float32Array(256);
    for (i = 0; i < 16; i++) band[i] = rnd() * 2 - 1;
    for (i = 0; i < 256; i++) fine[i] = rnd() * 2 - 1;
    var smooth = new Float32Array(N);   // low-frequency wobble for marker band seams
    addNoise(smooth, 256, 256, 0.6, rnd);
    addNoise(smooth, 128, 128, 0.4, rnd);
    tiles = { grain: grain, blotch: blotch, smooth: smooth, band: band, fine: fine };
    return tiles;
  }

  // pencil alpha from paper grain g (0..1) and darkness d (0..1): light pressure only catches the
  // tops of the grain, hard pressure fills the pits in.
  function pencilA(g, d) {
    var a = g * 1.6 - (1 - d) * 0.95 + 0.05;
    if (a < 0) a = 0; else if (a > 1) a = 1;
    a *= 0.45 + 0.55 * d;
    var floor = 0.1 * d;     // pits catch a little colour each pass, so re-shading fills them in
    return a < floor ? floor : a;
  }

  function parseColor(c) {
    c = String(c || '#000').trim();
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c);
    if (!m) return [0, 0, 0];
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function mkCanvas(W, H, cls) {
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    if (cls) c.className = cls;
    c.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;pointer-events:none;';
    return c;
  }

  // ---------- the board ----------
  function create(stageEl, opts) {
    opts = opts || {};
    var W = opts.W | 0, H = opts.H | 0;
    if (!stageEl || !W || !H) throw new Error('Coloring.create: need stageEl, W and H');
    var regions = opts.regions || null;
    var rid = regions ? regions.id : null, rbox = regions ? regions.box : null;
    var scaleK = Math.max(W, H) / 1650;

    // --- DOM ---
    var cs = window.getComputedStyle(stageEl);
    if (cs.position === 'static') stageEl.style.position = 'relative';
    stageEl.style.overflow = 'hidden';
    stageEl.style.touchAction = 'none';
    stageEl.style.userSelect = 'none';
    stageEl.style.webkitUserSelect = 'none';
    stageEl.style.webkitTouchCallout = 'none';
    stageEl.style.webkitTapHighlightColor = 'transparent';

    var view = document.createElement('div');
    view.className = 'coloring-view';
    view.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;' +
      'transform-origin:0 0;isolation:isolate;background:#fff;will-change:transform;' +
      'box-shadow:0 2px 12px rgba(0,0,0,.18);pointer-events:none;';
    var paint = mkCanvas(W, H, 'coloring-paint');
    var live = mkCanvas(W, H, 'coloring-live');
    var lines = mkCanvas(W, H, 'coloring-lines');
    var mask = document.createElement('canvas'); mask.width = W; mask.height = H;
    view.appendChild(paint); view.appendChild(live); view.appendChild(lines);
    stageEl.appendChild(view);

    var pctx = paint.getContext('2d', { willReadFrequently: true });
    var lctx = live.getContext('2d');
    var lnctx = lines.getContext('2d');
    var mctx = mask.getContext('2d', { willReadFrequently: true });
    pctx.fillStyle = '#fff'; pctx.fillRect(0, 0, W, H);
    mctx.fillStyle = '#000'; mctx.fillRect(0, 0, W, H);
    mctx.lineCap = 'round'; mctx.lineJoin = 'round';
    if (opts.linesCanvas) lnctx.drawImage(opts.linesCanvas, 0, 0, W, H);

    // --- state ---
    var mode = 'draw', tool = 'marker', rgb = [230, 40, 40], size = 50, stayIn = false;
    var listeners = { change: [] };
    var undoStack = [], redoStack = [], mem = 0;
    var vs = 1, vtx = 0, vty = 0, fitS = 1, viewTouched = false;
    var ptrs = new Map(), ignored = new Set(), gesture = null;
    var penDown = false, lastPen = -1e9;
    var stroke = null, raf = 0, destroyed = false;
    var quiet = false, last = null;                            // NBTCOLOR: drawing saved work again · the last finished stroke's points

    function emit(name) {
      var l = listeners[name]; if (!l) return;
      l.slice().forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
    }
    function sizePx(t) {
      return Math.max(1.5, BASE_PX[t] * Math.pow(2, (size - 50) / 25) * scaleK);
    }

    // ---------- view (zoom / pan) ----------
    function stageSize() { return { w: stageEl.clientWidth, h: stageEl.clientHeight }; }
    function computeFit() {
      var s = stageSize();
      if (s.w > 0 && s.h > 0) fitS = Math.max(0.01, Math.min((s.w - 12) / W, (s.h - 12) / H));
    }
    function applyView() {
      view.style.transform = 'translate(' + vtx + 'px,' + vty + 'px) scale(' + vs + ')';
    }
    function clampView() {
      var s = stageSize();
      vs = clamp(vs, fitS, fitS * MAX_ZOOM);
      var cw = W * vs, ch = H * vs;
      vtx = cw <= s.w ? (s.w - cw) / 2 : clamp(vtx, s.w - cw, 0);
      vty = ch <= s.h ? (s.h - ch) / 2 : clamp(vty, s.h - ch, 0);
    }
    function fitView() {
      computeFit(); vs = fitS; clampView(); applyView();
    }
    function zoomAt(sx, sy, ns) {
      var cx = (sx - vtx) / vs, cy = (sy - vty) / vs;
      vs = clamp(ns, fitS, fitS * MAX_ZOOM);
      vtx = sx - cx * vs; vty = sy - cy * vs;
      clampView(); applyView();
    }
    function isZoomed() { return vs > fitS * 1.01; }
    function resize() {
      var atFit = vs <= fitS * 1.001;
      computeFit();
      if (atFit) vs = fitS;
      clampView(); applyView();
    }

    // ---------- undo ----------
    function pushUndo(x, y, img) {
      if (quiet) return;                                       // NBTCOLOR
      redoStack.forEach(function (e) { mem -= e.img.data.length; });
      redoStack = [];
      undoStack.push({ x: x, y: y, img: img });
      mem += img.data.length;
      while (mem > MEM_CAP && undoStack.length > 1) mem -= undoStack.shift().img.data.length;
    }
    function swapPatch(from, to) {
      var e = from.pop(); if (!e) return false;
      var cur = pctx.getImageData(e.x, e.y, e.img.width, e.img.height);
      pctx.putImageData(e.img, e.x, e.y);
      mem += cur.data.length - e.img.data.length;
      to.push({ x: e.x, y: e.y, img: cur });
      return true;
    }

    // ---------- coordinates ----------
    function toCanvas(cx, cy, r) {
      return { x: (cx - r.left) * (W / r.width), y: (cy - r.top) * (H / r.height) };
    }
    function regionAt(x, y) {
      if (!rid) return -1;
      x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1);
      return rid[y * W + x];
    }

    // ---------- strokes ----------
    function makeBristles() {
      // thin bristle lines in slightly varied shades over the solid body; they wobble a little
      // along the stroke so they never look like ruled stripes. The two outer ones sit on the
      // edge with less paint → a slightly ragged dry-brush edge.
      var r = Math.random, n = 13, out = [];
      for (var i = 0; i < n; i++) {
        var dark = r() < 0.55, edge = i === 0 || i === n - 1;
        out.push({
          off: edge ? (i ? 0.47 : -0.47) : ((i + 0.5) / n - 0.5) * 0.84 + (r() - 0.5) * 0.05,
          w: edge ? 0.07 : 0.03 + r() * 0.08,
          R: edge ? 215 : 245,
          G: dark ? (35 + r() * 110) | 0 : 0,
          B: dark ? 0 : (25 + r() * 90) | 0,
          wob: 0.012 + r() * 0.03, ph: r() * 6.28, fq: 0.5 + r() * 1.2
        });
      }
      return out;
    }
    function startStroke(id, ptype, cx, cy, p) {
      var r = paint.getBoundingClientRect();
      var c = toCanvas(cx, cy, r);
      stroke = {
        id: id, ptype: ptype, tool: tool, rgb: rgb.slice(), w: sizePx(tool), r: r,
        pts: [], ps: p, len: 0,
        region: (stayIn && rid) ? regionAt(c.x, c.y) : -1,
        bristles: tool === 'paint' ? makeBristles() : null,
        rect: null, dirty: []
      };
      live.style.mixBlendMode = tool === 'marker' ? 'multiply' : 'normal';
      addPoint(c.x, c.y, p);
      gesture = { kind: 'stroke', id: id };
    }
    function grow(st, x0, y0, x1, y1) {
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
      x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
      if (x1 <= x0 || y1 <= y0) return;
      var R = st.rect;
      if (!R) st.rect = { x0: x0, y0: y0, x1: x1, y1: y1 };
      else { R.x0 = Math.min(R.x0, x0); R.y0 = Math.min(R.y0, y0); R.x1 = Math.max(R.x1, x1); R.y1 = Math.max(R.y1, y1); }
      st.dirty.push({ x0: x0, y0: y0, x1: x1, y1: y1 });
    }
    function mid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
    function widthFor(st, p, len) {
      if (st.tool === 'paint') {
        var taper = Math.min(1, 0.55 + 0.45 * len / (st.w * 0.6));
        return st.w * (0.45 + 1.1 * p) * taper;
      }
      if (st.tool === 'pencil') return st.w * (0.55 + 0.9 * p);
      return st.w;
    }
    function addPoint(x, y, p) {
      var st = stroke, pts = st.pts;
      st.ps = pts.length ? st.ps + (p - st.ps) * 0.3 : p;
      if (pts.length) {
        var l = pts[pts.length - 1], d = Math.hypot(x - l.x, y - l.y);
        if (d < 1) return;
        st.len += d;
      }
      pts.push({ x: x, y: y, p: st.ps, len: st.len });
      var n = pts.length;
      if (n === 2) seg(st, pts[0], null, mid(pts[0], pts[1]), pts[0]);
      else if (n > 2) seg(st, mid(pts[n - 3], pts[n - 2]), pts[n - 2], mid(pts[n - 2], pts[n - 1]), pts[n - 2]);
    }
    function finishPoints(st) {
      var pts = st.pts, n = pts.length;
      if (!n) return;
      if (n === 1) dot(st, pts[0]);
      else seg(st, n === 2 ? mid(pts[0], pts[1]) : mid(pts[n - 2], pts[n - 1]), null, pts[n - 1], pts[n - 1]);
    }
    function maskPath(a, c, b, ox, oy) {
      mctx.beginPath();
      mctx.moveTo(a.x + ox, a.y + oy);
      if (c) mctx.quadraticCurveTo(c.x + ox, c.y + oy, b.x + ox, b.y + oy);
      else mctx.lineTo(b.x + ox, b.y + oy);
    }
    function strokeLine(style, lw, a, c, b, ox, oy) {
      mctx.strokeStyle = style; mctx.lineWidth = lw;
      maskPath(a, c, b, ox, oy); mctx.stroke();
    }
    function bodyStyle(st, p) {
      if (st.tool === 'pencil') return 'rgb(' + Math.round(clamp(0.35 + 0.9 * p, 0, 1) * 255) + ',0,0)';
      if (st.tool === 'paint') return 'rgb(245,0,0)';
      return 'rgb(255,0,0)';
    }
    function seg(st, a, c, b, pp) {
      var w = widthFor(st, pp.p, pp.len);
      mctx.globalCompositeOperation = 'lighten';
      strokeLine(bodyStyle(st, pp.p), w, a, c, b, 0, 0);
      var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, i, o;
      if (st.tool === 'marker') {
        var ew = Math.max(1, w * 0.07);
        for (i = -1; i <= 1; i += 2) {
          o = i * w * 0.43; strokeLine('rgb(255,70,0)', ew, a, c, b, nx * o, ny * o);
          o = i * w * 0.17; strokeLine('rgb(255,28,0)', Math.max(0.8, w * 0.04), a, c, b, nx * o, ny * o);
        }
      } else if (st.tool === 'paint') {
        var br = st.bristles;
        for (i = 0; i < br.length; i++) {
          var bb = br[i];
          o = (bb.off + bb.wob * Math.sin(bb.ph + pp.len / (st.w * bb.fq))) * w;
          strokeLine('rgb(' + bb.R + ',' + bb.G + ',' + bb.B + ')', Math.max(0.8, bb.w * w), a, c, b, nx * o, ny * o);
        }
      }
      var hw = w / 2 + 2;
      var minx = Math.min(a.x, b.x, c ? c.x : a.x), maxx = Math.max(a.x, b.x, c ? c.x : a.x);
      var miny = Math.min(a.y, b.y, c ? c.y : a.y), maxy = Math.max(a.y, b.y, c ? c.y : a.y);
      grow(st, minx - hw, miny - hw, maxx + hw, maxy + hw);
    }
    function dot(st, pt) {
      var w = widthFor(st, pt.p, st.tool === 'paint' ? st.w : 0);
      mctx.globalCompositeOperation = 'lighten';
      mctx.fillStyle = bodyStyle(st, pt.p);
      mctx.beginPath(); mctx.arc(pt.x, pt.y, w / 2, 0, Math.PI * 2); mctx.fill();
      var hw = w / 2 + 2;
      grow(st, pt.x - hw, pt.y - hw, pt.x + hw, pt.y + hw);
    }

    // mask rect → live rect (per-tool look, textures anchored to canvas coords)
    function shade(st, R) {
      var x0 = R.x0, y0 = R.y0, w = R.x1 - x0, h = R.y1 - y0;
      if (w <= 0 || h <= 0) return;
      var m = mctx.getImageData(x0, y0, w, h).data;
      var out = lctx.createImageData(w, h), o = out.data;
      var T = getTiles(), grain = T.grain, blotch = T.blotch;
      var cr = st.rgb[0], cg = st.rgb[1], cb = st.rgb[2];
      var sil = st.region >= 0 && rid, reg = st.region, t = st.tool;
      for (var j = 0; j < h; j++) {
        var gy = y0 + j, gi = gy * W + x0, trow = (gy & TM) << TSH, k = j * w * 4;
        for (var i = 0; i < w; i++, gi++, k += 4) {
          var R0 = m[k];
          if (!R0) continue;
          if (sil && rid[gi] !== reg) continue;
          var ti = trow | ((x0 + i) & TM), a, s, r, g, b;
          if (t === 'marker') {
            s = 1 - 0.32 * (m[k + 1] / 255);
            r = cr * s; g = cg * s; b = cb * s;
            a = 0.8 * R0 / 255;
          } else if (t === 'paint') {
            s = blotch[ti] * 0.07 + (m[k + 1] / 255) * 0.3 - (m[k + 2] / 255) * 0.38;
            if (s >= 0) { r = cr * (1 - s); g = cg * (1 - s); b = cb * (1 - s); }
            else { s = -s; r = cr + (255 - cr) * s; g = cg + (255 - cg) * s; b = cb + (255 - cb) * s; }
            a = Math.min(1, R0 / 245) * 0.97;
          } else if (t === 'pencil') {
            a = pencilA(grain[ti] / 255, R0 / 255);
            if (!a) continue;
            r = cr; g = cg; b = cb;
          } else {
            r = g = b = 255; a = R0 / 255;
          }
          o[k] = r; o[k + 1] = g; o[k + 2] = b; o[k + 3] = a * 255 + 0.5;
        }
      }
      lctx.putImageData(out, x0, y0);
    }
    function flushDirty() {
      var st = stroke; if (!st || !st.dirty.length) return;
      var d = st.dirty; st.dirty = [];
      if (d.length > 6) {
        var u = { x0: W, y0: H, x1: 0, y1: 0 };
        d.forEach(function (r) { u.x0 = Math.min(u.x0, r.x0); u.y0 = Math.min(u.y0, r.y0); u.x1 = Math.max(u.x1, r.x1); u.y1 = Math.max(u.y1, r.y1); });
        d = [u];
      }
      for (var i = 0; i < d.length; i++) shade(st, d[i]);
    }
    function schedule() {
      if (raf || destroyed) return;
      raf = requestAnimationFrame(function () { raf = 0; flushDirty(); });
    }
    function clearStrokeLayers(st) {
      var R = st.rect; if (!R) return;
      lctx.clearRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
      mctx.globalCompositeOperation = 'source-over';
      mctx.fillStyle = '#000';
      mctx.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
    }
    function endStroke() {
      var st = stroke; if (!st) return;
      finishPoints(st);
      flushDirty();
      var R = st.rect;
      if (R) {
        var w = R.x1 - R.x0, h = R.y1 - R.y0;
        var before = pctx.getImageData(R.x0, R.y0, w, h);
        pctx.save();
        pctx.globalCompositeOperation = st.tool === 'marker' ? 'multiply' : 'source-over';
        pctx.drawImage(live, R.x0, R.y0, w, h, R.x0, R.y0, w, h);
        pctx.restore();
        clearStrokeLayers(st);
        pushUndo(R.x0, R.y0, before);
      }
      stroke = null;
      last = R ? st.pts : null;                                // NBTCOLOR
      if (R && !quiet) emit('change');
    }
    function cancelStroke() {
      var st = stroke; if (!st) return;
      st.dirty = [];
      clearStrokeLayers(st);
      stroke = null;
    }

    // ---------- fill ----------
    function fillAt(x, y) {
      if (!rid || !rbox) return false;
      x = Math.floor(x); y = Math.floor(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return false;
      var r = rid[y * W + x];
      var bx0 = rbox[r * 4], by0 = rbox[r * 4 + 1], bx1 = rbox[r * 4 + 2], by1 = rbox[r * 4 + 3];
      var w = bx1 - bx0 + 1, h = by1 - by0 + 1;
      if (w <= 0 || h <= 0) return false;
      var img = pctx.getImageData(bx0, by0, w, h);
      var before = new ImageData(new Uint8ClampedArray(img.data), w, h);
      var d = img.data, T = getTiles(), grain = T.grain, blotch = T.blotch, smooth = T.smooth, band = T.band, fine = T.fine;
      var t = tool, cr = rgb[0], cg = rgb[1], cb = rgb[2];
      var fr = 1 - cr / 255, fg = 1 - cg / 255, fb = 1 - cb / 255;
      var HATCH = [0, 0.38, 0.88, 1, 0.62, 0.12, 0];
      for (var j = 0; j < h; j++) {
        var gy = by0 + j, gi = gy * W + bx0, trow = (gy & TM) << TSH, k = j * w * 4;
        for (var i = 0; i < w; i++, gi++, k += 4) {
          if (rid[gi] !== r) continue;
          var gx = bx0 + i, ti = trow | (gx & TM), R, G, B, a, s;
          if (t === 'marker') {
            // back-and-forth marker bands along a diagonal: slight per-band shade, faint streaks,
            // and darker overlaps where two passes meet (multiply → colour applied twice)
            var u = gx + gy + smooth[ti] * 12, bi = Math.floor(u / 34), tb = u - bi * 34;
            a = 0.8 + band[bi & 15] * 0.03 + fine[((u | 0) >> 1) & 255] * 0.02 + blotch[ti] * 0.025;
            var fR = 1 - a * fr, fG = 1 - a * fg, fB = 1 - a * fb;
            if (tb < 8) {        // soft overlap seam: partway between one and two passes
              var ov = 0.3 * (1 - Math.abs(tb - 4) / 4);
              fR *= 1 - ov * (1 - fR); fG *= 1 - ov * (1 - fG); fB *= 1 - ov * (1 - fB);
            }
            R = 255 * fR; G = 255 * fG; B = 255 * fB;
          } else if (t === 'paint') {
            s = blotch[ti] * 0.13;
            if (s >= 0) { R = cr * (1 - s); G = cg * (1 - s); B = cb * (1 - s); }
            else { s = -s * 0.9; R = cr + (255 - cr) * s; G = cg + (255 - cg) * s; B = cb + (255 - cb) * s; }
          } else if (t === 'pencil') {
            var hu = ((gx - gy) % 7 + 7) % 7;
            var dd = 0.66 + 0.16 * HATCH[hu] + 0.1 * blotch[ti];
            a = pencilA(grain[ti] / 255, dd);
            R = 255 - a * 255 * fr; G = 255 - a * 255 * fg; B = 255 - a * 255 * fb;
          } else {
            R = G = B = 255;
          }
          d[k] = R; d[k + 1] = G; d[k + 2] = B; d[k + 3] = 255;
        }
      }
      pctx.putImageData(img, bx0, by0);
      pushUndo(bx0, by0, before);
      if (!quiet) emit('change');
      return true;
    }

    // ---------- pointer input ----------
    function stagePt(e) {
      var r = stageEl.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    function pressureOf(e) {
      if (e.pointerType === 'pen') {
        var p = e.pressure;
        return (p > 0) ? clamp(p, 0.05, 1) : 0.5;
      }
      return 0.5;
    }
    function abortGesture() {
      if (gesture && gesture.kind === 'stroke') cancelStroke();
      gesture = null;
    }
    function startPinch() {
      var ids = Array.from(ptrs.keys()).slice(0, 2);
      var a = ptrs.get(ids[0]), b = ptrs.get(ids[1]);
      var sr = stageEl.getBoundingClientRect();
      var mx = (a.x + b.x) / 2 - sr.left, my = (a.y + b.y) / 2 - sr.top;
      gesture = {
        kind: 'pinch', a: ids[0], b: ids[1], sr: sr,
        d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), s0: vs,
        cx: (mx - vtx) / vs, cy: (my - vty) / vs
      };
    }
    function onDown(e) {
      if (destroyed) return;
      var id = e.pointerId, type = e.pointerType, t = now();
      if (type === 'pen') {
        lastPen = t; penDown = true;
        // a palm that landed before the pen: drop its stroke / gesture
        ptrs.forEach(function (p, pid) { if (p.type === 'touch') { ignored.add(pid); ptrs.delete(pid); } });
        if (gesture && (gesture.ptype === 'touch' || (gesture.kind === 'pinch'))) abortGesture();
      } else if (type === 'touch' && (penDown || t - lastPen < PEN_GRACE_MS)) {
        ignored.add(id); return;
      }
      if (e.cancelable) e.preventDefault();
      try { stageEl.setPointerCapture(id); } catch (err) { /* synthetic events */ }
      ptrs.set(id, { x: e.clientX, y: e.clientY, type: type, sx: e.clientX, sy: e.clientY });

      if (type === 'mouse' && e.button !== 0) {
        if (!gesture) gesture = { kind: 'pan', id: id, ptype: type, lx: e.clientX, ly: e.clientY };
        return;
      }
      if (ptrs.size === 1) {
        if (mode === 'draw') { startStroke(id, type, e.clientX, e.clientY, pressureOf(e)); gesture.ptype = type; }
        else {
          var r = paint.getBoundingClientRect();
          gesture = { kind: 'tap', id: id, ptype: type, sx: e.clientX, sy: e.clientY, c: toCanvas(e.clientX, e.clientY, r), lx: e.clientX, ly: e.clientY };
        }
      } else if (ptrs.size === 2 && type !== 'pen' && !(gesture && gesture.ptype === 'pen')) {
        abortGesture();
        startPinch();
      }
    }
    function onMove(e) {
      if (destroyed) return;
      var id = e.pointerId;
      if (e.pointerType === 'pen') lastPen = now();
      if (ignored.has(id)) return;
      var p = ptrs.get(id);
      if (!p) return;              // hover (pen/mouse not pressed) never draws
      p.x = e.clientX; p.y = e.clientY;
      var g = gesture; if (!g) return;
      if (e.cancelable) e.preventDefault();
      if (g.kind === 'stroke') {
        if (id !== g.id || !stroke) return;
        var list = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
        if (!list.length) list = [e];
        for (var i = 0; i < list.length; i++) {
          var ce = list[i], c = toCanvas(ce.clientX, ce.clientY, stroke.r);
          addPoint(c.x, c.y, stroke.ptype === 'pen' ? pressureOf(ce) : 0.5);
        }
        schedule();
      } else if (g.kind === 'tap') {
        if (id !== g.id) return;
        if (isZoomed() && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) > TAP_SLOP) {
          gesture = { kind: 'pan', id: id, ptype: g.ptype, lx: g.sx, ly: g.sy };
          onMove(e);
        }
      } else if (g.kind === 'pan') {
        if (id !== g.id) return;
        vtx += e.clientX - g.lx; vty += e.clientY - g.ly;
        g.lx = e.clientX; g.ly = e.clientY;
        clampView(); applyView();
      } else if (g.kind === 'pinch') {
        if (id !== g.a && id !== g.b) return;
        var a = ptrs.get(g.a), b = ptrs.get(g.b);
        if (!a || !b) return;
        var mx = (a.x + b.x) / 2 - g.sr.left, my = (a.y + b.y) / 2 - g.sr.top;
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        vs = clamp(g.s0 * d / g.d0, fitS, fitS * MAX_ZOOM);
        vtx = mx - g.cx * vs; vty = my - g.cy * vs;
        clampView(); applyView();
        viewTouched = true;
      }
    }
    function onUp(e) {
      var id = e.pointerId, cancel = e.type === 'pointercancel';
      if (e.pointerType === 'pen') { penDown = false; lastPen = now(); }
      if (ignored.has(id)) { ignored.delete(id); return; }
      var p = ptrs.get(id);
      if (!p) return;
      ptrs.delete(id);
      var g = gesture;
      if (g) {
        if (g.kind === 'stroke' && id === g.id) {
          if (cancel && g.ptype === 'touch') cancelStroke(); else endStroke();
          gesture = null;
        } else if (g.kind === 'tap' && id === g.id) {
          gesture = null;
          if (!cancel) fillAt(g.c.x, g.c.y);
        } else if (g.kind === 'pan' && id === g.id) {
          gesture = null;
        } else if (g.kind === 'pinch' && (id === g.a || id === g.b)) {
          var other = id === g.a ? g.b : g.a, op = ptrs.get(other);
          gesture = op ? { kind: 'pan', id: other, ptype: 'touch', lx: op.x, ly: op.y } : null;
        }
      }
      if (!ptrs.size) gesture = null;
    }
    function onWheel(e) {
      if (destroyed) return;
      e.preventDefault();
      var sp = stagePt(e);
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      var k = Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0025));
      zoomAt(sp.x, sp.y, vs * k);
    }
    function prevent(e) { e.preventDefault(); }

    stageEl.addEventListener('pointerdown', onDown);
    stageEl.addEventListener('pointermove', onMove);
    stageEl.addEventListener('pointerup', onUp);
    stageEl.addEventListener('pointercancel', onUp);
    stageEl.addEventListener('lostpointercapture', onUp);
    stageEl.addEventListener('wheel', onWheel, { passive: false });
    stageEl.addEventListener('contextmenu', prevent);
    stageEl.addEventListener('gesturestart', prevent);
    stageEl.addEventListener('gesturechange', prevent);
    stageEl.addEventListener('touchstart', prevent, { passive: false });
    stageEl.addEventListener('dragstart', prevent);

    var ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (!destroyed) resize(); }); ro.observe(stageEl); }
    fitView();

    // ---------- public API ----------
    var board = {
      setMode: function (m) { if (m === 'fill' || m === 'draw') { if (mode !== m) abortGesture(); mode = m; } },
      setTool: function (t) { if (BASE_PX[t]) tool = t; },
      setColor: function (c) { rgb = parseColor(c); },
      setSize: function (n) { size = clamp(+n || 50, 1, 100); },
      setStayInLines: function (b) { stayIn = !!b; },
      undo: function () { abortGesture(); if (swapPatch(undoStack, redoStack)) emit('change'); },
      redo: function () { abortGesture(); if (swapPatch(redoStack, undoStack)) emit('change'); },
      canUndo: function () { return undoStack.length > 0; },
      canRedo: function () { return redoStack.length > 0; },
      clear: function () {
        abortGesture();
        var before = pctx.getImageData(0, 0, W, H);
        pctx.save(); pctx.globalCompositeOperation = 'source-over';
        pctx.fillStyle = '#fff'; pctx.fillRect(0, 0, W, H); pctx.restore();
        pushUndo(0, 0, before);
        emit('change');
      },
      fitView: fitView,
      resize: resize,
      loadPaint: function (blob) {
        return new Promise(function (resolve, reject) {
          var url = URL.createObjectURL(blob), img = new Image();
          img.onload = function () {
            URL.revokeObjectURL(url);
            abortGesture();
            pctx.save(); pctx.globalCompositeOperation = 'source-over';
            pctx.fillStyle = '#fff'; pctx.fillRect(0, 0, W, H);
            pctx.drawImage(img, 0, 0, W, H); pctx.restore();
            undoStack = []; redoStack = []; mem = 0;
            resolve();
          };
          img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('loadPaint: bad image')); };
          img.src = url;
        });
      },
      paintBlob: function () {
        return new Promise(function (resolve) { paint.toBlob(resolve, 'image/png'); });
      },
      composite: function () {
        var c = document.createElement('canvas'); c.width = W; c.height = H;
        var x = c.getContext('2d');
        x.drawImage(paint, 0, 0); x.drawImage(lines, 0, 0);
        return c;
      },
      on: function (name, fn) {
        (listeners[name] = listeners[name] || []).push(fn);
        return function () { var l = listeners[name], i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); };
      },
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        if (raf) cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        stageEl.removeEventListener('pointerdown', onDown);
        stageEl.removeEventListener('pointermove', onMove);
        stageEl.removeEventListener('pointerup', onUp);
        stageEl.removeEventListener('pointercancel', onUp);
        stageEl.removeEventListener('lostpointercapture', onUp);
        stageEl.removeEventListener('wheel', onWheel);
        stageEl.removeEventListener('contextmenu', prevent);
        stageEl.removeEventListener('gesturestart', prevent);
        stageEl.removeEventListener('gesturechange', prevent);
        stageEl.removeEventListener('touchstart', prevent);
        stageEl.removeEventListener('dragstart', prevent);
        if (view.parentNode) view.parentNode.removeChild(view);
        undoStack = []; redoStack = []; listeners = {};
        paint.width = live.width = lines.width = mask.width = 0;
      },
      // NBTCOLOR (nbcolor.js): the last stroke's points, once · saved work drawn again with no undo step and no change event
      takeStroke: function () { var p = last; last = null; return p; },
      again: function (fn) { abortGesture(); quiet = true; try { fn(); } finally { quiet = false; last = null; } },
      wipe: function () { abortGesture(); pctx.fillStyle = '#fff'; pctx.fillRect(0, 0, W, H); undoStack = []; redoStack = []; mem = 0; },
      strokeAt: function (pts) {
        if (!pts.length) return;
        stroke = { id: -1, ptype: 'again', tool: tool, rgb: rgb.slice(), w: sizePx(tool), r: null, pts: [], ps: pts[0].p, len: 0,
          region: (stayIn && rid) ? regionAt(pts[0].x, pts[0].y) : -1, bristles: tool === 'paint' ? makeBristles() : null, rect: null, dirty: [] };
        pts.forEach(function (q) { addPoint(q.x, q.y, q.p); });
        endStroke();
      },
      fillAt: fillAt,
      paintCanvas: function () { return paint; },
      // extras (not in the contract; handy for tests / debugging)
      _debug: function () {
        return { scale: vs, fit: fitS, tx: vtx, ty: vty, mem: mem, undo: undoStack.length, redo: redoStack.length, mode: mode, tool: tool, size: size, px: sizePx(tool), stroking: !!stroke };
      }
    };
    return board;
  }

  return { create: create };   // (the coloring app sets window.Coloring here)
  })();
  return _kcdEng;
}

// ── the Draw page (everything below the engine) ──
const KCD_DB="ha-kcdraw", KCD_MAX=40, KCD_UP_MS=30000, KCD_Q=0.88;
const KCD_BIG_COLORS=["#e53935","#fb8c00","#fdd835","#c0ca33","#43a047","#1b5e20","#00897b","#4fc3f7","#1e88e5","#283593","#8e24aa","#b39ddb","#ec407a","#f8bbd0","#ffccbc","#fde3cf","#f1c27d","#e0ac69","#c68642","#8d5524","#5a3825","#795548","#9e9e9e","#212121"];
const KCD_LITTLE_COLORS=["#e53935","#fb8c00","#fdd835","#43a047","#1e88e5","#8e24aa","#ff6fa8","#f1c27d","#795548","#212121"];
const KCD_TOOLS=[["marker","\u{1F58D}️","Marker"],["paint","\u{1F58C}️","Paint"],["pencil","✏️","Pencil"],["eraser","\u{1F9FD}","Eraser"]];
const KCD_SIZES_BIG=[15,35,55,75,95], KCD_SIZES_LITTLE=[30,55,85];
let kcdS=null;   // the open page: {kid, little, root, stage, board, W, H, regions, tool, color, size, mode, dirty, view, items, cur, …} — in memory only

// ── on-device storage (IndexedDB "ha-kcdraw": store "wip" = each kid's unfinished page, store "art" = saved pages, key "<kid>/<id>") ──
// The app hides window.indexedDB at boot (haAuthGate, so the sign-in stays in localStorage on the LG and the iPhone) — a hidden
// same-origin blank frame still has the origin's own IndexedDB, so this page uses that one and the sign-in fix is left alone.
let _kcdDbP=null, _kcdIdbFrame=null;
function kcdIdbWin(){
  try{ if(typeof window!=="undefined"&&window.indexedDB) return window; }catch(e){}
  if(!_kcdIdbFrame||!_kcdIdbFrame.isConnected){
    _kcdDbP=null; _kcdIdbFrame=document.createElement("iframe");
    _kcdIdbFrame.style.display="none"; _kcdIdbFrame.setAttribute("aria-hidden","true"); _kcdIdbFrame.tabIndex=-1;
    document.body.appendChild(_kcdIdbFrame);
  }
  return _kcdIdbFrame.contentWindow;
}
function kcdIdb(){
  if(_kcdDbP&&_kcdIdbFrame&&!_kcdIdbFrame.isConnected) _kcdDbP=null;
  if(_kcdDbP) return _kcdDbP;
  _kcdDbP=new Promise(function(res,rej){
    try{
      const r=kcdIdbWin().indexedDB.open(KCD_DB,1);
      r.onupgradeneeded=function(){ const d=r.result; if(!d.objectStoreNames.contains("wip")) d.createObjectStore("wip"); if(!d.objectStoreNames.contains("art")) d.createObjectStore("art"); };
      r.onsuccess=function(){ res(r.result); }; r.onerror=function(){ rej(r.error); }; r.onblocked=function(){ rej(new Error("blocked")); };
    }catch(e){ rej(e); }
  }).catch(function(e){ _kcdDbP=null; throw e; });
  return _kcdDbP;
}
function kcdTx(store,mode,fn){
  return kcdIdb().then(function(d){ return new Promise(function(res,rej){
    const t=d.transaction(store,mode); let q;
    try{ q=fn(t.objectStore(store)); }catch(e){ rej(e); return; }
    t.oncomplete=function(){ res(q&&typeof q==="object"&&typeof q.readyState==="string"&&"result" in q?q.result:q); };   // a request (from the frame's realm too) → its result
    t.onerror=function(){ rej(t.error); }; t.onabort=function(){ rej(t.error); };
  }); });
}
function kcdPack(blob){ return (blob.arrayBuffer?blob.arrayBuffer():new Promise(function(res,rej){ const f=new FileReader(); f.onload=function(){ res(f.result); }; f.onerror=rej; f.readAsArrayBuffer(blob); })).then(function(buf){ return {buf:buf,type:blob.type||"image/png"}; }); }
function kcdUnpack(p){ return (p&&p.buf)?new Blob([p.buf],{type:p.type||"image/png"}):null; }
function kcdKidKey(k){ return String(k==null?"":k).replace(/[^A-Za-z0-9_-]/g,"_"); }
function kcdLocalList(k){ const kk=kcdKidKey(k); return kcdTx("art","readonly",function(s){ return s.getAll(kcdIdbWin().IDBKeyRange.bound(kk+"/",kk+"/\uffff")); }).catch(function(){ return []; }); }

// ── the family cloud: Storage kidArt/<kid>/<id>.jpg + ONE record kidArt/<kid>/<id> = {ts, url, w, h}. Never in a dry run. ──
function kcdCanUpload(){ return typeof db!=="undefined"&&!!db&&!(typeof _dryRun==="function"&&_dryRun())&&typeof firebase!=="undefined"&&typeof firebase.storage==="function"&&!(typeof navigator!=="undefined"&&navigator.onLine===false); }
function kcdArtPath(k,id){ return "kidArt/"+kcdKidKey(k)+"/"+String(id).replace(/[^A-Za-z0-9_-]/g,"_"); }
// The list in the cloud, read only when the shelf opens (once) — never at boot, never a listener.
function kcdCloudList(k){
  return new Promise(function(res){
    try{
      if(typeof db==="undefined"||!db){ res(null); return; }
      let done=false; const t=setTimeout(function(){ if(!done){ done=true; res(null); } },8000);
      db.ref("kidArt/"+kcdKidKey(k)).once("value").then(function(s){ if(done) return; done=true; clearTimeout(t); res((s&&s.val&&s.val())||{}); },function(){ if(done) return; done=true; clearTimeout(t); res(null); });
    }catch(e){ res(null); }
  });
}
function kcdUpload(rec){
  return new Promise(function(res,rej){
    if(!kcdCanUpload()){ rej(new Error("no upload here")); return; }
    let done=false, task=null; const blob=kcdUnpack(rec.jpg);
    if(!blob){ rej(new Error("no picture")); return; }
    const fin=function(e,v){ if(done) return; done=true; clearTimeout(t); if(e) rej(e); else res(v); };
    const t=setTimeout(function(){ try{ if(task&&task.cancel) task.cancel(); }catch(e){} fin(new Error("timed out")); },KCD_UP_MS);
    try{
      const ref=firebase.storage().ref(kcdArtPath(rec.kid,rec.id)+".jpg");
      task=ref.put(blob,{contentType:"image/jpeg",cacheControl:"public,max-age=31536000"});   // each name is new, never overwritten
      Promise.resolve(task).then(function(){ return ref.getDownloadURL(); }).then(function(url){
        if(!/^https:\/\//.test(String(url||""))) throw new Error("no link came back");
        return db.ref(kcdArtPath(rec.kid,rec.id)).set({ts:rec.ts,url:url,w:rec.w,h:rec.h}).then(function(){ return url; });   // this one record only
      }).then(function(url){ fin(null,url); },function(e){ fin(e); });
    }catch(e){ fin(e); }
  });
}
// Pages still only on this device go up one at a time; a failure just leaves the 📱 mark for next time.
function kcdRetry(S){
  if(!S||!kcdCanUpload()||S.retrying) return;
  const todo=(S.items||[]).filter(function(it){ return it.local&&!it.url; });
  if(!todo.length) return;
  S.retrying=true;
  (async function(){
    for(const it of todo){
      if(kcdS!==S) break;
      try{
        const rec=await kcdTx("art","readonly",function(s){ return s.get(kcdKidKey(S.kid)+"/"+it.id); });
        if(!rec||rec.url) continue;
        const url=await kcdUpload(rec); rec.url=url; it.url=url;
        await kcdTx("art","readwrite",function(s){ return s.put(rec,kcdKidKey(S.kid)+"/"+it.id); });
        if(kcdS===S&&(S.view==="shelf"||S.view==="one")) kcdPaint();
      }catch(e){ console.warn("[HA] 🎨 art upload — stays on this device for now",e); break; }
    }
    S.retrying=false;
  })();
}

// ── helpers ──
function kcdE(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function kcdName(k){ try{ return (typeof cap==="function")?cap(k):String(k); }catch(e){ return String(k); } }
function kcdCol(k){ try{ return (typeof KID_COLOR!=="undefined"&&KID_COLOR&&KID_COLOR[k])||"#2B7A78"; }catch(e){ return "#2B7A78"; } }
function kcdCanDelete(){ try{ if(typeof _cuMomOk==="function") return !!_cuMomOk(); return typeof momHere==="function"&&!!momHere(); }catch(e){ return false; } }   // Mom, or Dad unlocked (LISTS_TAP's helper) — never a kid alone
function kcdBlob(c,type,q){ return new Promise(function(res,rej){ try{ c.toBlob(function(b){ b?res(b):rej(new Error("no picture")); },type,q); }catch(e){ rej(e); } }); }
function kcdDataUrl(blob){ return new Promise(function(res,rej){ const f=new FileReader(); f.onload=function(){ res(f.result); }; f.onerror=rej; f.readAsDataURL(blob); }); }
function kcdThumb(c){ const s=240/Math.max(c.width,c.height), t=document.createElement("canvas"); t.width=Math.round(c.width*s); t.height=Math.round(c.height*s); const g=t.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,t.width,t.height); g.drawImage(c,0,0,t.width,t.height); return t.toDataURL("image/jpeg",0.7); }
function kcdNewId(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function kcdSay(msg){
  const S=kcdS; if(!S||!S.root) return;
  let t=S.root.querySelector(".kcd-toast"); if(!t){ t=document.createElement("div"); t.className="kcd-toast"; S.root.appendChild(t); }
  t.textContent=msg; t.style.display="block"; clearTimeout(S.toastT); S.toastT=setTimeout(function(){ t.style.display="none"; },3200);
}
// A grown-up-free question: big ✓ and ✕ (words too for a big kid). → Promise<boolean>
function kcdAsk(text,yes,no){
  const S=kcdS; if(!S||!S.root) return Promise.resolve(false);
  return new Promise(function(res){
    const m=document.createElement("div"); m.className="kcd-modal";
    m.innerHTML='<div class="kcd-card"><div class="kcd-q">'+kcdE(text)+'</div><div class="kcd-row"><button class="kcd-b kcd-yes" data-a="y">✔️'+(S.little?'':' '+kcdE(yes||"Yes"))+'</button><button class="kcd-b" data-a="n">✖️'+(S.little?'':' '+kcdE(no||"No"))+'</button></div></div>';
    m.addEventListener("click",function(ev){ const b=ev.target.closest("[data-a]"); if(!b&&ev.target!==m) return; m.remove(); res(!!b&&b.getAttribute("data-a")==="y"); });
    S.root.appendChild(m);
  });
}
// The blank page (the coloring app's blankSession): a transparent lines layer with only a frame, ONE region for the whole sheet.
// The region map is filled in again just before each tap-fill (kcdRegionAt), so a fill stays inside what the kid drew.
function kcdBlankPage(W,H){
  if(!(W>0&&H>0)){ const wide=window.innerWidth>window.innerHeight; W=wide?1650:1275; H=wide?1275:1650; }
  const lines=document.createElement("canvas"); lines.width=W; lines.height=H;
  const g=lines.getContext("2d"), fw=10; g.strokeStyle="#1d1d1f"; g.lineWidth=fw; g.strokeRect(fw/2,fw/2,W-fw,H-fw);
  const box=new Int32Array(8); box[2]=W-1; box[3]=H-1;
  return {W:W,H:H,lines:lines,regions:{id:new Int32Array(W*H),box:box,count:2}};
}
// Tap-to-fill on a blank page: region 1 = the same-colour patch the finger went down on (a paint bucket over what is drawn so far),
// grown by 1 px so the soft edge of a line is covered too; region 0 = everything else. Runs in the capture phase, before the engine.
function kcdRegionAt(S,x,y){
  const W=S.W, H=S.H, id=S.regions.id, box=S.regions.box;
  const d=S.board.composite().getContext("2d").getImageData(0,0,W,H).data;
  id.fill(0);
  const p0=(y*W+x)*4, r0=d[p0], g0=d[p0+1], b0=d[p0+2], T=48;
  const like=function(i){ const p=i*4; return Math.abs(d[p]-r0)<=T&&Math.abs(d[p+1]-g0)<=T&&Math.abs(d[p+2]-b0)<=T; };
  let x0=x, x1=x, y0=y, y1=y; const st=[x,y];
  while(st.length){
    const sy=st.pop(), sx=st.pop(); let i=sy*W+sx;
    if(id[i]||!like(i)) continue;
    let lx=sx, rx=sx;
    while(lx>0&&!id[i-(sx-lx)-1]&&like(i-(sx-lx)-1)) lx--;
    while(rx<W-1&&!id[i+(rx-sx)+1]&&like(i+(rx-sx)+1)) rx++;
    const row=sy*W; for(let k=lx;k<=rx;k++) id[row+k]=1;
    if(lx<x0) x0=lx; if(rx>x1) x1=rx; if(sy<y0) y0=sy; if(sy>y1) y1=sy;
    for(const ny of [sy-1,sy+1]){
      if(ny<0||ny>=H) continue;
      let inRun=false; const nr=ny*W;
      for(let k=lx;k<=rx;k++){ const ok=!id[nr+k]&&like(nr+k); if(ok&&!inRun){ st.push(k,ny); inRun=true; } else if(!ok) inRun=false; }
    }
  }
  x0=Math.max(0,x0-1); y0=Math.max(0,y0-1); x1=Math.min(W-1,x1+1); y1=Math.min(H-1,y1+1);
  for(let yy=y0;yy<=y1;yy++) for(let xx=x0;xx<=x1;xx++){ const i=yy*W+xx; if(id[i]) continue; if((xx>0&&id[i-1]===1)||(xx<W-1&&id[i+1]===1)||(yy>0&&id[i-W]===1)||(yy<H-1&&id[i+W]===1)) id[i]=2; }
  for(let yy=y0;yy<=y1;yy++) for(let xx=x0;xx<=x1;xx++){ const i=yy*W+xx; if(id[i]===2) id[i]=1; }
  box[0]=0; box[1]=0; box[2]=W-1; box[3]=H-1; box[4]=x0; box[5]=y0; box[6]=x1; box[7]=y1;
}
function kcdPrepFill(ev){
  const S=kcdS; if(!S||!S.board||S.mode!=="fill"||ev.isPrimary===false) return;
  if(ev.pointerType==="mouse"&&ev.button!==0) return;
  const cv=S.stage.querySelector("canvas"); if(!cv) return;
  const r=cv.getBoundingClientRect(); if(!r.width||!r.height) return;
  const x=Math.floor((ev.clientX-r.left)/r.width*S.W), y=Math.floor((ev.clientY-r.top)/r.height*S.H);
  if(x<0||y<0||x>=S.W||y>=S.H) return;
  try{ kcdRegionAt(S,x,y); }catch(e){ console.warn("[HA] 🎨 fill",e); }
}

// ── the board ──
function kcdMakeBoard(S,W,H){
  if(S.board){ try{ S.board.destroy(); }catch(e){} S.board=null; }
  S.stage.innerHTML="";
  const p=kcdBlankPage(W,H); S.W=p.W; S.H=p.H; S.regions=p.regions;
  S.board=kcdEngine().create(S.stage,{W:p.W,H:p.H,linesCanvas:p.lines,regions:p.regions});
  S.board.setStayInLines(false); kcdApplyTools(S);
  S.board.on("change",function(){ S.dirty=true; kcdWipSoon(S); kcdSyncUndo(S); });
  kcdSyncUndo(S);
}
function kcdApplyTools(S){ const b=S.board; if(!b) return; b.setMode(S.mode); b.setTool(S.tool); b.setColor(S.color); b.setSize(S.size); }
function kcdSyncUndo(S){
  if(!S.root||!S.board) return;
  const u=S.root.querySelector('[data-a="undo"]'), r=S.root.querySelector('[data-a="redo"]');
  if(u) u.disabled=!S.board.canUndo(); if(r) r.disabled=!S.board.canRedo();
}
// The unfinished page, per kid, on this device — 0.9 s after each change, and when the page hides or closes.
function kcdWipSoon(S){ clearTimeout(S.wipT); S.wipT=setTimeout(function(){ kcdWipSave(S); },900); }
function kcdWipSave(S){
  clearTimeout(S.wipT);
  if(!S||!S.board) return Promise.resolve();
  const W=S.W, H=S.H, dirty=!!S.dirty, kid=kcdKidKey(S.kid);
  return S.board.paintBlob().then(kcdPack).then(function(paint){ return kcdTx("wip","readwrite",function(s){ return s.put({W:W,H:H,paint:paint,dirty:dirty,ts:Date.now()},kid); }); }).catch(function(e){ console.warn("[HA] 🎨 autosave",e); });
}
function kcdWipClear(S){ return kcdTx("wip","readwrite",function(s){ return s.delete(kcdKidKey(S.kid)); }).catch(function(){}); }
function kcdOnHide(){ const S=kcdS; if(S&&S.board&&document.visibilityState==="hidden") kcdWipSave(S); }
function kcdOnPageHide(){ const S=kcdS; if(S&&S.board) kcdWipSave(S); }
function kcdOnResize(){ const S=kcdS; if(S&&S.board) try{ S.board.resize(); }catch(e){} }

// ── open / close ──
function kcdOpen(k){ return kcdStart(k); }   // the door index.html calls (and haLazyReady's sentinel)
async function kcdStart(k){
  if(!k) return;
  if(kcdS) kcdClose();
  const little=(typeof kcLittle==="function")&&!!kcLittle(k);
  const S={kid:k,little:little,tool:"marker",color:"#e53935",size:55,mode:"draw",dirty:false,view:"draw",items:null,cur:null};
  kcdS=S;
  const root=document.createElement("div"); root.id="kcd-root"; root.className="kcd"+(little?" kcd-little":"");
  root.style.setProperty("--kc",kcdCol(k));
  root.innerHTML='<style>'+KCD_CSS+'</style><div class="kcd-top"></div><div class="kcd-main"><div class="kcd-stage"></div><div class="kcd-bar"></div></div><div class="kcd-shelf" style="display:none"></div>';
  S.root=root; S.stage=root.querySelector(".kcd-stage");
  S.prevOverflow=document.body.style.overflow; document.body.style.overflow="hidden";
  document.body.appendChild(root);
  root.addEventListener("click",kcdClick);
  S.stage.addEventListener("pointerdown",kcdPrepFill,true);
  document.addEventListener("visibilitychange",kcdOnHide); window.addEventListener("pagehide",kcdOnPageHide); window.addEventListener("resize",kcdOnResize);
  kcdPaint();
  let wip=null; try{ wip=await kcdTx("wip","readonly",function(s){ return s.get(kcdKidKey(k)); }); }catch(e){ wip=null; }
  if(kcdS!==S) return;
  await new Promise(function(r){ requestAnimationFrame(function(){ r(); }); });   // the stage has its size now
  try{
    kcdMakeBoard(S,wip&&wip.W,wip&&wip.H);
    const pb=wip&&kcdUnpack(wip.paint);
    if(pb){ await S.board.loadPaint(pb); S.dirty=!!wip.dirty; kcdSyncUndo(S); }
  }catch(e){ console.error("[HA] 🎨 board",e); kcdSay("Sorry — drawing didn’t open. Try again."); }
}
function kcdClose(){
  const S=kcdS; if(!S) return;
  if(S.board){ kcdWipSave(S); }
  kcdS=null;
  document.removeEventListener("visibilitychange",kcdOnHide); window.removeEventListener("pagehide",kcdOnPageHide); window.removeEventListener("resize",kcdOnResize);
  setTimeout(function(){ try{ if(S.board) S.board.destroy(); }catch(e){} S.board=null; },400);   // after the autosave read the paint
  try{ S.root.remove(); }catch(e){}
  document.body.style.overflow=S.prevOverflow||"";
  try{ if(typeof renderAll==="function") renderAll(); }catch(e){}   // Kids' Corner as it was (the 🎨 button reads the gate again)
}

// ── drawing what shows ──
function kcdPaint(){
  const S=kcdS; if(!S||!S.root) return;
  const L=S.little, nm=kcdE(kcdName(S.kid)), top=S.root.querySelector(".kcd-top"), main=S.root.querySelector(".kcd-main"), shelf=S.root.querySelector(".kcd-shelf");
  const lbl=function(t){ return L?'':'<span class="kcd-l">'+t+'</span>'; };
  if(S.view==="draw"){
    top.innerHTML='<button class="kcd-b" data-a="close" aria-label="Back to Kids’ Corner">⬅️'+lbl("Back")+'</button><div class="kcd-ttl">\u{1F3A8} '+nm+'</div>'+
      '<button class="kcd-b" data-a="shelf" aria-label="My Art">\u{1F5BC}️'+lbl("My Art")+'</button><button class="kcd-b kcd-save" data-a="save" aria-label="Save">\u{1F4BE}'+lbl("Save")+'</button>';
    main.style.display=""; shelf.style.display="none";
    let h='<div class="kcd-grp">';
    KCD_TOOLS.forEach(function(t){ h+='<button class="kcd-b'+(S.tool===t[0]?' on':'')+'" data-a="tool" data-v="'+t[0]+'" aria-label="'+t[2]+'">'+t[1]+lbl(t[2])+'</button>'; });
    h+='</div><div class="kcd-grp"><button class="kcd-b'+(S.mode==="draw"?' on':'')+'" data-a="mode" data-v="draw" aria-label="Draw">\u270D\uFE0F'+lbl("Draw")+'</button><button class="kcd-b'+(S.mode==="fill"?' on':'')+'" data-a="mode" data-v="fill" aria-label="Fill">\u{1FAA3}'+lbl("Fill")+'</button></div>';
    h+='<div class="kcd-grp"><button class="kcd-b" data-a="undo" aria-label="Undo">↩️</button><button class="kcd-b" data-a="redo" aria-label="Redo">↪️</button><button class="kcd-b" data-a="clear" aria-label="Clear">\u{1F5D1}️</button></div>';
    h+='<div class="kcd-grp kcd-pal">';
    (L?KCD_LITTLE_COLORS:KCD_BIG_COLORS).forEach(function(c){ h+='<button class="kcd-sw'+(S.color===c?' on':'')+'" data-a="color" data-v="'+c+'" style="background:'+c+'" aria-label="colour '+c+'"></button>'; });
    h+='</div><div class="kcd-grp">';
    (L?KCD_SIZES_LITTLE:KCD_SIZES_BIG).forEach(function(z,i,a){ const px=Math.round((L?14:8)+i*(L?12:6)); h+='<button class="kcd-sz'+(S.size===z?' on':'')+'" data-a="size" data-v="'+z+'" aria-label="size '+(i+1)+' of '+a.length+'"><span style="width:'+px+'px;height:'+px+'px"></span></button>'; });
    h+='</div>';
    S.root.querySelector(".kcd-bar").innerHTML=h;
    kcdSyncUndo(S);
    return;
  }
  main.style.display="none"; shelf.style.display="";
  if(S.view==="shelf"){
    const items=S.items;
    top.innerHTML='<button class="kcd-b" data-a="draw" aria-label="Back to drawing">⬅️'+lbl("Draw")+'</button><div class="kcd-ttl">\u{1F5BC}️ '+nm+'’s Art'+(items?' <span class="kcd-n">'+items.length+' of '+KCD_MAX+'</span>':'')+'</div>';
    if(!items){ shelf.innerHTML='<div class="kcd-empty">Getting your pictures…</div>'; return; }
    if(!items.length){ shelf.innerHTML='<div class="kcd-empty">\u{1F3A8}<br>'+(L?'':'No pictures yet. Draw one and tap \u{1F4BE} Save!')+'</div>'; return; }
    let h='<div class="kcd-grid">';
    items.forEach(function(it){ h+='<button class="kcd-tile" data-a="one" data-v="'+kcdE(it.id)+'"><img loading="lazy" alt="" src="'+kcdE(it.thumb||it.url||"")+'">'+(it.url?'':'<span class="kcd-dev" title="Only on this tablet so far">\u{1F4F1}'+(L?'':' on this tablet only')+'</span>')+'</button>'; });
    shelf.innerHTML=h+'</div>';
    return;
  }
  const it=S.cur; if(!it){ S.view="shelf"; kcdPaint(); return; }
  top.innerHTML='<button class="kcd-b" data-a="shelf" aria-label="Back to My Art">⬅️'+lbl("My Art")+'</button><div class="kcd-ttl">'+kcdE(new Date(it.ts).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"}))+'</div>';
  let h='<div class="kcd-big"><img alt="" src="'+kcdE(it.full||it.url||it.thumb||"")+'"></div>';
  if(!it.url) h+='<div class="kcd-note">\u{1F4F1} On this tablet only — it goes to the family cloud next time it can.</div>';
  h+='<div class="kcd-row kcd-acts"><button class="kcd-b" data-a="print">\u{1F5A8}️<span class="kcd-l">Print</span></button><button class="kcd-b" data-a="keep">\u{1F3A8}<span class="kcd-l">Keep colouring</span></button>'+
    (kcdCanDelete()?'<button class="kcd-b kcd-del" data-a="del">\u{1F5D1}️<span class="kcd-l">Delete</span></button>':'')+'</div>';
  shelf.innerHTML=h;
}

// ── the shelf: this device's pages ∪ the family cloud's, newest first ──
async function kcdLoadShelf(S){
  const kk=kcdKidKey(S.kid);
  const [loc,cloud]=await Promise.all([kcdLocalList(S.kid),kcdCloudList(S.kid)]);
  const by={};
  (loc||[]).forEach(function(r){
    if(!r||!r.id) return;
    if(cloud&&r.url&&!cloud[r.id]){ kcdTx("art","readwrite",function(s){ return s.delete(kk+"/"+r.id); }).catch(function(){}); return; }   // went to the cloud, then Mom deleted it on another device
    by[r.id]={id:r.id,ts:r.ts||0,w:r.w,h:r.h,url:r.url||"",thumb:r.thumb||"",local:true};
  });
  if(cloud&&typeof cloud==="object") Object.keys(cloud).forEach(function(id){
    const c=cloud[id]; if(!c||typeof c!=="object"||!/^https:\/\//.test(String(c.url||""))) return;
    if(by[id]){ if(!by[id].url) by[id].url=c.url; return; }
    by[id]={id:id,ts:+c.ts||0,w:+c.w||0,h:+c.h||0,url:c.url,thumb:"",local:false};
  });
  S.cloudOk=!!cloud; S.kk=kk;
  return Object.keys(by).map(function(i){ return by[i]; }).sort(function(a,b){ return b.ts-a.ts; });
}
async function kcdShowShelf(){
  const S=kcdS; if(!S) return;
  if(S.board&&S.dirty) kcdWipSave(S);
  S.view="shelf"; S.items=null; kcdPaint();
  const items=await kcdLoadShelf(S);
  if(kcdS!==S) return;
  S.items=items; if(S.view==="shelf") kcdPaint();
  kcdRetry(S);
}
async function kcdOne(id){
  const S=kcdS; if(!S||!S.items) return;
  const it=S.items.find(function(x){ return x.id===id; }); if(!it) return;
  S.cur=it; S.view="one"; kcdPaint();
  if(it.local&&!it.full){
    try{ const rec=await kcdTx("art","readonly",function(s){ return s.get(kcdKidKey(S.kid)+"/"+id); }); const b=rec&&kcdUnpack(rec.jpg); if(b){ it.full=URL.createObjectURL(b); if(kcdS===S&&S.cur===it) kcdPaint(); } }catch(e){}
  }
}

// ── save ──
async function kcdSave(){
  const S=kcdS; if(!S||!S.board||S.saving) return;
  S.saving=true;
  try{
    const items=S.items||await kcdLoadShelf(S); S.items=items;   // the shelf's own once-read (or the one it already made this visit)
    if(items.length>=KCD_MAX){ kcdSay(S.little?"\u{1F5BC}️ Full! Ask Mom.":"Your shelf is full ("+KCD_MAX+" pictures). Ask Mom to clear some."); return; }
    const c=S.board.composite();
    const blob=await kcdBlob(c,"image/jpeg",KCD_Q);
    const rec={id:kcdNewId(),kid:kcdKidKey(S.kid),ts:Date.now(),w:c.width,h:c.height,jpg:await kcdPack(blob),thumb:kcdThumb(c),url:""};
    await kcdTx("art","readwrite",function(s){ return s.put(rec,rec.kid+"/"+rec.id); });   // on the device first
    S.dirty=false; kcdWipSave(S);
    const it={id:rec.id,ts:rec.ts,w:rec.w,h:rec.h,url:"",thumb:rec.thumb,local:true}; S.items=[it].concat(items);
    let up="";
    if(kcdCanUpload()){
      kcdSay(S.little?"⭐":"Saved! Sending it to the family cloud…");
      try{ up=await kcdUpload(rec); rec.url=up; it.url=up; await kcdTx("art","readwrite",function(s){ return s.put(rec,rec.kid+"/"+rec.id); }); }catch(e){ console.warn("[HA] 🎨 art upload — kept on this device",e); }
    }
    if(kcdS!==S) return;
    const msg=up?"⭐ Saved to My Art!":"⭐ Saved to My Art — on this tablet only for now.";
    if(await kcdAsk(S.little?"⭐ \u{1F5BC}️":msg+" Start a new page?","New page","Keep drawing")){ kcdMakeBoard(S); S.dirty=false; kcdWipClear(S); }
  }catch(e){ console.error("[HA] 🎨 save",e); kcdSay("Sorry — that didn’t save. Try again."); }
  finally{ S.saving=false; }
}

// ── print: the one page, fit to one sheet, portrait / landscape from the picture, nothing else of the app ──
function kcdPrint(){
  const S=kcdS, it=S&&S.cur; if(!it) return;
  const w=window.open("","_blank");   // opened inside the tap, so a pop-up blocker lets it through
  if(!w){ kcdSay("Allow pop-ups to print"); return; }
  const land=(+it.w||1)>(+it.h||1);
  const go=function(src){
    const html='<!doctype html><html><head><meta charset="utf-8"><title>'+kcdE(kcdName(S.kid))+'’s picture</title><style>@page{size:'+(land?'landscape':'portrait')+';margin:0.4in}html,body{margin:0;padding:0;background:#fff}'+
      '.pg{display:flex;align-items:center;justify-content:center;width:100%;height:'+(land?'7.6in':'10.1in')+';page-break-inside:avoid;break-inside:avoid}img{display:block;max-width:100%;max-height:100%;width:auto;height:auto}'+
      '@media screen{.pg{height:96vh}}</style></head><body><div class="pg"><img src="'+kcdE(src)+'" alt=""></div><scr'+'ipt>window.onload=function(){setTimeout(function(){window.print()},250)}</scr'+'ipt></body></html>';
    try{ w.document.open(); w.document.write(html); w.document.close(); }catch(e){ kcdSay("Printing did not work."); }
  };
  if(it.local){
    kcdTx("art","readonly",function(s){ return s.get(kcdKidKey(S.kid)+"/"+it.id); }).then(function(rec){ const b=rec&&kcdUnpack(rec.jpg); if(!b) throw new Error("gone"); return kcdDataUrl(b); }).then(go).catch(function(){ if(it.url) go(it.url); else { try{ w.close(); }catch(e){} kcdSay("Printing did not work."); } });
  } else go(it.url);
}

// ── keep colouring a saved page: back on the board (the device's own copy, else the cloud copy) ──
async function kcdKeep(){
  const S=kcdS, it=S&&S.cur; if(!it) return;
  if(S.dirty&&!(await kcdAsk(S.little?"\u{1F3A8}?":"Your drawing isn’t saved. Open this picture instead?","Open it","Go back"))) return;
  let blob=null;
  try{
    if(it.local){ const rec=await kcdTx("art","readonly",function(s){ return s.get(kcdKidKey(S.kid)+"/"+it.id); }); blob=rec&&kcdUnpack(rec.jpg); }
    if(!blob&&it.url){ const r=await fetch(it.url); if(!r.ok) throw new Error("HTTP "+r.status); blob=await r.blob(); }
  }catch(e){ console.warn("[HA] 🎨 keep colouring",e); blob=null; }
  if(kcdS!==S) return;
  if(!blob){ kcdSay("This picture can be looked at and printed, but not coloured again on this device."); return; }
  S.view="draw"; kcdPaint();
  await new Promise(function(r){ requestAnimationFrame(function(){ r(); }); });
  try{ kcdMakeBoard(S,+it.w||0,+it.h||0); await S.board.loadPaint(blob); S.dirty=false; kcdSyncUndo(S); kcdWipSave(S); }
  catch(e){ console.error("[HA] 🎨 keep colouring",e); kcdSay("Sorry — that picture didn’t open."); }
}

// ── delete: Mom (or Dad unlocked) only ──
async function kcdDelete(){
  const S=kcdS, it=S&&S.cur; if(!it||!kcdCanDelete()) return;
  if(!(await kcdAsk("Delete this picture? It can’t be undone.","Delete","Keep it"))) return;
  if(!kcdCanDelete()) return;
  try{ await kcdTx("art","readwrite",function(s){ return s.delete(kcdKidKey(S.kid)+"/"+it.id); }); }catch(e){}
  if(it.url&&typeof db!=="undefined"&&db&&!(typeof _dryRun==="function"&&_dryRun())){
    try{ db.ref(kcdArtPath(S.kid,it.id)).remove(); }catch(e){}   // this one record only
    try{ if(typeof firebase!=="undefined"&&typeof firebase.storage==="function") firebase.storage().ref(kcdArtPath(S.kid,it.id)+".jpg").delete().catch(function(){}); }catch(e){}
  }
  if(it.full) try{ URL.revokeObjectURL(it.full); }catch(e){}
  S.items=(S.items||[]).filter(function(x){ return x.id!==it.id; }); S.cur=null; S.view="shelf"; kcdPaint();
}

// ── taps ──
async function kcdClick(ev){
  const b=ev.target.closest&&ev.target.closest("[data-a]"); const S=kcdS; if(!b||!S||b.closest(".kcd-modal")) return;
  const a=b.getAttribute("data-a"), v=b.getAttribute("data-v");
  if(a==="close") return kcdClose();
  if(a==="shelf") return kcdShowShelf();
  if(a==="draw"){ S.view="draw"; S.cur=null; kcdPaint(); setTimeout(kcdOnResize,0); return; }
  if(a==="one") return kcdOne(v);
  if(a==="print") return kcdPrint();
  if(a==="keep") return kcdKeep();
  if(a==="del") return kcdDelete();
  if(a==="save") return kcdSave();
  if(!S.board) return;
  if(a==="tool"){ S.tool=v; if(v!=="eraser") S.lastBrush=v; }
  else if(a==="mode") S.mode=(v==="fill")?"fill":"draw";
  else if(a==="color"){ S.color=v; if(S.tool==="eraser") S.tool=S.lastBrush||"marker"; }
  else if(a==="size") S.size=+v||55;
  else if(a==="undo"){ S.board.undo(); return; }
  else if(a==="redo"){ S.board.redo(); return; }
  else if(a==="clear"){ if(await kcdAsk(S.little?"\u{1F5D1}️?":"Clear the whole page?","Clear it","Keep it")&&kcdS===S&&S.board) S.board.clear(); return; }
  kcdApplyTools(S); kcdPaint();
}
const KCD_CSS="#kcd-root{position:fixed;inset:0;z-index:9000;background:#f5f2ec;display:flex;flex-direction:column;font-family:'DM Sans',sans-serif;color:#292524;-webkit-user-select:none;user-select:none}"+
  "#kcd-root .kcd-top{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#fff;border-bottom:2px solid var(--kc)}"+
  "#kcd-root .kcd-ttl{flex:1;min-width:0;font-size:17px;font-weight:800;color:var(--kc);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
  "#kcd-root .kcd-n{font-size:12px;font-weight:700;color:#78716c;margin-left:6px}"+
  "#kcd-root .kcd-main{flex:1;min-height:0;display:flex;flex-direction:column}"+
  "#kcd-root .kcd-stage{flex:1;min-height:0;position:relative;background:#d6d3d1}"+
  "#kcd-root .kcd-bar{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:center;padding:6px 8px calc(6px + env(safe-area-inset-bottom));background:#fff;border-top:1.5px solid #e7e5e4}"+
  "#kcd-root .kcd-grp{display:flex;gap:5px;align-items:center;flex-wrap:wrap;justify-content:center}"+
  "#kcd-root .kcd-b{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:44px;height:44px;padding:0 8px;border-radius:12px;border:2px solid #e7e5e4;background:#fff;font-size:20px;font-weight:800;color:#292524;cursor:pointer;font-family:inherit;-webkit-tap-highlight-color:transparent}"+
  "#kcd-root .kcd-b.on{border-color:var(--kc);box-shadow:inset 0 0 0 2px var(--kc);background:#fafaf9}"+
  "#kcd-root .kcd-b:disabled{opacity:.35;cursor:default}"+
  "#kcd-root .kcd-l{font-size:13px}"+
  "#kcd-root .kcd-save{background:var(--kc);border-color:var(--kc);color:#fff}"+
  "#kcd-root .kcd-sw{width:32px;height:32px;border-radius:50%;border:2px solid rgba(0,0,0,.18);cursor:pointer;padding:0}"+
  "#kcd-root .kcd-sw.on{outline:3px solid var(--kc);outline-offset:2px;transform:scale(1.12)}"+
  "#kcd-root .kcd-sz{width:40px;height:40px;border-radius:12px;border:2px solid #e7e5e4;background:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}"+
  "#kcd-root .kcd-sz span{display:block;border-radius:50%;background:#292524}"+
  "#kcd-root .kcd-sz.on{border-color:var(--kc);box-shadow:inset 0 0 0 2px var(--kc)}"+
  "#kcd-root.kcd-little .kcd-b{min-width:64px;height:64px;font-size:32px;border-radius:16px}"+
  "#kcd-root.kcd-little .kcd-sw{width:52px;height:52px}"+
  "#kcd-root.kcd-little .kcd-sz{width:64px;height:64px;border-radius:16px}"+
  "#kcd-root.kcd-little .kcd-ttl{font-size:22px}"+
  "#kcd-root .kcd-shelf{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px}"+
  "#kcd-root .kcd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}"+
  "#kcd-root.kcd-little .kcd-grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}"+
  "#kcd-root .kcd-tile{position:relative;padding:6px;border-radius:14px;border:2px solid #e7e5e4;background:#fff;cursor:pointer;aspect-ratio:1;display:flex;align-items:center;justify-content:center}"+
  "#kcd-root .kcd-tile img{max-width:100%;max-height:100%;display:block;border-radius:6px}"+
  "#kcd-root .kcd-dev{position:absolute;left:6px;bottom:6px;font-size:11px;font-weight:800;background:rgba(255,255,255,.92);border:1px solid #e7e5e4;border-radius:999px;padding:2px 7px;color:#57534e}"+
  "#kcd-root .kcd-empty{padding:60px 16px;text-align:center;font-size:18px;font-weight:700;color:#78716c;line-height:2}"+
  "#kcd-root .kcd-big{display:flex;align-items:center;justify-content:center;height:calc(100% - 96px);min-height:200px}"+
  "#kcd-root .kcd-big img{max-width:100%;max-height:100%;background:#fff;border-radius:6px;box-shadow:0 2px 12px rgba(0,0,0,.15)}"+
  "#kcd-root .kcd-note{text-align:center;font-size:12.5px;font-weight:700;color:#57534e;margin-top:8px}"+
  "#kcd-root .kcd-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}"+
  "#kcd-root .kcd-acts{margin-top:10px}"+
  "#kcd-root .kcd-del{border-color:#fca5a5;color:#b91c1c}"+
  "#kcd-root .kcd-modal{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:5;padding:16px}"+
  "#kcd-root .kcd-card{background:#fff;border-radius:18px;padding:20px;max-width:380px;width:100%;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.25)}"+
  "#kcd-root .kcd-q{font-size:18px;font-weight:800;margin-bottom:16px;line-height:1.35}"+
  "#kcd-root.kcd-little .kcd-q{font-size:40px}"+
  "#kcd-root .kcd-yes{border-color:#16a34a;color:#15803d}"+
  "#kcd-root .kcd-toast{display:none;position:absolute;left:50%;top:70px;transform:translateX(-50%);z-index:6;background:#292524;color:#fff;padding:10px 18px;border-radius:14px;font-size:15px;font-weight:700;max-width:90%;text-align:center}"+
  "@media (orientation:landscape) and (max-height:560px){#kcd-root .kcd-main{flex-direction:row}#kcd-root .kcd-bar{width:230px;flex-direction:column;flex-wrap:nowrap;overflow-y:auto;justify-content:flex-start;border-top:none;border-left:1.5px solid #e7e5e4}#kcd-root.kcd-little .kcd-bar{width:300px}#kcd-root .kcd-l{display:none}}";
// KCDRAWPAGE_END
// ── end of draw.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_draw=true;

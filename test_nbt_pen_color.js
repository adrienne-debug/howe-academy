// 🖍 NBTPENCOLOR (a beta mom's report, relayed 2026-12-01: "It says color the circle a certain color. Well, it did not allow for
// different colors for the pen."): on the on-screen notebook a kid's device gets colour dots beside ✏️ and a 🖍 crayon (wide,
// see-through). Nothing picked = today's blue; Mom mode gets the dots too,
// but nothing picked there = her red and her pick is never saved; the stroke keeps its {c,w,p} shape at the same path.
// The whole notebook viewer block (NBTABLET) runs here in a vm with a fake page, canvas and database.
// Run: node test_nbt_pen_color.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name); } }

const bs = src.indexOf("// NBTABLET_START"), be = src.indexOf("// NBTABLET_END");
const ps = src.indexOf("// NBTPENCOLOR_START"), pe = src.indexOf("// NBTPENCOLOR_END");
ok(ps > bs && pe > ps && pe < be, "NBTPENCOLOR block found inside the notebook viewer block");
ok(src.split("// NBTPENCOLOR_START").length === 2 && src.split("// NBTPENCOLOR_END").length === 2, "block markers appear once each");
const pblk = ps > 0 ? src.slice(ps, pe) : "";
ok(pblk.indexOf("2026-12-01") > 0, "the block cites the report and its date");
ok(!/\b(lincoln|ellis|lucy|julian|caleb|taylor|makenzie|andrew|adrienne|howe)\b/i.test(pblk), "no family or kid names in the block");
ok(src.indexOf("\u{1F500}") < 0 && pblk.indexOf("\u{1F500}") < 0, "no 🔀");
ok(!/db\.ref|\.set\(|\.update\(|\.remove\(|firebase/.test(pblk), "the block reads and writes no database at all");
ok(pblk.indexOf("HA_LS.setItem(\"ha_nbt_col_\"+v.kid") > 0, "the pick is remembered on this device only (HA_LS, per kid)");

const blk = src.slice(bs, be);
const WB = src.slice(src.indexOf('const WB_PEN="'), src.indexOf("\n", src.indexOf('const WB_PEN="')));
ok(WB === 'const WB_PEN="#1d4ed8", WB_MOMPEN="#dc2626";', "pen colours unchanged: kid blue, Mom red");

// ── run the viewer block in a vm ──
function makeWorld(code, opts) {
  opts = opts || {};
  const listeners = {}, els = {}, writes = [], ls = {}, ops = [];
  const ctx2d = () => ({ clearRect() { ops.push(["clear"]); }, beginPath() {}, moveTo() {}, lineTo() {}, arc() {}, fillText() {}, fill() {},
    stroke() { ops.push(["stroke", this.strokeStyle, this.lineWidth, this.globalAlpha]); }, save() {}, restore() {}, set lineCap(v) {}, set lineJoin(v) {},
    strokeStyle: "#000000", lineWidth: 1, globalAlpha: 1, fillStyle: "" });
  const el = id => els[id] || (els[id] = { id, style: {}, innerHTML: "", width: 816, height: 1056, children: [], classList: { add() {}, remove() {}, contains() { return false; } },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 816, height: 1056 }), getContext() { return this._g || (this._g = ctx2d()); },
    setPointerCapture() {}, querySelector() { return null; }, querySelectorAll() { return []; }, appendChild() {}, remove() {}, contentDocument: null });
  const document = { getElementById: el, addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f); }, createElement: () => el("x" + Math.random()),
    body: { appendChild() {} }, querySelector: () => null, querySelectorAll: () => [] };
  const ref = p => ({ set(v) { writes.push(["set", p, JSON.parse(JSON.stringify(v))]); return Promise.resolve(); },
    update(v) { writes.push(["update", p, v]); return Promise.resolve(); }, once() { return Promise.resolve({ val: () => (opts.ink || {})[p] || null }); } });
  const c = { console, setTimeout, clearTimeout, Promise, JSON, Math, Date, Object, Array, String, Number, parseInt, isNaN,
    document, window: { addEventListener() {}, devicePixelRatio: 1 }, location: { search: opts.dry ? "?dryrun=1" : "" },
    HA_LS: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); }, removeItem: k => { delete ls[k]; } },
    db: { ref }, momHere: () => !!c._mom, wbMomEyes: () => !!c._mom, momHereCards: () => !!c._mom, _mom: !!opts.mom,
    cap: s => String(s).charAt(0).toUpperCase() + String(s).slice(1), gwShowToast() {}, alert() {}, confirm: () => true, dbg() {}, haDragOn() {}, haDragOff() {},
    esc: s => String(s), WK: "week1" };
  vm.createContext(c);
  vm.runInContext(WB + "\nfunction _dryRun(){ return /[?&]dryrun=1/.test(location.search); }\n" + code +
    "\nthis.__ = {get v(){return nbtView;}, set v(x){nbtView=x;}, nbtBarRender, nbtPaint, nbtSave, nbtUndo, nbtClear, nbtTool, nbtEraseAt, nbtLoadInk," +
    " pen: typeof nbtPenCol==='function'?nbtPenCol:null, cols: typeof NBT_COLS!=='undefined'?NBT_COLS:null };", c);
  const api = c.__;
  api.c = c; api.els = els; api.writes = writes; api.ls = ls; api.ops = ops; api.listeners = listeners;
  api.open = function () {
    api.v = { kid: "kidA", wk: "week1", page: 1, n: 2, days: ["monday", "monday"], day: "monday", noDay: false, strokes: [], dirty: false, tool: "pen",
      penOnly: false, sawPen: false, ink: true, key: "k", ready: true, ans: false, ansPage: 1, ansN: 0, ansLabels: [], ansReady: false };
    el("nbt-ink"); el("nbt-hold"); el("nbt-bar");
  };
  api.draw = function (pts, pressure) {   // one finger stroke on the ink canvas
    const cv = els["nbt-ink"], mk = (t, p) => ({ type: t, target: cv, pointerType: "touch", pointerId: 1, pressure: pressure || 0, buttons: 1,
      clientX: p[0] * 816, clientY: p[1] * 1056, preventDefault() {}, getCoalescedEvents: null });
    listeners.pointerdown.forEach(f => f(mk("pointerdown", pts[0])));
    pts.slice(1).forEach(p => listeners.pointermove.forEach(f => f(mk("pointermove", p))));
    listeners.pointerup.forEach(f => f(mk("pointerup", pts[pts.length - 1])));
    return api.v.strokes[api.v.strokes.length - 1];
  };
  api.bar = () => els["nbt-bar"].innerHTML;
  return api;
}
let W;
try { W = makeWorld(blk); ok(true, "the viewer block runs in the test page"); } catch (e) { ok(false, "the viewer block runs: " + e.message); process.exit(1); }
const ZIG = [[0.3, 0.3], [0.35, 0.32], [0.4, 0.3]];

// nothing picked = today's blue, today's thin pen
W.open(); W.nbtBarRender();
let s = W.draw(ZIG);
ok(s && s.c === "#1d4ed8" && s.w > 0.002 && s.w < 0.006 && Object.keys(s).sort().join() === "c,p,w", "nothing picked: the pen is today's blue, thin, {c,w,p}");
ok(!/box-shadow:0 0 0 3px/.test(W.bar()), "nothing picked: no dot carries the ring");

// the dots
const COLS = W.cols || [];
ok(COLS.length >= 10 && COLS.every(c => /^#[0-9a-f]{6}$/.test(c)), "a row of colour dots (plain #rrggbb)");
const html = W.bar();
ok(COLS.every(c => html.indexOf("nbtPenCol('" + c + "')") > 0 && html.indexOf("background:" + c) > 0), "every colour is a dot in the kid's bar");
ok((html.match(/width:40px;height:40px;border-radius:50%/g) || []).length === COLS.length, "dots are 40px round targets");
ok(/nbtTool\('pen'\)[^>]*height:44px/.test(html) && /nbtTool\('crayon'\)[^>]*height:44px/.test(html) && html.indexOf("🖍") > 0, "✏️ and 🖍 are big buttons side by side");
const vis = html.replace(/<[^>]*>/g, "").replace(/✏️|🖍️|[✕◀▶…]/g, "");
ok(!/\b(red|orange|yellow|green|blue|purple|pink|brown|black|gr[ae]y)\b/i.test(vis), "no colour words on screen — pictures only");
// the coloring app's little-kid colours, where they match
const LITTLE = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#ff6fa8", "#795548", "#212121"];
ok(LITTLE.every(c => COLS.indexOf(c) >= 0), "the dots are the coloring app's little-kid colours");
// no white: too pale to show on the page
const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
ok(COLS.length && COLS.every(c => lum(c) < 0.85), "no white (or anything as pale — white #f3f4f6 is 0.90; the yellow dot is 0.73)");
// every colour a page can ask a child to use has a dot: the Pre-K decks (cur.colors / CB_COLORS_DEFAULT / the Colors mastery list)
// and any page that says "color … <colour>" — white is the one left out on purpose (leave it white / paper is white)
const nbSrc = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const asked = new Set();
const ADD = w => asked.add(w.toLowerCase().replace("grey", "gray"));
(nbSrc.match(/CB_COLORS_DEFAULT = \[[^\]]*\]/) || [""])[0].replace(/"([A-Za-z]+)"/g, (m, w) => ADD(w));
(nbSrc.match(/colors: +\[\[[^\n]*\]\]/) || [""])[0].replace(/\["([A-Za-z]+)", *"#/g, (m, w) => ADD(w));
(src.match(/Colors:\["Red"[^\]]*\]/) || [""])[0].replace(/"([A-Za-z]+)"/g, (m, w) => ADD(w));
const WORDS = "red|orange|yellow|green|blue|purple|pink|brown|black|white|gray|grey|gold|tan|silver|violet";
(nbSrc.match(new RegExp("[Cc]olou?r (?:it|them|the [a-z ]{1,20}?|a [a-z]+) (" + WORDS + ")\\b(?: or (" + WORDS + "))?", "g")) || []).forEach(m => m.replace(new RegExp("\\b(" + WORDS + ")\\b", "g"), (x, w) => ADD(w)));
const NAME = { red: "#e53935", orange: "#fb8c00", yellow: "#fdd835", green: "#43a047", blue: "#1e88e5", purple: "#8e24aa", pink: "#ff6fa8", brown: "#795548", black: "#212121", gray: "#9e9e9e" };
ok(asked.size >= 10 && asked.has("red") && asked.has("gray"), "found the colours the pages ask for (" + [...asked].join(", ") + ")");
const missing = [...asked].filter(w => w !== "white" && w !== "gold" && !(NAME[w] && COLS.indexOf(NAME[w]) >= 0));
ok(missing.length === 0, "every colour a page asks for has a dot (white can't show; gold is asked only as \"brown or gold\")" + (missing.length ? " — missing: " + missing : ""));
ok(!asked.has("gold") || /brown or gold/.test(nbSrc), "gold is only ever the other choice beside brown");

// picking a dot: that colour is the colour saved on the stroke; the ring moves to it
if (!W.pen) { console.log("\n" + pass + " passed, " + (fail + 1) + " failed — no colour pens in this tree"); process.exit(1); }
W.pen("#8e24aa");
s = W.draw(ZIG);
ok(s.c === "#8e24aa" && s.w < 0.006, "a picked colour is the colour on the stroke (thin pen)");
ok(/background:#8e24aa;border:3px solid #fff;box-shadow:0 0 0 3px/.test(W.bar()) && (W.bar().match(/box-shadow:0 0 0 3px/g) || []).length === 1, "the picked dot (and only it) has the ring");
ok(W.ls["ha_nbt_col_kidA"] === "#8e24aa", "the pick is remembered for this kid on this device");
W.pen("#ffffff"); ok(W.v.col === "#8e24aa", "a colour that is not a dot is refused");

// the crayon: same colour, wide, see-through; ✏️ goes back to the thin pen
W.nbtTool("crayon");
s = W.draw(ZIG);
ok(s.c === "#8e24aab3" && s.w >= 0.02 && Object.keys(s).sort().join() === "c,p,w", "🖍: the picked colour, see-through (#rrggbbaa), wide — still {c,w,p}");
W.nbtTool("pen"); s = W.draw(ZIG);
ok(s.c === "#8e24aa" && s.w < 0.006, "✏️ after 🖍 is the thin pen, unchanged");
W.nbtTool("erase"); W.pen("#43a047"); ok(W.v.tool === "pen", "tapping a dot while erasing goes back to the pen");
W.nbtTool("crayon"); W.pen("#fdd835"); ok(W.v.tool === "crayon", "tapping a dot keeps the crayon when it is the tool");

// the painter draws each stroke in its own colour and width (old strokes exactly as before)
W.v.strokes = [{ c: "#1d4ed8", w: 0.004, p: [[0.1, 0.1], [0.2, 0.2]] }, { w: 0.003, p: [[0.1, 0.1]] }, { c: "#dc2626", w: 0.005, p: [[0.5, 0.5], [0.6, 0.6]] },
  { c: "#43a047b3", w: 0.032, p: [[0.3, 0.3], [0.4, 0.4]] }];
W.ops.length = 0; W.nbtPaint();
const st = W.ops.filter(o => o[0] === "stroke");
ok(st.length === 4 && st[0][1] === "#1d4ed8" && st[1][1] === "#1d4ed8" && st[2][1] === "#dc2626" && st[3][1] === "#43a047b3", "painter: old strokes in their colours (no colour = blue), the crayon in its see-through colour");
ok(Math.abs(st[0][2] - 0.004 * 816) < 1e-6 && Math.abs(st[3][2] - 0.032 * 816) < 1e-6 && st.every(o => o[3] === 1), "painter: widths from the stroke, no alpha games of its own");

// loading a page keeps the crayon's colour (the loader maps {c,w,p})
const ld = blk.slice(blk.indexOf("async function nbtLoadInk("), blk.indexOf("function nbtFitCanvas("));
ok(/st:\{c:k\.c,w:k\.w,p:/.test(blk.slice(blk.indexOf("function nbtInkRead("), blk.indexOf("function nbtInkMerge("))) && ld.indexOf("nbtInkMerge(v,nbtInkRead(d))") > 0, "loader: c (with its alpha) and w come through as saved");

// Erase / Undo / Clear behave as before on a crayon stroke
W.v.strokes = []; W.nbtTool("crayon"); W.draw(ZIG); W.nbtTool("pen"); W.draw([[0.7, 0.7], [0.72, 0.72]]);
W.nbtUndo(); ok(W.v.strokes.length === 1 && W.v.strokes[0].c === "#fdd835b3", "Undo takes the last stroke off");
W.nbtEraseAt([0.35, 0.32]); ok(W.v.strokes.length === 0, "Erase takes a crayon stroke off where it is touched");
W.draw(ZIG); W.nbtClear(); ok(W.v.strokes.length === 0, "Clear empties the page");

// saving: the same one path, the same {v,s,ts}; dry run writes nothing
(async () => {
  W.v.strokes = []; W.nbtTool("crayon"); W.draw(ZIG); W.writes.length = 0;
  await W.nbtSave(true);
  ok(W.writes.length === 1 && W.writes[0][0] === "update" && W.writes[0][1] === "notebookWork/kidA/week1/1", "save: one update at notebookWork/<kid>/<week>/<page> — no new path");
  const _sk = Object.keys(W.writes[0][2]).filter(k => k.indexOf("s/") === 0);
  ok(_sk.length === 1 && W.writes[0][2][_sk[0]].c === "#fdd835b3" && Object.keys(W.writes[0][2]).length === 2 && "ts" in W.writes[0][2], "save: the stroke (its own key, NBTINKSAFE) carries the see-through colour; ts stamped");
  const D = makeWorld(blk, { dry: true }); D.open(); D.pen("#e53935"); D.draw(ZIG); D.writes.length = 0; await D.nbtSave(true);
  ok(D.writes.length === 0 && D.v.dirty === false, "?dryrun=1: nothing is written");
  ok(Object.keys(D.ls).every(k => k.indexOf("ha_nbt_col_") === 0 || k === "k"), "only the device's own pick key is stored");

  // Mom mode (one shared tablet, Mom beside the child): the same dots; nothing picked = her red; her pick lives only on the open view
  const M = makeWorld(blk, { mom: true }); M.open(); M.ls["ha_nbt_col_kidA"] = "#43a047"; M.nbtBarRender();
  let mb = M.bar();
  ok(COLS.every(c => mb.indexOf("nbtPenCol('" + c + "')") > 0) && mb.indexOf("nbtTool('crayon')") > 0 && mb.indexOf("nbtTool('pen')") > 0, "Mom mode: ✏️, 🖍 and every colour dot are shown");
  ok(mb.indexOf("nbtPenCol('')") > 0 && mb.indexOf("nbtPenCol('')") < mb.indexOf("nbtPenCol('" + COLS[0] + "')") && /nbtPenCol\(''\)" style="[^"]*background:#dc2626;border:3px solid #fca5a5;box-shadow:0 0 0 3px/.test(mb), "Mom mode: her red dot comes first, ringed as the pick while nothing else is picked");
  ok((mb.match(/box-shadow:0 0 0 3px/g) || []).length === 1, "Mom mode: the kid's saved pick is not shown as hers");
  s = M.draw(ZIG); ok(s.c === "#dc2626" && s.w < 0.006, "Mom mode, nothing picked: ✏️ is her red, thin, as today (the kid's saved green is not read)");
  M.nbtTool("crayon"); s = M.draw(ZIG); ok(s.c === "#dc2626b3" && s.w >= 0.02, "Mom mode, nothing picked: 🖍 is her red, wide and see-through");
  M.nbtTool("pen"); M.pen("#1e88e5"); s = M.draw(ZIG);
  ok(s.c === "#1e88e5" && M.v.momCol === "#1e88e5", "Mom mode: a picked dot is the colour on her stroke");
  ok(M.ls["ha_nbt_col_kidA"] === "#43a047" && Object.keys(M.ls).filter(k => k.indexOf("ha_nbt_col_") === 0).length === 1, "Mom mode: her pick is not saved on the device; the kid's saved pick is untouched");
  ok(M.v.col === undefined, "Mom mode: the kid's saved pick is never even read");
  M.pen(""); s = M.draw(ZIG); ok(s.c === "#dc2626" && M.v.momCol === "", "Mom mode: her red dot takes the pen back to red");
  ok(/background:#dc2626;border:3px solid #fca5a5;box-shadow:0 0 0 3px/.test(M.bar()), "Mom mode: back on red, her dot carries the ring again");
  const M2 = makeWorld(blk, { mom: true }); M2.open(); s = M2.draw(ZIG); ok(s.c === "#dc2626", "Mom mode: each notebook opens with her red again");
  // the kid side never sees Mom's dot or Mom's pick, and "" is refused there
  W.v.col = "#43a047"; W.v.momCol = "#1e88e5"; W.nbtBarRender(); W.pen("");
  ok(W.bar().indexOf("nbtPenCol('')") < 0 && W.v.col === "#43a047", "kid mode: no Mom's-red dot; an empty pick is refused");
  W.nbtTool("pen"); s = W.draw(ZIG); ok(s.c === "#43a047", "kid mode: a pick left on the view by Mom mode is not the kid's colour");

  // a remembered pick comes back for that kid (and only a real dot)
  const R = makeWorld(blk); R.ls["ha_nbt_col_kidA"] = "#ff6fa8"; R.open(); s = R.draw(ZIG); ok(s.c === "#ff6fa8", "a remembered pick comes back for the kid on this device");
  const R2 = makeWorld(blk); R2.ls["ha_nbt_col_kidA"] = "red;x"; R2.open(); s = R2.draw(ZIG); ok(s.c === "#1d4ed8", "a junk remembered value is ignored (today's blue)");

  // baseline: this tree minus the feature block = the app before (bar and new strokes)
  const base = blk.slice(0, blk.indexOf("// NBTPENCOLOR_START")) + blk.slice(blk.indexOf("// NBTPENCOLOR_END") + "// NBTPENCOLOR_END".length);
  const B = makeWorld(base); B.open(); B.nbtBarRender();
  ok(B.bar().indexOf("nbtPenCol(") < 0 && B.bar().indexOf("🖍") < 0 && B.bar().indexOf(">✏️</button>") > 0, "without the block: the bar is ✏️ alone, as before");
  s = B.draw(ZIG); ok(s.c === "#1d4ed8" && s.w < 0.006 && Object.keys(s).sort().join() === "c,p,w", "without the block: a stroke is today's blue pen");
  B.v.strokes = [{ c: "#8e24aab3", w: 0.032, p: [[0.3, 0.3], [0.4, 0.4]] }]; B.ops.length = 0; B.nbtPaint();
  const bo = B.ops.filter(o => o[0] === "stroke");
  ok(bo.length === 1 && bo[0][1] === "#8e24aab3" && Math.abs(bo[0][2] - 0.032 * 816) < 1e-6, "older code paints a new crayon stroke (wide, its see-through colour) with no change");
  const mainPaint = base.slice(base.indexOf("function nbtPaint("), base.indexOf("// Pointer plumbing"));
  const nowPaint = blk.slice(blk.indexOf("function nbtPaint("), blk.indexOf("// Pointer plumbing"));
  ok(mainPaint === nowPaint && nowPaint.indexOf("NBTPENCOLOR") < 0, "the painter itself is untouched");
  ok(base.replace(/\(typeof nbtPenBar==="function"\?nbtPenBar\(v,btn\):(btn\("✏️","nbtTool\(\\'pen\\'\)",v\.tool==="pen"\))\)\+   \/\/ NBTPENCOLOR/, "$1+")
    .replace(/\n    if\(typeof nbtPenStroke==="function"\) nbtPenStroke\(nbtView,nbtView\._live\);[^\n]*/, "").indexOf("NBTPENCOLOR") < 0, "the only touches outside the block are the two guarded call sites");

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

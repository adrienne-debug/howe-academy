// 🎨 NBTCOLOR (index.html, the door) + NBTCOLORPAGE (nbcolor.js, the coloring screen): a child fills in and colors a notebook page on the
// tablet (her ask 2026-12-28). Checks: the door and its few hook lines · color is saved beside the writing, never with it, one targeted
// update, nothing in a dry run · a shape's outline comes back as the same shape · a stroke comes back as the same stroke · a fill behind
// words is pale · undo, redo, filling a shape again, clear · another device's color is kept · draw.js's board additions change nothing for Draw.
// Run: node test_nbt_color.js
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) { pass++; console.log("  ✓ " + n); } else { fail++; console.log("  ✗ " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 300) : "")); } };
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), raw = rd("index.html"), nc = rd("nbcolor.js"), draw = rd("draw.js");
const cut = (s, n) => { const a = s.indexOf("// " + n + "_START"), b = s.indexOf("// " + n + "_END"); if (a < 0 || b < a) throw new Error(n + " block not found"); return s.slice(a, b); };
const door = cut(raw, "NBTCOLOR"), page = cut(nc, "NBTCOLORPAGE");

console.log("\n── the door ──");
ok(raw.split("// NBTCOLOR_START").length === 2 && raw.indexOf("// NBTCOLOR_END\n// ⇢ nbcolor.js: NBTCOLORPAGE\n") > 0, "one door block, the marker right after it");
ok(!/\b(lincoln|ellis|lucy|julian|caleb|taylor|makenzie|andrew|howe)\b/i.test(door + page), "no child's or family's name in the code");
ok((raw.match(/nbtColorBtn\(/g) || []).length === 2 && (raw.match(/nbtColorGot\(/g) || []).length === 2 && (raw.match(/nbtColorPage\(/g) || []).length === 3 && (raw.match(/ncoClose\(/g) || []).length === 1, "four hook lines in the notebook: the button, the page's color with its writing, the page turn, the close");
const tab = cut(raw, "NBTABLET"); ok(!/ncoS\b|nbtView\.nco/.test(tab) && tab.split("\n").filter(l => /nbtColor|ncoClose/.test(l)).every(l => /typeof (nbtColor\w+|ncoClose)==="function"/.test(l)), "every hook is guarded, so the viewer runs without this file");
ok(/onclick="nbtColorOpen\(\)"/.test(door) && /nbtWfLocked\(v,v\.page\)/.test(door), "a covered check page can't be opened by coloring it");
ok(/kcdEngine\(\)\.create/.test(page) && /kcdRegionAt\(/.test(page), "it colors with the Draw page's own board and finds a shape with the Draw page's own fill");
ok(!/"s\/"|\.strokes=|\.strokes\.push|nbtTodayInked/.test(page + door), "the writing and the page's ✓ are never touched");

{ const F = require("./test_fixtures/nbt_color_out.js"), b = F.out(raw); ok(b.length < raw.length - 5000 && F.out(b) === b && !/NBTCOLOR/.test(b), "it comes out of the tree whole, for the tests that rebuild the app before it"); }

console.log("\n── in a small world ──");
function world(o) {
  o = o || {}; const writes = [], notes = [];
  const g2 = () => ({ clearRect() {}, beginPath() { this.P = []; }, moveTo(x, y) { this.P.push([[x, y]]); }, lineTo(x, y) { this.P[this.P.length - 1].push([x, y]); }, closePath() {}, fill() {}, stroke() {}, getImageData(x0, y0, w, h) { // even-odd, dot centers
    const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let c = 0; const X = x0 + x + .5, Y = y0 + y + .5; this.P.forEach(L => { for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i][1] > Y) !== (L[j][1] > Y) && X < (L[j][0] - L[i][0]) * (Y - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]) c ^= 1; }); if (c) d[(y * w + x) * 4 + 3] = 255; } return { data: d }; } });
  const c = { console, Promise, setTimeout: () => 0, clearTimeout() {}, performance: { now: () => 0 }, Math, Date, Object, Array, String, Number, Map, Uint8Array, Int32Array, parseInt, JSON, isNaN,
    document: { createElement: () => ({ getContext: g2, style: {} }), getElementById: () => null }, HA_LAZY_FILES: {}, HA_LAZY_NEEDS: {}, haLazyLoad: () => Promise.resolve(true),
    nbtView: null, nbtSegHtml: () => "[seg]", nbtMode: () => o.mode || "tablet", nbtTodayRender: () => {}, momHere: () => !!o.mom, notebookSettings: {}, tab: "x", HA_LS: { setItem() {} }, _todayDay: "monday", scheduleBreakToday: () => o.off ? { type: "break" } : null, boardWeekIsThisWeek: () => !o.noweek, nbtBmDayDone: () => !!o.cards, nbtBmWhere: () => ({ wk: o.wk || "week1", day: "monday", done: false }), nbtTodayList: (m, d) => ({ mine: d === "monday" ? [4, 5] : [], week: [1] }), nbtTodayPeek() {}, nbtTodayDone: (v, L) => L.mine.every(p => v.inked[p]), gwShowToast: s => notes.push(["toast", s]), nbtWfLocked: () => false, nbtInkPath: (k, w, p) => "notebookWork/" + k + "/" + w + "/" + p, nbtKeepPage: v => v.keep || v.page, nbtObNote: (p, u) => notes.push(["note", p]), nbtObDone: (p, u) => notes.push(["done", p]),
    db: { ref: p => ({ update: u => { writes.push([p, JSON.parse(JSON.stringify(u))]); return Promise.resolve(); } }) }, _dryRun: () => !!o.dry };
  vm.createContext(c); vm.runInContext(door + "\n" + page + "\nthis.W={ncoEnc,ncoDec,ncoTrace,ncoOutline,ncoUse,ncoDraw,ncoStrokeText,ncoPale,ncoName,ncoSave,ncoChanged,ncoStep,ncoUndo,ncoClear,nbtColorGot,ncoPuddle,nbtColorHeld,nbtColorHoldSet,nbtColorSegHtml,nbtColorBtn,nbtColorOpen,set S(x){ncoS=x;}}; ncoSync=()=>{}; ncoTools=()=>{};", c);
  return Object.assign(c.W, { c, writes, notes });
}
const w = world();
{ const n = [0, 1, -1, 15, -15, 16, 31, 32, -500, 1319, 123456, -99999]; ok(w.ncoDec(w.ncoEnc(n)).join() === n.join(), "numbers come back as they went in"); ok(/^[A-Za-z0-9_-]*$/.test(w.ncoEnc(n)), "…in letters a database takes as they are"); }
{ // a ring with a hole, a speck in it, traced and drawn again
  const W = 1020, H = 1320, id = new Int32Array(W * H); let n = 0;
  for (let y = 100; y < 400; y++) for (let x = 100; x < 400; x++) { const r = Math.hypot(x - 250, y - 250); if (r < 140 && r > 60 && !(x > 345 && x < 348 && y > 248 && y < 251)) { id[y * W + x] = 1; n++; } }
  const s = w.ncoOutline(id, W, [100, 100, 399, 399], 36), B = { W, H, cur: null, regions: { id: new Int32Array(W * H), box: new Int32Array(8) }, sg: w.c.document.createElement().getContext() };
  const at = w.ncoUse(B, s); let miss = 0, extra = 0; for (let i = 0; i < id.length; i++) { if (id[i] === 1 && B.regions.id[i] !== 1) miss++; if (id[i] !== 1 && B.regions.id[i] === 1) extra++; }
  ok(s.split(".").length === 2, "a ring is two lines: outside and hole; a speck is closed over"); ok(miss + extra < n * 0.02, "the shape drawn from its text is the shape that was tapped", [n, miss, extra]); ok(s.length < 450, "…in under 450 letters", s.length);
  const dot = 250 * W + 250, big = 20000, all = w.ncoOutline(id, W, [100, 100, 399, 399], big), star = w.ncoOutline(id, W, [100, 100, 399, 399], big, [dot]);
  ok(all.split(".").length === 1 && star.split(".").length === 2, "a box with words closes over the holes in its letters, but leaves a printed star alone");
  ok(at && B.regions.id[at.y * W + at.x] === 1 && B.regions.id[250 * W + 250] === 0 && B.regions.box[2] === -1, "nothing outside it can be filled");
}
{ const pts = Array.from({ length: 50 }, (_, i) => ({ x: 100 + i * 5, y: 200 + (i % 7), p: .2 + i / 100 })), s = w.ncoStrokeText("pencil", "#1e88e5", 55, "", pts), got = [];
  const B = { board: { setTool: t => got.push(t), setColor: c => got.push(c), setSize: z => got.push(z), setStayInLines: b => got.push(b), strokeAt: p => got.push(p) } }; w.ncoDraw(B, {}, s); const q = got[4];
  ok(got.slice(0, 4).join() === "pencil,#1e88e5,55,false" && q[0].x === 100 && q[q.length - 1].x === 345 && Math.abs(q[q.length - 1].p - .7) < .06, "a stylus stroke comes back: tool, color, size, path and how hard it pressed"); ok(s.length < 260, "…50 dots in under 260 letters", s.length);
  ok(w.ncoStrokeText("marker", "#1e88e5", 55, "", pts.map(p => ({ x: p.x, y: p.y, p: .5 }))).length < s.length * .8, "a finger has no pressure, so nothing is kept for it"); }
ok(w.ncoPale("#212121") === "#afafaf" && w.ncoPale("#ffffff") === "#ffffff", "even black is a light gray behind words", w.ncoPale("#212121"));

console.log("\n── coloring, undo, saving ──");
const kid = () => { const v = { kid: "kidA", wk: "week1", page: 3, strokes: [{ p: [[.1, .1]] }], nco: { 3: { ops: [], R: {}, srv: {}, srvR: {} } } }; const eng = []; return { v, pg: 3, D: v.nco[3], tool: "fill", color: "#e53935", size: 55, stay: false, hist: [], redo: [], B: { board: { canUndo: () => eng.push("can") && true, canRedo: () => true, undo() {}, redo() {}, clear() {}, takeStroke: () => [{ x: 1, y: 2, p: .5 }, { x: 40, y: 50, p: .5 }] } } }; };
{ const x = world(), S = kid(); x.S = S; const fill = (str, col, words) => { S.hit = { str, words: !!words, color: col }; x.ncoChanged(S); };
  fill("AAA", "#111111"); fill("BBB", "#222222"); fill("AAA", "#333333"); ok(S.D.ops.length === 2 && S.D.ops[1].s === "f b 333333 " + x.ncoName("AAA"), "the same shape filled again is one line, the last color");
  x.ncoUndo(S); ok(S.D.ops.length === 2 && /111111/.test(S.D.ops[0].s), "undo brings the first color back"); x.ncoStep(S, S.redo, S.hist, "canRedo", "redo"); ok(/333333/.test(S.D.ops[1].s), "redo puts the last one on again");
  S.tool = "marker"; x.ncoChanged(S); ok(S.D.ops.length === 3 && /^s m e53935 55 - 0 /.test(S.D.ops[2].s), "a marker stroke is one line too", S.D.ops[2].s);
  x.ncoSave(S.v, 3); ok(x.writes.length === 1 && x.writes[0][0] === "notebookWork/kidA/week1/3" && Object.keys(x.writes[0][1]).every(k => /^(c|r)\/|^ts$/.test(k)), "one update at the page's own path: colors, shapes, the time — nothing of the writing", x.writes);
  ok(x.notes[0][0] === "note", "…noted in the notebook's outbox first, so a tablet with no Wi-Fi keeps it"); x.ncoSave(S.v, 3); ok(x.writes.length === 1, "nothing changed → nothing written");
  const id0 = S.D.ops[0].id; x.ncoUndo(S); x.ncoSave(S.v, 3); ok(Object.keys(x.writes[1][1]).filter(k => x.writes[1][1][k] === null).length === 1, "undo after a save takes away just that line");
  S.v.keep = 5; fill("CCC", "#444444"); S.tool = "fill"; fill("CCC", "#444444"); x.ncoSave(S.v, 3); ok(x.writes[2][0] === "notebookWork/kidA/week1/5", "Mom sent the week again: the color goes where the page is now"); S.v.keep = 0;
  x.ncoClear(S); x.ncoSave(S.v, 3); const u = x.writes[3][1]; ok(Object.keys(u).filter(k => k !== "ts").every(k => u[k] === null) && Object.keys(u).some(k => /^r\//.test(k)), "clear leaves nothing behind, shapes included"); ok(S.v.strokes.length === 1, "…and the writing is as it was"); x.ncoUndo(S); ok(S.D.ops.length > 0, "…and undo brings it all back"); }
{ const x = world({ dry: true }), S = kid(); x.S = S; S.hit = { str: "AAA", color: "#111111" }; x.ncoChanged(S); x.ncoSave(S.v, 3); ok(x.writes.length === 0 && x.notes.length === 0, "a dry run writes nothing"); }
{ const x = world(), v = { kid: "kidA", wk: "week1", page: 3 }; x.c.nbtView = v; x.nbtColorGot(v, 3, { s: { k1: {} } }); ok(!v.nco, "a page with no color: nothing is kept, nothing is loaded");
  x.nbtColorGot(v, 3, { c: { c2: "f b 222222 b", c1: "f b 111111 a" }, r: { a: "AAA", b: "BBB" } }); ok(v.nco[3].ops.map(o => o.id).join() === "c1,c2", "saved color comes back in the order it was made");
  v.nco[3].ops.push({ id: "c9", s: "f b 999999 a" }); x.nbtColorGot(v, 3, { c: { c1: "f b 111111 a", c3: "f b 333333 b" }, r: { a: "AAA", b: "BBB" } }); ok(v.nco[3].ops.map(o => o.id).join() === "c1,c3,c9", "another device's color is kept, and so is what isn't sent yet"); }

console.log("\n── sliding, letters, paintings ──");
{ const x = world(), S = kid(); let undone = 0; x.S = S; S.B.board.canUndo = () => true; S.B.board.undo = () => { undone++; }; S.B.board.canRedo = () => true; S.B.board.redo = () => { undone--; }; S.tool = "fill"; const was = S.D.ops.length, h0 = S.hist.length;
  S.slide = { on: true, was: null }; ["AAAx", "BBBx", "CCCx"].forEach(k => { S.hit = { str: k, color: "#43a047" }; x.ncoChanged(S); }); S.slide = null; ok(S.D.ops.length === was + 3 && S.hist.length === h0 + 1, "a slide over three shapes is three fills and one step back", [S.D.ops.length - was, S.hist.length - h0]);
  x.ncoUndo(S); ok(S.D.ops.length === was && undone === 3 && S.redo.length === 1, "one undo takes them all", [S.D.ops.length, undone]); x.ncoStep(S, S.redo, S.hist, "canRedo", "redo"); ok(S.D.ops.length === was + 3 && undone === 0, "one redo brings them back");
  S.hit = { str: "DDDx", color: "#43a047" }; x.ncoChanged(S); x.ncoUndo(S); ok(S.D.ops.length === was + 3 && undone === 1, "a tap after it is its own step"); }
ok(/if\(S\.little\|\|S\.busy\|\|!S\.src\) return; S\.slide=/.test(page), "the little ones' tools have no sliding"); ok(/n>NCO_BIG\|\|S\.words\.some/.test(page), "a slide never fills the background, or a box with words or writing");
{ const x = world(), a = x.ncoDec(x.ncoPuddle(500, 600)), b = x.ncoPuddle(3, 1318); let X = 0, Y = 0, far = 0; for (let i = 0; i < a.length; i += 2) { X += a[i]; Y += a[i + 1]; far = Math.max(far, Math.hypot(X - 500, Y - 600)); } ok(far < 70 && x.ncoPuddle(500, 600) === x.ncoPuddle(500, 600), "a tap on a painting is a small round puddle, the same one each time it is drawn", far); const c = x.ncoDec(b); X = Y = 0; let out = 0; for (let i = 0; i < c.length; i += 2) { X += c[i]; Y += c[i + 1]; if (X < 0 || Y < 0 || X > 1019 || Y > 1319) out++; } ok(!out, "…and stays on the page"); }

console.log("\n── when coloring is open: any time, or after the day's pages ──");
{ const RD = Date, wk = d => { const D = class extends RD { getDay() { return d; } }; D.now = RD.now; return D; };
  const held = (o, set, ink, day) => { const x = world(o); x.c.Date = wk(day === undefined ? 1 : day); if (set) x.c.notebookSettings.kidA = { nbColorHold: true }; const v = { kid: "kidA", wk: "week1", page: 4, ink: true, ready: true, inked: ink || {}, meta: [1] }; x.c.nbtView = v; return [x.nbtColorHeld(v), x, v]; };
  ok(held({}, false)[0] === false, "nothing saved: open any time, for every family"); const h = held({}, true); ok(h[0] === true && /opacity:\.5/.test(h[1].nbtColorBtn(h[2])), "the switch on, a page of the day not written on: it waits, and the button is faded");
  h[1].nbtColorOpen(); ok(h[1].notes.some(n => n[0] === "toast" && /opens when today.s pages are done/.test(n[1])), "…and a tap says when it opens"); ok(held({}, true, { 4: 1 })[0] === true && held({}, true, { 4: 1, 5: 1 })[0] === false, "every page of the day written on: open");
  ok(held({ cards: true }, true)[0] === false, "the notebook cards ticked: open"); ok(held({ noweek: true }, true)[0] === false && held({ off: true }, true)[0] === false && held({}, true, {}, 6)[0] === false && held({}, true, {}, 0)[0] === false, "no school, or a weekend: open");
  ok(held({ mom: true }, true)[0] === false, "Mom's device is never held"); ok(held({ wk: "week2" }, true, { 4: 1, 5: 1 })[0] === true, "an old finished week is not a way around it"); }
{ const x = world({ mom: true }), W = []; x.c.db = { ref: p => ({ set: v => W.push([p, v]) }) }; x.nbtColorHoldSet("kidA", true); x.nbtColorHoldSet("kidA", false); ok(JSON.stringify(W) === '[["notebookSettings/kidA/nbColorHold",true],["notebookSettings/kidA/nbColorHold",null]]', "the switch saves one field; off takes it away", W);
  ok(/^\[seg\].*Coloring waits/.test(x.c.nbtSegHtml("kidA")) && world({ mom: true, mode: "print" }).c.nbtSegHtml("kidA") === "[seg]", "it stands beside Printed / On the tablet, for a tablet child only");
  ok(/Coloring waits for the day.s pages/.test(x.nbtColorSegHtml("kidA")) && world({}).nbtColorSegHtml("kidA") === "", "the switch shows for Mom only"); const y = world({}), V = []; y.c.db = { ref: p => ({ set: v => V.push(p) }) }; y.nbtColorHoldSet("kidA", true); const z = world({ mom: true, dry: true }); z.c.db = { ref: p => ({ set: v => V.push(p) }) }; z.nbtColorHoldSet("kidA", true); ok(!V.length, "a child can't change it, and a dry run writes nothing"); }

console.log("\n── the Draw page's board ──");
ok((draw.match(/NBTCOLOR/g) || []).length === 5 && /if \(quiet\) return;/.test(draw) && /var quiet = false, last = null;/.test(draw), "four small additions, each marked, off unless they are called"); ok(!/\.again\(|\.strokeAt\(|\.wipe\(|takeStroke\(/.test(draw.slice(draw.indexOf("const KCD_DB"))), "the Draw page itself never calls them");
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

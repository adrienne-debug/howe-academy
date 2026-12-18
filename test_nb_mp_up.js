// ⬆️ The Math play page climbs past stage 5 — notebooks.js NB_MP_UP. Andrew's ask 2026-12-13: "did we figure out if the math could be
// expanded upon from the preschool, kindergarten math lane … like with the shapes". Eight ask kinds through the engine's mpAddKind
// (NB_MATHPLAY), from the kid's own 🧮 Math Fluency Path cards: + − at stage 6 (hop, family, draw), × ÷ at stage 7 (array, share,
// skip), fractions at stage 8 (fshade, fline). Made-up kids only.
// Run: node test_nb_mp_up.js   (CHROME_BIN=<chrome> to also measure that the pages fit; skipped when no Chrome is found)
//   1. the block: one, after NB_MP_PATH, dated header, only mpAddKind, no CSS, no Firebase, no names
//   2. the kinds: registered, forms, strands, stages; values from the real stage 6 / 7 / 8 cards
//   3. byte for byte: not on the path, stages 1–5, school-age notebooks — the same as notebooks.js without the block
//   4. stages 6, 7, 8: a full week of this stage's asks + look-backs, reprint identical, nothing the child makes printed
//   5. pages fit (headless Chrome, when there is one)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8").replace(/  \/\/ NB_MP_BEYOND_START[\s\S]*?  \/\/ NB_MP_BEYOND_END\n/, "");   // the later stage 8 kinds have their own test (test_nb_mp_beyond.js)
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const SHE = /\b(he|she|him|her|his|hers)\b/i;
const UP = { hop: 6, family: 6, draw: 6, array: 7, share: 7, skip: 7, fshade: 8, fline: 8 };
const IDS = Object.keys(UP);

// ── 1. the block ──
console.log("\n1. The block");
const A = "  // NB_MP_UP_START", B = "  // NB_MP_UP_END\n";
const blk = SRC.slice(SRC.indexOf(A), SRC.indexOf(B) + B.length);
ok(once(SRC, A) && once(SRC, B) && SRC.indexOf(A) > SRC.indexOf("  // NB_MP_PATH_END\n") && SRC.indexOf(A) < SRC.indexOf("  function generateLincoln("), "one NB_MP_UP block, after NB_MP_PATH_END");
const head = (b) => { const L = b.split("\n"); let n = 0; while (n < L.length && /^\s*\/\//.test(L[n])) n++; return L.slice(0, n).join("\n"); };
ok(head(blk).split("\n").length <= 6 && /2026-12-13/.test(head(blk)) && /NOTES_notebook_hub_blocks\.md § NB_MP_UP/.test(head(blk)), "its header: 6 lines or fewer, the dated ask, the notes pointer");
const code = blk.replace(/^\s*\/\/.*$/gm, "");
ok((code.match(/mpAddKind\(/g) || []).length === 8 && !/MP_KINDS|MP_CSS|MP_SIZES|mpRoom|mpWeek|<style/.test(code), "only eight mpAddKind calls: the engine's table, CSS and room rule untouched");
ok(!FB.test(blk) && !NAMES.test(blk.replace(/Andrew's ask/, "")) && !SHE.test(code), "no Firebase or storage, no kid or family name, no guessed he / she");
ok(!/🔀/.test(blk), "no 🔀");
const classes = [...code.matchAll(/class="([^"]+)"/g)].map((m) => m[1]).join(" ").split(/\s+/);
ok(classes.every((c) => /^mp-/.test(c)), "every class it prints is the engine's own mp- class", classes);

// ── 2. the kinds ──
console.log("\n2. The kinds");
const SRCK = SRC.replace("  window.HoweNotebooks = {", "  window.__mp = { kinds: MP_KINDS.map(function (k) { return { id: k.id, form: k.form, strands: k.strands, stages: k.stages, tag: k.tag }; }), value: function (id, c) { return MP_KINDS.filter(function (k) { return k.id === id; })[0].value(c); } };\n  window.HoweNotebooks = {");
const ck = { window: {}, console }; vm.createContext(ck); vm.runInContext(SRCK, ck);
const KK = ck.window.__mp.kinds;
const kb = IDS.map((id) => KK.find((k) => k.id === id));
ok(kb.every(Boolean) && kb.every((k, i) => k.stages[0] === UP[IDS[i]] && k.stages[1] === 99) && J(kb.map((k) => k.form)) === J(["place", "make", "explain", "make", "show", "place", "show", "place"]),
  "eight kinds joined the table: stage 6 hop / family / draw, stage 7 array / share / skip, stage 8 fshade / fline, every form a notebook form", kb);
ok(kb.slice(0, 6).every((k) => J(k.strands) === J(["facts"])) && kb.slice(6).every((k) => J(k.strands) === J(["fractions"])), "strands: facts (+ − × ÷), fractions");
const V = (id, name, family) => J(ck.window.__mp.value(id, { name, family }));
const F7 = "+ − · 7 family", F9 = "+ − · 9 family";
ok(V("hop", "3+4", F7) === J({ x: 3, op: "+", y: 4 }) && V("hop", "9-4", F9) === J({ x: 9, op: "−", y: 4 }) && V("hop", "0+7", F7) === "null" && V("hop", "7-7", F7) === "null" && V("hop", "3+4", "Make 10") === "null",
  "hop: a fact from a + − family (no zero hop, no landing on 0, no other deck)");
ok(V("family", "3+4", F7) === J({ a: 3, b: 4, n: 7 }) && V("family", "4+3", F7) === V("family", "3+4", F7) && V("family", "7-4", F7) === V("family", "3+4", F7) && V("family", "7-3", F7) === V("family", "3+4", F7),
  "family: 3+4, 4+3, 7−4, 7−3 are one fact family (never twice on a page)");
ok(V("draw", "6+5", "+ − · 11 family") === "null" && V("draw", "6+4", "+ − · 10 family") === J({ x: 6, op: "+", y: 4 }), "draw: to 10 only");
ok(V("array", "3×4", "× ÷ · 3s") === J({ r: 3, c: 4 }) && V("array", "6×4", "× ÷ · 6s") === "null" && V("array", "3×7", "× ÷ · 3s") === "null" && V("array", "1×4", "× ÷ · 1s") === "null", "array: 2–5 rows of 2–6");
ok(V("share", "12÷3", "× ÷ · 3s") === J({ p: 12, t: 3 }) && V("share", "12÷6", "× ÷ · 6s") === "null" && V("share", "3÷3", "× ÷ · 3s") === "null", "share: 2–4 plates, 2–5 on each");
ok(V("skip", "3×4", "× ÷ · 3s") === "3" && V("skip", "7×4", "× ÷ · 7s") === "null" && V("skip", "12÷3", "× ÷ · 3s") === "null", "skip: the 2s, 3s, 4s, 5s and 10s tables");
ok(V("fshade", "¾ as decimal", "Halves & fourths") === J({ f: "¾", n: 3, d: 4 }) && V("fline", "³⁄₁₀ as decimal", "Fifths & tenths") === J({ f: "³⁄₁₀", n: 3, d: 10 }) && V("fshade", "¾ as percent", "Halves & fourths") === "null" && V("fshade", "0.75 as fraction", "Halves & fourths") === "null",
  "fractions: one card per fraction (“as decimal”), so one ask each");

// the app side: ctx.mathPlay from the real starter unit at each stage (as test_nb_mp_bonds.js builds it)
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
const WIRE = HTML.slice(HTML.indexOf("// NB_MATHPLAY_WIRE_START"), HTML.indexOf("// NB_MATHPLAY_WIRE_END"));
const G = { masteryData: { sam: [], sam_custom_items: [], sam_settings: {} }, unitStudies: {}, nbs: {} };
const Wd = new Function("G", `
  const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings=G.nbs; let unitStudies=G.unitStudies;
  function momHere(){ return false; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
  function esc(s){ return String(s||""); } function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=null; let tab="units";
  function renderNotebook(){} function ldPin(){ return null; } let masteryKid="sam"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
  ${VOCAB}
  ${GATE}
  ${SU}
  ${WIRE}
  return { STARTER_UNITS, nbMathPlayCtx };`)(G);
const U = Wd.STARTER_UNITS.math_fluency_path();
G.unitStudies.math_fluency_path = U; U.enrolled = { sam: true };
const MPC = {};
for (let n = 1; n <= 8; n++) { U.kidStage = { sam: { stage: n } }; MPC[n] = Wd.nbMathPlayCtx("sam"); }
const reach = (st) => IDS.filter((id) => MPC[st].cards.some((c) => { const K = KK.find((k) => k.id === id); return K.strands.indexOf(c.strand) >= 0 && ck.window.__mp.value(id, c) != null; }));
ok(J(reach(6)) === J(["hop", "family", "draw"]) && J(reach(7)) === J(["hop", "family", "draw", "array", "share", "skip"]) && J(reach(8)) === J(IDS),
  "the real cards: stage 6 reaches hop / family / draw, stage 7 adds array / share / skip, stage 8 adds the two fraction kinds", [reach(6), reach(7), reach(8)]);
ok([1, 2, 3, 4, 5].every((n) => !MPC[n].cards.some((c) => c.strand === "facts" || c.strand === "fractions")), "stages 1–5 hold no facts or fractions card");

// ── 3. byte for byte ──
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(SRC.replace(blk, ""));
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const school = kids.filter((k) => !GEN[k].prek);
const LOOKKEYS = Object.keys(NEW.themes);
const card = (subject, prompt, status, tier) => ({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 });
const ITEMS = [].concat(["A", "B", "C"].map((l) => card("Letters", l, "active", "monthly")), ["Circle", "Square"].map((s) => card("Shapes", s, "active", "graduated")), ["1", "2", "3", "4", "5"].map((n) => card("Numbers", n, "active", "monthly")));
const DATES5 = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const DATES3 = { monday: "Nov 30", wednesday: "Dec 2", friday: "Dec 4" };
const ALL_ON = { nbLowercase: true, nbFindIt: true, nbTeens: true, nbShapesAhead: true, nbSkipNoSchoolDays: false };
const ctxOf = (extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30 – Dec 4, 2026", weekData: { dates: DATES5, tasks: [] }, masteryItems: ITEMS, reviewCap: 2, extraPages: {},
  letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const gen = (N, kid, c) => N.generate(kid, JSON.parse(J(c)));
const KL = [[preK, {}], [kinder, {}]].concat(LOOKKEYS.map((k) => ["sam", { notebookTheme: k }]));
console.log("\n3. Byte for byte: not on the path, stages 1–5, school-age notebooks");
let same = 0; const diff = [];
const OTHER = [{}, { mathPlay: null }, { mathPlay: Object.assign({}, MPC[7], { on: false }) }].concat([1, 2, 3, 4, 5].map((n) => ({ mathPlay: MPC[n] })));
KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13"].forEach((wk) => [DATES5, DATES3].forEach((dt) => OTHER.forEach((m) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] } }, lk, lv, m));
  if (J(gen(NEW, kid, c)) === J(gen(OLD, kid, c))) same++; else diff.push(kid + "/" + (lk.notebookTheme || "own") + "/" + wk + "/" + (m.mathPlay ? "stage " + m.mathPlay.stage : "none"));
})))));
ok(!diff.length && same >= 300, "Pre-K and K (every look), both levels, two weeks, 5- and 3-day weeks; no unit, switch off, stages 1–5: " + same + " builds byte for byte", diff.slice(0, 4));
const SC = []; school.forEach((k) => [6, 7, 8].forEach((n) => SC.push(J(gen(NEW, k, ctxOf({ mathPlay: MPC[n] }))) === J(gen(OLD, k, ctxOf({ mathPlay: MPC[n] }))))));
ok(SC.length >= 9 && SC.every(Boolean), "every school-age notebook unchanged with a stage 6 / 7 / 8 ctx (" + SC.length + " builds)");

// ── 4. stages 6, 7, 8 ──
console.log("\n4. Stages 6, 7, 8");
const pageOf = (doc, label) => { const i = doc.indexOf('<div class="page-label">' + label); if (i < 0) return null; const j = doc.indexOf('<div class="page-label">', i + 10); return doc.slice(i, j < 0 ? doc.lastIndexOf("</body>") : j); };
const asksOf = (pg) => pg.split('<div class="mp-ask lnt-q').slice(1).map((b) => {
  const words = /<span class="mp-words">(.*?)<\/span>(<span class="mp-tag">|<\/div>)/.exec(b)[1], work = b.slice(b.indexOf('<div class="mp-work"'));
  return { day: /<span class="mp-day">(\w+)<\/span>/.exec(b)[1], words, plain: words.replace(/<[^>]+>/g, ""), work, kind: /^ mp-(\w+)"/.exec(b)[1], say: (/data-nb-say="([^"]*)"/.exec(b) || [])[1] };
});
const keysOf = (gpg) => [...gpg.matchAll(/<span class="mp-key-d">(\w+)<\/span><div><span class="mp-key-a">(.*?)<\/span> <span class="mp-key-r">— (.*?)<\/span><\/div><span class="mp-key-w">(.*?)<\/span>/g)].map((m) => ({ d: m[1], a: m[2], g: m[3], w: m[4] }));
const svgText = (w) => [...w.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const nums = (s) => (String(s).replace(/<[^>]+>/g, " ").match(/\d+/g) || []).map(Number);
// what the child must produce never prints: the art holds only the given numbers / signs, every write-in box and bar part is white
function checkAsk(a, k, fails) {
  if (!UP[a.kind]) return;
  const T = svgText(a.work), W = nums(a.words);
  if (/<(rect|circle|polygon)\b[^>]*style="fill:(?!#fff|none)[^"]*"/.test(a.work.replace(/<polygon points="70,8[^>]*>/, ""))) fails.push(a.kind + ": a filled box / part");
  if (a.kind === "hop") { const m = /^(\d+) ([+−]) (\d+) = (\d+): /.exec(k.g); if (!m || W.indexOf(+m[4]) >= 0 && +m[4] !== +m[1] && +m[4] !== +m[3]) fails.push("hop: the landing in the words / guide " + k.g);
    const top = Math.max(...T.map(Number)); if (!(top === 10 || top === 20) || T.length !== top + 1) fails.push("hop: line labels " + T.length); }
  if (a.kind === "family") { if (T.some((t) => /\d/.test(t) && W.indexOf(+t) < 0)) fails.push("family: art number not in the words"); if ((a.work.match(/stroke-width:2\.2"\/>/g) || []).length < 6) fails.push("family: write-in boxes"); }
  if (a.kind === "draw" || a.kind === "array" || a.kind === "share") { const m = / = (\d+)/.exec(k.g); if (!m || T.indexOf(m[1]) >= 0 && W.indexOf(+m[1]) < 0) fails.push(a.kind + ": the answer printed " + T); if (T.filter((t) => /\d/.test(t)).some((t) => W.indexOf(+t) < 0)) fails.push(a.kind + ": a number not in the ask"); }
  if (a.kind === "skip") { const t = W[0]; if (J(T) !== J([String(t), String(2 * t)])) fails.push("skip: printed " + T); }
  if (a.kind === "fshade" || a.kind === "fline") { if (T.some((t) => t !== "0" && t !== "1")) fails.push(a.kind + ": art text " + T); }
  if (SHE.test(a.plain) || SHE.test(k.g)) fails.push(a.kind + ": he / she");
}
const bad = [], seen = {}; let n = 0; const EX = {};
[6, 7, 8].forEach((st) => KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13", "week14", "week15"].forEach((wk) => [DATES5, DATES3].forEach((dt) => [false, true].forEach((tags) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: MPC[st] }, lk, lv, tags ? { nbPageTags: true } : {}));
  const r = gen(NEW, kid, c), r2 = gen(NEW, kid, c), pg = pageOf(r.student, "Math Play — Week"), gpg = pageOf(r.parent, "Grown-Up Guide — Math Play");
  const tag = "stage " + st + " " + (lk.notebookTheme || kid) + (lv.nbLevel ? " K" : "") + " " + wk + " " + Object.keys(dt).length + "d" + (tags ? " tablet" : ""), fails = [];
  n++;
  if (!pg || !gpg) { bad.push(tag + ": no page"); return; }
  if (J(r) !== J(r2)) fails.push("reprint differs");
  const As = asksOf(pg), Ks = keysOf(gpg), k = Object.keys(dt).length;
  if (As.length !== k || Ks.length !== k) fails.push(As.length + " asks for " + k + " days");
  const cur = Ks.filter((x) => x.w === "this stage").length;
  if (cur !== k - Math.round(k * 2 / 5)) fails.push("this stage: " + cur + " of " + k);
  As.forEach((a, i) => { if ((UP[a.kind] === st) !== (Ks[i].w === "this stage")) fails.push(a.kind + " is " + Ks[i].w); if (UP[a.kind]) seen[a.kind] = 1; checkAsk(a, Ks[i], fails);
    if (tags ? !(a.say && a.say.indexOf(a.day + ". ") === 0) : a.say !== undefined) fails.push("🔊 words"); });
  const ids = As.map((a) => a.kind + "|" + a.plain);
  if (new Set(ids).size !== ids.length) fails.push("an ask twice");
  if (fails.length) bad.push(tag + ": " + fails.join("; "));
  if (k === 5 && !tags && !lv.nbLevel && kid === preK && !EX[st]) EX[st] = As.map((a, i) => a.day.slice(0, 3) + " " + a.kind + ": " + a.plain + " [" + Ks[i].w + "]");
}))))));
ok(!bad.length && n >= 300, n + " builds at stages 6–8 (every look, both levels, 4 weeks, 5- and 3-day, paper and tablet): this stage's asks + look-backs, reprint identical, nothing the child makes printed", bad.slice(0, 4));
[6, 7, 8].forEach((st) => console.log("    stage " + st + ":\n      " + EX[st].join("\n      ")));
ok(IDS.every((id) => seen[id]), "every new kind comes up over the weeks", Object.keys(seen));

// ── 5. pages fit ──
console.log("\n5. Pages fit (headless Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  [6, 7, 8].forEach((st) => KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13", "week14"].forEach((wk) => {
    const r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: wk, mathPlay: MPC[st], kidName: lv.nbLevel ? "Maximiliana" : "Sam" }, lk, lv)));
    docs.push({ name: "stage " + st + " · " + (lk.notebookTheme || kid) + (lv.nbLevel ? " · K" : "") + " · " + wk, html: pageOnly(r.student, "Math Play — Week") });
    docs.push({ name: "stage " + st + " guide · " + (lk.notebookTheme || kid) + " · " + wk, html: pageOnly(r.parent, "Grown-Up Guide — Math Play") });
  }))));
  function pageOnly(doc, label) { const pg = pageOf(doc, label); return doc.slice(0, doc.indexOf("<body") ) + "<body>" + pg + "</body></html>"; }
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.p-sec,.p-sec-b,.mp-asks').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "pg.querySelectorAll('.mp-ask').forEach(function(a){var ar=a.getBoundingClientRect();a.querySelectorAll('.mp-art,.mp-words').forEach(function(x){var r=x.getBoundingClientRect();worst=Math.max(worst,Math.round(r.bottom-ar.bottom+2),Math.round(r.right-ar.right+2));});" +
    "var wk=a.querySelector('.mp-work'),art=a.querySelector('.mp-art');if(wk&&art)worst=Math.max(worst,Math.ceil(art.getBoundingClientRect().height-parseFloat(wk.style.minHeight)));});" +
    "out.push({w:worst,two:Array.from(pg.querySelectorAll('.mp-ask')).filter(function(a){return a.querySelector('.mp-words').getBoundingClientRect().height>32;}).map(function(a){return a.className.split(' ').pop();})});});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-mp-up-"));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var D=' + JSON.stringify(docs.map((d) => d.html)).replace(/</g, "\\u003c") + ",M=" + M + ";" +
    "(async function(){var res=[];for(var h of D){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=h;});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push(M(d));f.remove();}document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})()" +
    ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e)})+'ENDRESULT';});</script>");
  let dom = "";
  try { dom = cp.execFileSync(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--virtual-time-budget=600000", "--dump-dom", "file://" + path.join(dir, "m.html")],
    { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024, timeout: 400000 }).toString(); }
  catch (e) { dom = String((e && e.stdout) || ""); if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { console.log("  Chrome page measurement — SKIPPED: " + String(e.message).split("\n")[0].slice(0, 120)); return; } }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  const m = /RESULT([\s\S]*?)ENDRESULT/.exec(dom); let res = null; try { res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page measurement ran", res && res.error); return; }
  const over = [], two = []; let pages = 0, worst = -1e9;
  docs.forEach((d, i) => res[i].forEach((v) => { pages++; if (v.w > worst) worst = v.w; if (v.w > 0) over.push(d.name + " +" + v.w + "px"); v.two.forEach((k) => { if (UP[k]) two.push(d.name + " " + k); }); }));
  console.log("  measured " + pages + " pages; worst " + worst + "px");
  ok(!over.length && pages >= 100, "every Math play page and guide at stages 6–8 fits, 0 px over, every ask's words and art inside its box and its height class", over.slice(0, 6));
  ok(!two.length, "every new ask's words take one line", two.slice(0, 6));
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

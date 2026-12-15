// 🎲 NBLIB_MP — the weekly Math play page in the 📚 library notebooks (Andrew 2026-12-15, "go with all of it": the math lane's
// follow-up "Math play in library notebooks"). Made-up kids only.
// Run: node test_nblib_mp.js   (CHROME_BIN=<chrome> to also measure that the pages fit; else Google Chrome on a Mac, else skipped)
//   1. the block: one, right after NBLOOKS_END, dated header, no Firebase / DOM / names; five marked hook lines in generateLibrary
//   2. the library: a mathPlay entry (school bands, switchable, built), on every library type's Extra pages list
//   3. byte for byte (this tree vs the tree with the block taken out): every library band off the path, switched off, or with the
//      old Pre-K switch off; every built-in notebook and Pre-K look on the path
//   4. on the path, stages 1–8, every band: the page before End of week, one ask a school day, its answers in the parent guide,
//      the guide line, reprint identical, the tablet's tags and 🔊 words, the strip names it only when it prints
//   5. pages fit (headless Chrome, when there is one)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|sarah|taylor|kenzie|makenzie|dewalt|burris|howe|melanie|david|zuri)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── 1. the block ──
console.log("\n1. The block");
const A = "  // NBLIB_MP_START", B = "  // NBLIB_MP_END\n";
const a0 = SRC.indexOf(A), b0 = SRC.indexOf(B);
ok(a0 > 0 && a0 === SRC.indexOf("  // NBLOOKS_END\n") + "  // NBLOOKS_END\n".length && b0 > a0 && SRC.indexOf(A, a0 + 5) < 0, "one NBLIB_MP block, right after NBLOOKS_END (the library looks)");
const BLK = SRC.slice(a0, b0 + B.length);
const head = BLK.split("\n").filter((l, i, L) => L.slice(0, i + 1).every((x) => /^\s*\/\//.test(x)));
ok(head.length <= 6 && /2026-12-15/.test(head.join("\n")) && /NOTES_notebook_hub_blocks\.md § NBLIB_MP/.test(head.join("\n")), "its header: 6 lines or fewer, the dated ask, the notes pointer");
ok(!/db\.ref|firebase|\.set\(|\.update\(|localStorage|HA_LS|document\.|window\./i.test(code(BLK)), "no Firebase, storage or DOM in the block");
ok(!NAMES.test(code(BLK)), "no kid or family name in the block's code", (code(BLK).match(NAMES) || [])[0]);
ok(!/🔀/.test(BLK) && HTML.indexOf("\u{1F500}") < 0, "no 🔀");
const gl0 = SRC.indexOf("  function generateLibrary("), gl1 = SRC.indexOf("\n  }\n", gl0);
const hooks = SRC.slice(gl0, gl1).split("\n").filter((l) => /NBLIB_MP/.test(l));
ok(hooks.length === 5 && hooks.every((l) => /typeof lbMp|mpl/.test(l)), "five marked lines in generateLibrary, each guarded (typeof) or reading mpl", hooks.length);
ok(SRC.replace(BLK, "").split("\n").filter((l) => /NBLIB_MP/.test(l)).length === hooks.length, "NBLIB_MP named nowhere else");

// ── loading ──
const BASE = SRC.replace(BLK, "");
const TYPES = { b12: "lib12", b34: "lib34", b56: "lib56", b78: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);

// ctx.mathPlay from the real 🧮 Math Fluency Path at each stage (as test_nb_mp_up.js builds it)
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
for (let n = 1; n <= 8; n++) { U.kidStage = { sam: { stage: n } }; MPC[n] = JSON.parse(J(Wd.nbMathPlayCtx("sam"))); }
ok([1, 2, 3, 4, 5, 6, 7, 8].every((n) => MPC[n] && MPC[n].on === true && MPC[n].stage === n && MPC[n].cards.length), "the app hands a ctx.mathPlay at stages 1–8");

// ── 2. the library ──
console.log("\n2. The library");
const LIB = NB.pageLibrary, ent = LIB.pages.filter((p) => p.key === "mathPlay");
ok(ent.length === 1 && J(ent[0].fits) === J(["1-2", "3-4", "5-6", "7-8"]) && J(ent[0].on) === J(ent[0].fits) && ent[0].xp === true && J(ent[0].lib) === J(ent[0].fits) && ent[0].emoji === "🎲",
  "one mathPlay entry: the four school bands, suggested on, switchable, built", ent);
ok(Object.keys(LIB.types).every((t) => { const c = NB.extraPageCatalog[t], o = OLD.extraPageCatalog[t]; return J(c.slice(0, -1)) === J(o) && J(c[c.length - 1]) === J({ key: "mathPlay", label: "Math play", emoji: "🎲" }); }),
  "every library type's Extra pages: the old list, then 🎲 Math play last");
ok(["lincoln", "ellis", "lucy", "julian"].every((k) => J(NB.extraPageCatalog[k]) === J(OLD.extraPageCatalog[k])), "the built-in notebooks' Extra pages unchanged");

// ── fixtures ──
const DATES5 = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const DATES3 = { monday: "December 14, 2026", wednesday: "December 16, 2026", friday: "December 18, 2026" };
const GRADE = { b12: "2nd Grade", b34: "3rd Grade", b56: "5th Grade", b78: "7th Grade" };
const ctxFor = (kid, extra) => Object.assign({ nbKid: kid, kidName: "Sam", grade: GRADE[kid] || "Pre-K", weekNum: "week12", weekDates: "Dec 14 – 18, 2026",
  weekData: { dates: DATES5, tasks: [{ who: kid, day: "monday", title: "🧮 Math — Lesson 12", time: "9:00 AM" }] }, extraPages: {} }, extra || {});
const gen = (N, kid, c) => N.generate(kid, JSON.parse(J(c)));
const LK = Object.keys(TYPES);

// ── 3. byte for byte ──
console.log("\n3. Byte for byte");
const OFF = [{}, { mathPlay: null }, { mathPlay: Object.assign({}, MPC[6], { on: false }) }, { mathPlay: MPC[6], extraPages: { mathPlay: { on: false } } },
  { mathPlay: MPC[8], extraPages: { mathPlay: { on: false, days: { monday: true } } } }];
let same = 0; const diff = [];
LK.forEach((kid) => [DATES5, DATES3].forEach((dt) => [false, true].forEach((tags) => OFF.forEach((m, mi) => {
  const c = ctxFor(kid, Object.assign({ weekData: { dates: dt, tasks: [] } }, m, tags ? { nbPageTags: true } : {}));
  if (J(gen(NB, kid, c)) === J(gen(OLD, kid, c))) same++; else diff.push(kid + "/" + mi + (tags ? "/tablet" : ""));
}))));
ok(!diff.length && same === 80, "every library band, 5- and 3-day weeks, paper and tablet: off the path, the old Pre-K switch off, its Extra pages switch off — " + same + " builds byte for byte", diff.slice(0, 4));
const BUILT = Object.keys(NB.GENERATORS).filter((k) => !TYPES[k]);
const bb = []; BUILT.forEach((k) => [6, 8].forEach((n) => { const c = ctxFor(k, { mathPlay: MPC[n] }); if (J(gen(NB, k, c)) !== J(gen(OLD, k, c))) bb.push(k + "/" + n); }));
ok(BUILT.length >= 4 && !bb.length, "every built-in notebook (Pre-K Math play included) on the path: byte for byte (" + BUILT.length * 2 + " builds)", bb);
const LOOKS = Object.keys(NB.themes); const lb = [];
LOOKS.forEach((t) => { const c = ctxFor("sam", { notebookTheme: t, mathPlay: MPC[7] }); if (J(gen(NB, "sam", c)) !== J(gen(OLD, "sam", c))) lb.push(t); });
ok(LOOKS.length && !lb.length, "every Pre-K look on the path: byte for byte", lb);

// ── 4. on the path ──
console.log("\n4. On the path");
const labels = (doc) => [...doc.matchAll(/<div class="page-label">([^<]*)<\/div>/g)].map((m) => m[1]);
const pageOf = (doc, label) => { const i = doc.indexOf('<div class="page-label">' + label); if (i < 0) return null; const j = doc.indexOf('<div class="page-label">', i + 10); return doc.slice(i, j < 0 ? doc.lastIndexOf("</body>") : j); };
const bad = []; let n = 0;
LK.forEach((kid) => [1, 2, 3, 4, 5, 6, 7, 8].forEach((st) => ["week12", "week13"].forEach((wk) => [DATES5, DATES3].forEach((dt) => [false, true].forEach((tags) => {
  const c = ctxFor(kid, Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: MPC[st] }, tags ? { nbPageTags: true } : {}));
  const r = gen(NB, kid, c), r2 = gen(NB, kid, c), o = gen(OLD, kid, c), k = Object.keys(dt).length, f = [];
  const tag = kid + " stage " + st + " " + wk + " " + k + "d" + (tags ? " tablet" : "");
  n++;
  if (J(r) !== J(r2)) f.push("reprint differs");
  const L = labels(r.student), Lo = labels(o.student), mi = L.findIndex((l) => /^Math Play — Week /.test(l));
  if (mi < 0) { bad.push(tag + ": no page"); return; }
  if (!/^End of week/.test(L[mi + 1]) || J(L.slice(0, mi).concat(L.slice(mi + 1))) !== J(Lo)) f.push("not right before End of week, or another page moved");
  const pg = pageOf(r.student, "Math Play — Week"), asks = pg.split('<div class="mp-ask lnt-q').length - 1;
  if (asks !== k) f.push(asks + " asks for " + k + " days");
  const says = [...pg.matchAll(/data-nb-say="([^"]*)"/g)].map((m) => m[1]);
  if (tags ? says.length !== k : says.length) f.push("🔊 words " + says.length);
  if (tags && !/<div class="page" data-nb-day="week" data-nb-name="Math play"/.test(pg)) f.push("tablet tag");
  if (!/Sam’s notebook · /.test(pg) || NAMES.test(pg)) f.push("the child's own name only");
  const gpg = pageOf(r.parent, "Parent guide — Math Play");
  if (!gpg || (gpg.match(/class="mp-key"/g) || []).length !== k) f.push("answers in the parent guide");
  if (r.student.indexOf('class="mp-key"') >= 0) f.push("the answers are on the child's pages");
  if (!/🎲<\/span><span>Math play — one ask a day from /.test(r.parent)) f.push("guide line");
  if (r.student.indexOf("/* NB_MATHPLAY — Math play */") < 0) f.push("its CSS");
  const strip = (s) => (s.match(/Extra pages today:/g) || []).length;
  if (strip(r.student) !== strip(o.student)) f.push("strip changed with no day assigned");
  if (f.length) bad.push(tag + ": " + f.join("; "));
})))));
ok(!bad.length && n === 256, n + " builds (four bands × stages 1–8 × 2 weeks × 5- and 3-day × paper and tablet): the page right before End of week, nothing else moves, one ask a day, answers and a guide line in the parent guide, reprint identical, tablet tags and 🔊", bad.slice(0, 4));
// the strip: a day assigned to Math play names it on that day's page only when the page prints
const DAYCFG = { mathPlay: { on: true, days: { wednesday: true } } };
const onP = gen(NB, "b34", ctxFor("b34", { mathPlay: MPC[6], extraPages: DAYCFG })).student, offP = gen(NB, "b34", ctxFor("b34", { extraPages: DAYCFG })).student;
ok(/Extra pages today:<\/b> 🎲 <b>Math play<\/b>/.test(pageOf(onP, "Wednesday — Daily page")) && !/Math play/.test(pageOf(onP, "Monday — Daily page")), "a Wednesday tick: Wednesday's daily page says 🎲 Math play today");
ok(!/Math play/.test(offP), "the same tick for a child off the path: no strip line (no page to point to)");

// ── 5. pages fit ──
console.log("\n5. Pages fit (headless Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  const pageOnly = (doc, label) => doc.slice(0, doc.indexOf("<body")) + "<body>" + pageOf(doc, label) + "</body></html>";
  LK.forEach((kid) => [1, 4, 6, 7, 8].forEach((st) => ["week12", "week13", "week14"].forEach((wk) => {
    const r = gen(NB, kid, ctxFor(kid, { weekNum: wk, mathPlay: MPC[st], kidName: wk === "week14" ? "Maximiliana" : "Sam" }));
    docs.push({ name: kid + " stage " + st + " " + wk, html: pageOnly(r.student, "Math Play — Week") });
    docs.push({ name: kid + " stage " + st + " guide " + wk, html: pageOnly(r.parent, "Parent guide — Math Play") });
  })));
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.mp-asks').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;b.querySelectorAll('*').forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "pg.querySelectorAll('.mp-ask').forEach(function(a){var ar=a.getBoundingClientRect();a.querySelectorAll('.mp-art,.mp-words').forEach(function(x){var r=x.getBoundingClientRect();worst=Math.max(worst,Math.round(r.bottom-ar.bottom+2),Math.round(r.right-ar.right+2));});" +
    "var wk=a.querySelector('.mp-work'),art=a.querySelector('.mp-art');if(wk&&art)worst=Math.max(worst,Math.ceil(art.getBoundingClientRect().height-parseFloat(wk.style.minHeight)));});" +
    "out.push({w:worst});});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nblib-mp-"));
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
  const over = []; let pages = 0, worst = -1e9;
  docs.forEach((d, i) => res[i].forEach((v) => { pages++; if (v.w > worst) worst = v.w; if (v.w > 0) over.push(d.name + " +" + v.w + "px"); }));
  console.log("  measured " + pages + " pages; worst " + worst + "px");
  ok(!over.length && pages === docs.length, "every library Math play page and its guide page fits, 0 px over, every ask's words and art inside its box", over.slice(0, 6));
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

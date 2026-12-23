// 🎲 The Math play page with EVERY ask kind together (hub join, 2026-12-02): the engine's four "Make it" kinds plus the later
// kind blocks — NB_MP_LINE (number lines), NB_MP_BONDS (number bonds), NB_MP_TENS (tens and ones), NB_MP_PATH (Fill the path),
// NB_MP_UP (+ − × ÷ and fractions, stages 6–8, 2026-12-13).
// Each kind has its own test on the engine + its own block; this one checks the page they SHARE, stages 1–8, with and without
// the Numbers 21–100 pack, in every Pre-K look: one ask per school day, none twice, every kind reachable, and every page fits
// the sheet (headless Google Chrome, 0 px over). The harness (the app's own wire over the starter path) is test_nb_mp_path.js's.
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o);
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const SHE = /\b(he|she|him|her|his|hers)\b/i;
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src.replace("  window.HoweNotebooks = {", "  window.__mp = { kinds: MP_KINDS };\n  window.HoweNotebooks = {"), c); return c.window; }
const NEWW = load(SRC), NEW = NEWW.HoweNotebooks;
console.log("\n1. The table");
const IDS = NEWW.__mp.kinds.map((k) => k.id), LATER = ["line", "linepair", "bond", "bondpart", "bondcolor", "tbuild", "tread", "tenml", "tsame", "path", "hop", "family", "draw", "array", "share", "skip", "fshade", "fline", "pgrid", "sqr", "prime", "pow", "ihop", "utab", "skipn", "tenboth", "evod", "cmp2", "hbuild", "hread", "hexp", "hcount"];   // NB_MP_UP (2026-12-13): stages 6–8 · NB_MP_BEYOND (2026-12-18): the rest of stage 8
ok(J(IDS.slice(0, 4)) === J(["dots", "color", "more", "less"]) && LATER.every((k) => IDS.indexOf(k) >= 4) && IDS.length === 36 && new Set(IDS).size === 36, "the engine's four kinds first, then the 32 later kinds, each once (36)", IDS);
ok(NEWW.__mp.kinds.every((k) => ["make", "show", "place", "explain"].indexOf(k.form) >= 0), "every kind is a notebook form (make / show / place / explain) — none is the drill's “say”");
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
const WIRE = HTML.slice(HTML.indexOf("// NB_MATHPLAY_WIRE_START"), HTML.indexOf("// NB_MATHPLAY_WIRE_END"));
const PACK = fnSrc(HTML, "_mfpNum100Cards");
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
  ${PACK}
  return { STARTER_UNITS, nbMathPlayCtx, _mfpNum100Cards, NS_STRAND_FORMS };`)(G);
const U = Wd.STARTER_UNITS.math_fluency_path(); U.enrolled = { sam: true }; U.kidStage = { sam: { stage: 1 } }; G.unitStudies.math_fluency_path = U;
const MPC = {};
for (let n = 1; n <= 8; n++) { U.kidStage.sam = { stage: n }; MPC[n] = Wd.nbMathPlayCtx("sam"); }
// The Numbers 21–100 pack runs BESIDE the stage, its cards in the code (MFP_NUM100). The Math play wire doesn't hand them over yet;
// when it does they are numeral cards — held numbers with no stage of their own ("held"), or tagged with the kid's stage ("staged").
const packCards = (stage) => Wd._mfpNum100Cards().map((c) => Object.assign({ deck: "Numbers", name: c.name, family: c.family, strand: "numerals", forms: Wd.NS_STRAND_FORMS.numerals.slice() }, stage ? { stage } : {}));
const withPack = (M, staged) => Object.assign({}, M, { cards: M.cards.concat(packCards(staged ? M.stage : 0)) });
ok([1, 2, 3, 4].every((n) => MPC[n] && MPC[n].on && MPC[n].stage === n && MPC[n].cards.length) && Wd._mfpNum100Cards().length === 80, "ctx.mathPlay for stages 1–8 from the app's own wire and starter unit; the pack's 80 cards from MFP_NUM100");

const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const school = kids.filter((k) => !GEN[k].prek), LOOKKEYS = Object.keys(NEW.themes);
const card = (subject, prompt, status, tier) => ({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 });
const ITEMS = [].concat(["A", "B", "C"].map((l) => card("Letters", l, "active", "monthly")), [card("Letters", "D", "introduction", "daily")],
  ["Circle", "Square"].map((s) => card("Shapes", s, "active", "graduated")), ["1", "2", "3", "4", "5"].map((n) => card("Numbers", n, "active", "monthly")));
const DATES5 = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const DATES3 = { monday: "Nov 30", wednesday: "Dec 2", friday: "Dec 4" };
const ALL_ON = { nbLowercase: true, nbFindIt: true, nbTeens: true, nbShapesAhead: true, nbSkipNoSchoolDays: false };
const ctxOf = (extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30 – Dec 4, 2026", weekData: { dates: DATES5, tasks: [] }, masteryItems: ITEMS, reviewCap: 2, extraPages: {},
  letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const gen = (N, kid, c) => N.generate(kid, JSON.parse(J(c)));
const KL = [[preK, {}], [kinder, {}]].concat(LOOKKEYS.map((k) => ["sam", { notebookTheme: k }]));

console.log("\n2. The shared page, stages 1–8, with and without the pack");
const pageOf = (doc, label) => { const i = doc.indexOf('<div class="page-label">' + label); if (i < 0) return null; const j = doc.indexOf('<div class="page-label">', i + 10); return doc.slice(i, j < 0 ? doc.lastIndexOf("</body>") : j); };
const asksOf = (pg) => pg.split('<div class="mp-ask lnt-q').slice(1).map((b) => ({ kind: /^ mp-(\w+)"/.exec(b)[1], body: b.slice(0, b.indexOf('</div></div></div>') + 18).replace(/<span class="mp-day">\w+<\/span>/, "").replace(/<span class="mp-n">\d<\/span>/, "") }));
const WEEKS = []; for (let w = 1; w <= 24; w++) WEEKS.push("week" + w);
const seen = {}, perStage = {}, bad = []; let built = 0;
// the pack as the app's wire hands it over (index.html nbMpLinePack): at the kid's stage through stage 4, a look back from stage 5 on
const packAt = (M) => { const ps = Math.min(M.stage, 4), tagged = M.cards.some((c) => c.when); return Object.assign({}, M, { cards: M.cards.concat(packCards(ps).map((c) => Object.assign(c, tagged ? { when: ps === M.stage ? "now" : "back" } : {}))) }); };
ok(/const ps=Math\.min\(Number\(stage\)\|\|1,4\)[;,]/.test(HTML),   // (2026-12-02, NSEXTRAS: the same rule, now one of several consts on its line)
   "the wire's rule this mirrors is in index.html (nbMpLinePack: pack numbers at min(stage, 4))");
for (let st = 1; st <= 8; st++) [MPC[st], packAt(MPC[st])].forEach((M, pi) => KL.slice(0, 4).forEach(([kid, lk]) => WEEKS.forEach((wk, wi) => {
  const dt = wi % 6 === 5 ? DATES3 : DATES5, r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: M }, lk)));
  const pg = pageOf(r.student, "Math Play — Week"), tag = "stage " + st + (pi ? " + pack " : " ") + (lk.notebookTheme || kid) + " " + wk; built++;
  if (!pg) { bad.push(tag + ": no page"); return; }
  const A = asksOf(pg), days = Object.keys(dt).length;
  if (A.length !== days) bad.push(tag + ": " + A.length + " asks for " + days + " days");
  if (new Set(A.map((a) => a.body)).size !== A.length) bad.push(tag + ": the same ask twice");
  const key = st + (pi ? "p" : ""); perStage[key] = perStage[key] || {};
  A.forEach((a) => { seen[a.kind] = 1; perStage[key][a.kind] = (perStage[key][a.kind] || 0) + 1; });
})));
Object.keys(perStage).forEach((k) => console.log("    stage " + k.replace("p", " + pack") + ": " + Object.keys(perStage[k]).sort().map((x) => x + " " + perStage[k][x]).join(" · ")));
ok(!bad.length && built >= 1500, "every page has one ask per school day and no ask twice — " + built + " pages (stages 1–8, ± pack, four looks, 24 weeks, 5- and 3-day weeks)", bad.slice(0, 5));
// 🔢 NB_MP_PV (2026-12-22): its eight kinds read the Numbers to 1,000 pack's own cards, which these kids do not hold — test_nb_mp_pv.js puts each on a page
const PVK = ["skipn", "tenboth", "evod", "cmp2", "hbuild", "hread", "hexp", "hcount"];
ok(IDS.filter((k) => PVK.indexOf(k) < 0).every((k) => seen[k]) && PVK.every((k) => !seen[k]), "every one of the other 28 kinds lands on a page somewhere in those weeks; none of the Numbers to 1,000 kinds does (no such card here)", IDS.filter((k) => !seen[k]));
ok([5, 6].every((st) => ["bond", "bondpart", "bondcolor"].some((k) => perStage[st][k])) && ["tbuild", "tread", "tenml"].every((k) => perStage["4p"][k]) && perStage["1"].path && perStage["1"].line && perStage["4p"].line,
  "the kinds reach the stages they were built for (bonds at 5–6, tens and ones at 4, Fill the path and number lines from stage 1)");
const tot = (o, ks) => ks.reduce((n, k) => n + (o[k] || 0), 0), BOND = ["bond", "bondpart", "bondcolor"], TENS = ["tbuild", "tread", "tenml", "tsame"];
ok(tot(perStage["5p"], BOND) > tot(perStage["5p"], TENS) && tot(perStage["5p"], BOND) >= 0.8 * tot(perStage["5"], BOND),
  "a stage-5 kid who also holds the 21–100 pack still gets a bonds page: the pack's numbers look back, they don't crowd the stage's own asks out", { withPack: perStage["5p"], without: perStage["5"] });

console.log("\n3. Every shared page fits (headless Google Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  for (let st = 1; st <= 8; st++) [MPC[st], packAt(MPC[st])].forEach((Mp, pi) => KL.forEach(([kid, lk]) => ["week5", "week12", "week23"].forEach((wk, wi) => {
    const lv = wi === 1 && !pi ? { nbLevel: ALL_ON } : {}, dt = wi === 2 && pi ? DATES3 : DATES5;
    const r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: Mp, kidName: wi === 1 ? "Maximiliana" : "Sam" }, lk, lv)));
    const nm = "stage " + st + (pi ? " + pack" : "") + " · " + (lk.notebookTheme || kid) + " · " + wk;
    const pg = pageOf(r.student, "Math Play — Week"), gpg = pageOf(r.parent, "Grown-Up Guide — Math Play");
    const shell = (doc, page) => doc.slice(0, doc.indexOf('<div class="page-label">')) + page + "</body></html>";   // the notebook's own head and styles, the Math play page alone
    if (pg) docs.push({ name: nm + " page", html: shell(r.student, pg) }); else docs.push({ name: nm, missing: true });
    if (gpg && wi === 1) docs.push({ name: nm + " guide", html: shell(r.parent, gpg) });
  })));
  const D = docs.filter((d) => !d.missing);
  ok(D.length === docs.length, "every stage and look has its page", docs.filter((d) => d.missing).map((d) => d.name).slice(0, 4));

  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.col2,.key-section,.mp-asks').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "var cars=[];pg.querySelectorAll('.mp-ask').forEach(function(a){var ar=a.getBoundingClientRect();a.querySelectorAll('.mp-art,.mp-words').forEach(function(x){var r=x.getBoundingClientRect();worst=Math.max(worst,Math.round(r.bottom-ar.bottom+2),Math.round(r.right-ar.right+2),Math.round(ar.left-r.left+2));});" +
    "var wk=a.querySelector('.mp-work'),art=a.querySelector('.mp-art');if(wk&&art)worst=Math.max(worst,Math.ceil(art.getBoundingClientRect().height-parseFloat(wk.style.minHeight)));" +
    "if(/mp-path/.test(a.className)){a.querySelectorAll('svg text').forEach(function(t){var r=t.getBoundingClientRect();cars.push(Math.round(r.width));});var sv=a.querySelector('svg');if(sv)cars.push('svg'+Math.round(sv.getBoundingClientRect().height));}});" +
    "out.push({w:worst,mp:pg.querySelectorAll('.mp-ask').length,path:pg.querySelectorAll('.mp-ask.mp-path').length,cars:cars,kind:Array.from(pg.querySelectorAll('.mp-ask')).map(function(a){return a.className;}).join(' ')});});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-mp-joined-"));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var D=' + JSON.stringify(D.map((d) => d.html)).replace(/</g, "\\u003c") + ",M=" + M + ";" +
    "(async function(){var res=[];for(var h of D){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=h;});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push(M(d));f.remove();}document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})()" +
    ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e)})+'ENDRESULT';});</script>");
  let dom = "";
  try { dom = cp.execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--virtual-time-budget=900000", "--dump-dom", "file://" + path.join(dir, "m.html")],
    { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 128 * 1024 * 1024, timeout: 600000 }).toString(); }
  catch (e) { dom = String((e && e.stdout) || ""); if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { ok(false, "Chrome page measurement ran", String(e.message).split("\n")[0].slice(0, 160)); return; } }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  const m = /RESULT([\s\S]*?)ENDRESULT/.exec(dom); let res = null; try { res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page measurement ran", res && res.error); return; }
  const over = []; let pages = 0, asks = 0, worst = -1e9; const kinds = {};
  D.forEach((d, i) => { res[i].forEach((v) => { pages++; asks += v.mp; if (v.w > worst) worst = v.w; if (v.w > 0) over.push(d.name + " +" + v.w + "px [" + v.kind.replace(/mp-ask lnt-q /g, "") + "]");
    v.kind.split(" ").forEach((c) => { if (/^mp-/.test(c) && c !== "mp-ask") kinds[c] = 1; }); }); });
  console.log("  measured " + D.length + " documents, " + pages + " pages, " + asks + " asks; worst " + worst + "px; kinds measured: " + Object.keys(kinds).sort().join(" "));
  ok(!over.length && pages >= 400, "every shared Math play page and guide fits: 0 px over, every ask's words and art inside its box (stages 1–8, ± pack, every Pre-K look, a long name, the K level, 5- and 3-day weeks)", over.slice(0, 6).join(" | "));
  ok(Object.keys(kinds).length >= 12, "at least 12 of the 14 kinds were on a measured page", Object.keys(kinds).sort());
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

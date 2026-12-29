// 🔢 NTGRADE — Number thinking matches the child's grade on a stage that more than one grade shares (new-family walks 2026-12-25:
// a 4th grader on Math Fluency stage 7 printed 3rd grade questions, a 6th grader on stage 8 printed 5th grade).
// Run: node test_nt_grade.js
//  (a) the block: one, inside NSLADLVL right above its end; the confirmed map untouched; read-only; no name.
//  (b) the baseline = this tree with the block taken out by its fixture. Stages 1–6, a child with their own Number Reasoning
//      bank, a child with no grade set, a grade at or below the stage's level, a grade past the stage's span, a child off the
//      path, every reading ladder: card, ctx.ladders, states, levels and note are byte for byte the baseline's.
//  (c) the rule: stage 7 + 4th grade → 4th; stage 8 + 6th / 7th / 8th → that grade; the first week is questions 1–5 of it.
//  (d) the place: below the grade's level → its first question; at or above → carries on. Nothing written; saved level untouched.
//  (e) the card's line says why; the tap still opens the unit.
// Made-up kids only (sam, tess …); no family data.
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = require("./test_fixtures/hs_notebook_out.js").nb(rd("notebooks.js")) /* 🎓 NB_HIGHSCHOOL (2026-12-29, test_nb_highschool.js): taken out first */, IX = rd("index.html"), FX = require("./test_fixtures/nt_grade_out.js");
const NUM = JSON.parse(rd("ladders/number_thinking.json")), READ = JSON.parse(rd("ladders/read_and_answer.json"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const clone = (o) => JSON.parse(JSON.stringify(o));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const slice = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("missing " + a); return s.slice(i, j); };

// ════════════════════════════════════ (a) the block ════════════════════════════════════
console.log("(a) the block");
const A0 = IX.indexOf("// NTGRADE_START"), A1 = IX.indexOf("// NTGRADE_END\n"), END = "// NTGRADE_END\n";
ok("one NTGRADE block, inside NSLADLVL, right above its end line", A0 > IX.indexOf("// NSLADLVL_START") && A1 > A0 && IX.indexOf("// NTGRADE_START", A0 + 5) < 0 && IX.slice(A1 + END.length, A1 + END.length + 16) === "// NSLADLVL_END\n");
const blk = IX.slice(A0, A1 + END.length);
ok("the map she confirmed is untouched (it is the floor)", IX.indexOf('const NSLADLVL_MAP={1:"prek",2:"prek",3:"k",4:"k",5:"g1",6:"g2",7:"g3",8:"g5"};') > 0 && !/NSLADLVL_MAP\s*[=\[]/.test(blk));
ok("the spans: stage 7's level → 3rd, 4th; stage 8's → 5th to 8th", /const NTGRADE_SPAN=\{g3:\["g3","g4"\],g5:\["g5","g6","g7","g8"\]\};/.test(blk));
ok("dated words: both walks and her words of 2026-12-26", /2026-12-25/.test(blk) && /"lets get new families higher", 2026-12-26/.test(blk));
ok("read-only: no Firebase, no write, no ladder writer in the block", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(|nbLadderWrite|HA_LS/.test(blk));
ok("no kid or family name in the block", !NAMES.test(blk), (blk.match(NAMES) || [])[0]);
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
ok("notebooks.js names none of it", !/NTGRADE|ntGrade/.test(SRC));
const BASE = FX.out(IX);
ok("the fixture takes out the block and nothing else; nothing outside names it", IX.length - BASE.length === blk.length && !/NTGRADE|ntGrade|_ntg/.test(BASE) && FX.out(BASE) === BASE);

// ════════════════════════════════════ load ════════════════════════════════════
const NB = (new Function("window", "document", SRC + "\nreturn window.HoweNotebooks;"))({}, undefined), Lb = NB.ladders;
const fnSrc = (n) => { const i = IX.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = IX.indexOf("{", i); k < IX.length; k++) { if (IX[k] === "{") d++; else if (IX[k] === "}") { d--; if (!d) return IX.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map(fnSrc).join("\n");
const VOCAB = IX.slice(IX.indexOf("const MAST_VOCAB_DEFS={"), IX.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = IX.slice(IX.indexOf("// STARTER_UNITS_START"), IX.indexOf("// STARTER_UNITS_END"));
const W = new Function("G", `
  const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings={}; let unitStudies={};
  function momHere(){ return true; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
  function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=null;
  function ldPin(){ return null; } let masteryKid="kida"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
  ${VOCAB}
  ${GATE}
  ${SU}
  return { STARTER_UNITS, SP_STAGES };`)({ masteryData: {} });
const UNIT0 = W.STARTER_UNITS.math_fluency_path();
const STAGES = UNIT0.stages.map((s) => ({ n: s.n, label: s.label }));
const realEsc = fnSrc("esc");
const ixBlocks = (s) => ["NSSOURCE", "NBLADDER", "NBLADREAD", "NBLADNUM", "NSLADLVL", "NT_SHARED46"].map((k) => slice(s, "// " + k + "_START", "// " + k + "_END\n")).join("\n");
// The app's side in a sandbox (as test_ns_ladder_level.js builds it); o.bank = kids with their own Number Reasoning bank.
function sandbox(srcIx, o) {
  o = o || {};
  const writes = [], ls = [];
  const c = {
    window: { HoweNotebooks: NB, open: () => null }, location: { hostname: "localhost" },
    notebookSettings: o.settings || {}, unitStudies: o.units || {}, SP_STAGES: W.SP_STAGES, tab: "notebook", rendered: 0,
    momHere: () => o.mom !== false, _dryRun: () => !!o.dry,
    HA_LS: { setItem: (k, v) => ls.push([k, v]) },
    document: { getElementById: () => ({}) },
    cap: (k) => String(k).charAt(0).toUpperCase() + String(k).slice(1),
    nbLevelGrade: (k) => { const g = (o.grade || {})[k]; return g ? { key: g, from: (o.before || {})[k] ? "before" : "family" } : null; },
    nbQbList: (k) => ((o.bank || {})[k] ? [{ id: "q1", text: "2, 4, 6, ?" }] : []), nbTargetWkNum: () => o.week || 12,
    nbThemeOf: () => null, nbLevelOf: () => null,
    db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]), update: (v) => writes.push(["update", p, v]) }) },
    fetch: () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(NUM) }),
    showTab: (t) => { c.shown = t; }, openUnit: (id) => { c.opened = id; },
    console, Promise, JSON, Object, String, Array, Date, Number, parseInt, isNaN, setTimeout,
  };
  c.renderNotebook = () => { c.rendered++; };
  vm.createContext(c);
  vm.runInContext(realEsc + "\n" + ixBlocks(srcIx) + "\nthis._nbLadData=_nbLadData; this._nbLadOpen=_nbLadOpen;", c);
  c._nbLadData.number = NUM; c._nbLadData.reading = READ;
  Object.keys(c.notebookSettings).forEach((k) => (c._nbLadOpen[k] = true));
  c.writes = writes; c.ls = ls;
  return c;
}
const now = (o) => sandbox(IX, o), base = (o) => sandbox(BASE, o);
const unitWith = (rows) => { const u = clone(UNIT0); u.enrolled = {}; u.kidStage = {};
  Object.keys(rows).forEach((k) => { u.enrolled[k] = true; u.kidStage[k] = { stage: rows[k] }; }); return { math_fluency_path: u }; };
const view = (c, k) => JSON.stringify([c.nbLadderCardHtml(k), c.nbLadderCtx(k), c.nbLadderState(k, "number"), c.nbLadderState(k, "reading"), c.nbLadderLevelOf(k, "number"), c.nbLadderLevelOf(k, "reading"), c.nbLadNumNote(k)]);
const ST = (num) => ({ sam: { ladders: { number: Object.assign({ on: true }, num || {}), reading: { on: true, lv: "g3" } } } });
const firstQs = (r) => r && r.next && r.next.items.map((x) => x.lv + ":" + x.num).join(" ");

// ════════════════════════════════════ (b) who is unchanged ════════════════════════════════════
console.log("(b) unchanged: byte for byte the baseline");
const GR = ["PreK", "K", "1", "2", "3", "4", "5", "6", "7", "8", "9", null];
// the only (stage, grade) pairs the rule moves
const MOVES = { "7|4": "g4", "8|6": "g6", "8|7": "g7", "8|8": "g8" };
{
  const diff = []; let n = 0;
  for (let s = 1; s <= 8; s++) GR.forEach((g) => { if (MOVES[s + "|" + g]) return; n++;
    const o = () => ({ settings: ST({ lv: "g2" }), grade: g ? { sam: g } : {}, units: unitWith({ sam: s }) });
    if (view(now(o()), "sam") !== view(base(o()), "sam")) diff.push(s + "|" + g); });
  ok("every stage 1–8 × every grade (Pre-K to 9th, none) outside the four moved pairs — " + n + " children = baseline", n === 8 * 12 - 4 && !diff.length, diff);
  ok("…that covers stages 1–6 at any grade, a grade at or below the stage's level, and a grade past the span (5th or 6th on stage 7, 9th on stage 8)", true);
}
{
  const diff = [];
  Object.keys(MOVES).forEach((p) => { const [s, g] = p.split("|");
    const o = (x) => Object.assign({ settings: ST(), grade: { sam: g }, units: unitWith({ sam: +s }) }, x);
    if (view(now(o({ bank: { sam: 1 } })), "sam") !== view(base(o({ bank: { sam: 1 } })), "sam")) diff.push("bank " + p);
    if (view(now(o({ before: { sam: 1 } })), "sam") !== view(base(o({ before: { sam: 1 } })), "sam")) diff.push("before " + p);
    if (view(now(o({ units: unitWith({ tess: +s }) })), "sam") !== view(base(o({ units: unitWith({ tess: +s }) })), "sam")) diff.push("off path " + p);
    if (view(now(o({ units: {} })), "sam") !== view(base(o({ units: {} })), "sam")) diff.push("no unit " + p); });
  ok("on the four moved pairs: a child with their own Number Reasoning bank, a grade nobody set, a child off the path, a family without the unit = baseline", !diff.length, diff);
}
{
  const o = () => ({ settings: ST(), grade: { sam: "4" }, units: unitWith({ sam: 7 }) }), cn = now(o()), cb = base(o());
  ok("a moved child's reading ladder (state, level, ctx, row) = baseline", JSON.stringify([cn.nbLadderState("sam", "reading"), cn.nbLadderLevelOf("sam", "reading"), cn.nbLadderCtx("sam").reading, cn.nbLadderRowHtml("sam", "reading")]) ===
    JSON.stringify([cb.nbLadderState("sam", "reading"), cb.nbLadderLevelOf("sam", "reading"), cb.nbLadderCtx("sam").reading, cb.nbLadderRowHtml("sam", "reading")]));
}

// ════════════════════════════════════ (c) the rule ════════════════════════════════════
console.log("(c) the rule");
const STAGE_LV = { 7: "g3", 8: "g5" };
Object.keys(MOVES).forEach((p) => {
  const [s, g] = p.split("|"), lv = MOVES[p];
  for (const sv of [{}, { lv: "g2" }]) {
    const st = ST(sv), frozen = JSON.stringify(st), o = () => ({ settings: clone(st), grade: { sam: g }, units: unitWith({ sam: +s }) });
    const cn = now(o()), cb = base(o()), a = cn.nbLadderCtx("sam").number, b = cb.nbLadderCtx("sam").number;
    ok("stage " + s + " + grade " + g + (sv.lv ? ", saved 2nd grade" : "") + ": was " + Lb.word(b.lv) + ", now " + Lb.word(lv) + ", questions 1–5 of it", b.lv === STAGE_LV[s] && a.lv === lv && a.lvFrom === "stage" &&
      firstQs(a) === [1, 2, 3, 4, 5].map((i) => lv + ":" + i).join(" ") && a.next.items.every((x) => x.item && x.item.text) && JSON.stringify(a.next.cursor) === JSON.stringify({ week: 12, lv, from: 0, adv: 5, opt: false }), [b.lv, a.lv, firstQs(a)]);
    cn.nbLadderSetLevel("sam", "number", "g3"); cn.nbLadderSetLevel("sam", "number", "");
    ok("…nothing written, the saved level untouched (a stray level tap does nothing)", !cn.writes.length && !cn.ls.length && JSON.stringify(cn.notebookSettings) === frozen);
  }
});
{
  const c = now({ settings: ST(), grade: { sam: "4" }, units: unitWith({ sam: 7 }) });
  ok("the level object says it came by the grade; a child not moved has no such mark", c.nsLadLevel("sam").byGrade === true && c.nsLadLevel("sam").stage === 7 &&
    now({ settings: ST(), grade: { sam: "3" }, units: unitWith({ sam: 7 }) }).nsLadLevel("sam").byGrade === undefined);
  ok("the 4th and 6th grade questions are the shared ones every family has (not a bank rung)", [["4", 7, "g4"], ["6", 8, "g6"]].every(([g, s, lv]) => {
    const t = now({ settings: ST(), grade: { sam: g }, units: unitWith({ sam: s }) }).nbLadderTrack("number", "sam"); return t.levels[lv] && !t.levels[lv].bank && t.levels[lv].items.length >= 5; }));
}

// ════════════════════════════════════ (d) the place ════════════════════════════════════
console.log("(d) the place");
{
  const mk = (cur) => ({ settings: ST({ cur }), grade: { sam: "4" }, units: unitWith({ sam: 7 }) });
  const low = now(mk({ week: 11, lv: "g3", from: 10, adv: 5, opt: false })).nbLadderCtx("sam").number;
  ok("a 4th grader part way through 3rd grade questions starts 4th grade at question 1", firstQs(low) === [1, 2, 3, 4, 5].map((i) => "g4:" + i).join(" "), firstQs(low));
  const at = now(mk({ week: 11, lv: "g4", from: 10, adv: 5, opt: false })).nbLadderCtx("sam").number;
  ok("a place already in 4th grade carries on (questions 16–20)", firstQs(at) === [16, 17, 18, 19, 20].map((i) => "g4:" + i).join(" "), firstQs(at));
  const up = now(mk({ week: 11, lv: "g5", from: 0, adv: 5, opt: false })).nbLadderCtx("sam").number, upB = base(mk({ week: 11, lv: "g5", from: 0, adv: 5, opt: false })).nbLadderCtx("sam").number;
  ok("a place above it is never pulled back (same questions as before the change)", /^g5:/.test(firstQs(up)) && firstQs(up) === firstQs(upB), firstQs(up));
}

// ════════════════════════════════════ (e) the card ════════════════════════════════════
console.log("(e) the card");
{
  const c = now({ settings: ST(), grade: { sam: "6" }, units: unitWith({ sam: 8 }) }), card = c.nbLadderCardHtml("sam"), h = c.nsLadLineHtml("sam");
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const line = "Level: 6th grade <span style=\"font-weight:600;color:#374151\">— follows 🧮 Math Fluency Path · stage 8 (" + esc(STAGES[7].label) + "), matched to the notebook grade.</span>";
  ok("the line: the grade's level, the stage it follows, and why", h.indexOf(line) > 0 && card.indexOf(line) > 0, h.slice(0, 400));
  ok("…still no number picker, and the tap opens the unit", !/nbLadderSetLevel\('sam','number'/.test(card) && />Change the stage on the unit</.test(card) && (() => { vm.runInContext(/onclick="([^"]*)"/.exec(h)[1].replace(/&#39;/g, "'"), c); return c.shown === "units" && c.opened === "math_fluency_path"; })());
  const d = now({ settings: ST(), grade: { sam: "5" }, units: unitWith({ sam: 8 }) });
  ok("a child the rule does not move keeps the old line, word for word", d.nsLadLineHtml("sam") === base({ settings: ST(), grade: { sam: "5" }, units: unitWith({ sam: 8 }) }).nsLadLineHtml("sam") && !/matched to/.test(d.nsLadLineHtml("sam")));
  ok("the same words whoever is looking (Mom or Dad)", now({ settings: ST(), grade: { sam: "6" }, units: unitWith({ sam: 8 }), mom: false }).nsLadLineHtml("sam") === h);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

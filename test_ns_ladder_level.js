// 🧮 NSLADLVL — one source for every surface, step 6: the Number thinking ladder takes its LEVEL from the kid's stage on the
// 🧮 Math Fluency Path (PLAN_number_sense_2026-11-25.md §5 rule 6, §6a; her "Yes, start them", 2026-12-01). Run: node test_ns_ladder_level.js
//  (a) the block: one, right after NBLADNUM_END; the map table; the dated words; read-only; four tagged hook lines and no more.
//  (b) the baseline = this tree with the block cut out and the four hook lines put back as they were (no git, no pinned commit).
//      A kid not on the path, a family without the unit, a kid enrolled with no stage (or a stage with no enrolment), every
//      reading ladder: the Ladders card, ctx.ladders, the notes and the notebooks are byte for byte the baseline's.
//  (c) a path kid at every stage 1–8, with and without a saved level: the level used, the first week's questions, the card's one
//      read-only line (no level picker for number; reading keeps its own), nothing written, the saved level untouched; leaving
//      the path brings the saved level back exactly.
//  (d) the place (cur) at a level change: the stage is a floor — moving up starts the stage's level at its first question; a place
//      at or above it carries on; never back.
//  (e) page fit: every stage's level on the Number thinking page, in every Pre-K look (Pre-K and K) and the 1st-grade notebook,
//      measured in Google Chrome headless (8.5×11in, overflow hidden) — SKIPPED, said plainly, when Chrome isn't on the machine.
// Made-up kids only (sam, tess …); no family data.
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = require("./test_fixtures/read_steps_out.js").out(rd("index.html"));   // READSTEP (2026-12-27) is newer and changed one of its lines: out first
const NUM = JSON.parse(rd("ladders/number_thinking.json")), READ = JSON.parse(rd("ladders/read_and_answer.json"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const clone = (o) => JSON.parse(JSON.stringify(o));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const slice = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("missing " + a); return s.slice(i, j); };

// ════════════════════════════════════ (a) the block ════════════════════════════════════
console.log("(a) the block");
const A0 = IX.indexOf("// NSLADLVL_START"), A1 = IX.indexOf("// NSLADLVL_END\n");
ok("one NSLADLVL block, right after NBLADNUM_END", A0 === IX.indexOf("// NBLADNUM_END\n") + "// NBLADNUM_END\n".length && A1 > A0 && IX.indexOf("NSLADLVL_START", A0 + 5) < 0);
const blk = IX.slice(A0, A1 + "// NSLADLVL_END\n".length);
ok("the map is one small table: stages 1–8 → prek prek k k g1 g2 g3 g5 (stage 6 → 2nd grade, asked 2026-12-24)", /const NSLADLVL_MAP=\{1:"prek",2:"prek",3:"k",4:"k",5:"g1",6:"g2",7:"g3",8:"g5"\};/.test(blk) && /Stage 6 → 2nd grade: asked 2026-12-24/.test(blk));
ok("dated words: her yes quoted, and the map marked as confirmed by her (\"Yes, that map\", 2026-12-01)", /"Yes, start them", 2026-12-01/.test(blk) && /CONFIRMED BY HER 2026-12-01 \("Yes, that map"/.test(blk));
ok("read-only: no Firebase, no write, no ladder writer in the block", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(|nbLadderWrite|HA_LS/.test(blk));
ok("no kid or family name in the block", !NAMES.test(blk), (blk.match(NAMES) || [])[0]);
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
ok("notebooks.js names none of it (the engine is untouched)", !/NSLADLVL|nsLad|nsKidArea/.test(SRC));
// The four hook lines, as they are now → as they were. The baseline puts them back.
const HOOKS = [
  ['function nbLadderLevelOf(kid,kind){\n  const S=(kind==="number"&&typeof nsLadLevel==="function")?nsLadLevel(kid):null; if(S) return {lv:S.lv,from:"stage"};   // 🧮 NSLADLVL: on the 🧮 Math Fluency Path the stage sets the level\n',
   'function nbLadderLevelOf(kid,kind){\n'],
  ['lv=nbLadderLevelOf(kid,kind), o={on:s.on===true,', 'lv=nbLadderLevelOf(kid,kind); return {on:s.on===true,'],
  ['wf:(s.wf==="one"||s.wf==="both")?s.wf:null}; return (lv.from==="stage"&&typeof nsLadState==="function")?nsLadState(o,kid):o; }   // 📖 NBLADREAD: days = the reading pages\' day ticks · ✍️ NBLADREAD3: wf = write-first days · 🧮 NSLADLVL: the place, for a path kid\n',
   'wf:(s.wf==="one"||s.wf==="both")?s.wf:null}; }   // 📖 NBLADREAD: days = the reading pages\' day ticks · ✍️ NBLADREAD3: wf = write-first days\n'],
  ['  if(nbLadderLevelOf(kid,kind).from==="stage") return;   // 🧮 NSLADLVL: the level lives on the unit\'s kid row — nothing saved here\n', ''],
  ['    ((st.lvFrom==="stage"&&typeof nsLadLineHtml==="function"&&nsLadLineHtml(kid))||   // 🧮 NSLADLVL: a path kid\'s level, read-only\n', ''],
  ["this.value)\" style=\"padding:5px 8px;border:1.5px solid var(--border);border-radius:8px;font-size:11.5px;background:#fff;'+F+'\">'+first+opts+'</select></label>')+", "this.value)\" style=\"padding:5px 8px;border:1.5px solid var(--border);border-radius:8px;font-size:11.5px;background:#fff;'+F+'\">'+first+opts+'</select></label>'+"],
];
ok("each hook is in index.html exactly once", HOOKS.every(([now]) => IX.split(now).length === 2), HOOKS.map(([now]) => IX.split(now).length - 1));
const outside = IX.slice(0, A0) + IX.slice(A1 + "// NSLADLVL_END\n".length);
ok("outside the block: four tagged lines name it (level, place, no-write guard, the card) and nothing else", outside.split("\n").filter((l) => /NSLADLVL|nsLad[A-Z]/.test(l)).length === 4 && outside.split("\n").filter((l) => /nsLad[A-Z]/.test(l)).every((l) => /🧮 NSLADLVL/.test(l)));
let BASE = outside; HOOKS.forEach(([now, was]) => { BASE = BASE.replace(now, was); });
ok("the baseline has no trace of it", !/NSLADLVL|nsLad[A-Z]/.test(BASE));
ok("…and differs from this tree only by the block and those lines (byte count)", IX.length - BASE.length === blk.length + HOOKS.reduce((n, [a, b]) => n + a.length - b.length, 0));
const ixBlocks = (s) => ["NSSOURCE", "NBLADDER", "NBLADREAD", "NBLADNUM"].map((k) => slice(s, "// " + k + "_START", "// " + k + "_END\n")).join("\n") + "\n" + (s.indexOf("// NSLADLVL_START") >= 0 ? slice(s, "// NSLADLVL_START", "// NSLADLVL_END\n") : "");

// ════════════════════════════════════ load ════════════════════════════════════
const NB = (new Function("window", "document", SRC + "\nreturn window.HoweNotebooks;"))({}, undefined), Lb = NB.ladders, TN = Lb.track("number", NUM);
const KLU = Object.keys(NB.GENERATORS).filter((k) => NB.GENERATORS[k].build === NB._internal.generateLucy)[0];
// The Math Fluency Path record from the code (STARTER_UNITS, with the stubs it needs — as test_ns_one_source.js loads it).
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
ok("the path has 8 stages, as the map expects", STAGES.length === 8 && STAGES.every((s, i) => s.n === i + 1), STAGES);
const realEsc = fnSrc("esc");

// The app's side in a sandbox: NSSOURCE + the ladder blocks (+ NSLADLVL when it's there).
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
    nbLevelGrade: (k) => { const g = (o.grade || {})[k]; return g ? { key: g, from: "family" } : null; }, nbQbList: () => [], nbTargetWkNum: () => o.week || 12,
    nbThemeOf: (k) => ((o.themes || {})[k] || null), nbLevelOf: () => null,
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
// A copy of the path in the family: enrolled kids at stages ({kid: n}); extra rows to test half-rows.
const unitWith = (rows, extra) => { const u = clone(UNIT0); u.enrolled = {}; u.kidStage = {};
  Object.keys(rows).forEach((k) => { u.enrolled[k] = true; u.kidStage[k] = { stage: rows[k] }; });
  if (extra) extra(u); return { math_fluency_path: u }; };
// What a surface sees of one kid: the card (opened), ctx.ladders, both states, the level, the note.
const view = (c, k) => JSON.stringify([c.nbLadderCardHtml(k), c.nbLadderCtx(k), c.nbLadderState(k, "number"), c.nbLadderState(k, "reading"), c.nbLadderLevelOf(k, "number"), c.nbLadderLevelOf(k, "reading"), c.nbLadNumNote(k)]);

// ── the notebook builds (made-up week) ──
const DATES = { monday: "November 16", tuesday: "November 17", wednesday: "November 18", thursday: "November 19", friday: "November 20" };
const T5 = ["📖 Morning Notebook — Morning Notebook", "📄 Math Book — p. 12", "📖 Closing Notebook — Closing Notebook"];
const mkCtx = (kid, extra) => { const ds = Object.keys(DATES); return Object.assign({ weekNum: "week12", weekDates: "Nov 16–20, 2026", weekData: { dates: Object.assign({}, DATES), tasks: ds.flatMap((d) => T5.map((t) => ({ who: kid, day: d, title: t, time: "8:00 AM" }))) }, extraPages: {} }, extra || {}); };
const PKX = (g, th) => ({ notebookTheme: th || "dino", nbGrade: g === "K" ? "K" : "Pre-K", kidName: "Sam" });
const build = (book, ladders, g, th) => { const o = book === "lu" ? NB.generate(KLU, mkCtx(KLU, { ladders: clone(ladders) })) : NB.generate("sam", mkCtx("sam", Object.assign({ ladders: clone(ladders) }, PKX(g, th)))); return (o.student || "") + "\n<<PARENT>>\n" + (o.parent || ""); };

// ════════════════════════════════════ (b) byte for byte off the path ════════════════════════════════════
console.log("(b) off the path: byte for byte the baseline");
const GRADES = ["PreK", "K", "1", "2", "5", null], LVS = ["", "prek", "k", "g1", "g2", "g3"], CURS = [null, "mid"];
const settings = {}, grade = {}, themes = {}, kids = [];
GRADES.forEach((g) => LVS.forEach((lv) => CURS.forEach((cu) => {
  const k = "kid_" + (g || "none") + "_" + (lv || "none") + "_" + (cu || "nocur"); kids.push(k);
  const num = { on: true }; if (lv) num.lv = lv; if (cu) num.cur = { week: 11, lv: lv || "k", from: 10, adv: 5, opt: false };
  settings[k] = { ladders: { number: num, reading: { on: true, lv: "g1" } } }; if (g) grade[k] = g; if (g === "PreK" || g === "K") themes[k] = "farm";
})));
const FAMS = {
  "no unit": {},
  "the unit, nobody on it": unitWith({}),
  "enrolled, no stage": unitWith({}, (u) => kids.forEach((k) => (u.enrolled[k] = true))),
  "a stage, not enrolled": unitWith({}, (u) => kids.forEach((k) => (u.kidStage[k] = { stage: 3 }))),
  "a brother on it, not this kid": unitWith({ otherkid: 4 }),
};
for (const fam of Object.keys(FAMS)) {
  const o = { settings: clone(settings), grade, themes, units: clone(FAMS[fam]) };
  const cn = now(o), cb = base({ settings: clone(settings), grade, themes, units: clone(FAMS[fam]) });
  const diff = kids.filter((k) => view(cn, k) !== view(cb, k));
  ok(fam + ": all " + kids.length + " made-up kids (6 grades × 6 saved levels × with/without a place) — card, ctx.ladders, states, levels, note = baseline", !diff.length, diff.slice(0, 3));
  ok(fam + ": the Mom-off card is the same (empty) too, and nothing was written", kids.every((k) => now(Object.assign({}, o, { mom: false })).nbLadderCardHtml(k) === "") && !cn.writes.length && !cn.ls.length);
}
// notebooks built from those ctx.ladders: Pre-K, K (two looks) and the 1st-grade notebook
{
  const cn = now({ settings: clone(settings), grade, themes, units: unitWith({ otherkid: 4 }) }), cb = base({ settings: clone(settings), grade, themes, units: unitWith({ otherkid: 4 }) });
  let n = 0; const diff = [];
  kids.filter((k) => /_(PreK|K|1)_/.test(k)).forEach((k) => {
    const a = cn.nbLadderCtx(k), b = cb.nbLadderCtx(k);
    [["pk", "PreK", "dino"], ["pk", "K", "space"], ["lu"]].forEach(([book, g, th]) => { n++; if (build(book, a, g, th) !== build(book, b, g, th)) diff.push(k + " " + book + (g || "")); });
  });
  ok("notebooks (Pre-K dino, K space, 1st-grade) for " + n + " builds off the path = baseline, byte for byte", n === 108 && !diff.length, diff.slice(0, 3));
}
// the reading ladder of a PATH kid is untouched
{
  const st = { sam: { ladders: { reading: { on: true, lv: "g2", cur: { week: 11, lv: "g2", from: 2, adv: 2 } }, number: { on: true, lv: "g2" } } } };
  const cn = now({ settings: clone(st), grade: { sam: "1" }, units: unitWith({ sam: 3 }) }), cb = base({ settings: clone(st), grade: { sam: "1" }, units: unitWith({ sam: 3 }) });
  ok("a path kid's reading ladder: state, level and ctx.ladders.reading = baseline", JSON.stringify([cn.nbLadderState("sam", "reading"), cn.nbLadderLevelOf("sam", "reading"), cn.nbLadderCtx("sam").reading]) === JSON.stringify([cb.nbLadderState("sam", "reading"), cb.nbLadderLevelOf("sam", "reading"), cb.nbLadderCtx("sam").reading]));
  const rowN = cn.nbLadderRowHtml("sam", "reading"), rowB = cb.nbLadderRowHtml("sam", "reading");
  ok("…and its card row (the level picker stays) = baseline", rowN === rowB && /nbLadderSetLevel\('sam','reading',this\.value\)/.test(rowN));
}

// ════════════════════════════════════ (c) a path kid at every stage ════════════════════════════════════
console.log("(c) a path kid at every stage");
const MAP = { 1: "prek", 2: "prek", 3: "k", 4: "k", 5: "g1", 6: "g2", 7: "g3", 8: "g5" };
const SAVES = { "nothing saved": { on: true }, "saved 2nd grade": { on: true, lv: "g2" }, "saved Pre-K": { on: true, lv: "prek" } };
const firstQs = (r) => r && r.next && r.next.items.map((x) => x.lv + ":" + x.num).join(" ");
const words = (r) => r && r.next && r.next.items.slice(0, 2).map((x) => x.item.text.replace(/\s+/g, " ").slice(0, 38)).join(" | ");
const TABLE = [];
for (let n = 1; n <= 8; n++) for (const sv of Object.keys(SAVES)) {
  const st = { sam: { ladders: { number: clone(SAVES[sv]), reading: { on: true, lv: "g1" } } } }, frozen = JSON.stringify(st);
  const o = () => ({ settings: clone(st), grade: { sam: "K" }, themes: { sam: "farm" }, units: unitWith({ sam: n }) });
  const cn = now(o()), cb = base(o());
  const a = cn.nbLadderCtx("sam").number, b = cb.nbLadderCtx("sam").number, lv = MAP[n];
  TABLE.push({ stage: n, label: STAGES[n - 1].label, saved: sv, before: b.lv, after: a.lv, beforeQ: firstQs(b), afterQ: firstQs(a), afterWords: words(a) });
  ok("stage " + n + " (" + STAGES[n - 1].label + "), " + sv + ": the ladder uses " + Lb.word(lv) + ", questions 1–5 of it", a.lv === lv && a.lvFrom === "stage" && firstQs(a) === [1, 2, 3, 4, 5].map((i) => lv + ":" + i).join(" ") &&
    JSON.stringify(a.next.items.map((x) => x.id)) === JSON.stringify(TN.levels[lv].items.slice(0, 5).map((x) => x.id)) && JSON.stringify(a.next.cursor) === JSON.stringify({ week: 12, lv, from: 0, adv: 5, opt: false }));
  const card = cn.nbLadderCardHtml("sam");
  const line = "Level: " + Lb.word(lv) + " <span style=\"font-weight:600;color:#374151\">— follows 🧮 Math Fluency Path · stage " + n + " (" + realEscF(STAGES[n - 1].label) + ").</span>";
  ok("…the card: one read-only line in place of the number picker, with the tap to the unit; reading keeps its picker", card.indexOf(line) > 0 && card.indexOf("onclick=\"showTab('units');openUnit('math_fluency_path')\"") > 0 && />Change the stage on the unit</.test(card) &&
    !/nbLadderSetLevel\('sam','number'/.test(card) && /nbLadderSetLevel\('sam','reading'/.test(card) && (card.match(/<select /g) || []).length === 1);
  ok("…everything else on the number row is as it would be at that level (where, placement, on/off, note)", /Starts at question 1 of 60 in /.test(card) || /Starts at question 1 of \d+ in /.test(card));
  cn.nbLadderSetLevel("sam", "number", "g3"); cn.nbLadderSetLevel("sam", "number", "");
  ok("…nothing written, the saved level untouched (even a stray level tap does nothing)", !cn.writes.length && !cn.ls.length && JSON.stringify(cn.notebookSettings) === frozen);
  // leaving the path: the saved level again, exactly as before
  const off = now(Object.assign(o(), { units: unitWith({}) }));
  ok("…off the path again: the saved level, card and ctx exactly the baseline's", view(off, "sam") === view(base(Object.assign(o(), { units: unitWith({}) })), "sam"));
}
function realEscF(s) { return String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
{
  // the card's tap goes to the unit
  const c = now({ settings: { sam: { ladders: { number: { on: true } } } }, units: unitWith({ sam: 4 }) });
  const h = c.nsLadLineHtml("sam"), m = /onclick="([^"]*)"/.exec(h); vm.runInContext(m[1].replace(/&#39;/g, "'"), c);
  ok("tapping 'Change the stage on the unit' opens Units ▸ 🧮 Math Fluency Path", c.shown === "units" && c.opened === "math_fluency_path");
  ok("the line doesn't depend on who is looking (Mom or Dad: the same words)", (() => { const d = now({ settings: { sam: { ladders: { number: { on: true } } } }, units: unitWith({ sam: 4 }), mom: false }); return d.nsLadLineHtml("sam") === h; })());
  // a copy under another id, and a stage the map doesn't have
  const other = unitWith({ sam: 5 }); other.mfp_copy = Object.assign(other.math_fluency_path, { id: "mfp_copy" }); delete other.math_fluency_path;
  const c2 = now({ settings: { sam: { ladders: { number: { on: true } } } }, units: other });
  ok("a family's copy under another id: same level, the tap opens that copy", c2.nbLadderLevelOf("sam", "number").lv === "g1" && /openUnit\('mfp_copy'\)/.test(c2.nsLadLineHtml("sam")));
  const c3 = now({ settings: { sam: { ladders: { number: { on: true, lv: "g2" } } } }, units: unitWith({ sam: 9 }) });
  ok("a stage the map doesn't have (a 9th) → the saved level, as before", c3.nbLadderLevelOf("sam", "number").lv === "g2" && c3.nbLadderLevelOf("sam", "number").from === "saved" && c3.nsLadLineHtml("sam") === "");
  // the ladder off: nothing prints, the line still shows (the switch is the notebook card's one control)
  const c4 = now({ settings: { sam: { ladders: { number: { lv: "g2" } } } }, units: unitWith({ sam: 3 }) });
  ok("ladder switched off: no questions (as before), the card still shows the stage's level read-only", c4.nbLadderCtx("sam").number.next === null && c4.nbLadderCtx("sam").number.lv === "k" && /Level: Kindergarten/.test(c4.nbLadderCardHtml("sam")));
  // the print saves the place through the same writer as before — cur only, never lv
  const c5 = now({ settings: { sam: { ladders: { number: { on: true, lv: "g2" } } } }, units: unitWith({ sam: 3 }) });
  c5.nbLadReadPersist("sam", { numberLadderCursor: c5.nbLadderCtx("sam").number.next.cursor });
  ok("after a print: the one existing write, the number ladder's place (cur), at the stage's level; lv not touched", c5.writes.length === 1 && c5.writes[0][1] === "notebookSettings/sam/ladders/number/cur" && c5.writes[0][2].lv === "k" && c5.notebookSettings.sam.ladders.number.lv === "g2");
}

// ════════════════════════════════════ (d) the place at a level change ════════════════════════════════════
console.log("(d) the place (cur) at a level change — the stage is a floor");
const at = (stage, cur, wk, sv) => { const c = now({ settings: { sam: { ladders: { number: Object.assign({ on: true }, sv || {}, cur ? { cur } : {}) } } }, units: unitWith({ sam: stage }), week: wk || 12 }); return c.nbLadderCtx("sam").number; };
const CUREX = [];
{
  const r = at(1, { week: 11, lv: "prek", from: 10, adv: 5, opt: false });
  ok("stage 1, place in Pre-K at question 16 → carries on: Pre-K 16–20", firstQs(r) === "prek:16 prek:17 prek:18 prek:19 prek:20" && r.next.cursor.lv === "prek" && r.next.cursor.from === 15);
  const r2 = at(3, { week: 11, lv: "prek", from: 10, adv: 5, opt: false });
  CUREX.push(["moved up from stage 2 to stage 3 after Pre-K questions 11–15 printed (week 11)", "week 12: Kindergarten 1–5; the place saved after the print is {week 12, k, from 0, adv 5}; Pre-K 16–60 are not asked", firstQs(r2)]);
  ok("moved up to stage 3 with the place in Pre-K → week 12 starts Kindergarten at question 1 (Pre-K 16–60 skipped, as when Mom picks a new level)", firstQs(r2) === "k:1 k:2 k:3 k:4 k:5" && JSON.stringify(r2.next.cursor) === JSON.stringify({ week: 12, lv: "k", from: 0, adv: 5, opt: false }));
  const r3 = at(3, { week: 12, lv: "k", from: 0, adv: 5, opt: false }, 13);
  ok("…and the week after carries on from there: Kindergarten 6–10 (no replay)", firstQs(r3) === "k:6 k:7 k:8 k:9 k:10");
  const r4 = at(1, { week: 11, lv: "prek", from: 55, adv: 5, opt: false });
  ok("stage 1, Pre-K finished → starts Pre-K again until the stage moves (🪜 LADSTAY 2026-12-27; it climbed into Kindergarten before)", firstQs(r4) === "prek:1 prek:2 prek:3 prek:4 prek:5");
  const r5 = at(3, { week: 11, lv: "k", from: 20, adv: 5, opt: false });
  CUREX.push(["moved up from stage 2 to stage 3 when the ladder had already climbed into Kindergarten (question 21–25 printed)", "week 12: Kindergarten 26–30 — the place carries on, nothing replayed or skipped", firstQs(r5)]);
  ok("moved up to stage 3 when the ladder had already climbed into Kindergarten → carries on: Kindergarten 26–30", firstQs(r5) === "k:26 k:27 k:28 k:29 k:30");
  const r6 = at(3, { week: 11, lv: "g1", from: 5, adv: 5, opt: false });
  CUREX.push(["moved DOWN to stage 3 with the place in 1st grade (questions 6–10 printed)", "week 12: 1st grade 11–15 — the ladder never goes back", firstQs(r6)]);
  ok("moved down to stage 3 with the place in 1st grade → carries on in 1st grade (the ladder never goes back)", firstQs(r6) === "g1:11 g1:12 g1:13 g1:14 g1:15");
  const r7 = at(8, { week: 11, lv: "g4", from: 0, adv: 0, opt: false });
  ok("stage 8 with the ladder stopped at the 4th-grade question bank → 5th grade question 1", firstQs(r7) === "g5:1 g5:2 g5:3 g5:4 g5:5");
  const r7b = at(7, { week: 11, lv: "g3", from: 55, adv: 5, opt: false });
  ok("stage 7 at the end of 3rd grade → stops at the 4th-grade question bank, as before (never skipped)", r7b.next.items.length === 0 && r7b.next.stop && r7b.next.stop.lv === "g4");
  const r8 = at(3, { week: 12, lv: "prek", from: 10, adv: 5, opt: false }, 12);
  CUREX.push(["the same week built again after moving up (Pre-K 11–15 printed for week 12, then stage 3, then a reprint of week 12)", "the reprint prints Kindergarten 1–5, not Pre-K 11–15", firstQs(r8)]);
  ok("a reprint of the same week after moving up → the stage's level (Kindergarten 1–5), not the old page", firstQs(r8) === "k:1 k:2 k:3 k:4 k:5");
  const r9 = at(5, { week: 11, lv: "k", from: 10, adv: 5, opt: false }, 12, { lv: "prek" });
  ok("a saved level below the stage doesn't matter: stage 5 → 1st grade 1–5", firstQs(r9) === "g1:1 g1:2 g1:3 g1:4 g1:5");
  // the card says the same as the build
  const c = now({ settings: { sam: { ladders: { number: { on: true, cur: { week: 11, lv: "prek", from: 10, adv: 5, opt: false } } } } }, units: unitWith({ sam: 3 }) });
  ok("the card's 'up next' agrees with the build (Kindergarten question 1)", /Starts at question 1 of 60 in Kindergarten\./.test(c.nbLadderCardHtml("sam")));
}

// ════════════════════════════════════ the before → after table ════════════════════════════════════
console.log("\nbefore → after (made-up K kid on a Pre-K look, ladder on):");
TABLE.forEach((r) => console.log("  stage " + r.stage + " " + r.label.padEnd(28) + " " + r.saved.padEnd(16) + " before " + (r.before || "—").padEnd(5) + " → after " + r.after.padEnd(5) + " · " + r.afterWords));
console.log("\nthe place at a level change:");
CUREX.forEach((x) => console.log("  · " + x[0] + ": " + x[1] + "  [" + x[2] + "]"));
try { fs.writeFileSync(path.join(os.tmpdir(), "ns_ladder_level_table.json"), JSON.stringify({ table: TABLE, cursor: CUREX }, null, 1)); } catch (e) {}

// ════════════════════════════════════ (e) page fit ════════════════════════════════════
(async () => {
  console.log("\n(e) page fit (8.5×11in, overflow hidden) — Google Chrome headless");
  const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(CHROME)) { console.log("  page measurement — SKIPPED (no Google Chrome at " + CHROME + "; set CHROME_BIN)"); return done(); }
  const MEASURE = function () {
    return [].map.call(document.querySelectorAll(".page"), function (pg) {
      var lab = pg.getAttribute("data-lab") || "", r = pg.getBoundingClientRect(), out = { lab: lab, h: Math.round(r.height), wide: pg.scrollWidth - pg.clientWidth, clip: pg.scrollHeight - pg.clientHeight };
      [].forEach.call(pg.querySelectorAll("*"), function (el) { var cs = getComputedStyle(el); if (cs.overflow === "hidden" || cs.overflowY === "hidden") { var d = el.scrollHeight - el.clientHeight; if (d > out.clip) out.clip = d; } });
      return out;
    });
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nsladlvl-"));
  const run1 = (f, tag) => new Promise((res) => {
    const ch = cp.spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--user-data-dir=" + path.join(dir, "prof_" + tag), "--virtual-time-budget=3000", "--dump-dom", "file://" + f], { stdio: ["ignore", "pipe", "ignore"] });
    let buf = "", t = setTimeout(() => { try { ch.kill("SIGKILL"); } catch (e) {} res(null); }, 120000);
    ch.stdout.on("data", (d) => { buf += d; const m = /data-r="([^"]*)"/.exec(buf); if (m) { clearTimeout(t); try { ch.kill("SIGKILL"); } catch (e) {} res(JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"))); } });
    ch.on("exit", () => { clearTimeout(t); res(null); });
  });
  let active = 0; const waitQ = [];
  const slot = () => new Promise((r) => { if (active < 6) { active++; r(); } else waitQ.push(r); });
  const free = () => { active--; if (waitQ.length) { active++; waitQ.shift()(); } };
  const run = async (html, tag) => { const f = path.join(dir, tag + ".html");
    fs.writeFileSync(f, html.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, "").replace(/<\/body>(?![\s\S]*<\/body>)/, "<script>window.addEventListener('load',function(){document.body.setAttribute('data-r',JSON.stringify((" + MEASURE.toString() + ")()));});</script></body>"));
    await slot(); try { for (let k = 0; k < 3; k++) { const r = await run1(f, tag + "_" + k); if (r) return r; } return null; } finally { free(); } };
  const pieces = (html, re) => html.split('<div class="page-label">').filter((s) => re.test(s)).map((s) => '<div class="page-label">' + s.replace(/\n?<\/body>[\s\S]*$/, ""));
  const numPage = (html) => pieces(html, /^Number Thinking — Week /)[0];
  const ansPage = (html) => pieces(html, /^(Grown-Up Guide — Number Thinking answers|Teaching Companion — Number Thinking · answers)/)[0];
  const docOf = (html, pages) => html.slice(0, html.indexOf("<body>") + 6) + "\n" + pages.join("\n") + "\n</body>\n</html>";
  const lab = (p, l) => p.replace(/<div class="page"([ >])/, '<div class="page" data-lab="' + l + '"$1');
  const LOOKS = Object.keys(NB.themes || {}), jobs = [];
  // every distinct level the map uses, its first three weeks, as the path kid's ctx gives them
  const LV = [...new Set(Object.values(MAP))];
  const ctxAt = (lv, wkI) => { const stage = Object.keys(MAP).find((s) => MAP[s] === lv), cur = wkI ? { week: 11, lv, from: (wkI - 1) * 5, adv: 5, opt: false } : null;
    return now({ settings: { sam: { ladders: { number: Object.assign({ on: true }, cur ? { cur } : {}) } } }, units: unitWith({ sam: Number(stage) }) }).nbLadderCtx("sam"); };
  for (const th of LOOKS) for (const g of ["PreK", "K"]) {
    const st = [], pa = []; let head = "", headP = "";
    LV.forEach((lv) => [0, 1, 2].forEach((w) => { const o = NB.generate("sam", mkCtx("sam", Object.assign({ ladders: ctxAt(lv, w) }, PKX(g, th), g === "K" ? { nbLevel: { nbFindIt: true, nbLowercase: true, nbTeens: true } } : {})));
      if (!head) { head = o.student; headP = o.parent; } st.push(lab(numPage(o.student), th + "|" + g + "|" + lv + "|w" + (w + 1))); pa.push(lab(ansPage(o.parent), "ans|" + th + "|" + g + "|" + lv + "|w" + (w + 1))); }));
    jobs.push(run(docOf(head, st), "pk_" + th + "_" + g).then((r) => ({ key: th + " " + g + " notebook", r, n: st.length })));
    jobs.push(run(docOf(headP, pa), "pka_" + th + "_" + g).then((r) => ({ key: th + " " + g + " Grown-Up Guide", r, n: pa.length })));
  }
  { const st = [], pa = []; let head = "", headP = "";
    LV.forEach((lv) => [0, 1, 2].forEach((w) => { const o = NB.generate(KLU, mkCtx(KLU, { ladders: ctxAt(lv, w) }));
      if (!head) { head = o.student; headP = o.parent; } st.push(lab(numPage(o.student), "lu|" + lv + "|w" + (w + 1))); pa.push(lab(ansPage(o.parent), "ans|lu|" + lv + "|w" + (w + 1))); }));
    jobs.push(run(docOf(head, st), "lu").then((r) => ({ key: "1st-grade notebook", r, n: st.length })));
    jobs.push(run(docOf(headP, pa), "lua").then((r) => ({ key: "1st-grade Companion", r, n: pa.length }))); }
  const res = await Promise.all(jobs);
  if (res.some((x) => !x.r)) { console.log("  page measurement — SKIPPED (Google Chrome would not run headless here: " + res.filter((x) => !x.r).map((x) => x.key).join(", ") + ")"); return done(); }
  let pages = 0, worst = 0;
  res.forEach((x) => { const bad = x.r.filter((p) => p.h !== 1056 || p.clip > 0 || p.wide > 0); pages += x.r.length; x.r.forEach((p) => { if (p.clip > worst) worst = p.clip; });
    ok(x.key + ": " + x.r.length + " Number thinking pages (levels " + LV.join(", ") + ", weeks 1–3) — 11in, 0 px clipped", x.r.length === x.n && !bad.length, bad.slice(0, 3)); });
  console.log("  measured " + pages + " pages; most clipped: " + worst + " px");
  done();
})();
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

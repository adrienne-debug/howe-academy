// 📏 NBSUBLV — a level per child, per subject, slice 1 (phase 4 of the notebook master plan, 2026-12-11; Andrew 2026-12-13 "whats
// next"): on a 📚 library notebook, ✏️ Writing can sit at its own band (the daily, week and end-of-week pages' lines and parts), and
// the Notebook tab shows Writing, 📖 Reading and 🔢 Math together with where each level comes from. Run: node test_nb_sublv.js
//  (a) the marks: NBSUBLV inside NBLIB; NBSUBLV_WIRE after NBTYPE_WIRE; the only write is one targeted field, Mom only, never in
//      dry run; no DOM / Firebase in notebooks.js's block; no 🔀 in index.html
//  (b) nothing saved (or a value it can't use) = byte for byte what the tree without NBSUBLV prints, every notebook, paper and tablet
//  (c) a writing pick: the daily / week / end pages change their parts, nothing else does — the same pages, in the same order, the
//      same ladders and Daily Grams; the parent guide names the levels
//  (d) the levels list: writing (notebook / Mom), reading and math (off / grade / set on the Ladders card / the Math Fluency Path)
//  (e) the wire, run: the card shows only for Mom and only for a library notebook; the select writes exactly one path
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 📖 READWAIT (2026-12-23, test_read_wait.js): Read and answer waiting for the Story Words Path is taken out of notebooks.js first
const SRC = require("./test_fixtures/nb_day_out.js").nb(require("./test_fixtures/nb_short_out.js").nb(require("./test_fixtures/read_wait_out.js").nb(rd("notebooks.js")))), IX = rd("index.html");   // ☀️ NBDAYWORK (2026-12-15, test_nb_day.js): the day's practice on the library daily page — taken out first   // ⏱ NBSHORT (2026-12-18, test_nb_short.js): Short practice wraps the same builders — taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const B0 = SRC.indexOf("  // NBSUBLV_START"), B1 = SRC.indexOf("  // NBSUBLV_END\n");
ok("one NBSUBLV block, the last thing inside NBLIB", B0 > SRC.indexOf("  // NBLIB_START") && B1 > B0 && SRC.indexOf("  // NBSUBLV_END\n  // NBLIB_END\n") === B1 && SRC.split("NBSUBLV_START").length === 2);
const BLK = SRC.slice(B0, B1 + "  // NBSUBLV_END\n".length);
ok("the block dates the plan and Andrew's ask", /2026-12-11/.test(BLK) && /2026-12-13/.test(BLK) && /phase 4/.test(BLK));
ok("no DOM, no Firebase, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\./i.test(code(BLK)));
const marked = SRC.split("\n").filter((l) => /📏 NBSUBLV/.test(l));
ok("two marked lines in generateLibrary (the writing band, the guide's levels line)", marked.length === 2 && /var wb = sbWriteBand\(ctx, band\);/.test(marked[0]) && /if \(wb !== band\) guide\.push/.test(marked[1]), marked.length);
ok("the daily, week and end pages take the writing band; nothing else does", (SRC.match(/band: wb,/g) || []).length === 3 && /lbWeekPage\(\{ band: wb,/.test(SRC) && /lbDailyPage\(\{ band: wb,/.test(SRC) && /lbEndPage\(\{ band: wb,/.test(SRC));
const W0 = IX.indexOf("// NBSUBLV_WIRE_START"), W1 = IX.indexOf("// NBSUBLV_WIRE_END\n");
ok("one NBSUBLV_WIRE block, right after NBTYPE_WIRE", W0 === IX.indexOf("// NBTYPE_WIRE_END\n") + "// NBTYPE_WIRE_END\n".length && W1 > W0 && IX.split("NBSUBLV_WIRE_START").length === 2);
const WIRE = IX.slice(W0, W1), WC = code(WIRE);
ok("the wire's one write: notebookSettings/<kid>/subjectLevels/writing, set or remove, db && !_dryRun() only", (WC.match(/db\.ref\(/g) || []).length === 1 && /db\.ref\("notebookSettings\/"\+kid\+"\/subjectLevels\/writing"\)/.test(WC) && /db&&!_dryRun\(\)/.test(WC) && !/\.update\(/.test(WC));
ok("the setter and the card are Mom only; no dialogs", /function nbSetSubLv\(kid,subj,v\)\{ if\(!momHere\(\)/.test(WIRE) && /function nbSubLvCardHtml\(kid\)\{\n  if\(!momHere\(\)\) return "";/.test(WIRE) && !/alert\(|confirm\(|prompt\(/.test(WC));
ok("the context passes ctx.subjectLevels, guarded", IX.split('subjectLevels:((typeof nbSubLvOf==="function")?nbSubLvOf(kid):null), extraPages:').length === 2);
ok("the card sits on the Customize card right under Notebook:", IX.indexOf('nbTypeRowHtml(kid):"")+   // 📓 NBTYPE_WIRE: Notebook (a child with none of their own)\n    ((typeof nbSubLvCardHtml==="function")?nbSubLvCardHtml(kid):"")+') > 0);
ok("not in Same as another kid's copy (it copies only the fields it lists)", !/subjectLevels/.test(IX.slice(IX.indexOf("// NB_CUSTOM_COPY_START"), IX.indexOf("// NB_CUSTOM_COPY_END"))));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── the baseline: the tree with NBSUBLV taken back out ───────────────────────────────────────────
let BASE = SRC.slice(0, B0) + SRC.slice(B1 + "  // NBSUBLV_END\n".length);
BASE = BASE.split("\n").filter((l) => !/📏 NBSUBLV/.test(l)).join("\n").split("band: wb,").join("band: band,").replace(", subjects: SB_SUBJECTS, writeBands: SB_WRITE_BANDS, subjectLevels: sbLevels }", " }");
ok("the baseline holds nothing of NBSUBLV", !/NBSUBLV|sbWriteBand|sbLevels|SB_SUBJECTS|subjectLevels/.test(BASE));
const load = (s, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const TYPES = { zara: "g4", ben: "lib12", sam: "lib78" };
const NB = load(SRC, TYPES), OLD = load(BASE, TYPES), L = NB.ladders;
const TR = L.track("reading", JSON.parse(rd("ladders/read_and_answer.json"))), TN = L.track("number", JSON.parse(rd("ladders/number_thinking.json")));
const lad = (kind, st) => { st = Object.assign({ on: true, lv: null, opt: false, cur: null, days: null, wf: null }, st || {}); return Object.assign({}, st, { ready: true, next: L.next(kind === "reading" ? TR : TN, st, 16, L.perWeek[kind]) }); };
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "🔬 Science — Plants", "📓 Closing Notebook"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":15 AM", mom: i === 2 ? "required" : "" }))));
const ctxFor = (kid, name, grade, extra) => Object.assign({ nbKidName: kid, kidName: name, grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {} }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.dailyGramsCursor, o.wordCursor, o.warnings]) : "null");
const LADS = { ladders: { reading: lad("reading", { lv: "g2" }), number: lad("number", { lv: "g2" }) } };

// ── (b) nothing saved = as before ───────────────────────────────────────────────────────────
console.log("(b) nothing saved: every notebook as before");
const KIDS = Object.keys(NB.GENERATORS).concat(["zed", "zara", "ben", "sam"]);
for (const kid of KIDS) for (const tab of [false, true]) for (const [nm, sv] of [["none", undefined], ["null", null], ["empty", {}], ["bad", { writing: "9-9" }], ["number", { writing: 3 }]]) {
  if (nm !== "none" && nm !== "bad" && tab) continue;
  const c = () => ctxFor(kid, "", kid === "sam" ? "7th Grade" : "2nd Grade", Object.assign({ nbPageTags: tab, subjectLevels: sv }, LADS));
  let a, b; try { a = both(NB.generate(kid, c())); } catch (e) { a = "THROW " + e.message; } try { b = both(OLD.generate(kid, c())); } catch (e) { b = "THROW " + e.message; }
  ok(kid + " (" + nm + (tab ? ", tablet" : ", paper") + "): byte for byte", a === b && !/^THROW/.test(a), [a.slice(0, 80), b.slice(0, 80)]);
}
ok("a writing pick changes nothing for a notebook that isn't a library one", ["lucy", "ellis", "lincoln", "zed", "zara"].every((kid) => both(NB.generate(kid, ctxFor(kid, "", "2nd Grade", { subjectLevels: { writing: "7-8" } }))) === both(OLD.generate(kid, ctxFor(kid, "", "2nd Grade", {}))) ));
ok("the notebook's own band picked = as before", both(NB.generate("ben", ctxFor("ben", "Ben", "2nd Grade", { subjectLevels: { writing: "1-2" } }))) === both(OLD.generate("ben", ctxFor("ben", "Ben", "2nd Grade", {}))));

// ── (c) a writing pick ──────────────────────────────────────────────────────────────────────
console.log("(c) a writing pick");
const labels = (h) => (String(h).match(/<div class="page-label">[^<]*<\/div>/g) || []);
const dayPg = (h, d) => (String(h).split(d + " — Daily page</div>")[1] || "").split('<div class="page-label">')[0];
for (const [kid, name, grade, pick, wasYoung] of [["ben", "Ben", "2nd Grade", "3-4", true], ["sam", "Sam", "7th Grade", "1-2", false], ["sam", "Sam", "7th Grade", "5-6", false]]) {
  const was = NB.generate(kid, ctxFor(kid, name, grade, LADS)), now = NB.generate(kid, ctxFor(kid, name, grade, Object.assign({ subjectLevels: { writing: pick } }, LADS)));
  const tag = name + " → " + pick + ": ";
  ok(tag + "the same pages in the same order", J(labels(was.student)) === J(labels(now.student)) && labels(now.student).length > 6);
  ok(tag + "the ladders' places and Daily Grams the same", J([was.readingCursor, was.numberLadderCursor, was.dailyGramsCursor]) === J([now.readingCursor, now.numberLadderCursor, now.dailyGramsCursor]));
  const LV = { "1-2": 34, "3-4": 28, "5-6": 25, "7-8": 24 }, mine = kid === "ben" ? "1-2" : "7-8";
  const dw = dayPg(was.student, "Monday"), dn = dayPg(now.student, "Monday");
  ok(tag + "the daily page's lines are " + LV[pick] + "px (were " + LV[mine] + "px)", dn.indexOf("height:" + LV[pick] + "px;") >= 0 && dw.indexOf("height:" + LV[mine] + "px;") >= 0 && (LV[pick] === LV[mine] || dn.indexOf("height:" + LV[mine] + "px;") < 0));
  const young = pick === "1-2";
  ok(tag + (young ? "the youngest parts (faces, stars, a box to draw in)" : "the older parts (goal, energy, closing the day)"),
    young ? (/Today I feel/.test(dn) && /Color the stars/.test(dn) && /Draw it here/.test(dn) && !/My goal for today/.test(dn)) : (/My goal for today/.test(dn) && /Closing the day/.test(dn) && !/Today I feel/.test(dn)));
  ok(tag + "was " + (wasYoung ? "young" : "older") + " before", wasYoung ? /Today I feel/.test(dw) : /My goal for today/.test(dw));
  ok(tag + "the week and end-of-week pages follow it too", young ? (/My jobs this week/.test(now.student) && /Draw your favorite part of the week/.test(now.student)) : (/What’s on the board/.test(now.student) && /Something I’m proud of/.test(now.student)));
  const strip = (h) => String(h).split('<div class="page-label">').filter((p) => !/^(Monday|Tuesday|Wednesday|Thursday|Friday) — Daily page|^My week|^End of week/.test(p)).join("|");
  ok(tag + "every other page is byte for byte the same", strip(was.student) === strip(now.student));
  ok(tag + "the parent guide names the three levels", now.parent.indexOf("📏") >= 0 && /Levels: ✏️ Writing [^<]*grade \(your pick\) · 📖 Reading 2nd grade · 🔢 Math 2nd grade \(Notebook tab ▸ Levels by subject\)/.test(now.parent) && was.parent.indexOf("Levels:") < 0, (now.parent.match(/Levels:[^<]*/) || [])[0]);
}

// ── (d) the levels list ─────────────────────────────────────────────────────────────────────
console.log("(d) the levels list");
const SL = NB.pageLibrary.subjectLevels;
ok("the public pieces: subjects, writing bands, subjectLevels", J(NB.pageLibrary.subjects.map((s) => s.key)) === J(["writing", "reading", "math"]) && J(NB.pageLibrary.writeBands) === J(["1-2", "3-4", "5-6", "7-8"]) && typeof SL === "function");
const r0 = SL({ grade: "2nd Grade" }, "1-2");
ok("nothing saved: writing follows the notebook, both ladders off", J(r0.map((r) => [r.key, r.word, r.from])) === J([["writing", "1st–2nd grade", "notebook"], ["reading", "off", "off"], ["math", "off", "off"]]));
const r1 = SL({ grade: "2nd Grade", subjectLevels: { writing: "3-4" }, ladders: { reading: { on: true, lv: "g1", lvFrom: "saved" }, number: { on: true, lv: "g3", lvFrom: "stage" } } }, "1-2");
ok("Mom's pick, a level set on the Ladders card, math from the Math Fluency Path", J(r1.map((r) => [r.key, r.word, r.from])) === J([["writing", "3rd–4th grade", "mom"], ["reading", "1st grade", "ladder"], ["math", "3rd grade", "unit"]]));
const r2 = SL({ grade: "7th Grade", ladders: { reading: { on: true, lv: "g78", lvFrom: "grade" }, number: { on: true, lv: null } } }, "7-8");
ok("a ladder on with the grade's level; a ladder on with nothing saved → the grade's level", J(r2.slice(1).map((r) => [r.word, r.from])) === J([["7th–8th grade", "grade"], ["7th grade", "grade"]]));
ok("a ladder on with no level and no grade → no level yet", SL({ ladders: { number: { on: true } } }, "1-2")[2].word === "no level yet");
ok("writing: a band it can't use is the notebook's", SL({ subjectLevels: { writing: "k" } }, "7-8")[0].from === "notebook" && SL({ subjectLevels: "3-4" }, "7-8")[0].from === "notebook");

// ── (e) the wire, run ───────────────────────────────────────────────────────────────────────
console.log("(e) the wire");
function sandbox(o) {
  const writes = [], st = { notebookSettings: o.ns || {}, mom: o.mom !== false, dry: !!o.dry, tab: "notebook", painted: 0 };
  const db = { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]), update: () => writes.push(["update", p]) }) };
  const win = { HoweNotebooks: NB };
  const f = new Function("window", "db", "notebookSettings", "momHere", "_dryRun", "HA_LS", "tab", "renderNotebook", "document", "nbTypeOf", "nbLevelCtx", "nbLadderCtx", "esc",
    WIRE + "\nreturn {nbSubLvOf, nbSetSubLv, nbSubLvCardHtml, nbLibBandOf};");
  const api = f(win, db, st.notebookSettings, () => st.mom, () => st.dry, { setItem() {} }, "notebook", () => { st.painted++; }, { getElementById: () => ({}) },
    (k) => TYPES[k] || "", () => ({ grade: "2nd Grade" }), () => o.lads || null, (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"));
  return Object.assign(api, { writes, st });
}
{
  const S = sandbox({});
  ok("a library child's band: ben → 1-2, sam → 7-8; others none", S.nbLibBandOf("ben") === "1-2" && S.nbLibBandOf("sam") === "7-8" && S.nbLibBandOf("zara") === "" && S.nbLibBandOf("lucy") === "");
  const h = S.nbSubLvCardHtml("ben");
  ok("the card for a library child: Writing select (follows the notebook + four bands), Reading and Math named", /id="nbsublv-row"/.test(h) && (h.match(/<option /g) || []).length === 5 && /follows the notebook \(1st–2nd\)/.test(h) && /📖 Reading/.test(h) && /🔢 Math/.test(h) && /switch it on on the Ladders card/.test(h));
  ok("no card for a child on another notebook", S.nbSubLvCardHtml("zara") === "" && S.nbSubLvCardHtml("lucy") === "" && S.nbSubLvCardHtml("zed") === "");
  ok("no card when Mom isn't here", sandbox({ mom: false }).nbSubLvCardHtml("ben") === "");
  S.nbSetSubLv("ben", "writing", "3-4");
  ok("a pick writes ONE field: notebookSettings/ben/subjectLevels/writing = 3-4, and repaints", J(S.writes) === J([["set", "notebookSettings/ben/subjectLevels/writing", "3-4"]]) && S.st.notebookSettings.ben.subjectLevels.writing === "3-4" && S.st.painted === 1);
  ok("…and the context then carries it; the select shows it", J(S.nbSubLvOf("ben")) === J({ writing: "3-4" }) && /<option value="3-4" selected>/.test(S.nbSubLvCardHtml("ben")));
  S.nbSetSubLv("ben", "writing", "");
  ok("follows the notebook removes the field (and the empty node here)", J(S.writes[1]) === J(["remove", "notebookSettings/ben/subjectLevels/writing"]) && !("subjectLevels" in S.st.notebookSettings.ben) && S.nbSubLvOf("ben") === null);
  const n = S.writes.length; S.nbSetSubLv("ben", "writing", "9-9"); S.nbSetSubLv("ben", "reading", "g3"); S.nbSetSubLv("ben", "writing", "k");
  ok("a band it can't use, or another subject, writes nothing", S.writes.length === n);
  const M = sandbox({ mom: false }); M.nbSetSubLv("ben", "writing", "3-4");
  ok("not Mom: nothing written", M.writes.length === 0 && !M.st.notebookSettings.ben);
  const D = sandbox({ dry: true }); D.nbSetSubLv("ben", "writing", "3-4");
  ok("?dryrun=1: kept on this screen, nothing sent", D.writes.length === 0 && D.st.notebookSettings.ben.subjectLevels.writing === "3-4");
  const L2 = sandbox({ lads: { reading: { on: true, lv: "g2", lvFrom: "saved" }, number: { on: true, lv: "g3", lvFrom: "stage" } } }).nbSubLvCardHtml("ben");
  ok("ladders on: their levels and where they come from", /<b>2nd grade<\/b> · <span[^>]*>set on the Ladders card/.test(L2) && /<b>3rd grade<\/b> · <span[^>]*>from the 🧮 Math Fluency Path/.test(L2));
  ok("a saved value it can't use is not passed on", sandbox({ ns: { ben: { subjectLevels: { writing: "big" } } } }).nbSubLvOf("ben") === null);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

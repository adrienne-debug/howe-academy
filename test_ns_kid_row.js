// 🧮 NSROW — number skills on the kid's row (slice 3 step 2 of PLAN_number_sense_2026-11-25.md; her "Yes, start it",
// 2026-11-30). On Units ▸ 🧮 Math Fluency Path, a kid who is on the path gets ONE read-only line: a chip per number skill
// (NSSOURCE's strands) the kid has cards for in the drills, and where it stands (learning · practising · ✓ passed off).
// Made-up kids and a made-up copy of the path only.
//  · the line's words for kids with no cards / one skill / several / all passed off; parked and off-path cards left out;
//  · Mom (momHere) and Dad's own link (_kioskD) see the same line; nobody else does;
//  · writes nothing: no db call, the unit and the drills come back unchanged;
//  · the kid rows: baseline = this function minus the one hook line. Every other unit, the path for a non-grown-up, and
//    kids with no number cards are byte for byte the baseline; on the path, the baseline + this line and nothing else;
//  · NSSOURCE stays right after UNIT_STAGES_END; no kid or family name; no 🔀.
//   run: node test_ns_kid_row.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = require("./test_src.js")();
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const blk = (s, n) => { const a = s.indexOf("// " + n + "_START"), b = s.indexOf("// " + n + "_END\n"); if (a < 0 || b < a) throw new Error("missing " + n); return s.slice(a, b + ("// " + n + "_END\n").length); };

console.log("── wiring ──");
const nsBlk = blk(src, "NSSOURCE"), rowBlk = blk(src, "NSROW"), ncBlk = blk(src, "NUMCHECKBTN");
// the Shapes Path's stage list: NSSOURCE's shapes area reads it, and since 2026-12-01 the row asks the shapes area too
const spBlk = src.slice(src.indexOf("const SP_STAGES="), src.indexOf("function _spDecks("));
ok("NSSOURCE is still directly after UNIT_STAGES_END", src.indexOf("// UNIT_STAGES_END\n// NSSOURCE_START") > 0);
ok("one NSROW block, its own markers, right after NUMCHECKBTN_END (apart from the number-check buttons)",
  src.split("// NSROW_START").length === 2 && src.indexOf("// NUMCHECKBTN_END\n// NSROW_START") > 0);
const fA = src.indexOf("function _unitStageRowsHtml("), fB = src.indexOf("\n}\n", fA) + 3, fnSrc = src.slice(fA, fB)
  .replace(/^[^\n]*mfpNum100RowHtml[^\n]*\n/m, "");   // MFP_NUM100 (2026-11-30) puts its own row line right after this hook — cut out before the check looks
const HOOK = '      if(typeof nsRowSkillsHtml==="function") h+=nsRowSkillsHtml(u,k,esc);   // 🧮 NSROW: which number skills, read-only ("" off the path)\n';
ok("the hook is ONE line, in the on-a-stage branch of the kid row, after the check-up button",
  // (2026-11-30, hub bundle 2: the Numbers 21–100 pack's own one line, MFP_NUM100, now sits right under it — cut it out before looking)
  // (2026-12-01: the Quick Look pack's one line, MFP_QUICKLOOK, sits under that — cut it out too)
  // (2026-12-02: the Tens and ones pack's one line, MFP_TENSONES, sits under it too — cut it out as well)
  fnSrc.split(HOOK).length === 2 && fnSrc.replace(/      if\(typeof mfpNum100RowHtml==="function"\)[^\n]*\n/, "").replace(/      if\(typeof mfpQlRowHtml==="function"\)[^\n]*\n/, "").replace(/      if\(typeof mfpToRowHtml==="function"\)[^\n]*\n/, "").indexOf('h+=ckStartHtml(u,k,ks);   // 🩺 CKSTART: start a check-up any time\n' + HOOK + "    } else if(typeof uaLocked") > 0);
ok("nsRowSkillsHtml is named only in its block and the hook", src.split("nsRowSkillsHtml").length - 1 === 3, src.split("nsRowSkillsHtml").length - 1);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the block", !NAMES.test(rowBlk), (rowBlk.match(NAMES) || [])[0]);
ok("no Firebase in the block (display only)", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(|\.push\(/.test(rowBlk));
ok("no 🔀 in the block", rowBlk.indexOf("\u{1F500}") < 0);
ok("the words on screen don't guess a pronoun for the child", !/'[^']*\b(he|him|his|she|her)\b[^']*'/i.test(rowBlk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n")));

// ── a made-up copy of the path (same deck keys and family names as the starter, a few cards each) ──
const card = (name, family, stage, order) => ({ name, family, stage, order });
const MFP = {
  id: "math_fluency_path", starter: "math_fluency_path", title: "Math Fluency Path",
  stages: [{ n: 1, label: "Numbers 1–10" }, { n: 2, label: "Numbers 11–20" }, { n: 3, label: "More & less" }],
  decks: [
    { key: "Numbers", cards: [card("3", "1–5", 1, 3), card("4", "1–5", 1, 4), card("7", "6–10", 1, 7), card("14", "11–15", 2, 14)] },
    { key: "Counting", cards: [card("3 dots", "1–5", 1, 3), card("12 dots", "11–15", 2, 12)] },
    // Firebase can hand a list back as an object
    { key: "Number Sense", cards: { a: card("1 more than 6", "One more · to 10", 3, 1), b: card("Bigger: 4 or 9", "Bigger", 3, 2) } }
  ],
  enrolled: { kNone: true, kOne: true, kMany: true, kDone: true, kNoStage: true },
  kidStage: { kNone: { stage: 1 }, kOne: { stage: 1 }, kMany: { stage: 3 }, kDone: { stage: "2" }, kOff: { stage: 1 } }   // kOff: a stage but not enrolled
};
const it = (subject, prompt, status, tier) => ({ subject, prompt, status, tier });
const MASTERY = {
  kNone: [it("Spelling", "cat", "active", "weekly")],                                        // drills, but no number cards
  kOne: [it("Numbers", "3", "introduction", "daily"), it("Numbers", "4", "active", "daily")],   // one skill, still learning
  kMany: {                                                                                     // several skills, object-shaped
    x1: it("Numbers", "3", "active", "graduated"), x2: it("Numbers", "4", "active", "learned"), x3: it("Numbers", "14", "active", "graduated"),
    x4: it("Counting", "3 dots", "active", "weekly"), x5: it("Counting", "12 dots", "parked", "weekly"),
    x6: it("Number Sense", "1 more than 6", "introduction", "daily"), x7: it("Number Sense", "Bigger: 4 or 9", "active", "every_other_day"),
    x8: it("Numbers", "99", "active", "weekly")                                              // not a path card at this stage: ignored
  },
  kDone: [it("Numbers", "3", "active", "graduated"), it("Numbers", "14", "active", "learned"), it("Counting", "12 dots", "active", "graduated")],
  kOff: [it("Numbers", "3", "active", "weekly")], kNoStage: [it("Numbers", "3", "active", "weekly")]
};
const SHAPES = { id: "shapes_path", starter: "shapes_path", title: "Shapes", stages: [{ n: 1, label: "Flat shapes" }], decks: [{ key: "Shapes", cards: [card("circle", "Round", 1, 1)] }],
  enrolled: { kMany: true }, kidStage: { kMany: { stage: 1 } } };

function world(opts) {
  const W = { writes: [] };
  const c = {
    momHere: () => !!opts.mom, _kioskD: () => !!opts.dad, cap: s => s.toUpperCase(), currData: { subjects: {} }, unitStageForm: null, UNIT_BOOK_MAPS: {},
    unitStageStatus: () => ({ on: 3, total: 10, next: { n: 3, label: "More & less" } }), _ustStageDef: (u, n) => ({ label: "Stage " + n }),
    _umbHtml: () => "", unitNextBookHtml: () => "", uaLocked: () => false, uaAttachHtml: () => "",
    unitStudies: JSON.parse(JSON.stringify({ math_fluency_path: MFP, shapes_path: SHAPES })), masteryData: JSON.parse(JSON.stringify(MASTERY)),
    db: { ref: p => { W.writes.push(p); return { set() { W.writes.push("set " + p); }, update() { W.writes.push("update " + p); }, remove() { W.writes.push("remove " + p); } }; } },
    haLazyLoad: () => Promise.resolve(), window: {}
  };
  vm.createContext(c);
  vm.runInContext(spBlk + nsBlk + ncBlk + rowBlk + (opts.fn || fnSrc), c);
  c.W = W; return c;
}
const text = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

console.log("\n── what the line says (Mom) ──");
const M = world({ mom: true }), U = M.unitStudies.math_fluency_path;
const line = k => M.nsRowSkillsHtml(U, k, esc);
const SAYS = {
  kOne: "🧮 Number skills Numerals · learning",
  // NSSOURCE's order: count, howmany, quicklook, numerals, compare, …  ("1 more" = counting words, "Bigger" = compare)
  kMany: "🧮 Number skills Counting words · learning How many · practising Numerals · ✓ passed off Compare · practising",
  kDone: "🧮 Number skills How many · ✓ passed off Numerals · ✓ passed off"
};
for (const k of Object.keys(SAYS)) ok(k + " → \"" + SAYS[k] + "\"", text(line(k)) === SAYS[k], text(line(k)));
ok("a kid on the path with no number cards in the drills → nothing (no empty line)", line("kNone") === "");
ok("a kid not on the path → nothing", line("kNobody") === "");
ok("a stage but not enrolled → nothing", line("kOff") === "");
ok("enrolled but no stage → nothing", line("kNoStage") === "");
ok("a stage saved as text (\"2\") reads as stage 2", text(line("kDone")).indexOf("How many") > 0);
ok("a parked card is left out (kMany's parked 12 dots doesn't stop How many reading practising)", /How many · practising/.test(text(line("kMany"))));
ok("a card that isn't on the path at the kid's stage is left out (Numbers 99)", /Numerals · ✓ passed off/.test(text(line("kMany"))));
ok("the hover gives the counts in plain words", line("kMany").indexOf('title="3 cards in the drills: 0 learning, 0 practising, 3 passed off"') > 0
  && line("kOne").indexOf('title="2 cards in the drills: 1 learning, 1 practising, 0 passed off"') > 0, line("kMany"));
ok("no internal word on screen or in the hover (no \"strand\", no ids)", ["kOne", "kMany", "kDone"].every(k => !/strand|partwhole|howmany|placevalue|_dk/i.test(line(k))));
ok("every other unit → nothing (the Shapes Path row here: no shape cards in the drills)", M.nsRowSkillsHtml(M.unitStudies.shapes_path, "kMany", esc) === "");
ok("a family's copy under another id (added from the starter) still gets the line", (() => {
  const c = world({ mom: true }); const cp = c.unitStudies.math_fluency_path; delete c.unitStudies.math_fluency_path; cp.id = "u_abc"; c.unitStudies.u_abc = cp;
  return text(c.nsRowSkillsHtml(cp, "kOne", esc)) === SAYS.kOne; })());
ok("a family without the unit: nothing, no error", (() => { const c = world({ mom: true }); c.unitStudies = {}; vm.runInContext("unitStudies={}", c);
  try { return c.nsRowSkillsHtml(U, "kOne", esc) === ""; } catch (e) { return false; } })());

console.log("\n── who sees it ──");
const D = world({ dad: true }), N = world({});
ok("Dad's own link sees the same line as Mom", ["kOne", "kMany", "kDone"].every(k => D.nsRowSkillsHtml(D.unitStudies.math_fluency_path, k, esc) === line(k)));
ok("no grown-up here → nothing", ["kOne", "kMany", "kDone"].every(k => N.nsRowSkillsHtml(N.unitStudies.math_fluency_path, k, esc) === ""));

console.log("\n── writes nothing ──");
const before = JSON.stringify([M.unitStudies, M.masteryData]);
["kNone", "kOne", "kMany", "kDone", "kOff", "kNoStage"].forEach(k => { line(k); M._unitStageRowsHtml(U, [k]); });
ok("no db call", M.W.writes.length === 0, M.W.writes);
ok("the unit and the drills come back unchanged", JSON.stringify([M.unitStudies, M.masteryData]) === before);

console.log("\n── the kid rows: everything else unchanged ──");
const baseFn = fnSrc.replace(HOOK, "");
const kids = ["kNone", "kOne", "kMany", "kDone", "kOff", "kNoStage", "kNobody"];
let same = 0, total = 0, mfpOk = true, mfpWhy = "";
for (const who of [{ mom: true }, { dad: true }, {}]) for (const uid of ["math_fluency_path", "shapes_path"]) {
  const a = world(who), b = world(Object.assign({ fn: baseFn }, who));
  const ra = a._unitStageRowsHtml(a.unitStudies[uid], kids), rb = b._unitStageRowsHtml(b.unitStudies[uid], kids);
  if (uid === "math_fluency_path" && (who.mom || who.dad)) {
    let stripped = ra; const extra = ["kOne", "kMany", "kDone"].map(k => a.nsRowSkillsHtml(a.unitStudies[uid], k, esc));
    extra.forEach(x => { stripped = stripped.replace(x, ""); });
    const okHere = extra.every(x => x && ra.indexOf(x) > 0) && stripped === rb && ra.split("🧮 Number skills").length - 1 === 3;
    if (!okHere) { mfpOk = false; mfpWhy = JSON.stringify(who); }
    continue;
  }
  total++; if (ra === rb) same++; else console.log("    differs: " + uid + " " + JSON.stringify(who));
}
ok("every other unit's kid rows, and the path's for a non-grown-up, are byte for byte the baseline (" + same + " of " + total + ")", same === total);
ok("on the path for Mom and for Dad: the baseline + one line under each kid with number cards (3 of 7), nothing else moved", mfpOk, mfpWhy);
ok("the number-check print buttons are still on every row, unchanged", (() => { const a = world({ mom: true }), r = a._unitStageRowsHtml(a.unitStudies.math_fluency_path, kids);
  return r.split("numCheckPrint('").length - 1 === kids.length * 2; })());
ok("the line sits inside the kid's own row, before the number-check buttons", (() => { const a = world({ mom: true }), r = a._unitStageRowsHtml(a.unitStudies.math_fluency_path, ["kMany"]);
  return r.indexOf("🧮 Number skills") > 0 && r.indexOf("🧮 Number skills") < r.indexOf("Five-minute number check"); })());

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

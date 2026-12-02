// 🔷 Shape skills on the kid's row (NSROW, her "Yes, start them", 2026-12-01: "Shapes line on the kid's row: next to Number
// skills, showing which shape skills the kid is learning, practising or has passed off"). On Units ▸ 🔷 Shapes Path, a kid
// who is on the path gets ONE read-only line, made by the same nsRowSkillsHtml as the 🧮 Number skills line.
// Made-up kids and the real Shapes Path card list (SP_STAGES) only.
//  · the line at each Shapes stage (1 Basic · 2 More flat · 3 Solid), in NS_STRANDS order; parked / off-path / not-yet cards out;
//  · nothing for a kid off the path, a family without the unit, a kid viewing; Dad's own link = Mom's;
//  · Math Fluency Path rows byte for byte as before (baseline = the block with only the number label), other units too;
//  · every drill card name on the path has its drill drawing (the drill matches by name); writes nothing.
//   run: node test_shapes_kid_row.js
const vm = require("vm");
const src = require("./test_src.js")();
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const blk = (s, n) => { const a = s.indexOf("// " + n + "_START"), b = s.indexOf("// " + n + "_END\n"); if (a < 0 || b < a) throw new Error("missing " + n); return s.slice(a, b + ("// " + n + "_END\n").length); };
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < i) throw new Error("missing " + a); return src.slice(i, j); };

console.log("── wiring ──");
const nsBlk = blk(src, "NSSOURCE"), rowBlk = blk(src, "NSROW"), ncBlk = blk(src, "NUMCHECKBTN");
const spBlk = cut("const SP_STAGES=", "// SHAPES_PATH_END");   // SP_STAGES + _spDecks: the starter's real card list
const LABEL_LINE = 'const NS_ROW_LABEL={ number:"🧮 Number skills", shapes:"🔷 Shape skills" };';
ok("the shapes label sits in NSROW's one label table (one function for both areas, not a copy)", rowBlk.indexOf(LABEL_LINE) > 0
  && src.split("function nsRowSkillsHtml(").length === 2 && src.split("NS_ROW_LABEL").length - 1 === rowBlk.split("NS_ROW_LABEL").length - 1);
ok("NSROW block header is 6 lines or fewer", rowBlk.split("\n").findIndex(l => !/^\/\//.test(l)) <= 6);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the block", !NAMES.test(rowBlk), (rowBlk.match(NAMES) || [])[0]);
ok("no Firebase in the block (display only)", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(|\.push\(/.test(rowBlk));
ok("no 🔀 in the block", rowBlk.indexOf("\u{1F500}") < 0);
const fA = src.indexOf("function _unitStageRowsHtml("), fB = src.indexOf("\n}\n", fA) + 3;
const fnSrc = src.slice(fA, fB).replace(/^[^\n]*mfpNum100RowHtml[^\n]*\n/m, "");   // MFP_NUM100's own row line: not this feature
ok("still one hook line in the kid row", fnSrc.split("h+=nsRowSkillsHtml(u,k,esc);").length === 2);
// Baseline = this tree minus the feature: the same block with only the number label (what main had).
const baseRow = rowBlk.replace(LABEL_LINE, 'const NS_ROW_LABEL={ number:"🧮 Number skills" };');
ok("the baseline really differs only by the label table", baseRow !== rowBlk && baseRow.length < rowBlk.length);

// ── the drill matches a kid's cards by name: every path name must be a drill card with a drawing ──
console.log("\n── card names: the unit vs the drill ──");
const dv = {}; vm.createContext(dv);
vm.runInContext(spBlk + cut("function mastShapeVis(", "// SHAPE_SIDES_START") + cut("const MAST_SHAPE_SIDES=", "let mastSides=")
  + ";this.SP=SP_STAGES;this.SS=MAST_SHAPE_SIDES;this.V=mastShapeVis;this.D=_spDecks;", dv);
const pathNames = dv.D()[0].cards.map(c => c.name);
ok("the path's deck is \"Shapes\" (the drill's deck key) with " + pathNames.length + " cards", dv.D()[0].key === "Shapes" && pathNames.length >= 20);
ok("every path card has its own drill drawing (mastShapeVis), none falls back to a letter", pathNames.every(n => dv.V(n, 40) !== n.charAt(0)), pathNames.filter(n => dv.V(n, 40) === n.charAt(0)));
ok("every tap-each-side drill shape (MAST_SHAPE_SIDES) is a path card, same spelling", Object.keys(dv.SS).every(n => pathNames.indexOf(n) >= 0), Object.keys(dv.SS).filter(n => pathNames.indexOf(n) < 0));

// ── made-up family: the real Shapes Path (from the starter's list) + a small Math Fluency Path ──
const card = (name, family, stage, order) => ({ name, family, stage, order });
const MFP = {
  id: "math_fluency_path", starter: "math_fluency_path", title: "Math Fluency Path",
  stages: [{ n: 1, label: "Numbers 1–10" }, { n: 2, label: "Numbers 11–20" }],
  decks: [{ key: "Numbers", cards: [card("3", "1–5", 1, 3), card("4", "1–5", 1, 4), card("14", "11–15", 2, 14)] },
    { key: "Counting", cards: [card("3 dots", "1–5", 1, 3)] }],
  enrolled: { Sam: true, Pip: true }, kidStage: { Sam: { stage: 2 }, Pip: { stage: 1 } }
};
const SP = {
  id: "shapes_path", starter: "shapes_path", title: "Shapes Path", emoji: "\u{1F537}",
  stages: dv.SP.map(st => ({ n: st.n, label: st.label, weeklyFrom: 0 })), decks: JSON.parse(JSON.stringify(dv.D())),
  enrolled: { Ava: true, Ben: true, Cy: true, Dot: true, Eli: true, Sam: true, Fay: true, Pip: true },
  kidStage: { Ava: { stage: 1 }, Ben: { stage: 1 }, Cy: { stage: "2" }, Dot: { stage: 3 }, Eli: { stage: 3 }, Sam: { stage: 1 }, Fay: { stage: 2 }, Gus: { stage: 1 } }
};
const OTHER = { id: "letters_path", starter: "letters_path", title: "Letters", stages: [{ n: 1, label: "Big letters" }],
  decks: [{ key: "Letters", cards: [card("A", "A–E", 1, 1)] }], enrolled: { Ava: true, Sam: true }, kidStage: { Ava: { stage: 1 }, Sam: { stage: 1 } } };
const it = (subject, prompt, status, tier) => ({ subject, prompt, status, tier });
const G = (p) => it("Shapes", p, "active", "graduated"), L = (p) => it("Shapes", p, "active", "learned");
const MASTERY = {
  // Stage 1: one skill, still learning (+ a stage-2 card the kid isn't on yet, + the family's own off-path shape)
  Ava: [it("Shapes", "Circle", "introduction", "daily"), it("Shapes", "Square", "active", "daily"), it("Shapes", "Hexagon", "active", "weekly"),
    it("Shapes", "Rhombus", "active", "weekly"), it("Letters", "A", "active", "weekly")],
  // Stage 1, all four passed off
  Ben: [G("Circle"), L("Square"), G("Triangle"), G("Rectangle")],
  // Stage 2 (saved as text): flat practising, count-the-sides learning; object-shaped like Firebase
  Cy: { a: G("Circle"), b: G("Square"), c: it("Shapes", "Hexagon", "active", "weekly"), d: it("Shapes", "Heptagon", "introduction", "daily"), e: it("Shapes", "Nonagon", "active", "daily") },
  // Stage 3: flat passed off, sides practising, solid learning; a parked solid card left out
  Dot: [G("Circle"), L("Hexagon"), G("Octagon"), it("Shapes", "Decagon", "active", "every_other_day"), G("Heptagon"),
    it("Shapes", "Cube", "introduction", "daily"), it("Shapes", "Sphere", "parked", "weekly")],
  // Stage 3: the only solid card is parked → no solid chip; lowercase name is not the drill's card
  Eli: [it("Shapes", "Pyramid", "parked", "weekly"), it("Shapes", "circle", "active", "weekly"), G("Square")],
  // On both paths: numbers stay on the number row, shapes on the shapes row
  Sam: [it("Numbers", "3", "active", "graduated"), it("Numbers", "14", "introduction", "daily"), it("Counting", "3 dots", "active", "weekly"),
    it("Shapes", "Triangle", "active", "weekly")],
  Fay: [it("Spelling", "cat", "active", "weekly")],             // on the path, no shape cards in the drills
  Gus: [G("Circle")],                                             // a stage but not enrolled
  Hal: [G("Circle")],                                             // not on the path at all
  Pip: [it("Numbers", "4", "active", "weekly")]                   // number kid, enrolled on shapes with no stage
};

function world(opts) {
  const W = { writes: [] };
  const c = {
    momHere: () => !!opts.mom, _kioskD: () => !!opts.dad, cap: s => s.toUpperCase(), currData: { subjects: {} }, unitStageForm: null, UNIT_BOOK_MAPS: {},
    unitStageStatus: () => ({ on: 3, total: 10, next: { n: 2, label: "More flat shapes" } }), _ustStageDef: (u, n) => ({ label: "Stage " + n }),
    _umbHtml: () => "", unitNextBookHtml: () => "", uaLocked: () => false, uaAttachHtml: () => "",
    unitStudies: JSON.parse(JSON.stringify(opts.units || { math_fluency_path: MFP, shapes_path: SP, letters_path: OTHER })),
    masteryData: JSON.parse(JSON.stringify(MASTERY)),
    db: { ref: p => { W.writes.push(p); return { set() { W.writes.push("set " + p); }, update() { W.writes.push("update " + p); }, remove() { W.writes.push("remove " + p); } }; } },
    haLazyLoad: () => Promise.resolve(), window: {}
  };
  vm.createContext(c);
  vm.runInContext(spBlk + nsBlk + ncBlk + (opts.base ? baseRow : rowBlk) + fnSrc, c);
  c.W = W; return c;
}
const text = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

console.log("\n── what the line says (Mom), stage by stage ──");
const M = world({ mom: true }), S = M.unitStudies.shapes_path;
const line = k => M.nsRowSkillsHtml(S, k, esc);
const SAYS = {
  Ava: "🔷 Shape skills Flat shapes · learning",                                                  // stage 1
  Ben: "🔷 Shape skills Flat shapes · ✓ passed off",                                              // stage 1, all done
  Cy: "🔷 Shape skills Flat shapes · practising Count the sides · learning",                       // stage 2
  Dot: "🔷 Shape skills Flat shapes · ✓ passed off Count the sides · practising Solid shapes · learning",   // stage 3
  Eli: "🔷 Shape skills Flat shapes · ✓ passed off",                                              // stage 3, solid parked
  Sam: "🔷 Shape skills Flat shapes · practising"
};
for (const k of Object.keys(SAYS)) ok(k + " → \"" + SAYS[k] + "\"", text(line(k)) === SAYS[k], text(line(k)));
ok("same colours as the number line: learning amber, practising blue, passed off green",
  line("Dot").indexOf("background:#f0fdf4;color:#15803d") > 0 && line("Dot").indexOf("background:#eff6ff;color:#1e40af") > 0 && line("Dot").indexOf("background:#fffbeb;color:#92400e") > 0);
ok("the hover gives the counts in plain words", line("Cy").indexOf('title="3 cards in the drills: 0 learning, 1 practising, 2 passed off"') > 0
  && line("Cy").indexOf('title="2 cards in the drills: 1 learning, 1 practising, 0 passed off"') > 0, line("Cy"));
ok("a card from a later stage than the kid's is left out (stage-1 kid's Hexagon)", line("Ava").indexOf('title="2 cards in the drills: 1 learning, 1 practising, 0 passed off"') > 0, line("Ava"));
ok("the family's own shape that isn't on the path (Rhombus) and a lowercase \"circle\" are left out",
  line("Eli").indexOf('title="1 card in the drills: 0 learning, 0 practising, 1 passed off"') > 0, line("Eli"));
ok("a parked card is left out; a skill with only parked cards gets no chip", text(line("Dot")).indexOf("Solid shapes · learning") > 0 && text(line("Eli")).indexOf("Solid") < 0);
ok("no internal word on screen or in the hover (no strand keys, no ids)", Object.keys(SAYS).every(k => !/strand|\bflat\b|\bsides\b|\bsolid\b|_dk|shapes_path/.test(line(k).replace(/Flat shapes|Count the sides|Solid shapes/g, ""))));
ok("the words on screen don't guess a pronoun for the child", Object.keys(SAYS).every(k => !/\b(he|him|his|she|her)\b/i.test(text(line(k)))));

console.log("\n── nothing where it doesn't belong ──");
ok("on the path with no shape cards in the drills → nothing", line("Fay") === "");
ok("a stage but not enrolled → nothing", line("Gus") === "");
ok("enrolled but no stage → nothing", line("Pip") === "");
ok("not on the path → nothing", line("Hal") === "" && line("Nobody") === "");
ok("a family without the unit → nothing, no error", (() => { const c = world({ mom: true, units: { math_fluency_path: MFP } });
  try { return c.nsRowSkillsHtml(SP, "Dot", esc) === "" && c._unitStageRowsHtml(c.unitStudies.math_fluency_path, ["Sam"]).indexOf("Shape skills") < 0; } catch (e) { return false; } })());
ok("a family's copy under another id (added from the starter) still gets the line", (() => {
  const u2 = Object.assign({}, SP, { id: "u_xyz" }); const c = world({ mom: true, units: { math_fluency_path: MFP, u_xyz: u2 } });
  return text(c.nsRowSkillsHtml(c.unitStudies.u_xyz, "Dot", esc)) === SAYS.Dot; })());
ok("numbers stay on the number row and shapes on the shapes row (a kid on both)",
  text(M.nsRowSkillsHtml(M.unitStudies.math_fluency_path, "Sam", esc)).indexOf("🧮 Number skills") === 0 && line("Sam").indexOf("Number") < 0
  && M.nsRowSkillsHtml(M.unitStudies.math_fluency_path, "Sam", esc).indexOf("Shape") < 0);
ok("another unit → nothing", M.nsRowSkillsHtml(M.unitStudies.letters_path, "Ava", esc) === "");

console.log("\n── who sees it ──");
const D = world({ dad: true }), N = world({});
ok("Dad's own link sees the same line as Mom", Object.keys(SAYS).every(k => D.nsRowSkillsHtml(D.unitStudies.shapes_path, k, esc) === line(k)));
ok("no grown-up here (a kid viewing) → nothing", Object.keys(SAYS).every(k => N.nsRowSkillsHtml(N.unitStudies.shapes_path, k, esc) === ""));

console.log("\n── writes nothing ──");
const kids = ["Ava", "Ben", "Cy", "Dot", "Eli", "Sam", "Fay", "Gus", "Hal", "Pip"];
const before = JSON.stringify([M.unitStudies, M.masteryData]);
kids.forEach(k => { line(k); ["shapes_path", "math_fluency_path", "letters_path"].forEach(u => M._unitStageRowsHtml(M.unitStudies[u], [k])); });
ok("no db call", M.W.writes.length === 0, M.W.writes);
ok("the units and the drills come back unchanged", JSON.stringify([M.unitStudies, M.masteryData]) === before);

console.log("\n── the kid rows against the baseline (this tree minus the shapes label) ──");
let same = 0, total = 0, spOk = true, spWhy = "";
for (const who of [{ mom: true }, { dad: true }, {}]) for (const uid of ["math_fluency_path", "letters_path", "shapes_path"]) {
  const a = world(who), b = world(Object.assign({ base: true }, who));
  const ra = a._unitStageRowsHtml(a.unitStudies[uid], kids), rb = b._unitStageRowsHtml(b.unitStudies[uid], kids);
  if (uid === "shapes_path" && (who.mom || who.dad)) {
    const withLine = Object.keys(SAYS), extra = withLine.map(k => a.nsRowSkillsHtml(a.unitStudies[uid], k, esc));
    let stripped = ra; extra.forEach(x => { stripped = stripped.replace(x, ""); });
    if (!(extra.every(x => x && ra.indexOf(x) > 0) && stripped === rb && ra.split("🔷 Shape skills").length - 1 === withLine.length)) { spOk = false; spWhy = JSON.stringify(who); }
    continue;
  }
  total++; if (ra === rb) same++; else console.log("    differs: " + uid + " " + JSON.stringify(who));
}
ok("Math Fluency Path rows (number line included), another unit's rows, and the Shapes Path for a kid viewing: byte for byte the baseline (" + same + " of " + total + ")", same === total);
ok("Shapes Path for Mom and for Dad: the baseline + one line under each kid with shape cards (6 of 10), nothing else moved", spOk, spWhy);
ok("the line sits inside the kid's own row", (() => { const a = world({ mom: true }), r = a._unitStageRowsHtml(a.unitStudies.shapes_path, ["Dot"]);
  return r.indexOf("🔷 Shape skills") > r.indexOf("DOT"); })());
ok("the Math Fluency Path's number line is byte for byte the baseline's for every kid", (() => { const a = world({ mom: true }), b = world({ mom: true, base: true });
  return kids.every(k => a.nsRowSkillsHtml(a.unitStudies.math_fluency_path, k, esc) === b.nsRowSkillsHtml(b.unitStudies.math_fluency_path, k, esc))
    && a.nsRowSkillsHtml(a.unitStudies.math_fluency_path, "Sam", esc).length > 0; })());
ok("the baseline gives no shapes line at all (so the shapes line is the whole difference)", (() => { const b = world({ mom: true, base: true });
  return kids.every(k => b.nsRowSkillsHtml(b.unitStudies.shapes_path, k, esc) === ""); })());

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

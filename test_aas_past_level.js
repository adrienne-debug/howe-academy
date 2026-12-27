// 📘 AASPAST — a finished level's cards stay open in the next book (getting ready for Level 5, 2026-12-27).
// A card's ch is its lesson in ITS book. When the next level is a NEW subject with plain lesson numbers, the gate used to read
// Level 4's Lesson 31 against Level 5's Lesson 1 and shut every Level 4 card the kid hadn't started. Runs the real gate
// (mastBankEligible / mastGateChapter / aasPastNames) over a made-up kid and a made-up unit — no real card, no real family.
// Also: the notebook's Spelling page never prints "Lesson 0" for the days before a new book's Lesson 1.
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
function slice(name) { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name);
  let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } }
const FNS = ["mastGateChapter", "mastBankEligible", "lidStamped", "lidDoneSet", "lidDoneIdx", "lidsFor", "_unbStem", "_aasBookLevel", "aasPastNames"].map(slice).join("\n");
const a = src.indexOf("// AASPAST_START"), b = src.indexOf("// AASPAST_END");
ok("AASPAST block is in place, inside the gate block", a > src.indexOf("// ── RS4K_GATE_START") && b > a && b < src.indexOf("// ── RS4K_GATE_END"));
ok("AASPAST writes nothing", !/db\.|\.set\(|\.update\(|HA_LS/.test(src.slice(a, b)));

const names = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
let idn = 0;
const book = (display, seq) => ({ display, lessonSeq: seq, lessonIds: seq.map(() => "X" + (idn++)), doneImportedAt: "2026-10-01" });
// four Level 4 cards (Lessons 2, 20, 31, 35) and two Level 5 cards (Lessons 1, 9)
const CARDS = [[4, 2, "a4"], [4, 20, "b4"], [4, 31, "c4"], [4, 35, "d4"], [5, 1, "a5"], [5, 9, "b5"]];
function world(o) {
  const bk = book(o.display, o.seq), G = {
    masteryData: { wren_settings: { cat_gate: { Phonograms: { subject: o.sk } } }, wren_custom_items: CARDS.map(c => ({ cat: "Phonograms", name: c[2], ch: o.multi ? c[0] * 100 + c[1] : c[1] })) },
    currData: { subjects: { wren: { [o.sk]: bk } }, done: { wren: { [o.sk]: Object.fromEntries(bk.lessonIds.slice(0, o.done || 0).map(i => [i, { src: "check" }])) } } },
    unitStudies: { u1: { id: "u1", cardLessons: o.cardLessons !== false, kidStage: { wren: { stage: o.stage, subject: o.linked || o.sk } },
      decks: [{ key: "Phonograms", cards: CARDS.map((c, i) => ({ stage: c[0], lesson: c[1], name: c[2], order: i + 1 })) }] } } };
  return new Function("G", `const masteryData=G.masteryData,currData=G.currData,unitStudies=G.unitStudies;
    function mastFullBank(){ return {Phonograms:masteryData.wren_custom_items.map(c=>c.name)}; }
    ${FNS}
    return { open:()=>mastBankEligible("wren","Phonograms").join(), level:(sk)=>_aasBookLevel("wren",sk) };`)(G);
}
const LES = n => names(n, i => "Lesson " + i);

console.log("── a new book for the new level ──");
ok("AAS 5, Lesson 1: every Level 4 card is open, plus Level 5 Lesson 1", world({ sk: "aas_5", display: "AAS 5", seq: LES(28), stage: 5 }).open() === "a4,b4,c4,d4,a5", world({ sk: "aas_5", display: "AAS 5", seq: LES(28), stage: 5 }).open());
ok("AAS 5, Lesson 9 (8 done): Level 5 opens by lesson as before", world({ sk: "aas_5", display: "AAS 5", seq: LES(28), stage: 5, done: 8 }).open() === "a4,b4,c4,d4,a5,b5");
ok("the subject's key can say the level when its name doesn't", world({ sk: "all_about_spelling_5", display: "Spelling", seq: LES(28), stage: 5 }).open() === "a4,b4,c4,d4,a5");
ok("lessons that say the level (L5-1 …) work as they did", world({ sk: "sp", display: "Spelling", seq: names(28, i => "L5-" + i), stage: 5, multi: true }).open() === "a4,b4,c4,d4,a5");

console.log("\n── everything else keeps the old rule ──");
ok("still in Level 4 at Lesson 20: later Level 4 cards stay shut", world({ sk: "aas_4", display: "AAS 4", seq: LES(38), stage: 4, done: 19 }).open() === "a4,b4,a5,b5");
ok("moved up early but still on the Level 4 book: nothing opens early", world({ sk: "aas_4", display: "AAS 4", seq: LES(38), stage: 5, done: 19 }).open() === "a4,b4,a5,b5");
ok("one book over several levels (L4-1 … L5-28): by its own lesson", world({ sk: "aas", display: "AAS", seq: names(38, i => "L4-" + i).concat(names(28, i => "L5-" + i)), stage: 5, multi: true, done: 19 }).open() === "a4,b4");
ok("a book whose name has no number: the old rule", world({ sk: "spelling", display: "Spelling", seq: LES(28), stage: 5 }).open() === "a5");
ok("a deck gated by a book the unit isn't on: the old rule", world({ sk: "aas_5", linked: "other", display: "AAS 5", seq: LES(28), stage: 5 }).open() === "a5");
ok("a unit that doesn't follow the book: the old rule", world({ sk: "aas_5", display: "AAS 5", seq: LES(28), stage: 5, cardLessons: false }).open() === "a5");

console.log("\n── the notebook's Spelling page ──");
const nb = slice("nbSpellCtx");
ok("a review day names a lesson only from Lesson 1 up", /words:rv\.words,review:true/.test(nb) && /lesson:L\.lesson>0\?L\.lesson:null,words:rv\.words/.test(nb));
ok("no empty \"Lesson 0\" section", /if\(!any&&L\.lesson>0\)/.test(nb));
console.log("\n" + pass + " passed, " + fail + " failed");
if (fail) process.exit(1);

// 📝 NBWORDING — three notebook wording slips a review found; Mom's "Yes, fix them" (2026-12-07). Made-up kids only.
// Run: node test_nb_wording.js
//  (a) the marks: NBWORDING on every changed spot, no family or child name on those lines
//  (1) the built-in notebooks' Spelling page: a week handed as "week15" or 15 reads "Week 15" (it said "Week week15"); with the
//      NBWORDING lines cut back out (the baseline), every built-in notebook = this one but for that word
//  (2) the Math play page's header reads "one a day · draw · color · write · mark" and its how-to line "Do it right in the box."
//  (3) the Notebook tab in the whole app (demo sandbox): a made-up kid with no notebook of their own and a Pre-K look reads
//      "(Pre-K <look emoji>)", a made-up starter kid keeps "(starter notebook)", the built-in notebook kids' labels = the baseline
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = rd("index.html"), FX = JSON.parse(rd("test_fixtures/living_demo_family.json"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = (x) => JSON.stringify(x), clone = (o) => JSON.parse(J(o));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const once = (s, a) => s.split(a).length - 1 === 1;
const rep1 = (s, a, b) => { if (!once(s, a)) throw new Error("not found once: " + a.slice(0, 90)); return s.replace(a, () => b); };

// ── (a) the marks ──
console.log("(a) the marks");
const tN = SRC.split("\n").filter((l) => /NBWORDING(?!2)/.test(l)), tI = IX.split("\n").filter((l) => /NBWORDING(?!2)/.test(l));   // NBWORDING2 (the follow-up) has its own test
ok("notebooks.js: 5 NBWORDING lines (Spelling: note + 2 prints; Math play: header + how-to)", tN.length === 5, tN.length);
ok("index.html: 2 NBWORDING lines (the label's note + nbKidLabel's first line)", tI.length === 2, tI.length);
ok("no kid or family name on an NBWORDING line", !NAMES.test(tN.concat(tI).join("\n")));

// ── the baselines: the trees with NBWORDING cut back out (exact text) ──
function cutNb(s) {
  s = rep1(s, '    // NBWORDING: the app hands the week\'s KEY ("week15"); print its NUMBER by the starter notebook\'s rule (digits, else 1) — the built-in\n' +
    '    // notebooks\' Spelling page said "Week week15" (review 2026-12-07, Mom\'s "Yes, fix them")\n' +
    '    var wkN = parseInt(String(ctx.weekNum == null ? "" : ctx.weekNum).replace(/\\D/g, ""), 10) || 1;\n', "");
  s = rep1(s, "\">Week ' + esc(wkN) + '</div></div>' +   // NBWORDING", "\">Week ' + esc(ctx.weekNum || \"\") + '</div></div>' +");
  s = rep1(s, "Spelling — Week ' + esc(wkN) + '</div>\\n<div class=\"page\">\\n' + hdr +   // NBWORDING", "Spelling — Week ' + esc(ctx.weekNum || \"\") + '</div>\\n<div class=\"page\">\\n' + hdr +");
  s = rep1(s, '"one a day · draw · color · write · mark", "Week " + weekNum, weekDates, "🎲 Make it!") +   // NBWORDING: the asks also write and place numbers (was "draw · color · count")',
    '"one a day · draw · color · count", "Week " + weekNum, weekDates, "🎲 Make it!") +');
  s = rep1(s, "reads it. Do it right in the box.</div>\\n' +   // NBWORDING: fits every ask (was \"Draw or color right in the box.\")", "reads it. Draw or color right in the box.</div>\\n' +");
  return s;
}
function cutIx(s) {
  const a = s.indexOf("// NBWORDING: a kid with no notebook of their own"), b = s.indexOf("function nbKidLabel(kid,label){", a);
  if (a < 0 || b < 0) throw new Error("NBWORDING label block not found");
  s = s.slice(0, a) + s.slice(b);
  return rep1(s, "function nbKidLabel(kid,label){ label=nbPkKidLabel(kid,label); const lv=nbLevelGrade(kid); if(!lv||lv.from===\"before\"||typeof label!==\"string\") return label;   // NBWORDING\n",
    "function nbKidLabel(kid,label){ const lv=nbLevelGrade(kid); if(!lv||lv.from===\"before\"||typeof label!==\"string\") return label;\n");
}
const BASE_NB = cutNb(SRC), BASE_IX = cutIx(IX);
ok("test_fixtures/nbwording_out.js (the merge-base checks' stripper) gives the same baseline, and leaves a tree without NBWORDING alone", (() => { const o = require(path.join(__dirname, "test_fixtures", "nbwording_out.js")).out; return o(IX) === BASE_IX && o(BASE_IX) === BASE_IX; })());
ok("the baselines hold nothing of NBWORDING", !/NBWORDING(?!2)|nbPkKidLabel/.test(BASE_NB + BASE_IX) && !/esc\(wkN\)/.test(BASE_NB));
ok("…and differ from the trees by the changed lines only (notebooks.js 3 in, index.html 6 in)",
  SRC.split("\n").length - BASE_NB.split("\n").length === 3 && IX.split("\n").length - BASE_IX.split("\n").length === 6);

const load = (s) => { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(s, c); return c.window.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE_NB), GEN = NB.GENERATORS, BUILT = Object.keys(GEN);
const pagesOf = (h) => (h.match(/<div class="page-label">[^<]*<\/div>\s*<div class="page"[^>]*>[\s\S]*?(?=<div class="page-label">|<\/body>)/g) || []);
const DATES = { monday: "December 7", tuesday: "December 8", wednesday: "December 9", thursday: "December 10", friday: "December 11" };
const SPELL = { title: "Spelling", sections: [{ label: "Lesson 18", lesson: 18, words: ["sand", "hand", "land"] }], practice: ["said"] };
const mkCtx = (extra) => Object.assign({ kidName: "Sam", nbKidName: "Sam", weekNum: "week15", weekDates: "Dec 7–11, 2026", weekData: { dates: Object.assign({}, DATES), tasks: [] }, masteryItems: [], extraPages: {} }, extra || {});
const both = (o) => (o.student || "") + "\n<<PARENT>>\n" + (o.parent || "");

// ── (1) the Spelling page ──
console.log("(1) the built-in notebooks' Spelling page");
const spPage = (o) => pagesOf(o.student).find((p) => /class="page-label">Spelling — Week/.test(p));
const hdrWeek = (p) => (/font-weight:600;color:[^;"]*">Week ([^<]*)<\/div>/.exec(p) || [])[1];
BUILT.forEach((kid, i) => { for (const wk of ["week15", 15]) {
  const o = NB.generate(kid, mkCtx({ weekNum: wk, spelling: clone(SPELL) })), p = spPage(o);
  ok("built-in notebook #" + (i + 1) + "'s Spelling page, week handed as " + J(wk) + ": header “Week 15”, label “Spelling — Week 15”", p && hdrWeek(p) === "15" && /Spelling — Week 15</.test(p) && !/Week week/.test(o.student), p && hdrWeek(p));
} });
{
  const was = spPage(OLD.generate(BUILT[0], mkCtx({ spelling: clone(SPELL) })));
  ok("the baseline really said “Week week15” (the slip this fixes)", was && hdrWeek(was) === "week15");
}
for (const tablet of [false, true]) {
  const d = BUILT.filter((kid) => { const c = mkCtx(Object.assign({ spelling: clone(SPELL) }, tablet ? { nbPageTags: true } : {})), a = both(NB.generate(kid, clone(c))), b = both(OLD.generate(kid, clone(c)));
    return a !== b.split("Week week15").join("Week 15") || a === b; });
  ok("every built-in notebook (" + BUILT.length + ")" + (tablet ? " (tablet)" : "") + ": = the baseline with only “Week week15” → “Week 15”", !d.length, d);
  const n = BUILT.filter((kid) => { const c = mkCtx(tablet ? { nbPageTags: true } : {}); return both(NB.generate(kid, clone(c))) !== both(OLD.generate(kid, clone(c))); });
  ok("…and with no Spelling page" + (tablet ? " (tablet)" : "") + ": byte for byte", !n.length, n);
}
{
  const looks = Object.keys(NB.themes || {}), pk = BUILT.filter((k) => GEN[k].prek), d = [];
  for (const kid of pk.concat(["kidt"])) for (const th of looks) for (const wk of ["week12", "week30"]) {
    const c = mkCtx({ weekNum: wk, notebookTheme: th, spelling: clone(SPELL) }), a = both(NB.generate(kid, clone(c))), b = both(OLD.generate(kid, clone(c)));
    if (a !== b.split("Week " + wk).join("Week " + wk.slice(4)) || a === b) d.push(kid.length + ":" + th + ":" + wk);
  }
  ok("every Pre-K look (" + looks.length + ") on the built-in Pre-K / K notebooks and on a starter-less kid, weeks 12 and 30: = the baseline with only “Week weekNN” → “Week NN”", !d.length, d);
}
ok("the starter's Spelling page still says “Week 15” (STARTERTIDY's rule, the same number)", /Spelling — Week 15</.test(NB.generate("kidz", mkCtx({ spelling: clone(SPELL) })).student));
ok("spellNbPages itself: “week15”, 15, “15” → Week 15; nothing → Week 1 (STARTERTIDY's rule)",
  ["week15", 15, "15"].every((w) => /Spelling — Week 15</.test(NB._internal.spellNbPages({ weekNum: w, spelling: SPELL })[0])) && /Spelling — Week 1</.test(NB._internal.spellNbPages({ spelling: SPELL })[0]));

// ── (2) the Math play header ──
console.log("(2) the Math play page");
{
  const preK = BUILT.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner) || BUILT.find((k) => GEN[k].prek);
  const cards = [3, 4, 5, 6, 7].map((n) => ({ name: String(n), strand: "numerals", stage: 1, when: "now" }));
  const o = NB.generate(preK, mkCtx({ mathPlay: { on: true, stage: 1, level: 1, kid: "kidm", label: "Stage 1", title: "A path", cards } }));
  const p = pagesOf(o.student).find((x) => /class="page-label">Math Play — Week/.test(x)) || "";
  ok("the Math play page prints (a made-up path, stage 1)", !!p);
  ok("its header: “one a day · draw · color · write · mark” (was “one a day · draw · color · count”)", p.indexOf("one a day · draw · color · write · mark") >= 0 && p.indexOf("draw · color · count") < 0);
  ok("its how-to line: “Do it right in the box.” (was “Draw or color right in the box.”)", p.indexOf("A grown-up or the 🔊 reads it. Do it right in the box.</div>") >= 0 && p.indexOf("Draw or color right in the box") < 0);
  const b = OLD.generate(preK, mkCtx({ mathPlay: { on: true, stage: 1, level: 1, kid: "kidm", label: "Stage 1", title: "A path", cards } }));
  ok("the whole build = the baseline with only those two strings changed",
    both(o) === both(b).split("one a day · draw · color · count").join("one a day · draw · color · write · mark").split("reads it. Draw or color right in the box.").join("reads it. Do it right in the box.") && both(o) !== both(b));
}

// ── (3) the label in the whole app ──
console.log("(3) the Notebook tab: a Pre-K-look kid's label");
const ROSTER = [{ id: "zed", name: "Zed", color: "#475569", badge: "#eee", schoolAge: true },
  { id: "pip", name: "Pip", color: "#5b3a8c", badge: "#eee", schoolAge: true },
  { id: "tib", name: "Tib", color: "#5b3a8c", badge: "#eee", schoolAge: true, grade: "K" }]
  .concat(BUILT.map((id, i) => ({ id, name: id[0].toUpperCase() + id.slice(1), color: "#2d5a3d", badge: "#eee", schoolAge: true, grade: String(i + 1) })));
const FAMILY = Object.assign({}, FX.family, { roster: ROSTER });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nbwording-"));
fs.writeFileSync(path.join(dir, "index.html"), BASE_IX);
function boot(indexPath, nbSrc) {
  const clock = S.makeClock(Date.parse("2026-12-04T19:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: FAMILY });
  vm.runInContext(nbSrc, dev.ctx);
  return { dev, sched, run: (e) => vm.runInContext(e, dev.ctx) };
}
(async function main() {
  const NOW = boot(path.join(__dirname, "index.html"), SRC), BEF = boot(path.join(dir, "index.html"), SRC), WORLDS = [NOW, BEF];
  const LOOKS = Object.keys(NB.themes || {});
  const PK = LOOKS[0], PK2 = LOOKS[1] || LOOKS[0];
  for (const W of WORLDS) { W.dev.momOn(); await W.sched.drain(); W.run("notebookSettings.pip={notebookTheme:" + J(PK) + "}; notebookSettings.tib={notebookTheme:" + J(PK2) + "};"); }
  const emo = (k) => NB.notebookOptions("x", { notebookTheme: k }).looks.find((l) => l.key === k).label.split(" ")[0];
  const tabOf = (W, kid) => { W.run('tab="notebook"; nbSelectedKid=' + J(kid) + ";"); const el = { innerHTML: "" }; W.run("renderNotebook")(el); return el.innerHTML; };
  const chipsOf = (h) => (h.match(/onclick="nbSelectKid\('[^']+'\)"[^>]*>[^<]*</g) || []).map((s) => s.replace(/^.*>/, "").replace(/<$/, ""));
  const lbl = (W, k) => W.run("nbKidLabel(" + J(k) + ",(NB_KIDS.find(x=>x.k===" + J(k) + ")||{}).label)");
  ok("the made-up kids are on NB_KIDS with the starter label; Pip and Tib have a Pre-K look (no notebook of their own)",
    ["zed", "pip", "tib"].every((k) => NOW.run("(NB_KIDS.find(x=>x.k===" + J(k) + ")||{}).label") === k[0].toUpperCase() + k.slice(1) + " (starter notebook)") &&
    NOW.run("nbLookOpts('pip').prek") === true && NOW.run("nbLookOpts('zed').prek") === false && !GEN.pip && !GEN.tib);
  ok("Pip (Pre-K look " + PK + ", no grade): “Pip (Pre-K " + emo(PK) + ")” (was “Pip (starter notebook)”)", lbl(NOW, "pip") === "Pip (Pre-K " + emo(PK) + ")" && lbl(BEF, "pip") === "Pip (starter notebook)", [lbl(NOW, "pip"), lbl(BEF, "pip")]);
  ok("Tib (Pre-K look " + PK2 + ", family grade K): “Tib (K " + emo(PK2) + ")” — the grade word the app gives a Pre-K notebook kid", lbl(NOW, "tib") === "Tib (K " + emo(PK2) + ")", lbl(NOW, "tib"));
  ok("Zed (no look): keeps “Zed (starter notebook)”", lbl(NOW, "zed") === "Zed (starter notebook)" && lbl(BEF, "zed") === "Zed (starter notebook)");
  const h = tabOf(NOW, "pip"), hb = tabOf(BEF, "pip"), ch = chipsOf(h), chb = chipsOf(hb);
  ok("the chip row: Pip's and Tib's chips say the Pre-K notebook, Zed's says starter", ch.indexOf("Pip (Pre-K " + emo(PK) + ")") >= 0 && ch.indexOf("Tib (K " + emo(PK2) + ")") >= 0 && ch.indexOf("Zed (starter notebook)") >= 0, ch);
  ok("Pip's card name line says the same", h.indexOf('margin-bottom:10px">Pip (Pre-K ' + emo(PK) + ")<") >= 0);
  ok("Pip's whole tab = the baseline with only the two labels changed",
    h.split("Pip (Pre-K " + emo(PK) + ")").join("Pip (starter notebook)").split("Tib (K " + emo(PK2) + ")").join("Tib (starter notebook)") === hb);
  const pick = (W) => W.run("haNbPickerRows(window.HoweNotebooks)");
  ok("the admin picker rows: Pip “(Pre-K " + emo(PK) + ")”, Zed “(starter notebook)”, all else = the baseline",
    pick(NOW).indexOf(">Pip (Pre-K " + emo(PK) + ")<") >= 0 && pick(NOW).indexOf(">Zed (starter notebook)<") >= 0 &&
    pick(NOW).split("Pip (Pre-K " + emo(PK) + ")").join("Pip (starter notebook)").split("Tib (K " + emo(PK2) + ")").join("Tib (starter notebook)") === pick(BEF));
  const bd = BUILT.filter((k) => lbl(NOW, k) !== lbl(BEF, k) || tabOf(NOW, k).split("Pip (Pre-K " + emo(PK) + ")").join("Pip (starter notebook)").split("Tib (K " + emo(PK2) + ")").join("Tib (starter notebook)") !== tabOf(BEF, k));
  ok("the built-in notebook kids (" + BUILT.length + "): labels and whole Notebook tab = the baseline (but the made-up kids' chips)", !bd.length, bd);
  // the family's own roster (only built-in kids): nothing about the label can change
  ok("a family of only built-in notebook kids never reaches the new label (no starter-labelled kid)", BUILT.every((k) => NOW.run("nbPkKidLabel(" + J(k) + ",(NB_KIDS.find(x=>x.k===" + J(k) + ")||{}).label)") === NOW.run("(NB_KIDS.find(x=>x.k===" + J(k) + ")||{}).label")));
  fs.rmSync(dir, { recursive: true, force: true });
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

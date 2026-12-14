// 🧩 NB_WORDWORK — the weekly "Word work" page in the Pre-K / K notebooks: this week's blends (BLENDS), syllable words (SYLLABLES)
// and sight words (SIGHTWORDS), from the kid's own drill cards. Andrew 2026-12-13 (the mockup, then "keep building").
// Made-up kids only. Run: node test_nb_wordwork.js
//   1. notebooks.js: one NB_WORDWORK block, dated, no Firebase, no names, no eval; two hook lines in generatePreK
//   2. byte for byte: a kid with no Blends / Syllables / Sight Words cards prints exactly what the tree without the block prints
//   3. a kid with all three: the page is last (after Reading play); blends traced, their words shown without the blend; syllable
//      words whole, never split; sight words traced and hidden once in a letter row
//   4. one kind → one part; Reading play's CSS comes along when there is no Reading play page; no app lists → no page
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;

console.log("\n1. notebooks.js");
const A = "  // NB_WORDWORK_START", B = "  // NB_WORDWORK_END\n";
const blk = SRC.slice(SRC.indexOf(A), SRC.indexOf(B) + B.length);
ok(once(SRC, A) && once(SRC, B) && SRC.indexOf(A) > SRC.indexOf("  // NB_READPLAY_END"), "one NB_WORDWORK block, after Reading play's");
ok(/2026-12-13/.test(blk) && /NOTES_notebook_hub_blocks\.md § NB_WORDWORK/.test(blk) && !FB.test(blk) && !NAMES.test(blk) && !/\beval\s*\(/.test(blk.replace(/never eval/g, "")), "dated, the notes pointer; no Firebase or storage, no kid or family name, no eval");
const H1 = '    var wwork = wwWeek(ctx); if (wwork) css += (rplay ? "" : RP_CSS) + WW_CSS;   // NB_WORDWORK: the weekly Word work page (Blends / Syllables / Sight Words cards), else null → nothing new\n';
const H2 = '    if (wwork) parts.push(nbTag(ctx, wwPage(weekNum, weekDates, wwork, P), "week", "Word work"));   // NB_WORDWORK: after Reading play, so no page moves\n';
ok(once(SRC, H1) && once(SRC, H2), "two hook lines in generatePreK (its CSS, its page last)");
const OLDSRC = SRC.replace(blk, "").replace(H1, "").replace(H2, "");
const sl = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); if (i < 0 || j < 0) throw new Error("not found: " + a); return HTML.slice(i, j); };
const LISTS = sl("const LT_STAGES=[", "function _ltCards(){") + sl("const WF_STAGES=[", "function wfWords(") + sl("const BL_STAGES=[", "function blCardName(") +
  sl("const SY_STAGES=[", "function _syDecks(") + sl("const SW_STAGES=[", "function _swDecks(");
function load(src, lists) { const c = { window: {}, console }; vm.createContext(c); if (lists) vm.runInContext(lists, c); vm.runInContext(src, c); return { NB: c.window.HoweNotebooks, c }; }
const NEW = load(SRC, LISTS).NB, OLD = load(OLDSRC, LISTS).NB, BARE = load(SRC, "").NB;
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const DATES = { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" };
const card = (subject, prompt, status) => ({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 });
const base = [].concat(["A", "B", "C"].map((l) => card("Letters", l)), ["c", "o"].map((l) => card("Lowercase", l)), ["c sound"].map((l) => card("Letter Sounds", l)), ["1", "2"].map((n) => card("Numbers", n)), [card("Shapes", "Circle")]);
const ctxOf = (items, extra) => Object.assign({ kidName: "Sam", weekNum: "week15", weekDates: "Dec 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, reviewCap: 2, extraPages: {}, letterCursor: { week: 14, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const WHO = [["sam", { notebookTheme: "shark" }], ["pip", { notebookTheme: "dino" }], [kinder, {}], [preK, {}]];

console.log("\n2. Byte for byte without the new cards");
let same = 0; const diff = [];
const withRP = base.concat([card("Letter Teams", "sh sound", "introduction"), card("Word Families", "at family", "introduction")]);
WHO.forEach(([kid, e]) => ["week15", "week16"].forEach((wk) => [{}, { nbPageTags: true }].forEach((m) => [base, withRP].forEach((its) => {
  const c = ctxOf(its, Object.assign({ weekNum: wk }, e, m));
  if (J(NEW.generate(kid, JSON.parse(J(c)))) === J(OLD.generate(kid, JSON.parse(J(c))))) same++; else diff.push(kid + " " + wk);
}))));
ok(!diff.length && same === 32, "4 notebooks × 2 weeks × paper / tablet × with/without Reading play: byte for byte with the tree before NB_WORDWORK (" + same + ")", diff);

console.log("\n3. A kid with blends, syllables and sight words");
const items = withRP.concat([card("Blends", "sn blend"), card("Blends", "st blend", "introduction"), card("Blends", "-mp ending", "introduction"),
  card("Syllables", "Closed syllable", "introduction"), card("Syllables", "nap·kin", "introduction"),
  card("Sight Words", "the"), card("Sight Words", "said", "introduction"), card("Sight Words", "come", "introduction"), card("Sight Words", "don't", "introduction")]);
const st = NEW.generate(kinder, ctxOf(items)).student;
const pages = st.split('<div class="page-label">');
const ww = pages[pages.length - 1], txt = ww.replace(/<[^>]+>/g, " ");
ok(/^Word Work — Week 15/.test(ww) && /^Reading Play — Week 15/.test(pages[pages.length - 2]) && (st.match(/Word Work — Week/g) || []).length === 1, "one Word Work page, last, right after Reading play");
ok(/ww-big nt-disp">st-</.test(ww) && /ww-big nt-disp">-mp</.test(ww) && !/ww-big nt-disp">sn-</.test(ww), "the two blends being learned (st-, -mp), not the known sn");
ok(/#s#t/.test(ww) && /#m#p/.test(ww), "each blend traced in the handwriting font's dotted letters");
const rests = [...ww.matchAll(/ww-rest nt-disp">([a-z]+)</g)].map((m) => m[1]);
ok(J(rests) === J(["op", "ep", "em", "la", "ju", "ca"]), "its words show without the blend: __op __ep __em, la__ ju__ ca__", rests);
ok(!/\b(stop|step|stem|lamp|jump|camp)\b/.test(txt), "the page never writes a blend's whole word");
const sw = [...ww.matchAll(/ww-sword nt-disp">([a-z]+)</g)].map((m) => m[1]);
ok(J(sw) === J(["napkin", "picnic", "sunset"]) && /This week: Closed syllable/.test(ww) && !/[a-z]·[a-z]/.test(ww), "syllables: the stage's words whole (the kind card brings its stage's words), never split", sw);
ok((ww.match(/class="ww-part"/g) || []).length === 6, "two boxes per word for the child's parts");
const sight = [...ww.matchAll(/ww-sw nt-disp">([a-z]+)</g)].map((m) => m[1]);
ok(J(sight) === J(["said", "come"]), "sight words being learned (a word with an apostrophe is left for the drill)", sight);
const rows = [...ww.matchAll(/ww-hide">([a-z]+)</g)].map((m) => m[1]);
ok(rows.length === 2 && rows.every((r, i) => r.split(sight[i]).length === 2 && r.length >= sight[i].length + 4), "each hidden in its own letter row exactly once", rows);
ok(once(st, "/* NB_WORDWORK — Word work */") && once(st, "/* NB_READPLAY — Reading play */"), "its CSS once, Reading play's once");

console.log("\n4. One part at a time, every sight word, no lists");
const onlyS = NEW.generate(preK, ctxOf(base.concat([card("Syllables", "ro·bot", "introduction")]))).student;
ok(/Word Work — Week/.test(onlyS) && /ww-sword nt-disp">robot</.test(onlyS) && !/ww-card"|ww-sight"/.test(onlyS) && !/Reading Play — Week/.test(onlyS) && once(onlyS, "/* NB_READPLAY — Reading play */"),
  "syllables only → that part only (Pre-K notebook too), with Reading play's CSS brought along");
const { c } = load(SRC, LISTS);
const all = vm.runInContext("SW_STAGES", c).map((s) => s.list.split(" ")).flat().filter((w) => /^[A-Za-z]+$/.test(w));
const NB2 = c.window.HoweNotebooks, bad = [];
all.forEach((w, i) => { const s2 = NB2.generate(kinder, ctxOf(base.concat([card("Sight Words", w, "introduction")]))).student; const m = /ww-hide">([a-z]+)</.exec(s2); if (!m || m[1].split(w.toLowerCase()).length !== 2) bad.push(w); });
ok(all.length > 200 && !bad.length, "all " + all.length + " sight words: hidden exactly once in their row", bad.slice(0, 10));
const bare = BARE.generate(kinder, ctxOf(items)).student;
ok(!/Word Work — Week/.test(bare), "no app lists → no Word Work page");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

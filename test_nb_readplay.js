// 📖 NB_READPLAY — the weekly "Reading play" page in the Pre-K / K notebooks: this week's letter teams (Letters Path stages 4–6,
// LETTERTEAMS) and word families (the Word Families Path, WORDFAMILIES), from the kid's own drill cards. Andrew's ask 2026-12-13.
// Made-up kids only. Run: node test_nb_readplay.js
//   1. notebooks.js: one NB_READPLAY block, dated, no Firebase, no names; two hook lines in generatePreK
//   2. byte for byte: a kid with no Letter Teams / Word Families cards prints exactly what the tree without the block prints
//   3. a kid with both: the page is last; the teams being learned come first, traced, with their sounds (the kid's own back wins);
//      known teams as "say these too"; each family's house has the ending on the roof and the first sounds — never the words
//   4. only one kind of card → only that half; a notebook with no app lists (no LT_STAGES / WF_STAGES) skips what it can't build
const fs = require("fs"), path = require("path"), vm = require("vm");
// NB_WORDWORK (2026-12-13) builds on this block (rpPick, RP_ESC, RP_CSS): it is cut first, with its two hook lines, so this test sees the tree it was written for
// NB_ANIMALSTUDY (2026-12-18) builds on it too (rpPick, RP_ESC, RP_CSS): cut the same way, before NB_WORDWORK
const SRC = (function (s) { const a = s.indexOf("  // NB_WORDWORK_START"), b = s.indexOf("  // NB_WORDWORK_END\n"); if (a < 0) return s;
  return (s.slice(0, a) + s.slice(b + "  // NB_WORDWORK_END\n".length)).split("\n").filter((l) => !/\/\/ NB_WORDWORK: /.test(l)).join("\n"); })((function (s) { const a = s.indexOf("  // NB_ANIMALSTUDY_START"), e = "  // NB_ANIMALSTUDY_END\n", b = s.indexOf(e); if (a < 0) return s;
  return (s.slice(0, a) + s.slice(b + e.length)).split("\n").filter((l) => !/\/\/ NB_ANIMALSTUDY: /.test(l)).join("\n"); })(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"))), HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;

console.log("\n1. notebooks.js");
const A = "  // NB_READPLAY_START", B = "  // NB_READPLAY_END\n";
const blk = SRC.slice(SRC.indexOf(A), SRC.indexOf(B) + B.length);
ok(once(SRC, A) && once(SRC, B) && SRC.indexOf(A) > SRC.indexOf("  // NB_MP_UP_END"), "one NB_READPLAY block, after the Math play blocks");
ok(/2026-12-13/.test(blk) && /NOTES_notebook_hub_blocks\.md § NB_READPLAY/.test(blk) && !FB.test(blk) && !NAMES.test(blk), "dated, the notes pointer; no Firebase or storage, no kid or family name");
const H1 = '    var rplay = rpWeek(ctx); if (rplay) css += RP_CSS;   // NB_READPLAY: the weekly Reading play page (a kid with Letter Teams or Word Families cards), else null → nothing new\n';
const H2 = '    if (rplay) parts.push(nbTag(ctx, rpPage(weekNum, weekDates, rplay, P), "week", "Reading play"));   // NB_READPLAY: after Math play, so no page moves\n';
ok(once(SRC, H1) && once(SRC, H2), "two hook lines in generatePreK (its CSS, its page last)");
const OLDSRC = SRC.replace(blk, "").replace(H1, "").replace(H2, "");
const sl = (a, b) => HTML.slice(HTML.indexOf(a), HTML.indexOf(b));
const LISTS = sl("const LT_STAGES=[", "function _ltCards(){") + sl("const WF_STAGES=[", "function wfWords(") + "this.LT_STAGES=LT_STAGES;this.WF_STAGES=WF_STAGES;";
function load(src, lists) { const c = { window: {}, console }; vm.createContext(c); if (lists) vm.runInContext(LISTS, c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC, true), OLD = load(OLDSRC, true), BARE = load(SRC, false);
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const DATES = { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" };
const card = (subject, prompt, status) => ({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 });
const base = [].concat(["A", "B", "C"].map((l) => card("Letters", l)), ["c", "o"].map((l) => card("Lowercase", l)), ["c sound"].map((l) => card("Letter Sounds", l)), ["1", "2"].map((n) => card("Numbers", n)), [card("Shapes", "Circle")]);
const ctxOf = (items, extra) => Object.assign({ kidName: "Sam", weekNum: "week15", weekDates: "Dec 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, reviewCap: 2, extraPages: {}, letterCursor: { week: 14, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const WHO = [["sam", { notebookTheme: "shark" }], ["pip", { notebookTheme: "dino" }], [kinder, {}], [preK, {}]];

console.log("\n2. Byte for byte without the new cards");
let same = 0; const diff = [];
WHO.forEach(([kid, e]) => ["week15", "week16"].forEach((wk) => [{}, { nbPageTags: true }].forEach((m) => {
  const c = ctxOf(base, Object.assign({ weekNum: wk }, e, m));
  if (J(NEW.generate(kid, JSON.parse(J(c)))) === J(OLD.generate(kid, JSON.parse(J(c))))) same++; else diff.push(kid + " " + wk);
})));
ok(!diff.length && same === 16, "4 notebooks × 2 weeks × paper / tablet: byte for byte with the tree before NB_READPLAY (" + same + ")", diff);

console.log("\n3. A kid with letter teams and word families");
const items = base.concat([card("Letter Teams", "qu sound"), card("Letter Teams", "sh sound"), card("Letter Teams", "th sound"), card("Letter Teams", "ck sound", "introduction"), card("Letter Teams", "igh sound", "introduction"),
  card("Word Families", "at family"), card("Word Families", "ap family", "introduction"), card("Word Families", "it family", "introduction")]);
const r = NEW.generate(kinder, ctxOf(items, { letterSounds: { "ck sound": "/k/ — duck 🦆" } })), st = r.student;
const pages = st.split('<div class="page-label">');
const rp = pages[pages.length - 1];
ok(/^Reading Play — Week 15/.test(rp) && (st.match(/Reading Play — Week/g) || []).length === 1, "one Reading Play page, last in the book");
ok(/class="rp-big nt-disp">ck</.test(rp) && /class="rp-big nt-disp">igh</.test(rp) && !/rp-big nt-disp">(qu|sh|th)</.test(rp), "the two teams being learned (ck, igh), not the known ones");
ok(/\/k\/<\/span> duck 🦆/.test(rp) && !/sock/.test(rp) && /\/ī\/<\/span> light 💡/.test(rp), "sounds from the kid's own card back (ck: duck), else the path's (igh: light)");
ok(/#c#k/.test(rp) && /#i#g#h/.test(rp), "each team traced in the handwriting font's dotted letters");
ok(/Say these too:/.test(rp) && /rp-chip">qu</.test(rp) && /rp-chip">th</.test(rp), "known teams as “say these too”");
ok(/rp-rime nt-disp">-ap</.test(rp) && /rp-rime nt-disp">-it</.test(rp) && !/rp-rime nt-disp">-at</.test(rp), "the two families being learned get a house (-ap, -it), the known -at doesn't");
const apOn = ["c", "m", "t", "s"], itOn = ["s", "f", "b", "l", "p"];
ok(J([...rp.matchAll(/rp-on nt-disp">([a-z]+)</g)].map((m) => m[1])) === J(apOn.concat(itOn)), "each house's windows: the family's first sounds from the app's list");
const words = ["cap", "map", "tap", "sap", "sit", "fit", "bit", "lit", "pit"];
ok(!words.some((w) => new RegExp("\\b" + w + "\\b").test(rp.replace(/<[^>]+>/g, " "))), "the page never writes a family's words — the child makes each one");
ok(/\.rp-house \{/.test(st) && once(st, "/* NB_READPLAY — Reading play */"), "its CSS once");

console.log("\n4. Halves and no app lists");
const onlyT = NEW.generate(kinder, ctxOf(base.concat([card("Letter Teams", "sh sound", "introduction")]))).student;
ok(/Reading Play — Week/.test(onlyT) && /rp-sec-t/.test(onlyT) && !/rp-sec-f"/.test(onlyT), "teams only → the letter-team half only");
const onlyF = NEW.generate(preK, ctxOf(base.concat([card("Word Families", "at family", "introduction")]))).student;
ok(/Reading Play — Week/.test(onlyF) && /rp-sec-f/.test(onlyF) && !/rp-sec-t"/.test(onlyF) && /rp-rime nt-disp">-at</.test(onlyF), "families only → the house half only (the Pre-K notebook too)");
const bare = BARE.generate(kinder, ctxOf(items, { letterSounds: { "ck sound": "/k/ — duck 🦆" } })).student;
ok(/rp-big nt-disp">ck</.test(bare) && !/rp-big nt-disp">igh</.test(bare) && !/rp-sec-f"/.test(bare), "no app lists: a team with the kid's own back still prints; the rest (and the houses) are skipped");
const none = BARE.generate(kinder, ctxOf(base.concat([card("Word Families", "at family", "introduction")]))).student;
ok(!/Reading Play — Week/.test(none), "nothing it can build → no page at all");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

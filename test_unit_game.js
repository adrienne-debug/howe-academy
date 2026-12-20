// 🔎 UNITGAME — a small paper game in each unit's block, first game: the word search (his ask 2026-12-18: "take maybe a few of the
// ones that they've recently learned in units and turn it into, say, something like a word search, which would be age appropriate
// for whichever age"; "it definitely needs to have some harder things too, but it shouldn't be too hard"; "the builder picks games,
// but mom can go in and adjust"). Runs the REAL notebooks.js against a baseline = this tree with the UNITGAME block and its
// "// UNITGAME" lines taken out.
//  · NO GAME = BYTE FOR BYTE the notebook without the block: no grade, Pre-K / K, under three usable words, ctx.unitGames.off;
//  · the words are learned cards (latest first) then this week's cards — never a card still to come; odd names are left out;
//  · by grade: 8×8 across/down (1st–2nd) · 10×10 + diagonals (3rd–5th) · 12×12 + backwards (6th up);
//  · every word is in the grid exactly once, in an allowed direction; no rude word is spelled; the same kid/unit/week = the same grid;
//  · three kinds turned week by week: word list · picture list (every card pictured) · clue list (3rd up, stories, no two alike);
//    the picture and clue kinds never print the word in the kid's notebook;
//  · the block holds its Challenge beside the grid; a block with a game keeps its page even alone;
//  · the answers print once, at the end of the PARENT guide, never in the kid's notebook; nothing is written anywhere.
//   run: node test_unit_game.js
const fs = require("fs"), path = require("path");
// ✋ UNITDO (the hands-on box, the block's other extra) is taken out first: test_unit_do.js checks the two together.
// The crossword and the riddle cards (UGMORE, test_unit_more.js) take turns with the word search from 3rd grade up; this file
// tests the word search by itself, so that block and its "// UGMORE" lines are taken out too.
const noMore = s => { const a = s.indexOf("  // UGMORE_START"), b = s.indexOf("  // UGMORE_END\n"); if (a > 0 && b > a) s = s.slice(0, a) + s.slice(b + "  // UGMORE_END\n".length);
  return s.split("\n").filter(l => !/   \/\/ UGMORE$/.test(l)).join("\n"); };
const nbSrc = noMore(require("./test_fixtures/unit_code_out.js").nb(require("./test_fixtures/unit_do_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"))));   // 🔐 UGCODE (newer) is taken out too
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const n0 = nbSrc.indexOf("  // UNITGAME_START"), n1 = nbSrc.indexOf("  // UNITGAME_END\n");
ok("notebooks.js: one UNITGAME block, right after UNITPACK", n0 > 0 && n1 > n0 && cnt(nbSrc, "// UNITGAME_START") === 1 && nbSrc.lastIndexOf("  // UNITPACK_END\n", n0) + "  // UNITPACK_END\n".length === n0);
const blk = nbSrc.slice(n0, n1), code = blk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i.test(code.replace(/UNIT_INSERT_THEMES\.[a-z]+/g, "")));
ok("no database call (read-only), no 🔀", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|firebase/i.test(blk) && blk.indexOf("\u{1F500}") < 0);
// UGYOUNG (the picture games, 2026-12-18) sits right after this block and lives only through it: it goes too
const strip = s => { const y0 = s.indexOf("  // UGYOUNG_START"), y1 = s.indexOf("  // UGYOUNG_END\n"); if (y0 > 0 && y1 > y0) s = s.slice(0, y0) + s.slice(y1 + "  // UGYOUNG_END\n".length);
  s = s.slice(0, n0) + s.slice(n1 + "  // UNITGAME_END\n".length);
  s = s.split("\n").filter(l => !/   \/\/ UGYOUNG(:.*)?$/.test(l)).join("\n").replace("unitPackPages(ctx, weekNum, uT, T.grade)", "unitPackPages(ctx, weekNum, uT)");
  return s.split("\n").filter(l => !/   \/\/ UNITGAME$/.test(l)).join("\n")
    .replace('      parts.push((typeof ugH === "function" && ugH(ins, opts)) || 62);   // UNITGAME: the game holds the Challenge beside its grid · else the Challenge alone', "      parts.push(62);")
    .replace('      h += ((typeof ugHTML === "function") && ugHTML(ins, _t, opts, ch)) || ch;   // UNITGAME: the game holds the Challenge beside its grid', "      h += ch;"); };
ok("the stripped file has no trace of the game", !/ug[A-Z]\w*\(|_ugPrinted|UNITGAME/.test(strip(nbSrc)), (strip(nbSrc).match(/.{40}(ug[A-Z]\w*\(|_ugPrinted|UNITGAME).{40}/) || [])[0]);
const TYPES = { libk: "lib78" };
const load = s => { const w = { haNbTypeOf: k => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w; };
const NB = load(nbSrc).HoweNotebooks, NB0 = load(strip(nbSrc)).HoweNotebooks;
const UG = load(nbSrc.slice(0, n1) + "  window.__ug = { game: ugGame, level: ugLevel, cards: ugCards, clue: ugClue, lines: ugLines, BAD: UG_BAD, H: ugH, blockH: upBlockH };\n" + nbSrc.slice(n1)).__ug;
ok("library loads, with and without the block", !!NB && !!NB0 && !!UG);

const DAYS5 = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const mk = (kid, units, extra) => Object.assign({ weekData: { dates, tasks: DAYS5.map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" })) }, weekNum: "week16",
  weekDates: "Dec 14–18, 2026", extraPages: {}, prevSummary: {}, pace: [], units: JSON.parse(JSON.stringify(units)), spelling: null, nbKidName: "Student", masteryItems: [], reviewCap: 2 }, extra || {});
const NAMES_A = ["Wood frog", "Toad", "Tadpole", "Bullfrog", "Peeper", "Newt", "Tree frog", "Cricket frog", "Chorus frog", "Leopard frog"];
const NAMES_B = ["Granite", "Marble", "Slate", "Quartz", "Basalt", "Pumice", "Shale", "Flint", "Opal", "Jade"];
const STORY = (n, i) => "The " + n.toLowerCase() + " is number " + (i + 1) + " on the list and every " + n.toLowerCase() + " has its own story to tell.";
const unit = (id, title, names, o) => Object.assign({ unitId: id, title, emoji: "🐸", days: {}, learning: [{ name: title + " new", group: "G", sub: "", bio: "A new one.", portrait: { emoji: "🐸" } }],
  learned: names.map((n, i) => ({ name: n, group: "G", bio: STORY(n, i), portrait: { emoji: "🐸" } })), next: [{ name: "SOONCARD" }, { name: "Later" }], extras: [], activities: [] }, o || {});
const A = unit("fr", "Frogs", NAMES_A), B = unit("rk", "Rocks", NAMES_B);
const gen = (N, kid, units, extra) => N.generate(kid, mk(kid, units, extra));
const O = (grade, wk, seed, off) => ({ grade, weekNum: wk == null ? 16 : wk, seed: seed || "kid", off: !!off });

console.log("── no game = the notebook without the block ──");
[["kidz", {}, "no grade known"], ["kidz", { grade: "Pre-K" }, "Pre-K"], ["kidz", { grade: "Kindergarten" }, "Kindergarten"], ["julian", {}, "the Pre-K notebook"], ["kidz", { grade: "4th Grade", unitGames: { off: true } }, "games switched off"]].forEach(([kid, ex, lbl]) => {
  const a = gen(NB, kid, [A, B], ex), b = gen(NB0, kid, [A, B], ex);
  ok(lbl + ": identical (student and parent), no game", a.student === b.student && a.parent === b.parent && a.student.indexOf("data-ug=") < 0 && a.student.indexOf('data-up="1"') > 0);
});
{ const few = unit("fw", "Few", ["Toad", "Newt"], { learning: [] }), odd = unit("od", "Odd", ["Area 51", "R2-D2", "Ab", "München", "7 Up"], { learning: [] });
  const a = gen(NB, "kidz", [few, odd], { grade: "4th Grade" }), b = gen(NB0, "kidz", [few, odd], { grade: "4th Grade" });
  ok("under three usable words (two learned; names with digits, accents or two letters) → no game, identical", a.student === b.student && a.parent === b.parent && UG.game(few, O("4th Grade")) === null && UG.game(odd, O("4th Grade")) === null);
  ["lincoln", "ellis", "lucy", "kidz", "libk"].forEach(kid => { const x = gen(NB, kid, [], { grade: "4th Grade" }), y = gen(NB0, kid, [], { grade: "4th Grade" }); ok(kid + ": no units → identical", x.student === y.student && x.parent === y.parent); });
}

console.log("── the words ──");
{ const c = UG.cards(A, 10).map(x => x.name);
  ok("learned cards, the latest first, then this week's; a name too long for the grid is left out; never a card still to come", c.join("|") === "Chorus frog|Tree frog|Newt|Peeper|Bullfrog|Tadpole|Toad|Wood frog|Frogs new" && c.indexOf("SOONCARD") < 0, c);
  ok("12 letters fit the 12×12 grid", UG.cards(A, 12).map(x => x.word).indexOf("CRICKETFROG") >= 0 && UG.cards(A, 12)[0].word === "LEOPARDFROG");
  const d = UG.cards({ learned: [{ name: "Frog" }, { name: "Bullfrog" }, { name: "frog" }, { name: "Sea lion" }, { name: "O'Hara" }, { name: "St. Paul" }], learning: [] }, 10).map(x => x.word);
  ok("a word inside another, or the same word twice, is used once; spaces, dots and apostrophes are dropped from the grid word", d.join("|") === "STPAUL|OHARA|SEALION|FROG", d);
}

console.log("── by grade ──");
{ const L = g => UG.level(g);
  ok("Pre-K, K and no grade → none; 1st–2nd 8×8; 3rd–5th 10×10; 6th–12th 12×12", L("Pre-K") === null && L("Kindergarten") === null && L("") === null && L(undefined) === null &&
    [1, 2].every(n => L(n + "nd Grade").size === 8) && [3, 4, 5].every(n => L(n + "th Grade").size === 10) && [6, 7, 8, 12].every(n => L(n + "th Grade").size === 12));
  ok("words: 5, 6, 8; directions: 2 (across, down), 4 (+ diagonals), 8 (+ backwards)", [L("1st Grade"), L("4th Grade"), L("7th Grade")].map(l => l.n + "/" + l.dirs.length).join() === "5/2,6/4,8/8");
  const dirOk = (G) => G.at.every(a => G.lvl.dirs.some(d => d[0] === a.d[0] && d[1] === a.d[1]));
  let bad = [], total = 0;
  ["1st Grade", "2nd Grade", "3rd Grade", "5th Grade", "6th Grade", "8th Grade"].forEach(g => { for (let wk = 1; wk <= 40; wk++) [A, B].forEach(u => {
    const G = UG.game(u, O(g, wk, "kid" + (wk % 3))); total++;
    if (!G) { bad.push([g, wk, u.unitId, "none"]); return; }
    const n = G.lvl.size, lines = UG.lines(G.grid);
    if (G.grid.length !== n || G.grid.some(r => r.length !== n || r.some(ch => !/^[A-Z]$/.test(ch)))) bad.push([g, wk, "shape"]);
    if (G.cards.length < 3 || G.cards.length > G.lvl.n || G.at.length !== G.cards.length) bad.push([g, wk, "count"]);
    G.at.forEach(a => { let s = ""; for (let k = 0; k < a.word.length; k++) s += (G.grid[a.r + a.d[0] * k] || [])[a.c + a.d[1] * k]; if (s !== a.word) bad.push([g, wk, "placed", a.word]); });
    if (!dirOk(G)) bad.push([g, wk, "direction"]);
    G.cards.forEach(c => { let hits = 0; lines.forEach(l => { let p = l.indexOf(c.word); while (p >= 0) { hits++; p = l.indexOf(c.word, p + 1); } }); if (hits !== 1) bad.push([g, wk, "found " + hits + " times", c.word]); });
    UG.BAD.forEach(b => { if (G.cards.every(c => c.word.indexOf(b) < 0) && lines.some(l => l.indexOf(b) >= 0)) bad.push([g, wk, "rude", b]); });
  }); });
  ok(total + " puzzles (6 grades × 40 weeks × 2 units): a game every time; every word placed once, in an allowed direction, found nowhere else; no rude word in any line", bad.length === 0, bad.slice(0, 5));
  const g1 = UG.game(A, O("4th Grade", 16, "kida")), g2 = UG.game(A, O("4th Grade", 16, "kida")), g3 = UG.game(A, O("4th Grade", 17, "kida")), g4 = UG.game(A, O("4th Grade", 16, "kidb"));
  const flat = G => G.grid.map(r => r.join("")).join("/");
  ok("the same kid, unit and week → the same grid; another week or another kid → another grid", flat(g1) === flat(g2) && flat(g1) !== flat(g3) && flat(g1) !== flat(g4));
}

console.log("── three kinds, turned week by week ──");
{ const kinds = (u, g) => [16, 17, 18, 19, 20, 21].map(wk => UG.game(u, O(g, wk)).kind);
  ok("no pictures of their own: 4th grade turns word list ↔ clue list, 1st grade is always the word list (no clues before 3rd)", new Set(kinds(A, "4th Grade")).size === 2 && kinds(A, "4th Grade").every((k, i, a) => !i || k !== a[i - 1]) && kinds(A, "4th Grade").every(k => k === "list" || k === "clues") && kinds(A, "1st Grade").every(k => k === "list"), [kinds(A, "4th Grade"), kinds(A, "1st Grade")]);
  const PIC = unit("pc", "Pics", NAMES_B); PIC.learned.forEach((m, i) => { m.portrait = { img: "data:image/png;base64,PIC" + i }; }); PIC.learning[0].portrait = { img: "data:image/png;base64,PICNEW" };
  ok("every card pictured: 1st grade turns word list, picture list and the picture-to-name match (UGYOUNG); 4th grade turns the three word searches", [...new Set(kinds(PIC, "1st Grade"))].sort().join() === "list,match,pics" && [...new Set(kinds(PIC, "4th Grade"))].sort().join() === "clues,list,pics", [kinds(PIC, "1st Grade"), kinds(PIC, "4th Grade")]);
  const SAME = unit("sm", "Same", NAMES_B); SAME.learned.forEach(m => { m.bio = "It is found in the ground and people build with it."; });
  const THIN = unit("th", "Thin", NAMES_B); THIN.learned.forEach(m => { m.bio = "A rock."; });
  ok("clues that would read the same, or cards with no real story → no clue list", kinds(SAME, "4th Grade").every(k => k === "list") && kinds(THIN, "4th Grade").every(k => k === "list"));
  ok("a clue is the card's story with its name blanked (plural too), one line's worth", UG.clue({ name: "Wood frog", bio: "The wood frog freezes solid in winter. Wood frogs thaw in spring and hop away, which is a long story that keeps going on and on for a while." }).indexOf("The _____ freezes solid in winter. _____ thaw in spring") === 0 &&
    UG.clue({ name: "Wood frog", bio: "x ".repeat(200) }).length <= 97 && !/wood|frog/i.test(UG.clue({ name: "Wood frog", bio: "The wood frog freezes. WOOD FROGS thaw." })));
  const wkOf = (u, g, kind) => [16, 17, 18, 19, 20, 21].find(wk => UG.game(u, O(g, wk, "Student")).kind === kind);
  const visible = h => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
  const pageOf = h => { const i = h.indexOf('data-ug="'); return visible(h.slice(h.lastIndexOf('<div class="page"', i), h.indexOf('<div class="page-label">', i) > 0 ? h.indexOf('<div class="page-label">', i) : h.length)); };
  const wC = wkOf(B, "4th Grade", "clues"), hC = gen(NB, "kidz", [B], { grade: "4th Grade", weekNum: "week" + wC, nbKid: "Student" }).student;
  ok("clue week: the kid's page shows the clues and never the words", hC.indexOf('data-ug="clues"') > 0 && pageOf(hC).indexOf("Work out each clue") > 0 && NAMES_B.every(n => !new RegExp("\\b" + n + "\\b", "i").test(pageOf(hC).replace(/Rocks new/g, ""))), wC);
  const wP = wkOf(PIC, "1st Grade", "pics"), hP = gen(NB, "kidz", [PIC], { grade: "1st Grade", weekNum: "week" + wP, nbKid: "Student" }).student;
  ok("picture week: the kid's page shows the pictures and never the words", hP.indexOf('data-ug="pics"') > 0 && pageOf(hP).indexOf("Name each picture") > 0 && cnt(hP, "data:image/png;base64,PIC") >= 3 && NAMES_B.every(n => !new RegExp("\\b" + n + "\\b", "i").test(pageOf(hP))), wP);
  const wL = wkOf(B, "4th Grade", "list"), hL = gen(NB, "kidz", [B], { grade: "4th Grade", weekNum: "week" + wL, nbKid: "Student" }).student;
  ok("word-list week: the words to find are listed with a box each", hL.indexOf('data-ug="list"') > 0 && pageOf(hL).indexOf("Find these 6 words.") > 0 && pageOf(hL).indexOf("Jade") > 0);
}

console.log("── in the block, and the answers ──");
{ ["lincoln", "ellis", "lucy", "libk", "kidz"].forEach(kid => {
    const ex = (kid === "kidz" || kid === "libk") ? { grade: "7th Grade" } : {}, a = gen(NB, kid, [A, B], ex), b = gen(NB0, kid, [A, B], ex);
    const size = { lincoln: 12, ellis: 10, lucy: 8, libk: 12, kidz: 12 }[kid];
    ok(kid + ": a game in each of the two blocks, sized for the grade (the notebook's own grade when none is set)", cnt(a.student, "data-ug=") === 2 && cnt(a.student, "grid-template-columns:repeat(" + size + ",") === 2 && cnt(b.student, "data-ug=") === 0);
    ok(kid + ": each block still has its one Challenge (now beside the grid), and nothing outside the unit pages moved", cnt(a.student, "🎯 Challenge") === cnt(b.student, "🎯 Challenge") &&
      a.student.replace(/<div class="page-label">Unit Stud[\s\S]*?(?=<div class="page-label">|<\/body>)/g, "").replace(/Unit pages: \d+/g, "") === b.student.replace(/<div class="page-label">Unit Stud[\s\S]*?(?=<div class="page-label">|<\/body>)/g, "").replace(/Unit pages: \d+/g, ""));
    ok(kid + ": the answers print once, at the end of the parent guide, and never in the kid's notebook", cnt(a.parent, '<div class="page-label">Unit word searches — answers</div>') === 1 && a.student.indexOf("word searches — answers") < 0 && cnt(a.student, "#fde68a") === cnt(b.student, "#fde68a") &&
      a.parent.replace(/\n\n<div class="page-label">Unit word searches — answers[\s\S]*?\n<\/div>\n\n/, "") === b.parent && cnt(a.parent.slice(a.parent.indexOf("Unit word searches — answers</div>")), "grid-template-columns:repeat(" + size + ",") === 2);
  });
  const one = gen(NB, "ellis", [A]), one0 = gen(NB0, "ellis", [A]);
  ok("one unit with a game prints as a block page (so the game is there); without a game it is the old page", cnt(one.student, "data-ug=") === 1 && one.student.indexOf("Unit Studies — Week 16 (1/1)") > 0 && one0.student.indexOf("Unit Study — Frogs (1/1)") > 0 && one0.student.indexOf("Unit Studies") < 0);
  const G = UG.game(A, O("4th Grade")), h = UG.H(A, O("4th Grade"));
  ok("the formula: a game block is the grid's height + its title line, in place of the 62px Challenge", h === 20 + G.lvl.size * G.lvl.cell + 3 && UG.blockH(A, O("4th Grade")) === UG.blockH(A, O("")) - 62 + h && UG.H(A, O("")) === 0);
  const esc = unit("ex", "Esc", NAMES_B); esc.learned[0].name = "Flint"; esc.learned.forEach((m, i) => { m.bio = '<b>bold</b> & "quoted" story ' + (i + 1) + " about " + m.name + " that is long enough to be a clue."; });
  const wk = [16, 17].find(w => UG.game(esc, O("4th Grade", w, "Student")).kind === "clues"), he = gen(NB, "kidz", [esc], { grade: "4th Grade", weekNum: "week" + wk, nbKid: "Student" }).student;
  ok("clue text is escaped", he.indexOf("&lt;b>bold&lt;/b> &amp; &quot;quoted&quot;") > 0 && he.slice(he.indexOf("data-ug=")).indexOf("<b>bold") < 0);
  const twice = gen(NB, "lincoln", [A, B]).student === gen(NB, "lincoln", [A, B]).student;
  ok("building twice gives the same notebook (nothing carried over between builds)", twice && cnt(gen(NB, "lincoln", [A, B]).parent, '<div class="page-label">Unit word searches — answers</div>') === 1);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

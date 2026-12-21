// 🧩 UGMORE — the mini crossword and the riddle cards in the unit block's game slot, 3rd grade and up (his asks 2026-12-18:
// "having a variety of more than one thing per grade age is good too … it definitely needs to have some harder things too, but
// it shouldn't be too hard"; "I want them all"). Runs the REAL notebooks.js against a baseline = this tree with the UGMORE block
// and its "// UGMORE" lines taken out (the word search by itself, test_unit_game.js).
//  · below 3rd grade, with no grade, with games off, or with cards that have no stories → BYTE FOR BYTE the notebook without the block;
//  · from 3rd grade the word search, the crossword and the riddle cards take turns week by week, and the word search's own
//    kinds still take turns on its weeks;
//  · the crossword: 3 to 5 words (6 from 6th), every word crossing another, no two side by side, inside 9 (10) rows × 13; the
//    numbers follow reading order; the kid's page has the clues and the empty boxes — no word bank, no letters;
//  · the riddle cards: 3 (4 from 6th), learned cards first, the name blanked; the kid's page never prints an answer;
//  · only learned and this-week cards — never a card still to come;
//  · both are as tall as the word search (the block's height formula is unchanged) and keep the block's one Challenge;
//  · Mom's adjust (UNITGAMEPICK) has a switch for each of the two games; a kind switched off is left out of the turn;
//  · the answers print on the PARENT guide's answers page only; the same kid/unit/week = the same game; nothing is written.
//   run: node test_unit_more.js
const fs = require("fs"), path = require("path");
// ✋ UNITDO (the hands-on box, which names a card on the kid's page) is taken out first, as test_unit_game.js does; test_unit_do.js
// checks the box and the game slot together.
const rawSrc = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), nbSrc = require("./test_fixtures/unit_code_out.js").nb(require("./test_fixtures/unit_do_out.js").nb(rawSrc));   // 🔐 UGCODE (the secret code, newer) joins the turn: taken out first, test_unit_code.js checks the turn with it
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const n0 = nbSrc.indexOf("  // UGMORE_START"), n1 = nbSrc.indexOf("  // UGMORE_END\n");
ok("notebooks.js: one UGMORE block, after UNITGAME (right after it once the hands-on box is taken out)", n0 > 0 && n1 > n0 && cnt(rawSrc, "// UGMORE_START") === 1 && rawSrc.indexOf("  // UGMORE_START") > rawSrc.indexOf("  // UNITGAME_END\n") && nbSrc.lastIndexOf("  // UNITGAME_END\n", n0) + "  // UNITGAME_END\n".length === n0);
const blk = nbSrc.slice(n0, n1), code = blk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i.test(code.replace(/UNIT_INSERT_THEMES\.[a-z]+/g, "")));
ok("no database call (read-only), no 🔀", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|firebase/i.test(blk) && blk.indexOf("\u{1F500}") < 0);
const hooks = nbSrc.split("\n").filter(l => /   \/\/ UGMORE$/.test(l));
ok("four hook lines, each guarded: the picker in ugGame, the page, the answers cell, the answers page's name", hooks.length === 4 && /typeof uxPick === "function"/.test(hooks[0]) && /if \(G\.html\)/.test(hooks[1]) && /if \(G\.key\)/.test(hooks[2]) && /typeof uxKeyName === "function"/.test(hooks[3]), hooks.length);
const strip = s => (s.slice(0, n0) + s.slice(n1 + "  // UGMORE_END\n".length)).split("\n").filter(l => !/   \/\/ UGMORE$/.test(l)).join("\n");
ok("the stripped file has no trace of the two games", !/ux[A-Z]\w*\(|UX_|UGMORE/.test(strip(nbSrc)));
const load = s => { const w = { haNbTypeOf: () => "" }; (new Function("window", "document", s))(w, undefined); return w; };
const NB = load(nbSrc).HoweNotebooks, NB0 = load(strip(nbSrc)).HoweNotebooks;
const UX = load(nbSrc.slice(0, n1) + "  window.__ux = { game: ugGame, H: ugH, lay: uxLay, clueable: uxClueable, story: uxStory, cards: ugCards, level: ugLevel };\n" + nbSrc.slice(n1)).__ux;
const UG0 = load(strip(nbSrc).replace("  // UNITGAME_END\n", "  window.__ug = { game: ugGame, H: ugH };\n  // UNITGAME_END\n")).__ug;
ok("library loads, with and without the block", !!NB && !!NB0 && !!UX && !!UG0);

const DAYS5 = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const mk = (kid, units, extra) => Object.assign({ weekData: { dates, tasks: DAYS5.map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" })) }, weekNum: "week16",
  weekDates: "Dec 14–18, 2026", extraPages: {}, prevSummary: {}, pace: [], units: JSON.parse(JSON.stringify(units)), spelling: null, nbKidName: "Student", masteryItems: [], reviewCap: 2 }, extra || {});
const NAMES_A = ["Wood frog", "Toad", "Tadpole", "Bullfrog", "Peeper", "Newt", "Tree frog", "Cricket frog", "Chorus frog", "Leopard frog"];
const NAMES_B = ["Granite", "Marble", "Slate", "Quartz", "Basalt", "Pumice", "Shale", "Flint", "Opal", "Jade"];
const STORY = (n, i) => "The " + n.toLowerCase() + " is number " + (i + 1) + " on the list and every " + n.toLowerCase() + " has its own story to tell.";
const unit = (id, title, names, o) => Object.assign({ unitId: id, title, emoji: "🐸", days: {}, learning: [{ name: title + " new", group: "G", sub: "", bio: "A new one.", portrait: { emoji: "🐸" } }],
  learned: names.map((n, i) => ({ name: n, group: "G", bio: STORY(n, i), portrait: { emoji: "🐸" } })), next: [{ name: "SOONCARD", bio: "The sooncard is still to come and nobody has met the sooncard yet." }, { name: "Later" }], extras: [], activities: [] }, o || {});
const A = unit("fr", "Frogs", NAMES_A), B = unit("rk", "Rocks", NAMES_B);
const gen = (N, kid, units, extra) => N.generate(kid, mk(kid, units, extra));
const O = (grade, wk, seed, off) => ({ grade, weekNum: wk == null ? 16 : wk, seed: seed || "kid", off: !!off });
const WEEKS = Array.from({ length: 40 }, (_, i) => i + 1);

console.log("── nothing changes where the two games do not belong ──");
[[{}, "no grade known"], [{ grade: "Pre-K" }, "Pre-K"], [{ grade: "Kindergarten" }, "Kindergarten"], [{ grade: "1st Grade" }, "1st grade"], [{ grade: "2nd Grade" }, "2nd grade"], [{ grade: "4th Grade", unitGames: { off: true } }, "games switched off"]].forEach(([ex, lbl]) => {
  const a = gen(NB, "kidz", [A, B], ex), b = gen(NB0, "kidz", [A, B], ex);
  ok(lbl + ": identical to the notebook without the block (student and parent)", a.student === b.student && a.parent === b.parent && !/data-ug="(cross|riddle)"/.test(a.student));
});
{ const THIN = unit("th", "Thin", NAMES_B); THIN.learned.forEach(m => { m.bio = "A rock."; });
  const SAME = unit("sm", "Same", NAMES_B); SAME.learned.forEach(m => { m.bio = "It is found in the ground and people build with it."; });
  let same = true; [16, 17, 18, 19, 20, 21].forEach(wk => { const ex = { grade: "5th Grade", weekNum: "week" + wk }, a = gen(NB, "kidz", [THIN, SAME], ex), b = gen(NB0, "kidz", [THIN, SAME], ex); if (a.student !== b.student || a.parent !== b.parent) same = false; });
  ok("cards with no real story, or stories that all read the same → the word search as it was, every week", same && WEEKS.every(wk => UX.game(THIN, O("5th Grade", wk)).kind === "list" && UX.game(SAME, O("5th Grade", wk)).kind === "list"));
  ["lincoln", "ellis", "lucy", "julian"].forEach(kid => { const x = gen(NB, kid, [], {}), y = gen(NB0, kid, [], {}); ok(kid + ": no units → identical", x.student === y.student && x.parent === y.parent); });
  const lucy = gen(NB, "lucy", [A, B]), lucy0 = gen(NB0, "lucy", [A, B]);
  ok("a 1st-grade notebook with units: identical (its word search is untouched)", lucy.student === lucy0.student && lucy.parent === lucy0.parent);
}

console.log("── taking turns ──");
{ const kinds = (u, g, seed) => WEEKS.map(wk => UX.game(u, O(g, wk, seed)).kind);
  ["3rd Grade", "4th Grade", "5th Grade", "6th Grade", "8th Grade", "12th Grade"].forEach(g => {
    const k = kinds(A, g), big = k.map(x => x === "cross" || x === "riddle" ? x : "search");
    ok(g + ": word search, crossword, riddle cards — one each in every three weeks, never the same game two weeks running", big.every((x, i) => i < 2 || new Set(big.slice(i - 2, i + 1)).size === 3), big.slice(0, 9));
    const sub = k.filter(x => x !== "cross" && x !== "riddle");
    ok(g + ": on its weeks the word search still turns its own kinds (word list ↔ clue list)", sub.every((x, i) => !i || x !== sub[i - 1]) && new Set(sub).size === 2, sub.slice(0, 6));
  });
  ok("1st and 2nd grade: always the word search", ["1st Grade", "2nd Grade"].every(g => kinds(A, g).every(x => x === "list")));
  const PIC = unit("pc", "Pics", NAMES_B); PIC.learned.forEach((m, i) => { m.portrait = { img: "data:image/png;base64,PIC" + i }; }); PIC.learning[0].portrait = { img: "data:image/png;base64,PICNEW" };
  ok("every card pictured, 4th grade: five different games over the weeks (three word searches, crossword, riddle cards)", new Set(kinds(PIC, "4th Grade")).size === 5, kinds(PIC, "4th Grade").slice(0, 9));
  const flat = G => JSON.stringify([G.kind, G.cards.map(c => c.word), G.cross && G.cross.at.map(p => [p.word, p.r, p.c, p.dn])]);
  const wc = WEEKS.find(wk => UX.game(A, O("4th Grade", wk, "kida")).kind === "cross");
  ok("the same kid, unit and week → the same game; another kid → another crossword", flat(UX.game(A, O("4th Grade", wc, "kida"))) === flat(UX.game(A, O("4th Grade", wc, "kida"))) &&
    ["kidb", "kidc", "kidd", "kide"].some(s => flat(UX.game(A, O("4th Grade", wc, s))) !== flat(UX.game(A, O("4th Grade", wc, "kida")))));
}

console.log("── the crossword ──");
{ let bad = [], total = 0, sizes = {};
  ["3rd Grade", "5th Grade", "6th Grade", "9th Grade"].forEach(g => { WEEKS.forEach(wk => [A, B].forEach(u => ["k1", "k2"].forEach(seed => {
    const G = UX.game(u, O(g, wk, seed)); if (!G || G.kind !== "cross") return; total++;
    const X = G.cross, older = UX.level(g).from >= 6, max = older ? 6 : 5, rows = older ? 10 : 9, cell = {}, dir = {}, tag = [g, wk, u.unitId, seed];
    sizes[X.at.length] = (sizes[X.at.length] || 0) + 1;
    if (X.at.length < 3 || X.at.length > max) bad.push(tag.concat("count " + X.at.length));
    if (X.rows > rows || X.cols > 13 || X.rows < 1) bad.push(tag.concat("size " + X.rows + "x" + X.cols));
    if (new Set(X.at.map(p => p.word)).size !== X.at.length) bad.push(tag.concat("a word twice"));
    X.at.forEach(p => { for (let k = 0; k < p.word.length; k++) { const r = p.r + (p.dn ? k : 0), c = p.c + (p.dn ? 0 : k), key = r + "," + c;
      if (r < 0 || c < 0 || r >= X.rows || c >= X.cols) bad.push(tag.concat("off the grid"));
      if (cell[key] && cell[key] !== p.word[k]) bad.push(tag.concat("two letters in one box"));
      cell[key] = p.word[k]; dir[key] = (dir[key] || "") + (p.dn ? "d" : "a"); } });
    if (Object.keys(dir).some(k => dir[k] === "aa" || dir[k] === "dd")) bad.push(tag.concat("two words on one line overlap"));
    // every run of two or more letters, across and down, must be one of the placed words (so nothing sits side by side by accident)
    const runs = [];
    for (let r = 0; r < X.rows; r++) { let s = ""; for (let c = 0; c <= X.cols; c++) { const ch = cell[r + "," + c]; if (ch) s += ch; else { if (s.length > 1) runs.push("a:" + s); s = ""; } } }
    for (let c = 0; c < X.cols; c++) { let s = ""; for (let r = 0; r <= X.rows; r++) { const ch = cell[r + "," + c]; if (ch) s += ch; else { if (s.length > 1) runs.push("d:" + s); s = ""; } } }
    const want = X.at.map(p => (p.dn ? "d:" : "a:") + p.word).sort().join(), got = runs.sort().join();
    if (want !== got) bad.push(tag.concat("runs", got, want));
    X.at.forEach(p => { let crossed = 0; for (let k = 0; k < p.word.length; k++) if (dir[(p.r + (p.dn ? k : 0)) + "," + (p.c + (p.dn ? 0 : k))].length === 2) crossed++; if (!crossed) bad.push(tag.concat("does not cross", p.word)); });
    // numbers: reading order, one per start box, shared by an across and a down word starting in the same box
    const starts = X.at.slice().sort((a, b) => a.r - b.r || a.c - b.c); let n = 0, last = "";
    starts.forEach(p => { const key = p.r + "," + p.c; if (key !== last) { n++; last = key; } if (p.n !== n) bad.push(tag.concat("number", p.word, p.n, n)); });
    if (G.cards.length !== X.at.length || G.cards.some((c, i) => c.word !== X.at[i].word)) bad.push(tag.concat("cards"));
    if (UX.H(u, O(g, wk, seed)) !== UG0.H(u, O(g, wk, seed)) || UX.H(u, O(g, wk, seed)) !== 20 + G.lvl.size * G.lvl.cell + 3) bad.push(tag.concat("height"));
  }))); });
  ok(total + " crosswords: 3 to 5 words (6 from 6th), inside the grid, every word crossing another, no stray letters side by side, numbered in reading order, as tall as the word search", total > 150 && bad.length === 0, bad.slice(0, 4));
  ok("most crosswords carry four words or more", (sizes[3] || 0) < total / 2, sizes);
  ok("words that share no letter cannot cross → no crossword (the turn goes on without it)", UX.lay(["AAA", "BBB", "CCC"], 9, 13, 5, () => 0.5).at.length === 1 &&
    WEEKS.every(wk => UX.game(unit("nx", "Nox", ["Bob", "Did", "Gag", "Huh"], {}), O("4th Grade", wk)).kind !== "cross"));
  const wk = WEEKS.find(w => UX.game(B, O("4th Grade", w, "Student")).kind === "cross"), out = gen(NB, "kidz", [B], { grade: "4th Grade", weekNum: "week" + wk, nbKid: "Student" }), h = out.student;
  const i = h.indexOf('data-ug="cross"'), box = h.slice(i, h.indexOf("🎯 Challenge", i)), text = box.replace(/<[^>]+>/g, " ");
  const G = UX.game(B, O("4th Grade", wk, "Student"));
  ok("the kid's page: the crossword with its clues, Across and Down", i > 0 && /Mini crossword/.test(text) && /Across/.test(text) && /Down/.test(text) && cnt(box, "_____") >= G.cards.length);
  ok("no word bank and no letters: none of the answers is printed anywhere on the kid's unit page", NAMES_B.every(n => !new RegExp("\\b" + n + "\\b", "i").test(h.slice(h.lastIndexOf('<div class="page"', i), i + box.length).replace(/<[^>]+>/g, " ").replace(/Rocks new/g, ""))) && !/font-weight:700;line-height:\d+px;color:#1c1c1e">[A-Z]<\/span>/.test(box));
  ok("one empty box for each letter, a number in each start box", cnt(box, "position:absolute;left:") - cnt(box, "position:absolute;left:1.5px") === new Set([].concat(...G.cross.at.map(p => p.word.split("").map((_, k) => (p.r + (p.dn ? k : 0)) + "," + (p.c + (p.dn ? 0 : k)))))).size &&
    cnt(box, "position:absolute;left:1.5px") === new Set(G.cross.at.map(p => p.n)).size);
  ok("the answers are on the parent's page: the filled grid and each word by its number", out.parent.indexOf("Unit games — answers") > 0 && out.parent.indexOf("Unit word searches — answers") < 0 && G.cards.every(c => out.parent.slice(out.parent.indexOf("Unit games — answers")).indexOf(c.name) > 0) && /<b>Across:<\/b>/.test(out.parent) && out.student.indexOf("games — answers") < 0);
}

console.log("── the riddle cards ──");
{ let bad = [], total = 0;
  ["3rd Grade", "5th Grade", "6th Grade", "9th Grade"].forEach(g => WEEKS.forEach(wk => [A, B].forEach(u => {
    const G = UX.game(u, O(g, wk)); if (!G || G.kind !== "riddle") return; total++;
    const n = UX.level(g).from >= 6 ? 4 : 3, tag = [g, wk, u.unitId];
    if (G.cards.length !== n) bad.push(tag.concat("count " + G.cards.length));
    if (new Set(G.cards.map(c => c.name)).size !== G.cards.length) bad.push(tag.concat("a card twice"));
    if (G.cards.some(c => u.learned.map(m => m.name).indexOf(c.name) < 0)) bad.push(tag.concat("not a learned card", G.cards.map(c => c.name)));
    if (UX.H(u, O(g, wk)) !== UG0.H(u, O(g, wk))) bad.push(tag.concat("height"));
  })));
  ok(total + " riddle weeks: 3 cards (4 from 6th), no card twice, learned cards (this week's story is printed on the block), as tall as the word search", total > 60 && bad.length === 0, bad.slice(0, 4));
  const picks = WEEKS.map(wk => UX.game(A, O("4th Grade", wk))).filter(G => G.kind === "riddle").map(G => G.cards.map(c => c.name).join());
  ok("the cards change from week to week", new Set(picks).size > picks.length / 2, picks.slice(0, 4));
  const NEWONLY = unit("no", "Fresh", ["Granite", "Marble"], { learning: ["Slate", "Quartz"].map((n, i) => ({ name: n, bio: STORY(n, i + 2), portrait: { emoji: "🪨" } })) });
  const gN = WEEKS.map(wk => UX.game(NEWONLY, O("4th Grade", wk))).find(G => G.kind === "riddle");
  ok("fewer than three learned cards with stories → this week's cards join in", !!gN && gN.cards.length === 3 && gN.cards.some(c => c.name === "Slate" || c.name === "Quartz"));
  ok("a riddle is whole sentences of the card's story, the name blanked (plural too)", UX.story({ name: "Wood frog", bio: "The wood frog freezes solid in winter. Wood frogs thaw in spring. " + "This last sentence is far too long to fit on the little card. ".repeat(4) }, 80) === "The _____ freezes solid in winter. _____ thaw in spring." &&
    UX.story({ name: "Toad", bio: "x ".repeat(200) }, 80).length <= 81);
  const wk = WEEKS.find(w => UX.game(B, O("7th Grade", w, "Student")).kind === "riddle"), out = gen(NB, "kidz", [B], { grade: "7th Grade", weekNum: "week" + wk, nbKid: "Student" }), h = out.student;
  const i = h.indexOf('data-ug="riddle"'), page = h.slice(h.lastIndexOf('<div class="page"', i), h.indexOf("</body>", i)).replace(/<[^>]+>/g, " ").replace(/Rocks new/g, "");
  const G = UX.game(B, O("7th Grade", wk, "Student"));
  ok("the kid's page: four cards, each asking which card it is, with a line to write on — and no answer printed", i > 0 && cnt(h, "Which card am I?") === 4 && cnt(h.slice(i), ">I am<") === 4 && G.cards.every(c => !new RegExp("\\b" + c.name + "\\b", "i").test(page)));
  const key = out.parent.slice(out.parent.indexOf("Unit games — answers"));
  ok("the answers are on the parent's page, numbered like the cards", out.parent.indexOf("Unit games — answers") > 0 && G.cards.every((c, k) => key.indexOf("<b>" + (k + 1) + ".</b> " + c.name) > 0) && out.student.indexOf("games — answers") < 0);
}

console.log("── Mom's adjust (UNITGAMEPICK): a switch for each of the two games ──");
{ const OM = (wk, kinds) => Object.assign(O("4th Grade", wk), { games: { kinds } }), K = kinds => WEEKS.map(wk => { const G = UX.game(A, OM(wk, kinds)); return G ? G.kind : "none"; });
  const noCross = K({ cross: "off" }), noRiddle = K({ riddle: "off" });
  ok("the crossword switched off: never a crossword; riddle cards and the word search still take turns", noCross.indexOf("cross") < 0 && noCross.indexOf("riddle") >= 0 && noCross.some(k => k === "list" || k === "clues") && noCross.every((k, i) => !i || (k === "riddle") !== (noCross[i - 1] === "riddle")), noCross.slice(0, 8));
  ok("the riddle cards switched off: never riddle cards; the crossword still comes", noRiddle.indexOf("riddle") < 0 && noRiddle.indexOf("cross") >= 0);
  ok("both switched off: the word search exactly as it is without the block", WEEKS.every(wk => { const o = OM(wk, { cross: "off", riddle: "off" }), a = UX.game(A, o), b = UG0.game(A, o); return a.kind === b.kind && JSON.stringify(a.grid) === JSON.stringify(b.grid); }));
  const only = K({ list: "off", pics: "off", clues: "off" });
  ok("every word search switched off: the crossword and the riddle cards take turns", only.every(k => k === "cross" || k === "riddle") && only.every((k, i) => !i || k !== only[i - 1]), only.slice(0, 6));
  ok("only the crossword left on: a crossword every week; everything off: no game", K({ list: "off", pics: "off", clues: "off", riddle: "off" }).every(k => k === "cross") && K({ list: "off", pics: "off", clues: "off", riddle: "off", cross: "off" }).every(k => k === "none"));
  const idx = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), line = idx.split("\n").filter(l => /^UGP_KINDS\.push\(.*   \/\/ UGMORE$/.test(l));   // this feature's own line (the picture games add theirs after it, UGYOUNG)
  ok("index.html: one line adds the two switches to Mom's list, under the names the notebook uses, after the list is made", line.length === 1 && /\["cross","🧩 Mini crossword",/.test(line[0]) && /\["riddle","❓ Riddle cards",/.test(line[0]) && /   \/\/ UGMORE$/.test(line[0]) && idx.indexOf("UGP_KINDS.push(") > idx.indexOf("const UGP_KINDS=["));
  const U = {}; (new Function("U", idx.slice(idx.indexOf("const UGP_KINDS=["), idx.indexOf("]];", idx.indexOf("const UGP_KINDS=[")) + 3) + "\n" + line[0] + "\nU.k = UGP_KINDS;"))(U);
  ok("Mom's list: the three word searches, then the crossword and the riddle cards", U.k.map(k => k[0]).join() === "list,pics,clues,cross,riddle" && U.k.every(k => k.length === 3 && k.every(x => typeof x === "string" && x)));
}

console.log("── only what the kid has met; in the block ──");
{ let soon = false, n = 0;
  ["4th Grade", "7th Grade"].forEach(g => WEEKS.forEach(wk => [A, B].forEach(u => { const G = UX.game(u, O(g, wk)); n++; if (G.cards.some(c => /sooncard|later/i.test(c.name))) soon = true; })));
  ok(n + " games: never a card still to come", !soon);
  [16, 17, 18].forEach(wk => ["ellis", "lincoln"].forEach(kid => {
    const ex = { weekNum: "week" + wk }, a = gen(NB, kid, [A, B], ex), b = gen(NB0, kid, [A, B], ex);
    const rest = s => s.replace(/<div class="page-label">Unit Stud[\s\S]*?(?=<div class="page-label">|<\/body>)/g, "").replace(/Unit pages: \d+/g, "");
    ok(kid + " week " + wk + ": a game in each block, each block still has its one Challenge, the same pages, and nothing outside the unit pages moved", cnt(a.student, "data-ug=") === 2 && cnt(a.student, "🎯 Challenge") === cnt(b.student, "🎯 Challenge") && cnt(a.student, '<div class="page-label">') === cnt(b.student, '<div class="page-label">') && rest(a.student) === rest(b.student));
    ok(kid + " week " + wk + ": one answers page at the end of the parent guide, and the rest of the guide untouched", cnt(a.parent, '<div class="page-label">Unit ') - cnt(b.parent, '<div class="page-label">Unit ') === 0 && cnt(a.parent, "— answers</div>\n<div class=\"page\">") === cnt(b.parent, "— answers</div>\n<div class=\"page\">") &&
      a.parent.slice(0, a.parent.indexOf('<div class="page-label">Unit games — answers') > 0 ? a.parent.indexOf('<div class="page-label">Unit games — answers') : a.parent.indexOf('<div class="page-label">Unit word searches — answers')) === b.parent.slice(0, b.parent.indexOf('<div class="page-label">Unit word searches — answers')));
  }));
  const kindsSeen = new Set(); [16, 17, 18].forEach(wk => (gen(NB, "ellis", [A, B], { weekNum: "week" + wk }).student.match(/data-ug="\w+"/g) || []).forEach(k => kindsSeen.add(k)));
  ok("over three weeks a 4th-grade notebook prints a word search, a crossword and riddle cards", kindsSeen.has('data-ug="cross"') && kindsSeen.has('data-ug="riddle"') && (kindsSeen.has('data-ug="list"') || kindsSeen.has('data-ug="clues"')), [...kindsSeen]);
  const esc = unit("ex", "Esc", NAMES_B); esc.learned.forEach((m, i) => { m.bio = '<b>bold</b> & "quoted" story ' + (i + 1) + " about " + m.name + " that is long enough to be a clue."; });
  let escOk = true, seen = 0; WEEKS.slice(0, 9).forEach(wk => { const h = gen(NB, "kidz", [esc], { grade: "4th Grade", weekNum: "week" + wk, nbKid: "Student" }).student, i = h.search(/data-ug="(cross|riddle)"/); if (i < 0) return; seen++; if (h.slice(i).indexOf("<b>bold") >= 0 || h.slice(i).indexOf("&lt;b>bold&lt;/b> &amp; &quot;quoted&quot;") < 0) escOk = false; });
  ok("story text is escaped in both games", escOk && seen >= 4, seen);
  ok("building twice gives the same notebook", [16, 17, 18].every(wk => { const x = gen(NB, "lincoln", [A, B], { weekNum: "week" + wk }), y = gen(NB, "lincoln", [A, B], { weekNum: "week" + wk }); return x.student === y.student && x.parent === y.parent; }));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

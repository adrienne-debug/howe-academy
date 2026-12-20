// 🔐 UGCODE — the secret code in the unit block's game slot, 3rd grade and up (his asks 2026-12-18: "it definitely needs to have
// some harder things too, but it shouldn't be too hard"; "I want them all"). Runs the REAL notebooks.js against a baseline = this
// tree with the UGCODE block and its "// UGCODE" line taken out (test_fixtures/unit_code_out.js).
//  · below 3rd grade, under three usable names, games off, or Mom's "code" switch off = BYTE FOR BYTE the notebook without the block;
//  · from 3rd grade it takes its turn with the word search, the crossword and the riddle cards;
//  · every letter has its own number 1–26; each name decodes back to itself; the name is never printed in the kid's game;
//  · 3 names (4 from 6th grade); learned cards first, never a card still to come; key in number order (3rd–5th) or ABC order (6th up);
//  · as tall as the word search it takes turns with; answers only in the PARENT guide; seeded; escaped; nothing is written.
//   run: node test_unit_code.js
const fs = require("fs"), path = require("path");
const rawSrc = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), FX = require("./test_fixtures/unit_code_out.js");
const nbSrc = require("./test_fixtures/unit_do_out.js").nb(rawSrc);   // ✋ UNITDO (the hands-on box) is taken out first: test_unit_do.js checks the box and the game slot together
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const n0 = nbSrc.indexOf("  // UGCODE_START"), n1 = nbSrc.indexOf("  // UGCODE_END\n");
ok("notebooks.js: one UGCODE block, after the games it takes turns with (UGMORE)", n0 > 0 && n1 > n0 && cnt(rawSrc, "// UGCODE_START") === 1 && n0 > nbSrc.indexOf("  // UGMORE_END\n") && nbSrc.indexOf("  // UGMORE_END\n") > 0);
const blk = nbSrc.slice(n0, n1), code = blk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i.test(code.replace(/UNIT_INSERT_THEMES\.[a-z]+/g, "")));
ok("no database call (read-only), no 🔀", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|firebase/i.test(blk) && blk.indexOf("\u{1F500}") < 0);
const hooks = nbSrc.split("\n").filter(l => /   \/\/ UGCODE$/.test(l));
ok("one guarded hook line outside the block (the answers page's name); the game joins the turn from inside its own block", hooks.length === 1 && /typeof ucKeyName === "function"/.test(hooks[0]) && /typeof UX_GAMES !== "undefined"/.test(blk));
const strip = FX.nb;
ok("the stripped file has no trace of the game", !/ucCode|ucKeyName|UGCODE/.test(strip(nbSrc)) && strip(strip(nbSrc)) === strip(nbSrc));
const load = s => { const w = { haNbTypeOf: () => "" }; (new Function("window", "document", s))(w, undefined); return w; };
const NB = load(nbSrc).HoweNotebooks, NB0 = load(strip(nbSrc)).HoweNotebooks;
const UC = load(nbSrc.slice(0, n1) + "  window.__uc = { game: ugGame, H: ugH };\n" + nbSrc.slice(n1)).__uc;
const UC0 = (s => load(s.slice(0, s.indexOf("  // UGMORE_END\n")) + "  window.__uc = { game: ugGame, H: ugH };\n" + s.slice(s.indexOf("  // UGMORE_END\n"))).__uc)(strip(nbSrc));
ok("library loads, with and without the block", !!NB && !!NB0 && !!UC && !!UC0);

const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const mk = (units, extra) => Object.assign({ weekData: { dates, tasks: [] }, weekNum: "week16", weekDates: "Dec 14–18, 2026", extraPages: {}, prevSummary: {}, pace: [],
  units: JSON.parse(JSON.stringify(units)), spelling: null, nbKidName: "Student", masteryItems: [], reviewCap: 2 }, extra || {});
const gen = (N, kid, units, extra) => N.generate(kid, mk(units, extra));
const NAMES = ["Wood frog", "Toad", "Tadpole", "Bullfrog", "Peeper", "Newt", "Tree frog", "Cricket frog", "Chorus frog"];
const unit = (id, title, names) => ({ unitId: id, title, emoji: "🐸", days: {}, learning: [{ name: names[0], group: "", bio: "This week's one.", portrait: null }],
  learned: names.slice(1).map((n, i) => ({ name: n, group: "", bio: "", portrait: null })), next: [{ name: "Zebra", portrait: null }], extras: [], activities: [] });
const A = unit("fr", "Frogs", NAMES), B = unit("rk", "Rocks", ["Granite", "Marble", "Slate", "Quartz", "Basalt", "Pumice", "Shale"]);
const O = (grade, wk, seed, games) => ({ grade, weekNum: wk == null ? 16 : wk, seed: seed || "kid", off: false, games: games || null });
const WEEKS = Array.from({ length: 24 }, (_, i) => i + 1);
const kinds = (u, g, games) => WEEKS.map(wk => { const G = UC.game(u, O(g, wk, "kid", games)); return G ? G.kind : "none"; });

console.log("── who gets it, and when ──");
{ ["1st Grade", "2nd Grade", "Kindergarten", "Pre-K", ""].forEach(g => ok((g || "no grade") + ": never a secret code, and every week's game is the one without the block",
    kinds(A, g).indexOf("code") < 0 && WEEKS.every(wk => JSON.stringify(UC.game(A, O(g, wk))) === JSON.stringify(UC0.game(A, O(g, wk))))));
  ["3rd Grade", "5th Grade", "6th Grade", "8th Grade"].forEach(g => { const k = kinds(A, g);
    ok(g + ": the secret code takes its turn with the word search (cards with no stories: just those two), never two weeks running", k.indexOf("code") >= 0 && k.some(x => x === "list") && k.every((x, i) => !i || !(x === "code" && k[i - 1] === "code")) && cnt(k.join(), "code") === 12, k.slice(0, 8)); });
  ok("Mom's \"code\" switch off: every week's game is the one without the block; her unit switch and main switch: no game", WEEKS.every(wk => { const o = O("4th Grade", wk, "kid", { kinds: { code: "off" } }), a = UC.game(A, o), b = UC0.game(A, o); return a.kind === b.kind && JSON.stringify(a.grid) === JSON.stringify(b.grid); }) &&
    kinds(A, "4th Grade", { units: { fr: "off" } }).every(x => x === "none") && kinds(A, "4th Grade", { off: true }).every(x => x === "none"));
  ok("every other kind switched off: the secret code every week", kinds(A, "4th Grade", { kinds: { list: "off", pics: "off", clues: "off", cross: "off", riddle: "off" } }).every(x => x === "code"));
  const two = unit("tw", "Two", ["Aa1", "Toad", "Newt"]);
  ok("under three usable names: no game", kinds(two, "4th Grade").every(x => x === "none"));
}

console.log("── the code itself ──");
{ const bad = []; let n = 0;
  ["3rd Grade", "4th Grade", "6th Grade", "8th Grade"].forEach(g => [A, B].forEach(u => WEEKS.forEach(wk => { const o = O(g, wk, "kid" + (wk % 3)), G = UC.game(u, o); if (!G || G.kind !== "code") return; n++;
    const nums = Object.keys(G.code).map(k => G.code[k]).sort((a, b) => a - b);
    if (Object.keys(G.code).join("") !== "ABCDEFGHIJKLMNOPQRSTUVWXYZ" || nums.join() !== Array.from({ length: 26 }, (_, i) => i + 1).join()) bad.push([g, wk, "key"]);
    const want = /^[68]/.test(g) ? 4 : 3; if (G.cards.length !== want || new Set(G.cards.map(c => c.word)).size !== want) bad.push([g, wk, "count", G.cards.length]);
    const names = u.learned.map(m => m.name); if (G.cards.some(c => names.indexOf(c.name) < 0)) bad.push([g, wk, "not a learned card", G.cards.map(c => c.name)]);
    const h = G.html(null, "<i>CH</i>"), rows = h.split(/<b style="width:14px[^>]*>\d\.<\/b>/).slice(1);
    const inv = {}; Object.keys(G.code).forEach(k => { inv[G.code[k]] = k; });
    rows.forEach((r, i) => { const dec = (r.match(/text-align:center;color:#1c1c1e">(\d+)<\/div>/g) || []).map(x => inv[+/>(\d+)</.exec(x)[1]]).join(""); if (dec !== G.cards[i].word) bad.push([g, wk, "decodes to", dec, G.cards[i].word]); });
    if (rows.length !== want) bad.push([g, wk, "rows"]);
    const vis = h.replace(/<[^>]+>/g, " "); if (G.cards.some(c => new RegExp("\\b" + c.name + "\\b", "i").test(vis))) bad.push([g, wk, "name printed"]);
    const abc = /^[68]/.test(g), keyTop = (h.match(/font-weight:800;line-height:14px;color:#1c1c1e">([^<]+)</g) || []).map(x => />([^<]+)</.exec(x)[1]);
    if (keyTop.join(",") !== (abc ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("") : Array.from({ length: 26 }, (_, i) => i + 1)).join(",")) bad.push([g, wk, "key order", keyTop.slice(0, 4)]);
    if (h.indexOf('style="height:' + (20 + G.lvl.size * G.lvl.cell + 3) + 'px') < 0 || cnt(h, "<i>CH</i>") !== 1 || UC.H(u, o) !== UC0.H(u, O(g, wk, "kid" + (wk % 3), { kinds: { cross: "off", riddle: "off" } }))) bad.push([g, wk, "height"]);
    const key = G.key().replace(/<[^>]+>/g, " "); if (!G.cards.every(c => key.indexOf(c.name) >= 0)) bad.push([g, wk, "answers"]);
  })));
  ok(n + " secret codes (4 grades × 24 weeks × 2 units): 26 letters ↔ 26 numbers; 3 names (4 from 6th), all learned cards; every row decodes to its name; no name printed; key in number order (3rd–5th) or ABC order (6th up); as tall as the word search; the answers name each one", n > 80 && bad.length === 0, bad.slice(0, 5));
  const f = G => JSON.stringify([G.code, G.cards.map(c => c.word)]), wk = WEEKS.find(w => UC.game(A, O("4th Grade", w)).kind === "code"), wk2 = WEEKS.find(w => w > wk && UC.game(A, O("4th Grade", w)).kind === "code");
  ok("the same kid, unit and week → the same code; another week or another kid → another key", f(UC.game(A, O("4th Grade", wk))) === f(UC.game(A, O("4th Grade", wk))) && f(UC.game(A, O("4th Grade", wk))) !== f(UC.game(A, O("4th Grade", wk2))) && f(UC.game(A, O("4th Grade", wk, "kida"))) !== f(UC.game(A, O("4th Grade", wk, "kidb"))));
  const few = unit("fw", "Few", ["Toad", "Newt", "Frog"]), Gf = WEEKS.map(w => UC.game(few, O("4th Grade", w))).find(G => G && G.kind === "code");
  ok("fewer than three learned names: this week's card may be used; a card still to come never is", !!Gf && Gf.cards.length === 3 && Gf.cards.every(c => c.name !== "Zebra"));
}

console.log("── on the page, and the answers ──");
{ const wkOf = (kid, extra) => WEEKS.find(w => gen(NB, kid, [A, B], Object.assign({ weekNum: "week" + w }, extra)).student.indexOf('data-ug="code"') > 0);
  const w = wkOf("ellis"), a = gen(NB, "ellis", [A, B], { weekNum: "week" + w }), b = gen(NB0, "ellis", [A, B], { weekNum: "week" + w });
  ok("4th grade notebook: a secret code week prints the game in the block; without the block the same block holds another game", !!w && a.student.indexOf("🔐 Secret code") > 0 && b.student.indexOf("🔐 Secret code") < 0 && cnt(a.student, "data-ug=") === cnt(b.student, "data-ug="));
  ok("each block keeps its one Challenge, and nothing outside the unit pages moved", cnt(a.student, "🎯 Challenge") === cnt(b.student, "🎯 Challenge") &&
    a.student.replace(/<div class="page-label">Unit Stud[\s\S]*?(?=<div class="page-label">|<\/body>)/g, "") === b.student.replace(/<div class="page-label">Unit Stud[\s\S]*?(?=<div class="page-label">|<\/body>)/g, ""));
  const key = a.parent.slice(a.parent.indexOf('<div class="page-label">Unit games — answers</div>'));
  ok("the answers print once, on the parent guide's games page, and never in the kid's notebook", cnt(a.parent, '<div class="page-label">Unit games — answers</div>') === 1 && key.indexOf("🔐 Secret code") > 0 && key.indexOf("A secret code lists its answers.") > 0 && a.student.indexOf("answers</div>") < 0 && a.student.indexOf("A secret code lists") < 0);
  const lucy = WEEKS.slice(0, 6).every(x => { const p = gen(NB, "lucy", [A, B], { weekNum: "week" + x }), q = gen(NB0, "lucy", [A, B], { weekNum: "week" + x }); return p.student === q.student && p.parent === q.parent; });
  const off = WEEKS.slice(0, 6).every(x => { const e = { weekNum: "week" + x, unitGames: { kinds: { code: "off" } } }, p = gen(NB, "ellis", [A, B], e), q = gen(NB0, "ellis", [A, B], e); return p.student === q.student && p.parent === q.parent; });
  ok("1st grade notebook, and a 4th grader with Mom's switch off: byte for byte the notebook without the block", lucy && off);
  const X = unit("xx", 'Es<c> & "q"', ["Toad", "Newt", "Frog", "Peeper"]), wx = WEEKS.find(x => gen(NB, "ellis", [X], { weekNum: "week" + x }).student.indexOf('data-ug="code"') > 0), hx = gen(NB, "ellis", [X], { weekNum: "week" + wx });
  ok("the unit's title is escaped on the answers page", !!wx && hx.parent.indexOf("Es&lt;c> &amp; &quot;q&quot;") > 0 && hx.parent.slice(hx.parent.indexOf("Unit games — answers")).indexOf("Es<c>") < 0);
  ok("building twice gives the same notebook", gen(NB, "ellis", [A, B], { weekNum: "week" + w }).student === a.student && gen(NB, "ellis", [A, B], { weekNum: "week" + w }).parent === a.parent);
  const idx = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), line = idx.split("\n").filter(l => /^UGP_KINDS\.push\(.*   \/\/ UGCODE$/.test(l));
  ok("index.html: one line adds the switch to Mom's 🎲 Unit games card, under the name the notebook uses, after the list is made", line.length === 1 && /\["code","🔐 Secret code","[^"]+"\]/.test(line[0]) && idx.indexOf(line[0]) > idx.indexOf("const UGP_KINDS=["));
  ok("the fixture takes those lines out again, and is in the control chain", FX.out(idx).indexOf("UGCODE") < 0 && FX.out(idx).length < idx.length && FX.out(FX.out(idx)) === FX.out(idx) && typeof FX.controlChain === "string" && !!FX.controlChain);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

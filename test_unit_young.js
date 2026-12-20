// ✏️ UGYOUNG — picture games for the youngest in each unit's block: match and "which one does not belong" (his words 2026-12-18:
// "maybe it's like a picture on one side and the words on the other, and they have to draw to connect those for a different age";
// "I think having a variety of more than one thing per grade age is good too"; "I want them all"). Runs the REAL notebooks.js
// against a baseline = this tree with the UGYOUNG block, its "// UGYOUNG" lines and the Pre-K grade argument taken out.
//  · NO PICTURE GAME = BYTE FOR BYTE the notebook without the block: 3rd grade up, cards with no picture of their own;
//  · Pre-K / K: match each picture to its twin · which one does not belong — never a word search;
//  · 1st–2nd: picture → name match · which one does not belong · the word search, taking turns week by week;
//  · a match never puts an answer straight across; each "does not belong" row has exactly one stranger, where the answers say;
//  · the stranger comes from another of the kid's units, else from another group of the same unit; none → no such game;
//  · only learned and this week's cards are used, never one still to come; each picture once;
//  · answers print in the PARENT guide only; the same kid/unit/week = the same game; names and pictures are escaped.
//   run: node test_unit_young.js
const fs = require("fs"), path = require("path");
const nbSrc = require("./test_fixtures/unit_code_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // 🔐 UGCODE (3rd grade up, newer) is taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const y0 = nbSrc.indexOf("  // UGYOUNG_START"), y1 = nbSrc.indexOf("  // UGYOUNG_END\n"), prevEnd = nbSrc.slice(0, y0).trimEnd().split("\n").pop();
ok("notebooks.js: one UGYOUNG block, after UNITGAME (right after it, or after UNITDO, the block's other extra)", y0 > 0 && y1 > y0 && cnt(nbSrc, "// UGYOUNG_START") === 1 && nbSrc.indexOf("  // UNITGAME_END\n") < y0 && /^  \/\/ (UNITGAME|UNITDO|UGMORE)_END$/.test(prevEnd), prevEnd);
const blk = nbSrc.slice(y0, y1), code = blk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i.test(code.replace(/UNIT_INSERT_THEMES\.[a-z]+/g, "")));
ok("no database call (read-only), no 🔀", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|firebase/i.test(blk) && blk.indexOf("\u{1F500}") < 0);
const hooks = nbSrc.split("\n").filter(l => /   \/\/ UGYOUNG(:.*)?$/.test(l));
ok("five one-line hooks outside the block", hooks.length === 5, hooks.length);
const strip = s => (s.slice(0, y0) + s.slice(y1 + "  // UGYOUNG_END\n".length)).split("\n").filter(l => !/   \/\/ UGYOUNG(:.*)?$/.test(l)).join("\n").replace("unitPackPages(ctx, weekNum, uT, T.grade)", "unitPackPages(ctx, weekNum, uT)");
ok("the stripped file has no trace of the picture games", !/ugYoung|ugPic|ugOdd|ugMatch|   \/\/ UGYOUNG/.test(strip(nbSrc)), (strip(nbSrc).match(/.{40}(ugYoung|ugPic|ugOdd|ugMatch|UGYOUNG).{40}/) || [])[0]);
const load = s => { const w = { haNbTypeOf: () => "" }; (new Function("window", "document", s))(w, undefined); return w; };
const NB = load(nbSrc).HoweNotebooks, NB0 = load(strip(nbSrc)).HoweNotebooks;
const UG = load(nbSrc.slice(0, y1) + "  window.__ug = { game: ugGame, young: ugYoung, pics: ugPicCards, H: ugH, blockH: upBlockH };\n" + nbSrc.slice(y1)).__ug;
ok("library loads, with and without the block", !!NB && !!NB0 && !!UG);

const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const mk = (units, wk, extra) => Object.assign({ weekData: { dates, tasks: [] }, weekNum: "week" + (wk || 16), weekDates: "Dec 14–18, 2026", extraPages: {}, prevSummary: {}, pace: [],
  units: JSON.parse(JSON.stringify(units)), spelling: null, nbKidName: "Student", masteryItems: [], reviewCap: 2 }, extra || {});
const gen = (N, kid, units, wk, extra) => N.generate(kid, mk(units, wk, extra));
const unit = (id, title, emoji, cards, grp) => ({ unitId: id, title, emoji, days: {}, learning: [{ name: cards[0][0], group: (grp && grp[0]) || "", bio: "A story.", portrait: { emoji: cards[0][1] } }],
  learned: cards.slice(1).map((c, i) => ({ name: c[0], group: (grp && grp[i + 1]) || "", bio: "", portrait: { emoji: c[1] } })), next: [{ name: "Zebra", portrait: { emoji: "🦓" } }], extras: [], activities: [] });
const AN = unit("an", "Animals", "🐾", [["Lion", "🦁"], ["Frog", "🐸"], ["Duck", "🦆"], ["Cow", "🐄"], ["Pig", "🐖"], ["Owl", "🦉"], ["Bee", "🐝"], ["Fish", "🐟"]]);
const SH = unit("sh", "Shapes", "🔷", [["Star", "⭐"], ["Circle", "⚪"], ["Square", "🟦"], ["Triangle", "🔺"], ["Heart", "❤️"], ["Diamond", "🔶"]]);
const BARE = unit("br", "Rocks", "🪨", [["Granite"], ["Marble"], ["Slate"], ["Quartz"], ["Basalt"]]); BARE.learning.concat(BARE.learned).forEach(m => { m.portrait = null; });
const O = (grade, wk, units, seed) => ({ grade, weekNum: wk == null ? 16 : wk, seed: seed || "kid", off: false, units: units || [AN, SH] });
const WKS = [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27];
const kinds = (u, g, units) => WKS.map(wk => { const G = UG.game(u, O(g, wk, units)); return G ? G.kind : "none"; });

console.log("── who gets which game ──");
ok("grade bands: Pre-K and Kindergarten · 1st–2nd · nobody else", UG.young("Pre-K") === "pk" && UG.young("PreK") === "pk" && UG.young("Kindergarten") === "pk" && UG.young("K") === "pk" && UG.young("1st Grade") === "12" && UG.young("2nd Grade") === "12" &&
  UG.young("3rd Grade") === "" && UG.young("12th Grade") === "" && UG.young("10th Grade") === "" && UG.young("") === "" && UG.young(null) === "");
{ const pk = kinds(AN, "Pre-K"), k = kinds(AN, "Kindergarten"), g1 = kinds(AN, "1st Grade"), g2 = kinds(SH, "2nd Grade");
  ok("Pre-K and K turn twin match ↔ does not belong, never a word search, never the same two weeks running", [pk, k].every(a => new Set(a).size === 2 && a.every((x, i) => (x === "twin" || x === "odd") && (!i || x !== a[i - 1]))), [pk, k]);
  ok("1st–2nd turn name match, does not belong and the word search", [g1, g2].every(a => a.indexOf("match") >= 0 && a.indexOf("odd") >= 0 && a.some(x => x === "list" || x === "pics") && a.every((x, i) => !i || x !== a[i - 1])), [g1, g2]);
  ok("3rd grade up: only the word search, as before", kinds(AN, "3rd Grade").concat(kinds(AN, "6th Grade")).every(x => x === "list" || x === "pics" || x === "clues"));
  ok("cards with no picture of their own: Pre-K gets no game, 1st grade only the word search", kinds(BARE, "Pre-K", [BARE]).every(x => x === "none") && kinds(BARE, "1st Grade", [BARE]).every(x => x === "list"));
  ok("one unit, no groups: no stranger, so no \"does not belong\" (Pre-K is the twin match every week)", kinds(AN, "Pre-K", [AN]).every(x => x === "twin") && kinds(AN, "1st Grade", [AN]).indexOf("odd") < 0);
  const GR = unit("gr", "Pond", "🐸", [["Frog", "🐸"], ["Toad", "🐊"], ["Newt", "🦎"], ["Duck", "🦆"], ["Swan", "🦢"]], ["Amphibians", "Amphibians", "Amphibians", "Birds", "Birds"]);
  const Gs = WKS.map(wk => UG.game(GR, O("Pre-K", wk, [GR]))).filter(G => G.kind === "odd");
  ok("one unit with groups: three from one group and one from another, and the answer says why", Gs.length > 0 && Gs.every(G => G.rows.length === 1 && G.rows[0].three.every(c => c.group === "Amphibians") && G.rows[0].odd.group === "Birds" && G.rows[0].why === "the others are Amphibians, this one is Birds"), Gs[0] && Gs[0].rows);
}

console.log("── the games themselves ──");
{ const bad = []; let n = 0;
  ["Pre-K", "Kindergarten", "1st Grade", "2nd Grade"].forEach(g => [AN, SH].forEach(u => { for (let wk = 1; wk <= 40; wk++) { const G = UG.game(u, O(g, wk, null, "kid" + (wk % 3))); if (!G || G.grid) continue; n++;
    const own = UG.pics(u).map(c => c.name), nextName = u.next[0].name;
    if (G.kind === "odd") { if (G.rows.length < 1 || G.rows.length > 2) bad.push([g, wk, "rows"]);
      const used = []; G.rows.forEach(R => { if (R.four.length !== 4 || R.four[R.at] !== R.odd || R.four.filter(c => own.indexOf(c.name) < 0).length !== 1 || own.indexOf(R.odd.name) >= 0) bad.push([g, wk, "stranger"]);
        R.four.forEach(c => { if (used.indexOf(c.key) >= 0) bad.push([g, wk, "repeat"]); used.push(c.key); if (c.name === nextName) bad.push([g, wk, "next"]); }); });
      if (G.h !== 23 + G.rows.length * 60) bad.push([g, wk, "h"]);
    } else { const want = /^(Pre|K)/.test(g) ? ["twin", 4, 48] : ["match", 5, 40];
      if (G.kind !== want[0] || G.cards.length !== want[1] || G.row !== want[2] || G.h !== 23 + want[1] * want[2]) bad.push([g, wk, "shape", G.kind]);
      if (G.order.slice().sort().join() !== G.cards.map((_, i) => i).join() || G.order.some((v, i) => v === i)) bad.push([g, wk, "order", G.order]);
      if (new Set(G.cards.map(c => c.key)).size !== G.cards.length || G.cards.some(c => own.indexOf(c.name) < 0 || c.name === nextName)) bad.push([g, wk, "cards"]); }
    if (UG.H(u, O(g, wk, null, "kid" + (wk % 3))) !== G.h) bad.push([g, wk, "H"]); } }));
  ok(n + " picture games (4 grades × 40 weeks × 2 units): right size; no answer straight across; one stranger per row where the answer says; no picture twice; never a card still to come", n > 150 && bad.length === 0, bad.slice(0, 5));
  ok("learned cards come first (latest first), then this week's card; a card sharing a picture or with none is left out", UG.pics(AN).map(c => c.name).join() === "Fish,Bee,Owl,Pig,Cow,Duck,Frog,Lion" &&
    UG.pics({ learned: [{ name: "A", portrait: { emoji: "🐸" } }, { name: "B", portrait: { emoji: "🐸" } }, { name: "C", portrait: null }, { name: "D", portrait: { img: "x.png", emoji: "🐸" } }], learning: [] }).map(c => c.name).join() === "D,B");
  const f = G => JSON.stringify([G.kind, G.order, (G.rows || []).map(R => R.four.map(c => c.name))]);
  ok("the same kid, unit and week → the same game; another kid → another layout somewhere in the year", f(UG.game(AN, O("Pre-K", 16))) === f(UG.game(AN, O("Pre-K", 16))) && WKS.some(wk => f(UG.game(AN, O("Pre-K", wk, null, "a"))) !== f(UG.game(AN, O("Pre-K", wk, null, "b")))));
  ok("the formula: the picture game takes the Challenge's place in the block's height", UG.blockH(AN, O("Pre-K", 16)) === UG.blockH(AN, O("", 16)) - 62 + UG.game(AN, O("Pre-K", 16)).h);
}

console.log("── on the page, and the answers ──");
{ const visible = h => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
  const jw = [16, 17].map(wk => gen(NB, "julian", [AN, SH], wk)), j0 = gen(NB0, "julian", [AN, SH], 16);
  ok("Pre-K notebook: a picture game in each block, both kinds over two weeks; none without the block", jw.every(o => cnt(o.student, "data-ug=") === 2) && j0.student.indexOf("data-ug=") < 0 &&
    ["twin", "odd"].every(k => jw.some(o => o.student.indexOf('data-ug="' + k + '"') > 0)) && jw.some(o => o.student.indexOf("Draw a line from each picture to its twin.") > 0) && jw.some(o => o.student.indexOf("Which one does not belong?") > 0));
  ok("each block keeps its one Challenge, and nothing outside the unit pages moved", cnt(jw[0].student, "🎯 Challenge") === cnt(j0.student, "🎯 Challenge") &&
    jw[0].student.replace(/<div class="page-label">Unit Stud[\s\S]*?(?=<div class="page-label">|<\/body>)/g, "").replace(/Unit pages: \d+/g, "") === j0.student.replace(/<div class="page-label">Unit Stud[\s\S]*?(?=<div class="page-label">|<\/body>)/g, "").replace(/Unit pages: \d+/g, ""));
  const tw = jw.find(o => o.student.indexOf('data-ug="odd"') > 0), key = tw.parent.slice(tw.parent.indexOf('<div class="page-label">Unit games — answers</div>'));
  ok("Pre-K answers: one page at the end of the parent guide names each stranger; twins need none; nothing in the kid's notebook", cnt(tw.parent, '<div class="page-label">Unit games — answers</div>') === 1 && /Row 1: picture [1-4] — <b>\w+<\/b> \(from /.test(key) && key.indexOf("Each word is shaded") < 0 &&
    tw.student.indexOf("answers") < 0 && tw.parent.replace(/\n\n<div class="page-label">Unit games — answers[\s\S]*?\n<\/div>\n\n/, "") === gen(NB0, "julian", [AN, SH], jw.indexOf(tw) + 16).parent);
  const lw = [16, 17, 18].map(wk => gen(NB, "lucy", [AN, SH], wk)), lm = lw.find(o => o.student.indexOf('data-ug="match"') > 0);
  ok("1st grade notebook: the name match prints the names beside the pictures, and the answers pair them in the parent guide", !!lm && lm.student.indexOf("Draw a line from each picture to its name.") > 0 && lm.parent.indexOf("Match: each picture and its name") > 0 && lm.student.indexOf("Match: each picture and its name") < 0);
  const big = gen(NB, "ellis", [AN, SH], 16), big0 = gen(NB0, "ellis", [AN, SH], 16);
  ok("4th grade and a no-picture Pre-K unit: byte for byte the notebook without the block", big.student === big0.student && big.parent === big0.parent && gen(NB, "julian", [BARE], 16).student === gen(NB0, "julian", [BARE], 16).student && gen(NB, "julian", [BARE], 16).parent === gen(NB0, "julian", [BARE], 16).parent);
  const G0 = k => ({ grade: "1st Grade", weekNum: 0, seed: "kid", off: false, units: [AN, SH], games: k }), over = (g, k) => [...new Set(WKS.map(wk => { const G = UG.game(AN, Object.assign(G0(k), { grade: g, weekNum: wk })); return G ? (G.grid ? "search" : G.kind) : "none"; }))].sort().join();
  ok("Mom's switches (UNITGAMEPICK): a kind she unticked is never picked; all of a kid's kinds off → no game; her unit switch → no game", over("Pre-K", { kinds: { odd: "off" } }) === "twin" && over("Pre-K", { kinds: { twin: "off", odd: "off" } }) === "none" &&
    over("1st Grade", { kinds: { match: "off" } }) === "odd,search" && over("1st Grade", { kinds: { list: "off", pics: "off" } }) === "match,odd" && over("1st Grade", { units: { an: "off" } }) === "none" && over("Pre-K", { off: true }) === "none", [over("Pre-K", { kinds: { odd: "off" } }), over("1st Grade", { kinds: { match: "off" } }), over("1st Grade", { kinds: { list: "off", pics: "off" } })]);
  const idx = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), kl = (idx.split("\n").filter(l => /^UGP_KINDS\.push\(.*   \/\/ UGYOUNG$/.test(l))[0] || ""), fxo = require("./test_fixtures/unit_young_out.js");
  ok("index.html: Mom's 🎲 Unit games card lists the three picture games", ["twin", "match", "odd"].every(x => kl.indexOf('["' + x + '","') > 0) && idx.indexOf(kl) > idx.indexOf("const UGP_KINDS=["));
  ok("the fixture takes those lines out again, and is in the control chain", fxo.out(idx).indexOf("UGYOUNG") < 0 && fxo.out(idx).length < idx.length && fxo.out(fxo.out(idx)) === fxo.out(idx) && typeof fxo.controlChain === "string");
  ok("games switched off (ctx.unitGames.off): no picture game either", gen(NB, "julian", [AN, SH], 16, { unitGames: { off: true } }).student === j0.student);
  const X = unit("xx", 'Es<c>', "🐾", [["A<b>", "🦁"], ['B"q"', '<i>'], ["C&d", "🦆"], ["Dd", "🐄"], ["Ee", "🐖"], ["Ff", "🦉"]]); X.learned[2].portrait = { img: 'x"onerror="y' };
  const hx = [16, 17, 18].map(wk => gen(NB, "lucy", [X, SH], wk)).map(o => o.student + o.parent).join("");
  ok("names and pictures are escaped", hx.indexOf("A<b>") < 0 && hx.indexOf("<i>") < 0 && hx.indexOf('x"onerror') < 0 && hx.indexOf("A&lt;b>") > 0);
  ok("building twice gives the same notebook", gen(NB, "julian", [AN, SH], 16).student === jw[0].student && gen(NB, "julian", [AN, SH], 16).parent === jw[0].parent);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

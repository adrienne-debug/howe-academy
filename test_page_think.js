/*
 * test_page_think.js — 🧠 PAGETHINK: small notebook changes that ask for thinking, not copying (Adrienne 2026-12-27, "Start the
 * fixes"). Runs the REAL notebooks.js against the tree without the feature (test_fixtures/page_think_out.js). Made-up children only.
 *   (a) the marks · (b) My Words · (c) Brain Breaks · (d) Months of the Year · (e) the Pre-K and K daily page · (f) unit blocks
 *   (g) Math play · (h) cursive and Memory skills · (i) "Coming up next" (index.html) · (j) who does not change
 *   run: node test_page_think.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), HTML = rd("index.html"), FX = require("./test_fixtures/page_think_out.js"), OLDS = FX.nb(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = (x) => JSON.stringify(x);
const TY = { mia: "lib12", dee: "lib34", eli: "lib56", sam: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TY[k] || "" }; (new Function("window", "document", s))(w, undefined); return w; };
const PEEK = "  window.__pt = { breaks: ptBreaks, pair: ptPair, math: ptMathWeek, setKinds: function (k) { MP_KINDS = k; }, kinds: function () { return MP_KINDS; }, cu: cuBody, mem: memwSkillPage };\n";
const Q = "  // MPGRADE_END\n", W = load(SRC.replace(Q, Q + PEEK)), PT = W.__pt, N = load(SRC).HoweNotebooks, O = load(OLDS).HoweNotebooks;
const D = { monday: "January 4, 2027", tuesday: "January 5, 2027", wednesday: "January 6, 2027", thursday: "January 7, 2027", friday: "January 8, 2027" };
const mi = (sub, list) => list.map((p) => ({ subject: sub, prompt: p[0] || p, answer: p[1] || "", status: "introduction" }));
const ctx = (kid, name, g, x) => Object.assign({ nbKid: kid, nbKidName: name, kidName: name, grade: g, weekNum: "week16", weekDates: "Jan 4–8, 2027", weekData: { dates: Object.assign({}, D), tasks: [] }, extraPages: {}, masteryItems: [], units: [], personal: { name: name } }, x || {});
const pages = (s) => s.split('<div class="page-label">').slice(1).map((p) => [p.slice(0, p.indexOf("<")), p]);
const page = (s, re) => (pages(s).find((p) => re.test(p[0])) || ["", ""])[1];
const text = (s) => s.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

console.log("(a) the marks");
ok("one block in notebooks.js, dated, with her words", SRC.split("// PAGETHINK_START").length === 2 && SRC.split("// PAGETHINK_END").length === 2 && /Adrienne 2026-12-27, "Start the fixes"/.test(SRC));
const BLK = SRC.slice(SRC.indexOf("  // PAGETHINK_START"), SRC.indexOf("  // PAGETHINK_END")), BC = BLK.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok("the block writes nothing, touches no page element and names no child", !/db\.ref|firebase|localStorage|document\.|window\.|\.set\(|\.update\(/i.test(BC) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|howe)\b/i.test(BC));
ok("the fixture takes every trace out, and returns a tree without it as it is", !/PAGETHINK/.test(OLDS) && FX.nb(OLDS) === OLDS && !/PAGETHINK/.test(FX.out(HTML)) && FX.out(FX.out(HTML)) === FX.out(HTML));

console.log("(b) My Words");
const words = mi("Sight Words", ["the", "said", "was", "they", "have"]);
for (const g of ["1st Grade", "2nd Grade"]) {
  const c = ctx("mia", "Mia", g, { masteryItems: words }), p = page(N.generate("mia", c).student, /^My Words/), q = page(O.generate("mia", c).student, /^My Words/);
  ok(g + ": copy it once, cover it, write it, check it", /Read each word\. Copy it one time\. Cover it and write it again\. Then check it!/.test(p) && !/Say the sounds as you write/.test(p), text(p).slice(0, 200));
  ok(g + ": the same words, boxes and lines as before", p.replace(/<div style="font-size:[^>]*>Read each word\.[^<]*<\/div>/, "") === q.replace(/<div style="font-size:[^>]*>Write each word[^<]*<\/div>/, "") && q.length > 0);
}
{
  const c = ctx("mia", "Mia", "2nd Grade", { masteryItems: words, spelling: { title: "Spelling", sections: [{ label: "Monday", words: ["cat", "hat"] }], practice: ["mat"] } });
  ok("a real Spelling page keeps its own directions", page(N.generate("mia", c).student, /^Spelling/) === page(O.generate("mia", c).student, /^Spelling/) && /write each one twice/.test(page(N.generate("mia", c).student, /^Spelling/)));
}

console.log("(c) Brain Breaks");
const five = Object.keys(D);
ok("3rd grade and up: Mon and Thu one week, Tue and Wed the next", J(PT.breaks("3-4", five, 17)) === "[0,3]" && J(PT.breaks("5-6", five, 16)) === "[1,2]" && J(PT.breaks("7-8", five, "3")) === "[0,3]");
ok("1st and 2nd grade: one after each day but the last, as before", J(PT.breaks("1-2", five, 16)) === "[0,1,2,3]");
ok("a short week never asks for more than it has", J(PT.breaks("3-4", five.slice(0, 1), 16)) === "[]" && J(PT.breaks("3-4", five.slice(0, 3), 16)) === "[0,1]" && PT.breaks("3-4", five.slice(0, 4), 16).length === 2 && PT.breaks("3-4", five.slice(0, 4), 17).length === 2);
for (const [k, g] of [["dee", "3rd Grade"], ["eli", "5th Grade"], ["sam", "7th Grade"]]) {
  const on = { extraPages: { brainBreaks: { on: true } } }, kinds = {};
  [16, 17].forEach((w) => pages(N.generate(k, ctx(k, "Kid", g, Object.assign({ weekNum: "week" + w }, on))).student).filter((p) => /Brain break/.test(p[0])).forEach((p) => { kinds[p[0]] = p[1]; }));
  ok(g + ": two a week, four different days over two weeks, each says just for fun", Object.keys(kinds).length === 4 && Object.keys(kinds).every((x) => /Just for fun, skip any time/.test(kinds[x])), Object.keys(kinds));
}

console.log("(d) Months of the Year");
{
  const c = ctx("mia", "Mia", "2nd Grade", { extraPages: { months: { on: true } }, masteryItems: mi("Calendar", [["What season is January in?", "Winter"]]) }), p = page(N.generate("mia", c).student, /Months/), q = page(O.generate("mia", c).student, /Months/);
  ok("the chart is covered before the question", /cover the months above, then write the answer/i.test(p) && q.length > 0 && !/cover the months above/i.test(q), text(p).slice(-200));
}

console.log("(e) the Pre-K and K daily page");
{
  const cards = mi("Numbers", ["14", "15", "16"]).concat(Array.from({ length: 13 }, (_, i) => ({ subject: "Numbers", prompt: String(i + 1), status: "active" })));
  const p = page(N.generate("julian", ctx("julian", "Max", "Pre-K", { masteryItems: cards })).student, /^Daily Page — Monday/), card = p.slice(p.indexOf("data-num="), p.indexOf("Cover the numbers"));
  ok("the title and the big number no longer give the count away", /data-num="\d+">Number of the Day</.test(p) && />\?<\/span><\/span>/.test(card) && /How many\? Count, then trace/.test(card), card.slice(0, 400));
  ok("the sound is asked, and one letter and one number are written with the model covered", /What sound\? Cover it\. Now write it!/.test(p) && /Cover the numbers\. Now write it!/.test(p) && !/Now you try!/.test(p));
  const k = page(N.generate("julian", ctx("julian", "Max", "Kindergarten", { masteryItems: cards, nbLevel: { nbTeens: true } })).student, /^Daily Page — Monday/);
  ok("a teen never prints its own ones in the title", !/= 10 and \d/.test(k));
}

console.log("(f) unit blocks");
const card = (n, g, b) => ({ name: n, group: g, bio: b, sub: "", portrait: null });
const U = (x) => Object.assign({ unitId: "sci", title: "Science", emoji: "🌱", days: {}, learning: [card("seed", "Plants", "a tiny part of a plant that can grow into a new plant"), card("hatch", "Life cycles", "to break out of an egg")], learned: [card("wind", "Weather", "moving air you can feel"), card("larva", "Life cycles", "the young form of an insect")], next: [], extras: [], extrasTitle: "", activity: null, activities: [] }, x);
const unit = (n, u, wk) => page(n.generate("dee", ctx("dee", "Dee", "3rd Grade", { weekNum: "week" + (wk || 16), units: [U(u), U(Object.assign({}, u, { unitId: "b" }))] })).student, /^Unit Stud/);
ok("telling back a card printed above: cover the cards first", /Cover the cards above! Write one thing you remember about/.test(unit(N, { doBox: "tell", learned: [] })) && !/No peeking/.test(unit(N, { doBox: "tell", learned: [] })));
ok("telling back an older card: as before", /No peeking! Write one thing you remember about/.test(unit(N, { doBox: "tell" })));
ok("compare asks how two go together", /One way they go together:/.test(unit(N, { doBox: "compare", learned: [] })) && !/are alike/.test(unit(N, { doBox: "compare", learned: [] })));
{
  const a = card("hatch", "Life cycles"), old = [card("wind", "Weather"), card("larva", "Life cycles")], pool = [a, card("pupa", "Life cycles")].concat(old);
  ok("the pair comes from one group, a learned card first", PT.pair(a, old, pool, 5).name === "larva" && PT.pair(a, [], pool.slice(0, 2), 5).name === "pupa");
  ok("no group, or nothing else in it → the old pick", PT.pair(card("x", ""), old, pool, 1) === null && PT.pair(old[0], old, pool, 1) === null);
}

console.log("(g) Math play");
{
  const val = (list) => { let i = 0; return () => list[i++ % list.length]; };
  const kinds = [{ id: "family", value: val([{ a: 1, b: 2, n: 3 }]) }, { id: "ihop", value: val([{ t: "6 − (−2)", x: 6, op: "−", y: -2 }]) }, { id: "other", value: val([{ a: 1 }]) }];
  const was = PT.kinds(), seen = []; PT.setKinds(kinds);
  const run = (g, extra) => { const w = PT.math(function () { const got = PT.kinds().map((K) => !!K.value({})); seen.push(got); return { asks: extra ? [1] : got.filter(Boolean) }; }, () => g)({}); return { w: w, first: seen.splice(0)[0] }; };
  ok("3rd grade: no fact family for 1, 2 and 3; 5th: nothing takes away a negative", J(run(3, 1).first) === "[false,false,true]" && J(run(5, 1).first) === "[true,false,true]");
  ok("6th grade keeps both; no grade → the week untouched", J(run(6, 1).first) === "[true,true,true]" && J(run(0, 1).first) === "[true,true,true]");
  ok("a week that would come up short prints as it did", run(3).w.asks.length === 3);
  ok("the engine's list is put back", PT.kinds() === kinds); PT.setKinds(was);
}

console.log("(h) cursive and Memory skills");
ok("cursive: two extra lines at most", !/CU_BIG, 1, [3-9]\)/.test(SRC) && SRC.split("CU_BIG, 1, 2);").length === 3);
ok("Memory skills says it is optional", /"Memory skills", "Optional, 2 or 3 minutes a day"/.test(SRC) && /The memory skills page is optional/.test(HTML));

console.log("(i) Coming up next");
{
  const at = HTML.indexOf("function haBuildUnitInsight("), fn = HTML.slice(at, HTML.indexOf("\n}", at) + 2);
  const go = (stage, have, route) => new Function("masteryData", "nbUnitDays", "_unitCharDeck", "_unitPortrait", "_nbActKeys", "_unitActs", "uapSpec", fn + "\nreturn haBuildUnitInsight;")({ kid: have.map((n) => ({ subject: "S", prompt: n, status: "introduction" })) }, () => ({}), (u) => u.decks[0], () => null, () => [], () => [], () => null)("kid",
    { id: "s", title: "S", kidStage: stage ? { kid: { stage: stage, route: route } } : {}, decks: [{ key: "S", groupBy: "family", cards: ["seed", "stem", "larva", "pupa", "comet"].map((n, i) => ({ name: n, order: i, stage: [1, 1, 8, 8, 19][i] })) }] }).next.map((c) => c.name);
  ok("a child on stage 8 never sees stage 1 cards coming up", J(go(8, ["larva"])) === '["pupa","comet"]', go(8, ["larva"]));
  ok("stage 1, no stage, or Mom's own path: the list as before", J(go(1, ["seed"])) === '["stem","larva","pupa","comet"]' && J(go(0, ["larva"])) === '["seed","stem","pupa","comet"]' && J(go(8, ["larva"], { a: 1 })) === '["seed","stem","pupa","comet"]');
}

console.log("(j) who does not change");
for (const [k, g] of [["lincoln", "6th Grade"], ["ellis", "4th Grade"], ["lucy", "1st Grade"], ["caleb", "Kindergarten"]]) {
  const same = [1, 16, 17].every((w) => { const c = () => ctx(k, "Kid", g, { weekNum: "week" + w }), a = N.generate(k, c()), b = O.generate(k, c()); return a.student === b.student && a.parent === b.parent; });
  ok(k + ": with no unit, word or calendar cards the notebook is the same, page for page", same);
}
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

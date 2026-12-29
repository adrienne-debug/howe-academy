// 🔁 A missed card comes back on every notebook page that is tied to a drill deck (MISSBACK; Adrienne 2026-12-27: "for the ones
// that don't have where missed cards come back, we need to probably add that correct, especially because they're linked to drills,
// and that should always be something that happens"). Run: node test_miss_back.js
//   (a) the marks: one block; the fixture puts notebooks.js back exactly as it was
//   (b) nobody missed anything → every notebook is byte for byte as before
//   (c) one missed card, learned long ago → on its page within two weeks, page by page
//   (d) many missed at once → something new still prints, the page has as many items as before, and every missed card gets its week
//   (e) the boys' Iowa, CogAT, language and word boxes don't move when cards are missed
//   (f) Mom's "Giving trouble" card says which decks reach paper
// Names, words and numbers in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const src = require("./test_fixtures/look_back_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")), FX = require("./test_fixtures/miss_back_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }

console.log("(a) the marks");
const S = "  // MISSBACK_START", E = "  // MISSBACK_END\n", A = src.indexOf(S), B = src.indexOf(E), BLK = src.slice(A, B), old = FX.nb(src);
ok(A > 0 && B > A && src.indexOf(S, A + 1) < 0, "one MISSBACK block");
ok(!/MISSBACK|mbSpell|mbShape/.test(old) && FX.nb(old) === old, "the fixture takes all of it out");
ok(/2026-12-27/.test(BLK) && /that should always be something that happens/.test(BLK), "the block cites the ask and its date");
ok(!/db\.ref|firebase|localStorage|document\.|https?:\/\//i.test(BLK) && !/🔀/.test(BLK), "no Firebase, no storage, no page access, no outside address");
ok(!/\b(cogat|conv|quant|word)Bank\b/i.test(BLK), "it never asks a question bank");

const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const PICK = ["adsWeek", "bnWeek", "mdpWeek", "lafWeek", "lanWeek", "lauWeek", "clkWeek", "calAsk", "artWeek", "muWeek", "meaWeek", "frnWeek", "rpnWeek", "bfnWeek", "lnaWeek", "vcWeek", "v34Week", "picvWeek", "wbWeek", "hspWeek", "whWeek", "scWeek", "asWeek", "sp34Week", "ltmWeek", "mpWeek"];
const load = (c) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; c = c.replace("  window.HoweNotebooks = {", "  window.__P = {" + PICK.map((p) => p + ":" + p).join(",") + "};\n  window.HoweNotebooks = {"); new Function("window", "document", c)(w, undefined); return w; };
const W = load(src), O = load(old), NB = W.HoweNotebooks, OLD = O.HoweNotebooks, P = W.__P, Q = O.__P;
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"], DATES = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
const card = (s, p, st, a) => ({ id: s + "|" + p, subject: s, prompt: p, answer: a || "an answer", status: st || "active", tier: "monthly", drop_count: 0, recentMiss: 0 });
const deck = (s, list, fresh) => list.map((p, i) => card(s, p, i >= list.length - (fresh || 0) ? "introduction" : "active"));   // the newest ones are being learned
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const CARDS = [].concat(
  deck("Add and Subtract", seq(14, (i) => (21 + i * 3) + " + " + (3 + i % 5)), 4), deck("Word Problems", seq(6, (i) => "Tom has " + (4 + i) + " pears and finds 3 more: how many now?"), 2),
  deck("Multiply and Divide", seq(12, (i) => (12 + i) + " × " + (3 + i % 4)), 4), deck("Clock", seq(10, (i) => (i + 1) + ":00"), 3), deck("Calendar", seq(8, (i) => "What day comes after day " + i + "?"), 3),
  deck("Vocabulary", ["enormous", "tiny", "ancient", "brave", "gentle", "curious", "silent", "rapid", "fragile", "eager"], 3), deck("Picture Vocabulary", ["big", "little", "hot", "cold", "up", "down", "wet", "dry"], 3),
  deck("Greek & Latin Roots", ["bio", "geo", "tele", "graph", "photo", "auto", "port", "dict", "scrib", "spect"], 4), deck("Spelling", ["plate", "shine", "globe", "flute", "train", "beach", "light", "snow", "claws", "point", "found", "chair", "stork", "third", "burst", "early"], 8),
  deck("Animal Homes", ["Where does a bee live?", "Where does a bear live?", "Where does a fish live?", "Where does a spider live?", "Where does a frog live?"], 2), deck("Shapes", ["Parallel lines", "Right angle", "Acute angle"], 1));
const ctxFor = (kid, grade, n, items, extra) => Object.assign({ nbKidName: "Rosie", kidName: "Rosie", grade: grade, weekNum: "week" + n, weekDates: "Jan 11 – 15, 2027", weekData: { dates: Object.assign({}, DATES),
  tasks: [].concat.apply([], DAYS.map((d) => ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12"].map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" })))) }, extraPages: {}, masteryItems: items, units: [] }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const KIDS = [["ben", "1st Grade"], ["cy", "3rd Grade"], ["dee", "5th Grade"], ["sam", "7th Grade"], ["zara", "4th Grade"], ["lincoln", "6th Grade"], ["ellis", "4th Grade"], ["lucy", "1st Grade"], ["julian", "Pre-K"], ["kid9", "2nd Grade"]];

console.log("(b) nothing missed → nothing changes");
{ const bad = KIDS.filter((k) => [16, 17].some((n) => both(NB.generate(k[0], ctxFor(k[0], k[1], n, CARDS))) !== both(OLD.generate(k[0], ctxFor(k[0], k[1], n, CARDS))))).map((k) => k[0]);
  ok(bad.length === 0, "ten notebooks, two weeks each, byte for byte as before", bad); }
{ const slow = CARDS.map((c, i) => i % 3 ? c : Object.assign({}, c, { drop_count: 2, tier: "weekly" }));
  ok(both(NB.generate("cy", ctxFor("cy", "3rd Grade", 16, slow))) === both(OLD.generate("cy", ctxFor("cy", "3rd Grade", 16, slow))), "a card that slipped once and is back on a weekly review doesn't count as missed"); }

const miss = (items, s, names) => items.map((c) => (c.subject === s && names.indexOf(c.prompt) >= 0) ? Object.assign({}, c, { recentMiss: 1 }) : c);
const run = (T, p, items, n) => { const c = { kidName: "Rosie", weekNum: "week" + n, masteryItems: items };
  return p === "calAsk" ? T[p](c, 3, false) : p === "hspWeek" ? T[p](c, n, false) : p === "sp34Week" ? T[p](c, "3-4", n) : p === "asWeek" ? T[p](c) : p === "ltmWeek" ? T[p](c, DAYS, n) : T[p](c, n); };
const says = (w, x) => JSON.stringify(w == null ? null : w).indexOf(JSON.stringify(x).slice(1, -1)) >= 0;

console.log("(c) one missed card is back within two weeks");
[["adsWeek", "Add and Subtract"], ["adsWeek", "Word Problems"], ["mdpWeek", "Multiply and Divide"], ["clkWeek", "Clock"], ["calAsk", "Calendar"], ["vcWeek", "Vocabulary"], ["v34Week", "Vocabulary"], ["picvWeek", "Picture Vocabulary"], ["wbWeek", "Greek & Latin Roots"], ["sp34Week", "Spelling"], ["ltmWeek", "Add and Subtract"]].forEach((x) => {
  const known = CARDS.filter((c) => c.subject === x[1] && c.status === "active").map((c) => c.prompt);
  const late = known.filter((p) => ![[16, 17], [23, 24]].every((wk) => wk.some((n) => says(run(P, x[0], miss(CARDS, x[1], [p]), n), p))));
  ok(late.length === 0, x[1] + " (" + x[0] + "): each of its " + known.length + " learned cards", late); });
{ const w = run(P, "asWeek", miss(CARDS, "Animal Homes", ["Where does a bee live?"]), 16), had = run(Q, "asWeek", miss(CARDS, "Animal Homes", ["Where does a bee live?"]), 16);
  ok(w && w.homes.some((b) => /bee/i.test(b.animal) && !b.learning) && w.homes.some((b) => b.learning) && !had.homes.some((b) => /bee/i.test(b.animal)), "Animal Study: a missed home is back beside the new ones, and isn't called new", w && w.homes); }
{ const k = [card("Fractions", "Which is bigger: ¼ or ¾?"), card("Fractions", "½ is the same as how many fourths?", "introduction"), card("Fractions", "³⁄₂ as a mixed number", "introduction"), card("Fractions", "¼ + ²⁄₄", "introduction"), card("Decimals", "⁷⁄₁₀ as a decimal", "introduction")];
  const a = run(Q, "frnWeek", k, 16), b = run(P, "frnWeek", miss(k, "Fractions", ["Which is bigger: ¼ or ¾?"]), 16);
  ok(a.learn.indexOf("cmp") < 0 && b.learn.indexOf("cmp") >= 0 && b.boxes.length === a.boxes.length && b.learn.length === 3, "a page that goes by kind: the missed kind gets a box, two new kinds stay, three boxes as before", { before: a.learn, after: b.learn }); }

console.log("(d) many missed at once");
[["adsWeek", "Add and Subtract", (w) => w.mine.map((x) => x.t)], ["mdpWeek", "Multiply and Divide", (w) => w.mine.map((x) => x.t)], ["sp34Week", "Spelling", (w) => w.words], ["clkWeek", "Clock", (w) => w.read.concat(w.draw).map((c) => c.t)], ["ltmWeek", "Multiply and Divide", (w) => [].concat.apply([], DAYS.map((d) => w[d].map((c) => c.q)))]].forEach((x) => {
  const only = CARDS.filter((c) => c.subject === x[1]), known = only.filter((c) => c.status === "active").map((c) => c.prompt), fresh = only.filter((c) => c.status === "introduction").map((c) => c.prompt), items = miss(only, x[1], known), seen = {}; let noFresh = 0, size = 0;
  for (let n = 10; n < 10 + known.length * 2; n++) { const g = x[2](run(P, x[0], items, n)), o = x[2](run(Q, x[0], items, n)); g.forEach((p) => { seen[p] = 1; }); if (!fresh.some((p) => g.indexOf(p) >= 0)) noFresh++; if (g.length < Math.min(o.length, 15)) size++; }
  ok(noFresh === 0 && size === 0 && known.every((p) => seen[p]), x[1] + ": every one of the " + known.length + " missed gets its week, new cards print every week, no page is shorter", { noFresh, size, never: known.filter((p) => !seen[p]) }); });
{ const items = miss(CARDS.filter((c) => c.subject === "Clock"), "Clock", CARDS.filter((c) => c.subject === "Clock").map((c) => c.prompt)), seen = {}; for (let n = 11; n < 60; n += 2) run(P, "clkWeek", items, n).read.forEach((c) => { seen[c.t] = 1; });
  ok(Object.keys(seen).length >= 7, "a page that prints every other week still goes through the line", Object.keys(seen)); }
{ const M = { on: true, stage: 5, level: 5, label: "Number partners", cards: [].concat(seq(9, (i) => ({ deck: "Math Facts", name: (i + 1) + "+" + (10 - i - 1), family: "10", stage: 5, strand: "partners", forms: ["n"] })), seq(20, (i) => ({ deck: "Numbers", name: String(i + 1), family: "n", stage: 2, strand: "numerals", forms: ["n"] }))) };
  const it = (m) => M.cards.map((c) => Object.assign(card(c.deck, c.name), { recentMiss: m && c.name === "7" ? 2 : 0 }));
  const a = P.mpWeek({ mathPlay: M, masteryItems: it(false) }, DAYS, "rosie", 16), b = P.mpWeek({ mathPlay: M, masteryItems: it(true) }, DAYS, "rosie", 16);
  if (a) ok(b.asks.length === a.asks.length && b.asks.filter((x) => String(x.v) === "7").length >= 1, "Math play: one of the five asks is the missed number, five asks as before", b.asks.map((x) => x.kind + ":" + JSON.stringify(x.v)));
  else ok(true, "Math play: no ask for these made-up cards"); }

{ const U = (n) => ({ name: n, group: "Life cycles", sub: "", bio: "what " + n + " means", portrait: null }), old = ["larva", "hatch", "sink", "float", "solid", "liquid", "gas", "melt"], items = (m) => ["pollen", "sprout"].map((p) => card("Science", p, "introduction")).concat(old.map((p) => Object.assign(card("Science", p), { recentMiss: m.indexOf(p) >= 0 ? 1 : 0 })));
  const unit = () => [{ unitId: "science_starters", title: "Science Starters", emoji: "🌱", days: {}, learning: ["pollen", "sprout"].map(U), learned: old.map(U), next: [], extras: [], extrasTitle: "", activity: null, activities: [] }], text = (h) => String(h).replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const g = (lib, m, n) => lib.generate("ellis", ctxFor("ellis", "4th Grade", n, items(m), { units: unit() })).student, met = (h) => ["pollen", "sprout"].concat(old).filter((w) => new RegExp("Life cycles ?what " + w + " means").test(text(h))), pages = (h) => h.split('<div class="page"').length;
  const a = g(OLD, ["sink"], 16), rows = [16, 17, 18].map((n) => met(g(NB, ["sink"], n))), many = [16, 17, 18, 19].map((n) => g(NB, old, n));
  ok(met(a).join() === "pollen,sprout" && rows.every((r) => r.length === 2 && r.indexOf("sink") >= 0), "a unit's own page: the missed card takes one new card's place, two cards as before", { before: met(a), after: rows });
  ok(many.every((h) => pages(h) === pages(a) && met(h).length === 2 && met(h).some((w) => w === "pollen" || w === "sprout")), "a unit's own page with eight missed: still two cards, one of them new, and no page added", many.map(met)); }

console.log("(e) the test boxes don't move");
{ const text = (h) => String(h || "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " "), all = CARDS.map((c) => c.status === "active" ? Object.assign({}, c, { recentMiss: 2 }) : c);
  ["lincoln", "ellis"].forEach((k) => { const daily = (o) => o.student.split('<div class="page"').slice(1).filter((p) => /IOWA|Iowa|TEST PREP|Test prep/.test(p)).map(text);
    const a = daily(OLD.generate(k, ctxFor(k, "4th Grade", 16, CARDS))), b = daily(NB.generate(k, ctxFor(k, "4th Grade", 16, all)));
    ok(a.length > 0 && JSON.stringify(a) === JSON.stringify(b), k + ": every page with an Iowa or test box reads the same with " + all.filter((c) => c.recentMiss).length + " missed cards", a.length); }); }

console.log("(f) Mom's card");
{ const dk = (k, o) => NB.reviewDecks(k, o || {}).decks.map((d) => d.deck);
  ok(dk("cy", { notebookType: "lib34" }).indexOf("Fractions") >= 0 && dk("lincoln").indexOf("Before Algebra") >= 0 && dk("lucy")[0] === "Sight Words" && dk("lucy").indexOf("Clock") >= 0, "the decks that reach paper are named");
  ok(dk("ellis").indexOf("Science") < 0 && dk("ellis").indexOf("Grammar Practice") >= 0, "a deck with no page in this child's notebook isn't"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

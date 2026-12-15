// 🎛 NBADJUST (Andrew's ask 2026-12-13, his pick 2026-12-14 "Right away"): Mom's Advanced adjust on the Notebook tab sets what a
// Pre-K kid's notebook day shows for 🔤 letters and 🔢 numbers; from there the run moves on one a day by itself.
//  (a) the block: once, after CBPLAN_END; Mom only; writes only the two places + the week's picks, targeted, never in a dry run
//  (b) the pure steps: the saved place for a week, the pins for the days already done
//  (c) a replay through the REAL builder (dinosaur look via juPlanPreview, a themed look via planFor): the kid is on Wednesday,
//      Mom picks ahead, picks back, a number; follow-the-drills steps over a passed-off letter; a pick past the drills is that day
//      only; finished days never change; the full build saves the place and next week carries on from it
//  (d) the wiring: the card above the week's plan, the quiet tablet re-send
// Run: node test_nb_adjust.js
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x);

// ════════════ (a) the block ════════════
console.log("(a) the block");
const a0 = src.indexOf("// NBADJUST_START"), a1 = src.indexOf("// NBADJUST_END");
const BLK = src.slice(a0, a1 + "// NBADJUST_END".length);
const code = BLK.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok("NBADJUST once, right after CBPLAN_END", src.split("// NBADJUST_START").length === 2 && src.indexOf("// CBPLAN_END\n// NBADJUST_START") > 0);
ok("cites his words and his pick", /2026-12-13/.test(BLK) && /each thing goes forward one/.test(BLK) && /2026-12-14: "Right away"/.test(BLK));
try { new Function(BLK); ok("parses", true); } catch (e) { ok("parses", false, e.message); }
ok("no kid or family names", !/\b(lincoln|ellis|lucy|julian|caleb|howe|adrienne|andrew)\b/i.test(code));
ok("no 🔀 in index.html", src.indexOf("\u{1F500}") < 0);
ok("one db write in the block, inside nbAdjSave, one targeted path under notebookSettings/<kid>", (code.match(/db\.ref\(/g) || []).length === 1 && /db\.ref\("notebookSettings\/"\+kid\+"\/"\+path\)\.set\(/.test(code) && !/\.update\(|\.remove\(|transaction/.test(code));
const saves = code.replace("function nbAdjSave(kid,path", "").match(/nbAdjSave\(kid,[^,]+/g) || [];
ok("nbAdjSave is called only for the strand's place and this week's pins (Daily Grams: its cursor and its pins)", saves.length === 4 && saves.every((s) => /S\.cur$|picksNode\+"\/"\+wk$|"dailyGrams\/cursor"$|"dailyGrams\/pins\/"\+wk$/.test(s)), saves);
ok("the pins go only to juPicks or wordPicks", /const picksNode=words\?"wordPicks":"juPicks";/.test(code));
const setFn = code.slice(code.indexOf("function nbAdjSet("), code.indexOf("function nbAdjStep("));
ok("nbAdjSet: Mom only, and the dry-run / offline check comes before any write", /^function nbAdjSet\(kid,sub,prompt\)\{\n  if\(!momHere\(\)\) return;/.test(setFn) && setFn.indexOf("if(!db||_dryRun())") < setFn.indexOf("nbAdjSave("));
ok("the toggle and the card are Mom only", /function nbAdjToggle\(kid\)\{ if\(!momHere\(\)\) return;/.test(code) && /function nbAdjCardHtml\(kid\)\{\n  if\(!momHere\(\)\) return "";/.test(code));
ok("never a dialog", !/alert\(|confirm\(|prompt\(\s*["']/.test(code));

// ════════════ (b) the pure steps ════════════
console.log("(b) the pure steps");
const S = new Function(BLK + "\nreturn {nbAdjCursorFor,nbAdjPins,nbAdjFind,nbAdjDgPlan,nbAdjWordsView};")();
ok("the place, same week: keeps adv and the look-back book", J(S.nbAdjCursorFor({ week: 16, idx: 3, adv: 4, fd: { was: ["A"], owe: [], done: ["B"], lb: "A" } }, 16, "idx", 9)) === J({ week: 16, adv: 4, idx: 9, fd: { was: ["A"], owe: [], done: ["B"], lb: "A" } }));
ok("the place, a later week: adv 5, and last week's owed / done become this week's start", J(S.nbAdjCursorFor({ week: 15, idx: 3, adv: 4, fd: { was: [], owe: ["C"], done: ["B"] } }, 16, "idx", 9)) === J({ week: 16, adv: 5, idx: 9, fd: { was: ["C"], owe: ["C"], done: ["B"] } }));
ok("the place, numbers: from", J(S.nbAdjCursorFor(null, 16, "from", 12)) === J({ week: 16, adv: 5, from: 12 }));
const sl = (ps) => ps.split("").map((p) => ({ prompt: p }));
ok("pins: the days before the notebook day keep what they show; the day itself goes back to the run", J(S.nbAdjPins(sl("KLMNO"), null, 2)) === J({ 0: "K", 1: "L" }));
ok("pins: Mom's own earlier picks stay, a pick on the day is cleared, later picks stay", J(S.nbAdjPins(sl("KLMNO"), { 0: "Z", 2: "Y", 4: "X" }, 2)) === J({ 0: "Z", 1: "L", 4: "X" }));
ok("pins: Monday = nothing pinned", J(S.nbAdjPins(sl("KLMNO"), null, 0)) === J({}));

// ════════════ (c) the real builder ════════════
console.log("(c) the real builder");
const w = {}; (new Function("window", "document", rd("notebooks.js")))(w, undefined); const NB = w.HoweNotebooks;
const D16 = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const D17 = { monday: "December 21", tuesday: "December 22", wednesday: "December 23", thursday: "December 24", friday: "December 25" };
const LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const deck = (passed) => LET.map((x, i) => ({ id: "l" + i, subject: "Letters", prompt: x, status: "active", tier: (passed || []).indexOf(x) >= 0 ? "learned" : "daily" }))
  .concat(Array.from({ length: 20 }, (_, i) => ({ id: "n" + i, subject: "Numbers", prompt: String(i + 1), status: i < 8 ? "active" : "introduction", tier: "daily" })));
const kidsOf = (fn) => Object.keys(NB.GENERATORS).filter((k) => NB.GENERATORS[k].prek && (fn ? fn(NB.GENERATORS[k]) : true));
const own = kidsOf((g) => g.prek.ownPlanner)[0];
ok("a Pre-K notebook with its planner in the app exists (the dinosaur look)", !!own);
const looks = [["the dinosaur look (juPlanPreview)", own, {}], ["a themed look (planFor)", "kidt", { notebookTheme: Object.keys(NB.themes)[0] }]];
looks.forEach(([name, kid, extra]) => {
  console.log("  — " + name);
  const store = { letterCursor: { week: 16, idx: 10, adv: 5 }, numberCursor: { week: 16, from: 5, adv: 5 }, juPicks: {} };
  const ctxOf = (wk, over, items) => Object.assign({ weekNum: "week" + wk, weekData: { dates: wk === 16 ? D16 : D17, tasks: [] }, extraPages: {}, masteryItems: items || deck() }, extra,
    { letterCursor: store.letterCursor, numberCursor: store.numberCursor, juPicks: store.juPicks["week" + wk] || null }, over || {});
  const planOf = (wk, over, items) => { const c = ctxOf(wk, over, items); const g = NB.GENERATORS[kid]; return (g && g.prek && g.prek.ownPlanner) ? NB.juPlanPreview(c) : NB.planFor(kid, c); };
  const row = (pl, sub) => pl.subjects[sub].slots.map((s) => s.prompt).join(sub === "numbers" ? "," : "");
  // the app's nbAdjSet, on this store (same steps: pins, search, save)
  const adjust = (sub, di, prompt, items) => {
    const SUB = { letters: ["letterCursor", "idx"], numbers: ["numberCursor", "from"] }[sub];
    const wkMap = Object.assign({}, store.juPicks.week16 || {}), now = planOf(16, null, items), d0 = now.subjects[sub];
    const pins = S.nbAdjPins(d0.slots, wkMap[sub], di), picks2 = Object.assign({}, wkMap); picks2[sub] = pins;
    const cands = []; if (SUB[1] === "from") for (let v = 1; v <= 100; v++) cands.push(v); else for (let i = 0; i < d0.items.length + 5; i++) cands.push(i);
    const s = S.nbAdjFind((v) => { const o = { juPicks: picks2 }; o[SUB[0]] = S.nbAdjCursorFor(store[SUB[0]], 16, SUB[1], v); return planOf(16, o, items); }, cands, sub, di, prompt);
    if (s != null) store[SUB[0]] = S.nbAdjCursorFor(store[SUB[0]], 16, SUB[1], s); else pins[di] = String(prompt);
    store.juPicks.week16 = picks2;
    return s;
  };
  const p0 = planOf(16);
  ok(name + ": before — the week is K L M N O, the kid is on Wednesday (M)", row(p0, "letters") === "KLMNO", row(p0, "letters"));
  ok(name + ": Mom picks Q for Wednesday → K L Q R S (Monday and Tuesday kept)", adjust("letters", 2, "Q") != null && row(planOf(16), "letters") === "KLQRS", row(planOf(16), "letters"));
  ok(name + ": Monday and Tuesday are pinned as this week's picks; Wednesday on is the run", J(store.juPicks.week16.letters) === J({ 0: "K", 1: "L" }));
  ok(name + ": Mom picks back to H for Wednesday → K L H I J", adjust("letters", 2, "H") != null && row(planOf(16), "letters") === "KLHIJ", row(planOf(16), "letters"));
  // the full build saves the place, next week carries on one a day
  const out = NB.generate(kid, ctxOf(16));
  ok(name + ": the build's saved place is the one Mom set", out.letterCursor && out.letterCursor.week === 16 && out.letterCursor.idx === store.letterCursor.idx, [out.letterCursor, store.letterCursor]);
  store.letterCursor = out.letterCursor;
  ok(name + ": next week carries on from there: K L M N O after J", row(planOf(17), "letters") === "KLMNO", row(planOf(17), "letters"));
  // a number
  const n0 = row(planOf(16), "numbers");
  const sn = adjust("numbers", 2, "12");
  const n1 = planOf(16).subjects.numbers.slots;
  ok(name + ": Mom picks 12 for Wednesday's number → Wednesday shows 12, Monday and Tuesday as before", n1[2].prompt === "12" && row(planOf(16), "numbers").split(",").slice(0, 2).join() === n0.split(",").slice(0, 2).join(), [n0, row(planOf(16), "numbers"), sn]);
  // with the drills not followed, any number can be set, and the run carries on from it
  const far = adjust("numbers", 3, "95");
  ok(name + ": Thursday 95 (drills not followed) → 5, 6, 12 kept, then 95, 96", far != null && row(planOf(16), "numbers") === n0.split(",").slice(0, 2).join(",") + ",12,95,96", row(planOf(16), "numbers"));
  // following the drills, a number past the drills (front + ten) → that day only
  {
    const fdn = { followDrills: { on: true, decks: { numbers: { hasData: true, stalled: null } } } };
    store.numberCursor = { week: 16, from: 5, adv: 5 }; store.juPicks = {};
    const before = row(planOf(16, fdn), "numbers");
    const wkMap = {}, d0 = planOf(16, fdn).subjects.numbers, pins = S.nbAdjPins(d0.slots, null, 3), picks2 = { numbers: pins }, cands = []; for (let v = 1; v <= 100; v++) cands.push(v);
    const r = S.nbAdjFind((v) => planOf(16, Object.assign({}, fdn, { juPicks: picks2, numberCursor: S.nbAdjCursorFor(store.numberCursor, 16, "from", v) })), cands, "numbers", 3, "95");
    if (r == null) pins[3] = "95"; store.juPicks.week16 = picks2;
    const after = planOf(16, fdn).subjects.numbers.slots;
    ok(name + ": following the drills, 95 is past them → Thursday only (pinned), Friday stays on the run", r === null && after[3].prompt === "95" && after[3].picked && after[4].prompt === before.split(",")[4], [before, after.map((x) => x.prompt).join(","), r]);
  }
  // follow the drills: R is passed off → stepped over
  store.letterCursor = { week: 16, idx: 10, adv: 5 }; store.juPicks = {};
  const fdx = { followDrills: { on: true, decks: { letters: { hasData: true, stalled: null } } } };
  const items = deck(["R"]);
  const pF = planOf(16, fdx, items);
  if (/^KLMNO$/.test(row(pF, "letters"))) {
    const s = (() => { const wkMap = {}, d0 = pF.subjects.letters, pins = S.nbAdjPins(d0.slots, null, 2), picks2 = { letters: pins }, cands = []; for (let i = 0; i < 31; i++) cands.push(i);
      const r = S.nbAdjFind((v) => planOf(16, Object.assign({}, fdx, { juPicks: picks2, letterCursor: S.nbAdjCursorFor(store.letterCursor, 16, "idx", v) }), items), cands, "letters", 2, "Q");
      if (r != null) { store.letterCursor = S.nbAdjCursorFor(store.letterCursor, 16, "idx", r); store.juPicks.week16 = picks2; } return r; })();
    ok(name + ": following the drills, a passed-off R is stepped over → K L Q S T", s != null && row(planOf(16, fdx, items), "letters") === "KLQST", row(planOf(16, fdx, items), "letters"));
  } else ok(name + ": following the drills — the week before the pick is K L M N O", false, row(pF, "letters"));
});

// ════════════ (d) the wiring ════════════
console.log("(d) the wiring");
ok("the card goes above the week's plan on the Notebook tab, once, after the follow notes (a notebook with no planner card gets none)", src.split("nbAdjCardHtml(sel)").length === 2 && /NB_FOLLOWDRILL_WIRE: a planner card[^\n]*\n  try\{ if\(typeof nbAdjCardHtml==="function"\) juPlanHtml=nbAdjCardHtml\(sel\)\+juPlanHtml; \}catch\(e\)\{\}   \/\/ 🎛 NBADJUST/.test(src));
ok("right away: on a tablet, this week's copy is sent again, quietly (as NBTAUTO), one send at a time", /if\(W\.live\) nbAdjResend\(kid\);/.test(code) && /_nbtSendQuiet=true; let run; try\{ run=nbtSend\(kid\); \}finally\{ _nbtSendQuiet=false; \}/.test(code) && /if\(_nbtSendBusy\)\{ nbAdjResend\(kid\); return; \}/.test(code));
ok("live only when the kid's notebook day is in the week being adjusted and that week is on the tablet", /live:tablet&&String\(pos\.wk\)===String\(wk\)&&typeof nbtBuilt==="function"&&!!nbtBuilt\(kid,wk\)/.test(code));
ok("the notebook day is the 📍 bookmark on a tablet, today otherwise", /nbtBm\(kid\)/.test(code) && /let pos=\{wk:wk,day:nbtTodayDay\(\)\};/.test(code));

// ════════════ (e) slice 2 (NBADJUST2): sight words + Daily Grams ════════════
console.log("(e) slice 2: sight words and Daily Grams");
{
  const NBS = rd("notebooks.js");
  const marks = NBS.split("\n").filter((l) => /NBADJUST2/.test(l));
  ok("notebooks.js: four marked lines (Daily Grams pin, sight-word pins, the list, wordsPlan)", marks.length === 4, marks.length);
  // without pins every notebook is byte for byte the builder without the NBADJUST2 lines
  const base = NBS.replace("      var n = start + i; if (dg.pins && dg.pins[i] != null && parseInt(dg.pins[i], 10) > 0) n = parseInt(dg.pins[i], 10);   // 🎛 NBADJUST2: Mom's Advanced adjust pins a day (the days already done keep their Day); the run (start, adv) is unchanged\n      if (n > total) return;\n", "      var n = start + i; if (n > total) return;\n")
    .replace(", ctx.wordPicks ? { letters: ctx.wordPicks } : null, start,", ", null, start,").split("\n").filter((l) => !/NBADJUST2/.test(l) || /juWeekPicks/.test(l)).join("\n").replace(/   \/\/ 🎛 NBADJUST2: ctx\.wordPicks[^\n]*/, "");
  ok("the baseline has no trace of slice 2", !/NBADJUST2|wordPicks|dg\.pins|wordsPlan/.test(base));
  const w0 = {}; (new Function("window", "document", base))(w0, undefined); const OLD = w0.HoweNotebooks;
  const D = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const SW = ["the", "and", "a", "to", "said", "in", "he", "I", "of", "it", "was", "you", "they", "on", "she", "is", "for", "at", "his", "but"];
  const swItems = SW.map((x, i) => ({ id: "s" + i, subject: "Sight Words", prompt: x, status: "active", tier: "daily" }));
  const kids = Object.keys(NB.GENERATORS);
  const sample = (k) => ({ weekNum: "week16", weekData: { dates: D, tasks: [] }, extraPages: {}, masteryItems: swItems, wordCursor: { week: 16, idx: 4, adv: 5 },
    dailyGrams: { book: "b", title: "Daily Grams", total: 180, cursor: { week: 16, day: 40, adv: 5, from: 10 }, ansMeta: {}, dayAns: {}, pages: { day: {}, ans: {} } } });
  const same = kids.every((k) => { const a = NB.generate(k, sample(k)), b = OLD.generate(k, sample(k)); return a.student === b.student && a.parent === b.parent; });
  ok("no pins: every notebook (" + kids.length + ") prints byte for byte as before", same);
  // Daily Grams
  ok("Daily Grams: Day 50 on Wednesday (start 40) → start 48, Monday and Tuesday keep Days 40 and 41", J(S.nbAdjDgPlan([40, 41, 42, 43, 44], null, 2, 50)) === J({ start: 48, pins: { 0: 40, 1: 41 }, only: false }));
  ok("Daily Grams: a Day before the book can fill the week (Day 2 on Thursday) → that day only", J(S.nbAdjDgPlan([1, 2, 3, 4, 5], null, 3, 2)) === J({ start: null, pins: { 0: 1, 1: 2, 2: 3, 3: 2 }, only: true }));
  const I = NB._internal, days = Object.keys(D);
  const pl = I.dgWeekPlan({ book: "b", total: 180, cursor: { week: 16, day: 48, adv: 5, from: 10 }, pins: { 0: 40, 1: 41 } }, 16, days, D);
  ok("the builder: Mon 40, Tue 41, Wed 50, Thu 51, Fri 52; the saved place is start 48", pl.days.map((d) => d.n).join() === "40,41,50,51,52" && pl.cursor.day === 48 && pl.cursor.adv === 5, [pl.days.map((d) => d.n), pl.cursor]);
  const nx = I.dgWeekPlan({ book: "b", total: 180, cursor: pl.cursor }, 17, days, D);
  ok("next week carries on one a day: 53 … 57", nx.days.map((d) => d.n).join() === "53,54,55,56,57", nx.days.map((d) => d.n));
  // sight words, through the builder's own wordsPlan
  const wctx = (over) => Object.assign({ weekNum: "week16", weekData: { dates: D, tasks: [] }, extraPages: {}, masteryItems: swItems, wordCursor: { week: 16, idx: 4, adv: 5 } }, over || {});
  const view = (over) => S.nbAdjWordsView(NB.wordsPlan(wctx(over), 5), (over || {}).wordPicks);
  const row = (v) => v.subjects.words.slots.map((x) => x.prompt).join(" ");
  ok("sight words before: said in he I of", row(view()) === "said in he I of", row(view()));
  const v0 = view(), pins = S.nbAdjPins(v0.subjects.words.slots, null, 2), cands = []; for (let i = 0; i < SW.length + 5; i++) cands.push(i);
  const sFound = S.nbAdjFind((v) => view({ wordPicks: pins, wordCursor: S.nbAdjCursorFor({ week: 16, idx: 4, adv: 5 }, 16, "idx", v) }), cands, "words", 2, "they");
  const after = view({ wordPicks: pins, wordCursor: S.nbAdjCursorFor({ week: 16, idx: 4, adv: 5 }, 16, "idx", sFound) });
  ok("Mom picks “they” for Wednesday → said in they on she (Monday and Tuesday kept)", sFound != null && row(after) === "said in they on she", [sFound, row(after)]);
  const full = NB.wordsPlan(wctx({ wordPicks: pins, wordCursor: S.nbAdjCursorFor({ week: 16, idx: 4, adv: 5 }, 16, "idx", sFound) }), 5);
  const nxt = NB.wordsPlan(wctx({ weekNum: "week17", wordCursor: full.cursor }), 5);
  ok("next week carries on: is for at his but", nxt.days.map((d) => d.word).join(" ") === "is for at his but", nxt.days.map((d) => d.word));
  // the real 1st-grade notebook prints the pinned week
  const k1 = kids.filter((k) => NB.GENERATORS[k].build === I.generateLucy)[0];
  if (k1) {
    const html = NB.generate(k1, wctx({ wordPicks: pins, wordCursor: S.nbAdjCursorFor({ week: 16, idx: 4, adv: 5 }, 16, "idx", sFound) })).student;
    ok("the 1st-grade notebook prints those words", ["said", "in", "they", "on", "she"].every((x) => html.indexOf(">" + x + "<") >= 0 || html.indexOf("#" + x.split("").join("#")) >= 0));
  }
  // the app wiring for slice 2
  ok("haNbContext passes this week's word pins", /wordCursor:luWordsCursorOf\(kid\), wordPicks:\(\(\(\(\(\(notebookSettings\|\|\{\}\)\[kid\]\)\|\|\{\}\)\.wordPicks\)\|\|\{\}\)\[tgtWk\]\)\|\|null,/.test(src));
  ok("nbDgCtx passes this week's Daily Grams pins, and the prefetch loads a pinned day's page", /pins:nbDgPinsOf\(kid\), ansMeta/.test(src) && /const pin=\(nbDgPinsOf\(kid\)\|\|\{\}\)\[i\], d=/.test(src));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

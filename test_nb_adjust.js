// 🎛 NBADJUST (Andrew's ask 2026-12-13, his pick 2026-12-14 "Right away"): Mom's Advanced adjust on the Notebook tab sets what a
// Pre-K kid's notebook day shows for 🔤 letters and 🔢 numbers; from there the run moves on one a day by itself.
//  (a) the block: once, after CBPLAN_END; Mom only; writes only the two places + the week's picks, targeted, never in a dry run
//  (b) the pure steps: the saved place for a week, the pins for the days already done
//  (c) a replay through the REAL builder (dinosaur look via juPlanPreview, a themed look via planFor): the kid is on Wednesday,
//      Mom picks ahead, picks back, a number; follow-the-drills steps over a passed-off letter; a pick past the drills is that day
//      only; finished days never change; the full build saves the place and next week carries on from it
//  (d) the wiring: the card above the week's plan, the quiet tablet re-send
//  (e) slice 2 (NBADJUST2): sight words + Daily Grams · (f) slice 3 (NBADJUST3): the four banks (word, CogAT verbal, number
//      reasoning, conventions) — no pins = byte for byte; a pick mid-week keeps the done days, wraps round the list, and the
//      app's own view / set steps write only the bank's cursor and this week's pins · (g) slice 4 (NBADJUST4): the ladders — no
//      lead = byte for byte; the done days' items lead the week, the walk goes on from Mom's item, next week after it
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
ok("nbAdjSave is called only for the strand's place and this week's pins (Daily Grams and the banks: their cursor and their pins)", saves.length === 7 && saves.every((s) => /S\.cur$|picksNode\+"\/"\+wk$|"dailyGrams\/cursor"$|"dailyGrams\/pins\/"\+wk$|S\.node\+"\/cursor"$|S\.node\+"\/pins\/"\+wk$|"ladders\/"\+S\.lad\+"\/cur"$/.test(s)), saves);
ok("the pins go only to juPicks or wordPicks", /const picksNode=words\?"wordPicks":"juPicks";/.test(code));
const setFn = code.slice(code.indexOf("function nbAdjSet("), code.indexOf("function nbAdjStep("));
ok("nbAdjSet: Mom only, and the dry-run / offline check comes before any write", /^function nbAdjSet\(kid,sub,prompt\)\{\n  if\(!momHere\(\)\) return;/.test(setFn) && setFn.indexOf("if(!db||_dryRun())") < setFn.indexOf("nbAdjSave("));
ok("the toggle and the card are Mom only", /function nbAdjToggle\(kid\)\{ if\(!momHere\(\)\) return;/.test(code) && /function nbAdjCardHtml\(kid\)\{\n  if\(!momHere\(\)\) return "";/.test(code));
ok("never a dialog", !/alert\(|confirm\(|prompt\(\s*["']/.test(code));

// ════════════ (b) the pure steps ════════════
console.log("(b) the pure steps");
const S = new Function(BLK + "\nreturn {nbAdjCursorFor,nbAdjPins,nbAdjFind,nbAdjDgPlan,nbAdjWordsView};")();
const S2 = new Function(BLK + "\nreturn {nbAdjBankPlan};")();
const S3 = new Function(BLK + "\nreturn {nbAdjLadDone,nbAdjLadCur};")();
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
  const NBS = rd("notebooks.js").replace(/ && nbPinsWk\([^)]*\)/g, "");   // slice 3's week check on the pins (tested in (f))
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
  ok("nbDgCtx passes this week's Daily Grams pins, and the prefetch loads a pinned day's page", /pins:nbDgPinsOf\(kid\),( pinsWk:nbTargetWkNum\(\),)? ansMeta/.test(src) && /const pin=\(nbDgPinsOf\(kid\)\|\|\{\}\)\[i\], d=/.test(src));
}

// ════════════ (f) slice 3 (NBADJUST3): the banks ════════════
console.log("(f) slice 3: the banks");
{
  const NBS = rd("notebooks.js");
  ok("notebooks.js: the bank pins are one helper (lnBankAt), used by all four bank plans, and exported", (NBS.match(/list\[lnBankAt\((wb|cb|qb), start, i, n, wk\)\]/g) || []).length === 4 && /bankAt: lnBankAt,/.test(NBS));
  // the baseline: the bank plans without NBADJUST3
  const a = NBS.indexOf("  // 🎛 NBADJUST3"), b = NBS.indexOf("  function lnWordBankPlan(");
  const base = (NBS.slice(0, a) + NBS.slice(b)).replace(/ && nbPinsWk\([^)]*\)/g, "").replace(/list\[lnBankAt\((wb|cb|qb), start, i, n, wk\)\]/g, "list[(((start - 1 + i) % n) + n) % n]").split("\n").filter((l) => !/NBADJUST3/.test(l)).join("\n");
  ok("the baseline has no trace of slice 3", !/NBADJUST3|lnBankAt|nbPinsWk/.test(base));
  const w0 = {}; (new Function("window", "document", base))(w0, undefined); const OLD = w0.HoweNotebooks;
  const D = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const WORDS = Array.from({ length: 30 }, (_, i) => ({ word: "word" + (i + 1), pos: "noun", def: "meaning " + (i + 1), syn: "syn" + (i + 1), ex1: "A word" + (i + 1) + " here.", ex2: "" }));
  const CQ = Array.from({ length: 30 }, (_, i) => ({ type: "A", text: "cq item " + (i + 1), c: ["a", "b", "c", "d"], ans: "A" }));
  const QB = Array.from({ length: 30 }, (_, i) => ({ type: "NS", text: "qb item " + (i + 1), c: ["1", "2", "3", "4", "5"], ans: "B", rule: "+" + (i + 1) }));
  const CV = Array.from({ length: 30 }, (_, i) => ({ type: "SP", text: "cv item " + (i + 1), c: ["w", "x", "y", "z", "No mistake"], ans: "E" }));
  const cur = (d) => ({ week: 16, day: d, adv: 5, from: 10 });
  const banks = (pins) => ({ wordBank: { label: "Words", cursor: cur(7), words: WORDS, pins: pins || null }, cogatBank: { cursor: cur(3), items: CQ, pins: pins || null },
    quantBank: { cursor: cur(12), items: QB, pins: pins || null }, convBank: { cursor: cur(28), items: CV, pins: pins || null } });
  const sample = (pins) => Object.assign({ weekNum: "week16", weekData: { dates: D, tasks: [] }, extraPages: {} }, banks(pins));
  const kids = Object.keys(NB.GENERATORS);
  const diff = kids.filter((k) => { let x, y; try { x = NB.generate(k, sample()); } catch (e) { x = { err: String(e) }; } try { y = OLD.generate(k, sample()); } catch (e) { y = { err: String(e) }; } return J(x) !== J(y); });
  ok("no pins: every notebook (" + kids.length + ") builds byte for byte as before, banks and saved places included", !diff.length, diff);
  // the pure step
  ok("a bank: #20 on Wednesday (week 7–11) → start 18, Monday and Tuesday keep #7 and #8", J(S2.nbAdjBankPlan([7, 8, 9, 10, 11], null, 2, 20, 30)) === J({ start: 18, pins: { 0: 7, 1: 8 } }));
  ok("a bank wraps: #1 on Thursday → start 28 (the list's end), the days before kept", J(S2.nbAdjBankPlan([5, 6, 7, 8, 9], { 4: 3 }, 3, 1, 30)) === J({ start: 28, pins: { 0: 5, 1: 6, 2: 7, 4: 3 } }));
  ok("a bank: Monday → nothing pinned", J(S2.nbAdjBankPlan([5, 6, 7, 8, 9], null, 0, 15, 30)) === J({ start: 15, pins: {} }));
  // the builder, all four plans
  const plans = [["word bank", "wordBankPlan", "wordBank", (p) => p.words.map((x) => +x.word.replace("word", ""))],
    ["CogAT verbal", "cogatBankPlan", "cogatBank", (p) => p.items.map((x) => +x.text.replace("cq item ", ""))],
    ["number reasoning", "quantBankPlan", "quantBank", (p) => p.items.map((x) => +x.text.replace("qb item ", ""))],
    ["conventions", "convBankPlan", "convBank", (p) => p.items.map((x) => +x.text.replace("cv item ", ""))]];
  const days = Object.keys(D);
  plans.forEach(([nm, fn, node, nums]) => {
    const b0 = banks()[node], st = b0.cursor.day, shown = [0, 1, 2, 3, 4].map((i) => ((st - 1 + i) % 30) + 1);
    const r = S2.nbAdjBankPlan(shown, null, 2, 29, 30);
    const pl = NB[fn](Object.assign({}, b0, { cursor: Object.assign({}, b0.cursor, { day: r.start }), pins: r.pins }), 16, days);
    ok(nm + ": #29 on Wednesday → " + shown.slice(0, 2).join(", ") + ", 29, 30, 1 (wraps); saved start " + r.start, J(nums(pl)) === J(shown.slice(0, 2).concat([29, 30, 1])) && pl.cursor.day === r.start && pl.cursor.adv === 5 && pl.cursor.from === 10, [nums(pl), pl.cursor]);
    const nx = NB[fn](Object.assign({}, b0, { cursor: pl.cursor, pins: null }), 17, days);
    ok(nm + ": next week carries on one a day: 2 … 6", J(nums(nx)) === J([2, 3, 4, 5, 6]), nums(nx));
    const bad = NB[fn](Object.assign({}, b0, { pins: { 0: 99, 1: 0 } }), 16, days);
    ok(nm + ": a pin past the list's end (the list got shorter) is ignored", J(nums(bad)) === J(shown), nums(bad));
  });
  // a real notebook with Mom's word bank prints the pinned week
  const lk = kids.filter((k) => NB.GENERATORS[k].build === NB._internal.generateLincoln)[0] || "lincoln";
  if (NB.GENERATORS[lk]) {
    const r = S2.nbAdjBankPlan([7, 8, 9, 10, 11], null, 2, 20, 30);
    const c = sample(); c.wordBank = Object.assign({}, c.wordBank, { cursor: cur(r.start), pins: r.pins });
    const out = NB.generate(lk, c), html = out.student + out.parent;
    ok("the 5th-grade notebook prints word7, word8, word20, word21, word22 and saves start 18", ["word7", "word8", "word20", "word21", "word22"].every((x) => html.indexOf(">" + x + "<") >= 0 || html.indexOf(x) >= 0) && html.indexOf("word9") < 0 && html.indexOf("word10") < 0 && out.wordBankCursor && out.wordBankCursor.day === 18, out.wordBankCursor);
  }
  // the app steps, on a stand-in app (the block's own nbAdjView / nbAdjSet)
  const writes = [];
  const app = new Function("NB", "writes", BLK + `
    var window={HoweNotebooks:NB}, notebookSettings={lk:{wordBank:{cursor:{week:16,day:7,adv:5,from:10}}}}, HA_LS={setItem(){}}, db={ref:(p)=>({set:(v)=>writes.push([p,v])})};
    var WORDS=${JSON.stringify(WORDS)};
    function momHere(){ return true; } function _dryRun(){ return false; } function nbTargetWk(){ return "week16"; } function nbTargetWkNum(){ return 16; } function nbDgWeekLen(){ return 5; }
    function nbAdjDays(){ return ["monday","tuesday","wednesday","thursday","friday"]; }
    function nbAdjWhere(){ return {wk:"week16",day:"wednesday",di:2,days:nbAdjDays(),live:false,bmWk:"week16"}; }
    function nbAdjRepaint(){} var DAY_LBL={wednesday:"Wednesday"}; function cap(x){ return x; }
    function nbBankCursorFor(old,pos){ const wk=nbTargetWkNum(), c={week:wk,day:pos,adv:nbDgWeekLen()}, f=old&&parseInt(old.from,10); if(f>0) c.from=Math.min(f,wk); else if(old&&old.week&&wk<parseInt(old.week,10)) c.from=wk; return c; }
    function nbWbCtx(kid){ const c=notebookSettings[kid].wordBank; return {label:"",cursor:c.cursor||null,words:WORDS,pins:nbBankPinsOf(kid,"wordBank")}; }
    function nbCqCtx(){ return null; } function nbQbCtx(){ return null; } function nbCvCtx(){ return null; }
    return {nbAdjView, nbAdjSet, nbAdjLab, NB_ADJ_SUBS, settings:()=>notebookSettings};`)(NB, writes);
  const WB = app.NB_ADJ_SUBS.filter((x) => x.k === "wb")[0];
  ok("four bank strands, each with its own node: wordBank, cogatBank, quantBank, convBank", J(app.NB_ADJ_SUBS.filter((x) => x.kind === "bank").map((x) => x.node)) === J(["wordBank", "cogatBank", "quantBank", "convBank"]));
  const v0 = app.nbAdjView("lk", WB);
  ok("the view: this week's positions, the word bank labelled by its words", v0 && v0.slots.map((x) => x.prompt).join() === "7,8,9,10,11" && v0.items.length === 30 && app.nbAdjLab(v0, WB, "9") === "word9", v0 && v0.slots);
  ok("a bank Mom hasn't filled has no row", app.nbAdjView("lk", app.NB_ADJ_SUBS.filter((x) => x.k === "cq")[0]) === null);
  app.nbAdjSet("lk", "wb", "20");
  ok("nbAdjSet writes only wordBank/cursor (start 18, start week kept) and wordBank/pins/week16 ({0:7,1:8})", J(writes) === J([["notebookSettings/lk/wordBank/cursor", { week: 16, day: 18, adv: 5, from: 10 }], ["notebookSettings/lk/wordBank/pins/week16", { 0: 7, 1: 8 }]]), writes);
  const v1 = app.nbAdjView("lk", WB);
  ok("the view after: 7, 8, 20, 21, 22 (the first two pinned)", v1 && v1.slots.map((x) => x.prompt).join() === "7,8,20,21,22" && v1.slots[0].picked && v1.slots[1].picked && !v1.slots[2].picked, v1 && v1.slots);
  ok("a CogAT item reads as #n on the card", app.nbAdjLab({ lab: {} }, app.NB_ADJ_SUBS.filter((x) => x.k === "cq")[0], "4") === "#4");
  // the wiring
  ok("the four bank contexts pass this week's pins", ["wordBank", "cogatBank", "quantBank", "convBank"].every((n) => src.indexOf('pins:(typeof nbBankPinsOf==="function"?nbBankPinsOf(kid,"' + n + '"):null), pinsWk:nbTargetWkNum() }; }   // 🎛 NBADJUST3') > 0));
  ok("every pin map goes out with its week: the banks, Daily Grams (pinsWk) and the sight words (wordPicksWk)", (src.match(/pinsWk:nbTargetWkNum\(\) \}; \}   \/\/ 🎛 NBADJUST3/g) || []).length === 4 && /pins:nbDgPinsOf\(kid\), pinsWk:nbTargetWkNum\(\),/.test(src) && /\)\[tgtWk\]\)\|\|null, wordPicksWk:tgtN,/.test(src));
  // Print weeks… carries this week's context on: a later week must not repeat this week's pins
  {
    const wb = { label: "", cursor: cur(7), words: WORDS, pins: { 0: 25, 1: 26 }, pinsWk: 16 }, d5 = Object.keys(D);
    const nums = (p) => p.words.map((x) => +x.word.replace("word", ""));
    ok("the pins count in their own week (16: 25, 26, 9, 10, 11) …", J(nums(NB.wordBankPlan(wb, 16, d5))) === J([25, 26, 9, 10, 11]), nums(NB.wordBankPlan(wb, 16, d5)));
    ok("… and not in week 17 (12 … 16)", J(nums(NB.wordBankPlan(wb, 17, d5))) === J([12, 13, 14, 15, 16]), nums(NB.wordBankPlan(wb, 17, d5)));
    const dg = { book: "b", total: 180, cursor: { week: 16, day: 48, adv: 5, from: 10 }, pins: { 0: 40, 1: 41 }, pinsWk: 16 };
    ok("Daily Grams: week 17 doesn't repeat week 16's pinned Days", NB._internal.dgWeekPlan(dg, 17, d5, D).days.map((d) => d.n).join() === "53,54,55,56,57" && NB._internal.dgWeekPlan(dg, 16, d5, D).days.map((d) => d.n).join() === "40,41,50,51,52");
    const SWl = ["the", "and", "a", "to", "said", "in", "he", "I", "of", "it", "was", "you", "they", "on", "she", "is", "for", "at", "his", "but"];
    const sw = SWl.map((x, i) => ({ id: "s" + i, subject: "Sight Words", prompt: x, status: "active", tier: "daily" }));
    const wc = (wk, over) => Object.assign({ weekNum: "week" + wk, weekData: { dates: D, tasks: [] }, extraPages: {}, masteryItems: sw, wordCursor: { week: 16, idx: 4, adv: 5 }, wordPicks: { 0: "but", 1: "his" }, wordPicksWk: 16 }, over || {});
    const w16 = NB.wordsPlan(wc(16), 5).days.map((d) => d.word), w17 = NB.wordsPlan(wc(17), 5).days.map((d) => d.word);
    ok("sight words: the pins show in week 16, not in week 17", w16[0] === "but" && w16[1] === "his" && w17[0] !== "but" && w17[1] !== "his", [w16, w17]);
  }
}

// ════════════ (g) slice 4 (NBADJUST4): the ladders ════════════
console.log("(g) slice 4: the ladders");
{
  const NBS = require("./test_fixtures/nb_ladstart_out.js").nb(rd("notebooks.js"));   // 🚪 NBLADSTART (2026-12-26) taken out first: it changed lines this baseline looks for
  // the baseline: the engine without NBADJUST4
  const cutA = NBS.indexOf("  // 🎛 NBADJUST4 (Mom's Advanced adjust"), cutB = NBS.indexOf("  // The next unprinted place (for the card's \"up next\")");
  let base = NBS.slice(0, cutA) + NBS.slice(cutB);
  const back = [
    ["    var r = { week: w, lv: cur.lv, from: f, adv: (a == null || a < 0) ? 0 : a, opt: o };\n    var ld = ladLead(track, cur.lead); if (ld) r.lead = ld;   // 🎛 NBADJUST4\n    return r;\n  }\n", "    return { week: w, lv: cur.lv, from: f, adv: (a == null || a < 0) ? 0 : a, opt: o };\n  }\n"],
    ["    if (c) p = ladAfter(track, c, !!state.opt);   // 🎛 NBADJUST4: the lead (if any) isn't part of the walk", "    if (c) p = ladSettle(track, c.lv, c.from + c.adv, !!state.opt, c.opt);"],
    ["      else if (wk > c.week) p = ladAfter(track, c, opt);   // 🎛 NBADJUST4", "      else if (wk > c.week) p = ladSettle(track, c.lv, c.from + c.adv, opt, c.opt);"]];
  back.forEach(([a, b]) => { ok("baseline: found once — " + b.trim().slice(0, 50), base.split(a).length === 2); base = base.replace(a, b); });
  const leadAt = base.indexOf("    var start = p, lead = "), leadEnd = base.indexOf("    while (out.items.length < n && !p.stop && !p.end) {", leadAt);
  ok("baseline: the lead loop found", leadAt > 0 && leadEnd > leadAt);
  base = base.slice(0, leadAt) + "    var start = p;\n" + base.slice(leadEnd);
  base = base.split("\n").filter((l) => !/NBADJUST4/.test(l)).join("\n");
  { const tr = base.match(/[^\n]*(NBADJUST4|ladLead|ladAfter|lead\.forEach|c\.lead)[^\n]*/); ok("the baseline has no trace of slice 4", !tr, tr && tr[0].slice(0, 200)); }
  const w0 = {}; (new Function("window", "document", base))(w0, undefined); const OLD = w0.HoweNotebooks.ladders, LD = NB.ladders;
  const FILES = { reading: "read_and_answer", number: "number_thinking", reasoning: "reasoning", words: "word_of_day", language: "language" };
  const T = {}, T0 = {}; Object.keys(FILES).forEach((k) => { const j = JSON.parse(rd("ladders/" + FILES[k] + ".json")); Object.keys(j.levels || {}).forEach((l) => { delete j.levels[l].start; });   /* 🚪 NBLADSTART: without the rungs' start items (its own test_nb_ladstart.js), so this stays "the same as before" */ T[k] = LD.track(k, j); T0[k] = OLD.track(k, j); });
  // no lead: every kind, many places, every week around them → the same as before
  // 🪜 LADSTAY (2026-12-27) is newer: reading and number stay at the child's level (test_lad_stay.js), so this check runs with it taken out
  const wc = {}; (new Function("window", "document", require("./test_fixtures/lad_stay_out.js").nb(rd("notebooks.js"))))(wc, undefined); const LDC = wc.HoweNotebooks.ladders;
  let same = true, n = 0;
  Object.keys(T).forEach((k) => {
    const t = T[k], lvs = t.order.filter((x) => LD.list(t, x, false).length);
    lvs.forEach((lv) => [0, 3, 57, 58, 59].forEach((from) => [0, 2, 5, 6].forEach((adv) => [14, 16, 17, 20].forEach((wk) => {
      const st = { on: true, lv: lv, opt: false, cur: { week: 16, lv: lv, from: from, adv: adv, opt: false } };
      n++; if (J(LDC.next(t, st, wk, LDC.perWeek[k])) !== J(OLD.next(T0[k], st, wk, OLD.perWeek[k])) || J(LDC.where(t, st)) !== J(OLD.where(T0[k], st))) same = false;
    }))));
  });
  ok("no lead: next and where are the same as before for every ladder (" + n + " places)", same);
  // the pure steps
  ok("done items: one a school day → the days before", S3.nbAdjLadDone("day", 2, ["monday", "tuesday", "wednesday", "thursday", "friday"]) === 2);
  ok("done items: reading → the reading days before (Tue, Thu: on Wednesday, 1; on Friday, 2)", S3.nbAdjLadDone("read", 2, ["monday", "tuesday", "wednesday", "thursday", "friday"], ["tuesday", "thursday"]) === 1 && S3.nbAdjLadDone("read", 4, ["monday", "tuesday", "wednesday", "thursday", "friday"], ["tuesday", "thursday"]) === 2);
  ok("done items: the week's puzzle page → none until the week is done", S3.nbAdjLadDone("week", 3, []) === 0);
  // a replay: number thinking, g1 at #5, Mom on Wednesday picks #20
  const t = T.number, st0 = { on: true, lv: "g1", opt: false, cur: { week: 16, lv: "g1", from: 4, adv: 5, opt: false } };
  const nums = (r) => r.items.map((x) => x.lv + "#" + x.num).join(" ");
  const w16 = LD.next(t, st0, 16, 5);
  ok("before: g1 #5 … #9", nums(w16) === "g1#5 g1#6 g1#7 g1#8 g1#9", nums(w16));
  const cur = S3.nbAdjLadCur(st0.cur, 16, w16.items, 2, "g1", 19, false);
  ok("Mom's place: g1 from 19, adv 5, the lead = Monday's and Tuesday's items", J(cur) === J({ week: 16, lv: "g1", from: 19, adv: 5, opt: false, lead: [{ lv: "g1", i: 4 }, { lv: "g1", i: 5 }] }), cur);
  const st1 = Object.assign({}, st0, { cur: cur }), a16 = LD.next(t, st1, 16, 5);
  ok("the week: #5, #6 kept, then #20, #21, #22", nums(a16) === "g1#5 g1#6 g1#20 g1#21 g1#22", nums(a16));
  ok("the place the week saves keeps the lead, so the same week built again is the same", J(a16.cursor) === J(cur) && nums(LD.next(t, Object.assign({}, st0, { cur: a16.cursor }), 16, 5)) === nums(a16));
  ok("next week carries on one a day: #23 … #27", nums(LD.next(t, st1, 17, 5)) === "g1#23 g1#24 g1#25 g1#26 g1#27", nums(LD.next(t, st1, 17, 5)));
  ok("the card's up next: #23", LD.where(t, st1).num === 23 && LD.where(t, st1).lv === "g1");
  ok("a week before: no lead, the walk as before", nums(LD.next(t, st1, 15, 5)) === nums(OLD.next(T0.number, st1, 15, 5)));
  // a 4-day week (the number page cuts to the school days): #5 #6 #20 #21, next week from #22
  const lnt = NB._internal && NB._internal.lntDays;
  const c4 = Object.assign({}, cur, { adv: 4 });
  ok("a week that printed 4 (adv 4): next week starts at #22", nums(LD.next(t, Object.assign({}, st0, { cur: c4 }), 17, 5)).indexOf("g1#22 ") === 0);
  // past the level's end: number stays at the child's level (🪜 LADSTAY 2026-12-27; it went on into the next level before)
  const cEnd = S3.nbAdjLadCur(st0.cur, 16, w16.items, 2, "g1", 59, false);
  ok("Mom picks the level's last item: #5, #6, #60, then the level's #1, #2 again", nums(LD.next(t, Object.assign({}, st0, { cur: cEnd }), 16, 5)) === "g1#5 g1#6 g1#60 g1#1 g1#2", nums(LD.next(t, Object.assign({}, st0, { cur: cEnd }), 16, 5)));
  ok("a lead naming a level that isn't there → no lead (the walk as the place says)", nums(LD.next(t, Object.assign({}, st0, { cur: Object.assign({}, cur, { lead: [{ lv: "zz", i: 1 }] }) }), 16, 5)) === "g1#20 g1#21 g1#22 g1#23 g1#24");
  // the real notebooks: a lead prints its items, and no lead prints as before
  const kids = Object.keys(NB.GENERATORS), D = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const lctx = (c) => ({ weekNum: "week16", weekData: { dates: D, tasks: [] }, extraPages: {}, ladders: { reasoning: { on: true, ready: true, lv: "g2", cur: c, next: LD.next(T.reasoning, { on: true, lv: "g2", cur: c }, 16, 6) } } });
  const rc0 = { week: 16, lv: "g2", from: 10, adv: 6, opt: false };
  const w2 = {}; (new Function("window", "document", base))(w2, undefined);
  const same2 = kids.every((k) => { const a = NB.generate(k, lctx(rc0)), b = w2.HoweNotebooks.generate(k, lctx(rc0)); return a.student === b.student && a.parent === b.parent && J(a.reasoningLadderCursor) === J(b.reasoningLadderCursor); });
  ok("no lead: every notebook (" + kids.length + ") prints its puzzle page byte for byte as before", same2);
  const rc1 = S3.nbAdjLadCur(rc0, 16, LD.next(T.reasoning, { on: true, lv: "g2", cur: rc0 }, 16, 6).items, 0, "g2", 40, false);
  const o1 = NB.generate(kids[0], lctx(rc1));
  ok("the puzzle page (one for the week): Mom's #41 leads it, and the saved place is hers", o1.reasoningLadderCursor && o1.reasoningLadderCursor.from === 40 && !o1.reasoningLadderCursor.lead && o1.student !== NB.generate(kids[0], lctx(rc0)).student, o1.reasoningLadderCursor);
  // the app steps, on a stand-in app
  const writes = [];
  const NUMJ = rd("ladders/number_thinking.json");
  const app = new Function("NB", "writes", BLK + `
    var window={HoweNotebooks:NB}, notebookSettings={kk:{ladders:{number:{on:true,lv:"g1",cur:{week:16,lv:"g1",from:4,adv:5,opt:false}}}}}, HA_LS={setItem(){}}, db={ref:(p)=>({set:(v)=>writes.push([p,v])})};
    var TR=NB.ladders.track("number",JSON.parse(${JSON.stringify(NUMJ)}));
    function momHere(){ return true; } function _dryRun(){ return false; } function nbTargetWk(){ return "week16"; } function nbTargetWkNum(){ return 16; } function nbDgWeekLen(){ return 5; }
    function nbAdjDays(){ return ["monday","tuesday","wednesday","thursday","friday"]; }
    function nbAdjWhere(){ return {wk:"week16",day:"wednesday",di:2,days:nbAdjDays(),live:false,bmWk:"week16"}; }
    function nbAdjRepaint(){} var DAY_LBL={wednesday:"Wednesday"}; function cap(x){ return x; }
    function nbLadderLib(){ return NB.ladders; } function nbLadderTrack(k){ return k==="number"?TR:null; } function nbLadderWant(){}
    function nbLadderState(kid,k){ const s=((notebookSettings[kid].ladders||{})[k])||{}; return {on:s.on===true,lv:s.lv||null,opt:false,cur:s.cur||null,days:null}; }
    function nbThemeOf(){ return ""; } function nbLevelOf(){ return ""; }
    NB.ladderPages=function(){ return {number:true,reading:false}; };
    function nbAdjSave(kid,path,val){ writes.push(["notebookSettings/"+kid+"/"+path,val]); const ps=path.split("/"); let o=notebookSettings[kid]; for(let i=0;i<ps.length-1;i++){ o=o[ps[i]]=o[ps[i]]||{}; } o[ps[ps.length-1]]=val; }
    return {nbAdjView, nbAdjSet, nbAdjStep, nbAdjLab, NB_ADJ_SUBS};`)(Object.assign({}, NB), writes);
  const LN = app.NB_ADJ_SUBS.filter((x) => x.k === "ln")[0];
  ok("five ladder strands: reading, number, reasoning, words, language", J(app.NB_ADJ_SUBS.filter((x) => x.kind === "ladder").map((x) => x.lad)) === J(["reading", "number", "reasoning", "words", "language"]));
  const v0 = app.nbAdjView("kk", LN);
  ok("the view: the week's items, Wednesday's is the next one (#7), chips around it in its level", v0 && v0.slots.map((x) => app.nbAdjLab(v0, LN, x.prompt)).join(" ") === "#5 #6 #7 #8 #9" && v0.at === 2 && v0.items[0].prompt === "g1|0" && v0.items.length === 27, v0 && [v0.slots, v0.at, v0.items.length]);
  ok("a ladder that's off or not loaded has no row", app.nbAdjView("kk", app.NB_ADJ_SUBS.filter((x) => x.k === "lz")[0]) === null);
  app.nbAdjSet("kk", "ln", "g1|19");
  ok("nbAdjSet writes only ladders/number/cur: Mom's place + the done days' lead", J(writes) === J([["notebookSettings/kk/ladders/number/cur", { week: 16, lv: "g1", from: 19, adv: 5, opt: false, lead: [{ lv: "g1", i: 4 }, { lv: "g1", i: 5 }] }]]), writes);
  const v1 = app.nbAdjView("kk", LN);
  ok("the view after: #5 #6 #20 #21 #22", v1 && v1.slots.map((x) => app.nbAdjLab(v1, LN, x.prompt)).join(" ") === "#5 #6 #20 #21 #22", v1 && v1.slots);
  writes.length = 0; app.nbAdjStep("kk", "ln", 1);
  ok("Ahead one: #21 next, the lead still the done days", writes.length === 1 && writes[0][1].from === 20 && J(writes[0][1].lead) === J([{ lv: "g1", i: 4 }, { lv: "g1", i: 5 }]), writes);
  writes.length = 0; app.nbAdjSet("kk", "ln", "g1|0"); app.nbAdjStep("kk", "ln", -1);
  ok("Back one at the level's first item: nothing (a ladder doesn't wrap)", writes.length === 1, writes.length);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

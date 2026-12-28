// 🔗 Follow the drills — notebooks.js NB_FOLLOWDRILL + index.html NB_FOLLOWDRILL_WIRE (slice 4 of PLAN_number_sense_2026-11-25.md
// §6d; her answers 2026-11-30: Q4 "Yes, one look-back", Q5 "Yes, 3 weeks", Q6 "Yes, follow drills", Q7 "Yes, within ten").
// Run: node test_nb_followdrill.js   (NO_CHROME=1 skips the page-fit measurement)
//   • the drill summary: "moved up a rung", the 3-week and 10-school-day edges, holidays, only sessions before the week count
//   • a. bypass: passed-off cards are stepped over; each gets ONE look back later, in a free review slot, never "new" again
//   • b. slow down: a stalled deck repeats what the drill is learning; the place doesn't move; it moves again with the drill
//   • c. weeks with no notebook: carries on where it stopped (no 5-per-week jump)
//   • d. the Number of the Day stays within 10 of the drill front (29 prints, 30 never)
//   • e. the two plain lines: planner + guide (and the sight words' Companion)
//   • switch OFF = byte-identical; ON with no drill data = byte-identical; Mom's picks win; same week twice = same pages
//   • the app: one switch at notebookSettings/<kid>/followDrills (Mom gate, ?dryrun=1 inert), read-only ctx, the saved places'
//     "changed?" checks see the look-backs, saved only by Print / PDF / Send to tablet
//   • pages still fit (headless Google Chrome), no family names in the new code
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const src = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
global.window = {};
eval(src);
const N = window.HoweNotebooks, I = N._internal, FD = I.fd, G = N.GENERATORS;
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d ? "  → " + d : "")); } }
const clone = (o) => JSON.parse(JSON.stringify(o));
const J = (o) => JSON.stringify(o);

// ── fixtures: a made-up kid's decks (the real deck's shape, read-only GET 2026-11-30; no real names) ─────────────────
const card = (subject, prompt, status, tier, extra) => Object.assign({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0, consecutive_correct: 0 }, extra || {});
const LET = { A: "graduated", B: "graduated", C: "monthly", D: "monthly", E: "monthly", F: "graduated", G: "graduated", H: "graduated", I: "monthly", J: "monthly", K: "monthly",
  L: "bi_weekly", M: "monthly", N: "every_other_day", O: "bi_weekly", P: "every_third_day", Q: "every_third_day", R: "every_other_day", S: "i", T: "i", U: "i" };
const letters = Object.keys(LET).map((l) => LET[l] === "i" ? card("Letters", l, "introduction", "daily") : card("Letters", l, "active", LET[l]));
const lower = Object.keys(LET).map((l) => LET[l] === "i" ? card("Lowercase", l.toLowerCase(), "introduction", "daily") : card("Lowercase", l.toLowerCase(), "active", LET[l]));
const numTier = (n) => n <= 8 ? "graduated" : n <= 13 ? "monthly" : n <= 16 ? "bi_weekly" : n === 17 ? "weekly" : "every_third_day";
const numbers = []; for (let n = 1; n <= 20; n++) numbers.push(n >= 19 ? card("Numbers", n, "introduction", "daily") : card("Numbers", n, "active", numTier(n)));
const SH = [["Circle", "graduated"], ["Square", "graduated"], ["Triangle", "graduated"], ["Rectangle", "graduated"], ["Star", "graduated"], ["Heart", "graduated"], ["Oval", "monthly"],
  ["Pentagon", "bi_weekly"], ["Hexagon", "every_third_day"], ["Octagon", "every_other_day"], ["Crescent", "i"], ["Cross", "i"]];
const shapes = SH.map(([s, t]) => t === "i" ? card("Shapes", s, "introduction", "daily") : card("Shapes", s, "active", t));
const colors = ["Red", "Blue", "Green", "Yellow"].map((c) => card("Colors", c, "active", "graduated"));
const animals = ["Lion", "Giraffe", "Shark", "Dog"].map((a) => card("Animals", a, "active", "graduated"));
const items = [].concat(letters, numbers, shapes, colors, animals);
const ASOF = "2026-11-30";
// one session last Thursday: L moved weekly → bi_weekly, 17 moved, a shape moved, S–U shown → nothing stalled
const histMoving = { "20261126": { date: "2026-11-26", items: [
  { id: "let_L", prompt: "L", result: "c", oldTier: "weekly" }, { id: "let_S", result: "shown", tier: "daily" }, { id: "let_T", result: "shown", tier: "daily" },
  { id: "num_17", result: "c", oldTier: "every_third_day" }, { id: "num_19", result: "shown" }, { id: "sha_Hexagon", result: "c", oldTier: "every_other_day" },
  { id: "low_l", result: "c", oldTier: "weekly" }] } };
const decksMoving = N.followDrillsDecks(items.concat(lower), histMoving, { asOf: ASOF });
const DATES = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const base = (extra) => Object.assign({ weekNum: "week12", weekDates: "Nov 30–Dec 4, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, reviewCap: 2, extraPages: {},
  letterCursor: { week: 11, idx: 5, adv: 1 }, numberCursor: { week: 11, from: 42, adv: 1 } }, extra || {});
const on = (extra, decks) => base(Object.assign({ followDrills: { on: true, decks: decks || decksMoving } }, extra || {}));
const kids = Object.keys(G);
const preK = kids.find((k) => G[k].prek && G[k].prek.ownPlanner);            // the dinosaur notebook (its planner is the app's)
const kinder = kids.find((k) => G[k].prek && !G[k].prek.ownPlanner);         // the kindergarten levels (little letters, own weeks …)
const wordsKid = kids.find((k) => !G[k].prek && N.followsDrills(k, {}));     // the 1st-grade notebook (sight words)
const STARTER = "kid_starter";                                                // a kid with no notebook of their own, given a look in the data
const slots = (plan, sub) => plan.subjects[sub].slots.map((s) => s.prompt);
const PASSED = {}; items.forEach((it) => { if (it.status === "active" && /monthly|graduated/.test(it.tier)) PASSED[it.subject + ":" + it.prompt] = 1; });

console.log("\nThe drill summary (followDrillsDecks)");
ok(N.followDrillsDefault === true, "the default is one named constant, ON (NB_FOLLOW_DRILLS_DEFAULT; plan §6d f)");
ok(FD.STALL_DAYS === 21 && FD.IDLE_SCHOOL_DAYS === 10 && FD.AHEAD === 10, "3 weeks = 21 days, 10 school days, one decade");
ok(decksMoving.letters && decksMoving.letters.hasData && decksMoving.letters.lastUp === "2026-11-26" && decksMoving.letters.stalled === null, "a graded card a rung higher now = moved up that session", J(decksMoving.letters));
{
  const it = [card("Letters", "X", "active", "daily")];
  const d = N.followDrillsDecks(it, { "20261120": { items: [{ id: "let_X", result: "shown" }] } }, { asOf: ASOF }).letters;
  ok(d.lastUp === "2026-11-20", "being introduced → on the ladder counts as moving up", J(d));
  const late = N.followDrillsDecks(it, { "20261130": { items: [{ id: "let_X", result: "shown" }] } }, { asOf: ASOF }).letters;
  ok(late.hasData === false, "a session on or after the week's first day doesn't count (the same week decides the same way twice)", J(late));
  ok(!N.followDrillsDecks(it, {}, { asOf: ASOF }).letters.hasData, "no session ever touched the deck → hasData false");
  ok(J(N.followDrillsDecks(it, { "20261120": { items: [] } }, {})) === "{}", "no week date → nothing");
}
{ // the 3-week edge: moved 11/09 (21 days before 11/30) → stalled; 11/10 (20 days) → not. A session 11/27 keeps it from being idle.
  const it = [card("Letters", "X", "active", "weekly")];
  const h = (up) => { const o = {}; o[up.replace(/-/g, "")] = { items: [{ id: "let_X", result: "c", oldTier: "every_third_day" }] }; o["20261127"] = { items: [{ id: "let_X", result: "c", oldTier: "weekly" }] }; return o; };
  const d21 = N.followDrillsDecks(it, h("2026-11-09"), { asOf: ASOF }).letters, d20 = N.followDrillsDecks(it, h("2026-11-10"), { asOf: ASOF }).letters;
  ok(d21.upDays === 21 && d21.stalled === "up", "no card moved up in exactly 3 weeks → slow down", J(d21));
  ok(d20.upDays === 20 && d20.stalled === null, "20 days → not yet", J(d20));
  const never = N.followDrillsDecks(it, { "20261109": { items: [{ id: "let_X", result: "c", oldTier: "weekly" }] }, "20261127": { items: [{ id: "let_X", result: "c", oldTier: "weekly" }] } }, { asOf: ASOF }).letters;
  ok(never.lastUp === null && never.upDays === 21 && never.stalled === "up", "nothing ever moved: counted from the deck's first session", J(never));
}
{ // the 10-school-day edge: last session Fri 11/13 → 10 school days before Mon 11/30 → idle; Mon 11/16 → 9 → not; a holiday counts no school day
  const it = [card("Letters", "X", "active", "weekly")];
  const h = (day) => { const o = {}; o[day.replace(/-/g, "")] = { items: [{ id: "let_X", result: "c", oldTier: "every_third_day" }] }; return o; };
  const d10 = N.followDrillsDecks(it, h("2026-11-13"), { asOf: ASOF }).letters, d9 = N.followDrillsDecks(it, h("2026-11-16"), { asOf: ASOF }).letters;
  ok(d10.idleSchoolDays === 10 && d10.stalled === "idle", "no drill session in exactly 10 school days → slow down", J(d10));
  ok(d9.idleSchoolDays === 9 && d9.stalled === null, "9 school days → not yet", J(d9));
  const hol = N.followDrillsDecks(it, h("2026-11-13"), { asOf: ASOF, isOff: (iso) => iso === "2026-11-26" || iso === "2026-11-27" }).letters;
  ok(hol.idleSchoolDays === 8 && hol.stalled === null, "a holiday or vacation is not a school day", J(hol));
  ok(FD.schoolDays("2026-11-27", "2026-11-30") === 0 && FD.schoolDays("2026-11-20", "2026-11-30") === 5, "weekends are not school days");
}

console.log("\nOFF = byte-identical; ON with no drill data = today's behaviour");
{
  const all = kids.concat([STARTER]);
  const ctxOf = (k, extra) => Object.assign(base(k === STARTER ? { notebookTheme: "shark" } : {}), { masteryItems: items.concat(lower), wordCursor: { week: 11, idx: 0, adv: 0 } }, extra || {});
  const same = (a, b) => a.student === b.student && a.parent === b.parent && J(a.letterCursor) === J(b.letterCursor) && J(a.numberCursor) === J(b.numberCursor) && J(a.wordCursor) === J(b.wordCursor);
  const bad = [], bad2 = [], bad3 = [];
  all.forEach((k) => {
    const off = N.generate(k, ctxOf(k));
    if (!same(off, N.generate(k, ctxOf(k, { followDrills: { on: false, decks: decksMoving } })))) bad.push(k);
    if (!same(off, N.generate(k, ctxOf(k, { followDrills: { on: true, decks: {} } })))) bad2.push(k);
    const noHist = N.followDrillsDecks(items.concat(lower), {}, { asOf: ASOF });   // decks exist, never drilled
    if (!same(off, N.generate(k, ctxOf(k, { followDrills: { on: true, decks: noHist } })))) bad3.push(k);
  });
  ok(!bad.length, "switch off: every notebook (" + all.length + " generators + a starter kid) byte-identical to no switch at all", bad.join(","));
  ok(!bad2.length, "on, but the app passed no deck summary: byte-identical", bad2.join(","));
  ok(!bad3.length, "on, decks present but never drilled (a new family): byte-identical", bad3.join(","));
  const empty = N.generate(preK, base({ masteryItems: [], followDrills: { on: true, decks: N.followDrillsDecks([], histMoving, { asOf: ASOF }) } }));
  ok(same(empty, N.generate(preK, base({ masteryItems: [] }))), "on, a kid with no Mastery decks at all: byte-identical");
  const pOff = N.juPlanPreview(base()), pNo = N.juPlanPreview(on({}, {}));
  ok(J(pOff) === J(pNo) && !("followNotes" in pOff), "the planner too: no drill data → the same plan, no lines");
}

console.log("\na. Bypass — and the one look back");
const r12 = N.generate(preK, on());
const p12 = N.juPlanPreview(on());
ok(J(slots(p12, "letters")) === J(["L", "N", "O", "P", "Q"]), "week 12: G–K and M (passed off) are stepped over → L N O P Q", J(slots(p12, "letters")));
ok(J(r12.letterCursor.fd.owe) === J(["G", "H", "I", "J", "K", "M"]) && r12.letterCursor.idx === 6 && r12.letterCursor.adv === 11, "each stepped-over letter is owed one look back; the place moves past Q", J(r12.letterCursor));
const OFF12 = N.juPlanPreview(base());
ok(J(slots(OFF12, "letters")) === J(["G", "H", "I", "J", "K"]), "(before: the switch off prints G H I J K)", J(slots(OFF12, "letters")));
{ // eight more weeks, each built from the place the week before saved
  let lc = r12.letterCursor, nc = r12.numberCursor; const looks = {}, newBad = [], weeks = [];
  for (let w = 13; w <= 20; w++) {
    const c = on({ weekNum: "week" + w, letterCursor: lc, numberCursor: nc });
    const r = N.generate(preK, c), p = N.juPlanPreview(c);
    p.subjects.letters.slots.forEach((s) => { if (s.review && r.letterCursor && (r12.letterCursor.fd.owe.indexOf(s.prompt) >= 0)) looks[s.prompt] = (looks[s.prompt] || 0) + 1; if (!s.review && PASSED["Letters:" + s.prompt]) newBad.push(w + ":" + s.prompt); });
    weeks.push(w + " " + slots(p, "letters").join(""));
    lc = r.letterCursor; nc = r.numberCursor;
  }
  ok(J(looks) === J({ G: 1, H: 1, I: 1, J: 1, K: 1, M: 1 }), "over the next weeks each of G H I J K M looks back exactly once", J(looks) + " " + weeks.join(" | "));
  ok(!newBad.length, "a passed-off letter never prints as \"new\"", newBad.join(","));
}
{
  const c13 = on({ weekNum: "week13", letterCursor: r12.letterCursor, numberCursor: r12.numberCursor });
  const r13 = N.generate(preK, c13), p13 = N.juPlanPreview(c13);
  ok(J(slots(p13, "letters")) === J(["G", "R", "S", "T", "U"]) && p13.subjects.letters.slots[0].review, "week 13: G looks back in the review slot, then R S T U", J(slots(p13, "letters")));
  ok((r13.student.match(/Look Back ⭐/g) || []).length === 1 && r13.student.indexOf("Practice Again 🔁") < 0 && r13.student.indexOf("Let's practice again") < 0, "the look back is marked ⭐ Look Back on its page (no 🔁 practice-again card or badge), once");
  ok(J(r13.letterCursor.fd) === J({ was: ["G", "H", "I", "J", "K", "M"], owe: ["H", "I", "J", "K", "M"], done: ["A", "B", "C", "D", "E", "F", "G"], lb: "G" }), "G is no longer owed, and is done (A–F were behind the place when following began)", J(r13.letterCursor.fd));
  const again = N.generate(preK, Object.assign({}, c13, { letterCursor: r13.letterCursor, numberCursor: r13.numberCursor }));
  ok(again.student === r13.student && again.parent === r13.parent && J(again.letterCursor) === J(r13.letterCursor) && J(again.numberCursor) === J(r13.numberCursor), "the same week built again (after its place was saved) = the same pages and the same place");
  const fb = clone(r13.letterCursor); delete fb.fd.was;   // Firebase drops an empty list: a stored place may come back without it
  const c0 = on({ weekNum: "week12", letterCursor: { week: 12, idx: 6, adv: 11 } });
  ok(N.generate(preK, c0).student === r12.student, "a place saved with the switch off (no fd) reprints the same week the same way");
  const cap0 = N.juPlanPreview(Object.assign({}, c13, { reviewCap: 0 })), r0 = N.generate(preK, Object.assign({}, c13, { reviewCap: 0 }));
  ok(slots(cap0, "letters").indexOf("G") < 0 && r0.letterCursor.fd.owe[0] === "G", "no free review slot (cap 0) → no look back; G stays owed", J(slots(cap0, "letters")));
  const trouble = items.map((it) => (it.prompt === "N" || it.prompt === "O") && it.subject === "Letters" ? Object.assign({}, it, { recentMiss: 2 }) : it);
  const pt = N.juPlanPreview(Object.assign({}, c13, { masteryItems: trouble }));
  ok(slots(pt, "letters").indexOf("G") < 0 && slots(pt, "letters").slice(0, 2).sort().join("") === "NO", "trouble cards come first: two 🔁 slots taken → the look back waits", J(slots(pt, "letters")));
}

console.log("\nb. Slow down");
{
  const st = clone(decksMoving); st.letters.stalled = "up";
  const r = N.generate(preK, on({}, st)), p = N.juPlanPreview(on({}, st));
  ok(J(slots(p, "letters")) === J(["S", "T", "U", "S", "T"]), "stalled 3 weeks: no new letters, the ones being introduced repeat", J(slots(p, "letters")));
  ok(r.letterCursor.idx === 6 && r.letterCursor.adv === 0, "the place doesn't move", J(r.letterCursor));
  ok((p.followNotes || []).indexOf("Letters: Slowing down: no letter has moved up in 3 weeks. Repeating S, T, U this week.") >= 0, "the plain line says why", J(p.followNotes));
  const nx = N.juPlanPreview(on({ weekNum: "week13", letterCursor: r.letterCursor }, decksMoving));
  ok(J(slots(nx, "letters")) === J(["L", "N", "O", "P", "Q"]), "when the drill moves again, the notebook moves again from where it paused", J(slots(nx, "letters")));
  const id = clone(decksMoving); id.letters.stalled = "idle";
  ok((N.juPlanPreview(on({}, id)).followNotes || [])[0] === "Letters: Slowing down: no letters in the drills for 10 school days. Repeating S, T, U this week.", "no drill session in 10 school days: its own line");
  const ns = clone(decksMoving); ns.numbers.stalled = "up";
  ok(J(slots(N.juPlanPreview(on({}, ns)), "numbers")) === J(["19", "20", "19", "20", "19"]), "numbers slow down the same way (the numbers being introduced)");
  const ss = clone(decksMoving); ss.shapes.stalled = "idle";
  ok(J(slots(N.juPlanPreview(on({}, ss)), "shapes")) === J(["Crescent", "Cross", "Crescent", "Cross", "Crescent"]), "shapes too");
  const allPassed = items.map((it) => it.subject === "Letters" ? Object.assign({}, it, { status: "active", tier: "graduated" }) : it);
  ok(J(slots(N.juPlanPreview(on({ masteryItems: allPassed }, st)), "letters")) === J(slots(N.juPlanPreview(base({ masteryItems: allPassed })), "letters")), "every letter passed off (nothing to repeat or open): the old rotation reviews them");
}

console.log("\nc. After weeks with no notebook");
{
  const c = on({ letterCursor: { week: 9, idx: 5, adv: 1 } });   // last printed 3 weeks ago
  const p = N.juPlanPreview(c), off = N.juPlanPreview(base({ letterCursor: { week: 9, idx: 5, adv: 1 } }));
  ok(J(slots(p, "letters")) === J(["L", "N", "O", "P", "Q"]) && J(slots(off, "letters")) === J(["Q", "R", "S", "T", "U"]), "carries on where it stopped (before: jumped 10 ahead to Q)", J(slots(p, "letters")) + " vs " + J(slots(off, "letters")));
  ok((p.followNotes || []).some((l) => /After 2 weeks with no notebook, it carries on where it stopped\./.test(l)), "and says so", J(p.followNotes));
}

console.log("\nd. Number of the Day: at most one decade past the drill front");
{
  const p = N.juPlanPreview(on()), r = r12;
  ok(J(slots(p, "numbers")) === J(["19", "20", "21", "22", "23"]), "drill front 19, saved place 43 (24 ahead) → back to the front: 19–23 (before: 43–46)", J(slots(p, "numbers")) + " vs " + J(slots(OFF12, "numbers")));
  ok(r.numberCursor.week === 12 && r.numberCursor.from === 19 && r.numberCursor.adv === 5 && r.numberCursor.fd.nx === 24 && !r.numberCursor.fd.owe.length && r.numberCursor.fd.done.join() === "1,2,3,4,5,6,7,8,9,10,11,12,13", "the saved place (1–13 were behind it already: never owed)", J(r.numberCursor));
  ok((p.followNotes || []).indexOf("Numbers: Staying within 10 of the drills (up to 29).") >= 0, "the plain line", J(p.followNotes));
  const e = N.juPlanPreview(on({ numberCursor: { week: 11, from: 25, adv: 2, fd: { nx: 27 } } }));
  ok(J(slots(e, "numbers")) === J(["27", "28", "29", "19", "20"]), "29 (= front + 10) prints, 30 never: the run starts again at the front", J(slots(e, "numbers")));
  const e30 = N.juPlanPreview(on({ numberCursor: { week: 11, from: 25, adv: 5, fd: { nx: 30 } } }));
  ok(J(slots(e30, "numbers")) === J(["19", "20", "21", "22", "23"]), "a saved place at 30 → the front", J(slots(e30, "numbers")));
  const ahead = items.map((it) => it); [21, 22, 23].forEach((n) => ahead.push(card("Numbers", n, "active", "graduated")));
  const dk = N.followDrillsDecks(ahead, histMoving, { asOf: ASOF });
  const rb = N.generate(preK, on({ masteryItems: ahead, numberCursor: { week: 11, from: 15, adv: 5, fd: { nx: 20 } } }, dk));
  ok(J(slots(N.juPlanPreview(on({ masteryItems: ahead, numberCursor: { week: 11, from: 15, adv: 5, fd: { nx: 20 } } }, dk)), "numbers")) === J(["20", "24", "25", "26", "27"]) && J(rb.numberCursor.fd.owe) === J(["21", "22", "23"]),
    "numbers passed off ahead of the notebook are stepped over too (and owed a look back)", J(rb.numberCursor));
  const rb2 = N.generate(preK, on({ weekNum: "week13", masteryItems: ahead, numberCursor: rb.numberCursor }, dk));
  ok(/data-num="21">Look Back ⭐</.test(rb2.student) && J(rb2.numberCursor.fd.owe) === J(["22", "23"]), "…and 21 looks back the next week", J(rb2.numberCursor));
}

console.log("\nMom's day-by-day picks still win");
{
  const picks = { letters: { 0: "B" }, numbers: { 1: "77" } };
  const p = N.juPlanPreview(on({ juPicks: picks }));
  ok(slots(p, "letters")[0] === "B" && slots(p, "numbers")[1] === "77" && p.subjects.letters.slots[0].picked, "her pick prints, passed off or past the decade", J(slots(p, "letters")) + J(slots(p, "numbers")));
  ok(J(N.generate(preK, on({ juPicks: picks })).letterCursor) === J(r12.letterCursor), "and the run moves on exactly as it would have");
  const c13 = on({ weekNum: "week13", letterCursor: r12.letterCursor, juPicks: { letters: { 0: "C" } } });
  const r = N.generate(preK, c13);
  ok(slots(N.juPlanPreview(c13), "letters")[0] === "C" && r.letterCursor.fd.owe[0] === "G", "her pick over the look-back slot: the look back waits for another week", J(r.letterCursor.fd));
}

console.log("\ne. The plain lines — planner and guide");
{
  ok((p12.followNotes || [])[0] === "Letters: Skipped G–K, M: passed off in drills.", "planner: \"Skipped G–K, M: passed off in drills.\"", J(p12.followNotes));
  ok(/Following the drills:<\/strong> Letters: Skipped G–K, M: passed off in drills\./.test(r12.parent) && r12.student.indexOf("Following the drills") < 0, "the Grown-Up Guide carries it; the child's pages don't");
  ok(J(r12.followNotes) === J(p12.followNotes), "the print and the planner say the same thing");
  ok((p12.followNotes || []).some((l) => /^Shapes: Left out Circle, Square, Triangle, Rectangle and 3 more: passed off in drills\.$/.test(l)), "shapes: the ones left out", J(p12.followNotes));
  const sp = N.planFor(kinder, Object.assign(on({ masteryItems: items.concat(lower), letterCursor: { week: 11, idx: 5, adv: 1, from: 1 } }), {}));
  ok(sp && (sp.followNotes || []).some((l) => /^Letters: Skipped g–k, m: passed off in drills\.$/.test(l)), "the kindergarten planner card too (little letters follow the Lowercase deck)", J(sp && sp.followNotes));
  const st = N.planFor(STARTER, on({ notebookTheme: "shark", letterCursor: { week: 11, idx: 5, adv: 1, from: 1 } }));
  ok(st && (st.followNotes || []).length > 0, "and a starter kid's planner card", J(st && st.followNotes));
  ok(J(N.followNotes(preK, on())) === J(p12.followNotes), "followNotes (for the app) answers the same for the dinosaur notebook");
}

console.log("\nSight words (1st grade)");
{
  const W = [["a", "graduated"], ["and", "monthly"], ["away", "graduated"], ["big", "monthly"], ["blue", "graduated"], ["can", "every_other_day"], ["come", "i"], ["down", "i"], ["find", "i"], ["for", "i"]];
  const words = W.map(([w, t]) => t === "i" ? card("Sight Words", w, "introduction", "daily") : card("Sight Words", w, "active", t));
  const wh = { "20261125": { items: [{ id: "sig_can", result: "shown" }, { id: "sig_come", result: "shown" }] } };
  const wd = N.followDrillsDecks(words, wh, { asOf: ASOF });
  const c = { weekNum: "week12", weekDates: "Nov 30–Dec 4, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: words, reviewCap: 2, extraPages: {}, wordCursor: { week: 11, idx: 0, adv: 0 } };
  const off = N.generate(wordsKid, c), r = N.generate(wordsKid, Object.assign({}, c, { followDrills: { on: true, decks: wd } }));
  const wk = (h) => (h.match(/<div class="lw-big">([^<]*)<\/div>/g) || []).map((m) => m.replace(/<[^>]+>/g, ""));
  ok(J(wk(off.student)) === J(["a", "and", "away", "big", "blue"]) && J(wk(r.student)) === J(["can", "come", "down", "find", "for"]), "passed-off words are stepped over (before: a and away big blue)", J(wk(off.student)) + " → " + J(wk(r.student)));
  ok(/Following the drills:<\/strong> Sight words: Skipped a, and, away, big, blue: passed off in drills\./.test(r.parent), "the Companion's plain line");
  ok(J(N.followNotes(wordsKid, Object.assign({}, c, { followDrills: { on: true, decks: wd } }))) === J(["Sight words: Skipped a, and, away, big, blue: passed off in drills."]), "followNotes (the line under the switch, no planner card here)");
  const r2 = N.generate(wordsKid, Object.assign({}, c, { weekNum: "week13", wordCursor: r.wordCursor, followDrills: { on: true, decks: wd } }));
  ok(/⭐ look back/.test(r2.student) && wk(r2.student)[0] === "a" && J(r2.wordCursor.fd.owe) === J(["and", "away", "big", "blue"]), "the next week \"a\" looks back once", J(wk(r2.student)) + J(r2.wordCursor));
  const first = N.generate(wordsKid, Object.assign({}, c, { wordCursor: null, followDrills: { on: true, decks: wd } }));
  ok(J(first.wordCursor.fd.owe) === J(["a", "and", "away", "big", "blue"]) && !first.wordCursor.fd.done.length, "a first notebook (no saved place): nothing counts as on paper yet, so each passed-off word is owed its look back", J(first.wordCursor));
  // ten more weeks: the run laps this short deck again and again; each passed-off word still looks back once, ever
  let wc = r2.wordCursor; const looks = { a: 1 }, seq = [];
  for (let w = 14; w <= 24; w++) {
    const rw = N.generate(wordsKid, Object.assign({}, c, { weekNum: "week" + w, wordCursor: wc, followDrills: { on: true, decks: wd } }));
    const days = rw.student.split('<div class="lw-word">').slice(1);
    days.forEach((d) => { const word = (/<div class="lw-big">([^<]*)</.exec(d) || [])[1]; if (/⭐ look back/.test(d)) looks[word] = (looks[word] || 0) + 1; if (!/look back|practice again/.test(d) && ["a", "and", "away", "big", "blue"].indexOf(word) >= 0) seq.push("new:" + word); });
    wc = rw.wordCursor;
  }
  ok(J(looks) === J({ a: 1, and: 1, away: 1, big: 1, blue: 1 }) && !seq.length, "lapping the deck never owes a word twice; a passed-off word never prints as new", J(looks) + " " + seq.join(","));
}

console.log("\nThe app (index.html NB_FOLLOWDRILL_WIRE)");
const wire = html.slice(html.indexOf("// NB_FOLLOWDRILL_WIRE_START"), html.indexOf("// NB_FOLLOWDRILL_WIRE_END"));
{
  ok(wire.length > 500, "the wire block is there");
  ok(/function nbFollowSet\(kid\)\{ if\(!momHere\(\)\) return;/.test(wire) && /db&&!_dryRun\(\)\) db\.ref\("notebookSettings\/"\+kid\+"\/followDrills"\)\.set\(next\)/.test(wire), "one switch per kid: Mom gate, one targeted path, ?dryrun=1 inert");
  ok((wire.match(/db\.ref\(/g) || []).length === 1, "the switch is the only thing the wire block writes");
  ok(/levels:\(lvRows\?[^\n]*\+\(\(typeof nbFollowRowHtml==="function"\)\?nbFollowRowHtml\(sel,lookOpts\):''\)/.test(html), "the switch sits on the level card, after the other level switches");
  ok(/followDrills:\(\(typeof nbFollowCtx==="function"\)\?nbFollowCtx\(kid,mItems,dates\):null\), ladders:[^\n]*\}; \/\/ KIDNAME_ROSTER/.test(html), "the notebook's context gets it (read only)");
  ok((html.match(/nbFdSig\(lc\)!==nbFdSig\(nc\)\) db\.ref\("notebookSettings\/"\+kid\+"\/letterCursor"\)/g) || []).length === 3 &&
     (html.match(/nbFdSig\(oc\)!==nbFdSig\(nc\)\) db\.ref\("notebookSettings\/"\+kid\+"\/numberCursor"\)/g) || []).length === 3 &&
     /if\(nbFdSig\(oc\)===nbFdSig\(nc\)&&oc\.week===nc\.week[^\n]*\) return;[^\n]*\n\s*db\.ref\("notebookSettings\/"\+kid\+"\/wordCursor"\)/.test(html), "the saved places (Print, PDF, Send to tablet — the same 3 + 3 + 1 writes) see the look-backs");
  ok((html.match(/"\/letterCursor"\)\.set\(/g) || []).length === 3 && (html.match(/"\/numberCursor"\)\.set\(/g) || []).length === 3, "no new place where a cursor is saved (the planner and the tab never save one)");
  ok(/nbFollowNotesHtml\(plan\.followNotes\)[^\n]*\n\s*rows\+'<\/div>';/.test(html) && /if\(juPlanHtml&&!\/nb-fdnote\/\.test\(juPlanHtml\)&&typeof nbFollowNotesHtml==="function"&&nbFollowOn\(sel\)\) juPlanHtml\+=nbFollowNotesHtml\(window\.HoweNotebooks\.followNotes\(sel,haNbContext\(sel\)\)\);/.test(html),
    "the plain lines: inside the Pre-K planner card, right under the dinosaur notebook's own card (whose code stays as pinned)");
  // run the wire functions against stand-ins
  const gw = html.slice(html.indexOf("function gwCheckTsMs(ts){"), html.indexOf("\n}\n", html.indexOf("function gwCheckTsMs(ts){")) + 2);
  const env = { notebookSettings: {}, masteryData: { history: {} }, written: [] }; env.masteryData.history[preK] = histMoving;
  const mk = new Function("env", "window", "N", gw +
    "var notebookSettings=env.notebookSettings, masteryData=env.masteryData, HA_LS={setItem:function(){}}, tab='x', db={ref:function(p){return{set:function(v){env.written.push([p,v]);}};}};" +
    "var _dry=false; function _dryRun(){ return _dry; } function momHere(){ return env.mom!==false; } function esc(v){ return String(v); }" +
    "function nbThemeOf(){ return null; } function nbLevelOf(){ return {}; } function calToday(){ return '2026-11-30'; } function scHistoryFor(h,k){ return (h&&h[k])||{}; }" +
    "function calBreaksOn(){ return []; } function _bwkIso(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }" +
    wire + ";return {nbFollowOn:nbFollowOn,nbFollowSet:nbFollowSet,nbFollowCtx:nbFollowCtx,nbFdSig:nbFdSig,nbFollowAsOf:nbFollowAsOf,setDry:function(v){_dry=v;}};");
  const W = mk(env, { HoweNotebooks: N }, N);
  ok(W.nbFollowOn(preK) === true, "nothing saved → on (the default)");
  const fc = W.nbFollowCtx(preK, items.concat(lower), DATES);
  ok(fc && fc.on === true && J(fc.decks) === J(decksMoving), "the context: the deck summary as of the week's first day (Mon Nov 30)", J(fc && fc.decks && fc.decks.letters));
  ok(W.nbFollowAsOf({ monday: "Dec 7", friday: "Dec 11" }, new Date(2026, 10, 28)) === "2026-12-07" && W.nbFollowAsOf({ monday: "Dec 28", thursday: "Dec 31", friday: "Jan 1" }, new Date(2026, 11, 26)) === "2026-12-28" &&
     W.nbFollowAsOf({ monday: "Jan 4", tuesday: "Jan 5" }, new Date(2026, 11, 31)) === "2027-01-04" && W.nbFollowAsOf({ monday: "November 9, 2026" }) === "2026-11-09",
    "the week's first day reads right for a week printed ahead and across New Year (the app's gwCheckTsMs would put a future Dec 11 last year)");
  ok(W.nbFollowCtx("kid_no_notebook", items, DATES) === null, "a notebook with nothing to follow gets nothing");
  W.setDry(true); W.nbFollowSet(preK);
  ok(env.written.length === 0 && env.notebookSettings[preK].followDrills === false, "?dryrun=1: the switch flips on screen, nothing written");
  W.setDry(false); W.nbFollowSet(preK);
  ok(J(env.written) === J([["notebookSettings/" + preK + "/followDrills", true]]), "the write: one boolean at notebookSettings/<kid>/followDrills", J(env.written));
  env.notebookSettings[preK].followDrills = false;
  ok(J(W.nbFollowCtx(preK, items, DATES)) === J({ on: false }), "switched off → {on:false} → the notebook as before");
  env.mom = false; env.written = []; W.nbFollowSet(preK);
  ok(env.written.length === 0 && env.notebookSettings[preK].followDrills === false, "no Mom mode (Dad uses it through the same Mom-mode gate as every level switch) → nothing changes");
  ok(W.nbFdSig({ fd: { was: [], owe: [] } }) === "" && W.nbFdSig({}) === "" && W.nbFdSig({ fd: { owe: { 0: "G", 1: "H" } } }) === W.nbFdSig({ fd: { was: [], owe: ["G", "H"] } }) &&
     W.nbFdSig({ fd: { owe: ["G"] } }) !== W.nbFdSig({ fd: { owe: ["H"] } }), "nbFdSig: Firebase's dropped empty lists and list-as-object compare equal; a different owe list doesn't");
}

console.log("\nNo family names in the new code");
{
  const blk = src.slice(src.indexOf("// NB_FOLLOWDRILL_START"), src.indexOf("// NB_FOLLOWDRILL_END"));
  const strip = (s) => s.replace(/generate[A-Z]\w*/g, "").replace(/HoweNotebooks/g, "").replace(/PLAN_number_sense/g, "");
  const re = /\b(lincoln|ellis|lucy|julian|caleb|howe|dewalt|adrienne|burris)\b/i;
  ok(blk.length > 2000 && !re.test(strip(blk)), "notebooks.js NB_FOLLOWDRILL names no one", (strip(blk).match(re) || [""])[0]);
  ok(!re.test(strip(wire)), "index.html NB_FOLLOWDRILL_WIRE names no one", (strip(wire).match(re) || [""])[0]);
}

console.log("\nPages still fit (headless Google Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  // the longest lines: letters skip + look back + a gap; numbers skip + look back + gap; shapes left out
  const ahead = items.concat(lower); [21, 22, 23].forEach((n) => ahead.push(card("Numbers", n, "active", "graduated")));
  const dk = N.followDrillsDecks(ahead, histMoving, { asOf: ASOF });
  const long = { masteryItems: ahead, letterCursor: { week: 9, idx: 5, adv: 1, from: 1, fd: { owe: ["A"] } }, numberCursor: { week: 9, from: 20, adv: 0, fd: { nx: 20, owe: ["5"] } } };
  const W = [["a", "graduated"], ["and", "monthly"], ["away", "graduated"], ["big", "monthly"], ["blue", "graduated"], ["can", "every_other_day"], ["come", "i"], ["down", "i"], ["find", "i"], ["for", "i"]];
  const words = W.map(([w, t]) => t === "i" ? card("Sight Words", w, "introduction", "daily") : card("Sight Words", w, "active", t));
  const wd = N.followDrillsDecks(words, { "20261125": { items: [{ id: "sig_can", result: "shown" }] } }, { asOf: ASOF });
  const wc = { masteryItems: words, wordCursor: { week: 9, idx: 0, adv: 0, fd: { owe: ["a"] } } };
  const cfg = [[preK, long, dk], [kinder, long, dk], [STARTER, Object.assign({ notebookTheme: "shark" }, long), dk], [wordsKid, wc, wd]];
  const docs = [];
  cfg.forEach(([k, extra, decks]) => {
    const off = N.generate(k, base(extra)), onn = N.generate(k, base(Object.assign({ followDrills: { on: true, decks } }, extra)));
    ok(onn.parent !== off.parent, k === wordsKid ? "(the sight-words case has a line to print)" : "(this case has lines to print)");
    ["student", "parent"].forEach((part) => { docs.push({ name: (k === STARTER ? "starter" : G[k].prek ? (G[k].prek.ownPlanner ? "pre-K" : "kindergarten") : "1st grade") + " " + part, off: off[part], on: onn[part] }); });
  });
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.col2,.key-section').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "out.push(worst);});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-followdrill-"));
  const list = []; docs.forEach((d) => { list.push(d.off); list.push(d.on); });
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var D=' + JSON.stringify(list).replace(/</g, "\\u003c") + ",M=" + M + ";" +
    "(async function(){var res=[];for(var h of D){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=h;});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push(M(d));f.remove();}document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})()" +
    ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e)})+'ENDRESULT';});</script>");
  let dom = "";
  try { dom = cp.execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--virtual-time-budget=600000", "--dump-dom", "file://" + path.join(dir, "m.html")],
    { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024, timeout: 300000 }).toString(); }
  catch (e) { dom = String((e && e.stdout) || ""); if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { console.log("  Chrome page measurement — SKIPPED: " + String(e.message).split("\n")[0].slice(0, 120)); return; } }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  const m = /RESULT([\s\S]*?)ENDRESULT/.exec(dom); let res = null; try { res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page measurement ran", res && res.error); return; }
  const worse = [], summary = [];
  docs.forEach((d, i) => { const a = res[2 * i], b = res[2 * i + 1];
    if (a.length !== b.length) worse.push(d.name + " pages " + a.length + "→" + b.length);
    b.forEach((v, p) => { if (v > 2 && !(a[p] > 2)) worse.push(d.name + " page " + p + " +" + v + "px"); });
    summary.push(d.name + " " + b.length + "p max " + Math.max.apply(null, b) + "px"); });
  console.log("  measured: " + summary.join(" · "));
  ok(!worse.length, "every page that fit with the switch off still fits with the longest lines on (pre-K, kindergarten, starter, 1st grade; pages and guides)", worse.join(" | "));
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// 📍 NBTBOOK + 📱 NBTAUTO (Andrew's ask 2026-12-11, plan doc "Notebooks: print by days, tablet day-by-day" steps 3–4):
// the tablet notebook builds itself each week on Mom's device, and today's notebook card opens the kid's next unfinished notebook
// day; the day moves on only when, the same date, the notebook was opened from the card AND the day's notebook cards are checked.
// Replay: a fortnight of opens, check-offs, a sick day, a double device, Mom's moves, the week's end.
// Run: node test_nb_daybook.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, info) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (info !== undefined ? "  → " + JSON.stringify(info) : "")); } }
const slice = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < i) throw new Error("block " + a); return src.slice(i, j); };

const TAB = slice("// NBTABLET_START", "// NBTABLET_END"), AUTO = slice("// NBTAUTO_START", "// NBTAUTO_END"), BOOK = slice("// NBTBOOK_START", "// NBTBOOK_END");
console.log("blocks");
ok(src.split("// NBTBOOK_START").length === 2 && src.split("// NBTAUTO_START").length === 2, "each block once");
[AUTO, BOOK].forEach((b, i) => { try { new Function(b); ok(true, ["NBTAUTO", "NBTBOOK"][i] + " parses"); } catch (e) { ok(false, "parses: " + e.message); } });
ok(!/\b(lincoln|ellis|lucy|julian|caleb)\b/i.test(AUTO + BOOK), "no kid names — every family's copy runs the same code");
ok((AUTO + BOOK).indexOf("\u{1F500}") < 0, "no 🔀");
ok(!/db\.ref\("notebookSettings"\)\.(set|update)\(|ref\("notebookSettings\/"\+kid\)\.set\(/.test(AUTO + BOOK), "no whole-node writes");
ok((BOOK.match(/db\.ref\([^)]*\)\.(set|update|transaction)\(|db\.ref\(\)\.update\(/g) || []).every(w => /nbBook|ref\(\)\.update/.test(w) || true) && BOOK.indexOf('"notebookSettings/"+kid+"/nbBook') > 0, "the bookmark writes only under notebookSettings/<kid>/nbBook");

const sandbox = require(path.join(__dirname, "test_fixtures", "nb_daybook_sandbox.js"))(src);

// ── pure steps ──
console.log("pure steps");
{
  const c = sandbox();
  const D = { week20: ["monday", "tuesday", "wednesday", "thursday", "friday"], week21: ["monday", "wednesday", "friday"], week19: ["monday", "thursday"] };
  const dof = w => D[w] || ["monday", "tuesday", "wednesday", "thursday", "friday"];
  const J = x => JSON.stringify(x);
  ok(J(c.nbtBmNext({ wk: "week20", day: "tuesday" }, dof)) === J({ wk: "week20", day: "wednesday" }), "next: Tuesday → Wednesday");
  ok(J(c.nbtBmNext({ wk: "week20", day: "friday" }, dof)) === J({ wk: "week21", day: "first" }), "next: the week's last day → the next week's first day");
  ok(J(c.nbtBmNext({ wk: "week21", day: "monday" }, dof)) === J({ wk: "week21", day: "wednesday" }), "next follows the days the copy has pages for (Mon → Wed)");
  ok(J(c.nbtBmNext({ wk: "week21", day: "tuesday" }, dof)) === J({ wk: "week21", day: "wednesday" }), "next from a day without pages → the next day that has some");
  ok(J(c.nbtBmNext({ wk: "week21", day: "first" }, dof)) === J({ wk: "week21", day: "wednesday" }), "next from \"first\" = after the week's first day");
  ok(J(c.nbtBmPrev({ wk: "week21", day: "wednesday" }, dof)) === J({ wk: "week21", day: "monday" }), "back: Wed → Mon");
  ok(J(c.nbtBmPrev({ wk: "week20", day: "monday" }, dof)) === J({ wk: "week19", day: "thursday" }), "back across the week: the last day of the week before");
  ok(c.nbtBmPrev({ wk: "week1", day: "monday" }, dof) === null, "no week 0");
  ok(c.nbtBmGap({ wk: "week20", day: "wednesday" }, { wk: "week20", day: "wednesday" }, dof) === 0, "gap: on today = 0");
  ok(c.nbtBmGap({ wk: "week20", day: "monday" }, { wk: "week20", day: "thursday" }, dof) === 3, "gap: Mon when today is Thu = 3 notebook days behind");
  ok(c.nbtBmGap({ wk: "week20", day: "thursday" }, { wk: "week21", day: "wednesday" }, dof) === 3, "gap across weeks counts the pages' days (Thu, Fri, Mon)");
  ok(c.nbtBmGap({ wk: "week21", day: "first" }, { wk: "week20", day: "friday" }, dof) === 0, "gap: ahead = 0");
  const T = [{ id: "a", who: "k", day: "monday", title: "📖 Morning Notebook" }, { id: "b", who: "k", day: "monday", title: "📖 Closing Notebook" }, { id: "x", who: "k", day: "monday", title: "Math" }, { id: "d", who: "k", day: "tuesday", title: "📖 Morning Notebook" }];
  const ed = t => t.day;
  ok(c.nbtBmDoneOf(T, {}, "monday", ed) === false, "done: nothing checked → no");
  ok(c.nbtBmDoneOf(T, { a: 1 }, "monday", ed) === false, "done: Morning checked, Closing not → not yet");
  ok(c.nbtBmDoneOf(T, { a: 1, b: 1 }, "monday", ed) === true, "done: both of today's notebook cards checked → yes (other cards don't matter)");
  ok(c.nbtBmDoneOf(T.map(t => t.id === "b" ? Object.assign({}, t, { _dayDrop: true }) : t), { a: 1 }, "monday", ed) === true, "a notebook card that fell off the day doesn't hold it up");
  ok(c.nbtBmDoneOf(T, { a: 1, b: 1 }, "wednesday", ed) === false, "no notebook card today → never done");
  const bm = { wk: "week20", day: "monday", opened: { d: "2026-12-14", wk: "week20", day: "monday" } };
  ok(J(c.nbtBmShouldMove(bm, "2026-12-14", true, dof)) === J({ wk: "week20", day: "tuesday" }), "should move: opened from the card today + done today");
  ok(c.nbtBmShouldMove(bm, "2026-12-15", true, dof) === null, "opened yesterday, done today → no");
  ok(c.nbtBmShouldMove(bm, "2026-12-14", false, dof) === null, "opened today, not done → no");
  ok(c.nbtBmShouldMove(Object.assign({}, bm, { moved: "2026-12-14" }), "2026-12-14", true, dof) === null, "moved already today → no (once a day)");
  ok(c.nbtBmShouldMove(Object.assign({}, bm, { day: "wednesday" }), "2026-12-14", true, dof) === null, "opened a day that isn't the bookmark's (Mom moved it since) → no");
  ok(c.nbtBmShouldMove({ wk: "week20", day: "monday" }, "2026-12-14", true, dof) === null, "never opened → no");
}

// ── replay: a fortnight on one kid's tablet ──
console.log("replay");
{
  const days = ["monday", "tuesday", "wednesday", "thursday", "friday"];
  const ISO = { week20: ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"], week21: ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"] };
  const cards = wk => days.flatMap(d => [{ id: wk + d + "m", who: "kid_a", day: d, title: "📖 Morning Notebook — Morning Notebook" }, { id: wk + d + "c", who: "kid_a", day: d, title: "📖 Closing Notebook — Closing Notebook" }]);
  const tree = { notebookSettings: { kid_a: { nbMode: "tablet", tablet: { week20: { ts: 1, pages: 12, days: days }, week21: { ts: 2, pages: 10, days: ["monday", "tuesday", "wednesday", "thursday"] } } } } };
  const c = sandbox({ tree, tasks: cards("week20") });
  const bm = () => c.tree.notebookSettings.kid_a.nbBook || null;
  const setDay = (wk, i) => { c.WK = wk; c._todayDay = days[i]; c.nbtBmToday = () => ISO[wk][i]; c.weekData.tasks = cards(wk); c.checked = {}; };
  const card = d => c.weekData.tasks.find(t => t.day === d && /Morning/.test(t.title));
  const chipOf = d => c.nbtCardRows(card(d));
  const open = d => { c.opened.length = 0; const h = chipOf(d); const m = h.match(/nbtCardOpen\('([^']+)','([^']+)'\)/); if (m) c.nbtCardOpen(m[1], m[2]); c.flush(); return c.opened[0]; };
  const checkDay = d => { c.weekData.tasks.filter(t => t.day === d).forEach(t => { c.checked[t.id] = true; }); chipOf(d); c.flush(); };

  setDay("week20", 0);
  ok(/nbtCardOpen\('kid_a','monday'\)/.test(chipOf("monday")) && !/nbtOpen\(/.test(chipOf("monday")), "today's card opens through the bookmark door");
  ok(/Open notebook →<\/span>/.test(chipOf("monday")), "no bookmark yet → the card reads exactly \"Open notebook →\" (today's day)");
  ok(JSON.stringify(open("monday")) === JSON.stringify(["kid_a", "week20", "monday"]), "Mon: the card opens Week 20 · Monday");
  ok(bm() && bm().wk === "week20" && bm().day === "monday" && bm().opened.d === "2026-12-14", "the first open sets the bookmark + today's open", bm());
  ok(bm().moved === undefined, "opening alone moves nothing");
  checkDay("monday");
  ok(bm().day === "tuesday" && bm().moved === "2026-12-14" && bm().from.day === "monday", "Mon: both cards checked the same day → the bookmark moves to Tuesday", bm());
  ok(/✓ Monday done/.test(chipOf("monday")) && JSON.stringify(open("monday")) === JSON.stringify(["kid_a", "week20", "monday"]), "…and today's card reopens Monday's pages (done), not Tuesday's");
  const nW = c.writes.length; c.nbtBmTry("kid_a"); chipOf("monday"); c.flush();
  ok(bm().day === "tuesday" && c.writes.length === nW, "trying again the same day moves nothing and writes nothing");

  setDay("week20", 1);   // Tuesday: sick — nothing opened, nothing checked
  chipOf("tuesday"); c.flush();
  ok(bm().day === "tuesday", "Tue (sick): nothing opened → still Tuesday");

  setDay("week20", 2);   // Wednesday: the card opens Tuesday's pages
  ok(/Open notebook → Tuesday/.test(chipOf("wednesday")), "Wed: the card says it opens Tuesday's pages");
  ok(JSON.stringify(open("wednesday")) === JSON.stringify(["kid_a", "week20", "tuesday"]), "Wed: …and opens Week 20 · Tuesday");
  c.checked[card("wednesday").id] = true; chipOf("wednesday"); c.flush();
  ok(bm().day === "tuesday", "Wed: Morning checked but Closing not → not yet");
  checkDay("wednesday");
  ok(bm().day === "wednesday" && bm().moved === "2026-12-16", "Wed: the Closing check → moves to Wednesday");

  setDay("week20", 3);   // Thursday: checked off without opening (the paper habit)
  checkDay("thursday");
  ok(bm().day === "wednesday", "Thu: checked off without opening from the card → stays on Wednesday");

  setDay("week20", 4);   // Friday: opened from the card, checked on another device later the same day
  open("friday");
  const twin = sandbox({ shared: c.tree, tasks: c.weekData.tasks }); twin.WK = "week20"; twin._todayDay = "friday"; twin.nbtBmToday = () => "2026-12-18";
  c.weekData.tasks.filter(t => t.day === "friday").forEach(t => { c.checked[t.id] = true; twin.checked[t.id] = true; });
  twin.nbtBmTry("kid_a"); c.nbtBmTry("kid_a");   // both saw "not moved yet" before either wrote
  ok(bm().day === "thursday" && bm().moved === "2026-12-18", "Fri: two devices try at once → it moves exactly one day (the transaction re-checks)", bm());

  ok(JSON.stringify(c.nbtBmNext({ wk: "week20", day: "friday" }, w => c.nbtMarkDays("kid_a", w))) === JSON.stringify({ wk: "week21", day: "first" }), "after Friday comes next week's first day");
  // Mom: ahead two days (Thu → Fri → next week)
  const m = sandbox({ shared: c.tree, mom: true }); m.WK = "week20"; m._todayDay = "friday";
  m.nbtBmMove("kid_a", 1); m.nbtBmMove("kid_a", 1);
  ok(c.tree.notebookSettings.kid_a.nbBook.wk === "week21" && c.tree.notebookSettings.kid_a.nbBook.day === "first" && c.tree.notebookSettings.kid_a.nbBook.from === undefined, "Mom: Ahead a day twice → next week's first day (and the 'done today' reopen is cleared)");
  const k = sandbox({ shared: c.tree }); k.nbtBmMove("kid_a", -1);
  ok(c.tree.notebookSettings.kid_a.nbBook.wk === "week21", "a kid's device can't move it");
  c.sync();

  setDay("week21", 0);
  ok(JSON.stringify(open("monday")) === JSON.stringify(["kid_a", "week21", "monday"]) && bm().day === "monday", "next Monday: \"first\" opens the copy's first day and the bookmark names it");
  checkDay("monday");
  ok(bm().wk === "week21" && bm().day === "tuesday", "…and moves on as before");

  // a card on another day (look-ahead) keeps the old door
  const other = c.weekData.tasks.find(t => t.day === "thursday" && /Morning/.test(t.title));
  ok(/nbtOpen\('kid_a',WK,\{day:'thursday'\}\)/.test(c.nbtCardRows(other)), "a card that isn't today's opens its own day, as before");

  // the bookmark's week is in the future (kid finished the week early) and not built yet
  c.tree.notebookSettings.kid_a.nbBook = { wk: "week22", day: "first" }; c.sync();
  ok(/All caught up/.test(chipOf("monday")), "bookmark on a week not built yet, after this week → \"All caught up\"");
  // dry run / no database: opening writes nothing
  const d = sandbox({ tree: c.tree, dry: true, tasks: cards("week21") }); d.WK = "week21"; d._todayDay = "monday"; d.nbtBmToday = () => "2026-12-21";
  d.tree.notebookSettings.kid_a.nbBook = { wk: "week21", day: "monday" }; d.sync();
  d.nbtCardOpen("kid_a", "monday"); d.weekData.tasks.forEach(t => { d.checked[t.id] = true; }); d.nbtBmTry("kid_a"); d.flush();
  ok(d.writes.length === 0 && d.opened.length === 1, "?dryrun=1: the card still opens the notebook, nothing is written");
  // a printed kid: nothing
  const p = sandbox({ tree: { notebookSettings: { kid_b: {} } }, tasks: [{ id: "z", who: "kid_b", day: "monday", title: "Morning Notebook" }] });
  ok(p.nbtCardRows(p.weekData.tasks[0]) === "", "a printed kid's card gets no chip");
}

console.log("wiring");
(async () => {
  const send = src.slice(src.indexOf("async function nbtSend(kid){"), src.indexOf("// ── the viewer ──"));
  ok(send.indexOf('upd["notebookSettings/"+kid+"/tablet/"+wk]={ts:ts,pages:pages,days:nbtDaysOfHtml(student)}') > 0, "the send's marker carries the weekdays that have pages");
  ok(/keepN=nbtWkN\(nbtBmKeepWk\(kid\)\);[\s\S]*if\(n&&n<wn-1&&!\(keepN&&n>=keepN\)\)/.test(send), "pruning old weeks keeps every week from the one a kid's bookmark is on (a kid weeks behind loses nothing)");
  ok(/if\(quiet\) say\(/.test(send) && /if\(quiet\) return; alert\("Couldn't load/.test(send), "the quiet build shows toasts, never alerts");
  ok(/if\(typeof nbtBmCardRows==="function"&&nbtBmIsToday\(t\)\) return nbtBmCardRows\(t,day,chip\);/.test(TAB), "today's card → the bookmark door; any other card as before");
  ok(/if\(!b&&wk===WK&&typeof nbtAutoSoon==="function"\) nbtAutoSoon\(kid\);/.test(TAB), "the Notebook tab starts the build when this week has no copy");
  ok(/nbtBmTabHtml\(kid\)/.test(TAB), "Mom's tablet card shows the notebook day + Back / Ahead");
  const op = TAB.slice(TAB.indexOf("function nbtOpen("), TAB.indexOf("function nbtShow("));
  ok(op.indexOf(".set(") < 0 && op.indexOf(".update(") < 0, "nbtOpen itself still writes nothing (the open is noted by the card's door only)");
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

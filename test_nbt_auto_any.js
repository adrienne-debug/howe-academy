// 📱 NBTAUTOANY (Andrew's report 2026-12-16: "3D's notebook didn't send to her. I thought we fixed it where it would
// automatically upload for her, and so it would be in her schedule" · his rule the same morning: "I'm not sure that she ever
// does use mom mode. So what we would really want is it to be active when the week is active"): the week's tablet copy builds
// itself on any family device that draws the kid's notebook card — Mom mode or not. Replays: (1) a kid's tablet, Mom mode
// never on; (2) Mom's device on the main Schedule, where Mom mode is set aside (KIDSLENS). Both build now; on "the app
// before" (this tree with the change taken out) neither did.
// Run: node test_nbt_auto_any.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const before = require(path.join(__dirname, "test_fixtures", "nbt_auto_any_out.js")).out(src);
let pass = 0, fail = 0;
function ok(c, name, info) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (info !== undefined ? "  → " + JSON.stringify(info) : "")); } }
const line = (s, start) => { const i = s.indexOf(start); if (i < 0) throw new Error("not found: " + start); return s.slice(i, s.indexOf("\n", i)); };
// the app's own Mom switch: the remembered switch, the kids' Schedule set-aside (KIDSLENS) and momHere, as written in index.html
const MOM = "var momModeActive=false, momPinUnlocked=false, adminPinUnlocked=false, mastAdminPinOk=false, _momSusp=null;\n" +
  [ "function _momSuspend(){", "function _momResume(){", "function momHereReal(){", "function momHere(){", "function momHereCards(){" ].map(f => line(src, f)).join("\n");
const CARD = { id: "nb1", who: "kid_a", day: "monday", title: "Morning Notebook" };
const T0 = { notebookSettings: { kid_a: { nbMode: "tablet" } } };
function world(tree0, o) {
  o = o || {};
  const c = require(path.join(__dirname, "test_fixtures", "nb_daybook_sandbox.js"))(tree0)(Object.assign({ tree: T0, tasks: [CARD] }, o));
  delete c.momHere; delete c.momHereCards;
  vm.runInContext(MOM, c);
  if (o.switchOn) vm.runInContext("momModeActive=momPinUnlocked=adminPinUnlocked=mastAdminPinOk=true;", c);
  if (o.onSchedule !== false) vm.runInContext("_momSuspend();", c);   // the main Schedule is showing (_renderAllInner)
  c.tab = o.tab || (o.onSchedule === false ? "notebook" : "schedule");
  c.redraws = 0; c.renderAllSoon = () => { c.redraws++; };
  Object.assign(c, { nbTargetWk: () => c.WK, nbTargetWkNum: () => 20, nbDgPrefetch: async () => {}, haNbContext: () => ({}),
    haLoadNotebooksLib: async () => ({ generate: () => ({ student: '<div class="page">Monday</div>', parent: '<div class="page">key</div>' }) }) });
  return c;
}
const tick = () => new Promise(r => setTimeout(r, 0));
const settle = async (c) => { for (let i = 0; i < 12; i++) { c.flush(); await tick(); } };
const built = c => !!(c.tree.notebookDocs && c.tree.notebookDocs.kid_a && c.tree.notebookDocs.kid_a.week20 && c.tree.notebookDocs.kid_a.week20.student);
const marked = c => !!(c.tree.notebookSettings.kid_a.tablet && c.tree.notebookSettings.kid_a.tablet.week20 && c.tree.notebookSettings.kid_a.tablet.week20.ts);

(async () => {
  console.log("block");
  ok(src.split("function nbtAutoHere(){").length === 2, "one nbtAutoHere");
  const AUTO = src.slice(src.indexOf("// NBTAUTO_START"), src.indexOf("// NBTAUTO_END"));
  ok(AUTO.indexOf("function nbtAutoHere(){") > 0, "…inside NBTAUTO");
  ok(!/\.set\(|\.update\(|\.transaction\(/.test(AUTO), "the block itself still writes nothing — only nbtSend does");
  ok(before.indexOf("nbtAutoHere") < 0 && before !== src, "the fixture takes the change out");

  console.log("the live case: the kid's own tablet, Mom mode never on, today's notebook card drawn");
  let c = world(src, { switchOn: false, tab: "kids" });
  ok(vm.runInContext("momHere()", c) === false && vm.runInContext("momHereReal()", c) === false, "no Mom mode on this device");
  let row = c.nbtCardRows(CARD);
  ok(/Getting this week’s notebook ready/.test(row) && !/Notebook tab/.test(row), "the card says it is coming (no Mom directions on a kid's card)", row);
  await settle(c);
  ok(built(c) && marked(c), "this week's copy is built and marked", c.writes.map(w => w[1]));
  ok(c.alerts.length === 0, "quietly — no pop-up", c.alerts);
  ok(c.writes.every(w => /^notebook(Docs|Settings)\/kid_a\//.test(w[1])), "writes only this kid's copy and its marker, each at its own path", c.writes.map(w => w[1]));
  ok(c.redraws >= 1, "the page is asked to redraw, so the card gets its chip (Kids' Corner too)");
  const n = c.writes.length; c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === n, "a second draw builds nothing more");
  row = c.nbtCardRows(CARD);
  ok(/Open notebook/.test(row), "…and the card now has its Open notebook chip", row);

  console.log("Mom's device on the main Schedule (Mom mode set aside there)");
  c = world(src, { switchOn: true }); c.nbtCardRows(CARD); await settle(c);
  ok(built(c) && marked(c) && c.alerts.length === 0, "builds there too");

  console.log("the same mornings on the app before");
  c = world(before, { switchOn: false, tab: "kids" }); row = c.nbtCardRows(CARD); await settle(c);
  ok(!built(c) && c.writes.length === 0 && row === "", "the kid's tablet built nothing and the card showed nothing (the live miss)", c.writes.map(w => w[1]));
  c = world(before, { switchOn: true }); c.nbtCardRows(CARD); await settle(c);
  ok(!built(c) && c.writes.length === 0, "Mom's device on the main Schedule built nothing either");

  console.log("what must not change");
  c = world(src, { dry: true }); row = c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === 0 && row === "", "never under ?dryrun=1 (and no 'getting ready' line that can't come true)");
  c = world(src, { tree: { notebookSettings: { kid_a: {} } } }); c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === 0, "never for a printed kid");
  c = world(src, { tasks: [] }); c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === 0, "not before the week's cards are here");
  c = world(src, { DAY_DT: {} }); c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === 0, "not before the week's dates are here");
  c = world(src, {}); c.window.HA_GUEST = "g"; c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === 0, "never on the guest screen");
  c = world(src, {}); c.lgLite = () => true; c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === 0, "never on the LG");
  c = world(src, { tree: { notebookSettings: { kid_a: { nbMode: "tablet", tablet: { week20: { ts: 5, pages: 9 } } } } } });
  c.notebookSettings = { kid_a: { nbMode: "tablet" } };   // a stale cached copy on the kid's tablet
  c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === 0, "a copy that exists is never built over (the marker is read fresh first)");
  c = world(src, { switchOn: false }); await c.nbtSend("kid_a"); await settle(c);
  ok(c.writes.length === 0, "the 📱 Send itself is still Mom's: called without Mom mode it does nothing");
  c = world(src, { switchOn: true, onSchedule: false }); await c.nbtSend("kid_a"); await settle(c);
  ok(built(c), "Mom's own 📱 Send on the Notebook tab works as before");
  ok(c.nbtTabHtml("kid_a", "this week") !== "" && world(src, { switchOn: false, onSchedule: false }).nbtTabHtml("kid_a", "this week") === "", "the Send card is still shown to Mom only");
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

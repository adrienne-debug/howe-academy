// 📱 NBTAUTOLENS (Andrew's report 2026-12-16: "3D's notebook didn't send to her. I thought we fixed it where it would
// automatically upload for her, and so it would be in her schedule"): the main Schedule sets Mom mode aside while it shows
// (KIDSLENS), so the notebook cards on it never started the week's automatic build. Replay: Mom's switch is on, the main Schedule
// is showing, a tablet kid has no copy this week, today's Morning Notebook card is drawn → the copy builds. The same replay on
// "the app before" (this tree with the fix taken out) builds nothing.
// Run: node test_nbt_auto_lens.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const before = require(path.join(__dirname, "test_fixtures", "nbt_auto_lens_out.js")).out(src);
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
  c.tab = o.onSchedule === false ? "notebook" : "schedule";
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
  ok(src.split("function nbtAutoMom(){").length === 2, "one nbtAutoMom, inside NBTAUTO");
  const AUTO = src.slice(src.indexOf("// NBTAUTO_START"), src.indexOf("// NBTAUTO_END"));
  ok(AUTO.indexOf("function nbtAutoMom(){") > 0 && /momHereReal\(\)/.test(AUTO), "it reads the device's remembered Mom switch (momHereReal)");
  ok(before.indexOf("nbtAutoMom") < 0 && before !== src, "the fixture takes the fix out");

  console.log("the live case: Mom's switch on, the main Schedule showing, today's notebook card drawn");
  let c = world(src, { switchOn: true });
  ok(vm.runInContext("momHere()", c) === false && vm.runInContext("momHereReal()", c) === true, "on the main Schedule Mom mode is set aside, the switch is still on");
  c.nbtCardRows(CARD); await settle(c);
  ok(built(c) && marked(c), "this week's copy is built and marked", c.writes.map(w => w[1]));
  ok(c.alerts.length === 0, "quietly — no pop-up on the Schedule", c.alerts);
  ok(c.writes.every(w => /^notebook(Docs|Settings)\/kid_a\//.test(w[1])), "writes only this kid's copy and its marker", c.writes.map(w => w[1]));
  const n = c.writes.length; c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === n, "a second draw builds nothing more");
  const row = c.nbtCardRows(CARD);
  ok(/Open notebook/.test(row), "…and the card now has its Open notebook chip", row);

  console.log("the same morning on the app before");
  c = world(before, { switchOn: true }); c.nbtCardRows(CARD); await settle(c);
  ok(!built(c) && c.writes.length === 0, "nothing was built (the live miss)", c.writes.map(w => w[1]));

  console.log("what must not change");
  c = world(src, { switchOn: false }); c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === 0, "a device with the Mom switch off (a kid's tablet) still never builds");
  c = world(src, { switchOn: true, dry: true }); c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === 0, "never under ?dryrun=1");
  c = world(src, { switchOn: true, tree: { notebookSettings: { kid_a: {} } } }); c.nbtCardRows(CARD); await settle(c);
  ok(c.writes.length === 0, "never for a printed kid");
  c = world(src, { switchOn: true }); await c.nbtSend("kid_a"); await settle(c);
  ok(c.writes.length === 0, "a Send called by hand while Mom mode is set aside still does nothing (only the automatic build passes)");
  c = world(src, { switchOn: true, onSchedule: false }); await c.nbtSend("kid_a"); await settle(c);
  ok(built(c), "Mom's own 📱 Send on the Notebook tab works as before");
  c = world(src, { switchOn: false, onSchedule: false }); await c.nbtSend("kid_a"); await settle(c);
  ok(c.writes.length === 0, "…and never without Mom mode");
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

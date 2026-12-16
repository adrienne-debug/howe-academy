// 📱 NBTAUTO (Andrew's ask 2026-12-11: the notebook "would not need to be, I guess, brought in each week"; plan doc
// "Notebooks: print by days, tablet day-by-day" step 3): on Mom's device the week's tablet copy builds itself the first time a
// tablet kid's card or Notebook tab is drawn in a week with no copy — the same nbtSend as 📱 Send, quietly, once a week per kid.
// NBTAUTOANY 2026-12-16: on any family device, not only Mom's (test_nbt_auto_any.js replays the live miss).
// Run: node test_nb_autobuild.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, info) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (info !== undefined ? "  → " + JSON.stringify(info) : "")); } }
const sandbox = require(path.join(__dirname, "test_fixtures", "nb_daybook_sandbox.js"))(src);
const AUTO = src.slice(src.indexOf("// NBTAUTO_START"), src.indexOf("// NBTAUTO_END"));
console.log("block");
ok(src.split("// NBTAUTO_START").length === 2, "once");
try { new Function(AUTO); ok(true, "parses"); } catch (e) { ok(false, "parses: " + e.message); }
ok(!/\.set\(|\.update\(|\.transaction\(/.test(AUTO), "the block itself writes nothing — only nbtSend does, as 📱 Send");
console.log("when it builds");
(async () => {
  const mk = (o) => { const c = sandbox(Object.assign({ tasks: [{ id: "t1", who: "kid_a", day: "monday", title: "Math" }] }, o)); c.nbtSend = async (kid) => { c.sends.push([kid, vm.runInContext("_nbtSendQuiet", c)]); }; return c; };
  const T0 = { notebookSettings: { kid_a: { nbMode: "tablet" } } };
  let c = mk({ tree: T0, mom: true });
  await c.nbtAutoBuild("kid_a");
  ok(c.sends.length === 1 && c.sends[0][1] === true && vm.runInContext("_nbtSendQuiet", c) === false, "Mom's device, tablet kid, no copy this week → one quiet send");
  await c.nbtAutoBuild("kid_a");
  ok(c.sends.length === 1, "once a week per kid on a device");
  c = mk({ tree: T0, mom: false }); await c.nbtAutoBuild("kid_a"); ok(c.sends.length === 1 && c.sends[0][1] === true, "a kid's device builds it too, quietly (NBTAUTOANY, Andrew 2026-12-16: \"active when the week is active\" — it was \"never on a kid's device\")");
  c = mk({ tree: T0, mom: true }); c.window.HA_GUEST = "g"; await c.nbtAutoBuild("kid_a"); ok(c.sends.length === 0, "never on the guest screen");
  c = mk({ tree: T0, mom: true }); c.lgLite = () => true; await c.nbtAutoBuild("kid_a"); ok(c.sends.length === 0, "never on the LG (it doesn't load the whole notebook)");
  c = mk({ tree: T0, mom: true, dry: true }); await c.nbtAutoBuild("kid_a"); ok(c.sends.length === 0, "never under ?dryrun=1");
  c = mk({ tree: { notebookSettings: { kid_a: {} } }, mom: true }); await c.nbtAutoBuild("kid_a"); ok(c.sends.length === 0, "never for a printed kid");
  c = mk({ tree: T0, mom: true, tasks: [] }); await c.nbtAutoBuild("kid_a");
  ok(c.sends.length === 0, "the week's cards aren't here yet → waits");
  c.weekData.tasks = [{ id: "t1", who: "kid_a", day: "monday", title: "Math" }]; await c.nbtAutoBuild("kid_a");
  ok(c.sends.length === 1, "…and builds on a later draw once they are");
  c = mk({ tree: T0, mom: true, DAY_DT: {} }); await c.nbtAutoBuild("kid_a"); ok(c.sends.length === 0, "no dates for the week → waits");
  c = mk({ tree: T0, mom: true }); c.nbWeekOverride = { wk: "week21" }; await c.nbtAutoBuild("kid_a"); ok(c.sends.length === 0, "Mom has the Notebook tab on next week → not now");
  // the cache says no copy, the database says there is one → no build
  c = mk({ tree: { notebookSettings: { kid_a: { nbMode: "tablet", tablet: { week20: { ts: 5, pages: 9 } } } } }, mom: true });
  c.notebookSettings = { kid_a: { nbMode: "tablet" } };   // a stale cached copy
  await c.nbtAutoBuild("kid_a");
  ok(c.sends.length === 0, "a stale cache can't make it build over a copy that exists (fresh read first)");

  console.log("one build at a time");
  const send = src.slice(src.indexOf("async function nbtSend(kid){"), src.indexOf("// ── the viewer ──"));
  ok(/quiet=_nbtSendQuiet;/.test(send) && send.indexOf("quiet=_nbtSendQuiet") < send.indexOf("await "), "nbtSend reads quiet before its first await — a Send tapped during an automatic build is never quiet");
  ok(send.indexOf("_nbtSendBusy=true;") > 0 && send.indexOf("_nbtSendBusy=true;") < send.indexOf("await haLoadNotebooksLib()"), "the busy lock is taken before the first await — two builds can't run at once");
  ok(/catch\(e\)\{ _nbtSendBusy=false; if\(quiet\) return;/.test(send), "…and let go if the builder can't load");
  ok(send.indexOf("_nbtSendQuiet") === send.lastIndexOf("_nbtSendQuiet"), "nothing else in nbtSend reads the shared flag");
  ok(/_nbtSendQuiet=true; let run;\s*try\{ run=nbtSend\(kid\); \}finally\{ _nbtSendQuiet=false; \}/.test(AUTO), "the flag is up only while nbtSend starts");
  // the real nbtSend with a slow builder load: two kids at once → one build, the other waits for a later draw
  const c2 = sandbox({ tree: { notebookSettings: { a: { nbMode: "tablet" }, b: { nbMode: "tablet" } } }, mom: true, tasks: [{ id: "1", who: "a", day: "monday", title: "x" }, { id: "2", who: "b", day: "monday", title: "x" }] });
  Object.assign(c2, { nbTargetWk: () => "week20", nbTargetWkNum: () => 20, nbDgPrefetch: async () => {}, haNbContext: () => ({}) });
  let release; c2.haLoadNotebooksLib = () => new Promise((r) => { release = r; });
  const p1 = c2.nbtSend("a"), p2 = c2.nbtSend("b");
  ok(c2.toasts.some((m) => /already being sent/.test(m)), "a second build while the first waits for the builder → told to wait, not run");
  release({ generate: () => ({ student: "", parent: "" }) }); await p1; await p2;
  ok(vm.runInContext("_nbtSendBusy", c2) === false, "the lock is let go afterwards");
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

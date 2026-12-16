/*
 * 🎯 GRIDGOAL (Andrew's ask 2026-12-15, the site walk): the subject's goal date on its own small line under the Grid's "ends"
 * line, from the same reads the 🎯 Stay on track card uses — grey when it ends on or before the goal or is 1–2 lessons over,
 * amber "goal May 18 · 5 over" at 3 or more, never red; nothing without a goal or without an "ends" line. Read-only.
 * Runs the real GRIDEND + GRIDGOAL blocks with the real staySlots / stayOver / stayFmt / stayGoal; the column is stubbed.
 *
 *   run:  node test_grid_goal.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) { console.error("markers not found: " + a); process.exit(1); } return src.slice(i, j); };
const fnSrc = name => { const i = src.indexOf("\nfunction " + name + "("); if (i < 0) { console.error("function not found: " + name); process.exit(1); } const j = src.indexOf("\n}\n", i), k = src.indexOf("\n", i + 1); const oneLine = src.slice(i, k); return /\}\s*(\/\/.*)?$/.test(oneLine) && (j < 0 || k < j) ? oneLine + "\n" : src.slice(i, j + 3); };
const end = cut("// GRIDEND_START", "// GRIDEND_END"), goal = cut("// GRIDGOAL_START", "// GRIDGOAL_END");
const stay = ["_stayIso", "stayFmt", "staySlots", "stayOver", "_staySubj", "stayFinishBy", "stayGoal"].map(fnSrc).join("\n");

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra) + ")" : "")); }
}
// a column: one lesson on each date given
const col = dates => { const byDate = {}; dates.forEach(d => { byDate[d] = { text: "L" }; }); return { byDate }; };

function mkEnv(o) {
  o = o || {};
  const env = {
    currData: { lastEdit: 1, subjects: { lincoln: {
      phonics: { display: "Phonics", planId: "p", goalDate: "2027-05-18", pacing: { mode: "timesPerWeek", tpw: 4, builtThrough: "2027-05-18" } },
      math:    { display: "Math", planId: "m", pacing: { mode: "timesPerWeek", tpw: 4, builtThrough: "2027-04-02" } },                        // no goal
      latin:   { display: "Latin", planId: "l", pacing: { mode: "targetDate", targetDate: "2027-03-12", builtThrough: "2027-03-10" } },        // Finish by = the goal
      art:     { display: "Art", planId: "a", goalDate: "none", pacing: { mode: "timesPerWeek", tpw: 1, builtThrough: "2027-02-01" } },        // she said no goal
      sci:     { display: "Science", planId: "s", goalDate: "2027-01-15", paused: true, pacing: { mode: "timesPerWeek", tpw: 2, builtThrough: "2027-01-10" } },
      draw:    { display: "Drawing", goalDate: "2027-01-15" },                                                                                // no plan date → no "ends" line
    } } },
    checked: {}, columns: o.columns || {}, derCalls: 0,
    cbTodayISO: () => o.today || "2026-12-15",
    gwParseDate: s => { const p = s.split("-"); return new Date(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2])); },
    esc: s => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    momHere: () => true, renderAll: () => {}, gvEdit: null,
    HA_LS: { getItem: () => null, setItem: () => {} },
    planPace: () => ({ behind: 0, ahead: 0, score: 0 }),
    Date, Math, Object, JSON, String, Number, Array, parseInt, isNaN, console, RegExp,
  };
  env.gvDerivedColumn = (k, sk) => { env.derCalls++; return env.columns[k + "|" + sk] || null; };
  env.stayCan = (k, sk) => { const s = env.currData.subjects[k][sk]; return !!(s && !s.paused && s.planId); };
  env.window = env;
  vm.createContext(env);
  new vm.Script(stay + "\n" + end + "\n" + goal).runInContext(env);
  return env;
}

// ── the words and the tone ──────────────────────────────────────────────────────────────────────────────────────────
{
  const e = mkEnv({ columns: { "lincoln|phonics": col(["2027-05-14", "2027-05-17", "2027-05-18"]) } });
  const g = e.gvGoalInfo("lincoln", "phonics");
  ok("ends on the goal: a grey 'goal May 18', nothing over", g.text === "goal May 18" && g.over === 0 && g.color === "var(--muted)", g);
  ok("the Grid header carries both lines: ends, then the goal", e.gvEndLine("lincoln", "phonics") === '<span class="gv-end" style="color:var(--muted)">ends May 18</span><span class="gv-end gv-goal" style="color:var(--muted)">goal May 18</span>', e.gvEndLine("lincoln", "phonics"));
}
{
  const e = mkEnv({ columns: { "lincoln|phonics": col(["2027-05-17", "2027-05-18", "2027-05-19", "2027-05-20"]) } });
  const g = e.gvGoalInfo("lincoln", "phonics");
  ok("2 lessons past the goal: it says so, still grey (the card's quiet tone for 1–2)", g.text === "goal May 18 · 2 over" && g.over === 2 && g.color === "var(--muted)", g);
}
{
  const dates = ["2027-05-18", "2027-05-19", "2027-05-20", "2027-05-21", "2027-05-24", "2027-06-02"];
  const e = mkEnv({ columns: { "lincoln|phonics": col(dates) } });
  const g = e.gvGoalInfo("lincoln", "phonics");
  ok("5 past the goal: amber 'goal May 18 · 5 over'", g.text === "goal May 18 · 5 over" && g.color === "#b45309", g);
  ok("never red", !/#b91c1c|#dc2626|red/i.test(e.gvGoalLine("lincoln", "phonics")));
  ok("…under an 'ends Jun 2' that reads the same live column", /ends Jun 2<\/span><span class="gv-end gv-goal" style="color:#b45309">goal May 18 · 5 over<\/span>$/.test(e.gvEndLine("lincoln", "phonics")), e.gvEndLine("lincoln", "phonics"));
  ok("a second sitting on a day counts as a lesson (the card's own count)", (e.columns["lincoln|phonics"].byDate["2027-06-02"].extra = "L171", e.currData.lastEdit = 2, e.gvGoalInfo("lincoln", "phonics").over === 6));
  ok("lessons before today are not counted", (() => { const e2 = mkEnv({ today: "2027-05-21", columns: { "lincoln|phonics": col(dates) } }); return e2.gvGoalInfo("lincoln", "phonics").over === 3; })());
}
// ── where there is no line ──────────────────────────────────────────────────────────────────────────────────────────
{
  const e = mkEnv({ columns: { "lincoln|latin": col(["2027-03-10"]), "lincoln|math": col(["2027-04-02"]) } });
  ok("no goal date → only the 'ends' line", e.gvGoalLine("lincoln", "math") === "" && e.gvEndLine("lincoln", "math") === '<span class="gv-end" style="color:var(--muted)">ends Apr 2</span>');
  ok("'no goal for this one' → no line", e.gvGoalLine("lincoln", "art") === "" && !/gv-goal/.test(e.gvEndLine("lincoln", "art")));
  ok("a Finish-by subject shows its Finish-by date as the goal", e.gvGoalInfo("lincoln", "latin").text === "goal Mar 12" && /gv-goal/.test(e.gvEndLine("lincoln", "latin")));
  ok("a paused subject reads 'paused' and its goal waits, with no count", /paused/.test(e.gvEndLine("lincoln", "sci")) && e.gvGoalInfo("lincoln", "sci").over === 0);
  ok("no 'ends' line (no plan date) → no goal line either", e.gvEndLine("lincoln", "draw") === "");
  ok("unknown subject or kid → nothing, no throw", e.gvGoalLine("lincoln", "nope") === "" && e.gvGoalLine("nobody", "math") === "");
  ok("a column that cannot be projected → the goal alone, no count", (() => { const e2 = mkEnv(); return e2.gvGoalInfo("lincoln", "phonics").text === "goal May 18"; })());
}
// ── cost and wiring ─────────────────────────────────────────────────────────────────────────────────────────────────
{
  const e = mkEnv({ columns: { "lincoln|phonics": col(["2027-05-19"]) } });
  e.gvGoalInfo("lincoln", "phonics"); const n = e.derCalls; e.gvGoalInfo("lincoln", "phonics"); e.gvGoalLine("lincoln", "phonics");
  ok("one projection per subject per render key (cached)", e.derCalls === n && n === 1, [n, e.derCalls]);
  ok("a changed goal is seen at once (the goal is part of the cache key)", (e.currData.subjects.lincoln.phonics.goalDate = "2027-05-25", e.gvGoalInfo("lincoln", "phonics").text === "goal May 25"));
  ok("an edit (lastEdit) drops the cache", (e.columns["lincoln|phonics"] = col(["2027-05-26", "2027-05-27"]), e.currData.lastEdit = 5, e.gvGoalInfo("lincoln", "phonics").text === "goal May 25 · 2 over"));
  ok("the block is read-only: no database, no storage, no schedule write", !/db\.ref|\.set\(|\.update\(|\.remove\(|setSchedOverride|HA_LS|localStorage/.test(goal));
  ok("gvEndLine asks for the goal line by typeof, after its own span", /\+esc\(r\.text\)\+'<\/span>'\+\(\(typeof gvGoalLine==="function"\)\?gvGoalLine\(kid,sk\):''\):''; \}/.test(end));
  ok("the scheduler's own blocks do not read the goal line", ["// PROJ_START|// PROJ_END", "// REPROJ_START|// REPROJ_END", "// SCHOOLEND_START|// SCHOOLEND_END"].every(p => { const [x, y] = p.split("|"); return !/gvGoal/.test(cut(x, y)); }));
  ok("the take-out fixture gives a tree with no trace of the change", (() => { const t = require("./test_fixtures/grid_goal_out.js").out(src); return !/GRIDGOAL|gvGoalLine|gvGoalInfo/.test(t); })());
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

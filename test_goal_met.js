/*
 * ✅ GOALMET (Andrew 2026-12-17: "why are things in her curriculum still showing behind one and in red when they're before the
 * goal?" · "anything that is set to finish before that goal date is okay! not needed because it has met the goal"): a subject
 * with a goal whose live end is on or before it reads as on track on the Grid and on Mom's Day ▸ Kids today.
 * Runs the real GRIDEND + MOVEDTO + STAYONTRACK + GOALMET blocks; the column and planPace are stubbed.
 *
 *   run:  node test_goal_met.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) { console.error("markers not found: " + a); process.exit(1); } return src.slice(i, j); };
const code = [["// GRIDEND_START", "// GRIDEND_END"], ["// MOVEDTO_START", "// MOVEDTO_END"], ["// STAYONTRACK_START", "// STAYONTRACK_END"], ["// GOALMET_START", "// GOALMET_END"]].map(p => cut(p[0], p[1]));
const gm = code[3];

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra) + ")" : "")); }
}
const col = dates => { const byDate = {}; dates.forEach(d => { byDate[d] = { text: "L" }; }); return { byDate }; };

function mkEnv(o) {
  o = o || {};
  const P = bt => ({ mode: "timesPerWeek", tpw: 4, builtThrough: bt });
  const env = {
    currData: { lastEdit: 1, subjects: { andrew: {
      phonics: { display: "Phonics", planId: "p", goalDate: "2027-05-30", pacing: P("2027-05-14") },   // moved to May 21: still before the goal
      math:    { display: "Math", planId: "m", goalDate: "2027-05-30", pacing: P("2027-05-25") },      // 2 to make up, ends May 25
      spell:   { display: "Spelling", planId: "s", goalDate: "2027-05-30", pacing: P("2027-05-28") },  // now ends Jun 8: past the goal
      hist:    { display: "History", planId: "h", pacing: P("2027-05-14") },                           // no goal
      art:     { display: "Art", planId: "a", goalDate: "none", pacing: P("2027-05-14") },             // she said no goal
    } } },
    paceData: { subjects: { andrew: { phonics: { label: "Phonics" }, math: { label: "Math" }, spell: { label: "Spelling" }, hist: { label: "History" }, art: { label: "Art" } } } },
    checked: {}, scheduleOverrides: {}, weekData: { tasks: [] },
    columns: Object.assign({
      "andrew|phonics": col(["2026-12-18", "2027-05-21"]), "andrew|math": col(["2026-12-18", "2027-05-25"]),
      "andrew|spell": col(["2026-12-18", "2027-06-08"]), "andrew|hist": col(["2026-12-18", "2027-05-21"]), "andrew|art": col(["2026-12-18", "2027-05-21"]),
    }, o.columns || {}),
    pace: { "andrew|phonics": { behind: 1, ahead: 0 }, "andrew|math": { behind: 2, ahead: 0 }, "andrew|spell": { behind: 3, ahead: 0 }, "andrew|hist": { behind: 1, ahead: 0 }, "andrew|art": { behind: 1, ahead: 0 } },
    cbTodayISO: () => "2026-12-17",
    gwParseDate: s => { const p = s.split("-"); return new Date(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2])); },
    esc: s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    cap: s => String(s), momHere: () => true, renderAll: () => {}, gvEdit: null, cbFutureRows: () => [], cbDayCap: () => 0,
    HA_LS: { getItem: () => null, setItem: () => {} },
    Date, Math, Object, JSON, String, Number, Array, parseInt, isNaN, console, RegExp, Set,
  };
  env.planBacked = (k, sk) => !!((env.currData.subjects[k] || {})[sk] || {}).planId;
  env.planPace = (k, sk) => env.pace[k + "|" + sk] || { behind: 0, ahead: 0 };
  env.gvDerivedColumn = (k, sk) => env.columns[k + "|" + sk] || null;
  env.window = env;
  vm.createContext(env);
  new vm.Script(code.join("\n")).runInContext(env);
  return env;
}

console.log("1. WHICH SUBJECTS MEET THEIR GOAL");
{
  const e = mkEnv();
  ok("ends before the goal → met", e.gmMet("andrew", "phonics") && e.gmMet("andrew", "math"));
  ok("ends after the goal → not met", !e.gmMet("andrew", "spell"));
  ok("no goal, or 'No goal' → not met (nothing changes for it)", !e.gmMet("andrew", "hist") && !e.gmMet("andrew", "art"));
  ok("ends ON the goal date → met", mkEnv({ columns: { "andrew|phonics": col(["2026-12-18", "2027-05-30"]) } }).gmMet("andrew", "phonics"));
  ok("a column that cannot be read → not met (never a guess)", !mkEnv({ columns: { "andrew|phonics": null } }).gmMet("andrew", "phonics"));
  ok("a paused subject → not met", (() => { const f = mkEnv(); f.currData.subjects.andrew.phonics.paused = true; return !f.gmMet("andrew", "phonics"); })());
  ok("an unknown subject → not met, no throw", !e.gmMet("andrew", "nope") && !e.gmMet("nobody", "x"));
}

console.log("2. THE GRID'S 'ENDS' LINE");
{
  const e = mkEnv();
  const p = e.gvEndInfo("andrew", "phonics");
  ok("meets its goal → the plain grey 'ends May 21' (was amber 'ends May 21 · was May 14')", p.text === "ends May 21" && p.color === "var(--muted)", p);
  ok("planPace's count still rides along untouched", p.behind === 1);
  const m = e.gvEndInfo("andrew", "math");
  ok("meets its goal with lessons owed → plain too (no '· 2 to make up')", m.text === "ends May 25" && m.color === "var(--muted)", m);
  const s = e.gvEndInfo("andrew", "spell");
  ok("past its goal → as before: amber 'ends Jun 8 · was May 28'", s.text === "ends Jun 8 · was May 28" && s.color === "#b45309", s);
  const h = e.gvEndInfo("andrew", "hist");
  ok("no goal → as before: amber 'ends May 21 · was May 14'", h.text === "ends May 21 · was May 14" && h.color === "#b45309", h);
  ok("'No goal' → as before", e.gvEndInfo("andrew", "art").color === "#b45309");
  ok("ahead still reads green", (() => { const f = mkEnv(); f.pace["andrew|phonics"] = { behind: 0, ahead: 2 }; const x = f.gvEndInfo("andrew", "phonics"); return x.text === "ends May 21 · 2 ahead" && x.color === "#15803d"; })());
}

console.log("2b. THE 'BEHIND BY' CHIP BESIDE THE COLUMN NAME");
{
  const e = mkEnv();
  const line = e.gvEndLine("andrew", "phonics");
  ok("the 'ends' line of a subject that meets its goal is marked", /^<span class="gv-end gv-met" data-sk="phonics" style="color:var\(--muted\)">ends May 21<\/span>/.test(line), line);
  ok("a subject past its goal, or with no goal, is not marked", !/gv-met/.test(e.gvEndLine("andrew", "spell")) && !/gv-met/.test(e.gvEndLine("andrew", "hist")));
  ok("a subject that meets its goal with nothing owed is not marked either (there is no chip to take off)", (() => { const f = mkEnv(); f.pace["andrew|phonics"] = { behind: 0, ahead: 0 }; return !/gv-met/.test(f.gvEndLine("andrew", "phonics")); })());
  // a tiny stand-in for the drawn header cells
  const span = (title, cls, sk) => ({ tagName: "SPAN", cls: cls || "", getAttribute: k => k === "title" ? title : k === "data-sk" ? (sk || null) : null });
  const th = kids => { const t = { children: kids, removeChild(c) { t.children = t.children.filter(x => x !== c); } }; kids.forEach(k => { k.parentNode = t; }); return t; };
  const chip = span("behind by 1 since 2026-09-01. cap: 1 — everything slides."), met = span(null, "gv-met", "phonics"), other = span("Paused"), goal = span(null, "gv-goal");
  const t1 = th([chip, other, met, goal]);
  const laneChip = span("Phonics is behind by 2"), laneMet = span(null, "gv-met", "phonics"); const t2 = th([laneChip, laneMet]);
  const otherLane = span("Math is behind by 2"), laneMet3 = span(null, "gv-met", "phonics"); const t3 = th([otherLane, laneMet3]);
  e.gvKid = "andrew"; e.cw = k => k === "behindBy" ? "behind by" : k;
  const el = { querySelectorAll: () => [met, laneMet, laneMet3] };
  ok("the chip comes off; the other spans in the cell stay", e.gmTidyGrid(el) === 2 && t1.children.length === 3 && t1.children.indexOf(chip) < 0 && t1.children.indexOf(other) >= 0);
  ok("a lane's chip that names that subject comes off", t2.children.length === 1);
  ok("a lane's chip that names another subject stays", t3.children.length === 2);
  ok("her own word for 'behind by' is followed", (() => { const c = span("owes 1 since x"), m = span(null, "gv-met", "phonics"); const t = th([c, m]); e.cw = () => "owes"; const n = e.gmTidyGrid({ querySelectorAll: () => [m] }); return n === 1 && t.children.length === 1; })());
  ok("nothing to tidy, or no page → 0, no throw", e.gmTidyGrid({ querySelectorAll: () => [] }) === 0 && e.gmTidyGrid(null) === 0);
}

console.log("3. KIDS TODAY");
{
  const e = mkEnv();
  const ps = { subjects: 5, behindN: 3, behindSubs: ["Phonics", "Math", "Spelling"] };
  const c = e.mvKidChip("andrew", ps);
  ok("only the subject past its goal is named", />Spelling now ends Jun 8</.test(c) && !/Phonics|Math|more/.test(c), c);
  ok("the status it was handed is not changed", ps.behindN === 3 && ps.behindSubs.length === 3);
  ok("every listed subject meets its goal → no chip at all", e.mvKidChip("andrew", { behindN: 2, behindSubs: ["Phonics", "Math"] }) === "");
  ok("a subject with no goal is still named", />History now ends May 21</.test(e.mvKidChip("andrew", { behindN: 2, behindSubs: ["Phonics", "History"] })));
  ok("nothing red, and never the word 'behind'", !/ef4444|behind/i.test(c));
  ok("a count with no names is left as it is", />2 to catch up</.test(e.mvKidChip("andrew", { behindN: 2, behindSubs: [] })));
  e.stayState = () => { throw new Error("boom"); };
  ok("a read that throws → the chip as before", />Phonics now ends May 21</.test(e.mvKidChip("andrew", { behindN: 1, behindSubs: ["Phonics"] })));
}

console.log("4. THE CODE");
{
  const body = gm.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
  ok("the block writes nothing and asks nothing", !/\bdb\b|\.set\(|\.update\(|\.remove\(|ref\(|confirm\(|alert\(|prompt\(/.test(body));
  ok("renderCurrGrid is not edited: the chip comes off right after the Grid is drawn", /\n  try\{ if\(typeof gmTidyGrid==="function"&&typeof Promise!=="undefined"\) Promise\.resolve\(\)\.then\(function\(\)\{ gmTidyGrid\(el\); \}\); \}catch\(e\)\{\}[^\n]*\n  renderCurrGrid\(el\);\n\}\n/.test(src) && !/gmMet|gmTidyGrid/.test(src.slice(src.indexOf("\nfunction renderCurrGrid("), src.indexOf("\nfunction renderCurrGrid(") + 60000)));
  ok("planOwed, planPace and paceKidStatus are not touched", /return \{subjects:keys\.length,aheadN,onN,behindN,behindSubs\};/.test(src) && !/gmMet/.test(src.slice(src.indexOf("\nfunction planOwed("), src.indexOf("\nfunction planOwed(") + 1500)));
  ok("no 🔀 in index.html", src.indexOf("\u{1F500}") < 0);
  const CHAIN = require(path.join(__dirname, "test_fixtures", "control_chain.js"));
  ok("its fixture is in the control chain and takes the feature out whole", CHAIN.files().indexOf("goal_met_out.js") >= 0 && !/GOALMET|gmMet|gmKidStatus|gv-met/.test(require("./test_fixtures/goal_met_out.js").out(src)));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

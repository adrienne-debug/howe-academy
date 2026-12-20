/*
 * 📅 MOVEDTO (Andrew 2026-12-16: "I thought it was gonna stop saying behind. I thought we decided that it would say, like,
 * where it moved to."): the Grid's "ends" line and Mom's Day ▸ Kids today say where a subject now ends, and never "behind".
 * Words only — nothing is written and no count changes. Runs the real GRIDEND + MOVEDTO blocks; the column is stubbed.
 *
 *   run:  node test_moved_to.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) { console.error("markers not found: " + a); process.exit(1); } return src.slice(i, j); };
const end = cut("// GRIDEND_START", "// GRIDEND_END"), mv = cut("// MOVEDTO_START", "// MOVEDTO_END");

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra) + ")" : "")); }
}
const col = dates => { const byDate = {}; dates.forEach(d => { byDate[d] = { text: "L" }; }); return { byDate }; };

function mkEnv(o) {
  o = o || {};
  const env = {
    currData: { lastEdit: 1, subjects: { lincoln: {
      phonics: { display: "Phonics", pacing: { mode: "timesPerWeek", tpw: 4, builtThrough: "2027-05-18" } },
      math:    { display: "Math", pacing: { mode: "timesPerWeek", tpw: 4, builtThrough: "2027-04-02" } },
      latin:   { display: "Latin", pacing: { mode: "timesPerWeek", tpw: 2, builtThrough: "2027-03-10" } },
      art:     { display: "Art", pacing: { mode: "timesPerWeek", tpw: 1, builtThrough: "2026-11-01" } },   // its saved end is in the past and it has no live column
    } } },
    paceData: { subjects: { lincoln: { phonics: { label: "Phonics" }, math: { label: "Math" }, latin: {}, art: { label: "Art" } } } },
    checked: {}, columns: o.columns || {}, pace: o.pace || {},
    cbTodayISO: () => o.today || "2026-12-16",
    gwParseDate: s => { const p = s.split("-"); return new Date(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2])); },
    esc: s => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    momHere: () => true, renderAll: () => {}, gvEdit: null,
    HA_LS: { getItem: () => null, setItem: () => {} },
    Date, Math, Object, JSON, String, Number, Array, parseInt, isNaN, console, RegExp,
  };
  env.planPace = (k, sk) => env.pace[k + "|" + sk] || { behind: 0, ahead: 0, score: 0 };
  env.gvDerivedColumn = (k, sk) => env.columns[k + "|" + sk] || null;
  env.window = env;
  vm.createContext(env);
  new vm.Script(mv + "\n" + end).runInContext(env);
  return env;
}

console.log("1. THE GRID — where it ends now and where it was, never 'behind'");
{
  // Andrew's phonics, live 2026-12-15: laid out to end May 18, the Grid's cells now run to June 2
  const e = mkEnv({ pace: { "lincoln|phonics": { behind: 3, ahead: 0 }, "lincoln|math": { behind: 2, ahead: 0 }, "lincoln|latin": { behind: 0, ahead: 2 } },
    columns: { "lincoln|phonics": col(["2026-12-17", "2027-06-01", "2027-06-02"]), "lincoln|math": col(["2026-12-17", "2027-04-02"]), "lincoln|latin": col(["2026-12-17", "2027-03-10"]) } });
  const p = e.gvEndInfo("lincoln", "phonics");
  ok("the end moved later → 'ends Jun 2 · was May 18'", p.text === "ends Jun 2 · was May 18" && p.iso === "2027-06-02", p);
  ok("amber, never red", p.color === "#b45309" && !/ef4444|dc2626|b91c1c|991b1b/.test(e.gvEndLine("lincoln", "phonics")));
  ok("planPace's count still rides along untouched (the sort and the callers read it)", p.behind === 3 && p.ahead === 0);
  const m = e.gvEndInfo("lincoln", "math");
  ok("lessons to make up but the end date has not moved → 'ends Apr 2 · 2 to make up'", m.text === "ends Apr 2 · 2 to make up" && m.color === "#b45309", m);
  const l = e.gvEndInfo("lincoln", "latin");
  ok("ahead reads as before", l.text === "ends Mar 10 · 2 ahead" && l.color === "#15803d", l);
  ok("the word 'behind' is on none of the lines", ["phonics", "math", "latin", "art"].every(sk => !/behind/i.test(e.gvEndLine("lincoln", sk))));
}
{
  const e = mkEnv({ columns: { "lincoln|phonics": col(["2026-12-17", "2027-06-02"]) } });   // moved, but planPace says nothing is owed
  const p = e.gvEndInfo("lincoln", "phonics");
  ok("no lessons to make up → the plain line as before (the same subjects are amber as before this change)", p.text === "ends Jun 2" && p.color === "var(--muted)", p);
}
{
  const e = mkEnv({ pace: { "lincoln|phonics": { behind: 1, ahead: 0 } }, columns: { "lincoln|phonics": col(["2026-12-17", "2027-05-11"]) } });   // the live end is EARLIER than the saved one
  ok("an end that did not move later never says 'was'", e.gvEndInfo("lincoln", "phonics").text === "ends May 11 · 1 to make up", e.gvEndInfo("lincoln", "phonics"));
}

console.log("2. KIDS TODAY — the chip says where each subject now ends");
{
  const e = mkEnv({ columns: { "lincoln|phonics": col(["2026-12-17", "2027-06-02"]), "lincoln|math": col(["2026-12-17", "2027-05-30"]), "lincoln|latin": col(["2026-12-17", "2027-03-10"]) } });
  const one = e.mvKidChip("lincoln", { subjects: 4, behindN: 1, behindSubs: ["Phonics"] });
  ok("one subject → 'Phonics now ends Jun 2'", />Phonics now ends Jun 2</.test(one), one);
  ok("amber on cream — the red chip is gone", /background:#fef3c7;color:#b45309/.test(one) && !/ef4444/.test(one), one);
  const two = e.mvKidChip("lincoln", { subjects: 4, behindN: 2, behindSubs: ["Phonics", "Math"] });
  ok("two subjects, each with its date", />Phonics now ends Jun 2 · Math now ends May 30</.test(two), two);
  const three = e.mvKidChip("lincoln", { subjects: 4, behindN: 3, behindSubs: ["Phonics", "Math", "latin"] });
  ok("three → the first two, then '+1 more'", />Phonics now ends Jun 2 · Math now ends May 30 · \+1 more</.test(three), three);
  ok("a subject with no label of its own is found by its key", />latin now ends Mar 10</.test(e.mvKidChip("lincoln", { behindN: 1, behindSubs: ["latin"] })));
  const art = e.mvKidChip("lincoln", { behindN: 1, behindSubs: ["Art"] });
  ok("an end date that cannot be read, or is already past → 'Art to catch up' (never a stale date)", />Art to catch up</.test(art), art);
  ok("a subject the Grid does not know → 'to catch up'", />Spanish to catch up</.test(e.mvKidChip("lincoln", { behindN: 1, behindSubs: ["Spanish"] })));
  ok("a count with no names → '2 to catch up'", />2 to catch up</.test(e.mvKidChip("lincoln", { behindN: 2, behindSubs: [] })));
  ok("nothing to say → no chip", e.mvKidChip("lincoln", { behindN: 0, behindSubs: [] }) === "" && e.mvKidChip("lincoln", null) === "");
  ok("the word 'behind' is in no chip", [one, two, three, art].every(h => !/behind/i.test(h)));
  ok("a subject name is escaped", e.mvKidChip("lincoln", { behindN: 1, behindSubs: ["<b>x"] }).indexOf("&lt;b&gt;x to catch up") > 0);
  e.gvEndInfo = () => { throw new Error("boom"); };
  ok("a projection that throws → still a calm chip", />Phonics to catch up</.test(e.mvKidChip("lincoln", { behindN: 1, behindSubs: ["Phonics"] })));
}

console.log("3. THE CODE — words only");
{
  const code = mv.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
  ok("the block writes nothing and asks nothing", !/\bdb\b|\.set\(|\.update\(|\.remove\(|ref\(|confirm\(|alert\(|prompt\(/.test(code));
  ok("Kids today draws its chip through mvKidChip", /if\(ps\.behindN>0\) chip=\(typeof mvKidChip==="function"\)\?mvKidChip\(kid,ps\):'';/.test(src));
  ok("the red 'N behind' chip is gone from the page", !/ps\.behindN\+' behind'/.test(src));
  ok("the Grid line no longer builds '· N behind'", !/behind\+" behind"/.test(src));
  ok("paceKidStatus and planPace are not touched (counts as before)", /return \{subjects:keys\.length,aheadN,onN,behindN,behindSubs\};/.test(src));
  ok("no 🔀 in index.html", src.indexOf("\u{1F500}") < 0);
  const CHAIN = require(path.join(__dirname, "test_fixtures", "control_chain.js"));
  ok("its fixture is in the control chain and takes the feature out whole", CHAIN.files().indexOf("moved_to_out.js") >= 0 && !/MOVEDTO|mvKidChip/.test(require("./test_fixtures/moved_to_out.js").out(src)));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

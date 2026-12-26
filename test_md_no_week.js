/*
 * 🏡 MDNOWEEK — Mom's Day does not say "Week 3" to a family that has no week (her go 2026-12-25; row 2 of the walk as a
 * brand-new 3rd and 4th grade family). Runs the REAL mdBannerDateLine and the REAL block on stubs.
 *   run: node test_md_no_week.js
 */
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
const a = SRC.indexOf("// MDNOWEEK_START"), b = SRC.indexOf("// MDNOWEEK_END");
const BLK = SRC.slice(a, b), CODE = BLK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
function fnIn(name) { const i = SRC.indexOf("function " + name + "("); let d = 0; for (let k = SRC.indexOf("{", i); k < SRC.length; k++) { if (SRC[k] === "{") d++; else if (SRC[k] === "}" && --d === 0) return SRC.slice(i, k + 1); } }
function line(o) {
  o = o || {};
  const env = { gwParseDate: iso => new Date(iso + "T12:00:00"), _todayStr: () => "2027-01-04", currWeekNum: () => (o.wn === undefined ? 3 : o.wn), scheduleBreakToday: () => o.brk || null,
    esc: s => String(s == null ? "" : s), HA_HOUSEHOLD: !!o.house, _maxPlanWeek: () => (o.plan === undefined ? 0 : o.plan), _activeWeekEmpty: () => o.built !== true };
  if (o.noFns) { delete env._maxPlanWeek; delete env._activeWeekEmpty; }
  const keys = Object.keys(env);
  return (new Function(...keys, fnIn("mdBannerDateLine") + "\n" + (o.without ? "" : BLK) + "\nreturn mdBannerDateLine();"))(...keys.map(k => env[k]));
}
ok("the block is marked once, right after MDBANNER_END", a > 0 && b > a && SRC.split("// MDNOWEEK_START").length === 2 && SRC.indexOf("// MDBANNER_END\n// MDNOWEEK_START") > 0);
ok("it cites her go and the date", /2026-12-25/.test(BLK) && /brand new\s*(\/\/ )?families scores up/.test(BLK.replace(/\n/g, " ")));
ok("display only: no db, no storage, no write in its code", !/db\.|HA_LS|localStorage|\.set\(|\.update\(/.test(CODE));
ok("before: a family with no week read Week 3", line({ without: true }) === "Monday, January 4 · Week 3");
ok("now: no plan week and nothing built → the day alone", line() === "Monday, January 4", line());
ok("a plan week exists → as before", line({ plan: 1, wn: 1 }) === "Monday, January 4 · Week 1" && line({ plan: 1, wn: 1 }) === line({ plan: 1, wn: 1, without: true }));
ok("a week is built on this device → as before", line({ built: true }) === line({ built: true, without: true }) && / · Week 3$/.test(line({ built: true })));
ok("a family that is going (plan 30 weeks, week 17 built) → byte for byte as before", line({ plan: 30, built: true, wn: 17 }) === "Monday, January 4 · Week 17");
ok("a break's name stays", line({ brk: { name: "Winter Break" } }) === "Monday, January 4 · Winter Break — no school");
ok("a household app → as before (it never had a week number)", line({ house: true }) === line({ house: true, without: true }));
ok("the plan helpers missing → as before", line({ noFns: true }) === "Monday, January 4 · Week 3");
const FX = require("./test_fixtures/md_no_week_out.js"), OUT = FX.out(SRC);
ok("the fixture takes it out whole and is in the control chain", !/MDNOWEEK|mdnw[A-Z]/.test(OUT) && OUT.length === SRC.length - (BLK.length + "// MDNOWEEK_END\n".length) && FX.out(OUT) === OUT && require("./test_fixtures/control_chain.js").files().indexOf("md_no_week_out.js") >= 0);
ok("no 🔀 in index.html", SRC.indexOf("\u{1F500}") < 0);
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

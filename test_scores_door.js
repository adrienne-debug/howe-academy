/*
 * Node tests — SCORESDOOR: a score is added by hand or deleted only on Mom's Day (2026-12-29, the same door as CARDSDOOR).
 * Runs opening, saving and deleting on the regular Mastery page and on Mom's Day's, and counts what would be written.
 *   run:  node test_scores_door.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
function slice(name) { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name);
  let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } }
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
const CODE = ["mdFrameOn", "mastCardEditOk", "mastOpenManualScore", "mastSaveManualScore", "mastDeleteScore"].map(slice).join("\n");
function world(mom, tab, frame) {
  const w = [], ref = p => ({ set: v => w.push(["set", p, v]), remove: () => w.push(["remove", p]) });
  const c = { tab, mdFrameTab: frame, momHere: () => mom, masteryKid: "taylor", confirm: () => true, alert() {}, db: { ref }, HA_LS: { setItem() {} }, _mastRe() {},
    mastSchoolDayNum: () => 7, mastPrintLogAppend: (d, n) => w.push(["log", d, n]), mastManualScore: false, mastManualDate: "2026-12-01", mastManualC: 4, mastManualM: 1, mastManualT: 0, mastManualS: 0,
    masteryData: { printLog: [{ date: "2026-12-01", num: 7 }], history: { taylor: { "20261202": { date: "2026-12-02", scored: 5, correct: 5 } } } } };
  vm.createContext(c); vm.runInContext(CODE, c);
  return { c, w, run: s => vm.runInContext(s, c) };
}
for (const [where, a] of [["a kid on the regular Mastery page", [false, "mastery", null]], ["Mom on, page not in Mom's Day's frame", [true, "mastery", null]], ["framed page, Mom just switched off", [false, "mastery", "mastery"]]]) {
  const t = world(...a), was = JSON.stringify(t.c.masteryData);
  t.run("mastOpenManualScore()"); ok(where + ": the Add Past Score form does not open", t.c.mastManualScore === false);
  t.run("mastSaveManualScore(); mastDeleteScore('20261202')");
  ok(where + ": neither saving nor deleting changes or writes anything", !t.w.length && JSON.stringify(t.c.masteryData) === was, t.w);
}
let t = world(true, "mastery", "mastery"); t.run("mastOpenManualScore()"); ok("inside Mom's Day the form opens", t.c.mastManualScore === true);
t = world(true, "mastery", "mastery"); t.run("mastSaveManualScore()");
ok("inside Mom's Day a score saves, one write to that kid's date", t.w.length === 1 && t.w[0][1] === "mastery/history/taylor/20261201" && t.w[0][2].pct === 80, t.w);
t = world(true, "mastery", "mastery"); t.run("mastDeleteScore('20261202')");
ok("inside Mom's Day a score deletes, one remove of that date", t.w.length === 1 && t.w[0].join() === "remove,mastery/history/taylor/20261202", t.w);
ok("the form, the ➕ button and 🗑 are drawn only there", src.includes("if(mastManualScore&&mastCardEditOk()){") && /\} else if\(mastCardEditOk\(\)\)\{ {3}\/\/ SCORESDOOR\n[^\n]*mastOpenManualScore/.test(src) && /if\(!e\.study&&mastCardEditOk\(\)\) h\+='<button[^\n]*mastDeleteScore/.test(src));
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

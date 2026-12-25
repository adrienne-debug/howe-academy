/*
 * Node tests — PINONCE: inside Mom's Day the PIN is never asked a second time (her words 2026-12-25). Slot Machine Points ▸ Edit
 * and Attendance ▸ Edit Records open at once there; outside Mom's Day, or with Mom off, both still show their PIN box.
 *   run:  node test_pin_once.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
function slice(name) { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name);
  let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } }
let pass = 0, fail = 0;
const ok = (n, c) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n); } };
const CODE = cut("// PINONCE_START", "// PINONCE_END") + ["promptPtsPin", "showAttPin"].map(slice).join("\n");
function world(mom, tab, msv) {
  const els = { "pts-pin-wrap": { style: { display: "none" } }, "att-pin-wrap": { style: { display: "none" } } };
  const c = { momHere: () => c.mom, mom, tab, momSchedView: !!msv, ptsEditUnlocked: false, attEditUnlocked: false, draws: 0, els,
    renderAll: () => { c.draws++; }, setTimeout: () => {}, document: { getElementById: id => els[id] || null } };
  vm.createContext(c); vm.runInContext(CODE, c); return c;
}
const DOORS = [["Slot points", "promptPtsPin", "ptsEditUnlocked", "pts-pin-wrap"], ["Attendance", "showAttPin", "attEditUnlocked", "att-pin-wrap"]];
for (const [n, fn, flag, box] of DOORS) {
  for (const [where, tab, msv] of [["Mom's Day", "moms-plan", false], ["Mom's Day ▸ Schedule", "schedule", true]]) {
    const c = world(true, tab, msv); c[fn]();
    ok(n + ": on " + where + " it opens with no PIN box", c.pinOnceOpen(c[flag]) === true && c.els[box].style.display === "none" && c.draws === 1);
    c.tab = "history"; c.momSchedView = false;
    ok(n + ": …and the kids' History tab does not inherit it", c.pinOnceOpen(c[flag]) === false);
    c.tab = tab; c.momSchedView = msv; c.mom = false;
    ok(n + ": …and switching Mom off closes it", c.pinOnceOpen(c[flag]) === false);
  }
  for (const [where, mom, tab] of [["History tab, Mom on", true, "history"], ["the kids' Schedule", true, "schedule"], ["Mom's Day page, Mom off", false, "moms-plan"]]) {
    const c = world(mom, tab); c[fn]();
    ok(n + ": " + where + " still asks", c.pinOnceOpen(c[flag]) === false && c.els[box].style.display !== "none" && c.draws === 0);
  }
  const c = world(true, "history"); c[flag] = true;
  ok(n + ": a typed PIN still opens it anywhere", c.pinOnceOpen(c[flag]) === true);
}
ok("both edit views read the flag through pinOnceOpen", (src.match(/if\(!pinOnceOpen\(ptsEditUnlocked\)\)/g) || []).length === 2 && /const editing=pinOnceOpen\(attEditUnlocked\)/.test(src));
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

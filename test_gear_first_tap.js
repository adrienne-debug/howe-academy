// test_gear_first_tap.js — GEARFIRSTTAP: the ⚙️ gear button opens the panel on the first tap (asked 2026-12-24).
// The real toggleAdmin and the real block are cut from index.html and run against a small stand-in page.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
const IX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;

console.log("(a) the block");
const A = "// GEARFIRSTTAP_START", B = "// GEARFIRSTTAP_END\n";
const a0 = IX.indexOf(A), a1 = IX.indexOf(B, a0);
ok("one GEARFIRSTTAP block", a0 > 0 && a1 > a0 && IX.indexOf(A, a0 + 5) < 0);
const blk = IX.slice(a0, a1 + B.length);
const t0 = IX.indexOf("function toggleAdmin(){"), t1 = IX.indexOf("\n}\n", t0) + 3;
const OLD = IX.slice(t0, t1);
ok("it sits right under toggleAdmin, which is unchanged", t0 > 0 && t1 === a0 && OLD === 'function toggleAdmin(){\n  const p=document.getElementById("admin-panel");\n  p.style.display=p.style.display==="none"?"block":"none";\n  if(p.style.display==="block") dsRenderRow();\n}\n');
ok("dated, with the why", /asked 2026-12-24/.test(blk) && /two taps/.test(blk));
ok("read-only: no Firebase, no storage", !/db\.ref|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS/.test(blk));
ok("no kid or family name in the block", !NAMES.test(blk));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
ok("the panel is still hidden by the style sheet and has no style of its own on the page", /#admin-panel\{display:none;/.test(IX) && IX.indexOf('<div id="admin-panel">') > 0);
ok("the gear button still calls toggleAdmin()", /id="admin-btn"[^>]*onclick="toggleAdmin\(\)"/.test(IX) || /onclick="toggleAdmin\(\)"[^>]*id="admin-btn"/.test(IX));

function page(withBlock, panel) {
  const c = { rows: 0, panel: panel === null ? null : { style: { display: panel || "" } } };
  c.document = { getElementById: (id) => (id === "admin-panel" ? c.panel : null) };
  c.dsRenderRow = () => { c.rows++; };
  vm.createContext(c);
  vm.runInContext(OLD + (withBlock ? blk : ""), c);
  return c;
}
// what a person sees: the style sheet hides the panel until its own style says "block"
const shown = (c) => c.panel.style.display === "block";

console.log("(b) before: the first tap did nothing");
{ const c = page(false); c.toggleAdmin();
  ok("without the block, tap 1 leaves the panel closed", !shown(c) && c.rows === 0);
  c.toggleAdmin(); ok("…and tap 2 opens it", shown(c) && c.rows === 1); }

console.log("(c) now");
{ const c = page(true); c.toggleAdmin();
  ok("tap 1 opens the panel and draws its row once", shown(c) && c.rows === 1);
  c.toggleAdmin(); ok("tap 2 closes it", !shown(c) && c.panel.style.display === "none" && c.rows === 1);
  c.toggleAdmin(); ok("tap 3 opens it again", shown(c) && c.rows === 2);
  c.toggleAdmin(); c.toggleAdmin(); c.toggleAdmin();
  ok("it keeps going open, closed, open", !shown(c) && c.rows === 3); }
{ const c = page(true, "block"); c.toggleAdmin(); ok("a panel something else opened: the tap closes it, as before", !shown(c) && c.rows === 0); }
{ const c = page(true, "none"); c.toggleAdmin(); ok("a panel already closed by a tap: the tap opens it, as before", shown(c) && c.rows === 1); }
{ const b = page(false, "none"), n = page(true, "none"), seqB = [], seqN = [];
  for (let i = 0; i < 6; i++) { b.toggleAdmin(); n.toggleAdmin(); seqB.push(b.panel.style.display); seqN.push(n.panel.style.display); }
  ok("after the first tap the block changes nothing: same six steps as the old toggle", JSON.stringify(seqB) === JSON.stringify(seqN) && b.rows === n.rows); }

console.log("(d) the fixture");
{ const fx = require("./test_fixtures/gear_first_tap_out.js"), o = fx.out(IX);
  ok("the fixture cuts the block and nothing else", o.length === IX.length - blk.length && o.indexOf("GEARFIRSTTAP") < 0 && o.indexOf("gftToggle0") < 0 && fx.out(o) === o);
  ok("it is on the control chain", typeof fx.controlChain === "string" && fx.controlChain.length > 0); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

/*
 * CONTROLCHAIN — test_fixtures/control_chain.js: every newer feature taken out of a tree, for the control tests'
 * stripped-tree check (Andrew 2026-12-15: "fix the shared test file so future PRs stop conflicting with each other").
 * Each feature used to add itself to one long nested line in test_drill_pause.js, so any two open PRs conflicted there once
 * one merged. Now a new feature only writes its own test_fixtures/<name>_out.js with controlChain: "<date>".
 *   1. FROZEN is the 2026-12-15 chain and stays that way (49 fixtures, innermost mp_mom_fact_out, outermost duty_out)
 *   2. every opted-in fixture: a dated controlChain, an out(), not also in FROZEN
 *   3. test_drill_pause.js names no feature fixture of its own — only control_chain.js (the shared line is gone)
 *   4. stripAll on this tree runs, and is a fixed point (a tree with nothing left to take out is returned as it is)
 *   5. order: newest controlChain first — a newer feature that changed an older one's line is taken out before it
 *      (in a scratch copy, two made-up fixtures; the other order could not take the older one out)
 *   run:  node test_control_chain.js
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os");
const FX = path.join(__dirname, "test_fixtures");
const C = require(path.join(FX, "control_chain.js"));
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } }

console.log("1. FROZEN");
ok("49 fixtures, no repeats — frozen: a new feature opts in from its own file instead", C.FROZEN.length === 49 && new Set(C.FROZEN).size === 49, C.FROZEN.length);
ok("innermost mp_mom_fact_out.js, outermost duty_out.js (as test_drill_pause.js nested them 2026-12-15)", C.FROZEN[0] === "mp_mom_fact_out.js" && C.FROZEN[48] === "duty_out.js");
const missing = C.FROZEN.filter(f => { try { return typeof require(path.join(FX, f)).out !== "function"; } catch (e) { return true; } });
ok("each one is there and has out()", missing.length === 0, missing);

console.log("2. the opted-in fixtures");
const opted = C.optedIn();
const bad = opted.filter(x => !/^\d{4}-\d{2}-\d{2}[a-z]?$/.test(x.m.controlChain) || C.FROZEN.indexOf(x.f) >= 0);
ok("each has controlChain \"YYYY-MM-DD\" (a letter after it to break a same-day tie) and is not also frozen (" + opted.length + " now)", bad.length === 0, bad.map(x => x.f + "=" + x.m.controlChain));
const flaggedFrozen = C.FROZEN.filter(f => require(path.join(FX, f)).controlChain !== undefined);
ok("no frozen fixture carries controlChain", flaggedFrozen.length === 0, flaggedFrozen);

console.log("3. the shared line is gone");
const DP = fs.readFileSync(path.join(__dirname, "test_drill_pause.js"), "utf8");
const named = (DP.match(/[a-z0-9_]+_out\.js/g) || []);
ok("test_drill_pause.js requires no *_out.js fixture of its own — only control_chain.js", named.length === 0 && /control_chain\.js/.test(DP) && /CHAIN\.stripAll\(src\)/.test(DP) && /CHAIN\.stripAll\(BASE\)/.test(DP), named);

console.log("4. on this tree");
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let S1 = null, err = null; try { S1 = C.stripAll(IDX); } catch (e) { err = e.message; }
ok("stripAll(index.html) runs", S1 !== null, err);
if (S1 !== null) ok("a fixed point: stripAll(stripAll(s)) === stripAll(s)", C.stripAll(S1) === S1);

console.log("5. order, in a scratch copy");
{
  const T = fs.mkdtempSync(path.join(os.tmpdir(), "ctlchain-"));
  fs.copyFileSync(path.join(FX, "control_chain.js"), path.join(T, "control_chain.js"));
  // OLDF: "a();" → "a();b();"  ·  NEWF (later) changed the same line: "a();b();" → "a();b();c();"
  const fx = (marker, pairs, key) => '"use strict";\nconst I=' + JSON.stringify(pairs) + ';\nfunction out(s){ if(s.indexOf(' + JSON.stringify(marker) + ')<0) return s; I.forEach(p=>{ const a=s.indexOf(p[0]); if(a<0||s.indexOf(p[0],a+1)>=0) throw new Error("not once "+p[0]); s=s.slice(0,a)+p[1]+s.slice(a+p[0].length); }); return s; }\nmodule.exports={out,controlChain:' + JSON.stringify(key) + '};\n';
  fs.writeFileSync(path.join(T, "aa_old_out.js"), fx("/*OLDF*/", [["x(); a();b(); /*OLDF*/\n", "x(); a();\n"]], "2030-01-01"));
  fs.writeFileSync(path.join(T, "zz_new_out.js"), fx("/*NEWF*/", [["a();b();c(); /*OLDF*/ /*NEWF*/\n", "a();b(); /*OLDF*/\n"]], "2030-01-02"));
  // copied control_chain.js holds FROZEN names that aren't in the scratch dir; take only stripNew from it
  const T2 = require(path.join(T, "control_chain.js"));
  const tree = "top\nx(); a();b();c(); /*OLDF*/ /*NEWF*/\nend\n";
  let got = null, e2 = null; try { got = T2.stripNew(tree); } catch (e) { e2 = e.message; }
  ok("newest first: zz_new_out (2030-01-02) out before aa_old_out (2030-01-01) — file names don't decide", JSON.stringify(T2.optedIn().map(x => x.f)) === '["zz_new_out.js","aa_old_out.js"]' && got === "top\nx(); a();\nend\n", got || e2);
  ok("a tree without either: returned as it is", T2.stripNew("top\nx(); a();\nend\n") === "top\nx(); a();\nend\n");
  fs.rmSync(T, { recursive: true, force: true });
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

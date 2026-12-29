// 🖨 The Safari print fit in every notebook really switches on (2026-12-29). The small script that asks "is this Safari?" lost a backslash
// inside its quoted string, so it was a spelling mistake the browser threw away: no notebook ever got its fit, and pages printed from
// 👁 Look first in Safari ran over onto the next sheet.
//   1. every small script in every kind of notebook, and its parent guide, is code a browser can read
//   2. the fit switches on for Safari on a Mac, iPhone and iPad, and for the app opened from the Home Screen; for nobody else
//   3. one letter page to a sheet: the print rules it switches on
//   run: node test_safari_print.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
global.window = {};
(0, eval)(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const NB = global.window.HoweNotebooks;
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const dates = { monday: "October 5, 2026", tuesday: "October 6, 2026", wednesday: "October 7, 2026", thursday: "October 8, 2026", friday: "October 9, 2026" };
const ctx = { weekNum: "week26", weekDates: "Oct 5–9, 2026", weekData: { dates, tasks: [] }, masteryItems: [], extraPages: {} };
const scripts = (h) => [...String(h || "").matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
const reads = (s) => { try { new vm.Script(s); return true; } catch (e) { return false; } };

console.log("1. every small script can be read");
const kinds = Object.keys(NB.GENERATORS), docs = {};
kinds.forEach((k) => { try { docs[k] = NB.generate(k, Object.assign({}, ctx)); } catch (e) { docs[k] = null; } });
const built = kinds.filter((k) => docs[k] && docs[k].student);
ok("the built-in notebooks were built (" + built.join(", ") + ")", ["lucy", "julian", "ellis", "lincoln"].every((k) => built.indexOf(k) >= 0), kinds);
const bad = []; built.forEach((k) => ["student", "parent"].forEach((w) => scripts(docs[k][w]).forEach((s, i) => { if (!reads(s)) bad.push(k + " " + w + " " + i + ": " + s.slice(0, 80)); })));
ok("no notebook or parent guide carries a script the browser would throw away", bad.length === 0, bad);

console.log("2. who gets the fit");
const S = scripts(docs.lucy.student).filter((s) => s.indexOf("ha-safari") >= 0);
ok("one such script in the notebook, one in the guide", S.length === 1 && scripts(docs.lucy.parent).filter((s) => s.indexOf("ha-safari") >= 0).length === 1);
const on = (ua) => { const c = []; vm.runInNewContext(S[0], { navigator: { userAgent: ua }, document: { documentElement: { classList: { add: (x) => c.push(x) } } } }); return c.join() === "ha-safari"; };
const W = " AppleWebKit/605.1.15 (KHTML, like Gecko) ", C = " AppleWebKit/537.36 (KHTML, like Gecko) ";
ok("Safari on a Mac", on("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" + W + "Version/18.6 Safari/605.1.15"));
ok("Safari on an iPhone", on("Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X)" + W + "Version/18.6 Mobile/15E148 Safari/604.1"));
ok("the app opened from an iPad's Home Screen (its name leaves out Safari)", on("Mozilla/5.0 (iPad; CPU OS 18_6 like Mac OS X)" + W + "Mobile/15E148"));
ok("not Chrome, Edge, Opera, an Android tablet or Firefox: they print as before", !on("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" + C + "Chrome/143.0.0.0 Safari/537.36") && !on("Mozilla/5.0 (Windows NT 10.0; Win64; x64)" + C + "Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0") && !on("Mozilla/5.0 (Windows NT 10.0)" + C + "Chrome/143.0.0.0 Safari/537.36 OPR/120.0.0.0") && !on("Mozilla/5.0 (Linux; Android 15; Tab)" + C + "Version/4.0 Safari/537.36") && !on("Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:140.0) Gecko/20100101 Firefox/140.0"));

console.log("3. one page to a sheet");
const css = (/<style id="ha-safari-print">([\s\S]*?)<\/style>/.exec(docs.lucy.student) || [])[1] || "";
ok("only while printing, only with the switch on: smaller, one sheet each, never split, no blank sheet at the end", /^@media print\{/.test(css) && /html\.ha-safari \.page\{zoom:0\.92;/.test(css) && /break-after:page/.test(css) && /break-inside:avoid/.test(css) && /\.page:last-of-type\{break-after:auto/.test(css) && !/(^|\})\s*\.page\{/.test(css.replace("@media print{", "")));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

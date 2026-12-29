/*
 * 🖨 WVFIRSTPRINT — the set-up's last page, walked as a new mom 2026-12-28.
 *   1. set up before the first week: a print button for each child with a notebook, for THAT week (it printed this calendar week, undated)
 *   2. once the week is here, or with no week: the page is as it was
 *   3. a mom who picked two parts is taken to the second one, not told to wait three weeks
 *   run: node test_setup_first_print.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), SRC = rd("index.html"), SET = rd("setup.js");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const line = (s, n) => { const m = s.match(new RegExp("^function " + n + "\\(.*$", "m")); if (!m) throw new Error("no " + n); return m[0]; };
const BLK = SET.slice(SET.indexOf("// WVFIRSTPRINT_START"), SET.indexOf("// WVFIRSTPRINT_END"));
const AHEAD = SRC.slice(SRC.indexOf("function hrAhead(S)"), SRC.indexOf("function hrAddress()"));
const W = o => { const c = { Promise, console, Date, JSON, Math, Object, String, isNaN, parseInt, _todayStr: () => o.today, currData: { plainWeeks: o.start ? { on: true, start: o.start, days: ["mon", "tue", "wed", "thu", "fri"] } : null }, printed: [], momHere: () => o.mom !== false, wvKids: () => ["nora", "eli"], nbowHas: k => k !== o.none, esc: s => String(s), cap: k => k[0].toUpperCase() + k.slice(1),
    PW_DEF: ["mon", "tue", "wed", "thu", "fri"], PW_DAYS: ["mon", "tue", "wed", "thu", "fri", "sat"], wvDraw() { c.drawn = (c.drawn || 0) + 1; } };
  vm.createContext(c); vm.runInContext("let nbWeekOverride=null,_wv={}; function haNbPdf(k,w){ printed.push([k,w,JSON.stringify(nbWeekOverride)]); return " + (o.bad ? "Promise.reject(1)" : "Promise.resolve()") + "; }\n" +
    ["pwDate", "pwIso", "pwMonday", "pwAddDays", "pwNice", "hrDate"].map(n => line(SRC, n)).join("\n") + "\n" + AHEAD + "\n" + ["wvBox", "wvT", "wvP", "wvBtn"].map(n => "function " + n + "(){ return [].slice.call(arguments,0,2).join('|')+';'; }").join("\n") + "\n" + BLK, c); return c; };
const E = (c, s) => vm.runInContext(s, c);
(async () => {
  console.log("1. before the first week");
  let c = W({ today: "2026-12-29", start: "2027-01-04" }), h = E(c, "wvFirstPrintHtml()");
  ok("a button for each child", /wvPrintFirst\(0\)\|Nora/.test(h) && /wvPrintFirst\(1\)\|Eli/.test(h), h); ok("it says which week", /Monday, January 4/.test(h), h);
  ok("one tap makes that week", E(c, "wvPrintFirst(0)") === true); let p = c.printed[0]; ok("week 1, with its own dates", p && p[0] === "nora" && p[1] === "student" && JSON.parse(p[2]).wk === "week1" && JSON.parse(p[2]).dates.monday === "January 4" && JSON.parse(p[2]).dates.friday === "January 8", p);
  await new Promise(r => setTimeout(r, 5)); ok("the Notebooks page is back on its own week", E(c, "nbWeekOverride") === null); ok("and the button is ticked", /✓ Nora/.test(E(c, "wvFirstPrintHtml()")) && c.drawn === 1);
  c = W({ today: "2026-12-29", start: "2027-01-04", bad: true }); E(c, "wvPrintFirst(1)"); await new Promise(r => setTimeout(r, 5)); ok("a PDF that failed is not ticked, and the week is put back", !/✓/.test(E(c, "wvFirstPrintHtml()")) && E(c, "nbWeekOverride") === null);
  ok("a child with no notebook has no button", !/Eli/.test(E(W({ today: "2026-12-29", start: "2027-01-04", none: "eli" }), "wvFirstPrintHtml()")));
  ok("the Sunday before: the app is on that week already, so the old link does it", E(W({ today: "2027-01-03", start: "2027-01-04" }), "wvFirstPrintHtml()") === ""); ok("not Mom: nothing", E(W({ today: "2026-12-29", start: "2027-01-04", mom: false }), "wvPrintFirst(0)") === false);
  console.log("2. as it was");
  ok("the week is here", E(W({ today: "2027-01-04", start: "2027-01-04" }), "wvFirstPrintHtml()+wvAheadIso()") === ""); ok("a family long going", E(W({ today: "2027-03-02", start: "2027-01-04" }), "wvFirstPrintHtml()") === ""); ok("no school week", E(W({ today: "2026-12-29" }), "wvFirstPrintHtml()") === "");
  ok("then the old link is there", /wvFirstPrintHtml\(\)\|\|wvLink\("wvPrint\(\)"/.test(SET)); ok("nothing here writes", !/db\.|\.set\(|\.update\(/.test(BLK));
  console.log("3. two parts picked");
  ok("the second part is next, and its button starts it", /if\(g\.now\.length&&nx\) return \{[^\n]*wvPart\('"\+nx\+"'\)[^\n]*"Start "/.test(SET)); ok("three weeks is only for the part after those", /g\.now\.length\?svyLabel\("Next: "[^\n]*:svyLabel\("That is enough to start\."\)/.test(SET));
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();

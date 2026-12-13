// NBNEWYEAR (audit bug 6, 2026-12-11): the notebook week that crosses New Year printed "December 28 – January 1, 2026",
// and the same week printed in January would have said 2027 — the header's year came from today's clock. Each end of
// the week now takes the year nearest today, and a Dec → Jan week names both years. Run: node test_nb_new_year.js
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("  FAIL - " + m); } };
const src = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const w = {}; (new Function("window", "document", src))(w, {});
const H = w.HoweNotebooks, R = H.weekDatesRange;

console.log("NBNEWYEAR block");
ok(src.indexOf("// NBNEWYEAR_START") > 0 && src.indexOf("// NBNEWYEAR_END") > src.indexOf("// NBNEWYEAR_START"), "marked block present");
ok(typeof H.nbYearNear === "function", "nbYearNear exported");

const ny = { monday: "December 28", tuesday: "December 29", wednesday: "December 30", thursday: "December 31", friday: "January 1" };
const nyWant = "December 28, 2026 – January 1, 2027";
console.log("the New Year week, printed before and after New Year");
ok(R(ny, "", new Date(2026, 11, 12)) === nyWant, "printed Dec 12 → " + nyWant + " (got " + R(ny, "", new Date(2026, 11, 12)) + ")");
ok(R(ny, "", new Date(2026, 11, 31, 20)) === nyWant, "printed New Year's Eve → same");
ok(R(ny, "", new Date(2027, 0, 1, 9)) === nyWant, "printed Jan 1 → same (got " + R(ny, "", new Date(2027, 0, 1, 9)) + ")");
ok(R(ny, "", new Date(2027, 0, 20)) === nyWant, "reprinted Jan 20 → same, never 2027 – 2028");
ok(R(ny, 2026) === nyWant, "a caller's year is the week's first-day year");
ok(R({ monday: "Dec 28", friday: "Jan 1" }, "", new Date(2026, 11, 12)) === "Dec 28, 2026 – Jan 1, 2027", "short month names");
const tue = { tuesday: "December 29", wednesday: "December 30", thursday: "December 31", friday: "January 1", monday: "January 4" };
ok(R(tue, "", new Date(2026, 11, 20)) === "December 29, 2026 – January 4, 2027", "a Tuesday-start week across New Year (got " + R(tue, "", new Date(2026, 11, 20)) + ")");
const jan = { monday: "January 4", tuesday: "January 5", wednesday: "January 6", thursday: "January 7", friday: "January 8" };
ok(R(jan, "", new Date(2026, 11, 30)) === "January 4–8, 2027", "next January's week printed in late December → 2027 (got " + R(jan, "", new Date(2026, 11, 30)) + ")");
const dec = { monday: "December 21", tuesday: "December 22", wednesday: "December 23", thursday: "December 24", friday: "December 25" };
ok(R(dec, "", new Date(2027, 0, 3)) === "December 21–25, 2026", "last December's week reprinted in January → 2026");

console.log("ordinary weeks are unchanged");
ok(R({ monday: "October 5", friday: "October 9" }, 2026) === "October 5–9, 2026", "same month");
ok(R({ monday: "June 29", friday: "July 3" }, 2026) === "June 29 – July 3, 2026", "across a month end: one year at the end");
ok(R({ monday: "October 5", friday: "October 9" }, "", new Date(2026, 9, 1)) === "October 5–9, 2026", "no year given → this year");
ok(R({}) === "" && R(null) === "", "no dates → empty");

console.log("the app no longer hands the clock's year to the header");
const ctxFn = html.slice(html.indexOf("function haNbContext(kid){"), html.indexOf("function haNbContext(kid){") + 4000);
ok(/weekDatesRange\(dates\)/.test(ctxFn) && !/const year=new Date\(\)\.getFullYear\(\);\s*const weekDates/.test(ctxFn), "haNbContext calls weekDatesRange(dates) with no clock year");

console.log("a whole notebook for the New Year week");
const realDate = Date;
global.Date = class extends realDate { constructor(...a) { if (a.length) super(...a); else super(2026, 11, 20, 10); } static now() { return new realDate(2026, 11, 20, 10).getTime(); } };
try {
  const wd = R(ny);
  ok(wd === nyWant, "the app's call on Dec 20 → " + nyWant + " (got " + wd + ")");
  ["lucy", "julian", "ellis", "lincoln"].forEach(kid => {
    let out = null; try { out = H.generate(kid, { weekData: { dates: ny, tasks: [] }, weekNum: 17, weekDates: wd }); } catch (e) { console.log("    (" + kid + ": " + e.message + ")"); }
    const st = (out && out.student) || "";
    ok(st.indexOf("January 1, 2027") > 0 || st.indexOf("2026 – January") > 0, kid + ": the header names the new year");
    ok(st.indexOf("January 1, 2026") < 0, kid + ": never 'January 1, 2026'");
  });
} finally { global.Date = realDate; }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

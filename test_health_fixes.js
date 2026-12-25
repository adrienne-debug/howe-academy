/*
 * ❤️ Health fixes ("fix those things all go" 2026-12-24), run on the real code out of index.html:
 *   BPAVG     the "7-day average" is the last 7 calendar days, on Mom's card and Dad's (it took the last 7 days that HAD readings)
 *   PHASENOW  "You're in your … phase" is today's phase, not the last weigh-in's
 * The third fix, a kid's own medicines on their own tablet (MEDKID), is in test_med_remind.js.
 *   run: node test_health_fixes.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x === undefined ? "" : "  (" + JSON.stringify(x).slice(0, 400) + ")")); } };
const cut = (a, b, from) => { const i = src.indexOf(a, from || 0), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("not found: " + a); return src.slice(i, j); };
const code = [cut("/* ═══════ ⚖️ WEEKLY WEIGH-IN (cycle-aware) ═══════ */", "\nfunction mwToast("), cut("function mwBPCat(", "\nfunction mwBPChip("), cut("function mdCardBPDad(){", "\nfunction renderDadsDay(")].join("\n");
function world(o) {
  const RD = Date, now = RD.parse("2026-12-24T17:00:00Z");
  class D extends RD { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } }
  const c = { Date: D, console, wellnessWeighins: o.w || [], wellnessCycle: { anchor: "2026-07-25", len: 28 }, wellnessPeriods: (o.p || []).map(iso => ({ iso })),
    wellnessBP: o.bp || {}, wellnessBPDad: o.dad || {}, wellnessSymptoms: {}, wellnessSymBank: {}, HA_IS_HOWE: true, mwAllSyms: () => [], mwBPChip: () => "", esc: String,
    MW_CSS: "", mwBanner: () => "", mpSubnav: () => "", haDay: () => "Mom's Day", document: { getElementById: () => null } };
  vm.createContext(c); vm.runInContext(code, c); return c;
}
const run = (c, e) => vm.runInContext(e, c);
const R = (sys, dia) => ({ am: { sys, dia } });

// ── the blood pressure average ──
const old = { "2026-11-02": R(180, 100), "2026-11-20": R(180, 100), "2026-12-17": R(180, 100) }, week = { "2026-12-18": R(118, 70), "2026-12-21": R(120, 74), "2026-12-24": R(122, 78) };
const both = Object.assign({}, old, week);
const c1 = world({ bp: both, dad: both });
ok("only today and the 6 days before count (Dec 18 is in, Dec 17 is out)", run(c1, 'mwBPRecent(wellnessBP,"2026-12-24").map(r=>r.sys).join()') === "118,120,122");
ok("a day after today is left out; no readings gives none", run(c1, 'mwBPRecent({"2026-12-25":{am:{sys:1,dia:1}}},"2026-12-24").length+mwBPRecent(null,"2026-12-24").length') === 0);
ok("Mom's card: 7-day average 120/74, from 3 readings", /7-day average: <b[^>]*>120\/74 [^<]*<\/b> · 3 readings/.test(run(c1, 'renderMPWeigh("cards")')));
ok("Dad's card: 7-day average 120/74", /7-day average: <b[^>]*>120\/74</.test(run(c1, "mdCardBPDad()")));
const c2 = world({ bp: old, dad: Object.assign({}, old, { "2026-12-24": R(120, 80) }) });
ok("only old readings: no 7-day average is claimed on either card", !/7-day average: /.test(run(c2, 'renderMPWeigh("cards")') + run(c2, "mdCardBPDad()")));
ok("Dad's card says how many there are in the last 7 days", run(c2, "mdCardBPDad()").indexOf("1 reading in the last 7 days") > 0);

// ── the phase ──
const c3 = world({ p: ["2026-12-05"], w: [{ iso: "2026-12-07", lb: 150 }] });   // weighed on day 3 (menstrual); today is day 20 (luteal)
const pg = run(c3, 'renderMPWeigh("cards")');
ok("the note goes by today: luteal, day 20", pg.indexOf("You're in your luteal phase (day 20)") > 0, pg.slice(pg.indexOf("You're in"), pg.indexOf("You're in") + 80));
ok("the weigh-in's own badge still shows the day it was taken (day 3)", pg.indexOf("Cycle day 3 · Menstrual") > 0);
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

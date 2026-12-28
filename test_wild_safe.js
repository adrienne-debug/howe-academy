// 🏕️ WILDSAFE: the Wilderness & Survival page gives safe advice (Adrienne 2026-12-27, "Start the fixes": a lost child was told
// "stay put & signal, or follow water downhill"). Run: node test_wild_safe.js
//   (a) every week's page, for every notebook that prints it: stay put & signal, and nothing that sends a child after water
//   (b) fire, water and stream crossing say "with a grown-up"; the facts that matter are the official ones
//   (c) nothing else in the app gives the old advice; the skills still turn week by week
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = rd("notebooks.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + JSON.stringify(d).slice(0, 600) : "")); } }
const TYPES = { dee: "lib56", sam: "lib78" };
const w = { haNbTypeOf: (k) => TYPES[k] || "" };
new Function("window", "document", src)(w, undefined);
const NB = w.HoweNotebooks;
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const ctx = (kid, grade, wk) => ({ nbKidName: kid, kidName: kid, grade: grade, weekNum: "week" + wk, weekDates: "Dec 14–18, 2026", weekData: { dates: Object.assign({}, DATES), tasks: [] },
  extraPages: { wilderness: { on: true } }, masteryItems: [], units: [], personal: { name: kid }, ladders: null });
const pageOf = (kid, grade, wk) => { const h = NB.generate(kid, ctx(kid, grade, wk)).student, a = h.indexOf("Skill of the Week"), b = h.indexOf("Something I observed outside today", a); return a < 0 ? "" : h.slice(a, b); };
const WHO = [["lincoln", "6th Grade"], ["dee", "5th Grade"], ["sam", "7th Grade"]];
const BAD = /downhill|follow (the )?(water|stream)|find water|low ground|3 fires/i;

console.log("(a) stay put & signal, every week");
WHO.forEach(([kid, grade]) => {
  const pg = Array.from({ length: 14 }, (_, i) => pageOf(kid, grade, i + 1));
  ok(pg.every((p) => p.length > 500), kid + ": the page prints all 14 weeks", pg.map((p) => p.length));
  ok(pg.every((p) => p.indexOf("stay put & signal until someone finds you") > 0), kid + ": a lost child is told to stay put and signal");
  ok(!pg.some((p) => BAD.test(p)), kid + ": nothing sends a child after water, or has a lost child light a fire", pg.map((p) => (p.match(BAD) || [""])[0]));
  ok(new Set(pg.map((p) => p.split("line-height:1.1")[1])).size === 14, kid + ": 14 different skills, one a week");
});

console.log("(b) with a grown-up, and the official numbers");
{ const i = src.indexOf('"wilderness_skills": ') + 21, S = JSON.parse(src.slice(i, src.indexOf("]], ", i) + 2)), by = (re) => S.filter((x) => re.test(x[0]));
  ok(S.length === 14, "14 skills");
  [/Fire/, /Water/, /Stream/].forEach((re) => ok(by(re).length === 1 && /with a Grown-up/.test(by(re)[0][0]), by(re)[0][0]));
  const t = (re) => by(re)[0][1];
  ok(/drown it, stir it, drown it again/.test(t(/Fire/)) && /grown-up lights it/.test(t(/Fire/)), "fire: a grown-up lights it; drown, stir, drown");
  ok(/boils it one full minute/.test(t(/Water/)) && /three minutes/.test(t(/Water/)) && /6,500 feet/.test(t(/Water/)), "water: one minute, three above 6,500 feet");
  ok(/turn back/.test(t(/Stream/)) && /above your knees/.test(t(/Stream/)), "stream: no fast water, nothing above the knees, turn back");
  ok(/Never eat a wild plant, mushroom, or berry/.test(t(/Taste/)), "wild plants: never eaten");
  ok(/30 minutes/.test(t(/Weather/)), "thunder: inside, and wait 30 minutes");
  ok(t(/First Aid/).indexOf("Press") < t(/First Aid/).indexOf("rinse"), "a cut: stop the bleeding, then rinse, then cover"); }

console.log("(c) nowhere else");
["index.html", "library.js", "play.js", "units.js", "games.js"].forEach((f) => { if (!fs.existsSync(path.join(__dirname, f))) return; ok(!/follow (the )?(water|stream) downhill|find water by heading/i.test(rd(f)), f + " has none of the old advice"); });
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

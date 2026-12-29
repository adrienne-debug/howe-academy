// NBTEENDRESS — the five Clean designs (7th grade and up) each look different on the week's other pages. Run: node test_nb_teen_dress.js
// Adrienne 2026-12-28: "the more color for 7th and 8th … Sounds good." It fails when two designs dress a unit page the same way, when the
// block changes a word or a size, when a box keeps its grey outline, or when a younger look changes at all.
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let ok = 0, bad = 0; const t = (n, c, x) => { if (c) ok++; else { bad++; console.log("FAIL " + n + (x ? " — " + x : "")); } };
const BAND = { g1: "lib12", g2: "lib12", g3: "lib34", g4: "lib34", g5: "lib56", g6: "lib56", g7: "lib78", g8: "lib78" };
const GR = { g1: "1st Grade", g2: "2nd Grade", g3: "3rd Grade", g4: "4th Grade", g5: "5th Grade", g6: "6th Grade", g7: "7th Grade", g8: "8th Grade" };
const load = src => { const w = { HA_FAMILY: { familyName: "Rivera Family" }, haNbTypeOf: k => BAND[k] || "" }; new Function("window", "document", src)(w, undefined); return w.HoweNotebooks; };
const A = SRC.indexOf("  // NBTEENDRESS_START"), E = "  // NBTEENDRESS_END\n", B = SRC.indexOf(E), blk = SRC.slice(A, B);
t("one marked block, dated, in her words", A > 0 && B > A && SRC.split("// NBTEENDRESS_START").length === 2 && /2026-12-28/.test(blk) && /more color for 7th and 8th/.test(blk));
t("the block writes nothing", !/firebase|\.ref\(|\.set\(|\.update\(|localStorage/.test(blk));
const N = load(SRC), OLD = load(SRC.slice(0, A) + SRC.slice(B + E.length));
const UN = require("./test_fixtures/nb_trail_units.js"), DN = ["monday", "tuesday", "wednesday", "thursday", "friday"], dates = {}; DN.forEach((d, i) => dates[d] = "January " + (11 + i) + ", 2027");
const ctx = (k, d) => { const c = { kidName: "Rosie", nbKidName: "Rosie", grade: GR[k], nbGrade: GR[k], weekNum: "week20", weekDates: "January 11–15, 2027", extraPages: {}, units: UN(GR[k]).slice(0, 5), masteryItems: [],
  weekData: { dates, tasks: DN.flatMap(x => ["📖 Read aloud", "📐 Math", "🔬 Science"].map(y => ({ who: k, day: x, title: y, time: "9:00 AM" }))) } }; if (d) c.nbDesign = d; return c; };
const CLEAN = ["planner", "dots", "magazine", "app", "blueprint"];
const text = h => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const pages = h => { const at = [...h.matchAll(/<div class="page(?=[ "])/g)].map(m => m.index); return at.map((a, i) => h.slice(a, at[i + 1] || h.length)); };
const css = h => (/<style id="nb-trail-week">([\s\S]*?)<\/style>/.exec(h) || /(\.trd \.trh\{[\s\S]*?)<\/style>/.exec(h) || ["", ""])[1];
// 1. the five are different from each other on a unit page: the sheet behind it, the title strip, and the boxes
const made = {}; CLEAN.forEach(D => { const h = N.generate("g7", ctx("g7", { design: D, fav: "space" })).student, P = pages(h).filter(x => / trd /.test(x.slice(0, 80)) && /class="trh"/.test(x.slice(0, 4000)));
  const p = P[P.length - 1] || "", sheet = (/^<div[^>]*>\s*(<svg[\s\S]*?<\/svg>)/.exec(p) || ["", ""])[1], strip = (/<svg class="trsv"[\s\S]*?<\/svg>/.exec(p) || [""])[0];
  const rules = (h.match(/\.trd [^{}]*\[class\$='-box'\]:not\(\.trm\)[^{}]*\{[^}]*\}/g) || []).join("");
  made[D] = { h, sheet, strip, rules, n: P.length };
  t(D + ": unit pages wear it", P.length > 5 && sheet.length > 100 && strip.length > 100, P.length + " " + sheet.length + " " + strip.length);
  t(D + ": its boxes have their own rule", rules.length > 50 && /border-color:/.test(rules) && /border-radius:/.test(rules), rules.slice(0, 80));
  t(D + ": a box with no '-box' name takes the color too (Music, Money, Art, Story words kept grey outlines)", /\[style\*='border:2px solid'\]\[style\*='border-radius:1'\]:not\(\.trm\)/.test(rules) && /\[style\*='solid #c9c6d6'\]/.test(rules));
  t(D + ": the Writing and Planning pages' own purple and teal labels take the design's color", /\[style\*='color:#4338ca'\]/.test(h) && /\[style\*='color:#0f766e'\]/.test(h)); });
CLEAN.forEach((a, i) => CLEAN.slice(i + 1).forEach(b => { const x = made[a], y = made[b];
  t(a + " and " + b + ": the sheet behind the page is not the same", x.sheet !== y.sheet);
  t(a + " and " + b + ": the boxes are not the same", x.rules.replace(/\.trd/g, "") !== y.rules.replace(/\.trd/g, "")); }));
t("at least four different title strips among the five", new Set(CLEAN.map(D => made[D].strip.replace(/<g transform[\s\S]*$/, ""))).size >= 4);
// 2. only color, corners and the sheet: no word, and no size, changes
CLEAN.forEach(D => ["g7", "g8"].forEach(k => { const d = { design: D, fav: "music" }, a = N.generate(k, ctx(k, d)), b = OLD.generate(k, ctx(k, d));
  t(k + " " + D + ": it changes the look", a.student !== b.student); t(k + " " + D + ": not one word changes", text(a.student) === text(b.student)); t(k + " " + D + ": the parent guide is the same", a.parent === b.parent);
  const strip = h => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, ""); t(k + " " + D + ": the pages themselves are the same but for the sheet and the strip", strip(a.student) === strip(b.student)); }));
{ const rules = [...blk.matchAll(/"\{([^}]*)\}"/g)].map(m => m[1]).join(";"), props = [...new Set((rules.match(/(?:^|;)\s*([a-z-]+):/g) || []).map(x => x.replace(/[;:\s]/g, "")))];
  t("the block's rules set only color, corners and background", props.length > 0 && props.every(p => /^(color|background|border-color|border-left-color|border-radius)$/.test(p)), props.join());
  t("no line the Print button would drop", !/repeating-/.test(blk)); }
// 3. light to print: no wide dark block, and the tints are pale
{ const inkOf = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), M = Math.max(...v); return M ? 100 * (1 - M / 255 + (3 * M - v[0] - v[1] - v[2]) / M) : 100; };
  CLEAN.forEach(D => { const big = [...made[D].sheet.matchAll(/<rect(?=[^>]*\bwidth="(\d+)")(?=[^>]*\bheight="(\d+)")[^>]*\bfill="(#[0-9a-f]{6})"/g)].filter(m => +m[1] * +m[2] > 100000 && inkOf(m[3]) > 12);
    t(D + ": no big dark block on the sheet", !big.length, big.map(m => m[0].slice(0, 60)).join()); const bg = [...made[D].rules.matchAll(/background:(#[0-9a-f]{6})/g)].map(m => m[1]); t(D + ": a tinted box is pale", bg.every(c => inkOf(c) < 20), bg.join()); }); }
// 4. nobody else changes: the younger looks, a notebook with no design, Deep color still there
Object.keys(GR).forEach(k => { const n = +k.slice(1); t(k + ": with no design nothing changes", N.generate(k, ctx(k)).student === OLD.generate(k, ctx(k)).student);
  if (n < 7) ["trail", n < 3 ? "storybook" : "comic", "journal"].forEach(D => { const d = { design: D, fav: "horses" }; t(k + " " + D + ": the younger looks are untouched", N.generate(k, ctx(k, d)).student === OLD.generate(k, ctx(k, d)).student); }); });
t("a 7th grader who takes the Cool look is untouched", N.generate("g7", ctx("g7", { design: "comic", fav: "space", look: "big" })).student === OLD.generate("g7", ctx("g7", { design: "comic", fav: "space", look: "big" })).student);
["app", "blueprint"].forEach(D => t(D + ": Deep color is still a different notebook", N.generate("g7", ctx("g7", { design: D, fav: "space", full: true })).student !== made[D].h.replace(/music|space/g, "space") && N.generate("g7", ctx("g7", { design: D, fav: "space", full: true })).student !== N.generate("g7", ctx("g7", { design: D, fav: "space" })).student));
console.log(ok + " passed, " + bad + " failed"); process.exit(bad ? 1 : 0);

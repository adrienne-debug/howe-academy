// 📅 NBDAYYEAR — each day's page prints that day's own year (2026-12-27). Run: node test_nb_day_year.js
//   (a) one block; no year is typed into a page header  (b) every notebook, four weeks (two of them cross New Year, one is a
//   later year): every "Month day, year" and every "Year ####" on the child's pages is right  (c) nothing else changes
"use strict";
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
const ok = (c, n, d) => { if (c) { pass++; console.log("  ✓ " + n); } else { fail++; console.log("  ✗ " + n + (d === undefined ? "" : "  → " + JSON.stringify(d).slice(0, 500))); } };
const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const load = (src) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; new Function("window", "document", src)(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), KIDS = Object.keys(NB.GENERATORS).concat(Object.keys(TYPES), "kid9");
const M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], DN = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const week = (y, m, d) => { const dates = {}, year = {}; DN.forEach((x, i) => { const t = new Date(y, m, d + i), s = M[t.getMonth()] + " " + t.getDate(); dates[x] = s; year[s] = String(t.getFullYear()); }); return { dates, year }; };
const ctx = (k, w, y) => ({ kidName: "Rosie", nbKidName: "Rosie", weekNum: "week18", weekDates: NB.weekDatesRange(w.dates, y), weekData: { dates: w.dates, tasks: DN.map((x) => ({ who: k, day: x, title: "📖 Reading", time: "8:00 AM" })) }, extraPages: {}, units: [], masteryItems: [], letterSounds: {} });
const text = (h) => String(h).replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ").replace(/#/g, "").replace(/\s+/g, " ").replace(/ ,/g, ",");

console.log("(a) the block");
ok(SRC.split("// NBDAYYEAR_START").length === 2 && SRC.split("// NBDAYYEAR_END").length === 2, "one NBDAYYEAR block");
ok(!/"Year",\s*"20\d\d"/.test(SRC), "no year is typed into a page header");

console.log("(b) every notebook, four weeks");
[[2026, 11, 28], [2027, 0, 4], [2027, 11, 27], [2028, 7, 7]].forEach((W) => { const w = week(W[0], W[1], W[2]), bad = []; let seen = 0;
  KIDS.forEach((k) => { const t = text(NB.generate(k, ctx(k, w, W[0])).student);
    for (const m of t.matchAll(new RegExp("(" + Object.keys(w.year).sort((a, b) => b.length - a.length).join("|") + ")(?:, | [›»] Year | Year )(20\\d\\d)", "g"))) { seen++; if (w.year[m[1]] !== m[2]) bad.push(k + ": " + m[0]); } });
  ok(seen >= 15 && !bad.length, "the week of " + (W[1] + 1) + "/" + W[2] + "/" + W[0] + ": " + seen + " dates, every year right", bad.length ? bad : seen); });

console.log("(c) nothing else changes");
{ const OLD = load(SRC.replace("nbDayYear(dateStr), lvG", '"2026", lvG').replace('dateStr + ", " + nbDayYear(dateStr)', 'dateStr + ", " + year')), w = week(2026, 10, 16);
  ok(KIDS.every((k) => JSON.stringify(NB.generate(k, ctx(k, w, 2026))) === JSON.stringify(OLD.generate(k, ctx(k, w, 2026)))), "a week inside 2026: every notebook byte for byte as before"); }
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

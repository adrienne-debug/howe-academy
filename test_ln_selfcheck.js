// ☑ LNSELFCHECK — the 6th-grade notebook's Skill self-check lists every subject of the day, and of the week (Adrienne 2026-12-28).
// Runs the REAL notebooks.js against a baseline = this tree with the block taken out. Run: node test_ln_selfcheck.js
const fs = require("fs"), src = fs.readFileSync(__dirname + "/notebooks.js", "utf8"), OLD = require("./test_fixtures/ln_selfcheck_out.js").nb(src);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const load = (s) => { const w = { haNbTypeOf: (k) => ({ cy: "lib34", dee: "lib56" })[k] || "" }; new Function("window", "document", s)(w, undefined); return w.HoweNotebooks; };
const NB = load(src), NB0 = load(OLD);
ok("one block, and the notebook loads with it and without it", src.split("// LNSELFCHECK_START").length === 2 && !!NB && !!NB0 && OLD.length < src.length);
const blk = src.slice(src.indexOf("// LNSELFCHECK_START"), src.indexOf("// LNSELFCHECK_END")), code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok("reads only: no database word, no family name, no 🔀", !/\bdb\b|firebase|\.ref\(|\.set\(|\.update\(/i.test(code) && !/adrienne|andrew|lincoln|ellis|lucy|julian|howe/i.test(code) && blk.indexOf("\u{1F500}") < 0);

const D = { monday: "January 11", tuesday: "January 12", wednesday: "January 13", thursday: "January 14", friday: "January 15" };
const NINE = ["📖 Morning Notebook", "📐 Dimensions Math 6A — Lesson 41", "✍️ Fix-It Grammar — Week 14", "📚 All About Spelling — Lesson 12", "📖 Read aloud — chapter 9", "🔬 Science — Lesson 22", "🌍 History — Lesson 18", "🃏 Daily Drill", "📓 Closing Notebook"];
const card = (t, i, d) => ({ who: "lincoln", day: d, title: t, time: (i < 4 ? 8 + i : i - 3) + ":00 " + (i < 4 ? "AM" : "PM") });
const ctx = (byDay, extra) => Object.assign({ nbKidName: "Lincoln", kidName: "Lincoln", grade: "6th Grade", weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates: D, tasks: Object.keys(D).flatMap((d) => (byDay(d) || []).map((t, i) => card(t, i, d))) }, extraPages: {}, units: [], masteryItems: [] }, extra || {});
const pages = (h) => h.split('<div class="page-label">').slice(1), daily = (h) => pages(h).filter((p) => /^Daily Page/.test(p)), eow = (h) => pages(h).filter((p) => /^End of Week — Skill/.test(p))[0] || "";
const bal = (p) => (p.match(/<div\b/g) || []).length - (p.match(/<\/div>/g) || []).length;   // the last page of a build carries the notebook's own closing tags
const rows = (p) => [...p.matchAll(/class="lsc-name"[^>]*>([^<]*)</g)].map((m) => m[1]), subj = (p) => [...p.matchAll(/class="subj-name">([^<]*)</g)].map((m) => m[1].replace("💻 ", ""));
{
  const h = NB.generate("lincoln", ctx(() => NINE)), o = NB0.generate("lincoln", ctx(() => NINE)), P = daily(h.student), Q = daily(o.student);
  ok("before: the table left subjects out", (Q[0].match(/<tr><td>/g) || []).length < 9, (Q[0].match(/<tr><td>/g) || []).length);
  ok("now: every daily page lists the same subjects as Today's subjects, in the same order", P.length === 5 && P.every((p) => rows(p).length === 9 && rows(p).join() === subj(p).join()), rows(P[0]));
  ok("three circles for each", P.every((p) => (p.slice(p.indexOf("lsc-table")).match(/class="bubble"/g) || []).length === 27));
  ok("the old table is gone, the words are kept", P.every((p) => p.indexOf("skill-table") < 0 && ["Skill self-check", "How school felt today", "Crushed it", "One thing that clicked or surprised you:", "One thing to remember for tomorrow:", "3 things I'm grateful for today"].every((w) => p.split(w).length === 2)));
  // the 📄 PDF maker (html2canvas) can't draw repeating-linear-gradient: on paper only the first line came out (2026-12-28)
  ok("the spare writing lines are real lines, not a striped background", P.every((p) => { const c = p.slice(p.indexOf('class="lsc-close"')); return c.indexOf("repeating-linear-gradient") < 0 && c.split('<div style="height:20px;border-bottom:1.5px solid ').length === 25; }));
  ok("three grateful lines", P.every((p) => (p.match(/class="grat-item"/g) || []).length === 3));
  ok("everything above the close, and the footer, is as it was", P.every((p, i) => { const a = p.indexOf('<div class="lsc-close"'), b = Q[i].indexOf('<div class="col2">\n\n      <div style="display:flex;flex-direction:column;gap:8px;">\n        <div class="card card-green">'); return a > 0 && p.slice(0, a) === Q[i].slice(0, b) && p.slice(p.indexOf('<div class="footer">')) === Q[i].slice(Q[i].indexOf('<div class="footer">')); }));
  ok("same number of pages, and the grown-up's copy is byte for byte the same", pages(h.student).length === pages(o.student).length && h.parent === o.parent);
  ok("every other page is byte for byte the same", pages(h.student).every((p, i) => /^Daily Page|^End of Week — Skill/.test(p) || p === pages(o.student)[i]));
  ok("div tags balance on every changed page as they did", P.concat([eow(h.student)]).every((p, i) => bal(p) === bal(Q.concat([eow(o.student)])[i])), [P.map(bal), Q.map(bal)]);
}
{
  const days = { monday: NINE.slice(0, 3), tuesday: NINE.slice(2, 5).concat(["💻 Typing — Lesson 3"]), friday: ["🎨 Art — clay", "🎨 Art — paint"] };
  const h = NB.generate("lincoln", ctx((d) => days[d])).student, P = daily(h);
  ok("each day lists its own subjects, a screen subject too, and a doubled one once", rows(P[0]).length === 3 && rows(P[1]).indexOf("Typing") === 3 && rows(P[4]).join() === "Art", P.map(rows));
  ok("a day with nothing scheduled is the page as it was", rows(P[2]).length === 0 && /skill-table/.test(P[2]));
  ok("End of week: every subject of the week once, in the order the week meets them", rows(eow(h)).join() === "Morning Notebook,Dimensions Math 6A,Fix-It Grammar,All About Spelling,Read aloud,Typing,Art", rows(eow(h)));
}
{
  const many = Array.from({ length: 20 }, (_, i) => "📄 Subject " + (i + 1)), h = NB.generate("lincoln", ctx(() => many)).student, P = daily(h);
  const height = (p) => { const n = rows(p).length, per = Math.ceil(n / 3), m = /class="lsc-row" style="[^"]*height:(\d+)px/.exec(p); return per * +m[1]; };
  ok("20 subjects: all there, and the rows are no taller than the old six (141px)", rows(P[0]).length === 20 && height(P[0]) <= 141, height(P[0]));
  for (const n of [1, 3, 9, 12, 15, 18]) { const q = daily(NB.generate("lincoln", ctx(() => many.slice(0, n))).student)[0]; ok(n + " subjects fit the old table's height", rows(q).length === n && height(q) <= 141, height(q)); }
  const st = daily(NB.generate("lincoln", ctx(() => many.slice(0, 16), { units: [{ unitId: "u", title: "Plants", emoji: "🌱", days: { monday: true }, learning: [], learned: [], next: [], extras: [], activities: [] }] })).student)[0];
  ok("a day with the pages-to-do strip gets shorter rows", /Pages to do today/.test(st) && height(st) < height(daily(NB.generate("lincoln", ctx(() => many.slice(0, 16))).student)[0]), height(st));
}
{
  const none = ctx(() => []);
  ok("no cards at all: the notebook is byte for byte as before", NB.generate("lincoln", none).student === NB0.generate("lincoln", none).student);
  ok("every other notebook is byte for byte as before", ["ellis", "lucy", "julian", "cy", "dee"].every((k) => { const c = ctx(() => NINE); c.weekData.tasks.forEach((t) => { t.who = k; }); const a = NB.generate(k, c), b = NB0.generate(k, c); return a.student === b.student && a.parent === b.parent; }));
}
{   // a full day: the heading ran into the boxes above it, or the last writing line was squeezed out (seen in Chrome, 2026-12-28)
  const xp = { extraPages: { memoryCivics: { on: true, days: { monday: 1, tuesday: 1, wednesday: 1, thursday: 1, friday: 1 } } } };
  const day = (n, strip) => daily(NB.generate("lincoln", ctx(() => Array.from({ length: n }, (_, i) => "📄 Subject " + (i + 1)), strip ? xp : {})).student)[1];
  const row = (p) => +/class="lsc-row" style="[^"]*height:(\d+)px/.exec(p)[1], close = (p) => /padding-top:1px;padding-bottom:1px;" class="subj-row /.test(p);
  ok("13 or more subjects with extra pages: lower rows and a closer list", row(day(13, 1)) === 15 && row(day(16, 1)) === 13 && close(day(13, 1)) && close(day(16, 1)), [row(day(13, 1)), row(day(16, 1))]);
  ok("15 or more without them: only the closer list", row(day(16, 0)) === 18 && close(day(16, 0)), row(day(16, 0)));
  ok("12 with them, 14 without: as it was", row(day(12, 1)) === 22 && row(day(14, 0)) === 22 && !close(day(12, 1)) && !close(day(14, 0)) && close(day(15, 0)), [row(day(12, 1)), row(day(14, 0))]);
}
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

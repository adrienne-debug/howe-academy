// 🔎 OLDLABEL — the small labels on a 📚 3rd–6th grade notebook's pages are big enough to read (her "Build all four", 2026-12-27,
// to the print and tablet check of a brand-new family's first week: about one letter in six on a 3rd to 6th grader's pages was
// under 7.5 point, the small capital labels over a box and a few directions at 6 to 6.75 point).
// Runs the REAL notebooks.js against a baseline = this tree with the one hook line out.
//  · wiring: one OLDLABEL block, one line in generate() right before the page-fit line; read-only;
//  · 📚 3rd–4th and 5th–6th: the child's pages get ONE style sheet in the head and nothing else changes (take it out = the baseline);
//  · the sheet: every rule is inside a page's body (its third part, so header and footer keep their size), it names every letter
//    size under 10px that a box on the pages carries and the page classes that set one, and raises them to 10px;
//  · the grown-up's pages, ctx.bigLabels === false, 📚 1st–2nd, 📚 7th–8th, the starter and a child's own notebook: byte for byte.
// run: node test_old_label.js
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const n0 = src.indexOf("  // OLDLABEL_START"), n1 = src.indexOf("  // OLDLABEL_END\n");
ok("one OLDLABEL block", n0 > 0 && n1 > n0 && cnt(src, "// OLDLABEL_START") === 1 && cnt(src, "// OLDLABEL_END") === 1);
const blk = src.slice(n0, n1), code = blk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
const HOOK = '    if (out && g && g.lib && typeof olbDoc === "function") out = olbDoc(g, ctx, out);   // OLDLABEL: a 📚 3rd–6th notebook\'s small labels are big enough to read\n';
ok("one guarded line in generate(), right before the page-fit line", cnt(src, HOOK) === 1 && src.indexOf(HOOK + '    if (out && g && g.lib && typeof lbfDoc === "function") out = lbfDoc(out);') > 0 && cnt(src, "olbDoc(") === 2);
ok("no database call (read-only), no 🔀, no family name in the code", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|firebase/i.test(code) && blk.indexOf("\u{1F500}") < 0 && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|dewalt|burris|howe)\b/i.test(code));

const TYPES = { k12: "lib12", k34: "lib34", k56: "lib56", k78: "lib78", kst: "" };
const load = s => { const w = { haNbTypeOf: k => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(src), NB0 = load(src.replace(HOOK, ""));
ok("library loads, with the line and without", !!NB && !!NB0);

const DAYS5 = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const dates = { monday: "January 4", tuesday: "January 5", wednesday: "January 6", thursday: "January 7", friday: "January 8" };
const card = (name, i) => ({ name, group: "Parts of a plant", sub: "", bio: "a living thing that grows in soil and needs sunlight " + i, portrait: { emoji: "🌱" } });
const unit = (id, title) => ({ unitId: id, title, emoji: "🌱", days: {}, learning: [card(title + " one", 1), card(title + " two", 2)], learned: [], next: [{ name: "root" }, { name: "stem" }], extras: [], activities: [] });
const mk = (kid, grade, extra) => Object.assign({ weekData: { dates, tasks: DAYS5.map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: i % 2 ? "required" : "none" })) }, weekNum: "week1",
  weekDates: "Jan 4–8, 2027", extraPages: {}, prevSummary: {}, pace: [], units: [unit("pl", "Plants"), unit("wx", "Weather")], spelling: null, nbKidName: "Student", nbGrade: grade, grade: grade, masteryItems: [], reviewCap: 2 }, extra || {});
const gen = (N, kid, grade, extra) => N.generate(kid, mk(kid, grade, extra));
const SHEET = /<style id="olb-labels">([\s\S]*?)<\/style>/;

[["k34", "3rd Grade"], ["k34", "4th Grade"], ["k56", "5th Grade"], ["k56", "6th Grade"]].forEach(([kid, grade]) => {
  console.log("── 📚 " + TYPES[kid] + ", " + grade + " ──");
  const a = gen(NB, kid, grade), b = gen(NB0, kid, grade);
  const m = SHEET.exec(a.student);
  ok("one style sheet, the last thing in the head", !!m && cnt(a.student, '<style id="olb-labels">') === 1 && a.student.indexOf(m[0] + "</head>") > 0);
  ok("take it out and the child's pages are the baseline, byte for byte", !!m && a.student.replace(m[0], "") === b.student && b.student.indexOf("olb-labels") < 0);
  ok("the grown-up's pages are byte for byte the baseline", a.parent === b.parent);
  const css = m ? m[1] : "", parts = /^(.*)\{font-size:10px!important\}\.page > \.body\.lb-b\{gap:8px!important\}$/.exec(css), sels = parts ? parts[1].split(/,(?=\.page > )/) : [];
  ok("the label rule: these → 10px, each inside a page's body (the third part of a page); then the one give-back rule (the gap between a page's boxes 10 → 8px)", !!parts && sels.length >= 8 && sels.every(s => s.indexOf(".page > :nth-child(3) ") === 0), sels.slice(0, 4));
  // every small size a box on the pages carries is named
  const small = {}; b.student.replace(/src="data:[^"]*"/g, "").replace(/ style="([^"]*)"/g, (x, st) => { st.replace(/font-size:( ?)(\d+(?:\.\d+)?)px/g, (y, sp, n) => { if (+n >= 5 && +n < 10) small[y] = 1; }); return x; });
  const miss = Object.keys(small).filter(k => sels.indexOf('.page > :nth-child(3) [style*="' + k + '"]') < 0);
  ok("every letter size under 10px written on a box is named (" + Object.keys(small).length + " of them), and none of 10px or more", Object.keys(small).length >= 3 && !miss.length && !sels.some(s => { const f = /font-size: ?(\d+(?:\.\d+)?)px/.exec(s); return f && +f[1] >= 10; }), miss);
  ok("the small capital label over a box (9px) and the page classes that set a small size are in", sels.indexOf('.page > :nth-child(3) [style*="font-size:9px"]') >= 0 && sels.indexOf(".page > :nth-child(3) .slabel") >= 0 && sels.indexOf(".page > :nth-child(3) .subj-tag") >= 0);
  ok("no rule reaches outside a page (nothing starts at html, body or an @ rule)", !/(^|,)\s*(html|body|@)/.test(css));
  const off = gen(NB, kid, grade, { bigLabels: false });
  ok("ctx.bigLabels === false: the old pages, byte for byte", off.student === b.student && off.parent === b.parent);
});

console.log("── every other notebook is untouched ──");
[["k12", "1st Grade"], ["k12", "2nd Grade"], ["k78", "7th Grade"], ["kst", "5th Grade"], ["lincoln", "5th Grade"], ["ellis", "3rd Grade"], ["lucy", "1st Grade"], ["julian", "Pre-K"]].forEach(([kid, grade]) => {
  const a = gen(NB, kid, grade), b = gen(NB0, kid, grade);
  ok(kid + " (" + (TYPES[kid] || "own or starter") + "), " + grade + ": byte for byte, no style sheet", a.student === b.student && a.parent === b.parent && a.student.indexOf("olb-labels") < 0);
});

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

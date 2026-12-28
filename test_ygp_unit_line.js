// ✏️ YGPUNITLINE — a 1st or 2nd grader gets room to write in a unit's boxes (her "Build all four", 2026-12-27, to the print and
// tablet check of a brand-new family's first week: the lines to write on inside a unit block were 17 to 21px apart, about 3/16
// inch, in every grade). Runs the REAL notebooks.js against a baseline = this tree with the block switched off.
//  · wiring: one YGPUNITLINE block inside YOUNGPAGE, one line in ygpLines; read-only;
//  · 📚 1st–2nd, the Unit Studies page: the Challenge's two lines are 34px each in a box 40px taller (8px of it is room under the last line); the hands-on box's lines
//    (Compare two, Tell it back, Teach someone) are 34px in a box 34px taller (8px of it room too); the words are the same, in the same order;
//  · a 1st grader's unit boxes keep regular lines (the page's wide lines would not fit the boxes);
//  · the packer is told: three small units shared one page before and are two pages now, with every card still printed;
//  · the grown-up's pages, ctx.ageFit === false, 📚 3rd–4th and the starter: byte for byte, also right after a 1st–2nd build.
// run: node test_ygp_unit_line.js
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const y0 = src.indexOf("  // YOUNGPAGE_START"), y1 = src.indexOf("  // YOUNGPAGE_END\n");
const n0 = src.indexOf("  // YGPUNITLINE_START"), n1 = src.indexOf("  // YGPUNITLINE_END\n");
ok("one YGPUNITLINE block, inside YOUNGPAGE", cnt(src, "// YGPUNITLINE_START") === 1 && cnt(src, "// YGPUNITLINE_END") === 1 && y0 > 0 && n0 > y0 && n1 > n0 && n1 < y1);
const blk = src.slice(n0, n1), code = blk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
const GUARD = '  if (typeof upBlockH === "function" && typeof upBlockHTML === "function") {   // (a test that cuts the unit pages out keeps this block inert)\n';
const LINE = "      if (w && pg.indexOf(' data-up=\"1\"') >= 0) w = false;   // YGPUNITLINE: a unit block's boxes are sized for regular lines\n";
ok("the block is guarded, and ygpLines has its one line", cnt(src, GUARD) === 1 && blk.indexOf(GUARD) > 0 && cnt(src, LINE) === 1 && src.indexOf(LINE) > y0 && src.indexOf(LINE) < y1);
ok("no database call (read-only), no 🔀, no family name in the code", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|firebase/i.test(code) && blk.indexOf("\u{1F500}") < 0 && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|dewalt|burris|howe)\b/i.test(code));

const OFF = src.replace(GUARD, "  if (false) {\n").replace(LINE, "");
const TYPES = { kone: "lib12", ktwo: "lib12", kthree: "lib34", kstart: "" };
const load = s => { const w = { haNbTypeOf: k => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(src), NB0 = load(OFF);
ok("library loads, with the block and without", !!NB && !!NB0 && OFF.length < src.length);

const DAYS5 = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const dates = { monday: "January 4", tuesday: "January 5", wednesday: "January 6", thursday: "January 7", friday: "January 8" };
const card = (name, i, group) => ({ name, group, sub: "", bio: "a living thing that grows in soil and needs sunlight " + i, portrait: { emoji: "🌱" } });
const unit = (id, title, nL) => ({ unitId: id, title, emoji: "🌱", days: {}, learning: Array.from({ length: nL }, (_, i) => card(title + " word " + (i + 1), i, "Parts of " + title)), learned: [], next: [{ name: "root" }, { name: "stem" }], extras: [], activities: [] });
const mk = (kid, grade, units, extra) => Object.assign({ weekData: { dates, tasks: DAYS5.map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" })) }, weekNum: "week1",
  weekDates: "Jan 4–8, 2027", extraPages: {}, prevSummary: {}, pace: [], units: JSON.parse(JSON.stringify(units)), spelling: null, nbKidName: "Student", nbGrade: grade, grade: grade, masteryItems: [], reviewCap: 2 }, extra || {});
const gen = (N, kid, grade, units, extra) => N.generate(kid, mk(kid, grade, units, extra));
const TWO = [unit("pl", "Plants", 2), unit("hp", "Helpers", 2)], THREE = TWO.concat([unit("wx", "Weather", 2)]);
const noPic = h => h.replace(/src="data:[^"]*"/g, 'src=""');
const unitPages = h => noPic(h).split('<div class="page-label">').filter(p => /Unit Studies/.test(p.slice(0, 300)));
const text = h => noPic(h).replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, "");
const CH = /height:(\d+)px;box-sizing:border-box;border:1\.5px dashed [^;]+;border-radius:9px;padding:5px 12px 0;background:[^"]+"><div style="[^"]*">(?:(?!<\/div>).)*Challenge(?:(?!<\/div>).)*<\/div>((?:<div[^>]*><\/div>)+)<\/div>/g;
const chOf = pg => { const out = []; let m; CH.lastIndex = 0; while ((m = CH.exec(pg))) out.push({ box: +m[1], lines: (m[2].match(/height:(\d+)px/g) || []).map(s => +/\d+/.exec(s)[0]), dbl: cnt(m[2], 'class="ygp-line"') }); return out; };
const udOf = pg => { const out = []; pg.replace(/<div data-ud="(\w+)" style="height:(\d+)px;/g, (m, k, h) => { out.push([k, +h]); return m; }); return out; };

[["kone", "1st Grade"], ["ktwo", "2nd Grade"]].forEach(([kid, grade]) => {
  console.log("── " + grade + ": two units on the Unit Studies page ──");
  const a = gen(NB, kid, grade, TWO), b = gen(NB0, kid, grade, TWO), A = unitPages(a.student), B = unitPages(b.student);
  ok("one Unit Studies page, before and after", A.length === 1 && B.length === 1, [A.length, B.length]);
  const ca = chOf(A[0]), cb = chOf(B[0]);
  ok("before: each Challenge is a 62px box with a 17px and a 19px line", cb.length === 2 && cb.every(c => c.box === 62 && c.lines.join() === "17,19"), cb);
  ok("after: each Challenge is a 102px box with two 34px lines, drawn as regular double lines", ca.length === 2 && ca.every(c => c.box === 102 && c.lines.join() === "34,34" && c.dbl === 2), ca);
  const ua = udOf(A[0]), ub = udOf(B[0]), wr = { compare: 1, tell: 1, teach: 1 };
  ok("the hands-on boxes: the same kinds; one with lines to write on is 34px taller, the others are as they were", ua.length === 2 && ua.map(u => u[0]).join() === ub.map(u => u[0]).join() && ua.every((u, i) => u[1] === ub[i][1] + (wr[u[0]] ? 34 : 0)) && ua.some(u => wr[u[0]]), [ua, ub]);
  const rows = h => [cnt(h, "height:21px;display:flex;align-items:flex-end;gap:6px"), cnt(h, "height:34px;display:flex;align-items:flex-end;gap:6px")];
  ok("their lines: 21px before, 34px after, as many", rows(B[0])[0] >= 2 && rows(B[0])[1] === 0 && rows(A[0])[0] === 0 && rows(A[0])[1] === rows(B[0])[0], [rows(A[0]), rows(B[0])]);
  ok("no line on the page is a wide (56px) one: the boxes are sized for regular lines", A[0].indexOf("height:56px") < 0);
  ok("the words are the same, in the same order, on every child page", text(a.student) === text(b.student));
  ok("the grown-up's pages are byte for byte the baseline", a.parent === b.parent);
  const off = gen(NB, kid, grade, TWO, { ageFit: false }), off0 = gen(NB0, kid, grade, TWO, { ageFit: false });
  ok("ctx.ageFit === false: the old pages, byte for byte", off.student === off0.student && chOf(unitPages(off.student)[0]).every(c => c.box === 62));
});

console.log("── the packer is told ──");
const t = gen(NB, "kone", "1st Grade", THREE).student, t0 = gen(NB0, "kone", "1st Grade", THREE).student;
ok("three small units: one shared page before, two blocks on it now and the third on a page of its own", unitPages(t0).length === 1 && cnt(unitPages(t0)[0], ' data-up="1"') === 3 && unitPages(t).length === 1 && cnt(unitPages(t)[0], ' data-up="1"') === 2 && cnt(t, '<div class="page"') === cnt(t0, '<div class="page"') + 1, [unitPages(t0).length, unitPages(t).length, cnt(t, '<div class="page"'), cnt(t0, '<div class="page"')]);
ok("every card of the three units still prints", ["Plants", "Helpers", "Weather"].every(u => [1, 2].every(i => t.indexOf(u + " word " + i) > 0)));

console.log("── every other notebook is untouched ──");
const NBx = load(src); gen(NBx, "kone", "1st Grade", THREE);
[["kthree", "3rd Grade"], ["kstart", "5th Grade"]].forEach(([kid, grade]) => {
  [TWO, THREE].forEach((U, i) => { const a = gen(NBx, kid, grade, U), b = gen(NB0, kid, grade, U); ok(grade + " (" + (TYPES[kid] || "starter") + "), unit set " + (i + 1) + ": byte for byte, also right after a 1st–2nd build", a.student === b.student && a.parent === b.parent); });
});

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

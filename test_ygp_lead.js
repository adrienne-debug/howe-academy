// 📏 YGPLEAD — line spacing follows the bigger letters on a 📚 1st–2nd grader's pages (found 2026-12-27 on the print and tablet
// check of a brand-new family's first week; her ask the same day: "lets get the number up by doing those fixes in notebooks").
// YOUNGPAGE raises every letter size on a 1st–2nd child's page, but a box that sets its line spacing in fixed pixels kept the
// spacing made for the small letters: on the Unit Studies page a card's name printed 16px tall on a 15px line, its group 13px on
// 11px, its story 14px on 13.5px (the lines touched), and the 14px "Coming up next" line sat in a 16px box (3px cut off).
// Runs the REAL notebooks.js against a baseline = this tree with the block switched off.
//  · wiring: one YGPLEAD block inside YOUNGPAGE, one call in ygpDoc, the page room set and put back around the build (ygpRoom);
//  · 1st and 2nd grade: no raised letter size is left on a fixed line spacing tighter than 1.15 times the letter (a taller box
//    with its own fixed height is the one thing left alone); the "Coming up next" box grows with its line;
//  · nothing else on the page changes: with the line spacing and box heights taken out, the new page IS the old page;
//  · the grown-up's pages, ctx.ageFit === false, the 📚 3rd–4th notebook and the starter are byte for byte the baseline;
//  · the Unit Studies page holds less: three small units all print (two share a page); two tall ones each have their own;
//  · the packer's own room is put back after a 1st–2nd build (a 3rd–4th notebook built next is the baseline's);
//  · read-only: no database call.   run: node test_ygp_lead.js
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const y0 = src.indexOf("  // YOUNGPAGE_START"), y1 = src.indexOf("  // YOUNGPAGE_END\n");
const n0 = src.indexOf("  // YGPLEAD_START"), n1 = src.indexOf("  // YGPLEAD_END\n");
ok("one YGPLEAD block, inside YOUNGPAGE", cnt(src, "// YGPLEAD_START") === 1 && cnt(src, "// YGPLEAD_END") === 1 && y0 > 0 && n0 > y0 && n1 > n0 && n1 < y1);
const blk = src.slice(n0, n1), code = blk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
const CALL = "    h = ygpLead(h);   // YGPLEAD: line spacing follows the bigger letters\n";
ok("ygpDoc asks it once, right before the sizes are raised", cnt(src, "ygpLead(") === 2 && src.indexOf(CALL + "    h = h.replace(/font-size:") > y0);
const ROOM_ON = "try { out = ygpRoom(function () { return build0(c); }); } finally { YGP_ON = false; }";
ok("the page room is lowered for the build and put back after it, whatever happens", cnt(src, ROOM_ON) === 1 && cnt(src, "ygpRoom(") === 2 && /function ygpRoom\(fn\) \{ var room0 = UP_ROOM; UP_ROOM = Math\.min\(UP_ROOM, YGP_UPROOM\); try \{ return fn\(\); \} finally \{ UP_ROOM = room0; \} \}/.test(blk));
ok("no database call (read-only), no 🔀, no family name in the code", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|firebase/i.test(code) && blk.indexOf("\u{1F500}") < 0 && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|dewalt|burris|howe)\b/i.test(code));

// ── the library, and the baseline: the block switched off ──
const OFF = src.replace(CALL, "").replace(ROOM_ON, "try { out = build0(c); } finally { YGP_ON = false; }");
ok("the baseline is this tree with the two lines out", OFF.length < src.length && cnt(OFF, "ygpLead(") === 1 && cnt(OFF, "ygpRoom(") === 1);
const TYPES = { kone: "lib12", ktwo: "lib12", kthree: "lib34", kstart: "" };
const load = s => { const w = { haNbTypeOf: k => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(src), NB0 = load(OFF);
ok("library loads, with the block and without", !!NB && !!NB0);

const DAYS5 = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const dates = { monday: "January 4", tuesday: "January 5", wednesday: "January 6", thursday: "January 7", friday: "January 8" };
const BIOS = ["a living thing that grows in soil and needs sunlight", "a tiny part of a plant that can grow into a new plant", "puts out fires and rescues people",
  "keeps people safe and helps when there is trouble", "the part of a plant that takes in water from the soil and holds the plant in the ground", "what the air outside is like today: sunny, rainy, windy or snowy"];
const card = (name, i, group) => ({ name, group, sub: "", bio: BIOS[i % BIOS.length], portrait: { emoji: "🌱" } });
const unit = (id, title, nL) => ({ unitId: id, title, emoji: "🌱", days: {}, learning: Array.from({ length: nL }, (_, i) => card(title + " word " + (i + 1), i + id.length, "Parts of " + title)),
  learned: [], next: [{ name: "root" }, { name: "stem" }, { name: "leaf" }], extras: [], activities: [] });
const mk = (kid, grade, units, extra) => Object.assign({ weekData: { dates, tasks: DAYS5.map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" })) }, weekNum: "week1",
  weekDates: "Jan 4–8, 2027", extraPages: {}, prevSummary: {}, pace: [], units: JSON.parse(JSON.stringify(units)), spelling: null, nbKidName: "Student", nbGrade: grade, grade: grade, masteryItems: [], reviewCap: 2 }, extra || {});
const gen = (N, kid, grade, units, extra) => N.generate(kid, mk(kid, grade, units, extra));
const TWO = [unit("pl", "Plants", 2), unit("hp", "Helpers", 2)];
const THREE = TWO.concat([unit("wx", "Weather", 2)]);
const TALL = [unit("pl", "Plants", 5), unit("hp", "Helpers", 5)];
const noPic = h => h.replace(/src="data:[^"]*"/g, 'src=""');
const unitPages = h => noPic(h).split('<div class="page-label">').filter(p => /Unit Studies/.test(p.slice(0, 300)));

// every style on a child's page: a letter size beside a fixed line spacing
const styles = h => { const out = [], re = / style="([^"]*)"/g; let m; while ((m = re.exec(noPic(h)))) { const st = m[1], f = /(?:^|;)\s*font-size:\s*([\d.]+)px/.exec(st), l = /(?:^|;)\s*line-height:\s*([\d.]+)px/.exec(st), ht = /(?:^|;)\s*height:\s*([\d.]+)px/.exec(st); if (f && l) out.push({ f: +f[1], l: +l[1], h: ht ? +ht[1] : null }); } return out; };
const tight = L => L.filter(s => s.l < s.f * 1.15 - 0.01);

[["kone", "1st Grade"], ["ktwo", "2nd Grade"]].forEach(([kid, grade]) => {
  console.log("── " + grade + ": two units on the Unit Studies page ──");
  const a = gen(NB, kid, grade, TWO), b = gen(NB0, kid, grade, TWO);
  const A = unitPages(a.student), B = unitPages(b.student);
  ok("one Unit Studies page, before and after", A.length === 1 && B.length === 1, [A.length, B.length]);
  const tb = tight(styles(B[0])), ta = tight(styles(A[0]));
  ok("before: the card's lines are tighter than their letters (the fault)", tb.length >= 8 && tb.some(s => s.f === 16 && s.l === 15) && tb.some(s => s.f === 13 && s.l === 11) && tb.some(s => s.f === 14 && s.l === 13.5), tb.slice(0, 6));
  ok("after: no letter is left on a tighter fixed line, but in a taller box with its own height", ta.every(s => s.h !== null && s.h - s.l > 8), ta.slice(0, 6));
  ok("the name, group and story lines: 16px on 19px, 13px on 15px, 14px on 17px", ["font-size:16px;font-weight:700;color:#1e293b;line-height:19px", "font-size:13px;color:#6b7280;line-height:15px", "font-size:14px;line-height:17px"].every(k => cnt(A[0], k) >= 4), A[0].slice(A[0].indexOf("Parts of") - 300, A[0].indexOf("Parts of") + 60));
  ok("the \"Coming up next\" line: a 16px box with a 13px line → a 20px box with a 17px line", cnt(B[0], "height:16px;box-sizing:border-box;padding:3px 13px 0;font-size:14px;line-height:13px") === 2 && cnt(A[0], "height:20px;box-sizing:border-box;padding:3px 13px 0;font-size:14px;line-height:17px") === 2);
  const flat = h => noPic(h).replace(/line-height:\s*[\d.]+px/g, "line-height:Xpx").replace(/(^|[;"])height:\s*[\d.]+px/g, "$1height:Xpx");
  ok("nothing else on any child page changed (line spacing and box heights aside)", flat(a.student) === flat(b.student));
  ok("the words are the same, in the same order", noPic(a.student).replace(/<[^>]*>/g, "") === noPic(b.student).replace(/<[^>]*>/g, ""));
  ok("the grown-up's pages are byte for byte the baseline", a.parent === b.parent);
  const off = gen(NB, kid, grade, TWO, { ageFit: false }), off0 = gen(NB0, kid, grade, TWO, { ageFit: false });
  ok("ctx.ageFit === false: the old pages, byte for byte", off.student === off0.student && off.student !== a.student);
});

console.log("── the Unit Studies page holds less ──");
const t3 = unitPages(gen(NB, "kone", "1st Grade", THREE).student), t30 = unitPages(gen(NB0, "kone", "1st Grade", THREE).student);
// YGPUNITLINE (2026-12-27, test_ygp_unit_line.js): a unit block's writing lines are taller, so three small units are two on one page and one on the next
const s3 = gen(NB, "kone", "1st Grade", THREE).student, s30 = gen(NB0, "kone", "1st Grade", THREE).student;
ok("three small units: two share the Unit Studies page, the third has its own, with this block on or off", t3.length === 1 && t30.length === 1 && cnt(t3[0], "Coming up next:") === 2 && cnt(s3, '<div class="page"') === cnt(s30, '<div class="page"'), [t3.length, t30.length, cnt(s3, "Coming up next:"), cnt(t3[0], "Coming up next:")]);
const tall = gen(NB, "kone", "1st Grade", TALL).student, tall0 = gen(NB0, "kone", "1st Grade", TALL).student;
ok("two tall units each have their own page (nothing runs into the footer); with the taller lines they do so with this block off too", unitPages(tall).length === 0 && unitPages(tall0).length <= 1 && cnt(tall, '<div class="page"') === cnt(tall0, '<div class="page"') + unitPages(tall0).length, [unitPages(tall0).length, unitPages(tall).length, cnt(tall, '<div class="page"'), cnt(tall0, '<div class="page"')]);
ok("every card of the two tall units still prints", [1, 2, 3, 4, 5].every(i => tall.indexOf("Plants word " + i) > 0 && tall.indexOf("Helpers word " + i) > 0));

console.log("── every other notebook is untouched ──");
const NBx = load(src);   // a fresh library: a 1st–2nd build first, then the others
gen(NBx, "kone", "1st Grade", TALL);
[["kthree", "3rd Grade"], ["kstart", "5th Grade"]].forEach(([kid, grade]) => {
  [TWO, THREE, TALL].forEach((U, i) => { const a = gen(NBx, kid, grade, U), b = gen(NB0, kid, grade, U); ok(grade + " (" + (TYPES[kid] || "starter") + "), unit set " + (i + 1) + ": byte for byte, also right after a 1st–2nd build", a.student === b.student && a.parent === b.parent); });
});
ok("3rd–4th: two tall units still share their page (the packer's own room is back)", unitPages(gen(NBx, "kthree", "3rd Grade", TALL).student).length === 1);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

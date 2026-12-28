// ✍️ ELROOM — Ellis's daily page gives its spare room to the writing lines (2026-12-28).
// Runs the REAL notebooks.js against a baseline = this tree with the block taken out. Run: node test_el_room.js
const fs = require("fs"), path = require("path"), src = require("./test_fixtures/el_plain_out.js").nb(fs.readFileSync(__dirname + "/notebooks.js", "utf8")), OLD = require("./test_fixtures/el_room_out.js").nb(src);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const load = (s) => { const w = { haNbTypeOf: () => "" }; new Function("window", "document", s)(w, undefined); return w.HoweNotebooks; };
const NB = load(src), NB0 = load(OLD);
ok("one block, and the notebook loads with it and without it", src.split("// ELROOM_START").length === 2 && !!NB && !!NB0 && OLD.length < src.length);
ok("it stands before the look back box, which wraps it", src.indexOf("// ELROOM_END") < src.indexOf("// LOOKBACK_START"));
const blk = src.slice(src.indexOf("// ELROOM_START"), src.indexOf("// ELROOM_END")), code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok("reads only: no database word, no 🔀", !/\bdb\b|firebase|\.ref\(|\.set\(|\.update\(/i.test(code) && blk.indexOf("\u{1F500}") < 0);

const bank = (f) => Object.values(JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8"))).sort((a, b) => a.o - b.o);
const B = { cogatBank: bank("ellis_cogat_bank.json"), convBank: bank("ellis_conv_bank.json"), quantBank: bank("ellis_quant_bank.json"), wordBank: bank("ellis_word_bank.json") };
const D = { monday: "January 11", tuesday: "January 12", wednesday: "January 13", thursday: "January 14", friday: "January 15" };
const cards = [["State Capitals", "Oregon", "Salem"], ["Geography", "plateau", "high, flat land"], ["Science", "solid", "something firm"], ["Vocabulary", "hidden", "kept out of sight"], ["Vocabulary", "mystery", "hard to explain"]]
  .map((x, i) => ({ id: "e" + i, subject: x[0], prompt: x[1], answer: x[2], status: "active", tier: ["every_other_day", "weekly", "bi_weekly", "monthly"][i % 4], recentMiss: 0, drop_count: 0 }));
const ctx = (wk, n, o) => {
  const cur = { week: wk, day: (wk - 1) * 5 + 1, adv: 5, from: 1 }, c = { nbKidName: "Ellis", kidName: "Ellis", grade: "4th Grade", weekNum: wk, weekDates: "January 11–15, 2027", units: [], prevSummary: {}, pace: [], extraPages: {},
    weekData: { dates: D, tasks: Object.keys(D).flatMap((d) => Array.from({ length: n }, (_, i) => ({ who: "ellis", day: d, title: "📄 Subject " + "ABCDEFGHIJKLMNOPQRST"[i], time: (i % 12 + 1) + ":00 PM" }))) } };
  if (o.box) c.masteryItems = cards; else c.lookBack = false;
  if (o.banks) { c.wordBank = { label: "", cursor: cur, words: B.wordBank }; ["cogatBank", "convBank", "quantBank"].forEach((k) => { c[k] = { cursor: cur, items: B[k] }; }); }
  return c;
};
const pages = (h) => h.split("<!-- DAILY PAGE: ").slice(1).map((p) => p.slice(0, p.indexOf("Gratitude Log")));
const words = (h) => h.replace(/<[^>]*>/g, "\u0001").replace(/\u0001+/g, "\u0001"), bal = (p) => (p.match(/<div\b/g) || []).length - (p.match(/<\/div>/g) || []).length;
const lines = (p) => [...p.matchAll(/<div class="write-line" style="([^"]*)"/g)].map((m) => m[1]);
[{ banks: 1, box: 1 }, { banks: 1 }, { box: 1 }, {}].forEach((o) => {
  const n = [o.banks ? "question banks" : "built-in questions", o.box ? "look back box" : "no box"].join(", ");
  const a = NB.generate("ellis", ctx(3, 9, o)), b = NB0.generate("ellis", ctx(3, 9, o)), P = pages(a.student), Q = pages(b.student);
  ok(n + ": five daily pages, each with its three lines growing from their old size", P.length === 5 && P.every((p) => lines(p).length === 3 && lines(p).every((s) => /flex:1 1 0/.test(s)) && /min-height:22px/.test(lines(p)[0]) && lines(p).slice(1).every((s) => /min-height:14px/.test(s))), P.map(lines)[0]);
  // the 📄 PDF maker (html2canvas) can't draw a background that stretches to fit: on paper the lines went missing (2026-12-28), so they are real borders
  ok(n + ": real ruled lines, five at most, none drawn as a background", P.every((p) => lines(p).every((s) => /background:none/.test(s) && /overflow:hidden/.test(s) && !/gradient/.test(s)) && p.split('<div style="flex:1 1 24px;width:100%;min-height:0;border-bottom:1px solid ').length === 16));
  ok(n + ": the word card and the debrief take the room, the debrief with a limit", P.every((p) => /class="card card-word" style="flex:1 1 auto;/.test(p) && /flex:1 0 auto;max-height:190px;">\s*<div style="display:flex;flex-direction:column;">\s*<div class="sec-label sec-red">🧠 Mission Debrief/.test(p)));
  ok(n + ": every word on every page, and the grown-up's copy, is the same", words(a.student) === words(b.student) && a.parent === b.parent);
  ok(n + ": div tags balance as they did", P.every((p, i) => bal(p) === bal(Q[i])) && bal(a.student) === bal(b.student));
  ok(n + ": no color name is left unfilled", !/\{\{/.test(a.student));
  const cq = (h) => [...h.matchAll(/<div class="card card-(?:read|lang|math)">[\s\S]*?(?=<div class="sec-label)/g)].map((m) => m[0]).join("");
  ok(n + ": the test questions are byte for byte the same", cq(a.student).length > 500 && cq(a.student) === cq(b.student));
});
{
  const P = (n) => pages(NB.generate("ellis", ctx(2, n, { banks: 1, box: 1 })).student), three = /class="sc-grid" style="grid-template-columns:repeat\(3/;
  ok("12 subjects: two across, as it was", P(12).every((p) => !three.test(p) && !/0\.5fr/.test(p)));
  ok("13 and 20 subjects: three across in a wider box, every subject there", [13, 20].every((n) => P(n).every((p) => three.test(p) && p.split("0.5fr 1fr").length === 2 && p.split('class="sc-item"').length === n + 1)));
  const h = NB.generate("ellis", ctx(2, 9, { banks: 1, box: 1 })).student;
  const F = h.split("<!-- DAILY PAGE: ").slice(1), L = F.filter((p) => p.indexOf("lbk-box") > 0);
  ok("the look back box still finds its place before Power Down, with one grateful line", L.length > 0 && L.every((p) => p.indexOf("lbk-box") < p.indexOf("Power Down · Closing") && p.indexOf("Write one thing you're grateful for today") > 0 && p.split('class="grat-item"').length === 2), F.map((p) => p.indexOf("lbk-box")));
}
ok("no other child's notebook changes", ["lincoln", "lucy", "julian"].every((k) => { try { const c = Object.assign(ctx(2, 8, { box: 1 }), { nbKidName: "K", kidName: "K" }); c.weekData.tasks.forEach((t) => { t.who = k; }); return JSON.stringify(NB.generate(k, c)) === JSON.stringify(NB0.generate(k, c)); } catch (e) { return String(e); } }) === true);
console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

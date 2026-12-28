// 📓 ELPLAIN — the 4th-grade notebook's own child reads plain words: no Transformers theme, no mission talk (Adrienne 2026-12-28).
// Runs the REAL notebooks.js against a baseline = this tree with the block taken out. Run: node test_el_plain.js
const fs = require("fs"), path = require("path"), src = fs.readFileSync(__dirname + "/notebooks.js", "utf8"), OLD = require("./test_fixtures/el_plain_out.js").nb(src);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const load = (s) => { const w = { haNbTypeOf: (k) => ({ other: "g4" })[k] || "" }; new Function("window", "document", s)(w, undefined); return w.HoweNotebooks; };
const NB = load(src), NB0 = load(OLD);
ok("one block and one line that calls it; the notebook loads with it and without it", src.split("// ELPLAIN_START").length === 2 && src.split("elPlainWords(out);").length === 2 && !!NB && !!NB0);
const blk = src.slice(src.indexOf("// ELPLAIN_START"), src.indexOf("// ELPLAIN_END")), code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok("reads only: no database word, no 🔀 of its own but the word game's", !/\bdb\b|firebase|\.ref\(|\.set\(|\.update\(/i.test(code) && blk.split("\u{1F500}").length === 3);

const bank = (f) => Object.values(JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8"))).sort((a, b) => a.o - b.o);
const B = { cogatBank: bank("ellis_cogat_bank.json"), convBank: bank("ellis_conv_bank.json"), quantBank: bank("ellis_quant_bank.json"), wordBank: bank("ellis_word_bank.json") };
const D = { monday: "January 11", tuesday: "January 12", wednesday: "January 13", thursday: "January 14", friday: "January 15" };
const cards = [["State Capitals", "Oregon", "Salem"], ["Geography", "plateau", "high, flat land"], ["Science", "solid", "something firm"], ["Vocabulary", "hidden", "kept out of sight"]]
  .map((x, i) => ({ id: "e" + i, subject: x[0], prompt: x[1], answer: x[2], status: "active", tier: ["every_other_day", "weekly", "bi_weekly", "monthly"][i], recentMiss: 0, drop_count: 0 }));
const XP = {}; [...new Set([...src.matchAll(/xpOn\(ctx, ?"(\w+)"\)/g)].map((m) => m[1]))].forEach((k) => { XP[k] = { on: true, days: { monday: 1, tuesday: 1, wednesday: 1, thursday: 1, friday: 1 } }; });
const ctx = (wk, banks, who, more) => {
  const cur = { week: wk, day: ((wk - 1) * 5) % 125 + 1, adv: 5, from: 1 }, c = { weekNum: wk, weekDates: "January 11–15, 2027", units: [], pace: [], extraPages: XP, masteryItems: cards,
    prevSummary: { tasks_done: 20, tasks_total: 25, pct: 80, days_done: 5, carried_over: 2 }, scoreCard: { test_date: "March 2026", iowa: [{ subject: "Reading", ge: "4.2", npr: "60th", flag: "growing" }], focus: [] },
    weekData: { dates: D, tasks: Object.keys(D).flatMap((d) => ["📐 Math", "✍️ Writing", "🔬 Science"].map((t, i) => ({ who: who || "ellis", day: d, title: t, time: (9 + i) + ":00 AM" }))) } };
  if (banks) { c.wordBank = { label: "", cursor: cur, words: B.wordBank }; ["cogatBank", "convBank", "quantBank"].forEach((k) => { c[k] = { cursor: cur, items: B[k] }; }); }
  return Object.assign(c, more || {});
};
const text = (h) => h.replace(/<(style|script)[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>/g, "\n"), bones = (h) => (h.replace(/<img [^>]*>/g, "<img>").match(/<[^>]*>/g) || []).join("");
const CARTOON = /autobot|decepticon|transformers?\b|optimus|bumblebee|ratchet|ironhide|\bjazz\b|wheeljack|perceptor|cybertron|energon|iacon|\bthe ark\b/i;
const TALK = /debrief|briefing|\bintel\b|boot up|power down|power level|max power|low power|standby|offline|roll out|code name|simulation|training|mission (?!before)|missions|command notes|field journal|vehicle mode|robot riddle|🤖/i;
const box = (h) => [...h.matchAll(/<div class="card card-(?:read|lang|math)">[\s\S]*?(?=<div class="sec-label)/g)].map((m) => m[0]).join("");
let cartoon = [], talk = [], shape = [], boxes = 0, boxBad = 0, cursors = 0;
for (let wk = 1; wk <= 26; wk++) for (const b of [0, 1]) {
  const a = NB.generate("ellis", ctx(wk, b)), o = NB0.generate("ellis", ctx(wk, b));
  ["student", "parent"].forEach((s) => {
    text(a[s]).split("\n").forEach((l) => { if (CARTOON.test(l)) cartoon.push(wk + s[0] + ": " + l.trim()); if (TALK.test(l) && !/walking robot/.test(l)) talk.push(wk + s[0] + ": " + l.trim()); });
    if (bones(a[s]) !== bones(o[s])) shape.push(wk + "/" + b + "/" + s);
  });
  if (b) { boxes++; if (box(a.student).length < 1000 || box(a.student) !== box(o.student)) boxBad++; }
  if (["wordBankCursor", "cogatBankCursor", "convBankCursor", "quantBankCursor"].some((k) => JSON.stringify(a[k]) !== JSON.stringify(o[k])) || Object.keys(a).join() !== Object.keys(o).join()) cursors++;
}
ok("26 weeks, his banks and the built-in questions, his pages and the grown-up's: no cartoon name", !cartoon.length, cartoon.slice(0, 6));
ok("… and no mission talk", !talk.length, talk.slice(0, 6));
ok("only words and the picture change: every tag, size and colour is the same, so every page keeps its shape and its number of pages", !shape.length, shape.slice(0, 6));
ok("with Mom's banks, the CogAT, language and number boxes are byte for byte the same", boxes === 26 && !boxBad, boxBad);
ok("what the build hands back to be saved is the same", !cursors);
{
  const a = NB.generate("ellis", ctx(3, 0)), o = NB0.generate("ellis", ctx(3, 0)), num = (h) => (text(box(h)).match(/\d[\d,.]*|[⅓¾]/g) || []).join();
  ok("the built-in number questions keep every number and choice", num(a.student) === num(o.student) && num(a.student).length > 30);
  const tick = (h) => (h.match(/✓|✔/g) || []).length;
  ok("the grown-up's keys tick as many answers", tick(a.parent) === tick(o.parent) && tick(a.parent) > 5);
}
{
  const w1 = B.wordBank[95], own = Object.assign({}, B.wordBank[0], { ex1: "I ate a small portion of rice." }), P = (words) => text(NB.generate("ellis", ctx(1, 1, "ellis", { wordBank: { label: "", cursor: { week: 1, day: 1, adv: 5, from: 1 }, words } })).student).replace(/\s+/g, "");
  ok("a word whose first example names the cartoon prints Mom's own second example", P([w1].concat(B.wordBank)).indexOf(w1.ex2.replace(/\s+/g, "")) > 0 && P([w1].concat(B.wordBank)).indexOf(w1.ex1.replace(/\s+/g, "")) < 0, w1);
  ok("an example Mom wrote herself still prints", P([own].concat(B.wordBank)).indexOf("Iateasmallportionofrice.") > 0);
}
{
  const h = NB.generate("ellis", ctx(1, 1)).student, g = [...h.slice(h.indexOf("Word Search")).matchAll(/<td class="ws-cell">(.)<\/td>/g)].slice(0, 100).map((m) => m[1]);
  const rows = Array.from({ length: 10 }, (_, r) => g.slice(r * 10, r * 10 + 10).join("")), cols = Array.from({ length: 10 }, (_, c) => rows.map((r) => r[c]).join(""));
  const list = [...h.slice(h.indexOf("WORDS TO FIND"), h.indexOf("Bonus sketch")).matchAll(/font-weight:700;">([A-Z]+)<\/span>/g)].map((m) => m[1]);
  ok("every word in the word search is in the grid once", list.join() === "EXPLORE,LIBRARY,RIVER,OCEAN,MUSIC" && list.every((x) => rows.concat(cols).filter((l) => l.indexOf(x) >= 0).length === 1), rows);
  const scr = [...new Set([...h.matchAll(/class="bb-scrambled">([A-Z]+)</g)].map((m) => m[1]))], sort = (s) => s.split("").sort().join(""), words = ["RIVER", "OCEAN", "MUSIC", "PLANET", "LIBRARY", "EXPLORE"];
  ok("every scrambled word can be put in order", scr.length === 6 && scr.every((s) => words.some((x) => sort(x) === sort(s) && x !== s)), scr);
  ok("the look back box and the taller writing lines are still there", /lbk-box/.test(h) && /💭 Look Back on Today<\/div>\s*<div class="card card-sub" style="padding:4px 8px;flex:1 1 auto/.test(h));
}
ok("every other notebook is byte for byte the same", ["lincoln", "lucy", "julian"].every((k) => JSON.stringify(NB.generate(k, ctx(2, 0, k, { nbKidName: "K", kidName: "K" }))) === JSON.stringify(NB0.generate(k, ctx(2, 0, k, { nbKidName: "K", kidName: "K" })))));
{ // another family's child on this notebook: the same plain words, their own family's name and letters
  const left = [], bone = []; let fam = 0, kind = 0; const LEFT = /robot|🤖/i, more = (n) => ({ nbKidName: n, kidName: n, familyName: "Rivera Family" });
  for (let wk = 1; wk <= 26; wk++) { const n = ["Zara", "Tom", "Bo"][wk % 3], a = NB.generate("other", ctx(wk, 0, "other", more(n))), o = NB0.generate("other", ctx(wk, 0, "other", more(n)));
    ["student", "parent"].forEach((p) => { const T = text(a[p]); [CARTOON, TALK, LEFT, /Howe Academy|\bEllis\b/].forEach((r) => { const m = r.exec(T); if (m) left.push(wk + p + " " + T.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, " ")); }); if (bones(a[p]) !== bones(o[p])) bone.push(wk + p); });
    if (/Rivera Family · Weekly Plan/.test(a.student)) fam++; if (n !== "Zara" || /ZIPPY/.test(a.student) && /ACTIVE/.test(a.student)) kind++; if (JSON.stringify(Object.keys(a).filter((k) => !/student|parent/.test(k)).map((k) => a[k])) !== JSON.stringify(Object.keys(o).filter((k) => !/student|parent/.test(k)).map((k) => o[k]))) bone.push("saved " + wk); }
  ok("another family's child: no robot, no mission, nobody else's name, 26 weeks", !left.length, left.slice(0, 8)); ok("… only words change there too", !bone.length, bone.slice(0, 6)); ok("… their own family's name and their own letters", fam === 26 && kind === 26, [fam, kind]);
}
console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

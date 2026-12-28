// 🤖 NBTYPE_BANKS — the 4th-grade notebook's daily questions and header picture for another family's child, in words of our own
// (2026-12-28: the shared 🤖 4th grade type still printed another company's characters and badge). Run: node test_nbtype_banks.js
//  (a) the marks; writes nothing
//  (b) the banks: same ids, order, answers, math numbers and choices, word meanings; each fix-it item has exactly one right choice
//      and its wrong sentence is the right one with mistakes in it; every math answer is worked out again here
//  (c) the pages, 36 weeks: no other company's name or badge for another child, on any ready-made notebook
//  (d) the notebook's own child: the own banks and badge, as before
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), SRC = require("./test_fixtures/el_plain_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // 📓 ELPLAIN (2026-12-28, test_el_plain.js), the own child's plain words, is newer: taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = JSON.stringify;
const BRANDS = /\b(autobots?|decepticons?|transformers?|optimus|prime|bumblebee|cybertron|energon|ironhide|ratchet|wheeljack|perceptor|megatron|starscream|jazz|pok[eé]mon|minecraft|roblox|disney|pixar|star wars|jedi|marvel|avengers|spider-?man|batman|harry potter|hogwarts|paw patrol|bluey|barbie|spongebob|scooby|super mario|jurassic|minions?)\b/i;

console.log("(a) the marks");
const a = SRC.indexOf("  // NBTYPE_BANKS_START"), b = SRC.indexOf("  // NBTYPE_BANKS_END\n");
ok("one block, right before NBTYPE_WORDS", a > 0 && b > a && SRC.split("NBTYPE_BANKS_START").length === 2 && SRC.indexOf("  // NBTYPE_BANKS_END\n  // NBTYPE_WORDS_START") === b);
const BLK = SRC.slice(a, b), BC = BLK.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok("it writes nothing and touches no page or database", !/db\.ref|firebase|document\.|localStorage|fetch\(|\.set\(|\.update\(|\.remove\(/i.test(BC));
ok("no other company's name anywhere in the block", !BRANDS.test(BLK.replace(/base64,[^"]*/g, "")), (BLK.match(BRANDS) || [])[0]);
ok("the daily page asks the block for its three items and its picture", ["lang", "math", "words"].every((k) => SRC.indexOf("ellPick(elBanks()." + k + ", wn, i)") > 0) && SRC.indexOf("ellPick(ELLIS_DATA.banks") < 0 && SRC.indexOf("' + elLogo() + '") > 0 && SRC.indexOf("' + ELL_LOGO + '") < 0);

const HOOK = "_internal: {", w = { HA_FAMILY: { familyId: "x", familyName: "Rivera Family" } };
(new Function("window", "document", SRC.replace(HOOK, HOOK + " EL_BANKS_OTHER: EL_BANKS_OTHER, EL_LOGO_OTHER: EL_LOGO_OTHER, ELL_LOGO: ELL_LOGO, ELLIS_DATA: ELLIS_DATA,")))(w, undefined);
const NB = w.HoweNotebooks, I = NB._internal, O = I.EL_BANKS_OTHER, E = I.ELLIS_DATA.banks;

console.log("(b) the banks");
ok("as many items, the same ids in the same order, the same fields", ["lang", "math", "words"].every((k) => O[k].length === E[k].length && O[k].every((x, i) => x.id === E[k][i].id && J(Object.keys(x)) === J(Object.keys(E[k][i])))));
ok("the same answer letters", ["lang", "math"].every((k) => O[k].every((x, i) => x.answer === E[k][i].answer)));
ok("no other company's name in any item", !BRANDS.test(J(O)), (J(O).match(BRANDS) || [])[0]);
const right = (x) => x.choices.find((c) => c[0] === x.answer)[1];
ok("fix-it: four different choices A to D, the right one starts with a capital and ends right", O.lang.every((x) => J(x.choices.map((c) => c[0])) === '["A","B","C","D"]' && new Set(x.choices.map((c) => c[1])).size === 4 && /^[A-Z].*[.]"?$/.test(right(x))));
const bare = (s) => s.toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim().split(" ");
ok("fix-it: the sentence to fix is the right choice with mistakes in it (most words shared, and never already right)", O.lang.every((x) => { const r = bare(right(x)), q = bare(x.bad), hit = r.filter((t) => q.indexOf(t) >= 0).length; return hit / r.length >= 0.6 && x.bad.replace(/^"|"$/g, "") !== right(x) && Math.abs(r.length - q.length) <= 3; }), O.lang.filter((x) => { const r = bare(right(x)), q = bare(x.bad); return r.filter((t) => q.indexOf(t) >= 0).length / r.length < 0.6; }).map((x) => x.id));
ok("fix-it: names that need a capital have one in the right choice", O.lang.every((x) => ["copper", "tango", "nickel", "juniper", "captain beacon", "harbor city", "new york", "saturday"].every((n) => { const s = right(x); return s.toLowerCase().indexOf(n) < 0 || s.indexOf(n.replace(/\b[a-z]/g, (c) => c.toUpperCase())) >= 0; })));
const FR = { "¾": 3 / 4, "⅓": 1 / 3 };
const work = (x) => { const s = x.work.replace("= ?", "").replace(/[¾⅓]/g, (c) => "(" + FR[c] + ")").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-"); return (new Function("return " + s))(); };
ok("math: the worked line gives the answer, every time", O.math.every((x) => Math.abs(work(x) - parseFloat(right(x))) < 1e-9), O.math.filter((x) => Math.abs(work(x) - parseFloat(right(x))) >= 1e-9).map((x) => x.id));
ok("math: the numbers in the question, the choices, skill and work are the notebook's own", O.math.every((x, i) => J(x.q.match(/\d+|[¾⅓]/g)) === J(E.math[i].q.match(/\d+|[¾⅓]/g)) && ["choices", "skill", "work"].every((f) => J(x[f]) === J(E.math[i][f]))));
ok("words: word, kind, meaning and root are the notebook's own; the example shows the word in bold", O.words.every((x, i) => ["word", "pos", "def", "root"].every((f) => x[f] === E.words[i][f]) && x.ex.toLowerCase().indexOf("<strong>" + x.word.toLowerCase() + "</strong>") >= 0));

console.log("(c) the pages");
const D = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
const gen = (kid, type, theme, wk, x) => NB.generate(kid, Object.assign({ kidName: "Zara", notebookType: type, notebookTheme: theme, weekNum: "week" + wk, weekData: { dates: D, tasks: [] }, extraPages: {}, masteryItems: [] }, theme ? { isPreK: true, nbGrade: "Pre-K" } : {}, x || {}));
const text = (o) => (o.student + o.parent).replace(/data:[^"')]*/g, "").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const OWN = I.ELL_LOGO, NEW = I.EL_LOGO_OTHER;
{
  const bad = [], seen = { lang: {}, math: {}, words: {} };
  for (let k = 1; k <= 36; k++) { const o = gen("zed", "g4", "", k), t = text(o), m = t.match(BRANDS); if (m) bad.push([k, m[0]]); if ((o.student + o.parent).indexOf(OWN) >= 0) bad.push([k, "badge"]); if (o.student.indexOf(NEW) < 0) bad.push([k, "no picture"]);
    O.lang.forEach((x) => { if (t.indexOf(x.bad.slice(1, 30)) >= 0) seen.lang[x.id] = 1; }); O.math.forEach((x) => { if (t.indexOf(x.q.slice(0, 40)) >= 0) seen.math[x.id] = 1; }); O.words.forEach((x) => { if (t.indexOf(x.def) >= 0) seen.words[x.id] = 1; }); }
  ok("🤖 4th grade for another child, 36 weeks, child's and parent's copies: no name, no badge, the new picture", bad.length === 0, bad.slice(0, 5));
  ok("…and every item of the three banks comes up on some page", ["lang", "math", "words"].every((k) => Object.keys(seen[k]).length === O[k].length), Object.keys(seen).map((k) => Object.keys(seen[k]).length));
}
{
  const bad = [], types = NB.notebookTypes("zed").map((t) => [t.key, ""]).concat(Object.keys(NB.themes).map((t) => ["", t]));
  types.filter((t) => t[0] !== "g4").forEach(([t, th]) => { for (let k = 1; k <= 36; k += 5) { const o = gen("zed", t, th, k), m = text(o).match(BRANDS); if (m || (o.student + o.parent).indexOf(OWN) >= 0) bad.push([t || th || "starter", k, m && m[0]]); } });
  ok("every other ready-made notebook (" + (types.length - 1) + " kinds): none either", bad.length === 0, bad.slice(0, 5));
}
ok("the new picture is a plain drawing, no words, no outside address but the drawing standard's", (() => { const s = Buffer.from(NEW.split("base64,")[1], "base64").toString(); return /^<svg /.test(s) && !/<text|<image|href/.test(s) && (s.match(/https?:/g) || []).length === 1; })());

console.log("(d) the notebook's own child");
{
  const own = Object.keys(NB.GENERATORS).find((k) => NB.GENERATORS[k].build && NB.GENERATORS[k].build.name === "generateEllis"), o = gen(own, "", "", 3, { kidName: undefined }), t = text(o);
  ok("the own child's notebook keeps its own sentences and badge, and none of the new ones", o.student.indexOf(OWN) > 0 && o.student.indexOf(NEW) < 0 && !/Captain Beacon|Harbor City|Juniper/.test(t) && BRANDS.test(t));
  gen("zed", "g4", "", 3); const o2 = gen(own, "", "", 3, { kidName: undefined });
  ok("building another child's in between changes nothing of it", o.student === o2.student && o.parent === o2.parent);
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

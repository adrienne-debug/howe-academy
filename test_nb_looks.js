// 🎨 NBLOOKS — looks for the 📚 library notebooks (phase 6 of the notebook master plan, 2026-12-11, "Looks for older children";
// Andrew's "go with all of it" 2026-12-15). Run: node test_nb_looks.js
//  (a) the marks: one NBLOOKS block in notebooks.js, nothing else changed in it; no kid / family name, no DOM, no Firebase in the
//      block; index.html untouched by it (no 🔀 there)
//  (b) notebooks.js with the block vs without it: every built-in notebook, the starter, a Pre-K look, the 🤖 4th grade and every
//      library notebook with no look saved (or 📚 Plain) — byte for byte, paper and tablet; options and picture cards of every
//      other notebook unchanged
//  (c) the shelf: each band's looks (Plain first; kids' names for 1st–4th, grown-up names for 5th–8th), the look that is on, a
//      look from the other age group follows its twin, a key the band doesn't offer is Plain
//  (d) a look paints the whole notebook: none of the plain look's colours left in the student pages or the parent guide, the
//      same pages and words, the 1st–4th looks' pictures in every library page header (the 5th–8th looks have none)
//  (e) every look's contrast is at least the plain look's rules (ink 14:1, main 4.5:1, accent 3:1 on white and on the header)
//  (f) Kids' Corner: each library look has a picture card (three pictures, three colours, its name)
//  (g) the Units tab's unit pages follow the look; Plain gives the starter's colours
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 🎨 NBTHEME (2026-12-15) draws on top of a picked look; this test checks the look as the colour swap, so it takes NBTHEME out first
// 🖼️ NBLOOKSHOW / NBLOOKCARD (the picture picker, 2026-12-15) build on the looks; both are taken out first, with NBTHEME
const LSO = require("./test_fixtures/nb_lookshow_out.js");
// 🎉 LOOKFUN (eight more looks and the themed 1st–2nd daily page, 2026-12-23) adds to the shelf this test counts; it is taken out first (its own test: test_look_fun.js)
const SRC = require("./test_fixtures/nb_theme_out.js").nb(LSO.nb(// 🧒 YOUNGPAGE (2026-12-24, test_young_page.js): the 1st–2nd library pages sized for a 6 to 7 year old (bigger type, short directions, double lines) are taken out of notebooks.js first
require("./test_fixtures/look_fun_out.js").nb(require("./test_fixtures/young_page_out.js").nb(require("./test_fixtures/nb_trail_out.js").nb(rd("notebooks.js")))))), IX = LSO.out(rd("index.html"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const S0 = "  // NBLOOKS_START", E0 = "  // NBLOOKS_END\n", B0 = SRC.indexOf(S0), B1 = SRC.indexOf(E0);
ok("one NBLOOKS block, right after the page library's end", B0 > 0 && B1 > B0 && SRC.indexOf("NBLOOKS_START", B0 + 20) < 0 && SRC.slice(0, B0).endsWith("  // NBLIB_END\n"));
const BLK = SRC.slice(B0, B1 + E0.length);
const BASE = SRC.slice(0, B0) + SRC.slice(B1 + E0.length);
ok("nothing outside the block mentions it", !/NBLOOKS|nlk[A-Z]|NLK_/.test(BASE));
ok("the block dates the plan and Andrew's word", /2026-12-11/.test(BLK) && /phase 6/.test(BLK) && /2026-12-15/.test(BLK));
ok("no kid or family name in the block's code", !NAMES.test(code(BLK)), (code(BLK).match(NAMES) || [])[0]);
ok("no DOM, no Firebase, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\./i.test(code(BLK)));
ok("index.html: no 🔀, and nothing of this block", IX.indexOf("\u{1F500}") < 0 && !/NBLOOKS|nlk[A-Z]/.test(IX));

// ── loading both trees ─────────────────────────────────────────────────────────────────────────────────────
const TYPES = { zara: "g4", ben: "lib12", cam: "lib34", dee: "lib56", sam: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "🔬 Science — Plants", "📓 Closing Notebook"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":15 AM", mom: i === 2 ? "required" : "" }))));
const UNIT = { id: "u1", title: "Rivers", emoji: "🌊", learning: [{ name: "The Nile", emoji: "🏞️", bio: "The longest river in Africa." }], learned: [], next: [], days: { tuesday: true } };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: "", weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, units: [UNIT], personal: { name: "Kid Example", address: ["1 Elm St"] } }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.dailyGramsCursor, o.warnings, o.wordCursor]) : "null");
const gen = (N, kid, extra) => { try { return both(N.generate(kid, ctxFor(kid, extra))); } catch (e) { return "THROW " + e.message; } };

// ── (b) nothing changes until a look is picked ─────────────────────────────────────────────────────────────
console.log("(b) byte for byte until a look is picked");
const LIBKIDS = ["ben", "cam", "dee", "sam"];
const CASES = Object.keys(NB.GENERATORS).map((k) => [k, {}]).concat([["zed", {}], ["zed", { notebookTheme: "shark" }], ["zara", {}], ["zara", { notebookTheme: "lb-ocean" }]],
  LIBKIDS.map((k) => [k, {}]), LIBKIDS.map((k) => [k, { notebookTheme: "lb-plain" }]), LIBKIDS.map((k) => [k, { notebookTheme: "shark" }]), [["lucy", { notebookTheme: "lb-space" }], ["julian", { notebookTheme: "lb-space" }]]);
for (const [kid, extra] of CASES) for (const tab of [false, true]) {
  const a = gen(NB, kid, Object.assign({ nbPageTags: tab }, extra)), b = gen(OLD, kid, Object.assign({ nbPageTags: tab }, extra));
  ok(kid + (extra.notebookTheme ? " " + extra.notebookTheme : "") + (tab ? " (tablet)" : " (paper)") + ": byte for byte", a === b && !/^THROW/.test(a), [a.length, b.length, a.slice(0, 80)]);
}
for (const kid of Object.keys(NB.GENERATORS).concat(["zed", "zara"])) ok(kid + ": its look choices as before", J(NB.notebookOptions(kid, {})) === J(OLD.notebookOptions(kid, {})) && J(NB.notebookOptions(kid, { notebookTheme: "lb-ocean" })) === J(OLD.notebookOptions(kid, { notebookTheme: "lb-ocean" })));
ok("every Pre-K look's picture card as before", Object.keys(NB.themes).every((k) => J(NB.lookCard(k)) === J(OLD.lookCard(k))));
ok("a key that isn't a look still has no card", [undefined, null, "", "nope", "lb-", "lb-nope", "toString", "__proto__"].every((k) => NB.lookCard(k) === null));

// ── (c) the shelf ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(c) each band's looks");
const keysOf = (kid, opt) => NB.notebookOptions(kid, opt || {}).looks.map((l) => l.key);
const YOUNG = ["lb-plain", "lb-ocean", "lb-forest", "lb-space", "lb-sunset", "lb-berry", "lb-sports", "lb-garden"];
const OLDER = ["lb-plain", "lb-navy", "lb-evergreen", "lb-midnight", "lb-ember", "lb-plum", "lb-team", "lb-graphite"];
ok("1st–2nd and 3rd–4th: Plain, then seven kids' looks", J(keysOf("ben")) === J(YOUNG) && J(keysOf("cam")) === J(YOUNG), keysOf("ben"));
ok("5th–6th and 7th–8th: Plain, then seven grown-up looks", J(keysOf("dee")) === J(OLDER) && J(keysOf("sam")) === J(OLDER), keysOf("sam"));
ok("every look has a name with its picture first", NB.notebookOptions("ben", {}).looks.concat(NB.notebookOptions("sam", {}).looks).every((l) => /^\S+ [A-Z][a-z]+$/.test(l.label)), NB.notebookOptions("sam", {}).looks.map((l) => l.label));
ok("nothing saved → Plain is on", NB.notebookOptions("ben", {}).current === "lb-plain" && NB.notebookOptions("sam", {}).current === "lb-plain");
ok("a saved look is on (any letter case)", NB.notebookOptions("ben", { notebookTheme: "lb-space" }).current === "lb-space" && NB.notebookOptions("sam", { notebookTheme: "LB-Graphite" }).current === "lb-graphite");
ok("moving up an age group keeps the colours: Ocean → Navy, Sports → Team, and back", NB.notebookOptions("dee", { notebookTheme: "lb-ocean" }).current === "lb-navy" && NB.notebookOptions("sam", { notebookTheme: "lb-sports" }).current === "lb-team" && NB.notebookOptions("cam", { notebookTheme: "lb-midnight" }).current === "lb-space");
ok("a look with no twin the band can wear → Plain (Garden at 7th–8th, Graphite at 1st–2nd)", NB.notebookOptions("sam", { notebookTheme: "lb-garden" }).current === "lb-plain" && NB.notebookOptions("ben", { notebookTheme: "lb-graphite" }).current === "lb-plain");
ok("a Pre-K look's key on a library notebook → Plain", NB.notebookOptions("ben", { notebookTheme: "shark" }).current === "lb-plain");

// ── (d) a look paints the notebook ────────────────────────────────────────────────────────────────────────
console.log("(d) a look paints the whole notebook");
const PLAIN = ["#1e293b", "#0f766e", "#0d9488", "#115e59", "#f0fdfa", "#99f6e4", "#cbd5e1", "#f8fafc"];
const noHex = (h) => String(h).replace(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g, "#").replace(/<span style="font-size:17px;letter-spacing:3px;margin-right:10px;vertical-align:-2px;">[^<]*<\/span>/g, "");
const pagesOf = (h) => (String(h).match(/<div class="page"/g) || []).length;
const heads = (h) => (String(h).match(/font-size:14px;color:[^;]+;line-height:1\.3;white-space:nowrap">/g) || []).length;
for (const [kid, look, row] of [["ben", "lb-ocean", "🐳🐠🐙"], ["cam", "lb-garden", "🌸🐝🌷"], ["dee", "lb-team", null], ["sam", "lb-graphite", null], ["sam", "lb-midnight", null]]) {
  const p = NB.generate(kid, ctxFor(kid)), o = NB.generate(kid, ctxFor(kid, { notebookTheme: look }));
  const left = PLAIN.filter((c) => new RegExp(c + "(?![0-9a-f])", "i").test(o.student) || new RegExp(c + "(?![0-9a-f])", "i").test(o.parent));
  ok(kid + " " + look + ": none of the plain look's colours left, student or parent", left.length === 0, left);
  ok(kid + " " + look + ": the same pages and the same words", pagesOf(o.student) === pagesOf(p.student) && pagesOf(o.parent) === pagesOf(p.parent) && noHex(o.student) === noHex(p.student) && noHex(o.parent) === noHex(p.parent));
  const pics = (o.student.match(/letter-spacing:3px;margin-right:10px;vertical-align:-2px;">([^<]*)</g) || []);
  if (row) ok(kid + " " + look + ": its pictures in every library page header", pics.length === heads(o.student) && pics.length >= 6 && pics.every((x) => x.indexOf(row) >= 0), [pics.length, heads(o.student)]);
  else ok(kid + " " + look + ": a grown-up look has no pictures", pics.length === 0);
  ok(kid + " " + look + ": the places to save are the plain notebook's", J([o.numberLadderCursor, o.readingCursor, o.dailyGramsCursor, o.wordCursor]) === J([p.numberLadderCursor, p.readingCursor, p.dailyGramsCursor, p.wordCursor]));
}
const tab = NB.generate("ben", ctxFor("ben", { notebookTheme: "lb-forest", nbPageTags: true })), tab0 = NB.generate("ben", ctxFor("ben", { nbPageTags: true }));
ok("the tablet copy wears the look too, with the same page tags", !/#0f766e/i.test(tab.student) && J(tab.student.match(/data-nbt-[a-z]+="[^"]*"/g)) === J(tab0.student.match(/data-nbt-[a-z]+="[^"]*"/g)));
ok("the parent guide gets the colours but no pictures", (NB.generate("ben", ctxFor("ben", { notebookTheme: "lb-ocean" })).parent.match(/letter-spacing:3px;margin-right:10px/g) || []).length === 0);

// ── (e) contrast ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(e) every look reads as well as the plain one");
const lum = (h) => { h = h.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0); };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const PALS = new Function(BLK + "\nreturn { NLK_LOOKS: NLK_LOOKS, NLK_FROM: NLK_FROM };")();
const plain = PALS.NLK_FROM;
ok("the plain look itself meets the rules (the bar every look is held to)", cr(plain.dark, "#ffffff") >= 14 && cr(plain.main, "#ffffff") >= 4.5 && cr(plain.accent, "#ffffff") >= 3 && cr(plain.accent, plain.dark) >= 3);
for (const l of PALS.NLK_LOOKS.filter((x) => x.pal)) {
  const p = l.pal;
  ok(l.label + ": ink/header " + cr(p.dark, "#ffffff").toFixed(1) + ":1, main " + cr(p.main, "#ffffff").toFixed(1) + ":1, deep " + cr(p.deep, "#ffffff").toFixed(1) + ":1, accent " + cr(p.accent, "#ffffff").toFixed(1) + " / " + cr(p.accent, p.dark).toFixed(1),
    cr(p.dark, "#ffffff") >= 14 && cr(p.main, "#ffffff") >= 4.5 && cr(p.deep, "#ffffff") >= 4.5 && cr(p.accent, "#ffffff") >= 3 && cr(p.accent, p.dark) >= 3 && cr(p.line, "#ffffff") < 1.6 && cr(p.pale, "#ffffff") < 1.1 && cr(p.wash, "#ffffff") < 1.15);
  ok(l.label + ": all eight colours given, each a 6-digit hex", Object.keys(plain).every((r) => /^#[0-9a-f]{6}$/.test(p[r] || "")));
}

// ── (f) Kids' Corner cards ────────────────────────────────────────────────────────────────────────────────
console.log("(f) Kids' Corner picture cards");
const shelf = NB.notebookOptions("ben", {}).looks.concat(NB.notebookOptions("sam", {}).looks);
ok("every library look has a card: three pictures, three colours, its own name", shelf.every((l) => { const c = NB.lookCard(l.key); return c && c.key === l.key && c.row.length === 3 && c.emoji === c.row[0] && c.colors.length === 3 && c.colors.every((x) => /^#[0-9a-f]{6}$/.test(x)) && c.label === l.label; }), shelf.map((l) => NB.lookCard(l.key)));
ok("no child's name in a card", shelf.every((l) => !NAMES.test(J(NB.lookCard(l.key)))));
ok("the Kids' Corner's key check (index.html _nlpOkKey) accepts every look key", (() => { const m = /function _nlpOkKey\(k\)\{ return typeof k==="string"&&(\/[^/]+\/)\.test\(k\); \}/.exec(IX); if (!m) return false; const re = eval(m[1]); return shelf.every((l) => re.test(l.key)); })());

// ── (g) the Units tab ──────────────────────────────────────────────────────────────────────────────────────
console.log("(g) unit pages follow the look");
const T0 = NB.unitPageTheme("ben", {}), TO = OLD.unitPageTheme("ben", {}), TF = NB.unitPageTheme("ben", { notebookTheme: "lb-forest" }), TG = NB.unitPageTheme("sam", { notebookTheme: "lb-graphite" });
ok("Plain → the starter's unit colours, as before", J(T0) === J(TO) && J(NB.unitPageTheme("sam", { notebookTheme: "lb-plain" })) === J(OLD.unitPageTheme("sam", {})));
ok("a look → its colours on the unit pages", TF.GM === "#15803d" && TF.GD === "#14301f" && TG.GM === "#3f3f46" && Object.keys(TF).length === Object.keys(T0).length);
ok("other notebooks' unit colours unchanged", ["lucy", "ellis", "lincoln", "julian", "zed", "zara"].every((k) => J(NB.unitPageTheme(k, {})) === J(OLD.unitPageTheme(k, {}))));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

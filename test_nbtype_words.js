// 🤖 NBTYPE_WORDS — the 4th-grade notebook's words for another family's child (Andrew 2026-12-15: "yes" to the new-kid fix order,
// step 5 "fix the 4th-grade wording that still says Howe Academy"; the walk found the 🤖 4th grade type "prints 'Howe Academy' +
// Autobot wording for another family"). Run: node test_nbtype_words.js
//  (a) the marks: one NBTYPE_WORDS block before the 4th-grade builder, one marked line at its end; no DOM, no Firebase; writes nothing
//  (b) notebooks.js, this tree vs the tree with it taken back out (test_fixtures/nb_bb_out.js, no git): every built-in notebook
//      (the 4th-grade one's own child among them), the starter, a Pre-K look and the library notebooks — byte for byte, paper and
//      tablet, whatever the family's name is
//  (c) another family's child on the 🤖 4th grade: the family's own name where "Howe Academy" printed (family-config.js, or the
//      context's); none known → no school word and no stray dot; the name is escaped; the same family → the same words as before
//  (d) the page furniture and the Brain Break / Creative pages: every swap's old words are really printed for the notebook's own
//      child and are gone for another child, with the new words in their place; no cartoon name left on any page; the
//      new word search holds its five words; the code-name box uses the child's own letters; nothing else on any page changes
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const BBO = require("./test_fixtures/nb_bb_out.js");
const SRC = require("./test_fixtures/el_plain_out.js").nb(rd("notebooks.js"))   /* 📓 ELPLAIN (2026-12-28, test_el_plain.js), the own child's plain words, is newer: taken out first */, IX = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const CARTOON = /autobot|transformer|optimus|bumblebee|cybertron|energon|decepticon|ironhide|ratchet|megatron|\bjazz\b|\bprime\b/i;

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const B0 = SRC.indexOf("  // NBTYPE_WORDS_START"), B1 = SRC.indexOf("  // NBTYPE_WORDS_END\n");
ok("one NBTYPE_WORDS block, right before the 4th-grade builder", B0 > 0 && B1 > B0 && SRC.indexOf("  // NBTYPE_WORDS_END\n  function generateEllis(ctx) {") === B1 && SRC.split("NBTYPE_WORDS_START").length === 2);
const BLK = SRC.slice(B0, B1), BC = code(BLK);
ok("the block says whose ask it is and the day", /Andrew 2026-12-15/.test(BLK) && /fix the 4th-grade wording that still says Howe Academy/.test(BLK));
const hooks = SRC.split("\n").filter((l) => /\/\/ NBTYPE_WORDS:/.test(l));
ok("one marked line, the last thing the 4th-grade builder does, only for another child", hooks.length === 1 && /^\s*if \(_elKid\) out = elOtherWords\(ctx, out\);/.test(hooks[0]) && SRC.indexOf(hooks[0] + "\n    return out;\n  }") > SRC.indexOf("  function generateEllis(ctx) {"));
ok("no DOM, no Firebase; the only thing asked of the page is the family's name", !/db\.ref|firebase|document\.|getElementById|localStorage|fetch\(/i.test(BC) && (BC.match(/window\.\w+/g) || []).every((m) => m === "window.HA_FAMILY"));
ok("the block writes nothing", !/\.set\(|\.update\(|\.remove\(/.test(BC));
ok("index.html has no word of it; no 🔀 in index.html", !/NBTYPE_WORDS|elOtherWords/.test(IX) && IX.indexOf("\u{1F500}") < 0);
ok("it is in the notebook notes", /## NBTYPE_WORDS/.test(rd("NOTES_notebook_hub_blocks.md")));

const BASE = BBO.nb(SRC);
ok("the baseline holds nothing of it", !/NBTYPE_WORDS|elOtherWords|elFamilyWord/.test(BASE));
const HOOK = "_internal: {", T_HOOK = HOOK + " EL_WORDS_OTHER: EL_WORDS_OTHER, EL_WS_ROWS_OTHER: EL_WS_ROWS_OTHER, elCodeLetters: elCodeLetters, EL_CODE_PREFIX: EL_CODE_PREFIX,";
const load = (s, fam, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; if (fam !== undefined) w.HA_FAMILY = { familyId: "x", familyName: fam }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const TYPES = { zara: "g4", ben: "lib12", sam: "lib78" };

// ── fixtures ──────────────────────────────────────────────────────────────────────────────────────
const DATES = { monday: "November 16, 2026", tuesday: "November 17, 2026", wednesday: "November 18, 2026", thursday: "November 19, 2026", friday: "November 20, 2026" };
const tasksFor = (who) => [].concat.apply([], Object.keys(DATES).map((d) => [{ who, day: d, title: "📖 Read", time: "9:00 AM" }, { who, day: d, title: "🧮 Math lesson", time: "9:30 AM", mom: "required" }]));
const ctxFor = (kid, x) => Object.assign({ weekNum: "week15", weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, nbKidName: kid.charAt(0).toUpperCase() + kid.slice(1),
  extraPages: {}, spelling: null, pace: [], prevSummary: null }, x || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J(Object.keys(o).filter((k) => k !== "student" && k !== "parent").sort().map((k) => [k, o[k]])) : "null");
const noImg = (h) => h.replace(/src="data:[^"]*"/g, 'src=""').replace(/url\(data:[^)]*\)/g, "url()");
const pagesOf = (h) => noImg(h).split('<div class="page"').slice(1);
const text = (h) => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

// ── (b) byte for byte ─────────────────────────────────────────────────────────────────────────────
console.log("(b) everything else prints the same");
for (const fam of [undefined, "Howe Academy", "Dewalt Family"]) {
  const NB = load(SRC, fam, TYPES), OLD = load(BASE, fam, TYPES);
  const G4 = Object.keys(NB.GENERATORS).find((k) => NB.GENERATORS[k].build && NB.GENERATORS[k].build.name === "generateEllis");
  const cases = Object.keys(NB.GENERATORS).map((k) => [k, {}]).concat([[G4, { notebookType: "g4" }], [G4, { kidName: "Zara" }], ["zed", {}], ["zed", { notebookTheme: "shark" }]]);
  const bad = [];
  for (const [kid, x] of cases) for (const tab of [false, true]) { const c = () => ctxFor(kid, Object.assign({ nbPageTags: tab }, x)); if (both(NB.generate(kid, c())) !== both(OLD.generate(kid, c()))) bad.push([kid, x, tab]); }
  ok("family name " + J(fam === undefined ? null : fam) + ": every built-in notebook (the 4th-grade one's own child too), the starter and a Pre-K look — byte for byte, paper and tablet (" + cases.length * 2 + " builds)", bad.length === 0, bad.slice(0, 3));
}
{
  const NB = load(SRC, "Howe Academy", TYPES), OLD = load(BASE, "Howe Academy", TYPES), a = NB.generate("zara", ctxFor("zara", { kidName: "Zara" })), b = OLD.generate("zara", ctxFor("zara", { kidName: "Zara" }));
  ok("another child in the same family: the school word is still that family's own", (a.student.match(/Howe Academy/g) || []).length === (b.student.match(/Howe Academy/g) || []).length && (a.parent.match(/Howe Academy/g) || []).length === (b.parent.match(/Howe Academy/g) || []).length && /Howe Academy · 4th Grade · Zara/.test(a.student));
}

// ── (c) the family's name ─────────────────────────────────────────────────────────────────────────
console.log("(c) another family's child: the family's own name");
const NB = load(SRC.replace(HOOK, T_HOOK), "Dewalt Family", TYPES), OLD = load(BASE, "Dewalt Family", TYPES), I = NB._internal;
const z = NB.generate("zara", ctxFor("zara", { kidName: "Zara" })), z0 = OLD.generate("zara", ctxFor("zara", { kidName: "Zara" }));
const own = load(SRC, "Howe Academy", TYPES), G4 = Object.keys(own.GENERATORS).find((k) => own.GENERATORS[k].build.name === "generateEllis"), e = own.generate(G4, ctxFor(G4));
ok("before: the page said Howe Academy to another family's child (what this fixes)", (z0.student.match(/Howe Academy/g) || []).length > 15 && (z0.parent.match(/Howe Academy/g) || []).length >= 2);
ok("now: no 'Howe Academy' anywhere in the child's copy or the parent's", !/Howe Academy/.test(z.student + z.parent) && !/\bHowe\b/.test(text(z.student + z.parent)));
ok("the family's name stands exactly where it stood: as many times, same pages", (z.student.match(/Dewalt Family/g) || []).length === (z0.student.match(/Howe Academy/g) || []).length && (z.parent.match(/Dewalt Family/g) || []).length === (z0.parent.match(/Howe Academy/g) || []).length);
ok("the week page: Dewalt Family · 4th Grade · Zara", /class="header-academy">Dewalt Family · 4th Grade · Zara</.test(z.student));
ok("the footers and the shared pages too (daily page, All About Me, parent guide)", /Dewalt Family · Daily Operations · Week 15/.test(z.student) && /Dewalt Family · Zara · Keep this private/.test(z.student) && /Dewalt Family · Parent Guide · Answer Keys/.test(z.parent));
ok("same page count, same other fields (the places to save)", pagesOf(z.student).length === pagesOf(z0.student).length && pagesOf(z.parent).length === pagesOf(z0.parent).length && J(Object.keys(z).sort()) === J(Object.keys(z0).sort()) &&
  Object.keys(z).filter((k) => k !== "student" && k !== "parent").every((k) => J(z[k]) === J(z0[k])));
{
  const NN = load(SRC, undefined, TYPES), n = NN.generate("zara", ctxFor("zara", { kidName: "Zara" })), t = text(n.student + n.parent);
  ok("no family name known: the school word is left off, with no stray dot", !/Howe Academy/.test(n.student + n.parent) && /class="header-academy">4th Grade · Zara</.test(n.student) && /class="footer-text">Daily Operations · Week 15/.test(n.student) && !/· ·|>\s*· /.test(n.student + n.parent) && !/ · · /.test(t));
  const c = NN.generate("zara", ctxFor("zara", { kidName: "Zara", familyName: "Pine Hill School" }));
  ok("the context's familyName is used when the app passes one", /class="header-academy">Pine Hill School · 4th Grade · Zara</.test(c.student));
  const x = load(SRC, "A<b>&Co", TYPES).generate("zara", ctxFor("zara", { kidName: "Zara" }));
  ok("the family's name is escaped", /class="header-academy">A&lt;b&gt;&amp;Co · 4th Grade · Zara</.test(x.student) && x.student.indexOf("A<b>&Co") < 0);
  const blank = load(SRC, "   ", TYPES).generate("zara", ctxFor("zara", { kidName: "Zara" }));
  ok("a blank family name counts as none", both(blank) === both(n));
}

// ── (d) the page furniture and the Brain Break / Creative pages ─────────────────────────────────────
console.log("(d) the cartoon's names");
const eAll = noImg(e.student + e.parent), zAll = noImg(z.student + z.parent);
const SW = I.EL_WORDS_OTHER;
ok("the swap list: pairs of different text, no old text twice", SW.length >= 30 && SW.every((p) => p.length === 2 && p[0] && p[1] && p[0] !== p[1]) && new Set(SW.map((p) => p[0])).size === SW.length);
const notPrinted = SW.filter((p) => eAll.indexOf(p[0]) < 0);
ok("every swap's old words are really printed in the notebook's own child's copy (a changed page would be caught here)", notPrinted.length === 0, notPrinted.map((p) => p[0].slice(0, 40)));
const still = SW.filter((p) => zAll.indexOf(p[0]) >= 0), missing = SW.filter((p) => zAll.indexOf(p[1]) < 0);
ok("for another child every one is gone, and its new words are printed", still.length === 0 && missing.length === 0, still.concat(missing).map((p) => p[0].slice(0, 40)));
ok("no new text holds a cartoon name or a family's", SW.every((p) => !CARTOON.test(p[1]) && !/howe/i.test(p[1])) && !CARTOON.test(J(I.EL_WS_ROWS_OTHER)) && !CARTOON.test(J(I.EL_CODE_PREFIX)));
const zp = pagesOf(z.student), ep = pagesOf(e.student);
const isDaily = (p) => /Daily Operations/.test(p), isBb = (p) => /Training Simulation · Week/.test(p), isCr = (p) => /Creative Launch/.test(p);
ok("five Brain Breaks and one Creative page, as for the notebook's own child", zp.filter(isBb).length === 5 && zp.filter(isCr).length === 1 && ep.filter(isBb).length === 5);
const leftOutside = zp.filter((p) => !isDaily(p)).map((p) => (text(p).match(CARTOON) || [])[0]).filter(Boolean);
ok("no cartoon name on any page but the daily pages (week page, Brain Breaks, Creative page, extra pages)", leftOutside.length === 0, leftOutside);
ok("the notebook's own child still has them (nothing was taken from that notebook)", ep.filter(isBb).every((p) => CARTOON.test(text(p))) && /Autobots Roll Out 🤖/.test(e.student) && /Howe Academy · 4th Grade · Samuel Ellis Howe/.test(e.student));
const furniture = (p) => (p.match(/<div class="(header-academy|page-footer)">[\s\S]*?<\/div>/g) || []).join(" ") + (p.match(/alt="[^"]*"/g) || []).join(" ");
ok("every page's header line, footer and picture label is free of them — the daily pages too", zp.concat(pagesOf(z.parent)).every((p) => !CARTOON.test(furniture(p))) && /Robots On Duty 🤖/.test(z.student) && /Robots On Duty 🤖/.test(z.parent));
ok("the daily Language / Math / Word boxes are free of them too (NBTYPE_BANKS, test_nbtype_banks.js)", zp.filter(isDaily).length === 5 && zp.filter(isDaily).every((p) => !CARTOON.test(text(p))));
// the word search
const rows = I.EL_WS_ROWS_OTHER, lines = rows.concat(rows[0].split("").map((_, x) => rows.map((r) => r.charAt(x)).join("")));
ok("the new word search: 10 × 10 capitals, and CIRCUIT, BATTERY, LASER, ARMOR, ROBOT are in it across or down", rows.length === 10 && rows.every((r) => /^[A-Z]{10}$/.test(r)) && ["CIRCUIT", "BATTERY", "LASER", "ARMOR", "ROBOT"].every((w) => lines.some((l) => l.indexOf(w) >= 0)));
const cells = (p) => (p.match(/<td class="ws-cell">([A-Z])<\/td>/g) || []).map((m) => m.slice(-6, -5)).join("");
ok("it is the grid printed on each Brain Break, and its list names those five words", zp.filter(isBb).every((p) => cells(p) === rows.join("") && ["CIRCUIT", "BATTERY", "LASER", "ARMOR", "ROBOT"].every((w) => p.indexOf(">" + w + "</span>") > 0)));
ok("the scrambles are the new words' letters", [["RSLEA", "LASER"], ["TYBERAT", "BATTERY"], ["TICCIRU", "CIRCUIT"]].every(([s, w]) => s !== w && s.split("").sort().join("") === w.split("").sort().join("") && SW.some((p) => p[1].indexOf(">" + s + "<") > 0)));
// the code-name box
ok("code-name letters: the first three different letters of the child's name; a short name is filled out", J(I.elCodeLetters("Zara")) === '["Z","A","R"]' && J(I.elCodeLetters("Makenzie")) === '["M","A","K"]' && J(I.elCodeLetters("Al")) === '["A","L","E"]' && J(I.elCodeLetters("")) === '["E","S","H"]' && J(I.elCodeLetters("Élodie-9")) === '["L","O","D"]');
ok("every letter has a prefix", "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").every((c) => /^[A-Z]{3,8}$/.test(I.EL_CODE_PREFIX[c]) && I.EL_CODE_PREFIX[c].charAt(0) === c));
const crz = zp.filter(isCr)[0], cre = ep.filter(isCr)[0];
ok("Zara's Creative page: Z → ZOOM, A → ALPHA, R → ROCKET, and 'the letters of your name'", [["Z", "ZOOM"], ["A", "ALPHA"], ["R", "ROCKET"]].every(([c, w]) => crz.indexOf('color:var(--tf-red);">' + c + "</td>") > 0 && crz.indexOf('color:var(--tf-dark);">' + w + "</td>") > 0) && /Use the letters of your name to build a code name!/.test(crz) && !/STEALTH|HYPER|ELECTRO/.test(crz) && !/[\u0001\u0002]/.test(z.student + z.parent));
ok("the notebook's own child keeps E · S · H", [["E", "ELECTRO"], ["S", "STEALTH"], ["H", "HYPER"]].every(([c, w]) => cre.indexOf('color:var(--tf-red);">' + c + "</td>") > 0 && cre.indexOf('color:var(--tf-dark);">' + w + "</td>") > 0));
// nothing else changes: undo the swaps by hand on the old build and compare
{
  const sw = (h, a, b) => h.split(a).join(b);
  const redo = (h) => {
    h = sw(h, "Howe Academy", "Dewalt Family");
    const g = (rs) => rs.map((r) => "<tr>" + r.split("").map((ch) => '<td class="ws-cell">' + ch + "</td>").join("") + "</tr>").join("");
    h = sw(h, g(["ENERGONABC", "AUTOBOTPQR", "DFGHIJKRIM", "LMNOPQRIKE", "ZYXWVUTMST", "TARMORUEVW", "ROBOTCDAFG", "HIJKLMNROP", "QRSTUVWOXY", "ZABCDEFRGH"]), g(rows));
    SW.forEach((p) => { h = sw(h, p[0], p[1]); });
    [["E", "ELECTRO", "Z", "ZOOM"], ["S", "STEALTH", "A", "ALPHA"], ["H", "HYPER", "R", "ROCKET"]].forEach(([a, b, c, d]) => { h = sw(sw(h, 'color:var(--tf-dark);">' + b + "</td>", 'color:var(--tf-dark);">\u0003' + d + "</td>"), 'color:var(--tf-red);">' + a + "</td>", 'color:var(--tf-red);">\u0003' + c + "</td>"); });
    return sw(h, "\u0003", "");
  };
  ok("nothing else on any page changes: the old build with exactly these swaps made by hand is the new build", redo(z0.student) === z.student && redo(z0.parent) === z.parent);
}
ok("a look picked for the child still paints the notebook", (() => { const o = NB.notebookOptions("zara", {}); const p = NB.generate("zara", ctxFor("zara", { kidName: "Zara", notebookTheme: o.looks[1].key })); return p.student !== z.student && !/Howe Academy/.test(p.student) && /Robots On Duty/.test(p.student); })());
ok("the library notebooks never say Howe Academy either", ["ben", "sam"].every((k) => !/Howe Academy/.test(both(NB.generate(k, ctxFor(k, { kidName: "Kid", grade: k === "ben" ? "2nd Grade" : "7th Grade" }))))));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

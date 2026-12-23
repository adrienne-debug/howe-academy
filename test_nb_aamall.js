// 🙋 NBAAMALL — the Notebook tab's personal-info form (name, address, Mom's and Dad's phones) for every child whose notebook prints an
// All About Me page (2026-12-13): Lincoln, Ellis and Lucy as before, plus any child Mom put on a shared notebook (🤖 4th grade,
// 📚 1st–2nd, 📚 7th–8th), so their page prints filled in. Run: node test_nb_aamall.js
//  (a) the marks: one NBAAMALL block in renderNotebook, and the form's test reads it; no 🔀 in index.html
//  (b) who gets the form: the three grade notebooks, and a child on 🤖 4th / 📚 1st–2nd / 📚 7th–8th — not a 📓 Starter or Pre-K child
//  (c) the Notebook tab's form, drawn: the same form for Lincoln, Ellis and Lucy as before (byte for byte), the form for a child on a
//      shared notebook, and the old "no personal info needed" line for a Starter / Pre-K child
//  (d) the saved info reaches each shared notebook's All About Me page (the context hands it on for any child)
"use strict";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 🌱 LIBUNITRULE (2026-12-23, test_lib_unit_rule.js): the 1st–2nd pages that wait for a unit are taken out of notebooks.js first
const IX = require("./test_fixtures/nb_ampath_out.js").out(rd("index.html")), SRC = require("./test_fixtures/lib_unit_rule_out.js").nb(rd("notebooks.js"));   // 🙋 NBAMPATH (2026-12-15, test_nb_ampath.js) also opens the form for a child on the About Me path — taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };

// ── (a) the marks ──
console.log("(a) the marks");
const B0 = IX.indexOf("  // NBAAMALL_START"), B1 = IX.indexOf("  // NBAAMALL_END\n");
const R0 = IX.indexOf("function renderNotebook(el){"), R1 = IX.indexOf("\n}\n", R0);
ok("one NBAAMALL block, inside renderNotebook", B0 > R0 && B1 > B0 && B1 < R1 && IX.indexOf("NBAAMALL_START", B0 + 20) < 0);
ok("the form opens on the block's answer", IX.slice(B1, B1 + 80).indexOf("if(nbAamOn){") >= 0);
ok("the block dates the change", /2026-12-13/.test(IX.slice(B0, B1)));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
ok("the block writes nothing (no db, no storage)", !/db\.ref|HA_LS|localStorage|\.set\(|\.update\(/.test(IX.slice(B0, B1)));

// ── (b) who gets the form ──
console.log("(b) who gets the form");
const TYPES = { zara: "g4", ben: "lib12", sam: "lib78" };
const loadNB = (src) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", src))(w, undefined); return w.HoweNotebooks; };
const NB = loadNB(SRC);
// 📚 1st–2nd's All About Me page comes with the 1st–2nd page slice (PR 711); when that notebooks.js is here (its branch fetched, or
// merged), the 1st–2nd child must get the form and a filled-in page too
let NB12 = null; { const cp = require("child_process"); for (const ref of ["origin/claude/project-thread-z65p2m"]) { try { NB12 = loadNB(cp.execSync("git show " + ref + ":notebooks.js", { cwd: __dirname, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] })); } catch (e) {} } }
const has12 = (N) => (N.notebookOptions("ben", {}).extraPages || []).some((p) => p.key === "allAboutMe");
if (has12(NB)) NB12 = NB;
const LINE = IX.slice(B0, B1).split("\n").filter((l) => /const nbAamOn=/.test(l))[0];
const aamOn = (meta, sel, types, N) => (new Function("meta", "sel", "nbTypeOf", "nbLookOpts", LINE + "\nreturn nbAamOn;"))(meta, sel, (k) => (types || {})[k] || "", (k) => (N || NB).notebookOptions(k, {}));
ok("Lincoln, Ellis, Lucy: yes", ["lincoln", "ellis", "lucy"].every((k) => aamOn({ k, aam: true }, k, TYPES) === true));
ok("Julian and Caleb (Pre-K / K): no", ["julian", "caleb"].every((k) => aamOn({ k, aam: false }, k, TYPES) === false));
ok("a child on 🤖 4th grade: yes", aamOn({ k: "zara", aam: false, generic: true }, "zara", TYPES) === true);
ok("a child on 📚 1st–2nd: only once that notebook has an All About Me page", aamOn({ k: "ben", aam: false, generic: true }, "ben", TYPES) === has12(NB));
if (NB12) ok("…and with the 1st–2nd page slice: yes", aamOn({ k: "ben", aam: false, generic: true }, "ben", TYPES, NB12) === true); else console.log("  skip - the 1st–2nd page slice isn't here (fetch its branch to check it)");
ok("a child on 📚 7th–8th: yes", aamOn({ k: "sam", aam: false, generic: true }, "sam", TYPES) === true);
ok("a 📓 Starter child (no shared notebook): no", aamOn({ k: "zed", aam: false, generic: true }, "zed", TYPES) === false);
ok("no nbTypeOf (older page): only the three", (new Function("meta", "sel", LINE + "\nreturn nbAamOn;"))({ k: "sam", generic: true }, "sam") === false);

// ── (c) the form, drawn ──
console.log("(c) the form, drawn");
const F0 = IX.indexOf('  let formHtml="";', R0), F1 = IX.indexOf("  // Lincoln-only", F0);
const FORM = IX.slice(F0, F1), FORM_OLD = require("./test_fixtures/nb_aamall_out.js").out("// NBAAMALL_START\n" + FORM).replace("// NBAAMALL_START\n", "");
ok("the fixture takes the block back out cleanly", FORM_OLD.indexOf("NBAAMALL") < 0 && FORM_OLD.indexOf("if(meta.aam){") >= 0);
const draw = (src, meta, sel, types, personal, N) => (new Function("meta", "sel", "nbTypeOf", "notebookPersonal", "cap", "nbLadStarter", "nbLookOpts",
  'const esc=v=>String(v==null?"":v).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");\n' + src + "\nreturn formHtml;"))(
  meta, sel, (k) => (types || {})[k] || "", personal || {}, (s) => s.charAt(0).toUpperCase() + s.slice(1), () => false, (k) => (N || NB).notebookOptions(k, {}));
const P = { lincoln: { name: "L N", address: "1 A St", mom_phone: "555", dad_phone: "556" }, ben: { name: "Ben Q", address: "2 B St", mom_phone: "557", dad_phone: "" } };
for (const k of ["lincoln", "ellis", "lucy"]) ok(cap(k) + ": the form, byte for byte as before", draw(FORM, { k, aam: true }, k, TYPES, P) === draw(FORM_OLD, { k, aam: true }, k, TYPES, P) && /Save info/.test(draw(FORM, { k, aam: true }, k, TYPES, P)));
for (const k of ["julian", "caleb"]) ok(cap(k) + ": the same line as before", draw(FORM, { k, aam: false }, k, TYPES, P) === draw(FORM_OLD, { k, aam: false }, k, TYPES, P) && !/Save info/.test(draw(FORM, { k, aam: false }, k, TYPES, P)));
ok("📓 Starter child: the same line as before", draw(FORM, { k: "zed", aam: false, generic: true }, "zed", TYPES, P) === draw(FORM_OLD, { k: "zed", aam: false, generic: true }, "zed", TYPES, P) && /no personal info needed/.test(draw(FORM, { k: "zed", aam: false, generic: true }, "zed", TYPES, P)));
const P2 = Object.assign({ sam: P.ben }, P);
const ben = draw(FORM, { k: "sam", aam: false, generic: true }, "sam", TYPES, P2);
ok("a child on 📚 7th–8th: the form, with their saved info and their own field ids", /All About Me/.test(ben) && ben.indexOf("nbSavePersonal('sam')") >= 0 &&
  /id="nbp-name-sam" value="Ben Q"/.test(ben) && /id="nbp-addr-sam" value="2 B St"/.test(ben) && /id="nbp-mom-sam" value="557"/.test(ben) && /id="nbp-dad-sam" value=""/.test(ben), ben.slice(0, 300));
ok("…and no 'no personal info needed' line", !/no personal info needed/.test(ben));
if (NB12) ok("a child on 📚 1st–2nd (with its page slice): the form with their saved info", /id="nbp-name-ben" value="Ben Q"/.test(draw(FORM, { k: "ben", aam: false, generic: true }, "ben", TYPES, P, NB12)));
for (const k of ["zara", "sam"]) ok(k + " (shared notebook): the form, blank to fill in", /id="nbp-name-/.test(draw(FORM, { k, aam: false, generic: true }, k, TYPES, {})) && /Save info/.test(draw(FORM, { k, aam: false, generic: true }, k, TYPES, {})));
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ── (d) the saved info reaches the page ──
console.log("(d) the saved info reaches the page");
const C0 = IX.indexOf("function haNbContext(kid){"), CTX = IX.slice(C0, IX.indexOf("\n}\n", C0));
const PB = CTX.slice(CTX.indexOf("let personal=null;"), CTX.indexOf("// Real \"last week\""));
const personalFor = (kid, np) => (new Function("kid", "notebookPersonal", PB + "\nreturn personal;"))(kid, np);
ok("the context hands any child's saved info on (not only the three)", JSON.stringify(personalFor("ben", P)) === JSON.stringify({ name: "Ben Q", address: "2 B St", mom_phone: "557", dad_phone: "" }));
ok("…and nothing when nothing is saved", personalFor("sam", P) === null);
const DATES = { monday: "Dec 7", tuesday: "Dec 8", wednesday: "Dec 9", thursday: "Dec 10", friday: "Dec 11" };
const PI = { name: "Robin Q Example", address: "42 Maple Lane", mom_phone: "555-0101", dad_phone: "555-0102" };
for (const [k, N] of [["zara", NB], ["sam", NB]].concat(NB12 ? [["ben", NB12]] : [])) {
  let h = ""; try { h = N.generate(k, { nbKidName: cap(k), kidName: cap(k), grade: "", weekNum: "week15", weekDates: "Dec 7–11, 2026", weekData: { dates: DATES, tasks: [] }, extraPages: {}, personal: PI }).student; } catch (e) { h = "THROW " + e.message; }
  ok(k + " (" + TYPES[k] + "): All About Me prints the saved name, address and phones", /All About Me/.test(h) && h.indexOf("Robin Q Example") >= 0 && h.indexOf("42 Maple Lane") >= 0 && h.indexOf("555-0101") >= 0 && h.indexOf("555-0102") >= 0, h.slice(0, 200));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

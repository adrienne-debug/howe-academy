// 📓 NBTYPE — a notebook that isn't tied to one child (her yes 2026-12-11, step 2 "Un-name the notebooks" of the notebook master
// plan): Mom picks the 4th-grade notebook for a child with no notebook of their own. Run: node test_nbtype.js
//  (a) the marks: two NBTYPE blocks in notebooks.js, one NBTYPE_WIRE block in index.html, its hooks; no 🔀
//  (b) notebooks.js, this tree vs the tree with NBTYPE taken back out (exact text, each found once — no git): every built-in
//      notebook, the starter and a Pre-K look, byte for byte, paper and tablet, with and without a type picked for a built-in kid
//  (c) a child on the 4th-grade notebook: the 4th-grade builder, their name (title, header, All About Me, last-week line), only
//      their own tasks, their extra pages, the 4th-grade looks, the ladders the 4th-grade notebook prints, its unit colours;
//      no other child's words anywhere; an unknown or empty type = the starter; the app's window.haNbTypeOf is asked
//  (d) index.html NBTYPE_WIRE run on its own: Mom only, one targeted field (set / removed), nothing under ?dryrun=1, nothing for
//      a child with their own notebook or an unknown key; the Customize-card row; the chip label
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 📓 ELPLAIN (2026-12-28, test_el_plain.js) gives the notebook's own child plain words; taken out first, so these stay about another family's child
// 🌱 NBWAITNOTE (2026-12-23, test_nb_wait_note.js): the app's list of waiting pages names these builders' helpers, taken out of notebooks.js first
const SRC = require("./test_fixtures/nb_wait_note_out.js").nb(require("./test_fixtures/testprep_out.js").nb(require("./test_fixtures/el_plain_out.js").nb(rd("notebooks.js")))), IX = require("./test_fixtures/nb_setup_out.js").out(require("./test_fixtures/testprep_out.js").out(rd("index.html")));   // ✨ NBSETUP (2026-12-15, test_nb_setup.js): its row sits between Grade and Notebook on the Customize card — taken out first   // 📝 TESTPREP (2026-12-27, test_testprep.js): Test prep taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const load = (s, w) => { w = w || {}; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };

// ── (a) the marks ────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
ok("notebooks.js: the names block and the types block, each marked start and end",
  SRC.split("// NBTYPE_START (names)").length === 2 && SRC.split("// NBTYPE_END (names)").length === 2 &&
  SRC.split("  // NBTYPE_START — ").length === 2 && SRC.split("  // NBTYPE_END\n").length === 2);
ok("index.html: one NBTYPE_WIRE block", IX.split("// NBTYPE_WIRE_START").length === 2 && IX.split("// NBTYPE_WIRE_END").length === 2);
ok("index.html: the Customize card draws the Notebook row; the chip label and the drills line ask NBTYPE",
  /nbLevelCardHtml\(kid\)\+[^\n]*\n\s*\(\(typeof nbTypeRowHtml==="function"\)\?nbTypeRowHtml\(kid\):""\)\+/.test(IX) && /function nbPkKidLabel\(kid,label\)\{[^\n]* return label; if\(typeof nbTypeOf==="function"&&nbTypeOf\(kid\)\) return nbTypeKidLabel\(kid,label\);/.test(IX) &&
  /\n    if\(meta\.generic&&typeof nbTypeOf==="function"&&nbTypeOf\(sel\)\) formHtml=formHtml\.replace\("’s pages come straight from his drills","’s pages come straight from their drills"\);/.test(IX));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── the baseline: this tree with NBTYPE taken back out ─────────────────────────────────────────────────────────
function cutBlock(s, a, b) { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("block " + a); return s.slice(0, s.lastIndexOf("\n", i) + 1) + s.slice(s.indexOf("\n", j) + 1); }
function swap(s, from, to) { if (s.split(from).length !== 2) throw new Error("not once: " + from.slice(0, 70)); return s.replace(from, () => to); }
function baseline(s) {
  s = cutBlock(s, "// NBTYPE_START (names)", "// NBTYPE_END (names)");
  s = cutBlock(s, "  // NBTYPE_START — ", "  // NBTYPE_END");
  s = cutBlock(s, "  // NBTYPE_BANKS_START", "  // NBTYPE_BANKS_END");   // 🤖 NBTYPE_BANKS (2026-12-28, test_nbtype_banks.js): the shared notebook's own questions and picture
  ["lang", "math", "words"].forEach((k) => { s = swap(s, "ellPick(elBanks()." + k + ", wn, i)", "ellPick(ELLIS_DATA.banks." + k + ", wn, i)"); });
  s = swap(s, "<img src=\"' + elLogo() + '\"", "<img src=\"' + ELL_LOGO + '\"");
  s = swap(s, "    // NBTYPE: asked through nbGen, so a child on the 4th-grade notebook (no entry of their own) gets its unit colours in their look too\n    var elg = nbGen(kid, look); if (elg && elg.lookUnitTheme) return elg.lookUnitTheme(look);",
    "    if (GENERATORS[kid] && GENERATORS[kid].lookUnitTheme) return GENERATORS[kid].lookUnitTheme(look);");
  s = s.split("\n").filter((l) => !/^\s*(_elKid = elKidOf\(ctx\);|if \(_elKid\) T = Object\.assign|if \(!sp && g\.typeOf\) ctx = |notebookTypes: nbTypeChoices,)/.test(l)).join("\n");
  s = s.replace(/nbGen\(kid, (opt|ctx)\)/g, "GENERATORS[kid]");
  s = s.split("t.who === elKidId(); });   // NBTYPE: the child whose notebook it is").join('t.who === "ellis"; });');
  s = swap(s, 't.who === elKidId(); });   // NBTYPE: the child\'s own tasks', 't.who === "ellis"; });');
  s = swap(s, "once ' + elWho(\"Ellis\") + ' completes tasks in the app.</div>';   // NBTYPE: the child's name", "once Ellis completes tasks in the app.</div>';");
  s = swap(s, "<title>' + elWho(\"Ellis Howe\", \"’s\") + ' Notebook</title>", "<title>Ellis Howe Notebook</title>");
  s = swap(s, '" · " + elWho("Samuel Ellis Howe"),', '" · Samuel Ellis Howe",');
  s = swap(s, ": _elKid ? [] : ELLIS_DATA.pace_priority", ": ELLIS_DATA.pace_priority");
  s = swap(s, "EXTRA_PAGE_CATALOG[kid] || (g && g.typeOf && EXTRA_PAGE_CATALOG[g.typeOf]) || (sp ? PREK_EXTRA_PAGES : [])   // NBTYPE: a shared notebook's pages", "EXTRA_PAGE_CATALOG[kid] || (sp ? PREK_EXTRA_PAGES : [])");
  s = swap(s, "GENERATORS[kid] || { build: generateGeneric });   // 📓 GENERICNB: any kid without a custom notebook gets the starter one · NBTYPE: or the one Mom picked", "GENERATORS[kid] || { build: generateGeneric });   // 📓 GENERICNB: any kid without a custom notebook gets the starter one");
  return s;
}
let BASE = null; try { BASE = baseline(require("./test_fixtures/nb_bb_out.js").nb(SRC)); }   // NBTYPE_WORDS (2026-12-15, test_nbtype_words.js) is newer: taken out first
 catch (e) { console.log("  baseline: " + e.message); }
ok("the baseline is cut back cleanly: no NBTYPE word, no nbGen / elWho / elKidId / _elKid left", !!BASE && !/NBTYPE|nbGen|elWho|elKidId|_elKid|notebookTypes/.test(BASE));
const NB = load(SRC), OLD = BASE ? load(BASE) : null;

// ── fixtures ───────────────────────────────────────────────────────────────────────────────────────────────
const dates = { monday: "November 16, 2026", tuesday: "November 17, 2026", wednesday: "November 18, 2026", thursday: "November 19, 2026", friday: "November 20, 2026" };
const own = Object.keys(NB.GENERATORS);
const G4 = own.find((k) => NB.GENERATORS[k].build && NB.GENERATORS[k].build.name === "generateEllis");
ok("one built-in notebook is the 4th-grade one (found by its builder)", !!G4 && own.filter((k) => NB.GENERATORS[k].build.name === "generateEllis").length === 1);
const NEW = "zara", PK = "pip", ST = "sam";   // made-up children with no notebook of their own
const tasksFor = (who) => [].concat.apply([], Object.keys(dates).map((d) => [
  { who, day: d, title: "📖 Read" + who.toUpperCase(), time: "9:00 AM" }, { who, day: d, title: "🧮 Math lesson", time: "9:30 AM", mom: "required" },
  { who, day: d, title: "✏️ Spell" + who.toUpperCase(), time: "10:00 AM", mom: "maybe" }]));
const allTasks = [].concat.apply([], own.concat([NEW, PK, ST]).map(tasksFor));
const xpAll = { allAboutMe: { on: true, days: { monday: true } }, moneyLife: { on: true }, memoryCivics: { on: true, days: { wednesday: true } }, notes: { on: true } };
const unit = { title: "Birds", emoji: "🐦", kid: null, week: null };
function ctxFor(kid, x) {
  return Object.assign({ weekNum: "week15", weekData: { dates, tasks: allTasks }, nbKidName: kid.charAt(0).toUpperCase() + kid.slice(1),
    extraPages: xpAll, spelling: null, pace: [], prevSummary: null }, x || {});
}
const build = (N, kid, c) => { const o = N.generate(kid, c); return { s: o.student, p: o.parent }; };

// ── (b) byte for byte ──────────────────────────────────────────────────────────────────────────────────────
console.log("(b) every notebook that existed builds exactly as before");
if (OLD) {
  const cases = [];
  own.forEach((k) => { cases.push([k, {}]); cases.push([k, { nbPageTags: true }]); cases.push([k, { notebookType: "g4" }]); });
  cases.push([ST, {}], [ST, { nbPageTags: true }], [ST, { notebookType: "nope" }], [ST, { notebookType: "" }]);
  cases.push([PK, { notebookTheme: "shark" }], [PK, { notebookTheme: "space", nbPageTags: true }]);
  cases.forEach((cz) => {
    const c = ctxFor(cz[0], cz[1]), a = build(NB, cz[0], c), b = build(OLD, cz[0], ctxFor(cz[0], cz[1]));
    ok(cz[0] + " " + JSON.stringify(cz[1]) + ": student and parent byte for byte", a.s === b.s && a.p === b.p);
  });
  ok("the 4th-grade notebook's own child, Daily Grams / banks off: still prints its built-in pace subjects", build(NB, G4, ctxFor(G4)).s === build(OLD, G4, ctxFor(G4)).s);
  own.forEach((k) => ok(k + ": notebookOptions / ladderPages / followsDrills unchanged",
    JSON.stringify(NB.notebookOptions(k, {})) === JSON.stringify(OLD.notebookOptions(k, {})) &&
    JSON.stringify(NB.ladderPages(k, {})) === JSON.stringify(OLD.ladderPages(k, {})) && NB.followsDrills(k, {}) === OLD.followsDrills(k, {})));
  ok("a child with no notebook and no type: the same options and ladders as before",
    JSON.stringify(NB.notebookOptions(ST, {})) === JSON.stringify(OLD.notebookOptions(ST, {})) && JSON.stringify(NB.ladderPages(ST, {})) === JSON.stringify(OLD.ladderPages(ST, {})));
}

// ── (c) a child on the 4th-grade notebook ─────────────────────────────────────────────────────────────────────
console.log("(c) a child on the 4th-grade notebook");
const c4 = ctxFor(NEW, { notebookType: "g4", kidName: "Zara" });
const z = build(NB, NEW, c4), z4own = build(NB, G4, ctxFor(G4)), starter = build(NB, NEW, ctxFor(NEW));
const both = z.s + z.p;
ok("it is the 4th-grade notebook, not the starter (its own daily-page words, many pages)", /MISSION/.test(z.s) && /BRIEFING/.test(z.s) && z.s.length > 5 * starter.s.length);
ok("the title is the child's", /<title>Zara’s Notebook<\/title>/.test(z.s));
ok("the week page names the child (NBTYPE_WORDS: another family's child, no family name known here → no school word)", /class="header-academy">4th Grade · Zara</.test(z.s));
ok("only the child's own tasks print", (z.s.match(/ReadZARA/g) || []).length > 0 && own.concat([PK, ST]).every((k) => z.s.indexOf("Read" + k.toUpperCase()) < 0));
ok("the 4th-grade notebook's own child keeps their tasks", (z4own.s.match(new RegExp("Read" + G4.toUpperCase(), "g")) || []).length === (z.s.match(/ReadZARA/g) || []).length);
const cap = (k) => k.charAt(0).toUpperCase() + k.slice(1);
const ownWords = [cap(G4), cap(G4) + " Howe", "Samuel"];
ok("no word of the built-in child's name anywhere (title, header, All About Me, last-week line, parent guide)", ownWords.every((w) => both.indexOf(w) < 0), ownWords.filter((w) => both.indexOf(w) >= 0));
ok("the All About Me page names the child", />Zara · Keep this private/.test(z.s));
ok("an empty last week says the child's name", /once Zara completes tasks in the app/.test(z.s));
ok("no pace bars from the built-in child's subjects when the app sends none", !/Singapore Math 3B/.test(z.s) && /Singapore Math 3B/.test(z4own.s));
ok("the name is escaped", build(NB, NEW, ctxFor(NEW, { notebookType: "g4", kidName: "A<b>&" })).s.indexOf("A&lt;b&gt;&amp;’s Notebook") > 0);
ok("no kidName → the app's nbKidName", /<title>Zara’s Notebook<\/title>/.test(build(NB, NEW, ctxFor(NEW, { notebookType: "g4", nbKidName: "Zara" })).s));
const o = NB.notebookOptions(NEW, { notebookType: "g4" }), o4 = NB.notebookOptions(G4, {});
ok("the look card offers the 4th-grade looks; the extra pages are the 4th-grade ones", JSON.stringify(o.looks) === JSON.stringify(o4.looks) && JSON.stringify(o.extraPages) === JSON.stringify(o4.extraPages) && !o.prek);
ok("a 4th-grade look picked for the child paints their notebook", NB.notebookOptions(NEW, { notebookType: "g4", notebookTheme: o4.looks[1].key }).current === o4.looks[1].key &&
  build(NB, NEW, ctxFor(NEW, { notebookType: "g4", notebookTheme: o4.looks[1].key })).s !== z.s);
ok("the type wins over a Pre-K look left in the data", /MISSION/.test(build(NB, NEW, ctxFor(NEW, { notebookType: "g4", notebookTheme: "shark" })).s) && !NB.notebookOptions(NEW, { notebookType: "g4", notebookTheme: "shark" }).prek);
ok("the ladders: what the 4th-grade notebook prints (not the starter's)", JSON.stringify(NB.ladderPages(NEW, { notebookType: "g4" })) === JSON.stringify(NB.ladderPages(G4, {})) && NB.ladderPages(NEW, {}).starter === true);
ok("the unit pages take the 4th-grade colours", JSON.stringify(NB.unitPageTheme(NEW, { notebookType: "g4" })) === JSON.stringify(NB.unitPageTheme(G4, {})) && JSON.stringify(NB.unitPageTheme(NEW, {})) !== JSON.stringify(NB.unitPageTheme(G4, {})));
ok("choices: Starter + 4th grade (then the 📚 page-library notebooks, NBLIB) for a child with none; nothing for a built-in child", JSON.stringify(NB.notebookTypes(NEW).map((x) => x.key).filter((k) => !/^lib/.test(k))) === '["","g4"]' && own.every((k) => NB.notebookTypes(k).length === 0));
ok("an unknown type or none = the starter", build(NB, NEW, ctxFor(NEW, { notebookType: "g9" })).s === starter.s);
ok("a type picked for a built-in child changes nothing", build(NB, G4, ctxFor(G4, { notebookType: "g4" })).s === z4own.s);
// the app's answer (window.haNbTypeOf) is what the notebook asks when the context says nothing
const W = { haNbTypeOf: (k) => (k === NEW ? "g4" : "") }, NBW = load(SRC, W);
ok("window.haNbTypeOf(kid) is asked: the build, the options, the ladders", /MISSION/.test(NBW.generate(NEW, ctxFor(NEW, { kidName: "Zara" })).student) && NBW.notebookOptions(NEW, {}).looks.length === o4.looks.length && !NBW.ladderPages(NEW, {}).starter);
ok("…and a bad answer from it is the starter", load(SRC, { haNbTypeOf: () => { throw new Error("x"); } }).generate(NEW, ctxFor(NEW)).student === starter.s);
// the 4th-grade notebook's own child after another child's build: nothing carries over
build(NB, NEW, c4);
ok("building another child first leaves the built-in child's notebook untouched", build(NB, G4, ctxFor(G4)).s === z4own.s);

// ── (d) index.html NBTYPE_WIRE ──────────────────────────────────────────────────────────────────────────────
console.log("(d) the app side");
const A = IX.indexOf("// NBTYPE_WIRE_START"), B = IX.indexOf("// NBTYPE_WIRE_END");
const WIRE = IX.slice(A, B);
function sandbox(mom, dry) {
  const writes = [];
  const ref = (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]), update: (v) => writes.push(["update", p, v]) });
  const win = {}; load(SRC, win);
  const ctx = { window: win, notebookSettings: {}, momHere: () => mom, _dryRun: () => dry, db: { ref }, HA_LS: { setItem() {} }, tab: "other", document: {}, renderNotebook() {},
    esc: (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;") };
  vm.createContext(ctx); vm.runInContext(WIRE, ctx); win.haNbTypeOf = ctx.window.haNbTypeOf;
  return { ctx, writes, run: (e) => vm.runInContext(e, ctx) };
}
let sb = sandbox(true, false);
sb.run('nbSetType("' + NEW + '","g4")');
ok("Mom picks 4th grade: one targeted set of notebookSettings/<kid>/notebookType", JSON.stringify(sb.writes) === JSON.stringify([["set", "notebookSettings/" + NEW + "/notebookType", "g4"]]));
ok("…the app now answers g4 for that child, and the notebook builds the 4th-grade one", sb.run('nbTypeOf("' + NEW + '")') === "g4" && /MISSION/.test(sb.ctx.window.HoweNotebooks.generate(NEW, ctxFor(NEW)).student));
sb.run('nbSetType("' + NEW + '","")');
ok("Starter: the field is removed, not written as a value", JSON.stringify(sb.writes[1]) === JSON.stringify(["remove", "notebookSettings/" + NEW + "/notebookType"]) && sb.run('nbTypeOf("' + NEW + '")') === "");
sb.run('nbSetType("' + NEW + '","g9")'); sb.run('nbSetType("' + G4 + '","g4")');
ok("an unknown key, or a child with their own notebook: nothing saved", sb.writes.length === 2 && !sb.ctx.notebookSettings[G4]);
sb = sandbox(false, false); sb.run('nbSetType("' + NEW + '","g4")');
ok("not Mom: nothing changes", sb.writes.length === 0 && !sb.ctx.notebookSettings[NEW] && sb.run('nbTypeRowHtml("' + NEW + '")') === "");
sb = sandbox(true, true); sb.run('nbSetType("' + NEW + '","g4")');
ok("?dryrun=1: kept on this screen only, nothing written", sb.writes.length === 0 && sb.run('nbTypeOf("' + NEW + '")') === "g4");
sb = sandbox(true, false);
const row = sb.run('nbTypeRowHtml("' + NEW + '")');
ok("the row: Notebook: with 📓 Starter on and 🤖 4th grade", /Notebook:/.test(row) && /📓 Starter/.test(row) && /🤖 4th grade/.test(row) && /This notebook is on/.test(row));
ok("no row for a child with their own notebook", sb.run('nbTypeRowHtml("' + G4 + '")') === "");
sb.ctx.notebookSettings[NEW] = { notebookType: "g4" };
ok("the chip names the notebook; the picture first, so the grade swap leaves it alone", sb.run('nbTypeKidLabel("' + NEW + '","Zara (starter notebook)")') === "Zara (🤖 4th grade notebook)" &&
  sb.run('nbTypeKidLabel("' + ST + '","Sam (starter notebook)")') === "Sam (starter notebook)");
sb.ctx.notebookSettings[NEW] = { notebookType: "nope" };
ok("a saved key the notebook doesn't know reads as Starter", sb.run('nbTypeOf("' + NEW + '")') === "");
const tagsI = IX.split("\n").filter((l) => /NBTYPE/.test(l));
ok("index.html: NBTYPE only inside the block and its three hooks", tagsI.length === WIRE.split("\n").filter((l) => /NBTYPE/.test(l)).length + 1 + 3, tagsI.length);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

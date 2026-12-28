/*
 * 📓 NBONWEEK — the ✨ notebook set-up tap also puts the Morning Notebook on the child's week (her go 2026-12-25, choice A of the
 * walk as a brand-new 3rd and 4th grade family: "🗓 Start our school weeks" refused until Mom found ＋ Add subject ▸ 📓 Notebook).
 * Runs the REAL block over the REAL ceAddSave (test_addflow.js's world) and the REAL nbSetupRowHtml / pwHasDaily on stubs.
 *   0. the block, its place, its fixture; it writes nothing itself
 *   1. the tap: after nbSetupGo's own work, one Morning Notebook — the record ＋ Add subject ▸ 📓 Notebook saves — and the
 *      school-weeks card's "one daily thing" check then passes; before the first week the week door is not asked
 *   2. minutes follow the grade and the pages a day; Short practice; days follow the child's other subjects
 *   3. left alone: a child who has one (any key, paused too); a tap that did nothing; not Mom; ?dryrun=1; the plan not loaded;
 *      a household app; an open ＋ Add subject sheet (and what Mom had typed there is kept)
 *   4. the small print on the button
 *   5. Pre-K and Kindergarten (the walk again as new families, 2026-12-26): the 🌱 Start first units tap, which is the one the
 *      set-up survey uses for them, gets the same step and the same small print
 *   run: node test_nb_on_week.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const AF = require("./test_addflow.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = JSON.stringify, clone = x => JSON.parse(J(x));
const block = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("no block " + a); return s.slice(i, j + b.length); };
const fnIn = (s, name) => {
  const sig = "function " + name + "("; const i = s.indexOf(sig); if (i < 0) throw new Error("no function " + name);
  let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (d === 0) return s.slice(i, k + 1); } }
  throw new Error("unbalanced " + name);
};
const BLK = block(SRC, "// NBONWEEK_START", "// NBONWEEK_END");
const CODE = BLK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");

function W(o) {
  o = o || {};
  const w = AF.world(SRC, { currData: clone(o.currData || { subjects: {}, lessons: {}, weekDays: {} }) });
  const c = w.ctx, st = { setup: [], grade: o.grade || "3", short: !!o.short, pt: o.pt || null, did: o.did !== false, plan: o.plan !== false };
  Object.assign(c, {
    momHere: () => o.mom !== false, _dryRun: () => !!o.dry, fbCurrLoaded: o.loaded !== false, HA_HOUSEHOLD: !!o.house,
    nbShortOf: () => st.short, nbLevelGrade: () => (st.grade ? { key: String(st.grade), from: "family", label: st.grade + " Grade" } : null),
    notebookSettings: { kid_a: st.pt ? { pageTurns: st.pt } : {} },
    nbSetupPlan: () => (st.plan ? { type: "lib34", label: "3rd–4th Grade", band: "3-4", grade: "3rd Grade", kinds: ["reading"], add: ["reading"], todo: true } : null),
    nbSetupStuck: () => [], nbSetupNames: k => k.join(", "), __st: st,
  });
  if (o.noDb) c.db = null;
  // the real row and the real "one daily thing" check; nbSetupGo's own work is a stub that says whether it did anything
  // part 5 only: 🌱 Start first units as a stub that says whether it did anything, and a row with the real row's words
  const PK = o.pk ? ["function pkuGo(kid){ __st.pk.push(kid); return __st.did; }", "function pkuRowHtml(kid){ return __st.pkRow===false?'':'<button onclick=\"pkuGo(\\''+kid+'\\')\">🌱</button><div>One tap starts Letters (letter names) for Kid, a few new cards at a time. Anything Kid already has is left alone.</div>'; }"] : [];
  st.pk = []; st.pkRow = o.pkRow;
  vm.runInContext(["function nbSetupGo(kid){ __st.setup.push(kid); return __st.did; }", fnIn(SRC, "nbSetupRowHtml"), fnIn(SRC, "pwHasDaily")].concat(PK, [BLK]).join("\n"), c);
  w.st = st;
  return w;
}
const subjW = w => w.writes.filter(x => /^curriculum\/subjects\//.test(x[1]));
const W_first = () => { const w = W(); w.run("nbSetupGo('kid_a')"); return w; };

console.log("── 0. the block ──");
{
  ok("NBONWEEK_START / NBONWEEK_END once each, right after PLAINWEEK_END", SRC.split("// NBONWEEK_START").length === 2 && SRC.split("// NBONWEEK_END").length === 2 && SRC.indexOf("// PLAINWEEK_END\n// NBONWEEK_START") > 0);
  ok("the block cites her go, the date and the choice", /2026-12-25/.test(BLK) && /lets get\s+(\/\/ )?the brand new families scores up on these/.test(BLK.replace(/\n/g, " ")) && /choice A/.test(BLK));
  ok("it writes nothing itself: no db.ref, no .set( / .update( / .remove( in its code", !/db\.ref|\.set\(|\.update\(|\.remove\(/.test(CODE));
  ok("its one writer is ceAddSave, called once, behind db && !_dryRun() and momHere()", CODE.split("ceAddSave()").length === 2 && /if\(!db\|\|_dryRun\(\)\) return false;/.test(CODE) && /momHere\(\)/.test(CODE));
  ok("no generator, day-start, school-end or re-lay name in its code", !/MOMLOOP|DAYSTART|SCHOOLEND|REPROJ|relayWeek|autoGenerateWeek|_rlwPend|_rlwFire/.test(CODE));
  ok("no 🔀 in index.html", SRC.indexOf("\u{1F500}") < 0);
  const FX = require("./test_fixtures/nb_on_week_out.js"), SRC0 = SRC, SRC1 = require("./test_fixtures/home_first_out.js").out(SRC0), OUT = FX.out(SRC1);   // a later block asks nbowHas too: taken out first
  ok("the fixture takes it out whole, a tree without it is returned as it is, and it is in the control chain", !/NBONWEEK|nbow[A-Z]|NBOW_/.test(OUT) && OUT.length === SRC1.length - BLK.length - 1 && FX.out(OUT) === OUT
    && require("./test_fixtures/control_chain.js").files().indexOf("nb_on_week_out.js") >= 0);
}

console.log("\n── 1. the tap ──");
{
  const w = W();
  ok("before the tap: no daily thing, so the school-weeks card would refuse", w.run("pwHasDaily()") === false);
  ok("the tap returns what nbSetupGo returned (true)", w.run("nbSetupGo('kid_a')") === true && J(w.st.setup) === J(["kid_a"]));
  const s = subjW(w);
  ok("one subject write, at ceAddSave's own key, then lastEdit: nothing else", s.length === 1 && s[0][0] === "set" && s[0][1] === "curriculum/subjects/kid_a/morning_notebook" && w.writes.length === 2 && w.writes[1][1] === "curriculum/lastEdit", w.writes);
  ok("the record is the one ＋ Add subject ▸ 📓 Notebook saves: daily, first, book, not Mom required, Mon–Fri, 40 minutes (3rd grade, 4 pages)",
    J(s[0][2]) === J({ display: "Morning Notebook", device: "book", mom: "none", minutes: 40, days: "Mon Tue Wed Thu Fri", allowedDays: ["Mon", "Tue", "Wed", "Thu", "Fri"], rules: "first", tracking: "daily", priority: "normal", timesPerWeek: 5 }), s[0][2]);
  ok("the week door is asked as for any new daily (one call, that child, that subject)", w.log.doors.length === 1 && J(w.log.doors[0][1]) === J([{ kid: "kid_a", sk: "morning_notebook" }]));
  ok("one plain note says what was put on and where to change it", w.log.toasts.length === 1 && /Morning Notebook is on Kid_a’s week: Monday to Friday, about 40 minutes\. Change it any time on Curriculum\./.test(w.log.toasts[0]), w.log.toasts);
  ok("now the school-weeks card's check passes", w.run("pwHasDaily()") === true);
  ok("the Add form and its child are put back", w.ctx.ceAddKid === null && J(w.ctx.ceAddForm) === "{}" && w.run("afStep") === 0);
  ok("a second tap adds nothing more", w.run("nbSetupGo('kid_a')") === true && subjW(w).length === 1);
  ok("another child gets their own", w.run("nbSetupGo('kid_b')") === true && subjW(w).length === 2 && subjW(w)[1][1] === "curriculum/subjects/kid_b/morning_notebook");
  const z = W(); z.ctx._maxPlanWeek = () => 0; const door = z.run("_rlwCurrDoor");
  ok("a family with no week yet: the record is saved the same, the week door is not asked, and the door is put back after", z.run("nbSetupGo('kid_a')") === true && J(subjW(z)) === J(subjW(W_first())) && z.log.doors.length === 0 && z.run("_rlwCurrDoor") === door && z.log.toasts.length === 1);
  const y = W(); y.ctx._maxPlanWeek = () => 3; y.run("nbSetupGo('kid_a')");
  ok("a family whose weeks are going: the door is asked as for any new daily", y.log.doors.length === 1);
  const n = W({ currData: { lessons: {}, weekDays: {} } });
  ok("a brand-new plan with no subjects at all yet: still saved", n.run("nbSetupGo('kid_a')") === true && subjW(n).length === 1);
}

console.log("\n── 2. minutes and days ──");
{
  const min = o => { const w = W(o); w.run("nbSetupGo('kid_a')"); return (subjW(w)[0] || [0, 0, {}])[2].minutes; };
  ok("1st–2nd, 4 pages: 30", min({ grade: "1" }) === 30 && min({ grade: "2" }) === 30);
  ok("3rd–4th, 4 pages: 40", min({ grade: "4" }) === 40);
  ok("5th up, 5 pages: 45", min({ grade: "5" }) === 45 && min({ grade: "8" }) === 45);
  ok("pages a day moved: 3rd grade at 2 pages → 25 (24 rounded to 5), at 6 → 55", min({ grade: "3", pt: { on: true, perDay: 2 } }) === 25 && min({ grade: "3", pt: { on: true, perDay: 6 } }) === 55);
  ok("never past 60 or under 10", min({ grade: "5", pt: { on: true, perDay: 8 } }) === 60 && min({ grade: "1", pt: { on: true, perDay: 2 } }) === 20);
  ok("pages a day off → the grade's usual", min({ grade: "3", pt: { on: false, perDay: 8 } }) === 40);
  ok("pages a day saved without the switch (on by default) → counted; a number out of range → the grade's usual", min({ grade: "3", pt: { perDay: 5 } }) === 50 && min({ grade: "3", pt: { perDay: 12 } }) === 40);
  ok("Short practice → 15", min({ grade: "3", short: true }) === 15);
  const d = W({ currData: { subjects: { kid_a: { piano: { display: "Piano", tracking: "daily", days: "Mon Wed Sat", allowedDays: [] }, art: { display: "Art", tracking: "daily", days: "Tue", paused: true } } } } });
  d.run("nbSetupGo('kid_a')");
  const r = subjW(d)[0][2];
  ok("days follow the child's other subjects (a paused one does not count)", r.days === "Mon Wed Sat" && J(r.allowedDays) === J(["Mon", "Wed", "Sat"]) && r.timesPerWeek === 3 && /Mon, Wed, Sat/.test(d.log.toasts[0]), r);
}

console.log("\n── 3. left alone ──");
{
  const none = (name, o, pre) => { const w = W(o); if (pre) pre(w); const r = w.run("nbSetupGo('kid_a')"); ok(name, w.writes.length === 0 && w.log.toasts.length === 0 && w.log.doors.length === 0 && J(w.st.setup) === J(["kid_a"]), { r, writes: w.writes }); return w; };
  const NB = { display: "Morning Notebook", tracking: "daily", days: "Mon Tue Wed Thu Fri", rules: "first", minutes: 5 };
  none("a child with a Morning Notebook at the family's old key (morning_nb)", { currData: { subjects: { kid_a: { morning_nb: NB } } } });
  none("…at ceAddSave's key", { currData: { subjects: { kid_a: { morning_notebook: NB } } } });
  none("…under another key but that name", { currData: { subjects: { kid_a: { nb1: NB } } } });
  none("…a paused one too", { currData: { subjects: { kid_a: { morning_nb: Object.assign({ paused: true }, NB) } } } });
  none("a tap that did nothing (nbSetupGo false)", { did: false });
  none("not Mom", { mom: false });
  none("?dryrun=1", { dry: true });
  none("no database", { noDb: true });
  none("the plan has not loaded", { loaded: false });
  none("a household app", { house: true });
  const w = W(); w.run("ceOpenAdd('kid_b')"); w.type("ce-add-name", "Piano"); w.ctx.document.getElementById("ce-add-name");
  const form = J(w.ctx.ceAddForm);
  w.run("nbSetupGo('kid_a')");
  ok("an open ＋ Add subject sheet: nothing is saved, and her form and child stay as they were", w.writes.length === 0 && J(w.ctx.ceAddForm) === form && w.ctx.ceAddKid === "kid_b");
}

console.log("\n── 4. the small print ──");
{
  const w = W();
  const h = w.run("nbSetupRowHtml('kid_a')");
  ok("the button's note says the Morning Notebook goes on the week, with the minutes", /at 3rd Grade level\. It also puts the Morning Notebook on Kid_a’s week, about 40 minutes each school day\. Nothing already printed changes, and you can change any of it/.test(h), h);
  ok("the button itself is unchanged", /onclick="nbSetupGo\('kid_a'\)"[^>]*>✨ Set up the 3rd–4th Grade notebook<\/button>/.test(h));
  const has = W({ currData: { subjects: { kid_a: { morning_nb: { display: "Morning Notebook" } } } } }).run("nbSetupRowHtml('kid_a')");
  ok("a child who has one: the note is as it was", !/It also puts/.test(has) && /level\. Nothing already printed changes/.test(has));
  ok("no button (nothing to set up): the row is as it was", W({ plan: false }).run("nbSetupRowHtml('kid_a')") === "");
  ok("not Mom: no row", W({ mom: false }).run("nbSetupRowHtml('kid_a')") === "");
  ok("the words the note is put in front of are still in NBSETUP", block(SRC, "// NBSETUP_START", "// NBSETUP_END").indexOf(". Nothing already printed changes,") > 0);
}

console.log("\n── 5. Pre-K and Kindergarten: the 🌱 Start first units tap ──");
{
  ok("the block cites the walk, the date and her go", /2026-12-26/.test(BLK) && /and lets get new families\s+(\/\/ )?higher/.test(BLK.replace(/\n/g, " ")) && /pkuGo/.test(BLK));
  const w = W({ pk: true, grade: "PreK", pt: { perDay: 3 } });
  ok("before the tap: no daily thing, so the school-weeks card would refuse", w.run("pwHasDaily()") === false);
  ok("the tap returns what 🌱 returned (true), after 🌱's own work", w.run("pkuGo('kid_a')") === true && J(w.st.pk) === J(["kid_a"]));
  const s = subjW(w);
  ok("one Morning Notebook, the same record as the ✨ tap saves, 25 minutes for Pre-K at 3 pages a day", s.length === 1 && s[0][1] === "curriculum/subjects/kid_a/morning_notebook"
    && J(s[0][2]) === J({ display: "Morning Notebook", device: "book", mom: "none", minutes: 25, days: "Mon Tue Wed Thu Fri", allowedDays: ["Mon", "Tue", "Wed", "Thu", "Fri"], rules: "first", tracking: "daily", priority: "normal", timesPerWeek: 5 }), s[0] && s[0][2]);
  ok("now the school-weeks card's check passes, and one note says so", w.run("pwHasDaily()") === true && w.log.toasts.length === 1 && /Morning Notebook is on Kid_a’s week/.test(w.log.toasts[0]));
  ok("a second tap adds nothing more", w.run("pkuGo('kid_a')") === true && subjW(w).length === 1);
  ok("Kindergarten with nothing saved for pages a day: 30 minutes", (() => { const k = W({ pk: true, grade: "K" }); k.run("pkuGo('kid_a')"); return subjW(k)[0][2].minutes; })() === 30);
  const none = (name, o) => { const x = W(Object.assign({ pk: true, grade: "PreK" }, o)); x.run("pkuGo('kid_a')"); ok(name, x.writes.length === 0 && x.log.toasts.length === 0 && J(x.st.pk) === J(["kid_a"]), x.writes); };
  none("left alone: a child who has a Morning Notebook", { currData: { subjects: { kid_a: { morning_nb: { display: "Morning Notebook", tracking: "daily" } } } } });
  none("left alone: a tap that did nothing", { did: false });
  none("left alone: not Mom", { mom: false });
  none("left alone: ?dryrun=1", { dry: true });
  none("left alone: a household app", { house: true });
  const h = w.run("pkuRowHtml('kid_b')");
  ok("the 🌱 button's note says the Morning Notebook goes on the week, with the minutes", /a few new cards at a time\. It also puts the Morning Notebook on Kid_b’s week, about 30 minutes each school day\. Anything Kid already has/.test(h), h);
  ok("a child who has one: the note is as it was", !/It also puts/.test(w.run("pkuRowHtml('kid_a')")));
  ok("no button: the row is as it was", W({ pk: true, pkRow: false }).run("pkuRowHtml('kid_a')") === "");
  ok("the ✨ tap still works beside it", (() => { const b = W({ pk: true }); return b.run("nbSetupGo('kid_a')") === true && subjW(b).length === 1; })());
  ok("without the Pre-K start (an app that has none) the block still loads", W().run("typeof pkuGo") === "undefined");
  ok("the words the note is put behind are still in PKUNITS", block(SRC, "// PKUNITS_START", "// PKUNITS_END").indexOf(", a few new cards at a time.") > 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

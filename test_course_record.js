// 🎓 Class record: each teen's classes with hours, credit and grade, and a list Mom can print (COURSEREC; Adrienne 2026-12-28,
// the third shared high school piece). Run: node test_course_record.js
//   1. the marks: one block right after HSCOURSES; the fixture takes exactly that out
//   2. the chip in Mom's Day ▸ School: only with a teen, only for Mom; a family with no teen gets the row as it was
//   3. hours the app counts: a sitting's time shared by the cards in it, inside the class's own days
//   4. the boxes: one targeted update a box, cleaned; the totals
//   5. a class done somewhere else: add, finish, remove in two taps
//   6. the page and the printed list
//   7. a class taken off the class list keeps what she typed; nobody else is touched
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const FX = require("./test_fixtures/course_record_out.js"), HSFX = require("./test_fixtures/hs_courses_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const cut = (A, B) => HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const noComments = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const A = "// COURSEREC_START", B = "// COURSEREC_END\n", blk = cut(A, B), code = noComments(blk);
const hsCode = noComments(cut("// HSCOURSES_START", "// HSCOURSES_END\n"));
const line = (start) => { const i = HTML.indexOf("\n" + start); if (i < 0) throw new Error("missing " + start); return HTML.slice(i + 1, HTML.indexOf("\n", i + 1)); };
// the 5th–6th test's boot (as the class list's test uses it), with the class list and this block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_course_record: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { hsc: { hscTeen, hscAll, hscOf, hscOpen, hscTick, hscSave, hscDone, hscSet }, crec: { crecTeens, crecYear, crecH, crecHM, crecClean, crecSaved, crecSet, crecCardSets, crecCount, crecCountNow, crecRows, crecTotals, crecField, crecOwnOpen, crecOwnType, crecOwnAdd, crecOwnClose, crecGone, crecPick, crecOpen, crecCardHtml, renderMPCrec, crecPrintHtml, crecPrint, own: () => _crecOwn, kid: () => crecKid }, row: (a) => mpSchoolRow(a), school: (el) => renderMPSchool(el), setTab: (t, v) => { tab = t; mpSubView = v; }, MP_SCHOOL, MP_SCHOOL_VIEWS, MP_SCHOOL_SUBS, AREA_VIEWS, ns: notebookSettings, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_course_record: the 5th–6th boot's stand-in database changed shape");
bootSrc = bootSrc.replace(SETW, SETW + ' remove() { G.writes.push(["remove", p]); return Promise.resolve(); },');
const boot0 = new Function("require", "__dirname", bootSrc + "\nreturn boot;")(require, __dirname);
const PRE = `const NB_LEVEL_CHOICES=["PreK","K","1","2","3","4","5","6","7","8"]; function keepScroll(sel,fn){ fn(); }
  const MP_SCHOOL=["notebook","scores","pace"], MP_SCHOOL_VIEWS={scor:"scores"}, MP_SCHOOL_SUBS={}, AREA_VIEWS={}; let mpSubView="plan";
  function mpSchoolRow(active){ return '<div id="mp-school-row" class="mp-sub">BASE:'+active+'</div>'; }
  function renderMPSchool(el){ G.base=(G.base||0)+1; el.innerHTML="BASE PAGE"; }
  function mwBanner(s){ return '<i>'+s+'</i>'; } function mpSubnav(a){ return '<nav>'+a+'</nav>'; } function mpSchoolOpen(t){ G.opened=t; } function renderAll(){ G.all=(G.all||0)+1; }
  const SC_LEFT_OPEN_SECS=7200;
  ${line("function scpV(")}
  ${line("function scpKeyOf(")}
  let ROSTER=["eight","nine","ten","own"];\n`;
function boot(o) {
  o = Object.assign({}, o || {}); o.extra = PRE + (o.extra || "");
  o.after = "momHere=function(){ return !G.noMom; };\n" + hsCode + "\n" + code;
  const w = boot0(HTML, o);
  Object.assign(w.G.grade, { nine: { key: "9", from: "family" }, ten: { key: "10", from: "override" }, eight: { key: "8", from: "family" }, own: { key: "9", from: "family" } });
  w.setTab("moms-plan", "crec");
  return w;
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const dayKey = (d) => d.toISOString().slice(0, 10).replace(/-/g, "");
async function pick(w, kid, keys) { w.hsc.hscOpen(kid); keys.forEach((k) => w.hsc.hscTick(k)); w.hsc.hscSave(); await tick(); await tick(); }

(async () => {
  console.log("\n1. the marks");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// HSCOURSES_END\n") + "// HSCOURSES_END\n".length === HTML.indexOf(A), "one COURSEREC block, right after HSCOURSES");
  ok(OLDHTML === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) && !/COURSEREC|CREC_|crec[A-Z]|_crec|courseRecord/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the fixture cuts exactly the block and leaves no trace");
  ok(/^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain) && FX.controlChain > HSFX.controlChain, "its fixture is newer than the class list's, so it comes out first");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-28/.test(blk) && /"start"/.test(words) && /"in any order"/.test(words) && /"Beside their courses"/.test(words), "dated with her words");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok((code.match(/db\.ref\(/g) || []).length === 1 && /db\.ref\("notebookSettings\/"\+kid\+"\/courseRecord\/"\+key\)/.test(code) && /db&&!_dryRun\(\)/.test(code) && !/localStorage|\.set\(|\.transaction\(/.test(code), "one door only: one class's own record (update or remove), behind db && !_dryRun()");
  ok(/function crecSet\(kid,key,val\)\{\s*if\(!momHere\(\)/.test(code) && /function crecField\(kid,key,field,value\)\{\s*if\(!momHere\(\)/.test(code) && /function crecOwnAdd\(\)\{\s*if\(!_crecOwn\|\|!momHere\(\)\)/.test(code) && /function crecGone\(kid,key\)\{\s*if\(!momHere\(\)\)/.test(code) && /function crecPrint\(kid,win\)\{\s*win=[^\n]*if\(!momHere\(\)/.test(code) && /function renderMPCrec\(el,top\)\{\s*if\(!momHere\(\)\)/.test(code), "Mom only: the page, every box, add, remove, print and the write");
  ok(!/hscSet\(|hscStart\(|gruEnroll\(|\/courses\//.test(code), "the class list's own keys and units are only read");
  ok(!/_path\b|_starters\b/.test(code), "no unit id is written out in the block");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no child's or family's name in the block's code");
  ok(!/overflow/.test(code) && (code.match(/\.innerHTML=/g) || []).length === 2 && (code.match(/el\.innerHTML=/g) || []).length === 2, "no scrolling box of its own; only the page itself is drawn");

  console.log("\n2. the chip in Mom's Day, School");
  { const w = boot(), base = '<div id="mp-school-row" class="mp-sub">BASE:scores</div>';
    const r = w.row("scores");
    ok(/🎓 Class record/.test(r) && /onclick="mpSchoolOpen\('crec'\)"/.test(r) && r.indexOf("BASE:scores") < r.indexOf("Class record") && /<\/button><\/div>$/.test(r), "with a teen in the family, the chip joins the end of the row", r);
    ok(/border:1\.5px solid #2B7A78/.test(w.row("crec")) && !/border:1\.5px solid #2B7A78/.test(r), "it is lit on its own page only");
    w.G.grade.nine = { key: "8", from: "family" }; w.G.grade.ten = { key: "7", from: "family" }; w.G.grade.own = { key: "6", from: "family" };
    ok(w.row("scores") === base && w.crec.crecTeens().length === 0, "a family with no teen gets the row exactly as it was");
    w.G.grade.nine = { key: "9", from: "family" }; w.G.noMom = true;
    ok(w.row("scores") === base, "and so does anyone but Mom");
    const el = { innerHTML: "" }; w.school(el);
    ok(/Mom only/.test(el.innerHTML) && !/crec-card/.test(el.innerHTML), "the page itself is locked without Mom");
    w.G.noMom = false; w.setTab("moms-plan", "scor"); w.school(el);
    ok(el.innerHTML === "BASE PAGE" && w.G.base === 1, "every other School page draws as before");
    ok(w.MP_SCHOOL.indexOf("crec") >= 0 && w.MP_SCHOOL_VIEWS.crec === "crec" && /hours, credit, grade/.test(w.MP_SCHOOL_SUBS.crec) && J(w.AREA_VIEWS.crec) === J(["school"]), "the page is a School page like the others");
    w.crec.crecOpen("ten");
    ok(w.G.opened === "crec" && w.crec.kid() === "ten", "another page can open it on a teen");
    ok(w.G.writes.length === 0, "none of this writes anything"); }

  console.log("\n3. hours the app counts");
  { const w = boot(), c = w.crec, G = w.G;
    await pick(w, "nine", ["money_teens", "world_history"]);
    const sets = c.crecCardSets("nine"), mk = Object.keys(sets.money_teens), wk = Object.keys(sets.world_history);
    const money = w.hsc.hscAll().find((x) => x.key === "money_teens").parts[0], mu = w.STARTER_UNITS[money.id]();
    const low = []; mu.decks.forEach((d) => (d.cards || []).forEach((cd) => { if (cd.stage < money.stage) low.push(d.key + "\u0001" + cd.name); }));
    ok(mk.length > 20 && wk.length > 20 && low.length > 20 && low.every((k) => !sets.money_teens[k]) && mk.every((k) => !sets.world_history[k]), "a class owns its unit's cards from the stage it starts on, not the stages below it", [mk.length, wk.length, low.length]);
    const items = G.masteryData.nine, mine = items.filter((it) => sets.money_teens[it.subject + "\u0001" + it.prompt]);
    ok(mine.length >= 2, "the teen has cards from the class in the drills", items.length);
    const today = dayKey(new Date()), split = (k) => { const p = k.split("\u0001"); return { deck: p[0], name: p[1] }; };
    const D = { items: items.concat([{ id: "zz_other1", subject: "Other", prompt: "one" }, { id: "zz_other2", subject: "Other", prompt: "two" }]),
      history: { [today]: { secs: 600, sessTimes: [600], items: [{ id: mine[0].id, prompt: mine[0].prompt, result: "c" }, { id: mine[1].id, prompt: mine[1].prompt, result: "m" }, { id: "zz_other1", prompt: "one", result: "c" }, { id: "zz_other2", prompt: "two", result: "c" }] } },
      studyLog: {} };
    let n = c.crecCount("nine", D);
    ok(n.money_teens.secs === 300 && n.money_teens.graded === 2 && n.money_teens.right === 1 && n.world_history.secs === 0, "a 10 minute drill with half its cards from the class gives the class 5 minutes", n);
    D.studyLog = { s1: { [today]: { secs: 1200, total: 2, sits: [{ secs: 900, total: 1 }, { secs: 300, total: 1 }], items: [Object.assign({ id: "x1", result: "c" }, split(wk[0])), Object.assign({ id: "x2", result: "shown" }, split(wk[1]))] } } };
    n = c.crecCount("nine", D);
    ok(n.world_history.secs === 1200 && n.world_history.graded === 1 && n.world_history.right === 1 && n.money_teens.secs === 300, "card practice sittings count whole when every card is the class's; a card only shown is not graded", n);
    D.history["20200101"] = { secs: 600, items: [{ id: mine[0].id, result: "c" }] };
    ok(c.crecCount("nine", D).money_teens.secs === 300, "a day before the class was picked is not counted");
    D.history[today].sessTimes = [600, 9000];
    ok(c.crecCount("nine", D).money_teens.secs === 300, "a sitting left open over two hours is left out");
    D.history[today].sessTimes = [600, 200];
    ok(c.crecCount("nine", D).money_teens.secs === 400, "two sittings in a day are added");
    w.ns.nine.courses.money_teens = { on: false, ts: w.ns.nine.courses.money_teens.ts, done: Date.now() - 3 * 86400000 };
    ok(w.hsc.hscOf("nine").find((x) => x.key === "money_teens").state === "done" && c.crecCount("nine", D).money_teens.secs === 0, "practice after the day a class was finished is not counted");
    ok(Object.values(c.crecCount("nine", {})).every((x) => J(x) === J({ secs: 0, graded: 0, right: 0 })) && Object.keys(c.crecCount("nine", {})).sort().join() === "money_teens,world_history" && J(c.crecCount("eight", D)) === "{}", "no logs, or no classes: nothing counted, nothing thrown");
    // the same count, read from the app's own logs
    G.masteryData.history = { nine: { [today]: { secs: 3600, items: [Object.assign({ id: G.masteryData.nine.find((it) => sets.world_history[it.subject + "\u0001" + it.prompt]).id, result: "c" })] } } };
    ok(c.crecCountNow("nine").world_history.secs === 3600 && c.crecRows("nine").find((r) => r.key === "world_history").total === 1, "the page reads the drill's own log: one hour of practice is one hour on the record"); }

  console.log("\n4. the boxes");
  { const w = boot(), c = w.crec, G = w.G;
    await pick(w, "nine", ["algebra1_a", "vocabulary"]);
    const n0 = G.writes.length;
    let rows = c.crecRows("nine");
    ok(rows.length === 2 && rows.every((r) => !r.own && r.state === "on" && r.hrs === 0 && r.grade === "" && r.credit === 0 && r.total === 0 && r.yr === c.crecYear(Date.now())) && J(rows.map((r) => r.key)) === J(["algebra1_a", "vocabulary"]), "each picked class is a line, in list order, with this school year", rows);
    ok(G.writes.length === n0, "reading the record writes nothing");
    ok(c.crecField("nine", "algebra1_a", "hrs", "120.3") === true, "hours typed are taken");
    let last = G.writes[G.writes.length - 1];
    ok(G.writes.length === n0 + 1 && last[0] === "update" && last[1] === "notebookSettings/nine/courseRecord/algebra1_a" && last[2].hrs === 120.25 && last[2].ts > 0 && Object.keys(last[2]).length === 2, "one box is one targeted update of that class's record, to the quarter hour", last);
    c.crecField("nine", "algebra1_a", "grade", "A-"); c.crecField("nine", "algebra1_a", "credit", "1"); c.crecField("nine", "algebra1_a", "yr", "2027–28");
    rows = c.crecRows("nine"); const r = rows[0];
    ok(r.hrs === 120.25 && r.grade === "A-" && r.credit === 1 && r.yr === "2027–28" && r.total === 120.25, "the line carries hours, grade, credit and year", r);
    ok(J(c.crecTotals(rows)) === J({ hours: 120.25, credits: 1 }), "the totals add every class");
    c.crecField("nine", "algebra1_a", "grade", "<b>");
    last = G.writes[G.writes.length - 1];
    ok(last[2].grade === null && c.crecRows("nine")[0].grade === "", "a grade that is not on the list clears the box", last);
    c.crecField("nine", "algebra1_a", "hrs", "");
    ok(G.writes[G.writes.length - 1][2].hrs === null && c.crecRows("nine")[0].total === 0, "an emptied hours box clears it");
    const n1 = G.writes.length;
    ok(c.crecField("nine", "algebra1_a", "name", "x") === false && c.crecField("eight", "algebra1_a", "hrs", "3") === false && c.crecField("nine", "bad key!", "hrs", "3") === false && G.writes.length === n1, "not a box, not a teen, not a key: nothing written");
    ok(c.crecClean("hrs", "99999") === 3000 && c.crecClean("hrs", "-4") === null && c.crecClean("hrs", "2,5") === 2.5 && c.crecClean("credit", "0.5") === 0.5 && c.crecClean("credit", "7") === null && c.crecClean("yr", "2026-27<script>") === "2026-27" && c.crecClean("name", "  <i>Band</i>  ") === "iBand/i", "every box is cleaned before it is saved");
    ok(G.writes.every((x) => x[1] !== "notebookSettings" && x[1] !== "notebookSettings/nine" && x[1] !== "notebookSettings/nine/courseRecord") && !G.writes.slice(n0).some((x) => /\/courses\//.test(x[1])), "no whole-node write, and the class list's keys are not written", G.writes.slice(n0).map((x) => x[0] + " " + x[1]));
    ok(c.crecYear(new Date(2026, 11, 28).getTime()) === "2026–27" && c.crecYear(new Date(2027, 5, 30).getTime()) === "2026–27" && c.crecYear(new Date(2027, 6, 1).getTime()) === "2027–28", "a school year turns over on July 1");
    ok(c.crecHM(12000) === "3 h 20 min" && c.crecHM(2700) === "45 min" && c.crecHM(7200) === "2 h" && c.crecH(12.26) === "12.3" && c.crecH(3) === "3", "hours read plainly"); }

  console.log("\n5. a class done somewhere else");
  { const w = boot(), c = w.crec, G = w.G;
    c.crecOwnOpen("nine");
    ok(c.own() && c.own().kid === "nine" && G.all === 1 && G.writes.length === 0, "the form opens and writes nothing");
    ok(c.crecOwnAdd() === false && /Type the name of the class first\./.test(c.own().msg) && G.writes.length === 0, "no name, nothing saved");
    c.crecOwnType("name", "Spanish 1 at the co-op"); c.crecOwnType("subject", "arts");
    ok(c.crecOwnAdd() === true && c.own() === null, "with a name it is added");
    const wr = G.writes[0], key = wr[1].split("/").pop();
    ok(G.writes.length === 1 && wr[0] === "update" && /^notebookSettings\/nine\/courseRecord\/own_[a-z0-9]+$/.test(wr[1]) && wr[2].own === true && wr[2].name === "Spanish 1 at the co-op" && wr[2].subject === "arts" && wr[2].ts > 0, "one targeted write under its own key", wr);
    let r = c.crecRows("nine")[0];
    ok(c.crecRows("nine").length === 1 && r.own && r.name === "Spanish 1 at the co-op" && r.state === "on" && r.secs === 0, "it is a line on the record with no classes picked here at all", r);
    c.crecField("nine", key, "hrs", "150"); c.crecField("nine", key, "credit", "1"); c.crecField("nine", key, "grade", "B+"); c.crecField("nine", key, "fin", "1");
    r = c.crecRows("nine")[0];
    ok(r.total === 150 && r.credit === 1 && r.grade === "B+" && r.state === "done", "it takes hours, credit, grade and Finished", r);
    await pick(w, "nine", ["civics_econ"]);
    ok(J(c.crecRows("nine").map((x) => x.own)) === J([false, true]), "picked classes come first, then the ones done somewhere else");
    const n = G.writes.length;
    ok(c.crecGone("nine", key) === false && G.writes.length === n && /Tap again to remove/.test(c.crecCardHtml("nine")), "Remove asks for a second tap");
    ok(c.crecGone("nine", key) === true && G.writes.length === n + 1 && G.writes[n][0] === "remove" && G.writes[n][1] === "notebookSettings/nine/courseRecord/" + key, "the second tap removes that one key", G.writes[n]);
    ok(c.crecRows("nine").length === 1 && w.hsc.hscOf("nine").length === 1, "the picked class is still there"); }

  console.log("\n6. the page and the printed list");
  { const w = boot(), c = w.crec, G = w.G;
    w.G.grade.ten = { key: "8", from: "family" };
    await pick(w, "nine", ["algebra1_a", "money_teens"]);
    c.crecOwnOpen("nine"); c.crecOwnType("name", "Biology with a lab kit"); c.crecOwnType("subject", "science"); c.crecOwnAdd();
    const own = Object.keys(w.ns.nine.courseRecord).find((k) => /^own_/.test(k));
    c.crecField("nine", "algebra1_a", "hrs", "100"); c.crecField("nine", "algebra1_a", "credit", "1"); c.crecField("nine", "algebra1_a", "grade", "A-");
    c.crecField("nine", own, "hrs", "180"); c.crecField("nine", own, "credit", "1"); c.crecField("nine", own, "grade", "B"); c.crecField("nine", own, "fin", "1");
    const sets = c.crecCardSets("nine"), it = G.masteryData.nine.find((x) => sets.algebra1_a[x.subject + "\u0001" + x.prompt]);
    G.masteryData.history = { nine: { [dayKey(new Date())]: { secs: 5400, items: Array.from({ length: 12 }, (_, i) => ({ id: it.id, result: i < 9 ? "c" : "m" })) } } };
    const n = G.writes.length, el = { innerHTML: "" }; w.school(el); const h = el.innerHTML;
    ok(G.writes.length === n, "drawing the page writes nothing");
    ok(/<i>Each teen’s classes — hours, credit, grade, and a list to print<\/i><nav>crec<\/nav>/.test(h) && /class="crec-card" data-kid="nine"/.test(h) && /🎓 Nine/.test(h) && /9th grade/.test(h), "the page sits under Mom's Day's banner and menu, one card for the teen");
    ok((h.match(/data-crec="/g) || []).length === 3 && /Algebra 1, the first half/.test(h) && /Money for teens/.test(h) && /Biology with a lab kit/.test(h), "three lines: two picked classes and the one done somewhere else");
    ok(/Practice in the app: 1 h 30 min, right the first time 75% of the time/.test(h) && /Practice in the app: none counted yet/.test(h), "practice the app counted, and how often the cards were right");
    ok(/id="crec-tot-nine-algebra1_a">101\.5 hours</.test(h) && /All classes: 281\.5 hours so far, 2 credits given/.test(h), "each line's total and the total of all", (h.match(/crec-tot-[^<]+<|All classes[^<]+/g) || []).join(" | "));
    ok(/onchange="crecField\('nine','algebra1_a','hrs',this\.value\)"/.test(h) && /value="100"/.test(h) && /<option value="A-" selected>A−<\/option>/.test(h) && /<option value="1" selected>1<\/option>/.test(h) && /Finished, done somewhere else/.test(h), "the boxes show what is saved");
    ok(/It cannot see your own book, a class somewhere else or a page done on paper, so add those hours yourself\./.test(h) && /Your state or your own rule may be different\./.test(h), "it says plainly what the app can and cannot count");
    ok(/＋ Add a class done somewhere else/.test(h) && /onclick="crecPrint\('nine'\)"/.test(h) && /🖨 Print Nine’s class list/.test(h), "add and print are on the card");
    ok(!/id="crec-kids"/.test(h), "one teen: no row of children to pick from");
    const p = c.crecPrintHtml("nine");
    ok(/^<!doctype html>/.test(p) && /<h1>Class record<\/h1>/.test(p) && /<b>Nine<\/b> · 9th grade/.test(p) && (p.match(/<tr>/g) || []).length === 5 && /@page\{size:letter/.test(p), "the printed list is one letter page: a heading and a table");
    ok(/<b>Algebra 1, the first half<\/b>[\s\S]*?>1\.5<\/td>[\s\S]*?>100<\/td>[\s\S]*?<b>101\.5<\/b>[\s\S]*?>1<\/td>[\s\S]*?>A−<\/td>/.test(p), "a line prints practice hours, other hours, total, credit and grade");
    ok(/Biology with a lab kit<\/b><br><span[^>]*>done somewhere else<\/span>/.test(p) && /<b>All classes<\/b>[\s\S]*<b>281\.5<\/b>[\s\S]*<b>2<\/b>/.test(p) && /Parent’s signature/.test(p), "the class done somewhere else prints beside them, with the totals and a line to sign");
    ok(!/<script|onclick|<input|<select/.test(p), "nothing to tap on the paper");
    let opened = null; const doc = { open() {}, write(s) { opened = s; }, close() {} };
    c.crecPrint("nine", { open: () => ({ document: doc }) });
    // two teens: a row to pick from, one card at a time
    ok(typeof opened === "string" && /Class record/.test(opened) && /window\.print\(\)/.test(opened), "Print opens that page and asks the device to print it");
    w.G.grade.ten = { key: "10", from: "override" };
    await pick(w, "ten", ["vocabulary"]);
    w.school(el);
    ok(/id="crec-kids"/.test(el.innerHTML) && (el.innerHTML.match(/class="crec-card"/g) || []).length === 1, "two teens: a row to pick from, one card showing");
    c.crecPick("ten"); w.school(el);
    ok(/data-kid="ten"/.test(el.innerHTML) && /Vocabulary/.test(el.innerHTML) && !/Biology with a lab kit/.test(el.innerHTML), "each teen has their own record"); }

  console.log("\n7. a class taken off the list, and nobody else");
  { const w = boot(), c = w.crec, G = w.G;
    await pick(w, "nine", ["vocabulary", "civics_econ"]);
    c.crecField("nine", "vocabulary", "hrs", "40");
    w.hsc.hscOpen("nine"); w.hsc.hscTick("vocabulary"); w.hsc.hscSave(); await tick(); await tick();
    const rows = c.crecRows("nine"), off = rows.find((r) => r.key === "vocabulary");
    ok(rows.length === 2 && off && off.state === "off" && off.hrs === 40 && /Taken off the class list/.test(c.crecCardHtml("nine")) && /crecGone\('nine','vocabulary'\)/.test(c.crecCardHtml("nine")), "hours she typed stay on the record, marked, with a Remove", rows);
    w.hsc.hscOpen("nine"); w.hsc.hscTick("civics_econ"); w.hsc.hscSave(); await tick(); await tick();
    ok(c.crecRows("nine").length === 1, "a class taken off with nothing typed just leaves");
    w.hsc.hscOpen("nine"); w.hsc.hscTick("vocabulary"); w.hsc.hscSave(); await tick(); await tick();
    ok(c.crecRows("nine").length === 1 && c.crecRows("nine")[0].state === "on" && c.crecRows("nine")[0].hrs === 40, "picked again, the class has its hours back");
    ok(Object.keys(w.ns).join() === "nine" && J(Object.keys(w.ns.nine).sort()) === J(["courseRecord", "courses"]), "nobody else is touched, and only these two keys of the teen's settings", Object.keys(w.ns.nine));
    ok(c.crecSaved("eight") && J(c.crecSaved("eight")) === "{}" && J(c.crecRows("eight")) === "[]", "a child who is not a teen has an empty record");
    w.ns.nine.courseRecord["bad key"] = { hrs: 5 }; w.ns.nine.courseRecord.own_zz = { own: true }; w.ns.nine.courseRecord.own_ok = { own: true, name: "Choir", hrs: "x", grade: "Z", ts: 5 };
    const s = c.crecSaved("nine");
    ok(!s["bad key"] && !s.own_zz && s.own_ok && s.own_ok.name === "Choir" && s.own_ok.hrs === undefined && s.own_ok.grade === undefined, "a damaged record is read safely", s); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

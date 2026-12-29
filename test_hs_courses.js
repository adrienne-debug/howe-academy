// 🎓 High school classes a mom picks, in any order and any year (HSCOURSES; Adrienne 2026-12-28, the first shared high school
// piece: the class list and its picker). Run: node test_hs_courses.js
//   1. the marks: one block right after PLACE78; the fixture takes exactly that out
//   2. who it is for: 9th to 12th grade that Mom set, no notebook of their own
//   3. the class list: every class has cards at its stage; a unit's own record joins and wins
//   4. the row on the Customize card
//   5. tick and Save: one targeted set per class, the unit starts through the Units tab's steps
//   6. the usual mix, and the "usually after" note that never blocks
//   7. Finished keeps the class with its day; a tick taken away removes one key and leaves the unit alone
//   8. any order, any year: two teens, different classes
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/algebra1_out.js").later(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), "out"); // 🎓 every class written after Algebra 1 is taken out first (each has its own test): this test is about the class list   // 🎓 every class written after Algebra 1 is taken out (hsClass fixtures): this test is about the class list itself, and each class has its own test
const FX = require("./test_fixtures/hs_courses_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// HSCOURSES_START", B = "// HSCOURSES_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with this block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_hs_courses: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { hsc: (typeof hscAll===\"function\") ? { hscTeen, hscAll, hscOf, hscSaved, hscRowHtml, hscOpen, hscTick, hscMix, hscSave, hscDone, hscSheetHtml, hscClose, hscPartState, st: () => _hsc, choices: NB_LEVEL_CHOICES, row: (k) => nbSetupRowHtml(k), ns: notebookSettings } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_hs_courses: the 5th–6th boot's stand-in database changed shape");
bootSrc = bootSrc.replace(SETW, SETW + ' remove() { G.writes.push(["remove", p]); return Promise.resolve(); },');
const boot0 = new Function("require", "__dirname", bootSrc + "\nreturn boot;")(require, __dirname);
const PRE = `const NB_LEVEL_CHOICES=["PreK","K","1","2","3","4","5","6","7","8"]; function keepScroll(sel,fn){ G.kept=(G.kept||0)+1; fn(); }\n`;
function boot(o) {
  o = Object.assign({}, o || {}); o.extra = PRE + (o.extra || ""); o.after = (o.pre || "") + code;
  const w = boot0(HTML, o);
  Object.assign(w.G.grade, { nine: { key: "9", from: "family" }, ten: { key: "10", from: "override" }, twelve: { key: "12", from: "family" }, eight: { key: "8", from: "family" }, maybe9: { key: "9", from: "before" }, own: { key: "9", from: "family" } });
  return w;
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const plain = (id) => String(id).replace(/_path$/, "").replace(/_/g, " ");

(async () => {
  console.log("\n1. the marks");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// PLACE78_END\n") + "// PLACE78_END\n".length === HTML.indexOf(A), "one HSCOURSES block, right after PLACE78");
  ok(OLDHTML === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) && !/HSCOURSES|HSC_(?:LIST|GRADES|SUBJECTS)|hsc[A-Z]/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the fixture cuts exactly the block and leaves no trace");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-28/.test(blk) && /So have that freedom when it comes to the high school classes, please\./.test(words) && /Beside their courses/.test(words) && /Yes to both/.test(words), "dated with her words");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok((code.match(/db\.ref\(/g) || []).length === 2 && /db\.ref\("notebookSettings\/"\+kid\+"\/courses\/"\+key\)/.test(code) && /db\.ref\("unitStudies\/"\+p\.id\)\.transaction\(/.test(code) && (code.match(/!_dryRun\(\)/g) || []).length >= 2 && !/localStorage|\.update\(/.test(code), "two doors only: one class's own key, and a create-only add of a unit; both behind db && !_dryRun()");
  ok(/function hscSet\(kid,key,val\)\{\s*if\(!momHere\(\)/.test(code) && /function hscOpen\(kid\)\{\s*if\(!momHere\(\)/.test(code) && /function hscSave\(\)\{\s*if\(!_hsc\|\|_hsc\.busy\|\|!momHere\(\)\)/.test(code) && /function hscRowHtml\(kid\)\{\s*if\(!momHere\(\)\) return ""/.test(code), "Mom only: the row, the sheet, Save and the write");
  ok(!/_path\b|_starters\b/.test(code), "no unit id is written out in the block (units go by their title)");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no child's or family's name in the block's code");
  ok(/keepScroll\("#hsc-body",function\(\)\{ el\.innerHTML=hscSheetHtml\(\); \}\)/.test(code) && (code.match(/\.innerHTML=/g) || []).length === 1, "the sheet redraws through keepScroll, and nowhere else");

  console.log("\n2. who it is for");
  { const w = boot(), h = w.hsc;
    ok(h.hscTeen("nine") === "9" && h.hscTeen("ten") === "10" && h.hscTeen("twelve") === "12", "9th, 10th and 12th grade that Mom set");
    ok(h.hscTeen("eight") === "" && h.hscTeen("maybe9") === "" && h.hscTeen("own") === "" && h.hscTeen("nobody") === "", "not 8th grade, not a guessed grade, not a child with a notebook of their own");
    ok(J(h.choices) === J(["PreK", "K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]), "the grade picker's list gains 9th to 12th, once", h.choices);
    ok(w.gruGrade("nine") === "" && w.gruPlanAll("nine").length === 0, "the 🌱 start button still offers a teen nothing"); }

  console.log("\n3. the class list");
  { const w = boot(), h = w.hsc, all = h.hscAll();
    ok(all.length === 7 && new Set(all.map((c) => c.key)).size === 7 && all.every((c) => /^[a-z0-9_]+$/.test(c.key) && c.name && c.what && c.parts.length), "seven classes, each with a key, a name, plain words and its units", all.map((c) => c.key));
    ok(all.every((c) => c.parts.every((p) => w.STARTER_UNITS[p.id] && w._ustCards(w.STARTER_UNITS[p.id](), p.stage).length > 0)), "every class's unit has cards at the stage it starts on");
    const order = ["math", "english", "science", "social", "life", "arts"], idx = all.map((c) => order.indexOf(c.subject));
    ok(idx.every((n, i) => n >= 0 && (i === 0 || n >= idx[i - 1])), "in subject order", all.map((c) => c.subject));
    ok(all.every((c) => c.after.every((k) => all.some((x) => x.key === k))), "every \"usually after\" names a class on the list");
    ok(h.hscAll() === all, "built once");
    // a unit's own record joins, and wins over the row that stood in for it
    const id = all.find((c) => c.key === "civics_econ").parts[0].id;
    const w2 = boot({ pre: `{ const mk0=STARTER_UNITS[${J(id)}]; STARTER_UNITS[${J(id)}]=function(){ const u=mk0(); u.course={key:"civics_econ",name:"Government",subject:"social",usual:["12"],after:[],stage:2,what:"the three branches"}; return u; }; }\n` });
    const c2 = w2.hsc.hscAll().find((c) => c.key === "civics_econ");
    ok(w2.hsc.hscAll().length === 7 && c2 && c2.name === "Government" && c2.parts[0].stage === 2 && J(c2.usual) === J(["12"]), "a unit that names its own class joins the list and wins", c2); }

  console.log("\n4. the row on the Customize card");
  { const w = boot(), h = w.hsc, r = h.row("nine");
    ok(/const hscSetupRow0=nbSetupRowHtml;\nnbSetupRowHtml=function\(kid\)\{ return hscSetupRow0\(kid\)\+hscRowHtml\(kid\); \};/.test(code) && /id="hsc-row"/.test(r) && /onclick="hscOpen\('nine'\)"/.test(r) && /🎓 Pick Nine’s classes/.test(r), "a teen gets the row under what was there", r);
    ok(/picked one at a time, in any order and any year\. Nothing starts until you pick\./.test(r), "it says nothing starts until she picks");
    ok(h.hscRowHtml("eight") === "" && h.hscRowHtml("own") === "" && h.hscRowHtml("maybe9") === "", "no row for anyone else");
    ok(w.G.writes.length === 0 && w.G.tx.length === 0, "drawing the row writes nothing"); }

  console.log("\n5. tick and Save");
  { const w = boot(), h = w.hsc, G = w.G;
    h.hscOpen("nine"); const s0 = G.content.innerHTML;
    ok(/🎓 Nine’s classes/.test(s0) && /id="hsc-body"/.test(s0) && (s0.match(/data-hsc="/g) || []).length === 7 && !/ checked/.test(s0) && /Tick the classes Nine is taking this year, in any order\./.test(s0) && /beside your own book or class/.test(s0), "the sheet lists every class, nothing ticked, and says it goes beside their own course");
    ok(G.writes.length === 0, "opening writes nothing");
    h.hscTick("algebra1"); h.hscTick("money_teens");
    ok((G.content.innerHTML.match(/ checked/g) || []).length === 2 && G.writes.length === 0 && G.kept >= 3, "a tick redraws in place and writes nothing");
    h.hscSave(); await tick(); await tick();
    const sets = G.writes.filter((x) => x[0] === "set" && /^notebookSettings\/nine\/courses\//.test(x[1]));
    ok(sets.length === 2 && sets.every((x) => x[2].on === true && x[2].ts > 0 && Object.keys(x[2]).length === 2) && J(sets.map((x) => x[1].split("/").pop()).sort()) === J(["algebra1", "money_teens"]), "one targeted set per class: {on, ts}", sets);
    ok(G.writes.every((x) => x[1] !== "notebookSettings" && x[1] !== "notebookSettings/nine" && x[1] !== "unitStudies" && x[1] !== "mastery"), "no whole-node write", G.writes.map((x) => x[0] + " " + x[1]));
    ok(G.tx.length === 2 && G.tx.every((t) => /^unitStudies\//.test(t[0]) && t[1] === "created"), "each unit the family did not have is added create-only", G.tx);
    const mine = h.hscOf("nine"), u = w.units();
    ok(mine.length === 2 && mine.every((c) => c.state === "on" && c.parts.every((p) => u[p.id] && u[p.id].enrolled.nine === true && u[p.id].kidStage.nine.stage === p.stage)), "the teen is in each class's unit at the class's stage", mine);
    ok(mine.every((c) => c.parts.every((p) => h.hscPartState("nine", p) === "in")), "and a second Save would not start them again");
    const m = (h.st() || {}).msg || "";
    ok(/^Saved\. Nine is taking Algebra 1, Money for teens\. The first new cards are in Nine’s drills\./.test(m) && h.st().busy === false, "the line under Save says what happened", m);
    ok(/Nine is taking Algebra 1, Money for teens\./.test(h.hscRowHtml("nine")), "the row names the classes now");
    const n = G.writes.length; h.hscSave(); await tick();
    ok(G.writes.length === n && /Nothing changed\./.test(h.st().msg), "Save with nothing changed writes nothing"); }

  console.log("\n6. the usual mix and the \"usually after\" note");
  { const w = boot(), h = w.hsc, G = w.G;
    h.hscOpen("nine"); const s0 = G.content.innerHTML;
    ok(/Tick the usual 9th grade mix/.test(s0) && /usual in 9th grade/.test(s0), "the mix is offered for the teen's grade");
    ok(/Usually taken after Getting ready for algebra\. You can still start it now\./.test(s0), "Algebra 1 says what it usually follows");
    h.hscMix(); const want = h.hscAll().filter((c) => c.usual.indexOf("9") >= 0).map((c) => c.key).sort();
    ok(J(Object.keys(h.st().pick).sort()) === J(want) && want.length >= 3 && G.writes.length === 0 && !/Tick the usual 9th grade mix/.test(G.content.innerHTML), "one tap ticks the usual classes and writes nothing", Object.keys(h.st().pick));
    h.hscTick("vocabulary");
    ok(!h.st().pick.vocabulary, "and she can change any of it");
    h.hscTick("geometry_start"); h.hscSave(); await tick(); await tick();
    ok(h.hscOf("nine").some((c) => c.key === "geometry_start" && c.state === "on") && h.hscOf("nine").some((c) => c.key === "algebra1") && !h.hscOf("nine").some((c) => c.key === "algebra_ready"), "a class is never blocked by the one it usually follows");
    h.hscOpen("ten"); ok(/Tick the usual 10th grade mix/.test(G.content.innerHTML), "another grade gets its own mix"); }

  console.log("\n7. Finished, and a tick taken away");
  { const w = boot(), h = w.hsc, G = w.G;
    h.hscOpen("nine"); h.hscTick("civics_econ"); h.hscTick("vocabulary"); h.hscSave(); await tick(); await tick();
    const unitId = h.hscOf("nine").find((c) => c.key === "civics_econ").parts[0].id, n0 = G.writes.length;
    h.hscDone("civics_econ");
    const last = G.writes[G.writes.length - 1];
    ok(G.writes.length === n0 + 1 && last[0] === "set" && last[1] === "notebookSettings/nine/courses/civics_econ" && last[2].on === false && last[2].done > 0 && last[2].ts > 0, "Finished is one targeted set with the day", last);
    const c = h.hscOf("nine").find((x) => x.key === "civics_econ");
    ok(c && c.state === "done" && c.done > 0 && /Finished [A-Z][a-z]{2} \d/.test(G.content.innerHTML) && /Take it again/.test(G.content.innerHTML), "it stays on the list as finished, for the course record");
    ok(/Finished: Civics and economics\./.test(h.hscRowHtml("nine")), "the row says so");
    h.hscDone("civics_econ");
    ok(h.hscOf("nine").find((x) => x.key === "civics_econ").state === "on", "Take it again puts it back");
    const n1 = G.writes.length; h.hscTick("vocabulary"); h.hscSave(); await tick();
    const rm = G.writes.slice(n1);
    ok(rm.length === 1 && rm[0][0] === "remove" && rm[0][1] === "notebookSettings/nine/courses/vocabulary", "a tick taken away removes that one key", rm);
    ok(!h.hscOf("nine").some((x) => x.key === "vocabulary") && w.units()[unitId].enrolled.nine === true && /Cards already started stay in the drills until you change the unit on the Units tab\./.test(h.st().msg), "the units are left alone, and the line says where to change them", h.st().msg); }

  console.log("\n8. any order, any year");
  { const w = boot(), h = w.hsc;
    h.hscOpen("twelve"); h.hscTick("algebra_ready"); h.hscSave(); await tick(); await tick();
    h.hscOpen("nine"); h.hscTick("world_history"); h.hscSave(); await tick(); await tick();
    ok(J(h.hscOf("twelve").map((c) => c.key)) === J(["algebra_ready"]) && J(h.hscOf("nine").map((c) => c.key)) === J(["world_history"]), "a 12th grader and a 9th grader each have their own classes");
    ok(h.hscOf("eight").length === 0 && Object.keys(h.ns).sort().join() === "nine,twelve", "nobody else is touched"); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

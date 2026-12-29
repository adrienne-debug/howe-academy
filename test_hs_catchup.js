// 🧭 High school catch-up checks (HSCATCHUP; Adrienne 2026-12-28, the fourth shared high school piece: a short check per class
// and the offer of catch-up cards on the "usually after" note, which never blocks a class). Run: node test_hs_catchup.js
//   1. the marks: one block right after HSCOURSES; the fixture takes exactly that out
//   2. every class has a check or a written reason for none; every thing asked is real
//   3. the door on the class picker: the offer on the "usually after" note, a quiet button elsewhere
//   4. giving a check: Mom taps, one small record is saved, nothing else
//   5. the result and the one Add tap: mastery writes only, nothing under unitStudies, never twice
//   6. a class is never blocked, and a class whose deck holds only catch-up cards still starts
//   7. a parent's-choice stage is never added by a check
//   8. Mom only
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const FX = require("./test_fixtures/hs_catchup_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const cut = (a, b) => HTML.slice(HTML.indexOf(a), HTML.indexOf(b) + b.length);
const A = "// HSCATCHUP_START", B = "// HSCATCHUP_END\n", blk = cut(A, B);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
// the 5th–6th test's boot (read from its file so the two never drift), with the placement checks, the class list and this block after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_hs_catchup: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_hs_catchup: the 5th–6th boot's stand-in database changed shape");
bootSrc = bootSrc.replace(SETW, SETW + ' remove() { G.writes.push(["remove", p]); return Promise.resolve(); },');
const boot0 = new Function("require", "__dirname", bootSrc + "\nreturn boot;")(require, __dirname);
const PRE = `const NB_LEVEL_CHOICES=["PreK","K","1","2","3","4","5","6","7","8"]; function keepScroll(sel,fn){ G.kept=(G.kept||0)+1; fn(); }\n`;
const BEFORE = [["// PLACECHECK_START", "// PLACECHECK_END\n"], ["// PLACE78_START", "// PLACE78_END\n"], ["// HSCOURSES_START", "// HSCOURSES_END\n"]].map((x) => cut(x[0], x[1])).join("\n");
function boot(o) {
  o = Object.assign({}, o || {}); o.extra = PRE + (o.extra || ""); o.after = (o.pre || "") + BEFORE + (o.mid || "") + blk;
  const w = boot0(HTML, o);
  Object.assign(w.G.grade, { nine: { key: "9", from: "family" }, ten: { key: "10", from: "override" }, eight: { key: "8", from: "family" } });
  return w;
}
const tick = () => new Promise((r) => setTimeout(r, 0));
// give a whole check: right(thing, i) says whether question i of that thing is tapped as right
function give(w, kid, key, right) {
  const ev = w.ev; ev(`hcuOpen(${J(kid)},${J(key)})`); ev("hcuBegin()");
  const things = ev(`hcuThings(hcuClass(${J(key)}))`);
  things.forEach((t) => { t.items.forEach((x, i) => { if (right(t, i)) ev(`hcuTap(${i})`); }); ev("hcuNext()"); });
  return things;
}

(async () => {
  console.log("\n1. the marks");
  const HE = "// HSCOURSES_END\n";
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(HE) + HE.length === HTML.indexOf(A), "one HSCATCHUP block, right after HSCOURSES");
  ok(OLDHTML === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) && !/HSCATCHUP|HCU_|\bhcu[A-Z]|_hcu\b/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture cuts exactly the block and leaves no trace; it is in the control chain");
  ok(FX.controlChain > require("./test_fixtures/hs_courses_out.js").controlChain && once(fs.readFileSync(path.join(__dirname, "test_hs_courses.js"), "utf8"), 'require("./test_fixtures/hs_catchup_out.js").out('), "it comes out before the class picker's own fixture, and the picker's test takes it out first");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-28/.test(blk) && /Yes to both/.test(words) && /So have that freedom/.test(words) && /those should never go in unless a parent has actually seen them and said, yes, please add/.test(words), "dated with her words");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  const refs = code.match(/db\.ref\("[^"]*"/g) || [];
  ok(refs.length === 12 && refs.every((r) => /^db\.ref\("(mastery\/|notebookSettings\/)"$/.test(r)) && refs.filter((r) => /notebookSettings/.test(r)).length === 2 && !/unitStudies\//.test(code) && !/localStorage|\.remove\(|\.transaction\(/.test(code), "its writes go to the teen's cards and to its own small record, never to a unit", refs);
  ok((code.match(/db\.ref\("notebookSettings\/"\+kid\+"\/setup\/catchup\/"\+key/g) || []).length === 2 && (code.match(/!_dryRun\(\)|\|\|_dryRun\(\)/g) || []).length === 3, "one class's own spot and one mark inside it; every door behind db && !_dryRun()");
  ok(/function hcuWrite\(kid,key,rec\)\{\s*if\(!momHere\(\)/.test(code) && /function hcuMark\(kid,key,thing,ts\)\{\s*if\(!momHere\(\)/.test(code) && /function hcuGive\(kid,t\)\{\s*if\(!momHere\(\)\) return 0/.test(code) && /function hcuOpen\(kid,key\)\{\s*if\(!momHere\(\)/.test(code) && /function hcuAdd\(\)\{\s*if\(!_hcu\|\|_hcu\.view!=="done"\|\|!momHere\(\)\) return 0/.test(code) && /function hcuLineHtml\(kid,key,noted\)\{\s*if\(!momHere\(\)/.test(code), "Mom only: the button, the sheet, the record, the mark and the cards");
  ok(!/_path\b|_starters\b/.test(code), "no unit id is written out in the block");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no child's or family's name in the block's code");
  ok(/if\(fresh\)\{ fill\(\); box\.scrollTop=0; \} else keepScroll\("#hcu-sheet",fill\);/.test(code) && (code.match(/\.innerHTML=/g) || []).length === 1, "the sheet redraws through keepScroll on a tap inside the same view");
  ok(/_haMastReady/.test(code), "Add waits until the teen's cards are loaded (so no card is doubled)");

  console.log("\n2. every class has a check, or a written reason for none");
  { const w = boot(), ev = w.ev, all = ev("hscAll()"), NEEDS = ev("HCU_NEEDS"), NONE = ev("HCU_NONE");
    ok(all.length >= 7 && all.every((c) => { const own = c.parts.some((p) => p.u.course && p.u.course.key === c.key && Array.isArray(p.u.course.needs) && p.u.course.needs.length), row = !!(Array.isArray(NEEDS[c.key]) && NEEDS[c.key].length), none = typeof NONE[c.key] === "string" && NONE[c.key].length > 10; return (own || row) !== none; }), "each class on the list says what it leans on (on its own record, or a row here), or has a reason for no check (a new class must add one)", all.map((c) => c.key));
    ok(Object.keys(NEEDS).concat(Object.keys(NONE)).every((k) => all.some((c) => c.key === k)), "no row for a class that is not on the list");
    let bad = [], n = 0;
    all.forEach((c) => { const th = ev(`hcuThings(hcuClass(${J(c.key)}))`), ownN = (c.parts.map((p) => p.u.course && p.u.course.key === c.key && p.u.course.needs).find(Array.isArray) || null), want = Math.min(6, (ownN || NEEDS[c.key] || []).length); n += th.length;
      if (th.length !== want || th.length > 6) bad.push([c.key, "count", th.length, want]);
      if (new Set(th.map((t) => t.key)).size !== th.length) bad.push([c.key, "twice"]);
      th.forEach((t) => {
        if (!/^[A-Za-z0-9_]+$/.test(t.key) || !t.say || !t.ask || t.items.length < 4 || t.need !== t.items.length - 1) bad.push([c.key, t.key, "shape"]);
        if (!t.items.every((x) => Array.isArray(x) && x[0] && x[1])) bad.push([c.key, t.key, "an item without an answer"]);
        if (!t.to.length || !t.to.every((x) => w.STARTER_UNITS[x.id] && w._ustCards(w.STARTER_UNITS[x.id](), x.stage).length > 0)) bad.push([c.key, t.key, "no cards behind it"]);
        if (t.to.some((x) => /a parent(\u2019|')s choice/i.test(String(((x.u.stages || []).find((s) => s.n === x.stage) || {}).label || "")))) bad.push([c.key, t.key, "a parent's-choice stage"]);
        // what a class leans on comes before it: never a stage at or past the class's own start in the same unit
        c.parts.forEach((p) => t.to.forEach((x) => { if (x.id === p.id && x.stage >= p.stage) bad.push([c.key, t.key, "not before the class"]); }));
      }); });
    ok(!bad.length && n === 26, "26 things in all: each one found, four questions with answers, known at all but one, cards behind it, before the class, none a parent's choice", bad.length ? bad : n);
    ok(ev('hcuThings(hcuClass("civics_econ"))').length === 0 && ev('hcuThings(hcuClass("world_history"))').length === 0 && /very beginning/.test(NONE.civics_econ), "a class that starts at the very beginning of its unit has no check");
    const voc = ev('hcuThings(hcuClass("vocabulary"))');
    ok(voc.length === 5 && voc.every((t) => /Say each word and ask what it means/.test(t.ask) && t.items.every((x) => !/\?|:/.test(x[0]))) && new Set(voc.flatMap((t) => t.items.map((x) => x[0]))).size === 20, "the vocabulary check asks 20 different words taken from the unit's own cards", voc.map((t) => t.items.map((x) => x[0])));
    const mon = ev('hcuThings(hcuClass("money_teens"))');
    ok(mon.slice(1).every((t) => t.ask === "Ask each one out loud." && t.items.every((x) => /^[A-Z].*\?$/.test(x[0]) && !/^[A-Za-z ]+: /.test(x[0]))), "a card that is a question is asked as it is, without its topic word in front", mon.slice(1).map((t) => t.items.map((x) => x[0])));
    ok(ev('hcuThing(hcuClass("algebra1_a"),"math/algebra/nope")') === null && ev('hcuThing(hcuClass("algebra1_a"),{own:0,stage:1})') === null && ev('hcuThing(hcuClass("vocabulary"),{own:0,stage:33})') === null, "a step that is not there, or a stage that is not before the class, is not asked");
    // a unit's own record wins
    const id = all.find((c) => c.key === "civics_econ").parts[0].id;
    const w2 = boot({ pre: `{ const mk0=STARTER_UNITS[${J(id)}]; STARTER_UNITS[${J(id)}]=function(){ const u=mk0(); u.course={key:"civics_econ",name:"Government",subject:"social",usual:["12"],after:[],stage:3,what:"x",needs:[{own:0,stage:1},{own:0,stage:2},"math/ratio/percentOf"]}; return u; }; }\n` });
    const own = w2.ev('hcuThings(hcuClass("civics_econ"))');
    ok(own.length === 3 && own[0].key === "s0_1" && own[2].key === "ratio_percentOf", "a unit that says what its class leans on (course.needs) is read, ahead of the rows here", own.map((t) => t.key)); }

  console.log("\n3. the door on the class picker");
  { const w = boot(), ev = w.ev;
    ev('hscOpen("nine")'); const base = ev("hcuSheet0()"), html = ev("hscSheetHtml()");
    const spans = html.match(/<span data-hcu="[a-z0-9_]+"/g) || [];
    ok(J(spans.map((s) => s.slice(16, -1))) === J(["algebra_ready", "algebra1_a", "geometry_start", "vocabulary", "money_teens"]), "a button on each class that has a check, none on the two that start at the beginning", spans);
    ok(html.replace(/<span data-hcu="[^]*?<\/span>(?=<\/span><\/label>)/g, "") === base, "the picker's own sheet is otherwise exactly as it was");
    const rowOf = (h, k) => { const a = h.indexOf('<div data-hsc="' + k + '"'), b = h.indexOf('<div data-hsc="', a + 5); return h.slice(a, b < 0 ? h.length : b); };
    const geo = rowOf(html, "geometry_start"), rdy = rowOf(html, "algebra_ready");
    ok(/Usually taken after Algebra 1, the first half\. You can still start it now\./.test(geo) && /🧭 Short check: what would Nine need first\?/.test(geo) && /About 12 minutes\. It offers catch-up cards for anything missing, and it never holds the class back\./.test(geo) && geo.indexOf("Usually taken after") < geo.indexOf("data-hcu"), "where the \"usually after\" note shows, the offer sits right under it", geo);
    ok(/🧭 Short check for this class/.test(rdy) && !/need first/.test(rdy), "a class with no note gets the quiet button");
    ok(/onclick="event\.preventDefault\(\);event\.stopPropagation\(\);hcuOpen\('nine','geometry_start'\)"/.test(geo) && /<button type="button"/.test(geo) && geo.indexOf("data-hcu") < geo.indexOf("</span></label>"), "the tap opens the check and does not tick the class");
    ok(!/disabled/.test(geo.slice(0, geo.indexOf("data-hcu"))), "the class's own tick is not switched off by the note or the check");
    // the note goes when the earlier class is ticked; the button stays, quiet
    ev('hscTick("algebra1_a")'); const geo2 = rowOf(ev("hscSheetHtml()"), "geometry_start");
    ok(!/Usually taken after/.test(geo2) && /🧭 Short check for this class/.test(geo2), "once the earlier class is ticked the note goes and the button turns quiet");
    ok(w.G.writes.length === 0 && w.G.tx.length === 0, "drawing all this writes nothing");
    ev('momHere=function(){ return false; }'); ok(ev("hscSheetHtml()") === ev("hcuSheet0()") && ev('hcuOpen("nine","geometry_start")') === false, "not Mom: no button, no sheet");
    const w8 = boot(); ok(w8.ev('hcuLineHtml("eight","geometry_start",true)') === "" && w8.ev('hcuOpen("eight","geometry_start")') === false && w8.ev('hcuOpen("nine","world_history")') === false, "not for an 8th grader; no sheet for a class with no check"); }

  console.log("\n4. giving a check");
  { const w = boot(), ev = w.ev;
    ev('hscOpen("nine")');
    ok(ev('hcuOpen("nine","geometry_start")') === true && ev("_hcu.view") === "home", "the button opens the check's first page");
    let h = w.G.content.innerHTML;
    ok(/Short check before Geometry, the first steps/.test(h) && /About 12 minutes/.test(h) && /<li>Lines and angles<\/li>/.test(h) && /<li>Square numbers and square roots<\/li>/.test(h) && /only when you tap Add/.test(h) && /never holds the class back\. Nine can start Geometry, the first steps today, whatever it finds\./.test(h), "it says how long, what is looked at, and that the class is never held back", h);
    ev("hcuBegin()"); h = w.G.content.innerHTML;
    ok(ev("_hcu.view") === "run" && /Part 1 of 6/.test(h) && /What do we call two lines that never cross\?/.test(h) && !/Answer:/.test(h) && !/parallel lines/.test(h), "the first thing is asked, with the answers hidden");
    ev("hcuAns()"); ok(/Answer: parallel lines/.test(w.G.content.innerHTML), "Show answers shows them to Mom");
    const kept = w.G.kept; ev("hcuTap(0)"); ok(w.G.kept === kept + 1 && /Next \(1 of 4 right\)/.test(w.G.content.innerHTML), "a tap keeps the sheet's place and counts");
    ok(w.G.writes.length === 0, "nothing is saved while the check is going");
    ev("hcuClose()"); ok(ev("_hcu") === null && w.G.writes.length === 0 && /data-hsc="geometry_start"/.test(w.G.content.innerHTML), "Stop for now saves nothing and the picker is back");
    // a whole check: knows lines, angles, families, perimeter; misses equations (2 of 4) and squares (0 of 4)
    const things = give(w, "nine", "geometry_start", (t, i) => t.key === "algebra_equation" ? i < 2 : t.key !== "algebra_squares");
    ok(things.length === 6 && ev("_hcu.view") === "done", "after the last thing the result shows");
    ok(w.G.writes.length === 1 && w.G.writes[0][0] === "set" && w.G.writes[0][1] === "notebookSettings/nine/setup/catchup/geometry_start" && J(w.G.writes[0][2].r) === J({ shapes_shapeLines: 1, shapes_shapeAngles: 1, shapes_shapeFam: 1, measure_perimeter: 1, algebra_equation: 0, algebra_squares: 0 }) && w.G.writes[0][2].ts > 0 && w.G.tx.length === 0, "one targeted set of that class's own spot: all but one right counts as known", w.G.writes);
    ok(J(ev('hscSaved("nine")')) === "{}" && Object.keys(w.units()).length === 0 && !w.G.masteryData.nine, "no class ticked, no unit touched, no card added by the check itself");
    // three of four right = known
    const w3 = boot(); w3.ev('hscOpen("nine")'); give(w3, "nine", "algebra_ready", (t, i) => i !== 0);
    ok(Object.values(w3.G.writes[0][2].r).every((v) => v === 1) && /Nine knows what this class leans on\. There is nothing to catch up\./.test(w3.G.content.innerHTML) && !/id="hcu-add"/.test(w3.G.content.innerHTML), "three of four right on everything: nothing to catch up, no Add button"); }

  console.log("\n5. the result and the one Add tap");
  { const w = boot(), ev = w.ev; ev('hscOpen("nine")');
    give(w, "nine", "geometry_start", (t, i) => t.key === "algebra_equation" ? i < 2 : t.key !== "algebra_squares");
    const h = w.G.content.innerHTML, eqN = ev('hcuNew("nine",hcuThings(hcuClass("geometry_start"))[4].to[0]).length'), sqN = ev('hcuNew("nine",hcuThings(hcuClass("geometry_start"))[5].to[0]).length');
    ok(/Nine is missing 2 of the 6 things this class leans on\./.test(h) && (h.match(/✓ Nine knows it/g) || []).length === 4 && (h.match(/To catch up/g) || []).length === 2, "one line per thing: four known, two to catch up", h);
    ok(eqN === 31 && sqN === 48 && h.indexOf("Catch-up cards: the first 10 of 31 from Before Algebra, Equations and inequalities.") > 0 && h.indexOf("Catch-up cards: the first 10 of 48 from Before Algebra, Square numbers and square roots.") > 0 && /id="hcu-add"[^>]*>Add the 20 catch-up cards</.test(h), "each missed thing names its unit and stage and offers its first 10 cards, not all of them; the one button says the smaller number", h);
    const first10 = ev('_ustCards(hcuSrc(hcuThings(hcuClass("geometry_start"))[4].to[0]),9).slice(0,10).map(function(c){ return c.name; })');
    const before = w.G.writes.length; const n = ev("hcuAdd()"); const wr = w.G.writes.slice(before);
    ok(n === 20 && /Added\. 20 catch-up cards are in Nine’s drills now, a few new ones at a time\. If Nine still misses something when you give this check again, its next cards are offered then\. Nothing else changed/.test(w.G.content.innerHTML), "Add says what it did, and when more would come", w.G.content.innerHTML.slice(0, 600));
    ok(wr.length > 4 && wr.every((x) => /^mastery\/nine(_custom_items|_settings\/[a-z_]+)?$/.test(x[1]) || /^notebookSettings\/nine\/setup\/catchup\/geometry_start\/add\/(algebra_equation|algebra_squares)$/.test(x[1])), "every write is to the teen's cards or to this check's own mark", wr.map((x) => x[1]));
    ok(!wr.some((x) => /unitStudies|courses/.test(x[1])) && w.G.tx.length === 0 && Object.keys(w.units()).length === 0 && J(ev('hscSaved("nine")')) === "{}", "nothing under unitStudies and no class ticked: the teen's place in a unit is not moved");
    const items = w.G.masteryData.nine || [], bank = w.G.masteryData.nine_custom_items || [];
    ok(bank.length === 20 && items.length > 0 && items.length <= 9 && items.every((i) => i.status === "introduction"), "20 cards in the teen's list, 10 for each gap; only a few start as learning cards (the teen's new-cards-at-a-time number holds)", [items.length, bank.length]);
    ok(J(bank.filter((b) => b.cat === "Before Algebra").map((b) => b.name)) === J(first10) && ev("HCU_FIRST") === 10, "a gap's 10 are the first cards of its stage, in the order the unit teaches them", bank.map((b) => b.name).slice(0, 12));
    ok(wr.filter((x) => /\/add\//.test(x[1])).length === 2 && wr.filter((x) => /\/add\//.test(x[1])).every((x) => x[0] === "set" && x[2] > 0), "one mark per thing added");
    const h2 = w.G.content.innerHTML;
    ok(!/id="hcu-add"/.test(h2) && (h2.match(/Catch-up cards added /g) || []).length === 2, "the button goes once the cards are in");
    const b2 = w.G.writes.length; ok(ev("hcuAdd()") === 0 && w.G.writes.length === b2 && (w.G.masteryData.nine_custom_items || []).length === 20, "a second tap adds nothing: more comes only after a new check");
    ev("hcuClose()"); const row = w.G.content.innerHTML;
    ok(/🧭 Checked [A-Z][a-z]{2} \d+: Nine knows 4 of 6\. Catch-up cards were added\./.test(row) && /See the check/.test(row), "back on the picker the class's line says what was found");
    // the check given again: equations now known, squares still missed → the next 10 of that one gap only
    const b3 = w.G.writes.length; give(w, "nine", "geometry_start", (t) => t.key !== "algebra_squares");
    const rec2 = w.G.writes[b3][2], h3 = w.G.content.innerHTML;
    ok(w.G.writes.length === b3 + 1 && rec2.r.algebra_equation === 1 && rec2.r.algebra_squares === 0 && rec2.had.algebra_equation > 0 && rec2.had.algebra_squares > 0 && !rec2.add, "a new check keeps on record what was added after the earlier one", rec2);
    ok(h3.indexOf("Still missed. The next 10 of 38 from Before Algebra, Square numbers and square roots.") > 0 && /id="hcu-add"[^>]*>Add the 10 catch-up cards</.test(h3) && !/Equations and inequalities/.test(h3), "still missed on a new check: the next 10 for that gap are offered; a gap that closed gets no more", h3);
    ok(ev("hcuAdd()") === 10 && (w.G.masteryData.nine_custom_items || []).length === 30 && new Set(w.G.masteryData.nine_custom_items.map((b) => b.cat + "|" + b.name)).size === 30, "they are ten new cards, none twice");
    // a gap with few cards left offers what is left, then nothing
    const w5 = boot(), e5 = w5.ev; e5('hscOpen("nine")'); let rounds = 0, total = 0;
    for (let k = 0; k < 6; k++) { give(w5, "nine", "geometry_start", (t) => t.key !== "algebra_equation"); const got = e5("hcuAdd()"); if (!got) break; rounds++; total += got; }
    ok(rounds === 4 && total === 31 && /Taught in Before Algebra, Equations and inequalities\. Nine already has these cards\./.test(w5.G.content.innerHTML) && !/id="hcu-add"/.test(w5.G.content.innerHTML), "check after check the gap's 31 cards come 10, 10, 10, 1; then the result says the teen has them all", [rounds, total]);
    // the replay: the same cards through the Units tab's own write, line by line, minus its two unitStudies lines
    const w2 = boot(), e2 = w2.ev;
    const mine = e2(`(function(){ const t=hcuThings(hcuClass("algebra1_a"))[1].to[0]; const w=_ustApply(hcuSrc(t),"nine",t.stage,"","",""); hcuWriteCards("nine",w); const a=G.writes.slice(); G.writes.length=0; _ustWrite(t.id,"nine",w,{stage:t.stage}); const b=G.writes.slice(); G.writes.length=0; return [a,b]; })()`);
    const theirs = mine[1].filter((x) => !/^unitStudies\//.test(x[1]));
    ok(mine[0].length >= 4 && J(mine[0]) === J(theirs) && mine[1].length === theirs.length + 2, "its card writes are the Units tab's own, write for write, without the two lines that enrol a child in a unit", [mine[0].map((x) => x[1]), mine[1].map((x) => x[1])]); }

  console.log("\n6. a class is never blocked");
  { const w = boot(), ev = w.ev; ev('hscOpen("nine")');
    // knows nothing at all on the Geometry check, adds every catch-up card, then ticks Geometry and the class it "usually" follows
    give(w, "nine", "geometry_start", () => false); ev("hcuAdd()"); ev("hcuClose()");
    ev('hscTick("geometry_start")'); ev("hscSave()"); await tick(); await tick();
    const saved = ev('hscSaved("nine")'), geoId = ev('hcuClass("geometry_start").parts[0].id'), u = w.units()[geoId];
    ok(saved.geometry_start && saved.geometry_start.on === true && u && u.kidStage.nine.stage === 11 && u.enrolled.nine === true, "with every thing missed, Geometry is still ticked, saved and started at its own stage", [saved, u && u.kidStage]);
    // the squares catch-up cards sit in the very deck Getting ready for algebra starts in
    const part = ev('(function(){ const p=hcuClass("algebra_ready").parts[0]; return [hcuPart0("nine",p), hscPartState("nine",p)]; })()');
    ok(part[0] === "cards" && part[1] === "open", "catch-up cards alone do not make the picker think the teen already has a class's deck", part);
    ev('hscTick("algebra_ready")'); ev("hscSave()"); await tick(); await tick();
    const rdyId = ev('hcuClass("algebra_ready").parts[0].id'), u2 = w.units()[rdyId];
    ok(u2 && u2.kidStage.nine.stage === 11 && /The first new cards are in Nine’s drills/.test(ev("_hsc.msg")), "so that class starts as usual when Mom ticks it later", [u2 && u2.kidStage, ev("_hsc.msg")]);
    const names = (w.G.masteryData.nine_custom_items || []).map((b) => b.cat + "|" + b.name);
    ok(new Set(names).size === names.length, "and no card is in the teen's list twice");
    // a teen with cards of their own in that deck is still left alone, as before
    const w2 = boot({ mastery: { ten: [{ id: "x1", subject: "Algebra Steps", prompt: "my own card", status: "active" }] } }); w2.ev('hscOpen("ten")');
    give(w2, "ten", "geometry_start", () => false); w2.ev("hcuAdd()");
    ok(w2.ev('(function(){ const p=hcuClass("algebra_ready").parts[0]; return hscPartState("ten",p); })()') === "cards", "a teen who has cards of their own in that deck is left alone, as the picker always did"); }

  console.log("\n7. a parent's-choice stage is never added by a check");
  { const w0 = boot(), id = w0.ev('hcuClass("money_teens").parts[0].id');
    // pretend Money's Borrowing stage were a parent's-choice topic
    const pre = `{ const mk0=STARTER_UNITS[${J(id)}]; STARTER_UNITS[${J(id)}]=function(){ const u=mk0(); u.stages=u.stages.map(function(s){ return s.n===15?Object.assign({},s,{label:s.label+", a parent\\u2019s choice"}):s; }); return u; }; }\n`;
    const w = boot({ pre: pre }), ev = w.ev;
    const th = ev('hcuThings(hcuClass("money_teens"))');
    ok(th.length === 4 && !th.some((t) => t.key === "s0_15"), "a thing taken from a parent's-choice stage is not asked at all", th.map((t) => t.key));
    const t15 = `{id:${J(id)},stage:15,u:STARTER_UNITS[${J(id)}]()}`;
    ok(J(ev(`hcuOffer("nine",${t15})`)) === J({ n: 0, why: "choice" }) && ev(`hcuGive("nine",${t15})`) === 0 && w.G.writes.length === 0 && !w.G.masteryData.nine, "and its cards are never handed out from here, whatever a check found");
    const wp = boot({ pre: pre.replace('Object.assign({},s,{label:s.label+", a parent\\u2019s choice"})', 'Object.assign({},s,{pick:"parent choice"})') });
    ok(wp.ev(`hcuOffer("nine",${t15}).why`) === "choice" && !/PCGATE|PCG_|\bpcg[A-Z]/.test(blk), "a stage marked by its pick is held the same way; the gate's own block is not named here (it reads the label, as the gate does)");
    ok(/parent\\u2019s-choice topic, so it is never added from here\. Read its cards first under \\u\{1F440\} A parent\\u2019s choice\./.test(code), "the result points Mom to the read-first page instead"); }

  console.log("\n8. Mom only");
  { const w = boot(), ev = w.ev; ev('hscOpen("nine")');
    give(w, "nine", "geometry_start", () => false); const n0 = w.G.writes.length;
    ev('momHere=function(){ return false; }');
    ok(ev("hcuAdd()") === 0 && w.G.writes.length === n0 && !w.G.masteryData.nine, "Add does nothing when Mom is not here");
    ok(ev('hcuWrite("nine","geometry_start",{ts:1,r:{}})') === false && ev('hcuMark("nine","geometry_start","algebra_equation",1)') === false && w.G.writes.length === n0, "nor do the record and the mark"); }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();

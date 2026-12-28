/*
 * NEWBOOK — a new book never takes over an old one's finished lessons (found 2026-12-27, walking a pretend family through a year).
 * Deleting a class keeps its record on purpose. A class's key comes from its name, and lesson ids start at L0001 again, so "Math"
 * deleted after 60 lessons and a new "Math" added opened at Lesson 61 with 60 lessons checked off that the new book never had.
 *   run: node test_new_book_fresh.js      (pretend child and book only)
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const { world, BOOK } = require("./test_addflow.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const J = x => JSON.stringify(x);
const fnIn = (s, name) => { const i = s.indexOf("function " + name + "("); if (i < 0) throw new Error("no function " + name);
  let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const BLOCK = SRC.slice(SRC.indexOf("// NEWBOOK_START"), SRC.indexOf("// NEWBOOK_END"));
const lid = n => "L" + String(n).padStart(4, "0");
const marks = n => { const o = {}; for (let i = 1; i <= n; i++) o[lid(i)] = { ts: i, day: "2026-10-01" }; return o; };
const data = o => Object.assign({ subjects: { kid_a: {} }, lessons: {}, weekDays: {}, skiplog: {}, rebaseline: {} }, o);

function add(cd, form, src, noBlock) {
  const w = world(src || SRC, { noFlow: true, currData: cd });
  if (!noBlock) vm.runInContext(BLOCK, w.ctx);
  w.run("ceOpenAdd('kid_a')"); Object.assign(w.ctx.ceAddForm, BOOK, form); w.type("ce-add-name", form.name); w.run("ceAddSave()");
  const set = w.writes.find(x => x[0] === "set" && /^curriculum\/subjects\//.test(x[1]));
  const key = set && set[1].split("/").pop(), rec = set && set[2];
  const done = key ? Object.keys((((cd.done || {}).kid_a) || {})[key] || {}).filter(l => ((rec || {}).lessonIds || []).includes(l)).length : null;
  return { w, key, rec, done };
}
console.log("── 1. Math deleted after 60 lessons, a new Math added ──");
{
  const cd = data({ done: { kid_a: { math: marks(60) } }, resources: { kid_a: { math: { L0001: { notes: "old" } } } } }), keep = J([cd.done, cd.resources]);
  const old = add(data({ done: { kid_a: { math: marks(60) } } }), { name: "Math" }, SRC, true);
  ok("without the fix the new book starts with 60 lessons finished", old.key === "math" && old.done === 60, [old.key, old.done]);
  const r = add(cd, { name: "Math" });
  ok("the new book starts with none finished", r.done === 0 && r.key === "math_2", [r.key, r.done]);
  ok("she still sees the name she typed, and all of its lessons", r.rec.display === "Math" && r.rec.lessonSeq.length === 120 && r.rec.lessonIds[0] === "L0001");
  ok("its plan goes by the new key too", r.rec.planId === "kid_a__math_2", r.rec.planId);
  ok("the old book's record is untouched", J([cd.done, cd.resources]) === keep);
  ok("nothing is written to the old key", !r.w.writes.some(x => /\/math(\/|$)/.test(x[1])));
  ok("its card opens on the new class", r.w.log.opened.join() === "kid_a|math_2", r.w.log.opened);
  const again = add(cd, { name: "math" });
  ok("adding Math once more says the child has it, and writes nothing", !again.key && again.w.log.alerts.length === 1 && again.w.writes.length === 0, again.w.log.alerts);
  delete cd.subjects.kid_a.math_2; cd.done.kid_a.math_2 = marks(5);
  const third = add(cd, { name: "Math" });
  ok("the third Math starts fresh as well", third.key === "math_3" && third.done === 0, third.key);
}
console.log("── 2. nothing else changes ──");
{
  const a = add(data({}), { name: "Math" }), b = add(data({}), { name: "Math" }, SRC, true);
  ok("a first Math is saved exactly as before", a.key === "math" && J(a.w.writes) === J(b.w.writes));
  ok("another child's old Math doesn't matter", add(data({ done: { kid_b: { math: marks(9) } } }), { name: "Math" }).key === "math");
  ok("a daily job keeps its own key and its record", add(data({ done: { kid_a: { piano: marks(3) } } }), { name: "Piano", tracking: "daily" }).key === "piano");
  const live = data({}); live.subjects.kid_a.math = { display: "Math" }; live.done = { kid_a: { math: marks(4) } };
  const r = add(live, { name: "Math" });
  ok("a class that's still there is still refused", !r.key && r.w.log.alerts.length === 1);
  const l2 = data({}); l2.subjects.kid_a.math_2 = { display: "Math 2" };
  ok("Math 2 beside a new Math is fine", add(l2, { name: "Math" }).key === "math");
}
console.log("── 3. Copy a class to another child ──");
{
  const run = (to, src) => {
    const w = world(SRC, { noFlow: true, currData: { subjects: { kid_a: { math: { display: "Math", days: "Mon", allowedDays: ["Mon"], lessonSeq: ["Lesson 1", "Lesson 2"], lessonIds: ["L0001", "L0002"] } }, kid_b: to.subjects || {} }, done: { kid_b: to.done || {} }, lessons: {}, weekDays: {} } });
    vm.runInContext(BLOCK + "\nfunction cw(x){return x;} var landed=[]; function kyCopyLand(k,s){landed.push(k+'|'+s);}\n" + fnIn(SRC, "cbCopyTo"), w.ctx);
    w.run("cbKid='kid_a'; cbSubjKey='math'; cbCopyTo('kid_b')");
    return { w, p: w.writes.filter(x => /subjects/.test(x[1])).map(x => x[1]).join(), landed: w.run("landed").join(), msg: w.run("cbMsg") };
  };
  const f = run({ done: { math: marks(2) } });
  ok("a child who once had Math gets the copy fresh, and it opens", f.p === "curriculum/subjects/kid_b/math_2" && f.landed === "kid_b|math_2", [f.p, f.landed]);
  ok("a child who never had it: same as before", run({}).p === "curriculum/subjects/kid_b/math");
  const h = run({ subjects: { math_2: { display: "Math" } }, done: { math: marks(2) } });
  ok("a child who has the newer Math isn't given a second one", h.p === "" && /already has Math/.test(h.msg), h.msg);
}
console.log("── 4. the test catches the fault ──");
{
  const mut = SRC.replace('if(f.tracking!=="daily"&&typeof subjNewKey==="function") key=subjNewKey(kid,key);', "");
  ok("with the line taken out, 60 lessons come back finished", mut !== SRC && add(data({ done: { kid_a: { math: marks(60) } } }), { name: "Math" }, mut).done === 60);
}
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

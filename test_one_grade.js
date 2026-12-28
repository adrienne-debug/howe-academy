// 🎓 ONEGRADE — the app uses the grade it already has (Adrienne 2026-12-27: "if the app already has the information once, they shouldn't need to do
// it again"). Run: node test_one_grade.js      (needs test_fixtures/one_grade_out.js)
//  A child on a notebook called "(4th …)" with no saved grade was at the bottom of every starting place; and four parts read only the Family
//  grade, which the set-up questions never fill. Read only: nothing is ever saved. Every child here is made up.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const IX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), FX = require("./test_fixtures/one_grade_out.js"), WAS = FX.out(IX), J = JSON.stringify;
const cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
const fnOf = (src, n) => { let a = src.indexOf("\nfunction " + n + "("); if (a < 0) throw new Error("no function " + n); a++; let i = src.indexOf("{", a), d = 0; for (; i < src.length; i++) { if (src[i] === "{") d++; else if (src[i] === "}") { d--; if (!d) break; } } return src.slice(a, i + 1); };
const line = (src, a) => src.slice(src.indexOf(a), src.indexOf("\n", src.indexOf(a)));
const app = (src, kids, set, names) => {
  const w = [], c = { window: {}, console, notebookSettings: set || {}, tab: "x", ROSTER_DEF: kids, NB_KIDS: names || [], momHere: () => true, _dryRun: () => false, HA_LS: { setItem() {} }, isPreK: (k) => { const r = kids.find((x) => x.id === k); return !!r && r.schoolAge === false; }, db: { ref: (p) => ({ set: (v) => w.push(p), remove: () => w.push(p), update: () => w.push(p) }) } };
  vm.createContext(c); vm.runInContext([fnOf(src, "nbRecOf"), fnOf(src, "nbGradeOf"), cut(src, "// NBLEVEL_START", "// NBLEVEL_END"), src.indexOf("// ONEGRADE_START") > 0 ? cut(src, "// ONEGRADE_START", "// ONEGRADE_END") : "",
    line(src, "const MLD_BANDS="), fnOf(src, "mldGrade"), fnOf(src, "mldBandFor"), fnOf(src, "mldDefault"), fnOf(src, "dcLevel"), line(src, "const CK_GRADE_SUGGEST="), fnOf(src, "ckGradeOf"), fnOf(src, "ckSuggest"), line(src, "const RC_BANDS="), fnOf(src, "reCapDefault")].join("\n"), c); c.writes = w; return c; };
const all = (c, k) => { const g = c.nbLevelGrade(k); return [g && g.key, g && g.from, c.nbLevelCtx(k).grade || "", c.mldDefault(k) || 0, c.dcLevel(k), c.ckSuggest(k) || 0, c.reCapDefault(k)]; };

ok("one ONEGRADE block, her words and the date; the fixture takes every trace out and is in the control chain", IX.split("// ONEGRADE_START").length === 2 && /2026-12-27/.test(cut(IX, "// ONEGRADE_START", "// ONEGRADE_END")) && !/ONEGRADE/.test(WAS) && FX.out(WAS) === WAS && /^\d{4}-\d\d-\d\d/.test(FX.controlChain));
ok("the block saves nothing", !/\bdb\b|setItem|\.set\(/.test(cut(IX, "// ONEGRADE_START", "// ONEGRADE_END")));
const KIDS = [{ id: "max", schoolAge: true }, { id: "ava", schoolAge: true }, { id: "mia", schoolAge: true }, { id: "kit", schoolAge: false }, { id: "leo", schoolAge: true, grade: "2" }, { id: "sam", schoolAge: true }, { id: "old", schoolAge: true }];
const SET = { ava: { gradeOverride: "6" }, mia: { gradeOverride: "1" }, old: { gradeOverride: "6" } }, NM = [{ k: "max", label: "Max (4th 🤖)" }, { k: "ava", label: "Ava (6th 🐍)" }, { k: "mia", label: "Mia (1st 🦄)" }, { k: "kit", label: "Kit (Pre-K 🦕)" }, { k: "leo", label: "Leo (starter notebook)" }, { k: "sam", label: "Sam (starter notebook)" }, { k: "old", label: "Old (5th 🐍)" }];
const N = app(IX, KIDS, SET, NM), O = app(WAS, KIDS, SET, NM), got = (k) => [all(O, k), all(N, k)];
ok("no saved grade, a notebook called (4th …): 4th everywhere it was guessing or blank", J(got("max")) === J([[null, null, "", 0, "middle", 0, 35], ["4", "name", "4th Grade", 25, "middle", 8, 35]]), got("max"));
ok("a grade picked for the notebook (6th, 1st) now reaches the parts that looked only at Settings ▸ Family", J(got("ava")) === J([["6", "override", "6th Grade", 0, "middle", 0, 35], ["6", "override", "6th Grade", 35, "upper", 10, 45]]) && J(got("mia")) === J([["1", "override", "1st Grade", 0, "middle", 0, 35], ["1", "override", "1st Grade", 15, "early", 3, 25]]), [got("ava"), got("mia")]);
ok("a Pre-K child, a child with a Family grade, and a child with nothing to go by: as before", ["leo", "sam"].every((k) => J(all(O, k)) === J(all(N, k))) && all(N, "sam")[0] === null && J(all(N, "kit").slice(0, 5)) === J(all(O, "kit").slice(0, 5)), [got("kit"), got("leo"), got("sam")]);
ok("a year-old name never beats a grade Mom picked", all(N, "old")[0] === "6" && all(N, "old")[1] === "override");
ok("the Family grade still comes first for its own parts", (() => { const c = app(IX, [{ id: "leo", schoolAge: true, grade: "2" }], { leo: { gradeOverride: "3" } }, []); return c.mldGrade("leo") === 2 && c.nbLevelGrade("leo").key === "3"; })());
ok("the Grade picker says where the grade comes from, and no longer says none is set", /4th, from the notebook’s name/.test(N.nbLevelCardHtml("max")) && !/No grade is set/.test(N.nbLevelCardHtml("max")) && /No grade is set/.test(N.nbLevelCardHtml("sam")) && /none set/.test(N.nbLevelCardHtml("ava")));
ok("in Set up school a grade read from the name is filled in and saved like a picked one", /if\(lv\.from!=="before"&&lv\.from!=="name"\) g0=g;/.test(IX));
ok("looking writes nothing", N.writes.length === 0);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

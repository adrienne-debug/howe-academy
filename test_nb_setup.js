// ✨ NBSETUP — one tap sets up a new child's notebook (Andrew 2026-12-15, after trying the builder for a 7th grader in another
// family: the daily page "wasn't building"; step 2 of the fix order he said yes to: "pick the grade and get the right notebook
// with the ladders on at that grade's level, plus a plain note whenever something is on but can't print").
// Run: node test_nb_setup.js
//  (a) the marks: one NBSETUP block right after NBSUBLV_WIRE; its row on the Customize card right under Grade; no Firebase call of
//      its own (the two writers it calls are the only ones); Mom only; no dialogs; no 🔀; the fixture takes it out exactly
//  (b) the plan, with the real notebooks.js page library: each grade → its 📚 notebook and its ladders; who is never offered it
//  (c) the tap: the notebook through nbSetType, each ladder still off through nbLadderWrite(kid, kind, "on", true) — nothing else,
//      nothing already on touched, nothing when Mom isn't here, nothing a second time
//  (d) the row: the button and its words; the ask for a grade; the Pre-K / K line; the "on but no level" note
//  (e) a notebook built after the tap has a daily page for every school day and the Daily skills pages
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const IX = require("./test_fixtures/setup_survey_out.js").out(require("./test_fixtures/testprep_out.js").out(require("./test_fixtures/reading_check_out.js").out(require("./test_fixtures/nb_trail_out.js").out(require("./test_fixtures/hs_courses_out.js").out(require("./test_fixtures/hs_notebook_out.js").out(rd("index.html")) /* 🎓 HSNOTEBOOK (2026-12-29, test_nb_highschool.js) wraps nbSetupPlan for a teen: taken out first */) /* 🎓 HSCOURSES (2026-12-29, test_hs_courses.js) adds its row to the set-up card from its own block: taken out first */))) /* 📝 TESTPREP (2026-12-27, test_testprep.js): the 1st- and 2nd-grade Language rungs and the Test prep switch — taken out first */) /* 🧭 SETUPSURVEY (2026-12-25, test_setup_survey.js) calls the one-tap set-up from its own block: taken out first */, SRC = rd("notebooks.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const END = "// NBSETUP_END\n", W0 = IX.indexOf("// NBSETUP_START"), W1 = IX.indexOf(END);
ok("one NBSETUP block, right after NBSUBLV_WIRE", W0 === IX.indexOf("// NBSUBLV_WIRE_END\n") + "// NBSUBLV_WIRE_END\n".length && W1 > W0 && IX.split("NBSETUP_START").length === 2);
const BLK = IX.slice(W0, W1), BC = code(BLK);
ok("the block dates his words", /2026-12-15/.test(BLK) && /wasn’t building|wasn't building/.test(BLK) && /yes love that idea/.test(BLK));
ok("no Firebase call of its own: it writes only through nbSetType and nbLadderWrite", !/db\.ref|\.set\(|\.update\(|\.remove\(|HA_LS/.test(BC) && /nbSetType\(kid,p\.type\)/.test(BC) && /nbLadderWrite\(kid,k,"on",true\)/.test(BC));
ok("the tap and the row are Mom only; no dialogs", /function nbSetupGo\(kid\)\{\n  if\(!momHere\(\)\) return false;/.test(BLK) && /function nbSetupRowHtml\(kid\)\{\n  if\(!momHere\(\)\) return "";/.test(BLK) && !/alert\(|confirm\(|prompt\(/.test(BC));
ok("its row sits on the Customize card right under Grade, above Notebook:", IX.indexOf('    nbLevelCardHtml(kid)+   // 📏 NBLEVEL: Grade\n    ((typeof nbSetupRowHtml==="function")?nbSetupRowHtml(kid):"")+   // ✨ NBSETUP: one tap sets up a new child\'s notebook\n    ((typeof nbTypeRowHtml==="function")?nbTypeRowHtml(kid):"")+') > 0);
ok("not in Same as another kid's copy", !/nbSetup/.test(IX.slice(IX.indexOf("// NB_CUSTOM_COPY_START"), IX.indexOf("// NB_CUSTOM_COPY_END"))));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
const FX = require("./test_fixtures/nb_setup_out.js");
// 🌱 NBWAITNOTE_WIRE (2026-12-23, test_nb_wait_note.js) wraps the same row after UNITFEED: taken out first
// 🧭 NBFIRSTWEEK (2026-12-24, test_nb_first_week.js) wraps it after that one: taken out before it
const IXP = require("./test_fixtures/pk_start_out.js").out(require("./test_fixtures/grade_units_out.js").out(require("./test_fixtures/unit_feed_out.js").out(require("./test_fixtures/nb_wait_note_out.js").out(require("./test_fixtures/nb_first_week_out.js").out(require("./test_fixtures/plain_week_out.js").out(require("./test_fixtures/page_turns_wire_out.js").out(require("./test_fixtures/nb_on_week_out.js").out(IX) /* 📓 NBONWEEK (2026-12-25, test_nb_on_week.js) wraps the tap and the row: out first */)   /* PAGETURNS_WIRE (2026-12-24) names nbSetupRowHtml too, after PLAINWEEK: out first */))))));   /* 🗓 PLAINWEEK (2026-12-24, test_plain_week.js) wraps the row last: taken out first */   // PKSTART_WIRE (2026-12-20, test_pk_start.js) and GRADEUNITS (2026-12-23, test_grade_units.js) are newer and wrap the row: taken out first
const OUT = FX.out(IXP);
ok("the fixture takes it out: no NBSETUP left, exactly the block and its line shorter, and a tree without it is returned as it is",
  !/NBSETUP|nbSetup/.test(OUT) && OUT.length === IXP.length - (BLK.length + END.length) - IX.split("\n").filter((l) => /✨ NBSETUP: one tap/.test(l))[0].length - 1 && FX.out(OUT) === OUT && typeof FX.controlChain === "string");

// ── the sandbox: the block, run, over the real notebooks.js ─────────────────────────────────────
const LEVELS = { reading: 8, number: 8, reasoning: 8, words: [3, 8], language: [3, 8] };   // the grades each ladder has a level for (1st–8th; Daily skills from 3rd)
function sandbox(o) {
  o = o || {};
  const st = { ns: o.ns || {}, mom: o.mom !== false, grades: o.grades || {}, calls: [], painted: 0, prek: o.prek || {} };
  const win = { haNbTypeOf: (k) => ((st.ns[k] || {}).notebookType) || "" };
  (new Function("window", "document", SRC))(win, undefined);
  const N = win.HoweNotebooks;
  const nbTypeOf = (k) => { const t = ((st.ns[k] || {}).notebookType) || ""; return N.notebookTypes(k).some((c) => c.key === t) ? t : ""; };
  const nbLibBandOf = (k) => { const t = nbTypeOf(k); return (t && N.pageLibrary.types[t]) ? String(N.pageLibrary.types[t].band) : ""; };
  const nbLadStarter = (k) => !st.prek[k] && !nbTypeOf(k) && !Object.prototype.hasOwnProperty.call(N.GENERATORS, k);
  const WORD = { PreK: "Pre-K", K: "Kindergarten", 1: "1st Grade", 2: "2nd Grade", 3: "3rd Grade", 4: "4th Grade", 5: "5th Grade", 6: "6th Grade", 7: "7th Grade", 8: "8th Grade" };
  const nbLevelGrade = (k) => { const g = st.grades[k]; return g ? { key: String(g), from: "family", label: WORD[g] } : (st.prek[k] ? { key: "PreK", from: "before", label: "Pre-K" } : null); };
  const saved = (k, kind) => (((st.ns[k] || {}).ladders || {})[kind]) || {};
  const levelOf = (k, kind) => { const s = saved(k, kind); if (s.lv) return { lv: String(s.lv), from: "saved" };
    const g = parseInt(st.grades[k], 10), r = LEVELS[kind], lo = Array.isArray(r) ? r[0] : 1, hi = Array.isArray(r) ? r[1] : r;
    return (g >= lo && g <= hi) ? { lv: "g" + g, from: "grade" } : { lv: "", from: "" }; };
  const write = (k, kind, field, val) => { st.calls.push(["ladder", k, kind, field, val]); st.ns[k] = st.ns[k] || {}; st.ns[k].ladders = st.ns[k].ladders || {}; st.ns[k].ladders[kind] = st.ns[k].ladders[kind] || {}; st.ns[k].ladders[kind][field] = val; return true; };
  const setType = (k, t) => { st.calls.push(["type", k, t]); st.ns[k] = st.ns[k] || {}; st.ns[k].notebookType = t; st.painted++; };
  const names = { reading: "📖 Reading passages", number: "🔢 Number thinking", reasoning: "🧠 Thinking puzzles", words: "📖 Word of the day", language: "✏️ Language — spelling, capitals, usage" };
  const f = new Function("window", "momHere", "nbTypeOf", "nbLibBandOf", "nbLadStarter", "nbLevelGrade", "NBLADDER_KINDS", "NBSKILL_KINDS", "NBLADDER_NAMES", "nbLadderLevelOf", "nbLadderSaved", "nbLadderWrite", "nbLadderWant", "nbSetType", "nbLadderRepaint", "esc", "cap",
    BLK + "\nreturn {nbSetupPlan, nbSetupStuck, nbSetupGo, nbSetupRowHtml};");
  const api = f(win, () => st.mom, nbTypeOf, nbLibBandOf, nbLadStarter, nbLevelGrade, ["reading", "number", "reasoning", "words", "language"], ["words", "language"], names, levelOf, saved, write,
    (kind) => st.calls.push(["want", kind]), setType, () => { st.painted++; }, (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"), (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1));
  return Object.assign(api, { st, N });
}
const ALL5 = ["reading", "number", "reasoning", "words", "language"], THREE = ["reading", "number", "reasoning"];

// ── (b) the plan ────────────────────────────────────────────────────────────────────────────
console.log("(b) the plan");
{
  const S = sandbox({ grades: { tay: 7, mak: 4, drew: 2, one: 1, five: 5, eight: 8, three: 3, kay: "K", lucy: 1, lincoln: 6 }, prek: { tot: true } });
  const P = (k) => S.nbSetupPlan(k);
  ok("7th grade → 📚 7th–8th grade with all five ladders", P("tay").type === "lib78" && /7th–8th grade/.test(P("tay").label) && J(P("tay").kinds) === J(ALL5) && J(P("tay").add) === J(ALL5) && P("tay").todo === true, P("tay"));
  ok("8th → 7th–8th; 5th → 5th–6th; 4th and 3rd → 3rd–4th, all five", P("eight").type === "lib78" && P("five").type === "lib56" && P("mak").type === "lib34" && P("three").type === "lib34" && [P("eight"), P("five"), P("mak"), P("three")].every((p) => J(p.kinds) === J(ALL5)));
  ok("2nd and 1st → 📚 1st–2nd grade with the three ladders (no Daily skills page there)", P("drew").type === "lib12" && P("one").type === "lib12" && J(P("drew").kinds) === J(THREE) && J(P("one").kinds) === J(THREE));
  ok("no grade → it asks for the grade", J(P("zed")) === J({ need: "grade" }));
  ok("Kindergarten → no library notebook to offer", P("kay").need === "young" && P("kay").grade === "Kindergarten");
  ok("a child with a notebook of their own is never offered it", P("lucy") === null && P("lincoln") === null);
  ok("a child on a Pre-K look is never offered it", P("tot") === null);
}
{
  const S = sandbox({ grades: { mak: 4, tay: 7, sam: 7, pat: 7 }, ns: { mak: { notebookType: "g4" }, tay: { notebookType: "lib56" }, sam: { notebookType: "lib78" }, pat: { notebookType: "lib78", ladders: { reading: { on: true } } } } });
  ok("another notebook Mom picked stands: 🤖 4th grade, or another band's library notebook", S.nbSetupPlan("mak") === null && S.nbSetupPlan("tay") === null);
  ok("on the right notebook with no ladder on: still offered (the daily work)", S.nbSetupPlan("sam").todo === true && J(S.nbSetupPlan("sam").add) === J(ALL5));
  ok("on the right notebook with a ladder on: done, nothing offered", S.nbSetupPlan("pat").todo === false && S.nbSetupRowHtml("pat") === "");
}

// ── (c) the tap ─────────────────────────────────────────────────────────────────────────────
console.log("(c) the tap");
{
  const S = sandbox({ grades: { tay: 7 } });
  ok("the tap answers true", S.nbSetupGo("tay") === true);
  const lad = S.st.calls.filter((c) => c[0] === "ladder"), typ = S.st.calls.filter((c) => c[0] === "type");
  ok("five ladder writes, each ONE field: on = true", J(lad) === J(ALL5.map((k) => ["ladder", "tay", k, "on", true])), lad);
  ok("one notebook pick: lib78, through nbSetType (which repaints)", J(typ) === J([["type", "tay", "lib78"]]) && S.st.painted === 1);
  ok("each ladder's file is asked for", J(S.st.calls.filter((c) => c[0] === "want").map((c) => c[1])) === J(ALL5));
  ok("no level and no place is saved: each follows the notebook grade", ALL5.every((k) => J(S.st.ns.tay.ladders[k]) === J({ on: true })));
  const n = S.st.calls.length;
  ok("a second tap does nothing", S.nbSetupGo("tay") === false && S.st.calls.length === n && S.nbSetupRowHtml("tay") === "");
}
{
  const S = sandbox({ grades: { drew: 2 }, ns: { drew: { ladders: { reading: { on: true, lv: "g1", cur: { week: 3 } } } } } });
  S.nbSetupGo("drew");
  ok("a ladder already on is not written again; its level and place stay", J(S.st.calls.filter((c) => c[0] === "ladder").map((c) => c[2])) === J(["number", "reasoning"]) && J(S.st.ns.drew.ladders.reading) === J({ on: true, lv: "g1", cur: { week: 3 } }) && S.st.ns.drew.notebookType === "lib12");
}
{
  const S = sandbox({ grades: { sam: 7 }, ns: { sam: { notebookType: "lib78" } } });
  S.nbSetupGo("sam");
  ok("already on the right notebook: only the ladders are written, then a repaint", S.st.calls.every((c) => c[0] !== "type") && S.st.calls.filter((c) => c[0] === "ladder").length === 5 && S.st.painted === 1);
}
{
  const S = sandbox({ grades: { tay: 7 }, mom: false });
  ok("nothing when Mom isn't here: no row, no write", S.nbSetupRowHtml("tay") === "" && S.nbSetupGo("tay") === false && S.st.calls.length === 0);
  const Z = sandbox({ grades: { lucy: 1, kay: "K" } });
  ok("nothing for a child it isn't offered to", Z.nbSetupGo("lucy") === false && Z.nbSetupGo("kay") === false && Z.nbSetupGo("zed") === false && Z.st.calls.length === 0);
}

// ── (d) the row ─────────────────────────────────────────────────────────────────────────────
console.log("(d) the row");
{
  const S = sandbox({ grades: { tay: 7, drew: 2, kay: "K" } });
  const h = S.nbSetupRowHtml("tay");
  ok("the button names the notebook; the line names the ladders and the grade", /id="nbsetup-row"/.test(h) && /onclick="nbSetupGo\('tay'\)"/.test(h) && /✨ Set up the 📚 7th–8th grade notebook/.test(h) && /a daily page for every school day/.test(h) &&
    /Reading passages, 🔢 Number thinking, 🧠 Thinking puzzles, 📖 Word of the day, ✏️ Language at 7th Grade level/.test(h), h);
  ok("a big enough button (40px)", /min-height:40px/.test(h));
  ok("2nd grade: its own notebook and three ladders", /Set up the 📚 1st–2nd grade notebook/.test(S.nbSetupRowHtml("drew")) && !/Word of the day/.test(S.nbSetupRowHtml("drew")));
  ok("no grade: it asks for the Grade, no button", /Set the Grade above first/.test(S.nbSetupRowHtml("zed")) && !/<button/.test(S.nbSetupRowHtml("zed")));
  ok("Kindergarten: says there is no library notebook yet, no button", /no 📚 library notebook for Pre-K or Kindergarten yet/.test(S.nbSetupRowHtml("kay")) && !/<button/.test(S.nbSetupRowHtml("kay")));
}
{
  const S = sandbox({ ns: { zed: { ladders: { reading: { on: true }, number: { on: true } } }, lucy: { ladders: { reasoning: { on: true } } } }, grades: {} });
  ok("the stuck ladders: on, no level", J(S.nbSetupStuck("zed")) === J(["reading", "number"]) && J(S.nbSetupStuck("lucy")) === J(["reasoning"]));
  const h = S.nbSetupRowHtml("zed");
  ok("the note names them and says what to do", /id="nbsetup-stuck"/.test(h) && /Reading passages, 🔢 Number thinking<\/b> are on, but they have no level yet, so their pages won’t print\. Set the Grade above, or pick a level/.test(h), h);
  ok("one stuck ladder reads in the singular, also for a child with a notebook of their own", /Thinking puzzles<\/b> is on, but it has no level yet, so its page won’t print/.test(S.nbSetupRowHtml("lucy")));
  const T = sandbox({ grades: { zed: 5 }, ns: { zed: { notebookType: "lib56", ladders: { reading: { on: true } } } } });
  ok("no note once the grade gives the level", T.nbSetupRowHtml("zed") === "");
}

// ── (e) the notebook after the tap ──────────────────────────────────────────────────────────
console.log("(e) the notebook after the tap");
{
  const S = sandbox({ grades: { tay: 7 } }); S.nbSetupGo("tay");
  const N = S.N, L = N.ladders, FILES = { reading: "read_and_answer", number: "number_thinking", reasoning: "reasoning", words: "word_of_day", language: "language" };
  const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
  const ladders = {};
  ALL5.forEach((k) => { const t = L.track(k, JSON.parse(rd("ladders/" + FILES[k] + ".json")), k === "number" ? { shared: true } : undefined), saved = S.st.ns.tay.ladders[k];
    ok(k + ": the grade has a real level in the ladder's file", !!L.defaultLevel(k, "7") && !!t.levels[L.defaultLevel(k, "7")]);
    const stt = { on: saved.on === true, lv: L.defaultLevel(k, "7"), lvFrom: "grade", opt: false, cur: null, days: null, wf: null };
    ladders[k] = Object.assign(stt, { ready: true, next: L.next(t, stt, 16, L.perWeek[k]) }); });
  const out = N.generate("tay", { nbKidName: "Tay", kidName: "Tay", grade: "7th Grade", weekNum: "week16", weekDates: "Dec 14–18, 2026", weekData: { dates: DATES, tasks: [] }, extraPages: {}, ladders: ladders });
  const labels = (out.student.match(/<div class="page-label">[^<]*/g) || []).map((s) => s.replace('<div class="page-label">', ""));
  ok("a daily page for each of the five school days", labels.filter((l) => / — Daily page$/.test(l)).length === 5, labels);
  // ☀️ NBDAYWORK (2026-12-15): the day's practice sits ON the daily page now — no separate Daily skills, Number Thinking or Thinking puzzles page.
  ok("each daily page carries the day's practice (two questions); the reading pages stay; no separate skills, number or puzzles page", (out.student.match(/Today’s practice — two questions/g) || []).length === 5 && labels.filter((l) => /^Read and Answer/.test(l)).length === 2 && !labels.some((l) => / — Daily skills$/.test(l) || /^Number Thinking/.test(l) || /^Thinking puzzles/.test(l)), labels);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

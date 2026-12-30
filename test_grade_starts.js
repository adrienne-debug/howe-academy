// 🌱 GRADESTARTS — one table gives every ready-made unit its starting stage for each grade, and the one-tap start and the weekly
// feed serve 3rd and 4th graders. Andrew 2026-12-24 (the 3rd–4th build, piece 14). Made-up kids only. Run: node test_grade_starts.js
//   1. index.html: one GRADESTARTS block right after UNITFEED, dated, nothing in it writes
//   2. every ready-made unit with stages carries gradeStart (All About Spelling apart: it needs the book); every entry names a
//      stage that has cards and plain words
//   3. 1st and 2nd grade: the button's lists are as before, plus Art on the second tap
//   4. 3rd and 4th grade: the button is offered, the first tap's units and stages, 25 new cards or fewer, then the later ones
//   5. a subject the survey marks "own" or "skip" is not started; Pre-K / K, an own notebook and a guessed grade get no button
//   6. the weekly feed lines up a 3rd grader's units; a 1st grader's line-up is as before plus Art
//   7. the fixture takes the block out
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/one_tap_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🌱 ONETAP (2026-12-24, test_one_tap.js) retired the second tap: this test pins the two taps, so it is taken out first
const FX = require("./test_fixtures/grade_starts_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const tick = () => new Promise((r) => setTimeout(r, 0));
const cut = (src, a, b) => (src.indexOf(a) < 0 ? "" : src.slice(src.indexOf(a), src.indexOf(b) + b.length));
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// READFLOW_START"));   // the units, every block that adds one, GRADEUNITS, UNITFEED and this block
  const BANKS = src.slice(src.indexOf("const MAST_LINCOLN_BANK="), src.indexOf("const MAST_FLASH_KIDS"));
  const fnSrc = (n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "haUnitOut"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(src) || [""])[0];
  const G = { writes: [], tx: [], renders: 0, masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: o.units || {}, content: { innerHTML: "" },
    grade: { robin: { key: "1", from: "family" }, sam: { key: "2", from: "override" }, pat: { key: "3", from: "family" }, quinn: { key: "4", from: "family" }, kit: { key: "K", from: "family" }, own: { key: "3", from: "family" }, guess: { key: "3", from: "before" }, big: { key: "5", from: "family" } } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },
    transaction(fn) { const v = fn(null); G.tx.push([p, v === undefined ? "left" : "created"]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const window = { HoweNotebooks: { notebookTypes: (kid) => (kid === "own" ? [] : [{ key: "" }, { key: "lib34" }]) } };
  const w = new Function("G", "db", "window", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies; let tab="notebook"; var _haMastReady=true;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
    function renderUnits(){} function renderNotebook(){ G.renders++; } function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function nbLevelGrade(kid){ return G.grade[kid]||null; }
    function nbSetupRowHtml(kid){ return '<div id="nbsetup-row">BASE</div>'; }
    let masteryKid="robin"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    const navigator={}; const MAST_ANIMAL_EMOJI={};
    ${BANKS}
    ${CMAP}
    ${GATE}
    ${o.extra || ""}
    ${block}
    ${CADD}
    return { STARTER_UNITS, GRU_LIST, GRU_GRADES, gruRows:()=>gruRows(), gruGrade, gruPlan:(k)=>gruPlan(k), gruPlanAll:(k)=>gruPlanAll(k), gruGo, ufAll:(k)=>ufAll(k), units:()=>unitStudies, _ustCards, _ustStagesWithCards,
      GST_AT: typeof GST_AT!=="undefined"?GST_AT:null };`)(G, db, window);
  w.G = G; return w;
}
const A = "// GRADESTARTS_START", B = "// GRADESTARTS_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

(async () => {
  console.log("\n1. index.html");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// UNITFEED_END\n") + "// UNITFEED_END\n".length === HTML.indexOf(A), "one GRADESTARTS block, right after UNITFEED");
  ok(/Andrew 2026-12-24/.test(blk) && /her answer 2026-12-24/.test(blk) && !/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage/i.test(code) && HTML.indexOf("\u{1F500}") < 0, "dated with the asks; nothing in the block writes; no 🔀");

  console.log("\n2. every unit has its grade starts");
  { const w = boot(HTML), GR = ["PreK", "K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"], none = [], bad = [];
    Object.keys(w.STARTER_UNITS).forEach((id) => { let u; try { u = w.STARTER_UNITS[id](); } catch (e) { return; } if (!u || u._shell || !w._ustStagesWithCards(u).length) return;
      if (u.course && !u.gradeStart) return;   // 🧮 ALGEBRA1 2026-12-29: a high school class is ticked on the class list, never started by a grade
      const gs = u.gradeStart; if (!gs || !Object.keys(gs).length) { none.push(id); return; }
      Object.keys(gs).forEach((g) => { const a = gs[g]; if (GR.indexOf(g) < 0 || !a || !(w._ustCards(u, a.stage).length > 0) || typeof a.what !== "string" || !a.what || (a.later !== undefined && a.later !== true)) bad.push(id + ":" + g); }); });
    ok(J(none) === J(["all_about_spelling"]), "every ready-made unit with stages carries gradeStart; only All About Spelling (it needs the book) has none", none);
    ok(bad.length === 0, "every entry: a grade word the survey knows, a stage that has cards, plain words", bad);
    ok(Object.keys(w.GST_AT).every((k) => [k, k + "_path", k + "_starters"].filter((x) => typeof w.STARTER_UNITS[x] === "function").length === 1), "every name in the table is one ready-made unit (its id, without the ending _path or _starters)", Object.keys(w.GST_AT).filter((k) => [k, k + "_path", k + "_starters"].filter((x) => typeof w.STARTER_UNITS[x] === "function").length !== 1));
    const sci = w.STARTER_UNITS.science_starters().gradeStart, mus = w.STARTER_UNITS.music_path().gradeStart;
    ok(sci["1"] && sci["1"].stage === 1 && sci["3"].stage === 8 && sci["4"].stage === 12 && sci.K.stage === -2 && mus.PreK && mus["3"].stage === 4, "one answer in one spot: Science has its 1st grade start from the button's list and 3rd, 4th and K from the table; Music keeps what its own record says"); }

  console.log("\n3. 1st and 2nd grade");
  { const w = boot(HTML), o = boot(OLDHTML), list = (x, k) => x.gruPlanAll(k).map((p) => [p.id, p.stage, p.later, p.what]);
    ["robin", "sam"].forEach((k) => { const now = list(w, k), was = list(o, k), art = now.filter((p) => p[0] === "art_path"), rest = now.filter((p) => p[0] !== "art_path");
      ok(J(rest) === J(was) && was.length >= 15, w.GRU_GRADES[w.gruGrade(k)] + ": every unit, stage, tap and wording as before, in the same order", [rest.length, was.length]);
      ok(art.length === 1 && art[0][2] === true && now[now.length - 1][0] === "art_path", w.GRU_GRADES[w.gruGrade(k)] + ": Art joins, on the second tap, last", art); });
    ok(J(w.gruPlan("robin").map((p) => p.id)) === J(o.gruPlan("robin").map((p) => p.id)), "the first tap for a 1st grader starts the same units as before"); }

  console.log("\n4. 3rd and 4th grade");
  { const FIRST = { "3": [["sight_words_path", 5], ["math_fluency_path", 7], ["science_starters", 8], ["muldiv_path", 1], ["la_next_path", 1], ["fractions_path", 3], ["spelling_path", 1]],
                    "4": [["math_fluency_path", 7], ["science_starters", 12], ["muldiv_path", 4], ["la_next_path", 1], ["fractions_path", 5], ["spelling_path", 4]] };
    for (const [kid, g] of [["pat", "3"], ["quinn", "4"]]) {
      const w = boot(HTML), o = boot(OLDHTML);
      ok(w.gruGrade(kid) === g && o.gruGrade(kid) === "" && o.gruPlanAll(kid).length === 0, w.GRU_GRADES[g] + ": the button is offered now (before: not)");
      const first = w.gruPlan(kid), all = w.gruPlanAll(kid), later = all.filter((p) => p.later);
      ok(J(first.map((p) => [p.id, p.stage]).sort()) === J(FIRST[g].slice().sort()) && first.every((p) => !p.later && p.add === true && p.what), w.GRU_GRADES[g] + ": the first tap's units and the stage each starts at", first.map((p) => [p.id, p.stage]));
      ok(later.length >= 8 && later.every((p) => p.what) && later.some((p) => p.id === "geography_path") && later.some((p) => p.id === "first_vocabulary"), w.GRU_GRADES[g] + ": the later units wait for the second tap (" + later.length + ")", later.map((p) => p.id));
      w.gruGo(kid); for (let i = 0; i < 40; i++) await tick();
      const mine = w.G.masteryData[kid] || [], learn = mine.filter((i) => i && i.status === "introduction").length;
      ok(learn > 0 && learn <= 25 && mine.length === learn, w.GRU_GRADES[g] + ": the first tap puts " + learn + " new cards in the drills (25 or fewer), nothing marked as known", [learn, mine.length]);
      ok(FIRST[g].every((x) => { const u = w.units()[x[0]]; return u && u.enrolled[kid] === true && u.kidStage[kid].stage === x[1]; }) && !w.units().geography_path, "the child is in each first unit at that stage; no later unit was started");
      const next = w.gruPlan(kid);
      ok(next.length === later.length && next.every((p) => p.later), "after it, the same spot offers the later ones"); } }

  console.log("\n5. Who is left alone");
  { const w = boot(HTML);
    ok(w.gruGrade("kit") === "" && w.gruGrade("own") === "" && w.gruGrade("guess") === "" && w.gruGrade("big") === "" && w.gruPlanAll("kit").length === 0, "Kindergarten, a child with a notebook of their own, a guessed grade and 5th grade get no button");
    const s = boot(HTML, { extra: 'function svmRowOf(u){ return u.id==="science_starters"?"science":u.id==="muldiv_path"?"math":"other"; } function svySubject(kid,row){ return row==="science"?"own":row==="math"?"skip":"ours"; }' });
    const ids = s.gruPlanAll("pat").map((p) => p.id), feed = s.ufAll("pat").map((p) => p.id);
    ok(ids.indexOf("science_starters") < 0 && ids.indexOf("muldiv_path") < 0 && ids.indexOf("fractions_path") >= 0 && feed.indexOf("science_starters") < 0 && feed.indexOf("muldiv_path") < 0, "a subject the survey marks as the family's own or skipped is not on the button or in the feed; the others are", [ids, feed]);
    ok(w.gruPlanAll("pat").some((p) => p.id === "science_starters"), "with no survey, nothing is held back"); }

  console.log("\n6. The weekly feed");
  { const w = boot(HTML), o = boot(OLDHTML), f3 = w.ufAll("pat"), ids = f3.map((p) => p.id);
    ok(o.ufAll("pat").length === 0 && f3.length >= 12 && ids.indexOf("sight_words_path") < 0 && ids.indexOf("syllables_path") < 0 && ids.indexOf("muldiv_path") >= 0 && f3.every((p) => p.stage && p.what && Array.isArray(p.decks)), "a 3rd grader's line-up: " + f3.length + " units, no reading-path unit (before: none at all)", ids);
    const now = w.ufAll("robin").map((p) => [p.id, p.stage]), was = o.ufAll("robin").map((p) => [p.id, p.stage]);
    ok(J(now.filter((p) => p[0] !== "art_path")) === J(was) && now.some((p) => p[0] === "art_path"), "a 1st grader's line-up is as before, plus Art", [now.length, was.length]);
    ok(w.ufAll("kit").length === 0 && w.ufAll("big").length === 0 && w.G.writes.length === 0, "no line-up for Kindergarten or 5th grade; reading the lists writes nothing"); }

  console.log("\n7. The fixture");
  ok(OLDHTML.indexOf("GRADESTARTS") < 0 && OLDHTML.indexOf("GST_") < 0 && OLDHTML.indexOf("gstRows") < 0 && OLDHTML.length === HTML.length - blk.length && FX.out(OLDHTML) === OLDHTML && FX.controlChain === "2026-12-26a", "grade_starts_out.js takes the whole block out and nothing else; it is in the control chain");

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("CRASH", e && e.stack); process.exit(1); });

// 🌱 GRADEUNITS — one tap starts the right units for a new 1st or 2nd grader (Andrew 2026-12-23: "go on all"). Made-up children
// only. Run: node test_grade_units.js
//   1. index.html: one GRADEUNITS block, right after PKUNITS; dated; Mom only; its only write of its own is the create-only add
//      of a starter unit; no dialog; no 🔀; the fixture takes it out
//   2. the list: every row is a real starter unit with cards at the stage each grade starts at
//   3. the plan: who the button is for, and what is left alone
//      (two taps: the first units, then "＋ Start more" for the later ones, so the first day is not too much)
//   4. the tap for a 2nd grader in a family with none of the units: each is added (only when not there), then the child starts at
//      the grade's stage — targeted writes, this child only, nothing marked as known, no card from an earlier stage
//   5. the family already has the units; a unit another device added first; dry run; not Mom; cards not loaded yet; a second tap
//   6. a new unit joins the button: by gradeStart on its own record, or by one row in the list
//   7. the button on the Customize card
"use strict";
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/grade_starts_out.js").out(require("./test_fixtures/la_upper_out.js").out(require("./test_fixtures/mem_tap_out.js").out(require("./test_fixtures/new_fam_left_out.js").out(require("./test_fixtures/cards_on_week_out.js").out(require("./test_fixtures/hs_courses_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")) /* 🎓 HSCOURSES (2026-12-29, test_hs_courses.js) starts a class's unit through gruEnroll from its own block: taken out first */))   /* 🃏 CARDSONWEEK (2026-12-27, test_cards_on_week.js) wraps the start tap from its own block: taken out first too */)));   // 🧹 NEWFAMLEFT (2026-12-26, test_new_fam_left.js) folds the row's long list and asks gruPlan: taken out first, so this file tests GRADEUNITS as it was built ·   // 🎤 MEMTAP (2026-12-25, test_mem_tap.js) wraps the tap and the row from its own block: taken out first ·   // 📘 LAUPPER (2026-12-25, test_la_upper.js): its record names 5th and 6th grade, which this button does not offer; taken out first ·   // 🌱 GRADESTARTS (2026-12-24, test_grade_starts.js) sits right after UNITFEED and adds 3rd–4th grade and Art to the button and the feed from its own block: taken out first
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const A = "// GRADEUNITS_START", B = "// GRADEUNITS_END\n";
const BLK = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const tick = () => new Promise((r) => setTimeout(r, 0));

// The app's own unit code (STARTER_UNITS … UNIT_STAGES) + this block, with a recording database.
// kids: robin = 1st grade, sam = 2nd grade, pat = 3rd, kit = Kindergarten, own = 2nd grade with a notebook of their own,
// guess = a grade nobody set (the app's guess).
function boot(o) {
  o = o || {};
  const src = HTML;
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = (n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "haUnitOut"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(src) || [""])[0];
  const G = { writes: [], tx: [], renders: 0, masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: o.units || {}, content: { innerHTML: "" },
    mom: o.mom !== false, dry: !!o.dry, ready: o.ready !== false, taken: o.taken || [],
    grade: o.grade || { robin: { key: "1", from: "family" }, sam: { key: "2", from: "override" }, pat: { key: "3", from: "family" }, kit: { key: "K", from: "family" }, own: { key: "2", from: "family" }, guess: { key: "1", from: "before" } } };
  const db = o.noDb ? null : { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },
    transaction(fn) { const there = G.taken.some((id) => p === "unitStudies/" + id), v = fn(there ? { id: "theirs" } : null); G.tx.push([p, v === undefined ? "left" : "created"]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const window = { HoweNotebooks: { notebookTypes: (kid) => (kid === "own" ? [] : [{ key: "" }, { key: "lib12" }]) } };
  const w = new Function("G", "db", "window", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies; let tab="notebook"; var _haMastReady=G.ready;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
    function renderUnits(){ G.unitsRendered=true; } function renderNotebook(){ G.renders++; } function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function nbLevelGrade(kid){ return G.grade[kid]||null; }
    function nbSetupRowHtml(kid){ return '<div id="nbsetup-row">BASE</div>'; }
    let masteryKid="robin"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    ${CADD}
    ${o.extra || ""}
    ${BLK}
    return { STARTER_UNITS, GRU_LIST, GRU_GRADES, gruRows, gruGrade, gruPlan, gruPlanAll, gruGo, gruRowHtml, gruMsg, row:(k)=>nbSetupRowHtml(k), units:()=>unitStudies, _ustCards };`)(G, db, window);
  w.G = G; return w;
}
// The units and stages each grade starts at. A change here is a change to what a new family gets: change it on purpose.
const FIRST = {
  "1": [["sight_words_path", 3], ["letters_path", 4], ["word_families_path", 1], ["blends_path", 1], ["la_first_path", 1], ["math_fluency_path", 5], ["calendar_path", 3], ["clock_path", 2], ["science_starters", 1]],
  "2": [["sight_words_path", 4], ["letters_path", 5], ["word_families_path", 5], ["syllables_path", 1], ["la_first_path", 1], ["math_fluency_path", 6], ["calendar_path", 5], ["clock_path", 4], ["science_starters", 1]]
};
// the second tap
const LATER = {
  "1": [["addsub_path", 1], ["measure_path", 1], ["shapes_path", 4], ["money_path", 1], ["story_words_path", 1], ["geography_path", 11]],
  "2": [["addsub_path", 1], ["measure_path", 3], ["shapes_path", 4], ["money_path", 2], ["story_words_path", 1], ["geography_path", 11]]
};
const WANT = FIRST, DAY_ONE_MOST = 25;   // the most new cards the first tap may put in a child's drills
const IDS2 = WANT["2"].map((x) => x[0]);
const card = (subject, prompt, x) => Object.assign({ id: "x_" + prompt, subject, prompt, status: "active", tier: "weekly" }, x || {});

(async () => {
  console.log("\n1. index.html");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// PKUNITS_END\n" + A) > 0, "one GRADEUNITS block, right after PKUNITS");
  ok(/2026-12-23/.test(BLK) && /go on all/.test(BLK) && HTML.indexOf("\u{1F500}") < 0, "dated, with his words; no 🔀 in index.html");
  const C = code(BLK);
  ok((C.match(/db\.ref\(/g) || []).length === 1 && /db\.ref\("unitStudies\/"\+id\)\.transaction\(cur=>cur\?undefined:/.test(C) && !/\.set\(|\.update\(|\.remove\(|setItem|localStorage/.test(C), "its only write of its own: the create-only add of a starter unit (never over one that is there)");
  ok(/function gruGo\(kid\)\{\s*if\(!momHere\(\)\) return false;/.test(C) && /function gruRowHtml\(kid\)\{\s*if\(!momHere\(\)\) return "";/.test(C) && !/alert\(|confirm\(|prompt\(/.test(C), "Mom only (the tap and the button); no dialog");
  ok(/_ustApply\(u,kid,stage,"","",""\)/.test(C) && /_ustWrite\(id,kid,w,rec\)/.test(C) && /!_dryRun\(\)/.test(C), "each start goes through the Units tab's own steps, with nothing known and no book");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(C.replace(/window\.HoweNotebooks/g, "")) && !/_path\b/.test(C), "no child, family or unit named in the code");
  {
    const HTML0 = HTML; { const HTML = require("./test_fixtures/unit_feed_out.js").out(require("./test_fixtures/survey_map_out.js").out(require("./test_fixtures/place_check_out.js").out(require("./test_fixtures/setup_survey_out.js").out(HTML0))));   // 🧭 PLACECHECK (2026-12-25, test_place_check.js) is newer still and wraps this block's list and row: taken out first
        // 📆 UNITFEED (2026-12-23, test_unit_feed.js) is newer and uses this block's list and start: taken out first; so is 🧭 SURVEYMAP (2026-12-24, test_survey_map.js), which reads the list
    const FX = require("./test_fixtures/grade_units_out.js"), OUT = FX.out(HTML);
    ok(!/GRADEUNITS|gruGo|gruPlan|GRU_LIST/.test(OUT) && OUT.length === HTML.length - BLK.length && FX.out(OUT) === OUT && typeof FX.controlChain === "string", "the fixture takes exactly the block out, and it is in the control chain");
    const outside = (HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length)).split("\n").filter((l) => /GRADEUNITS|gru[A-Z]|GRU_/.test(l));
    ok(outside.length === 0, "nothing outside the block names it", outside.map((l) => l.trim().slice(0, 60))); }
  }

  console.log("\n2. the list");
  {
    const w = boot(), rows = w.gruRows();
    ok(w.GRU_LIST.every((r) => rows.some((x) => x.at === r.at)), "every row finds its starter unit by the deck its first stage fills", w.GRU_LIST.filter((r) => !rows.some((x) => x.at === r.at)).map((r) => r.deck));
    ok(rows.every((r) => typeof w.STARTER_UNITS[r.id] === "function" && Object.keys(r.at).every((g) => w.GRU_GRADES[g] && w._ustCards(w.STARTER_UNITS[r.id](), r.at[g].stage).length > 0 && typeof r.at[g].what === "string" && r.at[g].what)),
      "every stage on the list has cards, and plain words for the button");
    ["1", "2"].forEach((g) => {
      const got = rows.filter((r) => r.at[g] && !r.at[g].later).map((r) => [r.id, r.at[g].stage]), late = rows.filter((r) => r.at[g] && r.at[g].later).map((r) => [r.id, r.at[g].stage]);
      ok(J(got) === J(FIRST[g]), w.GRU_GRADES[g] + ": the first units and the stage each starts at", got);
      ok(J(late) === J(LATER[g]), w.GRU_GRADES[g] + ": the later units (the second tap) and the stage each starts at", late);
    });
    ok(new Set(rows.map((r) => r.id)).size === rows.length && w.gruRows() !== rows && J(w.gruRows().map((r) => r.id)) === J(rows.map((r) => r.id)), "no unit twice; asked again, the same list");
  }

  console.log("\n3. the plan");
  {
    const w = boot();
    const p1 = w.gruPlan("robin"), p2 = w.gruPlan("sam");
    ok(J(p1.map((x) => [x.id, x.stage])) === J(WANT["1"]) && p1.every((x) => x.add === true && x.name && x.what), "a new 1st grader, a family with no units: the 1st grade list, each to be added", p1);
    ok(J(p2.map((x) => [x.id, x.stage])) === J(WANT["2"]) && p2.every((x) => x.add === true), "a new 2nd grader: the 2nd grade list", p2);
    ok(p1.every((x) => !x.later) && J(w.gruPlanAll("robin").map((x) => [x.id, x.stage])) === J(FIRST["1"].concat(LATER["1"])) && J(w.gruPlanAll("sam").filter((x) => x.later).map((x) => [x.id, x.stage])) === J(LATER["2"]), "one tap is the first units only; the later ones wait for a second tap");
    ok(J(["pat", "kit", "own", "guess", "nobody"].map((k) => w.gruPlanAll(k).length)) === J([0, 0, 0, 0, 0]), "3rd grade, Kindergarten, a child with a notebook of their own, a grade nobody set, an unknown child: nothing");
    ok(J(["robin", "sam", "pat", "kit", "own", "guess"].map((k) => w.gruGrade(k))) === J(["1", "2", "", "", "", ""]), "the button is for 1st and 2nd grade only");
    const w2 = boot({ mastery: { sam: [card("Sight Words", "the"), card("Math Facts", "1+1", { status: "parked" })] } });
    const k2 = w2.gruPlan("sam").map((x) => x.id);
    ok(k2.indexOf("sight_words_path") < 0 && k2.indexOf("math_fluency_path") < 0 && k2.length === IDS2.length - 2, "a deck the child has a card in (parked too) is left alone", k2);
    const cp = boot().STARTER_UNITS.clock_path(); cp.enrolled = { sam: true };
    const w3 = boot({ units: { clock_path: cp } });
    ok(w3.gruPlan("sam").map((x) => x.id).indexOf("clock_path") < 0 && w3.gruPlan("sam").length === IDS2.length - 1 && w3.gruPlan("robin").some((x) => x.id === "clock_path" && x.add === false),
      "a unit the child is already in is left alone; another child of the family still gets it, and it is not added again");
    const lp = boot().STARTER_UNITS.letters_path(); lp.decks = lp.decks.filter((d) => d.key !== "Letter Teams");
    const w4 = boot({ units: { letters_path: lp } });
    ok(w4.gruPlan("sam").map((x) => x.id).indexOf("letters_path") < 0 && w4.gruPlan("sam").length === IDS2.length - 1, "a family's older copy of a unit without that stage is left alone");
  }

  console.log("\n4. the tap, for a 2nd grader in a family with none of the units");
  {
    const w = boot({ mastery: { robin: [card("Letters", "A")] } }), G = w.G, before = J(G.masteryData.robin);
    const r = w.gruGo("sam");
    ok(r === true && /Starting/.test(w.gruMsg.sam), "the tap answers at once: Starting…");
    await tick(); await tick();
    ok(J(G.tx.map((t) => t[0])) === J(IDS2.map((id) => "unitStudies/" + id)) && G.tx.every((t) => t[1] === "created"), "each starter unit is added once, only because it was not there", G.tx);
    ok(WANT["2"].every((x) => { const u = w.units()[x[0]]; return u && u.enrolled.sam === true && u.kidStage.sam.stage === x[1] && u.kidStage.sam.knows === ""; }), "the child is in each one at the 2nd grade stage, nothing marked as known");
    const paths = G.writes.map((x) => x[1]);
    const allowed = (p) => p === "mastery/sam" || p === "mastery/sam_custom_items" || /^mastery\/sam_settings\//.test(p) || IDS2.some((id) => p === "unitStudies/" + id + "/kidStage/sam" || p === "unitStudies/" + id + "/enrolled/sam");
    ok(paths.length > 0 && paths.every(allowed), "every write is targeted and this child's own", paths.filter((p) => !allowed(p)));
    ok(!G.writes.some((x) => x[0] === "set" && (x[1] === "mastery/sam" || x[1] === "mastery" || /^unitStudies\/[a-z_]+$/.test(x[1]))), "never a whole-list set");
    ok(J(G.masteryData.robin) === before && !paths.some((p) => /robin/.test(p)), "the other child is untouched");
    const items = G.masteryData.sam;
    ok(items.length > 0 && items.every((i) => i.status === "introduction" && i.tier === "daily") && !items.some((i) => i.status === "active"), "a few new cards, all starting as new (learning); no card placed as already known", items.length);
    const stageOf = {}; WANT["2"].forEach((x) => { const u = w.STARTER_UNITS[x[0]](); u.decks.forEach((d) => d.cards.forEach((c) => { stageOf[d.key + "\u0001" + c.name] = [x[0], c.stage, x[1]]; })); });
    const wrong = items.filter((i) => { const s = stageOf[i.subject + "\u0001" + i.prompt]; return !s || s[1] !== s[2]; });
    ok(wrong.length === 0, "every card comes from the stage the grade starts at: none from an earlier or later stage", wrong.map((i) => i.subject + ":" + i.prompt));
    const decks = Array.from(new Set(items.map((i) => i.subject))).sort();
    ok(J(decks) === J(["Calendar", "Clock", "Letter Teams", "Math Facts", "Science", "Sentences and Words", "Sight Words", "Spelling", "Syllables", "Word Families"]), "the decks of the first units are started (the Word Families Path's Spelling deck with it, WFSPELL 2026-12-23), and no later unit's", decks);
    ok(items.length <= DAY_ONE_MOST, "the first day is not too much: " + items.length + " new cards (most " + DAY_ONE_MOST + ")", items.length);
    ok(decks.every((d) => items.filter((i) => i.subject === d).length <= 5), "no more than a few new cards in any deck", decks.map((d) => items.filter((i) => i.subject === d).length));
    ok(/^Started Sight Words, Letters, Word Families, Syllable Types, Language Arts: First Steps, Math Fluency, Calendar, Clock, Science Starters\./.test(w.gruMsg.sam) && /Units tab/.test(w.gruMsg.sam) && G.renders >= 2 && !G.unitsRendered, "the line under the button says what started; the Notebook tab is redrawn, never the Units page", w.gruMsg.sam);
    ok(w.gruPlan("robin").length === FIRST["1"].length && w.gruPlan("robin").filter((x) => x.add).length === 1, "the 1st grader's own button still offers the 1st grade list; only the unit the family lacks would be added", w.gruPlan("robin").map((x) => [x.id, x.add]));
    // the second tap: the later units
    const p = w.gruPlan("sam"), had = items.length, n0 = G.tx.length;
    ok(J(p.map((x) => [x.id, x.stage])) === J(LATER["2"]) && p.every((x) => x.later && x.add), "with the first units started, the same spot offers the later ones", p);
    w.gruGo("sam"); await tick(); await tick();
    ok(J(G.tx.slice(n0).map((t) => t[0])) === J(LATER["2"].map((x) => "unitStudies/" + x[0])) && LATER["2"].every((x) => { const u = w.units()[x[0]]; return u && u.enrolled.sam === true && u.kidStage.sam.stage === x[1]; }), "the second tap adds and starts each later unit at its 2nd grade stage");
    const more = G.masteryData.sam.slice(had), d2 = Array.from(new Set(more.map((i) => i.subject))).sort();
    ok(J(d2) === J(["Add and Subtract", "Maps & Community", "Measuring", "Money", "Shapes", "Story Words"]) && more.every((i) => i.status === "introduction") && more.length <= DAY_ONE_MOST, "its cards: one deck for each later unit, all new, " + more.length + " cards", [d2, more.length]);
    ok(G.writes.map((x) => x[1]).every((q) => /^mastery\/sam(_|$|\/)/.test(q) || /^unitStudies\/[a-z_]+\/(kidStage|enrolled)\/sam$/.test(q)), "still only this child's own targeted writes");
    ok(/^Started Bigger Adding & Subtracting, Measure and Graphs, Shapes, Money, Story Words, Geography\./.test(w.gruMsg.sam), "the line names what the second tap started", w.gruMsg.sam);
    const n = G.writes.length, t = G.tx.length;
    ok(w.gruPlan("sam").length === 0 && w.gruGo("sam") === false && G.writes.length === n && G.tx.length === t, "a third tap has nothing to start and writes nothing");
  }

  console.log("\n5. the other cases");
  {
    const S = boot().STARTER_UNITS, units = {}; WANT["1"].forEach((x) => { units[x[0]] = S[x[0]](); });
    const w = boot({ units }), G = w.G;
    w.gruGo("robin");
    ok(G.tx.length === 0 && WANT["1"].every((x) => units[x[0]].enrolled && units[x[0]].enrolled.robin && units[x[0]].kidStage.robin.stage === x[1]) && /^Started Sight Words, Letters, Word Families, Blends, Language Arts: First Steps, Math Fluency/.test(w.gruMsg.robin), "the family already has the units: none is added again, the 1st grader starts in each at the 1st grade stage", w.gruMsg.robin);
    ok(!G.writes.some((x) => /^unitStudies\/[a-z_]+$/.test(x[1])), "…and no unit record is rewritten");
    const it = G.masteryData.robin, by = (s) => it.filter((i) => i.subject === s).map((i) => i.prompt);
    ok(by("Number Sense").length > 0 && by("Math Facts").length === 0 && by("Sight Words").every((p) => /^(after|again|an|any|as)$/.test(p)) && by("Clock").every((p) => /:00$/.test(p)), "1st grade cards: number partners (not the facts yet), first grade sight words, o'clock times", [by("Number Sense"), by("Sight Words"), by("Clock")]);

    const w2 = boot({ taken: ["clock_path"] }), G2 = w2.G;
    w2.gruGo("sam"); await tick(); await tick();
    ok(G2.tx.find((t) => t[0] === "unitStudies/clock_path")[1] === "left" && !(w2.units().clock_path) && !G2.writes.some((x) => /clock_path/.test(x[1])) && !/Clock/.test(w2.gruMsg.sam) && /^Started Sight Words/.test(w2.gruMsg.sam),
      "a unit another device added first is left as theirs: not overwritten, not started this tap", w2.gruMsg.sam);

    const w3 = boot({ dry: true }), G3 = w3.G;
    w3.gruGo("sam"); await tick();
    ok(G3.writes.length === 0 && G3.tx.length === 0, "dry run: nothing is written");
    const w4 = boot({ mom: false }), G4 = w4.G;
    ok(w4.gruGo("sam") === false && G4.writes.length === 0 && G4.tx.length === 0 && !G4.masteryData.sam && w4.gruRowHtml("sam") === "" && w4.row("sam") === '<div id="nbsetup-row">BASE</div>', "not Mom: no button, and the tap does nothing");
    const w5 = boot({ ready: false }), G5 = w5.G;
    ok(w5.gruGo("sam") === false && G5.writes.length === 0 && G5.tx.length === 0 && /Still loading/.test(w5.gruMsg.sam), "cards not loaded yet: nothing is written, and it says to try again");
    const w6 = boot({ noDb: true });
    ok(w6.gruGo("sam") === true && IDS2.every((id) => w6.units()[id] && w6.units()[id].enrolled.sam), "no database (offline demo): it works in memory and throws nothing");
    const S8 = boot().STARTER_UNITS, u8 = {}; FIRST["1"].forEach((x) => { u8[x[0]] = S8[x[0]](); u8[x[0]].enrolled = { robin: true }; });
    ok(J(boot({ units: u8 }).gruPlan("robin").map((x) => x.id)) === J(LATER["1"].map((x) => x[0])), "a child already in every first unit (started by hand) is offered the later ones");
    const w7 = boot(), G7 = w7.G;
    ok(w7.gruGo("pat") === false && w7.gruGo("kit") === false && w7.gruGo("own") === false && G7.writes.length === 0 && G7.tx.length === 0, "a child the button is not for: the tap does nothing");
  }

  console.log("\n6. a new unit joins the button");
  {
    // by its own record: gradeStart on the STARTER_UNITS entry (a made-up unit)
    const extra = `STARTER_UNITS.made_up_unit=()=>({ id:"made_up_unit", starter:"made_up_unit", starterVer:1, title:"Plants Path", emoji:"x", nbInsert:false,
      gradeStart:{ "1":{stage:1,what:"parts of a plant"}, "2":{stage:2,what:"what plants need"} },
      stages:[{n:1,label:"Parts",weeklyFrom:0},{n:2,label:"Needs",weeklyFrom:0}],
      decks:[{ key:"Plants", mode:"flip", introCap:2, cards:[{name:"Root",def:"holds the plant",family:"Parts",stage:1,order:1},{name:"Stem",def:"carries water",family:"Parts",stage:1,order:2},{name:"What do plants need?",def:"sun, water, air",family:"Needs",stage:2,order:3}] }] });
      STARTER_UNITS.only_second=()=>({ id:"only_second", starter:"only_second", starterVer:1, title:"Graphs", emoji:"x", nbInsert:false, gradeStart:{ "2":{stage:1} },
      stages:[{n:1,label:"Tally marks",weeklyFrom:0}], decks:[{ key:"Graphs", mode:"flip", cards:[{name:"Tally of 5",def:"four lines and a cross line",family:"Tally",stage:1,order:1}] }] });`;
    const w = boot({ extra });
    const p1 = w.gruPlan("robin"), p2 = w.gruPlan("sam");
    ok(J(p1.map((x) => [x.id, x.stage])) === J(WANT["1"].concat([["made_up_unit", 1]])) && p1[p1.length - 1].what === "parts of a plant" && p1[p1.length - 1].name === "Plants", "a unit that carries gradeStart joins the first tap after the list, at its own stage for the grade", p1.slice(-2));
    ok(J(p2.slice(-2).map((x) => [x.id, x.stage, x.what])) === J([["made_up_unit", 2, "what plants need"], ["only_second", 1, "Tally marks"]]), "a grade left out does not get the unit; with no words given, the stage's own name is used", p2.slice(-2));
    w.gruGo("sam"); await tick(); await tick();
    const it = w.G.masteryData.sam.filter((i) => i.subject === "Plants" || i.subject === "Graphs").map((i) => i.prompt);
    ok(J(it) === J(["What do plants need?", "Tally of 5"]) && w.units().made_up_unit.kidStage.sam.stage === 2 && /Plants, Graphs\./.test(w.gruMsg.sam), "and the tap starts it like the others", [it, w.gruMsg.sam]);
    // by one row in the list (the deck the unit's first stage fills)
    const w2 = boot({ extra: extra.replace(/gradeStart:\{[^}]*\}[^}]*\}[^}]*\},/, "").replace(/gradeStart:\{ "2":\{stage:1\} \},/, "") });
    ok(w2.gruPlan("robin").length === WANT["1"].length, "without either, a new unit is not on the button");
    w2.GRU_LIST.push({ deck: "Plants", at: { "1": { stage: 1, what: "parts of a plant" } } });
    ok(J(w2.gruPlan("robin").slice(-1).map((x) => [x.id, x.stage])) === J([["made_up_unit", 1]]) && w2.gruPlan("sam").length === WANT["2"].length, "one row in the list adds it, for the grades the row names");
    const w3 = boot({ extra: extra.replace('"1":{stage:1,what:"parts of a plant"}', '"1":{stage:1,what:"parts of a plant",later:true}') });
    ok(w3.gruPlan("robin").length === FIRST["1"].length && J(w3.gruPlanAll("robin").slice(-1).map((x) => [x.id, x.later])) === J([["made_up_unit", true]]) && w3.gruPlan("sam").some((x) => x.id === "made_up_unit"), "later:true puts it on the second tap for that grade");
  }

  console.log("\n7. the button");
  {
    const w = boot(), h = w.gruRowHtml("sam"), row = w.row("sam");
    ok(/<button onclick="gruGo\('sam'\)"/.test(h) && /🌱 Start Sam’s 2nd grade units/.test(h) && /min-height:40px/.test(h) && (h.match(/<button/g) || []).length === 1, "one button, a comfortable size");
    ok(/Sight Words \(second grade words\), Letters \(more letter teams like ar and ow\), Word Families \(silent e families\), Syllable Types \(closed and open syllables\), Language Arts: First Steps \(capital letters and end marks\), Math Fluency \(adding and subtracting facts\)/.test(h) && /left alone/.test(h) && /Units tab/.test(h) && /2nd graders/.test(h), "it says in plain words what starts and what is left alone");
    ok(/🌱 Start Robin’s 1st grade units/.test(w.gruRowHtml("robin")) && /Blends \(blends with s\)/.test(w.gruRowHtml("robin")) && !/Syllable/.test(w.gruRowHtml("robin")), "a 1st grader's button names the 1st grade list");
    ok(row === '<div id="nbsetup-row">BASE</div>' + h, "it sits right under the ✨ notebook row on the Customize card");
    ok(["pat", "kit", "own", "guess"].every((k) => w.row(k) === '<div id="nbsetup-row">BASE</div>'), "another grade, or a child with a notebook of their own: the card is as it was");
    ok(!/undefined|null|GRU|gru[A-Z]|_path/.test(h.replace(/<[^>]*>/g, "")), "no code names on screen");
    const S = boot().STARTER_UNITS, units = {}; IDS2.forEach((id) => { units[id] = S[id](); });
    const w2 = boot({ units }); w2.gruGo("sam");
    const h2 = w2.gruRowHtml("sam");
    ok(!/🌱 Start/.test(h2) && /Started Sight Words/.test(h2) && (h2.match(/<button/g) || []).length === 1 && /＋ Start more 2nd grade units/.test(h2) && /ready for more/.test(h2) && /Bigger Adding &amp; Subtracting \(adding and taking away tens\), Measure and Graphs \(inches on a ruler\), Shapes \(sides, corners and equal parts\), Money \(what each coin is worth\), Story Words \(characters in a story\), Geography \(community helpers and maps\)/.test(h2),
      "after the tap: the line stays, and a quieter button offers the later units for when the child is ready", h2.replace(/<[^>]*>/g, " ").slice(0, 600));
    ok(/Waiting for a second tap, so the first day is not too much: Bigger Adding &amp; Subtracting, Measure and Graphs, Shapes, Money, Story Words, Geography\./.test(h), "the first button names the units that wait");
    w2.gruGo("sam"); await tick(); await tick(); const h3 = w2.gruRowHtml("sam");
    ok(!/<button/.test(h3) && /Started Bigger Adding/.test(h3), "after the second tap: no button, the line stays");
  }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

// 🎚 GRADEPACE — the 🌱 "Start 1st / 2nd grade units" tap also sets the child's Minutes a day when none is set (her "yes"
// 2026-12-24). Made-up children only. Run: node test_grade_pace.js
//   1. index.html: one GRADEPACE block inside GRADEUNITS; dated, her word; no write of its own (the dial's own tap does it)
//   2. a new 1st grader: the tap starts the units, then sets 15 minutes → 13 learning cards a drill, in ONE multi-path update of
//      this child's own settings; the line under the button says so; ↩ Undo (the dial's own) puts it back
//   3. left alone: a dial Mom set, the second tap, a tap that starts nothing, not Mom, dry run, an app without the dial
//   4. the line under the button before the tap
"use strict";
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/one_tap_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🌱 ONETAP (2026-12-24, test_one_tap.js) retired the second tap: this test pins the two taps, so it is taken out first
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  \u2713 " + name); } else { fail++; console.log("  \u2717 " + name + (d !== undefined ? "  \u2192 " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const MA = "// MLDIAL_START", MB = "// MLDIAL_END\n";
const MLD = HTML.slice(HTML.indexOf(MA), HTML.indexOf(MB) + MB.length);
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
    function renderUnits(){ G.unitsRendered=true; } function renderNotebook(){ G.renders++; } function openUnit(){} const HA_LS={ setItem(){} }; function renderAll(){ G.renderAlls=(G.renderAlls||0)+1; } const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function nbLevelGrade(kid){ return G.grade[kid]||null; }
    function nbSetupRowHtml(kid){ return '<div id="nbsetup-row">BASE</div>'; }
    let masteryKid="robin"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    ${CADD}
    ${o.noDial ? "" : MLD}
    ${o.extra || ""}
    ${BLK}
    return { mld:(typeof mldSet==="function")?{mldDial,mldSet,mldUndo,mlKnobsFor,mldKidState}:null, gruPace, gruPaceWill, gruPaceLine, STARTER_UNITS, GRU_LIST, GRU_GRADES, gruRows, gruGrade, gruPlan, gruPlanAll, gruGo, gruRowHtml, gruMsg, row:(k)=>nbSetupRowHtml(k), units:()=>unitStudies, _ustCards };`)(G, db, window);
  w.G = G; return w;
}

const PA = "// GRADEPACE_START", PB = "// GRADEPACE_END\n";
const PBLK = HTML.slice(HTML.indexOf(PA), HTML.indexOf(PB) + PB.length);
const FIRST1 = ["sight_words_path", "letters_path", "word_families_path", "blends_path", "la_first_path", "math_fluency_path", "calendar_path", "clock_path", "science_starters"];
const famUnits = () => { const S = boot().STARTER_UNITS, u = {}; FIRST1.forEach((id) => { u[id] = S[id](); }); return u; };
const rootWrites = (G) => G.writes.filter((x) => x[1] === "");

(async () => {
  console.log("\n1. index.html");
  {
    ok(once(HTML, PA) && once(HTML, PB) && BLK.indexOf(PBLK) > 0 && PBLK.length > 200, "one GRADEPACE block, inside the 🌱 button's own block");
    ok(/2026-12-24/.test(PBLK) && /her "yes"/.test(PBLK), "dated, with her word");
    const C = code(PBLK);
    ok(!/db\.ref|\.set\(|\.update\(|\.remove\(|setItem|localStorage/.test(C) && /mldSet\(kid,band\.min,1\)/.test(C) && /const g=gruGrade\(kid\), band=g\?/.test(C), "no write of its own: it goes through the dial's own tap");
    ok(/mldDial\(kid\)\.stored\) return null/.test(C), "a dial that is set is never touched");
    ok(/const pace=done\.length\?gruPace\(kid\):null;/.test(BLK), "only after the tap has started at least one unit");
    ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy)\b/i.test(C), "no child or family named in the code");
  }

  console.log("\n2. a new 1st grader");
  {
    const w = boot({ units: famUnits() }), G = w.G;
    ok(w.mld && w.mld.mldDial("robin").stored === false && !(G.masteryData.robin_settings || {}).load, "before the tap: no Minutes a day is set");
    const r = w.gruGo("robin");
    const items = G.masteryData.robin || [], st = G.masteryData.robin_settings || {};
    ok(r === true && items.length === 23 && items.every((i) => i.status === "introduction"), "the tap starts the first units: 23 cards to learn", items.length);
    ok(st.load && st.load.budgetMin === 15 && st.load.sittings === 1, "Minutes a day is now 15, one sitting", st.load);
    ok(st.max_learn_per_drill === 13, "which makes it 13 learning cards a drill (it was no limit)", st.max_learn_per_drill);
    const want = w.mld.mlKnobsFor(15, 1, { learning: 23 }).knobs.find((k) => k.knob === "max_learn_per_drill").value;
    ok(want === 13, "the number is the dial's own arithmetic for 23 cards being learned", want);
    const rw = rootWrites(G);
    ok(rw.length === 1 && rw[0][0] === "update" && Object.keys(rw[0][2]).every((p) => /^mastery\/robin_settings\//.test(p)), "ONE multi-path update, only this child's own settings", rw.map((x) => Object.keys(x[2])));
    ok(!G.writes.some((x) => x[0] === "set" && /^mastery\/robin(_settings)?$/.test(x[1])), "never a whole-node set");
    const other = (p) => /(^|\/)sam(_|\/|$)/.test(p);
    ok(!Object.keys(G.masteryData).some(other) && !G.writes.some((x) => other(x[1]) || (x[2] && typeof x[2] === "object" && Object.keys(x[2]).some(other))), "the other child is untouched", [Object.keys(G.masteryData), G.writes.map((x) => x[1])]);
    ok(/^Started Sight Words, /.test(w.gruMsg.robin) && /Minutes a day is now 15 for Robin, so a drill shows about 13 cards being learned and the rest wait their turn\. Change it on Mom’s Day, School, 📊 Scores\.$/.test(w.gruMsg.robin), "the line under the button says so, and where to change it", w.gruMsg.robin);
    ok(st.load.last && Array.isArray(st.load.last.undo) && st.load.last.undo.length > 0, "the dial's own Undo record is kept");
    w.mld.mldUndo("robin");
    const st2 = G.masteryData.robin_settings || {};
    ok(st2.max_learn_per_drill == null && !(st2.load && st2.load.budgetMin) && (G.masteryData.robin || []).length === 23, "↩ Undo on the dial puts the limit back to none and leaves the cards alone", st2);
    // a 2nd grader in a family with none of the units (each is added first, then started)
    const w2 = boot(), G2 = w2.G;
    w2.gruGo("sam"); await tick(); await tick();
    const s2 = G2.masteryData.sam_settings || {};
    ok(s2.load && s2.load.budgetMin === 15 && s2.max_learn_per_drill === 13 && rootWrites(G2).length === 1 && /Minutes a day is now 15 for Sam/.test(w2.gruMsg.sam), "a 2nd grader whose units are added first: set once, after the last unit is in", [s2.load, s2.max_learn_per_drill, rootWrites(G2).length]);
  }

  console.log("\n3. left alone");
  {
    const w = boot({ units: famUnits(), mastery: { robin_settings: { load: { budgetMin: 30, sittings: 2 }, max_learn_per_drill: 9 } } }), G = w.G;
    w.gruGo("robin");
    const st = G.masteryData.robin_settings;
    ok(st.load.budgetMin === 30 && st.load.sittings === 2 && st.max_learn_per_drill === 9 && rootWrites(G).length === 0 && !/Minutes a day/.test(w.gruMsg.robin) && /^Started Sight Words/.test(w.gruMsg.robin), "a dial Mom set: nothing about it changes, and the line does not mention it", [st, w.gruMsg.robin]);
    const w2 = boot({ units: famUnits() }), G2 = w2.G;
    w2.gruGo("robin"); const n = rootWrites(G2).length;
    w2.gruGo("robin"); await tick(); await tick();
    ok(n === 1 && rootWrites(G2).length === 1 && /^Started Bigger Adding/.test(w2.gruMsg.robin) && !/Minutes a day/.test(w2.gruMsg.robin) && G2.masteryData.robin_settings.load.budgetMin === 15, "“＋ Start more”: the dial is set already, so the second tap leaves it", w2.gruMsg.robin);
    const w3 = boot({ mom: false }), G3 = w3.G;
    ok(w3.gruGo("robin") === false && G3.writes.length === 0 && !G3.masteryData.robin_settings, "not Mom: nothing");
    const w4 = boot({ ready: false }), G4 = w4.G;
    ok(w4.gruGo("robin") === false && G4.writes.length === 0 && !(G4.masteryData.robin_settings || {}).load, "cards not loaded yet: nothing is started, so no dial is set");
    const w5 = boot({ dry: true, units: famUnits() }), G5 = w5.G;
    w5.gruGo("robin");
    ok(G5.writes.length === 0 && G5.tx.length === 0, "dry run: nothing reaches the database");
    const w6 = boot({ noDial: true, units: famUnits() }), G6 = w6.G;
    ok(w6.mld === null && w6.gruGo("robin") === true && /^Started Sight Words/.test(w6.gruMsg.robin) && !/Minutes a day/.test(w6.gruMsg.robin) && rootWrites(G6).length === 0 && w6.gruPaceWill("robin") === 0, "an app without the dial: the tap works as before");
    const w7 = boot({ units: famUnits() });
    ok(w7.gruPace("pat") === null && w7.gruPace("kit") === null && w7.gruPace("guess") === null && w7.gruPace("nobody") === null && rootWrites(w7.G).length === 0, "a child the button is not for: no dial is set");
  }

  console.log("\n4. the line under the button");
  {
    const w = boot(), h = w.gruRowHtml("robin");
    ok(/The tap also sets Robin’s Minutes a day to 15, so each drill stays short\./.test(h) && (h.match(/<button/g) || []).length === 1, "before the tap it says what the tap will set", h.replace(/<[^>]*>/g, " ").slice(-260));
    const w2 = boot({ mastery: { sam_settings: { load: { budgetMin: 20 } } } });
    ok(!/Minutes a day/.test(w2.gruRowHtml("sam")) && /🌱 Start Sam’s 2nd grade units/.test(w2.gruRowHtml("sam")), "a child whose Minutes a day is set: the line does not mention it");
    ok(!/undefined|null|NaN|gru[A-Z]|mld[A-Z]/.test(h.replace(/<[^>]*>/g, "")), "no code names on screen");
    ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀 in index.html");
  }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

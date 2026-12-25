// ONEOWNER — one owner for each drill number (her words 2026-12-24: "we need it not to be duplicated controls in mastery with
// drills correctly"). For a child whose 🎚 Minutes a day is set, the two Drill Rules rows the dial sets are read-only lines with a
// button to Mom's Day ▸ School ▸ 🎚 Pace. Made-up children only.   Run: node test_one_owner.js
//   1. index.html: one block right after PACEPAGE; dated, her words; reads only; the fixture takes it out
//   2. a child with Minutes a day set: the two rows are lines (the real Drill Rules rows, drawn by the app's own code)
//   3. a child with none set: the form is byte for byte the form before
//   4. the Reviews a day line names 🎚 Pace; a form drawn another way is left alone
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  \u2713 " + name); } else { fail++; console.log("  \u2717 " + name + (d !== undefined ? "  \u2192 " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const A = "// ONEOWNER_START", B = "// ONEOWNER_END\n", BLK = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const text = (h) => String(h).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
// The app's own Drill Rules rows: the list and the loop that draws them, cut from mastAdminRulesHtml as written.
const RF = HTML.slice(HTML.indexOf("function mastAdminRulesHtml(){")), R0 = RF.indexOf("  const rules=["), R1 = RF.indexOf("  });\n", R0) + 6;
const ROWS = RF.slice(R0, R1);

function boot(o) {
  o = o || {};
  const G = { masteryData: o.mastery || {}, opened: [], kid: o.kid || "robin" };
  const w = new Function("G", `
    const masteryData=G.masteryData; let masteryKid=G.kid;
    function scpE(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
    function scpKidName(k){ return k[0].toUpperCase()+k.slice(1); }
    function paceOpen(k){ G.opened.push(k); }
    function mldDial(kid){ const l=((masteryData[kid+"_settings"]||{}).load)||{}; return l.budgetMin?{stored:true,minutes:l.budgetMin,sittings:l.sittings||1}:{stored:false,minutes:15,sittings:1}; }
    function mastAdminRulesHtml(){ ${o.rules || `const s=masteryData[masteryKid+"_settings"]||{}; let h='<div class="mast-admin-card">';
      ${ROWS}
      return h+'<div class="mast-admin-row"><div><div class="mast-admin-label">After</div></div></div></div>';`} }
    function rcLineHtml(kid){ return '<div class="mast-admin-row">Reviews a day: 63 from '+kid+'’s Minutes a day (15 min) on 📊 Scores · set Minutes a day on 📊 Scores to change it</div>'; }
    ${BLK}
    return { rules:()=>mastAdminRulesHtml(), before:()=>ownRules0(), rc:(k)=>rcLineHtml(k), setKid:(k)=>{ masteryKid=k; }, ownRulesSwap };`)(G);
  w.G = G; return w;
}

console.log("\n1. index.html");
{
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// PACEPAGE_END\n" + A) > 0, "one ONEOWNER block, right after the Pace page");
  ok(/2026-12-24/.test(BLK) && /not to be duplicated/.test(BLK) && /really look into this and lets make it make sense/.test(BLK) && HTML.indexOf("\u{1F500}") < 0, "dated, with her words; no 🔀 in index.html");
  const C = code(BLK);
  ok(!/db\.ref|\.set\(|\.update\(|\.remove\(|setItem|localStorage|renderAll|setTimeout|setInterval|addEventListener/.test(C), "read only: no write, no stored key, nothing on load");
  ok(!/alert\(|confirm\(|prompt\(/.test(C) && !/overflow(-y)?:\s*(auto|scroll)/.test(C), "no dialog, no scrolling box");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|dewalt|burris|howe)\b/i.test(C), "no child or family named in the code");
  ok(ROWS.indexOf('{key:"max_learn_per_drill",label:"Max Learning Cards / Drill"') > 0 && ROWS.indexOf('{key:"max_overdue_per_drill",label:"Max Overdue Reviews / Drill"') > 0 && /OWN_RULES=\{max_learn_per_drill:"Max Learning Cards \/ Drill",max_overdue_per_drill:"Max Overdue Reviews \/ Drill"\}/.test(C), "the two rows it owns carry the labels Drill Rules draws today");
  const knobs = HTML.slice(HTML.indexOf("function mlKnobsFor("), HTML.indexOf("// MLDIAL_END"));
  ok(/knob:"max_learn_per_drill"/.test(knobs) && /knob:"max_overdue_per_drill"/.test(knobs) && !/knob:"(intro_dots|max_per_cat|max_intro_per_cat)"/.test(knobs), "…and they are the Drill Rules numbers the dial sets (the other three are not)");
  // OWNMORE (2026-12-25, the next block, with its own test) reads this block's ownDial: taken out first, so these checks see this block alone.
  const H1 = require("./test_fixtures/own_more_out.js").out(require("./test_fixtures/own_note_out.js").out(HTML));   // OWNNOTE (2026-12-25): the same, one block later
  const FX = require("./test_fixtures/one_owner_out.js"), OUT = FX.out(H1);
  ok(!/ONEOWNER|ownRulesSwap|OWN_RULES/.test(OUT) && FX.out(OUT) === OUT && OUT.length === H1.length - BLK.length && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture takes the block out and nothing else; it is in the control chain");
  const outside = OUT.split("\n").filter((l) => /\b(ownDial|ownRowHtml|ownRulesSwap|ownRules0|ownRcLine0|OWN_RULES)\b/.test(l));
  ok(outside.length === 0, "nothing outside the block names it", outside.map((l) => l.trim().slice(0, 70)));
}

console.log("\n2. Minutes a day is set");
{
  const w = boot({ mastery: { robin_settings: { load: { budgetMin: 15, sittings: 1 }, max_learn_per_drill: 13, max_overdue_per_drill: 60, intro_dots: 5 } } });
  const was = w.before(), h = w.rules(), t = text(h);
  ok(/mastAdminAdj\('max_learn_per_drill',1\)/.test(was) && /mastAdminAdj\('max_overdue_per_drill',-1\)/.test(was), "before: both rows have − / + of their own");
  ok(!/mastAdminAdj\('max_learn_per_drill'/.test(h) && !/mastAdminAdj\('max_overdue_per_drill'/.test(h), "now: neither row has − / +");
  ok(/Max Learning Cards \/ Drill: 13 Set by Robin’s Minutes a day \(15 min\)\. To change it, change Minutes a day\./.test(t) && /Max Overdue Reviews \/ Drill: 60 Set by Robin’s Minutes a day \(15 min\)/.test(t), "each shows its number and who set it", t.slice(0, 600));
  ok((h.match(/onclick="paceOpen\('robin'\)"[^>]*>Change on 🎚 Pace<\/button>/g) || []).length === 2, "…with one button to the Pace page each");
  ok(/mastAdminAdj\('intro_dots',1\)/.test(h) && /mastAdminAdj\('max_per_cat',-1\)/.test(h) && /mastAdminAdj\('max_intro_per_cat',1\)/.test(h), "the other three rules keep their − / +");
  const rowsWas = (was.match(/class="mast-admin-row/g) || []).length, rowsNow = (h.match(/class="mast-admin-row/g) || []).length;
  const opens = (h.match(/<div\b/g) || []).length, closes = (h.match(/<\/div>/g) || []).length;
  ok(rowsWas === 6 && rowsNow === 6 && opens === closes && /After<\/div><\/div><\/div><\/div>$/.test(h), "same six rows in the same order, the form still closes properly", [rowsWas, rowsNow, opens, closes]);
  ok(h.indexOf("Max New / Category") < h.indexOf('data-own="max_learn_per_drill"') && h.indexOf('data-own="max_learn_per_drill"') < h.indexOf('data-own="max_overdue_per_drill"') && h.indexOf('data-own="max_overdue_per_drill"') < h.indexOf(">After<"), "the lines sit where the rows sat");
  const w0 = boot({ mastery: { robin_settings: { load: { budgetMin: 10, sittings: 2 } } } });
  ok(/Max Learning Cards \/ Drill: off /.test(text(w0.rules())), "a number that is 0 reads “off”, as the row did");
  ok(!/undefined|null|NaN|own[A-Z]|mld[A-Z]/.test(t), "no code names on screen");
}

console.log("\n3. Minutes a day never set");
{
  const w = boot({ mastery: { robin_settings: { max_learn_per_drill: 4 }, sam_settings: { load: { budgetMin: 25, sittings: 1 }, max_learn_per_drill: 9 } } });
  ok(w.rules() === w.before() && /mastAdminAdj\('max_learn_per_drill',1\)/.test(w.rules()), "the form is byte for byte the form before: nothing owns the numbers yet");
  w.setKid("sam");
  ok(/data-own="max_learn_per_drill"/.test(w.rules()) && /Sam’s Minutes a day \(25 min\)/.test(text(w.rules())), "it goes by the child whose Drill Rules are open");
  w.setKid("robin");
  ok(w.rules() === w.before(), "…and back");
}

console.log("\n4. the Reviews a day line, and a form drawn another way");
{
  const w = boot({ mastery: { robin_settings: { load: { budgetMin: 15, sittings: 1 } } } });
  const rc = w.rc("robin");
  ok(!/📊 Scores/.test(rc) && (rc.match(/on 🎚 Pace/g) || []).length === 2 && /Reviews a day: 63/.test(rc), "🧮 Reviews a day names 🎚 Pace as the place to change it, both wordings");
  const real = HTML.slice(HTML.indexOf("function rcLineHtml(kid){"), HTML.indexOf("\n}\n", HTML.indexOf("function rcLineHtml(kid){")));
  ok((real.match(/on 📊 Scores/g) || []).length === 2 && !/📊 Scores/.test(real.replace(/on 📊 Scores/g, "")), "…and those are the only two places the app's line names Scores");
  const odd = boot({ rules: `return '<div class="mast-admin-row"><div><div class="mast-admin-label">Max Learning Cards / Drill</div></div><b>no stepper here</b></div><div class="mast-admin-row"><div class="mast-admin-stepper"><button>x</button></div></div>';`, mastery: { robin_settings: { load: { budgetMin: 15 } } } });
  ok(odd.rules() === odd.before(), "a row without its own stepper is left exactly as drawn");
  const thr = boot({ rules: `return 7;`, mastery: { robin_settings: { load: { budgetMin: 15 } } } });
  ok(thr.rules() === 7 && w.ownRulesSwap("", "robin") === "" && w.ownRulesSwap("x", "") === "x", "anything that is not the form comes back untouched");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

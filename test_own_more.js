// OWNMORE — one owner, the next two numbers (her words 2026-12-24: "we need it not to be duplicated controls in mastery with
// drills correctly"). For a child whose 🎚 Minutes a day is set, 🎯 New-card budget and 🎮 "Cards on the list at once" show the
// number and a button to 🎚 Pace in place of their own − / +. Made-up children only.   Run: node test_own_more.js
//   1. index.html: one block right after ONEOWNER; dated, her words; reads only; the fixture takes it out
//   2. 🎯 New-card budget (the app's own card)      3. 🎮 the games list (the app's own settings card)
//   4. Minutes a day never set: both byte for byte as before; a card drawn another way is left alone
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  \u2713 " + name); } else { fail++; console.log("  \u2717 " + name + (d !== undefined ? "  \u2192 " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const cut = (a, b) => HTML.slice(HTML.indexOf(a), HTML.indexOf(b) + b.length);
const A = "// OWNMORE_START", B = "// OWNMORE_END\n", BLK = cut(A, B), ONE = cut("// ONEOWNER_START", "// ONEOWNER_END\n");
const fnSrc = (n) => { const i = HTML.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = HTML.indexOf("{", i); k < HTML.length; k++) { if (HTML[k] === "{") d++; else if (HTML[k] === "}") { d--; if (!d) return HTML.slice(i, k + 1); } } };
const text = (h) => String(h).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

function boot(o) {
  o = o || {};
  const G = { masteryData: o.mastery || {} };
  const w = new Function("G", `
    const masteryData=G.masteryData; let masteryKid="robin";
    function scpE(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
    function scpKidName(k){ return k[0].toUpperCase()+k.slice(1); } function cap(k){ return k[0].toUpperCase()+k.slice(1); } function esc(s){ return scpE(s); }
    function paceOpen(k){}
    function mldDial(kid){ const l=((masteryData[kid+"_settings"]||{}).load)||{}; return l.budgetMin?{stored:true,minutes:l.budgetMin,sittings:l.sittings||1}:{stored:false,minutes:15,sittings:1}; }
    function mastAdminRulesHtml(){ return ""; } function rcLineHtml(){ return ""; }
    const NB_LOAD_MID=40, NB_MID_CUT=2, NB_LOAD_HIGH=60, MP_DAYS=3, MP_STUDY_MISSES=2;
    function nbBudget(kid){ const s=masteryData[kid+"_settings"]||{}; const n=Math.floor(Number(s.new_budget)||0); return n>0?n:0; }
    function nbPlanLineHtml(){ return '<div>Today: plan line</div>'; }
    function _mpMD(){ return masteryData; } function mpList(){ return []; }
    ${fnSrc("mpCfg")}
    ${o.budget || fnSrc("nbBudgetCardHtml")}
    ${o.games || fnSrc("mpSettingsHtml")}
    ${ONE}
    ${BLK}
    return { budget:(k)=>nbBudgetCardHtml(k,1), budget0:(k)=>ownBudget0(k,1), games:(k)=>mpSettingsHtml(k), games0:(k)=>ownGames0(k) };`)(G);
  w.G = G; return w;
}
const SET = { load: { budgetMin: 15, sittings: 1 }, new_budget: 6, missPlay: { on: true, cap: 7, secs: 300 } };
const inBudget = { s1: { kind: "all", budgetRole: "rest", newPerDay: 5 } }, notIn = { s1: { kind: "deck", newPerDay: 5 } };
const bal = (h) => (h.match(/<div\b/g) || []).length === (h.match(/<\/div>/g) || []).length;

console.log("\n1. index.html");
{
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// ONEOWNER_END\n" + A) > 0, "one OWNMORE block, right after ONEOWNER");
  ok(/2026-12-24/.test(BLK) && /not to be duplicated controls/.test(BLK) && HTML.indexOf("\u{1F500}") < 0, "dated, with her words; no 🔀 in index.html");
  const C = code(BLK);
  ok(!/db\.ref|\.set\(|\.update\(|\.remove\(|setItem|localStorage|renderAll|setTimeout|setInterval|addEventListener/.test(C), "read only: no write, no stored key, nothing on load");
  ok(!/alert\(|confirm\(|prompt\(/.test(C) && !/overflow(-y)?:\s*(auto|scroll)/.test(C), "no dialog, no scrolling box");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|dewalt|burris|howe)\b/i.test(C), "no child or family named in the code");
  const knobs = HTML.slice(HTML.indexOf("function mlKnobsFor("), HTML.indexOf("// MLDIAL_END"));
  ok(/if\(inB\.length\) knobs\.push\(\{knob:"new_budget"/.test(knobs) && /knob:"missPlay\.cap",rel:"_settings\/missPlay\/cap"/.test(knobs) && !/missPlay\/(secs|on|close)/.test(knobs), "the dial sets the budget only with a session in it, and the games list's size (not its time or switches)");
  ok(!/mhqSess|newPerDay|maxCards|mixFinish/.test(C), "the study session editor is not touched");
  const FX = require("./test_fixtures/own_more_out.js"), OUT = FX.out(HTML);
  ok(!/OWNMORE|ownBudgetSwap|ownGamesSwap/.test(OUT) && FX.out(OUT) === OUT && OUT.length === HTML.length - BLK.length && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture takes the block out and nothing else; it is in the control chain");
  const outside = OUT.split("\n").filter((l) => /\b(ownBudgetOn|ownBtnHtml|ownByHtml|ownBudgetSwap|ownGamesSwap|ownBudget0|ownGames0)\b/.test(l));
  ok(outside.length === 0, "nothing outside the block names it", outside.map((l) => l.trim().slice(0, 70)));
}

console.log("\n2. 🎯 New-card budget");
{
  const w = boot({ mastery: { robin_settings: SET, robin_sessions: inBudget } });
  const was = w.budget0("robin"), h = w.budget("robin"), t = text(h);
  ok((was.match(/nbSetBudget\('robin',/g) || []).length === 2 && /6 a day/.test(was), "before: − / + of its own");
  ok(!/nbSetBudget\(/.test(h) && /6 a day/.test(t), "now: no − / +, the number stays");
  ok((h.match(/onclick="paceOpen\('robin'\)"[^>]*>Change on 🎚 Pace<\/button>/g) || []).length === 1 && /Set by Robin’s Minutes a day \(15 min\)\. To change it, change Minutes a day\./.test(t), "one button to the Pace page and who set it", t);
  ok(bal(h) && /Today: plan line/.test(t) && /New cards a day across the sessions/.test(t) && h.indexOf("own-btn") < h.indexOf("own-by") && h.indexOf("own-by") < h.indexOf("New cards a day across"), "the rest of the card is as it was, and it still closes properly");
  const w2 = boot({ mastery: { robin_settings: SET, robin_sessions: notIn } });
  ok(w2.budget("robin") === w2.budget0("robin"), "no session in the budget: the dial leaves the number alone, so the − / + stay");
  const w3 = boot({ mastery: { robin_settings: SET, robin_sessions: { m: { kind: "mix", budgetRole: "rest" } } } });
  ok(w3.budget("robin") === w3.budget0("robin"), "a Mix is never in the budget");
  ok(!/undefined|null|NaN|own[A-Z]|mld[A-Z]/.test(t), "no code names on screen");
}

console.log("\n3. 🎮 the games list");
{
  const w = boot({ mastery: { robin_settings: SET } });
  const was = w.games0("robin"), h = w.games("robin"), t = text(h);
  ok(/mpSet\('robin','cap',8\)/.test(was) && /mpSet\('robin','cap',6\)/.test(was), "before: − / + of its own");
  ok(!/mpSet\('robin','cap'/.test(h) && /Cards on the list at once More misses wait in the drill until a place opens Set by Robin’s Minutes a day \(15 min\)\. 7 Change on 🎚 Pace/.test(t), "now: the number, who set it, and the button", t.slice(t.indexOf("Cards on the list"), t.indexOf("Cards on the list") + 200));
  ok(/mpSet\('robin','secs',360\)/.test(h) && /mpSet\('robin','on',false\)/.test(h) && /mpSet\('robin','close',/.test(h) && /mpSet\('robin','wait',/.test(h), "the round time and every switch keep their own controls");
  ok(bal(h) && (h.match(/own-btn/g) || []).length === 1 && h.length - was.length < 700, "one button; the card still closes properly");
  const off = boot({ mastery: { robin_settings: { load: { budgetMin: 15 }, missPlay: { on: false, cap: 7 } } } });
  ok(off.games("robin") === off.games0("robin"), "games switched off: the row is not drawn, nothing to change");
  const z = boot({ mastery: { robin_settings: { load: { budgetMin: 15 }, missPlay: { on: true, cap: 0 } } } });
  ok(/No limit Change on 🎚 Pace/.test(text(z.games("robin"))), "0 reads “No limit”, as the row did");
}

console.log("\n4. never set, and a card drawn another way");
{
  const w = boot({ mastery: { robin_settings: { new_budget: 6, missPlay: { on: true, cap: 7 } }, robin_sessions: inBudget, sam_settings: SET, sam_sessions: inBudget } });
  ok(w.budget("robin") === w.budget0("robin") && w.games("robin") === w.games0("robin"), "Minutes a day never set: both cards are byte for byte the cards before");
  ok(/own-btn/.test(w.budget("sam")) && /own-btn/.test(w.games("sam")) && /Sam’s Minutes a day/.test(text(w.games("sam"))), "it goes by the child the card is drawn for");
  const odd = boot({ mastery: { robin_settings: SET, robin_sessions: inBudget }, budget: `function nbBudgetCardHtml(kid){ return '<div><button onclick="nbSetBudget(\\''+kid+'\\',1)">only one</button></div>'; }`, games: `function mpSettingsHtml(kid){ return '<div class="mast-admin-label">Cards on the list at once</div><div class="mast-admin-desc">x</div><p>moved</p><div class="mast-admin-stepper"><span class="val">7</span></div>'; }` });
  ok(odd.budget("robin") === odd.budget0("robin") && odd.games("robin") === odd.games0("robin"), "a card that is not drawn the way it is today is left exactly as drawn");
  const thr = boot({ mastery: { robin_settings: SET, robin_sessions: inBudget }, budget: `function nbBudgetCardHtml(){ return null; }`, games: `function mpSettingsHtml(){ return 3; }` });
  ok(thr.budget("robin") === null && thr.games("robin") === 3, "anything that is not the card comes back untouched");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

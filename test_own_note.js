// OWNNOTE — a note in the study session editor: for a child whose 🎚 Minutes a day is set, one line says which of the session's
// numbers the dial sets again at its next change (they stay changeable). Made-up children only.   Run: node test_own_note.js
//   1. index.html: one block right after OWNMORE; dated; reads only; the fixture takes it out; the form's two anchors are as today
//   2. a deck / Daily Study session not in the budget      3. a Mix      4. no note: in the budget, no Minutes a day, another form
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  \u2713 " + name); } else { fail++; console.log("  \u2717 " + name + (d !== undefined ? "  \u2192 " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const cut = (a, b) => HTML.slice(HTML.indexOf(a), HTML.indexOf(b) + b.length);
const A = "// OWNNOTE_START", B = "// OWNNOTE_END\n", BLK = cut(A, B), ONE = cut("// ONEOWNER_START", "// ONEOWNER_END\n");
const fnSrc = (n) => { const i = HTML.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = HTML.indexOf("{", i); k < HTML.length; k++) { if (HTML[k] === "{") d++; else if (HTML[k] === "}") { d--; if (!d) return HTML.slice(i, k + 1); } } };
const text = (h) => String(h).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const FORM = fnSrc("_mhqRenderSessForm");
// The form's own lines for the numbers, cut from the app as written: the Mix finish line call … the end of the budget pills' hint.
const F0 = FORM.indexOf("  if (isMix) h += _mhqMixFinishFormHtml(f, lbl);"), F1 = FORM.indexOf("    h += '<div style=\"font-size:11px;color:var(--muted);margin-top:-2px\">'", F0);
const LINES = FORM.slice(F0, F1).replace(/^.*_mhqMixTypeFormHtml.*$/m, "");

function boot(o) {
  o = o || {};
  const G = { masteryData: o.mastery || {}, form: o.form || null };
  const w = new Function("G", `
    const masteryData=G.masteryData; let masteryKid="robin", mhqSessForm=G.form; const NB_PACE_DAYS=10, MST_SESSION_DEFAULTS={mixFinish:20};
    function scpE(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
    function scpKidName(k){ return k[0].toUpperCase()+k.slice(1); } function paceOpen(k){}
    function mldDial(kid){ const l=((masteryData[kid+"_settings"]||{}).load)||{}; return l.budgetMin?{stored:true,minutes:l.budgetMin,sittings:l.sittings||1}:{stored:false,minutes:15,sittings:1}; }
    function mastAdminRulesHtml(){ return ""; } function rcLineHtml(){ return ""; }
    ${fnSrc("_mhqStepper")} ${fnSrc("_mhqPill")} ${fnSrc("mhqMixFinishVal")} ${fnSrc("_mhqMixFinishFormHtml")}
    function _mhqRenderSessForm(kid){ ${o.body || `if(!mhqSessForm) return ""; const f=mhqSessForm, isMix=f.kind==="mix", lbl='font-size:11px;font-weight:700;color:var(--muted);margin:8px 0 4px';
      let h='<div class="form"><div>Who studies</div>';
      ${LINES}
      } return h+'<div>after</div></div>';`} }
    ${ONE}
    ${BLK}
    return { form:(k)=>_mhqRenderSessForm(k), form0:(k)=>ownSessForm0(k), set:(f)=>{ mhqSessForm=f; } };`)(G);
  w.G = G; return w;
}
const DIAL = { robin_settings: { load: { budgetMin: 15, sittings: 1 } } };
const bal = (h) => (h.match(/<div\b/g) || []).length === (h.match(/<\/div>/g) || []).length;
const NOTE = /class="own-note"/g;

console.log("\n1. index.html");
{
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// OWNMORE_END\n" + A) > 0, "one OWNNOTE block, right after OWNMORE");
  ok(/2026-12-25/.test(BLK) && /2026-12-24/.test(BLK) && /lets make it make sense/.test(BLK) && /Keep them changeable/.test(BLK) && HTML.indexOf("\u{1F500}") < 0, "dated, with her words and the pick it follows; no 🔀 in index.html");
  const C = code(BLK);
  ok(!/db\.ref|\.set\(|\.update\(|\.remove\(|setItem|localStorage|renderAll|setTimeout|setInterval|addEventListener|mhqSessSet|onclick/.test(C), "read only: no write, no stored key, no button, nothing on load");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|dewalt|burris|howe)\b/i.test(C), "no child or family named in the code");
  ok(F0 > 0 && F1 > F0 && /_mhqStepper\(f\.newPerDay, "newPerDay", 0\)/.test(LINES) && /_mhqStepper\(f\.maxCards \|\| 0, "maxCards", 0\)/.test(LINES) && /">In the new-card budget<\/div>/.test(LINES) && /done at this many; Keep going for the rest\. 0 = all<\/div>/.test(fnSrc("_mhqMixFinishFormHtml")), "the form draws its numbers and the two places the line goes as it does today");
  const knobs = HTML.slice(HTML.indexOf("function mlKnobsFor("), HTML.indexOf("// MLDIAL_END"));
  ok(/outB=study\.filter\(s=>!s\.budgetRole\)/.test(knobs) && /outB\.forEach\(\(s,i\)=>\{[^\n]*\n\s*knobs\.push\(\{knob:"newPerDay"/.test(knobs) && /knobs\.push\(\{knob:"maxCards"/.test(knobs) && /mix\.forEach\(s=>\{ knobs\.push\(\{knob:"mixFinish"/.test(knobs), "the dial sets New/day and Cards a sitting for sessions outside the budget, and a Mix's finish line");
  const FX = require("./test_fixtures/own_note_out.js"), OUT = FX.out(HTML);
  ok(!/OWNNOTE|ownNoteSwap|ownSessForm0/.test(OUT) && FX.out(OUT) === OUT && OUT.length === HTML.length - BLK.length && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture takes the block out and nothing else; it is in the control chain");
  ok(OUT.split("\n").filter((l) => /\b(ownNoteHtml|ownNoteSwap|ownSessForm0)\b/.test(l)).length === 0, "nothing outside the block names it");
}

console.log("\n2. a session that is not in the budget");
{
  const w = boot({ mastery: DIAL, form: { kind: "deck", newPerDay: 5, passes: 2, maxCards: 10 } });
  const was = w.form0("robin"), h = w.form("robin"), t = text(h);
  ok((h.match(NOTE) || []).length === 1 && /🎚 Robin’s Minutes a day \(15 min\) sets New\/day and Cards a sitting each time it is changed\. A change you make here holds until then\./.test(t), "one line, in plain words", t);
  ok(/mhqSessSet\('newPerDay',6\)/.test(h) && /mhqSessSet\('newPerDay',4\)/.test(h) && /mhqSessSet\('maxCards',11\)/.test(h) && /mhqSessSet\('passes',3\)/.test(h), "every − / + is still there: the numbers stay changeable");
  ok(h.replace(/<div class="own-note"[^>]*>[^<]*<\/div>/, "") === was && bal(h), "apart from the line the form is byte for byte the form before");
  ok(h.indexOf("own-note") > h.indexOf("mhqSessSet('maxCards'") && h.indexOf("own-note") < h.indexOf("In the new-card budget"), "it sits under the numbers, above “In the new-card budget”");
  w.set({ kind: "all", newPerDay: 5, passes: 2 });
  ok((w.form("robin").match(NOTE) || []).length === 1, "Daily Study too");
  ok(!/undefined|null|NaN|own[A-Z]|mld[A-Z]/.test(t), "no code names on screen");
}

console.log("\n3. a Mix");
{
  const w = boot({ mastery: DIAL, form: { kind: "mix", mixFinish: 30 } });
  const was = w.form0("robin"), h = w.form("robin");
  ok((h.match(NOTE) || []).length === 1 && /Minutes a day \(15 min\) sets the Finish line each time it is changed\./.test(text(h)), "the line names the Finish line");
  ok(/mhqSessSet\('mixFinish',31\)/.test(h) && h.replace(/<div class="own-note"[^>]*>[^<]*<\/div>/, "") === was && bal(h) && h.indexOf("own-note") > h.indexOf("0 = all</div>"), "the stepper stays; the line sits under its own hint");
}

console.log("\n4. no note");
{
  const w = boot({ mastery: DIAL, form: { kind: "deck", newPerDay: 5, passes: 2, budgetRole: "fixed" } });
  ok(w.form("robin") === w.form0("robin"), "a session in the budget: the dial leaves its New/day alone, so no line");
  const n = boot({ mastery: {}, form: { kind: "deck", newPerDay: 5, passes: 2 } });
  ok(n.form("robin") === n.form0("robin") && n.form0("robin").length > 100, "Minutes a day never set: the form is byte for byte the form before");
  n.set({ kind: "mix" });
  ok(n.form("robin") === n.form0("robin"), "…a Mix too");
  const c = boot({ mastery: DIAL, form: null });
  ok(c.form("robin") === "", "no session open: nothing");
  const odd = boot({ mastery: DIAL, form: { kind: "deck" }, body: `return '<div>a form drawn another way</div>';` });
  ok(odd.form("robin") === odd.form0("robin"), "a form without today's anchors is left exactly as drawn");
  const thr = boot({ mastery: DIAL, form: { kind: "mix" }, body: `return 5;` });
  ok(thr.form("robin") === 5, "anything that is not the form comes back untouched");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

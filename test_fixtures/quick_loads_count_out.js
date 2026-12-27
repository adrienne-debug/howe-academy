/*
 * test_fixtures/quick_loads_count_out.js — LL_PLANASK (a quick or typed load can check off the planned one, 2026-12-27) taken out of this tree, for a test that rebuilds "the app before" from the
 * tree itself. A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/quick_loads_count_out.js").out(indexSrc)
 */
"use strict";
const A = "// LL_PLANASK_START", B = "// LL_PLANASK_END\n";
const HOOKS = [
  [
    "if(bh) llWetOpen(bh,lid); else if(typeof llPlanOpen===\"function\") llPlanOpen(lid,person); /* LL_PLANASK */ } }catch(e){}   // 💦 WET_ASK",
    "if(bh) llWetOpen(bh,lid); } }catch(e){}   // 💦 WET_ASK"
  ],
  [
    "  if(_lbWrite()) db.ref('laundry/'+id).set(laundryData[id]);\n  luNote(snap); if(typeof llPlanOpen===\"function\") llPlanOpen(id,\"dad\"); /* LL_PLANASK */ return id; }\n",
    "  if(_lbWrite()) db.ref('laundry/'+id).set(laundryData[id]);\n  luNote(snap); return id; }\n"
  ],
  [
    "  if(_lbWrite()) db.ref('laundry/'+id).set(laundryData[id]);\n  if(typeof llPlanOpen===\"function\") llPlanOpen(id,by===\"dad\"?\"dad\":\"mom\");   // LL_PLANASK\n  const el=document.getElementById('content'); if(el) renderMomsPlan(el);\n}\nfunction laundryAdvance(id,pick){",
    "  if(_lbWrite()) db.ref('laundry/'+id).set(laundryData[id]);\n  const el=document.getElementById('content'); if(el) renderMomsPlan(el);\n}\nfunction laundryAdvance(id,pick){"
  ],
  [
    "dadNxJobHTML(); _dadNxSig=inner; const plan=(typeof llPlanAskHTML===\"function\")?llPlanAskHTML():\"\";   // LL_PLANASK\n",
    "dadNxJobHTML(); _dadNxSig=inner;\n"
  ],
  [
    "+dadNxDidHTML()+plan+dadNxQuickHTML();\n",
    "+dadNxDidHTML()+dadNxQuickHTML();\n"
  ],
  [
    "      if(typeof llPlanOff===\"function\") llPlanOff(x.id); /* LL_PLANASK */ _cuDropBlock(x.id,a.stage); delete LD[x.id]; if(_lbWrite()) db.ref('laundry/'+x.id).remove(); } });\n",
    "      _cuDropBlock(x.id,a.stage); delete LD[x.id]; if(_lbWrite()) db.ref('laundry/'+x.id).remove(); } });\n"
  ],
  [
    "function dadSayQuickOff(id){ const l=laundryData[id]; if(!l) return; if(typeof llPlanOff===\"function\") llPlanOff(id); /* LL_PLANASK */ ",
    "function dadSayQuickOff(id){ const l=laundryData[id]; if(!l) return; "
  ],
  [
    "  if(l.stage===\"bin\"&&typeof llPlanOff===\"function\") llPlanOff(id);   // LL_PLANASK: ✕ in the bin = not washed\n  _cuDropBlock(id,l.stage);   // LAUNDRY_TINY hole 10",
    "  _cuDropBlock(id,l.stage);   // LAUNDRY_TINY hole 10"
  ],
  [
    "+'</div>'+llWetAskHTML(by)+llBedAskHTML()+llCoverAskHTML()+((by!==\"dad\"&&typeof llPlanAskHTML===\"function\")?llPlanAskHTML():\"\")/*LL_PLANASK: his is on his Next card*/;\n",
    "+'</div>'+llWetAskHTML(by)+llBedAskHTML()+llCoverAskHTML();\n"
  ]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("quick_loads_count_out: the LL_PLANASK block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  HOOKS.forEach(function (h, i) {
    if (s.split(h[0]).length !== 2) throw new Error("quick_loads_count_out: hook " + (i + 1) + " is not found once");
    s = s.split(h[0]).join(h[1]);
  });
  return s;
}
module.exports = { out, controlChain: "2026-12-29o" };

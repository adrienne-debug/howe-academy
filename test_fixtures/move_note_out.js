/*
 * test_fixtures/move_note_out.js — ➡ KITMVNOTE (a move names the lunch it leaves behind, 2026-12-27) taken out of index.html, for the control tests (control_chain.js).
 * Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "// KITMVNOTE_START — a dinner moves, and a typed lunch like \"leftover spaghetti\" on the day after stays behind and is now wrong (meals walk\n//   2026-12-27, her yes the same day). The move's own question now names it, so she knows before she taps OK. No extra tap, nothing moved\n//   or changed for her: a lunch in her own words is hers to fix.\nconst KIT_MVN_STOP=/^(with|night|dinner|supper|leftovers?|lunch|and|the|from|over|easy|crock|sheet|style|homemade|family|bowls?|plates?)$/;\nfunction kitMvNoteWords(name){ return String(name||\"\").toLowerCase().replace(/[^a-z ]+/g,\" \").split(/\\s+/).filter(w=>w.length>=4&&!KIT_MVN_STOP.test(w)).map(w=>w.replace(/s$/,\"\")); }\nfunction kitMvNotes(chains){   // [[slot,chain]…] → [{iso,slot,txt}] typed breakfasts, lunches and snacks that name a dinner that is moving away\n  const c=(chains.find(x=>x[0]===\"d\")||[])[1], out=[]; if(!c) return out; const moved=slot=>chains.some(x=>x[0]===slot);\n  c.forEach(d=>{ if(!d.val) return; const words=kitMvNoteWords(d.val.mid?(kitMeals[d.val.mid]||{}).name:d.val.txt); if(!words.length) return;\n    [0,1,2].forEach(n=>{ const iso=kitIsoPlus(d.iso,n), p=kitPlan[iso]||{}; [\"b\",\"l\",\"s\"].forEach(k=>{ const v=p[k]; if(!v||moved(k)) return; const t=[v.txt].concat(Array.isArray(v.parts)?v.parts.map(x=>x&&x.txt):[]).filter(Boolean).join(\" \");\n      if(!t||out.some(o=>o.iso===iso&&o.slot===k)) return; const low=t.toLowerCase(); if(words.some(w=>new RegExp(\"\\\\b\"+w).test(low))) out.push({iso:iso,slot:k,txt:t}); }); }); });\n  return out;\n}\nfunction kitMvNoteTxt(chains){ const L=kitMvNotes(chains).slice(0,3); return L.length?\"\\n\\n\"+L.map(o=>gwParseDate(o.iso).toLocaleDateString(\"en-US\",{weekday:\"long\"})+\"\\u2019s \"+KIT_MOVE_NAMES[o.slot][0]+\" says \\u201C\"+o.txt+\"\\u201D. It stays there, so change it if it no longer fits.\").join(\"\\n\"):\"\"; }\n// KITMVNOTE_END\n",
  ""
 ],
 [
  "  if(typeof kitMvNoteTxt===\"function\") msg+=kitMvNoteTxt(chains);   // KITMVNOTE: a lunch that names the dinner that is leaving\n",
  ""
 ]
];
function out(s) {
  if (s.indexOf("// KITMVNOTE_START") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("move_note_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, INDEX, controlChain: "2026-12-27" };

/*
 * test_fixtures/kit_keep_rec_out.js — 🍽 KITKEEPREC (editing a recipe keeps the votes, 2026-12-27) taken out of index.html, for the control tests (control_chain.js).
 * Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "// KITKEEPREC_START — changing a recipe keeps what the editor doesn't show (meals walk 2026-12-27, her yes the same day: \"go ahead and\n//   start those builds\"). 💾 Save meal rebuilt the record from the editor's own boxes and set() it, so fixing a typo wiped the kids'\n//   😍 🙂 🚫 votes (ratings) and the \"what it uses\" list that ✓ We ate it takes off the pantry shelf. 📥 Import week did the same to a\n//   recipe's picture, link, labels and servings. Now both carry over every field they don't own, and an existing recipe is\n//   saved with update(), so a vote a kid taps while Mom is typing stays too. A field Mom empties in the editor still goes.\nconst KIT_EDIT_FIELDS=[\"name\",\"ing\",\"steps\",\"prep\",\"ts\",\"emoji\",\"url\",\"yield\",\"tags\",\"photo\"];   // what the editor owns\nfunction kitKeepRec(prev,m,own){ const out=Object.assign({},m); Object.keys(prev||{}).forEach(k=>{ if(!(k in out)&&own.indexOf(k)<0) out[k]=prev[k]; }); return out; }   // pure\nfunction kitKeepUp(m,own){ const up={}; own.forEach(k=>{ up[k]=(k in m)?m[k]:null; }); return up; }   // pure: only the owned fields, null = emptied\n// KITKEEPREC_END\n",
  ""
 ],
 [
  "  const prev=kitMeals[id];\n  kitMeals[id]=kitKeepRec(prev,m,KIT_EDIT_FIELDS);   // KITKEEPREC: votes and the uses list stay\n",
  "  kitMeals[id]=m;\n"
 ],
 [
  "  if(typeof db!=='undefined'&&db){\n    if(prev) db.ref('kitchen/meals/'+id).update(kitKeepUp(m,KIT_EDIT_FIELDS));\n    else db.ref('kitchen/meals/'+id).set(m);\n  }\n",
  "  if(typeof db!=='undefined'&&db) db.ref('kitchen/meals/'+id).set(m);\n"
 ],
 [
  "    let m={name:prev?prev.name:pm.name,ing:pm.ing.join(\"\\n\"),steps:pm.steps.join(\"\\n\"),\n",
  "    const m={name:prev?prev.name:pm.name,ing:pm.ing.join(\"\\n\"),steps:pm.steps.join(\"\\n\"),\n"
 ],
 [
  "    m=kitKeepRec(prev,m,[]);   // KITKEEPREC: the picture, link, labels and servings stay with a re-imported recipe\n",
  ""
 ]
];
function out(s) {
  if (s.indexOf("// KITKEEPREC_START") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("kit_keep_rec_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, INDEX, controlChain: "2026-12-27" };

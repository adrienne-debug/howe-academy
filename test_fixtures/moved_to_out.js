/*
 * test_fixtures/moved_to_out.js — MOVEDTO ("where it moved to", not "behind": the Grid's "ends" line and the Kids today chip; Andrew's ask 2026-12-16) taken out of index.html, for the control tests that compare this tree with the
 * tree it grew from byte for byte. Pieces: the block, the Grid line's words, and the Kids today chip. A tree without the feature is returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("// MOVEDTO_START") < 0) return s;
  s = require("./goal_met_out.js").out(s);   // GOALMET (2026-12-17) changed a line this fixture looks for: it comes out first (a no-op once it is out)
  const a = s.indexOf("// MOVEDTO_START"), e = "// MOVEDTO_END\n", b = s.indexOf(e);
  if (b < a) throw new Error("moved_to_out: the block was not found whole");
  s = s.slice(0, a) + s.slice(b + e.length);
  const sw = (x, y) => { if (s.indexOf(x) < 0) throw new Error("moved_to_out: a changed line was not found: " + x.slice(0, 50)); s = s.split(x).join(y); };
  sw("      if(behind>0){ const _was=String(s.pacing.builtThrough); text+=(iso>_was)?\" · was \"+gvEndFmt(_was):\" · \"+behind+\" to make up\"; color=\"#b45309\"; }   // 📅 MOVEDTO: where it moved to, not \"behind\"\n",
     "      if(behind>0){ text+=\" · \"+behind+\" behind\"; color=\"#b45309\"; }\n");
  sw("        if(ps.behindN>0) chip=(typeof mvKidChip===\"function\")?mvKidChip(kid,ps):'';   // 📅 MOVEDTO: \"Phonics now ends Jun 2\" in amber — was a red \"2 behind: …\"\n",
     "        if(ps.behindN>0) chip='<span style=\"font-size:10px;font-weight:800;padding:1px 8px;border-radius:10px;background:#ef444418;color:#ef4444\">'+ps.behindN+' behind'+(ps.behindSubs.length?': '+esc(ps.behindSubs.slice(0,2).join(\", \")):'')+'</span>';\n");
  if (/MOVEDTO|mvKidChip/.test(s)) throw new Error("moved_to_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-16m" };

/*
 * test_fixtures/mp_mom_fact_out.js — MPMOMFACT (🐍 a pre-reader's fact cards stay with Mom: no read-the-words meaning turn in the
 * practice round, and one already on the list is back in Mom's drill; the pick 2026-12-14 "Facts stay with Mom") taken out of this
 * tree, for a test that rebuilds "the app before" from the tree itself. Each change is [the text now, the text before], put back
 * from the bottom up. A tree without MPMOMFACT is returned as it is; a change that is no longer found throws (rebuild this file from
 * the diff of the MPMOMFACT block and its two marked lines, in mpHeld and mpMeanCard).
 *   require("./test_fixtures/mp_mom_fact_out.js").out(indexSrc)
 */
"use strict";
const INDEX = [["function mpHeld(kid,it){ return !!(it&&it.gp&&it.gp.on===true&&mpOn(kid))&&!(typeof mpMomFact===\"function\"&&mpMomFact(kid,it)); }   // 🐍 MPMOMFACT: a pre-reader's fact card is never held — it's Mom's\n", "function mpHeld(kid,it){ return !!(it&&it.gp&&it.gp.on===true&&mpOn(kid)); }\n"], ["// MPMOMFACT_START — 🐍 a pre-reader's fact cards stay with Mom (the ask 2026-12-14, the youngest's snake facts in his practice: \"Those\n//   particular facts are written and they need to be read, and they honestly don't make much sense for him to practice. I guess that's\n//   with Mom.\" — his pick on the question the same day: \"Facts stay with Mom\"). The practice round's meaning turn (MISSPLAY_MEANING)\n//   shows a written fact and three WRITTEN fronts to tap — for a Pre-K kid that is guessing, not recall. Now, for a Pre-K kid (isPreK):\n//   · no meaning turns: mpMeanCard says no, so a missed fact card can't join the practice list — it stays in Mom's drill, where\n//     🐍 FACTMOM teaches it (hear it · say it together · a fill-in-the-blank question);\n//   · a fact card ALREADY on the list is no longer held (mpHeld): it's back in Mom's drill from today, and the round and the Day\n//     line skip it (it's out of the round's pool). Its saved list state is left as it is — no write here.\n//   · a card his deck plays as a PICTURE or a SYMBOL (hear the name, tap the picture) is not a fact card: it plays and is held as before.\n//   · school-age kids: nothing changes. No database writes. No kid's name in this block.\nfunction mpPreReader(kid){ try{ return typeof isPreK===\"function\"&&isPreK(kid); }catch(e){ return false; } }\n// PURE-ish: a pre-reader's card whose back is a sentence the round would only show as text\nfunction mpMomFact(kid,it){\n  if(!it||!mpPreReader(kid)) return false;\n  const b=_mpMeanBack(kid,it);\n  if(!(b.length>WHICH_BACK_MAX&&b.charAt(0)!==\"/\"&&_whichNorm(b)!==_whichNorm(it.prompt))) return false;\n  let m=null; try{ m=_mpModes(kid,mpItems(kid))[it.subject||\"Other\"]; }catch(e){}\n  try{ if((m===\"symbol\"&&_smTileVis(it))||(m===\"picture\"&&_smTileVis(it,true))) return false; }catch(e){}\n  return true;\n}\n// MPMOMFACT_END\n// MISSPLAY_MEANING_START", "// MISSPLAY_MEANING_START"], ["function mpMeanCard(kid,i){\n  if(typeof mpPreReader===\"function\"&&mpPreReader(kid)) return false;   // 🐍 MPMOMFACT: no read-the-words meaning turn for a pre-reader\n", "function mpMeanCard(kid,i){\n"]];
function out(s) {
  if (s.indexOf("// MPMOMFACT_START") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("mp_mom_fact_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out };

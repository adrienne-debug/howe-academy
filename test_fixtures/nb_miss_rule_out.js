/*
 * test_fixtures/nb_miss_rule_out.js — NBMISSRULE (🔁 "missed lately" = until right on 3 separate drill days since the last miss,
 * and while the card is in the games; Dad's "sure" 2026-12-18) taken out of index.html, for the control tests that compare this
 * tree with the tree it grew from byte for byte. Five pieces: the block, the two callers, and the two lines of card wording.
 * A tree without the feature is returned as it is.
 */
"use strict";
const OLD_CTX = '    const recentKeys=Object.keys(kh).sort().reverse().slice(0,6); // ~most recent drill sessions\n    const miss={};\n    for(const dk of recentKeys){\n      let its=(kh[dk]&&kh[dk].items)||[];\n      if(!Array.isArray(its)) its=its?Object.values(its):[];\n      for(const it of its){ if(it&&(it.result==="m"||it.result==="~")) miss[it.id]=(miss[it.id]||0)+1; }\n    }\n    mItems=mItems.map(it=>Object.assign({},it,{recentMiss:miss[it.id]||0}));\n';
const OLD_MAP = '// Recent misses per card id \u2014 haNbContext\'s own count (6 newest day keys of scHistoryFor, "m" or "~"), kept line for line.\nfunction nbNeedsMissMap(kid){\n  const miss={};\n  try{\n    const kh=(typeof scHistoryFor==="function")?scHistoryFor(masteryData.history,kid):((masteryData.history&&masteryData.history[kid])||{});\n    const recentKeys=Object.keys(kh).sort().reverse().slice(0,6);\n    for(const dk of recentKeys){\n      let its=(kh[dk]&&kh[dk].items)||[];\n      if(!Array.isArray(its)) its=its?Object.values(its):[];\n      for(const it of its){ if(it&&(it.result==="m"||it.result==="~")) miss[it.id]=(miss[it.id]||0)+1; }\n    }\n  }catch(e){ return {}; }\n  return miss;\n}\n';
function one(s, re, to, what) { if (!re.test(s)) throw new Error("nb_miss_rule_out: not found: " + what); return s.replace(re, () => to); }
function out(s) {
  if (s.indexOf("// NBMISSRULE_START") < 0) return s;
  s = one(s, /    const miss=nbMissSince\(kh\);[^\n]*\n    mItems=mItems\.map\(it=>Object\.assign\(\{\},it,\{recentMiss:nbMissFor\(kid,it,miss\)\}\)\);[^\n]*\n/, OLD_CTX, "haNbContext's two lines");
  const a = s.indexOf("// NBMISSRULE_START"), endFn = "    return nbMissSince(kh);\n  }catch(e){ return {}; }\n}\n", b = s.indexOf(endFn, a);
  if (b < a) throw new Error("nb_miss_rule_out: the block was not found whole");
  s = s.slice(0, a) + OLD_MAP + s.slice(b + endFn.length);
  s = one(s, /  let rms; try\{ rms=items\.map\(it=>nbMissFor\(kid,it,miss\)\); \}catch\(e\)\{ rms=items\.map\(\(\)=>0\); \}[^\n]*\n/, "  let rms; try{ rms=items.map(it=>miss[it.id]||0); }catch(e){ rms=items.map(()=>0); }\n", "nbNeedsList's join");
  s = one(s, /no recent misses still waiting on 3 right days, and no slipped cards\./, "no misses on the last 6 practice days and no slipped cards.", "the all-clear line");
  s = one(s, /Drill cards missed and not yet right on 3 separate practice days since, cards still in the after-drill games, or cards that slipped down a rung/, "Drill cards missed on any of the last 6 practice days, or that slipped down a rung", "the card's small print");
  if (/NBMISSRULE|nbMissSince|nbMissFor/.test(s)) throw new Error("nb_miss_rule_out: a trace is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-18d" };

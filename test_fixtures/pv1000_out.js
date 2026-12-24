/*
 * test_fixtures/pv1000_out.js — index.html with 🔢 MFP_PV1000 (the Numbers to 1,000 pack) taken out: the block cut, and each of
 * its changes outside the block put back as it was. A tree without the feature is returned as it is; a change no longer found
 * throws. Used by test_mfp_pv1000.js (its baseline), by clock_path_out.js (the pack changed the _learnFlip line that fixture
 * looks for, so it takes the pack out first; addsub_path_out.js and measure_path_out.js do the same) and by control_chain.js (controlChain).
 *   require("./test_fixtures/pv1000_out.js").out(indexSrc)
 */
"use strict";
const A = "// MFP_PV1000_START", B = "// MFP_PV1000_END\n";
// [this tree's text, the text it replaced]
const SWAPS = [
 [
  ",\n  { id:\"pv1000\", area:\"number\", emoji:\"\\u{1F522}\", get label(){ return MFP_PV_LABEL; }, get deck(){ return MFP_PV_DECK; }, cards:()=>_mfpPvCards(),\n    strand:\"bignum\", withStage:6, get from(){ return MFP_PV_FROM; }, readyAt:null, add:\"mfpPvAdd\", roll:true, mathPlay:true, mathPlayDrill:true,\n    learnWords:a=>\"learning: \"+a.join(\" · \"), here:()=>typeof _mfpPvCards===\"function\" }",
  ""
 ],
 [
  "      if(dk===\"Place Value\") return \"bignum\";   // 🔢 MFP_PV1000 2026-12-22: the Numbers to 1,000 pack's deck (its cards live in the code)\n",
  ""
 ],
 [
  ", bignum:\"Skip counting, comparing and hundreds\"",
  ""
 ],
 [
  " bignum:[\"say\",\"make\",\"place\",\"explain\",\"match\",\"speed\"],   // 🔢 MFP_PV1000: the Numbers to 1,000 pack, the same forms as tens and ones",
  ""
 ],
 [
  "    if(!bigVis&&typeof mpvVis===\"function\") bigVis=mpvVis(it,240);   // 🔢 MFP_PV1000: hundred-squares, ten-sticks and dots for a hundreds card (never the numeral)\n",
  ""
 ],
 [
  "(cat===\"Place Value\"&&_catMode===\"flip\"&&!!_vocabDef)||",
  ""
 ],
 [
  "    // 🔢 MFP_PV1000 2026-12-22: a pack marked mathPlayDrill (Numbers to 1,000) sends only the cards the kid's drill has started — the\n    // paper never runs ahead of the drill (Dad's rule 2026-12-18) — and they are \"this stage\" work at any stage.\n    const inDrill=new Set(_nsRows(((typeof masteryData!==\"undefined\"&&masteryData)||{})[kid]).filter(i=>i&&i.status!==\"parked\").map(i=>i.subject+\"\\u0001\"+i.prompt));\n    return nsExtraHas(kid,\"number\").filter(c=>(nsExtra(c.extra)||{}).mathPlay!==false&&c.strand&&c.forms.some(f=>F.indexOf(f)>=0)&&!have.has(c.deck+\"\\u0001\"+c.name))\n      .filter(c=>!(nsExtra(c.extra)||{}).mathPlayDrill||inDrill.has(c.deck+\"\\u0001\"+c.name))\n      .map(c=>{ const cs=(nsExtra(c.extra)||{}).mathPlayDrill?(Number(stage)||ps):ps; return {deck:c.deck,name:c.name,family:c.family,stage:cs,strand:c.strand,forms:c.forms.slice(),...(like.when?{when:cs===Number(stage)?\"now\":\"back\"}:{})}; });\n",
  "    return nsExtraHas(kid,\"number\").filter(c=>(nsExtra(c.extra)||{}).mathPlay!==false&&c.strand&&c.forms.some(f=>F.indexOf(f)>=0)&&!have.has(c.deck+\"\\u0001\"+c.name))\n      .map(c=>({deck:c.deck,name:c.name,family:c.family,stage:ps,strand:c.strand,forms:c.forms.slice(),...(like.when?{when:ps===Number(stage)?\"now\":\"back\"}:{})}));\n"
 ]
];
function out(s) {
  s = require("./big_numbers_out.js").out(s);   // 🔢 BIGNUMS (2026-12-24) shares this pack's Place Value deck and lists its Hundreds cards: the newer feature comes out first
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a); if (b < 0) throw new Error("pv1000_out: block end not found");
  s = s.slice(0, a) + s.slice(b + B.length);
  SWAPS.forEach((w, i) => { const at = s.indexOf(w[0]);
    if (at < 0 || s.indexOf(w[0], at + 1) >= 0) throw new Error("pv1000_out: change " + i + " not found once: " + w[0].slice(0, 80));
    s = s.slice(0, at) + w[1] + s.slice(at + w[0].length); });
  return s;
}
module.exports = { out, SWAPS, controlChain: "2026-12-22b" }   // a newer fixture that looks for the _learnFlip line calls this one first, inside its own out();

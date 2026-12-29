/*
 * test_fixtures/dad_change_out.js — CHGDAD ("Something changed?" on Dad's page, 2026-12-28) taken out of index.html outside the ONESETUP block
 * (one_setup_out.js takes that block out whole): the two doors that let one of Dad's answers through
 * while it is being saved, and the set-up's own door.
 *   require("./test_fixtures/dad_change_out.js").out(indexSrc)
 */
"use strict";
const IN = '(momHere()||(typeof wvDadIn==="function"&&wvDadIn())/*CHGDAD*/)';
const SWAPS = [
  ["function momAwaySet(id,rec){ if(!" + IN + "||!id||", "function momAwaySet(id,rec){ if(!momHere()||!id||"],
  ["function stWrite(upd){\n  if(!" + IN + ") return false;", "function stWrite(upd){\n  if(!momHere()) return false;"],
  // the set-up's own door: family_parts_out.js looks for this line as it was, so this fixture runs before it (a later controlChain)
  ['function wvOpen(part){ if(!(momHere()||(wvMay()&&(part==="change"||part==="back")))||!wvPartOns()', "function wvOpen(part){ if(!momHere()||!wvPartOns()"]
];
function out(s) {
  if (s.indexOf(IN) < 0) return s;
  SWAPS.forEach(function (w, i) { if (s.split(w[0]).length !== 2) throw new Error("dad_change_out: change " + i + " is not found once"); s = s.split(w[0]).join(w[1]); });
  return s;
}
module.exports = { out, controlChain: "2027-01-03b" };

/*
 * test_fixtures/mom_dad_out.js — MOMDAD (a look at Dad's day from Mom's 🏡 My day, 2026-12-28) taken out of index.html, for the control
 * tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js). The marked block is cut whole;
 * the lines it changed outside the block go back to what they were. A tree without MOMDAD is returned as it is; anything not
 * found exactly once throws.
 *   require("./test_fixtures/mom_dad_out.js").out(indexSrc)
 */
"use strict";
const S = "// MOMDAD_START", E = "// MOMDAD_END\n";
const SWAPS = [
  ["  if(t!==\"moms-plan\"&&typeof momDadOff===\"function\") momDadOff();   // MOMDAD\n", ""],
  ["  if(who===\"mom\"&&typeof momDadPill===\"function\") b=momDadPill(b);   // MOMDAD: \"Dad's day\" right after \"My day\"\n", ""],
  ["  if(typeof momDadLeft===\"function\") momDadLeft();   // MOMDAD: another page opened — Home Base comes back on her own day\n", ""],
  ["function dadSchedHTML(dn,look){   // look = the card's title when Mom looks at his day (MOMDAD): nothing on it, no card\n", "function dadSchedHTML(dn){\n"],
  ["    +'<div style=\"display:flex;align-items:center;gap:8px;padding:11px 14px;background:#2C5F8A;color:#fff;font-weight:800;font-size:13px\"><span>\\u{1F5D3}</span> '+(look?esc(look):'My schedule today')+'</div><div style=\"padding:6px 12px 10px\">';\n", "    +'<div style=\"display:flex;align-items:center;gap:8px;padding:11px 14px;background:#2C5F8A;color:#fff;font-weight:800;font-size:13px\"><span>\\u{1F5D3}</span> My schedule today</div><div style=\"padding:6px 12px 10px\">';\n"],
  ["  if(look&&!items.length) return '';   // MOMDAD\n", ""]
];
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("mom_dad_out: the MOMDAD block is not found once, whole");
  s = s.slice(0, a) + s.slice(b + E.length);
  SWAPS.forEach(function (w, i) { if (s.split(w[0]).length !== 2) throw new Error("mom_dad_out: change " + i + " is not found once"); s = s.split(w[0]).join(w[1]); });
  return s;
}
module.exports = { out, controlChain: "2027-01-01c" };

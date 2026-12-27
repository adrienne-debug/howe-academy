/*
 * test_fixtures/party_dish_out.js — 🥧 PARTYDISH ("Do you need to take anything?", 2026-12-26) taken out of index.html, for the
 * control tests (control_chain.js). The marked block goes, and each line the feature added elsewhere (every one is tagged PARTYDISH).
 * A tree without it is returned as it is; a change no longer found once throws.
 */
"use strict";
const LINES = [   // whole lines the feature added
  "    ((typeof ptdFormRow===\"function\")?ptdFormRow(ex):'')+   // 🥧 PARTYDISH\n",
  "  if(typeof ptdEntry===\"function\") ptdEntry(entry,_evWas);   // 🥧 PARTYDISH\n",
  "  try{ if(typeof ptdNowHTML===\"function\"){ const _pt=ptdNowHTML(); nowN+=_pt.n; h+=_pt.html; } }catch(e){}   // 🥧 PARTYDISH: do you need to take anything?\n",
  "  try{ const _pg=(typeof ptdGoHTML===\"function\")?ptdGoHTML(iso):\"\"; if(_pg) h+='<div style=\"margin:10px 0 0\">'+_pg+'</div>'; }catch(e){}   // 🥧 PARTYDISH: the dish to take today\n",
  "  try{ const _pg=(typeof ptdGoHTML===\"function\")?ptdGoHTML(iso):\"\"; if(_pg) h+='<div style=\"margin:10px 12px 0\">'+_pg+'</div>'; }catch(e){}   // 🥧 PARTYDISH: the dish to take today, on Dad's page too\n",
  "      try{ if(typeof ptdSync===\"function\") ptdSync(); }catch(e){}   // 🥧 PARTYDISH: a dish's to-do follows its event\n"
];
const LATER = "  if(back&&typeof ptdKeep===\"function\") dish=ptdKeep(id,back);   // 🥧 PARTYDISH\n";   // CALSAVERS, 2026-12-27: an older index.html does not have it
const BIT = "+((t.src===\"dish\"&&typeof ptdTodoBtn===\"function\")?ptdTodoBtn(t):'')   /* 🥧 PARTYDISH */\n";   // on the two to-do rows
function out(s) {
  const a = s.indexOf("// PARTYDISH_START"); if (a < 0) return s;
  const e = "// PARTYDISH_END\n", b = s.indexOf(e); if (b < a) throw new Error("party_dish_out: no PARTYDISH_END");
  s = s.slice(0, a) + s.slice(b + e.length);
  LINES.forEach((l, i) => { const at = s.indexOf(l); if (at < 0 || s.indexOf(l, at + 1) >= 0) throw new Error("party_dish_out: line " + i + " not found once"); s = s.slice(0, at) + s.slice(at + l.length); });
  s = s.replace(LATER, "");
  if (s.split(BIT).length !== 3) throw new Error("party_dish_out: the to-do rows' button is not found twice");
  return s.split(BIT).join("\n");
}
module.exports = { out, controlChain: "2026-12-28v" };

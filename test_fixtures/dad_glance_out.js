/*
 * test_fixtures/dad_glance_out.js — DADGLANCE (👨 Today at a glance on Dad's Day, 2026-12-26) taken out of index.html, for the control
 * tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js). The marked block is cut whole;
 * the lines it changed outside the block go back to what they were. A tree without DADGLANCE is returned as it is; anything not
 * found exactly once throws.
 *   require("./test_fixtures/dad_glance_out.js").out(indexSrc)
 */
"use strict";
const S = "// DADGLANCE_START", E = "// DADGLANCE_END\n\n";
const SWAPS = [
  [".ss-col-dad>.ss-sec{padding-top:8px}\n.ss-col-dad>.ss-sec>.ss-grip{top:0;padding:2px 14px;background:none;color:#8a837b}   /* DADGLANCE: in the gap above the card (8px here + the card's own 10px margin), never on its buttons: it covered \"We ate it\" and his code box */\n.dad-fold>summary{display:flex;align-items:center;min-height:44px;padding:0 12px;border-radius:10px;background:#fff;color:#2C5F8A;border:1.5px solid #d5e0ea;font-size:13px;font-weight:700;cursor:pointer;list-style:none}\n.dad-fold>summary::-webkit-details-marker{display:none}\n.dad-fold>summary::after{content:\"\\25BC\";margin-left:auto;font-size:10px;color:#64748b}\n.dad-fold[open]>summary::after{content:\"\\25B2\"}\n.dad-fold[open]>summary{margin-bottom:6px}\n", ".ss-col-dad>.ss-sec>.ss-grip{top:12px}   /* Dad's cards carry their own 10px top margin */\n"],
  ["  h+='<div class=\"ss-col ss-col-dad\" style=\"padding-bottom:28px\">'; try{ if(typeof dadGlanceHTML===\"function\") h+=dadGlanceHTML(iso,dn); }catch(e){}   // 👨 DADGLANCE: always first, ahead of his own section order. STICKYSTACK: one column for every card (each carries its own 10px 12px margins), so any of them can be dragged anywhere\n", "  h+='<div class=\"ss-col ss-col-dad\" style=\"padding-bottom:28px\">';   // STICKYSTACK: one column for every card (each carries its own 10px 12px margins), so any of them can be dragged anywhere\n"],
  ["  try{ if(typeof dadGlanceHTML!==\"function\") h+=laundryBinNowHTML(); }catch(e){}   // 💦 LAUNDRY_NUDGE (hole 9): a load still in the wash-today bin\n", "  try{ h+=laundryBinNowHTML(); }catch(e){}   // 💦 LAUNDRY_NUDGE (hole 9): a load still in the wash-today bin\n"],
  ["  try{ const _bp=mdCardBPDad(), _bpNew=typeof dadFold===\"function\"&&typeof wellnessBPDad!==\"undefined\"&&!Object.keys(wellnessBPDad||{}).length;   // DADGLANCE: never logged one → one folded line\n    h+='<div style=\"margin:10px 12px 0\">'+(_bpNew?dadFold('bp','\\u{1FAC0} Track blood pressure',_bp):_bp)+'</div>'; }catch(e){}\n", "  try{ h+='<div style=\"margin:10px 12px 0\">'+mdCardBPDad()+'</div>'; }catch(e){}\n"],
  ["    addRow:function(){ const f='<div style=\"display:flex;gap:5px;margin-top:6px;flex-wrap:wrap\">'\n", "    addRow:function(){ return '<div style=\"display:flex;gap:5px;margin-top:6px;flex-wrap:wrap\">'\n"],
  ["      +'<button onclick=\"dcAdd()\" style=\"padding:8px 12px;border-radius:9px;border:none;background:#A0622D;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer\">＋</button></div>'; return typeof dadFold===\"function\"?dadFold('add','\\uFF0B Add a chore',f):f; },   // DADGLANCE: folded until he wants it\n", "      +'<button onclick=\"dcAdd()\" style=\"padding:8px 12px;border-radius:9px;border:none;background:#A0622D;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer\">＋</button></div>'; },\n"]
];
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("dad_glance_out: the DADGLANCE block is not found once, whole");
  s = s.slice(0, a) + s.slice(b + E.length);
  SWAPS.forEach(function (w, i) { if (s.split(w[0]).length !== 2) throw new Error("dad_glance_out: change " + i + " is not found once"); s = s.split(w[0]).join(w[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-26d" };

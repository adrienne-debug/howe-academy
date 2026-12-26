/*
 * test_fixtures/dad_next_out.js — DADNEXT (🧺 the next laundry job and the typing box on Dad's Day, 2026-12-26) taken out of index.html, for the control
 * tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js). The marked block is cut whole;
 * the lines it changed outside the block go back to what they were. A tree without DADNEXT is returned as it is; anything not
 * found exactly once throws.
 *   require("./test_fixtures/dad_next_out.js").out(indexSrc)
 */
"use strict";
const S = "// DADNEXT_START", E = "// DADNEXT_END\n";
const SWAPS = [
  ["  const nx=(typeof dadNxNow===\"function\")?dadNxNow():null;   // 🧺 DADNEXT: the load on the Next card isn't listed twice\n  try{ laundryNudgeList(Date.now()).filter(function(x){ return !nx||x.id!==nx.id; }).forEach(function(x){ n++; h+=laundryNudgeRowHTML(x); }); }catch(e){}\n", "  try{ laundryNudgeList(Date.now()).forEach(function(x){ n++; h+=laundryNudgeRowHTML(x); }); }catch(e){}\n"],
  ["  const nx=(typeof dadNxNow===\"function\")?dadNxNow():null;   // 🧺 DADNEXT: a laundry job waiting = not all caught up\n  if(need.length||fresh||(!late&&!nx)) h+=sub('Needs you');\n", "  if(need.length||fresh||!late) h+=sub('Needs you');\n"],
  ["  else if(!need.length&&!late&&!nx) h+='<div style=\"font-size:14px;font-weight:600;color:#15803d;padding:2px 0 4px\">You\\u2019re all caught up \\u{1F389}</div>';\n", "  else if(!need.length&&!late) h+='<div style=\"font-size:14px;font-weight:600;color:#15803d;padding:2px 0 4px\">You\\u2019re all caught up \\u{1F389}</div>';\n"],
  ["  h+='<div class=\"ss-col ss-col-dad\" style=\"padding-bottom:28px\">'; try{ if(typeof dadNextHTML===\"function\") h+=dadNextHTML(); }catch(e){} try{ if(typeof dadGlanceHTML===\"function\") h+=dadGlanceHTML(iso,dn); }catch(e){}   // 👨 DADGLANCE: always first, ahead of his own section order. STICKYSTACK: one column for every card (each carries its own 10px 12px margins), so any of them can be dragged anywhere\n", "  h+='<div class=\"ss-col ss-col-dad\" style=\"padding-bottom:28px\">'; try{ if(typeof dadGlanceHTML===\"function\") h+=dadGlanceHTML(iso,dn); }catch(e){}   // 👨 DADGLANCE: always first, ahead of his own section order. STICKYSTACK: one column for every card (each carries its own 10px 12px margins), so any of them can be dragged anywhere\n"],
  ["      +((P.dad&&typeof dadNextHTML===\"function\")?'<details class=\"dad-fold\"'+(dadFoldOpen.ldstart?' open':'')+' ontoggle=\"dadFoldOpen.ldstart=this.open\"><summary>More ways to start a load</summary>':'')   // 🧺 DADNEXT: his typing box is under the Next card\n", ""],
  ["      +((typeof llOnceFromBox===\"function\"&&typeof laundryLine!==\"undefined\"&&laundryLine&&Object.keys(laundryLine).length)?'<button onclick=\"llOnceFromBox('+(P.dad?'\\'dad\\'':'\\'mom\\'')+')\" title=\"A one-time load in the next open room on the laundry line\" style=\"padding:8px 10px;border-radius:9px;border:1.5px solid #2563eb;background:#fff;color:#1d4ed8;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap\">☑️ Add to the line</button>':'')+'</div>'+((P.dad&&typeof dadNextHTML===\"function\")?'</details>':'')   // ☑️ her pick 2026-10-18: start now, or the line   // 👨 DADFIX: his loads are his\n", "      +((typeof llOnceFromBox===\"function\"&&typeof laundryLine!==\"undefined\"&&laundryLine&&Object.keys(laundryLine).length)?'<button onclick=\"llOnceFromBox('+(P.dad?'\\'dad\\'':'\\'mom\\'')+')\" title=\"A one-time load in the next open room on the laundry line\" style=\"padding:8px 10px;border-radius:9px;border:1.5px solid #2563eb;background:#fff;color:#1d4ed8;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap\">☑️ Add to the line</button>':'')+'</div>'   // ☑️ her pick 2026-10-18: start now, or the line   // 👨 DADFIX: his loads are his\n"],
  ["  if(by===\"dad\"&&typeof dadSay===\"function\"){ const p=dadSayParse(label); if(p.to||p.unsure||p.next){ inp.value=\"\"; dadSay(label); return; } }   // 🧺 DADNEXT: \"towels are in the dryer\" is not a new load's name\n", ""]
];
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("dad_next_out: the DADNEXT block is not found once, whole");
  s = s.slice(0, a) + s.slice(b + E.length);
  SWAPS.forEach(function (w, i) { if (s.split(w[0]).length !== 2) throw new Error("dad_next_out: change " + i + " is not found once"); s = s.split(w[0]).join(w[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-28z" };

/*
 * test_fixtures/dad_once_out.js — DADONCE (each of his chores once on Dad's Day, 2026-12-26) taken out of index.html, for the control
 * tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js). The marked block is cut whole;
 * the lines it changed outside the block go back to what they were. A tree without DADONCE is returned as it is; anything not
 * found exactly once throws.
 *   require("./test_fixtures/dad_once_out.js").out(indexSrc)
 */
"use strict";
const S = "// DADONCE_START", E = "// DADONCE_END\n";
const SWAPS = [
  ["    return {m:at>=0?at:DAD_SLOT_MIN[r.slot],o:1,kind:\"lineRow\",id:r.id,html:_ddSchedBox(r.done,\"llParentTick('\"+_lbQ(r.id)+\"','\"+r.kind+\"','dad')\",esc(r.emoji)+' '+esc(r.label),'🧺 Laundry')}; }); }\n", "    return {m:at>=0?at:DAD_SLOT_MIN[r.slot],o:1,kind:\"laundry\",id:r.id,html:_ddSchedBox(r.done,\"llParentTick('\"+_lbQ(r.id)+\"','\"+r.kind+\"','dad')\",esc(r.emoji)+' '+esc(r.label),'🧺 Laundry')}; }); }\n"],
  ["  const items=(typeof dadOnce===\"function\")?dadOnce(dadSchedItems(dn)):dadSchedItems(dn);   // DADONCE\n", "  const items=dadSchedItems(dn);\n"],
  ["  if(!items.length) h+='<div style=\"font-size:12px;color:var(--muted);padding:8px 2px\">Nothing on the clock today &mdash; your loads, school cards and events land here. Your chores are in My day.</div>';\n", "  if(!items.length) h+='<div style=\"font-size:12px;color:var(--muted);padding:8px 2px\">Nothing on the clock yet &mdash; your checklist, the loads you start and your school cards land here.</div>';\n"]
];
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("dad_once_out: the DADONCE block is not found once, whole");
  s = s.slice(0, a) + s.slice(b + E.length);
  SWAPS.forEach(function (w, i) { if (s.split(w[0]).length !== 2) throw new Error("dad_once_out: change " + i + " is not found once"); s = s.split(w[0]).join(w[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-29p" };

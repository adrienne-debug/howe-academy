/* test_fixtures/cards_door_out.js — this tree with CARDSDOOR (2026-12-29) taken out. A tree without it is returned as it is. */
"use strict";
const PAIRS = [   // [as it was, as it is now]
  ["let mastListEditMode=false;\n", "// CARDSDOOR_START — a kid's study cards are changed only on Mom's Day (her words 2026-12-29: \"yes only in moms day drill cards\"). Two\n// ways to change one sat on the regular Mastery page ▸ Heat Map: 🔒 Edit List at the bottom (it asked for the PIN), and tapping a\n// Learning card, whose box (dots, tier, Save, Remove) never asked at all. Both now show, and save, only while Mastery is open\n// inside Mom's Day (mdFrameOn: her banner + menu on top, Mom on). Outside it a Learning card is just a picture, and there is no Edit\n// List; drills, games, Sprint and scores are unchanged. mastListEditCheck stays for the record. No Firebase writes of its own.\nfunction mastCardEditOk(){ return typeof mdFrameOn===\"function\"&&mdFrameOn(\"mastery\"); }\n// CARDSDOOR_END\nlet mastListEditMode=false;\n"],
  ["function mastListMove(id,dir){\n", "function mastListMove(id,dir){\n  if(!mastCardEditOk()) return;   // CARDSDOOR\n"],
  ["function mastListDelete(id){\n", "function mastListDelete(id){\n  if(!mastCardEditOk()) return;   // CARDSDOOR\n"],
  ["function mastListEditItem(id,field,value){\n", "function mastListEditItem(id,field,value){\n  if(!mastCardEditOk()) return;   // CARDSDOOR\n"],
  ["function mastListEditText(id,field,value){\n", "function mastListEditText(id,field,value){\n  if(!mastCardEditOk()) return;   // CARDSDOOR\n"],
  ["function mastListEditSlot(id,delta){\n", "function mastListEditSlot(id,delta){\n  if(!mastCardEditOk()) return;   // CARDSDOOR\n"],
  ["function mastListSetKnowledgeType(id,kt){\n", "function mastListSetKnowledgeType(id,kt){\n  if(!mastCardEditOk()) return;   // CARDSDOOR\n"],
  ["function mastListSetSprint(id,val){\n", "function mastListSetSprint(id,val){\n  if(!mastCardEditOk()) return;   // CARDSDOOR\n"],
  ["function mastEditOpen(id){\n", "function mastEditOpen(id){\n  if(!mastCardEditOk()) return;   // CARDSDOOR\n"],
  ["function mastEditSave(){\n", "function mastEditSave(){\n  if(!mastCardEditOk()) return;   // CARDSDOOR\n"],
  ["function mastEditDelete(){\n", "function mastEditDelete(){\n  if(!mastCardEditOk()) return;   // CARDSDOOR\n"],
  ["'<div class=\"mast-jcard\" style=\"cursor:pointer\" onclick=\"mastEditOpen(\\''+i.id+'\\')\">';", "'<div class=\"mast-jcard\"'+(mastCardEditOk()?' style=\"cursor:pointer\" onclick=\"mastEditOpen(\\''+i.id+'\\')\"':'')+'>';   // CARDSDOOR"],
  ["if(mastEditId===i.id){", "if(mastEditId===i.id&&mastCardEditOk()){"],
  ["  if(mastListEditMode){\n", "  if(mastListEditMode&&mastCardEditOk()){\n"],
  ["  } else {\n    h+='<div style=\"text-align:center;padding:4px 14px 0\">';\n    if(momHere()){ h+='<button onclick=\"mastListEditMode=true;_mastRe()\" style=\"font-size:11px;color:#6366f1;background:none;border:none;cursor:pointer;font-weight:600;font-family:\\'DM Sans\\',sans-serif\">\\u270F\\uFE0F Edit List</button></div>'; }   // MASTSET: the switch is on — no PIN\n    else {\n    h+='<button onclick=\"document.getElementById(\\'mast-list-pin-wrap\\').style.display=\\'block\\'\" style=\"font-size:11px;color:#6366f1;background:none;border:none;cursor:pointer;font-weight:600;font-family:\\'DM Sans\\',sans-serif\">\\u{1F512} Edit List</button>';\n    h+='<div id=\"mast-list-pin-wrap\" style=\"display:none;margin-top:8px\">';\n    h+='<input type=\"password\" inputmode=\"numeric\" maxlength=\"4\" placeholder=\"PIN\" autocomplete=\"off\" oninput=\"mastListEditCheck(this.value)\" style=\"width:80px;text-align:center;padding:6px;border:1.5px solid var(--border);border-radius:8px;font-size:14px;letter-spacing:4px;font-family:monospace\">';\n    h+='<div id=\"mast-list-pin-err\" style=\"font-size:10px;color:#dc2626;margin-top:4px;min-height:14px\"></div>';\n    h+='</div></div>';\n    }\n  }\n", "  } else if(mastCardEditOk()){   // CARDSDOOR\n    h+='<div style=\"text-align:center;padding:4px 14px 0\">';\n    h+='<button onclick=\"mastListEditMode=true;_mastRe()\" style=\"font-size:11px;color:#6366f1;background:none;border:none;cursor:pointer;font-weight:600;font-family:\\'DM Sans\\',sans-serif\">\\u270F\\uFE0F Edit List</button></div>';\n  }\n"]
];
function out(s) {
  if (s.indexOf("// CARDSDOOR_START") < 0) return s;
  PAIRS.slice().reverse().forEach(([was, now]) => { if (s.split(now).length !== 2) throw new Error("cards_door_out: expected one " + now.slice(0, 60)); s = s.split(now).join(was); });
  return s;
}
module.exports = { out, controlChain: "2026-12-29" };

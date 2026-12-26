/* test_fixtures/stars_door_out.js — this tree with STARSDOOR (2026-12-25) taken out. A tree without it is returned as it is. */
"use strict";
const PAIRS = [   // [as it was, as it is now]
  ["function storeEditCan(){ return storeEditPinOk&&!storeKidPage(); }", "function storeEditCan(){ return typeof momDayHere===\"function\"&&momDayHere()&&!storeKidPage(); }   // STARSDOOR"],
  ["    h+='<div style=\"text-align:center;margin-top:10px\"><button class=\"se-toggle\" onclick=\"storeUnlockEdit()\">🔒 Change the store (Mom PIN)</button></div>';", "    h+='<div style=\"text-align:center;margin-top:10px;font-size:12px;color:var(--muted)\">Change the store in Mom’s Day ▸ School ▸ Wins.</div>';   // STARSDOOR"],
  ["function storeToggleEdit(){ if(!storeEditCan()){ storePinGate(storeToggleEdit); return; } ", "function storeToggleEdit(){ if(!storeEditCan()) return;/*STARSDOOR*/ "],
  ["body=_bankCardHTML(popKid,momView);", "body=_bankCardHTML(popKid,starsMom(momView));"],
  ["+_bankCardHTML(kid,_mv)+", "+_bankCardHTML(kid,starsMom(_mv))+"],
  ["  if(!pinOnceOpen(ptsEditUnlocked)){\n    h+='<button onclick=\"promptPtsPin()\"", "  if(!momDayHere()){ /*STARSDOOR: read-only outside Mom's Day*/ }\n  else if(!pinOnceOpen(ptsEditUnlocked)){\n    h+='<button onclick=\"promptPtsPin()\""],
  ["// PINONCE_END\n", "// PINONCE_END\n// STARSDOOR_START — stars and the Star Store are changed only inside Mom's Day (her words 2026-12-25, asked why stars and the store\n// need a PIN out on the app: \"couldnt the things u need pin just be behind moms day\"). Mom's Day has asked for the PIN at its door, so\n// nothing in there asks again: the store editor and settings open on 🌟 Wins with no PIN box (this replaces the every-time PIN of\n// STORELOCK, 2026-10-07; its box stays below for the record, nothing opens it). Outside Mom's Day, even with the Mom switch on: no store editor,\n// no give / dock / withdraw / restore on the 🏦 bank card, no ✏️ Edit on Slot Machine Points. Everyone still sees their stars and\n// buys; Mom's ✓ Yes / ✗ No on a buy stays where it was. No Firebase writes of its own.\nfunction starsMom(momView){ return !!momView&&typeof momDayHere===\"function\"&&momDayHere(); }\n// STARSDOOR_END\n"]
];
function out(s) {
  if (s.indexOf("// STARSDOOR_START") < 0) return s;
  PAIRS.forEach(([was, now]) => { if (s.split(now).length !== 2) throw new Error("stars_door_out: expected one " + now.slice(0, 60)); s = s.split(now).join(was); });
  return s;
}
module.exports = { out, controlChain: "2026-12-25b" };

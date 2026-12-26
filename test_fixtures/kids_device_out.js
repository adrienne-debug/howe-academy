/*
 * test_fixtures/kids_device_out.js — KIDSDEV's block and hooks in index.html (🧒 "Kids use this device", 2026-12-26) taken out, for the
 * "control" tests (see control_chain.js). A tree without it is returned as it is; a hook no longer found throws. The rest is in gifts.js
 * and seasons.js.
 */
"use strict";
const A = "// KIDSDEV_START", Z = "// KIDSDEV_END\n", Q = 'typeof kidsDevice==="function"&&kidsDevice()';
const HOOKS = [
  ["  pinHtml+=(typeof kidsDevCardHTML==='function')?kidsDevCardHTML():'';   // 🧒 KIDSDEV: first, so she sees it without scrolling\n", ""],
  ["  if(" + Q + "){ mpSubView='budget'; renderMPBudget(el); return; }   // 🧒 KIDSDEV: no gift page on this device\n", ""],
  ["  if(" + Q + ") return;   // 🧒 KIDSDEV\n", ""],
  ["  if(" + Q + ') return {n:0,html:""};   // 🧒 KIDSDEV: no line, no count\n', ""],
  ["||(" + Q + ")/* 🧒 KIDSDEV */) return '';", ") return '';"],
  ["  if(" + Q + ') return "";   // 🧒 KIDSDEV\n', ""],
  ["return !(" + Q + ")/* 🧒 KIDSDEV */&&giftDadIn===true", "return giftDadIn===true"],
  ["  if(" + Q + "){ giftDadLock(); mpSubView='dad'; renderDadsDay(el); return; }   // 🧒 KIDSDEV: Dad's Day instead\n", ""],
  ["if((v==='esa'&&!mpBudgetEsaOn())||(v==='gifts'&&" + Q + "/* 🧒 KIDSDEV */)) v=null;", "if(v==='esa'&&!mpBudgetEsaOn()) v=null;"],
  ["${(" + Q + ")?'':b('gifts','🎁 Gifts')}", "${b('gifts','🎁 Gifts')}"],
  ["  if(!(" + Q + "))   // 🧒 KIDSDEV\n", ""]
];
function out(s) {
  const i = s.indexOf(A); if (i < 0) return s;
  const j = s.indexOf(Z, i); if (j < 0) throw new Error("kids_device_out: no end marker");
  s = s.slice(0, i) + s.slice(j + Z.length);
  HOOKS.forEach(h => { if (s.split(h[0]).length !== 2) throw new Error("kids_device_out: not found once: " + h[0].slice(0, 90)); s = s.replace(h[0], () => h[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-26b" };

/*
 * test_fixtures/check_all_out.js — CHECKALL (✓ Check all, and 🧒 Kids today and the 📒 Ledger doing the same things, 2026-12-27) taken out
 * of this tree, for a test that rebuilds "the app before" from the tree itself: the one block (one in house.js too), then each hook outside it, put back.
 * A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/check_all_out.js").out(indexSrc)  ·  .outHouse(houseSrc)
 */
"use strict";
const A = "// CHECKALL_START", B = "// CHECKALL_END\n";
const INDEX = [
  ["((typeof kalTs===\"function\"&&kalTs(r,slot,kid,_d))||/* CHECKALL */(r.ts?'<span style=\"font-size:10.5px;color:var(--muted);white-space:nowrap\">'+esc(r.ts)+'</span>':''))+\n",
   "(r.ts?'<span style=\"font-size:10.5px;color:var(--muted);white-space:nowrap\">'+esc(r.ts)+'</span>':'')+\n"],
  ["      ((typeof kalRowHTML===\"function\")?kalRowHTML(r,slot,kid,_d):'')+   // ✓ CHECKALL: who ticked it, ↩ Send back\n", ""],
  ["    ((typeof kalAllBtn===\"function\")?kalAllBtn(kid,slot,_d,\"boardStatPop('\"+kid+\"','\"+slot+\"','\"+_d+\"')\"):'')+   // ✓ CHECKALL\n", ""],
  ["+((typeof kalFoot===\"function\"&&SL_SLOTS.indexOf(slot)>=0)?kalFoot(kid,slot,_d):'')/* CHECKALL */", ""]
];
const HOUSE = [
  ["        if(typeof kalLgRow===\"function\") kalLgRow(r,slot,kid,D,\"a:\"+it.id,\"lgDraw()\");   // ✓ CHECKALL: ✓ Done, who ticked it\n", ""],
  ["        if(typeof kalLgRow===\"function\") kalLgRow(r,slot,kid,D,\"s:\"+slot+\":\"+i,\"lgDraw()\");   // ✓ CHECKALL\n", ""],
  ["+(r.tkH||'')/* CHECKALL */", ""],
  ["((typeof kalAllBtn===\"function\"&&!x.D.prev)?(function(b){ return b?'<span style=\"float:right\">'+b+'</span>':''; })(kalAllBtn(kid,L.slot,x.D.dn,\"lgDraw()\",1)):'')/* CHECKALL */+", ""],
  ["+(typeof lgKalFoot===\"function\"?lgKalFoot(kid,x.D):'')/* CHECKALL */", ""]
];
function undo(s, pairs, what) { pairs.forEach(p => { const n = s.split(p[0]).length - 1; if (n !== 1) throw new Error("check_all_out: a line of " + what + " found " + n + " times: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  if (/\b(kal(All|Row|Foot|Lg|Ts)|lgKal|lgAskAt)/.test(s)) throw new Error("check_all_out: something of it is left in " + what); return s; }
function out(s) { const a = s.indexOf(A), b = s.indexOf(B); if (a < 0) return s; if (b < a || s.indexOf(A, a + 1) >= 0) throw new Error("check_all_out: the block"); return undo(s.slice(0, a) + s.slice(b + B.length), INDEX, "index.html"); }
function outHouse(s) { const A = "// LGKAL_START", B = "// LGKAL_END\n", a = s.indexOf(A), b = s.indexOf(B); if (a < 0) return s; if (b < a) throw new Error("check_all_out: the house.js block"); return undo(s.slice(0, a) + s.slice(b + B.length), HOUSE, "house.js"); }
// A drawn ledger without its ✓ Check all / ✓ Done / 🌅 buttons and "Mom ticked", for tests that read a row's own words (test_check_all.js checks them)
function unDraw(h) { return String(h).replace(/<span style="float:right"><button onclick="event\.stopPropagation\(\);kalAll[^]*?<\/span>/g, "").replace(/<button onclick="(event\.stopPropagation\(\);)?kalO(ne|kOne)\([^"]*"[^>]*>✓ (Done|OK)<\/button>/g, "").replace(/<span [^>]*>(Mom|Dad) (ticked|checked)<\/span>/g, "").replace(/<div style="margin-top:12px"><button onclick="lgClose\(\);boardStatPop[^]*?<\/button><\/div>/g, ""); }
module.exports = { unDraw, out, outHouse, controlChain: "2026-12-27" };

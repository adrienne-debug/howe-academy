/*
 * test_fixtures/check_all_out.js — CHECKALL (✓ Check all, and 🧒 Kids today and the 📒 Ledger doing the same things, 2026-12-27) taken out
 * of this tree, for a test that rebuilds "the app before" from the tree itself: the one block (one in house.js too), then each hook outside it, put back.
 * A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/check_all_out.js").out(indexSrc)  ·  .outHouse(houseSrc)
 */
"use strict";
const A = "// CHECKALL_START", B = "// CHECKALL_END\n";
const INDEX = [
  ["      ((typeof kalTs===\"function\"&&kalTs(r,slot,kid,_d))||/* CHECKALL */(r.ts?'<span style=\"font-size:10.5px;color:var(--muted);white-space:nowrap\">'+esc(r.ts)+'</span>':''))+\n      ((typeof kalRowHTML===\"function\")?kalRowHTML(r,slot,kid,_d):'')+   // ✓ CHECKALL: ✓ OK, ✗ Not done\n",
   "      (r.ts?'<span style=\"font-size:10.5px;color:var(--muted);white-space:nowrap\">'+esc(r.ts)+'</span>':'')+\n"],
  ["    ((typeof kalAllBtn===\"function\")?kalAllBtn(kid,slot,_d,\"boardStatPop('\"+kid+\"','\"+slot+\"','\"+_d+\"')\"):'')+   // ✓ CHECKALL\n    '<button onclick=\"boardStatPopClose()\" style=\"border:none;background:#f3f4f6;border-radius:8px;padding:4px 10px;font-size:13px;cursor:pointer\">✕</button></div>'+((SL_SLOTS.indexOf(slot)>=0&&day===_todayDay&&typeof lsFourHTML===\"function\")?lsFourHTML(kid,\"margin:-2px 0 6px\"):\"\")+inner+((_tapOk&&typeof amPopFootHTML===\"function\")?amPopFootHTML(kid,slot,_d):'')+((typeof kalFoot===\"function\"&&SL_SLOTS.indexOf(slot)>=0)?kalFoot(kid,slot,_d):'')/* CHECKALL */+'</div></div>';   // SENDAM: 🌅 Send all\n",
   "    '<button onclick=\"boardStatPopClose()\" style=\"border:none;background:#f3f4f6;border-radius:8px;padding:4px 10px;font-size:13px;cursor:pointer\">✕</button></div>'+((SL_SLOTS.indexOf(slot)>=0&&day===_todayDay&&typeof lsFourHTML===\"function\")?lsFourHTML(kid,\"margin:-2px 0 6px\"):\"\")+inner+((_tapOk&&typeof amPopFootHTML===\"function\")?amPopFootHTML(kid,slot,_d):'')+'</div></div>';   // SENDAM: 🌅 Send all\n"],
  ["function mcFine(kid){ const f=mcNum(\"fine\"); return f>0&&starTakeOk(kid)?f:0; }   // the extra ⭐ a ✗ takes\n",
   "", "in EARNCHECK"],
  ["Fine(kid); if(f>0",
   "Num(\"fine\"); if(f>0&&starTakeOk(kid)", "in EARNCHECK"],
  ["(b.st===\"ask\"||b.st===\"count\")",
   "b.st!==\"did\"", "in EARNCHECK"],
  ["(st===\"did\"||st===\"sent\")",
   "st===\"did\"", "in EARNCHECK"],
  ["  if(b.st===\"q\"||b.st===\"sent\"){ const Q=kalQHTML(b); t=Q.t; B=Q.B; }   // ✗ Not done's one question (CHECKALL)\n  else if(b.st===\"ask\"){ t='<b>Turn on checks for '+nm+'’s '+mcLbl(a.slot)+' list?</b> '+mcParents()+' look'+(mcParents().indexOf(\" or \")>0?'':'s')+' at every job until '+one+' honest '+_mcDays(a.slot,one)+' in a row. “'+esc(a.label)+'” counts'+(tk?', so no '+esc(tk)+(nx?' tomorrow':' today'):'')+'.';\n",
   "  if(b.st===\"ask\"){ t='<b>Turn on checks for '+nm+'’s '+mcLbl(a.slot)+' list?</b> '+mcParents()+' look'+(mcParents().indexOf(\" or \")>0?'':'s')+' at every job until '+one+' honest '+_mcDays(a.slot,one)+' in a row. “'+esc(a.label)+'” counts'+(tk?', so no '+esc(tk)+(nx?' tomorrow':' today'):'')+'.';\n", "in EARNCHECK"],
  ["a.src===\"pop\"?\"kalUndoPop()\":",
   "", "in EARNCHECK"],
  ["kalAsk(\"+q",
   "mcMiss(\"+q+\",'no'\"", "in EARNCHECK"]
];
const HOUSE = [
  ["        if(typeof kalLgRow===\"function\") kalLgRow(r,slot,kid,D,\"a:\"+it.id,\"lgDraw()\");   // ✓ CHECKALL: ✓ Done, who ticked it\n        rows.push(r); });\n",
   "        rows.push(r); });\n"],
  ["        if(typeof kalLgRow===\"function\") kalLgRow(r,slot,kid,D,\"s:\"+slot+\":\"+i,\"lgDraw()\");   // ✓ CHECKALL\n        rows.push(r); });\n",
   "        rows.push(r); });\n"],
  ["tkH||'')/* CHECKALL */+(r.",
   ""],
  ["((typeof kalAllBtn===\"function\"&&!x.D.prev)?(function(b){ return b?'<span style=\"float:right\">'+b+'</span>':''; })(kalAllBtn(kid,L.slot,x.D.dn,\"lgDraw()\",1)):'')/* CHECKALL */+",
   ""],
  ["+(typeof lgKalFoot===\"function\"?lgKalFoot(kid,x.D):'')/* CHECKALL */",
   ""],
  ["It was a mistake\"/* CHECKALL */",
   "Just a mistake\""],
  ["✗ \"'+esc(R.lab)+'\" wasn\\'t done?</b>'+lgKalStart(R,js)/* CHECKALL */",
   "↩ Send back \"'+esc(R.lab)+'\"?</b>'"],
  ["'+(x.a===\"w\"?\"lgKalW\":\"lgSendBack\")/* CHECKALL */+'",
   "lgSendBack"],
  ["Never mind\"/* CHECKALL */,\"The tick stays and nothing changes.",
   "Cancel\",\""],
  ["✗ Not done\"/* CHECKALL */",
   "↩ Send back\""],
  [" just un-ticked</span",
   " just a mistake</span"]
];
function undo(s, pairs, what) { const ec = /^\/\/ EARNCHECK_START/m.test(s); pairs.forEach(p => { if (p[2] && !ec) return; const n = s.split(p[0]).length - 1; if (n !== 1) throw new Error("check_all_out: a line of " + what + " found " + n + " times: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  if (/\b(kal[A-Z]|lgKal|lgAskAt)/.test(s)) throw new Error("check_all_out: something of it is left in " + what); return s; }
function out(s) { const a = s.indexOf(A), b = s.indexOf(B); if (a < 0) return s; if (b < a || s.indexOf(A, a + 1) >= 0) throw new Error("check_all_out: the block"); return undo(s.slice(0, a) + s.slice(b + B.length), INDEX, "index.html"); }
function outHouse(s) { const A = "// LGKAL_START", B = "// LGKAL_END\n", a = s.indexOf(A), b = s.indexOf(B); if (a < 0) return s; if (b < a) throw new Error("check_all_out: the house.js block"); return undo(s.slice(0, a) + s.slice(b + B.length), HOUSE, "house.js"); }
// A drawn ledger without its ✓ Check all / ✓ Done / 🌅 buttons, "Mom ticked" and ✗ Not done's new words (back to ↩ Send back), for tests that read a row's own words (test_check_all.js checks them)
function unDraw(h) { return String(h).replace(/<span style="float:right"><button onclick="event\.stopPropagation\(\);kalAll[^]*?<\/span>/g, "").replace(/<button onclick="(event\.stopPropagation\(\);)?kalO(ne|kOne)\([^"]*"[^>]*>✓ (Done|OK)<\/button>/g, "").replace(/<span [^>]*>(Mom|Dad) (ticked|checked)<\/span>/g, "").replace(/<div style="display:flex;align-items:baseline;gap:8px;margin-top:6px"><button onclick="lgKalW\([^"]*'c'\)[^]*?<\/span><\/div>/g, "").replace(/lgKalW\(([^"]*'w'\))/g, "lgSendBack($1").replace(/✗ Not done<\/button>/g, "↩ Send back</button>").replace(/>It was a mistake<\/button>/g, ">Just a mistake</button>").replace(/just un-ticked/g, "just a mistake").replace(/ title="The tick stays and nothing changes\."/g, "").replace(/>Never mind<\/button>/g, ">Cancel</button>").replace(/<b>✗ "([^<]*)" wasn't done\?<\/b>/g, "<b>↩ Send back \"$1\"?</b>").replace(/<div style="display:flex;align-items:baseline;gap:8px;margin-top:6px"><button onclick="lgKalW\([^"]*'c'\)[^]*?<\/span><\/div>/g, "").replace(/lgKalW\(([^"]*'w'\))/g, "lgSendBack($1").replace(/✗ Not done<\/button>/g, "↩ Send back</button>").replace(/>It was a mistake<\/button>/g, ">Just a mistake</button>").replace(/just un-ticked/g, "just a mistake").replace(/ title="The tick stays and nothing changes\."/g, "").replace(/>Never mind<\/button>/g, ">Cancel</button>").replace(/<b>✗ "([^<]*)" wasn't done\?<\/b>/g, "<b>↩ Send back \"$1\"?</b>").replace(/<div style="margin-top:12px"><button onclick="lgClose\(\);boardStatPop[^]*?<\/button><\/div>/g, ""); }
module.exports = { unDraw, out, outHouse, controlChain: "2026-12-27" };

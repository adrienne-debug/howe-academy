/*
 * test_fixtures/unit_break2_out.js — 🏖 UNITBREAK2 (units on a break, step 2: a break-day time, 2026-12-04) taken out of this tree.
 * The UNITBREAK2_START…_END sub-block goes, and every tagged line goes back to its step-1 text, last first, each found exactly once
 * (or the caller stops loudly). Used by test_unit_break_time.js (its control) and test_unit_break_run.js (step 1 read as it was).
 *   const UB2=require("./test_fixtures/unit_break2_out.js"); UB2.out(indexSrc)
 */
"use strict";
const S="// UNITBREAK2_START", E="// UNITBREAK2_END\n";
function block(s){ const a=s.indexOf(S), b=s.indexOf(E); if(a<0||b<a||s.indexOf(S,a+1)>=0) throw new Error("unit_break2_out: the UNITBREAK2 block not found once"); return s.slice(a,b+E.length); }
// [where, step 1 (before), step 2 (now)]
const LINES=[  ["order", "    if(kid&&famItemKids(x.at.b,x.at.it).indexOf(kid)<0) return; out.push(x); });\n  return out;\n", "    if(kid&&famItemKids(x.at.b,x.at.it).indexOf(kid)<0) return; out.push(x); });\n  return out.sort(function(a,b){ const p=ubrAt(a.u), q=ubrAt(b.u); return (p==null?1e4:p)-(q==null?1e4:q); });   // UNITBREAK2: timed first (a stable sort)\n"],
  ["label", "+x.n+' of '+x.total+' \\u00B7 no set time</span></div>';\n", "+x.n+' of '+x.total+' \\u00B7 '+ubrWhen(u)+'</span></div>';   // UNITBREAK2\n"],
  ["switch text", "    '<div style=\"font-size:10.5px;font-weight:600;color:var(--muted);line-height:1.4;margin-top:2px\">On a school break at home, this unit\\u2019s next day shows on the break screen with no set time. Tap \\u2713 Done for today there to move on one day.</div></span>'+\n", "    '<div style=\"font-size:10.5px;font-weight:600;color:var(--muted);line-height:1.4;margin-top:2px\">On a school break at home, this unit\\u2019s next day shows on the break screen '+(ubrAt(u)==null?'with ':'at ')+ubrWhen(u)+'. Tap \\u2713 Done for today there to move on one day.</div></span>'+   // UNITBREAK2\n"],
  ["picker", "+(on?'\\u2713 On':'\\u25CB Off')+'</button></div>';\n}\nfunction ubrToggle(uid){", "+(on?'\\u2713 On':'\\u25CB Off')+'</button></div>'+(on?ubrAtHtml(u):'');   // UNITBREAK2\n}\nfunction ubrToggle(uid){"]];
function changes(s){ const B=block(s); return [["block","db && !_dryRun().\nfunction ubrOn(u){","db && !_dryRun().\n"+B+"function ubrOn(u){"]].concat(LINES); }
function out(s){ const ch=changes(s);
  for(let i=ch.length-1;i>=0;i--){ const [w,before,now]=ch[i], n=s.split(now).length-1; if(n!==1) throw new Error("unit_break2_out: UNITBREAK2 piece \""+w+"\" found "+n+"× in index.html"); s=s.replace(now,()=>before); }
  return s; }
module.exports={out,changes,block,LINES};

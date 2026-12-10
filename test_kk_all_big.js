/*
 * 🧭 KKALLBIG — the General Console's All grid, easier to read (Andrew's ask 2026-12-09: "the all screen, it feels like everything
 * is really spaced out and the writing is really small. I like the size of the little circles with the checks in them, but … the
 * names of each kid and the names of like morning, afternoon, chores, and evening are a little small. Maybe they should be the same
 * size as the My List text.").
 * Looks only (CSS), on the console only: the names and list names take the My Lists text size, the grid is held to the middle so
 * the circles sit closer, the circles keep their size, and the grid everywhere else is as it was.
 *   run: node test_kk_all_big.js
 */
"use strict";
const fs=require("fs"), path=require("path");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,300)+")":"")); } };
const A=src.indexOf("/* KKALLBIG_START"), B=src.indexOf("/* KKALLBIG_END */");
ok("the block is marked, once",A>0&&B>A&&src.split("KKALLBIG_START").length===2);
const css=src.slice(src.indexOf("*/",A)+2,B);
const rules=css.split("}").map(r=>r.trim()).filter(Boolean).map(r=>{ const i=r.indexOf("{"); return [r.slice(0,i).trim(),r.slice(i+1).trim()]; });
ok("it is in the page's stylesheet (before </style>), not in a script",A<src.indexOf("</style>",A)&&src.lastIndexOf("<script",A)<src.lastIndexOf("<style",A));
ok("every rule is for the console only (each selector starts with body.kioskr)",rules.length>=5&&rules.every(r=>r[0].split(",").every(s=>/^body\.kioskr /.test(s.trim()))),rules.map(r=>r[0]));
// KKALLFILL (his follow-up 2026-12-09, "all screen needs to be bigger to take up more of the screen"): each size is a clamp() that starts at the size below and grows with the screen
const clampOf=(sel,prop)=>{ const r=rules.find(x=>x[0]===sel); const m=r&&new RegExp("(?:^|;)"+prop+":clamp\\((\\d+)px,min\\(([\\d.]+)vw,([\\d.]+)vh\\),(\\d+)px\\)").exec(r[1]); return m?{min:+m[1],vw:+m[2],vh:+m[3],max:+m[4]}:null; };
const size=sel=>{ const c=clampOf(sel,"font-size"); return c?c.min:null; };
const lists=(/\.kc-big \.sl-slot-name\{font-size:(\d+)px;font-weight:(\d+)\}/.exec(src)||[]);
ok("(My Lists text is .kc-big .sl-slot-name, 19px bold)",lists[1]==="19"&&lists[2]==="700",lists.slice(1));
ok("the kids' names are the My Lists text size, bold, plain case",size("body.kioskr .sl-header div")===+lists[1]&&/font-weight:700;text-transform:none;letter-spacing:0/.test(rules.find(x=>x[0]==="body.kioskr .sl-header div")[1]));
ok("the list names (Morning, Afternoon, Chores, Evening) are the My Lists text size, bold",size("body.kioskr .sl-label")===+lists[1]&&/font-weight:700/.test(rules.find(x=>x[0]==="body.kioskr .sl-label")[1]));
ok("the grid is held to the middle, up to 1100px wide (KKALLFILL: it was 640px)",/max-width:1100px;margin:0 auto/.test((rules.find(x=>x[0]==="body.kioskr #sl-grid")||["",""])[1]));
ok("the name column is wide enough for the bigger words, on the header and the rows alike",/grid-template-columns:clamp\(124px,18vw,230px\) repeat\(4,1fr\)/.test((rules.find(x=>x[0]==="body.kioskr .sl-header,body.kioskr .sl-row")||["",""])[1]));
{ const D="body.kioskr #sl-grid .sl-dot", w=clampOf(D,"width"), h=clampOf(D,"height"), f=clampOf(D,"font-size"), t=clampOf("body.kioskr .sl-label","font-size"), n=clampOf("body.kioskr .sl-header div","font-size"), r=clampOf("body.kioskr .sl-row","min-height");
  ok("KKALLFILL: the words grow with the screen, the names and the list names alike, and never under the My Lists size",!!t&&!!n&&JSON.stringify(t)===JSON.stringify(n)&&t.min===19&&t.max>=30,[t,n]);
  ok("KKALLFILL: the circles grow with it — round (width = height), never under their 30px, the tick never under its 13px",!!w&&JSON.stringify(w)===JSON.stringify(h)&&w.min===30&&w.max>=56&&!!f&&f.min===13&&f.max>w.min/2,[w,h,f]);
  ok("KKALLFILL: the rows grow too, and a circle always fits its row with room to spare",!!r&&r.min===46&&r.max>=w.max+40&&r.vw>w.vw&&r.vh>w.vh,[r,w]);
  ok("…only the console's grid circles: the rule is under body.kioskr #sl-grid, and the circle everywhere else is still 30px",/\.sl-dot\{width:30px;height:30px;/.test(src)&&css.split("sl-dot").length===2); }
ok("the grid everywhere else is as it was",src.indexOf(".sl-header{display:grid;grid-template-columns:70px repeat(4,1fr);margin-bottom:4px}")>0&&src.indexOf(".sl-header div{text-align:center;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.4px}")>0&&src.indexOf(".sl-label{font-size:11px;font-weight:700;color:var(--muted)}")>0&&src.indexOf(".sl-row{display:grid;grid-template-columns:70px repeat(4,1fr);margin-bottom:4px;align-items:center;min-height:36px}")>0);
ok("no \u{1F500} anywhere in index.html",src.indexOf("\u{1F500}")<0);
console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);

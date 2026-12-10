/*
 * 🧭 KKNAV — getting around the General Console (Andrew's ask 2026-12-10, once the polished grid was live: "this one has all the names
 * still along the top. I would like the names to be clickable in the grid, and then … when you clicked each name … the small little
 * buttons to then switch to other people"; and "quick buttons maybe with the color and letter … i like how right now a person can switch
 * to their view fast and also if idle for a bit it goes back to the initial screen").
 * On the All screen the row of names hides; a kid's badge + name in the grid opens their lists; Mom and Dad have two small badges in the
 * grid's corner. On a person's page the same buttons are small round badges (colour + letter, name under, the one showing ringed, a home
 * badge). Same taps (kkSel), nothing saved, the 2-minute return untouched; the full app's grid is as it was.
 *   run: node test_kk_nav.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,400)+")":"")); } };

// ── the CSS block ──
const A=src.indexOf("/* KKNAV_START"), B=src.indexOf("/* KKNAV_END */");
ok("the CSS block is marked, once, in the page's stylesheet",A>0&&B>A&&src.split("/* KKNAV_START").length===2&&A<src.indexOf("</style>",A));
const css=src.slice(src.indexOf("*/",A)+2,B);
const rules=css.split("}").map(r=>r.trim()).filter(Boolean).map(r=>{ const i=r.indexOf("{"); return [r.slice(0,i).trim(),r.slice(i+1).trim()]; });
const rule=s=>(rules.find(x=>x[0]===s)||["",""])[1];
ok("every rule is for the console only (each selector starts with body.kioskr)",rules.length>=7&&rules.every(r=>/^body\.kioskr[ .]/.test(r[0])),rules.map(r=>r[0]));
ok("the row of names hides on the All screen only (body.kkq-all)",rule("body.kioskr.kkq-all #kiosk-kids")==="display:none");
ok("a name button with a badge letter is a round badge in its colour, the name under it",/content:attr\(data-kkq\)/.test(rule("body.kioskr .kk-btn[data-kkq]::before"))&&/border-radius:50%;background:var\(--kc\);color:#fff/.test(rule("body.kioskr .kk-btn[data-kkq]::before"))&&/flex-direction:column/.test(rule("body.kioskr .kk-btn[data-kkq]"))&&/color:var\(--kc\)!important/.test(rule("body.kioskr .kk-btn[data-kkq]")));
ok("the console sits on the app's soft off-white, not stark white: the grid's panel and the name row",rule("body.kioskr #skylight-panel")==="background:var(--bg);border-bottom:none"&&/background:var\(--bg\);border-bottom:none$/.test(rule("body.kioskr #kiosk-kids"))&&src.indexOf("--bg:#f8f7f4;")>0&&src.indexOf("#skylight-panel{background:#fff;border-bottom:2px solid var(--border);display:none}")>0);
ok("the one showing is ringed",/outline:3px solid var\(--kc\)/.test(rule("body.kioskr .kk-btn[data-kkq].active::before")));
ok("cheap for a slow tablet: no animation, transition, shadow, blur, gradient or image",!/animation|transition|box-shadow|filter|gradient|url\(/.test(css));
ok("the name buttons everywhere else keep their rule",src.indexOf(".kk-btn{flex:1 1 0;min-width:0;padding:12px 8px;border-radius:14px;border:2px solid var(--border);background:#fff;")>0);

// ── the script ──
const J=src.indexOf("// KKNAV_START"), K=src.indexOf("// KKNAV_END");
ok("the script block is marked, once, right above renderKioskKids",J>0&&K>J&&src.split("// KKNAV_START").length===2&&src.indexOf("// KKNAV_END\nfunction renderKioskKids(){")===K);
const blk=src.slice(J,K);
ok("it saves nothing (no database, no storage)",!/\bdb\b|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS/.test(blk.replace(/^\/\/.*$/gm,"")));
const P0=src.indexOf("// KKPOLISH_START"), P1=src.indexOf("// KKPOLISH_END");
const R0=src.indexOf("function renderSkylight(){"), R1=src.indexOf("// ── TAB ROUTING", R0);
const D0=src.indexOf("function slDotHTML("), D1=src.indexOf("// KIDBAR_END", D0);
const Q0=src.indexOf("function renderKioskKids(){"), Q1=src.indexOf("\n}\n",Q0)+3;
function world(o){
  o=o||{}; const els={}, cls={}; const el=id=>/^kkp-/.test(id)?null:(els[id]||(els[id]={style:{},className:"",textContent:"",innerHTML:""}));
  const w={ console, Date, Array, String, taps:[],
    document:{getElementById:el,querySelector:()=>null,body:{classList:{add:c=>{ cls[c]=1; },remove:c=>{ delete cls[c]; },contains:c=>!!cls[c]}}},
    ROSTER:["kid_a","kid_b","kid_c","kid_d"], SL_KIDS:["kid_a","kid_b","kid_c","kid_d"], SL_KLBL:{kid_a:"Ann",kid_b:"Bo",kid_c:"Cy",kid_d:"Di"},
    SL_KCOL:{kid_a:"#2563eb",kid_b:"#16a34a",kid_c:"#db2777",kid_d:"#ea580c"},
    SL_SLBL:{morning:"Morning",afternoon:"Afternoon",chores:"Chores",evening:"Evening"},
    kid:o.kid||"all", kkWho:o.who||null, kcKid:o.kcKid||null, tab:o.tab||"schedule", momModeActive:false, schedShowAdmin:false, schedShowHistory:false, schedShowPace:false, schedShowBoard:false, schedShowPeek:false,
    day:"thu", _todayDay:"thu", cap:s=>s.charAt(0).toUpperCase()+s.slice(1),
    activeSlots:()=>o.slots||["morning","afternoon","chores","evening"],
    slCellState:()=>({done:false,ts:""}), getSlot:()=>({done:false}), morningComplete:()=>false,
    esc:s=>String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),
    _kioskR:()=>o.console!==false, els, cls };
  vm.createContext(w);
  vm.runInContext(src.slice(P0,P1)+"\n"+blk+"\n"+src.slice(Q0,Q1)+"\n"+src.slice(D0,D1)+"\n"+src.slice(R0,R1),w);
  return w;
}
const text=h=>(h.match(/>([^<]+)</g)||[]).map(x=>x.slice(1,-1)).join(" | ");

// All screen
let w=world({}); w.renderKioskKids(); w.renderSkylight();
let row=w.els["kiosk-kids"].innerHTML, g=w.els["sl-grid"].innerHTML;
ok("All: the row of names is marked to hide",w.cls["kkq-all"]===1);
ok("…its buttons are still the same ones, in the same order, All lit",text(row)==="All | Ann | Bo | Cy | Di | Mom | Dad"&&/class="kk-btn active" onclick="kkSel\('all'\)"/.test(row)&&(row.match(/class="kk-btn/g)||[]).length===7);
ok("All: each kid's name cell in the grid opens that kid (kkSel), and only those cells",["kid_a","kid_b","kid_c","kid_d"].every((k,i)=>g.indexOf('<div style="color:'+w.SL_KCOL[k]+'" class="kkq-tap" onclick="kkSel(\''+k+'\')"><span class="kkp-av"')>0)&&(g.match(/class="kkq-tap"/g)||[]).length===4);
ok("All: Mom and Dad are two small badges in the grid's corner, the same kkSel taps as their buttons",g.indexOf('<div class="sl-header"><div><span class="kkq-pm" onclick="kkSel(\'mom\')" style="--kc:#b5394a"><span class="kkq-pb">M</span>Mom</span><span class="kkq-pm" onclick="kkSel(\'dad\')" style="--kc:#2C5F8A"><span class="kkq-pb">D</span>Dad</span></div>')>0,g.slice(g.indexOf('<div class="sl-header">'),g.indexOf('<div class="sl-header">')+300));
ok("All: the circles are not taps to a person (a name is)",(g.match(/kkSel\(/g)||[]).length===6);

// a kid's page
w=world({tab:"kids",kid:"kid_b",kcKid:"kid_b"}); w.renderKioskKids(); row=w.els["kiosk-kids"].innerHTML;
ok("a kid's page: the row shows (not marked to hide)",!w.cls["kkq-all"]);
const btns=(row.match(/<button[^>]*>[^<]*<\/button>/g)||[]);
const attr=(b,re)=>(re.exec(b)||[])[1];
ok("every button carries its badge letter and its colour",btns.length===7&&JSON.stringify(btns.map(b=>attr(b,/data-kkq="([^"]*)"/)))===JSON.stringify(["\u{1F3E0}","A","B","C","D","M","D"])&&JSON.stringify(btns.map(b=>attr(b,/--kc:([^";]+)/)))===JSON.stringify(["var(--header)","#2563eb","#16a34a","#db2777","#ea580c","#b5394a","#2C5F8A"]),btns.map(b=>b.slice(0,160)));
ok("the kid showing is the one ringed (active), and only that one",/class="kk-btn active" onclick="kkSel\('kid_b'\)"/.test(row)&&(row.match(/kk-btn active/g)||[]).length===1);
ok("the taps are the same as before: kkSel for all, each kid, mom, dad",JSON.stringify((row.match(/kkSel\('\w+'\)/g)||[]))===JSON.stringify(["kkSel('all')","kkSel('kid_a')","kkSel('kid_b')","kkSel('kid_c')","kkSel('kid_d')","kkSel('mom')","kkSel('dad')"]));

// Mom's lane, a day off, the full app
w=world({who:"mom"}); w.renderKioskKids(); row=w.els["kiosk-kids"].innerHTML;
ok("Mom's lane: the row shows, Mom ringed",!w.cls["kkq-all"]&&/class="kk-btn active" onclick="kkSel\('mom'\)"/.test(row)&&(row.match(/kk-btn active/g)||[]).length===1);
w=world({slots:[]}); w.cls["kkq-all"]=1; w.renderKioskKids(); row=w.els["kiosk-kids"].innerHTML;
ok("a day off (no lists, no grid): the row stays — the line and the kids' names",!w.cls["kkq-all"]&&text(row).indexOf("Day off")===0&&(row.match(/class="kk-btn/g)||[]).length===4);
w=world({console:false}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("the full app's grid: a blank corner, plain names, no taps on them",g.indexOf('<div class="sl-header"><div></div><div style="color:#2563eb">Ann</div>')===0&&g.indexOf("kkSel")<0&&g.indexOf("kkq-")<0,g.slice(0,200));

// the idle return and the tap itself are untouched
ok("the 2-minute return to the first screen is as it was",src.indexOf("const KK_IDLE_MS=120000;")>0&&src.indexOf('if(idle>=KK_IDLE_MS){ kid="all"; kkWho=null; kkTab="routines";')>0);
ok("kkSel is as it was (a name opens the lists first; mom / dad open their lane)",src.indexOf('  if(k==="mom"||k==="dad"){ kkWho=k; }\n  else { kkWho=null; kid=k; if(_kioskR()) kkTab=(k==="all")?"routines":"myday"; }')>0&&src.indexOf("kkQuickKid=k; kcPick(k); return; }")>0);
ok("no \u{1F500} anywhere in index.html",src.indexOf("\u{1F500}")<0);
console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);

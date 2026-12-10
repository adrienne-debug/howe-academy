/*
 * 🧭 KKPAR — Mom and Dad on the General Console's All grid (Andrew's asks 2026-12-10: "is mom and dad going to be on there?" … "I know
 * that we still have to add mom and dad"; he picked "Both, notes and Mom and Dad").
 * Two more columns after the kids: badge, name, progress line, and per row a circle (filled when all of that part of the day's chores
 * are done), or a dash when there are none. Their Morning / Afternoon / Night / no-time chores sit in the Morning / Afternoon / Evening /
 * Chores rows. Reads the lanes' own lists; saves nothing; the full app's grid is as it was.
 *   run: node test_kk_parents.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const A=src.indexOf("/* KKPAR_START"), B=src.indexOf("/* KKPAR_END */");
ok("the CSS block is marked, once, in the page's stylesheet",A>0&&B>A&&src.split("/* KKPAR_START").length===2&&A<src.indexOf("</style>",A));
const css=src.slice(src.indexOf("*/",A)+2,B);
ok("every rule is for the console's grid only",css.split("}").map(r=>r.trim()).filter(Boolean).every(r=>r.split("{")[0].split(",").every(s=>/^body\.kioskr #sl-grid /.test(s.trim()))));
ok("the grid makes room for the extra columns (--kkm-n), only when they are on",/\.kkp-card\.kkm-on \.sl-header,body\.kioskr #sl-grid \.kkp-card\.kkm-on \.sl-row\{grid-template-columns:clamp\([^)]*\) repeat\(var\(--kkm-n\),1fr\)\}/.test(css));
ok("cheap for a slow tablet: no animation, transition, shadow, blur, gradient or image",!/animation|transition|box-shadow|filter|gradient|url\(/.test(css));
const J=src.indexOf("// KKPAR_START"), K=src.indexOf("// KKPAR_END");
ok("the script block is marked, once",J>0&&K>J&&src.split("// KKPAR_START").length===2);
const blk=src.slice(J,K);
ok("it saves nothing (no database, no storage, no toggle)",!/\bdb\b|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS|\.toggle\(/.test(blk.replace(/^\/\/.*$/gm,"")));
ok("the lanes it reads are the console's own (kkLane: mcAll / dcAll, mcDoneOn / dcDoneOn), grouped by the lane's own slots",src.indexOf('{all:dcAll, doneOn:dcDoneOn, toggle:dcToggle,')>0&&src.indexOf('{all:mcAll, doneOn:mcDoneOn, toggle:mcToggle,')>0&&src.indexOf('const MC_SLOT_ORDER=["morning","afternoon","night"];')>0);
const sl=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
function world(o){
  o=o||{}; const els={}; const el=id=>/^kkp-/.test(id)?null:(els[id]||(els[id]={style:{},className:"",textContent:"",innerHTML:""}));
  const mom=o.mom||{}, dad=o.dad||{}, md=o.momDone||{}, dd=o.dadDone||{};
  const w={ console, Date, Array, String, Object, Math,
    document:{getElementById:el,querySelector:()=>null,body:{classList:{add(){},remove(){}}}},
    ROSTER:["kid_a","kid_b","kid_c","kid_d"], SL_KIDS:["kid_a","kid_b","kid_c","kid_d"], SL_KLBL:{kid_a:"Ann",kid_b:"Bo",kid_c:"Cy",kid_d:"Di"},
    SL_KCOL:{kid_a:"#2563eb",kid_b:"#16a34a",kid_c:"#db2777",kid_d:"#ea580c"},
    SL_SLBL:{morning:"Morning",afternoon:"Afternoon",chores:"Chores",evening:"Evening"},
    kid:"all", kkWho:null, kcKid:null, tab:"schedule", momModeActive:false, schedShowAdmin:false, schedShowHistory:false, schedShowPace:false, schedShowBoard:false, schedShowPeek:false,
    day:"thu", _todayDay:"thu", activeSlots:()=>o.slots||["morning","afternoon","chores","evening"],
    slCellState:()=>({done:false,ts:""}), getSlot:()=>({done:false}), morningComplete:()=>false,
    esc:s=>String(s||""), _kioskR:()=>o.console!==false,
    MC_SLOTS:{morning:1,afternoon:1,night:1}, mcSlotOf:c=>({morning:1,afternoon:1,night:1}[(c||{}).slot]?c.slot:""),
    _todayStr:()=>"2026-12-10", mdTodayName:()=>"thu", cadDueOn:(cad,dn)=>!cad||cad==="daily"||cad===dn,
    kkLane:who=>who==="dad"?{all:()=>dad,doneOn:(iso,id)=>iso==="2026-12-10"&&!!dd[id]}:{all:()=>mom,doneOn:(iso,id)=>iso==="2026-12-10"&&!!md[id]},
    els };
  vm.createContext(w);
  vm.runInContext(sl("// KKPOLISH_START","// KKPOLISH_END")+"\n"+sl("// KKNAV_START","// KKNAV_END")+"\n"+blk+"\n"+sl("function slDotHTML(","// KIDBAR_END")+"\n"+sl("function renderSkylight(){","// ── TAB ROUTING"),w);
  return w;
}
const MOM={a:{slot:"morning",cad:"daily"},b:{slot:"morning"},c:{slot:"afternoon"},d:{slot:"night"},e:{},f:{slot:"morning",cad:"fri"}};
const DAD={x:{slot:"night"},y:{}};
let w=world({mom:MOM,momDone:{a:1,b:1,d:1,f:1},dad:DAD,dadDone:{}}); w.renderSkylight();
let g=w.els["sl-grid"].innerHTML;
const d=w.kkParDay("mom");
ok("Mom's day: only chores due today count (5 of 6), grouped into the grid's rows",d.due===5&&d.done===3&&JSON.stringify(d.by)===JSON.stringify({morning:{due:2,done:2},afternoon:{due:1,done:0},evening:{due:1,done:1},chores:{due:1,done:0}}),d);
ok("the card says how many columns: the kids + 2",g.indexOf('<div class="kkp-card kkm-on" style="--kkm-n:6">')>0);
const hdr=g.slice(g.indexOf('<div class="sl-header">'),g.indexOf('<div class="sl-row'));
ok("the names row: a blank corner, the four kids, then Mom and Dad — seven cells",(hdr.match(/<div/g)||[]).length===8&&hdr.indexOf('<div class="sl-header"><div></div>')===0&&hdr.indexOf("kkq-pm")<0,hdr.slice(0,120));
ok("Mom's and Dad's cells: badge, name, line in their own colours, and they open the lane (kkSel)",hdr.indexOf('<div style="color:#b5394a" class="kkq-tap" onclick="kkSel(\'mom\')"><span class="kkp-av" style="background:#b5394a">M</span><span class="kkp-nm">Mom</span><span class="kkp-bar"><i style="width:60%;background:#b5394a"></i></span></div><div style="color:#2C5F8A" class="kkq-tap" onclick="kkSel(\'dad\')"><span class="kkp-av" style="background:#2C5F8A">D</span><span class="kkp-nm">Dad</span><span class="kkp-bar"><i style="width:0%;background:#2C5F8A"></i></span></div></div>')>0,hdr.slice(-520));
const rows=g.split('<div class="sl-row').slice(1);
ok("every row has six cells",rows.length===4&&rows.every(r=>(r.match(/<div class="sl-cell">/g)||[]).length===6));
const last2=r=>{ const c=r.split('<div class="sl-cell">').slice(-2); return c.map(x=>/kkm-none/.test(x)?"-":(/sl-dot done/.test(x)?"Y":"o")).join(""); };
ok("Morning: Mom done (both due ones ticked), Dad has none",last2(rows[0])==="Y-",last2(rows[0]));
ok("Afternoon: Mom not yet, Dad has none",last2(rows[1])==="o-");
ok("Chores holds their no-time (ongoing) chores: both open",last2(rows[2])==="oo");
ok("Evening holds their Night chores: Mom done, Dad open",last2(rows[3])==="Yo");
ok("a filled circle is in the parent's colour with a white tick; none of their circles is a tap",g.indexOf('<div class="sl-dot done" style="background:#b5394a;border-color:#b5394a;color:#fff" title="2 of 2">✓</div>')>0&&(g.match(/kkSel\(/g)||[]).length===6);
w=world({mom:{},dad:{}}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("nothing due for either: the columns stay, all dashes, empty lines",(g.match(/kkm-none/g)||[]).length===8&&g.indexOf('width:0%;background:#b5394a')>0);
w=world({mom:MOM,momDone:{a:1},slots:["morning","afternoon"]}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("a day with fewer rows: only those rows, the line still counts the whole day (1 of 5)",(g.match(/class="sl-row/g)||[]).length===2&&g.indexOf('width:20%;background:#b5394a')>0);
w=world({console:false,mom:MOM}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("the full app's grid: no Mom, no Dad, four cells a row",g.indexOf("Mom")<0&&g.indexOf("kkm-")<0&&(g.match(/<div class="sl-cell">/g)||[]).length===16);
ok("no \u{1F500} anywhere in index.html",src.indexOf("\u{1F500}")<0);
console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);

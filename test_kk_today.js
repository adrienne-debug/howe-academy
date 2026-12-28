/*
 * 🧭 KKTODAY — the 📌 Today row under the General Console's All grid (Andrew's ask 2026-12-10: "the quick needs a shower, which room is
 * in rotation, like on the mom's home base kids today … where they're doing trash, and maybe even like a little laundry thing. That
 * would be a quick note for mom to look at on this view").
 * Under each person: small tags for today's shower, pickup rooms, trash / table / buddy duties and laundry; a finished one is marked.
 * Reads the lists, duty.js and the laundry line; saves nothing; the full app's grid is as it was.
 *   run: node test_kk_today.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,600)+")":"")); } };
const A=src.indexOf("/* KKTODAY_START"), B=src.indexOf("/* KKTODAY_END */");
ok("the CSS block is marked, once, in the page's stylesheet",A>0&&B>A&&src.split("/* KKTODAY_START").length===2&&A<src.indexOf("</style>",A));
const css=src.slice(src.indexOf("*/",A)+2,B);
ok("every rule is for the console's grid only",css.split("}").map(r=>r.trim()).filter(Boolean).every(r=>r.split("{")[0].split(",").every(s=>/^body\.kioskr #sl-grid /.test(s.trim()))));
ok("cheap for a slow tablet: no animation, transition, shadow, blur, gradient or image",!/animation|transition|box-shadow|filter|gradient|url\(/.test(css));
ok("a finished tag fades and is struck through; a long one is cut with … rather than widening the column",/\.kkt-tag\.kkt-done\{[^}]*color:#a39e97!important;text-decoration:line-through/.test(css)&&/\.kkt-tag\{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap/.test(css));
const J=src.indexOf("// KKTODAY_START"), K=src.indexOf("// KKTODAY_END");
ok("the script block is marked, once",J>0&&K>J&&src.split("// KKTODAY_START").length===2);
const blk=src.slice(J,K), code=blk.replace(/^\/\/.*$/gm,"");
ok("it saves nothing (no database write, no storage, no toggle)",!/\bdb\b|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS|Toggle\(|llWrite|bankDirect/.test(code));
ok("it reads the same things Kids today reads (list steps due today, showerLate, duty rows) and the laundry line's own lay for today",/rtStepsFor\(slot,who,false,dn\)/.test(code)&&/cadDueOn\(st\.cad\|\|"daily",dn\)/.test(code)&&/showerLate\(who,dn\)/.test(code)&&/dutyRows\(who,iso\)/.test(code)&&/llProjectNow\(1\)\[0\]\.loads/.test(code));
const sl=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
function world(o){
  o=o||{}; const els={}; const el=id=>/^kkp-/.test(id)?null:(els[id]||(els[id]={style:{},className:"",textContent:"",innerHTML:""}));
  const steps=o.steps||{}, done=o.done||{};
  const w={ console, Date, Array, String, Object, Math,
    document:{getElementById:el,querySelector:()=>null,body:{classList:{add(){},remove(){}}}},
    ROSTER:["kid_a","kid_b","kid_c","kid_d"], SL_KIDS:["kid_a","kid_b","kid_c","kid_d"], SL_KLBL:{kid_a:"Ann",kid_b:"Bo",kid_c:"Cy",kid_d:"Di"},
    SL_KCOL:{kid_a:"#2563eb",kid_b:"#16a34a",kid_c:"#db2777",kid_d:"#ea580c"},
    SL_SLBL:{morning:"Morning",afternoon:"Afternoon",chores:"Chores",evening:"Evening"},
    kid:"all", kkWho:null, kcKid:null, tab:"schedule", momModeActive:false, schedShowAdmin:false, schedShowHistory:false, schedShowPace:false, schedShowBoard:false, schedShowPeek:false,
    day:o.day||"thu", _todayDay:"thu", activeSlots:()=>["morning","afternoon","chores","evening"],
    slCellState:()=>({done:false,ts:""}), getSlot:()=>({done:false}), morningComplete:()=>false,
    esc:s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;"), _kioskR:()=>o.console!==false,
    mcSlotOf:c=>(c||{}).slot||"", _todayStr:()=>"2026-12-10", mdTodayName:()=>"thu",
    cadDueOn:(cad,dn)=>!cad||cad==="daily"||cad===dn,
    kkLane:()=>({all:()=>({}),doneOn:()=>false}),
    rtStepsFor:(slot,kid,raw,dn)=>{ if(dn!=="thu") throw new Error("asked for "+dn); return (steps[kid]||{})[slot]||[]; },
    rtDoneOn:(slot,kid,dn,i)=>!!done[kid+"/"+slot+"/"+i], rtWaved:(slot,kid,dn,i)=>!!(o.waved||{})[kid+"/"+slot+"/"+i],
    showerLate:(kid)=>(o.late||{})[kid]||0,
    els };
  if(o.duty){ w.dutyName=k=>({kid_b:"Bo",kid_d:"Di"})[k]; w.dutyAttach=()=>{ w.attached=(w.attached||0)+1; }; w.dutyRows=(who,iso)=>iso==="2026-12-10"?(o.duty[who]||[]):[]; w.dutyRec=(iso,id,who)=>(o.dutyDone||{})[who+"/"+id]||null; }
  if(o.loads){ w.laundryLine={items:{x:1}}; w.llToday=()=>"2026-12-10"; w.llAll=()=>o.items; w.llDayLog=()=>o.started||{}; w.llProjectNow=n=>[{loads:o.loads}]; w.llWho=id=>({who:o.items[id].doer||id}); w.llShort=x=>String(x.label).replace(/ clothes$/,""); }
  vm.createContext(w);
  vm.runInContext(sl("// KKPOLISH_START","// KKPOLISH_END")+"\n"+sl("// KKNAV_START","// KKNAV_END")+"\n"+sl("// KKPAR_START","// KKPAR_END")+"\n"+blk+"\n"+sl("function slDotHTML(","// KIDBAR_END")+"\n"+sl("function renderSkylight(){","// ── TAB ROUTING"),w);
  return w;
}
const STEPS={kid_a:{afternoon:[{label:"Take a shower"},{label:"Pickup kitchen"},{label:"Read"}],evening:[{label:"Pick up living room",cad:"fri"}]},
  kid_b:{evening:[{label:"Shower",cad:"fri"},{label:"Pickup playroom"}]},
  kid_c:{afternoon:[{label:"Shower"}],evening:[{label:"Pickup den"}]}};
const DUTY={kid_a:[{id:"trash_down",emoji:"\u{1F5D1}️",short:"down",role:"lead"},{id:"table",emoji:"\u{1F9FD}",short:"table",role:"lead"}],kid_b:[{id:"trash_up",emoji:"\u{1F5D1}️",short:"up",role:"lead",mate:"kid_d"}],kid_d:[{id:"trash_up",emoji:"\u{1F91D}",short:"up",role:"buddy",mate:"kid_b"},{id:"own_x",emoji:"\u{1F436}",short:"Feed the dog",role:"lead"}],dad:[{id:"trash_up",emoji:"\u{1F5D1}️",short:"up",role:"lead"}]};
const ITEMS={kid_b:{label:"Bo's clothes"},towels:{label:"Towels",doer:"mom"},sheets:{label:"Sheets",doer:"both"}};
let w=world({steps:STEPS,done:{"kid_a/afternoon/0":1,"kid_c/evening/0":1},late:{kid_b:1},waved:{"kid_c/afternoon/0":1},duty:DUTY,dutyDone:{"kid_a/table":{at:1}},loads:["kid_b","towels","sheets"],items:ITEMS,started:{towels:{at:1}}});
const T=who=>w.kkTodayTags(who).map(t=>t.t+(t.done?" ✓":""));
ok("Ann: shower (ticked), the kitchen pickup, trash down, the table (marked) — not Friday's pickup, not Read",JSON.stringify(T("kid_a"))===JSON.stringify(["\u{1F6BF} Shower ✓","\u{1F9FA} kitchen","\u{1F5D1}️ Trash down","\u{1F9FD} Table ✓"]),T("kid_a"));
ok("Bo: no shower step due today but a late one carried over → Shower; the playroom; own laundry reads Laundry; his trash turn names his helper",JSON.stringify(T("kid_b"))===JSON.stringify(["\u{1F6BF} Shower","\u{1F9FA} playroom","\u{1F5D1}️ Trash up + Di","\u{1F455} Laundry"]),T("kid_b"));
ok("Cy: a shower waved for today is not shown; the den pickup is ticked",JSON.stringify(T("kid_c"))===JSON.stringify(["\u{1F9FA} den ✓"]),T("kid_c"));
ok("Di: the buddy turn on upstairs trash names who she helps; a duty the family made reads its own name, not Table",JSON.stringify(T("kid_d"))===JSON.stringify(["\u{1F91D} Helps Bo: trash up","\u{1F436} Feed the dog"]),T("kid_d"));
ok("a tag that names a second child wraps, so the name is never cut",w.kkTodayRowHTML([["kid_d","#000"]]).split("kkt-mate").length===2&&/#sl-grid \.kkt-tag\.kkt-mate\{white-space:normal/.test(src),w.kkTodayRowHTML([["kid_d","#000"]]));
ok("Mom: the loads she does — Towels (started, so marked) and Sheets (Mom or Dad)",JSON.stringify(T("mom"))===JSON.stringify(["\u{1F455} Towels ✓","\u{1F455} Sheets"]),T("mom"));
ok("Dad: his trash turn, and the Mom-or-Dad load",JSON.stringify(T("dad"))===JSON.stringify(["\u{1F5D1}️ Trash up","\u{1F455} Sheets"]),T("dad"));
w.renderSkylight(); let g=w.els["sl-grid"].innerHTML;
const row=g.slice(g.indexOf('<div class="sl-row kkt-row">'));
ok("the row is the last thing on the card, labelled 📌 Today, and the card is marked so the list rows sit closer",g.indexOf('<div class="kkp-card kkt-on kkm-on" style="--kkm-n:6">')>0&&row.indexOf('<div class="sl-row kkt-row"><div class="sl-label"><span class="kkp-em">\u{1F4CC}</span><span>Today</span></div>')===0&&/<\/div><\/div><\/div>$/.test(g)&&g.split('kkt-row').length===2);
ok("one cell per column the grid shows (4 kids + Mom + Dad), each opens that person",JSON.stringify(row.match(/<div class="kkt-cell" onclick="kkSel\('\w+'\)">/g).map(x=>/'(\w+)'/.exec(x)[1]))===JSON.stringify(["kid_a","kid_b","kid_c","kid_d","mom","dad"]));
ok("a tag is tinted in the person's colour; a finished one is marked and ticked",row.indexOf('<span class="kkt-tag" style="background:#2563eb1f;color:#2563eb">\u{1F9FA} kitchen</span>')>0&&row.indexOf('<span class="kkt-tag kkt-done" style="background:#2563eb1f;color:#2563eb">\u{1F6BF} Shower ✓</span>')>0&&row.indexOf('style="background:#b5394a1f;color:#b5394a">\u{1F455} Towels ✓</span>')>0);
ok("the timer leaves this row alone (no data-kkp on it) and the four list rows are still there",row.indexOf("data-kkp")<0&&(g.match(/data-kkp="/g)||[]).length===4);
ok("the duty listener is attached the way Kids today does it",w.attached>0);
w=world({steps:{kid_a:{afternoon:[{label:"<b>Pickup</b> x"}]}}}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("no duty.js, no laundry line: the lists' notes alone, and a label is escaped",g.indexOf("kkt-row")>0&&g.indexOf("&lt;b>")>0&&g.indexOf("<b>Pickup")<0&&(g.match(/class="kkt-tag/g)||[]).length===1);
w=world({}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("nothing to note for anyone: no Today row, the card unmarked",g.indexOf("kkt-")<0);
w=world({steps:STEPS,day:"wed"}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("another day than today on screen: no Today row",g.indexOf("kkt-")<0);
w=world({steps:STEPS,console:false}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("the full app's grid: no Today row",g.indexOf("kkt-")<0&&g.indexOf("Today")<0);
ok("no \u{1F500} anywhere in index.html",src.indexOf("\u{1F500}")<0);
console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);

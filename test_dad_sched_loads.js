/*
 * 🧺 DADLOADS (his page's plan, piece 3, 2026-12-26): the loads given to Dad show on 🗓 My schedule today and on the wall console, whoever
 * started them, and a tick there is My day's own tick. Mom's side of the console is unchanged.      run: node test_dad_sched_loads.js
 */
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,400)+")":"")); } };
const cut=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j); };
const fn=n=>{ const i=src.indexOf("\nfunction "+n+"("); if(i<0) throw new Error("missing "+n); const l=src.slice(i+1,src.indexOf("\n",i+1)); return /\}\s*(\/\/.*)?$/.test(l)?l:src.slice(i+1,src.indexOf("\n}\n",i)+2); };
const cst=n=>{ const i=src.indexOf("\nconst "+n+"="); return src.slice(i+1,src.indexOf("\n",i+1)).replace(/^const /,"var "); };
const block=cut("// DADLOADS_START","// DADLOADS_END");

const D="2026-12-08", T=Date.parse(D+"T13:00:00-05:00"), M=60000;   // a Tuesday, 1 PM
class Clock extends Date{ constructor(...a){ super(...(a.length?a:[T])); } static now(){ return T; } }
const iso=ms=>{ const d=new Date(ms); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const item=(label,doer,order)=>({label,emoji:"👕",doer,order,home:1});
function mk(o){ o=o||{}; const w=[], calls=[], ref=p=>({update:v=>w.push([p,v]),set:v=>w.push([p,v]),remove:()=>w.push([p,null])});
  const ctx={console,Date:Clock,w,calls,HA_LS:{getItem:()=>null,setItem(){}},db:{ref},_lbWrite:()=>true,momHere:()=>false,_kioskD:()=>false,_kioskR:()=>o.wall!==false,calendarData:{},ROSTER:["ava","ben"],KID_NAME:{ava:"Ava",ben:"Ben"},
    cap:s=>s,_hhIsoLocal:iso,_todayStr:()=>D,mdTodayName:()=>"tuesday",cadDueOn:()=>true,esc:s=>String(s==null?"":s),hhRender(){},renderAll(){},renderAllSoon(){ calls.push("paint"); },mwToast(){},document:{getElementById:()=>null},tab:"schedule",
    laundryData:o.loads||{},dadChoresData:{c1:{label:"Walk the dog",slot:"morning",cad:"daily",ts:1}},daddayData:{},momChoresData:{},momdayData:{},mcAll:()=>({m1:{label:"Mom chore",slot:"morning",ts:1}}),mcDoneOn:()=>false,mcToggle:id=>calls.push("mom "+id),
    dcToggle:id=>calls.push("dad "+id),ddDueToday:()=>["c1"],_lbNowMin:()=>780,laundryDoneAt:l=>l.ts+60*M,laundrySince:()=>"then",laundryMeta:l=>["🫧","In the "+l.stage],laundryAdvanceLabel:()=>"Next",KK_IDLE_MS:1e5,kkTouch(){}};
  vm.createContext(ctx);
  vm.runInContext([cut("// LAUNDRYLINE_START","// LAUNDRYLINE_END"),cst("MC_SLOTS"),cst("MC_SLOT_ORDER"),cst("DAD_SLOT_MIN"),cst("KKPAR_ROW"),...["mcSlotOf","dcAll","dcDoneOn","_lbMin","_lbQ","_lbBtn","_lbBox","_ddSchedBox"].map(fn),block,...["dadSchedLaundry","dadSchedItems","kkLane","kkParDay"].map(fn),cut("var kkLanePick=","// KKLANE_END"),"var kkWho='dad';",fn("kkPersonToggle"),
    "llToday=function(){ return '"+D+"'; }; laundryLine="+JSON.stringify(Object.assign({asOf:D,mode:"rotate",next:"tow",caps:{0:4,1:4,2:4,3:4,4:4,5:4,6:4},items:{tow:item("Towels","dad",0),mds:item("Mom darks","mom",1),drk:item("Darks","dad",2)}},o.line||{}))+";"].join("\n"),ctx);
  return {h:e=>vm.runInContext(e,ctx),w,calls,rows:()=>vm.runInContext("dadSchedItems('tuesday').map(function(x){ return x.m+' '+x.html.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').trim(); })",ctx)}; }
const has=(R,re)=>R.filter(r=>re.test(r)).length;

{ const c=mk({line:{log:{[D]:{tow:{at:T-90*M,load:"l1"},mds:{at:T-80*M,load:"l2"}}}},loads:{l1:{label:"Towels",stage:"washer",ts:T-90*M,by:"mom",line:"tow",lineDay:D},l2:{label:"Mom darks",stage:"washer",ts:T-80*M,by:"mom",line:"mds",lineDay:D},l3:{label:"Rugs",stage:"wetbasket",ts:T-30*M,by:"dad"}}}), R=c.rows();
  ok("a load of his that Mom started is on his schedule, with its button when it's done", has(R,/Towels.*washer/)===2&&has(R,/Towels.*Next/)===1, R);
  ok("Mom's own load is not", has(R,/Mom darks/)===0, R);
  ok("his wet load waiting for the dryer shows, with its button", has(R,/Rugs — wet, waiting for the dryer Next/)===1, R);
  ok("his load that hasn't been started is a Start row in its time of day", has(R,/^420 .*Start: Darks/)===1, R);
  ok("a load that is under way has no Start or Fold row beside it", has(R,/(Start|Fold \+ put away): Towels/)===0, R);
  ok("his checklist is still there", has(R,/Walk the dog/)===1);
  const h=c.h("kkLaneHTML('dad')"), m=c.h("kkLaneHTML('mom')");
  ok("wall console: the afternoon list has his Fold row", /Fold \+ put away: Towels/.test(h)&&!/Mom darks/.test(h), h.slice(-900));
  ok("wall console: Mom's page has no laundry rows", !/Start:|Fold/.test(m)&&/Mom chore/.test(m));
  const d=c.h("kkParDay('dad')");
  ok("his column counts them: 2 loads to start, 1 to fold, 1 chore", d.due===4&&d.done===1&&d.by.afternoon.due===1&&d.by.morning.due===3, d);
  ok("Mom's column is her checklist only", c.h("kkParDay('mom')").due===1);
  ok("reading writes nothing", c.w.length===0, c.w);
  c.h("kkPersonToggle('c1')"); ok("a chore tap on the wall is still his checklist's tick", c.calls.indexOf("dad c1")>=0, c.calls);
  c.h("kkPersonToggle('ll~fold~tow')"); ok("the Fold tap puts that load away, and only that one", !c.h("laundryData.l1")&&!!c.h("laundryData.l2")&&c.w.some(x=>x[0]==="laundry/l1"&&x[1]===null), c.w);
  ok("then it stays on his schedule, ticked, at the time it was put away", has(c.rows(),/^780 .*✓|^780 .*&#10003;.*Fold \+ put away: Towels/)===1&&has(c.rows(),/Towels/)===1, c.rows());
  const n=c.w.length; c.h("kkPersonToggle('ll~start~drk')"); const ld=c.h("Object.values(laundryData).filter(function(l){ return l.line==='drk'; })");
  ok("the Start tap starts it as his", ld.length===1&&ld[0].by==="dad"&&c.w.length>n, ld);
  ok("no write is a whole node", c.w.every(x=>x[0]!=="laundry"&&!(x[0]==="laundryLine"&&!Object.keys(x[1]||{}).every(k=>k.indexOf("/")>0||k==="next"||k==="asOf"))), c.w);
  const n2=c.w.length; c.h("kkPersonToggle('ll~fold~gone')"); ok("a row that isn't there any more does nothing", c.w.length===n2); }

{ const c=mk({line:{items:{tow:item("Towels","both",0)}}}); ok("a load for Mom or Dad counts as his", has(c.rows(),/Start: Towels/)===1, c.rows()); }
{ const c=mk({line:{items:{},order:[]}}); c.h("laundryLine={}"); ok("no laundry line set up: only his checklist, in both places", c.rows().length===1&&c.h("kkParDay('dad')").due===1, c.rows()); }
{ const c=mk(); c.h("dadWallPaint()"); const e=mk({wall:false}); e.h("dadWallPaint()"); ok("a load moved elsewhere redraws the wall console, no other page", c.calls.join()==="paint"&&e.calls.length===0, [c.calls,e.calls]);
  const L=cut('db.ref("laundry").on("value"','// 🧺 LAUNDRYLINE'); ok("both laundry listeners ask for it", (L.match(/dadWallPaint\(\)/g)||[]).length===2); }
ok("no timer, no new kind of write, no family's names", !/setInterval|setTimeout|db\.ref|\.set\(|\.update\(/.test(block)&&!/lincoln|ellis|lucy|julian|adrienne/i.test(block));
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

/*
 * NDLATE (Andrew's ask 2026-12-15: "Let "Every N days" chores carry over when they're missed, the way showers do now").
 * A list chore on Every N days that is not done stays on the kid's list until its next day (6 days at most) with the red
 * "N days late" tag, exactly as a 3+-a-week chore (CHOREWAIT); done / waved / not started yet / before ND_LATE_FROM → not late;
 * last week not read yet → not late; its drop is filed under the day it was missed. The plan's own rows, dailies, every 2 weeks and a
 * cadence asked alone ({cad}) are as before. The real functions are sliced out of index.html and run on a made-up week.
 * run: node test_nd_late.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,300)+")":"")); } };
const blk=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j+b.length); };
const fn=n=>blk("function "+n+"(","\n}\n");
const ND=blk("// NDLATE_START","// NDLATE_END");
const CODE=[src.slice(src.indexOf("const _CAD_DOW="),src.indexOf("\n",src.indexOf("function cadDateNum("))), fn("cadDueOn"), fn("rtDoneOnWk"),
  blk("function _rtPos(","// CARDWAIT_END"), ND, fn("rtLateDays"), fn("_rtLogLateMiss"), fn("rtDropAway")].join("\n");

const DAYS=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"], MO=["January","February","March","April","May","June","July","August","September","October","November","December"];
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
// The world: a week whose Monday is `mon` (a Date), today = Monday + off days (off -1 = its Sunday). Mon–Sat are dated, Sunday is not
// (as the week meta). One kid, chores list: step 0 = the chore under test.
function mk(o){
  const mon=o.mon||new Date(2027,0,11,12), now=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+o.off,15);
  class FD extends Date{ constructor(...a){ if(a.length===0) super(now.getTime()); else super(...a); } }
  const DAY_DT={}, ISO={}; DAYS.forEach((dn,i)=>{ const d=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+(i===6?-1:i),12); ISO[dn]=iso(d); if(i<6&&!(o.undated||[]).includes(dn)) DAY_DT[dn]=MO[d.getMonth()]+" "+d.getDate(); });
  const today=DAYS[o.off===-1?6:o.off], files=[];
  const ctx={console,Object,Array,String,Number,Math,JSON,RegExp,Error,parseInt,isNaN,Date:FD,
    DAYS_ALL:DAYS, DAY_DT, _todayDay:today, day:today, slState:o.sl||{}, prevSlState:o.prev===undefined?{}:o.prev, wavedData:o.waved||{}, calendarData:o.cal||{},
    STEPS:[Object.assign({label:"Clean the lizard tank",emoji:"🦎",cad:"3d",pts:10},o.st||{})],
    JOBS:o.jobs||{}, hhJobs:function(){ return ctx.JOBS; },
    routineDateISO:dn=>dn===today?iso(now):(DAY_DT[dn]?ISO[dn]:null),
    activeWk:()=>"week30", _prevWkKey:()=>o.noPw?null:"week29", _loadPrevSl:()=>{ ctx.loads=(ctx.loads||0)+1; },
    rtStepsFor:()=>ctx.STEPS, RT_ABBR:{morning:"m",afternoon:"a",chores:"c",evening:"e"},
    rtWaved:(slot,kid,d,i,wk)=>!!(((ctx.wavedData[wk||"week30"]||{})[d]||{})[i]),
    amIso:(dn,prev)=>{ const d=new Date(ISO[dn]+"T12:00:00"); if(prev) d.setDate(d.getDate()-7); return iso(d); },
    calNormDate:x=>x, stepCycleOk:()=>true,
    _rtDropFileC3:function(){ files.push([].slice.call(arguments)); }, files};
  vm.createContext(ctx); vm.runInContext(CODE,ctx); ctx.run=e=>vm.runInContext(e,ctx);
  ctx.late=(raw)=>ctx.run("rtLateDays('chores','k',0"+(raw?",true":"")+")");
  ctx.due=dn=>ctx.run("cadDueOn(STEPS[0].cad,'"+dn+"')");
  ctx.key=(wk,dn)=>wk+"_"+dn+"_k_cstep0";
  return ctx;
}
// which weekday (index, Mon=0) the 3d chore comes due first in the week of Jan 11, 2027
const base=mk({off:0}), D=[0,1,2].find(i=>base.due(DAYS[i]));
console.log("(the Every 3 days chore falls on "+DAYS[D]+" and "+DAYS[D+3]+" in the made-up week)");

console.log("1. Missed on its day: it carries until its next day, like a shower");
ok("the list asks cadDueOn, and it is due twice Mon–Sat", D>=0&&base.due(DAYS[D+3])&&!base.due(DAYS[D+1])&&!base.due(DAYS[D+2]));
ok("on its own day: due, not late", mk({off:D}).late()===0);
ok("the day after: 1 day late", mk({off:D+1}).late()===1);
ok("two days after: 2 days late", mk({off:D+2}).late()===2);
ok("its next day: a fresh turn, not late", mk({off:D+3}).late()===0);
ok("…and that day the drop check (raw) still sees the missed turn: 3", mk({off:D+3}).late(true)===3);
ok("it wears the red late tag (rtWaitAsBefore) on a list row", mk({off:D+1}).run("rtWaitAsBefore(STEPS[0])")===true);
ok("its wait runs until its next day (rtWaitDays 6, cut by rtWaitCut)", mk({off:D+1}).run("rtWaitDays(STEPS[0])")===6&&mk({off:D+3}).run("rtWaitCut(STEPS[0],3)")===0);

console.log("2. Not late");
{ const sl={}; sl[base.key("week30",DAYS[D])]={done:true}; ok("done on its day", mk({off:D+1,sl}).late()===0&&mk({off:D+2,sl}).late(true)===0); }
{ const sl={}; sl[base.key("week30",DAYS[D+1])]={done:true}; ok("done the day after (late): off the list from then on", mk({off:D+1,sl}).late()===0&&mk({off:D+2,sl}).late()===0); }
{ const w={week30:{}}; w.week30[DAYS[D]]={0:true}; ok("Mom waved it that day", mk({off:D+1,waved:w}).late()===0); }
ok("it began after that day (from)", mk({off:D+1,st:{from:"2027-01-"+(11+D+1)}}).late()===0);
ok("an after-meal job", mk({off:D+1,st:{meal:"dinner"}}).late()===0);
ok("Every 1 days is a daily", mk({off:D+1,st:{cad:"1d"}}).late()===0);
ok("every 2 weeks: as before (never late)", mk({off:2,st:{cad:"2w"}}).late()===0&&mk({off:2,st:{cad:"2w"}}).late(true)===0);
ok("the plan's own row keeps the plan's count", mk({off:D+1,st:{house:"j1",hdLate:4}}).late()===4&&mk({off:D+1,st:{house:"j1"}}).late()===0);
{ // a week before ND_LATE_FROM (Mon Dec 7): the same miss says nothing and files nothing
  const m7=new Date(2026,11,7,12), b7=mk({mon:m7,off:0}), d7=[0,1,2].find(i=>b7.due(DAYS[i])), c=mk({mon:m7,off:d7+1});
  ok("a turn missed before "+c.run("ND_LATE_FROM")+" never counts", c.late()===0&&c.late(true)===0);
  c.run("_rtLogLateMiss('chores','k',0,'3d','Clean the lizard tank',10)"); ok("…and files nothing", c.files.length===0); }
ok("a day of the week that has not happened (no date known) → quiet", mk({off:D+1,undated:[DAYS[D]]}).late()===0);

console.log("3. Across the weekend into a new week");
{ // week of Jan 18; find a chore day late last week: last week's day x is due when (num(x)-7)%N===0
  const m=new Date(2027,0,18,12);
  const lastDue=(N,off)=>{ const c=mk({mon:m,off,st:{cad:N+"d"}}); return c.run("ndLastDue(STEPS[0])"); };
  let N=5, pick=null; for(N of [5,4,7,6,8,9,10,11,13]){ const L=lastDue(N,0); if(L&&L.prev&&L.n>=2&&!mk({mon:m,off:0,st:{cad:N+"d"}}).due("monday")){ pick=L; break; } }
  ok("on Monday a chore last due late last week is found there", !!pick&&pick.prev===true, pick);
  const st={cad:N+"d"};
  ok("not done since → "+pick.n+" days late", mk({mon:m,off:0,st}).late()===pick.n, mk({mon:m,off:0,st}).late());
  ok("last week not read yet → not late, and the read is asked for", (()=>{ const c=mk({mon:m,off:0,st,prev:null}); return c.late()===0&&c.loads>0; })());
  ok("no last week at all → not late", mk({mon:m,off:0,st,noPw:true}).late()===0);
  { const prev={}; prev["week29_"+pick.dn+"_k_cstep0"]={done:true}; ok("done last week on its day → not late", mk({mon:m,off:0,st,prev}).late()===0); }
  { const sl={}; sl["week30_sunday_k_cstep0"]={done:true}; ok("done on this week's Sunday → not late", mk({mon:m,off:0,st,sl}).late()===0); }
  { const w={week29:{}}; w.week29[pick.dn]={0:true}; ok("waved last week → not late", mk({mon:m,off:0,st,waved:w}).late()===0); }
}

{ // the first week of January: last week's days are in the old year, where cadDateNum's count starts over → never guessed
  const bad=[2,3,4,5,6,7,9].filter(N=>{ const L=mk({mon:new Date(2027,0,4,12),off:0,st:{cad:N+"d"}}).run("ndLastDue(STEPS[0])"); return L&&L.prev&&["friday","saturday"].indexOf(L.dn)<0; });
  ok("a week that starts the year only looks back to last week's January days (Fri Jan 1, Sat Jan 2)", bad.length===0, bad); }
console.log("4. A long gap: 6 days at most, then it drops and the miss is filed once under its day");
{ const m=new Date(2027,0,18,12); let c=null, L=null, off=0;
  for(const N of [10,9,11,12,13,8]){ for(off=0;off<6;off++){ c=mk({mon:m,off,st:{cad:N+"d"}}); L=c.run("ndLastDue(STEPS[0])"); if(L&&L.n===7) break; L=null; } if(L) break; }
  ok("a chore 7 days past its day is found", !!L, L);
  ok("off the list (0), the drop check still sees it (7)", c.late()===0&&c.late(true)===7);
  c.run("_rtLogLateMiss('chores','k',0,STEPS[0].cad,'Clean the lizard tank',10)");
  ok("one line, under the day it was missed, with the days since", c.files.length===1&&c.files[0][3]===L.dn&&c.files[0][7]===7&&(L.prev?c.files[0][6]==="week29":c.files[0][6]===undefined), c.files);
  const c6=mk({mon:m,off:off-1<0?0:off-1,st:c.STEPS[0]}); if(off>0) ok("the day before (6 days): still on the list", c6.late()===6);
}
{ const c=mk({off:D+3}); c.run("_rtLogLateMiss('chores','k',0,'3d','Clean the lizard tank',10)");
  ok("the Every 3 days chore, still undone on its next day: filed under "+DAYS[D]+", 3 days", c.files.length===1&&c.files[0][3]===DAYS[D]&&c.files[0][7]===3&&c.files[0][6]===undefined, c.files); }
{ const w={week30:{}}; w.week30[DAYS[D]]={0:true}; const c=mk({off:D+3,waved:w}); c.run("_rtLogLateMiss('chores','k',0,'3d','x',10)"); ok("a waved turn files nothing", c.files.length===0); }
{ const c=mk({off:2,st:{cad:"wk:0"}}); c.run("_rtLogLateMiss('chores','k',0,'wk:0','x',10)"); ok("a weekday chore's drop goes the old way (Monday, 2)", c.files.length===1&&c.files[0][3]==="monday"&&c.files[0][7]===2); }

console.log("5. Everything else answers as before");
{ const c=mk({off:1});
  ok("a cadence asked alone ({cad:'3d'}: the plan, the chore card) → not 'as before', Auto wait 1", c.run("rtWaitAsBefore({cad:'3d'})")===false&&c.run("rtWaitDays({cad:'3d'})")===1);
  ok("3 days a week: still the red tag", c.run("rtWaitAsBefore({label:'Shower',cad:'wk:0,2,4'})")===true);
  ok("weekly, twice a week, daily, every 2 weeks rows: unchanged", c.run("[rtWaitAsBefore({label:'a',cad:'wk:1'}),rtWaitAsBefore({label:'a',cad:'wk:1,4'}),rtWaitAsBefore({label:'a',cad:'daily'}),rtWaitAsBefore({label:'a',cad:'2w'}),rtWaitAsBefore({label:'a',cad:'1d'})].join()")==="false,false,false,false,false");
  ok("the wait table: weekly 2 · twice a week 1 · every 2 weeks 4", c.run("[rtWaitDays({label:'a',cad:'wk:1'}),rtWaitDays({label:'a',cad:'wk:1,4'}),rtWaitDays({label:'a',cad:'2w'})].join()")==="2,1,4");
  ok("a plan row: its own tag only", c.run("rtWaitAsBefore({house:'j',label:'a',cad:'3d'})")===false&&c.run("rtWaitAsBefore({house:'j',hdTag:1})")===true); }
{ // the chore's own Waits on its card (CARDWAIT) rules: a plain waiting row for that many days
  const o={st:{_hh:"j9"},jobs:{j9:{wait:1}}};
  ok("its own Waits = 1 day: no red tag, waits 1", mk(Object.assign({off:D+1},o)).run("rtWaitAsBefore(STEPS[0])")===false&&mk(Object.assign({off:D+1},o)).run("rtWaitDays(STEPS[0])")===1);
  ok("…on the list the day after, gone the day after that", mk(Object.assign({off:D+1},o)).late()===1&&mk(Object.assign({off:D+2},o)).late()===0&&mk(Object.assign({off:D+2},o)).late(true)===2); }

console.log("6. Days off in its wait take no star (rtDropAway knows its next day)");
{ const dIso=n=>"2027-01-"+(11+n), off=n=>({kidOverrides:{k:{[dIso(n)]:{school:false}}}});
  ok("😷 Kid Off the day after it was due → away", mk({off:D+3,cal:off(D+1)}).run("rtDropAway('k','chores',STEPS[0],'"+dIso(D)+"',3)")===true);
  ok("Kid Off on its next day (after the drop) → not away", mk({off:D+3,cal:off(D+3)}).run("rtDropAway('k','chores',STEPS[0],'"+dIso(D)+"',6)")===false);
  ok("no day off → not away", mk({off:D+3}).run("rtDropAway('k','chores',STEPS[0],'"+dIso(D)+"',3)")===false);
  ok("a weekday chore: its next weekday ends the wait, as before", mk({off:2,st:{cad:"wk:0,2,4"},cal:off(2)}).run("rtDropAway('k','chores',STEPS[0],'2027-01-11',4)")===false); }

console.log("7. The source");
ok("rtLateDays hands every other cadence to ndLateDays behind a typeof guard", /if\(!m\) return \(typeof ndLateDays==="function"\)\?ndLateDays\(slot,kid,i,st,raw\):0;/.test(fn("rtLateDays")));
ok("NDLATE writes nothing itself", !/\.set\(|\.update\(|\.remove\(|\.transaction\(|db\./.test(ND));
ok("no 🔀", ND.indexOf("\u{1F500}")<0);
{ const cp=require("child_process"); let mb=""; try{ mb=cp.execSync("git merge-base HEAD origin/main",{cwd:__dirname,encoding:"utf8",stdio:["ignore","pipe","ignore"]}).trim(); }catch(e){}
  const F=require(path.join(__dirname,"test_fixtures","nd_late_out.js")), O=F.out(src);
  ok("taken out again (test_fixtures/nd_late_out.js): no trace left", !/NDLATE|ndCarry|ndLateDays|ndLogMiss|ndLastDue|ndN\(|ND_LATE_FROM/.test(O));
  ok("the fixture joins the control chain by itself", typeof F.controlChain==="string"&&!!F.controlChain);
  if(mb){ let B=""; try{ B=cp.execSync("git show "+mb+":index.html",{cwd:__dirname,encoding:"utf8",maxBuffer:1<<28,stdio:["ignore","pipe","ignore"]}); }catch(e){}
    if(B&&B.indexOf("// NDLATE_START")<0) ok("taken out == the tree the branch grew from, byte for byte", O===B); } }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

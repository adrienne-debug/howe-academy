/*
 * 📅 BRKEVENTS — on a break day, Dad's ▸ Everyone today and Mom's Schedule ▸ Today show today's events even when nothing else is on
 * them (the ask 2026-12-26, after #1021).
 *
 * Proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js on the synthetic demo family, twice: this tree with
 * BRKEVENTS taken out (test_fixtures/brk_events_out.js) and as it is:
 *   B1 Friday of a break, Dad has nothing of his own: before, only "No school today"; after, the event with a time (once) and the
 *      one without. The same on Mom's Schedule ▸ Today for All and for one kid (another kid's event stays off it).
 *   B2 the same day, Dad has a chore: the timed event is still there once, and the untimed one now shows.
 *   B3 a break day with no events: identical to before. An event still waiting for Mom's yes shows nowhere.
 *   B4 a normal school day: every agenda identical to before.   Drawing writes nothing.
 * No kid or family names: the fixture is synthetic.   run: node test_break_events.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const OUT=require("./test_fixtures/brk_events_out.js"), INDEX=path.join(__dirname,"index.html"), SRC=fs.readFileSync(INDEX,"utf8");
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,700)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
const balanced=h=>count(h,"<div")===count(h,"</div>")&&count(h,"<span")===count(h,"</span>");

const was=OUT.out(SRC);
ok("in the control chain; taken out, no BRKEVENTS is left and taking it out again changes nothing",require("./test_fixtures/control_chain.js").files().indexOf("brk_events_out.js")>=0&&!/BRKEVENTS|brkEventsHTML/.test(was)&&OUT.out(was)===was);
const BASE=path.join(os.tmpdir(),"brk_events_base_"+process.pid+".html"); fs.writeFileSync(BASE,was);
process.on("exit",()=>{ try{ fs.unlinkSync(BASE); }catch(e){} });

// week 1 = Mon 2026-11-09 … Fri 11-13 (built); the break = Mon 11-16 … Fri 11-20
const ev=(date,title,extra)=>Object.assign({title:title,date:date,time:"2:00 PM",who:"family",emoji:"🎈"},extra||{});
const EVENTS={ wed:ev("2026-11-11","Outing midweek"), wed_any:ev("2026-11-11","Midweek treat",{time:""}), fri:ev("2026-11-20","Outing today"),
  fri_any:ev("2026-11-20","Big family meal",{time:""}), fri_b:ev("2026-11-20","Eye check",{time:"9:00 AM",who:"kid_b"}), fri_wait:ev("2026-11-20","Sleepover",{pending:true}) };
const CAL={holidays:{h1:{name:"Fall Break",start:"2026-11-16",end:"2026-11-20",pause:"school"}}};
async function world(base,chores){
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock), d=JSON.parse(JSON.stringify(FX.db));
  Object.assign(d.calendar,JSON.parse(JSON.stringify(CAL)),{events:JSON.parse(JSON.stringify(EVENTS))});
  if(chores) d.dadChores={c1:{label:"Take the bins out",cad:"daily",slot:"morning"}}; else delete d.dadChores;
  const db=S.makeDb(d,clock,sched), flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  let seed=12345; const M=Object.create(Math); M.random=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const A=S.bootDevice({name:base?"before":"after",dev:"dev_a",db,clock,sched,family:FX.family,indexPath:base?BASE:INDEX,globals:{Math:M}});
  A.momOn(); await flush(500); A.fn("dayRollCheck")(); await flush(90000);
  const W={A,db,R:e=>A.run(e)};
  W.roll=async iso=>{ clock.now=hm(iso,0,0)+30000; A.fn("dayRollCheck")(); await flush(90000); clock.now=hm(iso,10,0); await flush(2000); };
  // Dad's page with his column as given: "none" = nothing of his own today (whatever else the demo puts there), "" = as it is
  W.draw=none=>JSON.parse(W.R(`(function(){ var o={}, k0=kid, d0=day, s0=dadSchedItems, el=function(f){ var e={innerHTML:""}; f(e); return e.innerHTML; };
    try{ day=_todayDay; kid="all"; if(${!!none}) dadSchedItems=function(){ return []; };
      o.dadAll=el(renderDadAll); ["mom","all","kid_a","kid_b"].forEach(function(w){ o[w]=mpSchAgendaHTML(w,mdTodayName()); }); }
    finally{ dadSchedItems=s0; kid=k0; day=d0; } return JSON.stringify(o); })()`));
  return W;
}
(async function(){
  const O=await world(true), N=await world(false);
  console.log("B4 — a normal school day (Wednesday)");
  for(const W of [O,N]) await W.roll("2026-11-11");
  { const a=O.draw(), b=N.draw(); ok("every agenda identical to before, and not empty",Object.keys(b).every(k=>a[k]===b[k])&&b.dadAll.indexOf("Outing midweek")>0,Object.keys(b).filter(k=>a[k]!==b[k])); }
  console.log("B3 — a break day with no events (Monday)");
  for(const W of [O,N]) await W.roll("2026-11-16");
  { const a=O.draw(true), b=N.draw(true); ok("identical to before: the break line alone",Object.keys(b).every(k=>a[k]===b[k])&&b.dadAll.indexOf("No school today")>0,Object.keys(b).filter(k=>a[k]!==b[k])); }
  console.log("B1 — Friday of the break, Dad has nothing of his own");
  for(const W of [O,N]) await W.roll("2026-11-20");
  ok("(set-up) today is Friday 11-20, a break",[O,N].every(W=>W.R("_todayStr()")==="2026-11-20"&&W.R("schoolOffToday()")===true));
  const n0=N.db.log.length, a=O.draw(true), b=N.draw(true);
  ok("Dad's ▸ Everyone today before: the line and no event (the gap)",a.dadAll.indexOf("No school today")>0&&["Outing today","Big family meal"].every(t=>a.dadAll.indexOf(t)<0));
  ok("after: the line, the timed events and the untimed one, each once",b.dadAll.indexOf("No school today")>0&&["Outing today","Big family meal","Eye check"].every(t=>count(b.dadAll,t)===1),b.dadAll.slice(-900));
  ok("in time order: 9:00 before 2:00",b.dadAll.indexOf("Eye check")<b.dadAll.indexOf("Outing today"));
  ok("Mom's Schedule ▸ Today, All: the same",count(b.all,"Outing today")===1&&count(b.all,"Big family meal")===1&&a.all.indexOf("Outing today")<0);
  ok("…and Mom's own: each once",count(b.mom,"Outing today")===1&&count(b.mom,"Big family meal")===1,b.mom.slice(-600));
  ok("one kid: the family's events, never another kid's",count(b.kid_a,"Outing today")===1&&b.kid_a.indexOf("Eye check")<0&&count(b.kid_b,"Eye check")===1);
  ok("an event waiting for Mom's yes shows nowhere",Object.keys(b).every(k=>b[k].indexOf("Sleepover")<0));
  ok("the pages are well formed",Object.keys(b).every(k=>balanced(b[k])),Object.keys(b).filter(k=>!balanced(b[k])));
  console.log("B2 — the same day, Dad has a chore");
  const D=await world(true,true), E=await world(false,true);
  for(const W of [D,E]) for(const d of ["2026-11-13","2026-11-20"]) await W.roll(d);
  { const p=D.draw(), q=E.draw();
    ok("his chore and the timed event: there before, there once now",[p,q].every(x=>x.dadAll.indexOf("Take the bins out")>0&&count(x.dadAll,"Outing today")===1),q.dadAll.slice(-900));
    ok("the untimed event: missing before, there once now",p.dadAll.indexOf("Big family meal")<0&&count(q.dadAll,"Big family meal")===1); }
  ok("drawing writes nothing",N.db.log.length===n0,N.db.log.slice(n0).map(l=>l.path));
  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.error(e&&e.stack||e); console.log("\n"+pass+" passed, "+(fail+1)+" failed"); process.exit(1); });

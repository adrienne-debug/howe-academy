/*
 * 🏫 COOPLATE — a co-op they leave for after school has begun: school goes on before it and after it (2026-12-28). The WHOLE app runs on
 * the synthetic demo family, like test_mom_away.js (school 9:00–3:30, lunch 12:00–12:45; kid_b's timed co-op Thu 2026-11-12).
 *   1. a morning co-op, no co-op, one with no "Out from" → every card and every write as before   2. 1:00 to 2:30: the morning is used,
 *   nothing of that child's inside it, no card lost, the others unchanged by it   3. the readers: start, held time, family time, reviews,
 *   the time check   4. today   5. with "No Mom-required lessons" on and off   run: node test_coop_late.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
const toMin=s=>{ const m=/(\d+):(\d+)\s*([AP]M)/i.exec(s||""); if(!m) return null; return (+m[1]%12+(m[3].toUpperCase()==="PM"?12:0))*60+ +m[2]; };
const MON="2026-11-09", TUE="2026-11-10", WED="2026-11-11", THU="2026-11-12", FRI="2026-11-13", SAT="2026-11-14";
const KIDS=["kid_a","kid_b","kid_c","kid_d"];

// o = {events, db(d) → reshape the fixture}
async function world(o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const d=JSON.parse(JSON.stringify(FX.db)); if(o.events) d.calendar.events=JSON.parse(JSON.stringify(o.events)); if(o.db) o.db(d);
  const db=S.makeDb(d,clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  let seed=12345; const M=Object.create(Math); M.random=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };   // the same ids in every world
  const A=S.bootDevice({name:o.name||"A",dev:"dev_a",db,clock,sched,family:FX.family,indexPath:o.index||INDEX,verbose:!!process.env.MA_VERBOSE,globals:{Math:M}});
  A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);          // Sunday: week 1 builds itself
  A.run('globalThis.__toasts=[]; gwShowToast=function(m){ globalThis.__toasts.push(String(m)); }; globalThis.__alerts=[]; alert=function(m){ globalThis.__alerts.push(String(m)); };');
  const W={A,db,clock,flush,
    wk:()=>db.get("ha_active_wk")||A.get("WK"),
    board:()=>Object.values(db.get(W.wk()+"/tasks")||{}).filter(t=>t&&t.id),
    checked:()=>db.get(W.wk()+"/checked")||{},
    relayLog:()=>db.get(W.wk()+"/relayLog")||{},
    ev:id=>db.get("calendar/events/"+id),
    at:async(iso,h,m)=>{ clock.now=hm(iso,h,m); await flush(1000); }};
  W.roll=async iso=>{ clock.now=hm(iso,0,0)+30000; A.fn("dayRollCheck")(); await flush(90000); };
  // the real form: fill the fields, tap Add / Update
  W.form=(f)=>{ A.run('(function(f){ const s=(i,v)=>{ document.getElementById(i).value=v; }; s("cal-ev-title",f.title); s("cal-ev-date",f.date); s("cal-ev-time",f.time||""); s("cal-ev-who",f.who||"family"); s("cal-ev-emoji",f.emoji||"🎉"); s("cal-ev-end",f.end||""); document.getElementById("cal-ev-hold").checked=!!f.hold; calAddMode="event"; calEditId=f.id||null; calSaveEvent(); })('+JSON.stringify(f)+')'); };
  return W;
}
const stable=o=>JSON.stringify(o,(k,v)=>(v&&typeof v==="object"&&!Array.isArray(v))?Object.keys(v).sort().reduce((a,x)=>{ a[x]=v[x]; return a; },{}):v);
const live=t=>t&&t.id&&!String(t.id).endsWith("_c");
const boardFp=W=>stable(W.board().slice().sort((a,b)=>String(a.id).localeCompare(String(b.id))));
const dayFp=(W,days)=>stable(W.board().filter(t=>live(t)&&days.indexOf(t.day)>=0).map(t=>[t.id,t.who,t.subjectKey||"",t.day,t.time,t.dur||0,!!t._dayDrop,!!t._eowOverflow]).sort());
const shapeFp=(W,day)=>stable(W.board().filter(t=>live(t)&&t.day===day).map(t=>[t.who,t.subjectKey||"",t.time,t.dur||0,t.title||""]).sort());   // id-free: what the day looks like
const logFp=W=>stable(W.db.log.map(l=>[l.op,l.path,(l.keys||[]).slice().sort(),l.n]));
const onDay=(W,day,kid)=>W.board().filter(t=>live(t)&&t.day===day&&(!kid||t.who===kid)&&!t._eowOverflow&&!t._dayDrop&&toMin(t.time)!=null);
const inWin=(t,s,e)=>toMin(t.time)<e&&s<toMin(t.time)+(+t.dur||20);
// a fixed-time class and family time are set times of their own: a held block never moves them (they are not "open work")
const isSet=t=>t.subjectKey==="german_class"||!!t.famBlock;
const inBlk=(t,s,e)=>!isSet(t)&&inWin(t,s,e);
const subjSet=(W,day,kid)=>W.board().filter(t=>live(t)&&t.day===day&&t.who===kid).map(t=>t.subjectKey||t.title).sort().join(",");
const held=(o)=>Object.assign({title:"Museum trip",emoji:"🏛",who:"family",hold:true},o);

const DAYS5=["monday","tuesday","wednesday","thursday","friday"];
const needs=t=>t.mom==="required";
const hit=(W,day,s,e,kid)=>onDay(W,day,kid).filter(t=>needs(t)&&!isSet(t)&&inWin(t,s,e));
const own=(W,day,s,e)=>onDay(W,day).filter(t=>!needs(t)&&inWin(t,s,e));
const lost=W=>W.board().filter(t=>live(t)&&(t._dayDrop||t._eowOverflow)).length;
const ids=W=>W.board().filter(live).map(t=>t.who+"|"+(t.subjectKey||t.title)).sort().join(",");
const noStack=(W,day)=>KIDS.every(k=>{ const m=onDay(W,day,k).sort((a,b)=>toMin(a.time)-toMin(b.time)); return m.every((t,i)=>!i||toMin(m[i-1].time)+(+m[i-1].dur||20)<=toMin(t.time)); });
const momOnce=(W,day)=>{ const m=onDay(W,day).filter(t=>needs(t)&&!t.famBlock).sort((a,b)=>toMin(a.time)-toMin(b.time)); return m.every((t,i)=>!i||toMin(m[i-1].time)+(+m[i-1].dur||20)<=toMin(t.time)); };
const bookends=(W,day)=>KIDS.every(k=>{ const m=onDay(W,day,k).sort((x,y)=>toMin(x.time)-toMin(y.time)); return !m.length||(m[0].subjectKey==="morning_nb"&&m[m.length-1].subjectKey==="closing_nb"); });

const sit=(map,kids,more)=>d=>{ d.weekConfig=d.weekConfig||{}; d.weekConfig["1"]={weekNum:"1",babysitter:map,withSitter:kids||[]}; d.config=d.config||{}; d.config.rules=d.config.rules||{}; d.config.rules.withSitter=kids||[]; if(more) more(d); };
const H=(a,b)=>({start:a,end:b});
const other=(W,day,kids)=>KIDS.filter(k=>kids.indexOf(k)<0);

const CID=Object.keys(FX.db.calendar.coops)[0];
const co=(start,end,more)=>d=>{ const c=d.calendar.coops[CID]; if(start===undefined){ delete d.calendar.coops; } else { if(start===null) delete c.start; else c.start=start; c.end=end; Object.assign(c,more||{}); } };
(async function(){
  const before=require(path.join(__dirname,"test_fixtures","coop_late_out.js")).out(SRC);
  const tmp=path.join(require("os").tmpdir(),"coop_late_before_"+process.pid+".html"); fs.writeFileSync(tmp,before);
  const old=o=>world(Object.assign({index:tmp},o));
  ok("the COOPLATE block is marked once and comes out clean",SRC.split("// COOPLATE_START").length===2&&!/COOPLATE|coopLateWin/.test(before));
  ok("(the pretend co-op is on Thursday, kid_b's)",FX.db.calendar.coops[CID].mode==="timed"&&(FX.db.calendar.coops[CID].kids||[]).join()==="kid_b"&&(FX.db.calendar.coops[CID].dates||[]).indexOf(THU)>=0,FX.db.calendar.coops[CID]);

  console.log("exactly as before");
  for(const c of [["9:00 AM","1:00 PM"],["8:30 AM","12:00 PM"],["9:25 AM","2:00 PM"],["9:45 AM","2:00 PM"],["10:25 AM","2:00 PM"],[null,"1:00 PM"],[undefined]]){
    const A=await old({name:"o",db:co(c[0],c[1])}), B=await world({name:"n",db:co(c[0],c[1])});
    ok((c[0]===undefined?"no co-op":(c[0]||"no time out")+" to "+c[1])+": every card and every write",boardFp(A)===boardFp(B)&&logFp(A)===logFp(B)); }

  console.log("out from 1:00, back by 2:30 (Mom's lessons allowed)");
  const T=co("1:00 PM","2:30 PM",{noMomBase:false}), O=await old({name:"old",db:T}), G=await world({name:"new",db:T});
  const d=(W,k)=>onDay(W,"thursday",k).map(t=>t.time+(needs(t)?"*":"")+" "+(t.subjectKey||t.title)).join(", ");
  const work=(W,k)=>onDay(W,"thursday",k).filter(t=>!isSet(t));
  ok("before: that child's school began at 2:30",work(O,"kid_b").every(t=>toMin(t.time)>=870),d(O,"kid_b"));
  ok("now it begins at 9:00 with everyone",onDay(G,"thursday","kid_b").some(t=>t.time==="9:00 AM"),d(G,"kid_b"));
  ok("nothing of that child's is inside the co-op",onDay(G,"thursday","kid_b").filter(t=>inBlk(t,780,870)).length===0,d(G,"kid_b"));
  ok("the day holds everything it held, and more fits",ids(G)===ids(O)||onDay(G,"thursday","kid_b").length>=onDay(O,"thursday","kid_b").length,[d(O,"kid_b"),d(G,"kid_b")]);
  ok("no card waits in the box, nothing stacks, Mom has one child at a time, the notebooks open and close the day",lost(G)===0&&noStack(G,"thursday")&&momOnce(G,"thursday")&&bookends(G,"thursday"),d(G,"kid_b"));
  ok("the day ends by 3:30",onDay(G,"thursday").every(t=>toMin(t.time)+(+t.dur||20)<=930));
  ok("the other children are not held by it",onDay(G,"thursday").filter(t=>t.who!=="kid_b").length===onDay(O,"thursday").filter(t=>t.who!=="kid_b").length);

  console.log("a long morning before it: a full day");
  const L=co("12:45 PM","3:00 PM",{noMomBase:false}), G2=await world({name:"long",db:x=>{ L(x); const s=x.curriculum.subjects.kid_b; Object.keys(s).forEach(k=>{ if((+s[k].minutes||20)>=20) s[k].minutes=45; }); }});
  ok("nothing of that child's is inside it, even on a heavy day",onDay(G2,"thursday","kid_b").filter(t=>inBlk(t,765,900)).length===0,d(G2,"kid_b")); ok("…and nothing stacks",noStack(G2,"thursday"));

  console.log("the readers");
  const E=(W,e)=>JSON.parse(W.A.run("JSON.stringify("+e+")")||"null");
  ok("start: it no longer says they start at 2:30; the time is held instead, for that child, that date",stable(E(G,"[coopTimedEndMin('kid_b','"+THU+"'),evHoldFor('kid_b','"+THU+"'),evHoldFor('kid_a','"+THU+"'),evHoldFor('kid_b','"+FRI+"')]"))===stable([0,[[780,870]],[],[]]));
  ok("family time: there at 9:00, out at 1:30, back at 2:30",E(G,"[famKidIn('kid_b','"+THU+"',540),famKidIn('kid_b','"+THU+"',810),famKidIn('kid_b','"+THU+"',870)]").join()==="true,false,true");
  ok("reviews still leave a co-op day alone",E(G,"rvKidOff('kid_b','thursday')")===true&&E(G,"rvKidOff('kid_a','thursday')")===false);
  const td=E(G,"tocDay('kid_b','"+THU+"')"), tn=E(G,"tocDay('kid_a','"+THU+"')"); ok("the time check counts the whole day, less the minutes out",td.st===540&&td.en===930&&td.fam-tn.fam>=0&&td.fam>=90,[td,tn]);
  const M=await world({name:"morn"}); ok("a morning co-op: the start is when they are back, nothing held",stable(E(M,"[coopTimedEndMin('kid_b','"+THU+"'),evHoldFor('kid_b','"+THU+"')]"))===stable([780,[]]));

  console.log("No Mom-required lessons on these days");
  const NM=await world({name:"nomom",db:co("1:00 PM","2:30 PM",{noMomBase:true})});
  ok("ticked: the lessons that need Mom skip that day, as the box says",work(NM,"kid_b").filter(needs).length===0,d(NM,"kid_b")); ok("…the rest of the morning is still used",onDay(NM,"thursday","kid_b").some(t=>toMin(t.time)<600));

  console.log("today");
  await G.roll(THU); await G.at(THU,9,1); G.A.run('mlReady=function(){ return true; }');
  const lay=W=>JSON.parse(W.A.run('JSON.stringify(mlQueueLay((weekData.tasks||[]).filter(function(t){ return t.day==="thursday"; })).filter(function(t){ return t.who==="kid_b"&&!String(t.id).endsWith("_c"); }).map(function(t){ return {who:t.who,time:t.time,dur:t.dur,mom:t.mom,subjectKey:t.subjectKey,famBlock:t.famBlock||""}; }))'));
  const L1=lay(G); ok("at 9:01 the child's cards start now",L1.some(t=>toMin(t.time)<=550),L1.map(t=>t.time)); ok("…and step over the co-op",L1.filter(t=>inBlk(t,780,870)).length===0,L1.map(t=>t.time));
  await G.at(THU,13,10); ok("at 1:10 that child can't take Mom's turn",E(G,"_mlOnTimedCoop('kid_b')")===true&&E(G,"_mlOnTimedCoop('kid_a')")===false); const L2=lay(G); ok("what is left lays after 2:30",L2.filter(t=>inBlk(t,790,870)).length===0,L2.map(t=>t.time));

  fs.unlinkSync(tmp);
  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.log("FAIL threw "+(e&&e.stack||e)); process.exit(1); });

/*
 * 🧑 SITLATE — a sitter who comes after school has begun: school goes on before her hours and after them (2026-12-28). The WHOLE app
 * runs on the synthetic demo family, like test_mom_away.js (school 9:00–3:30, lunch 12:00–12:45, week 1 = Mon 2026-11-09).
 *   1. a sitter there when school starts → the week and every write identical to the app before   2. an afternoon sitter: the morning is
 *   used, nothing that needs Mom and no child "with the sitter" inside her hours, no card lost   3. the board's readers (re-pack, guard,
 *   today)   4. a week built with other sitter hours than the board's never reads the board's   5. the blockout re-lay
 *   run: node test_sitter_late.js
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

(async function(){
  const NEWER=require(path.join(__dirname,"test_fixtures","control_chain.js"));
  const before=require(path.join(__dirname,"test_fixtures","sitter_late_out.js")).out(SRC);
  const tmp=path.join(require("os").tmpdir(),"sitter_late_before_"+process.pid+".html"); fs.writeFileSync(tmp,before);
  const old=o=>world(Object.assign({index:tmp},o));
  ok("the SITLATE block is marked once and comes out clean",SRC.split("// SITLATE_START").length===2&&!/SITLATE|sitBack|sitLate|_sitGen/.test(before));

  console.log("a sitter who is there when school starts: exactly as before");
  for(const c of [[H("9:00 AM","1:00 PM"),["kid_c","kid_d"]],[H("8:30 AM","12:00 PM"),[]],[H("9:20 AM","2:00 PM"),["kid_a"]]]){
    const A=await old({name:"o",db:sit({monday:c[0]},c[1])}), B=await world({name:"n",db:sit({monday:c[0]},c[1])});
    ok(c[0].start+" to "+c[0].end+": every card and every write",boardFp(A)===boardFp(B)&&logFp(A)===logFp(B)); }
  const N0=await old({name:"o0"}), N1=await world({name:"n0"}); ok("no sitter at all: every card and every write",boardFp(N0)===boardFp(N1)&&logFp(N0)===logFp(N1));

  console.log("a sitter from 10:00 to 1:00, one child with her");
  const m={monday:H("10:00 AM","1:00 PM")}, wk=["kid_c"];
  const O=await old({name:"old",db:sit(m,wk)}), G=await world({name:"new",db:sit(m,wk)});
  const day=W=>KIDS.map(k=>k+": "+onDay(W,"monday",k).map(t=>t.time+(needs(t)?"*":"")+" "+t.subjectKey).join(", "));
  ok("before: Mom had nobody all morning, and the child with the sitter started when she was back",onDay(O,"monday").filter(t=>needs(t)&&toMin(t.time)<780).length===0&&onDay(O,"monday","kid_c").every(t=>toMin(t.time)>=780),day(O));
  ok("now: Mom teaches before the sitter comes",onDay(G,"monday").some(t=>needs(t)&&toMin(t.time)<600),day(G));
  ok("the child with the sitter starts at 9:00 like the others",onDay(G,"monday","kid_c").some(t=>t.time==="9:00 AM"),day(G));
  ok("…and does no school inside her hours",onDay(G,"monday","kid_c").filter(t=>inBlk(t,600,780)).length===0,day(G));
  ok("nothing that needs Mom is inside them, for anyone",hit(G,"monday",600,780).length===0,day(G));
  ok("the other children's own work is",onDay(G,"monday").filter(t=>t.who!=="kid_c"&&!needs(t)&&inWin(t,600,780)).length>=1,day(G));
  ok("no card is lost, nothing stacks, the notebooks open and close the day",ids(G)===ids(O)&&lost(G)===0&&noStack(G,"monday")&&momOnce(G,"monday")&&bookends(G,"monday"),day(G));
  ok("the other days are exactly as they were",DAYS5.slice(1).every(d=>shapeFp(G,d)===shapeFp(O,d)));
  ok("the day ends no later than before",Math.max.apply(null,onDay(G,"monday").map(t=>toMin(t.time)+(+t.dur||20)))<=Math.max.apply(null,onDay(O,"monday").map(t=>toMin(t.time)+(+t.dur||20))));
  ok("nothing new is written: the week carries the same sitter node",stable(G.db.get(G.wk()+"/babysitter"))===stable(O.db.get(O.wk()+"/babysitter")));

  console.log("the week on the board");
  const E=(W,e)=>JSON.parse(W.A.run("JSON.stringify("+e+")")||"null");
  ok("her hours hold the child who is with her, and Mom, that day only",stable(E(G,"[evHoldFor('kid_c','"+MON+"'),evHoldFor('kid_a','"+MON+"'),momAwayWins('"+MON+"'),evHoldFor('kid_c','"+TUE+"'),momAwayWins('"+TUE+"'),momAwayWins('2026-11-16')]"))===stable([[[600,780]],[],[[600,780]],[],[],[]]));
  ok("the readers that ask when Mom is back get 0 that day, and what they gave on a morning-sitter day",E(G,"[sitBack('monday',780),sitBack('tuesday',780)]").join()==="0,780");
  await G.roll(MON); await G.at(MON,10,30); G.A.run('mlReady=function(){ return true; }');
  const n=E(G,"mlNow()"); ok("at 10:30 nobody is up with Mom, and it says when she is back",n&&n.kid===null&&/1:00 PM/.test(n.why),n);
  const g=E(G,"(function(){ const T=weekData.tasks.filter(function(t){ return t.day==='wednesday'; }).length; return T; })()"); ok("(the week is on the board)",g>5,g);

  console.log("a week being built reads its own hours, never the board's");
  const X=E(G,"(function(){ const r=[]; _sitGen={map:{},kids:['kid_c']}; r.push(sitLateOn('"+MON+"')); _sitGen={map:{monday:'2:00 PM'},kids:[]}; r.push(sitLateOn('"+MON+"')); _sitGen=null; r.push(sitLateOn('"+MON+"').w); return r; })()");
  ok("no sitter in the week being built → none; an old-style end time (from 10:00) → its own hours; done → the board's again",X[0]===null&&X[1]&&X[1].w.join()==="600,840"&&X[2].join()==="600,780",X);
  ok("the flag is never left on",E(G,"_sitGen")===null);

  console.log("a small gap is not a window"); const S1=E(G,"[sitLate(540,569,700),sitLate(540,570,700),sitLate(540,600,600),sitLate(540,null,700)]"); ok("29 minutes no, 30 yes, no length no, unread no",S1[0]===null&&S1[1].join()==="570,700"&&S1[2]===null&&S1[3]===null,S1);

  fs.unlinkSync(tmp);
  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.log("FAIL threw "+(e&&e.stack||e)); process.exit(1); });

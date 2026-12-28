/*
 * 👩 MOMAWAY — the hours Mom can't teach: the children keep working, only what needs her waits (2026-12-28). The WHOLE app runs
 * in the sandbox of test_demo_week.js on the synthetic demo family, like test_event_time_hold.js (school 9:00–3:30, lunch
 * 12:00–12:45, week 1 = Mon 2026-11-09). What is proved:
 *   0. the rule in the small   1. nothing set, or no day tapped → the week and every write are identical
 *   2. a week built around her hours: nothing that needs her inside them, the children's own cards are, no card is lost
 *   3. the same with saved Workflow Orders (the other packer)   4. one day only, from the calendar; a held event without the tick
 *      stops everyone, exactly as before   5. set in the middle of a week: the one re-lay door, one leaf written, Undo; dry run
 *      writes nothing   6. today: who is with Mom, the live lay   7. a card that needs her for a part only
 *   run: node test_mom_away.js    (MA_VERBOSE=1 echoes the app's console)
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
  const A=S.bootDevice({name:o.name||"A",dev:"dev_a",db,clock,sched,family:FX.family,indexPath:INDEX,verbose:!!process.env.MA_VERBOSE,globals:{Math:M}});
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
const away=(rows,more)=>d=>{ d.config=d.config||{}; const r=d.config.rules=d.config.rules||{}; r.schoolDay=r.schoolDay||{}; r.schoolDay.away=rows; if(more) more(d); };
const one=(days,a,b)=>({a1:{who:["mom"],days:days,start:a,end:b,label:"Work"}});
const needs=t=>t.mom==="required";
const hit=(W,day,s,e,kid)=>onDay(W,day,kid).filter(t=>needs(t)&&!isSet(t)&&inWin(t,s,e));
const own=(W,day,s,e)=>onDay(W,day).filter(t=>!needs(t)&&inWin(t,s,e));
const lost=W=>W.board().filter(t=>live(t)&&(t._dayDrop||t._eowOverflow)).length;
const ids=W=>W.board().filter(live).map(t=>t.who+"|"+(t.subjectKey||t.title)).sort().join(",");
const noStack=(W,day)=>KIDS.every(k=>{ const m=onDay(W,day,k).sort((a,b)=>toMin(a.time)-toMin(b.time)); return m.every((t,i)=>!i||toMin(m[i-1].time)+(+m[i-1].dur||20)<=toMin(t.time)); });
const momOnce=(W,day)=>{ const m=onDay(W,day).filter(t=>needs(t)&&!t.famBlock).sort((a,b)=>toMin(a.time)-toMin(b.time)); return m.every((t,i)=>!i||toMin(m[i-1].time)+(+m[i-1].dur||20)<=toMin(t.time)); };
const bookends=(W,day)=>KIDS.every(k=>{ const m=onDay(W,day,k).sort((x,y)=>toMin(x.time)-toMin(y.time)); return !m.length||(m[0].subjectKey==="morning_nb"&&m[m.length-1].subjectKey==="closing_nb"); });

(async function(){
  console.log("the rule");
  const P=await world({name:"plain"});
  const R=(W,e)=>JSON.parse(W.A.run("JSON.stringify("+e+")")||"null");
  ok("the MOMAWAY block is marked once",SRC.split("// MOMAWAY_START").length===2&&SRC.split("// MOMAWAY_END").length===2);
  ok("nothing set → no hours on any day, and a packer's ctx comes back as the very same object",R(P,"momAwayWins('"+MON+"')").length===0&&P.A.run("(function(){ const c={start:1}; return momAwayCtx(c,'"+MON+"')===c; })()")===true);
  const T=(rows,iso)=>P.A.run("(function(){ const o=rulesData; rulesData=Object.assign({},o,{schoolDay:Object.assign({},(o||{}).schoolDay,{away:"+JSON.stringify(rows)+"})}); try{ return JSON.stringify(momAwayWins('"+iso+"')); }finally{ rulesData=o; } })()");
  ok("only the days she tapped",T(one(["monday"],"1:00 PM","5:00 PM"),MON)==="[[780,1020]]"&&T(one(["monday"],"1:00 PM","5:00 PM"),TUE)==="[]");
  ok("two times that touch are one",T({a:{who:["mom"],days:["monday"],start:"9:00 AM",end:"11:00 AM"},b:{who:{0:"mom"},days:{0:"monday"},start:"11:00 AM",end:"1:00 PM"}},MON)==="[[540,780]]");
  ok("an end before the start, no time, an unreadable one, no days → nothing",[["5:00 PM","1:00 PM"],["1:00 PM",""],["","5:00 PM"],["soon","later"]].every(x=>T(one(["monday"],x[0],x[1]),MON)==="[]")&&T(one([],"1:00 PM","5:00 PM"),MON)==="[]");
  ok("the children keep going only on a held event for Mom or Dad that says so",R(P,"[{who:'mom',kids:'go'},{who:'dad',kids:'go'},{who:'family',kids:'go'},{who:'kid_a',kids:'go'},{who:'mom'},{who:'mom',kids:true}].map(maKidsGo)").join()==="true,true,false,false,false,false");

  console.log("nothing set: the built week and every write are identical");
  const O=await world({name:"off",db:away(one([],"1:00 PM","5:00 PM"))});
  ok("the week built",P.board().length>20);
  ok("a time with no day tapped changes no card",boardFp(P)===boardFp(O)); ok("…and no write",logFp(P)===logFp(O));
  const WD=await world({name:"sat",db:away(one(["saturday"],"9:00 AM","11:00 AM"))});
  ok("a Saturday job changes no school day",DAYS5.every(d=>shapeFp(WD,d)===shapeFp(P,d)));

  console.log("Mom works 9:00 to 11:00 on Monday");
  const G=await world({name:"gen",db:away(one(["monday"],"9:00 AM","11:00 AM"))});
  ok("without it, cards that need her do sit there (so the test means something)",hit(P,"monday",540,660).length>=3);
  ok("with it: nothing that needs her is inside her hours",hit(G,"monday",540,660).length===0,hit(G,"monday",540,660).map(t=>t.who+t.time));
  ok("the children's own cards are",own(G,"monday",540,660).length>=6,own(G,"monday",540,660).length);
  ok("every child still starts at 9:00",KIDS.every(k=>!onDay(P,"monday",k).length||onDay(G,"monday",k).some(t=>t.time==="9:00 AM")));
  ok("no card is lost, and none waits in the box",ids(G)===ids(P)&&lost(G)===0);
  ok("Mom has one child at a time, no child's cards stack, notebooks open and close the day, all done by 3:30",momOnce(G,"monday")&&noStack(G,"monday")&&bookends(G,"monday")&&onDay(G,"monday").every(t=>toMin(t.time)+(+t.dur||20)<=930));
  ok("the other days are exactly as they were",DAYS5.slice(1).every(d=>shapeFp(G,d)===shapeFp(P,d)),DAYS5.slice(1).filter(d=>shapeFp(G,d)!==shapeFp(P,d)));
  const Hd=await world({name:"hold",events:{e:held({who:"mom",date:MON,time:"9:00 AM",mins:120})}});
  const last=W=>Math.max.apply(null,onDay(W,"monday").map(t=>toMin(t.time)+(+t.dur||20)));
  ok("a held event for Mom still stops everyone, as before",onDay(Hd,"monday").filter(t=>inBlk(t,540,660)).length===0);
  ok("so the day with her job ends no later than that one",last(G)<=last(Hd),[last(G),last(Hd)]);

  console.log("every day 10:00 to 1:00");
  const E=await world({name:"every",db:away(one(DAYS5,"10:00 AM","1:00 PM"))});
  ok("nothing that needs her is inside her hours, any day",DAYS5.every(d=>hit(E,d,600,780).length===0),DAYS5.map(d=>hit(E,d,600,780).length));
  ok("nothing stacks, any day",DAYS5.every(d=>noStack(E,d)&&momOnce(E,d))); ok("no card is lost",ids(E)===ids(P)&&lost(E)===0,lost(E));

  console.log("someone who teaches only while she is out: Mom works 10:00 to 3:30, a helper comes then");
  const HP=(c)=>d=>{ d.settings=d.settings||{}; d.settings.pages=Object.assign({},d.settings.pages,{helpers:true}); const help={}; KIDS.forEach(k=>{ const S=((d.curriculum||{}).subjects||{})[k]||{}; help[k]={}; Object.keys(S).forEach(x=>{ if(S[x].mom==="required") help[k][x]=true; }); }); const days={}; DAYS5.forEach(x=>days[x]={start:"10:00 AM",end:"3:30 PM"}); d.config.helpers={h1:Object.assign({name:"Helper",icon:"🙋",pick:false,createdAt:1,days:days,help:help},c?{cover:true}:{})}; };
  const N0=await world({name:"no-one",db:away(one(DAYS5,"10:00 AM","3:30 PM"))}), N1=await world({name:"cover",db:away(one(DAYS5,"10:00 AM","3:30 PM"),HP(true))});
  const cnt=W=>DAYS5.reduce((a,x)=>a+onDay(W,x).length,0), pm=(W)=>DAYS5.reduce((a,x)=>a+hit(W,x,600,930).length,0), am=W=>DAYS5.reduce((a,x)=>a+onDay(W,x).filter(t=>needs(t)&&!isSet(t)&&toMin(t.time)<600).length,0);
  ok("nobody comes: no lesson that needs her in those hours",pm(N0)===0); ok("a helper: some are there now, and no fewer lessons fit in all",pm(N1)>0&&cnt(N1)>=cnt(N0),[pm(N1),cnt(N0),cnt(N1)]);
  ok("Mom still does what she can before she goes",am(N1)>=am(N0)-1,[am(N0),am(N1)]); ok("the helper has one child at a time, nothing stacks",DAYS5.every(x=>momOnce(N1,x)&&noStack(N1,x)));

  { const LQ=()=>JSON.parse(N1.A.run('JSON.stringify(mlQueueLay((weekData.tasks||[]).filter(function(t){ return t.day==="monday"; })).map(function(t){ return {id:t.id,who:t.who,time:t.time,dur:t.dur,mom:t.mom,sk:t.subjectKey,fam:t.famBlock||"",off:!!t._offDay}; }))')), there=L=>L.filter(t=>needs(t)&&!t.fam&&t.sk!=="german_class"&&inWin(t,600,930));
    await N1.roll(MON); await N1.at(MON,8,50); const early=there(LQ()).length; ok("that morning, before the helper comes, those lessons stay on the helper's hours",early>0&&early>=hit(N1,"monday",600,930).length-1,[early,hit(N1,"monday",600,930).length]);
    await N1.at(MON,10,45); ok("the helper never came: they wait for Mom",there(LQ()).length===0,there(LQ()).map(t=>[t.who,t.sk,t.time])); }

  console.log("a child who is busy every week: speech, Tuesday 9:30 to 11:00");
  const SP=await world({name:"speech",db:away({a1:{who:["kid_c"],days:["tuesday"],start:"9:30 AM",end:"11:00 AM",label:"Speech"}})});
  const kc=(W,k)=>onDay(W,"tuesday",k).filter(t=>inBlk(t,570,660));
  ok("that child has no school then",kc(SP,"kid_c").length===0,kc(SP,"kid_c").map(t=>t.time)); ok("(there was some before)",kc(P,"kid_c").length>0);
  ok("the others and Mom go on",KIDS.some(k=>k!=="kid_c"&&kc(SP,k).length>0)&&R(SP,"momAwayWins('"+TUE+"')").length===0);
  ok("no card is lost, nothing stacks, the other days are the same",ids(SP)===ids(P)&&lost(SP)===0&&noStack(SP,"tuesday")&&["monday","wednesday","thursday","friday"].every(d=>shapeFp(SP,d)===shapeFp(P,d)));

  const FT=(W,day)=>W.board().filter(t=>live(t)&&t.day===day&&t.famBlock).map(t=>t.who).sort(), fams=d=>{ d.config.rules.familyBlocks=Object.assign({},d.config.rules.familyBlocks,{fb1:{name:"Morning time",kids:KIDS,days:["Mon","Tue","Wed","Thu","Fri"],at:"auto",items:[{key:"i1",name:"Morning time",minutes:30}]}}); };
  const Q0=await world({name:"fam0",db:away({},fams)}), Q1=await world({name:"fam1",db:away({a1:{who:["kid_d"],days:["tuesday"],start:"9:00 AM",end:"3:30 PM",label:"Preschool"},a2:{who:["kid_d"],days:["thursday"],start:"9:00 AM",end:"9:30 AM",label:"Starts later"}},fams)});
  ok("(family time is on every child's Tuesday)",FT(Q0,"tuesday").length===4,FT(Q0,"tuesday"));
  ok("a child away all day: the others still have family time",FT(Q1,"tuesday").join()==="kid_a,kid_b,kid_c",FT(Q1,"tuesday"));
  ok("a child who starts half an hour later: family time waits for them",FT(Q1,"thursday").length===4&&Q1.board().filter(t=>t.day==="thursday"&&t.famBlock).every(t=>toMin(t.time)>=570),FT(Q1,"thursday"));

  console.log("children with a saved Workflow Order (the other packer)");
  const wf=d=>{ const r=d.config=d.config||{}; r.rules=r.rules||{}; r.rules.workflow={}; KIDS.forEach(k=>{ r.rules.workflow[k]={normal:[{tier:"required"},{tier:"independent"},{tier:"maybe"},{tier:"computer"}]}; }); };
  const F0=await world({name:"wf0",db:wf}), F1=await world({name:"wf1",db:away(one(["monday"],"9:30 AM","11:30 AM"),wf)});
  ok("without it Mom cards sit there",hit(F0,"monday",570,690).length>=2);
  ok("nothing that needs her is inside her hours",hit(F1,"monday",570,690).length===0,hit(F1,"monday",570,690).map(t=>t.who+t.time));
  ok("the children's own cards go on while she is out: each one is done before she is back",own(F1,"monday",570,690).length>=2&&onDay(F1,"monday").filter(t=>!needs(t)&&!isSet(t)&&t.subjectKey!=="closing_nb").every(t=>toMin(t.time)+(+t.dur||20)<=690));
  ok("no card is lost, nothing stacks, the notebooks open and close the day",ids(F1)===ids(F0)&&lost(F1)===0&&noStack(F1,"monday")&&momOnce(F1,"monday")&&bookends(F1,"monday"));
  ok("the other days are exactly as they were",DAYS5.slice(1).every(d=>shapeFp(F1,d)===shapeFp(F0,d)));

  console.log("one day only, from the calendar");
  const C=await world({name:"cal",events:{e:held({title:"Shift",who:"mom",date:MON,time:"9:00 AM",mins:120,kids:"go"})}});
  ok("a held event for Mom that says the children keep working lays the same day as the weekly time",shapeFp(C,"monday")===shapeFp(G,"monday"));
  const Dd=await world({name:"dad",events:{e:held({title:"Shift",who:"dad",date:MON,time:"9:00 AM",mins:120,kids:"go"})}});
  ok("Dad's changes nothing",DAYS5.every(d=>shapeFp(Dd,d)===shapeFp(P,d)));
  const X=await world({name:"form"});
  X.A.run('(function(){ const f=document.getElementById; const s=(i,v)=>{ document.getElementById(i).value=v; }; s("cal-ev-title","Shift"); s("cal-ev-date","'+WED+'"); s("cal-ev-time","10:00 AM"); s("cal-ev-end","12:00 PM"); s("cal-ev-who","mom"); s("cal-ev-emoji","💼"); document.getElementById("cal-ev-hold").checked=true; document.getElementById("cal-ev-go").checked=true; calAddMode="event"; calEditId=null; calSaveEvent(); })()'); await X.flush(60000);
  const xe=Object.values(X.db.get("calendar/events")||{}).find(e=>e.title==="Shift");
  ok("the form writes it on the event",!!xe&&xe.hold===true&&xe.kids==="go"&&xe.mins===120,xe);
  ok("…and the week on the board re-lays: nothing that needs her from 10 to 12, the children's work is",hit(X,"wednesday",600,720).length===0&&own(X,"wednesday",600,720).length>=2);
  ok("the box is in the form, hidden until it is for Mom or Dad",/id="cal-ev-go-row" style="display:none"/.test(X.A.run('evHoldFormRow(null)'))&&/id="cal-ev-go-row" style=""/.test(X.A.run('evHoldFormRow({who:"mom"})')));

  console.log("set in the middle of the week");
  const M=await world({name:"mid"}); await M.at(MON,16,30); const before=shapeFp(M,"wednesday"), b0=boardFp(M), n0=M.db.log.length;
  M.A.run('momAwaySet("a1",{who:["mom"],days:["wednesday"],start:"9:00 AM",end:"11:00 AM",label:"Work"})'); await M.flush(60000);
  const wr=M.db.log.slice(n0).filter(l=>/config\/rules/.test(l.path)).map(l=>l.path);
  ok("one leaf is written, never the whole rules node",wr.length===1&&wr[0]==="config/rules/schoolDay/away/a1",wr);
  ok("nothing that needs her is left in her hours, nothing is lost or stacked",hit(M,"wednesday",540,660).length===0&&lost(M)===0&&noStack(M,"wednesday")&&momOnce(M,"wednesday"),hit(M,"wednesday",540,660).map(t=>t.who+t.time+t.subjectKey));
  ok("the children still have work in them",own(M,"wednesday",540,660).length>=3,own(M,"wednesday",540,660).length);
  const lg=M.relayLog(), lks=Object.keys(lg).filter(k=>lg[k].why==="settings"), lk=lks[0]; ok("one line in the log, with her words",lks.length===1&&/Work/.test(JSON.stringify(lg[lk])),lg);
  M.A.fn("relayUndo")(lk); await M.flush(60000);
  ok("Undo: the cards are back and the time is gone",shapeFp(M,"wednesday")===before&&M.db.get("config/rules/schoolDay/away/a1")==null,M.db.get("config/rules/schoolDay/momAway"));
  const n1=M.db.log.length; M.A.run('__dr=_dryRun; _dryRun=function(){ return true; }; momAwaySet("a2",{who:["mom"],days:[],start:"9:00 AM",end:"11:00 AM",label:"x"}); _dryRun=__dr;');
  ok("a dry run writes nothing",M.db.log.slice(n1).filter(l=>/schoolDay.away/.test(l.path)).length===0);
  M.A.run('__mh=momHere; momHere=function(){ return false; }'); const n2=M.db.log.length;
  ok("only in Mom's view",M.A.run('momAwaySet("a3",{who:["mom"],days:["monday"],start:"9:00 AM",end:"11:00 AM"})')===false&&M.db.log.length===n2&&M.A.run('momAwayCardHTML()')===""); M.A.run('momHere=__mh');
  M.A.run('momAwayAdd()'); await M.flush(3000); let html=M.A.run('momAwayCardHTML()');
  ok("the settings: a new time asks for the days and changes nothing until one is tapped",/Tap the days/.test(html)&&hit(M,"thursday",780,1020).length===hit(P,"thursday",780,1020).length);

  console.log("today");
  const L=await world({name:"live",db:away(one(["monday"],"10:00 AM","12:00 PM"))}); await L.roll(MON);
  await L.at(MON,9,1); const nowK=W=>JSON.parse(W.A.run('JSON.stringify(mlNow())'));
  L.A.run('ROSTER.forEach(function(k){ mlReady=function(){ return true; }; })');
  const n9=nowK(L); await L.at(MON,10,15); const n10=nowK(L); await L.at(MON,12,50); const n12=nowK(L);
  ok("at 9:01 a child is up with Mom",!!(n9&&n9.kid),n9); ok("at 10:15 nobody is, and it says when she is back",!!n10&&n10.kid===null&&n10.away===true&&/12:00 PM/.test(n10.why),n10); ok("at 12:50 a child is again",!!(n12&&n12.kid),n12);
  await L.at(MON,10,15);
  const lay=JSON.parse(L.A.run('JSON.stringify(mlQueueLay((weekData.tasks||[]).filter(function(t){ return t.day==="monday"; })).map(function(t){ return {who:t.who,time:t.time,dur:t.dur,mom:t.mom,sk:t.subjectKey,id:t.id,off:!!t._offDay,fam:t.famBlock||""}; }))'));
  const lh=lay.filter(t=>t.mom==="required"&&!t.fam&&toMin(t.time)<720&&toMin(t.time)+t.dur>615);
  ok("the live day at 10:15 lays nothing that needs her before noon",lh.length===0,lh); ok("…and the children's own cards go on",lay.filter(t=>t.mom!=="required"&&toMin(t.time)<720&&toMin(t.time)+t.dur>615).length>=2);

  console.log("the school-end guard and Mom's part");
  const gd=W=>e=>JSON.parse(W.A.run('JSON.stringify('+e+')'));
  const o1=gd(P)('momAwayOrder([{id:"m1",mom:"required",subjectKey:"x",dur:30,who:"kid_a"},{id:"x2",mom:"none",subjectKey:"x",dur:20,who:"kid_a"},{id:"i1",mom:"none",subjectKey:"y",dur:20,who:"kid_a"},{id:"i2",mom:"none",subjectKey:"z",dur:20,who:"kid_a"},{id:"cl",mom:"none",subjectKey:"closing_nb",dur:5,who:"kid_a"}],540,[[540,660]],{dur:function(t){return t.dur;},busy:[],last:function(t){return t.subjectKey==="closing_nb";}}).map(function(t){return t.id;})');
  ok("the chain: her card waits, the others go first, a later lesson of the same subject stays behind it, the notebook still closes",o1.join()==="i1,i2,m1,x2,cl",o1);
  const pk=gd(P)('(function(){ const it=[{id:"m",who:"a",lane:null,durMin:40,momRequired:true,momPart:{n:10,start:true}},{id:"w",who:"a",lane:null,durMin:30,momRequired:false}]; const w=[{s:560,e:700}]; return packDay(it,{start:540,end:900,momBusy:w,momAway:w}).byId; })()');
  ok("Mom at the start for 10 minutes: the card runs on into her hours",pk.m===540&&pk.w===580,pk);
  const pe=gd(P)('(function(){ const it=[{id:"m",who:"a",lane:null,durMin:40,momRequired:true},{id:"w",who:"a",lane:null,durMin:30,momRequired:false},{id:"g",who:"b",lane:null,durMin:30,momRequired:true,helper:{id:"h",s:540,e:700}}]; const w=[{s:560,e:700}]; const x=packDay(it,{start:540,end:900,momBusy:w,momAway:w}).byId, y=packDay(it,{start:540,end:900}).byId; return {x:x,y:y}; })()');
  ok("a whole card waits and the next goes first; a helper's card stays with the helper; no hours → as before",pe.x.w===540&&pe.x.m===700&&pe.x.g===540&&pe.y.m===540&&pe.y.w===580,pe);

  const G2=on=>gd(P)('(function(){ const c=(id,w,time,mom)=>({id:id,who:w,day:"monday",time:time,dur:30,mom:mom,subjectKey:id,title:id}); const T=[c("a1","kid_a","1:00 PM","required"),c("b1","kid_b","1:10 PM","required"),c("b2","kid_b","2:00 PM","none")]; const r=seGuardWeek(T,Object.assign(seGuardCtx({kids:["kid_b"],todayDay:null,nowMin:null,checked:{},claimed:{}}),{momHolds:function(){ return '+(on?'[[600,780]]':'[]')+'; },holds:function(){ return []; }})); return T.map(function(t){ return t.id+" "+t.time; }).join(); })()');
  ok("a day her hours squeeze: a card laid on another child's turn with her moves after it",G2(true)==="a1 1:00 PM,b1 1:30 PM,b2 2:00 PM",G2(true));
  ok("…and a day without her hours is judged exactly as before",G2(false)==="a1 1:00 PM,b1 1:10 PM,b2 2:00 PM",G2(false));

  console.log("taken out, the app is the one before");
  const FXO=require(path.join(__dirname,"test_fixtures","mom_away_out.js")), bare=FXO.out(require(path.join(__dirname,"test_fixtures","sitter_late_out.js")).out(require(path.join(__dirname,"test_fixtures","coop_late_out.js")).out(require(path.join(__dirname,"test_fixtures","coop_more_out.js")).out(SRC))));
  ok("the fixture finds every change once and leaves no trace",!/MOMAWAY|momAway|maKidsGo|maFormRow/.test(bare)&&FXO.out(bare)===bare);

  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.log("FAIL threw "+(e&&e.stack||e)); process.exit(1); });

/*
 * 🏫 COOPMORE + 📅 BILLDATES — what else goes with a co-op day, and bills due on certain dates (2026-12-28). The WHOLE app runs in
 * the sandbox of test_demo_week.js on the synthetic demo family (week 1 = Mon 2026-11-09, school 9:00–3:30).
 *   1. a co-op with none of it: the week, the pages and every write are as before   2. Mom teaches there   3. the boxes, the night
 *   before and that morning, one tick a write   4. other hours on one date   5. the form keeps what it doesn't show
 *   6. dues, a class, a fee: due, paid, the next one   run: node test_coop_more.js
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
(async()=>{
  const CO=(x,days)=>d=>{ d.calendar=d.calendar||{}; d.calendar.coops={co1:Object.assign({name:"Thursday co-op",color:"#0ea5e9",kids:["kid_a","kid_b"],mode:"timed",start:"9:00 AM",end:"12:00 PM",dates:days||[THU],noMomBase:false},x||{})}; };
  const R=(W,x)=>JSON.parse(W.A.run("JSON.stringify("+x+")")||"null");
  const needs=t=>t.mom==="required"&&!t.famBlock&&t.subjectKey!=="german_class", on=(W,day)=>W.board().filter(t=>live(t)&&t.day===day&&!t._eowOverflow&&!t._dayDrop&&toMin(t.time)!=null);
  const inW=(t,a,b)=>toMin(t.time)<b&&a<toMin(t.time)+(+t.dur||20);

  console.log("1. none of it");
  const P=await world({name:"plain",db:CO()}); ok("nothing drawn, no hours of Mom's, no extra field",R(P,"[evGoHTML('"+THU+"','kid_a'),evNightHTML('"+WED+"','kid_a'),momAwayWins('"+THU+"'),coopEvs('"+THU+"','kid_a')]").every(x=>x.length===0));

  console.log("2. she teaches there");
  const T=await world({name:"teach",db:CO({role:"teach"})}); ok("those hours are hers",JSON.stringify(R(T,"momAwayWins('"+THU+"')"))==="[[540,720]]"&&R(T,"momAwayWins('"+WED+"')").length===0);
  const at=on(T,"thursday").filter(t=>t.who!=="kid_a"&&t.who!=="kid_b"&&inW(t,540,720)); ok("a child at home keeps working, with nothing that needs her",at.length>0&&at.filter(needs).length===0,at.map(t=>[t.who,t.time,t.mom,t.title])); ok("(she had lessons then before)",on(P,"thursday").some(t=>needs(t)&&inW(t,540,720)));
  ok("every other day is the same",["monday","tuesday","wednesday","friday"].every(d=>stable(on(T,d).map(t=>[t.who,t.title,t.time]).sort())===stable(on(P,d).map(t=>[t.who,t.title,t.time]).sort())));

  console.log("3. what to pack");
  const B=await world({name:"bring",db:CO({bring:{all:"Lunch\nTheir own snack",extra:{kid_b:"Art supplies",mom:"Get art ready"}},classes:{kid_a:"Biology"}})});
  let h=R(B,"evNightHTML('"+WED+"','kid_a')"); ok("the night before: the shared things, their class, the time",/Tonight, for tomorrow/.test(h)&&/Lunch/.test(h)&&/Their own snack/.test(h)&&!/Art supplies/.test(h)&&/Biology/.test(h)&&/9:00 AM/.test(h)&&/0\/2/.test(h),h);
  ok("a child with one thing more; a child who doesn't go sees nothing; Mom only hers",/0\/3/.test(R(B,"evNightHTML('"+WED+"','kid_b')"))&&R(B,"evNightHTML('"+WED+"','kid_c')")===""&&/Get art ready/.test(R(B,"evNightHTML('"+WED+"','mom')"))&&!/Lunch/.test(R(B,"evNightHTML('"+WED+"','mom')")));
  const n0=B.db.log.length; B.A.run("evGoTick('coop__co1__"+THU+"','kid_a',evGoKey('Lunch'))"); const w=B.db.log.slice(n0).filter(l=>/coops/.test(l.path)); ok("a tick is one write, on that date",w.length===1&&/^calendar\/coops\/co1\/goDone\/2026-11-12\/kid_a\//.test(w[0].path),w);
  h=R(B,"evGoHTML('"+THU+"','kid_a')"); ok("that morning it is still ticked",/Before we leave/.test(h)&&/1\/2/.test(h),h); B.A.run("evGoTick('coop__co1__"+THU+"','kid_a',evGoKey('Lunch'))"); ok("…and off again",/0\/2/.test(R(B,"evGoHTML('"+THU+"','kid_a')")));
  ok("a made-up box writes nothing",(B.A.run("evGoTick('coop__co1__"+THU+"','kid_a','nope')"),B.db.log.filter(l=>/goDone.*nope/.test(l.path)).length===0));

  console.log("4. other hours on one date");
  const H=await world({name:"hours",db:CO({at:{[THU]:{start:"9:00 AM",end:"2:00 PM"}}})}); ok("that day's end is used, for that date only",R(H,"coopTimedEndMin('kid_a','"+THU+"')")===840&&R(P,"coopTimedEndMin('kid_a','"+THU+"')")===720);
  ok("nothing is laid before they are home",on(H,"thursday").filter(t=>(t.who==="kid_a"||t.who==="kid_b")&&t.subjectKey!=="german_class").every(t=>toMin(t.time)>=840),on(H,"thursday").filter(t=>t.who==="kid_a").map(t=>t.time)); ok("the calendar shows it, and its pencil still works",R(H,"coopsOnDate('"+THU+"')[0].end")==="2:00 PM"&&/coopStartEdit/.test(R(H,"onecalCoopActs(coopsOnDate('"+THU+"')[0],false)")));

  console.log("5. the form");
  B.A.run("coopStartEdit('co1')"); ok("it asks where Mom is and what to pack",/I teach there/.test(R(B,"renderCoopForm()"))&&/Lunch, Their own snack/.test(R(B,"renderCoopForm()"))); B.A.run("coopSet('role','stay'); coopSet('bring','Lunch, Water'); coopSave()"); await B.flush(500);
  const c=B.db.get("calendar/coops/co1"); ok("saved, with the extras and classes it doesn't show kept",c.role==="stay"&&c.bring.all==="Lunch\nWater"&&c.bring.extra.kid_b==="Art supplies"&&c.classes.kid_a==="Biology",c);
  P.A.run("coopStartEdit('co1'); coopSave()"); await P.flush(500); ok("a co-op with none of it saves as it did",Object.keys(P.db.get("calendar/coops/co1")).every(k=>["name","color","kids","mode","dates","created","start","end","noMomBase"].indexOf(k)>=0),P.db.get("calendar/coops/co1"));

  console.log("6. dues");
  const D=await world({name:"dues",db:d=>{ d.bills={b1:{name:"Co-op dues",amt:"$85",freq:"dates",dates:["2026-11-10","2027-01-20"]},b2:{name:"Biology class",amt:"$40",freq:"dates",dates:["2026-11-12"]},b3:{name:"Electric",amt:"$120",dueDay:15,freq:"monthly"}}; }}); await D.flush(500);
  const st=(id,iso)=>R(D,"billState(billsData['"+id+"'],'"+iso+"')"); ok("before, on and after the day",st("b1","2026-11-06").state==="soon"&&st("b1","2026-11-10").state==="due"&&st("b1","2026-11-13").state==="overdue"&&st("b3","2026-11-13").state==="soon");
  const m=R(D,"budBillsMonth('2026-11-10')"); ok("the month's total counts what is due in it",m.n===3&&m.due===245,m); D.A.run("renderMomsPlan=function(){}; billMarkPaid('b1'); billMarkPaid('b2')"); await D.flush(500);
  ok("paid: that date, one write each",D.db.get("bills/b1/paid/2026-11-10")===true&&!D.db.get("bills/b1/paidThrough")); ok("the next date is up, and one that is all paid never comes back",st("b1","2026-11-10").due==="2027-01-20"&&st("b1","2026-11-10").state==="later"&&st("b2","2026-12-30").state==="paid"); ok("on the card: all paid, with no Paid button",(x=>/all paid/.test(x)&&(x.match(/billMarkPaid/g)||[]).length===2)(R(D,"mdCardBills('2026-11-10')")));
  D.A.run("billMarkPaid('b3')"); await D.flush(200); ok("a monthly bill as before",D.db.get("bills/b3/paidThrough")==="2026-11");

  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.log("  FAIL threw "+(e&&e.stack||e)); process.exit(1); });

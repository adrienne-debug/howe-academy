/*
 * KCMIRROR — Kids' Corner's school day is a mirror of the Schedule's view of that kid (her words 2026-12-01: "Wouldn't it make
 * sense just for Kids Corner to reflect everything and be like a mirror, and the settings and everything work, but it just be a
 * mirror in Kids Corner?", after "The times are not matching up on what is on the other schedule as it is on the kids' corner
 * because the end of day is not respected on the kids' corner").
 *
 * Before: Kids' Corner laid the day itself and never applied the end-of-day cut's result: a card that fell off the day stayed in
 * its timeline past the school end (for every kid), the 🌙 / 📋 boxes were missing, and the retrieval strip, after-drill line and
 * the rest of the Schedule's kid view were not there. Now Kids' Corner calls renderSchedule itself (an optional second argument,
 * {kc:true}) for its kid, today, with Mom mode set aside and the Schedule's own sub-views parked while it draws.
 *
 * What is proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js, on the made-up demo family:
 *   1. The change: one block; every touch outside it once; taken out (test_fixtures/kc_mirror_changes.json), nothing is left; Kids'
 *      Corner's mode runs no sweep; it writes nothing; no names; the lay, the cut, the Mom loop and the sweep untouched.
 *   2. Kids' Corner's (card, time) list == the Schedule kid view's, for a show-kid and a hide-kid, on: a normal day, a day that runs
 *      past the end, a day that STARTS after the end, a short-end day (schoolDay.byDate), a day with finished cards. Before (the
 *      feature taken out) the long, late-start and short days differed: cards past the end sat in Kids' Corner's timeline.
 *   3. The Schedule's HTML is byte-identical to before for every kid, All and Mom — Mom mode set aside (the Schedule tab) and on
 *      (Mom's Day ▸ Schedule) — on all those days and a break day.
 *   4. Show-kid: the 🌙 / 📋 boxes; hide-kid: the cards that fell off are nowhere on Kids' Corner (as on the Schedule).
 *   5. Mom mode left on: Kids' Corner draws exactly what it draws with Mom mode off — no Mom control — and Mom mode, kid and day
 *      are back as they were after the draw.
 *   6. Kids' Corner's own: no day banner, its lock card (not the Schedule's lock bubble), no end-of-day claim card under the list;
 *      a break day and a day with no cards are Kids' Corner's own page, as before.
 *   7. The 📖 School line counts the timeline (the day-end rule's cards), the 🙋 picker lists the cards on the page; day-end unchanged.
 *   8. The full app's tab, ?kiosk=corner and the General tablet draw the same page.
 *   9. Drawing writes nothing; a ✓ from the box saves what the Schedule's ✓ saves; on ?dryrun=1 nothing.
 * No kid or family names: the fixture is synthetic.   run: node test_kc_mirror.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const CF=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","kc_mirror_changes.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,1200)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
const firstDiff=(a,b)=>{ let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-80),i+120)+"…  vs  …"+b.slice(Math.max(0,i-80),i+120)+"…"; };
const txt=h=>String(h).replace(/<[^>]+>/g," ").replace(/&[a-z#0-9]+;/g,"'").replace(/\s+/g," ").trim();

// ── 1. the change, and the same file with it taken out ──
function strip(src){
  const a=src.indexOf("// KCMIRROR_START"), e="// KCMIRROR_END\n", b=src.indexOf(e)+e.length;
  let out=src.slice(0,a)+src.slice(b);
  CF.changes.slice().reverse().forEach(c=>{ out=out.replace(c[2],()=>c[1]); });
  return out;
}
console.log("the change in the source");
const BLK=SRC.slice(SRC.indexOf("// KCMIRROR_START"),SRC.indexOf("// KCMIRROR_END"));
const RS=SRC.slice(SRC.indexOf("function renderSchedule(el){"),SRC.indexOf("\n}\n",SRC.indexOf("function renderSchedule(el){")));
ok("one KCMIRROR block",count(SRC,"// KCMIRROR_START")===1&&count(SRC,"// KCMIRROR_END")===1);
ok("each touch outside the block is in index.html once ("+CF.changes.length+")",CF.changes.every(c=>count(SRC,c[2])===1),CF.changes.filter(c=>count(SRC,c[2])!==1).map(c=>c[0]));
ok("renderSchedule keeps its signature; Kids' Corner's mode is an optional second argument; six touches, each in renderSchedule",RS.indexOf("function renderSchedule(el){\n  const _kcm=!!(arguments[1]&&arguments[1].kc)")===0&&CF.changes.filter(c=>/^rs/.test(c[0])).length===6&&CF.changes.filter(c=>/^rs/.test(c[0])).every(c=>RS.indexOf(c[2])>=0));
ok("in Kids' Corner's mode renderSchedule runs no sweep (forfeitSweep writes)",RS.indexOf("try{ if(!_kcm) forfeitSweep(); }catch(e){}")>0&&count(RS,"forfeitSweep(")===1);
ok("Kids' Corner draws the day by calling renderSchedule (no second copy of its markup)",BLK.indexOf("renderSchedule(el,o)")>0&&BLK.indexOf("day-banner")<0&&BLK.indexOf("taskCard(")<0&&BLK.indexOf("time-row")<0);
const BASE=strip(SRC);
ok("taken out, nothing of it is left",BASE.indexOf("KCMIRROR")<0&&BASE.indexOf("_kcm")<0&&BASE.indexOf("kcMirrorHTML")<0&&BASE.indexOf("kcLockHTML")<0&&BASE.length<SRC.length);
ok("taken out, renderSchedule starts with the sweep as before",BASE.indexOf("function renderSchedule(el){\n  try{ forfeitSweep(); }catch(e){}\n")>0);
{ const code=BLK.replace(/\/\/[^\n]*/g,"");
  ok("the block writes nothing (no db, no storage, no set/update/remove/push)",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(/.test(code));
  ok("the touches add no write",!/\bdb\.|HA_LS|\.set\(|\.update\(/.test(CF.changes.map(c=>c[2]).join("\n").replace(/\/\/[^\n]*/g,"")));
  ok("no kid or family names in it",!/lincoln|ellis|lucy|julian|taylor|kenzie|andrew|howe|dewalt/i.test(BLK+CF.changes.map(c=>c[2]).join("\n"))); }
ok("the lay, the cut, dsRetime, the Mom loop, the sweep and the day start are untouched",["function mlQueueLay(","function _mlQueueLayCore(","function dsRetime(","function dsDoneAtTime(","function mlSweepEarly(","function dayRollCheck(","function dsStartNow(","function _mlDayEndMin("].every(fn=>{ const a=SRC.indexOf(fn), b=BASE.indexOf(fn); return a>0&&b>0&&SRC.slice(a,a+15000)===BASE.slice(b,b+15000); }));
ok("no \u{1F500} in index.html",SRC.indexOf("\u{1F500}")<0);
const BASE_PATH=path.join(os.tmpdir(),"kc_mirror_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);
process.on("exit",()=>{ try{ fs.unlinkSync(BASE_PATH); }catch(e){} });

// ── worlds: the demo family, week 1 built on Sunday; Monday 2026-11-09; kid_a's switch SHOW, kid_b left HIDE (the default) ──
const SHOW="kid_a", HIDE="kid_b", KIDS=["kid_a","kid_b","kid_c","kid_d"];
const LINKS={full:"",corner:"?kiosk=corner",tablet:"?kiosk=general"};
const loc=q=>({search:q,hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/"+q,origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}});
const TICK=id=>'tapTask("'+id+'"); document.getElementById("dlg-ok").onclick();';   // the ✓, then the dialog's "Mark Done"
async function open(kind,o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const d=JSON.parse(JSON.stringify(FX.db));
  d.config.rules.hideCarryoverKids={[SHOW]:false};
  if(kind==="short") d.config.rules.schoolDay.byDate={"2026-11-09":{end:"1:00 PM"}};
  const db=S.makeDb(d,clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  const mk=(name,dev,q)=>{ let s=12345; const M=Object.create(Math); M.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
    return S.bootDevice({name,dev,db,clock,sched,family:FX.family,indexPath:o.base?BASE_PATH:INDEX,globals:{Math:M,location:loc(q)}}); };
  const A=mk("builder","dev_a",""); A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",0,0)+30000; A.fn("dayRollCheck")(); await flush(90000);
  const at=async(h,m)=>{ clock.now=hm("2026-11-09",h,m); await flush(2000); };
  const W={A,db,clock,flush,R:e=>A.run(e)};
  W.tick=async(id,D)=>{ (D||A).run('tab="schedule"; haMomOff(); '+TICK(id)); await flush(3000); };
  if(kind==="normal") await at(10,30);
  if(kind==="long") await at(15,0);
  if(kind==="late"){ await at(16,10); A.run('haMomOn(); dsStartNow("'+SHOW+'"); dsStartNow("'+HIDE+'");'); await flush(2000); await at(16,20); }
  if(kind==="short") await at(12,30);
  if(kind==="done"){ await at(9,40); for(const k of [SHOW,HIDE]){ const ids=JSON.parse(A.run('JSON.stringify(_kcTodayCards("'+k+'").slice(0,2).map(function(t){return t.id;}))')); for(const id of ids) await W.tick(id); } await at(11,0); }
  if(kind==="break"){ await at(10,30); A.run('calendarData.holidays=Object.assign({},calendarData.holidays,{hx:{name:"Rest Day",date:"2026-11-09",pause:"school"}});'); }
  if(kind==="lastmin") await at(15,20);
  W.D=(o.link&&LINKS[o.link])?mk(o.link,"dev_x",LINKS[o.link]+(o.dry?"&dryrun=1":"")):(o.dry?mk("dry","dev_x","?dryrun=1"):A);
  await flush(5000);
  if(kind==="break") W.D.run('calendarData.holidays=Object.assign({},calendarData.holidays,{hx:{name:"Rest Day",date:"2026-11-09",pause:"school"}});');
  // a carried-over (_c) mirror for two kids, in memory on the drawing device (last week's leftovers sit in this week's tasks)
  W.carry=()=>W.D.run('(function(){ ["'+SHOW+'","'+HIDE+'"].forEach(function(k){ var src=(typeof displacedResult!=="undefined"&&displacedResult)?displacedResult.tasks:weekData.tasks; var id="w0x_"+k+"_c"; if(src.some(function(t){ return t.id===id; })) return;'
    +' var base=src.find(function(t){ return t.who===k&&t.day==="monday"&&!/lunch/i.test(t.title||""); });'
    +' var t=Object.assign({},base,{id:id,title:"Old lesson "+k,detail:"(Carried from Week 0)",time:"9:00 AM"}); src.push(t); if(src!==weekData.tasks) weekData.tasks.push(t); }); })()');
  if(o.carry!==false) W.carry();
  const R=e=>W.D.run(e); W.R=R;
  R('__HARNESS_NO_RENDER=true; haMomOff();');
  // the Schedule tab's view of a kid (renderAll sets Mom mode aside there — KIDSLENS) / Mom's Day ▸ Schedule (Mom mode on)
  W.sched=(k,mom)=>R('(function(){ tab="schedule"; kid="'+k+'"; day=_todayDay; momSchedView='+(mom?'true':'false')+'; '+(mom?'haMomOn();':'_momSuspend();')+' try{ var el={innerHTML:""}; renderSchedule(el); return el.innerHTML; } finally{ '+(mom?'haMomOff(); momSchedView=false;':'_momResume();')+' } })()');
  W.kc=k=>R('(function(){ tab="kids"; kcKid="'+k+'"; return kcSchoolHTML("'+k+'"); })()');
  W.today=k=>R('(function(){ tab="kids"; kcKid="'+k+'"; return kcTodayHTML("'+k+'"); })()');
  W.off=k=>JSON.parse(R('JSON.stringify(dsDoneAtTime(mlQueueLay(dsRetime((typeof displacedResult!=="undefined"&&displacedResult)?displacedResult.tasks:weekData.tasks))).filter(function(t){ return t.who==="'+k+'"&&effectiveDay(t)===_todayDay&&(t._offDay||t._dayDrop)&&!checked[t.id]; }).map(function(t){ return t.id; }))'));
  W.paint=()=>R('__HARNESS_NO_RENDER=false; try{ renderAll(); }finally{ __HARNESS_NO_RENDER=true; }');
  W.page=()=>R('document.getElementById("content").innerHTML');
  return W;
}
// every card on the page: "line <time> | <id or title>" under a time pill, "box | <id or title>" in the 🌙 / 📋 boxes
const cardKey=c=>{ const m=/(?:tapTask|dadTap)\('([^']+)'\)/.exec(c); if(m) return m[1]; const t=/class="task-title">([\s\S]*?)<\/div>/.exec(c); return t?txt(t[1]):"?"; };
function cardList(h){
  const out=[], ts=h.indexOf('<div class="time-slots"');
  const pre=ts>=0?h.slice(0,ts):h;   // the boxes sit above the timeline
  pre.split('class="task-card').slice(1).forEach(c=>out.push("box | "+cardKey(c)));
  (ts>=0?h.slice(ts):"").split('<div class="time-row">').slice(1).forEach(r=>{ const m=/<div class="time-pill"[^>]*>([^<]*)<\/div>/.exec(r); if(!m) return;
    r.split('class="task-card').slice(1).forEach(c=>out.push("line "+m[1]+" | "+cardKey(c))); });
  return out;
}
const diff=(a,b)=>({onlySchedule:a.filter(x=>b.indexOf(x)<0),onlyKC:b.filter(x=>a.indexOf(x)<0)});
const MOMCTL=["toggleHideCarryover","openBoDialog","schedDayOffToggleOpen","schedRegenerateNow","mlSweepEarly","coopToggleMomDay","approveDayPoints","rejectDayPoints","spinAdminRemovePending","removeConstraint","agDismiss","coAddToSaturday","_momPartial","mlMomPartDone","Hidden from","day-banner"];

(async function(){
  const DAYS=["normal","long","late","short","done"];
  const WN={}, WO={};
  for(const kind of DAYS.concat(["break"])){ WN[kind]=await open(kind); WO[kind]=await open(kind,{base:true}); }

  // ── 2. the (card, time) lists ──
  console.log("Kids' Corner's (card, time) list == the Schedule kid view's");
  for(const kind of DAYS){
    const N=WN[kind], O=WO[kind];
    for(const k of [SHOW,HIDE]){
      const s=cardList(N.sched(k)), c=cardList(N.kc(k)), d=diff(s,c);
      // floor = a sanity check that the list is not empty. The late day's hide-kid shows 2 (Lunch, Closing Notebook): since
      // NBLATEBOX (her pick 2026-12-01) the Morning Notebook laid after the end is in the 🌙 box, which a hide-kid's page leaves out.
      const floor=(kind==="late"&&k===HIDE)?2:3;
      ok(kind+" day, "+k+(k===SHOW?" (show)":" (hide)")+": the same cards at the same times ("+s.length+")",s.length>=floor&&JSON.stringify(s)===JSON.stringify(c),d);
      const os=cardList(O.sched(k)), oc=cardList(O.kc(k)).filter(x=>!/Lunch/.test(x));
      if(kind==="long"||kind==="late"||kind==="short") ok("…before (feature taken out) Kids' Corner differed: cards past the end in its timeline",diff(os,oc).onlyKC.some(x=>/^line /.test(x))&&JSON.stringify(os)===JSON.stringify(s),diff(os,oc));
    }
  }
  { const L=WN.late, info=JSON.parse(L.R('JSON.stringify({start:(dayStarts[_todayDay]||{})["'+SHOW+'"],end:fromMin(_mlDayEndMin())})'));
    ok("the late day starts after the school end ("+info.start+" vs "+info.end+")",toMinS(info.start)>toMinS(info.end));
    // NBLATEBOX (her pick 2026-12-01 "Send it to the box"): the Morning Notebook laid at the late start falls to the 🌙 box —
    // Kids' Corner follows: on the hide-kid's page it is nowhere (Schedule and Kids' Corner), on the show-kid's it is in the box on both.
    { const nb=k=>L.R('(function(){ var t=weekData.tasks.find(function(x){ return x.who==="'+k+'"&&x.day===_todayDay&&x.subjectKey==="morning_nb"; }); return t?t.id:""; })()');
      const nbS=nb(SHOW), nbH=nb(HIDE), has=(list,id)=>list.filter(x=>x.split(" | ")[1]===id);
      const sH=has(cardList(L.sched(HIDE)),nbH), cH=has(cardList(L.kc(HIDE)),nbH), sS=has(cardList(L.sched(SHOW)),nbS), cS=has(cardList(L.kc(SHOW)),nbS);
      ok("late day: the hide-kid's Morning Notebook is on neither page; the show-kid's is in the box on both (Schedule and Kids' Corner)",
        !!nbH&&!!nbS&&sH.length===0&&cH.length===0&&JSON.stringify(sS)===JSON.stringify(["box | "+nbS])&&JSON.stringify(cS)===JSON.stringify(["box | "+nbS]),{nbH,nbS,sH,cH,sS,cS}); }
    console.log("    (seen, not changed here: on the late day the Schedule keeps "+cardList(L.sched(SHOW)).filter(x=>/^line/.test(x)&&!/Lunch/.test(x)).join(" · ")+" on its timeline)"); }
  { const D=WN.done; const s=cardList(D.sched(SHOW)).filter(x=>/^line 9:40 AM/.test(x));
    ok("finished cards show at the time they were really done, on both pages",s.length===2&&JSON.stringify(s)===JSON.stringify(cardList(D.kc(SHOW)).filter(x=>/^line 9:40 AM/.test(x)))); }

  // ── 3. the Schedule's bytes ──
  console.log("the Schedule's HTML is byte-identical to before");
  for(const kind of DAYS.concat(["break"])){
    const N=WN[kind], O=WO[kind]; const bad=[];
    for(const mom of [false,true]) for(const k of KIDS.concat(["all","mom"])){ const n=N.sched(k,mom), o=O.sched(k,mom); if(n!==o||n.length<300) bad.push((mom?"Mom ":"")+k+" "+firstDiff(n,o)); }
    ok(kind+" day: every kid, All and Mom, Mom mode aside and on — the same bytes",!bad.length,bad[0]);
  }
  ok("…and those pages draw the boxes and the Mom controls somewhere (the comparison covers them)",WN.long.sched(SHOW).indexOf("Didn&rsquo;t fit today")>0&&WN.long.sched(HIDE,true).indexOf("toggleHideCarryover")>0);

  // ── 4. show-kid / hide-kid ──
  console.log("the Carryover switch");
  { const N=WN.long, offS=N.off(SHOW), offH=N.off(HIDE), a=N.kc(SHOW), b=N.kc(HIDE), ob=WO.long.kc(HIDE);
    ok("show-kid: \"🌙 Didn't fit today · N\" and \"📋 Carried Over · 1\", each fallen-off card once, in the box",offS.length>0&&a.indexOf("Didn&rsquo;t fit today &middot; "+offS.length+"</div>")>0&&a.indexOf("📋 Carried Over · 1</span>")>0&&offS.every(id=>count(a,"tapTask('"+id+"')")===1&&a.indexOf("tapTask('"+id+"')")<a.indexOf('<div class="time-slots"')));
    ok("hide-kid: no box, and the cards that fell off are nowhere on Kids' Corner (as on the Schedule)",offH.length>0&&b.indexOf("fit today")<0&&b.indexOf("Carried Over")<0&&offH.every(id=>b.indexOf(id)<0&&N.sched(HIDE).indexOf(id)<0));
    ok("…before, the hide-kid saw them in the timeline",offH.every(id=>ob.indexOf("tapTask('"+id+"')")>0)); }

  // ── 5. Mom mode left on ──
  console.log("Mom mode left on that tablet: still the kid's view");
  for(const kind of ["normal","long","late"]){
    const N=WN[kind];
    for(const k of [SHOW,HIDE]){
      const off=N.kc(k); N.R('haMomOn(); kid="all"; day="wednesday";');
      const on=N.kc(k), st=JSON.parse(N.R('JSON.stringify({m:momModeActive,a:adminPinUnlocked,s:_momSusp,kid:kid,day:day})'));
      N.R('haMomOff(); kid="all"; day=_todayDay;');
      ok(kind+", "+k+": the same page as with Mom mode off, no Mom control",on===off&&MOMCTL.every(x=>on.indexOf(x)<0),on===off?MOMCTL.filter(x=>on.indexOf(x)>=0):firstDiff(on,off));
      ok("…and Mom mode, kid and day are back as they were",st.m===true&&st.a===true&&st.s===null&&st.kid==="all"&&st.day==="wednesday",st);
    }
  }

  // ── 6. Kids' Corner's own ──
  console.log("what stays Kids' Corner's own");
  { const N=WN.normal, h=N.kc(SHOW);
    ok("no day banner, no end-of-day claim card",h.indexOf("day-banner")<0&&h.indexOf("points ready!")<0&&h.indexOf("claimDayPoints")<0);
    const L='var __u=isScheduleUnlocked, __g=gateLookAhead; isScheduleUnlocked=function(){ return false; }; gateLookAhead=function(){ return false; };', U='isScheduleUnlocked=__u; gateLookAhead=__g;';
    N.R(L); const k=N.kc(SHOW), s=N.sched(SHOW); N.R(U);
    ok("locked: Kids' Corner's own lock card (with its words), the list blurred behind the Schedule's lock wrap, no \"Schedule Locked\" bubble",k.indexOf("Finish your Morning list to open your school day.")>0&&k.indexOf('<div class="sched-locked-wrap"><div class="sched-blur">')>0&&k.indexOf("Schedule Locked")<0&&count(k,"\u{1F512}")===1);
    ok("…the Schedule keeps its bubble",s.indexOf("Schedule Locked")>0&&s.indexOf("Finish your Morning list")<0); }
  { const N=WN.normal; N.R('var __L=_kcTodayCards("'+SHOW+'"), __kt=_kcTodayCards, __bt=scheduleBreakToday; _kcTodayCards=function(){ return __L; }; scheduleBreakToday=function(){ return {name:"Rest Day",type:"holiday"}; };');
    const h=N.kc(SHOW); N.R('_kcTodayCards=__kt; scheduleBreakToday=__bt;');
    ok("when the Schedule draws no kid day (its break card) while cards are still listed, Kids' Corner keeps its own page (no mirror)",h.indexOf("No school")<0&&h.indexOf('<div class="time-slots"')>0&&h.indexOf("Behind Schedule")<0,h.slice(0,300)); }
  ok("break day: Kids' Corner's own page, exactly as before",WN.break.kc(SHOW)===WO.break.kc(SHOW)&&WN.break.kc(SHOW).indexOf("No school today")>0);
  { const N=WN.normal, O=WO.normal;
    N.R('var __kt=_kcTodayCards; _kcTodayCards=function(){ return []; };'); O.R('var __kt=_kcTodayCards; _kcTodayCards=function(){ return []; };');
    const n=N.kc(SHOW), o=O.kc(SHOW); N.R('_kcTodayCards=__kt;'); O.R('_kcTodayCards=__kt;');
    ok("a day with no school cards: Kids' Corner's own page, exactly as before",n===o&&n.indexOf("No school cards today")>0); }

  // ── 7. the counts ──
  console.log("the counts that hang off the list");
  const schoolOf=h=>(/📖 School<\/span><span[^>]*>([^<]*)</.exec(h)||[])[1];
  for(const kind of ["long","late","short","done"]){
    const N=WN[kind];
    for(const k of [SHOW,HIDE]){
      const line=cardList(N.kc(k)).filter(x=>/^line/.test(x)&&!/Lunch/.test(x)), done=line.filter(x=>N.R('!!checked["'+x.split(" | ")[1]+'"]')).length;
      const pick=JSON.parse(N.R('JSON.stringify(hrKidCards("'+k+'").map(function(t){ return t.id; }))'));
      const seen=cardList(N.kc(k)).filter(x=>!/Lunch|_c$/.test(x)).map(x=>x.split(" | ")[1]).filter(id=>!N.R('!!checked["'+id+'"]'));
      ok(kind+", "+k+": 📖 School counts the timeline (\""+schoolOf(N.R('kcPointsHTML("'+k+'")'))+"\")",schoolOf(N.R('kcPointsHTML("'+k+'")'))===done+" of "+line.length+" cards"+(done===line.length?" — done!":""));
      ok("…the 🙋 picker lists the open cards on the page",JSON.stringify(pick.slice().sort())===JSON.stringify(seen.filter(id=>!/^(break|brain break)$/i.test(id)).sort()),[pick,seen]);
      ok("…the day-end check is what it was",N.R('rtSchoolworkDone("'+k+'",_todayDay)')===WO[kind].R('rtSchoolworkDone("'+k+'",_todayDay)'));
    }
  }
  { const T=await open("lastmin",{carry:false}); const ids=JSON.parse(T.R('JSON.stringify(kcLineCards("'+SHOW+'").map(function(t){ return t.id; }))'));
    ok("3:20 PM: the show-kid has timeline cards and box cards, the day not done",ids.length>0&&T.off(SHOW).length>0&&T.R('rtSchoolworkDone("'+SHOW+'",_todayDay)')===false);
    for(const id of ids) await T.tick(id,T.D);
    ok("the timeline done, the box still open: the day is done and School says done — the box does not hold it",T.R('rtSchoolworkDone("'+SHOW+'",_todayDay)')===true&&T.off(SHOW).length>0&&/ — done!$/.test(schoolOf(T.R('kcPointsHTML("'+SHOW+'")'))||"")); }

  // ── 8. the three ways in ──
  console.log("the full app's tab, ?kiosk=corner and the General tablet");
  const pages={};
  for(const link of ["full","corner","tablet"]){
    const W=await open("long",{link,carry:false});
    if(link==="full") W.R('showTab("kids")');
    for(const k of [SHOW,HIDE]){ W.R(link==="tablet"?'kkSel("'+k+'")':'kcPick("'+k+'")'); W.R('kcCalSet("today","'+k+'")'); W.carry(); W.paint(); await W.flush(2000); W.paint(); (pages[link]=pages[link]||{})[k]=W.page(); }
    pages[link].tab=W.R("tab");
  }
  ok("each is on the Kids' Corner page",["full","corner","tablet"].every(l=>pages[l].tab==="kids"));
  for(const k of [SHOW,HIDE]){
    ok(k+": the Kids' Corner link = the full app, character for character",pages.full[k].length>3000&&pages.corner[k]===pages.full[k],firstDiff(pages.corner[k],pages.full[k]));
    ok(k+": the General tablet = the full app",pages.tablet[k]===pages.full[k],firstDiff(pages.tablet[k],pages.full[k]));
  }
  ok("…the show-kid's page has the box, the hide-kid's does not",pages.full[SHOW].indexOf("Didn&rsquo;t fit today")>0&&pages.full[HIDE].indexOf("fit today")<0);

  // ── 9. writes ──
  console.log("nothing written");
  { const N=WN.long, m=N.db.log.length;
    for(let i=0;i<3;i++){ KIDS.forEach(k=>{ N.kc(k); N.today(k); N.sched(k); }); N.paint(); }
    await N.flush(3000);
    ok("drawing Kids' Corner and the Schedule many times writes nothing",N.db.log.length===m,N.db.log.slice(m).map(l=>l.op+" "+l.path));
    const T1=await open("long"), T2=await open("long"); const id=T1.off(SHOW)[0];
    const k1=(T1.kc(SHOW).match(new RegExp("onclick=\"[^\"]*'"+id+"'[^\"]*\"","g"))||[]), s1=(T2.sched(SHOW).match(new RegExp("onclick=\"[^\"]*'"+id+"'[^\"]*\"","g"))||[]);
    ok("a box card's taps are the Schedule's",k1.length>=1&&JSON.stringify(k1)===JSON.stringify(s1),[k1,s1]);
    const m1=T1.db.log.length, m2=T2.db.log.length;
    T1.R('tab="kids"; '+TICK(id)); await T1.flush(4000); T2.R('tab="schedule"; '+TICK(id)); await T2.flush(4000);
    const w=(W,m)=>W.db.log.slice(m).map(l=>l.op+" "+l.path);
    ok("a ✓ from the Kids' Corner box saves exactly what the Schedule's ✓ saves",w(T1,m1).length>0&&JSON.stringify(w(T1,m1))===JSON.stringify(w(T2,m2)),[w(T1,m1),w(T2,m2)]);
    ok("…and the card is back on the timeline at its done time, on both pages alike",JSON.stringify(cardList(T1.kc(SHOW)))===JSON.stringify(cardList(T1.sched(SHOW)))&&cardList(T1.kc(SHOW)).some(x=>/^line/.test(x)&&x.endsWith(" | "+id)));
    const Dr=await open("long",{dry:true}); const did=Dr.off(SHOW)[0], md=Dr.db.log.filter(l=>l.dev==="dev_x").length;
    const h=Dr.kc(SHOW); Dr.R('tab="kids"; '+TICK(did)); await Dr.flush(4000);
    ok("?dryrun=1: the box is drawn and its ✓ writes nothing",Dr.R("_dryRun()")===true&&h.indexOf("fit today")>0&&Dr.db.log.filter(l=>l.dev==="dev_x").length===md); }

  ok("no error logged by any world",Object.values(WN).every(W=>W.A.logs.filter(l=>/^error /.test(l)).length===0),Object.values(WN).map(W=>W.A.logs.filter(l=>/^error /.test(l))[0]).filter(Boolean));
  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.log("CRASH",e&&e.stack||e); process.exit(1); });
function toMinS(s){ const m=/(\d+):(\d+)\s*([AP]M)/i.exec(s||""); if(!m) return null; return (+m[1]%12+(m[3].toUpperCase()==="PM"?12:0))*60+ +m[2]; }

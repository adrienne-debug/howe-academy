/*
 * KKDONE — the General Console's "Morning done" card opens and shuts the finished list (Andrew's ask 2026-12-11: "it says morning
 * chores are done, and it no longer shows what the chores are done. I like how that looks, but I would like to click the morning
 * chores done and be able to see which chores are done, so that way I can double check that they got them done" … "It's when you
 * click the morning circle for her").
 *
 * Proved here — the WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up demo family:
 *   1. The blocks are marked; the script block writes nothing; the style block is console-only and has nothing slow in it.
 *   2. A list that is not finished is drawn as before: no tap on a card, nothing hidden, no times.
 *   3. A finished list: the calm card alone, "Tap to see what was done"; the rows are still the list's own, only hidden.
 *   4. A tap on the card writes nothing and shows every finished job with its check and the time it was ticked; again shuts it.
 *   5. The Morning circle in the All grid lands on the same card, and the tap works there.
 *   6. Open, a tap on a job still takes its tick back and saves what it saved before.
 *   7. It falls shut after the console's idle time; another kid's page is not opened by it.
 *   8. Mom's and Dad's finished list: the same card, the same tap, the time of each tick.
 *   9. The full app's My Lists and the ?kiosk=corner link are not touched.
 * No kid or family names: the fixture is synthetic.   run: node test_kk_done.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const HW=require(path.join(__dirname,"test_fixtures","house_world.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1, J=JSON.stringify;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
const text=h=>String(h||"").replace(/<[^>]+>/g,"\n").split("\n").map(s=>s.replace(/\s+/g," ").trim()).filter(Boolean).join(" | ");
const firstDiff=(a,b)=>{ let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-60),i+120)+"…  vs  …"+b.slice(Math.max(0,i-60),i+120)+"…"; };

const LINKS={full:"",corner:"?kiosk=corner",tablet:"?kiosk=general"};
const KID="kid_a", KID2="kid_b";
const loc=q=>({search:q,hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/"+q,origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}});
async function open(link,o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const d=JSON.parse(JSON.stringify(FX.db)); d.household=HW.household("on");
  if(o.cal){ d.calendar=d.calendar||{}; Object.assign(d.calendar,JSON.parse(JSON.stringify(o.cal))); }
  const db=S.makeDb(d,clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  const mk=(name,dev,q)=>{ let s=12345; const M=Object.create(Math); M.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
    return S.bootDevice({name,dev,db,clock,sched,family:FX.family,indexPath:INDEX,globals:{Math:M,location:loc(q)}}); };
  const Ab=mk("builder","dev_a",""); Ab.momOn(); await flush(500);
  Ab.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",0,0)+30000; Ab.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",10,30); await flush(2000);
  const D=LINKS[link]?mk(link,"dev_x",LINKS[link]):Ab;
  await flush(5000);
  if(!LINKS[link]) D.run('haMomOff(); showTab("kids");');
  D.run('(function(){ var s={}; document.body.classList={add:function(c){ s[c]=1; },remove:function(c){ delete s[c]; },toggle:function(c,v){ if(v===undefined) v=!s[c]; if(v) s[c]=1; else delete s[c]; return !!v; },contains:function(c){ return !!s[c]; }}; })();');
  const R={link,D,db,clock,sched,flush};
  R.paint=()=>D.run('__HARNESS_NO_RENDER=false; try{ renderAll(); }finally{ __HARNESS_NO_RENDER=true; }');
  R.html=id=>D.run('document.getElementById("'+id+'").innerHTML');
  R.settle=async()=>{ R.paint(); await flush(3000); R.paint(); await flush(1500); R.paint(); };
  R.run=async expr=>{ const mark=db.log.length; D.run(expr); await R.settle(); return db.log.slice(mark).filter(w=>w.dev===D.id).map(w=>(w.op+" "+w.path+(w.keys?" {"+w.keys.join(",")+"}":"")).replace(/-P\d+/g,"-KEY")); };
  return R;
}


(async function(){
  console.log("the blocks");
  { const A=SRC.indexOf("// KKDONE_START"), B=SRC.indexOf("// KKDONE_END");
    ok("one KKDONE script block, right after KKLOOK",A>0&&B>A&&count(SRC,"// KKDONE_START")===1&&SRC.indexOf("// KKLOOK_END\n// KKDONE_START")>0);
    const block=SRC.slice(A,B).replace(/\/\/[^\n]*/g,"");
    ok("it writes nothing (no db, no storage, no timer)",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|setInterval|setTimeout/.test(block));
    ok("it never ticks: no tick function is called from here",!/toggleMorningStep\(|toggleRtStep\(|toggleSlot\(|amToggle\(|kkPersonToggle\(|mcToggle\(|dcToggle\(|hdToggle\(/.test(block.replace(/replace\(\/[^\n]*/g,"")));
    const CA=SRC.indexOf("/* KKDONE_START"), CB=SRC.indexOf("/* KKDONE_END */");
    ok("one KKDONE style block, right after KKLOOK's",CA>0&&CB>CA&&count(SRC,"/* KKDONE_START")===1&&SRC.indexOf("/* KKLOOK_END */\n/* KKDONE_START")>0);
    const rules=SRC.slice(CA,CB).split("\n").slice(1).filter(Boolean);
    ok("every rule is for the console's page only (body.kioskr .kkl…)",rules.length>=5&&rules.every(r=>r.split("{")[0].split(",").every(sel=>/^body\.kioskr \.kkl/.test(sel))),rules);
    ok("nothing slow for a cheap tablet: no animation, transition, shadow, filter or gradient",!/animation|transition|box-shadow|filter|gradient/.test(rules.join("\n")));
    ok("shut hides the list's title and its finished rows only — a row still to do is never hidden",rules.indexOf("body.kioskr .kkl-list.kkd-shut>.sl-check-row,body.kioskr .kkl-list.kkd-shut .mr-step.done{display:none}")>=0&&count(rules.join("\n"),"display:none")===2);
    ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0); }

  console.log("the clock words");
  const F=await open("full"), K=await open("corner"), T=await open("tablet");
  { const c=x=>T.D.run('kkDoneClock('+J(x)+')'), today=T.D.run('nowTs()').replace(/^\S+ \S+ /,"");
    ok("a tick's stamp from today is the time alone, no leading 0",c("08:12 AM "+today)==="8:12 AM"&&c("10:30 AM "+today)==="10:30 AM",[c("08:12 AM "+today),today]);
    ok("a stamp from another day keeps its day; a clock number is a time; nothing is nothing",c("07:05 PM Jan 2")==="7:05 PM Jan 2"&&/^\d{1,2}:\d{2} [AP]M$/.test(c(T.clock.now))&&c("")===""&&c(true)===""&&c(null)===""); }

  const ticks=h=>(h.match(/onclick="(toggle(MorningStep|RtStep|Slot)|amToggle)\([^"]*"/g)||[]);
  const card=h=>{ const m=/<div class="kkl-card[^>]*>.*?<\/div>/.exec(h); return m?m[0]:""; };
  const ats=h=>(h.match(/<span class="kkd-at">[^<]*<\/span>/g)||[]).map(x=>x.replace(/<[^>]+>/g,""));

  console.log("a list that is not finished");
  await T.run('kkTouch(); kkSel("'+KID+'")');
  let q=T.html("content");
  ok("(Kid A's Morning, not finished) no card, nothing hidden, no times",q.indexOf('<div class="kkl"')===0&&q.indexOf("kkl-card")<0&&q.indexOf("kkd")<0);
  { const m=/<div class="mr-step" onclick="(toggleMorningStep\([^"]*\))"/.exec(q); await T.run(m[1]); q=T.html("content");
    ok("one job ticked: the Done group as before, still no card, no time",q.indexOf("kkl-hasdone")>0&&q.indexOf("kkd")<0&&count(q,'class="mr-step done')===1); }

  console.log("a finished list");
  for(let i=0;i<12;i++){ const m=/<div class="mr-step" onclick="(toggleMorningStep\([^"]*\))"/.exec(T.html("content")); if(!m) break; await T.run(m[1]); }
  q=T.html("content"); const nDone=count(q,'class="mr-step done');
  ok("the calm card, as before, and it can be tapped",/^<div class="kkl-card kkd" onclick="if\(!event\.target\.closest\('button'\)\) kkDoneTap\('kid_a','morning'\)"><b>\S+ Morning done<\/b><span class="kkd-hint">Tap to see what was done ▾<\/span><button onclick="kkListSet\('[a-z]+'\)">Next: /.test(card(q)),card(q));
  ok("the list is shut: marked for the style that hides its finished rows, and no times are drawn",q.indexOf('<div class="kkl-list kkl-steps kkd-shut">')>0&&ats(q).length===0&&nDone>=3,[nDone]);
  ok("the rows are still the list's own rows",ticks(q).length===nDone&&q===T.D.run('kkListHTML("'+KID+'")'));

  console.log("a tap on the card");
  let w=await T.run('kkDoneTap("'+KID+'","morning")'); q=T.html("content");
  ok("it writes nothing",w.length===0,w);
  ok("the card is small and says how to shut it",/^<div class="kkl-card kkd kkd-on" onclick="[^"]*kkDoneTap\('kid_a','morning'\)"><b>\S+ Morning done<\/b><span class="kkd-hint">Tap to hide the list ▴<\/span>/.test(card(q)),card(q));
  ok("the list is open: not hidden, every finished job there with its check",q.indexOf("kkd-shut")<0&&q.indexOf('<div class="kkl-list kkl-steps">')>0&&count(q,'class="mr-step done')===nDone&&count(q,'<div class="sl-checkbox done" style="width:20px;height:20px;font-size:12px">✓</div>')===nDone);
  ok("each finished job shows the time it was ticked",ats(q).length===nDone&&ats(q).every(t=>/^10:3\d AM$/.test(t)),ats(q));
  ok("…the time is the first thing in the row, and the row's own tap is unchanged",/<div class="mr-step done" onclick="toggleMorningStep\('kid_a',\d+\)"><span class="kkd-at">10:3\d AM<\/span><div class="sl-checkbox done"/.test(q)&&ticks(q).length===nDone);
  ok("…and it is the tick's own saved stamp",(function(){ const s=JSON.parse(T.D.run('JSON.stringify(slState)')); const k=Object.keys(s).filter(x=>/_kid_a_mstep\d+$/.test(x)&&s[x].done); return k.length===nDone&&k.every(x=>ats(q).indexOf(s[x].ts.replace(/^0/,"").replace(/ [A-Z][a-z]{2} \d+$/,""))>=0); })());
  ok("the lists' own folds are not what opened it (page memory only)",T.D.run('JSON.stringify(kkDoneOpen)').indexOf('"who":"kid_a","slot":"morning"')>0&&T.D.run('mrOpen["'+KID+'"]')===false);
  w=await T.run('kkDoneTap("'+KID+'","morning")'); q=T.html("content");
  ok("a tap again shuts it and writes nothing",w.length===0&&q.indexOf("kkd-shut")>0&&ats(q).length===0&&/Tap to see what was done/.test(card(q))&&T.D.get("kkDoneOpen")===null);

  console.log("the Morning circle in the All grid");
  await T.run('kkTouch(); kkSel("all")');
  ok("(the grid has the circle's tap)",T.html("sl-grid").indexOf("kkOpenList('kid_a','morning')")>0);
  await T.run('kkOpenList("'+KID+'","morning")'); q=T.html("content");
  ok("the circle lands on the card, shut, ready to tap",/^<div class="kkl-card kkd" /.test(card(q))&&q.indexOf("kkd-shut")>0);
  await T.run('kkDoneTap("'+KID+'","morning")'); q=T.html("content");
  ok("…and the tap shows the finished jobs with their times",q.indexOf("kkd-shut")<0&&ats(q).length===nDone);

  console.log("open: a tick is still taken back the old way");
  { const t=/<div class="mr-step done" onclick="(toggleMorningStep\([^"]*\))"/.exec(q)[1];
    await F.run('kcPick("'+KID+'"); kcCalSet("lists","'+KID+'")');
    for(let i=0;i<12;i++){ const m=/<div class="mr-step" onclick="(toggleMorningStep\([^"]*\))"/.exec(F.html("content")); if(!m) break; await F.run(m[1]); }   // the full app's Morning finished too
    const wt=await T.run(t), wf=await F.run(t); q=T.html("content");
    const ids=x=>J(x).replace(/adjustments\/\w+/g,"adjustments/ID");
    ok("the tap writes, and writes what the full app's tap writes",wt.length>0&&ids(wt)===ids(wf),[wt,wf]);
    ok("the list is not finished any more: no card, the plain page with its Done group",q.indexOf("kkl-card")<0&&q.indexOf("kkd")<0&&q.indexOf("kkl-hasdone")>0);
    await T.run(t); await F.run(t); q=T.html("content");
    ok("ticked again: finished, and still open (the same page, the same minute)",/kkd-on/.test(card(q))&&ats(q).length===nDone); }

  console.log("idle, and other pages");
  await T.run('kkTouch(); kkSel("'+KID2+'")'); q=T.html("content");
  ok("another kid's page is not opened by it",q.indexOf("kkd-on")<0&&ats(q).length===0);
  await T.run('kkTouch(); kkSel("'+KID+'")'); await T.run('kkListSet("morning")'); q=T.html("content");
  ok("(back on Kid A's Morning within the idle time: still open)",/kkd-on/.test(card(q)));
  T.clock.now+=T.D.get("KK_IDLE_MS")+1000; T.D.run("kkTouch()"); await T.run('kkListSet("morning")'); q=T.html("content");
  ok("after the console's idle time it is shut again",/^<div class="kkl-card kkd" /.test(card(q))&&q.indexOf("kkd-shut")>0&&ats(q).length===0);
  await T.run('kkListSet("chores")'); q=T.html("content");
  ok("a list with nothing ticked: no card, nothing hidden",q.indexOf("kkl-card")<0&&q.indexOf("kkd")<0);

  console.log("Mom's and Dad's page");
  for(const who of ["mom","dad"]){
    await T.run('kkTouch(); kkSel("all")'); await T.run('kkTouch(); kkSel("'+who+'")');
    let p=T.html("kiosk-mom"); const sl=/<button class="kkl-tab on" onclick="kkLaneSet\('([a-z]*)'\)"/.exec(p)[1];
    ok(who+": (a list not finished) no card to tap, nothing hidden",p.indexOf("kkd")<0);
    for(let i=0;i<20;i++){ const m=/<div class="mr-step" onclick="(kkPersonToggle\('[^']*'\))"/.exec(T.html("kiosk-mom")); if(!m) break; await T.run(m[1]); }
    p=T.html("kiosk-mom"); const n=count(p,'class="mr-step done');
    ok(who+": finished — the card can be tapped and the list is shut",new RegExp('^<div class="kkl-card kkd" onclick="[^"]*kkDoneTap\\(\''+who+'\',\''+sl+'\'\\)"><b>[^<]* done</b><span class="kkd-hint">Tap to see what was done ▾</span>').test(card(p))&&p.indexOf('<div class="kkl-list kkl-steps kkd-shut">')>0&&n>0&&ats(p).length===0,card(p));
    const w2=await T.run('kkDoneTap("'+who+'","'+sl+'")'); p=T.html("kiosk-mom");
    ok(who+": a tap writes nothing and shows each finished job with its time",w2.length===0&&/kkd-on/.test(card(p))&&p.indexOf("kkd-shut")<0&&ats(p).length===n&&ats(p).every(t=>/^\d{1,2}:\d{2} [AP]M$/.test(t)),[w2,ats(p)]);
    ok(who+": the row's own tap is unchanged",count(p,'" onclick="kkPersonToggle(')===n);
    await T.run('kkDoneTap("'+who+'","'+sl+'")'); p=T.html("kiosk-mom");
    ok(who+": a tap again shuts it",p.indexOf("kkd-shut")>0&&ats(p).length===0);
    for(let i=0;i<20;i++){ const m=/<div class="mr-step done" onclick="(kkPersonToggle\('[^']*'\))"/.exec(T.html("kiosk-mom")); if(!m) break; await T.run(m[1]); }
  }

  console.log("the full app and the Kids' Corner link are not touched");
  for(const X of [F,K]){ await X.run('kcPick("'+KID+'"); kcCalSet("lists","'+KID+'")');
    for(let i=0;i<12;i++){ const m=/<div class="mr-step" onclick="(toggleMorningStep\([^"]*\))"/.exec(X.html("content")); if(!m) break; await X.run(m[1]); }
    const h=X.html("content");
    ok(X.link+": a finished Morning is the plain folded row, no card, no times",h.indexOf("kkd")<0&&h.indexOf("kkl-card")<0&&/toggleMrOpen\(/.test(h)&&X.D.run('morningComplete("'+KID+'",_todayDay)')===true); }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

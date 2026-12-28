/*
 * 🧒 KCUNIFORM — every Kids' Corner version is the full app's Kids' Corner (her ask 2026-11-30: "The full app kids' corner is
 * correct, but the kids' corner for the different versions, like general tablet and kids' corner tablet, do not work the same, and
 * they need to be uniform. Check that it's also the same for all of the different screens and links. That things in the updates
 * didn't get left off that are important." — then "Fix all").
 *
 * What was found (KIDS_CORNER_VERSIONS_2026-11-30): the Kids' Corner link (?kiosk=corner) already drew the same page. The General
 * tablet (?kiosk=general) drew its own shorter copy ("My Day"), so 📚 Study · 🎮 Games, 🏆 Trophies, 🎁 My wish list, ✨ Our plans,
 * 🧳 Our trip never reached it, and a school card's drill / sprint / match / study link did nothing there.
 *
 * What is proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js, on the made-up demo family, one device per link:
 *   1. The change is in index.html once each; taken back out, nothing of it is left (the app before = this tree minus the feature).
 *   2. Before (the feature taken out): the tablet's page for a kid lacks those buttons and its drill links are refused.
 *   3. Now: for a picked kid the General tablet, the Kids' Corner link and the full app draw the SAME page, character for
 *      character — Today, My Lists, Month — and every tap lands in the same place with the same pop-up and the same saves.
 *   4. What is the tablet's own stays: its name row (All · each kid · Mom · Dad), the All grid, Mom's and Dad's lanes — the same
 *      as before; every other page is still refused; leaving a kid's page closes their Study the way a tab tap does.
 *   5. The full app, the Kids' Corner link and Dad's link draw what they drew before.
 *   6. A day off (a vacation with everything off): the kids' names stay on the tablet under the "Day off" line, and a name opens
 *      the same page the full app draws that day.
 *   7. The Kids' Corner link shows the 4 build letters in the corner of the screen, as the tablet and Dad's link do.
 *   8. The tablet's 2-minute return waits while a kid has Study, a game or a brain break on screen, never past 15 quiet minutes; a
 *      kid's lists and school cards, the All grid and Mom's / Dad's lanes still go back after 2 minutes.
 *   9. Settings ▸ Screens & links describes the General tablet as it is now.
 * No kid or family names: the fixture is synthetic.   run: node test_kc_uniform.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const HW=require(path.join(__dirname,"test_fixtures","house_world.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const CH=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","kc_uniform_changes.json"),"utf8")).changes;
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
const text=h=>String(h||"").replace(/<[^>]+>/g,"\n").split("\n").map(s=>s.replace(/\s+/g," ").trim()).filter(Boolean).join(" | ");
const taps=h=>{ const o=[]; String(h||"").replace(/on(?:click|change|input)="([^"]*)"/g,(m,a)=>{ o.push(a); return m; }); return o; };
const firstDiff=(a,b)=>{ let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-60),i+120)+"…  vs  …"+b.slice(Math.max(0,i-60),i+120)+"…"; };

// ── 1. the change, and the same file with it taken out ──
console.log("the change in the source");
let BASE=SRC; const notIn=[], notBack=[];   // newest first: a later step may sit on an earlier one's line, so each piece is looked for just before it is taken out
CH.slice().reverse().forEach(c=>{ if(count(BASE,c[2])!==1) notIn.push(c[0]); BASE=BASE.replace(c[2],()=>c[1]); if(count(BASE,c[1])!==1) notBack.push(c[0]); });
ok("every piece of kc_uniform_changes.json is in index.html exactly once",!notIn.length,notIn);
const REST=require(path.join(__dirname,"test_fixtures","console_stays_home_out.js")).out(BASE);   // KKSIT (2026-12-28) came later and hides its button on a kid's Kids' Corner by the same class
ok("taken out, nothing of it is left",REST.indexOf("KCUNIFORM")<0&&REST.indexOf("kk-kc")<0&&BASE!==SRC);
ok("taken out one by one (newest first), each old line is back exactly once",!notBack.length,notBack);
ok("one KCUNIFORM block",count(SRC,"// KCUNIFORM_START")===1&&count(SRC,"// KCUNIFORM_END")===1);
{ const added=CH.map(c=>c[2]).join("\n").replace(/\/\/[^\n]*/g,"").replace(/\/\*[^\n]*\*\//g,"");
  ok("the change writes nothing of its own (no db, no storage)",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(/.test(added));
  ok("no kid or family names in it",!/lincoln|ellis|lucy|julian|taylor|kenzie|makenzie|andrew|caleb|zuri|howe|dewalt|burris/i.test(CH.map(c=>c[2]).join("\n"))); }
ok("the tablet is still locked to its own screens by showTab (the line is untouched)",count(SRC,'  if(_kioskR()&&t!=="schedule") return;  // \u{1F9ED} General tablet is locked to its own views')===1&&count(BASE,'  if(_kioskR()&&t!=="schedule") return;')===1);
ok("the tablet's chrome is still hidden by the same rule; #content shows only with body.kk-kc",count(SRC,"body.kioskr #md-back,body.kioskr #content{display:none!important}")===1&&count(SRC,"body.kioskr.kk-kc #content{display:block!important}")===1);
ok("one home: renderKioskView draws no Kids' Corner page of its own any more",(function(){ const a=SRC.indexOf("function renderKioskView("), b=SRC.indexOf("function kkSel("); const f=SRC.slice(a,b); return a>0&&b>a&&!/kcModeBodyHTML|kcCalToggleHTML|kcTodayHTML/.test(f.replace(/\/\/[^\n]*/g,"")); })());
ok("one toggle: kcCalToggleHTML has no shorter second form",(function(){ const a=SRC.indexOf("function kcCalToggleHTML("), b=SRC.indexOf("function kcListsHTML("); return count(SRC.slice(a,b),"return '<div")===1; })());
ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0);
const BASE_PATH=path.join(os.tmpdir(),"kc_uniform_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);
process.on("exit",()=>{ try{ fs.unlinkSync(BASE_PATH); }catch(e){} });

// ── a world: the demo family with lists, a trip near, a Seasons job; Monday 2026-11-09 10:30; ONE device opened by a link ──
const LINKS={full:"",corner:"?kiosk=corner",tablet:"?kiosk=general",dad:"?kiosk=dad"};
const KID="kid_a", KID2="kid_b";
const NEWTAPS=['"kcPlayOpen(\'drills\'','"kcPlayOpen(\'games\'',';tsToggle(\'','"wlOpen(\'','"skOpen(\'','"tkOpen(\'','"if(kcBodyTap(event))'];   // the buttons the tablet lacked, as they sit in an onclick
const LAZY=["tripjobs.js","tripkid.js","seasonkid.js","wishes.js"];   // the files a real device fetches when the button is first drawn
const loc=q=>({search:q,hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/"+q,origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}});
function seed(d,o){
  d.household=HW.household("on");
  d.calendar=d.calendar||{};
  d.calendar.vacations=Object.assign({},d.calendar.vacations,{v1:{name:"Winter trip",start:"2027-01-05",end:"2027-01-10"}});
  if(o.cal) Object.assign(d.calendar,JSON.parse(JSON.stringify(o.cal)));
  d.trips={list:{t1:{name:"Theme park",emoji:"\u{1F3A2}",vac:"v1",kids:true,who:{kid_a:true,kid_b:true,kid_c:true,kid_d:true,mom:true,dad:true}}},
    pack:{t1:{kid_a:{p01:{t:"Shirts",emoji:"\u{1F455}",n:6,bag:"case",st:"have"}}}},jobs:{t1:{j1:{t:"Strip my bed",who:"kid_a",kind:"before",days:90,stars:2}}}};
  d.seasonJobs={kid_a:{sj1:{t:"Hang the lights",show:"2026-11-09",done:false}}};
}
async function open(link,o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const d=JSON.parse(JSON.stringify(FX.db)); seed(d,o);
  const db=S.makeDb(d,clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  const index=o.base?BASE_PATH:INDEX;
  const mk=(name,dev,q)=>{ let s=12345; const M=Object.create(Math); M.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
    return S.bootDevice({name,dev,db,clock,sched,family:FX.family,indexPath:index,globals:{Math:M,location:loc(q)}}); };
  const A=mk("builder","dev_a",""); A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);                       // Sunday: week 1 builds itself
  clock.now=hm("2026-11-09",0,0)+30000; A.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",10,30); await flush(2000);
  const before=new Set(sched.intervals.keys());
  const D=LINKS[link]?mk(link,"dev_x",LINKS[link]):A;
  await flush(5000);
  if(!LINKS[link]) D.run('haMomOff(); showTab("kids");');
  LAZY.forEach(f=>D.run(fs.readFileSync(path.join(__dirname,f),"utf8")));
  // watch the page: a real class list on <body>, every element made (pop-ups), every page asked for
  D.run('var __made=[], __nav=[];(function(){ var s={}; document.body.classList={add:function(c){ s[c]=1; },remove:function(c){ delete s[c]; },toggle:function(c,v){ if(v===undefined) v=!s[c]; if(v) s[c]=1; else delete s[c]; return !!v; },contains:function(c){ return !!s[c]; }};'
    +' var c=document.createElement; document.createElement=function(t){ var e=c(t); __made.push(e); return e; };'
    +' var st=showTab; showTab=function(t,k){ var r=st(t,k); __nav.push("showTab("+t+") "+(tab===t?"went":"REFUSED, still "+tab)); return r; }; })();');
  const R={link,D,db,clock,sched,flush,A};
  R.idle=[...sched.intervals.values()].filter(t=>!before.has(t.id)&&t.ms===15000);   // the tablet's own idle watch (intervals never fire by themselves here)
  // drill / match / sprint cards on today's school day (in memory, the same on every device)
  R.cards=()=>D.run('(function(){ var src=(typeof displacedResult!=="undefined"&&displacedResult)?displacedResult.tasks:weekData.tasks; if(src.some(function(t){ return t.id==="x_drill"; })) return;'
    +' var base=src.find(function(t){ return t.who==="'+KID+'"&&effectiveDay(t)===_todayDay&&/Piano/.test(t.title); }); if(!base) return;'
    +' [["x_drill","Drills",{subjectKey:"drills"}],["x_match","Match",{subjectKey:"retrieval",retrieval:"match"}],["x_sprint","Sprint",{subjectKey:"retrieval",retrieval:"sprint"}]].forEach(function(a,i){'
    +' var t=Object.assign({},base,a[2],{id:a[0],title:a[1],time:"1:"+(10+i*10)+" PM"}); src.push(t); if(src!==weekData.tasks) weekData.tasks.push(t); }); })();');
  R.paint=()=>{ R.cards(); D.run('__HARNESS_NO_RENDER=false; try{ renderAll(); }finally{ __HARNESS_NO_RENDER=true; }'); };
  R.pick=k=>D.run(link==="tablet"?'kkSel("'+k+'")':'kcPick("'+k+'")');
  R.html=id=>D.run('document.getElementById("'+id+'").innerHTML');
  R.shown=id=>D.run('document.getElementById("'+id+'").style.display');
  R.settle=async()=>{ R.paint(); await flush(3000); R.paint(); await flush(1500); R.paint(); };
  R.home=async(mode)=>{ D.run('try{ popClose(); }catch(e){} try{ hrAskClose(); }catch(e){} try{ wlClose(); skClose(); tkClose(); }catch(e){} tsOpenKid=""; kcAddIso=null; calDaySel=null;');
    R.pick(KID); D.run('kcCalSet("'+(mode||"today")+'","'+KID+'")'); await R.settle(); };
  R.state=()=>JSON.parse(D.run('JSON.stringify({tab:tab,kcKid:kcKid,kcPlay:kcPlay&&{who:kcPlay.who,mode:kcPlay.mode,view:kcPlay.view,from:kcPlay.from},study:kcStudyKid,wl:wlKid,sk:skKid,tk:tkKid,ts:(typeof tsOpenKid!=="undefined"?tsOpenKid:null),pop:[popKid,popView],mode:kcCalGet("'+KID+'"),nav:__nav})'));
  R.pops=()=>JSON.parse(D.run('JSON.stringify(__made.filter(function(e){ return e.id; }).map(function(e){ return {id:e.id,html:e.innerHTML}; }))'));
  R.tap=async(expr)=>{ const mark=db.log.length; D.run("__made.length=0; __nav.length=0;"); let err="";
    try{ D.run('var event={stopPropagation:function(){},preventDefault:function(){},target:{closest:function(){ return null; }},currentTarget:{}}; '+expr+';'); }catch(e){ err=String(e&&e.message||e).slice(0,300); }
    await R.settle();
    return {err,state:R.state(),page:R.html("content"),pops:R.pops(),writes:db.log.slice(mark).filter(w=>w.dev===D.id).map(w=>(w.op+" "+w.path+(w.keys?" {"+w.keys.join(",")+"}":"")).replace(/-P\d+/g,"-KEY"))}; };
  return R;
}
// every tap a kid has on the page, in this order on every device: first the ones that only open something, then the ones that save
const CARD_TAP='(function(){ var b={}; var ev={currentTarget:b,target:{tagName:"DIV",parentElement:b,hasAttribute:function(){ return false; }}}; if(kcBodyTap(ev)) retrSchedGo("'+KID+'","drill"); else __nav.push("card tap: nothing"); })()';
const TAPS=[
  ["\u{1F3C6} Trophies","today",'tsToggle("'+KID+'")'],
  ["\u{1F4DA} Study","today",'kcPlayOpen("drills","'+KID+'","corner")'],
  ["\u{1F3AE} Games","today",'kcPlayOpen("games","'+KID+'","corner")'],
  ["\u{1F381} My wish list","today",'wlOpen("'+KID+'")'],
  ["✨ Our plans","today",'skOpen("'+KID+'")'],
  ["\u{1F9F3} Our trip","today",'tkOpen("'+KID+'")'],
  ["\u{1F3E6} Bank","today",'popOpen("'+KID+'","bank")'],
  ["\u{1F3EA} Store","today",'popOpen("'+KID+'","store")'],
  ["\u{1F64C} Grabs","today",'popOpen("'+KID+'","grabs")'],
  ["a list row on the stars card","today",'kcOpenList("'+KID+'","morning")'],
  ["\u{1F64B} I need Mom","today",'hrAskOpen("'+KID+'")'],
  ["a drill card's \u{1F4C2} link","today",'retrSchedGo("'+KID+'","drill")'],
  ["a match card's \u{1F4C2} link","today",'retrSchedGo("'+KID+'","match")'],
  ["a sprint card's \u{1F4C2} link","today",'retrOpenSprint("'+KID+'")'],
  ["a study link","today",'retrSchedGo("'+KID+'","study")'],
  ["the drill card itself","today",CARD_TAP],
  ["＋ Add something","today",'kcAddOpen("2026-11-09")'],
  ["a Month day","month",'calDayClick("2026-11-12")'],
  ["another kid's button in the header","today",'kcPick("'+KID2+'")'],
  ["▶ Start (a reading card's minutes)","today",'mmStart("kid_a_kid_a__reading_L0001")'],
  ["a Morning step on My Lists","lists",'toggleMorningStep("'+KID+'",0)'],
  ["a school card's ✓ box","today",'tapTask("2026d313_1")'],
  ["\u{1F9E0} Brain break","today",'bbKidStart("'+KID+'")'],
];
async function runTaps(R){ const out={}; for(const [label,mode,expr] of TAPS){ await R.home(mode); out[label]=await R.tap(expr); } return out; }
const sameTap=(a,b)=>JSON.stringify([a.err,a.state,a.page,a.pops,a.writes])===JSON.stringify([b.err,b.state,b.page,b.pops,b.writes]);
const whyTap=(a,b)=>a.err!==b.err?"error: "+a.err+" / "+b.err:JSON.stringify(a.state)!==JSON.stringify(b.state)?"state: "+JSON.stringify(a.state)+" / "+JSON.stringify(b.state):a.page!==b.page?"page "+firstDiff(a.page,b.page):JSON.stringify(a.pops)!==JSON.stringify(b.pops)?"pop-up: "+JSON.stringify(a.pops.map(p=>p.id))+" / "+JSON.stringify(b.pops.map(p=>p.id)):"saves: "+a.writes.join(";")+" / "+b.writes.join(";");

(async function(){
  // ── 2. before: the tablet's own shorter page ──
  console.log("before (the feature taken out): the General tablet's page for a kid");
  const OT=await open("tablet",{base:true}), OF=await open("full",{base:true});
  await OF.home("today"); OT.D.run('kkSel("'+KID+'")'); await OT.settle();
  const oFull=OF.html("content"), oTab=OT.html("kiosk-view");
  ok("the full app's Kids' Corner has Study, Games, Trophies, the wish list, Our plans and Our trip",NEWTAPS.slice(0,6).every(x=>oFull.indexOf(x)>=0),taps(oFull).slice(0,14));
  ok("the tablet's page had none of them",oTab.length>2000&&NEWTAPS.every(x=>oTab.indexOf(x)<0),[oTab.length,NEWTAPS.filter(x=>oTab.indexOf(x)>=0)]);
  ok("…and drew in the tablet's own box, with the tab still \"schedule\"",OT.D.get("tab")==="schedule"&&OT.shown("kiosk-view")==="block");
  { OT.cards(); const r=await OT.tap('retrSchedGo("'+KID+'","drill")');
    ok("a drill card's link was refused there (the tap did nothing)",r.state.nav.join()==="showTab(mastery) REFUSED, still schedule"&&!r.state.kcPlay,r.state.nav); }

  // ── 3. now: the same page on every link ──
  console.log("now: the same Kids' Corner on the full app, the Kids' Corner link and the General tablet");
  const F=await open("full"), K=await open("corner"), T=await open("tablet");
  ok("the tablet boots on its own screen (All, tab \"schedule\")",T.D.get("tab")==="schedule"&&T.D.get("kid")==="all"&&T.D.run("_kioskR()")===true);
  const fresh={};   // each page as first drawn, before any tap (section 5 compares these with the app before)
  for(const mode of ["today","lists","month"]){
    await F.home(mode); await K.home(mode); await T.home(mode);
    const f=F.html("content"), k=K.html("content"), t=T.html("content"); fresh[mode]={f,k};
    ok(mode+": the Kids' Corner link draws the full app's page, character for character",f.length>3000&&k===f,k===f?"":firstDiff(f,k));
    ok(mode+": the General tablet draws the full app's page, character for character",t===f,t===f?"":firstDiff(f,t));
  }
  await F.home("today"); await T.home("today");
  { const t=T.html("content");
    ok("the tablet now has Study, Games, Trophies, the wish list, Our plans (with its job) and Our trip",NEWTAPS.slice(0,6).every(x=>t.indexOf(x)>=0)&&text(t).indexOf("Our plans · \u{1F9F9} 1 job")>0&&text(t).indexOf("Our trip")>0,text(t).slice(0,400));
    ok("a kid's page is tab \"kids\" for that kid, in #content (body.kk-kc), and the tablet's own box is empty",T.D.get("tab")==="kids"&&T.D.get("kcKid")===KID&&T.D.run('document.body.classList.contains("kk-kc")')===true&&T.html("kiosk-view")===""&&T.shown("kiosk-view")==="none");
    ok("the full app and the Kids' Corner link never get that class",F.D.run('document.body.classList.contains("kk-kc")')===false&&(await K.home("today"),K.D.run('document.body.classList.contains("kk-kc")'))===false);
    const row=T.html("kiosk-kids");
    ok("the tablet keeps its own name row on top: All, each kid, Mom, Dad — the picked kid lit",text(row)==="All | Kid A | Kid B | Kid C | Kid D | Mom | Dad"&&/class="kk-btn active" onclick="kkSel\('kid_a'\)"/.test(row)&&count(row,"kk-btn active")===1,row.slice(0,300)); }
  { // Mom mode left on in this browser: still the kid's view
    for(const X of [F,K,T]){ X.D.run('haMomOn()'); await X.home("today"); }   // the same steps on every device, so their clocks stay together
    const mf=F.html("content"), mt=T.html("content");
    ok("with the Mom switch left on, the tablet's kid page is still the kid's view — the same page as the full app's Kids' Corner",F.D.run("momHereReal()")===true&&T.D.run("momHereReal()")===true&&mt===mf&&K.html("content")===mf&&mt.indexOf("hrAskOpen")>0&&mt.indexOf("mlMomPartDone")<0,[F.D.run("momHereReal()"),T.D.run("momHereReal()"),mt===mf?"":firstDiff(mf,mt)]);
    for(const X of [F,K,T]) X.D.run('haMomOff()'); }
  console.log("every tap, in the same order on each device");
  const tf=await runTaps(F), tk=await runTaps(K), tt=await runTaps(T);
  TAPS.forEach(function(x){ const l=x[0];
    ok(l+": the Kids' Corner link = the full app (place, page, pop-up, saves)",sameTap(tf[l],tk[l]),sameTap(tf[l],tk[l])?"":whyTap(tf[l],tk[l]));
    ok(l+": the General tablet = the full app (place, page, pop-up, saves)",sameTap(tf[l],tt[l]),sameTap(tf[l],tt[l])?"":whyTap(tf[l],tt[l])); });
  ok("the links that used to do nothing open in place on the tablet",tt["a drill card's \u{1F4C2} link"].state.kcPlay&&tt["a drill card's \u{1F4C2} link"].state.kcPlay.view==="drill"&&tt["a match card's \u{1F4C2} link"].state.kcPlay.view==="match"&&tt["a sprint card's \u{1F4C2} link"].state.kcPlay.view==="sprint"&&tt["a study link"].state.kcPlay.mode==="drills"&&tt["the drill card itself"].state.kcPlay.view==="drill"&&TAPS.every(x=>tt[x[0]].state.nav.join().indexOf("REFUSED")<0));
  ok("the taps did something (they are not all no-ops)",tt["\u{1F3C6} Trophies"].state.ts===KID&&tt["\u{1F381} My wish list"].state.wl===KID&&tt["✨ Our plans"].state.sk===KID&&tt["\u{1F9F3} Our trip"].state.tk===KID&&tt["\u{1F3E6} Bank"].state.pop[1]==="bank"&&tt["\u{1F64B} I need Mom"].pops.some(p=>p.id==="hr-panel")&&tt["another kid's button in the header"].state.kcKid===KID2&&tt["▶ Start (a reading card's minutes)"].writes.length===1&&tt["a Morning step on My Lists"].writes.length===2&&tt["\u{1F9E0} Brain break"].writes.length===2);
  ok("no errors on any device",TAPS.every(x=>!tf[x[0]].err&&!tk[x[0]].err&&!tt[x[0]].err)&&!F.sched.errors.length&&!K.sched.errors.length&&!T.sched.errors.length,[F.sched.errors[0],K.sched.errors[0],T.sched.errors[0]]);

  // ── 4. what is the tablet's own stays ──
  console.log("the tablet's own screens and its lock");
  { const N=await open("tablet"), O=OT;   // a fresh tablet, and the one with the feature taken out
    for(const X of [N,O]){ X.D.run('popKid=null; popView=null; kkSel("all")'); await X.settle(); }
    const allRow=O.html("kiosk-kids");
    ok("All: the same name row and the same lists grid as before",/class="kk-btn active" onclick="kkSel\('all'\)"/.test(allRow)&&N.html("kiosk-kids")===allRow&&N.html("skylight-panel")===O.html("skylight-panel")&&N.shown("skylight-panel")===O.shown("skylight-panel")&&N.D.get("tab")==="schedule");
    for(const who of ["mom","dad"]){ for(const X of [N,O]){ X.D.run('kkSel("'+who+'")'); await X.settle(); }
      ok(who+"'s lane: the same as before",N.html("kiosk-mom").length>50&&N.html("kiosk-mom")===O.html("kiosk-mom")&&N.html("kiosk-kids")===O.html("kiosk-kids")&&N.shown("kiosk-mom")==="block"&&N.D.get("tab")==="schedule"); }
    N.D.run('kkSel("'+KID+'")'); await N.settle();
    for(const t of ["mastery","moms-plan","history","pace","notebook","activities","play","supplies"]){ N.D.run('showTab("'+t+'")'); }
    ok("on a kid's page every other page is still refused",N.D.get("tab")==="kids"&&N.state().nav.length===8&&N.state().nav.every(x=>/REFUSED, still kids$/.test(x)),N.state().nav);
    N.D.run('kkSel("all")'); await N.settle(); N.D.run('__nav.length=0; showTab("kids"); showTab("mastery");');
    ok("from All, the Kids' Corner tab cannot be opened without a name (no second name screen)",N.D.get("tab")==="schedule"&&N.state().nav.every(x=>/REFUSED/.test(x)));
    // leaving a kid's page
    N.D.run('kkSel("'+KID+'"); kcPlayOpen("drills","'+KID+'","corner")'); await N.settle();
    ok("(a kid has Study open)",N.state().kcPlay&&N.state().kcPlay.mode==="drills"&&N.D.run('document.body.classList.contains("kk-kc")')===true);
    N.D.run('kkSel("mom")'); await N.settle();
    ok("Mom's name: the kid's Study closes, the tablet is back on its own screen, #content hidden again",N.D.get("tab")==="schedule"&&!N.state().kcPlay&&N.D.get("kkWho")==="mom"&&N.D.run('document.body.classList.contains("kk-kc")')===false&&N.shown("kiosk-mom")==="block");
    N.D.run('kkSel("'+KID+'"); wlOpen("'+KID+'")'); await N.settle();
    N.D.run('kkSel("all")'); await N.settle();
    ok("All: back to the lists grid, the wish list closed",N.D.get("tab")==="schedule"&&N.D.get("kid")==="all"&&N.D.get("kkTab")==="routines"&&N.state().wl===null&&N.D.run('document.body.classList.contains("kk-kc")')===false&&N.html("kiosk-kids")===allRow);
    N.D.run('kkSel("'+KID+'")'); await N.settle(); N.D.run('kkSel("'+KID2+'")'); await N.settle();
    ok("another name in the tablet's row: that kid's Kids' Corner, that name lit",N.D.get("kcKid")===KID2&&N.D.get("tab")==="kids"&&/class="kk-btn active" onclick="kkSel\('kid_b'\)"/.test(N.html("kiosk-kids"))&&count(N.html("kiosk-kids"),"kk-btn active")===1);
    N.D.run('kcPick("'+KID+'")'); await N.settle();
    ok("the Corner's own kid button switches too, and the tablet's row follows",N.D.get("kcKid")===KID&&/class="kk-btn active" onclick="kkSel\('kid_a'\)"/.test(N.html("kiosk-kids"))&&count(N.html("kiosk-kids"),"kk-btn active")===1);
    // the big Today's card (family time) open on a kid's page: a name in the tablet's row closes it
    N.D.run('kkSel("'+KID+'"); dcState={bid:"x"}; kkSel("'+KID2+'")');
    ok("a kid's name closes the big Today's card and opens that kid's page",N.D.get("dcState")===null&&N.D.get("tab")==="kids"&&N.D.get("kcKid")===KID2);
    N.D.run('dcState={bid:"x"}; kkSel("mom")'); ok("…so does Mom's",N.D.get("dcState")===null&&N.D.get("tab")==="schedule"&&N.D.get("kkWho")==="mom");
    N.D.run('kkSel("'+KID+'"); dcState={bid:"x"}; kkSel("all")'); ok("…and All",N.D.get("dcState")===null&&N.D.get("tab")==="schedule"&&N.D.get("kid")==="all");
    await N.settle();
    // the idle return
    ok("(the tablet has one idle watch; no other link has one)",N.idle.length===1&&F.idle.length===0&&K.idle.length===0,[N.idle.length,F.idle.length,K.idle.length]);
    N.D.run('kkTouch(); kkSel("'+KID+'")'); await N.settle();
    N.clock.now+=110000; N.idle[0].fn(); await N.settle();
    ok("1 min 50 s with no touch: still on the kid's page",N.D.get("tab")==="kids"&&N.D.get("kcKid")===KID);
    N.clock.now+=15000; N.idle[0].fn(); await N.settle();
    ok("2 minutes with no touch: back to All on the tablet's own screen",N.D.get("tab")==="schedule"&&N.D.get("kid")==="all"&&N.D.get("kkTab")==="routines"&&N.D.run('document.body.classList.contains("kk-kc")')===false&&N.html("kiosk-kids")===allRow);
  }

  // ── 5. the other links draw what they drew ──
  console.log("the full app, the Kids' Corner link and Dad's link are as they were");
  { const OK2=await open("corner",{base:true});
    for(const mode of ["today","lists","month"]){ await OF.home(mode); await OK2.home(mode);
      ok("the full app's "+mode+" page is the same as before",OF.html("content")===fresh[mode].f,firstDiff(OF.html("content"),fresh[mode].f));
      ok("the Kids' Corner link's "+mode+" page is the same as before",OK2.html("content")===fresh[mode].k,firstDiff(OK2.html("content"),fresh[mode].k)); }
    const DN=await open("dad"), DO=await open("dad",{base:true});
    for(const X of [DN,DO]){ X.D.run('mpSubView="dadcal"; mpCalWho="'+KID+'"; mpCalSet("today")'); await X.settle(); }
    ok("Dad's link ▸ Dad's Calendar ▸ a kid is the same as before (the kid's Today, no Study / Games buttons added)",DN.html("content").length>3000&&DN.html("content")===DO.html("content")&&DN.html("content").indexOf("kcPlayOpen")<0&&DN.D.get("tab")==="moms-plan"); }

  // ── 6. a day off: the names stay (G10) ──
  console.log("a day off (a vacation with everything off)");
  { const cal={vacations:{v1:{name:"Winter trip",start:"2027-01-05",end:"2027-01-10"},v2:{name:"Beach week",start:"2026-11-09",end:"2026-11-13",pause:"all"}}};
    const N=await open("tablet",{cal}), O=await open("tablet",{cal,base:true}), FF=await open("full",{cal});
    for(const X of [N,O]) X.paint();
    const LINE="Day off \u2014 no lists today \u{1F389}";
    ok("(today is a day off: no lists at all)",N.D.run("activeSlots().length")===0&&FF.D.run("activeSlots().length")===0);
    ok("before: the line replaced the names — nobody could open their Kids' Corner here",text(O.html("kiosk-kids"))===LINE&&O.html("kiosk-kids").indexOf("kkSel(")<0);
    ok("now: the line on its own row, then each kid's name — no All, no Mom, no Dad",text(N.html("kiosk-kids"))===LINE+" | Kid A | Kid B | Kid C | Kid D"&&taps(N.html("kiosk-kids")).join()==="kkSel('kid_a'),kkSel('kid_b'),kkSel('kid_c'),kkSel('kid_d')"&&/^<div style="flex:0 0 100%;/.test(N.html("kiosk-kids"))&&N.D.run('document.getElementById("kiosk-kids").style.flexWrap')==="wrap",N.html("kiosk-kids").slice(0,300));
    ok("…nothing lit until a name is tapped, and the lists grid stays hidden",count(N.html("kiosk-kids"),"kk-btn active")===0&&N.shown("skylight-panel")==="none");
    await N.home("today"); await FF.home("today");
    ok("a name opens that kid's Kids' Corner — the same page the full app draws on a day off",N.D.get("tab")==="kids"&&N.html("content").length>2000&&N.html("content")===FF.html("content")&&text(N.html("content")).indexOf("No school today \u2014 Beach week")>0,firstDiff(FF.html("content"),N.html("content")));
    ok("…with that name lit, the line still on top",/class="kk-btn active" onclick="kkSel\('kid_a'\)"/.test(N.html("kiosk-kids"))&&text(N.html("kiosk-kids")).indexOf(LINE)===0);
    N.clock.now+=125000; N.idle[0].fn(); await N.settle();
    ok("2 quiet minutes: back to the day-off screen, the names still there",N.D.get("tab")==="schedule"&&N.D.get("kid")==="all"&&text(N.html("kiosk-kids"))===LINE+" | Kid A | Kid B | Kid C | Kid D"&&count(N.html("kiosk-kids"),"kk-btn active")===0);
    ok("on a day with lists the row is one line again (no wrap)",!T.D.run('document.getElementById("kiosk-kids").style.flexWrap')&&(T.paint(),text(T.html("kiosk-kids")))==="All | Kid A | Kid B | Kid C | Kid D | Mom | Dad");
  }

  // ── 7. the build letters on the Kids' Corner link (K2) ──
  console.log("the build letters");
  { const OK3=await open("corner",{base:true}), DD=await open("dad");
    const fp=X=>{ X.D.run("paintBuildFp()"); return [X.D.run('document.getElementById("build-fp").style.display'),X.D.run('document.getElementById("build-fp").textContent')]; };
    const want=K.D.run("buildFp()");
    ok("before: the Kids' Corner link showed them nowhere (no header there, and the corner letters were off)",fp(OK3)[0]==="none");
    ok("now: the Kids' Corner link shows this device's 4 letters in the corner",/^[0-9A-Z]{4}$/.test(want)&&fp(K).join()==="block,"+want,fp(K));
    ok("the tablet and Dad's link show them as before; the full app keeps them in its header only",fp(T)[0]==="block"&&fp(DD)[0]==="block"&&fp(F)[0]==="none");
  }

  // ── 8. the idle return waits for a sitting, a game or a brain break (G14) ──
  console.log("the 2-minute return");
  { const N=await open("tablet");
    const quiet=async ms=>{ N.clock.now+=ms; N.idle[0].fn(); await N.settle(); };
    const where=()=>N.D.get("tab")+"/"+N.D.get("kid")+"/"+(N.state().kcPlay?N.state().kcPlay.mode:"-");
    ok("the hold is 15 minutes at most, and reads only",N.D.get("KK_HOLD_MS")===900000&&N.D.get("KK_IDLE_MS")===120000&&!/=[^=]|\+\+|--/.test(SRC.slice(SRC.indexOf("function kkHold("),SRC.indexOf("\n",SRC.indexOf("function kkHold("))).replace(/===|!==/g,"")));
    N.D.run('kkTouch(); kkSel("'+KID+'"); kcPlayOpen("drills","'+KID+'","corner")'); await N.settle();
    await quiet(130000); ok("Study open, 2 min 10 s quiet: still on the kid's Study",where()==="kids/"+KID+"/drills",where());
    await quiet(760000); ok("…14 min 50 s quiet: still there",where()==="kids/"+KID+"/drills",where());
    await quiet(20000);  ok("…15 min 10 s quiet: back to All, the Study closed (a sitting is kept, as a tab tap keeps it)",where()==="schedule/all/-"&&N.D.get("kkTab")==="routines",where());
    N.D.run('kkTouch(); kkSel("'+KID+'"); kcPlayOpen("games","'+KID+'","corner")'); await N.settle();
    await quiet(200000); ok("a game open, 3 min 20 s quiet: still there",where()==="kids/"+KID+"/games",where());
    N.D.run('kkTouch(); kkSel("'+KID+'"); retrSchedGo("'+KID+'","drill")'); await N.settle();
    await quiet(200000); ok("a card's drill open, 3 min 20 s quiet: still there",where()==="kids/"+KID+"/card",where());
    N.D.run('kkTouch(); kkSel("'+KID+'"); bbKidStart("'+KID+'")'); await N.settle();
    ok("(a brain break is running for the picked kid)",N.D.run('!!bbActive("'+KID+'")')===true&&!N.state().kcPlay);
    await quiet(300000); ok("a brain break running, 5 quiet minutes: still on the kid's page",where()==="kids/"+KID+"/-",where());
    N.db.api("dev_other").ref("brainBreaks/"+KID+"/active").remove(); await N.flush(2000);
    await quiet(15000);  ok("the break over: the next look sends the tablet back to All",N.D.run('!!bbActive("'+KID+'")')===false&&where()==="schedule/all/-",where());
    N.D.run('kkTouch(); kkSel("'+KID+'"); kcCalSet("lists","'+KID+'")'); await N.settle();
    await quiet(110000); ok("a kid's lists (the check-offs the 2 minutes protect), 1 min 50 s: still there",where()==="kids/"+KID+"/-");
    await quiet(15000);  ok("…2 minutes: back to All — not held",where()==="schedule/all/-",where());
    N.D.run('kkTouch(); kkSel("mom")'); await N.settle();
    await quiet(125000); ok("Mom's lane: back to All after 2 minutes, as before",where()==="schedule/all/-"&&N.D.get("kkWho")===null);
  }

  // ── 9. the words on Screens & links (G15) ──
  console.log("Screens & links");
  { F.D.run("haMomOn()"); const h=text(F.D.run("hqLinksCard()")), o=(OF.D.run("haMomOn()"),text(OF.D.run("hqLinksCard()"))); F.D.run("haMomOff()"); OF.D.run("haMomOff()");
    const NEW="Everyone\u2019s lists; tap your name for your lists, then \u{1F9D2} My corner for your Kids\u2019 Corner; plus Mom and Dad chore lanes", OLD="Kids: Routines \u00b7 Points \u00b7 Store (Skylight-style, pick your name); plus Mom and Dad chore lanes";
    ok("the General Console's line says what it is now (KKQUICK 2026-12-09: renamed, a name opens the lists first)",h.indexOf("General Console | "+NEW)>0&&h.indexOf("Routines \u00b7 Points \u00b7 Store")<0,h.slice(0,500));
    ok("nothing else on the card changed (the same card with that one line put back)",h.split("General Console | "+NEW).join("General tablet | "+OLD)===o&&o.indexOf(OLD)>0);
  }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

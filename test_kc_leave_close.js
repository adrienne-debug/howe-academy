/*
 * 🧹 KCLEAVECLOSE — leaving Kids' Corner by any tab closes a kid's 🧳 Our trip, ✨ Our plans and 🏆 trophy shelf, the way a tab tap
 * already closes the wish list (her "Yes, fix it" 2026-12-02).
 *
 * The gap (Kids' Corner link walk, 2026-12-02): a kid opens Our trip or Our plans, taps another tab, taps back to Kids' Corner and
 * lands on the trip / plans page again instead of the Corner's front page (seen on screen); the trophy shelf the same (from the code).
 *
 * What is proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js on the made-up demo family, one device per link:
 *   1. The change is one marked block inside showTab, right after the wish-list line and before the paint; taken out, the file is
 *      the app before (origin/main, while the block is not merged there yet).
 *   2. Before (the block taken out): after a tab away and back, each page is still open. Now: the Corner's front page, each page
 *      closed by its own close (the trip and plans listeners stopped). The wish list closes as before.
 *   3. Tapping Kids' Corner while inside one of them lands on the front page too (new for these three; the wish list already did).
 *   4. Nothing is written by the close; ?dryrun=1 writes nothing. With none of them open a tab tap gives exactly what it gave before.
 *   5. The General tablet's All button leaves a kid's page through showTab, so it closes them there too.
 * No kid or family names: the fixture is synthetic.   run: node test_kc_leave_close.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os"), cp=require("child_process");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };

// ── 1. the change, and the same file with it taken out ──
console.log("the change in the source");
const B0=SRC.indexOf("  // KCLEAVECLOSE_START"), B1=SRC.indexOf("  // KCLEAVECLOSE_END");
const BLOCK=(B0>=0&&B1>B0)?SRC.slice(B0,B1+"  // KCLEAVECLOSE_END\n".length):"";
const WL_LINE='  if(typeof wlClose==="function") wlClose();   // \u{1F381} WISHES: …and closes a kid\'s wish list (its listener stops)\n';
const NEXT_LINE='  if(typeof mdFrameTab!=="undefined"){';
ok("one KCLEAVECLOSE block",count(SRC,"// KCLEAVECLOSE_START")===1&&count(SRC,"// KCLEAVECLOSE_END")===1&&BLOCK.length>0);
const ST0=SRC.indexOf("function showTab("), ST1=SRC.indexOf("\n}\n",ST0);
ok("it sits inside showTab, right after the wish-list line, before the paint",B0>ST0&&B1<ST1&&count(SRC,WL_LINE+BLOCK+NEXT_LINE)===1&&SRC.indexOf("renderAll();",B1)<ST1);
const code=BLOCK.replace(/\/\/[^\n]*/g,"").split("\n").map(l=>l.trim()).filter(Boolean).join("\n");
ok("three lines: the trip's own close, the plans' own close, the shelf cleared (no tsToggle, so no second paint)",
  code==='if(typeof tkClose==="function") tkClose();\nif(typeof skClose==="function") skClose();\nif(typeof tsOpenKid!=="undefined") tsOpenKid="";', code);
ok("no write, no timer, no listener, no paint in it",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.push\(|\.on\(|setTimeout|setInterval|renderAll|tsToggle/.test(code));
const BASE=SRC.replace(BLOCK,"");
ok("taken out, nothing of it is left",BASE.indexOf("KCLEAVECLOSE")<0&&count(BASE,WL_LINE+NEXT_LINE)===1&&BASE!==SRC);
{ let main=null; try{ main=cp.execFileSync("git",["show","origin/main:index.html"],{cwd:__dirname,encoding:"utf8",maxBuffer:1<<28,stdio:["ignore","pipe","ignore"]}); }catch(e){ main=null; }
  if(main===null) console.log("  (origin/main not readable here — the tree-minus-the-feature check is skipped)");
  else if(main.indexOf("// KCLEAVECLOSE_START")>=0) console.log("  (origin/main already holds the block — the tree-minus-the-feature check is for the branch before its merge)");
  else ok("this tree minus the block is origin/main's index.html, byte for byte",BASE===main,{base:BASE.length,main:main.length}); }
ok("the closes it calls and the Corner's own open checks are as they were",
  count(SRC,'function tkOn(k){ if(tkKid&&(tkKid!==k||tab!=="kids")) tkClose(); return tkKid===k; }')===1&&
  count(SRC,'function tkClose(){ if(tkKid){ tkKid=null; try{ tripKidStop(); }catch(e){} } }')===1&&
  count(SRC,'function skOn(k){ if(skKid&&(skKid!==k||typeof tab==="undefined"||tab!=="kids")) skClose(); return !!skKid&&skKid===k; }')===1&&
  count(SRC,'function skClose(){ if(!skKid) return; skKid=null; skJobN={}; try{ if(window.seasonKidStop) seasonKidStop(); }catch(e){} }')===1&&
  count(SRC,'function wlOn(k){ if(wlKid&&(wlKid!==k||typeof tab==="undefined"||tab!=="kids")) wlClose(); return !!wlKid&&wlKid===k; }')===1&&
  count(SRC,'function tsToggle(k){ tsOpenKid=(tsOpenKid===k)?"":k; try{ renderAll(); }catch(e){} }')===1);
ok("no kid or family names in it",!/lincoln|ellis|lucy|julian|taylor|kenzie|makenzie|andrew|caleb|zuri|howe|dewalt|burris|sara\b/i.test(BLOCK+fs.readFileSync(__filename,"utf8").replace(/no kid or family names in it",!\/[^\n]*/,"")));
ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0);
const BASE_PATH=path.join(os.tmpdir(),"kc_leave_close_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);
process.on("exit",()=>{ try{ fs.unlinkSync(BASE_PATH); }catch(e){} });

// ── a world: the demo family, a trip near, a Seasons job; Monday 2026-11-09 10:30; ONE device opened by a link ──
const LINKS={full:"",fullDry:"?dryrun=1",tablet:"?kiosk=general",corner:"?kiosk=corner"};
const KID="kid_a";
const LAZY=["tripjobs.js","tripkid.js","seasonkid.js","wishes.js"];
const loc=q=>({search:q,hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/"+q,origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}});
function seed(d){
  d.calendar=d.calendar||{};
  d.calendar.vacations=Object.assign({},d.calendar.vacations,{v1:{name:"Winter trip",start:"2027-01-05",end:"2027-01-10"}});
  d.trips={list:{t1:{name:"Theme park",emoji:"\u{1F3A2}",vac:"v1",kids:true,who:{kid_a:true,kid_b:true,kid_c:true,kid_d:true,mom:true,dad:true}}},
    pack:{t1:{kid_a:{p01:{t:"Shirts",emoji:"\u{1F455}",n:6,bag:"case",st:"have"}}}},jobs:{t1:{j1:{t:"Strip my bed",who:"kid_a",kind:"before",days:90,stars:2}}}};
  d.seasonJobs={kid_a:{sj1:{t:"Hang the lights",show:"2026-11-09",done:false}}};
}
// a trip day: the same break, made a trip (pause "trip") that is on today (Monday 2026-11-09, day 1 of 3) — the trip face is on
function seedTripDay(d){ d.calendar.vacations.v1={name:"Winter trip",start:"2026-11-09",end:"2026-11-11",pause:"trip"}; }
// every close and stop is counted (calls go through the global names, as showTab's own lines do)
const WATCH='var __calls=[];(function(){'
  +' ["tkClose","skClose","wlClose","tsToggle","tripKidStop","seasonKidStop","wishesStop"].forEach(function(n){ var f=globalThis[n]; if(typeof f!=="function") return; globalThis[n]=function(){ __calls.push(n); return f.apply(this,arguments); }; });'
  +' })();';
async function open(link,o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const d=JSON.parse(JSON.stringify(FX.db)); seed(d); if(o.tripDay) seedTripDay(d);
  const db=S.makeDb(d,clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  const index=o.base?BASE_PATH:INDEX;
  const mk=(name,dev,q)=>{ let s=12345; const M=Object.create(Math); M.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
    return S.bootDevice({name,dev,db,clock,sched,family:FX.family,indexPath:index,globals:{Math:M,location:loc(q)}}); };
  const A=mk("builder","dev_a",""); A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",0,0)+30000; A.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",10,30); await flush(2000);
  const D=mk(link,"dev_x",LINKS[link]);
  await flush(5000);
  if(link.indexOf("full")===0) D.run('haMomOff(); showTab("kids");');
  LAZY.forEach(f=>D.run(fs.readFileSync(path.join(__dirname,f),"utf8")));
  D.run(WATCH);
  const R={link,D,db,clock,sched,flush};
  R.paint=()=>D.run('__HARNESS_NO_RENDER=false; try{ renderAll(); }finally{ __HARNESS_NO_RENDER=true; }');
  R.settle=async()=>{ R.paint(); await flush(3000); R.paint(); };
  R.tap=async t=>{ D.run('__HARNESS_NO_RENDER=false; try{ showTab("'+t+'"); }finally{ __HARNESS_NO_RENDER=true; }'); await flush(3000); R.paint(); };
  R.pick=async k=>{ D.run(link==="tablet"?'kkTouch(); kkSel("'+k+'"); kcCalSet("today","'+k+'")':'kcPick("'+k+'")'); await R.settle(); };
  R.content=()=>D.run('document.getElementById("content").innerHTML');
  R.calls=()=>D.run('__calls.slice()');
  R.reset=()=>D.run('__calls.length=0;');
  R.writes=mark=>db.log.slice(mark).filter(w=>w.dev===D.id).map(w=>w.op+" "+w.path);
  R.ears=re=>db.listeners.filter(l=>l.dev===D.id&&re.test(l.path)).map(l=>l.path);
  R.st=()=>JSON.parse(D.run('JSON.stringify({tab:tab,kcKid:kcKid,tk:tkKid,sk:skKid,ts:tsOpenKid,wl:wlKid,play:kcPlay?kcPlay.mode:null})'));
  // the Corner's front page: Today | My Lists | Month and the kid's 🎁 wish-list button; not a page drawn in their place
  R.front=()=>{ const h=R.content(); return h.indexOf("kcCalSet('today','"+KID+"')")>=0&&h.indexOf("wlOpen('"+KID+"')")>=0; };
  return R;
}
// the three pages, plus the wish list (already closed by a tab tap): [name, how it opens, is it open?, its own close, its listener stop, its listener paths]
const PAGES=[
  ["\u{1F9F3} Our trip",'tkOpen("'+KID+'")',s=>s.tk===KID,"tkClose","tripKidStop",/^trips\//],
  ["✨ Our plans",'skOpen("'+KID+'")',s=>s.sk===KID,"skClose","seasonKidStop",/^season/],
  ["\u{1F3C6} the trophy shelf",'tsToggle("'+KID+'")',s=>s.ts===KID,null,null,null],
  ["\u{1F381} the wish list",'wlOpen("'+KID+'")',s=>s.wl===KID,"wlClose","wishesStop",/^wishes\//],
];
const shelfOn=R=>R.content().indexOf("’s Trophy Shelf</div>")>=0;   // the shelf's own heading (tsShelfHTML), drawn only while it is open

(async function(){
  // ── 2. a tab away and back ──
  console.log("each page open, a tab tap away, then Kids' Corner again (the full app)");
  const N=await open("full"), O=await open("full",{base:true});
  for(const [name,how,isOpen,closer,stopper,earRe] of PAGES){
    for(const X of [N,O]){ await X.pick(KID); X.D.run(how); await X.settle(); }
    const sn0=N.st(), so0=O.st();
    if(!isOpen(sn0)||!isOpen(so0)){ ok(name+": (opens in the Corner)",false,{now:sn0,before:so0}); continue; }
    ok(name+": (open: "+(closer?"the front page is not drawn":"the shelf is drawn")+(earRe?", its listener is on":"")+")",(closer?!N.front():shelfOn(N))&&(!earRe||N.ears(earRe).length>0),{front:N.front(),ears:earRe?N.ears(earRe):null});
    N.reset(); O.reset();
    const mark=N.db.log.length;
    for(const X of [N,O]){ await X.tap("schedule"); }
    const away=N.st();
    for(const X of [N,O]){ await X.tap("kids"); }
    const sn=N.st(), so=O.st();
    if(name.indexOf("wish")<0) ok(name+": before — back on Kids' Corner it is still open",isOpen(so)&&so.tab==="kids",so);
    else ok(name+": before — already closed by the tab tap (unchanged)",!isOpen(so)&&O.front(),so);
    ok(name+": now — closed as soon as the tab is tapped",!isOpen(away)&&away.tab==="schedule",away);
    ok(name+": now — back on Kids' Corner: the Corner's front page",sn.tab==="kids"&&sn.kcKid===KID&&!sn.tk&&!sn.sk&&!sn.ts&&!sn.wl&&N.front()&&!shelfOn(N),{st:sn,front:N.front()});
    if(!closer) ok(name+": before — the shelf is still drawn on the Corner",shelfOn(O));
    if(closer) ok(name+": its own close ran, and stopped its listener",N.calls().indexOf(closer)>=0&&N.calls().indexOf(stopper)>=0&&N.ears(earRe).length===0,{calls:N.calls(),ears:N.ears(earRe)});
    else ok(name+": cleared with no extra paint (tsToggle not called)",N.calls().indexOf("tsToggle")<0&&!shelfOn(N),N.calls());
    ok(name+": nothing written",N.writes(mark).length===0,N.writes(mark));
    O.D.run('try{ tkClose(); skClose(); wlClose(); }catch(e){} tsOpenKid="";'); await O.settle();
  }

  // ── 3. Kids' Corner tapped while inside one ──
  console.log("the Kids' Corner tab tapped while inside one");
  for(const [name,how,isOpen] of PAGES){
    for(const X of [N,O]){ await X.pick(KID); X.D.run(how); await X.settle(); }
    for(const X of [N,O]){ await X.tap("kids"); }
    const sn=N.st(), so=O.st();
    if(name.indexOf("wish")<0) ok(name+": before — it stayed open",isOpen(so),so);
    ok(name+": now — the Corner's front page",sn.tab==="kids"&&!isOpen(sn)&&N.front()&&!shelfOn(N),{st:sn,front:N.front()});
    O.D.run('try{ tkClose(); skClose(); wlClose(); }catch(e){} tsOpenKid="";'); await O.settle();
  }

  // ── 4. ?dryrun=1, and nothing open ──
  console.log("?dryrun=1, and a tab tap with nothing open");
  { const Dr=await open("fullDry"); const m=Dr.db.log.length;
    for(const [name,how,isOpen] of PAGES){ await Dr.pick(KID); Dr.D.run(how); await Dr.settle(); await Dr.tap("moms-plan"); await Dr.tap("kids");
      ok("?dryrun=1: "+name+" closes, the front page shows",!isOpen(Dr.st())&&Dr.front(),Dr.st()); }
    ok("?dryrun=1: nothing written",Dr.writes(m).length===0,Dr.writes(m));
    const A=await open("full"), B=await open("full",{base:true});
    for(const X of [A,B]){ await X.pick(KID); }
    const trail=[];
    for(const t of ["schedule","kids","moms-plan","kids","kids"]){
      for(const X of [A,B]) await X.tap(t);
      trail.push([t,JSON.stringify(A.st())===JSON.stringify(B.st()),A.content()===B.content()]);
    }
    ok("nothing open: each tab tap gives the same state and the same page as before",trail.every(r=>r[1]&&r[2]),trail);
    ok("nothing open: no close called it didn't before (the closes find nothing to close)",A.calls().filter(c=>/Stop$/.test(c)).length===0,A.calls());
  }

  // ── 5. the General tablet's All button ──
  console.log("the General tablet: All from a kid's page");
  { const T=await open("tablet"), U=await open("tablet",{base:true});
    for(const [name,how,isOpen] of PAGES.slice(0,3)){
      for(const X of [T,U]){ await X.pick(KID); X.D.run(how); await X.settle(); X.D.run('kkTouch(); kkSel("all")'); await X.settle(); }
      ok(name+": before — still open behind All",isOpen(U.st()),U.st());
      ok(name+": now — All closes it (showTab), so the kid's name opens the front page",!isOpen(T.st())&&T.st().tab==="schedule",T.st());
      for(const X of [T,U]){ await X.pick(KID); }
      ok(name+": now — the kid's name again: the Corner's front page",T.st().tab==="kids"&&!isOpen(T.st())&&T.front(),T.st());
      U.D.run('try{ tkClose(); skClose(); }catch(e){} tsOpenKid="";'); await U.settle();
    }
  }

  // ── 6. a trip day (the hub's question 2026-12-02; no change to the trip face asked or made) ──
  // On a trip day tfKid (TRIPFACE) opens the kid's Our trip page by itself, once a day per kid per device (_tfKA). The new lines
  // close it like any open trip page; the once-a-day open has already fired, so it does not come back by itself — the kid sees the
  // Corner's front page with its 🧳 Our trip button (one tap reopens the page).
  console.log("a trip day (trip face on): the trip page that opened by itself");
  ok("the trip face's once-a-day open is unchanged",count(SRC,'  if(_tfKA[k]!==t&&!tkKid&&!wlKid&&!skKid&&!kcPlay&&areaOn("trips")&&window.tripKidTile){ const v=tkVac(); if(v.length&&tripKidTile(k,v)){ _tfKA[k]=t; tkKid=k; } }\n')===1&&count(SRC,"var _tfReg, _tfHid=0, _tfKA={};")===1);
  const tile=X=>X.content().indexOf("tkOpen('"+KID+"')")>=0;   // the 🧳 Our trip button on the front page
  const tripPage=X=>X.st().tk===KID&&!X.front();
  { const N6=await open("full",{tripDay:true}), O6=await open("full",{tripDay:true,base:true});
    ok("main app: (the trip face is on)",N6.D.run("tripFaceOn()")===true&&O6.D.run("tripFaceOn()")===true);
    for(const X of [N6,O6]) await X.pick(KID);
    ok("main app: the kid's Corner opens on the trip page by itself (both trees)",tripPage(N6)&&tripPage(O6)&&N6.D.run("_tfKA."+KID)===N6.D.run("_amToday()"),[N6.st(),O6.st()]);
    for(const X of [N6,O6]){ await X.tap("moms-plan"); await X.tap("kids"); }
    ok("main app: before \u2014 a tab away and back: still the trip page",tripPage(O6),O6.st());
    ok("main app: now \u2014 a tab away and back: the Corner's front page with the Our trip button (the once-a-day open does not fire again)",
      N6.st().tab==="kids"&&!N6.st().tk&&N6.front()&&tile(N6),{st:N6.st(),front:N6.front(),tile:tile(N6)});
    N6.D.run('tkOpen("'+KID+'")'); await N6.settle();
    ok("main app: now \u2014 the Our trip button opens it again",tripPage(N6),N6.st()); }
  { const T6=await open("tablet",{tripDay:true}), U6=await open("tablet",{tripDay:true,base:true});
    for(const X of [T6,U6]){ await X.pick(KID); }
    ok("General tablet: the kid's name opens the trip page by itself (both trees)",tripPage(T6)&&tripPage(U6),[T6.st(),U6.st()]);
    for(const X of [T6,U6]){ X.D.run('kkTouch(); kkSel("all")'); await X.settle(); await X.pick(KID); }
    ok("General tablet: before \u2014 All, then the name: still the trip page",tripPage(U6),U6.st());
    ok("General tablet: now \u2014 All, then the name: the front page with the Our trip button",!T6.st().tk&&T6.front()&&tile(T6),T6.st());
    for(const X of [T6,U6]){ X.D.run('tkOpen("'+KID+'")'); await X.settle(); X.clock.now+=125000; [...X.sched.intervals.values()].filter(t=>t.ms===15000).forEach(t=>{ try{ t.fn(); }catch(e){} }); await X.settle(); await X.pick(KID); }
    ok("General tablet: the 2-minute return (already live): the name then opens the front page on both trees",
      !T6.st().tk&&T6.front()&&tile(T6)&&!U6.st().tk&&U6.front()&&tile(U6),[T6.st(),U6.st()]); }
  { const C6=await open("corner",{tripDay:true}), K6=await open("corner",{tripDay:true,base:true});
    for(const X of [C6,K6]) await X.pick(KID);
    ok("Kids' Corner link: the kid's Corner opens on the trip page by itself (both trees)",tripPage(C6)&&tripPage(K6),[C6.st(),K6.st()]);
    for(const X of [C6,K6]){ await X.pick("kid_b"); }
    ok("Kids' Corner link: another kid's button: that kid's own trip page opens by itself, once (both trees)",C6.st().tk==="kid_b"&&K6.st().tk==="kid_b",[C6.st(),K6.st()]);
    for(const X of [C6,K6]){ await X.pick(KID); }
    ok("Kids' Corner link: back to the first kid: the front page with the Our trip button \u2014 the same on both trees (the kid buttons don't go through showTab)",
      !C6.st().tk&&C6.front()&&tile(C6)&&JSON.stringify(C6.st())===JSON.stringify(K6.st())&&C6.content()===K6.content(),[C6.st(),K6.st()]); }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

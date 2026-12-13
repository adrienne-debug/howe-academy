/*
 * 🧭 KKRETURNCLOSE — the General tablet's 2-minute return closes what the last kid left open (her "Yes, fix it" 2026-12-02, to
 * "Fix the General tablet's 2-minute return so it closes what the last kid left open?").
 *
 * The live gap (Kids' Corner link walk, 2026-12-02): on ?kiosk=general the return went back to "All" UNDERNEATH while the kid's
 * list pop-up, Bank / Store (+ its "Is this …?" buy ask) / Grabs, 🙋 I need Mom, the notebook, a workbook page, 🎨 Draw or the unit
 * activities sheet stayed on top — the next kid's tick, buy or "I did it" landed on the first kid. Trip / plans / trophy shelf stayed
 * open behind and came back on the next tap of that kid's name.
 *
 * What is proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js on the made-up demo family, one device per link:
 *   1. The change is one marked block + one line in kkArm's return; taken out, the file is the app before (the baseline).
 *      (The unit sheet's own content is a stand-in here: the close is what is tested, not the sheet.)
 *   2. Before (baseline): after 2 quiet minutes each thing is still open. Now: each is closed, with its own close, and the tablet
 *      is on All. The next kid's name / the same kid's name opens the Corner's front page (no trip, plans or shelf).
 *   3. A Store buy ask, a ✓ Mark Done ask and a list pop-up left open can't be answered for the first kid after the return.
 *   4. The notebook / a workbook page save their unsaved ink exactly as their ✕ does (same paths); ?dryrun=1 writes nothing.
 *      A scratch whiteboard writes nothing. An Editor-in-Chief page doesn't reopen its menu over the tablet.
 *   5. One close that throws can't stop the rest; a close in a lazy file (draw.js, eic.js) is called only when that file is loaded.
 *   6. Study / Games / a brain break hold the return exactly as before (nothing closed while held; closed once the hold ends).
 *   7. The full app, the Kids' Corner link and Dad's link: the same steps give the same state as the baseline; kkCloseAll does
 *      nothing there even if called.
 * No kid or family names: the fixture is synthetic.   run: node test_kk_return_close.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
// KKOPENHOLD (her "Yes, build it" 2026-12-02): an open notebook / workbook / Draw now holds the return up to 15 quiet minutes, so where
// one of those is open the quiet time here is past the hold (15 min 5 s) — what the return then closes, and how, is unchanged.
const PAST_HOLD=905000;

// ── 1. the change, and the same file with it taken out ──
console.log("the change in the source");
const A0=SRC.indexOf("// KKRETURNCLOSE_START"), A1=SRC.indexOf("// KKRETURNCLOSE_END");
const BLOCK=(A0>=0&&A1>A0)?SRC.slice(A0,A1+"// KKRETURNCLOSE_END\n".length):"";
const RET_LINE='    if(idle>=KK_IDLE_MS){ kid="all"; kkWho=null; kkTab="routines"; if(tab!=="schedule") showTab("schedule"); else renderAll(); }   // KCUNIFORM: off a kid\'s Kids\' Corner the way a tab tap leaves it\n';
const CALL_NEW="    if(idle>=KK_IDLE_MS) kkCloseAll();   // KKRETURNCLOSE: and close what the last kid left open \u2014 same turn, so no paint or tap comes between (this tablet only)\n";
ok("one KKRETURNCLOSE block",count(SRC,"// KKRETURNCLOSE_START")===1&&count(SRC,"// KKRETURNCLOSE_END")===1&&BLOCK.length>0);
ok("kkCloseAll is called once, from kkArm's 2-minute return only, on its own line right after KCUNIFORM's return (whose lines stay byte-for-byte as they were)",count(SRC,"kkCloseAll();")===1&&count(SRC,"function kkCloseAll(")===1&&count(SRC,CALL_NEW)===1&&count(SRC,RET_LINE+CALL_NEW)===1&&
  SRC.indexOf(CALL_NEW)>SRC.indexOf("function kkArm(")&&SRC.indexOf(CALL_NEW)<SRC.indexOf("// ── WEEK STRIP"));
// KCLEAVECLOSE (her "Yes, fix it" 2026-12-02): a tab tap — and so this return's showTab("schedule") — now closes trip / plans / shelf
// itself; "before" is the app without either fix, so that block comes out of the baseline too.
const L0=SRC.indexOf("  // KCLEAVECLOSE_START"), L1=SRC.indexOf("  // KCLEAVECLOSE_END");
const LEAVE=(L0>=0&&L1>L0)?SRC.slice(L0,L1+"  // KCLEAVECLOSE_END\n".length):"";
const BASE=SRC.replace(LEAVE,"").replace(BLOCK,"").replace(CALL_NEW,"");
ok("taken out, nothing of it is left",BASE.indexOf("KKRETURNCLOSE")<0&&BASE.indexOf("kkCloseAll")<0&&BASE!==SRC);
const fnBody=BLOCK.slice(BLOCK.indexOf("function kkCloseAll("));
const code=fnBody.replace(/\/\/[^\n]*/g,"");
ok("it writes nothing of its own (no db, no storage)",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.push\(|\.transaction\(/.test(code));
ok("it never loads a file to close it (no script tags, no lazy loaders)",!/createElement|\.src\s*=|_lazy|Load\(|import\(/.test(code));
ok("it closes nothing by hand — every close is that thing's own (no .remove() / innerHTML in it)",!/\.remove\(\)|innerHTML|removeChild/.test(code));
ok("each close in its own try",(code.match(/\bt\(function\(\)\{/g)||[]).length>=14);
ok("only on the General tablet",/if\(typeof document==="undefined"\|\|!_kioskR\(\)\) return;/.test(code));
ok("the timer, the hold and what counts as busy are untouched",
  count(SRC,"const KK_IDLE_MS=120000;")===1&&count(SRC,"const KK_HOLD_MS=900000;")===1&&
  count(SRC,'function kkHold(){ try{ return tab==="kids"&&(!!kcPlay||!!bbActive(kcKid)); }catch(e){ return false; } }')===1&&
  count(SRC,"    if(idle<KK_HOLD_MS&&kkHold()) return;")===1);
const SRC_NL=SRC.replace(LEAVE,"");
ok("showTab is untouched (apart from the KCLEAVECLOSE lines)",LEAVE.length>0&&SRC_NL.slice(SRC_NL.indexOf("function showTab("),SRC_NL.indexOf("function showTab(")+4000)===BASE.slice(BASE.indexOf("function showTab("),BASE.indexOf("function showTab(")+4000));
ok("no kid or family names in it",!/lincoln|ellis|lucy|julian|taylor|kenzie|makenzie|andrew|caleb|zuri|howe|dewalt|burris|sara\b/i.test(BLOCK+fs.readFileSync(__filename,"utf8").replace(/no kid or family names in it",!\/[^\n]*/,"")));
ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0);
const BASE_PATH=path.join(os.tmpdir(),"kk_return_close_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);
process.on("exit",()=>{ try{ fs.unlinkSync(BASE_PATH); }catch(e){} });

// ── a world: the demo family, a trip near, a Seasons job; Monday 2026-11-09 10:30; ONE device opened by a link ──
const LINKS={full:"",corner:"?kiosk=corner",tablet:"?kiosk=general",dad:"?kiosk=dad",tabletDry:"?kiosk=general&dryrun=1"};
const KID="kid_a", KID2="kid_b";
const LAZY=["tripjobs.js","tripkid.js","seasonkid.js","wishes.js"];
const loc=q=>({search:q,hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/"+q,origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}});
function seed(d){
  d.calendar=d.calendar||{};
  d.calendar.vacations=Object.assign({},d.calendar.vacations,{v1:{name:"Winter trip",start:"2027-01-05",end:"2027-01-10"}});
  d.trips={list:{t1:{name:"Theme park",emoji:"\u{1F3A2}",vac:"v1",kids:true,who:{kid_a:true,kid_b:true,kid_c:true,kid_d:true,mom:true,dad:true}}},
    pack:{t1:{kid_a:{p01:{t:"Shirts",emoji:"\u{1F455}",n:6,bag:"case",st:"have"}}}},jobs:{t1:{j1:{t:"Strip my bed",who:"kid_a",kind:"before",days:90,stars:2}}}};
  d.seasonJobs={kid_a:{sj1:{t:"Hang the lights",show:"2026-11-09",done:false}}};
}
// the sandbox's page never really removes an element, so the things this feature closes are kept in a small live list here
// (added when appended to <body>, gone on their own .remove()); the two overlays that open by a class get a real class list.
const WATCH='var __live={}, __calls=[];(function(){'
  +' var DYN=["kid-pop","hr-panel","nbt-view","wb-view","uad-sheet","kk-confirm","eic-panel","kcd-root"], g=document.getElementById.bind(document), b=document.body, ap=b.appendChild;'
  +' b.appendChild=function(c){ if(c&&c.id&&DYN.indexOf(c.id)>=0){ __live[c.id]=c; c.remove=function(){ if(__live[c.id]===c) delete __live[c.id]; }; } return ap.call(b,c); };'
  +' document.getElementById=function(id){ return DYN.indexOf(id)>=0?(__live[id]||null):g(id); };'
  +' ["slot-overlay","celeb-overlay"].forEach(function(id){ var e=g(id), s={}; e.classList={add:function(c){ s[c]=1; },remove:function(c){ delete s[c]; },contains:function(c){ return !!s[c]; },toggle:function(){ return false; },replace:function(){}}; });'
  +' ["popClose","hrAskClose","nbtClose","wbClose","uadClose","closeSlotMachine","closeDlg","tkClose","skClose","tsToggle","dismissCelebOverlay","showTab"].forEach(function(n){ var f=globalThis[n]; if(typeof f!=="function") return; globalThis[n]=function(){ __calls.push(n); return f.apply(this,arguments); }; });'
  +' if(typeof kkCloseAll==="function"){ var k0=kkCloseAll; kkCloseAll=function(){ __calls.push("kkCloseAll"); return k0.apply(this,arguments); }; }'
  +' })();';
async function open(link,o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const d=JSON.parse(JSON.stringify(FX.db)); seed(d);
  const db=S.makeDb(d,clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  const index=o.base?BASE_PATH:INDEX;
  const mk=(name,dev,q)=>{ let s=12345; const M=Object.create(Math); M.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
    return S.bootDevice({name,dev,db,clock,sched,family:FX.family,indexPath:index,globals:{Math:M,location:loc(q)}}); };
  const A=mk("builder","dev_a",""); A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",0,0)+30000; A.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",10,30); await flush(2000);
  const before=new Set(sched.intervals.keys());
  const D=LINKS[link]?mk(link,"dev_x",LINKS[link]):A;
  await flush(5000);
  if(!LINKS[link]) D.run('haMomOff(); showTab("kids");');
  LAZY.forEach(f=>D.run(fs.readFileSync(path.join(__dirname,f),"utf8")));
  D.run(WATCH);
  const R={link,D,db,clock,sched,flush};
  R.idle=[...sched.intervals.values()].filter(t=>!before.has(t.id)&&t.ms===15000);
  R.paint=()=>D.run('__HARNESS_NO_RENDER=false; try{ renderAll(); }finally{ __HARNESS_NO_RENDER=true; }');
  R.settle=async()=>{ R.paint(); await flush(3000); R.paint(); };
  R.pick=k=>D.run(link.indexOf("tablet")===0?'kkTouch(); kkSel("'+k+'")':'kcPick("'+k+'")');
  R.quiet=async ms=>{ clock.now+=ms; R.idle.forEach(t=>t.fn()); await R.settle(); };
  R.html=id=>D.run('document.getElementById("'+id+'").innerHTML');
  R.calls=()=>D.run('__calls.slice()');
  R.reset=()=>D.run('__calls.length=0;');
  R.writes=mark=>db.log.slice(mark).filter(w=>w.dev===D.id).map(w=>w.op+" "+w.path);
  R.st=()=>JSON.parse(D.run('JSON.stringify({tab:tab,kid:kid,kcKid:kcKid,pop:popKid,popView:popView,live:Object.keys(__live).sort(),uad:uadState,nbt:!!nbtView,wb:!!wbView,'
    +'pending:pendingId,dlg:document.getElementById("dlg").style.display,slot:document.getElementById("slot-overlay").classList.contains("show"),celeb:document.getElementById("celeb-overlay").classList.contains("show"),'
    +'tk:(typeof tkKid!=="undefined"?tkKid:null),sk:skKid,ts:tsOpenKid,play:kcPlay?kcPlay.mode:null})'));
  return R;
}
// each thing a kid can leave open: [name, how it opens, is it open?, the close it must use]
const INK=[{c:"#1e88e5",w:0.004,p:[[0.1,0.1],[0.2,0.25]]}];
const OPENERS=[
  ["\u{1F4CB} a list pop-up (tickable steps)",'popOpen("'+KID+'","list")',s=>s.pop===KID&&s.live.indexOf("kid-pop")>=0,"popClose"],
  ["⭐ the Star Bank",'popOpen("'+KID+'","bank")',s=>s.pop===KID&&s.live.indexOf("kid-pop")>=0,"popClose"],
  ["\u{1F3EA} the Star Store",'popOpen("'+KID+'","store")',s=>s.pop===KID&&s.live.indexOf("kid-pop")>=0,"popClose"],
  ["\u{1F64C} Up for Grabs",'popOpen("'+KID+'","grabs")',s=>s.pop===KID&&s.live.indexOf("kid-pop")>=0,"popClose"],
  ["\u{1F64B} I need Mom",'hrAskOpen("'+KID+'")',s=>s.live.indexOf("hr-panel")>=0,"hrAskClose"],
  ["\u{1F4D3} the notebook (ink not saved yet)",'(function(){ nbtView={kid:"'+KID+'",wk:"week1",page:2,n:6,days:["monday"],day:"monday",strokes:'+JSON.stringify(INK)+',dirty:true,ink:true,ready:true,tool:"pen"}; var e=document.createElement("div"); e.id="nbt-view"; document.body.appendChild(e); })()',s=>s.nbt&&s.live.indexOf("nbt-view")>=0,"nbtClose"],
  ["\u{1F4D5} a workbook page (ink not saved yet)",'(function(){ wbView={bookId:"bk1",kid:"'+KID+'",page:3,strokes:'+JSON.stringify(INK)+',dirty:true,tool:"pen"}; var e=document.createElement("div"); e.id="wb-view"; document.body.appendChild(e); })()',s=>s.wb&&s.live.indexOf("wb-view")>=0,"wbClose"],
  ["\u{1F3A8} the unit activities sheet",'(function(){ uadTask=function(id){ return id==="x_unit"?{id:"x_unit",who:"'+KID+'",title:"Rocks"}:null; }; uadGroup=function(t){ return t?{acts:[]}:null; }; uadSheetHTML=function(){ return "<button>I did it</button>"; }; uadOpen("x_unit"); })()',s=>!!s.uad&&s.live.indexOf("uad-sheet")>=0,"uadClose"],
  ["✅ a Mark Done ask",'(function(){ pendingId="x_card"; document.getElementById("dlg").style.display="flex"; })()',s=>s.pending==="x_card"&&s.dlg==="flex","closeDlg"],
  ["\u{1F3B0} the slot machine",'openSlotMachine(null)',s=>s.slot,"closeSlotMachine"],
  ["\u{1F389} the celebration",'(function(){ var o=document.getElementById("celeb-overlay"); o.classList.add("show"); o.onclick=function(){ dismissCelebOverlay("'+KID+'"); }; })()',s=>s.celeb,"dismissCelebOverlay"],
  ["\u{1F9F3} Our trip",'tkOpen("'+KID+'")',s=>s.tk===KID,"tkClose"],
  ["✨ Our plans",'skOpen("'+KID+'")',s=>s.sk===KID,"skClose"],
  ["\u{1F3C6} the trophy shelf",'tsToggle("'+KID+'")',s=>s.ts===KID,"showTab"],   // KCLEAVECLOSE: the return's showTab("schedule") closes the shelf, as any tab tap now does
];

(async function(){
  // ── 2. each thing, left open for 2 quiet minutes ──
  console.log("each thing a kid can leave open, then 2 quiet minutes");
  const N=await open("tablet"), O=await open("tablet",{base:true});
  ok("(the tablet's own 15-second watch is there on both)",N.idle.length===1&&O.idle.length===1);
  for(const [name,how,isOpen,closer] of OPENERS){
    for(const X of [N,O]){ X.pick(KID); await X.settle(); X.D.run(how); await X.settle(); X.reset(); }
    const sn0=N.st(), so0=O.st();
    if(!isOpen(sn0)||!isOpen(so0)){ ok(name+": (opens on the tablet)",false,{now:sn0,before:so0}); continue; }
    const q=/notebook|workbook/.test(name)?PAST_HOLD:125000; await N.quiet(q); await O.quiet(q);
    const sn=N.st(), so=O.st();
    ok(name+": before — still open after the return (the next kid would get it)",isOpen(so)&&so.tab==="schedule"&&so.kid==="all",so);
    ok(name+": now — closed, by its own close, and the tablet is on All",!isOpen(sn)&&sn.tab==="schedule"&&sn.kid==="all"&&N.calls().indexOf(closer)>=0,{st:sn,calls:N.calls()});
    // leave the baseline clean for the next row
    O.D.run('try{ popClose(); hrAskClose(); uadClose(); closeDlg(); closeSlotMachine(); tkClose(); skClose(); }catch(e){} nbtView=null; wbView=null; tsOpenKid=""; __live={}; var _c=document.getElementById("celeb-overlay"); _c.classList.remove("show");');
  }

  // ── the next name opens the Corner's front page ──
  console.log("the next tap on a name");
  { const front=async X=>{ X.pick(KID); await X.settle(); return X.st(); };
    for(const [name,how] of OPENERS.filter(o=>/trip|plans|trophy/.test(o[0]))){
      for(const X of [N,O]){ X.pick(KID); await X.settle(); X.D.run(how); await X.settle(); await X.quiet(125000); }
      const sn=await front(N), so=await front(O);
      ok(name+": before — the same kid's name opened it again",(so.tk===KID||so.sk===KID||so.ts===KID),so);
      ok(name+": now — the same kid's name opens the Corner's front page",sn.tab==="kids"&&sn.kcKid===KID&&!sn.tk&&!sn.sk&&!sn.ts&&!sn.play,sn);
      O.D.run('try{ tkClose(); skClose(); }catch(e){} tsOpenKid="";');
    }
    N.pick(KID); await N.settle(); N.D.run('popOpen("'+KID+'","list")'); await N.settle(); await N.quiet(125000);
    N.pick(KID2); await N.settle(); const s2=N.st();
    ok("a list pop-up left by one kid: the next kid's name opens THEIR Corner with nothing of the first kid's on top",s2.kcKid===KID2&&s2.pop===null&&!s2.live.length,s2);
  }

  // ── 3. answers the next kid could give for the first one ──
  console.log("nothing can be answered for the first kid after the return");
  { const mark=N.db.log.length;
    N.pick(KID); await N.settle(); N.reset();
    N.D.run('var __bought=0; popOpen("'+KID+'","store"); storeConfirmDlg("'+KID+'",{label:"Treat",emoji:"",cost:1},false,5,function(){ __bought++; });');
    ok("(the Store's “Is this …?” ask is up, over the Store)",N.st().live.indexOf("kk-confirm")>=0&&N.st().pop===KID);
    await N.quiet(125000);
    const s=N.st();
    ok("after the return: the buy ask and the Store are gone (Not me), nothing bought",s.live.indexOf("kk-confirm")<0&&s.pop===null&&N.D.get("__bought")===0,s);
    N.pick(KID); await N.settle(); N.D.run('pendingId="x_card"; document.getElementById("dlg").style.display="flex";'); await N.quiet(125000);
    ok("a Mark Done ask: closed with nothing pending, so no tap can tick the first kid's card",N.st().pending===null&&N.st().dlg!=="flex");
    ok("…and none of it wrote anything",N.writes(mark).length===0,N.writes(mark));
  }

  // ── 4. ink: saved exactly as ✕ saves it; dry run writes nothing ──
  console.log("ink on the notebook and a workbook page");
  { const T=await open("tablet"), X=await open("tablet");   // T: the return; X: the kid's own ✕, the yardstick
    const nb=OPENERS.find(o=>/notebook/.test(o[0]))[1], wb=OPENERS.find(o=>/workbook/.test(o[0]))[1];
    for(const Y of [T,X]){ Y.pick(KID); await Y.settle(); }
    let m1=T.db.log.length, m2=X.db.log.length;
    T.D.run(nb); T.D.run(wb); await T.settle(); await T.quiet(PAST_HOLD);
    X.D.run(nb); X.D.run('nbtClose()'); await X.flush(2000); X.D.run(wb); X.D.run('wbClose()'); await X.settle();
    const wt=T.writes(m1).sort(), wx=X.writes(m2).sort();
    ok("the return saves the notebook page and the workbook page (unsaved ink kept; the notebook page as one update of its new strokes, NBTINKSAFE 2026-12-12)",wt.indexOf("update notebookWork/"+KID+"/week1/2")>=0&&wt.indexOf("set workbookWork/"+KID+"/bk1/3")>=0,wt);
    ok("…the very writes the kid's own ✕ makes — nothing else",JSON.stringify(wt)===JSON.stringify(wx),{ret:wt,x:wx});
    m1=T.db.log.length;
    T.pick(KID); await T.settle();
    T.D.run('wbView={scratch:true,kid:"'+KID+'",bookId:"",page:1,strokes:'+JSON.stringify(INK)+',dirty:true,tool:"pen"}; var e=document.createElement("div"); e.id="wb-view"; document.body.appendChild(e);');
    await T.quiet(PAST_HOLD);
    ok("a scratch ✍️ whiteboard: closed, nothing written (it never saves; its ✕ wipes it too)",!T.st().wb&&T.writes(m1).length===0,T.writes(m1));
    T.pick(KID); await T.settle();
    T.D.run('var __eicOpened=0; window.eicPanel=function(){ __eicOpened++; }; wbView={bookId:"bk2",kid:"'+KID+'",page:1,strokes:[],dirty:false,tool:"pen",eic:{book:"b",back:true}}; var e2=document.createElement("div"); e2.id="wb-view"; document.body.appendChild(e2);');
    await T.quiet(PAST_HOLD); await T.flush(2000);
    ok("an Editor-in-Chief page: closed, and its menu is NOT reopened over the tablet",!T.st().wb&&T.D.get("__eicOpened")===0);
    T.D.run('window.eicPanel=undefined;');
    const Dr=await open("tabletDry"); const m3=Dr.db.log.length;
    Dr.pick(KID); await Dr.settle(); Dr.D.run(nb); Dr.D.run(wb); await Dr.settle(); await Dr.quiet(PAST_HOLD);
    ok("?dryrun=1: both close, nothing is written",!Dr.st().nbt&&!Dr.st().wb&&Dr.writes(m3).length===0,Dr.writes(m3));
  }

  // ── 5. one failure can't stop the rest; lazy files ──
  console.log("one close failing; Draw and Editor in Chief");
  { N.pick(KID); await N.settle();
    N.D.run('var __pc=popClose; popClose=function(){ __calls.push("popClose"); throw new Error("boom"); }; popOpen("'+KID+'","list"); hrAskOpen("'+KID+'"); tkOpen("'+KID+'");'); N.reset();
    await N.quiet(125000);
    ok("a close that throws: the others still run and the tablet still goes to All",N.st().live.indexOf("hr-panel")<0&&!N.st().tk&&N.st().tab==="schedule"&&N.st().kid==="all",N.st());
    N.D.run('popClose=__pc; popClose();');
    ok("(draw.js and eic.js are not loaded here)",N.D.run('typeof kcdClose')==="undefined"&&N.D.run('typeof window.eicClose')==="undefined");
    N.pick(KID); await N.settle(); N.reset(); await N.quiet(125000);
    ok("…so Draw's and the menu's closes are skipped, not loaded",N.calls().indexOf("kkCloseAll")>=0&&N.st().kid==="all");
    N.pick(KID); await N.settle();
    N.D.run('var __kcd=0, __eic=0; kcdClose=function(){ __kcd++; }; window.eicClose=function(){ __eic++; delete __live["eic-panel"]; }; var e3=document.createElement("div"); e3.id="eic-panel"; document.body.appendChild(e3);');
    await N.quiet(125000);
    ok("loaded: \u{1F3A8} Draw's own close (which keeps the picture in progress) and the ✏️ menu's own close are called",N.D.get("__kcd")===1&&N.D.get("__eic")===1&&N.st().live.indexOf("eic-panel")<0);
    N.D.run('kcdClose=undefined; window.eicClose=undefined;');
  }

  // ── 6. the hold is the same ──
  console.log("Study / Games / a brain break still hold the return");
  { const H=await open("tablet");
    const where=()=>{ const s=H.st(); return s.tab+"/"+s.kid+"/"+(s.play||"-"); };
    H.pick(KID); H.D.run('kcPlayOpen("drills","'+KID+'","corner"); tsToggle("'+KID+'");'); await H.settle(); H.reset();
    await H.quiet(130000); ok("Study open, 2 min 10 s quiet: still on Study, nothing closed",where()==="kids/"+KID+"/drills"&&H.calls().indexOf("kkCloseAll")<0&&H.st().ts===KID,H.calls());
    await H.quiet(760000); ok("…14 min 50 s: still there, nothing closed",where()==="kids/"+KID+"/drills"&&H.calls().indexOf("kkCloseAll")<0);
    await H.quiet(20000);  ok("…15 min 10 s: back to All, and what was open is closed",where()==="schedule/all/-"&&H.calls().indexOf("kkCloseAll")>=0&&H.st().ts==="",where());
    H.pick(KID); H.D.run('kcPlayOpen("games","'+KID+'","corner")'); await H.settle(); H.reset();
    await H.quiet(200000); ok("a game open, 3 min 20 s quiet: still there, nothing closed",where()==="kids/"+KID+"/games"&&H.calls().indexOf("kkCloseAll")<0);
    H.pick(KID); H.D.run('bbKidStart("'+KID+'")'); await H.settle(); H.reset();
    ok("(a brain break is running)",H.D.run('!!bbActive("'+KID+'")')===true);
    await H.quiet(300000); ok("a brain break, 5 quiet minutes: still on the kid's page, nothing closed",where()==="kids/"+KID+"/-"&&H.calls().indexOf("kkCloseAll")<0);
    H.db.api("dev_other").ref("brainBreaks/"+KID+"/active").remove(); await H.flush(2000);
    await H.quiet(15000); ok("the break over: back to All on the next look",where()==="schedule/all/-");
    H.pick(KID); await H.settle(); H.D.run('popOpen("'+KID+'","list")'); await H.settle(); H.reset();
    await H.quiet(110000); ok("a list pop-up, 1 min 50 s: still there (the return is still 2 minutes)",H.st().pop===KID&&where()==="kids/"+KID+"/-");
    await H.quiet(15000);  ok("…2 minutes: closed and back to All",H.st().pop===null&&where()==="schedule/all/-");
  }

  // ── 7. the other links behave as before ──
  console.log("the full app, the Kids' Corner link and Dad's link");
  for(const link of ["full","corner","dad"]){
    const X=await open(link), Y=await open(link,{base:true});
    const steps=async Z=>{ if(link!=="dad"){ Z.pick(KID); await Z.settle(); }
      Z.D.run('popOpen("'+KID+'","list"); hrAskOpen("'+KID+'"); tsToggle("'+KID+'");'); await Z.settle();
      Z.clock.now+=180000; [...Z.sched.intervals.values()].filter(t=>t.ms===15000).forEach(t=>{ try{ t.fn(); }catch(e){} }); await Z.settle(); return Z.st(); };
    const sx=await steps(X), sy=await steps(Y);
    ok(link+": the same steps and 3 quiet minutes give the same state as before",JSON.stringify(sx)===JSON.stringify(sy),{now:sx,before:sy});
    ok(link+": nothing was closed (kkCloseAll never ran)",X.calls().indexOf("kkCloseAll")<0&&sx.pop===KID);
    X.D.run('kkCloseAll()');
    ok(link+": called by hand, kkCloseAll does nothing off the General tablet",JSON.stringify(X.st())===JSON.stringify(sx));
  }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

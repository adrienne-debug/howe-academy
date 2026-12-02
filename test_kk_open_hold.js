/*
 * ⏳ KKOPENHOLD — the General tablet's 2-minute return waits while an on-screen notebook, a workbook or Draw is open, never past
 * the same 15 quiet minutes as Study / Games / a brain break (her "Yes, build it" 2026-12-02).
 *
 * Why: since KKRETURNCLOSE the return closes what the last kid left open, so a kid reading a workbook page, thinking over a notebook
 * page or pausing in Draw for 2 minutes without a touch had it closed on them.
 *
 * What is proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js on the made-up demo family, one device per link:
 *   1. The change is one marked block + one line in kkArm, placed before `const idle=` so KCUNIFORM's pinned lines stay as they were;
 *      taken out, kkArm is origin/main's (435df502) byte for byte. Reads only: no write, no timer, no listener.
 *   2. Each of the three open: still there at 2, 5, 14 and 14:59.999 quiet minutes — no return, no kkCloseAll; at 15:00 and after: back
 *      to All and closed by its own close. The app before (this tree minus the feature) closes it at 2 minutes.
 *   3. None open: back to All at 2 minutes. A list pop-up alone does NOT hold. A viewer's state with its element gone does not hold.
 *   4. Draw not loaded (draw.js never run): kkOpenHold doesn't throw and holds nothing; an error inside it → false (no hold).
 *   5. Study / a game / a brain break still hold exactly as before.
 *   6. The full app and the Kids' Corner link: the same steps give the same state as the app before; kkOpenHold is false there.
 * No kid or family names: the fixture is synthetic.   run: node test_kk_open_hold.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");
const DRAW=fs.readFileSync(path.join(__dirname,"draw.js"),"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
const MIN=60000;

// ── 1. the change, and the same file with it taken out ──
console.log("the change in the source");
const A0=SRC.indexOf("// KKOPENHOLD_START"), A1=SRC.indexOf("// KKOPENHOLD_END");
const BLOCK=(A0>=0&&A1>A0)?SRC.slice(A0,A1+"// KKOPENHOLD_END\n".length):"";
const GATE='    if(!_kioskR()||(kid==="all"&&!kkWho)) return;\n';
const IDLE='    const idle=Date.now()-_kkLastTouch;\n';
const LINE="    if(Date.now()-_kkLastTouch<KK_HOLD_MS&&kkOpenHold()) return;   // KKOPENHOLD: an open notebook, workbook or Draw holds the return too, never past 15 quiet minutes (placed before `const idle`, so the lines below stay as they were)\n";
ok("one KKOPENHOLD block",count(SRC,"// KKOPENHOLD_START")===1&&count(SRC,"// KKOPENHOLD_END")===1&&BLOCK.length>0);
ok("kkOpenHold is defined once and called once — from kkArm, between its General-tablet gate and `const idle=`",
  count(SRC,"function kkOpenHold(")===1&&count(SRC,"kkOpenHold()")===2&&count(SRC,LINE)===1&&count(SRC,GATE+LINE+IDLE)===1&&
  SRC.indexOf(LINE)>SRC.indexOf("function kkArm(")&&SRC.indexOf(LINE)<SRC.indexOf("// ── WEEK STRIP"));
ok("the block sits right after KKRETURNCLOSE, right before kkArm",count(SRC,"// KKRETURNCLOSE_END\n"+BLOCK+"// Armed from INIT, only in kiosk-routines mode.\nfunction kkArm(){")===1);
const BASE=SRC.replace(BLOCK,"").replace(LINE,"");
ok("taken out, nothing of it is left",BASE.indexOf("KKOPENHOLD")<0&&BASE.indexOf("kkOpenHold")<0&&BASE!==SRC&&SRC.length-BASE.length===BLOCK.length+LINE.length);
const MAIN_KKARM='function kkArm(){\n  document.addEventListener("touchstart",kkTouch,true);\n  document.addEventListener("click",kkTouch,true);\n  setInterval(function(){\n'
  +GATE+IDLE
  +'    if(idle<KK_HOLD_MS&&kkHold()) return;   // KCUNIFORM (G14): not in the middle of a study sitting, a game or a brain break\n'
  +'    if(idle>=KK_IDLE_MS){ kid="all"; kkWho=null; kkTab="routines"; if(tab!=="schedule") showTab("schedule"); else renderAll(); }   // KCUNIFORM: off a kid\'s Kids\' Corner the way a tab tap leaves it\n'
  +'    if(idle>=KK_IDLE_MS) kkCloseAll();   // KKRETURNCLOSE: and close what the last kid left open — same turn, so no paint or tap comes between (this tablet only)\n'
  +'  },15000);\n}\n';
ok("taken out, kkArm is origin/main's (435df502) byte for byte, and KKRETURNCLOSE_END is followed by it again",
  count(BASE,MAIN_KKARM)===1&&count(BASE,"// KKRETURNCLOSE_END\n// Armed from INIT, only in kiosk-routines mode.\n"+MAIN_KKARM)===1);
ok("the timer, the hold, what counts as busy, kkCloseAll and showTab are untouched",
  count(SRC,"const KK_IDLE_MS=120000;")===1&&count(SRC,"const KK_HOLD_MS=900000;")===1&&
  count(SRC,'function kkHold(){ try{ return tab==="kids"&&(!!kcPlay||!!bbActive(kcKid)); }catch(e){ return false; } }')===1&&
  BLOCK.indexOf("function kkCloseAll")<0&&BLOCK.indexOf("function showTab")<0&&BLOCK.indexOf("function kkHold")<0);
const code=BLOCK.slice(BLOCK.indexOf("function kkOpenHold(")).replace(/\/\/[^\n]*/g,"");
ok("reads only: no write, no storage, no assignment to app state",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.push\(|\.remove\(|innerHTML/.test(code)&&
  !/(nbtView|wbView|kcdS|_kkLastTouch|kid|tab)\s*=[^=]/.test(code));
ok("no new timer, no new listener",!/setTimeout|setInterval|addEventListener|requestAnimationFrame/.test(code));
ok("wrapped in try/catch → false, and only on the General tablet",/^function kkOpenHold\(\)\{\n  try\{/.test(code)&&/\}catch\(e\)\{ return false; \}\n\}/.test(code)&&/!_kioskR\(\)\) return false;/.test(code));
ok("no kid or family names in it",!/lincoln|ellis|lucy|julian|taylor|kenzie|makenzie|andrew|caleb|zuri|howe|dewalt|burris|sara\b/i.test(BLOCK+LINE+fs.readFileSync(__filename,"utf8").replace(/no kid or family names in it",!\/[^\n]*/,"")));
ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0);
const BASE_PATH=path.join(os.tmpdir(),"kk_open_hold_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);
process.on("exit",()=>{ try{ fs.unlinkSync(BASE_PATH); }catch(e){} });

// ── a world: the demo family; Monday 2026-11-09 10:30; ONE device opened by a link ──
const LINKS={full:"",corner:"?kiosk=corner",tablet:"?kiosk=general"};
const KID="kid_a";
const loc=q=>({search:q,hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/"+q,origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}});
// the sandbox's page hands back an element for ANY id and never really removes one, so the viewers' elements are kept in a small live
// list here (added when appended to <body>, gone on their own .remove()) — the same watch as test_kk_return_close.js.
const WATCH='var __live={}, __calls=[];(function(){'
  +' var DYN=["kid-pop","hr-panel","nbt-view","wb-view","uad-sheet","kk-confirm","eic-panel","kcd-root"], g=document.getElementById.bind(document), b=document.body, ap=b.appendChild;'
  +' b.appendChild=function(c){ if(c&&c.id&&DYN.indexOf(c.id)>=0){ __live[c.id]=c; c.remove=function(){ if(__live[c.id]===c) delete __live[c.id]; }; } return ap.call(b,c); };'
  +' document.getElementById=function(id){ return DYN.indexOf(id)>=0?(__live[id]||null):g(id); };'
  +' ["popClose","nbtClose","wbClose"].forEach(function(n){ var f=globalThis[n]; if(typeof f!=="function") return; globalThis[n]=function(){ __calls.push(n); return f.apply(this,arguments); }; });'
  +' if(typeof kkCloseAll==="function"){ var k0=kkCloseAll; kkCloseAll=function(){ __calls.push("kkCloseAll"); return k0.apply(this,arguments); }; }'
  +' })();';
// draw.js's own close, watched (only once draw.js is loaded)
const WATCH_DRAW='(function(){ var f=kcdClose; kcdClose=function(){ __calls.push("kcdClose"); return f.apply(this,arguments); }; })();';
async function open(link,o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const db=S.makeDb(JSON.parse(JSON.stringify(FX.db)),clock,sched);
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
  if(o.draw) D.run(DRAW);
  D.run(WATCH);
  if(o.draw) D.run(WATCH_DRAW);
  const R={link,D,db,clock,sched,flush};
  R.idle=[...sched.intervals.values()].filter(t=>!before.has(t.id)&&t.ms===15000);
  R.paint=()=>D.run('__HARNESS_NO_RENDER=false; try{ renderAll(); }finally{ __HARNESS_NO_RENDER=true; }');
  R.settle=async()=>{ R.paint(); await flush(3000); R.paint(); };
  R.pick=k=>D.run(link==="tablet"?'kkTouch(); kkSel("'+k+'")':'kcPick("'+k+'")');
  R.quiet=async ms=>{ clock.now+=ms; R.idle.forEach(t=>t.fn()); await R.settle(); };
  R.at=async ms=>{ clock.now=D.get("_kkLastTouch")+ms; R.idle.forEach(t=>t.fn()); await R.settle(); };   // the watch looks exactly ms after the last touch
  R.calls=()=>D.run('__calls.slice()');
  R.reset=()=>D.run('__calls.length=0;');
  R.st=()=>JSON.parse(D.run('JSON.stringify({tab:tab,kid:kid,kcKid:kcKid,pop:popKid,live:Object.keys(__live).sort(),nbt:!!nbtView,wb:!!wbView,'
    +'kcd:(typeof kcdS!=="undefined"&&!!kcdS),play:kcPlay?kcPlay.mode:null})'));
  R.where=()=>{ const s=R.st(); return s.tab+"/"+s.kid; };
  return R;
}
// the three viewers, opened the way their own openers leave the page (state + element); ink not saved yet on the two that save
const INK=[{c:"#1e88e5",w:0.004,p:[[0.1,0.1],[0.2,0.25]]}];
const VIEWERS=[
  ["\u{1F4D3} the notebook",'(function(){ nbtView={kid:"'+KID+'",wk:"week1",page:2,n:6,days:["monday"],day:"monday",strokes:'+JSON.stringify(INK)+',dirty:true,ink:true,ready:true,tool:"pen"}; var e=document.createElement("div"); e.id="nbt-view"; document.body.appendChild(e); })()',s=>s.nbt&&s.live.indexOf("nbt-view")>=0,"nbtClose"],
  ["\u{1F4D5} a workbook page",'(function(){ wbView={bookId:"bk1",kid:"'+KID+'",page:3,strokes:'+JSON.stringify(INK)+',dirty:true,tool:"pen"}; var e=document.createElement("div"); e.id="wb-view"; document.body.appendChild(e); })()',s=>s.wb&&s.live.indexOf("wb-view")>=0,"wbClose"],
  ["\u{1F3A8} Draw",'(function(){ var r=document.createElement("div"); r.id="kcd-root"; document.body.appendChild(r); kcdS={kid:"'+KID+'",little:false,root:r,view:"draw",dirty:false}; })()',s=>s.kcd&&s.live.indexOf("kcd-root")>=0,"kcdClose"],
];

(async function(){
  // ── 2. each of the three, left open with no touch ──
  console.log("a notebook, a workbook or Draw left open on the General tablet");
  const N=await open("tablet",{draw:true}), O=await open("tablet",{base:true,draw:true});
  ok("(the tablet's own 15-second watch is there on both; draw.js is loaded)",N.idle.length===1&&O.idle.length===1&&N.D.run('typeof kcdClose')==="function");
  for(const [name,how,isOpen,closer] of VIEWERS){
    for(const X of [N,O]){ X.pick(KID); await X.settle(); X.D.run(how); await X.settle(); X.reset(); }
    if(!isOpen(N.st())||!isOpen(O.st())){ ok(name+": (opens on the tablet)",false,{now:N.st(),before:O.st()}); continue; }
    ok(name+": kkOpenHold sees it",N.D.run("kkOpenHold()")===true);
    await N.at(2*MIN); await O.at(2*MIN);
    ok(name+": before — at 2 quiet minutes the return closed it on the kid",!isOpen(O.st())&&O.where()==="schedule/all",O.st());
    ok(name+": now — 2 quiet minutes: still open on the kid's page, no return, nothing closed",isOpen(N.st())&&N.where()==="kids/"+KID&&N.calls().length===0,{st:N.st(),calls:N.calls()});
    await N.at(5*MIN);
    ok(name+": …5 quiet minutes: still open, nothing closed",isOpen(N.st())&&N.where()==="kids/"+KID&&N.calls().length===0,N.calls());
    await N.at(14*MIN);
    ok(name+": …14 quiet minutes: still open, nothing closed",isOpen(N.st())&&N.where()==="kids/"+KID&&N.calls().length===0,N.calls());
    await N.at(15*MIN-1);
    ok(name+": …15 minutes less 1 ms: still open, nothing closed",isOpen(N.st())&&N.where()==="kids/"+KID&&N.calls().length===0,N.calls());
    await N.at(15*MIN);
    ok(name+": …15 quiet minutes exactly: back to All, and closed by its own close",!isOpen(N.st())&&N.where()==="schedule/all"&&N.calls().indexOf("kkCloseAll")>=0&&N.calls().indexOf(closer)>=0,{st:N.st(),calls:N.calls()});
    ok(name+": …and it no longer holds anything",N.D.run("kkOpenHold()")===false);
  }
  { // over 15 minutes in one look (the watch can miss a beat): still returns
    N.pick(KID); await N.settle(); N.D.run(VIEWERS[0][1]); await N.settle(); N.reset();
    await N.quiet(20*MIN);
    ok("a notebook, first look after 20 quiet minutes: back to All and closed",!VIEWERS[0][2](N.st())&&N.where()==="schedule/all"&&N.calls().indexOf("nbtClose")>=0,N.st());
  }
  { // a touch during the hold starts the 2 minutes again — the 15 minutes count quiet time, not open time
    N.pick(KID); await N.settle(); N.D.run(VIEWERS[1][1]); await N.settle(); N.reset();
    await N.quiet(10*MIN); N.D.run("kkTouch()"); await N.quiet(10*MIN);
    ok("a workbook with a touch at 10 minutes: still open 10 quiet minutes later (20 open)",VIEWERS[1][2](N.st())&&N.where()==="kids/"+KID&&N.calls().length===0,N.calls());
    await N.quiet(5*MIN);
    ok("…15 quiet minutes after the touch: back to All and closed",!VIEWERS[1][2](N.st())&&N.where()==="schedule/all",N.st());
  }

  // ── 3. nothing open, a list pop-up, a viewer's leftover state ──
  console.log("what does not hold");
  { N.pick(KID); await N.settle(); N.reset();
    ok("(nothing open: kkOpenHold is false)",N.D.run("kkOpenHold()")===false);
    await N.quiet(110000);
    ok("nothing open, 1 min 50 s: still on the kid's page (the return is still 2 minutes)",N.where()==="kids/"+KID);
    await N.quiet(15000);
    ok("…2 minutes: back to All, as before",N.where()==="schedule/all"&&N.calls().indexOf("kkCloseAll")>=0);
    N.pick(KID); await N.settle(); N.D.run('popOpen("'+KID+'","list")'); await N.settle(); N.reset();
    ok("(a list pop-up is open, and it does not count)",N.st().pop===KID&&N.D.run("kkOpenHold()")===false);
    await N.quiet(125000);
    ok("a list pop-up alone does NOT hold: closed and back to All at 2 minutes",N.st().pop===null&&N.where()==="schedule/all"&&N.calls().indexOf("popClose")>=0,N.st());
    N.pick(KID); await N.settle();
    N.D.run('nbtView={kid:"'+KID+'",wk:"week1",page:1,strokes:[],dirty:false}; wbView={bookId:"bk1",kid:"'+KID+'",page:1,strokes:[],dirty:false}; kcdS={kid:"'+KID+'",root:{}};');
    ok("a viewer's state with its element gone (not on screen) does not hold",N.D.run("kkOpenHold()")===false);
    N.D.run('nbtView=null; wbView=null; kcdS=null;');
    const e=N.D.run('(function(){ var e=document.createElement("div"); e.id="nbt-view"; document.body.appendChild(e); return !!document.getElementById("nbt-view"); })()');
    ok("an element with no viewer state behind it does not hold either",e===true&&N.D.run("kkOpenHold()")===false);
    N.D.run('delete __live["nbt-view"];');
  }

  // ── 4. Draw not loaded; an error inside ──
  console.log("Draw not loaded; an error inside the check");
  { const T=await open("tablet");
    ok("(draw.js is not loaded on this tablet)",T.D.run('typeof kcdS')==="undefined"&&T.D.run('typeof kcdClose')==="undefined");
    T.pick(KID); await T.settle();
    let threw=null; try{ ok("Draw not loaded: kkOpenHold doesn't throw and holds nothing",T.D.run("kkOpenHold()")===false); }catch(e){ threw=e; ok("Draw not loaded: kkOpenHold doesn't throw",false,String(e)); }
    T.D.run(VIEWERS[1][1]); await T.settle(); T.reset();
    ok("…a workbook still holds there",T.D.run("kkOpenHold()")===true);
    await T.quiet(5*MIN);
    ok("…5 quiet minutes, workbook open, Draw not loaded: still open, no return",VIEWERS[1][2](T.st())&&T.where()==="kids/"+KID&&T.calls().length===0,T.calls());
    T.D.run('var __g=document.getElementById; document.getElementById=function(){ throw new Error("boom"); };');
    let r; try{ r=T.D.run("kkOpenHold()"); }catch(e){ r=e; }
    T.D.run('document.getElementById=__g;');
    ok("an error inside the check → false (no hold), never a throw out of the tablet's watch",r===false,String(r));
    T.D.run('wbClose();'); await T.settle();
  }

  // ── 5. the old hold is the same ──
  console.log("Study / Games / a brain break still hold the return");
  { const H=await open("tablet");
    const where=()=>{ const s=H.st(); return s.tab+"/"+s.kid+"/"+(s.play||"-"); };
    H.pick(KID); H.D.run('kcPlayOpen("drills","'+KID+'","corner")'); await H.settle(); H.reset();
    ok("(Study open: kkOpenHold is false — the hold is kkHold's)",H.D.run("kkOpenHold()")===false&&H.D.run("kkHold()")===true);
    await H.quiet(130000); ok("Study open, 2 min 10 s quiet: still on Study, nothing closed",where()==="kids/"+KID+"/drills"&&H.calls().indexOf("kkCloseAll")<0);
    await H.quiet(760000); ok("…14 min 50 s: still there",where()==="kids/"+KID+"/drills"&&H.calls().indexOf("kkCloseAll")<0);
    await H.quiet(20000);  ok("…15 min 10 s: back to All",where()==="schedule/all/-"&&H.calls().indexOf("kkCloseAll")>=0,where());
    H.pick(KID); H.D.run('kcPlayOpen("games","'+KID+'","corner")'); await H.settle(); H.reset();
    await H.quiet(200000); ok("a game open, 3 min 20 s quiet: still there",where()==="kids/"+KID+"/games"&&H.calls().indexOf("kkCloseAll")<0);
    H.pick(KID); H.D.run('bbKidStart("'+KID+'")'); await H.settle(); H.reset();
    ok("(a brain break is running)",H.D.run('!!bbActive("'+KID+'")')===true);
    await H.quiet(300000); ok("a brain break, 5 quiet minutes: still on the kid's page",where()==="kids/"+KID+"/-"&&H.calls().indexOf("kkCloseAll")<0);
    H.db.api("dev_other").ref("brainBreaks/"+KID+"/active").remove(); await H.flush(2000);
    await H.quiet(15000); ok("the break over: back to All on the next look",where()==="schedule/all/-");
  }

  // ── 6. the other links behave as before ──
  console.log("the full app and the Kids' Corner link");
  for(const link of ["full","corner"]){
    const X=await open(link), Y=await open(link,{base:true});
    const steps=async Z=>{ Z.pick(KID); await Z.settle(); Z.D.run(VIEWERS[0][1]); Z.D.run(VIEWERS[1][1]); await Z.settle();
      Z.clock.now+=3*MIN; [...Z.sched.intervals.values()].filter(t=>t.ms===15000).forEach(t=>{ try{ t.fn(); }catch(e){} }); await Z.settle(); return Z.st(); };
    const sx=await steps(X), sy=await steps(Y);
    ok(link+": the same steps and 3 quiet minutes give the same state as the app before",JSON.stringify(sx)===JSON.stringify(sy),{now:sx,before:sy});
    ok(link+": kkOpenHold is false off the General tablet, even with a notebook and a workbook open",X.D.run("kkOpenHold()")===false&&sx.nbt&&sx.wb);
  }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

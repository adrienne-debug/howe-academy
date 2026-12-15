/*
 * 🧹 SKJOBSREADY — the "✨ Our plans · 🧹 N job" count shows at once on the Kids' Corner link (her "do all of those" 2026-12-02,
 * from the Kids' Corner link walk).
 *
 * The cause: the Kids' Corner link (?kiosk=corner) sets tab "kids" before boot calls initFb(), and initFb() waits for the sign-in
 * check (haAuthGate → onAuthStateChanged), so the boot paint draws the Corner while db is still null. skJobsN(k) then stamped
 * {n:0, at:now} WITHOUT starting a read; the paint right after sign-in (go → initFb(); renderAll()) found that stamp under a minute
 * old and returned 0, so no read happened and the job count stayed missing until a paint more than a minute later. The main app and
 * the General tablet don't draw the Corner at boot, so their first skJobsN call already has the database.
 *
 * What is proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js on the made-up demo family, with the sign-in held
 * back the way a real boot holds it (a firebase.auth stand-in whose onAuthStateChanged answers when the test says so):
 *   1. The change is one marked block in initFb, right after the database is set: the counts kept before it (each a 0 with no read
 *      behind it) are forgotten. It sits there, not in skJobsN, because the SEASONKID block is at its 3 KB cap (test_seasons_3).
 *      Taken out, the file is the app before (origin/main, while not merged there).
 *   2. Kids' Corner link: db null at the first paint (no count, nothing read, nothing kept). Sign-in: the paint right after it starts
 *      the read and the read's own repaint (renderAllSoon, the path the count already used) draws "🧹 1 job" — no test paint, no
 *      minute's wait. Before (block taken out): still missing after sign-in; it came only after a minute.
 *   3. A real 0 (read done, no jobs) is still kept for the minute: one read, then none on later paints. No extra reads per paint.
 *   4. Main app and General tablet: the same pages and the same reads as before. The change writes nothing (each device's writes are
 *      the sandbox boot's own, the same on both trees); no new timer or listener.
 * No kid or family names: the fixture is synthetic.   run: node test_sk_jobs_ready.js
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
const OPEN="    // SKJOBSREADY_START", CLOSE="    // SKJOBSREADY_END\n";
const B0=SRC.indexOf(OPEN), B1=SRC.indexOf(CLOSE);
const BLOCK=(B0>=0&&B1>B0)?SRC.slice(B0,B1+CLOSE.length):"";
ok("one SKJOBSREADY block",count(SRC,"// SKJOBSREADY_START")===1&&count(SRC,"// SKJOBSREADY_END")===1&&BLOCK.length>0);
// HOMESITE (2026-12-15, slice S2): the db line gained the home edition's homeDb() — the same line otherwise
const DBLINE='    db = (typeof envSiteDb==="function"&&envSiteDb())||(typeof homeDb==="function"&&homeDb())||firebase.database();   // \u{1F33F} ENVSITE: a kid or parent on the Envirothon site studies in the family\'s own instance; null for every other family \u00b7 \u{1F3E0} HOMESITE: homeDb = the home edition\'s family database\n'
  +'    if(typeof currStampDb==="function") currStampDb(db);   // \u{1F4DA} CURRLIVE: every curriculum write marks lastCurrWrite\n';
const F0=SRC.indexOf("function initFb() {"), F1=SRC.indexOf("\n}\n",F0);
ok("it sits in initFb, right after the database is set (before anything listens or paints)",F0>=0&&B0>F0&&B1<F1&&count(SRC,DBLINE+BLOCK)===1&&
  SRC.slice(F0,B0).indexOf(".on(")<0&&SRC.slice(F0,B0).indexOf("renderAll")<0);
const code=BLOCK.replace(/\/\/[^\n]*/g,"").split("\n").map(l=>l.trim()).filter(Boolean).join("\n");
ok("one line: the job counts kept before the database are forgotten (memory only)",code==='if(typeof skJobN!=="undefined") skJobN={};',code);
ok("no write, no timer, no listener, no read, no paint in it",!/HA_LS|localStorage|\.set\(|\.update\(|\.push\(|\.on\(|\.once\(|\bref\(|setTimeout|setInterval|renderAll/.test(code));
const BASE=SRC.replace(BLOCK,"");
ok("taken out, nothing of it is left",BASE.indexOf("SKJOBSREADY")<0&&BASE.indexOf(DBLINE+"\n    // DRY-RUN:")>=0&&BASE!==SRC);
// Hub bundle 2026-12-02: this change ships in one merge with its two sisters (KCPICKSHELF, SKJOBSREADY, KCSPRINTCARD — her "do all
// of those"), so "the app before" takes each sister block out too, while origin/main doesn't hold it yet.
function hubSisters(b,main){
  [["  // KCSPRINTCARD_START","  // KCSPRINTCARD_END\n","// KCSPRINTCARD_START"],["    // SKJOBSREADY_START","    // SKJOBSREADY_END\n","// SKJOBSREADY_START"],["\n  // KCPICKSHELF_START","// KCPICKSHELF_END\n ","// KCPICKSHELF_START"]]
    .forEach(function(x){ if(main.indexOf(x[2])>=0) return; const i=b.indexOf(x[0]), j=b.indexOf(x[1]); if(i>=0&&j>i) b=b.slice(0,i)+b.slice(j+x[1].length); });
  return b; }
{ let main=null; try{ main=cp.execFileSync("git",["show","origin/main:index.html"],{cwd:__dirname,encoding:"utf8",maxBuffer:1<<28,stdio:["ignore","pipe","ignore"]}); }catch(e){ main=null; }
  if(main===null) console.log("  (origin/main not readable here — the tree-minus-the-feature check is skipped)");
  else if(main.indexOf("// SKJOBSREADY_START")>=0) console.log("  (origin/main already holds the block — the tree-minus-the-feature check is for the branch before its merge)");
  else { // the sister change on this same branch (\u{1F3C6} KCPICKSHELF, its own commit) is taken out too while origin/main doesn't hold it yet
    const o="\n  // KCPICKSHELF_START", c="// KCPICKSHELF_END\n ", i=BASE.indexOf(o), j=BASE.indexOf(c);
    const base=(main.indexOf("// KCPICKSHELF_START")<0&&i>=0&&j>i)?BASE.slice(0,i)+BASE.slice(j+c.length):BASE;
    ok("this tree minus the block is origin/main's index.html, byte for byte",hubSisters(base,main)===main,{base:base.length,main:main.length}); } }
{ const a=SRC.indexOf("// SEASONKID_START"), b=SRC.indexOf("// SEASONKID_END");
  ok("the Our plans block (SEASONKID) is untouched — its skJobsN, its one read and its own repaint are as they were",
    BLOCK.length>0&&(B0<a||B0>b)&&count(SRC,'function skJobsN(k){\n  const c=skJobN[k]; if(c&&Date.now()-c.at<6e4) return c.n;\n  skJobN[k]={n:c?c.n:0,at:Date.now()};\n'
    +'  if(typeof db!=="undefined"&&db) db.ref("seasonJobs/"+k).once("value",function(x){ const J=x.val()||{},t=_todayStr(),w=(skJobN[k]||{}).n; let n=0;\n'
    +'    for(const i in J){ const j=J[i]; if(j&&j.show<=t&&!j.done) n++; } skJobN[k]={n:n,at:Date.now()}; if(n!==w&&tab==="kids") renderAllSoon(); });\n'
    +'  return skJobN[k].n;\n}\n')===1&&count(SRC,"var skJobN={};")===1); }
ok("the boot order that causes it is as it was (the link sets tab kids, then initFb waits for sign-in, then the boot paint)",
  count(SRC,'if(_kioskK()){ tab="kids"; document.body.classList.add("kioskd"); }')===1&&count(SRC,"\ninitFb();\n")===1&&
  SRC.indexOf('if(_kioskK()){ tab="kids";')<SRC.indexOf("\ninitFb();\n")&&SRC.indexOf("\ninitFb();\n")<SRC.indexOf('[HA] boot paint failed')&&
  count(SRC,"if(!_haAuthOk){ haAuthGate(); return; }")===1);
ok("no kid or family names in it",!/lincoln|ellis|lucy|julian|taylor|kenzie|makenzie|andrew|caleb|zuri|howe|dewalt|burris|sara\b/i.test(BLOCK+fs.readFileSync(__filename,"utf8").replace(/no kid or family names in it",!\/[^\n]*/,"")));
const BASE_PATH=path.join(os.tmpdir(),"sk_jobs_ready_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);
process.on("exit",()=>{ try{ fs.unlinkSync(BASE_PATH); }catch(e){} });

// ── a world: the demo family; Kid A has one Our plans job showing today, Kid B none; Monday 2026-11-09 10:30 ──
const LINKS={full:"",tablet:"?kiosk=general",corner:"?kiosk=corner"};
const KA="kid_a", KB="kid_b";
const loc=q=>({search:q,hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/"+q,origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}});
function seed(d){ d.seasonJobs={kid_a:{sj1:{t:"Hang the lights",show:"2026-11-09",done:false},sj2:{t:"Done already",show:"2026-11-08",done:true}}}; }
const WATCH='var __calls=[];(function(){ ["renderAllSoon"].forEach(function(n){ var f=globalThis[n]; if(typeof f!=="function") return;'
  +' globalThis[n]=function(){ __calls.push(n); return f.apply(this,arguments); }; }); })();';
// o.held: the sign-in is held back (a firebase.auth stand-in that answers only when R.signIn() is called) — the real boot's order
async function open(link,o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const d=JSON.parse(JSON.stringify(FX.db)); seed(d);
  const db=S.makeDb(d,clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  const index=o.base?BASE_PATH:INDEX;
  const reads=[];
  const mk=(name,dev,q,held)=>{ let s=12345; const M=Object.create(Math); M.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
    const g={Math:M,location:loc(q)};
    if(held){
      const api=db.api(dev), ref0=api.ref; api.ref=p=>{ const r=ref0(p); const once0=r.once; r.once=function(){ reads.push(p); return once0.apply(r,arguments); }; return r; };
      const auth={currentUser:null,onAuthStateChanged(cb){ held.cb=cb; return function(){}; },signOut(){ return Promise.resolve(); }};
      const fb={apps:[],initializeApp(){ fb.apps.push({}); return fb.apps[0]; },database(){ return api; },auth:function(){ return auth; },storage:undefined};
      g.firebase=fb;
    }
    return S.bootDevice({name,dev,db,clock,sched,family:FX.family,indexPath:index,globals:g}); };
  const A=mk("builder","dev_a",""); A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",0,0)+30000; A.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",10,30); await flush(2000);
  const held={cb:null};
  const D=mk(link,"dev_x",LINKS[link],held);
  D.run(WATCH);
  const R={link,D,db,clock,sched,flush,reads,held};
  R.paint=()=>D.run('__HARNESS_NO_RENDER=false; try{ renderAll(); }finally{ __HARNESS_NO_RENDER=true; }');
  // the app's own paints are let through while time runs (renderAllSoon's timer → renderAll), so a count that shows came from the app
  R.live=async ms=>{ D.run('__HARNESS_NO_RENDER=false;'); try{ await flush(ms); }finally{ D.run('__HARNESS_NO_RENDER=true;'); } };
  R.signIn=async()=>{ D.run('__HARNESS_NO_RENDER=false;'); try{ held.cb({uid:"demo_user"}); }finally{ D.run('__HARNESS_NO_RENDER=true;'); } };
  R.content=()=>D.run('document.getElementById("content").innerHTML');
  R.tile=()=>{ const h=R.content(), i=h.indexOf("✨ Our plans"); return i<0?null:h.slice(i,h.indexOf("</button>",i)); };
  R.jobs=()=>{ const t=R.tile(); return t===null?null:(t.match(/🧹 (\d+) job/)||[0,0])[1]*1; };
  R.calls=()=>D.run('__calls.slice()');
  R.writes=()=>db.log.filter(w=>w.dev===D.id).map(w=>w.op+" "+w.path);
  R.sj=k=>R.reads.filter(p=>p==="seasonJobs/"+k).length;
  R.db=()=>D.run('!!db');
  R.timers=()=>sched.intervals?sched.intervals.size:null;
  return R;
}

(async function(){
  // ── 2. the Kids' Corner link: the database not there at the first paint, then there ──
  console.log("Kids' Corner link: the first paint before the database, then sign-in");
  const N=await open("corner",{held:true}), O=await open("corner",{held:true,base:true});
  for(const X of [N,O]){ X.D.run('kcPick("'+KA+'")'); X.paint(); }   // the boot paint: the kid this device remembers, before sign-in
  ok("(the boot paint is the Corner, with no database yet, on both trees)",N.D.run("tab")==="kids"&&!N.db()&&!O.db()&&N.tile()!==null&&O.tile()!==null,[N.tile(),O.tile()]);
  ok("first paint: no count, nothing read (both trees)",N.jobs()===0&&O.jobs()===0&&N.reads.length===0&&O.reads.length===0);
  ok("a 0 is kept with no read behind it (both trees — skJobsN is unchanged)",[N,O].every(X=>{ const c=JSON.parse(X.D.run('JSON.stringify(skJobN)'))[KA]; return c&&c.n===0; }));
  for(const X of [N,O]) X.clock.now+=20000;   // the sign-in answers some seconds later (well inside the minute)
  for(const X of [N,O]){ await X.signIn(); await X.live(3000); }
  ok("(signed in: the database is there, on both trees)",N.db()&&O.db());
  ok("now — the paint right after sign-in read Kid A's jobs once",N.sj(KA)===1,N.reads);
  ok("now — the read's own repaint (renderAllSoon) came, and the button says 🧹 1 job — no test paint, no minute's wait",
    N.calls().indexOf("renderAllSoon")>=0&&N.jobs()===1,{calls:N.calls(),tile:N.tile()});
  ok("before — no read after sign-in, the count still missing",O.sj(KA)===0&&O.jobs()===0,{reads:O.reads,tile:O.tile()});
  for(const X of [N,O]){ X.clock.now+=25000; X.paint(); }
  ok("before — still missing at a later paint inside the minute",O.jobs()===0&&O.sj(KA)===0,O.tile());
  for(const X of [N,O]){ X.clock.now+=20000; X.paint(); await X.live(3000); }
  ok("before — it came only after the minute (a read, then the count)",O.sj(KA)===1&&O.jobs()===1,{reads:O.reads,tile:O.tile()});
  ok("now — still 🧹 1 job, and that minute's later paints read nothing more",N.jobs()===1&&N.sj(KA)===1,{reads:N.reads,tile:N.tile()});

  // ── 3. a real 0 is kept as before; no extra reads per paint ──
  console.log("a real 0 (read done, no jobs) is kept for the minute");
  for(const X of [N,O]){ X.D.run('__HARNESS_NO_RENDER=false; try{ kcPick("'+KB+'"); }finally{ __HARNESS_NO_RENDER=true; }'); await X.live(3000); }
  ok("Kid B: one read, no count (both trees)",N.sj(KB)===1&&O.sj(KB)===1&&N.jobs()===0&&O.jobs()===0,[N.reads,O.reads]);
  ok("Kid B's 0 is kept",JSON.parse(N.D.run('JSON.stringify(skJobN)'))[KB].n===0);
  for(let i=0;i<4;i++){ for(const X of [N,O]){ X.clock.now+=5000; X.paint(); await X.live(500); } }
  ok("four more paints inside the minute: no new read (both trees)",N.sj(KB)===1&&O.sj(KB)===1,[N.reads,O.reads]);
  for(const X of [N,O]){ X.clock.now+=45000; X.paint(); await X.live(500); }
  ok("past the minute: one more read, as before",N.sj(KB)===2&&O.sj(KB)===2,[N.reads,O.reads]);
  ok("Kids' Corner link: the same writes as before (the sandbox boot's own), none of them Our plans",
    JSON.stringify(N.writes().sort())===JSON.stringify(O.writes().sort())&&!N.writes().some(w=>/season/i.test(w)),[N.writes(),O.writes()]);

  // ── 4. main app and General tablet: unchanged ──
  for(const link of ["full","tablet"]){
    const label=link==="full"?"main app":"General tablet";
    console.log(label+": sign-in, then Kid A's Corner");
    const X=await open(link,{held:true}), Y=await open(link,{held:true,base:true});
    for(const W of [X,Y]){ W.paint(); }
    ok(label+": (the boot paint is not the Corner; no database yet)",X.D.run("tab")!=="kids"&&X.tile()===null&&!X.db(),X.D.run("tab"));
    for(const W of [X,Y]){ W.clock.now+=20000; await W.signIn(); await W.live(3000);
      W.D.run('__HARNESS_NO_RENDER=false; try{ '+(link==="tablet"?'kkTouch(); kkSel("'+KA+'"); kcCalSet("today","'+KA+'")':'haMomOff(); showTab("kids"); kcPick("'+KA+'")')+' }finally{ __HARNESS_NO_RENDER=true; }');
      await W.live(3000); }
    ok(label+": 🧹 1 job at once (both trees)",X.jobs()===1&&Y.jobs()===1,[X.tile(),Y.tile()]);
    ok(label+": the same page and the same reads as before",X.content()===Y.content()&&JSON.stringify(X.reads)===JSON.stringify(Y.reads),[X.reads.length,Y.reads.length]);
    ok(label+": the same writes as before (the sandbox boot's own), none of them Our plans",
      JSON.stringify(X.writes().sort())===JSON.stringify(Y.writes().sort())&&!X.writes().some(w=>/season/i.test(w)),[X.writes(),Y.writes()]);
  }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

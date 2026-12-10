/*
 * 🏆 KCPICKSHELF — a kid switch closes the trophy shelf of the kid switched away from (her "do all of those" 2026-12-02, from the
 * Kids' Corner link walk).
 *
 * The gap: tsOpenKid (whose shelf is open, this device's memory only) was not cleared by kcPick. Kid A opens their shelf, Kid B's
 * name is tapped (Kid B shows no shelf, since it draws only for tsOpenKid), Kid A's name again → Kid A's shelf was open again.
 * Our trip, Our plans and the wish list don't do this: tkOn / skOn / wlOn close them when the kid differs.
 *
 * What is proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js on the made-up demo family, one device per link
 * (main app, General tablet ?kiosk=general via kkSel, Kids' Corner link ?kiosk=corner via the kid buttons → kcPick):
 *   1. The change is one marked block inside kcPick, before its one paint; taken out, the file is the app before (origin/main,
 *      while the block is not merged there yet).
 *   2. Kid A opens the shelf → Kid B → Kid A: before, the shelf is open again; now, Kid A's Corner front page, shelf closed.
 *   3. A tap on the shelf's own kid keeps it open — the same as the wish list on that same tap (both trees).
 *   4. tsToggle still opens and closes the shelf; no extra paint (tsToggle is not called by a pick); nothing written.
 * No kid or family names: the fixture is synthetic.   run: node test_kc_pick_shelf.js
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
const OPEN="\n  // KCPICKSHELF_START", CLOSE="// KCPICKSHELF_END\n ";   // the block runs from the line break after kcView="cal"; to the space before renderAll()
const B0=SRC.indexOf(OPEN), B1=SRC.indexOf(CLOSE);
const BLOCK=(B0>=0&&B1>B0)?SRC.slice(B0,B1+CLOSE.length):"";
ok("one KCPICKSHELF block",count(SRC,"// KCPICKSHELF_START")===1&&count(SRC,"// KCPICKSHELF_END")===1&&BLOCK.length>0);
const P0=SRC.indexOf("function kcPick(k){"), P1=SRC.indexOf("\n",SRC.indexOf("// KCPICKSHELF_END",P0)+1);
const PICK=SRC.slice(P0,SRC.indexOf("}\n",P1)+1);
ok("it sits inside kcPick, after its resets and before its one paint",P0>=0&&B0>P0&&SRC.slice(P0,B0).endsWith('kcConfirmDel=null; kcView="cal";')&&
  SRC.slice(B0+BLOCK.length).startsWith(' renderAll(); try{window.scrollTo(0,0);}catch(e){} }\n')&&count(PICK,"renderAll()")===1,PICK);
const code=BLOCK.replace(/\/\/[^\n]*/g,"").split("\n").map(l=>l.trim()).filter(Boolean).join("\n");
ok("one line: the shelf cleared when it belongs to another kid (guarded like kcPick's neighbours)",
  code==='if(typeof tsOpenKid!=="undefined"&&tsOpenKid&&tsOpenKid!==kcKid) tsOpenKid="";',code);
ok("no write, no timer, no listener, no paint, no tsToggle in it",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.push\(|\.on\(|setTimeout|setInterval|renderAll|tsToggle/.test(code));
const BASE=SRC.slice(0,B0)+SRC.slice(B0+BLOCK.length);
ok("taken out, nothing of it is left and kcPick is its one line again",BASE.indexOf("KCPICKSHELF")<0&&BASE!==SRC&&
  count(BASE,'kcConfirmDel=null; kcView="cal"; renderAll(); try{window.scrollTo(0,0);}catch(e){} }\n')===1);
// Hub bundle 2026-12-02: this change ships in one merge with its two sisters (KCPICKSHELF, SKJOBSREADY, KCSPRINTCARD — her "do all
// of those"), so "the app before" takes each sister block out too, while origin/main doesn't hold it yet.
function hubSisters(b,main){
  [["  // KCSPRINTCARD_START","  // KCSPRINTCARD_END\n","// KCSPRINTCARD_START"],["    // SKJOBSREADY_START","    // SKJOBSREADY_END\n","// SKJOBSREADY_START"],["\n  // KCPICKSHELF_START","// KCPICKSHELF_END\n ","// KCPICKSHELF_START"]]
    .forEach(function(x){ if(main.indexOf(x[2])>=0) return; const i=b.indexOf(x[0]), j=b.indexOf(x[1]); if(i>=0&&j>i) b=b.slice(0,i)+b.slice(j+x[1].length); });
  return b; }
{ let main=null; try{ main=cp.execFileSync("git",["show","origin/main:index.html"],{cwd:__dirname,encoding:"utf8",maxBuffer:1<<28,stdio:["ignore","pipe","ignore"]}); }catch(e){ main=null; }
  if(main===null) console.log("  (origin/main not readable here — the tree-minus-the-feature check is skipped)");
  else if(main.indexOf("// KCPICKSHELF_START")>=0) console.log("  (origin/main already holds the block — the tree-minus-the-feature check is for the branch before its merge)");
  else { // the sister change on this same branch (🧹 SKJOBSREADY, its own commit) is taken out too while origin/main doesn't hold it yet
    const i=BASE.indexOf("    // SKJOBSREADY_START"), j=BASE.indexOf("    // SKJOBSREADY_END\n");
    const base=(main.indexOf("// SKJOBSREADY_START")<0&&i>=0&&j>i)?BASE.slice(0,i)+BASE.slice(j+"    // SKJOBSREADY_END\n".length):BASE;
    ok("this tree minus the block is origin/main's index.html, byte for byte",hubSisters(base,main)===main,{base:base.length,main:main.length}); } }
ok("the shelf's own toggle, the Corner's open checks and the tablet's kkSel→kcPick are as they were",
  count(SRC,'function tsToggle(k){ tsOpenKid=(tsOpenKid===k)?"":k; try{ renderAll(); }catch(e){} }')===1&&
  count(SRC,'function tkOn(k){ if(tkKid&&(tkKid!==k||tab!=="kids")) tkClose(); return tkKid===k; }')===1&&
  count(SRC,'function skOn(k){ if(skKid&&(skKid!==k||typeof tab==="undefined"||tab!=="kids")) skClose(); return !!skKid&&skKid===k; }')===1&&
  count(SRC,'function wlOn(k){ if(wlKid&&(wlKid!==k||typeof tab==="undefined"||tab!=="kids")) wlClose(); return !!wlKid&&wlKid===k; }')===1&&
  count(SRC,'kcPick(k); return; }   // kcPick paints and scrolls to the top')===1);
ok("no kid or family names in it",!/lincoln|ellis|lucy|julian|taylor|kenzie|makenzie|andrew|caleb|zuri|howe|dewalt|burris|sara\b/i.test(BLOCK+fs.readFileSync(__filename,"utf8").replace(/no kid or family names in it",!\/[^\n]*/,"")));
ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0);
const BASE_PATH=path.join(os.tmpdir(),"kc_pick_shelf_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);
process.on("exit",()=>{ try{ fs.unlinkSync(BASE_PATH); }catch(e){} });

// ── a world: the demo family; Monday 2026-11-09 10:30; ONE device opened by a link ──
const LINKS={full:"",fullDry:"?dryrun=1",tablet:"?kiosk=general",corner:"?kiosk=corner"};
const KA="kid_a", KB="kid_b";
const loc=q=>({search:q,hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/"+q,origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}});
const WATCH='var __calls=[];(function(){ ["tsToggle","renderAll"].forEach(function(n){ var f=globalThis[n]; if(typeof f!=="function") return;'
  +' globalThis[n]=function(){ __calls.push(n); return f.apply(this,arguments); }; }); })();';
async function open(link,o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const d=JSON.parse(JSON.stringify(FX.db));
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
  D.run(fs.readFileSync(path.join(__dirname,"wishes.js"),"utf8"));
  D.run(WATCH);
  const R={link,D,db,clock,sched,flush};
  R.paint=()=>D.run('__HARNESS_NO_RENDER=false; try{ renderAll(); }finally{ __HARNESS_NO_RENDER=true; }');
  R.settle=async()=>{ R.paint(); await flush(3000); R.paint(); };
  R.pick=async k=>{ D.run('__HARNESS_NO_RENDER=false; try{ '+(link==="tablet"?'kkTouch(); kkSel("'+k+'"); kcCalSet("today","'+k+'")':'kcPick("'+k+'")')+' }finally{ __HARNESS_NO_RENDER=true; }'); await flush(3000); R.paint(); };
  R.toggle=async k=>{ D.run('__HARNESS_NO_RENDER=false; try{ tsToggle("'+k+'"); }finally{ __HARNESS_NO_RENDER=true; }'); await flush(3000); R.paint(); };
  R.content=()=>D.run('document.getElementById("content").innerHTML');
  R.calls=()=>D.run('__calls.slice()');
  R.reset=()=>D.run('__calls.length=0;');
  R.writes=mark=>db.log.slice(mark).filter(w=>w.dev===D.id).map(w=>w.op+" "+w.path);
  R.st=()=>JSON.parse(D.run('JSON.stringify({tab:tab,kcKid:kcKid,ts:tsOpenKid,wl:wlKid})'));
  R.shelf=()=>R.content().indexOf("’s Trophy Shelf</div>")>=0;   // the shelf's own heading (tsShelfHTML), drawn only while it is open
  R.front=k=>{ const h=R.content(); return h.indexOf("kcCalSet('today','"+k+"')")>=0&&h.indexOf("wlOpen('"+k+"')")>=0; };   // the Corner's front page
  return R;
}

(async function(){
  // ── 2. Kid A's shelf → Kid B → Kid A, on each link ──
  for(const link of ["full","tablet","corner","fullDry"]){
    const label={full:"main app",tablet:"General tablet (kkSel)",corner:"Kids' Corner link (kid buttons)",fullDry:"main app ?dryrun=1"}[link];
    console.log(label+": Kid A's shelf, Kid B, Kid A");
    const N=await open(link), O=await open(link,{base:true});
    for(const X of [N,O]){ await X.pick(KA); await X.toggle(KA); }
    ok(label+": (Kid A's shelf opens with tsToggle, both trees)",N.st().ts===KA&&O.st().ts===KA&&N.shelf()&&O.shelf(),[N.st(),O.st()]);
    if(link==="corner") ok(label+": (Kid B's button is on Kid A's Corner)",N.content().indexOf("kcPick('"+KB+"')")>=0);
    const mark=N.db.log.length; N.reset(); O.reset();
    for(const X of [N,O]){ await X.pick(KB); }
    ok(label+": Kid B's Corner shows no shelf (both trees)",N.st().kcKid===KB&&!N.shelf()&&!O.shelf()&&N.front(KB),N.st());
    ok(label+": before — the shelf is still Kid A's in memory",O.st().ts===KA,O.st());
    ok(label+": now — the switch cleared it",N.st().ts==="",N.st());
    for(const X of [N,O]){ await X.pick(KA); }
    ok(label+": before — back on Kid A: the shelf is open again",O.st().ts===KA&&O.shelf(),O.st());
    ok(label+": now — back on Kid A: the Corner's front page, shelf closed",N.st().kcKid===KA&&N.st().ts===""&&!N.shelf()&&N.front(KA),{st:N.st(),front:N.front(KA)});
    ok(label+": no extra paint (tsToggle not called by a pick; the same paints as before)",N.calls().indexOf("tsToggle")<0&&
      N.calls().filter(c=>c==="renderAll").length===O.calls().filter(c=>c==="renderAll").length,[N.calls(),O.calls()]);
    ok(label+": nothing written",N.writes(mark).length===0,N.writes(mark));
    await N.toggle(KA);
    ok(label+": tsToggle still opens the shelf",N.st().ts===KA&&N.shelf(),N.st());
    await N.toggle(KA);
    ok(label+": …and closes it",N.st().ts===""&&!N.shelf(),N.st());
  }

  // ── 3. a tap on the shelf's own kid: kept, like the wish list on that same tap ──
  console.log("the same kid tapped again (the tablet's name row; kcPick on the same kid elsewhere)");
  for(const link of ["tablet","full"]){
    const N=await open(link), O=await open(link,{base:true});
    for(const X of [N,O]){ await X.pick(KA); await X.toggle(KA); await X.pick(KA); }
    ok(link+": the shelf's own kid again — the shelf stays open, as before",N.st().ts===KA&&N.shelf()&&O.st().ts===KA&&O.shelf(),[N.st(),O.st()]);
    ok(link+": the same page as before",N.content()===O.content());
    await N.toggle(KA); N.D.run('wlOpen("'+KA+'")'); await N.settle(); await N.pick(KA);
    ok(link+": (the wish list does the same on that tap: still open)",N.st().wl===KA,N.st());
  }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

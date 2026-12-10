/*
 * KKOPEN — a circle in the General Console's All grid opens that kid's page on that list (Andrew's ask 2026-12-10: "if I click the
 * afternoon circle for Lincoln, that when it opens up Lincoln's chores, it shows his afternoon version, so that way it could save an
 * extra click … Obviously his name, it would open to where it is actively").
 *
 * Proved here — the WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up demo family:
 *   1. The blocks are marked; the script block writes nothing and never ticks.
 *   2. On the console every kid circle carries the tap, and Mom's and Dad's (KKOPENPAR: their page opens at that list's heading); the full app's grid does not.
 *   3. A circle opens that kid's page on that list, and writes nothing; the name still opens the list for the time of day.
 *   4. The picked list falls back to the clock's list after the console's idle time, like a button's pick.
 * No kid or family names: the fixture is synthetic.   run: node test_kk_open.js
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
  { const A=SRC.indexOf("// KKOPEN_START"), B=SRC.indexOf("// KKOPEN_END");
    ok("one KKOPEN script block, right after KKLIST",A>0&&B>A&&count(SRC,"// KKOPEN_START")===1&&SRC.indexOf("// KKLIST_END\n// KKOPEN_START")>0);
    const block=SRC.slice(A,B).replace(/\/\/[^\n]*/g,"");
    ok("it writes nothing and never ticks (no db, no storage, no toggle)",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|toggle[A-Z]/.test(block));
    ok("the tap is the page's own pick, then the name's own tap; console only, kids only",/if\(!_kioskR\(\)\) return;/.test(block)&&/if\(ROSTER\.indexOf\(k\)<0\) return;/.test(block)&&/kkListPick=\{kid:k,slot:slot,at:Date\.now\(\)\};\n  kkSel\(k\);/.test(block));
    const CA=SRC.indexOf("/* KKOPEN_START"), CB=SRC.indexOf("/* KKOPEN_END */"), rules=SRC.slice(CA,CB).split("\n").slice(1).filter(Boolean);
    ok("one KKOPEN style block, console grid only, the quiet press (no blue flash)",CA>0&&CB>CA&&rules.length===3&&rules.every(r=>r.split("{")[0].split(",").every(sel=>/^body\.kioskr #sl-grid \.kko-tap/.test(sel)))&&/-webkit-tap-highlight-color:transparent/.test(rules.join(""))&&/:active\{transform:scale\(\.94\);opacity:\.65\}/.test(rules.join("")),rules);
    ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0); }

  const F=await open("full"), T=await open("tablet");
  console.log("the grid");
  await T.settle();
  const g=T.html("sl-grid"), cells=g.match(/<div class="sl-cell kko-tap" onclick="kkOpenList\('kid_[a-z]','[a-z]+'\)">/g)||[];
  const kids=T.D.run("JSON.stringify(SL_KIDS)"), slots=T.D.run("JSON.stringify(activeSlots())");
  ok("(the console boots on All, 10:30 AM)",T.D.get("tab")==="schedule"&&T.D.get("kid")==="all"&&T.D.run("kkPolishNow()")==="morning");
  ok("every kid circle carries the tap, one per kid per list",cells.length===JSON.parse(kids).length*JSON.parse(slots).length&&new Set(cells).size===cells.length&&cells.length>=8,[cells.length,kids,slots]);
  ok("the circle itself is drawn as before inside its square",/<div class="sl-cell kko-tap" onclick="kkOpenList\('kid_a','morning'\)"><div class="sl-dot /.test(g));
  const pcells=(g.match(/<div class="sl-cell kko-tap" onclick="kkOpenList\('(?:mom|dad)','[a-z]+'\)">/g)||[]);
  { const due=JSON.parse(T.D.run('JSON.stringify(["mom","dad"].map(function(w){ var by=kkParDay(w).by; return Object.keys(by).filter(function(r){ return by[r].due>0; }).length; }))'));
    ok("KKOPENPAR: Mom's and Dad's circles carry the tap too, one for each of their lists with something due today (a dash stays a dash)",pcells.length===due[0]+due[1]&&pcells.length>0&&new Set(pcells).size===pcells.length,[pcells,due]); }
  { await F.run('showTab("schedule")'); const fg=F.html("sl-grid")+F.html("content");
    ok("the full app's grid has no such tap",fg.indexOf("kkOpenList(")<0&&fg.indexOf("kko-tap")<0); }
  ok("off the console the tap does nothing",F.D.run('(function(){ var p=kkListPick, t=tab; kkOpenList("'+KID+'","evening"); return kkListPick===p&&tab===t; })()')===true);

  console.log("a circle opens that list");
  const on=s=>new RegExp('<button class="kkl-tab on" onclick="kkListSet\\(\''+s+'\'\\)"').test(T.html("content"));
  { const w=await T.run('kkTouch(); kkOpenList("'+KID+'","afternoon")');
    ok("Kid A's Afternoon circle: Kid A's page, on Afternoon, nothing written",w.length===0&&T.D.get("tab")==="kids"&&T.D.get("kcKid")===KID&&T.D.get("kkQuickKid")===KID&&/class="kkl-name">Kid A</.test(T.html("content"))&&on("afternoon"),w);
    ok("…the name row lights that kid, the navy bar is on top",/class="kk-btn active" onclick="kkSel\('kid_a'\)"/.test(T.html("kiosk-kids"))&&/class="kkp-top"/.test(T.html("kkl-top"))); }
  await T.run('kkTouch(); kkSel("all")');
  { const w=await T.run('kkTouch(); kkOpenList("'+KID2+'","evening")');
    ok("back on All, Kid B's Evening circle: Kid B's page, on Evening",w.length===0&&T.D.get("kcKid")===KID2&&/class="kkl-name">Kid B</.test(T.html("content"))&&on("evening"),w); }
  await T.run('kkTouch(); kkSel("all")');
  await T.run('kkTouch(); kkOpenList("'+KID+'","chores")');
  ok("the Chores circle: on Chores",on("chores")&&/chores done$/.test((/class="kkl-sum">([^<]*)</.exec(T.html("content"))||[])[1]||""));
  await T.run('kkTouch(); kkSel("all")');
  await T.run('kkTouch(); kkOpenList("'+KID+'","morning")');
  ok("the Morning circle: on Morning",on("morning"));
  ok("a circle never ticks: the kid's ticks are as they were",T.D.run('morningComplete("'+KID+'",_todayDay)')===F.D.run('morningComplete("'+KID+'",_todayDay)'));

  console.log("KKOPENPAR: Mom's and Dad's circles");
  for(const pc of pcells){ const m=/kkOpenList\('(mom|dad)','([a-z]+)'\)/.exec(pc), who=m[1], slot=m[2];
    await T.run('kkTouch(); kkSel("all")');
    const w=await T.run('kkTouch(); kkOpenList("'+who+'","'+slot+'")'), page=T.html("kiosk-mom");
    const heads=(page.match(/letter-spacing:\.04em">[^<]*</g)||[]).map(x=>x.replace(/^[^>]*>/,"").replace(/<$/,"").replace(/^\S+ /,""));
    const at=T.D.run('kkOpenParAt("'+who+'","'+slot+'")'), want={morning:"MORNING",afternoon:"AFTERNOON",evening:"NIGHT",chores:"ONGOING"}[slot];
    ok(who+" · "+slot+": their page opens, nothing written, and the place found is that list's heading ("+want+")",w.length===0&&T.D.get("kkWho")===who&&T.D.get("tab")==="schedule"&&at>=0&&heads[at]===want,[w,at,heads]); }
  ok("a list with nothing due has no place (no scroll)",T.D.run('(function(){ var by=kkParDay("mom").by, r=["morning","afternoon","evening","chores"].filter(function(x){ return !by[x]||!by[x].due; })[0]; return r?kkOpenParAt("mom",r):-1; })()')===-1);
  ok("the scroll goes to the heading by its place on the page, under the name buttons; it ticks and saves nothing",/const hd=el\.children\[1\+2\*at\];/.test(SRC)&&/window\.scrollTo\(\{top:Math\.max\(0,/.test(SRC)&&!/toggle|\bdb\b/.test(SRC.slice(SRC.indexOf("function kkOpenParAt"),SRC.indexOf("// KKOPEN_END"))));
  await T.run('kkTouch(); kkSel("all")');

  console.log("the name, and the clock");
  await T.run('kkTouch(); kkSel("all")'); await T.run('kkTouch(); kkOpenList("'+KID+'","evening")');
  T.clock.now+=T.D.get("KK_IDLE_MS")+1000; await T.run('kkTouch(); kkSel("all")'); await T.run('kkTouch(); kkSel("'+KID+'")');
  ok("after the idle time, the name opens the list for the time of day",on("morning"));
  await T.run('kkTouch(); kkSel("all")'); await T.run('kkTouch(); kkSel("'+KID2+'")');
  ok("another kid's name: the list for the time of day",on("morning")&&/class="kkl-name">Kid B</.test(T.html("content")));
  await T.run('kkTouch(); kkOpenList("nobody","morning")');
  ok("a name that is not a kid: nothing happens",T.D.get("kcKid")===KID2);

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

/*
 * KKLANE — Mom's and Dad's page on the General Console, in the kids' look (Andrew's word 2026-12-10: "I don't like how Mom and Dad
 * expand off the page and are wider than the kids. I would like it to have the same look, so it would be uniform").
 *
 * Proved here — the WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up demo family:
 *   1. The block is marked, writes nothing and never ticks by itself; renderKioskPerson asks for it first and keeps the plain page.
 *   2. Mom's / Dad's page is the kids' page shape (.kkl): the name, "N of M done", the bar, ONE list, the buttons.
 *   3. The jobs are exactly the plain page's jobs, each once across the lists, with the same tap (kkPersonToggle).
 *   4. A tick saves what the plain page's tick saves; the row moves to done; a finished list shows the calm card.
 *   5. The buttons switch lists and write nothing; the pick falls back after the console's idle time.
 *   6. The full app never draws it.
 * No kid or family names: the fixture is synthetic.   run: node test_kk_lane.js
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
  console.log("the block");
  { const A=SRC.indexOf("// KKLANE_START"), B=SRC.indexOf("// KKLANE_END");
    ok("one KKLANE block, right after KKOPEN",A>0&&B>A&&count(SRC,"// KKLANE_START")===1&&SRC.indexOf("// KKOPEN_END\n// KKLANE_START")>0);
    const block=SRC.slice(A,B).replace(/\/\/[^\n]*/g,"");
    ok("it writes nothing (no db, no storage, no timer) and has no style of its own (the kids' KKLIST dressing)",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|setInterval|setTimeout/.test(block)&&SRC.indexOf("/* KKLANE_START")<0);
    ok("a tap is the lane's own tick (kkPersonToggle), never called from here",/onclick="kkPersonToggle\(/.test(block)&&!/\.toggle\(|mcToggle\(|dcToggle\(/.test(block));
    ok("renderKioskPerson asks for it first and keeps the plain page under it",/el\.style\.display="block";\n  if\(typeof kkLaneHTML==="function"\)\{ let p=""; try\{ p=kkLaneHTML\(kkWho\); \}catch\(e\)\{ p=""; \} if\(p\)\{ el\.innerHTML=p; return; \} \}/.test(SRC)&&/done today<\/div><\/div>'/.test(SRC)); }

  const F=await open("full"), T=await open("tablet");
  const taps=h=>(h.match(/onclick="kkPersonToggle\('[^']*'\)"/g)||[]);
  const sum=h=>{ const m=/class="kkl-sum">([^<]*)</.exec(h); return m?m[1]:""; };
  const tabs=h=>(h.match(/<button class="kkl-tab[^>]*>[^<]*<\/button>/g)||[]);
  const plainOf=()=>T.D.run('(function(){ var f=kkLaneHTML, h; kkLaneHTML=undefined; try{ renderKioskPerson(); h=document.getElementById("kiosk-mom").innerHTML; }finally{ kkLaneHTML=f; renderKioskPerson(); } return h; })()');
  for(const who of ["mom","dad"]){
    console.log(who+"'s page");
    await T.run('kkTouch(); kkSel("all")'); await T.run('kkTouch(); kkSel("'+who+'")');
    let q=T.html("kiosk-mom"); const plain=plainOf(), nm=who==="mom"?"Mom":"Dad";
    ok("the kids' page shape: .kkl in their colour, the name, \"N of M done\", the bar",q.indexOf('<div class="kkl" style="--kkl-col:'+T.D.run('kkLane("'+who+'").color')+';')===0&&q.indexOf('<span class="kkl-name">'+nm+'</span>')>0&&/^\d+ of \d+ (done this (morning|afternoon)|done tonight|ongoing done)$/.test(sum(q))&&/class="kkl-bar"><i style="width:\d+%"/.test(q),sum(q));
    ok("(the plain page is still there under it: N of M done today, every list)",/\d+ of \d+ done today/.test(plain)&&taps(plain).length>0&&plain.indexOf("kkl")<0);
    const lists=tabs(q).map(b=>/kkLaneSet\('([a-z]*)'\)/.exec(b)[1]);
    ok("one button per list with something due, one lit, and only that list's jobs on the page",lists.length>0&&count(q,"kkl-tab on")===1&&taps(q).length>0&&taps(q).length<=taps(plain).length,[lists,taps(q).length]);
    let all=[]; for(const sl of lists){ const w=await T.run('kkLaneSet("'+sl+'")'); q=T.html("kiosk-mom");
      ok("button "+(sl||"ongoing")+": writes nothing, lights up",w.length===0&&q.indexOf('<button class="kkl-tab on" onclick="kkLaneSet(\''+sl+'\')">')>0,w); all=all.concat(taps(q)); }
    ok("the lists together hold exactly the plain page's jobs, each once, in its order within a list",JSON.stringify(all)===JSON.stringify(taps(plain)),[all,taps(plain)]);
    { const m=/kkPersonToggle\('([^']*)'\)/.exec(taps(q)[0]), before=sum(q);
      const wt=await T.run("kkPersonToggle('"+m[1]+"')"); q=T.html("kiosk-mom");
      ok("a tick writes one targeted "+(who==="mom"?"momday":"dad")+" path — the lane's own toggle",wt.length===1&&/^set /.test(wt[0])&&wt[0].indexOf("/chores/"+m[1])>0,wt);
      ok("…the row is done, the count moved",q.indexOf('<div class="mr-step done" onclick="kkPersonToggle(\''+m[1]+'\')"><div class="sl-checkbox done">')>0&&sum(q)!==before,[before,sum(q)]);
      const n=taps(q).length;
      if(n===1) ok("…the only job on that list: the calm card",/<div class="kkl-card[^>]*><b>[^<]* done<\/b>/.test(q)&&/ ✓<\/button>/.test(tabs(q).filter(b=>/kkl-tab on/.test(b))[0]),q.slice(0,600));
      else ok("…the Done group is on",q.indexOf("kkl-hasdone")>0);
      const wb=await T.run("kkPersonToggle('"+m[1]+"')");
      ok("the same tap again takes it back (a remove)",wb.length===1&&/^remove /.test(wb[0]),wb); }
    await T.run('kkLaneSet("'+lists[lists.length-1]+'")'); T.clock.now+=T.D.get("KK_IDLE_MS")+1000; T.D.run("kkTouch()"); T.paint();
    ok("after the console's idle time the pick is dropped",T.D.get("kkLanePick")===null);
  }
  console.log("the full app");
  ok("off the console the lane is not drawn at all",(F.html("kiosk-mom")||"").indexOf("kkl")<0);

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

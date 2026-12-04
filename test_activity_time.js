/*
 * 🎯 ACTTIME — Activity time, step 1: independent time (index.html ACTTIME block + tagged lines, acttime.js (lazy), play.js ACTTIME
 * block + tagged lines, sw.js's offline list). Her words 2026-12-02: "be able to start scheduling activities … for particular kids to
 * be done. And it would be like independent time"; another family's mom 2026-12-03: "On breaks and holidays, not school days",
 * "But I like the I need 20 min button too!", finishing earns "A few stars".
 *
 * The WHOLE app runs in the vm sandbox of test_demo_week.js on a synthetic family, twice: THIS tree, and a CONTROL = this tree with
 * the feature taken out (the ACTTIME block removed, every tagged line undone from a literal before/after pair found exactly once; the
 * control is asserted to lack the feature). No origin/main is read. The made-up family (kid_a … kid_d) ticks a few toys on its
 * Activities page. The calendar: Tue 11/10 a school day · Wed 11/11 a holiday at home (pause "school") · Thu 11/12 pause "all" ·
 * Fri 11/13 a trip's away day. The same actTime records go into both worlds' databases; only this tree draws them.
 * No kid or family names: the fixture is synthetic.   run: node test_activity_time.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const P=require(path.join(__dirname,"perf_budget_measure.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");
const ACT=fs.readFileSync(path.join(__dirname,"acttime.js"),"utf8");
const PLAY=fs.readFileSync(path.join(__dirname,"play.js"),"utf8");
const SW=fs.readFileSync(path.join(__dirname,"sw.js"),"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
function firstDiff(a,b){ let i=0; while(i<a.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-120),i+160)+"  ≠  …"+b.slice(Math.max(0,i-120),i+160); }

// ── the control: the block out, every tagged line undone ──
const B0=SRC.indexOf("// ACTTIME_START"), B1=SRC.indexOf("// ACTTIME_END\n");
const BLOCK=(B0>=0&&B1>B0)?SRC.slice(B0,B1+"// ACTTIME_END\n".length):"";
const CHANGES=[
  ["block","// UNITBREAK_END\n// UNITGATHER_START","// UNITBREAK_END\n"+BLOCK+"// UNITGATHER_START"],
  ["break card","    ((typeof holCardHTML===\"function\")?holCardHTML():\"\")+   // HOLHOME: Mom's \"Pick your holiday list\" when no row is on it yet\n",
   "    ((typeof holCardHTML===\"function\")?holCardHTML():\"\")+   // HOLHOME: Mom's \"Pick your holiday list\" when no row is on it yet\n    ((typeof actHTML===\"function\")?actHTML(\"sched\",kid):\"\")+   // ACTTIME: 🎯 Activity time + Mom's 🙋 I need 20 minutes, on a break day at home\n"],
  ["kids' corner","  h+=kcSchoolHTML(k);\n  try{ h+=grKidBoxHTML(k); }",
   "  h+=kcSchoolHTML(k);\n  if(typeof actHTML===\"function\") h+=actHTML(\"kc\",k);   // ACTTIME: 🎯 Activity time, after the school cards / the break part\n  try{ h+=grKidBoxHTML(k); }"],
  ["mom's day agenda","  let ag=''; try{ ag=mpSchAgendaHTML(who,d); }catch(e){ ag='<div style=\"padding:20px;text-align:center;color:var(--muted)\">Couldn\\u2019t draw this day.</div>'; }\n",
   "  let ag=''; try{ ag=mpSchAgendaHTML(who,d); }catch(e){ ag='<div style=\"padding:20px;text-align:center;color:var(--muted)\">Couldn\\u2019t draw this day.</div>'; }\n  if(typeof actHTML===\"function\") ag+=actHTML(\"agenda\",who,isT?\"\":calDateForWeekDay(d));   // ACTTIME: 🎯 Activity time, after the day's cards\n"],
  // hub 2026-12-04: the line sits below the helpers' lanes (test_helper_lane pins momAgendaHtml → helperLaneHTML as neighbours)
  ["schedule mom view","    if(_hLane&&_hLane.lanes.length) h+=helperLaneHTML(_hLane.lanes);   // 🙋 HELPERLANE: …for their own lane under it\n",
   "    if(_hLane&&_hLane.lanes.length) h+=helperLaneHTML(_hLane.lanes);   // 🙋 HELPERLANE: …for their own lane under it\n    if(typeof actHTML===\"function\") h+=actHTML(\"agenda\",\"mom\",calDateForWeekDay(day));   // ACTTIME: 🎯 Activity time, after the day's cards (and the helpers' lanes)\n"],
  ["mom's day button","  try{ h+=mdCardKidsToday(today,isSchoolDay,true); }catch(e){ h+=mdCardStarBank(true); h+=mdCardKidsToday(today,isSchoolDay); }   // 🧒 KIDBAR (folds ⭐ Star Bank into 🧒 Kids today)\n",
   "  try{ h+=mdCardKidsToday(today,isSchoolDay,true); }catch(e){ h+=mdCardStarBank(true); h+=mdCardKidsToday(today,isSchoolDay); }   // 🧒 KIDBAR (folds ⭐ Star Bank into 🧒 Kids today)\n  if(typeof actNeedBtn===\"function\") h+=actNeedBtn();   // ACTTIME: 🙋 I need 20 minutes (Mom)\n"],
  // ACTTIME2 (step 2, 2026-12-04): Dad's Day draws his "with Dad" plans under his schedule (test_activity_together.js covers it)
  ["dad's day","  try{ h+=dadSchedHTML(dn); }catch(e){}   // 👨 DADFIX: 🗓 My schedule today\n",
   "  try{ h+=dadSchedHTML(dn); }catch(e){}   // 👨 DADFIX: 🗓 My schedule today\n  if(typeof actHTML===\"function\") h+=actHTML(\"dad\",\"dad\");   // ACTTIME2: 🎯 Activity time with Dad, under his schedule\n"],
];
function strip(src){
  for(let i=CHANGES.length-1;i>=0;i--){ const [w,o,n]=CHANGES[i]; if(count(src,n)!==1) throw new Error("change "+w+" not found once"); src=src.split(n).join(o); }
  return src;
}
// play.js: the block out, the four tagged lines undone
const PB0=PLAY.indexOf("// ACTTIME_START"), PB1=PLAY.indexOf("// ACTTIME_END\n");
const PBLOCK=(PB0>=0&&PB1>PB0)?PLAY.slice(PB0,PB1+"// ACTTIME_END\n".length):"";
const PLAY_PAIRS=[
  ["// PLANYFAM_END\n"+PBLOCK+"window.renderPlay=function(c){\n","// PLANYFAM_END\nwindow.renderPlay=function(c){\n"],
  ["onclick=\"plActSheet(\\''+x.id+'\\')\">▶️ Play this</button></div>'+plActPlanBtn(x.id)+'</div>';}).join(\"\");   // ACTTIME: 📅 Plan it (Mom)\n",
   "onclick=\"plActSheet(\\''+x.id+'\\')\">▶️ Play this</button></div></div>';}).join(\"\");\n"],
  ["  h+=plActPlanBtn(x.id,plWizKid);   // ACTTIME: 📅 Plan it (Mom)\n",""],
  ["'</div>'+plActPlanBtn(x.id)+'</div>';}   // ACTTIME: 📅 Plan it (Mom)\n","'</div></div>';}\n"],
  ["    plActPlanBtn(x.id,plNfWizKid)+'<button class=\"retbtn\" style=\"background:#111827\" onclick=\"plWizGo()\">🎲 Show me another</button>');}   // ACTTIME: 📅 Plan it (Mom)\n",
   "    '<button class=\"retbtn\" style=\"background:#111827\" onclick=\"plWizGo()\">🎲 Show me another</button>');}\n"],
];
const PLAY_BASE=(function(){ let s=PLAY; PLAY_PAIRS.forEach(function(p){ if(count(s,p[0])!==1) throw new Error("play.js change not found once: "+p[0].slice(0,60)); s=s.replace(p[0],function(){ return p[1]; }); }); return s; })();

console.log("the change is where it should be");
ok("the ACTTIME block is in index.html once, citing her words and 2026-12-02 / 2026-12-03",BLOCK.length>1500&&count(SRC,"// ACTTIME_START")===1&&count(SRC,"// ACTTIME_END")===1&&/2026-12-02/.test(BLOCK)&&/2026-12-03/.test(BLOCK)&&BLOCK.indexOf("independent time")>0);
ok("acttime.js and play.js carry their own ACTTIME blocks, citing her words",count(ACT,"// ACTTIME_START")===1&&count(ACT,"// ACTTIME_END")===1&&ACT.indexOf("independent time")>0&&/2026-12-02/.test(ACT)&&PBLOCK.length>800&&PBLOCK.indexOf("independent time")>0);
ok("every change is in index.html exactly once ("+CHANGES.length+")",CHANGES.every(c=>count(SRC,c[2])===1));
const BASE=strip(SRC);
ok("the control really lacks the feature: no ACTTIME, no act* hook, no actTime path, and the file is shorter",BASE.indexOf("ACTTIME")<0&&!/\bact(HTML|NeedBtn|Day|Go|Ok)\(/.test(BASE)&&BASE.indexOf("actTime")<0&&BASE.indexOf("acttime")<0&&BASE.length<SRC.length);
ok("…and every old line is back exactly once",CHANGES.every(c=>count(BASE,c[1])===1));
ok("every hook is one whole line tagged \"// ACTTIME:\" (or \"// ACTTIME2:\", step 2)",CHANGES.slice(1).every(c=>{ const a=c[1].split("\n"), b=c[2].split("\n"), add=b.filter(l=>a.indexOf(l)<0); return add.length===1&&/\/\/ ACTTIME2?: /.test(add[0]); }));
{ const hooks=CHANGES.slice(1).map(c=>c[2].split("\n").filter(l=>/\/\/ ACTTIME2?: /.test(l)).join("\n")).join("\n");
  ok("the hooks write nothing (no db, storage, set/update/remove)",!/\bdb\b|HA_LS|\.set\(|\.update\(|\.remove\(|\.transaction\(/.test(hooks)); }
const GROW=Buffer.byteLength(SRC)-Buffer.byteLength(BASE);
console.log("  (index.html grows "+GROW+" bytes; acttime.js "+Buffer.byteLength(ACT)+" bytes; play.js +"+(Buffer.byteLength(PLAY)-Buffer.byteLength(PLAY_BASE))+" bytes)");
ok("index.html grows under 3.5 KB (the bulk is in acttime.js, loaded only when needed)",GROW>0&&GROW<3584,GROW);
ok("play.js control lacks the feature: no plActApi / plActPlanBtn / ACTTIME",!/ACTTIME|plActApi|plActPlanBtn|plActIdeas/.test(PLAY_BASE));
ok("acttime.js is a lazy file: named in HA_LAZY_FILES by the block, kept offline by sw.js, sets _haLazy_acttime last",/HA_LAZY_FILES\.acttime="acttime\.js";/.test(BLOCK)&&/\|acttime\|numcheck\)\\\.js\$\//.test(SW)&&/window\._haLazy_acttime=true;[^\n]*\n?$/.test(ACT.trim()+"\n"));
{ const all=[BLOCK,ACT,PBLOCK].join("\n");
  ok("no regex lookbehind anywhere in the feature",!/\(\?<[=!]/.test(all));
  ok("no syntax newer than the file uses (no ?. / ?? / class fields)",!/\?\.[A-Za-z_$(\[]|\?\?/.test(all.replace(/\/\/[^\n]*/g,"")));
  ok("no listener anywhere in the feature: no .on( / .off(; the block reads with .once only",!/\.on\(|\.off\(/.test(all)&&/\.once\("value"\)/.test(BLOCK)); }
{ const code=ACT.split("\n").filter(l=>!/^\s*\/\//.test(l)).join("\n");
  const w=code.match(/db\.ref\([^)]*\)\.(set|update|remove|transaction|push)\(/g)||[];
  // ACTTIME2 (step 2): + plays-log key set, log-line remove, the partner's done/bid/log/undo/pick, the together plan's, edit's and delete's one update each
  ok("acttime.js's saves: plan set · pick set · done transaction · bid set · plays push · undo update · stars set (7 step-1 sites) + step 2's 10 (the hub-review edit save is its own site)",w.length===17&&code.indexOf('db.ref("actTime/"+iso+"/"+id).set(r)')>0&&code.indexOf('db.ref(P+"/done").transaction(')>0&&code.indexOf('db.ref("play/plPlays").push(')>0&&code.indexOf('db.ref("household/meta/actStars").set(n)')>0,w);
  ok("…each behind actLive() (db && !_dryRun()): every write line is under an actLive() test (3 step-1 one-liners + 3 of step 2's)",count(code,"if(actLive()) db.ref(")===6&&/if\(!actLive\(\)\)\{ r\.done=ts;[^\n]*return true; \}/.test(code)&&/if\(actLive\(\)\)\{\n\s*if\(r\.bid\)/.test(code)&&/function actLive\(\)\{ return !!\(typeof db!=="undefined"&&db\)&&!\(typeof _dryRun==="function"&&_dryRun\(\)\); \}/.test(code));
  ok("no week, scheduler, sweep or projection code is touched: none of their names in the feature",!/weekData|mlQueueLay|packDay|packAround|_mlQueueLayCore|mlEveningSweep|wkProj|REPROJ|famProgBump|relayWeek/.test(code+BLOCK.replace(/\/\/[^\n]*/g,""))); }
{ const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"acttime_base_")); fs.writeFileSync(path.join(tmp,"index.html"),BASE);
  const a=P.measure(__dirname).bootListeners, b=P.measure(tmp).bootListeners;
  ok("start-up listeners unchanged: "+a.count+" in this tree, "+b.count+" in the control (initFb + attachWeekListeners)",a.count===b.count&&JSON.stringify(a.byFunction)===JSON.stringify(b.byFunction));
  fs.rmSync(tmp,{recursive:true,force:true}); }
const BASE_PATH=path.join(os.tmpdir(),"act_time_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);

// ── the made-up family ──
const HAVE={crayons:true,blocks:true,puzzles:true,balls:true,chalk:true};
const CAL={holidays:{hRest:{name:"Rest Day",date:"2026-11-11",pause:"school"},hQuiet:{name:"Quiet Day",date:"2026-11-12",pause:"all"}},
  vacations:{vTrip:{name:"Beach Trip",start:"2026-11-13",end:"2026-11-15",pause:"trip",home:"2026-11-15",easy:0}}};
function fixture(){
  const d=JSON.parse(JSON.stringify(FX.db));
  Object.assign(d.calendar,JSON.parse(JSON.stringify(CAL)));
  d.play={have:HAVE};
  return d;
}
async function world(o){
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const db=S.makeDb(fixture(),clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  let seed=4242; const M=Object.create(Math); M.random=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const A=S.bootDevice({name:o.name,dev:"dev_a",db,clock,sched,family:FX.family,indexPath:o.base?BASE_PATH:INDEX,globals:{Math:M}});
  A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  const W={A,db,clock,sched,flush,R:e=>A.run(e),wk:()=>db.get("ha_active_wk")||A.get("WK")};
  W.roll=async iso=>{ clock.now=hm(iso,0,0)+30000; A.fn("dayRollCheck")(); await flush(90000); };
  W.at=async(iso,h,m)=>{ clock.now=hm(iso,h,m); await flush(2000); };
  W.R('__HARNESS_NO_RENDER=true; tab="kids"; var __toasts=[]; var __gwT=gwShowToast; gwShowToast=function(s){ __toasts.push(String(s)); };');
  W.writes=async expr=>{ const m=W.db.log.length; const v=W.R(expr); await flush(3000); return {v:v,w:W.db.log.slice(m).map(l=>l.op+" "+l.path)}; };
  W.writesP=async expr=>{ const m=W.db.log.length; W.R('var __pv=undefined; Promise.resolve('+expr+').then(function(v){ __pv=v; });'); await flush(1500); await flush(1500); /* twice: a read queued from a promise lands after the first pass */ return {v:W.R("__pv"),w:W.db.log.slice(m).map(l=>l.op+" "+l.path)}; };
  W.listeners=()=>W.db.listeners.length;
  return W;
}
const loadFiles=W=>{ W.A.run(PLAY); W.A.run(ACT); W.R("window.plHave="+JSON.stringify(HAVE)); };   // the Activities page's own play/have listener, as when Mom is on it
const expire=W=>W.R('Object.keys(_actC).forEach(function(k){ _actC[k].at=0; })');
// every screen the part can be on, drawn as the app draws it
const PROBE=`(function(){
  var out={}, sv0={kid:kid,day:day,tab:tab,who:mpSchWho};
  try{
    var S=function(k){ var el={innerHTML:""}; kid=k; day=_todayDay; renderSchedule(el,{kc:true}); return el.innerHTML; };
    out.sched=S("all"); out.schedMom=S("mom"); out.schedA=S("kid_a");
    kid=sv0.kid; day=sv0.day;
    mpSchSet("today"); mpSchWho="mom"; out.mpMom=mpSchBody(); mpSchWho="all"; out.mpAll=mpSchBody();
    out.momsDay=(function(){ var el={innerHTML:""}; renderMomsDay(el); return el.innerHTML; })();
    ["kid_a","kid_b","kid_c"].forEach(function(k){ out["kc_"+k]=kcTodayHTML(k); });
  }finally{ kid=sv0.kid; day=sv0.day; tab=sv0.tab; mpSchWho=sv0.who; }
  return JSON.stringify(out);
})()`;
const probe=(W,mom)=>{ W.R(mom?"haMomOn()":"haMomOff()"); const o=JSON.parse(W.R(PROBE)); W.R("haMomOn()"); return o; };
const partOf=(h,attr)=>{ attr=attr||'data-act="'; const i=h.indexOf('<div '+attr); if(i<0) return ""; let d=0, j=i; const re=/<div\b|<\/div>/g; re.lastIndex=i; let m; while((m=re.exec(h))){ d+=m[0]==="</div>"?-1:1; if(!d){ j=m.index+6; break; } } return h.slice(i,j); };
const needOf=h=>partOf(h,'style="text-align:center;margin:8px 12px"><button data-act-need');
const cut=h=>{ let x=h; for(let g=0;g<4;g++){ const p=partOf(x); if(!p) break; x=x.replace(p,""); } const n=needOf(x); return n?x.replace(n,""):x; };
const has=h=>h.indexOf('data-act="')>=0, hasNeed=h=>h.indexOf('data-act-need="1"')>=0;
const tagsBalanced=h=>["div","span","button","select","option"].every(t=>count(h,"<"+t+">")+count(h,"<"+t+" ")===count(h,"</"+t+">"));
const same=(n,c,keys)=>(keys||Object.keys(n)).every(k=>cut(n[k])===c[k]);
const sameWhy=(n,c)=>Object.keys(n).filter(k=>cut(n[k])!==c[k]).map(k=>k+": "+firstDiff(cut(n[k]),c[k]));
const mirrorBank=async()=>{ const N=global.N, C=global.C; C.db.api("dev_seed").ref("bank").set(N.db.get("bank")); await C.flush(2000); };   // the control never paid: give it this tree's bank so balances match
const putRec=(Ws,iso,id,r)=>Ws.forEach(W=>{ W.db.api("dev_seed").ref("actTime/"+iso+"/"+id).set(r); });

(async function(){
  const N=await world({name:"this tree"}), C=await world({name:"control",base:true}); global.N=N; global.C=C;
  ok("both worlds: week 1 on the board",[N,C].every(W=>W.wk()==="week1"));
  for(const W of [N,C]){ await W.roll("2026-11-09"); await W.roll("2026-11-10"); await W.at("2026-11-10",10,30); }

  // ── 1 · no records: identical screens, nothing loaded, no listener ──
  console.log("1 · no records (Tue 11/10, a school day)");
  { const L0=N.listeners(), L1=C.listeners();
    const n=probe(N,true), c=probe(C,true), nk=probe(N,false), ck=probe(C,false);
    ok("start-up listeners: the same number in both worlds ("+L0+")",L0===L1,[L0,L1]);
    ok("Kids' Corner, the Schedule and both agendas: byte-for-byte the control's",["sched","schedMom","schedA","mpMom","mpAll","kc_kid_a","kc_kid_b","kc_kid_c"].every(k=>n[k]===c[k]),sameWhy(n,c));
    ok("Mom's Day differs by ONE thing: the 🙋 I need 20 minutes button near Kids today",hasNeed(n.momsDay)&&cut(n.momsDay)===c.momsDay&&count(n.momsDay,'data-act-need="1"')===1&&n.momsDay.indexOf("\u{1F64B} I need 20 minutes")>0,firstDiff(cut(n.momsDay),c.momsDay));
    ok("…and only for Mom: a kid's device sees every screen exactly as the control",JSON.stringify(nk)===JSON.stringify(ck),firstDiff(JSON.stringify(nk),JSON.stringify(ck)));
    ok("drawing read the day once (no listener), loaded no file, kept the same listener count",N.R('!!_actC["2026-11-10"]&&_actC["2026-11-10"].v===null')&&N.R('!_haLazyP.acttime&&!window._haLazy_acttime')&&N.listeners()===L0);
    ok("…and wrote nothing",N.db.log.filter(l=>/actTime|play\//.test(l.path)).length===0); }

  // ── 2 · a record arrives: read once a minute, the file is asked for ──
  console.log("2 · a record planned on another device (Tue 11/10)");
  await N.flush(2000); await C.flush(2000);
  putRec([N,C],"2026-11-10","aSeed",{kid:"kid_c",t:"Chalk a hopscotch",mins:15,at:16*60,by:"mom",ts:1});
  await N.flush(2000);
  { N.R("kcTodayHTML('kid_c')"); await N.flush(2000);
    ok("within the minute the cached read stands (no second read yet)",N.R('_actC["2026-11-10"].v')===null);
    expire(N); const L=N.listeners(); N.R("kcTodayHTML('kid_c')"); await N.flush(2000);
    ok("after it: one more .once read brings the record and asks for acttime.js — no listener added",N.R('!!(_actC["2026-11-10"].v&&_actC["2026-11-10"].v.aSeed)')&&N.R('!!_haLazyP.acttime')&&N.listeners()===L); }
  loadFiles(N);
  ok("(set-up) acttime.js and play.js are in this tree's page",N.R('typeof actPartHTML==="function"&&!!window.plActApi&&window._haLazy_acttime===true'));

  // ── 3 · 📅 Plan an activity ──
  console.log("3 · 📅 Plan an activity (Mom only)");
  const shown=N.R('JSON.stringify(plActApi.ideas({}).map(function(x){ return [x.id,x.cat,x.lvl]; }))');
  const IDEAS=JSON.parse(shown);
  ok("the family sees ideas only for what it ticked (play/have), and every one is clean",IDEAS.length>10&&N.R('plActApi.ideas({}).every(function(x){ return plAnyFam.needs(x).every(function(k){ return '+JSON.stringify(HAVE)+'[k]===true; }); })'),IDEAS.length);
  const AID=IDEAS[0][0];
  { const r=await N.writesP('(function(){ haMomOff(); var x=actPlanSheet("'+AID+'","kid_a"); haMomOn(); return x; })()');
    ok("not Mom: the plan sheet does not open",r.v===false&&r.w.length===0); }
  { await N.writesP('actPlanSheet("'+AID+'","kid_a")');
    const sh=N.R('document.getElementById("act-sheet").innerHTML');
    ok("Mom: the sheet — what (this idea / 🎲 any idea), who (each kid), day (today, up to 4 weeks), how long, time of day (no set time first), ⭐ stars",
      sh.indexOf("\u{1F4C5} Plan an activity")>=0&&sh.indexOf('data-actp-one="1"')>0&&sh.indexOf("\u{1F3B2} Any idea from these kinds")>0&&count(sh,'data-actp-kid="')===4&&
      sh.indexOf('type="date" value="2026-11-10" min="2026-11-10" max="2026-12-08"')>0&&[10,15,20,30,45,60].every(m=>sh.indexOf('data-actp-mins="'+m+'"')>0)&&/<option value="">No set time<\/option><option value="420">7:00 AM<\/option>/.test(sh)&&sh.indexOf("\u2B50 Stars for finishing")>0&&tagsBalanced(sh),sh.slice(0,400));
    ok("…kid_a picked already (from the picker), 20 minutes, today",N.R('JSON.stringify([actP.kids,actP.mins,actP.iso,actP.at,actP.any])')==='[{"kid_a":1},20,"2026-11-10",null,false]');
    N.R('actPlanKid("kid_b"); actP.mins=30; actP.at=15*60;');
    N.R('HA_LS.setItem("ha_dryrun","1")'); const d=await N.writes('actPlanSave()'); N.R('HA_LS.removeItem("ha_dryrun")');
    ok("dry run: nothing written",d.w.length===0&&JSON.parse(JSON.stringify(d.v)).length===2,d);
    N.R('Object.keys(_actC["2026-11-10"].v).forEach(function(id){ if(id!=="aSeed") delete _actC["2026-11-10"].v[id]; })');
    await N.writesP('actPlanSheet("'+AID+'","kid_a")'); N.R('actPlanKid("kid_b"); actP.mins=30; actP.at=15*60;');
    const r=await N.writes('actPlanSave()'); const ids=JSON.parse(JSON.stringify(r.v));
    ok("Mom, live: ONE record per kid — two sets at actTime/2026-11-10/<id>",ids.length===2&&r.w.length===2&&r.w.every(w=>/^set actTime\/2026-11-10\/a[0-9a-z]+$/.test(w)),r);
    const recs=ids.map(id=>N.db.get("actTime/2026-11-10/"+id));
    ok("…shape {kid, act, t, mins, at, by:\"mom\", ts} and nothing else",recs.every((x,i)=>JSON.stringify(Object.keys(x).sort())==='["act","at","by","kid","mins","t","ts"]'&&x.kid===["kid_a","kid_b"][i]&&x.act===AID&&x.mins===30&&x.at===900&&x.by==="mom"&&typeof x.ts==="number"&&x.t===N.R('plActApi.find("'+AID+'").t')),recs);
    global.PLAN=ids; }
  { await N.writesP('actPlanSheet(null,"kid_a")');
    const cat=N.R('plActApi.cats()[0].id'), lbl=N.R('plActApi.cats()[0].label');
    ok("with no idea: 🎲 Any idea is the choice, and the kinds are only those the family has ideas for",N.R('actP.any===true')&&N.R('plActApi.cats().every(function(c){ return plActApi.ideas({kinds:[c.id]}).length>0; })'));
    N.R('actPlanKind("'+cat+'"); actP.mins=20;');
    const r=await N.writes('actPlanSave()'); const id=JSON.parse(JSON.stringify(r.v))[0], x=N.db.get("actTime/2026-11-10/"+id);
    ok("🎲 Any idea saves kinds (no act), no time: {kid, kinds, t:\"🎲 Any idea: …\", mins, by, ts}",r.w.length===1&&JSON.stringify(Object.keys(x).sort())==='["by","kid","kinds","mins","t","ts"]'&&x.kinds.join()===cat&&x.t==="\u{1F3B2} Any idea: "+lbl,x);
    global.ANY=id; global.CAT=cat; }
  { await N.writesP('actPlanSheet("'+AID+'")'); const r=await N.writes('actPlanSave()');
    ok("no kid picked: nothing saved (\u201cPick a kid first\u201d)",r.w.length===0&&N.R('__toasts[__toasts.length-1]')==="Pick a kid first");
    N.R('actPlanDay("2026-12-20")'); ok("a day past 4 weeks is refused (stays today)",N.R('actP.iso')==="2026-11-10");
    N.R('actPlanDay("2026-12-08")'); ok("…4 weeks ahead is allowed",N.R('actP.iso')==="2026-12-08"); N.R('actClose()'); }
  // the same records in the control's database
  { const all=N.db.get("actTime/2026-11-10"); C.db.api("dev_seed").ref("actTime/2026-11-10").set(all); await C.flush(2000); expire(N); N.R("kcTodayHTML('kid_a')"); await N.flush(2000); }

  // ── 4 · a school day: after the school cards, nothing about school changes ──
  console.log("4 · a school day (Tue 11/10): after the school cards, never one of them");
  { const n=probe(N,true), c=probe(C,true);
    const kA=n.kc_kid_a, p=partOf(kA);
    ok("Kids' Corner (kid_a): \u201c\u{1F3AF} Activity time\u201d with the idea, 30 min · 3:00 PM, and the any-idea after school",p.indexOf("\u{1F3AF} Activity time")>0&&p.indexOf("30 min \u00B7 3:00 PM")>0&&p.indexOf("\u{1F3B2} Any idea: ")>0&&p.indexOf("20 min \u00B7 after school")>0,p.slice(0,600));
    ok("…listed AFTER every school card",kA.indexOf('data-act="kc"')>kA.lastIndexOf("task-card")&&kA.lastIndexOf("task-card")>0);
    ok("…with ▶ Start and ✓ Done for each, 🎲 Pick an idea on the any-idea one",count(p,'data-act-start="1"')===2&&count(p,'data-act-donebtn="1"')===2&&count(p,'data-act-pick="1"')===1);
    ok("…kid_b sees only their own; kid_c sees the record from the other device (4:00 PM)",partOf(n.kc_kid_b).indexOf("30 min \u00B7 3:00 PM")>0&&count(partOf(n.kc_kid_b),'data-act-row="')===1&&partOf(n.kc_kid_c).indexOf("4:00 PM")>0);
    ok("Mom's agendas (Mom's Day ▸ Schedule, the Schedule's Mom view): every kid's, by name, no kid buttons",["mpMom","schedMom"].every(k=>{ const q=partOf(n[k]); return q.indexOf("Kid A \u00B7 ")>0&&q.indexOf("Kid B \u00B7 ")>0&&q.indexOf("Kid C \u00B7 Chalk a hopscotch")>0&&q.indexOf('data-act-start')<0; }));
    ok("taking the part out leaves every screen exactly the control's (the school cards, their times, the lock, the day)",same(n,c),sameWhy(n,c));
    ok("all screens: balanced tags",Object.keys(n).every(k=>tagsBalanced(n[k])));
    ok("the control shows none of it",Object.keys(c).every(k=>!has(c[k]))); }
  { const q=W=>W.R('JSON.stringify({tasks:weekData.tasks,lay:mlQueueLay(dsRetime(weekData.tasks)).map(function(t){ return [t.id,t.time,t.day,t._offDay||0]; }),kc:["kid_a","kid_b","kid_c"].map(function(k){ return _kcTodayCards(k).map(function(t){ return t.id+"@"+t.time; }); }),line:kcLineCards("kid_a").length})');
    ok("the week's cards, the Mom-loop lay, each kid's day and the day-end count are identical to the control",q(N)===q(C),firstDiff(q(N),q(C)));
    ok("no actTime record ever lands in the week",JSON.stringify(N.db.get("week1")||{}).indexOf("actTime")<0&&N.R('weekData.tasks.every(function(t){ return !/\\u{1F3AF}|Activity time/u.test(t.title||""); })')); }

  // ── 5 · ▶ Start / the timer ──
  console.log("5 · ▶ Start, the timer, ■ Stop");
  { const id=PLAN[0], r=await N.writes('actStart("2026-11-10","'+id+'")');
    ok("▶ Start writes nothing to the database; the timer is this device's (ha_act_run)",r.v===true&&r.w.length===0&&JSON.parse(N.R('HA_LS.getItem("ha_act_run")')).id===id);
    const p=partOf(N.R("kcTodayHTML('kid_a')"));
    ok("Kids' Corner: \u201c\u23F1 Timer on \u2014 ends at 11:00 AM\u201d and \u25A0 Stop in its row (no per-second ticking)",p.indexOf("\u23F1 Timer on \u2014 ends at 11:00 AM")>0&&p.indexOf('data-act-stop="1"')>0,p.slice(0,800));
    ok("one timeout is set for the end — no interval",N.R('!!actRunT')&&!/setInterval/.test(ACT));
    await N.at("2026-11-10",11,1);
    ok("at the end: \u201c\u23F0 Time\u2019s up! Tap \u2713 Done when you\u2019re finished.\u201d and the row says Time\u2019s up",N.R('__toasts.indexOf("\\u23F0 Time\\u2019s up! Tap \\u2713 Done when you\\u2019re finished.")>=0')&&partOf(N.R("kcTodayHTML('kid_a')")).indexOf("\u23F0 Time\u2019s up!")>0);
    N.R('actStart("2026-11-10","'+id+'")'); const r2=await N.writes('actStop()');
    ok("■ Stop ends it early: cleared, ▶ Start back, nothing written",r2.w.length===0&&N.R('actRun===null&&HA_LS.getItem("ha_act_run")===null')&&count(partOf(N.R("kcTodayHTML('kid_a')")),'data-act-start="1"')===2); }

  // ── 6 · the stars setting ──
  console.log("6 · ⭐ the stars setting (family, Mom only)");
  ok("default 5",N.R("actStars()")===5);
  { const r=await N.writes('(function(){ haMomOff(); var x=actStarsSet(3); haMomOn(); return x; })()'); ok("not Mom: refused, nothing written",r.v===false&&r.w.length===0&&N.R("actStars()")===5); }
  { const r=await N.writes('actStarsSet(7)'); ok("a number not offered (7): refused",r.v===false&&r.w.length===0); }
  { N.R('HA_LS.setItem("ha_dryrun","1")'); const r=await N.writes('actStarsSet(3)'); N.R('HA_LS.removeItem("ha_dryrun")');
    ok("dry run: in memory only",r.v===true&&r.w.length===0&&N.R("actStars()")===3); N.R('householdData.meta.actStars=5'); }
  { const r=await N.writes('actStarsSet(3)'); ok("Mom: ONE leaf, set household/meta/actStars = 3",r.v===true&&JSON.stringify(r.w)==='["set household/meta/actStars"]'&&N.db.get("household/meta/actStars")===3&&N.R("actStars()")===3,r); }

  // ── 7 · ✓ Done pays once, logs the play; ↩ Undo ──
  console.log("7 · ✓ Done (pays once, logs the play) and Mom's ↩ Undo");
  const bankSum=k=>{ const a=N.db.get("bank/"+k+"/adjustments")||{}; return Object.keys(a).filter(i=>/\u{1F3AF}/u.test(a[i].note||"")).reduce((s,i)=>s+(a[i].amount||0),0); };
  { const id=PLAN[0], s0=bankSum("kid_a");
    const r=await N.writes('actDone("2026-11-10","'+id+'")');
    ok("Done: a transaction on the done leaf, the stars (bankDirect), the bid leaf, one plays-log push, its key (ACTTIME2) — in that order",r.v===true&&r.w.length===5&&r.w[0]==="tx actTime/2026-11-10/"+id+"/done"&&/^set bank\/kid_a\/adjustments\/bd/.test(r.w[1])&&r.w[2]==="set actTime/2026-11-10/"+id+"/bid"&&r.w[3]==="push play/plPlays"&&r.w[4]==="set actTime/2026-11-10/"+id+"/logKey",r);
    const rec=N.db.get("actTime/2026-11-10/"+id), adj=N.db.get("bank/kid_a/adjustments/"+rec.bid);
    ok("…+3 ⭐ (the setting) as earned stars, its note naming the activity",bankSum("kid_a")-s0===3&&adj.amount===3&&adj.src==="earn"&&adj.note==="\u{1F3AF} "+rec.t,adj);
    const plays=N.db.get("play/plPlays")||{}, pk=Object.keys(plays), pl=plays[pk[pk.length-1]];
    ok("…the plays log line: {kid, act, t, at, done:true} (as the School Room logs a play; bin:null is not stored)",pl&&pl.kid==="kid_a"&&pl.act===AID&&pl.t===rec.t&&pl.bin==null&&pl.done===true&&typeof pl.at==="number",pl);
    const r2=await N.writes('actDone("2026-11-10","'+id+'")');
    ok("tapped twice: the second does nothing (paid once)",r2.v===false&&r2.w.length===0&&bankSum("kid_a")-s0===3);
    N.R('delete actRec("2026-11-10","'+id+'").done');
    const r3=await N.writes('actDone("2026-11-10","'+id+'")');
    ok("another device that hasn't heard yet: the transaction finds it done and nothing is paid",r3.w.length===1&&r3.w[0]==="tx actTime/2026-11-10/"+id+"/done"&&bankSum("kid_a")-s0===3&&N.db.log[N.db.log.length-1].committed===false,r3);
    const p=partOf(N.R("kcTodayHTML('kid_a')"));
    ok("Kids' Corner: \u201cDone \u2713\u201d, no Start / Done for it, no Undo for a kid",/data-act-row="[^"]+"[^]*?Done \u2713/.test(p)&&count(p,'data-act-start="1"')===1&&p.indexOf("Undo")<0);
    ok("Mom's agenda: \u21A9 Undo on it; a kid's device: none",partOf(probe(N,true).mpMom).indexOf('data-act-undo="1"')>0&&partOf(probe(N,false).mpMom).indexOf('data-act-undo')<0);
    const u0=await N.writes('(function(){ haMomOff(); var x=actUndo("2026-11-10","'+id+'"); haMomOn(); return x; })()');
    ok("not Mom: no undo, nothing written",u0.v===false&&u0.w.length===0);
    const u=await N.writes('actUndo("2026-11-10","'+id+'")');
    ok("Mom's ↩ Undo: the stars back through the lists' own undo (cuUnpay: −3 \u201c↩︎ Mom undid: …\u201d) + the plays-log line removed (ACTTIME2) + ONE update clearing done/bid/logKey",u.v===true&&u.w.length===3&&/^set bank\/kid_a\/adjustments\/bd/.test(u.w[0])&&/^remove play\/plPlays\/-P/.test(u.w[1])&&u.w[2]==="update actTime/2026-11-10/"+id&&N.db.get("actTime/2026-11-10/"+id+"/logKey")===null&&bankSum("kid_a")===s0&&N.db.get("actTime/2026-11-10/"+id+"/done")===null&&N.db.get("actTime/2026-11-10/"+id+"/bid")===null,u);
    ok("…the kid can do it again (Start / Done back)",count(partOf(N.R("kcTodayHTML('kid_a')")),'data-act-start="1"')===2);
    N.R('HA_LS.setItem("ha_dryrun","1")'); const d=await N.writes('actDone("2026-11-10","'+PLAN[1]+'")'); N.R('HA_LS.removeItem("ha_dryrun")');
    ok("dry run: Done is shown in memory, nothing written, nothing paid",d.v===true&&d.w.length===0&&N.R('!!actRec("2026-11-10","'+PLAN[1]+'").done')&&!(N.db.get("bank/kid_b/adjustments")||{}).x);
    N.R('delete actRec("2026-11-10","'+PLAN[1]+'").done'); }
  { N.R('householdData.meta.actStars=0'); const s0=bankSum("kid_b"); const r=await N.writes('actDone("2026-11-10","'+PLAN[1]+'")');
    ok("stars set to 0: Done is recorded and logged (+ its key, ACTTIME2), no stars",r.w.length===3&&r.w[0]==="tx actTime/2026-11-10/"+PLAN[1]+"/done"&&r.w[1]==="push play/plPlays"&&r.w[2]==="set actTime/2026-11-10/"+PLAN[1]+"/logKey"&&bankSum("kid_b")===s0,r);
    N.R('householdData.meta.actStars=5'); }

  // ── 8 · 🎲 the kid picks an idea, limited to Mom's kinds and what the family has ──
  console.log("8 · 🎲 Pick an idea (the picker, limited to the kinds Mom chose)");
  { const r=await N.writesP('actPickOpen("2026-11-10","'+ANY+'")'); const sh=N.R('document.getElementById("act-sheet").innerHTML');
    ok("opening reads play/have once (no listener, nothing written) and asks \u201cWhat sounds fun, Kid A?\u201d with moods that have ideas",r.v===true&&r.w.length===0&&sh.indexOf("What sounds fun, Kid A?")>0&&count(sh,'data-actk-mood="')>0);
    const moods=N.R('JSON.stringify(plActApi.moods().map(function(m){ return m[0]; }).filter(function(m){ return document.getElementById("act-sheet").innerHTML.indexOf(\'data-actk-mood="\'+m+\'"\')>=0; }))');
    const M=JSON.parse(moods)[0]; N.R('actPickLvl("'+M+'")');
    ok("…then \u201cHow big a challenge?\u201d with the three sizes",count(N.R('document.getElementById("act-sheet").innerHTML'),'data-actk-lvl="')===3);
    let good=true, seen={}, lvlHit=0;
    for(const L of [1,2,3]){ for(let i=0;i<8;i++){ const x=N.R('(function(){ var x=actPickGo('+(i?0:L)+'); return x?JSON.stringify([x.id,x.cat,x.lvl,plActApi.moodOk(x,"'+M+'"),plAnyFam.needs(x)]):null; })()'); if(!x) break; lvlHit++; const a=JSON.parse(x); seen[a[0]]=1;
      if(a[1]!==CAT||a[2]!==L||!a[3]||!a[4].every(k=>HAVE[k])) good=false; } }
    ok("every idea shown is of Mom's kind, the size picked, the mood picked, and uses only what the family has ("+Object.keys(seen).length+" seen)",good&&lvlHit>0);
    const off=IDEAS.find(a=>a[1]!==CAT);
    ok("an idea of another kind can't be saved as the pick",N.R('actPickSave("'+off[0]+'")')===false);
    N.R('actPickGo(actK.lvl)'); const xid=N.R('actK.last'); const r2=await N.writes('actPickSave("'+xid+'")');
    ok("✓ This one: ONE leaf, set actTime/2026-11-10/<id>/pick = {act, t}",r2.v===true&&JSON.stringify(r2.w)==='["set actTime/2026-11-10/'+ANY+'/pick"]'&&N.db.get("actTime/2026-11-10/"+ANY+"/pick").act===xid,r2);
    const p=partOf(N.R("kcTodayHTML('kid_a')"));
    ok("…Kids' Corner now shows the picked idea's name, and no more 🎲 Pick",p.indexOf(N.db.get("actTime/2026-11-10/"+ANY+"/pick").t)>0&&p.indexOf('data-act-pick="1"')<0);
    const d=await N.writes('actDone("2026-11-10","'+ANY+'")'); const plays=N.db.get("play/plPlays"), pk=Object.keys(plays), pl=plays[pk[pk.length-1]];
    ok("…and Done logs the picked idea",d.w.length===5&&pl.act===xid); }

  // ── 9 · 🙋 I need 20 minutes ──
  console.log("9 · 🙋 I need 20 minutes (Mom only)");
  { ok("not Mom: refused",N.R('(function(){ haMomOff(); var x=actNeedSheet(); haMomOn(); return x; })()')===false);
    N.R('actNeedSheet()'); const sh=N.R('document.getElementById("act-sheet").innerHTML');
    ok("Mom: \u201cWho needs something to do?\u201d with each kid",sh.indexOf("\u{1F64B} I need 20 minutes")>0&&sh.indexOf("Who needs something to do?")>0&&count(sh,'data-actn-kid="')===4);
    await N.writesP('actNeedKid("kid_d")');
    ok("(set-up) kid_d is little: the challenge range is 1",N.R('JSON.stringify(plActApi.range("kid_d"))')==="[1,1]");
    let good=true, last=null, again=true, n=0;
    for(let i=0;i<25;i++){ const x=JSON.parse(N.R('(function(){ var x='+(i?'actNeedNext()':'actN.x')+'; return JSON.stringify([x.id,x.lvl,plAnyFam.needs(x)]); })()')); n++;
      if(x[1]!==1||!x[2].every(k=>HAVE[k])) good=false; if(last&&x[0]===last) again=false; last=x[0]; }
    ok("each idea is in kid_d's range and uses only what the family has ("+n+" tries)",good);
    ok("🎲 Another never repeats the one on screen",again);
    const sh2=N.R('document.getElementById("act-sheet").innerHTML');
    ok("the sheet: the idea, \u201c20 min · starting now\u201d, ✓ Use this, 🎲 Another",sh2.indexOf("20 min \u00B7 starting now")>0&&sh2.indexOf('data-actn-use="1"')>0&&sh2.indexOf("\u{1F3B2} Another")>0);
    const want=N.R('actN.x.id');
    const r=await N.writes('actNeedUse()'); const id=JSON.parse(JSON.stringify(r.v))[0], x=N.db.get("actTime/2026-11-10/"+id);
    ok("✓ Use this: the same record as a plan — ONE set, today, 20 min, starting now (11:01 AM = 661)",r.w.length===1&&r.w[0]==="set actTime/2026-11-10/"+id&&x.kid==="kid_d"&&x.act===want&&x.mins===20&&x.at===661&&x.by==="mom"&&JSON.stringify(Object.keys(x).sort())==='["act","at","by","kid","mins","t","ts"]',x);
    await N.writesP('actNeedKid("kid_a")'); const pool=N.R('actNeedPool("kid_a").length');
    ok("a kid with no range gets every idea the family has",pool===IDEAS.length,[pool,IDEAS.length]); N.R('actClose()'); }

  // ── 10 · the evening sweep is the control's ──
  console.log("10 · the evening sweep (8 PM) is the control's");
  { for(const W of [N,C]){ await W.at("2026-11-10",20,5); }
    const sw=async W=>{ const m=W.db.log.length; W.R('typeof mlEveningSweep==="function"&&mlEveningSweep()'); await W.flush(5000); return JSON.stringify(W.db.log.slice(m).map(l=>[l.op,l.path,l.whole])); };
    const a=await sw(N), b=await sw(C);
    ok("same writes, same paths",a===b,firstDiff(a,b));
    ok("…and the week after it is identical",JSON.stringify(N.db.get("week1"))===JSON.stringify(C.db.get("week1"))); }

  // ── 11 · a break day at home ──
  console.log("11 · Wed 11/11, a holiday at home (pause \"school\")");
  for(const W of [N,C]){ await W.roll("2026-11-11"); await W.at("2026-11-11",10,0); }
  await mirrorBank();
  ok("(set-up) a break day at home",N.R('schoolOffToday()&&ubrBreakDay()==="2026-11-11"&&actOk()===2'));
  { const n=probe(N,true), c=probe(C,true), nk=probe(N,false), ck=probe(C,false);
    ok("no records: the break card gets Mom's 🙋 I need 20 minutes; everything else is the control's",hasNeed(n.sched)&&hasNeed(n.momsDay)&&same(n,c)&&Object.keys(n).every(k=>!has(n[k])),sameWhy(n,c));
    ok("…a kid's device: identical to the control",JSON.stringify(nk)===JSON.stringify(ck)); }
  putRec([N,C],"2026-11-11","bA",{kid:"kid_a",act:AID,t:"Build a fort",mins:45,by:"mom",ts:2});
  putRec([N,C],"2026-11-11","bB",{kid:"kid_b",act:AID,t:"Draw a map",mins:20,at:14*60,by:"mom",ts:3});
  expire(N); N.R("kcTodayHTML('kid_a')"); await N.flush(2000);
  { const n=probe(N,true), c=probe(C,true);
    const sc=partOf(n.sched);
    ok("the break card: \u201c\u{1F3AF} Activity time\u201d, both kids, \u201c45 min · no set time\u201d and \u201c20 min · 2:00 PM\u201d, then Mom's 🙋 button",sc.indexOf("Kid A \u00B7 Build a fort")>0&&sc.indexOf("45 min \u00B7 no set time")>0&&sc.indexOf("Kid B \u00B7 Draw a map")>0&&sc.indexOf("20 min \u00B7 2:00 PM")>0&&n.sched.indexOf('data-act-need="1"')>n.sched.indexOf('data-act="sched"'),sc.slice(0,500));
    ok("Mom's Day ▸ Schedule (the break agenda): the part",partOf(n.mpMom).indexOf("Build a fort")>0);
    ok("Kids' Corner (kid_a): only theirs, with ▶ Start and ✓ Done",partOf(n.kc_kid_a).indexOf("Build a fort")>0&&partOf(n.kc_kid_a).indexOf("Draw a map")<0&&partOf(n.kc_kid_a).indexOf('data-act-start="1"')>0&&partOf(n.kc_kid_a).indexOf('data-act-donebtn="1"')>0);
    ok("taking the part and the button out: every screen is the control's",same(n,c),sameWhy(n,c));
    const k=probe(N,false);
    ok("a kid's device: the part on the break card, no 🙋 button",has(k.sched)&&!hasNeed(k.sched)&&!hasNeed(k.momsDay));
    const s0=bankSum("kid_a"), r=await N.writes('actDone("2026-11-11","bA")');
    ok("Done on a break day pays the same way",r.w.length===5&&bankSum("kid_a")-s0===5); }

  // ── 12 · pause "all" and a trip's away day: nothing ──
  for(const [iso,what] of [["2026-11-12","Thu 11/12, pause \"all\""],["2026-11-13","Fri 11/13, a trip's away day"]]){
    console.log("12 · "+what);
    for(const W of [N,C]){ await W.roll(iso); await W.at(iso,10,0); }
    await mirrorBank();
    putRec([N,C],iso,"x1",{kid:"kid_a",act:AID,t:"Paint rocks",mins:30,by:"mom",ts:4});
    expire(N); N.R("kcTodayHTML('kid_a')"); await N.flush(2000);
    ok("(set-up) no school, not a break day at home, the record is read",N.R('schoolOffToday()&&!ubrBreakDay()&&actOk()===0')&&N.R('!!(_actC["'+iso+'"].v&&_actC["'+iso+'"].v.x1)'));
    const n=probe(N,true), c=probe(C,true);
    ok("no part and no 🙋 button anywhere: every screen is the control's",Object.keys(n).every(k=>!has(n[k])&&!hasNeed(n[k]))&&JSON.stringify(n)===JSON.stringify(c),sameWhy(n,c));
  }

  // ── 13 · the School Room / Activities page: 📅 Plan it (Mom) ──
  console.log("13 · 📅 Plan it on the idea cards and the picker's result");
  { N.R('haMomOn()'); const b=N.R('plActApi.btn("'+AID+'","kid_a")');
    ok("Mom: \u201c📅 Plan it\u201d opens the plan sheet for that idea and kid (closing the page's sheet first)",b.indexOf("📅 Plan it")>0&&b.indexOf("plCloseSheet();actGo('actPlanSheet','"+AID+"','kid_a')")>0);
    ok("not Mom: no button",N.R('(function(){ haMomOff(); var x=plActApi.btn("'+AID+'"); haMomOn(); return x; })()')==="");
    ok("the button sits on the owner's idea card, another family's idea card and both pickers' results",count(PLAY,"plActPlanBtn(x.id)")===2&&count(PLAY,"plActPlanBtn(x.id,plWizKid)")===1&&count(PLAY,"plActPlanBtn(x.id,plNfWizKid)")===1); }

  // ── 14 · the owner's catalog (a light vm: the School Room's own family) ──
  console.log("14 · the owner's family: ideas from her catalog, a checked-out bin's ideas left out");
  { const vm=require("vm"); const ls={}; const ctx={console,HA_IS_HOWE:true,ROSTER_DEF:[{id:"kid_x",name:"Kid X",color:"#123456"}],momHere:()=>false,
      HA_LS:{getItem:k=>ls[k]||null,setItem:(k,v)=>{ ls[k]=String(v); },removeItem:k=>{ delete ls[k]; }},document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}}}};
    ctx.window=ctx; vm.createContext(ctx); vm.runInContext(PLAY,ctx);
    const A=ctx.plActApi, all=A.ideas({kid:"kid_x"});
    const withBin=all.find(x=>x.bin);
    ok("the owner's ideas: no combos, no idea written for another kid",all.length>100&&all.every(x=>!x.combo&&(!x.kid||x.kid==="kid_x")),all.length);
    ok("an idea whose bin is checked out is left out",!!withBin&&!A.ideas({kid:"kid_x",out:{[withBin.bin]:{kid:"kid_x"}}}).some(x=>x.id===withBin.id));
    ok("kinds limit the list",A.ideas({kid:"kid_x",kinds:["art"]}).every(x=>x.cat==="art")&&A.ideas({kid:"kid_x",kinds:["art"]}).length>0);
    ok("owner labels are the catalog's",A.cats().some(c=>c.id==="magna"&&c.label==="Magna-Tiles")); }

  fs.rmSync(BASE_PATH,{force:true});
  const errs=N.sched.errors.filter(e=>/act|plAct/i.test(e.err));
  ok("no error thrown by the feature in the run",errs.length===0,errs.slice(0,2));
  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.log("CRASH",e&&e.stack||e); try{ fs.rmSync(BASE_PATH,{force:true}); }catch(_){} process.exit(1); });

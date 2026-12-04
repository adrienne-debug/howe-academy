/*
 * 🏖 UNITBREAK2 — units on a break, step 2: a break-day time (her words 2026-12-02: "maybe it doesn't have a set time, or maybe it has
 * the option of a set time, and maybe the set time is a little different than the rest of the school week"; another family's mom
 * 2026-12-03: "On each day's list with no set time" by default, "Morning, before the day gets busy" if it has one).
 * Under the unit page's "🏖 Keep going on breaks" switch (only while on): "On break days: No set time · At a time" + a time picker,
 * one leaf unitStudies/<id>/breakAt (minutes of the day). On a break day the "Still going this break" part shows the time instead of
 * "no set time", and timed units come first, in time order. A label and an order only: nothing is packed, moved or laid.
 *
 * The WHOLE app runs in the vm sandbox of test_demo_week.js on a synthetic family, twice: THIS tree, and a CONTROL = this tree with
 * UNITBREAK2 taken out (test_fixtures/unit_break2_out.js: the sub-block removed and every tagged line put back from its literal
 * before/after pair, each found exactly once; the control is asserted to lack the feature). No origin/main is read.
 * Three made-up in-order units run as one Family Time block for kid_a and kid_b (Mon–Thu); kid_c is in none of them.
 * No kid or family names: the fixture is synthetic.   run: node test_unit_break_time.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const UB2=require(path.join(__dirname,"test_fixtures","unit_break2_out.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
// 🎯 ACTTIME's block and tagged lines are taken out of both worlds (as test_unit_break_run.js does; test_activity_time.js covers it)
function noAct(s){ const i=s.indexOf("// ACTTIME_START"), j=s.indexOf("// ACTTIME_END\n"); if(i<0||j<i||s.indexOf("// ACTTIME_START",i+1)>=0) throw new Error("ACTTIME block not found once");
  return (s.slice(0,i)+s.slice(j+"// ACTTIME_END\n".length)).replace(/^[^\n]*\/\/ ACTTIME: [^\n]*\n/gm,""); }
const RAW=fs.readFileSync(INDEX,"utf8"), SRC=noAct(RAW);

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
function firstDiff(a,b){ let i=0; while(i<a.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-120),i+160)+"  ≠  …"+b.slice(Math.max(0,i-120),i+160); }

// ── the change is where it should be; the control lacks it ──
console.log("the change is where it should be");
const BLOCK=(function(){ try{ return UB2.block(SRC); }catch(e){ return ""; } })();
const CH=(function(){ try{ return UB2.changes(SRC); }catch(e){ return []; } })();
ok("the UNITBREAK2 sub-block is in index.html once, inside UNITBREAK, citing her words and 2026-12-02",BLOCK.length>800&&count(RAW,"// UNITBREAK2_START")===1&&count(RAW,"// UNITBREAK2_END")===1
  &&BLOCK.split("\n")[0].indexOf("2026-12-02")>0&&BLOCK.indexOf("set time")>0&&RAW.indexOf("// UNITBREAK_START")<RAW.indexOf("// UNITBREAK2_START")&&RAW.indexOf("// UNITBREAK2_END")<RAW.indexOf("// UNITBREAK_END"));
ok("every piece is in index.html exactly once ("+CH.length+")",CH.length===5&&CH.every(c=>count(RAW,c[2])===1));
const BASE=UB2.out(SRC);
ok("the control really lacks the feature: no UNITBREAK2, no breakAt, no ubrAt / ubrWhen / ubrAtHtml / ubrSetAt, and the file is shorter",
  BASE.indexOf("UNITBREAK2")<0&&BASE.indexOf("breakAt")<0&&!/\bubr(At|When|AtHtml|SetAt)\b/.test(BASE)&&BASE.length<SRC.length);
ok("…every step-1 line is back exactly once (the label still says “no set time” there)",CH.every(c=>count(BASE,c[1])===1)&&BASE.indexOf("' \\u00B7 no set time</span></div>';")>0);
ok("…and the step-1 UNITBREAK block is otherwise intact in the control (its switch, its part, its saves)",["function ubrSwHtml(u){","function ubrHTML(where,kid){","function ubrDone(uid){","/breakRun\").set("].every(x=>count(BASE,x)===1));
ok("every changed line is one whole line tagged “// UNITBREAK2”, all inside UNITBREAK",UB2.LINES.every(c=>{ const a=c[1].split("\n"), b=c[2].split("\n"), add=b.filter(l=>a.indexOf(l)<0); return add.length===1&&/\/\/ UNITBREAK2\b/.test(add[0]); }));
{ const code=BLOCK.split("\n").filter(l=>!/^\s*\/\//.test(l)).join("\n")+UB2.LINES.map(c=>c[2]).join("\n");
  const writes=code.match(/db\.ref\([^)]*\)\.(set|update|remove|transaction)/g)||[];
  ok("ONE save in step 2: db.ref(\"unitStudies/\"+uid+\"/breakAt\").set(m), behind ubrLive() (db && !_dryRun())",writes.length===1&&writes[0]==='db.ref("unitStudies/"+uid+"/breakAt").set'&&count(code,'if(ubrLive()) db.ref("unitStudies/"+uid+"/breakAt").set(m);')===1,writes);
  ok("ubrSetAt asks momHere() and that the switch is on before anything",/function ubrSetAt\(uid,v\)\{[\s\S]{0,200}if\(!\(typeof momHere==="function"&&momHere\(\)\)\|\|!ubrOn\(u\)\|\|!ubrItem\(uid\)/.test(code));
  ok("no week, scheduler, sweep or projection code: none of their writers or deciders is called",!/relayWeek|weekData|mlEveningSweep|wkProj|WKPROJ|famProgSet|famProgBump|smapIsOff|uftOnDay\(|famKidIn|HA_LS|localStorage/.test(code));
  ok("no regex lookbehind or newer syntax (?. ?? lookbehind)",!/\(\?<[=!]|\?\.|\?\?/.test(code)); }
const BASE_PATH=path.join(os.tmpdir(),"unit_break_time_base_"+process.pid+".html"), NOW_PATH=path.join(os.tmpdir(),"unit_break_time_now_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE); fs.writeFileSync(NOW_PATH,SRC);

// ── the made-up family's three in-order units, one Family Time block ──
const mkDays=(p,ts)=>ts.map((t,i)=>({id:p+(i+1),n:i+1,t:t}));
const UNITS={
  u_harvest:{title:"Harvest Unit",emoji:"\u{1F33D}",days:mkDays("h",["Arrival","The garden","Bread day","Thank-you notes"]),acts:{a2:{key:"a2",title:"Plant a seed cup",day:2,points:4}}},
  u_frost:{title:"Frost Unit",emoji:"❄",days:mkDays("f",["Ice","Snow","Wind","Stars"])},
  u_lantern:{title:"Lantern Unit",emoji:"\u{1F3EE}",days:mkDays("l",["Paper","Light","Shadow","Parade"])}};
const UIDS=Object.keys(UNITS);
function fixture(){
  const d=JSON.parse(JSON.stringify(FX.db));
  d.unitStudies={}; const items=[];
  UIDS.forEach((uid,i)=>{ const U=UNITS[uid];
    d.unitStudies[uid]={id:uid,title:U.title,emoji:U.emoji,enrolled:{kid_a:true,kid_b:true},track:{mode:"seq",days:U.days},activities:U.acts||{},breakRun:true};
    items.push({key:"i"+i,name:U.title,minutes:20,track:{mode:"seq",startDate:"2026-11-09",list:U.days.map(x=>({t:"Day "+x.n+" — "+x.t,n:1,u:{id:uid,d:x.id}}))}}); });
  d.config.rules.familyBlocks={fbU:{name:"Unit time",kids:["kid_a","kid_b"],days:["Mon","Tue","Wed","Thu"],at:"1:00 PM",items:items}};
  Object.assign(d.calendar,{holidays:{hb:{name:"Harvest Break",start:"2026-11-16",end:"2026-11-20",pause:"school"}}});
  return d;
}
async function world(o){
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const db=S.makeDb(fixture(),clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  let seed=4242; const M=Object.create(Math); M.random=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const A=S.bootDevice({name:o.name,dev:"dev_a",db,clock,sched,family:FX.family,indexPath:o.base?BASE_PATH:NOW_PATH,globals:{Math:M}});
  A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  const W={A,db,clock,flush,R:e=>A.run(e),wk:()=>db.get("ha_active_wk")||A.get("WK")};
  W.roll=async iso=>{ clock.now=hm(iso,0,0)+30000; A.fn("dayRollCheck")(); await flush(90000); };
  W.at=async(iso,h,m)=>{ clock.now=hm(iso,h,m); await flush(2000); };
  W.R('__HARNESS_NO_RENDER=true; tab="kids";');
  W.writes=async expr=>{ const m=db.log.length; const v=W.R(expr); await flush(3000); return {v:v,w:db.log.slice(m).map(l=>l.op+" "+l.path)}; };
  return W;
}
const PROBE=`(function(){
  var out={}, sv0={kid:kid,day:day,tab:tab};
  try{
    var S=function(k){ var el={innerHTML:""}; kid=k; renderSchedule(el,{kc:true}); return el.innerHTML; };
    out.sched=S("all"); out.schedA=S("kid_a"); out.schedC=S("kid_c");
    kid=sv0.kid; day=sv0.day;
    out.mom=mpSchAgendaHTML("mom",mdTodayName()); out.all=mpSchAgendaHTML("all",mdTodayName()); out.agC=mpSchAgendaHTML("kid_c",mdTodayName());
    out.dad=(function(){ var el={innerHTML:""}; renderDadAll(el); return el.innerHTML; })();
    ["kid_a","kid_b","kid_c"].forEach(function(k){ out["kc_"+k]=kcSchoolHTML(k); });
  }finally{ kid=sv0.kid; day=sv0.day; tab=sv0.tab; }
  return JSON.stringify(out);
})()`;
const probe=(W,mom)=>{ W.R(mom?"haMomOn()":"haMomOff()"); const o=JSON.parse(W.R(PROBE)); W.R("haMomOn()"); return o; };
const SCREENS=["sched","schedA","mom","all","dad","kc_kid_a","kc_kid_b"];
const has=h=>h.indexOf('data-ubr="')>=0;
const partOf=h=>{ const i=h.indexOf('<div data-ubr="'); if(i<0) return ""; let d=0, j=i; const re=/<div\b|<\/div>/g; re.lastIndex=i; let m; while((m=re.exec(h))){ d+=m[0]==="</div>"?-1:1; if(!d){ j=m.index+6; break; } } return h.slice(i,j); };
const order=h=>{ const r=[], re=/data-ubr-unit="([^"]+)"/g; let m; while((m=re.exec(partOf(h)))) r.push(m[1]); return r; };
const chunk=(h,uid)=>{ const p=partOf(h), i=p.indexOf('<div data-ubr-unit="'+uid+'"'); if(i<0) return ""; const q=p.slice(i); return partOf(q.replace('<div data-ubr-unit="','<div data-ubr="')); };
const tagsBalanced=h=>["div","span","button","a","input"].every(t=>t==="input"||count(h,"<"+t+">")+count(h,"<"+t+" ")===count(h,"</"+t+">"));
const showsNone=o=>Object.keys(o).every(k=>!has(o[k]));
const setAt=(W,uid,m)=>W.R('(function(){ var u=unitStudies["'+uid+'"]; '+(m==null?'delete u.breakAt;':'u.breakAt='+m+';')+' })()');
const swOf=(W,uid)=>W.R('ubrSwHtml(unitStudies["'+uid+'"])');
const tasksSig=W=>W.R('JSON.stringify((weekData&&weekData.tasks||[]).map(function(t){ return [t.id,t.who,t.day,t.time,t.famBlock||""].join("|"); }).sort())');

(async function(){
  const N=await world({name:"this tree"}), C=await world({name:"control",base:true});
  ok("(set-up) both worlds: week 1 on the board with the units' cards; every unit's switch is on",[N,C].every(W=>W.wk()==="week1"&&W.R('weekData.tasks.filter(function(t){ return t.famBlock==="fbU"; }).length')>0&&UIDS.every(u=>W.R('ubrOn(unitStudies["'+u+'"])'))));
  ok("(set-up) every unit runs in order in the block (ubrItem finds it)",UIDS.every(u=>!!N.R('ubrItem("'+u+'")')));

  // ── 1 · the picker under the switch ──
  console.log("1 · the unit page: “On break days: No set time · At a time” under the switch, only while it is on");
  let H0="";
  { const h=H0=swOf(N,"u_harvest");
    ok("switch on, no time yet: “On break days:” with “✓ No set time” chosen and “At a time”, no time box",h.indexOf('data-ubrat="1"')>0&&h.indexOf("On break days: ")>0&&/✓ No set time<\/button>/.test(h)&&/>At a time<\/button>/.test(h)&&h.indexOf('type="time"')<0,h);
    ok("…“At a time” starts at 9:00 in the morning (540), “No set time” sends null",h.indexOf("ubrSetAt('u_harvest',540)")>0&&h.indexOf("ubrSetAt('u_harvest',null)")>0);
    ok("…no time: the switch's note still says “with no set time”",h.indexOf("shows on the break screen with no set time. Tap")>0);
    ok("…the switch itself is the control's, the picker added after it",h.indexOf(swOf(C,"u_harvest"))===0&&h.length>swOf(C,"u_harvest").length);
    ok("balanced tags",tagsBalanced(h)); }
  N.R('delete unitStudies.u_harvest.breakRun'); C.R('delete unitStudies.u_harvest.breakRun');
  ok("switch OFF: no picker — the unit page's switch is exactly the control's",swOf(N,"u_harvest")===swOf(C,"u_harvest")&&swOf(N,"u_harvest").indexOf("data-ubrat")<0);
  { const r=await N.writes('ubrSetAt("u_harvest",540)'); ok("switch off: setting a time refuses, nothing written",r.v===false&&r.w.length===0&&!N.R('"breakAt" in unitStudies.u_harvest'),r); }
  N.R('unitStudies.u_harvest.breakRun=true'); C.R('unitStudies.u_harvest.breakRun=true');
  ok("not Mom: no switch, no picker (as step 1)",N.R('(function(){ haMomOff(); var h=ubrSwHtml(unitStudies.u_harvest); haMomOn(); return h; })()')==="");

  // ── 2 · the leaf ──
  console.log("2 · the save: one leaf unitStudies/<id>/breakAt");
  { const r=await N.writes('(function(){ haMomOff(); var x=ubrSetAt("u_harvest",540); haMomOn(); return x; })()');
    ok("not Mom: refuses, nothing written, nothing in memory",r.v===false&&r.w.length===0&&!N.R('"breakAt" in unitStudies.u_harvest'),r); }
  { N.R('HA_LS.setItem("ha_dryrun","1")'); const r=await N.writes('ubrSetAt("u_harvest",540)'); N.R('HA_LS.removeItem("ha_dryrun")');
    ok("dry run: in this tab's memory only, nothing written",r.v===true&&r.w.length===0&&N.R('unitStudies.u_harvest.breakAt')===540&&N.db.get("unitStudies/u_harvest/breakAt")===null,r);
    setAt(N,"u_harvest",null); }
  { const r=await N.writes('ubrSetAt("u_harvest",540)');
    ok("Mom, live, “At a time”: ONE targeted set of unitStudies/u_harvest/breakAt = 540",r.v===true&&JSON.stringify(r.w)==='["set unitStudies/u_harvest/breakAt"]'&&N.db.get("unitStudies/u_harvest/breakAt")===540,r);
    const h=swOf(N,"u_harvest");
    ok("…the switch's note says the time: “shows on the break screen at 9:00 AM.” (no “no set time”)",h.indexOf("shows on the break screen at 9:00 AM. Tap")>0&&h.indexOf("no set time.")<0,h);
    ok("…the picker now shows “✓ At a time” and a time box at 09:00",/✓ At a time<\/button>/.test(h)&&/>No set time<\/button>/.test(h)&&h.indexOf('<input type="time" value="09:00" onchange="ubrSetAt(\'u_harvest\',this.value)">')>0,h);
    const r2=await N.writes('ubrSetAt("u_harvest","14:30")');
    ok("the time box (“14:30”) saves minutes: 870, one set",r2.v===true&&JSON.stringify(r2.w)==='["set unitStudies/u_harvest/breakAt"]'&&N.db.get("unitStudies/u_harvest/breakAt")===870&&swOf(N,"u_harvest").indexOf('value="14:30"')>0,r2);
    const bad=[]; for(const v of ['""','"25:00"','"9:5"','"abc"',"-5","1440","undefined"]){ const x=await N.writes('ubrSetAt("u_harvest",'+v+')'); if(x.v!==false||x.w.length) bad.push(v); }
    ok("a cleared box, an impossible time or junk: refused, nothing written, the time kept",bad.length===0&&N.R('unitStudies.u_harvest.breakAt')===870,bad);
    const r3=await N.writes('ubrSetAt("u_harvest",null)');
    ok("“No set time”: the leaf removed (one set to null), gone from memory",r3.v===true&&JSON.stringify(r3.w)==='["set unitStudies/u_harvest/breakAt"]'&&N.db.get("unitStudies/u_harvest/breakAt")===null&&!N.R('"breakAt" in unitStudies.u_harvest'),r3);
    ok("…and the picker is back to its starting look",swOf(N,"u_harvest")===H0); }
  { const r=await N.writes('(function(){ var u=unitStudies.u_harvest; delete u.breakRun; var x=ubrToggle("u_harvest"); return x; })()');
    ok("the step-1 switch still writes only its own leaf (breakRun), never breakAt",r.v===true&&JSON.stringify(r.w)==='["set unitStudies/u_harvest/breakRun"]',r); }

  // ── 3 · a school day: nothing, identical to the control ──
  const TIMES={u_harvest:870,u_frost:null,u_lantern:540};   // 2:30 PM, no set time, 9:00 AM (unitStudies order: harvest, frost, lantern)
  for(const W of [N,C]) UIDS.forEach(u=>setAt(W,u,TIMES[u]));
  for(const W of [N,C]){ await W.roll("2026-11-09"); await W.roll("2026-11-10"); await W.at("2026-11-10",10,30); }
  console.log("3 · a school day (Tue 11/10), times set on two units");
  { const n=probe(N,true), c=probe(C,true);
    ok("no part anywhere and every screen identical to the control (the times change nothing on school days)",showsNone(n)&&JSON.stringify(n)===JSON.stringify(c),firstDiff(JSON.stringify(n),JSON.stringify(c)));
    ok("the week's cards are the control's (same ids, kids, days, times)",tasksSig(N)===tasksSig(C)); }

  // ── 4 · a break day: the time shows, timed first ──
  await N.roll("2026-11-11"); await C.roll("2026-11-11");
  for(const W of [N,C]){ W.R('calendarData.holidays.h1={name:"Teacher Day",date:"2026-11-11",pause:"chores"}'); await W.at("2026-11-11",10,30); }
  console.log("4 · a break day inside the week (Wed 11/11): the time shows, timed units first, by time");
  { const w0=N.db.log.length; const n=probe(N,true), c=probe(C,true);
    ok("drawing writes nothing",N.db.log.length===w0);
    ok("(set-up) the part shows all three units on every break screen, in both worlds",SCREENS.every(k=>order(n[k]).length===3&&order(c[k]).length===3));
    ok("the control lists them in step 1's order (unitStudies order): Harvest, Frost, Lantern",SCREENS.every(k=>order(c[k]).join()==="u_harvest,u_frost,u_lantern"));
    ok("this tree, every screen: Lantern (9:00 AM), Harvest (2:30 PM), then Frost (no set time)",SCREENS.every(k=>order(n[k]).join()==="u_lantern,u_harvest,u_frost"),SCREENS.map(k=>order(n[k]).join()));
    const p=partOf(n.mom);
    ok("the labels: “· 1 of 4 · 9:00 AM”, “· 2:30 PM”, and “· no set time” for the untimed one",chunk(n.mom,"u_lantern").indexOf("1 of 4 · 9:00 AM</span>")>0&&chunk(n.mom,"u_harvest").indexOf("· 2:30 PM</span>")>0&&chunk(n.mom,"u_frost").indexOf("· no set time</span>")>0&&count(p,"no set time")===1,p);
    ok("each unit's piece is the control's, but for its time in place of “no set time” (Mom's buttons, activities, all screens)",
      SCREENS.every(k=>UIDS.every(u=>chunk(n[k],u).split(TIMES[u]===870?"2:30 PM</span>":TIMES[u]===540?"9:00 AM</span>":"no set time</span>").join("no set time</span>")===chunk(c[k],u))));
    ok("outside the part every screen is exactly the control's",SCREENS.concat(["schedC","agC","kc_kid_c"]).every(k=>n[k].replace(partOf(n[k]),"")===c[k].replace(partOf(c[k]),"")));
    ok("kid_c (in none of the units): nothing, as in the control",!has(n.kc_kid_c)&&!has(n.schedC)&&!has(n.agC));
    ok("Kids' Corner: the time shows, still no buttons and no picker",(function(){ const q=partOf(n.kc_kid_a); return q.indexOf("9:00 AM")>0&&q.indexOf("<button")<0&&q.indexOf("<input")<0&&q.indexOf("onclick")<0; })());
    const k=probe(N,false);
    ok("not Mom: the same order and times, no buttons",["sched","mom","dad","kc_kid_a"].every(x=>order(k[x]).join()==="u_lantern,u_harvest,u_frost"&&partOf(k[x]).indexOf("<button")<0&&partOf(k[x]).indexOf("2:30 PM")>0));
    ok("all screens: balanced tags",SCREENS.every(x=>tagsBalanced(n[x])));
    ok("no card laid: the week's cards are the control's; no task carries a break time",tasksSig(N)===tasksSig(C)&&N.R('weekData.tasks.every(function(t){ return !/break/i.test(JSON.stringify(Object.keys(t))); })')); }
  setAt(N,"u_frost",870); setAt(C,"u_frost",870);
  ok("two units at the same time keep their step-1 order (Harvest before Frost at 2:30 PM, after Lantern)",order(probe(N,true).mom).join()==="u_lantern,u_harvest,u_frost");
  setAt(N,"u_frost",0); setAt(C,"u_frost",0);
  ok("a unit at midnight (0) is still a set time: first, “12:00 AM”",order(probe(N,true).mom).join()==="u_frost,u_lantern,u_harvest"&&chunk(probe(N,true).mom,"u_frost").indexOf("12:00 AM</span>")>0);
  N.R('unitStudies.u_frost.breakAt="9:00"');
  ok("a breakAt that isn't a number reads as no set time (last, “no set time”)",order(probe(N,true).mom).join()==="u_lantern,u_harvest,u_frost"&&chunk(probe(N,true).mom,"u_frost").indexOf("no set time</span>")>0);
  setAt(N,"u_frost",null); setAt(C,"u_frost",null);
  N.R('db.ref("unitStudies/u_lantern/breakAt").set(540)'); await N.flush(3000);   // saved, so the listener's reload keeps it
  { const r=await N.writes('ubrDone("u_lantern")'); const p=chunk(probe(N,true).mom,"u_lantern");
    ok("“✓ Done for today” on a timed unit: step 1's writes only (the place + breakDone), the time stays on its piece",r.v===true&&JSON.stringify(r.w)==='["tx famProgress/fbU/i2/done","set unitStudies/u_lantern/breakDone"]'&&p.indexOf("9:00 AM</span>")>0&&p.indexOf("Done for today ✓")>0,r);
    await N.writes('ubrUndo("u_lantern")'); }

  // ── 5 · untimed = step 1 exactly ──
  console.log("5 · no times: identical to step 1");
  for(const W of [N,C]) UIDS.forEach(u=>setAt(W,u,null));
  { const n=probe(N,true), c=probe(C,true); ok("no unit has a time: every break screen identical to the control (Mom)",JSON.stringify(n)===JSON.stringify(c),firstDiff(JSON.stringify(n),JSON.stringify(c)));
    const a=probe(N,false), b=probe(C,false); ok("…and not Mom",JSON.stringify(a)===JSON.stringify(b),firstDiff(JSON.stringify(a),JSON.stringify(b))); }
  for(const W of [N,C]) UIDS.forEach(u=>setAt(W,u,TIMES[u]));

  // ── 6 · the full break week (no week record) ──
  for(const W of [N,C]){ delete W.R("calendarData").holidays.h1; for(const iso of ["2026-11-12","2026-11-13","2026-11-14","2026-11-15","2026-11-16"]) await W.roll(iso); await W.at("2026-11-16",10,0); }
  console.log("6 · a full break week (Mon 11/16, pause \"school\", no week record)");
  { const n=probe(N,true), c=probe(C,true);
    ok("(set-up) a break with no week on the board",N.R("!!scheduleBreakToday()&&!boardWeekIsThisWeek()"));
    ok("timed first here too, on every screen; the control in step 1's order",SCREENS.every(k=>order(n[k]).join()==="u_lantern,u_harvest,u_frost"&&order(c[k]).join()==="u_harvest,u_frost,u_lantern"));
    ok("outside the part, identical to the control; the week's cards too",SCREENS.every(k=>n[k].replace(partOf(n[k]),"")===c[k].replace(partOf(c[k]),""))&&tasksSig(N)===tasksSig(C)); }
  ok("switch OFF on every unit (times still saved): every screen identical to the control",(function(){ for(const W of [N,C]) UIDS.forEach(u=>W.R('delete unitStudies["'+u+'"].breakRun')); const a=probe(N,true), b=probe(C,true); return JSON.stringify(a)===JSON.stringify(b)&&showsNone(a); })());
  { const w0=N.db.log.length; await N.at("2026-11-16",21,0); await N.flush(3*3600*1000);
    ok("the evening and the night pass: no write mentions a break time, and the switch's units still show only on the break screens",N.db.log.slice(w0).every(l=>l.path.indexOf("breakAt")<0)); }

  try{ fs.unlinkSync(BASE_PATH); fs.unlinkSync(NOW_PATH); }catch(e){}
  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); try{ fs.unlinkSync(BASE_PATH); fs.unlinkSync(NOW_PATH); }catch(x){} process.exit(1); });

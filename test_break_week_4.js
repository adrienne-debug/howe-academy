/*
 * 📅 BWBACK — break week slice 4: the look-backs after a gap (DESIGN_break_week_2026-11-24 §2.4, §5 row 4; her "Yes, start
 * step 4" 2026-11-30): "Late chores from the week before a break are seen on the first day back; Sunday catch-up finds the
 * lessons it was told to bring."
 *
 * Three look-backs counted weeks by number: _prevWkKey() = "week"+(N−1), amIso(dn,true) = this week's date − 7,
 * _sucPrevArchive() = archive["week"+(N−1)]. After a break the plan skips there is no week N−1: the late rule read a week
 * that never existed and said nothing, Sunday catch-up found no archive and brought nothing, and inside a gap week the
 * previous list week was null.
 *
 * Proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js on the synthetic demo family, each world on the
 * code before (this slice's hunks stripped) and on the code now:
 *   1. The change is where it says (test_fixtures/break_week_4_changes.json); stripped = the code before; the block is read-only.
 *   2. No gap anywhere (world n): every look-back, every day of the next week, morning and night — byte-identical to before;
 *      Sunday catch-up's pick identical.
 *   3. World a2 (one gap week, the plan skips its number): inside the gap the week before is last school week (dated);
 *      first Monday back it is the gap week — the Friday chore missed over the break is seen late; Sunday catch-up
 *      brings the same lessons a normal hand-over brings (world n).
 *   4. World c1 (two gap weeks): the second gap week looks back at the first; first day back at the second.
 *   5. World a1 (the plan's next week dated a week later): before, the key (week1) and the dates (the break week's) disagreed.
 *   6. World b (an all-off plan week on the break dates): the same as a2.
 *   7. Two gap weeks across the year turn (Dec 21 + Dec 28 shape).
 *   8. Older key shapes (week1b) and an unsure plan: null-safe, the old answers.
 *   9. ZERO database writes from the look-backs themselves.
 * No kid or family names: the fixture is synthetic.   run: node test_break_week_4.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const HUNKS=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","break_week_4_changes.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");
const T0=Date.now();

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
const toMin=s=>{ const m=/(\d+):(\d+)\s*([AP]M)/i.exec(s||""); if(!m) return null; return (+m[1]%12+(m[3].toUpperCase()==="PM"?12:0))*60+ +m[2]; };
const addDays=(iso,n)=>{ const d=new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const DN=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
const dnOf=iso=>DN[new Date(iso+"T12:00:00").getDay()];

// ── 1. the change, and the same file with it stripped (= the code before this slice) ──
function strip(src){ for(let i=HUNKS.length-1;i>=0;i--){ const [o,n]=HUNKS[i]; if(count(src,n)!==1) throw new Error("hunk "+i+" not found once: "+n.slice(0,120)); src=src.split(n).join(o); } return src; }
console.log("1 · the change is where it should be");
ok("every BWBACK hunk is in index.html exactly once ("+HUNKS.length+")",HUNKS.every(h=>count(SRC,h[1])===1));
const BASE=strip(SRC);
ok("stripped: no BWBACK left, the file shorter",BASE.indexOf("BWBACK")<0&&BASE.indexOf("_bwbPrev")<0&&BASE.length<SRC.length);
{ const B=SRC.slice(SRC.indexOf("// 📅 BWBACK_START"),SRC.indexOf("// 📅 BWBACK_END")).replace(/\/\/[^\n]*/g,"");
  ok("the block writes nothing and reads no database",B.length>1500&&!/\.set\(|\.update\(|\.remove\(|\.push\(\)|transaction|obSet|obInc|obRemove|db\.ref|\bsv\(|HA_LS\.setItem/.test(B)); }
ok("the three look-backs ask _bwbPrev() first and otherwise run exactly the code before",
  count(SRC,'function _prevWkKey(){ const _b=(typeof _bwbPrev==="function")?_bwbPrev():null; if(_b) return _b.key;')===1&&
  count(SRC,'if(prevWeek){ const _b=(typeof _bwbPrev==="function")?_bwbPrev():null; if(_b){')===1&&
  count(SRC,'const a=archive["week"+(wn-1)]; if(a) return a;')===1);
const BASE_PATH=path.join(os.tmpdir(),"break_week_4_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);

// ── plan surgery on the fixture copy (the design's sandbox worlds, as test_list_week.js builds them) ──
function gap(db,fromWk,weeks,relabel){
  const c=db.curriculum;
  for(const kid of Object.keys(c.weekDays)){ const wd=c.weekDays[kid], out={};
    for(const lbl of Object.keys(wd)){ const n=+lbl.replace(/\D/g,"");
      if(n>=fromWk){ wd[lbl].forEach(dn=>{ const l=c.lessons[kid][dn]; if(l&&l.date) l.date=addDays(l.date,7*weeks); if(relabel&&l) l.week="Wk "+(n+weeks); }); out[relabel?"Wk "+(n+weeks):lbl]=wd[lbl]; }
      else out[lbl]=wd[lbl]; }
    c.weekDays[kid]=out; }
}
function shiftAll(v,n){ if(typeof v==="string") return /^\d{4}-\d{2}-\d{2}$/.test(v)?addDays(v,n):v; if(Array.isArray(v)) return v.map(x=>shiftAll(x,n));
  if(v&&typeof v==="object"){ const o={}; for(const k of Object.keys(v)) o[/^\d{4}-\d{2}-\d{2}$/.test(k)?addDays(k,n):k]=shiftAll(v[k],n); return o; } return v; }
const HOL=(s,e,pause)=>({holidays:{h1:{name:"Fall Break",start:s,end:e,pause:pause||"school"}}});
// the lists: a daily morning row, a daily chore, and a WEEKLY chore due Friday (wk:4) that nobody ticks — the late rule's case
const RT={morning:{kid_a:[{label:"Make bed",emoji:"B",pts:1,cad:"daily"}],kid_b:[{label:"Make bed",emoji:"B",pts:2,cad:"daily"}]},
  chores:{kid_a:[{label:"Dishes",emoji:"C",pts:2,cad:"daily"},{label:"Wipe sink",emoji:"W",pts:2,cad:"wk:4"}],kid_b:[{label:"Sweep",emoji:"S",pts:3,cad:"daily"}]}};

// ── a world: Mom's tablet (A, Mom mode) and a kid's tablet (B) over one database; week 1 built on its Sunday ──
async function world(o){
  const shift=o.shift||0, sun=addDays("2026-11-08",shift);
  const clock=S.makeClock(hm(sun,0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  let d=JSON.parse(JSON.stringify(FX.db)); if(shift) d=shiftAll(d,shift);
  Object.assign(d.calendar,JSON.parse(JSON.stringify(o.cal||{}))); d.config.routines=JSON.parse(JSON.stringify(o.rt||RT)); if(o.plan) o.plan(d);
  const db=S.makeDb(d,clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  const mk=(name,dev,index)=>{ let seed=12345; const M=Object.create(Math); M.random=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
    const X=S.bootDevice({name,dev,db,clock,sched,family:FX.family,indexPath:index,globals:{Math:M}});
    X.run('__HARNESS_NO_RENDER=true; gwShowToast=function(){};'); return X; };
  const idx=o.base?BASE_PATH:INDEX;
  const A=mk(o.name+" A","dev_a",idx); A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  const B=mk(o.name+" B","dev_b",idx); B.run('haMomOff(); tab="kids";'); await flush(5000);
  const W={A,B,db,clock,flush,devs:[A,B],wk:()=>db.get("ha_active_wk")||A.get("WK")};
  W.board=()=>Object.values(db.get(W.wk()+"/tasks")||{}).filter(t=>t&&t.id);
  W.play=async(iso,dn)=>{ const ck=db.get(W.wk()+"/checked")||{};
    const cards=W.board().filter(t=>t.day===dn&&!ck[t.id]&&!String(t.id).endsWith("_c")&&!t._eowOverflow&&!t._dayDrop&&toMin(t.time)!=null).sort((a,b)=>toMin(a.time)-toMin(b.time)||String(a.id).localeCompare(b.id));
    for(const t of cards){ const end=toMin(t.time)+(+t.dur||20); const at=hm(iso,Math.floor(end/60),end%60); if(at>clock.now) clock.now=at;
      if(!A.tasks().some(x=>x.id===t.id)) continue; A.fn("finalizeDone")(t.id,A.fn("nowTs")()); await flush(4000); } };
  W.roll=async iso=>{ clock.now=hm(iso,0,0)+30000; for(const X of W.devs) X.fn("dayRollCheck")(); await flush(200000); };
  W.at=async(iso,h,m)=>{ clock.now=hm(iso,h,m); for(const X of W.devs) X.fn("dayRollCheck")(); await flush(2000); };
  return W;
}
// a day: the kid ticks the morning rows and the daily chore at 8:00 (the weekly Friday chore is never ticked)
const tick=async(W,iso)=>{ await W.at(iso,8,0); W.B.run('day=_todayDay; if(activeSlots().length){ toggleMorningStep("kid_a",0); toggleMorningStep("kid_b",0); toggleRtStep("chores","kid_a",0); }'); await W.flush(3000); };
// week 1 (Mon Nov 9 + shift) played Mon–Thu, Friday's cards left open (lessons the next week owes)
const playWeek1=async(W,shift)=>{ const mon=addDays("2026-11-09",shift||0); for(let i=0;i<5;i++){ const iso=addDays(mon,i); if(i) await W.roll(iso); await tick(W,iso); if(i<4) await W.play(iso,dnOf(iso)); } };
// live through the days given (rolling as needed), the kid ticking each
const live=async(W,days)=>{ for(const iso of days){ if(W.clock.now<hm(iso,0,0)) await W.roll(iso); await tick(W,iso); } };

// what the look-backs answer on a device right now (read-only)
const LB=`(function(){ try{ _loadPrevSl(); }catch(e){} var o={wk:activeWk(),board:schoolWk(),prev:_prevWkKey(),am:{},hd:{}};
  DAYS_ALL.forEach(function(d){ o.am[d]=amIso(d,true); });
  var a=_sucPrevArchive(); o.suc=a?(a.weekLabel||"?"):null;
  for(var k=-14;k<=7;k++){ var t=new Date(_amToday()+"T12:00:00"); t.setDate(t.getDate()+k); var iso=t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0"); var w=hdWkDay(iso); o.hd[iso]=w?w.wk+"/"+w.dn:null; }
  o.late=rtLateDays("chores","kid_a",1,true); o.daily=rtDailyMissed("chores","kid_a",0,rtStepsFor("chores","kid_a")[0]);
  o.streak=lsStreak("morning","kid_a"); o.habits=_calHabitsDone("kid_a",(function(){ var t=new Date(_amToday()+"T12:00:00"); t.setDate(t.getDate()-3); return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0"); })());
  return JSON.stringify(o); })()`;
const SUC=`(function(){ var s=sucSet(), a=_sucPrevArchive(), T=(weekData.tasks||[]); return JSON.stringify({prev:a?(a.weekLabel||"?"):null,
  pick:s?[...s].sort().map(function(id){ var t=T.find(function(x){ return x.id===id; }); return t?(t.who+": "+(t.title||"")+" ("+t.day+")"):id; }):null}); })()`;
const WRITE=/^(set|update|remove|inc|transaction|push)\s/;
// ask the look-backs on both tablets; the asking itself writes nothing (a read of the week before may go out — a read)
const look=async W=>{ W.B.run('try{ _loadPrevSl(); }catch(e){}'); W.A.run('try{ _loadPrevSl(); }catch(e){}'); await W.flush(15000);
  const m=W.db.log.length; const b=JSON.parse(W.B.run(LB)), a=JSON.parse(W.A.run(LB)); W.writes=(W.writes||0)+W.db.log.slice(m).filter(l=>WRITE.test(l.op+" ")).length; b.mom=a; return b; };
// the look-backs with a device's state bent for one question (an older key shape, the plan or the week's dates gone), then put back
const q=(X,pre)=>JSON.parse(X.run('(function(){ var s={w:weekData.week,WK:WK,cd:currData,dt:DAY_DT}; '+pre+' _bwbMemo=null; if(typeof _bwkMemo!=="undefined") _bwkMemo=null; var o; try{ o={prev:_prevWkKey(),fri:amIso("friday",true),suc:(function(){ var a=_sucPrevArchive(); return a?(a.weekLabel||"?"):null; })()}; }catch(e){ o={err:String(e)}; } weekData.week=s.w; WK=s.WK; currData=s.cd; DAY_DT=s.dt; _bwbMemo=null; if(typeof _bwkMemo!=="undefined") _bwkMemo=null; return JSON.stringify(o); })()'));
const K1B='weekData.week="week1b"; WK="week1b";';
// the look-backs with the past weeks as a device may hold them (put back afterwards): "full" · "core" (the smaller copy only) · "coreBehind"
// (the copy without the newest archived week) · "none" (nothing arrived yet)
const ARCH=`(function(mode){ var save={a:archive,c:archCoreOnly,f:fbArchiveLoaded}, core=JSON.parse(JSON.stringify(window.__core||{}));
  if(mode==="core"||mode==="coreBehind"){ if(mode==="coreBehind"){ var ks=Object.keys(core).filter(function(k){ return /^week\\d+$/.test(k); }).sort(function(a,b){ return +b.slice(4)-+a.slice(4); }); if(ks.length) delete core[ks[0]]; } archive=core; archCoreOnly=true; fbArchiveLoaded=false; }
  if(mode==="none"){ archive={}; archCoreOnly=false; fbArchiveLoaded=false; }
  if(typeof _bwbMemo!=="undefined") _bwbMemo=null; _sucMemo={key:null,tasks:null,set:null};
  var a=_sucPrevArchive(), s=sucSet(), o={mode:mode,prev:_prevWkKey(),suc:a?(a.weekLabel||"?"):null,pick:s?s.size:0};
  archive=save.a; archCoreOnly=save.c; fbArchiveLoaded=save.f; if(typeof _bwbMemo!=="undefined") _bwbMemo=null; _sucMemo={key:null,tasks:null,set:null}; return JSON.stringify(o); })`;
const tokDates=(tok)=>{ const mon=tok.slice(3,7)+"-"+tok.slice(7,9)+"-"+tok.slice(9,11), o={}; DN.slice(1).concat(["sunday"]).forEach(d=>{ o[d]=addDays(mon,d==="sunday"?-1:DN.indexOf(d)-1); }); return o; };   // DAYS_ALL order

(async function(){
  // ═══ 2. no gap anywhere: byte-identical ═══
  console.log("2 · world n — no gap anywhere: every look-back as before");
  const n=await world({name:"n"}), nO=await world({name:"n before",base:true});
  for(const W of [n,nO]){ await playWeek1(W); await W.roll("2026-11-14"); await W.roll("2026-11-15"); await W.at("2026-11-15",9,0); await W.flush(60000); }
  const sucN=JSON.parse(n.A.run(SUC));
  ok("n Sun Nov 15 (week 2 just built): Sunday catch-up's pick is the code before's, byte for byte — "+JSON.stringify(sucN.pick),JSON.stringify(sucN)===n0suc()&&sucN.prev==="week1"&&sucN.pick.length===2);
  function n0suc(){ return nO.A.run(SUC); }
  let same=0, diff=[];
  for(let i=0;i<=13;i++){ const iso=addDays("2026-11-15",i); for(const W of [n,nO]){ if(W.clock.now<hm(iso,0,0)) await W.roll(iso); }
    for(const [h,m] of [[9,0],[20,30]]){ for(const W of [n,nO]){ if(h===9) await tick(W,iso); await W.at(iso,h,m); }
      const x=await look(n), y=await look(nO); if(JSON.stringify(x)===JSON.stringify(y)) same++; else diff.push([iso,h,x,y]); } }
  ok("n: 28 looks (Sun Nov 15 – Sat Nov 28, morning and night, both tablets): _prevWkKey, amIso(·,true) ×7, _sucPrevArchive, hdWkDay ×22 dates, the late and daily rules, the streak, the habits dot — all identical to the code before ("+same+"/28)",same===28&&diff.length===0,diff[0]);
  { const x=await look(n); ok("n (sanity): on week 3's Saturday the week before is week2, last Friday Nov 20",x.prev==="week2"&&x.am.friday==="2026-11-20"&&x.wk==="week3",x); }

  // ═══ 3. world a2 ═══
  console.log("3 · world a2 — Fall Break Mon Nov 16 – Fri Nov 20, the plan skips week 2 (Wk 1, Wk 3 …)");
  const A2=(base)=>world({name:"a2"+(base?" before":""),base,cal:HOL("2026-11-16","2026-11-20"),plan:d=>gap(d,2,1,true)});
  const a2=await A2(false), a2o=await A2(true);
  for(const W of [a2,a2o]){ await playWeek1(W); await W.roll("2026-11-14"); await live(W,["2026-11-15","2026-11-16","2026-11-17"]); }
  { const x=await look(a2), y=await look(a2o);
    ok("BEFORE (a2 break Tue): inside the gap week the week before is null and amIso(·,true) can't date it",y.wk==="gap20261116"&&y.prev===null&&y.am.friday===null&&y.am.monday===null,y);
    ok("a2 break Tue: the week before is last school week, week1, dated Mon Nov 9 … Fri Nov 13, Sun Nov 8 — the same on Mom's tablet",x.wk==="gap20261116"&&x.prev==="week1"&&x.am.monday==="2026-11-09"&&x.am.friday==="2026-11-13"&&x.am.sunday==="2026-11-08"&&x.mom.prev==="week1",x);
    ok("a2 break Tue: a date of last school week maps to it (hdWkDay Nov 13 → week1/friday); before, nothing",x.hd["2026-11-13"]==="week1/friday"&&y.hd["2026-11-13"]===null,[x.hd,y.hd]);
    ok("a2 break Tue: Sunday catch-up's archive look-up is unchanged inside a gap (no coming week on the board)",x.suc===y.suc);
    const k=q(a2.B,K1B), ko=q(a2o.B,K1B);
    ok("a2 break Tue with the board keyed \"week1b\" (an older key shape): the week before is null, as before — no throw",!k.err&&k.prev===null&&JSON.stringify(k)===JSON.stringify(ko),[k,ko]); }
  for(const W of [a2,a2o]){ await live(W,["2026-11-18","2026-11-19","2026-11-20","2026-11-21"]); await W.roll("2026-11-22"); await W.at("2026-11-22",9,0); await W.flush(60000); }
  { const s=JSON.parse(a2.A.run(SUC)), so=JSON.parse(a2o.A.run(SUC));
    ok("REPLAY BEFORE (a2 Sun Nov 22, week 3 just built): Sunday catch-up finds no archive (week2 never existed) and brings nothing",so.prev===null&&so.pick.length===0,so);
    ok("REPLAY a2 Sun Nov 22: it finds week1's archive (the week before the gap) and brings what it was told to: "+JSON.stringify(s.pick),s.prev==="week1"&&s.pick.length===2);
    ok("REPLAY a2: the same lessons a normal hand-over brings (world n's Sunday): identical pick",JSON.stringify(s.pick)===JSON.stringify(sucN.pick));
    // hub review 11/30, hole 2: the past weeks as a device can hold them — the full archive, only the smaller copy (archiveCore, which
    // after a skipped number asks for the full one), the copy missing the last school week (its write refused), nothing yet
    const core=a2.db.get("archiveCore")||{}; a2.B.run("window.__core="+JSON.stringify(core)+";"); a2o.B.run("window.__core="+JSON.stringify(core)+";");
    const st=(X,m)=>JSON.parse(X.run(ARCH+'("'+m+'")')), F=st(a2.B,"full"), C=st(a2.B,"core"), CB=st(a2.B,"coreBehind"), N0=st(a2.B,"none");
    ok("a2 Sun: the smaller copy holds "+Object.keys(core).sort().join(",")+" with its own dates (Mon–Fri, no year) — the same dates as the full archive",Object.keys(core).join()==="week1"&&JSON.stringify(core.week1.dates)===JSON.stringify(a2.db.get("archive/week1/dates"))&&/^November 9$/.test(core.week1.dates.monday),core.week1&&core.week1.dates);
    ok("a2 Sun, the full archive: the week before is gap20261116, catch-up finds week1 ("+F.pick+" lessons)",F.prev==="gap20261116"&&F.suc==="week1"&&F.pick===2,F);
    ok("a2 Sun, only the smaller copy / the copy behind / nothing yet: NO gap is concluded — the old answer (week2, as the code before) and catch-up finds no week (never an older one) until the full archive lands",
      [C,CB,N0].every(x=>x.prev==="week2"&&x.suc===null&&x.pick===0)&&[C,CB,N0].every(x=>x.prev===st(a2o.B,x.mode).prev),[C,CB,N0]); }
  for(const W of [a2,a2o]){ await W.roll("2026-11-23"); await W.at("2026-11-23",9,0); }
  { const x=await look(a2), y=await look(a2o);
    ok("BEFORE (a2 first Monday back, week3): the week before was \"week2\" — a week that never existed — so the late rule said nothing",y.wk==="week3"&&y.prev==="week2"&&y.late===0,y);
    ok("a2 first Monday back: the week before is the gap week, gap20261116, dated by its own token (Mon Nov 16 … Fri Nov 20)",x.prev==="gap20261116"&&JSON.stringify(x.am)===JSON.stringify(tokDates("gap20261116")),x);
    ok("a2 first Monday back: the weekly Friday chore not done over the break is seen — 3 days late (before: 0)",x.late===3&&y.late===0,[x.late,y.late]);
    ok("a2 first Monday back: a break date maps into the gap week (hdWkDay Nov 20 → gap20261116/friday; before → week2/friday)",x.hd["2026-11-20"]==="gap20261116/friday"&&y.hd["2026-11-20"]==="week2/friday",[x.hd["2026-11-20"],y.hd["2026-11-20"]]);
    ok("a2 first Monday back: the 🔥 streak (slice 5's, it steps back on its own) reads the same as before ("+x.streak+")",x.streak===y.streak&&x.mom.streak===y.mom.streak,[x.streak,y.streak]);
    ok("a2 first Monday back: Mom's tablet agrees",x.mom.prev==="gap20261116"&&x.mom.late===3&&x.mom.suc==="week1"); }

  // ═══ 4. world c1 — two gap weeks ═══
  console.log("4 · world c1 — Fall Break Mon Nov 16 – Fri Nov 27, two weeks");
  const C1=(base)=>world({name:"c1"+(base?" before":""),base,cal:HOL("2026-11-16","2026-11-27"),plan:d=>gap(d,2,2,true)});
  const c1=await C1(false), c1o=await C1(true);
  for(const W of [c1,c1o]){ await playWeek1(W); await W.roll("2026-11-14"); await live(W,["2026-11-15","2026-11-16","2026-11-17","2026-11-20","2026-11-23","2026-11-24"]); }
  { const x=await look(c1), y=await look(c1o);
    ok("c1 Tue Nov 24 (the second gap week): the week before is the first gap week, gap20261116, dated Nov 16–20 (before: null, no dates)",x.wk==="gap20261123"&&x.prev==="gap20261116"&&JSON.stringify(x.am)===JSON.stringify(tokDates("gap20261116"))&&y.prev===null&&y.am.friday===null,[x.prev,x.am,y.prev]);
    const k=q(c1.B,K1B), ko=q(c1o.B,K1B);
    ok("c1 Tue Nov 24 with the board keyed \"week1b\" (an older key shape): no throw; the week before is the first gap week by its token (before: null)",!k.err&&!ko.err&&k.prev==="gap20261116"&&ko.prev===null,[k,ko]); }
  for(const W of [c1,c1o]){ await live(W,["2026-11-25","2026-11-26","2026-11-27","2026-11-28"]); await W.roll("2026-11-29"); await W.at("2026-11-29",9,0); await W.flush(60000); }
  { const s=JSON.parse(c1.A.run(SUC)), so=JSON.parse(c1o.A.run(SUC));
    ok("REPLAY c1 Sun Nov 29 (week 4 just built): before, nothing ("+JSON.stringify(so)+"); now week1's archive and the same pick as a normal hand-over",so.prev===null&&so.pick.length===0&&s.prev==="week1"&&JSON.stringify(s.pick)===JSON.stringify(sucN.pick),s); }
  for(const W of [c1,c1o]){ await W.roll("2026-11-30"); await W.at("2026-11-30",9,0); }
  { const x=await look(c1), y=await look(c1o);
    ok("c1 first Monday back (week4): the week before is the second gap week, gap20261123 (before: week3, never built); late 3 (before 0)",x.wk==="week4"&&x.prev==="gap20261123"&&y.prev==="week3"&&x.late===3&&y.late===0,[x.prev,y.prev,x.late,y.late]);
    ok("c1 first Monday back: amIso(·,true) = gap20261123's own dates",JSON.stringify(x.am)===JSON.stringify(tokDates("gap20261123")));
    ok("c1 first Monday back: the 🔥 streak reads the same as before ("+x.streak+")",x.streak===y.streak,[x.streak,y.streak]); }

  // ═══ 5. world a1 — the next plan week dated a week later, not renumbered ═══
  console.log("5 · world a1 — Wk 1, then Wk 2 dated a week later (the break the plan doesn't number)");
  const A1=(base)=>world({name:"a1"+(base?" before":""),base,cal:HOL("2026-11-16","2026-11-20"),plan:d=>gap(d,2,1,false)});
  const a1=await A1(false), a1o=await A1(true);
  for(const W of [a1,a1o]){ await playWeek1(W); await W.roll("2026-11-14"); await live(W,["2026-11-15","2026-11-16","2026-11-20","2026-11-21"]); await W.roll("2026-11-22"); await W.at("2026-11-22",9,0); await W.flush(60000); }
  { const s=JSON.parse(a1.A.run(SUC)), so=JSON.parse(a1o.A.run(SUC));
    ok("a1 Sun Nov 22 (week 2 just built): Sunday catch-up already found week1 (week N−1 IS in the archive) — unchanged",JSON.stringify(s)===JSON.stringify(so)&&s.prev==="week1",[s,so]); }
  for(const W of [a1,a1o]){ await W.roll("2026-11-23"); await W.at("2026-11-23",9,0); }
  { const x=await look(a1), y=await look(a1o);
    ok("BEFORE (a1 first Monday back, week2): key week1 but dates of the break week (Fri → Nov 20, not week1's Nov 13) — the two disagreed",y.prev==="week1"&&y.am.friday==="2026-11-20"&&y.hd["2026-11-20"]==="week1/friday",[y.prev,y.am.friday,y.hd["2026-11-20"]]);
    ok("a1 first Monday back: the week before is the gap week gap20261116, its dates its own; Nov 20 → gap20261116/friday",x.prev==="gap20261116"&&JSON.stringify(x.am)===JSON.stringify(tokDates("gap20261116"))&&x.hd["2026-11-20"]==="gap20261116/friday",x); }

  // ═══ 6. world b — an all-off plan week on the break dates ═══
  console.log("6 · world b — the plan's Wk 2 sits on the break dates, every day off (it never builds)");
  const Bw=(base)=>world({name:"b"+(base?" before":""),base,cal:HOL("2026-11-16","2026-11-20")});
  const bw=await Bw(false), bwo=await Bw(true);
  for(const W of [bw,bwo]){ await playWeek1(W); await W.roll("2026-11-14"); await live(W,["2026-11-15","2026-11-17","2026-11-20","2026-11-21"]); await W.roll("2026-11-22"); await W.at("2026-11-22",9,0); await W.flush(60000); }
  { const s=JSON.parse(bw.A.run(SUC)), so=JSON.parse(bwo.A.run(SUC)), wk=bw.wk();
    ok("b Sun Nov 22 ("+wk+" just built): Sunday catch-up — before "+JSON.stringify(so.prev)+", now week1 (the week before the gap)",wk==="week3"&&so.prev===null&&s.prev==="week1",[wk,s,so]); }
  for(const W of [bw,bwo]){ await W.roll("2026-11-23"); await W.at("2026-11-23",9,0); }
  { const x=await look(bw), y=await look(bwo);
    ok("b first Monday back: the week before is gap20261116 (before: week2, the all-off week that never built); late 3 (before 0)",x.prev==="gap20261116"&&y.prev==="week2"&&x.late===3&&y.late===0,[x.prev,y.prev,x.late,y.late]); }

  // ═══ 7. two gap weeks across the year turn ═══
  console.log("7 · the year turn — Dec 21 – Jan 1, two gap weeks (gap20261221, gap20261228), back Mon Jan 4");
  const Y=(base)=>world({name:"year"+(base?" before":""),base,shift:35,cal:HOL("2026-12-21","2027-01-01"),plan:d=>gap(d,2,2,true)});
  const yr=await Y(false), yro=await Y(true);
  for(const W of [yr,yro]){ await playWeek1(W,35); await W.roll("2026-12-19"); await live(W,["2026-12-20","2026-12-23"]); }
  { const x=await look(yr); ok("Wed Dec 23 (gap20261221): the week before is week1 (Dec 14–18)",x.wk==="gap20261221"&&x.prev==="week1"&&x.am.friday==="2026-12-18",x); }
  for(const W of [yr,yro]){ await live(W,["2026-12-27","2026-12-30"]); }
  { const x=await look(yr), y=await look(yro);
    ok("Wed Dec 30 (gap20261228): the week before is gap20261221, dated Mon Dec 21 … Fri Dec 25 (before: null)",x.wk==="gap20261228"&&x.prev==="gap20261221"&&JSON.stringify(x.am)===JSON.stringify(tokDates("gap20261221"))&&y.prev===null,[x.prev,x.am,y.prev]); }
  for(const W of [yr,yro]){ await live(W,["2027-01-01","2027-01-02"]); await W.roll("2027-01-03"); await W.at("2027-01-03",9,0); await W.flush(60000); }
  { const s=JSON.parse(yr.A.run(SUC)), so=JSON.parse(yro.A.run(SUC));
    ok("REPLAY Sun Jan 3 (week 4 just built, across the year): before nothing; now week1's archive, "+s.pick.length+" lessons",so.pick.length===0&&s.prev==="week1"&&s.pick.length===2,[s,so]); }
  for(const W of [yr,yro]){ await W.roll("2027-01-04"); await W.at("2027-01-04",9,0); }
  { const x=await look(yr), y=await look(yro);
    ok("Mon Jan 4 back: the week before is gap20261228, Friday Jan 1 2027, Sunday Dec 27 2026 (before: week3)",x.wk==="week4"&&x.prev==="gap20261228"&&x.am.friday==="2027-01-01"&&x.am.sunday==="2026-12-27"&&y.prev==="week3",[x.prev,x.am,y.prev]); }

  // ═══ 8. older key shapes, an unsure plan: the old answers ═══
  console.log("8 · null-safe: older key shapes, a plan that can't say");
  { // a school week keyed week1b (the design's Option 2 shape) — on a1 (first week back, a gap behind it) and on the code before
    const k1=q(a1.B,K1B), k1o=q(a1o.B,K1B);
    ok("a school week keyed \"week1b\": _prevWkKey() null as before, no throw, amIso(·,true) and _sucPrevArchive as the code before",!k1.err&&k1.prev===null&&JSON.stringify(k1)===JSON.stringify(k1o),[k1,k1o]);
    // the plan not loaded, the week's own dates gone: the old answers
    const u=q(a2.B,'currData=null;'), uo=q(a2o.B,'currData=null;');
    ok("a2 first Monday back, the plan not loaded: the old answers (week2, the date − 7)",JSON.stringify(u)===JSON.stringify(uo)&&u.prev==="week2",[u,uo]);
    const v=q(a2.B,'DAY_DT={};'), vo=q(a2o.B,'DAY_DT={};');
    ok("a2 first Monday back, the week's own dates not in: the old answers",JSON.stringify(v)===JSON.stringify(vo)&&v.prev==="week2",[v,vo]);
    const w=q(a2.B,'DAY_DT=Object.assign({},DAY_DT,{monday:"November 9",tuesday:"November 10",wednesday:"November 11",thursday:"November 12",friday:"November 13"});');
    ok("a2 first Monday back, the week's own dates disagree with the plan: the old answer (week2)",w.prev==="week2",w); }

  // ═══ 8b. hole 1 (hub review 11/30): week N−1 ran last week, the plan dates it elsewhere ═══
  console.log("8b · week N−1 ran last calendar week but the plan dates it elsewhere (re-dated two weeks back / its label gone): never a gap");
  { const RT2={morning:{kid_a:[{label:"Make bed",emoji:"B",pts:2,cad:"daily"},{label:"Brush teeth",emoji:"T",pts:0,cad:"daily"}],kid_b:[{label:"Make bed",emoji:"B",pts:2,cad:"daily"}]},
      chores:{kid_a:[{label:"Wipe sink",emoji:"W",pts:2,cad:"wk:4"}]}};
    const tickAll=async(W,iso)=>{ await W.at(iso,8,0); W.B.run('day=_todayDay; toggleMorningStep("kid_a",0); toggleMorningStep("kid_a",1); toggleMorningStep("kid_b",0);'+(dnOf(iso)==="friday"?' toggleRtStep("chores","kid_a",0);':'')); await W.flush(3000); };
    const PR=`(function(){ try{ _loadPrevSl(); }catch(e){} var m=morningStepsFor("kid_a"); return JSON.stringify({prev:_prevWkKey(),fri:amIso("friday",true),zero:rtDailyMissed("morning","kid_a",1,m[1],1),zeroRun:rtZeroRun("morning","kid_a",1,m[1]),missed:rtDailyMissed("morning","kid_a",0,m[0]),pay:rtDailyPay("morning","kid_a",0,m[0]),late:rtLateDays("chores","kid_a",0,true)}); })()`;
    const MUT={redate:`(function(){ var c=currData, u={}; Object.keys(c.weekDays).forEach(function(k){ (c.weekDays[k]["Wk 2"]||[]).forEach(function(dn){ var l=c.lessons[k][dn]; if(l&&l.date){ var d=new Date(l.date+"T12:00:00"); d.setDate(d.getDate()-14); u["lessons/"+k+"/"+dn+"/date"]=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); } }); }); u.lastEdit=Date.now(); db.ref("curriculum").update(u); })()`,
      nolabel:`(function(){ var c=currData, u={}; Object.keys(c.weekDays).forEach(function(k){ if(c.weekDays[k]["Wk 2"]) u["weekDays/"+k+"/Wk 2"]=null; }); u.lastEdit=Date.now(); db.ref("curriculum").update(u); })()`};
    for(const v of ["redate","nolabel"]){
      const H1=await world({name:"h1 "+v,shift:28,rt:RT2}), H1o=await world({name:"h1 "+v+" before",base:true,shift:28,rt:RT2});
      for(const W of [H1,H1o]){ for(let i=0;i<14;i++){ const iso=addDays("2026-12-07",i); if(i) await W.roll(iso); await tickAll(W,iso); if(dnOf(iso)!=="saturday"&&dnOf(iso)!=="sunday") await W.play(iso,dnOf(iso)); }
        await W.roll("2026-12-20"); await tickAll(W,"2026-12-20"); W.A.run(MUT[v]); await W.flush(10000); }   // Mom's tablet changes the plan; the kid's tablet hears it
      const plan=JSON.parse(H1.B.run('JSON.stringify({wk2:gwWeekDateRange(2),w:weekNumForDate("2026-12-15")})'));
      const res=[];
      for(const iso of ["2026-12-21","2026-12-22"]){ for(const W of [H1,H1o]){ await W.roll(iso); await W.at(iso,7,30); W.B.run('_loadPrevSl()'); await W.flush(15000); }
        const m=H1.db.log.length, x=JSON.parse(H1.B.run(PR)), y=JSON.parse(H1o.B.run(PR)); H1.writes=(H1.writes||0)+H1.db.log.slice(m).filter(l=>WRITE.test(l.op+" ")).length; res.push([iso,x,y]);
        for(const W of [H1,H1o]) await tickAll(W,iso); }
      ok("hole 1 ("+v+": on the kid's tablet the plan's Wk 2 is now "+(plan.wk2?"dated "+plan.wk2.start:"gone")+", no plan week holds Dec 14–19): Mon + Tue the week before is still week2 — the 0 ⭐ daily, the paying daily's pay, the weekly Friday chore all as the code before ("+JSON.stringify(res[0][1])+")",
        (v==="redate"?(plan.wk2&&plan.wk2.start==="2026-11-30"):!plan.wk2)&&plan.w===null&&res.every(([iso,x,y])=>x.prev==="week2"&&JSON.stringify(x)===JSON.stringify(y))&&res[0][1].pay===2&&res[0][1].late===0&&res[0][1].zeroRun===0,res);
      // the past weeks not arrived / only the copy: still no gap here
      H1.B.run("window.__core="+JSON.stringify(H1.db.get("archiveCore")||{})+";");
      const st=m=>JSON.parse(H1.B.run(ARCH+'("'+m+'")'));
      ok("hole 1 ("+v+"): with only the smaller copy, the copy behind, or nothing arrived yet — still week2, never a gap",["core","coreBehind","none"].every(m=>st(m).prev==="week2"),["core","coreBehind","none"].map(st));
    }
  }

  // ═══ 9. writes ═══
  console.log("9 · writes");
  const all=[n,nO,a2,a2o,c1,c1o,a1,a1o,bw,bwo,yr,yro];
  ok("ZERO database writes from the look-backs themselves across every look ("+all.reduce((s,W)=>s+(W.writes||0),0)+")",all.every(W=>!W.writes));

  try{ fs.unlinkSync(BASE_PATH); }catch(e){}
  console.log("\n"+pass+" passed, "+fail+" failed  ("+((Date.now()-T0)/1000).toFixed(1)+" s)");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); try{ fs.unlinkSync(BASE_PATH); }catch(x){} process.exit(1); });

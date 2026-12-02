/*
 * test_fixtures/week_projection_world.js — the made-up family and the sandbox helpers behind test_week_projection_proof.js
 * (🔭 WKPROJ: future weeks "as they would be" — the builder's pretend mode and the calendar-week walker; her ask and her
 * "Yes, build it", 2026-12-01).
 *
 * The whole index.html main script runs in the vm sandbox of demo_week_sandbox.js. This file only builds the family, lives its
 * weeks (every card checked on its own day, each week building itself on its Sunday), counts every write and reads the app's
 * state for before / after comparisons. It never edits the app.
 *
 * The family is synthetic (kid_a … kid_d), grown from living_demo_family.json:
 *   · 12 dated plan weeks (Wk 1 = Mon 2026-11-09 … Wk 12 = Mon 2027-02-01) with ONE calendar week the plan does not cover
 *     (Mon 2026-12-21 — a break week: no plan rows, no week number; the calendar also marks it a vacation) — so the window
 *     crosses a break AND the year turn;
 *   · plan-backed lessons, dailies, a fixed-time class (Wed 10:00), Mom-required subjects, a timed co-op (kid_b, Thursdays);
 *   · a calendar holiday (Thu 2026-11-26, and Fri 2027-01-01), one kid day off (kid_b Tue 2026-12-01), a held calendar event
 *     (family, Wed 2026-12-02 9:15–9:45 AM), a short day (⏰ Fri 2026-12-11 ends 9:40 AM), a saved sitter Tuesday for week 4;
 *   · one legacy sequenced subject with NO plan (kid_c Copywork — its place in the list is a count of check-offs);
 *   · one page book with a finish-by date (kid_b Workbook — the weekly build re-averages its page list, a write);
 *   · a saved retrieval rhythm (kid_a: drill Mon/Wed/Fri, match Tue).
 *   · family time Mon + Wed 1:00 PM with a read-aloud and a UNIT item (once a week from 12/07) — family-block cards;
 *   · a LANE (kid_c: Reader A runs out on Tue 12/15, Reader B takes over on the same rhythm) and a subject that FINISHES inside
 *     the window (kid_a Poetry, last lesson Fri 2027-01-08);
 *   · SATURDAY SCHOOL planned for plan week 9 (Sat 2027-01-16); a hand-ADDED day (kid_a History, Wed 2027-01-06) and a subject
 *     REMOVED from a day (kid_b Spelling, Mon 2027-01-04).
 */
"use strict";
const fs=require("fs"), path=require("path");
const S=require(path.join(__dirname,"demo_week_sandbox.js"));
const FX0=JSON.parse(fs.readFileSync(path.join(__dirname,"living_demo_family.json"),"utf8"));

const pad=n=>String(n).padStart(2,"0");
const isoOf=t=>{ const d=new Date(t); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); };
const addDays=(iso,n)=>{ const d=new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n); return isoOf(d.getTime()); };
const hm=(iso,h,m,s)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m||0,s||0,0); return d.getTime(); };
const toMin=s=>{ const m=/(\d+):(\d+)\s*([AP]M)/i.exec(s||""); if(!m) return null; return (+m[1]%12+(m[3].toUpperCase()==="PM"?12:0))*60+ +m[2]; };
const DN=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
const ABBR=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const dnOf=iso=>DN[new Date(iso+"T12:00:00").getDay()];

// plan week → its Monday. The Monday 2026-12-21 is NOT here: that calendar week has no plan week (the break).
const MONDAYS=["2026-11-09","2026-11-16","2026-11-23","2026-11-30","2026-12-07","2026-12-14","2026-12-28","2027-01-04","2027-01-11","2027-01-18","2027-01-25","2027-02-01"];
const BREAK_MONDAY="2026-12-21";
// the first n plan-week Mondays: the twelve above, then one a week
function mondaysFor(n){ const out=MONDAYS.slice(0,n); while(out.length<n) out.push(addDays(out[out.length-1],7)); return out; }
const HOLIDAYS={h1:{name:"Thanksgiving",date:"2026-11-26"},h2:{name:"New Year",date:"2027-01-01"}};
const lid=i=>"L"+String(i).padStart(4,"0");

function makeFamily(o){
  o=o||{};
  const fx=JSON.parse(JSON.stringify(FX0));
  const c=fx.db.curriculum;
  // o.planWeeks: a longer plan (a school year for the Week-view walk) — the same family, more plan weeks after the twelve
  const MONDAYS=mondaysFor(o.planWeeks||12);
  const lastDate=addDays(MONDAYS[MONDAYS.length-1],4);
  // the subjects: longer lists (nothing finishes inside the window), the class's dates through the window
  Object.keys(c.subjects).forEach(kid=>Object.keys(c.subjects[kid]).forEach(sk=>{ const s=c.subjects[kid][sk];
    if(!s.planId) return;
    const n=(s.timesPerWeek||1)*(MONDAYS.length+4); const base=String(s.lessonSeq[0]).replace(/\s*\d+$/,"");
    s.lessonSeq=Array.from({length:n},(_,i)=>base+" "+(i+1)); s.lessonIds=s.lessonSeq.map((_,i)=>lid(i+1)); s.nextLid=n+1; s.total=n;
    s.pacing.builtThrough=lastDate;
    if(s.fixedTime) s.fixedDates=MONDAYS.map(m=>addDays(m,2));
  }));
  // a legacy sequenced subject with no plan (kid_c) — the generator finds its place by counting check-offs
  c.subjects.kid_c.copywork={display:"Copywork",device:"paper",mom:"none",minutes:15,rules:"sequential",allowedDays:["Tue","Thu"],timesPerWeek:2,carryoverCap:2,cap:1,priority:"normal",
    lessonSeq:Array.from({length:40},(_,i)=>"Copywork "+(i+1)),total:40};
  // a subject that FINISHES inside the window (kid_a Poetry: 7 lessons, Fridays)
  const plan=(kid,sk,display,n,days,extra)=>{ const seq=Array.from({length:n},(_,i)=>display+" "+(i+1));
    c.subjects[kid][sk]=Object.assign({display,device:"paper",mom:"none",minutes:15,rules:"sequential",allowedDays:days,timesPerWeek:days.length,carryoverCap:2,cap:1,priority:"normal",
      lessonSeq:seq,lessonIds:seq.map((_,i)=>lid(i+1)),nextLid:n+1,total:n,planId:kid+"__"+sk,doneImportedAt:"2026-11-01T12:00:00.000Z",planAnchor:"2026-11-09",
      pacing:{mode:"timesPerWeek",tpw:days.length,builtAt:"2026-11-01T12:00:00.000Z",builtThrough:lastDate}},extra||{}); };
  plan("kid_a","poetry","Poetry",7,["Fri"]);
  // a LANE (kid_c): Reader A (10 lessons, Tue/Thu) runs out inside the window and Reader B — "same rhythm as the one before",
  // never laid, so no grid cells — takes over
  plan("kid_c","reader_a","Reader A",10,["Tue","Thu"]);
  plan("kid_c","reader_b","Reader B",12,["Tue","Thu"]);
  delete c.subjects.kid_c.reader_b.planAnchor; delete c.subjects.kid_c.reader_b.pacing.builtAt; delete c.subjects.kid_c.reader_b.pacing.builtThrough;   // never laid: no anchor, no "built through"
  c.lanes={kid_c:{readers:{name:"Readers",units:[{sk:"reader_a",rhythm:"own"},{sk:"reader_b",rhythm:"prior"}]}}};
  const NOCELLS={"kid_c|reader_b":1};
  // a page book with a finish-by date (kid_b) — 3 pages a sitting as first cut; the weekly build re-averages what is left
  if(o.pageBook!==false){
    const seq=[]; for(let p=1;p<=120;p+=3) seq.push("pp. "+p+"–"+(p+2));
    c.subjects.kid_b.workbook={display:"Workbook",device:"paper",mom:"none",minutes:15,rules:"sequential",allowedDays:["Mon","Wed","Fri"],timesPerWeek:3,carryoverCap:2,cap:1,priority:"normal",
      lessonSeq:seq,lessonIds:seq.map((_,i)=>lid(i+1)),nextLid:seq.length+1,total:seq.length,planId:"kid_b__workbook",doneImportedAt:"2026-11-01T12:00:00.000Z",planAnchor:"2026-11-09",
      pacing:{mode:"pages",tpw:3,targetDate:o.pageTarget||"2027-02-12",builtAt:"2026-11-01T12:00:00.000Z",builtThrough:lastDate,pages:{totalPages:120,startPage:1,unitLabel:"pp."}}};
  }
  const SAT_ROWS={"2027-01-11":"2027-01-16"};
  // the grid: one row per kid per weekday of each plan week; a plan-backed subject's cell on its pattern days
  c.lessons={}; c.weekDays={};
  Object.keys(c.subjects).forEach(kid=>{ const L=c.lessons[kid]={}, W=c.weekDays[kid]={}; let dn=0; const next={};
    MONDAYS.forEach((mon,wi)=>{ const lbl="Wk "+(wi+1); W[lbl]=[];
      for(let i=0;i<5;i++){ const date=addDays(mon,i); const row={week:lbl,date}; const ab=ABBR[new Date(date+"T12:00:00").getDay()];
        Object.keys(c.subjects[kid]).forEach(sk=>{ const s=c.subjects[kid][sk]; if(!s.planId||NOCELLS[kid+"|"+sk]) return;
          if(s.fixedTime?s.fixedDates.indexOf(date)<0:(s.allowedDays||[]).indexOf(ab)<0) return;
          const k=next[sk]||0; if(k<s.lessonSeq.length){ row[sk]=s.lessonSeq[k]; next[sk]=k+1; } });
        L[++dn]=row; W[lbl].push(dn); }
      // SATURDAY SCHOOL: a planned Saturday in plan week 9 (a grid row dated Sat 2027-01-16) for the two kids with a Saturday subject
      if(SAT_ROWS[mon]&&(kid==="kid_a"||kid==="kid_b")){ L[++dn]={week:lbl,date:SAT_ROWS[mon]}; W[lbl].push(dn); }
    });
  });
  // the calendar: holidays, the break week (a vacation, as she would mark it), a kid day off, a held event, the co-op's Thursdays
  const cal=fx.db.calendar;
  cal.holidays=JSON.parse(JSON.stringify(HOLIDAYS));
  cal.vacations={v1:{name:"Winter break",start:BREAK_MONDAY,end:addDays(BREAK_MONDAY,4)}};
  cal.kidOverrides={kid_b:{"2026-12-01":{school:false,note:"Day off"}}};
  cal.events={ev1:{title:"Dentist visit",date:"2026-12-02",time:"9:15 AM",mins:30,hold:true,who:"family"}};
  cal.coops.coop1.dates=MONDAYS.map(m=>addDays(m,3)).filter(d=>d!=="2026-11-26");
  // settings: a short Friday in week 5 (⏰ day times), no Sunday catch-up (not exercised here), a saved sitter Tuesday for week 4
  const R=fx.db.config.rules; delete R.sundayCatchup;
  R.schoolDay.byDate={"2026-12-11":{end:o.shortEnd||"9:40 AM"}};
  if(o.saturdayOverflow===false) R.saturdayOverflow=false;
  fx.db.weekConfig={"4":{weekNum:"4",babysitter:{tuesday:{start:"10:00 AM",end:"1:00 PM"}},withSitter:["kid_c"]}};
  // FAMILY TIME (Mon + Wed 1:00 PM, everyone): a read-aloud, and a UNIT (a family-block item with a track: once a week from 12/07)
  R.familyBlocks={fb1:{name:"Family Time",kids:["kid_a","kid_b","kid_c","kid_d"],days:["Mon","Wed"],at:"1:00 PM",
    items:[{key:"aloud",name:"Read aloud",minutes:20},{key:"u1",name:"Pond Unit",minutes:20,track:{mode:"seq",list:[{u:{id:"unit_pond",d:0},n:1}],startDate:"2026-12-07",perWeek:1}}]}};
  // by hand (Lesson Map): a day ADDED for one subject (kid_a History on Wed 2027-01-06) and a subject REMOVED from a day (kid_b Spelling off Mon 2027-01-04)
  fx.db.scheduleOverrides={"2027-01-06":{kid_a:{added:{history:true}}},"2027-01-04":{kid_b:{removed:{spelling:true}}}};
  // a saved retrieval rhythm (no ladder: drill and match only)
  fx.db.mastery={retrievalPlan:{kid_a:{week:{mon:"drill",tue:"match",wed:"drill",thu:"off",fri:"drill"}}}};
  return fx;
}

// a seeded Math for the sandbox, so two worlds mint the same random keys
function seededMath(seed){ let s=seed>>>0; const M=Object.create(Math); M.random=function(){ s=(s+0x6D2B79F5)>>>0; let t=s; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; return M; }

// ── a world: one device (Mom's), one in-memory database, one virtual clock ───────────────────────────────────────────────────
async function makeWorld(o){
  o=o||{};
  const fx=o.family||makeFamily(o);
  const clock=S.makeClock(hm("2026-11-08",0,0,30)); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const db=S.makeDb(fx.db,clock,sched);
  const A=S.bootDevice({name:"A (Mom)",dev:"dev_a",db,clock,sched,family:fx.family,indexPath:o.indexPath,verbose:!!o.verbose,globals:{Math:seededMath(20261201)}});
  const W={fx,clock,sched,db,A};
  W.flush=async(ms)=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  W.wk=()=>db.get("ha_active_wk")||A.get("WK");
  W.wn=()=>parseInt(String(W.wk()).replace(/\D/g,""),10);
  W.board=()=>Object.values(db.get(W.wk()+"/tasks")||{}).filter(t=>t&&t.id);
  W.checked=()=>db.get(W.wk()+"/checked")||{};
  // the kids check their cards off through the day, each at its own end time; leave(t) → that card stays undone
  W.playDay=async(iso,leave,untilMin)=>{
    const dn=dnOf(iso), ck0=W.checked();
    const cards=W.board().filter(t=>!String(t.id).endsWith("_c")&&t.day===dn&&!ck0[t.id]&&!t._eowOverflow&&!t._dayDrop&&toMin(t.time)!=null).sort((a,b)=>toMin(a.time)-toMin(b.time)||String(a.id).localeCompare(b.id));
    let n=0; const blocked=[];
    for(const t of cards){ if(leave&&leave(t)) continue; if(A.fn("smapIsKidOff")(t.who,iso)) continue;
      const endMin=toMin(t.time)+(+t.dur||20); if(untilMin!=null&&endMin>untilMin) continue;
      const at=hm(iso,Math.floor(endMin/60),endMin%60); if(at>clock.now) clock.now=at;
      if(!A.tasks().find(x=>x.id===t.id)) continue;
      const r=A.fn("finalizeDone")(t.id,A.fn("nowTs")()); await W.flush(4000);
      if(r===false){ blocked.push(t.id); continue; } n++; }
    return {checked:n,blocked};
  };
  W.rollDay=async(iso)=>{ clock.now=hm(iso,0,0,30); try{ A.fn("dayRollCheck")(); }catch(e){ sched.errors.push({at:clock.now,err:"dayRollCheck: "+e}); } await W.flush(120000); };
  W.sweepAt=async(iso)=>{ clock.now=hm(iso,20,0); const r=A.fn("mlEveningSweep")(false); await W.flush(30000); return r; };
  // a whole school week, every card checked on its own day (leave(t,iso) → left undone), the 8 PM sweep each evening
  W.playWeek=async(mondayIso,leave,o2)=>{ o2=o2||{};
    for(let i=0;i<6;i++){ const iso=addDays(mondayIso,i); if(o2.from&&iso<o2.from) continue;
      if(!(o2.from&&iso===o2.from&&o2.noRoll)) await W.rollDay(iso);
      if(i===5&&!W.board().some(t=>t.day==="saturday")) continue;
      await W.playDay(iso,leave?(t=>leave(t,iso)):null); await W.sweepAt(iso); } };
  // boot: the first week builds itself on Sunday 00:00 (ABFIRST)
  A.momOn(); await W.flush(500);
  A.fn("dayRollCheck")(); await W.flush(120000);
  return W;
}

// ── the pretend wrappers (all from outside the script) ───────────────────────────────────────────────────────────────────────
// Counting: every database write, every _debug push (dbg() is a database push in the real app), every localStorage write.
function watch(W){
  const A=W.A, ls=A.ctx.localStorage, ss=A.ctx.sessionStorage; const rec={ls:[],reads:[]};
  const wrap=(st,name)=>{ const s0=st.setItem, r0=st.removeItem, c0=st.clear;
    st.setItem=function(k,v){ rec.ls.push(name+".setItem "+k); return s0.call(st,k,v); };
    st.removeItem=function(k){ rec.ls.push(name+".removeItem "+k); return r0.call(st,k); };
    st.clear=function(){ rec.ls.push(name+".clear"); return c0.call(st); };
    return ()=>{ st.setItem=s0; st.removeItem=r0; st.clear=c0; }; };
  const u1=wrap(ls,"localStorage"), u2=wrap(ss,"sessionStorage");
  const mark=W.db.log.length, dmark=W.db.debug.length, tmark=W.sched.timers.size;
  return { stop(){ u1(); u2(); return {db:W.db.log.slice(mark),debug:W.db.debug.slice(dmark),ls:rec.ls,timers:W.sched.timers.size-tmark}; } };
}
// The live week as this device holds it, for a before/after comparison.
function liveState(W){
  const A=W.A, g=n=>{ try{ return JSON.stringify(A.get(n)); }catch(e){ return "!"+e; } };
  const o={WK:g("WK"),weekData:g("weekData"),checked:g("checked"),claimed:g("claimed"),slState:g("slState"),DAY_DT:g("DAY_DT"),currData:g("currData"),calendarData:g("calendarData"),rulesData:g("rulesData"),
    archiveKeys:g("Object.keys(archive||{}).sort()"),scheduleOverrides:g("scheduleOverrides"),gwResult:g("gwResult"),gwConfig:g("gwConfig"),gwCursors:g("gwCursors"),relayLogData:g("relayLogData"),
    ha_active_wk_db:JSON.stringify(W.db.get("ha_active_wk")),ha_active_wk_ls:JSON.stringify(A.run('HA_LS.getItem("ha_active_wk")')),tree:JSON.stringify(W.db.tree.root),
    ls:JSON.stringify(Array.from(A.ctx.localStorage._map.entries()).sort())};
  return o;
}
// The builder's own scratch registries (module-level `let`s it refills on every run) — reported, not part of "the live week".
function scratchState(W){ const A=W.A, g=n=>{ try{ return JSON.stringify(A.run(n)); }catch(e){ return "!"+e; } };
  return {_gwConsumedCards:g("_gwConsumedCards"),cbBacklogStash:g("typeof cbBacklogStash!=='undefined'?cbBacklogStash:null"),_prDmCache:g("typeof _prDmCache!=='undefined'?_prDmCache.key:null"),_abSavedCfg:g("_abSavedCfg"),_bwkMemo:g("typeof _bwkMemo!=='undefined'&&_bwkMemo?_bwkMemo.key:null")}; }
// EVERY top-level let / var / const of the app script (the first name of each statement), as JSON — for "nothing at all changed"
let _varNames=null;
function allVars(W,indexPath){
  if(!_varNames){ const text=S.appScript(indexPath); const seen={}; _varNames=[]; const re=/^(?:let|var|const)\s+([A-Za-z_$][\w$]*)/gm; let m; while((m=re.exec(text))){ if(!seen[m[1]]){ seen[m[1]]=1; _varNames.push(m[1]); } } }
  const expr="(function(){ var o={}; "+_varNames.map(n=>"try{ o["+JSON.stringify(n)+"]=(typeof "+n+"==='function')?'fn':JSON.stringify("+n+"); }catch(e){ o["+JSON.stringify(n)+"]='!'; }").join(" ")+" return o; })()";
  const o=W.A.run(expr); const out={}; Object.keys(o).forEach(k=>{ out[k]=o[k]; }); return out;
}
function diffState(a,b){ return Object.keys(a).filter(k=>a[k]!==b[k]); }

// the saved settings of every future week, read once (a READ: weekConfig — the real build reads weekConfig/<wn> the same way)
function readSavedConfigs(W){ return W.db.clone(W.db.get("weekConfig"))||{}; }

// a card, reduced to what the Week view shows
const cardKey=t=>[t.who,t.day,t.time,"+"+(t.dur||20),t.subjectKey||"",t.lid||"",t.title||"",t.mom||"",t._dayDrop?"[day-box]":"",t._eowOverflow?"[box]":""].join(" | ");
const cardKeyNoTime=t=>[t.who,t.day,t.subjectKey||"",t.lid||"",t.title||""].join(" | ");
const sortCards=a=>a.slice().sort((x,y)=>String(x.who).localeCompare(y.who)||DN.indexOf(x.day)-DN.indexOf(y.day)||(toMin(x.time)||0)-(toMin(y.time)||0)||String(x.subjectKey).localeCompare(y.subjectKey));

module.exports={S,makeFamily,makeWorld,mondaysFor,watch,liveState,scratchState,allVars,diffState,readSavedConfigs,cardKey,cardKeyNoTime,sortCards,MONDAYS,BREAK_MONDAY,HOLIDAYS,isoOf,addDays,hm,toMin,DN,ABBR,dnOf,lid};

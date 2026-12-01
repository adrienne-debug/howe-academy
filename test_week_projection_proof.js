/*
 * 🔭 WEEK PROJECTION — a read-only PROOF (her ask 2026-12-01: the Week view as one chain she can arrow through, FUTURE weeks
 * laid out by the rules — "a projection of how it would be", without day-of changes like a kid being behind).
 *
 * NO APP CHANGE. index.html is not edited by this file or for it. The WHOLE app (index.html's main script) runs in the vm
 * sandbox of test_fixtures/demo_week_sandbox.js on a made-up family (test_fixtures/week_projection_world.js: kid_a … kid_d,
 * 12 dated plan weeks, a break week, two holidays, a kid day off, a held calendar event, a short day, a fixed-time class, a
 * co-op, Mom-required subjects, a legacy subject with no plan, a page book with a finish-by date, a retrieval rhythm).
 *
 * What it does: on a normal Wednesday (2026-11-18, 10:30 AM, week 2 on the board = "week N") it asks the app's OWN builder —
 * gwEffectiveConfig(wn) → generateWeek(cfg) and everything that calls — for weeks N+1 … N+8, in memory, never gwCommit; then
 * the same sandbox LIVES those eight weeks for real (every card checked on its own day, each week building itself on its
 * Sunday) and the two are compared card by card. Every "pretend" step is a wrapper or a temporary in-memory overlay made from
 * OUTSIDE the script (project() below); each one stands for an obstacle in the builder and is named where it is used.
 *
 *   1 PROJECT        the builder runs for all eight weeks; what each missing "pretend" piece gets wrong
 *   2 ZERO WRITES    every database write, _debug push, localStorage write and timer counted; the live week unchanged
 *   3 TRUTH CHECK    N+1, N+2 and all eight weeks against the real builds
 *   4 LIFE HAPPENED  two lessons left undone in week N — how far the real N+1 drifts (expected)
 *   5 CHAIN          does N+3 need N+1 and N+2 first; a day that does not fit, and its overflow across the week boundary
 *   6 BREAK WEEK     a calendar week with no plan week; a numbered week with every day off; the plan's end
 *   7 SPEED          one week and all eight, and the plan projection's share
 *   8 NOT COVERED    what this family does not exercise
 *
 * This is a CHARACTERISATION test: it pins what is true today, including the known differences — each "KNOWN DIFFERENCE" /
 * "EXPECTED DRIFT" check carries its cause in a comment. If a later change to the builder makes one of them untrue, that is
 * news for the Week-view chain, not a broken rule: read the comment, then update the pin.
 * The hand-over note is week-projection-proof_2026-12-01.md (the sessions' shared notes folder).
 *
 *   run: node test_week_projection_proof.js     (~40 s: three sandboxes live 8 + 1 + 4 weeks)
 *        PROOF_VERBOSE=1 prints every card that differs; nothing is written anywhere.
 */
"use strict";
process.env.TZ="America/New_York";
const path=require("path");
const P=require(path.join(__dirname,"test_fixtures","week_projection_world.js"));
const INDEX=path.join(__dirname,"index.html");
const VERBOSE=!!process.env.PROOF_VERBOSE;
const T0=Date.now();

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,1200)+")":"")); } }
const note=s=>console.log("        · "+s);
const rms=()=>Number(process.hrtime.bigint())/1e6;
const clone=v=>JSON.parse(JSON.stringify(v));
const N=2, FIRST=N+1, LAST=N+8;                       // week N = plan week 2 (Mon 2026-11-16); the window = plan weeks 3 … 10
const WEEKS=[]; for(let w=FIRST;w<=LAST;w++) WEEKS.push(w);
const TODAY="2026-11-18";                              // a normal mid-week Wednesday, 10:30 AM

// ── the projection ───────────────────────────────────────────────────────────────────────────────────────────────────────────
// project(W, weeks, o) — asks the app's own builder (gwEffectiveConfig → generateWeek) for each week, in order, and returns
// the cards. Nothing is committed. Every switch is a wrapper or a temporary in-memory overlay, taken off again in `finally`:
//   done       PRETEND-DONE (plan-backed subjects): the lessons on week N's still-open cards, and every lesson an earlier
//              projected week put on a card, count as done while the next week is built (an overlay on currData.done)
//   legacy     the same for a LEGACY subject (no plan): its place in the list is paceAutoCount's count of check-offs, so the
//              count is topped up with the pretend titles (a wrapper around paceAutoCount)
//   clock      PRETEND CLOCK: while week w is built the clock reads the Sunday before it, 00:00:30 — the moment the real
//              build runs (the sandbox's virtual clock is moved and put back)
//   planOrder  the day's order is the plan's: prNeed ("a daily missed 2+ days running, then the most-behind lessons" first —
//              read from the LIVE week's checks) answers 0 (a wrapper around prNeed)
//   pages      a page book's weekly re-average (pgAutoChunk) is applied IN MEMORY before each week, as the real build's
//              pgAutoApplyAll("weekly") would write it (the list is put back afterwards)
//   direct     a plan-backed subject's DAYS come from ONE plan projection made today (planMaterialize's lesson → date list,
//              the same call the Grid's derived column makes) instead of a new projection per week (a wrapper around
//              _gwPlanDates); the lessons still chain from the weeks packed before
//   tableLids  with direct: the LESSONS come from that one list too, so each week stands on its own (question 4)
// o.level is a shorthand: 0 nothing · 1 done · 2 done+legacy · 3 +clock+planOrder · 4 +pages.
const LEVELS={0:{},1:{done:true},2:{done:true,legacy:true},3:{done:true,legacy:true,clock:true,planOrder:true},4:{done:true,legacy:true,clock:true,planOrder:true,pages:true}};
const NOCLOCK={done:true,legacy:true,planOrder:true,pages:true,direct:true};                 // every week from ONE plan projection made today — no pretend clock
const ALONE={done:true,legacy:true,planOrder:true,direct:true,tableLids:true};               // each week on its own
function project(W,weeks,o){
  o=Object.assign({},o||{}); if(o.level!=null) o=Object.assign({},LEVELS[o.level],o);
  const A=W.A, out={weeks:{},order:weeks.slice(),ms:0,pjMs:0,setupMs:0,opts:o,recuts:[]};
  const saved=P.readSavedConfigs(W);                                          // one READ of weekConfig (the real build reads weekConfig/<wn> the same way)
  const subs=A.get("currData").subjects||{};
  const planBacked=(k,s)=>!!A.fn("planBacked")(k,s);
  const isLegacy=(k,s)=>{ const x=(subs[k]||{})[s]; return !!(x&&!x.planId&&x.tracking!=="daily"&&Array.isArray(x.lessonSeq)&&x.lessonSeq.length&&!/first|last/.test(String(x.rules||""))); };
  const isPages=(k,s)=>{ try{ return !!A.fn("pgAutoOn")((subs[k]||{})[s]); }catch(e){ return false; } };
  const put2=(m,k,s,v)=>{ ((m[k]=m[k]||{})[s]=m[k][s]||{})[v]=1; };
  const chain={lids:{},titles:{}};                                            // what the weeks packed so far hold: kid → sk → {lid:1} / [titles]
  const addCard=t=>{ if(!t||!t.who||!t.subjectKey||String(t.id||"").endsWith("_c")) return;
    if(planBacked(t.who,t.subjectKey)) (t.lids||(t.lid?[t.lid]:[])).forEach(l=>put2(chain.lids,t.who,t.subjectKey,l));
    else if(isLegacy(t.who,t.subjectKey)) ((chain.titles[t.who]=chain.titles[t.who]||{})[t.subjectKey]=chain.titles[t.who][t.subjectKey]||[]).push(t.title||""); };
  // week N as planned: every card still open on the board is done on its day (a card in a "didn't fit" box is not — the app itself rolls it on)
  const liveOpen=()=>{ const ck=A.get("checked")||{}, cl=A.get("claimed")||{}; return (A.get("weekData").tasks||[]).filter(t=>t&&!ck[t.id]&&cl[t.id]==null&&!t._eowOverflow&&!t._dayDrop); };
  // the done overlay
  const cd=A.get("currData"); const hadDone=!!cd.done; const put=[], made=[]; let want={};
  const doneOn=()=>{ if(!cd.done) cd.done={}; Object.keys(want).forEach(k=>Object.keys(want[k]).forEach(s=>{
    if(!cd.done[k]){ cd.done[k]={}; made.push([k]); } if(!cd.done[k][s]){ cd.done[k][s]={}; made.push([k,s]); }
    Object.keys(want[k][s]).forEach(l=>{ if(!cd.done[k][s][l]){ cd.done[k][s][l]={day:TODAY,pretend:true}; put.push([k,s,l]); } }); })); };
  const doneOff=()=>{ put.splice(0).forEach(([k,s,l])=>{ delete cd.done[k][s][l]; }); made.splice(0).reverse().forEach(p=>{ if(p.length===2) delete cd.done[p[0]][p[1]]; else delete cd.done[p[0]]; }); if(!hadDone&&cd.done) delete cd.done; };
  // the wrappers
  const origPAC=A.get("paceAutoCount"), origPJ=A.get("_gwPlanDates"), origPN=A.get("prNeed"); let pj=0, table=null;
  A.set("_gwPlanDates",function(k,s,live){ const t=rms(); try{
      if(table&&table[k]&&table[k][s]) return table[k][s].filter(a=>live[a.date]).map(a=>a.date).filter((d,i,a)=>a.indexOf(d)===i).sort();
      return origPJ(k,s,live); } finally{ pj+=rms()-t; } });                  // also the stopwatch: the app's own _gwPjMs runs on the sandbox's virtual clock (it reads 0), so the plan projection is timed here in real ms
  if(o.planOrder) A.set("prNeed",function(){ return 0; });
  if(o.legacy) A.set("paceAutoCount",function(kid,kws,ex,sk,collect){ let n=origPAC(kid,kws,ex,sk,collect); if(sk){ ((chain.titles[kid]||{})[sk]||[]).forEach(title=>{ n++; if(collect) collect({title}); }); } return n; });
  const clock0=W.clock.now, seq0={};
  const mondayOf=wn=>{ const r=A.fn("gwWeekDateRange")(wn); return r?r.start:null; };
  try{
    if(o.direct){ const t=rms(); table={};                                    // ONE plan projection per subject, as of today, cards already dealt taken out (the Grid's own call)
      Object.keys(subs).forEach(k=>Object.keys(subs[k]).forEach(s=>{ if(!planBacked(k,s)) return; let r=null; try{ r=A.fn("planMaterialize")(k,s,null,{absorb:false,dealt:A.fn("gvDealtDates")(k,s)||{}}); }catch(e){ r=null; }
        if(r&&r.assignments) (table[k]=table[k]||{})[s]=r.assignments.concat(r.extras||[]).filter(a=>a&&a.date).map(a=>({date:a.date,lid:a.lid||null})); }));
      out.setupMs=rms()-t; }
    if(o.done) liveOpen().forEach(addCard);
    const base=clone(chain.lids);
    for(const wn of weeks){
      const mon=mondayOf(wn), sun=mon?P.addDays(mon,-1):null;
      // which lessons count as done while this week is built
      if(o.tableLids){ want=clone(base); Object.keys(table||{}).forEach(k=>Object.keys(table[k]).forEach(s=>{ table[k][s].forEach(a=>{ if(mon&&a.lid&&a.date<mon) put2(want,k,s,a.lid); }); })); }
      else want=chain.lids;
      if(o.clock&&mon) W.clock.now=P.hm(sun,0,0,30);
      if(o.done) doneOn();
      if(o.pages){ Object.keys(subs).forEach(k=>Object.keys(subs[k]).forEach(s=>{ if(!isPages(k,s)) return; let rc=null; try{ rc=A.fn("pgAutoChunk")(k,s,o.clock?undefined:sun); }catch(e){ rc=null; } if(!rc||!rc.changed) return;
        const x=subs[k][s]; if(!seq0[k+"|"+s]) seq0[k+"|"+s]={seq:x.lessonSeq,ids:x.lessonIds,nextLid:x.nextLid,total:x.total};
        // the re-cut keeps the done + dealt prefix and its ids; the new tail gets the ids the real write would mint (nextLid, nextLid+1, …)
        const ids=x.lessonIds.slice(0,rc.resumeIdx); let nl=x.nextLid||x.lessonIds.length+1; for(let i=rc.resumeIdx;i<rc.seq.length;i++) ids.push(P.lid(nl++));
        x.lessonSeq=rc.seq.slice(); x.lessonIds=ids; x.nextLid=nl; x.total=rc.seq.length; out.recuts.push({wn,kid:k,sk:s,chunk:rc.chunk}); })); }
      const t=rms(), pj0=pj; let g=null, err=null;
      try{ const cfg=A.fn("gwEffectiveConfig")(wn,saved[wn]||null); g=A.fn("generateWeek")(cfg); }catch(e){ err=String(e&&e.stack||e); }
      const ms=rms()-t;
      if(o.done) doneOff();
      const rec={wn,monday:mon,ms,pjMs:pj-pj0,threw:err,error:(g&&g.error)||null,cards:(g&&g.result)?clone(g.result.tasks):[],dates:(g&&g.result)?clone(g.result.dates):{},
        rolled:(g&&g.result)?g.result.rolledToNextWeek:0,dropped:(g&&g.dropped)?clone(g.dropped):[],skips:(g&&g.calendarSkips)?clone(g.calendarSkips):[],carry:(g&&g.carryOverCount)||0};
      out.weeks[wn]=rec; out.ms+=ms; out.pjMs+=rec.pjMs;
      if(o.done) rec.cards.forEach(addCard);
    }
  } finally {
    doneOff(); W.clock.now=clock0; A.set("paceAutoCount",origPAC); A.set("_gwPlanDates",origPJ); A.set("prNeed",origPN);
    Object.keys(seq0).forEach(key=>{ const [k,s]=key.split("|"); const x=subs[k][s]; x.lessonSeq=seq0[key].seq; x.lessonIds=seq0[key].ids; x.nextLid=seq0[key].nextLid; x.total=seq0[key].total; });
  }
  return out;
}

// ── comparing two weeks of cards ─────────────────────────────────────────────────────────────────────────────────────────────
// same cards (kid, subject, lesson, text) · same day · same time · same id. Returns the lists of what differs.
function diffWeeks(proj,real){
  const key=t=>[t.who,t.subjectKey||"",t.retrieval||"",t.lid||"",t.title||""].join("|");
  const bag=a=>{ const m={}; a.forEach(t=>{ (m[key(t)]=m[key(t)]||[]).push(t); }); return m; };
  const p=bag(proj), r=bag(real); const d={onlyProj:[],onlyReal:[],day:[],time:[],dur:[],id:[],flags:[],same:0};
  const byDay=(a,b)=>P.DN.indexOf(a.day)-P.DN.indexOf(b.day)||(P.toMin(a.time)||0)-(P.toMin(b.time)||0);
  new Set(Object.keys(p).concat(Object.keys(r))).forEach(k=>{ const a=(p[k]||[]).slice().sort(byDay), b=(r[k]||[]).slice().sort(byDay);
    // dailies repeat one text across the week: pair them day by day first, then whatever is left in order
    const pairs=[]; const bl=b.slice(); a.forEach(x=>{ const i=bl.findIndex(y=>y.day===x.day); if(i>=0){ pairs.push([x,bl.splice(i,1)[0]]); } else pairs.push([x,null]); });
    pairs.forEach(pr=>{ if(!pr[1]&&bl.length) pr[1]=bl.shift(); });
    pairs.forEach(([x,y])=>{ if(!y){ d.onlyProj.push(x); return; }
      let same=true;
      if(x.day!==y.day){ d.day.push([x,y]); same=false; }
      else if(x.time!==y.time){ d.time.push([x,y]); same=false; }
      if((+x.dur||20)!==(+y.dur||20)){ d.dur.push([x,y]); same=false; }
      if(!!x._dayDrop!==!!y._dayDrop||!!x._eowOverflow!==!!y._eowOverflow||(x.mom||"none")!==(y.mom||"none")){ d.flags.push([x,y]); same=false; }
      if(x.id!==y.id) d.id.push([x,y]);
      if(same) d.same++; });
    bl.forEach(y=>d.onlyReal.push(y)); });
  d.n=[proj.length,real.length]; d.clean=!d.onlyProj.length&&!d.onlyReal.length&&!d.day.length&&!d.time.length&&!d.dur.length&&!d.flags.length;
  return d;
}
const short=t=>t.who+" "+t.day.slice(0,3)+" "+t.time+" "+(t.subjectKey||"")+(t.lid?" "+t.lid:"")+" “"+String(t.title||"").replace(/^.*— /,"")+"”";
function sayDiff(label,d,max){
  const parts=[]; if(d.onlyProj.length) parts.push(d.onlyProj.length+" only in the projection"); if(d.onlyReal.length) parts.push(d.onlyReal.length+" only in the real week");
  if(d.day.length) parts.push(d.day.length+" on another day"); if(d.time.length) parts.push(d.time.length+" at another time"); if(d.dur.length) parts.push(d.dur.length+" another length"); if(d.flags.length) parts.push(d.flags.length+" another box/Mom flag"); if(d.id.length) parts.push(d.id.length+" another id");
  console.log("        "+label+": "+d.n[0]+" projected / "+d.n[1]+" real — "+d.same+" identical"+(parts.length?"; "+parts.join(", "):""));
  if(!VERBOSE&&!max) return; const m=VERBOSE?99:max;
  d.onlyProj.slice(0,m).forEach(t=>note("only projected: "+short(t)));
  d.onlyReal.slice(0,m).forEach(t=>note("only real:      "+short(t)));
  d.day.slice(0,m).forEach(([x,y])=>note("day:  "+short(x)+"  →  real "+y.day.slice(0,3)+" "+y.time));
  d.time.slice(0,m).forEach(([x,y])=>note("time: "+short(x)+"  →  real "+y.time));
  d.dur.slice(0,m).forEach(([x,y])=>note("length: "+short(x)+" +"+x.dur+"  →  real +"+y.dur));
  d.flags.slice(0,m).forEach(([x,y])=>note("flag: "+short(x)+"  →  real "+JSON.stringify({dd:!!y._dayDrop,eo:!!y._eowOverflow,mom:y.mom})));
}

module.exports={project,diffWeeks,LEVELS,NOCLOCK,ALONE};
if(require.main!==module) return;

(async()=>{
  // ════ the world, up to "today" ═════════════════════════════════════════════════════════════════════════════════════════════
  console.log("0 · the made-up family reaches a normal Wednesday (2026-11-18 10:30 AM, week "+N+" on the board)");
  async function toToday(o){
    const W=await P.makeWorld(Object.assign({indexPath:INDEX},o||{}));
    await W.playWeek("2026-11-09");                                             // week 1, everything done on its day
    await W.rollDay("2026-11-15");                                              // Sunday 00:00 — week 2 builds itself
    await W.rollDay("2026-11-16"); await W.playDay("2026-11-16"); await W.sweepAt("2026-11-16");
    await W.rollDay("2026-11-17"); await W.playDay("2026-11-17"); await W.sweepAt("2026-11-17");
    await W.rollDay("2026-11-18"); await W.playDay("2026-11-18",null,10*60+30); W.clock.now=P.hm(TODAY,10,30); await W.flush(1000);
    return W;
  }
  const W=await toToday(); const A=W.A;
  ok("the whole app booted on the made-up family; week "+N+" is on the board, built by the app itself",W.wk()==="week"+N&&A.get("WK")==="week"+N&&W.board().length>90&&!W.sched.errors.length,{wk:W.wk(),n:W.board().length,errs:W.sched.errors.slice(0,2)});
  ok("the family is made up: the roster is kid_a … kid_d (\"Kid A\" … \"Kid D\") and every card belongs to one of them",
    JSON.stringify(A.get("ROSTER"))==='["kid_a","kid_b","kid_c","kid_d"]'&&W.fx.family.roster.every(r=>/^kid_[a-d]$/.test(r.id)&&/^Kid [A-D]$/.test(r.name))&&W.fx.family.familyId==="demo_fam"&&W.board().every(t=>/^kid_[a-d]$/.test(t.who)),{roster:A.get("ROSTER")});
  const ckNow=Object.keys(W.checked()).length;
  console.log("        "+W.board().length+" cards in week "+N+", "+ckNow+" checked so far; "+(Date.now()-T0)+" ms");

  const LV=["0","1","2","3","4","noclock"];
  const lessonOf=(cards,kid,sk)=>P.sortCards(cards.filter(t=>t.who===kid&&t.subjectKey===sk)).map(t=>t.lid||String(t.title||"").replace(/^.*— /,""));
  const workbookOnly=d=>d.onlyProj.concat(d.onlyReal).every(t=>t.who==="kid_b"&&t.subjectKey==="workbook")&&!d.day.length&&!d.time.length&&!d.dur.length&&!d.flags.length;

  // ════ 1 · PROJECT — weeks N+1 … N+8 in memory, with the app's own builder ══════════════════════════════════════════════════
  console.log("\n1 · PROJECT — weeks "+FIRST+" … "+LAST+" built in memory from Wednesday, nothing committed");
  const live0=P.liveState(W), scratch0=P.scratchState(W);
  const watchAll=P.watch(W); const L={}, WR={};
  for(const lv of LV){ const w=P.watch(W); L[lv]=project(W,WEEKS,lv==="noclock"?NOCLOCK:{level:+lv}); WR[lv]=w.stop(); }
  const wrAll=watchAll.stop();
  const live1=P.liveState(W), scratch1=P.scratchState(W);
  LV.forEach(lv=>console.log("        "+("level "+lv).padEnd(13)+" cards per week: "+WEEKS.map(wn=>L[lv].weeks[wn].error?"✗":L[lv].weeks[wn].cards.length).join(" ")));
  ok("with NOTHING pretended the builder runs for every one of the eight future weeks — it never throws and never says 'no data'",
    WEEKS.every(wn=>!L[0].weeks[wn].threw&&!L[0].weeks[wn].error&&L[0].weeks[wn].cards.length>80),WEEKS.map(wn=>L[0].weeks[wn].threw||L[0].weeks[wn].error||L[0].weeks[wn].cards.length));
  { // OBSTACLE 1 (the big one) — the builder serves "the list minus what is DONE". Asked for a later week it does not know that
    // week N's open cards and the weeks in between will have been done, so every future week starts at the same lesson.
    const openMath=P.sortCards(A.get("weekData").tasks.filter(t=>t.who==="kid_a"&&t.subjectKey==="math"&&!A.get("checked")[t.id]))[0];
    const first0=WEEKS.map(wn=>lessonOf(L[0].weeks[wn].cards,"kid_a","math")[0]), first1=WEEKS.map(wn=>lessonOf(L[1].weeks[wn].cards,"kid_a","math")[0]);
    ok("KNOWN DIFFERENCE (plain): every future week starts at the SAME lesson — the one on week N's first open card (kid_a Math "+first0[0]+" on all eight Mondays)",new Set(first0).size===1&&!!openMath&&first0[0]===openMath.lid,{first0,open:openMath&&openMath.lid});
    ok("with pretend-done the lessons run on week after week ("+first1.join(" ")+")",first1.every((l,i)=>i===0||l>first1[i-1])&&first1[0]>openMath.lid,first1);
    // OBSTACLE 2 — a subject with no plan finds its place by COUNTING check-offs (computeSubjectCursor → paceAutoCount)
    const cw=lv=>WEEKS.map(wn=>lessonOf(L[lv].weeks[wn].cards,"kid_c","copywork").map(x=>x.replace("Copywork ","")).join("+"));
    ok("KNOWN DIFFERENCE (pretend-done by lesson id only): the legacy subject repeats the same lessons every week ("+cw(1).slice(1,4).join(" | ")+" …)",new Set(cw(1).slice(1)).size===1,cw(1));
    ok("with the count topped up it runs on ("+cw(2).join(" | ")+")",new Set(cw(2)).size===WEEKS.length,cw(2));
  }
  { // the family's special days are all in the projection (the builder reads the calendar, the settings and the saved week settings itself)
    const X=L[4].weeks, at=(wn,f)=>X[wn].cards.filter(f), mins=t=>[P.toMin(t.time),P.toMin(t.time)+(+t.dur||20)];
    ok("holiday (Thu 11/26): week "+FIRST+" has no Thursday, and the builder names the day and the kids",!at(3,t=>t.day==="thursday").length&&!X[3].dates.thursday&&X[3].skips.length===1&&X[3].skips[0].date==="2026-11-26"&&X[3].skips[0].kids.length===4,X[3].skips);
    ok("kid day off (kid_b Tue 12/01): no card for that kid that day, the others have theirs",!at(4,t=>t.who==="kid_b"&&t.day==="tuesday").length&&at(4,t=>t.who==="kid_a"&&t.day==="tuesday").length>3);
    ok("held calendar event (family, Wed 12/02 9:15–9:45): no card of any kid sits inside it",!at(4,t=>t.day==="wednesday"&&mins(t)[0]<585&&mins(t)[1]>555).length&&at(4,t=>t.day==="wednesday"&&mins(t)[0]>=585).length>10,at(4,t=>t.day==="wednesday"&&mins(t)[0]<585&&mins(t)[1]>555).map(short));
    ok("saved week settings (weekConfig/4: sitter Tue 10–1, kid_c with her): kid_c's Tuesday starts at 1:00 PM",Math.min.apply(null,at(4,t=>t.who==="kid_c"&&t.day==="tuesday").map(t=>P.toMin(t.time)))===780);
    ok("fixed-time class: Wednesday 10:00 AM in every one of the eight weeks, one lesson further each week",WEEKS.every(wn=>{ const c=at(wn,t=>t.subjectKey==="german_class"); return c.length===1&&c[0].day==="wednesday"&&c[0].time==="10:00 AM"; })&&new Set(WEEKS.map(wn=>at(wn,t=>t.subjectKey==="german_class")[0].lid)).size===8);
    ok("timed co-op (kid_b Thursdays until 1:00): the day starts at 1:00 PM and holds no Mom-required lesson",[4,5,6,8].every(wn=>{ const c=at(wn,t=>t.who==="kid_b"&&t.day==="thursday"); return c.length>2&&c.every(t=>P.toMin(t.time)>=780&&t.mom!=="required"); }));
    ok("Mom-required lessons and the retrieval rhythm (drill Mon/Wed/Fri, match Tue) are laid",at(4,t=>t.mom==="required").length>=15&&at(4,t=>t.subjectKey==="retrieval").map(t=>t.day.slice(0,3)+":"+t.retrieval).sort().join()==="fri:drill,mon:drill,tue:match,wed:drill",at(4,t=>t.subjectKey==="retrieval").map(t=>t.day+":"+t.retrieval));
    ok("the year turn: week 8 (Mon 2027-01-04) is laid on its own dates",X[8].monday==="2027-01-04"&&X[8].dates.monday==="January 4"&&X[8].cards.some(t=>/^2027d4_/.test(t.id)),{mon:X[8].monday,dates:X[8].dates});
    note("the week's own date words carry no year (\"January 4\") — several readers add the CURRENT year (DAY_DT, gvDealtDates, _gwWeekConsumed); a drawn future week must keep its ISO Monday beside them");
  }

  // ════ 2 · ZERO WRITES ══════════════════════════════════════════════════════════════════════════════════════════════════════
  console.log("\n2 · ZERO WRITES — "+LV.length+" projections of eight weeks each ("+(LV.length*WEEKS.length)+" runs of the builder)");
  ok("database writes (set / update / remove / push / transaction): 0",wrAll.db.length===0,wrAll.db.map(w=>w.op+" "+w.path));
  ok("localStorage / sessionStorage writes: 0",wrAll.ls.length===0,wrAll.ls);
  ok("timers started: 0",wrAll.timers===0,wrAll.timers);
  { // KNOWN DIFFERENCE — dbg() is a database PUSH to _debug in the real app, and the builder talks through it
    const boxed=LV.filter(lv=>WEEKS.some(wn=>L[lv].weeks[wn].cards.some(t=>t.subjectKey==="retrieval"&&t._dayDrop)));
    ok("KNOWN DIFFERENCE: the builder's own log lines ARE pushes to _debug — "+wrAll.debug.length+" here, one per projection whose short Friday boxed a drill (nothing else was pushed)",
      wrAll.debug.length===boxed.length&&wrAll.debug.length>0&&wrAll.debug.every(d=>/retrieval: kid_a friday .* didn't fit the school day/.test(String(d.msg))),{n:wrAll.debug.length,boxed,msgs:wrAll.debug.map(d=>d.msg).slice(0,3)});
  }
  ok("the live week in memory is unchanged: WK, weekData, checked, claimed, the lists, the dates, the curriculum, the calendar, the rules, the archive, the overrides, gwResult/gwConfig/gwCursors, the relay log",
    P.diffState(live0,live1).length===0,P.diffState(live0,live1));
  ok("ha_active_wk (database and this device's storage) and the whole database tree are byte-identical",live0.ha_active_wk_db===live1.ha_active_wk_db&&live0.ha_active_wk_ls===live1.ha_active_wk_ls&&live0.tree===live1.tree&&live0.ls===live1.ls&&JSON.parse(live1.ha_active_wk_db)==="week"+N);
  { const ch=P.diffState(scratch0,scratch1);
    // KNOWN DIFFERENCE — the builder refills its own scratch registries on every run; a projection leaves them pointing at the LAST projected week
    ok("KNOWN DIFFERENCE: the builder's scratch registries are overwritten — _gwConsumedCards now names week "+LAST+" (it named week "+N+"), cbBacklogStash is refilled",
      ch.indexOf("_gwConsumedCards")>=0&&ch.indexOf("cbBacklogStash")>=0&&JSON.parse(scratch0._gwConsumedCards).wk==="week"+N&&JSON.parse(scratch1._gwConsumedCards).wk==="week"+LAST,{ch,was:scratch0._gwConsumedCards.slice(0,40),now:scratch1._gwConsumedCards.slice(0,40)}); }

  // a second copy of the same Wednesday, for everything that has to be asked "today" after the first world has moved on
  const D=await toToday();
  const LD4=project(D,WEEKS,{level:4});
  ok("two sandboxes reach the same Wednesday and project the same eight weeks, byte for byte (the proof is repeatable)",JSON.stringify(WEEKS.map(wn=>LD4.weeks[wn].cards))===JSON.stringify(WEEKS.map(wn=>L[4].weeks[wn].cards)));
  const AL=project(D,WEEKS,ALONE);                                              // every week from the one plan projection, chained only for the legacy count
  const AL5=project(D,[5],ALONE), CH5=project(D,[5],{level:4});                 // week N+3 asked for ALONE, without N+1 and N+2 first
  const SPEED={chain:[],noclock:[],one:[]};
  for(let i=0;i<5;i++){ const a=project(D,WEEKS,{level:4}), b=project(D,WEEKS,NOCLOCK), c=project(D,[FIRST],NOCLOCK);
    SPEED.chain.push({ms:a.ms,pj:a.pjMs,per:WEEKS.map(wn=>a.weeks[wn].ms)}); SPEED.noclock.push({ms:b.ms+b.setupMs,pj:b.setupMs+b.pjMs,per:WEEKS.map(wn=>b.weeks[wn].ms)}); SPEED.one.push({ms:c.ms+c.setupMs,pj:c.setupMs+c.pjMs}); }
  // the break-week probes, asked on that Wednesday
  const BW={};
  { const DA=D.A; BW.wnMon=DA.fn("weekNumForDate")(P.BREAK_MONDAY); BW.wnSun=DA.fn("weekNumForDate")(P.addDays(P.BREAK_MONDAY,-1)); BW.wnFri=DA.fn("weekNumForDate")(P.addDays(P.BREAK_MONDAY,4));
    BW.r6=DA.fn("gwWeekDateRange")(6); BW.r7=DA.fn("gwWeekDateRange")(7); BW.max=DA.fn("_maxPlanWeek")();
    BW.brk=clone(DA.fn("_bwlBreak")(P.BREAK_MONDAY,P.BREAK_MONDAY,P.addDays(P.BREAK_MONDAY,5)));
    BW.none=DA.fn("generateWeek")({weekNum:"",autoAdvance:true}); BW.beyond=DA.fn("generateWeek")(DA.fn("gwEffectiveConfig")(BW.max+1,null));
    // the other shape of a no-school week: a NUMBERED plan week whose every day is off on the calendar (a vacation over week 8, in memory, taken off again)
    const cal=DA.get("calendarData"); const hadV=!!cal.vacations; if(!cal.vacations) cal.vacations={}; cal.vacations.__probe={name:"Probe week",start:"2027-01-04",end:"2027-01-08"};
    try{ const g=DA.fn("generateWeek")(DA.fn("gwEffectiveConfig")(8,null)); BW.allOff=g.error||("built "+g.result.tasks.length); BW.allOffNext=lessonOf(project(D,WEEKS,{level:4}).weeks[9].cards,"kid_a","math")[0]; }
    finally{ delete cal.vacations.__probe; if(!hadV) delete cal.vacations; } }

  // ════ 3 · TRUTH CHECK — the first sandbox lives the eight weeks; every card checked on its own day ═════════════════════════
  console.log("\n3 · TRUTH CHECK — each week builds itself for real on its Sunday (everything done on its day), compared card by card");
  const REAL={}, BUILD={}, BREAK={}; let mon=P.MONDAYS[N-1];
  await W.playWeek(mon,null,{from:TODAY,noRoll:true});
  for(const wn of WEEKS){
    const m=L[4].weeks[wn].monday, sun=P.addDays(m,-1);
    let d=P.addDays(mon,6);                                                     // a calendar week with no plan week in between (the break): its days just roll
    while(d<sun){ await W.rollDay(d); if(d===P.addDays(P.BREAK_MONDAY,2)){ W.clock.now=P.hm(d,10,0); BREAK.wk=W.wk(); BREAK.isThis=A.fn("boardWeekIsThisWeek")(); BREAK.listWk=A.fn("listWk")(); BREAK.next=!!W.db.get("week"+wn+"/tasks"); } d=P.addDays(d,1); }
    const mark=W.db.log.length, dm=W.db.debug.length;
    await W.rollDay(sun);
    REAL[wn]=clone(Object.values(W.db.get("week"+wn+"/tasks")||{}));
    const ws=W.db.log.slice(mark);
    BUILD[wn]={active:W.wk(),writes:ws.map(x=>x.op+" "+x.path),curr:ws.filter(x=>/^curriculum/.test(x.path)).length,recut:W.db.debug.slice(dm).map(x=>String(x.msg)).filter(x=>/re-averaged/.test(x)),d:{}};
    console.log("      week "+wn+" (N+"+(wn-N)+") built itself "+sun+" — "+REAL[wn].length+" cards, "+ws.length+" database writes"+(BUILD[wn].recut.length?" — "+BUILD[wn].recut.join("; "):""));
    LV.concat(["alone"]).forEach(lv=>{ const dd=diffWeeks((lv==="alone"?AL:L[lv]).weeks[wn].cards,REAL[wn]); BUILD[wn].d[lv]=dd; sayDiff(("level "+lv).padEnd(13),dd,(lv==="4"||lv==="noclock")?6:(lv==="alone"&&wn<=6?4:0)); });
    await W.playWeek(m); mon=m;
  }
  const dOf=(wn,lv)=>BUILD[wn].d[lv], every=(lv,f,ws)=>(ws||WEEKS).every(wn=>f(dOf(wn,lv),wn));
  ok("the sandbox really lived the eight weeks: each built itself on its Sunday and became the active week, with nothing thrown",WEEKS.every(wn=>BUILD[wn].active==="week"+wn&&REAL[wn].length>80)&&!W.sched.errors.length,{act:WEEKS.map(wn=>BUILD[wn].active),errs:W.sched.errors.slice(0,2)});
  ok("a REAL build writes (the claim, the cards, the clean slates, ha_active_wk, the archive…) — the projection of the same week wrote nothing",WEEKS.every(wn=>BUILD[wn].writes.length>=10&&BUILD[wn].writes.indexOf("set week"+wn+"/tasks")>=0&&BUILD[wn].writes.indexOf("set ha_active_wk")>=0),BUILD[FIRST].writes);
  // ── N+1 and N+2 (the asked pair) ──
  ok("WEEK N+1 — the projection made on Wednesday IS the week the real build made on Sunday: same cards, same day, same lesson text, same time, same ids ("+dOf(FIRST,"4").same+" of "+REAL[FIRST].length+")",
    dOf(FIRST,"4").clean&&dOf(FIRST,"4").id.length===0&&dOf(FIRST,"4").same===REAL[FIRST].length,dOf(FIRST,"4").n);
  ok("WEEK N+2 — projected from week N, two builds ahead: same cards, same day, same lesson text, same time ("+dOf(FIRST+1,"4").same+" of "+REAL[FIRST+1].length+")",dOf(FIRST+1,"4").clean&&dOf(FIRST+1,"4").same===REAL[FIRST+1].length,dOf(FIRST+1,"4").n);
  { // KNOWN DIFFERENCE — ids. A lesson card's id is its lesson (kid_plan_lesson): stable. Every other card's id is date + a counter
    // the builder SEEDS from the cards on the board (generateWeek: "Start above every numeric id suffix already in the active week"),
    // and by N+2 the board is another week. Nothing may be keyed by a projected card's id.
    const dd=dOf(FIRST+1,"4");
    ok("KNOWN DIFFERENCE: from N+2 on the ids of the non-lesson cards differ ("+dd.id.length+" of "+REAL[FIRST+1].length+" in N+2) — the counter is seeded from the week on the board; no LESSON card's id differs",
      dd.id.length>0&&dd.id.every(([x])=>!x.lid)&&every("4",d=>d.id.every(([x])=>!x.lid)),dd.id.slice(0,3).map(([x,y])=>x.id+"→"+y.id)); }
  // ── all eight ──
  ok("ALL EIGHT WEEKS (N+1 … N+8, across the break week and the year turn) match the real builds card for card at level 4 (done + legacy count + pretend clock + plan order + page books)",every("4",d=>d.clean),WEEKS.map(wn=>dOf(wn,"4").same+"/"+REAL[wn].length));
  ok("…and so does the NO-CLOCK variant: days from ONE plan projection made on Wednesday, lessons chained, the clock never touched",every("noclock",d=>d.clean),WEEKS.map(wn=>dOf(wn,"noclock").same+"/"+REAL[wn].length));
  // ── what each missing piece costs (the known differences, level by level) ──
  ok("KNOWN DIFFERENCE (level 0, nothing pretended): no week is right — "+WEEKS.map(wn=>dOf(wn,"0").same+"/"+REAL[wn].length).join(" ")+" identical",every("0",(d,wn)=>!d.clean&&d.same<REAL[wn].length*0.85));
  ok("KNOWN DIFFERENCE (level 1, no legacy count): only the legacy subject's cards are wrong in N+1 … N+4 ("+[3,4,5,6].map(wn=>dOf(wn,"1").onlyProj.length).join(", ")+" cards)",
    every("1",d=>!d.clean&&d.onlyProj.concat(d.onlyReal).every(t=>t.subjectKey==="copywork")&&!d.day.length&&!d.time.length,[3,4,5,6]));
  ok("level 2 (done + legacy count, the REAL clock) is exact for N+1 … N+4",every("2",d=>d.clean,[3,4,5,6]));
  { // KNOWN DIFFERENCE — the plan projection inside the builder (_gwPlanDates → planMaterialize) lays the lessons LEFT from TODAY.
    // With the pretend-done lessons taken out, what is left is laid from tomorrow and runs out weeks early: far weeks lose their days.
    const d9=dOf(9,"2"), d10=dOf(10,"2");
    ok("KNOWN DIFFERENCE (level 2, the real clock): far weeks LOSE cards — N+7 has "+d9.n[0]+" of "+d9.n[1]+", N+8 has "+d10.n[0]+" of "+d10.n[1]+" (the lists, shortened by pretend-done, are laid from TODAY and run out)",
      d9.n[0]<d9.n[1]&&d10.n[0]<d10.n[1]-10&&d10.onlyReal.length>10,{n9:d9.n,n10:d10.n}); }
  { // KNOWN DIFFERENCE — a page book with a finish-by date is RE-CUT by the real build (pgAutoApplyAll("weekly"): a curriculum write)
    const cut=WEEKS.filter(wn=>BUILD[wn].curr>0);
    ok("the real builds of weeks "+cut.join(" and ")+" re-averaged the page book (a write to curriculum/…/lessonSeq); the projection foresaw both re-cuts in memory ("+L[4].recuts.map(r=>"week "+r.wn+" → "+r.chunk+"/sitting").join(", ")+")",
      cut.length>0&&JSON.stringify(cut)===JSON.stringify(L[4].recuts.map(r=>r.wn))&&cut.every(wn=>BUILD[wn].recut.length===1),{cut,recuts:L[4].recuts});
    ok("KNOWN DIFFERENCE (level 3, no page-book re-average): exact until the first re-cut (N+1 … N+"+(cut[0]-1-N)+"); from week "+cut[0]+" on ONLY that book's cards differ (other page ranges: "+WEEKS.filter(wn=>wn>=cut[0]).map(wn=>dOf(wn,"3").onlyProj.length).join(", ")+" cards a week)",
      every("3",(d,wn)=>wn<cut[0]?d.clean:(!d.clean&&workbookOnly(d)))); }
  ok("KNOWN DIFFERENCE (each week ALONE from the one plan projection, no re-average): the same — exact until the first re-cut, then only the page book's cards differ",every("alone",(d,wn)=>d.clean||workbookOnly(d))&&every("alone",d=>d.clean,[3,4,5,6]),WEEKS.map(wn=>dOf(wn,"alone").same+"/"+REAL[wn].length));

  // ════ 4 · LIFE HAPPENED — two lessons of week N left undone ════════════════════════════════════════════════════════════════
  console.log("\n4 · LIFE HAPPENED — the same Wednesday, the same projection; then two lessons of week "+N+" are never done");
  const friMath=D.board().find(t=>t.who==="kid_a"&&t.subjectKey==="math"&&t.day==="friday"), thuCopy=D.board().find(t=>t.who==="kid_c"&&t.subjectKey==="copywork"&&t.day==="thursday");
  const leave=t=>(t.who==="kid_a"&&t.subjectKey==="math"&&t.lid===friMath.lid)||(t.who==="kid_c"&&t.subjectKey==="copywork"&&String(t.title||"")===String(thuCopy.title||""));
  await D.playWeek(P.MONDAYS[N-1],leave,{from:TODAY,noRoll:true});
  const openD=D.board().filter(t=>!D.checked()[t.id]&&!String(t.id).endsWith("_c"));
  await D.rollDay(P.addDays(P.MONDAYS[N],-1));
  const realD=clone(Object.values(D.db.get("week"+FIRST+"/tasks")||{}));
  const dL=diffWeeks(LD4.weeks[FIRST].cards,realD);
  console.log("        left undone at the close of week "+N+": "+openD.map(short).join(" · "));
  sayDiff("week "+FIRST+" as projected vs the real week after life",dL,12);
  { const mP=lessonOf(LD4.weeks[FIRST].cards,"kid_a","math"), mR=lessonOf(realD,"kid_a","math"), twins=realD.filter(t=>String(t.id).endsWith("_c")), cwR=lessonOf(realD,"kid_c","copywork");
    const touched=dL.onlyProj.concat(dL.onlyReal,dL.day.map(p=>p[0]),dL.time.map(p=>p[0]));
    ok("the week closed with exactly those two lessons open (one plan-backed: kid_a Math; one legacy: kid_c Copywork)",openD.length===2&&openD.some(t=>t.subjectKey==="math"&&t.lid===friMath.lid)&&openD.some(t=>t.subjectKey==="copywork"),openD.map(short));
    // EXPECTED DRIFT (not a fault): the projection is "as planned"; the real week starts from what was really done
    ok("EXPECTED DRIFT: the real week N+1 is NOT the projection — "+dL.same+" of "+dL.n[0]+" cards identical; every card that differs is one of those two subjects, and no other card moved or changed time",
      !dL.clean&&dL.same>=dL.n[0]-8&&touched.every(t=>(t.who==="kid_a"&&t.subjectKey==="math")||(t.who==="kid_c"&&t.subjectKey==="copywork"))&&!dL.time.length,{same:dL.same,n:dL.n});
    ok("the plan-backed subject runs ONE LESSON BEHIND the projection all week (real "+mR.join(" ")+" · projected "+mP.join(" ")+") — the undone lesson is served first, in order",
      mR[0]===friMath.lid&&mR.length===mP.length&&mR.slice(1).join()===mP.slice(0,-1).join(),{mR,mP});
    ok("the legacy subject's undone lesson comes back as a carried card on Monday ("+twins.map(short).join("; ")+") AND is served again on its own day ("+cwR.join(", ")+") — the projection had the next lesson there",
      twins.length===1&&twins[0].subjectKey==="copywork"&&cwR.filter(x=>x===cwR[0]).length===2&&lessonOf(LD4.weeks[FIRST].cards,"kid_c","copywork")[0]!==cwR[0],{twins:twins.map(short),cwR}); }

  // ════ 5 · CHAIN — does week N+3 need N+1 and N+2 first? where does a day that does not fit send its overflow? ═════════════
  console.log("\n5 · CHAIN — is week N+3 its own, or does it need N+1 and N+2 first?");
  { const a=diffWeeks(CH5.weeks[5].cards,L[4].weeks[5].cards), b=diffWeeks(AL5.weeks[5].cards,L[4].weeks[5].cards);
    // the per-week method (pretend-done chained from the weeks packed before) asked for N+3 WITHOUT N+1 and N+2: the lessons are two weeks behind
    ok("YES when the lessons are chained: week N+3 asked for without N+1 and N+2 first is wrong — "+a.same+" of "+a.n[1]+" cards right (its lessons start where N+1's should)",!a.clean&&a.onlyProj.length>25,{same:a.same,n:a.n});
    // from ONE plan projection (lesson → date, made today) week N+3 stands alone — except the legacy subject, whose count needs the weeks between
    ok("NO for plan-backed lessons when days AND lessons come from the one plan projection made today: N+3 alone is right but for the legacy subject ("+b.onlyProj.map(short).join("; ")+")",
      !b.clean&&b.same>=b.n[1]-2&&b.onlyProj.concat(b.onlyReal).every(t=>t.subjectKey==="copywork")&&!b.day.length&&!b.time.length,{same:b.same,n:b.n}); }
  { // a day that does not fit — the family's default (Saturday overflow on): the short Friday's lessons land on a Saturday the builder adds to the SAME week
    const sat=c=>P.sortCards(c.filter(t=>t.day==="saturday")).map(short), dr=L[4].weeks[5].dropped;
    console.log("        short Friday 2026-12-11 (school ends 9:40 AM), Saturday overflow ON:");
    sat(L[4].weeks[5].cards).forEach(x=>note("lands on Saturday 12/12, same week: "+x));
    dr.forEach(x=>note("day-bound, dropped for that day (never rolls): "+x.kid+" "+x.key));
    ok("default rules: the short Friday's "+sat(REAL[5]).length+" lessons land on a Saturday inside week N+3 (projection = real); its dailies are dropped for the day; nothing crosses the week boundary",
      sat(L[4].weeks[5].cards).length>=3&&JSON.stringify(sat(L[4].weeks[5].cards))===JSON.stringify(sat(REAL[5]))&&L[4].weeks[5].rolled===0&&L[4].weeks[5].dates.saturday==="December 12"&&dr.length>0&&dr.every(x=>/CUTOFF/.test(x.reason)),{sat:sat(L[4].weeks[5].cards),rolled:L[4].weeks[5].rolled}); }
  // the same family with Saturday overflow OFF (Settings ▸ Saturday overflow): the overflow has nowhere to go but next week
  const C=await toToday({saturdayOverflow:false});
  const CW=[3,4,5,6]; const LC={chain:project(C,CW,{level:4}),noclock:project(C,CW,NOCLOCK),alone:project(C,CW,ALONE),liveOrder:project(C,CW,Object.assign({},NOCLOCK,{planOrder:false}))};
  const REALC={}; { let mon=P.MONDAYS[N-1]; await C.playWeek(mon,null,{from:TODAY,noRoll:true});
    for(const wn of CW){ const m=P.MONDAYS[wn-1]; await C.rollDay(P.addDays(m,-1)); REALC[wn]=clone(Object.values(C.db.get("week"+wn+"/tasks")||{})); if(wn!==CW[CW.length-1]) await C.playWeek(m); mon=m; } }
  { const dC=k=>wn=>diffWeeks(LC[k].weeks[wn].cards,REALC[wn]); const les=(c,dn)=>P.sortCards(c.filter(t=>t.lid&&(!dn||t.day===dn))).map(t=>t.who+" "+t.subjectKey+" "+t.lid);
    const fri5=les(LC.chain.weeks[5].cards,"friday"), friPlan=les(L[4].weeks[5].cards).filter(x=>les(L[4].weeks[5].cards,"friday").concat(les(L[4].weeks[5].cards,"saturday")).indexOf(x)>=0);
    const rolledOut=friPlan.filter(x=>fri5.indexOf(x)<0);                      // the lessons the short Friday could not hold
    console.log("        short Friday, Saturday overflow OFF: "+LC.chain.weeks[5].rolled+" lessons roll to next week — "+rolledOut.join(" · "));
    ok("Saturday overflow off: the builder lays no Saturday and says "+LC.chain.weeks[5].rolled+" lessons rolled to next week — they are on NO card of week N+3 (projection = real, "+dC("chain")(5).same+" of "+REALC[5].length+")",
      LC.chain.weeks[5].rolled===rolledOut.length&&rolledOut.length>=3&&!LC.chain.weeks[5].cards.some(t=>t.day==="saturday")&&dC("chain")(5).clean&&rolledOut.every(x=>les(REALC[5]).indexOf(x)<0),{rolled:LC.chain.weeks[5].rolled,rolledOut});
    const d6=dC("chain")(6), a6=dC("alone")(6), n6=dC("noclock")(6), o6=dC("liveOrder")(6);
    ok("ACROSS THE WEEK BOUNDARY: the real week N+4 serves those lessons first, each on its subject's first day — and so does the chained projection (every lesson card on the same day with the same lesson)",
      rolledOut.every(x=>les(REALC[6]).indexOf(x)>=0&&les(LC.chain.weeks[6].cards).indexOf(x)>=0)&&!d6.onlyProj.length&&!d6.onlyReal.length&&!d6.day.length&&JSON.stringify(les(LC.chain.weeks[6].cards,"monday"))===JSON.stringify(les(REALC[6],"monday")),{d6:[d6.same,d6.n]});
    // KNOWN DIFFERENCE — a rolled lesson leaves its subject BEHIND, and the real builder then puts that subject first in its day (prNeed: "the most-behind lessons"); the projection keeps the plan's order
    ok("KNOWN DIFFERENCE: in that week "+d6.time.length+" card times differ ("+d6.time.map(([x,y])=>short(x)+" → real "+y.time).join("; ")+") — the real build puts the subject that fell behind first; the same with the live order rule left on ("+o6.time.length+")",
      d6.time.length>0&&d6.time.length<=4&&d6.time.every(([x])=>x.who==="kid_c"&&x.day==="friday")&&o6.time.length===d6.time.length&&n6.same===d6.same,{t:d6.time.map(([x,y])=>short(x)+"→"+y.time)});
    ok("so YES, the chain matters at an overflow: week N+4 from the one plan projection ALONE (not knowing N+3 rolled) is a lesson ahead in each rolled subject — "+a6.same+" of "+a6.n[1]+" cards right, "+(a6.day.length+a6.onlyProj.length)+" lesson cards off",
      !a6.clean&&a6.onlyProj.length>=rolledOut.length&&a6.day.length>=4&&a6.same<d6.same,{a6:[a6.same,a6.n]}); }

  // ════ 6 · BREAK WEEK ═══════════════════════════════════════════════════════════════════════════════════════════════════════
  console.log("\n6 · BREAK WEEK — the calendar week of Mon "+P.BREAK_MONDAY+" has no plan week");
  ok("there is nothing to ask the builder for: no plan week holds the break's dates (weekNumForDate → null for its Sunday, Monday, Friday), and the builder needs a week NUMBER ('"+BW.none.error+"')",
    BW.wnMon===null&&BW.wnSun===null&&BW.wnFri===null&&BW.none.error==="Week number required",BW);
  ok("stepping by week number (what ‹ › does today) jumps from week 6 (ends "+BW.r6.end+") to week 7 (starts "+BW.r7.start+") — the break is never a step; the chain must step by CALENDAR week",
    BW.r6.end==="2026-12-20"&&BW.r7.start==="2026-12-28",{r6:BW.r6,r7:BW.r7});
  ok("what the chain can show there, from the app's own break-week words (_bwlBreak): '"+BW.brk.name+"', "+BW.brk.start+" → "+BW.brk.end,!!BW.brk&&BW.brk.name==="Winter break"&&BW.brk.start===P.BREAK_MONDAY&&BW.brk.end===P.addDays(P.BREAK_MONDAY,4),BW.brk);
  ok("in the real run the break Wednesday kept week 6 on the board (boardWeekIsThisWeek false, the lists on "+BREAK.listWk+", week 7 not built) — and week 7 then built itself exactly as projected from five weeks before",
    BREAK.wk==="week6"&&BREAK.isThis===false&&BREAK.listWk==="gap"+P.BREAK_MONDAY.replace(/-/g,"")&&BREAK.next===false&&dOf(7,"4").clean,BREAK);
  ok("the other shape — a NUMBERED week whose every day is off on the calendar: the builder answers '"+BW.allOff+"' and the next week takes its lessons (kid_a Math "+BW.allOffNext+" opens week 9, as it opened week 8 without the break)",
    /^No curriculum data found for Wk 8$/.test(BW.allOff)&&BW.allOffNext===lessonOf(L[4].weeks[8].cards,"kid_a","math")[0],{allOff:BW.allOff,next:BW.allOffNext});
  ok("past the plan's last week ("+BW.max+") the builder answers '"+BW.beyond.error+"' — the chain ends there",BW.max===12&&/^No curriculum data found for Wk 13$/.test(BW.beyond.error||""),BW.beyond);

  // ════ 7 · SPEED (this Mac, node; a tablet is slower) ═══════════════════════════════════════════════════════════════════════
  console.log("\n7 · SPEED — medians of 5 runs, real milliseconds");
  const med=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
  const sp={chain:med(SPEED.chain.map(x=>x.ms)),chainPj:med(SPEED.chain.map(x=>x.pj)),week:med([].concat(...SPEED.chain.map(x=>x.per))),noclock:med(SPEED.noclock.map(x=>x.ms)),noclockPj:med(SPEED.noclock.map(x=>x.pj)),one:med(SPEED.one.map(x=>x.ms)),onePj:med(SPEED.one.map(x=>x.pj))};
  console.log("        per-week projection (level 4): one week "+sp.week.toFixed(0)+" ms · all eight "+sp.chain.toFixed(0)+" ms, of which "+sp.chainPj.toFixed(0)+" ms ("+Math.round(100*sp.chainPj/sp.chain)+"%) is the plan projection (_gwPlanDates → planMaterialize, once per plan-backed subject per week)");
  console.log("        one plan projection for the whole chain (no clock): one week "+sp.one.toFixed(0)+" ms · all eight "+sp.noclock.toFixed(0)+" ms, of which "+sp.noclockPj.toFixed(0)+" ms is the plan projection (once per subject, for all weeks)");
  note("the app's own counter _gwPjMs reads 0 here (it uses Date.now(), the sandbox's virtual clock) — the plan projection is timed by the wrapper around _gwPlanDates");
  ok("eight weeks project in well under a second here either way; the plan projection is most of the per-week method's time and the one-projection method is several times faster",sp.chain<3000&&sp.noclock<sp.chain&&sp.chainPj>sp.chain*0.5,sp);

  // ════ 8 · NOT COVERED — what this family does not exercise ═════════════════════════════════════════════════════════════════
  console.log("\n8 · NOT COVERED by this family (see the note for which code was read)");
  { const all=[].concat(...WEEKS.map(wn=>REAL[wn])); const kinds=Array.from(new Set(all.filter(t=>t.retrieval).map(t=>t.retrieval))).sort();
    ok("the made-up family has none of: family-time / unit cards, sprints or re-checks (only "+kinds.join(" + ")+"), lanes, Sunday catch-up, planned Saturday school, car school, a late start, hand-added days, a carried twin in an as-planned week",
      !all.some(t=>t.famBlock||t.unit||t.unitId)&&kinds.join()==="drill,match"&&A.fn("sucAny")()===false&&!WEEKS.some(wn=>A.fn("gwSatPlanned")(wn))&&!all.some(t=>String(t.id).endsWith("_c"))&&!Object.keys(A.get("scheduleOverrides")||{}).length&&!Object.keys(A.get("currData.lanes")||{}).length,
      {kinds,suc:A.fn("sucAny")(),ov:Object.keys(A.get("scheduleOverrides")||{}).length});
    ["unit and family-block cards (famBlock) · sprints, sprint re-checks and the Mastery ladders · lanes (🛤 one-after-another books, multiple cards)",
     "Sunday catch-up · planned Saturday school · car school · a late start · skip days · ➕ hand-added / ✕ removed days (scheduleOverrides) · session goals (hard caps)",
     "a subject finishing inside the window · a week projected on a Sunday or after school · two devices · a real device's speed · the Week view itself (nothing is drawn)"].forEach(note); }

  console.log("\n"+pass+" passed, "+fail+" failed · "+(Date.now()-T0)+" ms");
  process.exit(fail?1:0);
})().catch(e=>{ console.log("HARNESS ERROR",e&&e.stack||e); process.exit(2); });

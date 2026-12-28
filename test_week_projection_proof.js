/*
 * 🔭 WKPROJ — future weeks "as they would be": the builder's PRETEND mode and the calendar-week walker (no screen).
 * Her ask 2026-12-01: the Week view as one chain she can arrow through, the coming weeks laid out by the rules — "a projection
 * of how it would be", without day-of changes like a kid being behind. Her yes to this step, 2026-12-01: "Yes, build it".
 *
 * The change in index.html: ONE block (🔭 WKPROJ_START … WKPROJ_END) and eight tagged hook hunks
 * (test_fixtures/week_projection_changes.json: every hunk, [before, after]). Nothing calls it yet; nothing is drawn.
 *
 * The WHOLE app (index.html's main script) runs in the vm sandbox of test_fixtures/demo_week_sandbox.js on a made-up family
 * (test_fixtures/week_projection_world.js). On a normal Wednesday (2026-11-18 10:30, plan week 2 on the board = "week N")
 * wkpjChain() is asked for the weeks ahead; then the SAME sandbox lives those eight weeks for real (every card checked on its
 * own day, each week building itself on its Sunday) and the two are compared card by card.
 *
 *   1 THE CHANGE      every hunk once; the block writes nothing and names no live-week variable
 *   2 THE CHAIN       calendar weeks, ISO dates, the break, no card ids; the family's special days are all in it
 *   3 ZERO WRITES     database (incl. _debug), localStorage, timers; the live week AND every top-level variable unchanged
 *   4 NOT READY       it waits for the week / Mastery / the archive and never starts the archive download; a throw cleans up
 *   5 TRUTH CHECK     N+1 … N+8 against the real builds — 8 of 8; the lane hand-off week
 *   6 NOTHING ELSE MOVED   the same family on a copy with the block and hooks STRIPPED: generateWeek's own output and four
 *                     real weeks of the whole database, byte for byte
 *   7 LIFE HAPPENED · AFTER SCHOOL · A SUNDAY BEFORE THE BUILD
 *   8 OVERFLOW        a day that does not fit, across the week boundary (Saturday overflow off)
 *   9 BREAK, AN ALL-OFF WEEK, THE PLAN'S END
 *  10 SPEED
 * Each "KNOWN DIFFERENCE" / "EXPECTED DRIFT" check pins something that is true today and says why in its comment.
 * Notes: week-projection-proof_2026-12-01.md in the sessions' shared notes folder.
 *
 *   run: node test_week_projection_proof.js     (~70 s: four sandboxes live 8 + 4 + 1 + 4 weeks)   PROOF_VERBOSE=1 prints every card that differs
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const P=require(path.join(__dirname,"test_fixtures","week_projection_world.js"));
const HUNKS=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","week_projection_changes.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");
const VERBOSE=!!process.env.PROOF_VERBOSE;
const T0=Date.now();

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,1200)+")":"")); } }
const note=s=>console.log("        · "+s);
const rms=()=>Number(process.hrtime.bigint())/1e6;
const clone=v=>JSON.parse(JSON.stringify(v));
const count=(s,x)=>s.split(x).length-1;
const N=2, FIRST=N+1, LAST=N+8;                       // week N = plan week 2 (Mon 2026-11-16); the window = plan weeks 3 … 10
const WEEKS=[]; for(let w=FIRST;w<=LAST;w++) WEEKS.push(w);
const TODAY="2026-11-18";                              // a normal mid-week Wednesday, 10:30 AM

// ── comparing two weeks of cards: same cards (kid, subject, lesson, text) · same day · same time ────────────────────────────
function diffWeeks(proj,real){
  const key=t=>[t.who,t.subjectKey||"",t.famBlock||"",t.famItem||"",t.retrieval||"",t.lid||"",t.title||""].join("|");
  const bag=a=>{ const m={}; a.forEach(t=>{ (m[key(t)]=m[key(t)]||[]).push(t); }); return m; };
  const p=bag(proj), r=bag(real); const d={onlyProj:[],onlyReal:[],day:[],time:[],dur:[],flags:[],same:0};
  const byDay=(a,b)=>P.DN.indexOf(a.day)-P.DN.indexOf(b.day)||(P.toMin(a.time)||0)-(P.toMin(b.time)||0);
  new Set(Object.keys(p).concat(Object.keys(r))).forEach(k=>{ const a=(p[k]||[]).slice().sort(byDay), b=(r[k]||[]).slice().sort(byDay);
    // dailies repeat one text across the week: pair them day by day first, then whatever is left in order
    const pairs=[]; const bl=b.slice(); a.forEach(x=>{ const i=bl.findIndex(y=>y.day===x.day); pairs.push([x,i>=0?bl.splice(i,1)[0]:null]); });
    pairs.forEach(pr=>{ if(!pr[1]&&bl.length) pr[1]=bl.shift(); });
    pairs.forEach(([x,y])=>{ if(!y){ d.onlyProj.push(x); return; }
      let same=true;
      if(x.day!==y.day){ d.day.push([x,y]); same=false; } else if(x.time!==y.time){ d.time.push([x,y]); same=false; }
      if((+x.dur||20)!==(+y.dur||20)){ d.dur.push([x,y]); same=false; }
      if(!!x._dayDrop!==!!y._dayDrop||!!x._eowOverflow!==!!y._eowOverflow||(x.mom||"none")!==(y.mom||"none")){ d.flags.push([x,y]); same=false; }
      if(same) d.same++; });
    bl.forEach(y=>d.onlyReal.push(y)); });
  d.n=[proj.length,real.length]; d.clean=!d.onlyProj.length&&!d.onlyReal.length&&!d.day.length&&!d.time.length&&!d.dur.length&&!d.flags.length;
  return d;
}
const short=t=>t.who+" "+t.day.slice(0,3)+" "+t.time+" "+(t.subjectKey||t.famItem||"")+(t.lid?" "+t.lid:"")+" “"+String(t.title||"").replace(/^.*— /,"")+"”";
function sayDiff(label,d,max){
  const parts=[]; if(d.onlyProj.length) parts.push(d.onlyProj.length+" only in the projection"); if(d.onlyReal.length) parts.push(d.onlyReal.length+" only in the real week");
  if(d.day.length) parts.push(d.day.length+" on another day"); if(d.time.length) parts.push(d.time.length+" at another time"); if(d.dur.length) parts.push(d.dur.length+" another length"); if(d.flags.length) parts.push(d.flags.length+" another box/Mom flag");
  console.log("        "+label+": "+d.n[0]+" projected / "+d.n[1]+" real — "+d.same+" identical"+(parts.length?"; "+parts.join(", "):""));
  const m=VERBOSE?99:(max||0); if(!m) return;
  d.onlyProj.slice(0,m).forEach(t=>note("only projected: "+short(t)));
  d.onlyReal.slice(0,m).forEach(t=>note("only real:      "+short(t)));
  d.day.slice(0,m).forEach(([x,y])=>note("day:  "+short(x)+"  →  real "+y.day.slice(0,3)+" "+y.time));
  d.time.slice(0,m).forEach(([x,y])=>note("time: "+short(x)+"  →  real "+y.time));
}
const lessonOf=(cards,kid,sk)=>P.sortCards(cards.filter(t=>t.who===kid&&t.subjectKey===sk)).map(t=>t.lid||String(t.title||"").replace(/^.*— /,""));
const chainOf=(W,o)=>clone(W.A.fn("wkpjChain")(Object.assign({weeks:9,saved:P.readSavedConfigs(W)},o||{})));
const planWeeks=ch=>{ const m={}; ch.weeks.forEach(k=>{ if(k.kind==="plan") m[k.wn]=k; }); return m; };
const realWeek=(W,wn)=>clone(Object.values(W.db.get("week"+wn+"/tasks")||{}));

(async()=>{
  // ════ 1 · THE CHANGE ═══════════════════════════════════════════════════════════════════════════════════════════════════════
  console.log("1 · the change is where it should be");
  ok("every WKPROJ hunk is in index.html exactly once ("+HUNKS.length+": the block, the door, five hooks' lines)",HUNKS.every(h=>count(SRC,h[1])===1),HUNKS.filter(h=>count(SRC,h[1])!==1).map(h=>h[1].slice(0,80)));
  let BASE=SRC; for(let i=HUNKS.length-1;i>=0;i--){ if(count(BASE,HUNKS[i][1])!==1) throw new Error("hunk "+i+" not found once"); BASE=BASE.split(HUNKS[i][1]).join(HUNKS[i][0]); }
  const ADDED=Buffer.byteLength(SRC,"utf8")-Buffer.byteLength(BASE,"utf8");
  { const BNV=BASE.replace(/\/\/ 🔭 WKVIEW_START[\s\S]*?\/\/ 🔭 WKVIEW_END/,"");   // the Week page's block (WKVIEW) asks the walker by name — guarded by typeof, so without WKPROJ it is simply off
    ok("stripped = the code before: no WKPROJ, no wkpj name left (outside the Week page's WKVIEW block, which asks typeof first); the change is "+ADDED+" bytes",BNV.indexOf("WKPROJ")<0&&!/wkpj/i.test(BNV)&&ADDED>0&&ADDED<24000,ADDED); }
  const BLOCK=SRC.slice(SRC.indexOf("// 🔭 WKPROJ_START"),SRC.indexOf("// 🔭 WKPROJ_END")), CODE=BLOCK.replace(/\/\/[^\n]*/g,"");
  ok("the block writes nothing: no database call, no storage, no timer, no commit, no archive download",
    !/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|transaction|HA_LS|localStorage|sessionStorage|setTimeout|setInterval|\bsv\(|gwCommit|archiveEnsureAll|archLoadFull|obSet|obInc|renderAll/.test(CODE),CODE.match(/db\.ref|\.set\(|HA_LS|gwCommit|archiveEnsureAll/));
  ok("the block never assigns the live week: weekData, checked, claimed, WK, gwResult, gwConfig, gwCursors, currData, slState are only read",!/\b(weekData|checked|claimed|WK|gwResult|gwConfig|gwCursors|currData|slState|archive|DAY_DT)\s*(=[^=]|\.\w+\s*=[^=]|\[[^\]]+\]\s*=[^=])/.test(CODE),CODE.match(/\b(weekData|checked|claimed|WK|gwResult|gwConfig|gwCursors|currData)\s*(=[^=]|\.\w+\s*=[^=])/));
  ok("every hook line is skipped unless a pretend build is running (typeof-guarded, so a test that slices the function still runs it)",
    HUNKS.slice(1).every(h=>{ const add=h[1].split("\n").filter(l=>h[0].indexOf(l)<0); return add.length>=1&&add.every(l=>/WKPROJ/.test(l)||/pj&&pj\./.test(l)); })&&count(SRC,'typeof _wkpj!=="undefined"&&_wkpj')===4&&count(SRC,"_wkpj!==config.pretend")===1);
  const BASE_PATH=path.join(os.tmpdir(),"wkproj_base_"+process.pid+".html"); fs.writeFileSync(BASE_PATH,BASE);
  process.on("exit",()=>{ try{ fs.unlinkSync(BASE_PATH); }catch(e){} });

  // ════ the world, up to "today" ═════════════════════════════════════════════════════════════════════════════════════════════
  async function toToday(o){
    const W=await P.makeWorld(Object.assign({indexPath:INDEX},o||{}));
    await W.playWeek("2026-11-09");                                             // week 1, everything done on its day
    await W.rollDay("2026-11-15");                                              // Sunday 00:00 — week 2 builds itself
    await W.rollDay("2026-11-16"); await W.playDay("2026-11-16"); await W.sweepAt("2026-11-16");
    await W.rollDay("2026-11-17"); await W.playDay("2026-11-17"); await W.sweepAt("2026-11-17");
    await W.rollDay("2026-11-18"); await W.playDay("2026-11-18",null,10*60+30); W.clock.now=P.hm(TODAY,10,30); await W.flush(1000);
    return W;
  }
  // the builder with NOTHING pretended (the plain generateWeek every existing path calls), for week N itself and the eight ahead
  const plainBuilds=W=>{ const saved=P.readSavedConfigs(W); return [N].concat(WEEKS).map(wn=>{ const g=W.A.fn("generateWeek")(W.A.fn("gwEffectiveConfig")(wn,saved[wn]||null)); return clone({wn,error:g.error||null,result:g.result||null,dropped:g.dropped||null,cursors:g.cursors||null,skips:g.calendarSkips||null,carry:g.carryOverCount||0}); }); };
  // the same sandbox lives the weeks: each builds itself on its Sunday; snap(wn) is called right after the build
  async function liveWeeks(W,mondays,snap,playLast){ let mon=P.MONDAYS[N-1]; await W.playWeek(mon,null,{from:TODAY,noRoll:true});
    for(let i=0;i<mondays.length;i++){ const m=mondays[i], sun=P.addDays(m,-1); let d=P.addDays(mon,6);
      while(d<sun){ await W.rollDay(d); if(snap) await snap("day",d); d=P.addDays(d,1); }
      const mark=W.db.log.length, dm=W.db.debug.length; await W.rollDay(sun);
      if(snap) await snap("built",m,{writes:W.db.log.slice(mark),debug:W.db.debug.slice(dm)});
      if(i<mondays.length-1||playLast){ await W.playWeek(m); if(snap) await snap("played",m); } mon=m; } }

  console.log("\n2 · THE CHAIN — a normal Wednesday (2026-11-18 10:30 AM, week "+N+" on the board), the next nine calendar weeks asked for");
  const W=await toToday(); const A=W.A;
  ok("the whole app booted on the made-up family (kid_a … kid_d); week "+N+" is on the board, built by the app itself",
    W.wk()==="week"+N&&A.get("WK")==="week"+N&&W.board().length>90&&!W.sched.errors.length&&JSON.stringify(A.get("ROSTER"))==='["kid_a","kid_b","kid_c","kid_d"]'&&W.board().every(t=>/^kid_[a-d]$/.test(t.who)),{wk:W.wk(),n:W.board().length,errs:W.sched.errors.slice(0,2)});
  const PLAIN_W=plainBuilds(W);                                                 // (also the stripped-copy comparison of section 6)
  { // KNOWN DIFFERENCE — why a pretend mode is needed at all: the builder serves "the list minus what is DONE", so asked for a
    // later week with nothing pretended it starts every week at the lesson on the board's first open card.
    const first=PLAIN_W.slice(1).map(x=>lessonOf(x.result.tasks,"kid_a","math")[0]);
    ok("KNOWN DIFFERENCE (no pretend): plain generateWeek starts every future week at the SAME lesson (kid_a Math "+first[0]+" on all eight Mondays)",new Set(first).size===1&&PLAIN_W.every(x=>!x.error),first); }
  const live0=P.liveState(W), vars0=P.allVars(W,INDEX);
  const watch=P.watch(W); const t1=rms();
  const CH=chainOf(W); const chainMs=rms()-t1;
  const CH_NOSAVED=clone(A.fn("wkpjChain")({weeks:2}));
  const wr=watch.stop(); const live1=P.liveState(W), vars1=P.allVars(W,INDEX);
  const X=planWeeks(CH);
  console.log("        "+CH.weeks.map(k=>k.monday.slice(5)+" "+(k.kind==="plan"?"wk"+k.wn+" "+k.cards.length:k.kind)).join(" · ")+"   ("+chainMs.toFixed(0)+" ms)");
  ok("ready; nine calendar weeks from the Monday after the board's: plan weeks "+FIRST+"–"+LAST+" and, in its place, the week with no plan week",
    CH.ready===true&&CH.today===TODAY&&CH.boardWn===N&&CH.boardMonday===P.MONDAYS[N-1]&&CH.weeks.length===9&&CH.weeks.map(k=>k.kind).join()==="plan,plan,plan,plan,break,plan,plan,plan,plan"&&CH.weeks.every((k,i)=>k.monday===P.addDays(P.MONDAYS[N],7*i))&&WEEKS.every(wn=>X[wn]&&X[wn].monday===P.MONDAYS[wn-1]),CH.weeks.map(k=>k.monday+" "+k.kind));
  ok("the break is a step of its own, with her calendar's words: '"+CH.weeks[4].name+"', "+CH.weeks[4].start+" → "+CH.weeks[4].end+", and no cards",CH.weeks[4].monday===P.BREAK_MONDAY&&CH.weeks[4].name==="Winter break"&&CH.weeks[4].start===P.BREAK_MONDAY&&CH.weeks[4].end===P.addDays(P.BREAK_MONDAY,4)&&CH.weeks[4].cards===undefined);
  ok("every week carries its ISO Monday and ISO days — no year-less date words anywhere in the answer (week 8 = 2027-01-04 … 2027-01-08)",
    WEEKS.every(wn=>Object.keys(X[wn].days).every(dn=>/^\d{4}-\d\d-\d\d$/.test(X[wn].days[dn])&&P.dnOf(X[wn].days[dn])===dn))&&X[8].days.monday==="2027-01-04"&&X[8].days.friday==="2027-01-08"&&!/"(January|February|November|December) \d/.test(JSON.stringify(CH.weeks.map(k=>[k.days,k.monday]))),X[8].days);
  ok("a projected card has NO id and says pretend:true (nothing can key on it or check it off)",WEEKS.every(wn=>X[wn].cards.length>80&&X[wn].cards.every(t=>t.id===undefined&&t.pretend===true)));
  { const at=(wn,f)=>X[wn].cards.filter(f), mins=t=>[P.toMin(t.time),P.toMin(t.time)+(+t.dur||20)], les=(wn,k,s)=>lessonOf(X[wn].cards,k,s);
    const m=WEEKS.map(wn=>les(wn,"kid_a","math")[0]);
    ok("the lessons run on week after week (kid_a Math opens with "+m.join(" ")+") — and the no-plan subject too (Copywork "+WEEKS.map(wn=>les(wn,"kid_c","copywork").map(x=>x.replace("Copywork ","")).join("+")).join(" | ")+")",
      m.every((l,i)=>i===0||l>m[i-1])&&new Set(WEEKS.map(wn=>les(wn,"kid_c","copywork").join())).size===WEEKS.length,m);
    ok("holiday (Thu 11/26): week "+FIRST+" has no Thursday, and the builder names the day and the kids",!at(3,t=>t.day==="thursday").length&&!X[3].days.thursday&&X[3].skips.length===1&&X[3].skips[0].date==="2026-11-26"&&X[3].skips[0].kids.length===4,X[3].skips);
    ok("kid day off (kid_b Tue 12/01): no school card for that kid that day; held calendar event (family, Wed 12/02 9:15–9:45): no card of any kid inside it",
      !at(4,t=>t.who==="kid_b"&&t.day==="tuesday").length&&at(4,t=>t.who==="kid_a"&&t.day==="tuesday").length>3&&!at(4,t=>t.day==="wednesday"&&mins(t)[0]<585&&mins(t)[1]>555).length);
    ok("saved week settings (weekConfig/4, handed in as `saved`: sitter Tue 10–1, kid_c with her): kid_c's Tuesday is before she comes and after 1:00 PM, nothing while she is here (SITLATE); the week says settings:'known'",at(4,t=>t.who==="kid_c"&&t.day==="tuesday").length>3&&at(4,t=>t.who==="kid_c"&&t.day==="tuesday").every(t=>mins(t)[1]<=600||mins(t)[0]>=780)&&at(4,t=>t.who==="kid_c"&&t.day==="tuesday").some(t=>mins(t)[0]>=780)&&X[4].settings==="known"&&/Mom Required from 1:00 PM/.test(JSON.stringify(X[4].constraints)));
    { // WHAT THE SCREEN MUST DO — weekConfig/<wn> is in memory only for the board's week; without `saved` the walker cannot know a future week's sitter / Saturday / late start
      const k=CH_NOSAVED.weeks[1];
      ok("KNOWN DIFFERENCE (no `saved` handed in): week 4 is built from the defaults — kid_c's Tuesday starts 9:00 AM, no sitter — and SAYS so (settings:'unknown')",
        k.wn===4&&k.settings==="unknown"&&Math.min.apply(null,k.cards.filter(t=>t.who==="kid_c"&&t.day==="tuesday").map(t=>P.toMin(t.time)))===540&&!/Mom Required/.test(JSON.stringify(k.constraints)),{s:k.settings}); }
    ok("fixed-time class Wednesday 10:00 AM in all eight weeks; timed co-op (kid_b Thursdays): starts 1:00 PM, no Mom-required lesson; the drill/match rhythm laid",
      WEEKS.every(wn=>{ const c=at(wn,t=>t.subjectKey==="german_class"); return c.length===1&&c[0].day==="wednesday"&&c[0].time==="10:00 AM"; })&&[4,5,6,8].every(wn=>{ const c=at(wn,t=>t.who==="kid_b"&&t.day==="thursday"&&!t.famBlock); return c.length>2&&c.every(t=>P.toMin(t.time)>=780&&t.mom!=="required"); })
      &&at(4,t=>t.subjectKey==="retrieval").map(t=>t.day.slice(0,3)+":"+t.retrieval).sort().join()==="fri:drill,mon:drill,tue:match,wed:drill");
    // FAMILY TIME and a UNIT — family-block cards are made inside the day builder (gwBuildDayTasks → famDayCards) from config/rules/familyBlocks, by date
    const fam=wn=>at(wn,t=>t.famBlock==="fb1"), unit=wn=>at(wn,t=>t.famItem==="u1");
    ok("FAMILY TIME (Mon + Wed 1:00 PM, everyone): a 'Read aloud' card per kid on both days of a full week ("+at(6,t=>t.famItem==="aloud").length+" in week 6), none on the day a kid is off",
      at(6,t=>t.famItem==="aloud").length===8&&at(6,t=>t.famItem==="aloud").every(t=>t.time==="1:00 PM"&&(t.day==="monday"||t.day==="wednesday")&&!t.subjectKey)&&fam(4).length>0,{n:at(6,t=>t.famItem==="aloud").length});
    ok("a UNIT (a family-block item with a track: once a week from 12/07): no unit card before its start (weeks 3, 4: "+unit(3).length+", "+unit(4).length+"), then one a week per kid, right after the read-aloud ("+[5,6,8].map(wn=>unit(wn).length).join(", ")+")",
      !unit(3).length&&!unit(4).length&&[5,6,8,9,10].every(wn=>unit(wn).length===4&&unit(wn).every(t=>t.day==="monday"&&t.time==="1:20 PM")),{u:WEEKS.map(wn=>unit(wn).length)});
    // SATURDAY SCHOOL — a grid row dated Saturday turns Saturday on for that week (gwSatPlanned → config.saturday)
    ok("SATURDAY SCHOOL (planned for plan week 9): the week has its Saturday ("+X[9].days.saturday+") with the two Saturday subjects' cards; no other full week has one",
      X[9].days.saturday==="2027-01-16"&&at(9,t=>t.day==="saturday").map(t=>t.who+" "+t.subjectKey).sort().join()==="kid_a piano,kid_b baking"&&[3,4,6,7,8,10].every(wn=>!X[wn].days.saturday),at(9,t=>t.day==="saturday").map(short));
    // BY HAND — scheduleOverrides: an added day rides on top of the subject's pattern; a removed day sends its lesson on
    const hist=wn=>at(wn,t=>t.who==="kid_a"&&t.subjectKey==="history").map(t=>t.day.slice(0,3)).join(), spell=wn=>at(wn,t=>t.who==="kid_b"&&t.subjectKey==="spelling").map(t=>t.day.slice(0,3)).join();
    ok("a hand-ADDED day (kid_a History, Wed 2027-01-06): three sittings that week ("+hist(8)+"), two in the others ("+hist(9)+"); a REMOVED day (kid_b Spelling off Mon 2027-01-04): "+spell(8)+" that week, "+spell(9)+" the next — its lessons slide, none is skipped",
      hist(8)==="tue,wed,thu"&&hist(9)==="tue,thu"&&spell(8)==="wed,fri"&&spell(9)==="mon,wed,fri"&&les(9,"kid_b","spelling")[0]>les(8,"kid_b","spelling")[1],{h:hist(8),s:spell(8)});
    // A SUBJECT THAT FINISHES — Poetry's last lesson falls in week 8; after it the subject is simply not there
    ok("a subject that FINISHES inside the window (kid_a Poetry): its last lesson "+les(8,"kid_a","poetry").join()+" in week 8, and no Poetry card in weeks 9 and 10",
      les(8,"kid_a","poetry").join()==="L0007"&&!les(9,"kid_a","poetry").length&&!les(10,"kid_a","poetry").length&&les(6,"kid_a","poetry").join()==="L0006");
    // A LANE HAND-OFF — which book is "up" is worked out from what is done (lnUp → lnOpenCount → lidDoneSet), so the pretend-done answer hands off
    const ra=wn=>at(wn,t=>t.subjectKey==="reader_a").map(t=>t.day.slice(0,3)+" "+t.lid).join(), rb=wn=>at(wn,t=>t.subjectKey==="reader_b").map(t=>t.day.slice(0,3)+" "+t.lid+(t.handoff?" (hand-off)":"")).join(", ");
    ok("a LANE hands off inside the window (kid_c): Reader A's last lesson Tue of week 6 ("+ra(6)+"), Reader B's first on the Thursday of that same week, marked handoff ("+rb(6)+"), then B runs on its borrowed rhythm ("+rb(7)+" · "+rb(8)+")",
      ra(6)==="tue L0010"&&rb(6)==="thu L0001 (hand-off)"&&rb(7)==="tue L0002, thu L0003"&&rb(8)==="tue L0004, thu L0005"&&!ra(7)&&!rb(5),{a6:ra(6),b6:rb(6),b7:rb(7)});
    ok("page book (finish-by date): the two weekly re-averages are foreseen in memory (week 7 → "+((X[7].recuts[0]||{}).chunk)+" pages a sitting, week 10 → "+((X[10].recuts[0]||{}).chunk)+")",X[7].recuts.length===1&&X[7].recuts[0].sk==="workbook"&&X[10].recuts.length===1&&WEEKS.filter(wn=>X[wn].recuts.length).join()==="7,10",WEEKS.map(wn=>X[wn].recuts));
    ok("the builder's own words are handed back with the week (week 5: "+JSON.stringify(X[5].notes)+") — not pushed to _debug",X[5].notes.length===1&&/didn't fit the school day/.test(X[5].notes[0])&&[3,4,6].every(wn=>!X[wn].notes.length)); }

  // ════ 3 · ZERO WRITES ══════════════════════════════════════════════════════════════════════════════════════════════════════
  console.log("\n3 · ZERO WRITES — two chains (nine weeks with the saved settings, two without)");
  ok("database writes (set / update / remove / push / transaction): 0 — and _debug pushes: 0",wr.db.length===0&&wr.debug.length===0,{db:wr.db.map(w=>w.op+" "+w.path),debug:wr.debug.map(d=>d.msg)});
  ok("localStorage / sessionStorage writes: 0; timers started: 0",wr.ls.length===0&&wr.timers===0,{ls:wr.ls,t:wr.timers});
  ok("the live week in memory is unchanged: WK, weekData, checked, claimed, the lists, the dates, the curriculum, the calendar, the rules, the archive, the overrides, gwResult / gwConfig / gwCursors, the relay log; ha_active_wk and the whole database tree byte-identical",
    P.diffState(live0,live1).length===0&&JSON.parse(live1.ha_active_wk_db)==="week"+N,P.diffState(live0,live1));
  { const ch=Object.keys(vars0).filter(k=>vars0[k]!==vars1[k]);
    ok("EVERY top-level variable of the app ("+Object.keys(vars0).length+" let / var / const) reads the same before and after — the builder's scratch too (_gwConsumedCards, _gwPjMs, cbBacklogStash); _wkpj is null again; dbg and prNeed are the app's own again",
      ch.length===0&&Object.keys(vars0).length>1500&&vars1._wkpj==="null"&&vars1._gwConsumedCards===vars0._gwConsumedCards&&/console\.log\("\[HA\]",msg\)/.test(String(A.get("dbg")))&&/_efBehind/.test(String(A.get("prNeed"))),ch.slice(0,12)); }

  // ════ 4 · NOT READY ════════════════════════════════════════════════════════════════════════════════════════════════════════
  console.log("\n4 · NOT READY — it answers and does nothing");
  { const probe=(name,val,why)=>{ const old=A.get(name); let calls=0; const lf=A.get("archLoadFull"); A.set("archLoadFull",function(){ calls++; }); A.set(name,val); const w=P.watch(W); let r=null;
      try{ r=clone(A.fn("wkpjChain")({weeks:3})); } finally{ A.set(name,old); A.set("archLoadFull",lf); } const x=w.stop(); return r.ready===false&&r.why===why&&r.weeks.length===0&&calls===0&&!x.db.length&&!x.debug.length; };
    ok("the archive not loaded → {ready:false, why:'archive'} and the archive download is NOT started (archLoadFull never called) — the caller decides",probe("fbArchiveLoaded",false,"archive"));
    ok("Mastery's rhythm not loaded → why:'mastery'; the week's cards or checks not loaded → why:'week'",probe("_haMastReady",false,"mastery")&&probe("fbTasksLoaded",false,"week")&&probe("fbCheckedLoaded",false,"week"));
    ok("ready again afterwards, and the answer is the same chain",JSON.stringify(chainOf(W))===JSON.stringify(CH));
    // a throw inside a pretend build must not leave the app in pretend mode
    let threw=""; const bad={cards:[],done:{},seq:{},days:new Proxy({},{get(){ throw new Error("boom"); }})};
    try{ A.fn("generateWeek")(Object.assign(A.fn("gwEffectiveConfig")(3,null),{pretend:bad})); }catch(e){ threw=String(e.message||e); }
    const v2=P.allVars(W,INDEX);
    ok("a pretend build that THROWS leaves nothing behind: _wkpj null, dbg / prNeed / the scratch back, every variable as before",threw==="boom"&&Object.keys(vars0).every(k=>vars0[k]===v2[k])&&/console\.log\("\[HA\]",msg\)/.test(String(A.get("dbg"))),{threw,ch:Object.keys(vars0).filter(k=>vars0[k]!==v2[k]).slice(0,6)}); }

  // a second copy of the same Wednesday (sections 7, 9, 10 ask "today" again after the first world has moved on)
  const D=await toToday();
  const CHD=chainOf(D);
  ok("two sandboxes reach the same Wednesday and get the same chain, byte for byte (repeatable)",JSON.stringify(CHD.weeks)===JSON.stringify(CH.weeks));
  const SPEED=[]; for(let i=0;i<5;i++){ const t=rms(); const c=D.A.fn("wkpjChain")({weeks:9,saved:P.readSavedConfigs(D)}); SPEED.push({ms:rms()-t,own:c.ms}); }
  const SPEED1=[]; for(let i=0;i<5;i++){ const t=rms(); D.A.fn("wkpjChain")({weeks:1,saved:P.readSavedConfigs(D)}); SPEED1.push(rms()-t); }
  const LONG=chainOf(D,{weeks:26});
  // a NUMBERED week whose every day is off on the calendar (a vacation over plan week 8, in memory, taken off again)
  let OFFCH=null; { const cal=D.A.get("calendarData"); const had=!!cal.vacations; if(!had) cal.vacations={}; cal.vacations.__probe={name:"Probe week",start:"2027-01-04",end:"2027-01-08"};
    try{ OFFCH=chainOf(D); } finally{ delete cal.vacations.__probe; if(!had) delete cal.vacations; } }

  // SUNDAY CATCH-UP is a day-of thing: it is worked out at display time on that Sunday from the board and last week's archive
  // (sucSet / sucPick, "NOTHING written"); generateWeek lays no Sunday. Switched on in memory for one kid, the chain is unchanged.
  let SUCCH=null; { const r=D.A.get("rulesData"); const had=r.sundayCatchup; r.sundayCatchup={kid_a:true};
    try{ SUCCH={on:D.A.fn("sucAny")(),ch:chainOf(D)}; } finally{ if(had===undefined) delete r.sundayCatchup; else r.sundayCatchup=had; } }
  ok("SUNDAY CATCH-UP on for a kid changes nothing in a projected week: no Sunday day, no Sunday card, the same cards (it is drawn on the day from the board, never built)",
    SUCCH.on===true&&D.A.fn("sucAny")()===false&&SUCCH.ch.weeks.every(k=>k.kind!=="plan"||(!k.days.sunday&&!k.cards.some(t=>t.day==="sunday")))&&JSON.stringify(SUCCH.ch.weeks.map(k=>k.cards))===JSON.stringify(CH.weeks.map(k=>k.cards)));

  // ════ 5 · TRUTH CHECK ══════════════════════════════════════════════════════════════════════════════════════════════════════
  console.log("\n5 · TRUTH CHECK — the first sandbox lives the eight weeks (everything done on its day); each week builds itself for real on its Sunday");
  const REAL={}, END={}, BUILD={}, TREE={}, BREAK={};
  await liveWeeks(W,WEEKS.map(wn=>P.MONDAYS[wn-1]),async(what,m,x)=>{ const wn=P.MONDAYS.indexOf(m)+1;
    if(what==="day"&&m===P.addDays(P.BREAK_MONDAY,2)){ W.clock.now=P.hm(m,10,0); BREAK.wk=W.wk(); BREAK.isThis=A.fn("boardWeekIsThisWeek")(); BREAK.chain=chainOf(W,{weeks:2}); }
    if(what==="built"){ REAL[wn]=realWeek(W,wn); TREE[wn]=JSON.stringify(W.db.tree.root); BUILD[wn]={active:W.wk(),writes:x.writes.map(w=>w.op+" "+w.path),debug:x.debug.length,recut:x.debug.map(d=>String(d.msg)).filter(s=>/re-averaged/.test(s))};
      console.log("      week "+wn+" (N+"+(wn-N)+") built itself "+P.addDays(m,-1)+" — "+REAL[wn].length+" cards, "+x.writes.length+" database writes"+(BUILD[wn].recut.length?" — "+BUILD[wn].recut[0]:"")); }
    if(what==="played") END[wn]=realWeek(W,wn); },true);
  const HAND=wn=>X[wn].cards.filter(t=>t.handoff), SUN=wn=>X[wn].cards.filter(t=>!t.handoff);   // the week as the Sunday build can know it
  const dT={}; WEEKS.forEach(wn=>{ dT[wn]=diffWeeks(SUN(wn),REAL[wn]); sayDiff("week "+wn,dT[wn],6); });
  ok("the sandbox really lived the eight weeks: each built itself on its Sunday and became the active week; nothing thrown",WEEKS.every(wn=>BUILD[wn].active==="week"+wn&&REAL[wn].length>80)&&!W.sched.errors.length,{errs:W.sched.errors.slice(0,2)});
  ok("a REAL build writes (the claim, the cards, ha_active_wk, the archive … "+BUILD[FIRST].writes.length+" writes) — the projection of the same week wrote nothing",WEEKS.every(wn=>BUILD[wn].writes.length>=10&&BUILD[wn].writes.indexOf("set week"+wn+"/tasks")>=0&&BUILD[wn].writes.indexOf("set ha_active_wk")>=0));
  ok("WEEK N+1 — the projection made on Wednesday IS the week the real build made on Sunday: same cards, same day, same lesson text, same time ("+dT[FIRST].same+" of "+REAL[FIRST].length+")",dT[FIRST].clean&&dT[FIRST].same===REAL[FIRST].length,dT[FIRST].n);
  ok("WEEK N+2 — two builds ahead: the same ("+dT[FIRST+1].same+" of "+REAL[FIRST+1].length+")",dT[FIRST+1].clean&&dT[FIRST+1].same===REAL[FIRST+1].length,dT[FIRST+1].n);
  ok("ALL EIGHT WEEKS (N+1 … N+8 — across the break and New Year, with family time, the unit, Saturday school, the added and the removed day, the finishing subject, the lane, the page book's two re-cuts) match the real builds card for card: "+WEEKS.map(wn=>dT[wn].same+"/"+REAL[wn].length).join(" "),
    WEEKS.every(wn=>dT[wn].clean&&dT[wn].same===REAL[wn].length),WEEKS.filter(wn=>!dT[wn].clean));
  ok("the real builds of weeks 7 and 10 re-averaged the page book (a write to curriculum); the chain had foreseen both",WEEKS.filter(wn=>BUILD[wn].recut.length).join()==="7,10");
  { // THE LANE HAND-OFF WEEK — the Sunday build cannot know the hand-off (above: without the hand-off card the week is exact). The real
    // week gets the next book's card when the last Reader A card is checked (lnHandoff → the subject re-lay); the chain shows it, marked.
    const h=HAND(6)[0], r=END[6].find(t=>t.subjectKey==="reader_b"), atBuild=REAL[6].some(t=>t.subjectKey==="reader_b");
    ok("the hand-off card is the only one the Sunday build does not have; by the END of that real week it is on the board — the same lesson on the same day ("+(r&&short(r))+")",
      HAND(6).length===1&&WEEKS.every(wn=>wn===6||!HAND(wn).length)&&!atBuild&&!!r&&r.lid===h.lid&&r.day===h.day&&r.who===h.who&&(+r.dur||20)===(+h.dur||20),{h:h&&short(h),r:r&&short(r)});
    // KNOWN DIFFERENCE — its time of day. The real card is laid by a mid-week re-lay of that one subject (from Tuesday's check-off);
    // the chain takes it from a build of the whole week. Same day, same lesson; the minute differs.
    ok("KNOWN DIFFERENCE: the hand-off card's time within its day — projected "+h.time+", real "+(r&&r.time)+" (a mid-week re-lay of one subject vs a build of the whole week)",!!r&&r.time!==h.time&&P.toMin(r.time)>=540&&P.toMin(h.time)>=540,{p:h.time,r:r&&r.time}); }

  // ════ 6 · NOTHING ELSE MOVED — the same family on the STRIPPED copy ════════════════════════════════════════════════════════
  console.log("\n6 · NOTHING ELSE MOVED — the same Wednesday and four real weeks on a copy of index.html with the block and the hooks stripped");
  { const S0=await toToday({indexPath:BASE_PATH});
    ok("the stripped copy has no pretend door at all (wkpjChain / _wkpj are not defined there)",S0.A.run("typeof wkpjChain")==="undefined"&&S0.A.run("typeof _wkpj")==="undefined");
    const PLAIN_S=plainBuilds(S0);
    ok("generateWeek(cfg) with NO pretend — for the board's own week (a re-deal) and the eight weeks ahead — returns byte-identical output with and without the change ("+PLAIN_W.reduce((n,x)=>n+x.result.tasks.length,0)+" cards, cursors, drops, skips)",
      JSON.stringify(PLAIN_S)===JSON.stringify(PLAIN_W)&&PLAIN_W.length===9&&PLAIN_W.every(x=>x.result&&x.result.tasks.length>80),PLAIN_W.map((x,i)=>JSON.stringify(x)===JSON.stringify(PLAIN_S[i])));
    const TREE_S={}; const four=[3,4,5,6];
    await liveWeeks(S0,four.map(wn=>P.MONDAYS[wn-1]),async(what,m)=>{ if(what==="built") TREE_S[P.MONDAYS.indexOf(m)+1]=JSON.stringify(S0.db.tree.root); });
    ok("four real weeks lived on both — the WHOLE database (every week's cards, checks, history, the archive, the curriculum's done records, the relay log) is byte-identical after each Sunday build: "+four.map(wn=>"week "+wn+" "+(TREE_S[wn]===TREE[wn]?"=":"≠")).join(", ")+" ("+Math.round(TREE[6].length/1024)+" KB)",
      four.every(wn=>TREE_S[wn]&&TREE_S[wn]===TREE[wn])&&!S0.sched.errors.length,four.filter(wn=>TREE_S[wn]!==TREE[wn])); }

  // ════ 7 · LIFE HAPPENED · AFTER SCHOOL · A SUNDAY BEFORE THE BUILD ═════════════════════════════════════════════════════════
  console.log("\n7 · the same Wednesday again: after school, then life happens, then the Sunday before the build");
  { // AFTER SCHOOL — the rest of Wednesday is done; at 6:00 PM the chain is asked again
    await D.playDay(TODAY); D.clock.now=P.hm(TODAY,18,0); await D.flush(1000);
    const ev=chainOf(D);
    ok("AFTER SCHOOL (Wed 6:00 PM, the day's cards done): the chain is the 10:30 AM chain, card for card",JSON.stringify(ev.weeks)===JSON.stringify(CH.weeks)&&ev.today===TODAY);
    // LIFE — two lessons of week N are never done (one plan-backed, one with no plan)
    const friMath=D.board().find(t=>t.who==="kid_a"&&t.subjectKey==="math"&&t.day==="friday"), thuCopy=D.board().find(t=>t.who==="kid_c"&&t.subjectKey==="copywork"&&t.day==="thursday");
    const leave=t=>(t.who==="kid_a"&&t.subjectKey==="math"&&t.lid===friMath.lid)||(t.who==="kid_c"&&t.subjectKey==="copywork"&&String(t.title||"")===String(thuCopy.title||""));
    await D.playWeek(P.MONDAYS[N-1],leave,{from:P.addDays(TODAY,1)});
    const openD=D.board().filter(t=>!D.checked()[t.id]&&!String(t.id).endsWith("_c"));
    // A SUNDAY BEFORE THE BUILD — the clock passes midnight, nothing has rolled yet: the board is still week N, all of it in the past
    const sun=P.addDays(P.MONDAYS[N],-1); D.clock.now=P.hm(sun,0,0,10);
    const w=P.watch(D); const su=chainOf(D,{weeks:2}); const sw=w.stop();
    await D.rollDay(sun);
    const realD=realWeek(D,FIRST), dS=diffWeeks(su.weeks[0].cards,realD), dL=diffWeeks(X[FIRST].cards,realD);
    console.log("        left undone at the close of week "+N+": "+openD.map(short).join(" · "));
    sayDiff("Sunday's chain vs the build minutes later",dS,8); sayDiff("Wednesday's as-planned chain vs the real week after life",dL,8);
    const mP=lessonOf(X[FIRST].cards,"kid_a","math"), mS=lessonOf(su.weeks[0].cards,"kid_a","math"), mR=lessonOf(realD,"kid_a","math"), twins=realD.filter(t=>String(t.id).endsWith("_c"));
    ok("ON A SUNDAY BEFORE THE BUILD the chain starts with the week that is about to build (plan week "+FIRST+", Monday "+su.weeks[0].monday+") and writes nothing",su.ready&&su.today===sun&&su.boardWn===N&&su.weeks[0].kind==="plan"&&su.weeks[0].wn===FIRST&&su.weeks[0].monday===P.MONDAYS[N]&&!sw.db.length&&!sw.debug.length&&openD.length===2,{w:su.weeks[0].wn,open:openD.length});
    // a card left open on a day ALREADY PAST is not pretended done — it is really behind, and the build serves it first
    ok("…and it already shows what the build is about to do with the undone plan lesson: kid_a Math opens with the lesson left undone ("+mS.join(" ")+" = the real "+mR.join(" ")+"), not the as-planned "+mP[0],
      mS.join()===mR.join()&&mR[0]===friMath.lid&&mP[0]>mR[0],{mS,mR,mP});
    // KNOWN DIFFERENCE — a no-plan lesson left undone is carried by the COMMIT (a "_c" twin on Monday, made in gwCommit), which a projection never runs
    const rest=dS.onlyProj.concat(dS.onlyReal,dS.day.map(p=>p[0]),dS.time.map(p=>p[0]));
    ok("KNOWN DIFFERENCE (Sunday's chain vs that build): "+dS.same+" of "+dS.n[1]+" identical; the ONE card that differs is the carried twin the COMMIT adds for the undone no-plan lesson ("+twins.map(short).join("; ")+")",
      twins.length===1&&twins[0].subjectKey==="copywork"&&dS.onlyReal.length===1&&String(dS.onlyReal[0].id).endsWith("_c")&&!dS.onlyProj.length&&!dS.day.length&&!dS.time.length&&dS.same===dS.n[0]&&rest.length===1,{same:dS.same,n:dS.n,time:dS.time.map(([x,y])=>short(x)+"→"+y.time)});
    // EXPECTED DRIFT — Wednesday's chain is "as planned"; the real week starts from what was really done
    const touched=dL.onlyProj.concat(dL.onlyReal,dL.day.map(p=>p[0]));
    ok("EXPECTED DRIFT (Wednesday's as-planned chain vs the real week after life): "+dL.same+" of "+dL.n[0]+" identical; the plan-backed subject runs ONE LESSON BEHIND all week (real "+mR.join(" ")+" · planned "+mP.join(" ")+"), the no-plan lesson is there twice (carried + served again); no other subject's lesson moved",
      !dL.clean&&dL.same>=dL.n[0]-12&&mR.slice(1).join()===mP.slice(0,-1).join()&&touched.every(t=>(t.who==="kid_a"&&t.subjectKey==="math")||(t.who==="kid_c"&&t.subjectKey==="copywork"))&&lessonOf(realD,"kid_c","copywork").filter((x,i,a)=>x===a[0]).length===2,{same:dL.same,n:dL.n}); }

  // ════ 8 · OVERFLOW — a day that does not fit ═══════════════════════════════════════════════════════════════════════════════
  console.log("\n8 · OVERFLOW — the short Friday 2026-12-11 (school ends 9:40 AM)");
  { const sat=c=>P.sortCards(c.filter(t=>t.day==="saturday")).map(short);
    ok("default rules (Saturday overflow on): its "+sat(REAL[5]).length+" lessons land on a Saturday the builder adds to the SAME week (2026-12-12; projection = real); its dailies are dropped for the day and the chain says which ("+X[5].dropped.map(d=>d.kid+" "+d.key).join(", ")+")",
      sat(X[5].cards).length>=3&&JSON.stringify(sat(X[5].cards))===JSON.stringify(sat(REAL[5]))&&X[5].rolled===0&&X[5].days.saturday==="2026-12-12"&&X[5].dropped.length>0&&X[5].dropped.every(x=>/CUTOFF/.test(x.reason)),{sat:sat(X[5].cards)}); }
  { const C=await toToday({saturdayOverflow:false}); const cc=planWeeks(chainOf(C,{weeks:4})); const REALC={};
    await liveWeeks(C,[3,4,5,6].map(wn=>P.MONDAYS[wn-1]),async(what,m)=>{ if(what==="built"){ const wn=P.MONDAYS.indexOf(m)+1; REALC[wn]=realWeek(C,wn); } });
    const les=(c,dn)=>P.sortCards(c.filter(t=>t.lid&&(!dn||t.day===dn))).map(t=>t.who+" "+t.subjectKey+" "+t.lid);
    const fri=les(X[5].cards,"friday").concat(les(X[5].cards,"saturday")), rolledOut=fri.filter(x=>les(cc[5].cards).indexOf(x)<0);
    console.log("        Saturday overflow OFF: "+cc[5].rolled+" lessons roll to next week — "+rolledOut.join(" · "));
    const d5=diffWeeks(cc[5].cards.filter(t=>!t.handoff),REALC[5]), d6=diffWeeks(cc[6].cards.filter(t=>!t.handoff),REALC[6]);
    ok("Saturday overflow off: no Saturday is laid and the chain says "+cc[5].rolled+" lessons rolled — they are on NO card of week N+3 (projection = real, "+d5.same+" of "+REALC[5].length+")",
      cc[5].rolled===rolledOut.length&&rolledOut.length>=3&&!cc[5].days.saturday&&d5.clean&&rolledOut.every(x=>les(REALC[5]).indexOf(x)<0),{rolled:cc[5].rolled,rolledOut,d5:[d5.same,d5.n]});
    ok("ACROSS THE WEEK BOUNDARY: the real week N+4 serves those lessons first, each on its subject's first day — and so does the chain (every lesson card on the same day with the same lesson)",
      rolledOut.every(x=>les(REALC[6]).indexOf(x)>=0&&les(cc[6].cards).indexOf(x)>=0)&&!d6.onlyProj.length&&!d6.onlyReal.length&&!d6.day.length&&JSON.stringify(les(cc[6].cards,"monday"))===JSON.stringify(les(REALC[6],"monday")),{d6:[d6.same,d6.n]});
    // KNOWN DIFFERENCE — a rolled lesson leaves its subject BEHIND, and the real builder then puts that subject first in its day
    // (prNeed: "the most-behind lessons"). The projection keeps the plan's order: that rule is the day-of change she left out.
    ok("KNOWN DIFFERENCE: in that week "+d6.time.length+" card times differ ("+d6.time.map(([x,y])=>short(x)+" → real "+y.time).join("; ")+") — the real build puts the subject that fell behind first in its day",
      d6.time.length>0&&d6.time.length<=6&&d6.time.every(([x])=>rolledOut.some(r=>r.indexOf(x.who+" ")===0)),{t:d6.time.map(([x,y])=>short(x)+"→"+y.time)}); }

  // ════ 9 · BREAK, AN ALL-OFF WEEK, THE PLAN'S END ═══════════════════════════════════════════════════════════════════════════
  console.log("\n9 · BREAK · A NUMBERED WEEK WITH EVERY DAY OFF · THE PLAN'S END");
  ok("in the real run the break Wednesday kept week 6 on the board (boardWeekIsThisWeek false); asked THEN, the chain starts with the week today belongs to — the break itself — and week 7 after it; week 7 then built exactly as projected five weeks before",
    BREAK.wk==="week6"&&BREAK.isThis===false&&BREAK.chain.ready&&BREAK.chain.weeks[0].kind==="break"&&BREAK.chain.weeks[0].monday===P.BREAK_MONDAY&&BREAK.chain.weeks[1].kind==="plan"&&BREAK.chain.weeks[1].wn===7&&dT[7].clean
    &&diffWeeks(BREAK.chain.weeks[1].cards,REAL[7]).clean,{wk:BREAK.wk,k:BREAK.chain.weeks.map(k=>k.kind)});
  { const k=OFFCH.weeks.find(x=>x.monday==="2027-01-04"), nx=planWeeks(OFFCH)[9];
    ok("a NUMBERED week with every day off: the chain says so ({kind:'off', wn:8, why:'"+k.why+"'}, with the calendar's words '"+k.name+"') and the next week takes its lessons (kid_a Math opens week 9 with "+lessonOf(nx.cards,"kid_a","math")[0]+", as it opened week 8)",
      k.kind==="off"&&k.wn===8&&/^No curriculum data found for Wk 8$/.test(k.why)&&k.name==="Probe week"&&k.cards===undefined&&lessonOf(nx.cards,"kid_a","math")[0]===lessonOf(X[8].cards,"kid_a","math")[0],k); }
  { const last=LONG.weeks[LONG.weeks.length-1];
    ok("asked for 26 weeks, the walk stops after the plan's last week (end:'plan-end'): "+LONG.weeks.length+" calendar weeks, the last one plan week "+last.wn+" (Monday "+last.monday+")",
      LONG.end==="plan-end"&&LONG.weeks.length===11&&last.kind==="plan"&&last.wn===12&&last.monday===P.MONDAYS[11]&&CH.end==="limit"&&LONG.weeks.filter(k=>k.kind==="plan").length===10,{end:LONG.end,n:LONG.weeks.length}); }

  // ════ 10 · SPEED (this Mac, node; a tablet is slower) ══════════════════════════════════════════════════════════════════════
  console.log("\n10 · SPEED — medians of 5, real milliseconds");
  const med=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
  console.log("        nine calendar weeks (eight plan weeks + the break): "+med(SPEED.map(x=>x.ms)).toFixed(0)+" ms · the first week alone: "+med(SPEED1).toFixed(0)+" ms (it pays for the one plan projection)");
  note("the walker's own `ms` reads "+med(SPEED.map(x=>x.own))+" in the sandbox (it uses Date.now(), the virtual clock) — on a device it is the real figure");
  ok("the whole chain comes back in well under a second here",med(SPEED.map(x=>x.ms))<3000,SPEED.map(x=>Math.round(x.ms)));

  console.log("\n"+pass+" passed, "+fail+" failed · "+(Date.now()-T0)+" ms");
  process.exit(fail?1:0);
})().catch(e=>{ console.log("HARNESS ERROR",e&&e.stack||e); process.exit(2); });

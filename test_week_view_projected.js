/*
 * 🔭 WKVIEW — Mom's Day ▸ 🗓 Schedule ▸ Week shows the weeks AHEAD, to the end of the plan (her "Yes, start it" 2026-12-01 to
 * "the Week view showing the projected weeks"; "i could see some families wanting to print the whole year of notebooks" → the
 * walk reaches the END OF THE PLAN, not 8 weeks). Hub defaults until she says otherwise: only Mom sees it; the label is "Projected".
 *
 * The change in index.html: ONE block (🔭 WKVIEW_START … WKVIEW_END), three hook hunks in the old Week page (mpSchWeekHTML,
 * mpSchWkStep, mpSchWkOtherHTML's second argument) and four lines in the 🔭 WKPROJ walker so a chain can carry on from where it
 * stopped (test_fixtures/week_view_changes.json: every hunk, [before, after]).
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up family of
 * test_fixtures/week_projection_world.js with a plan a school year long (40 plan weeks, a break week inside). Checked here:
 *   1 the change is where it says; the block writes nothing
 *   2 › from "This week" walks by CALENDAR week: projected plan weeks under the banner, the break by its own words, the
 *     plan's end; a future week whose cards exist is drawn real; the day list; no control inside a projected week
 *   3 the chain lives in memory only and is rebuilt after a check-off, a calendar edit, a curriculum edit and a new day —
 *     NOT by a plain repaint; far ahead it is worked out off the tap ("Working out the weeks ahead…")
 *   4 not ready (the archive, the practice plan) → a calm line; saved week settings (weekConfig) are in the projection
 *   5 ZERO WRITES; weekData / checked / WK / ha_active_wk untouched; only the page's own variables change
 *   6 nothing else moved: this week, a past week, Mom's lens closed, Dad's link and Dad's calendar are byte-identical to a
 *     copy of index.html with the change stripped
 *   7 speed for a whole plan year
 *   run: node test_week_view_projected.js     (~25 s)
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const P=require(path.join(__dirname,"test_fixtures","week_projection_world.js"));
const HUNKS=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","week_view_changes.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");
const T0=Date.now();
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,1200)+")":"")); } }
const note=s=>console.log("        · "+s);
const rms=()=>Number(process.hrtime.bigint())/1e6;
const clone=v=>JSON.parse(JSON.stringify(v));
const count=(s,x)=>s.split(x).length-1;
const text=h=>String(h).replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
const cardsIn=h=>count(h,"border-left:4px solid");
const TODAY="2026-11-18", PLAN=40, MON=P.mondaysFor(PLAN);
const due=W=>{ const t=W.sched.next(); return !!(t&&t.at<=W.clock.now); };   // a timer waiting to run now
const BANNER="Projected — if every lesson is done on its day. It will change.";

(async()=>{
  // ════ 1 · THE CHANGE ═══════════════════════════════════════════════════════════════════════════════════════════════════════
  console.log("1 · the change is where it should be");
  ok("every WKVIEW hunk is in index.html exactly once ("+HUNKS.length+": the block, three hooks in the old Week page, four lines in the walker)",HUNKS.every(h=>count(SRC,h[1])===1),HUNKS.filter(h=>count(SRC,h[1])!==1).map(h=>h[1].slice(0,70)));
  let BASE=SRC; for(let i=HUNKS.length-1;i>=0;i--){ if(count(BASE,HUNKS[i][1])!==1) throw new Error("hunk "+i+" not found once"); BASE=BASE.split(HUNKS[i][1]).join(HUNKS[i][0]); }
  const ADDED=Buffer.byteLength(SRC,"utf8")-Buffer.byteLength(BASE,"utf8");
  ok("stripped = the code before: no WKVIEW, no wkv name left; the change is "+ADDED+" bytes",BASE.indexOf("WKVIEW")<0&&!/wkv[A-Z]/.test(BASE)&&ADDED>0&&ADDED<14000,ADDED);
  const CODE=SRC.slice(SRC.indexOf("// 🔭 WKVIEW_START"),SRC.indexOf("// 🔭 WKVIEW_END")).replace(/\/\/[^\n]*/g,"");
  ok("the block writes nothing: its only database call is ONE once() read of weekConfig; no set / update / remove / push / transaction, no storage, no commit",
    count(CODE,"db.ref(")===1&&/db\.ref\("weekConfig"\)\.once\("value"/.test(CODE)&&!/\.set\(|\.update\(|\.remove\(|\.push\(\{|transaction|HA_LS|localStorage|sessionStorage|\bsv\(|gwCommit|obSet|obInc|\.on\(/.test(CODE),CODE.match(/\.set\(|\.update\(|HA_LS|gwCommit|\.on\(/));
  ok("the block never assigns the live week (weekData, checked, claimed, WK, currData, gwResult, gwConfig are only read)",!/\b(weekData|checked|claimed|WK|gwResult|gwConfig|gwCursors|currData|slState|archive|DAY_DT|calendarData|rulesData)\s*(=[^=]|\.\w+\s*=[^=]|\[[^\]]+\]\s*=[^=])/.test(CODE));
  ok("Mom's lens only, by one gate: Mom mode on, not Dad's link, not a household (wkvOn) — asked before every step and every paint",
    /function wkvOn\(\)\{ try\{ return typeof wkpjChain==="function"&&typeof _bwlBreak==="function"&&momHere\(\)&&!\(typeof _kioskD==="function"&&_kioskD\(\)\)&&!\(typeof HA_HOUSEHOLD!=="undefined"&&HA_HOUSEHOLD\); \}/.test(SRC)&&/function wkvStep\(n\)\{\n  if\(!wkvOn\(\)\) return false;/.test(SRC)&&/if\(!wkvOn\(\)\|\|mpSchWkLast\)\{ wkvFwd=0; return null; \}/.test(SRC));
  const BASE_PATH=path.join(os.tmpdir(),"wkview_base_"+process.pid+".html"); fs.writeFileSync(BASE_PATH,BASE);
  process.on("exit",()=>{ try{ fs.unlinkSync(BASE_PATH); }catch(e){} });

  // ════ the world: a normal Wednesday, Mom's Day ▸ Schedule ▸ Week ══════════════════════════════════════════════════════════
  async function toToday(indexPath){
    const W=await P.makeWorld({indexPath,planWeeks:PLAN});
    await W.playWeek("2026-11-09"); await W.rollDay("2026-11-15");
    await W.rollDay("2026-11-16"); await W.playDay("2026-11-16"); await W.sweepAt("2026-11-16");
    await W.rollDay("2026-11-17"); await W.playDay("2026-11-17"); await W.sweepAt("2026-11-17");
    await W.rollDay("2026-11-18"); await W.playDay("2026-11-18",null,10*60+30); W.clock.now=P.hm(TODAY,10,30); await W.flush(1000);
    W.A.run('tab="moms-plan"; mpSubView="cal"; mpSchMode="week"; mpSchWho="all";');
    W.html=who=>W.A.fn("mpSchWeekHTML")(who||"all");
    // the page's own repaint, as the app does it after a read or a step: draw the Week page again (the sandbox has no real DOM, so the
    // page function is called directly and its HTML kept) — this is what lets a paint → read → paint loop show itself here
    W.paints=0; W.last=""; W.A.set("_mpSchRender",function(){ W.paints++; try{ W.last=W.A.fn("mpSchWeekHTML")(W.A.get("mpSchWho")); }catch(e){ W.last="THREW "+e; } });
    W.step=async(n,settle)=>{ W.A.fn("mpSchWkStep")(n); const first=W.html(); if(settle!==false){ W.settled=(await W.pump(300))<300; } return first; };
    // run at most `max` due timers (the old page re-reads an unbuilt week for ever — see section 6)
    W.pump=async max=>{ let n=0; while(n<max){ const t=W.sched.next(); if(!t||t.at>W.clock.now) break; W.sched.timers.delete(t.id); try{ t.fn(); }catch(e){} await W.sched.drain(); n++; } return n; };
    return W;
  }
  console.log("\n2 · › from This week walks by CALENDAR week (a plan "+PLAN+" weeks long; Wed 2026-11-18, week 2 on the board)");
  const W=await toToday(INDEX), A=W.A;
  ok("the app booted on the made-up family, Mom's lens open, the Week page on week 2",W.wk()==="week2"&&A.fn("momHere")()===true&&A.fn("wkvOn")()===true&&/This week/.test(text(W.html()))&&!W.sched.errors.length,{errs:W.sched.errors.slice(0,2)});
  const THIS={mom:W.html("mom"),all:W.html("all"),kid_a:W.html("kid_a"),kid_c:W.html("kid_c")};
  const live0=P.liveState(W), vars0=P.allVars(W,INDEX);
  const watch=P.watch(W);
  const CH=clone(A.fn("wkpjChain")({weeks:6,saved:P.readSavedConfigs(W)})), X={}; CH.weeks.forEach(k=>{ if(k.kind==="plan") X[k.wn]=k; });

  // ── next week: projected ──
  const first1=await W.step(1); const h1=W.html();
  ok("› → 'Next week' — first 'Loading Week 3…' (is it built already? the old page's own read), then the PROJECTED week: 'Week 3 · Nov 23–27 · Projected' and the banner, word for word",
    /Loading Week 3/.test(text(first1))&&/^‹ Next week Week 3 · Nov 23–27 · Projected ↩ back to this week ›/.test(text(h1))&&count(h1,BANNER)===1&&count(h1,'data-wkv="projected"')===1&&A.get("wkvFwd")===1,text(h1).slice(0,140));
  { const shown=d=>X[3].cards.filter(t=>t.day===d&&!/lunch/i.test(t.title||"")).length;
    ok("it draws exactly the walker's week: "+cardsIn(h1)+" cards (wkpjChain's "+X[3].cards.length+"), no Thursday column's cards (the holiday), the days dated from ISO ('Mon Nov 23')",
      cardsIn(h1)===X[3].cards.length&&shown("thursday")===0&&/Mon Nov 23/.test(text(h1))&&/Fri Nov 27/.test(text(h1))&&/Math 11/.test(h1),{html:cardsIn(h1),chain:X[3].cards.length}); }
  { // NO CONTROL inside a projected week: the only things to tap are ‹ ›, "back to this week" and a day (→ the read-only day list)
    const handlers=Array.from(new Set((h1.match(/on[a-z]+="[^"(]+\(/g)||[]).map(s=>s.replace(/^on[a-z]+="/,"")))).sort();
    ok("NOTHING to check off, claim, move or edit in a projected week: the only handlers are "+handlers.join(" ")+" — no checkbox, no input, no drag, no card id",
      handlers.join()==="mpSchWkDaySet(,wkvBack(,wkvStep("&&!/<input|<select|<textarea|type="checkbox"|draggable|contenteditable|ondrag|ondrop|tapTask|finalizeDone|dadTap|momCheck|claim|undefined|\bid="/i.test(h1),handlers);
    A.fn("mpSchWkDaySet")("tuesday"); const hd=W.html("kid_c");
    const hh=Array.from(new Set((hd.match(/on[a-z]+="[^"(]+\(/g)||[]).map(s=>s.replace(/^on[a-z]+="/,"")))).sort();
    ok("tap a day → the same read-only day list other weeks get ('‹ Week 3', 'Tuesday Nov 24', that kid's cards in time order), still under the banner, still nothing to tap but the way back",
      /‹ Week 3/.test(text(hd))&&/Tuesday Nov 24/.test(text(hd))&&count(hd,BANNER)===1&&cardsIn(hd)===X[3].cards.filter(t=>t.day==="tuesday"&&t.who==="kid_c").length&&cardsIn(hd)>3&&!/not done|✓ done/.test(hd)
      &&hh.join()==="mpSchWkDaySet(,wkvBack(,wkvStep("&&!/<input|type="checkbox"|draggable|tapTask|finalizeDone|undefined/i.test(hd),{hh,n:cardsIn(hd)});
    A.fn("mpSchWkDaySet")(null); }
  // ── saved week settings ──
  await W.step(1); { A.fn("mpSchWkDaySet")("tuesday"); const hd=text(W.html("kid_c")); A.fn("mpSchWkDaySet")(null);
    ok("SAVED WEEK SETTINGS: weekConfig is read once (once()) on the way in, so week 4's sitter Tuesday is in its projection — kid_c's Tuesday has nothing from 10:00 to 1:00, while she is with the sitter (SITLATE)",
      /In 2 weeks Week 4 · Nov 30 – Dec 4 · Projected/.test(text(W.html()))&&/Tuesday Dec 1/.test(hd)&&/ 1:\d\d PM /.test(hd)&&!/ 1[0-2]:\d\d [AP]M /.test(hd.replace(/^.*?Tuesday Dec 1/,""))&&JSON.stringify(A.get("wkvSavedCfg"))===JSON.stringify(P.readSavedConfigs(W)),hd.slice(0,200)); }
  // ── on to the break ──
  await W.step(1); await W.step(1); const h4=W.html();
  const first5=await W.step(1); const h5=W.html();
  ok("the BREAK is a step of its own (today's ‹ › jumps over it): 'In 5 weeks · Dec 21–25' — 'No school — Winter break, Dec 21–25', no banner, no cards, nothing to wait for",
    /^‹ In 5 weeks Dec 21–25 ↩ back to this week › No school — Winter break, Dec 21–25$/.test(text(h5))&&first5===h5&&!cardsIn(h5)&&count(h5,BANNER)===0&&A.get("mpSchWkOff")===0&&/In 4 weeks Week 6 · Dec 14–18 · Projected/.test(text(h4)),text(h5));
  { const cal=A.get("calendarData"), v=cal.vacations; cal.vacations={}; const hb=text(W.html()); cal.vacations=v;
    ok("a week with no plan week that her calendar does not name: 'No school week planned'",/› No school week planned$/.test(hb)&&text(W.html())===text(h5),hb); }
  await W.step(1); const h6=W.html();
  ok("…and on the far side, across New Year: 'In 6 weeks · Week 7 · Dec 28 – Jan 1 · Projected' ("+cardsIn(h6)+" cards, the walker's "+X[7].cards.length+")",/In 6 weeks Week 7 · Dec 28 – Jan 1 · Projected/.test(text(h6))&&cardsIn(h6)===X[7].cards.length&&count(h6,BANNER)===1,text(h6).slice(0,90));
  // ── to the END OF THE PLAN ──
  const tw=rms(); let steps=6, seen=[], working=0;
  while(steps<60){ const f=await W.step(1); if(/Working out the weeks ahead/.test(f)) working++; const fw=A.get("wkvFwd"); if(fw===steps) break; steps=fw; seen.push(text(W.html()).slice(0,60)); }
  const walkMs=rms()-tw; const hEnd=W.html(), tEnd=text(hEnd);
  ok("she can arrow to the END OF THE PLAN: "+steps+" calendar weeks ahead (plan week "+PLAN+", "+MON[PLAN-1]+") — every plan week on the way projected, each one more week worked out on the tap (no 'Working out…' flash: "+working+")",
    steps===PLAN-2+1&&new RegExp("In "+steps+" weeks Week "+PLAN+" · Aug 16–20 · Projected · end of the plan").test(tEnd)&&seen.every(s=>/Projected/.test(s))&&working===0&&count(hEnd,BANNER)===1&&cardsIn(hEnd)>80,{steps,tEnd:tEnd.slice(0,110)});
  ok("at the plan's last week › is DISABLED and the label says 'end of the plan'; another › does nothing",
    /<button disabled aria-label="Next week"/.test(hEnd)&&/<button onclick="wkvStep\(-1\)" aria-label="Previous week"/.test(hEnd)&&(await W.step(1),A.get("wkvFwd")===steps)&&W.html()===hEnd);
  const MEM=A.get("wkvMem");
  ok("the chain is in MEMORY only, built lazily: "+MEM.weeks.length+" weeks after the walk (one per calendar week ahead), nothing of it in storage or the database",
    MEM.weeks.length===steps&&MEM.weeks.filter(k=>k.kind==="break").length===1&&MEM.weeks.filter(k=>k.kind==="plan").length===PLAN-2&&!/wkv|pretend/i.test(JSON.stringify(Array.from(A.ctx.localStorage._map.keys())))&&JSON.stringify(W.db.tree.root).indexOf('"pretend"')<0);
  // ── ‹ back down, and "back to this week" ──
  await W.step(-1); ok("‹ steps back one calendar week (still ahead: 'In "+(steps-1)+" weeks'), and '↩ back to this week' lands on the old page — This week, byte for byte as before",
    A.get("wkvFwd")===steps-1&&new RegExp("In "+(steps-1)+" weeks Week "+(PLAN-1)).test(text(W.html()))&&(A.fn("wkvBack")(),A.get("wkvFwd")===0&&A.get("mpSchWkOff")===0)&&W.html("all")===THIS.all&&W.html("mom")===THIS.mom&&W.html("kid_a")===THIS.kid_a);
  const wr=watch.stop(); const live1=P.liveState(W), vars1=P.allVars(W,INDEX);

  // ════ 5 (asked here, before the test's own set-up writes) · ZERO WRITES ═════════════════════════════════════════════════════
  console.log("\n5 · ZERO WRITES — the whole walk to the end of the plan and back");
  ok("database writes: 0 · _debug pushes: 0 · localStorage / sessionStorage writes: 0",wr.db.length===0&&wr.debug.length===0&&wr.ls.length===0,{db:wr.db.map(w=>w.op+" "+w.path).slice(0,5),debug:wr.debug.map(d=>d.msg).slice(0,3),ls:wr.ls.slice(0,5)});
  ok("weekData, checked, claimed, WK, the dates, the curriculum, the calendar, the rules, the archive, ha_active_wk and the whole database tree are byte-identical",P.diffState(live0,live1).length===0,P.diffState(live0,live1));
  { // _uftSd is the unit track's 1.5-second memo of the school dates ({t: when, v, n}) — any build that asks about a unit fills / refreshes it; derived, never stored
    const ch=Object.keys(vars0).filter(k=>vars0[k]!==vars1[k]).sort(), own=["mpSchWkCache","_uftSd"];
    ok("of the app's "+Object.keys(vars0).length+" top-level variables the only ones that read differently are the old page's cache of weekN reads and a time-stamped memo ("+ch.join(", ")+"); the new page's own (wkvMem, wkvSavedCfg, wkvAsked) hold the chain; wkvFwd is 0 again",
      ch.every(k=>own.indexOf(k)>=0)&&ch.indexOf("mpSchWkCache")>=0&&A.get("wkvFwd")===0&&!!A.get("wkvMem"),ch); }

  // ── a future week whose cards EXIST (built / parked) is drawn real ──
  console.log("\n2b · a future week that is already built draws its real cards");
  { await W.db.api("setup").ref("week3/tasks").set({real_1:{id:"real_1",who:"kid_a",day:"monday",time:"9:00 AM",dur:20,title:"📄 Parked — Real card one",mom:"none"},real_2:{id:"real_2",who:"kid_b",day:"tuesday",time:"9:30 AM",dur:20,title:"📄 Parked — Real card two",mom:"required"}});
    await W.pump(300); await W.step(1); const hr=W.html();
    ok("plan week 3 with cards in week3/tasks: its REAL cards ('Week 3 · Nov 23–27 · read-only'), no banner, no projected card",/Next week Week 3 · Nov 23–27 · read-only/.test(text(hr))&&count(hr,BANNER)===0&&cardsIn(hr)===2&&/Real card one/.test(hr)&&/Real card two/.test(hr)&&!/Math 11/.test(hr),text(hr).slice(0,160));
    await W.step(1); ok("…and the week after it is projected again (the chain runs on underneath)",/In 2 weeks Week 4 .* Projected/.test(text(W.html()))&&count(W.html(),BANNER)===1);
    A.fn("wkvBack")(); await W.db.api("setup").ref("week3/tasks").remove(); await W.pump(300); }

  // ════ 3 · THE MEMORY CHAIN ═════════════════════════════════════════════════════════════════════════════════════════════════
  console.log("\n3 · the memory chain: kept across repaints, thrown away when something it read changes");
  await W.step(1); await W.step(1); await W.step(1);                               // three weeks ahead
  const m0=A.get("wkvMem"), sig0=m0.sig, hA=W.html();
  for(let i=0;i<4;i++) W.html(); try{ A.fn("_mpSchRender")(); }catch(e){} await W.pump(300);
  ok("a plain repaint (the page drawn five more times) does NOT rebuild it: the same chain object ("+m0.weeks.length+" weeks, kept since the walk), the same page, and every paint settles",A.get("wkvMem")===m0&&A.get("wkvMem").sig===sig0&&m0.weeks.length>=3&&W.html()===hA&&W.settled===true&&!due(W));
  const rebuilt=async(what,act)=>{ const before=A.get("wkvMem"); await act(); await W.pump(300); const h=W.html(); await W.pump(300); const h2=W.html(); const now=A.get("wkvMem");
    return {fresh:now!==before&&now.sig!==before.sig,html:h2,first:h}; };
  { // a check-off on the board
    const open=P.sortCards(W.board().filter(t=>t.day==="wednesday"&&!W.checked()[t.id]&&t.lid))[0];
    const r=await rebuilt("check",async()=>{ A.fn("finalizeDone")(open.id,A.fn("nowTs")()); });
    ok("a CHECK-OFF on the board ("+open.who+" "+open.subjectKey+") → the chain is thrown away and worked out again (a new chain, the banner back)",r.fresh&&!!W.checked()[open.id]&&count(r.html,BANNER)===1&&A.get("wkvMem").weeks.length>=3,{fresh:r.fresh}); }
  { // the calendar (another device adds a day off in the week being shown: Tue of plan week 5)
    const before=cardsIn(W.html());
    const r=await rebuilt("calendar",async()=>{ await W.db.api("other").ref("calendar/holidays/snow").set({name:"Snow day",date:"2026-12-08"}); });
    ok("a CALENDAR edit (a day off added in that week) → rebuilt, and the projected week shows it: the Tuesday has no cards ("+before+" → "+cardsIn(r.html)+")",r.fresh&&cardsIn(r.html)<before-10&&count(r.html,BANNER)===1&&!A.get("wkvMem").weeks[2].days.tuesday,{before,after:cardsIn(r.html)});
    await W.db.api("other").ref("calendar/holidays/snow").remove(); await W.pump(300); W.html(); await W.pump(300); }
  { // the curriculum (a lesson's text edited; lastEdit moves, as every list door does)
    const r=await rebuilt("curriculum",async()=>{ A.run('currData.subjects.kid_a.math.lessonSeq[19]="Math 20 (edited)"; currData.lastEdit="2026-11-18T15:31:00.000Z";'); });
    ok("a CURRICULUM edit (a lesson's text; lastEdit moves) → rebuilt, and the projected card carries the new text",r.fresh&&/Math 20 \(edited\)/.test(r.html),{fresh:r.fresh,has:/Math 2\d/.exec(r.html)&&/Math 20[^<]*/.exec(r.html)[0]}); }
  { // a NUMBERED week with every day off (a vacation over plan week 5, in memory, taken off again): the page says so, and the chain runs on
    const cal=A.get("calendarData"), had=cal.vacations; cal.vacations=Object.assign({},had||{},{probe:{name:"Probe week",start:"2026-12-07",end:"2026-12-11"}});
    W.html(); await W.pump(300); const ho=text(W.html());
    await W.step(1); const hn=W.html();
    ok("a NUMBERED week with every day off: 'No school — every day of Week 5 is off (Probe week, Dec 7–11)', no banner, no cards; the next week is projected and takes its lessons",
      /In 3 weeks Week 5 · Dec 7–11 ↩ back to this week › No school — every day of Week 5 is off \(Probe week, Dec 7–11\)$/.test(ho)&&/In 4 weeks Week 6 .* Projected/.test(text(hn))&&count(hn,BANNER)===1&&/Math 20/.test(hn),ho.slice(-110));
    cal.vacations=had; await W.step(-1); W.html(); await W.pump(300); }
  { // far ahead after a change: worked out off the tap, in steps
    A.fn("wkvBack")(); for(let i=0;i<20;i++) await W.step(1);
    A.run('currData.lastEdit="2026-11-18T15:40:00.000Z";');
    const f=text(W.html()); let ticks=0; const mids=[]; W.last=""; while(ticks<60&&count(W.last,BANNER)===0){ if(!(await W.pump(1))) break; ticks++; const m=/\((\d+) of (\d+)\)/.exec(text(W.last)); if(m&&mids[mids.length-1]!==m[0]) mids.push(m[0]); }
    ok("FAR AHEAD after a change (20 weeks out) the page does not freeze: it says 'Working out the weeks ahead… (0 of 20)' at once, works in steps of 6 off the tap ("+mids.join(" → ")+"), then draws the week",
      /Working out the weeks ahead… \(0 of 20\)/.test(f)&&mids.join()==="(6 of 20),(12 of 20),(18 of 20)"&&count(W.last,BANNER)===1&&A.get("wkvMem").weeks.length===20&&/In 20 weeks/.test(text(W.html()))&&!due(W),{f:f.slice(-60),ticks,mids,n:A.get("wkvMem").weeks.length,due:due(W),last:text(W.last).slice(0,80)}); }
  { // a new day
    const before=A.get("wkvMem"); await W.playDay(TODAY); await W.sweepAt(TODAY); await W.rollDay("2026-11-19"); W.clock.now=P.hm("2026-11-19",9,0); A.run('tab="moms-plan"; mpSubView="cal"; mpSchMode="week";');
    W.html(); await W.pump(300); W.html(); await W.pump(300);
    ok("a NEW DAY → rebuilt (the chain is as of today)",A.get("wkvMem")!==before&&A.get("wkvMem").sig!==before.sig&&/Projected/.test(text(W.html()))); }

  // ════ 4 · NOT READY ════════════════════════════════════════════════════════════════════════════════════════════════════════
  console.log("\n4 · NOT READY — a calm line, and the archive is asked for the way this page already asks for past weeks");
  { A.fn("wkvBack")(); await W.step(1); await W.step(1);
    let asked=0; const lf=A.get("archLoadFull"); A.set("archLoadFull",function(){ asked++; }); A.set("fbArchiveLoaded",false);
    const ha=text(W.html()); W.html();
    A.set("fbArchiveLoaded",true); A.set("archLoadFull",lf); try{ A.fn("_archAllArrived")(); }catch(e){} await W.pump(300); const hb=W.html();
    ok("the archive not loaded → 'Loading the past weeks…', the download is asked for (the app's own archiveWhenAll), and the week draws when it arrives",/Loading the past weeks…$/.test(ha)&&asked>=1&&count(hb,BANNER)===1,{ha:ha.slice(-50),asked});
    A.set("_haMastReady",false); const hm=text(W.html()); A.set("_haMastReady",true);
    ok("the practice plan not loaded → 'Loading the practice plan…'; loaded → the week",/Loading the practice plan…$/.test(hm)&&count(W.html(),BANNER)===1,hm.slice(-50));
    A.fn("wkvBack")(); }

  // ════ 6 · NOTHING ELSE MOVED ═══════════════════════════════════════════════════════════════════════════════════════════════
  console.log("\n6 · NOTHING ELSE MOVED — the same Wednesday on a copy of index.html with the change stripped");
  { const V=await toToday(INDEX), S0=await toToday(BASE_PATH);
    ok("the stripped copy has no forward walk at all (wkvStep is not defined there)",S0.A.run("typeof wkvStep")==="undefined"&&S0.A.run("typeof wkvHTML")==="undefined");
    const whos=["mom","all","kid_a","kid_c"];
    ok("THIS WEEK is byte-identical for every lens of the page (Mom, All, two kids)",whos.every(w=>V.html(w)===S0.html(w)&&V.html(w).length>2000));
    // a past week (‹): the old page, its own reads
    V.A.fn("mpSchWkStep")(-1); S0.A.fn("mpSchWkStep")(-1); const p0=V.html()===S0.html(); await V.pump(300); await S0.pump(300);
    ok("‹ a PAST WEEK is byte-identical (while loading, and loaded: 'Last week · Week 1 · read-only', done ✓ marks) — and ‹ › among past weeks is the old code",
      p0&&whos.every(w=>V.html(w)===S0.html(w))&&/Last week Week 1 · read-only/.test(text(V.html()))&&/✓/.test(V.html())&&V.A.get("wkvFwd")===0&&(V.A.fn("mpSchWkStep")(1),S0.A.fn("mpSchWkStep")(1),V.html()===S0.html())&&V.A.get("wkvFwd")===0);
    // Mom's lens closed: › is the old step by week NUMBER
    const lens=(X,on)=>X.A.run("momModeActive="+on+"; adminPinUnlocked="+on+"; momPinUnlocked="+on+";");
    lens(V,false); lens(S0,false);
    V.A.fn("mpSchWkStep")(1); S0.A.fn("mpSchWkStep")(1); const q0=V.html()===S0.html(), n1=await V.pump(30), n2=await S0.pump(30);
    ok("Mom's lens CLOSED: › is the old page, byte for byte ('Next week · Week 3 · read-only'), no banner, nothing projected, wkvFwd stays 0",q0&&V.html()===S0.html()&&V.A.get("wkvFwd")===0&&V.A.get("wkvMem")===null&&count(V.html(),BANNER)===0&&/Next week Week 3 · read-only/.test(text(V.html())),text(V.html()).slice(0,100));
    // PRE-EXISTING (not from this change, identical on the stripped copy): for a week with no cards the old page reads weekN again
    // on every paint, and each answer paints — it never settles (30 timers run on both and more are waiting). Reported, not fixed here.
    ok("KNOWN (the OLD page, both copies the same): a week with no cards, reached by number, never settles — each paint reads weekN again and each answer paints ("+n1+" / "+n2+" timers run and more waiting; 'hasn’t been built yet' is never reached). The forward walk does not go that way: every step above settled.",n1===30&&n2===30&&!!V.sched.next()&&!!S0.sched.next()&&/Loading Week 3/.test(text(V.last))&&W.settled===true,{n1,n2});
    V.sched.timers.clear(); S0.sched.timers.clear(); V.A.fn("mpSchWkBack")(); S0.A.fn("mpSchWkBack")();
    // Dad's link (?kiosk=dad): even with Mom mode on, the forward walk is not his
    lens(V,true); lens(S0,true); V.A.run('HA_LS.setItem("ha_kiosk","dad")'); S0.A.run('HA_LS.setItem("ha_kiosk","dad")');
    V.A.fn("mpSchWkStep")(1); S0.A.fn("mpSchWkStep")(1);
    ok("DAD'S LINK: › is the old page, byte for byte; nothing projected",V.A.fn("wkvOn")()===false&&V.html()===S0.html()&&V.A.get("wkvFwd")===0&&count(V.html(),BANNER)===0);
    V.sched.timers.clear(); S0.sched.timers.clear(); V.A.fn("mpSchWkBack")(); S0.A.fn("mpSchWkBack")(); V.A.run('HA_LS.removeItem("ha_kiosk")'); S0.A.run('HA_LS.removeItem("ha_kiosk")');
    // Dad's own calendar page and a kid's Schedule day: other functions altogether — drawn the same
    const dad=X=>{ const el={innerHTML:""}; X.A.run('mpCalMode="week"'); try{ X.A.fn("renderDadCalendar")(el); }catch(e){ return "THREW "+e; } return el.innerHTML; };
    const kidDay=X=>{ try{ return X.A.fn("mpSchAgendaHTML")("kid_a","thursday"); }catch(e){ return "THREW "+e; } };
    ok("Dad's Calendar page ("+dad(V).length+" chars) and a kid's day agenda ("+kidDay(V).length+" chars) are byte-identical",dad(V)===dad(S0)&&dad(V).length>500&&!/^THREW/.test(dad(V))&&kidDay(V)===kidDay(S0)&&kidDay(V).length>500&&!/^THREW/.test(kidDay(V)),{d:dad(V).slice(0,80),k:kidDay(V).slice(0,80)}); }

  // ════ 7 · SPEED (this Mac, node; a tablet is slower) ═══════════════════════════════════════════════════════════════════════
  console.log("\n7 · SPEED — a whole plan year ("+(PLAN-2)+" plan weeks ahead + the break), real milliseconds");
  { const saved=P.readSavedConfigs(W), from=A.fn("wkvMon")(1); const runs=[];
    for(let r=0;r<3;r++){ const t=rms(); let st, n=0, firstMs=0, steps=[]; for(;;){ const t1=rms(); const c=A.fn("wkpjChain")({from,weeks:1,saved,keep:true,state:st}); const d=rms()-t1; if(!n) firstMs=d; else steps.push(d); n+=c.weeks.length; st=c.state; if(c.end==="plan-end"||n>60) break; } runs.push({ms:rms()-t,n,firstMs,step:steps.sort((a,b)=>a-b)[Math.floor(steps.length/2)]}); }
    const med=k=>runs.map(x=>x[k]).sort((a,b)=>a-b)[1];
    console.log("        the first week ahead (it pays for the one plan projection of every subject over the whole year): "+med("firstMs").toFixed(0)+" ms · each further week: "+med("step").toFixed(0)+" ms · the whole year, "+runs[0].n+" calendar weeks: "+med("ms").toFixed(0)+" ms");
    console.log("        the walk in section 2 (39 taps, each with the old page's own read of weekN and two paints): "+walkMs.toFixed(0)+" ms");
    note("a tablet 10× slower: the first › about "+(med("firstMs")/100).toFixed(1)+" s (it shows 'Working out the weeks ahead…'), each further › about "+(med("step")/100).toFixed(2)+" s; a rebuild far out is done 6 weeks a step, off the tap");
    ok("a whole plan year is walked in well under a second of builder time here; one more week is a small fraction of the first",med("ms")<4000&&runs[0].n===PLAN-1&&med("step")<med("firstMs"),runs.map(x=>Math.round(x.ms))); }

  console.log("\n"+pass+" passed, "+fail+" failed · "+(Date.now()-T0)+" ms");
  process.exit(fail?1:0);
})().catch(e=>{ console.log("HARNESS ERROR",e&&e.stack||e); process.exit(2); });

/*
 * 📅 EVTODAY — on a break day, the events shown as today's are TODAY's (the ask 2026-12-26).
 *
 * The live incident: on Dec 25 Home Base showed Dec 18's events as today's. No week is built for a break, so "this week" is still
 * the last built one and the day name alone picked last week's date.
 *
 * Proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js on the synthetic demo family, twice: the code before the
 * change (evDayIso answering by day name only) and the code as it is:
 *   W1 Friday of a full break week: Home Base, the Mom Board, a kid's day (banner, Before leaving, bags), Dad's ▸ Everyone today and
 *      Mom's agenda show the break Friday's events, never last Friday's; Dad's Day shows today's before AND after; a tick on the
 *      kid's list lands on today's event.
 *   W2 a normal school week: every day's banner, list and rows are the same as before, today included.
 *   W3 the Sunday before a week that is already built: today's events, not the Sunday after's.
 *   Drawing writes nothing.
 * No kid or family names: the fixture is synthetic.   run: node test_events_today.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html"), SRC=fs.readFileSync(INDEX,"utf8");
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,700)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };

console.log("the change is where it should be");
const FN="function evDayIso(dayName){ return dayName===_todayDay?_todayStr():calDateForWeekDay(dayName); }";
ok("one helper, defined once",count(SRC,FN)===1&&count(SRC,"function evDayIso(")===1);
ok("the banner, the kid's list and the three agendas ask it",count(SRC,"const ymd=evDayIso(dayName);")===1&&count(SRC,"evGoHTML(evDayIso(day),kid)")===1&&count(SRC,"evDayRows(evDayIso(day),")===3);
ok("no day view asks for a day's events by the active week alone",!/(?:evGoHTML|evDayRows)\(calDateForWeekDay\(day/.test(SRC));
{ const C=require("./test_fixtures/control_chain.js"), OUT=require("./test_fixtures/event_today_out.js"), was=OUT.out(SRC);
  ok("in the control chain; taken out, no EVTODAY is left and taking it out again changes nothing",C.files().indexOf("event_today_out.js")>=0&&!/EVTODAY|evDayIso/.test(was)&&OUT.out(was)===was); }
const BASE=path.join(os.tmpdir(),"ev_today_base_"+process.pid+".html");
fs.writeFileSync(BASE,SRC.replace(FN,"function evDayIso(dayName){ return calDateForWeekDay(dayName); }"));
process.on("exit",()=>{ try{ fs.unlinkSync(BASE); }catch(e){} });

// week 1 = Mon 2026-11-09 … Fri 11-13 (built); the break = Mon 11-16 … Fri 11-20
const ev=(date,title,extra)=>Object.assign({title:title,date:date,time:"2:00 PM",who:"family",emoji:"🎈",go:{all:"Shoes on",adults:"dad"}},extra||{});
const EVENTS={ old_fri:ev("2026-11-13","Outing before"), new_fri:ev("2026-11-20","Outing today"), new_kid:ev("2026-11-20","Eye check",{who:"kid_a",go:null}),
  new_wait:ev("2026-11-20","Sleepover",{pending:true}), wed:ev("2026-11-11","Outing midweek"), thu:ev("2026-11-12","Outing next day"),
  sun_now:ev("2026-11-08","Sunday now"), sun_next:ev("2026-11-15","Sunday after") };
async function world(base,cal){
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock), d=JSON.parse(JSON.stringify(FX.db));
  Object.assign(d.calendar,JSON.parse(JSON.stringify(cal||{})),{events:JSON.parse(JSON.stringify(EVENTS)),bags:{b1:{name:"Day bag",who:"kid_a",for:"Outing",items:"Snack"}}});
  d.dadChores={c1:{label:"Take the bins out",cad:"daily",slot:"morning"}};
  const db=S.makeDb(d,clock,sched), flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  let seed=12345; const M=Object.create(Math); M.random=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const A=S.bootDevice({name:base?"before":"after",dev:"dev_a",db,clock,sched,family:FX.family,indexPath:base?BASE:INDEX,globals:{Math:M}});
  A.momOn(); await flush(500); A.fn("dayRollCheck")(); await flush(90000);
  const W={A,db,clock,flush,R:e=>A.run(e)};
  W.roll=async iso=>{ clock.now=hm(iso,0,0)+30000; A.fn("dayRollCheck")(); await flush(90000); clock.now=hm(iso,10,0); await flush(2000); };
  return W;
}
const DRAW=`(function(){ var o={}, k0=kid, d0=day, el=function(f){ var e={innerHTML:""}; f(e); return e.innerHTML; };
  try{ day=_todayDay; kid="all"; tab="moms-plan"; mpSubView="plan";
    o.home=el(renderMomsDay); o.board=el(renderMomBoard); o.dadDay=el(renderDadsDay); o.dadAll=el(renderDadAll);
    o.momAg=mpSchAgendaHTML("mom",mdTodayName());
    haMomOff(); tab="schedule"; kid="kid_a"; renderSkylight(); o.kid=document.getElementById("sl-individual").innerHTML;
  } finally { haMomOn(); kid=k0; day=d0; } return JSON.stringify(o); })()`;
const draw=W=>JSON.parse(W.R(DRAW));
const banner=h=>(h.match(/<div class="ev-banner">.*?<\/div>/)||[""])[0];
const DAYS=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];
const perDay=W=>JSON.parse(W.R('(function(){ var o={}, k0=kid,d0=day; try{ '+JSON.stringify(DAYS)+'.forEach(function(d){ day=d; kid="kid_a"; var l=getActiveTasks().filter(function(t){ return effectiveDay(t)===d; }); o[d]=[calEventBanner(d,"kid_a"),evGoHTML(evDayIso(d),"kid_a"),allAgendaHtml(l),momAgendaHtml(l)]; }); } finally { kid=k0; day=d0; } return JSON.stringify(o); })()'));

(async function(){
  console.log("W1 — Friday of a full break week");
  const CAL={holidays:{h1:{name:"Fall Break",start:"2026-11-16",end:"2026-11-20",pause:"school"}}};
  const O=await world(true,CAL), N=await world(false,CAL);
  for(const W of [O,N]) for(const d of ["2026-11-13","2026-11-16","2026-11-20"]) await W.roll(d);
  ok("(set-up) today is Friday 11-20, a break, and the active week is still week 1",[O,N].every(W=>W.R("_todayStr()+_todayDay+currWeekNum()")==="2026-11-20friday1"&&W.R("!!scheduleBreakToday()")));
  const n0=N.db.log.length, o=draw(O), n=draw(N);
  ok("drawing writes nothing",N.db.log.length===n0,N.db.log.slice(n0).map(l=>l.path));
  ok("Home Base before: last Friday's event as today's (the bug)",banner(o.home).indexOf("Outing before")>0&&banner(o.home).indexOf("Outing today")<0,banner(o.home));
  ok("Home Base after: today's events, never last Friday's",["Outing today","Eye check"].every(t=>banner(n.home).indexOf(t)>0)&&n.home.indexOf("Outing before")<0,banner(n.home));
  ok("the Mom Board: the same",banner(o.board).indexOf("Outing before")>0&&banner(n.board).indexOf("Outing today")>0&&n.board.indexOf("Outing before")<0);
  ok("a kid's day before: last Friday's banner, Before leaving list and bag",banner(o.kid).indexOf("Outing before")>0&&o.kid.indexOf("evGoTick('old_fri','kid_a'")>0&&o.kid.indexOf("Day bag")>0,o.kid.slice(0,600));
  ok("a kid's day after: today's banner, list and bag",banner(n.kid).indexOf("Outing today")>0&&count(n.kid,"evGoTick('new_fri','kid_a'")===2&&n.kid.indexOf("Day bag")>0&&n.kid.indexOf("Outing before")<0&&n.kid.indexOf("old_fri")<0);
  ok("Dad's ▸ Everyone today: before last Friday's row, after today's",o.dadAll.indexOf("Outing before")>0&&o.dadAll.indexOf("Outing today")<0&&n.dadAll.indexOf("Outing today")>0&&n.dadAll.indexOf("Outing before")<0,n.dadAll.slice(-900));
  ok("Mom's Schedule ▸ Today never shows last Friday's",n.momAg.indexOf("Outing before")<0);
  ok("Dad's Day already read the real date: today's schedule and his own list, before and after",[o,n].every(x=>x.dadDay.indexOf("Outing today")>0&&x.dadDay.indexOf("evGoTick('new_fri','dad'")>0&&x.dadDay.indexOf("Outing before")<0));
  ok("an event waiting for Mom's yes shows nowhere",Object.keys(n).every(k=>k==="home"||n[k].indexOf("Sleepover")<0)&&banner(n.home).indexOf("Sleepover")<0);
  { const key=/evGoTick\('new_fri','kid_a','(\w+)'/.exec(n.kid)[1], m=N.db.log.length; N.R("evGoTick('new_fri','kid_a','"+key+"')"); await N.flush(2000);
    ok("a tick on the kid's list lands on today's event, one write",JSON.stringify(N.db.log.slice(m).map(l=>l.op+" "+l.path))===JSON.stringify(["set calendar/events/new_fri/goDone/kid_a/"+key]),N.db.log.slice(m)); }

  console.log("W2 — a normal school week (Wednesday)");
  const P=await world(true), Q=await world(false);
  console.log("W3 — the Sunday before the week, already built");
  { const a=draw(P), b=draw(Q);
    ok("Sunday 11-08, week 1 is built",Q.R("_todayStr()+_todayDay+currWeekNum()+(weekData.tasks.length>20)")==="2026-11-08sunday1true");
    ok("before: the Sunday AFTER's event; after: today's",banner(a.home).indexOf("Sunday after")>0&&banner(b.home).indexOf("Sunday now")>0&&banner(b.home).indexOf("Sunday after")<0&&banner(b.kid).indexOf("Sunday now")>0); }
  for(const W of [P,Q]) await W.roll("2026-11-11");
  { const a=perDay(P), b=perDay(Q);
    ok("today and every other day: banner, list and rows identical to before",DAYS.every(d=>JSON.stringify(a[d])===JSON.stringify(b[d])),DAYS.filter(d=>JSON.stringify(a[d])!==JSON.stringify(b[d])));
    ok("…and not empty: today's event, tomorrow's and Friday's on their own days",[["wednesday","Outing midweek"],["thursday","Outing next day"],["friday","Outing before"]].every(x=>b[x[0]].every(h=>h.indexOf(x[1])>0))&&b.monday[0]==="");
    const da=draw(P), dq=draw(Q); ok("every screen on a school day: identical to before",Object.keys(dq).every(k=>da[k]===dq[k]),Object.keys(dq).filter(k=>da[k]!==dq[k])); }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e&&e.stack||e); console.log("\n"+pass+" passed, "+(fail+1)+" failed"); process.exit(1); });

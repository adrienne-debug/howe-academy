/*
 * KKEVT — today's events as a button in the General Console's top bar (Andrew's ask 2026-12-15, the Polar Express day: "when we
 * have events or have plans like that … they show up like a little button on the top of the console that maybe even says like
 * what the event is, but then they can click it and it's a little pop-up that gives all the details so the kids can quickly see
 * for the day what is going to be happening").
 *
 * Proved here — the WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up demo family:
 *   1. The blocks are marked; the script block writes nothing; the style block is console-only, covers the looks, nothing slow.
 *   2. A day with no event: no button, and the bar is the bar the app drew before (the fixture takes the feature out of the tree).
 *   3. An event on another day, or one still waiting for Mom's yes, is not a button.
 *   4. An event today: one button, "Today's events" with a small number beside it — how many there are (his follow-up the same
 *      afternoon: "I would just like it to say today's events and maybe like a little number beside it"). No name on the button.
 *   5. The pop-up: every event of today in time order — name, time and end, whose it is, the details list, "Leave by".
 *   6. What was typed is escaped. Opening and closing writes nothing; the box shuts by itself after two minutes.
 *   7. The bar on a person's list page carries the button too.
 *   8. The full app and the ?kiosk=corner link never draw it.
 * No kid or family names: the fixture is synthetic.   run: node test_kk_evt.js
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

const LINKS={full:"",corner:"?kiosk=corner",tablet:"?kiosk=general"};
const KID="kid_a", TODAY="2026-11-09";
const loc=q=>({search:q,hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/"+q,origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}});
async function open(link,o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const d=JSON.parse(JSON.stringify(FX.db)); d.household=HW.household("on");
  if(o.events){ d.calendar=d.calendar||{}; d.calendar.events=JSON.parse(JSON.stringify(o.events)); }
  const db=S.makeDb(d,clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  const mk=(name,dev,q)=>{ let s=12345; const M=Object.create(Math); M.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
    return S.bootDevice({name,dev,db,clock,sched,family:FX.family,indexPath:o.indexPath||INDEX,globals:{Math:M,location:loc(q)}}); };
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
const top=h=>{ const a=h.indexOf('<div class="kkp-top">'), b=h.indexOf('<div class="kkp-card'); return a>=0&&b>a?h.slice(a,b):""; };
const btn=h=>{ const m=/<button class="kkevt-btn"[^>]*>.*?<\/button>/.exec(h); return m?m[0]:""; };

// made-up events: a big one with details and a travel time, a kid's own, one on another day, one waiting for Mom
const BIG={title:"Snow Train",emoji:"\u{1F682}",date:TODAY,time:"3:45 PM",who:"family",mins:90,travel:45,details:"Group: A\nRides: 3\nBring a coat"};
const OWN={title:"Dentist <b>",emoji:"\u{1F9B7}",date:TODAY,time:"9:15 AM",who:KID};
const EVENTS={ev_big:BIG,ev_own:OWN,ev_later:{title:"Next week thing",date:"2026-11-16",time:"1:00 PM",who:"family"},ev_wait:{title:"Waiting thing",date:TODAY,time:"8:00 AM",who:KID,pending:true,addedBy:KID}};

(async function(){
  console.log("the blocks");
  { const A=SRC.indexOf("// KKEVT_START"), B=SRC.indexOf("// KKEVT_END");
    ok("one KKEVT script block, right after KKDONE",A>0&&B>A&&count(SRC,"// KKEVT_START")===1&&SRC.indexOf("// KKDONE_END\n// KKEVT_START")>0);
    const block=SRC.slice(A,B).replace(/\/\/[^\n]*/g,"");
    ok("it writes nothing (no db, no storage)",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|setInterval/.test(block));
    ok("it ticks nothing and reads no school card",!/toggle[A-Z]\w*\(|weekTasks|checked\b|bankDirect/.test(block));
    ok("the one timer is the box shutting itself",count(block,"setTimeout(")===1&&block.indexOf("setTimeout(kkEvtClose,120000)")>0);
    const CA=SRC.indexOf("/* KKEVT_START"), CB=SRC.indexOf("/* KKEVT_END */");
    ok("one KKEVT style block, right after KKDONE's",CA>0&&CB>CA&&count(SRC,"/* KKEVT_START")===1&&SRC.indexOf("/* KKDONE_END */\n/* KKEVT_START")>0);
    const rules=SRC.slice(CA,CB).split("\n").slice(1).filter(Boolean);
    ok("every rule is for the console only (body.kioskr …), but the box's own off switch",rules.length>=10&&rules.every(r=>r==="#kkevt-sheet{display:none}"||r.split("{")[0].split(",").every(sel=>/^body\.kioskr[. ]/.test(sel))),rules);
    ok("nothing slow for a cheap tablet: no animation, transition, shadow, filter or gradient",!/animation|transition|box-shadow|filter|gradient/.test(rules.join("\n")));
    const lk=rules.filter(r=>/^body\.kioskr\.kklk /.test(r)).join("\n");
    ok("the looks: the button and the box take a look's own colours, lettering and corners",/\.kkevt-btn\{background:var\(--lk-logo\);color:var\(--lk-bar\)\}/.test(lk)&&/\.kkevt-box\{background:var\(--lk-tab\);color:var\(--lk-ink\)/.test(lk)&&lk.indexOf("var(--lk-head)")>0&&lk.indexOf("var(--lk-mute)")>0&&lk.indexOf("var(--lk-r)")>0);
    ok("…and every look defines each value used",(function(){ const used=Array.from(new Set(lk.match(/--lk-[a-z]+/g))); const defs=SRC.split("\n").filter(l=>/^body\.kioskr\.kklook-[a-z]+\{--lk-bg/.test(l)); return defs.length===6&&defs.every(d=>used.every(u=>d.indexOf(u+":")>0)); })());
    ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0);
    const CH=require(path.join(__dirname,"test_fixtures","control_chain.js"));
    ok("its fixture is in the control chain",CH.files().indexOf("kk_evt_out.js")>=0); }

  console.log("a day with no event");
  const BEFORE=path.join(require("os").tmpdir(),"kk_evt_before_"+process.pid+".html");
  fs.writeFileSync(BEFORE,require(path.join(__dirname,"test_fixtures","kk_evt_out.js")).out(SRC));
  ok("(the fixture takes the feature out)",fs.readFileSync(BEFORE,"utf8").indexOf("kkEvt")<0&&fs.readFileSync(BEFORE,"utf8").indexOf("KKEVT")<0);
  const N=await open("tablet"), O=await open("tablet",{indexPath:BEFORE});
  try{ fs.unlinkSync(BEFORE); }catch(e){}
  await N.run('kkTouch(); kkSel("all")'); await O.run('kkTouch(); kkSel("all")');
  { const a=top(N.html("sl-grid")), b=top(O.html("sl-grid"));
    ok("no button",a.length>100&&a.indexOf("kkevt")<0&&N.D.run('kkEvtBtnHTML()')==="");
    ok("the bar is the bar the app drew before, to the letter",a===b,[a,b]);
    ok("the whole All grid is as before",N.html("sl-grid")===O.html("sl-grid")); }
  const L=await open("tablet",{events:{ev_later:EVENTS.ev_later,ev_wait:EVENTS.ev_wait}});
  await L.run('kkTouch(); kkSel("all")');
  ok("an event on another day, or one waiting for Mom's yes, is not a button",top(L.html("sl-grid")).indexOf("kkevt")<0&&L.D.run('kkEvtBtnHTML()')==="");

  console.log("one event today");
  const T1=await open("tablet",{events:{ev_big:BIG,ev_later:EVENTS.ev_later}});
  await T1.run('kkTouch(); kkSel("all")');
  { const t=top(T1.html("sl-grid")), b=btn(t);
    ok("the button: Today's events and a little 1, no name on it",b==='<button class="kkevt-btn" onclick="kkEvtOpen()">Today\u2019s events<span class="kkevt-n">1</span></button>'&&t.indexOf("Snow Train")<0,b);
    ok("it sits in the bar's middle, under the app's name, in the bar's small lettering",/<div class="kkp-brand"><div class="kkp-big">.*?<\/div><div class="kkp-sub"><button class="kkevt-btn"/.test(t)&&count(t,"kkevt-btn")===1,t);
    ok("the rest of the bar is as before",t.replace(/<div class="kkp-sub"><button class="kkevt-btn".*?<\/button><\/div>/,'<div class="kkp-sub"></div>')===top(O.html("sl-grid"))); }

  console.log("several events today");
  const T=await open("tablet",{events:EVENTS});
  await T.run('kkTouch(); kkSel("all")');
  { const b=btn(top(T.html("sl-grid")));
    ok("the same words with a little 2 (the waiting one and another day's are not counted)",b==='<button class="kkevt-btn" onclick="kkEvtOpen()">Today\u2019s events<span class="kkevt-n">2</span></button>',b);
    ok("the number wears the bar's colours on every look",SRC.indexOf("body.kioskr.kklk .kkevt-n{background:var(--lk-bar);color:var(--lk-logo)}")>0); }

  console.log("the pop-up");
  { const h=T.D.run('kkEvtSheetHTML()'), tx=text(h);
    ok("Today, the date, then every event of today in time order",/^Today \| Monday, November 9 \| /.test(tx)&&count(h,'class="kkevt-ev"')===2&&h.indexOf("Dentist")<h.indexOf("Snow Train")&&h.indexOf("Next week")<0&&h.indexOf("Waiting")<0,tx);
    ok("a kid's own event says whose it is; what was typed is escaped",h.indexOf('<div class="kkevt-nm">\u{1F9B7} Dentist &lt;b&gt;</div><div class="kkevt-when">9:15 AM · '+T.D.run('cap("'+KID+'")')+'</div>')>0&&h.indexOf("<b>")!==h.indexOf("Dentist <b>")&&h.indexOf("Dentist <b>")<0,h);
    ok("the family's event: its time and its end, no name",h.indexOf('<div class="kkevt-nm">\u{1F682} Snow Train</div><div class="kkevt-when">3:45 PM–5:15 PM</div>')>0,h);
    ok("its details are the event's own list, with Be there and Leave by first",/<div class="ev-det"><b>Be there<\/b><i[^>]*>3:45 PM<\/i><b>Leave by<\/b><i[^>]*>3:00 PM \(45 min to get there\)<\/i><b>Group<\/b><i[^>]*>A<\/i><b>Rides<\/b><i[^>]*>3<\/i><span>Bring a coat<\/span><\/div>/.test(h),h);
    ok("an event with no details has no list",count(h,'class="ev-det"')===1);
    ok("one Close button, and nothing in the box can tick or save",count(h,"<button")===1&&h.indexOf('<button class="kkevt-x" onclick="kkEvtClose()">Close</button>')>0&&count(h,"onclick=")===1); }
  { const mark=T.db.log.length;
    T.D.run('kkEvtOpen()'); const el=T.D.run('document.getElementById("kkevt-sheet")');
    ok("a tap opens the box",el.className==="on"&&el.innerHTML===T.D.run('kkEvtSheetHTML()')&&T.D.get("kkEvtT")!=null);
    T.D.run('kkEvtClose()');
    ok("Close empties and hides it",el.className===""&&el.innerHTML===""&&T.D.get("kkEvtT")===null);
    T.D.run('kkEvtOpen()'); await T.flush(119000);
    ok("(still open just under two minutes)",el.className==="on");
    await T.flush(2000);
    ok("it shuts by itself after two minutes",el.className===""&&el.innerHTML==="");
    ok("opening and closing wrote nothing",T.db.log.slice(mark).filter(w=>w.dev===T.D.id).length===0,T.db.log.slice(mark)); }

  console.log("a person's list page");
  await T.run('kkTouch(); kkSel("'+KID+'")');
  ok("the bar on a kid's page carries the same button",btn(T.html("kkl-top"))===btn(T.D.run('kkEvtBtnHTML()'))&&btn(T.html("kkl-top")).indexOf('<span class="kkevt-n">2</span>')>0,T.html("kkl-top"));

  console.log("not the console");
  const F=await open("full",{events:EVENTS}), K=await open("corner",{events:EVENTS});
  ok("the full app draws no button and has no events for the box",F.D.run('kkEvtBtnHTML()')===""&&F.D.run('kkEvtToday().length')===0&&F.html("content").indexOf("kkevt")<0);
  ok("the ?kiosk=corner link the same",K.D.run('kkEvtBtnHTML()')===""&&K.D.run('kkEvtToday().length')===0&&K.html("content").indexOf("kkevt")<0);

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

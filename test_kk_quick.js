/*
 * ✅ KKQUICK — the General Console opens a kid's lists first (Andrew's ask 2026-12-09: "when we click the name of the kid … the My
 * List view to be what you see … all that stuff at the top is gone … Maybe have the star number line that's there and 2 of 4 lists
 * done … And then if they clicked my school cards, that would take them to their corner view and it would have their typical corner
 * look." Same day: "change the name … from General Tablet … to General Console").
 *
 * Proved here — the WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up demo family:
 *   1. The block is marked, writes nothing, and is only on the General Console (_kioskR).
 *   (KKLIST, 2026-12-10: the console's page is now dressed, one list at a time — test_kk_list.js; the plain page below is its fallback.)
 *   2. On the console a name shows ONLY the My Lists page: the ⭐ / "N of M lists done" strip, today's lists, 📖 My school cards —
 *      no Corner header, no other-kid buttons, no trophies, no Today | My Lists | Month toggle, no Study / Games / wish list tiles.
 *      The lists are character for character the ones the full app's ✅ My Lists draws (kcListsHTML), and the name row stays on top.
 *   3. A tick on the quick list saves exactly what the same tick saves on the full app's My Lists.
 *   4. 📖 My school cards → the kid's full Kids' Corner on Today, the same page the full app draws; the name again → the lists again.
 *   5. All is still the grid; another name → that kid's lists.
 *   6. The full app's Kids' Corner tab and the ?kiosk=corner link never show the quick page, even with the flag left set.
 *   7. A day off (no lists): a name opens the full Kids' Corner, as before.
 *   8. Screens & links calls it the General Console.
 * No kid or family names: the fixture is synthetic.   run: node test_kk_quick.js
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
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
const text=h=>String(h||"").replace(/<[^>]+>/g,"\n").split("\n").map(s=>s.replace(/\s+/g," ").trim()).filter(Boolean).join(" | ");
const firstDiff=(a,b)=>{ let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-60),i+120)+"…  vs  …"+b.slice(Math.max(0,i-60),i+120)+"…"; };

console.log("the block");
const A=SRC.indexOf("// KKQUICK_START"), B=SRC.indexOf("// KKQUICK_END");
ok("one KKQUICK block",A>0&&B>A&&count(SRC,"// KKQUICK_START")===1);
const block=SRC.slice(A,B).replace(/\/\/[^\n]*/g,"");
ok("it writes nothing (no db, no storage)",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(/.test(block));
ok("only on the General Console, only on the kids tab, only for the kid whose name was tapped, never with Study / Games open, never on a day off",/_kioskR\(\)&&typeof tab!=="undefined"&&tab==="kids"&&!!k&&kkQuickKid===k&&!\(typeof kcPlay!=="undefined"&&kcPlay\)&&activeSlots\(\)\.length>0/.test(block));
ok("the page is the existing My Lists page (kcListsHTML), not a copy",/kcListsHTML\(k\)\.split\(/.test(block)&&!/kcChoresHTML|rtSlotHTML|mrIndividualHTML/.test(block));
ok("a console name sets the flag; any mode tap (📖 My school cards) clears it",/kkQuickKid=k; kcPick\(k\); return;/.test(SRC)&&/if\(typeof kkQuickKid!=="undefined"\) kkQuickKid=null;/.test(SRC));
ok("renderKidsCorner draws it right after the Study check",/kcStudyKid=null; \}[^\n]*\n  if\(typeof kkQuickOn==="function"&&kkQuickOn\(kcKid\)\)\{ el\.innerHTML=kkQuickHTML\(kcKid\); return; \}/.test(SRC));
ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0);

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
  const F=await open("full"), K=await open("corner"), T=await open("tablet");
  console.log("a name on the General Console: just the lists");
  ok("(the console boots on All)",T.D.get("tab")==="schedule"&&T.D.get("kid")==="all"&&T.D.run("_kioskR()")===true);
  await T.run('kkTouch(); kkSel("'+KID+'")');
  await F.run('kcPick("'+KID+'"); kcCalSet("lists","'+KID+'")');
  const q=T.html("content"), fl=F.html("content");
  const CARDS="\u{1F4D6} My school cards \u203A", CORNER="\u{1F9D2} My corner \u203A";   // KKCORNER (2026-12-09): the console's way out reads My corner
  const fLists=F.D.run('kcListsHTML("'+KID+'")'), lists=T.D.run('kcListsHTML("'+KID+'")').split(CARDS).join(CORNER);
  // KKLIST (2026-12-10): the console's page is now the dressed one-list-at-a-time page (test_kk_list.js proves it); the plain My Lists
  // page checked here is what kkQuickHTML falls back to, so it is drawn with the dressing switched off.
  const plainOf=(X,k)=>X.D.run('(function(){ var f=kkListHTML, h; kkListHTML=undefined; try{ h=kkQuickHTML("'+k+'"); }finally{ kkListHTML=f; } return h; })()');
  const plain=plainOf(T,KID);
  ok("tab \"kids\", that kid, the flag set, the page in #content (body.kk-kc)",T.D.get("tab")==="kids"&&T.D.get("kcKid")===KID&&T.D.get("kkQuickKid")===KID&&T.D.run('document.body.classList.contains("kk-kc")')===true);
  ok("the page is the dressed list page (kkListHTML) and nothing else; without the dressing it is the My Lists page and nothing else",q===T.D.run('kkListHTML("'+KID+'")')&&q.indexOf('<div class="kkl')===0&&plain.length>2000&&plain.indexOf(lists)>0&&plain.replace(lists,"").replace(/<[^>]+>/g,"").trim()==="",firstDiff(plain,lists));
  ok("…the very lists the full app's ✅ My Lists draws, character for character but the one label",lists===fLists.split(CARDS).join(CORNER)&&fLists.split(CARDS).length===2&&fl.indexOf(fLists)>0,firstDiff(fLists,lists));
  ok("the ⭐ strip, \"N of M done\" and the way out are there — it reads 🧒 My corner here, 📖 My school cards on the full app",/⭐ \d+/.test(text(q))&&/\d+ of \d+ (chores )?done/.test(text(q))&&/\d+ of \d+ lists done/.test(text(plain))&&plain.indexOf(CORNER)>0&&q.indexOf("\u{1F9D2} My corner")>0&&q.indexOf("My school cards")<0&&fl.indexOf(CARDS)>0&&fl.indexOf("My corner")<0&&/kcCalSet\('today','kid_a'\)/.test(q));
  ok("no Corner header, kid buttons, trophies, toggle, Study / Games or wish list",q.indexOf("’s Corner")<0&&q.indexOf("kcCalSet('month'")<0&&q.indexOf("kcCalSet('lists'")<0&&q.indexOf("kcPlayOpen(")<0&&q.indexOf("wlOpen(")<0&&q.indexOf("tsToggle(")<0&&q.indexOf("kcPick(")<0&&fl.indexOf("’s Corner")>0&&fl.indexOf("kcPlayOpen(")>0,text(q).slice(0,300));
  { const row=T.html("kiosk-kids");
    ok("the console's own name row stays on top, that name lit",text(row)==="All | Kid A | Kid B | Kid C | Kid D | Mom | Dad"&&/class="kk-btn active" onclick="kkSel\('kid_a'\)"/.test(row)&&count(row,"kk-btn active")===1,row.slice(0,300)); }

  console.log("a tick saves the same as on the full app");
  { const m=/onclick="(toggle(?:MorningStep|RtStep|Slot)\([^"]*\))"/.exec(q);
    ok("(the quick page has a list tick to tap)",!!m,text(q).slice(0,300));
    if(m){ const expr=m[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'");
      ok("(the full app's My Lists has the very same tick)",fl.indexOf(m[0])>0);
      const wt=await T.run(expr), wf=await F.run(expr);
      ok("the tick writes, and writes exactly what the full app writes",wt.length>0&&JSON.stringify(wt)===JSON.stringify(wf),[wt,wf]);
      ok("…and the console is still on the quick lists after the tick",T.D.get("kkQuickKid")===KID&&T.html("content").indexOf("’s Corner")<0&&T.html("content").indexOf('<div class="kkl')===0); } }

  console.log("📖 My school cards → the full Kids' Corner");
  await T.run('kcCalSet("today","'+KID+'")'); await F.run('kcCalSet("today","'+KID+'")');
  ok("the flag is cleared, the kid is on Today",T.D.get("kkQuickKid")===null&&T.D.run('kcCalGet("'+KID+'")')==="today");
  ok("the page is the full app's Kids' Corner on Today, character for character",T.html("content").length>3000&&T.html("content")===F.html("content"),firstDiff(F.html("content"),T.html("content")));
  await T.run('kkTouch(); kkSel("'+KID+'")');
  ok("the name again: the lists again",T.D.get("kkQuickKid")===KID&&T.html("content").indexOf("’s Corner")<0&&T.html("content").indexOf('<div class="kkl')===0);
  await T.run('kkTouch(); kkSel("all")');
  ok("All: the grid, tab schedule",T.D.get("tab")==="schedule"&&T.D.get("kid")==="all"&&/class="kk-btn active" onclick="kkSel\('all'\)"/.test(T.html("kiosk-kids")));
  await T.run('kkTouch(); kkSel("'+KID2+'")');
  ok("another name: that kid's lists",T.D.get("kcKid")===KID2&&T.D.get("kkQuickKid")===KID2&&T.html("content")===T.D.run('kkListHTML("'+KID2+'")')&&plainOf(T,KID2).indexOf(T.D.run('kcListsHTML("'+KID2+'")').split(CARDS).join(CORNER))>0&&T.html("content").indexOf("’s Corner")<0);
  await T.run('kkTouch(); kkSel("mom")');
  ok("Mom's lane leaves the kid page",T.D.get("tab")==="schedule"&&T.D.get("kkWho")==="mom");

  console.log("the full app and the Kids' Corner link never show it");
  for(const X of [F,K]){ await X.run('kcPick("'+KID+'"); kcCalSet("today","'+KID+'"); kkQuickKid="'+KID+'"');
    ok(X.link+": even with the flag left set, the full Kids' Corner",X.D.run("kkQuickOn('"+KID+"')")===false&&X.html("content").indexOf("’s Corner")>0); }

  console.log("a day off");
  { const cal={vacations:{v2:{name:"Beach week",start:"2026-11-09",end:"2026-11-13",pause:"all"}}};
    const N=await open("tablet",{cal});
    ok("(no lists today)",N.D.run("activeSlots().length")===0);
    await N.run('kkTouch(); kkSel("'+KID+'")');
    ok("a name opens the full Kids' Corner, as before",N.D.get("tab")==="kids"&&N.D.run("kkQuickOn('"+KID+"')")===false&&N.html("content").indexOf("’s Corner")>0); }

  console.log("Screens & links");
  { F.D.run("haMomOn()"); const h=text(F.D.run("hqLinksCard()")); F.D.run("haMomOff()");
    ok("the row reads General Console, not General tablet",h.indexOf("General Console | Everyone’s lists; tap your name for your lists")>0&&h.indexOf("General tablet")<0,h.slice(0,400)); }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

/*
 * KKLIST — the General Console's My List page, dressed to match the All grid (Andrew's pick 2026-12-10, the "my-list-polished" and
 * "quick-buttons" mock-ups: one list at a time with Morning / Afternoon / Chores / Evening buttons at the bottom plus My corner; a
 * progress bar under the name; items as rows with a picture, label and a big round check; done items faded with strike-through below
 * the ones still to do; a calm "Morning done" card).
 *
 * Proved here — the WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up demo family:
 *   1. The blocks are marked; the script block writes nothing; the style block is console-only and has nothing slow in it.
 *   2. A name shows ONE list — the one for this time of day — under the name, the stars, "N of M done" and a bar.
 *   3. Every tap on the page is a tap the full app's My Lists has, and the four lists together hold every one of its ticks.
 *   4. The buttons at the bottom switch lists, write nothing, and count what is left; My corner is the same tap as before.
 *   5. A tick saves what the full app's tick saves; the done row is marked for the Done group; the lists' own folds are left alone.
 *   6. A finished list shows the calm card with the next list; the last one says everything is done.
 *   7. A picked list falls back to the clock's list after the console's idle time.
 *   8. The full app's My Lists and the ?kiosk=corner link are not dressed.
 *   9. The navy bar (greeting, the app's name, the time) stays above the name buttons on a kid's list page and Mom's / Dad's lane.
 * No kid or family names: the fixture is synthetic.   run: node test_kk_list.js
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
const firstDiff=(a,b)=>{ let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-60),i+120)+"…  vs  …"+b.slice(Math.max(0,i-60),i+120)+"…"; };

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
  console.log("the blocks");
  { const A=SRC.indexOf("// KKLIST_START"), B=SRC.indexOf("// KKLIST_END");
    ok("one KKLIST script block, right after KKQUICK",A>0&&B>A&&count(SRC,"// KKLIST_START")===1&&SRC.indexOf("// KKQUICK_END\n// KKLIST_START")>0);
    const block=SRC.slice(A,B).replace(/\/\/[^\n]*/g,"");
    ok("it writes nothing (no db, no storage, no timer)",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|setInterval|setTimeout\(function/.test(block));
    ok("everything around the one list is the lists' own page, cut at its lists (kcChoresHTML) — no copy of its panels here",/const full=kcChoresHTML\(k\)/.test(block)&&/full\.indexOf\(all\)/.test(block)&&!/ckH|hhClean|dutyKidHTML|tripEasyHTML/.test(block));
    ok("the rows are the lists' own (mrIndividualHTML / rtSlotHTML), and the tick functions are never called from here",/mrIndividualHTML\(k\)/.test(block)&&/rtSlotHTML\(slot,k\)/.test(block)&&!/toggleMorningStep\(|toggleRtStep\(|toggleSlot\(|amToggle\(/.test(block));
    ok("kkQuickHTML asks for it first and keeps the plain page as the fallback",/function kkQuickHTML\(k\)\{\n  if\(typeof kkListHTML==="function"\)\{ try\{ const p=kkListHTML\(k\); if\(p\) return p; \}catch\(e\)\{\} \}/.test(SRC)&&/kcListsHTML\(k\)\.split\(/.test(SRC));
    const CA=SRC.indexOf("/* KKLIST_START"), CB=SRC.indexOf("/* KKLIST_END */");
    ok("one KKLIST style block",CA>0&&CB>CA&&count(SRC,"/* KKLIST_START")===1);
    const rules=SRC.slice(CA,CB).split("\n").slice(1).filter(Boolean);
    ok("every rule is for the console's page only (body.kioskr .kkl… / #kkl-top)",rules.length>20&&rules.every(r=>r.split("{")[0].split(",").every(sel=>/^body\.kioskr [.#]kkl/.test(sel))),rules.filter(r=>!r.split("{")[0].split(",").every(sel=>/^body\.kioskr [.#]kkl/.test(sel))));
    ok("nothing slow for a cheap tablet: no animation, transition, shadow, filter or gradient",!/animation|transition|box-shadow|filter|gradient/.test(rules.join("\n")));
    ok("the buttons stay at the bottom of the screen with room under them",/\.kkl-tabs\{position:sticky;bottom:0;[^}]*padding:10px 0 calc\(18px \+ env\(safe-area-inset-bottom,0px\)\)/.test(rules.join("\n")));
    ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0); }

  const F=await open("full"), K=await open("corner"), T=await open("tablet");
  const taps=h=>(h.match(/onclick="[^"]*"/g)||[]).filter(x=>!/^onclick="if\(event\.target/.test(x));
  const ticks=h=>taps(h).filter(x=>/onclick="(toggle(MorningStep|RtStep|Slot)|amToggle)\(/.test(x));
  const sum=h=>{ const m=/class="kkl-sum">([^<]*)</.exec(h); return m?m[1]:""; };
  const bar=h=>{ const m=/class="kkl-bar"><i style="width:(\d+)%"/.exec(h); return m?+m[1]:-1; };
  const tabs=h=>(h.match(/<button class="kkl-tab[^>]*>[^<]*<\/button>/g)||[]).map(b=>b.replace(/<[^>]+>/g,""));
  const folds=()=>T.D.run('JSON.stringify([mrOpen,rtOpen])');

  console.log("a name: one list, the one for this time of day");
  ok("(the console boots on All, 10:30 AM)",T.D.get("tab")==="schedule"&&T.D.run("_kioskR()")===true&&T.D.run("kkPolishNow()")==="morning");
  const folds0=folds();
  await T.run('kkTouch(); kkSel("'+KID+'")');
  await F.run('kcPick("'+KID+'"); kcCalSet("lists","'+KID+'")');
  let q=T.html("content"); const fLists=F.D.run('kcListsHTML("'+KID+'")');
  ok("the page is the dressed page",q.indexOf('<div class="kkl" style="--kkl-col:')===0&&q===T.D.run('kkListHTML("'+KID+'")'),q.slice(0,200));
  ok("the name, the stars and \"N of M done this morning\" over a bar",/class="kkl-name">Kid A</.test(q)&&/^⭐ \d+ · \d+ of \d+ done this morning$/.test(sum(q))&&bar(q)>=0,sum(q));
  { const m=/(\d+) of (\d+)/.exec(sum(q)), st=T.D.run('JSON.stringify(kkListStat(mrIndividualHTML("'+KID+'")))');
    ok("…the numbers are the Morning list's own, and the bar is their share",!!m&&st===J({dn:+m[1],tot:+m[2]})&&bar(q)===Math.round(+m[1]/+m[2]*100),[sum(q),st,bar(q)]); }
  ok("only the Morning list is drawn — its title, its rows, no other list's",/toggleMrOpen\(/.test(q)&&!/toggleRtOpen\(/.test(q)&&ticks(q).length>0&&ticks(q).every(x=>/toggleMorningStep\(/.test(x)),ticks(q));
  ok("the buttons: one per list of today, then My corner — the same tap as before",J(tabs(q).map(t=>t.replace(/ [·✓].*$/,"").replace(/^\S+ /,"")))===J(["Morning","Afternoon","Chores","Evening","My corner"])&&/<button class="kkl-tab on" onclick="kkListSet\('morning'\)"/.test(q)&&count(q,"kkl-tab on")===1&&q.indexOf('<button class="kkl-tab kkl-corner" onclick="kcCalSet(\'today\',\'kid_a\')">\u{1F9D2} My corner</button></div></div>')>0,tabs(q));
  ok("each job's picture is set apart from its words",/<div class="sl-slot-name"><span class="kkl-pic">[^<]+<\/span>[A-Za-z]/.test(q),q.slice(q.indexOf("mr-steps"),q.indexOf("mr-steps")+400));
  ok("no Corner header, kid buttons, trophies, toggle, Study / Games or wish list",q.indexOf("’s Corner")<0&&q.indexOf("kcCalSet('month'")<0&&q.indexOf("kcCalSet('lists'")<0&&q.indexOf("kcPlayOpen(")<0&&q.indexOf("wlOpen(")<0&&q.indexOf("tsToggle(")<0&&q.indexOf("kcPick(")<0);
  ok("drawing it open left the lists' own folds as they were",folds()===folds0,[folds0,folds()]);
  { const full=T.D.run('kcChoresHTML("'+KID+'")'), cut=full.indexOf('<div class="sl-check-row');
    ok("what the lists' own page draws before its lists is drawn here too, as it is",cut>0&&q.indexOf('<div class="kc-big kkl-wrap">'+full.slice(0,cut)+'<div class="kkl-list')>0,full.slice(0,200)); }

  console.log("the navy bar stays on a person's page");
  { const top=T.html("kkl-top"), row=T.html("kiosk-kids");
    ok("on a kid's list page: the greeting and date, the app's name, the time — the All grid's own bar",top===T.D.run('kkPolishTopHTML(null,kkPolishNow())')&&/class="kkp-top"/.test(top)&&/id="kkp-hello">Good morning</.test(top)&&/id="kkp-clock">10:3\d AM</.test(top),top.slice(0,300));
    ok("it is drawn above the round name buttons, and they are still there",SRC.indexOf('<div id="kkl-top"></div>')>0&&SRC.indexOf('<div id="kkl-top"></div>')<SRC.indexOf('<div id="kiosk-kids"></div>')&&/kkSel\('kid_b'\)/.test(row)&&/kkSel\('all'\)/.test(row));
    await T.run('kkTouch(); kkSel("all")');
    ok("All: empty here (the grid carries its own bar)",T.html("kkl-top")===""&&/class="kkp-top"/.test(T.html("sl-grid")));
    await T.run('kkTouch(); kkSel("mom")');
    ok("Mom's lane: the bar",/class="kkp-top"/.test(T.html("kkl-top")));
    await T.run('kkTouch(); kkSel("'+KID+'")'); await T.run('kcCalSet("today","'+KID+'")');
    ok("a kid's full Corner: no bar",T.html("kkl-top")==="");
    await T.run('kkTouch(); kkSel("'+KID+'")');
    ok("the name again: the bar and the list page",/class="kkp-top"/.test(T.html("kkl-top"))&&T.html("content").indexOf('<div class="kkl"')===0);
    ok("the full app and the Kids' Corner link never draw it",(F.html("kkl-top")||"")===""&&(K.html("kkl-top")||"")===""); }

  console.log("the taps are the full app's taps");
  const seen={}; let allTicks=[]; const left={};
  for(const s of ["morning","afternoon","chores","evening"]){
    const w=await T.run('kkListSet("'+s+'")'); q=T.html("content");
    seen[s]=q; allTicks=allTicks.concat(ticks(q));
    ok(s+": the button writes nothing, lights up, and the page shows that list",w.length===0&&new RegExp('<button class="kkl-tab on" onclick="kkListSet\\(\''+s+'\'\\)"').test(q)&&count(q,"kkl-tab on")===1&&(s==="chores"?/of \d+ chores done$/.test(sum(q)):new RegExp("done this "+s+"$").test(sum(q))),[w,sum(q)]);
    const mine=taps(q).filter(x=>!/kkListSet\(|kcCalSet\('today'/.test(x)&&!/toggle(Mr|Rt)Open\(/.test(x));
    ok(s+": every tap on the page is one the full app's My Lists has",mine.every(x=>fLists.indexOf(x)>0),mine.filter(x=>fLists.indexOf(x)<0));
    const m=/(\d+) of (\d+)/.exec(sum(q)); left[s]=m?(+m[2]-+m[1]):0;
  }
  ok("the four lists together hold every tick of the full app's My Lists, each once",J(allTicks.slice().sort())===J(ticks(fLists).sort())&&allTicks.length>5,[allTicks.length,ticks(fLists).length]);
  ok("each button counts what is left on its list",J(tabs(q).slice(0,4))===J(["morning","afternoon","chores","evening"].map(s=>T.D.run('KKP_EMO["'+s+'"]')+" "+T.D.run('SL_SLBL["'+s+'"]')+(left[s]>0?" · "+left[s]:" ✓"))),[tabs(q),left]);
  ok("a list that is not open yet shows its own lock line and has nothing to tick",seen.afternoon.indexOf("&#128274;")<0||(ticks(seen.afternoon).length===0&&/opens at/.test(text(seen.afternoon))),text(seen.afternoon).slice(0,300));
  ok("the folds are still as they were",folds()===folds0);

  console.log("a tick");
  await T.run('kkListSet("chores")'); q=T.html("content");
  { const t=ticks(q).map(x=>x.slice(9,-1)), before=sum(q);
    ok("(the Chores list has rows to tick, none done yet — no Done group)",t.length>1&&q.indexOf("kkl-hasdone")<0&&q.indexOf('class="mr-step done')<0,t);
    const wt=await T.run(t[0]), wf=await F.run(t[0]); q=T.html("content");
    const ids=w=>J(w).replace(/adjustments\/\w+/g,"adjustments/ID");   // the bank line's id carries the clock
    ok("the tick writes, and writes exactly what the full app writes",wt.length>0&&ids(wt)===ids(wf),[wt,wf]);
    ok("the row is done, the Done group is on, the count and the bar moved, the page is still Chores",count(q,'class="mr-step done')===1&&q.indexOf('class="kkl-list kkl-steps kkl-hasdone"')>0&&sum(q)!==before&&/1 of \d+ chores done$/.test(sum(q))&&bar(q)>0&&/kkl-tab on" onclick="kkListSet\('chores'\)"/.test(q),[before,sum(q)]);
    ok("the same tap again takes the tick back, as on the full app",ticks(q).map(x=>x.slice(9,-1)).indexOf(t[0])>=0); }

  console.log("a finished list");
  await T.run('kkListSet("morning")'); q=T.html("content");
  ok("(Morning not finished: no card)",q.indexOf("kkl-card")<0);
  for(let i=0;i<12;i++){ const m=/<div class="mr-step" onclick="(toggleMorningStep\([^"]*\))"/.exec(T.html("content")); if(!m) break; await T.run(m[1]); }
  q=T.html("content");
  ok("every Morning job ticked: the calm card, the bar full, the button reads ✓",/<div class="kkl-card[^>]*><b>\S+ Morning done<\/b>/.test(q)&&bar(q)===100&&/Morning ✓/.test(tabs(q)[0])&&T.D.run('morningComplete("'+KID+'",_todayDay)')===true,[sum(q),tabs(q)]);
  ok("…the card offers the next list that is not done, and the done rows are still there to un-tick",/<button onclick="kkListSet\('(afternoon|chores|evening)'\)">Next: /.test(q)&&ticks(q).length>0&&q.indexOf("kkl-hasdone")<0,text(q).slice(0,300));
  { const m=/<button onclick="(kkListSet\('[a-z]+'\))">Next: /.exec(q); await T.run(m[1]); const q2=T.html("content");
    ok("Next opens that list",new RegExp('kkl-tab on" onclick="'+m[1].replace(/[()']/g,"\\$&")).test(q2)); }
  ok("the folds: only what the ticks themselves fold (a finished Morning folds itself, as always)",J(JSON.parse(folds())[1])===J(JSON.parse(folds0)[1]),[folds0,folds()]);

  console.log("the picked list and the clock");
  await T.run('kkListSet("evening")');
  ok("(Evening picked at 10:30 AM)",/kkl-tab on" onclick="kkListSet\('evening'\)"/.test(T.html("content")));
  T.clock.now+=60000; T.paint();
  ok("a minute later, still Evening",/kkl-tab on" onclick="kkListSet\('evening'\)"/.test(T.html("content")));
  T.clock.now+=T.D.get("KK_IDLE_MS")+1000; T.D.run("kkTouch()"); T.paint();
  ok("after the console's idle time: back to the clock's list",/kkl-tab on" onclick="kkListSet\('morning'\)"/.test(T.html("content"))&&T.D.get("kkListPick")===null);
  await T.run('kkListSet("chores")'); await T.run('kkTouch(); kkSel("'+KID2+'")'); q=T.html("content");
  ok("another name: that kid's page, on the clock's list",/class="kkl-name">Kid B</.test(q)&&/kkl-tab on" onclick="kkListSet\('morning'\)"/.test(q)&&/kcCalSet\('today','kid_b'\)/.test(q));
  await T.run('kcCalSet("today","'+KID2+'")');
  ok("My corner: the kid's full Kids' Corner, as before",T.D.get("kkQuickKid")===null&&T.html("content").indexOf("’s Corner")>0&&T.html("content").indexOf('class="kkl')<0);

  console.log("the full app and the Kids' Corner link are not dressed");
  for(const X of [F,K]){ await X.run('kcPick("'+KID+'"); kcCalSet("lists","'+KID+'")'); const h=X.html("content");
    ok(X.link+": ✅ My Lists is the plain page, every list on it",h.indexOf('class="kkl')<0&&h.indexOf("kkListSet(")<0&&/\d+ of \d+ lists done/.test(text(h))&&h.indexOf("My school cards")>0); }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

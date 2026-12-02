/*
 * test_nb_late_box.js — NBLATEBOX: a Morning Notebook laid past the school end falls to "didn't fit today".
 * Her pick 2026-12-01 ("Send it to the box"): a kid finished the Morning list after school end, dsAutoStart wrote that time as
 * the kid's day start, dsRetime laid the Morning Notebook there — and _mlFinished's #66 "assumed" rule (an unchecked notebook
 * whose slot has come reads as done) kept it out of the 🌙 END-OF-DAY CUT, so it sat on the timeline after the Closing Notebook.
 * The cut's own past-the-end test now covers today's assumed Morning Notebook too. Display only.
 * Replays on the made-up demo family (kid_a … kid_d), two devices on ONE in-memory database: A = this tree, B = "the app before" =
 * this tree with the NBLATEBOX block cut out. Lays compared = dsDoneAtTime(mlQueueLay(dsRetime(tasks))), what the Schedule draws,
 * then the Schedule's own timeline / "didn't fit today" split.
 *   1 a day start after the school end: the notebook is in the box; the Closing Notebook stays on the timeline; every other card
 *     identical to the app before (times and flags)
 *   2 a day start before the end: byte-identical
 *   3 no day start (the notebook inside the day): byte-identical at five clock times, school hours to evening
 *   4 a checked notebook after a late start: byte-identical (done cards show at their real time)
 *   5 a Mom-required notebook after a late start: byte-identical (it already falls with the movable cards)
 *   6 a short day from Settings (schoolDay.byDate): the notebook follows that day's end
 *   7 what the box means downstream: the day-done gate (rtSchoolworkDone) skips the open late notebook like any fallen card
 *     (her answer 2026-12-02: "No, follow my rule" — the boxed notebook does not hold the day open; this case pins it)
 * run: node test_nb_late_box.js        (HOUSE_INDEX=<file> runs it against another copy of the app)
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,900)+")":"")); } };
const J=x=>JSON.stringify(x);
const IDX=process.env.HOUSE_INDEX||path.join(__dirname,"index.html"), SRC=fs.readFileSync(IDX,"utf8");
// ── the app before: the NBLATEBOX block cut out (absent → this copy is already "before", and case 1 must fail) ──
const BS=SRC.indexOf("    // NBLATEBOX_START"), BE=SRC.indexOf("// NBLATEBOX_END");
const BEFORE=(()=>{ if(BS<0||BE<0) return IDX; const s=SRC.slice(0,BS)+SRC.slice(SRC.indexOf("\n",BE)+1);
  if(/NBLATEBOX/.test(s)) throw new Error("the app before still has NBLATEBOX");
  const t=path.join(os.tmpdir(),"nblb_before_"+process.pid+".html"); fs.writeFileSync(t,s); return t; })();
const toMin=s=>{ const m=/(\d+):(\d+)\s*([AP]M)/i.exec(s||""); if(!m) return null; return (+m[1]%12+(m[3].toUpperCase()==="PM"?12:0))*60+ +m[2]; };
const fm=m=>((Math.floor(m/60)+11)%12+1)+":"+String(m%60).padStart(2,"0")+" "+(m>=720?"PM":"AM");
const ISO="2026-11-11", DN="wednesday", K="kid_a";
const hm=m=>{ const d=new Date(ISO+"T12:00:00"); d.setHours(Math.floor(m/60),m%60,0,0); return d.getTime(); };
async function mkWorld(){
  const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
  const clock=S.makeClock(new Date(2026,10,8,0,0,30).getTime()); clock.boot=clock.now; const sched=S.makeScheduler(clock); const db=S.makeDb(FX.db,clock,sched);
  const flush=ms=>sched.run(clock.now+(ms==null?3000:ms));
  const A=S.bootDevice({name:"A",dev:"dev_a",db,clock,sched,family:FX.family,indexPath:IDX}); A.momOn(); await flush(500); A.fn("dayRollCheck")(); await flush(90000);
  const B=S.bootDevice({name:"B",dev:"dev_b",db,clock,sched,family:FX.family,indexPath:BEFORE}); B.momOn(); await flush(5000);
  clock.now=hm(1); A.fn("dayRollCheck")(); B.fn("dayRollCheck")(); await flush(60000);
  const base=JSON.parse(J(A.get("weekData.tasks")));
  const rules0=JSON.parse(J(A.get("rulesData")));
  // one case = the same board on both devices, pinned (no flush after, so nothing overwrites it)
  const pin=(D,c)=>{ D.set("weekData.tasks",JSON.parse(J(c.tasks||base))); D.set("checked",JSON.parse(J(c.checked||{}))); D.set("claimed",{});
    D.set("dayStarts",c.ds?{[DN]:{[K]:c.ds}}:{}); D.set("rulesData",JSON.parse(J(c.rules||rules0))); D.set("_mlNowOverride",c.now); };
  const lay=D=>D.run("dsDoneAtTime(mlQueueLay(dsRetime(weekData.tasks)))");
  // renderSchedule's split (index.html, the `offToday` lines): open _offDay/_dayDrop cards go to the box, the rest to the timeline
  const split=(D,L,who)=>{ const ck=D.get("checked"), eff=D.fn("effectiveDay");
    const all=L.filter(t=>t&&eff(t)===DN&&(!who||t.who===who)&&!String(t.id).endsWith("_c")&&!t._eowOverflow);
    const off=all.filter(t=>(t._offDay||t._dayDrop)&&!ck[t.id]); return {tl:all.filter(t=>off.indexOf(t)<0),off}; };
  const run=c=>{ clock.now=hm(c.now); pin(A,c); pin(B,c); const a=lay(A), b=lay(B); return {a,b,sa:split(A,a,K),sb:split(B,b,K),A,B}; };
  return {A,B,base,rules0,run,clock};
}
const isNB=t=>t&&t.who===K&&t.day===DN&&t.subjectKey==="morning_nb";
const isCl=t=>t&&t.who===K&&t.day===DN&&t.subjectKey==="closing_nb";
const strip=L=>L.map(t=>{ if(!isNB(t)) return t; const o=Object.assign({},t); delete o._offDay; return o; });
(async()=>{
console.log("0. the change is one marked block in the END-OF-DAY CUT");
{ ok("NBLATEBOX_START/END present once each", SRC.split("// NBLATEBOX_START").length===2&&SRC.split("// NBLATEBOX_END").length===2);
  const cut=SRC.indexOf("// 🌙 END-OF-DAY CUT"), fam=SRC.indexOf("// 🏡 FAMCUT");
  ok("the block sits inside the cut, before FAMCUT", cut>0&&BS>cut&&BS<fam);
  ok("the block reuses the cut's own test (closing minutes reserved) and only reads _mlFinished's \"assumed\"",
    BS>0&&/_mlFinished\(c\.id,c\)!=="assumed"/.test(SRC.slice(BS,BE))&&/>endMin-\(_mlCbRes\[c\.who\]\|\|0\)/.test(SRC.slice(BS,BE)));
}
const w=await mkWorld();
const nb=w.base.find(isNB), cl=w.base.find(isCl);
ok("the demo family's kid_a has a Morning and a Closing Notebook on "+DN+", neither Mom-required", !!nb&&!!cl&&nb.mom!=="required", {nb:nb&&nb.time,cl:cl&&cl.time});
const end=toMin(((w.rules0.schoolDay||{}).defaultEnd)||"4:15 PM");
console.log("   school end "+fm(end)+" · notebook "+(nb&&nb.time)+" · closing "+(cl&&cl.time));

console.log("\n1. a day start after the school end: the notebook goes to the box; nothing else changes");
for(const [ds,now] of [[end+35,end+35],[end+35,end+41],[end+35,end+100],[end-3,end+5]]){
  const r=w.run({ds:fm(ds),now}); const label="day start "+fm(ds)+", now "+fm(now);
  const na=r.a.find(isNB), nbB=r.b.find(isNB);
  ok(label+": the notebook is laid at the day start and flagged _offDay (the app before: not flagged)", na&&toMin(na.time)===ds&&na._offDay===true&&!nbB._offDay, {a:na&&[na.time,na._offDay],b:nbB&&[nbB.time,nbB._offDay]});
  ok(label+": Schedule — the notebook is in the box, not on the timeline", r.sa.off.some(isNB)&&!r.sa.tl.some(isNB)&&r.sb.tl.some(isNB));
  ok(label+": the Closing Notebook stays on the timeline", r.sa.tl.some(isCl)&&!r.sa.off.some(isCl));
  ok(label+": the box holds one more card than before, and it is the notebook", r.sa.off.length===r.sb.off.length+1);
  ok(label+": every other card of every kid is byte-identical to the app before (time and flags)", J(strip(r.a))===J(r.b));
}

console.log("\n2. a day start before the end: byte-identical");
for(const [ds,now] of [["9:40 AM","10:00 AM"],["10:30 AM","11:15 AM"],["1:00 PM","1:30 PM"],[fm(end-40),fm(end-30)]]){
  const r=w.run({ds,now:toMin(now)}); ok("day start "+ds+", now "+now+": lay byte-identical, notebook on the timeline", J(r.a)===J(r.b)&&r.sa.tl.some(isNB));
}

console.log("\n3. no day start (the notebook inside the day): byte-identical");
for(const now of ["9:30 AM","12:15 PM","2:45 PM",fm(end+30),"7:00 PM"]){
  const r=w.run({now:toMin(now)}); ok("now "+now+": lay byte-identical, notebook at "+nb.time+" on the timeline", J(r.a)===J(r.b)&&r.sa.tl.some(isNB)&&!r.a.find(isNB)._offDay);
}

console.log("\n4. a checked notebook after a late start: byte-identical");
{ const r=w.run({ds:fm(end+35),now:end+60,checked:{[nb.id]:hm(end+40)}});
  ok("lay byte-identical and the checked notebook is not in the box", J(r.a)===J(r.b)&&!r.sa.off.some(isNB)&&r.sa.tl.some(isNB)); }

console.log("\n5. a Mom-required notebook after a late start: byte-identical");
{ const T=JSON.parse(J(w.base)); T.find(isNB).mom="required";
  const r=w.run({tasks:T,ds:fm(end+35),now:end+40});
  ok("lay byte-identical (it falls to the box in both, with the movable cards)", J(r.a)===J(r.b)&&r.sa.off.some(isNB)&&r.sb.off.some(isNB)); }

console.log("\n6. a short day from Settings (schoolDay.byDate): the notebook follows that day's end");
{ const R=JSON.parse(J(w.rules0)); R.schoolDay=Object.assign({},R.schoolDay,{byDate:{[ISO]:{start:"9:00 AM",end:"1:00 PM"}}});
  const r=w.run({rules:R,ds:"1:50 PM",now:toMin("2:00 PM")}), na=r.a.find(isNB);
  ok("short day ends 1:00 PM, day start 1:50 PM: the notebook is in the box (the app before: on the timeline)", na&&na._offDay===true&&r.sa.off.some(isNB)&&r.sb.tl.some(isNB));
  ok("…and every other card is byte-identical", J(strip(r.a))===J(r.b));
  const r2=w.run({ds:"1:50 PM",now:toMin("2:00 PM")});
  ok("the same day start on a full day (ends "+fm(end)+"): byte-identical, notebook on the timeline", J(r2.a)===J(r2.b)&&r2.sa.tl.some(isNB)); }

console.log("\n7. downstream: the day-done gate (rtSchoolworkDone) skips the open late notebook like any card that fell off");
{ // every kid_a card of the day checked except the notebook; late start
  const ck={}; w.base.filter(t=>t.who===K&&t.day===DN&&!isNB(t)&&!String(t.id).endsWith("_c")).forEach(t=>{ ck[t.id]=hm(end+20); });
  const c={ds:fm(end+35),now:end+40,checked:ck};
  const sw=D=>{ D.set("_rtSwLay",null); D.set("_rtSwKey",""); return D.fn("rtSchoolworkDone")(K,DN); };
  const r=w.run(c); const a=sw(r.A), b=sw(r.B);
  ok("all else checked, notebook open past the end: day done (the app before: held open by the notebook)", a===true&&b===false, {a,b});
  const c2=Object.assign({},c,{ds:null,now:toMin("2:00 PM")}); const r2=w.run(c2);
  ok("all else checked, notebook open INSIDE the day (no day start): unchanged — still holds the day open", sw(r2.A)===false&&sw(r2.B)===false);
}

try{ if(BEFORE!==IDX) fs.unlinkSync(BEFORE); }catch(e){}
console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);
})().catch(e=>{ console.error(e); try{ if(BEFORE!==IDX) fs.unlinkSync(BEFORE); }catch(_){} process.exit(1); });

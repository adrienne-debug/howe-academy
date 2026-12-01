/*
 * test_clean_hour.js — 🧽 CLEANHOUR: 🧽 Cleaning… ▸ Cleaning hour (Household by room, step 8; DESIGN_household_rooms_2026-11-15 §4.6;
 * her answers 2026-11-30: pick 1A — the hour starts now and every kid in it starts school again at the hour's end, through each kid's
 * "ready at" (<WK>/dayStart; the Mom loop reads it since MLDSFLOOR); saved at household/cleanhour/<iso>; small choices 4–12).
 * The WHOLE app runs per device (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d) with two extra weekly chores to hand
 * out (dust the shelves, wipe the windows). The kids play Monday's cards off in order (mid-card when the hour starts).
 *   A · a played morning, plan preview: the sheet (who's in, rooms, plan, the line), 📨 Send = ONE multi-path update; after it each
 *       kid's open cards lay from the hour's end — own cards in the same order, nothing stacked, lunch stepped over, Closing Notebook
 *       last; the "won't fit" number is the real lay's; the saved week never changes; the kids' lists; Mom's own cards not moved
 *   B · an extra row's check-off pays the doer exactly the chore's stars, once; un-check takes back exactly that
 *   C · ↩ Undo: every day start back (removed, or a kid's earlier real "ready at"), the lay back to before, the saved week
 *       byte-identical, checked rows stay done and paid, unchecked ones go
 *   D · a late-afternoon hour: stopped at the day's end, the "won't fit" number = the lay's cards past the end
 *   E · plan ON: a chore on the day's plan shows once (the kid's own plan row) and pays once; plan off works too
 *   F · Dad with his code: open, send, undo (by:"dad"); a kid's device and a Dad link without the code: every tap refuses; dryrun
 *   G · the schedule code is untouched: DAYSTART, RUNDISP (runDisplacement) and RELAY (relayWeek) carry nothing of the hour
 * run: node test_clean_hour.js
 */
"use strict";
const fs=require("fs"), path=require("path");
const W=require(path.join(__dirname,"test_fixtures","house_world.js"));
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,900)+")":"")); } };
const J=x=>JSON.stringify(x), clone=x=>JSON.parse(J(x));
const SRC=fs.readFileSync(process.env.HOUSE_INDEX||path.join(__dirname,"index.html"),"utf8");   // HOUSE_INDEX: another copy (a mutation check)
const ISO="2026-11-16", DN="monday";
const toMin=s=>{ const m=/(\d+):(\d+)\s*([AP]M)/i.exec(s||""); if(!m) return null; return (+m[1]%12+(m[3].toUpperCase()==="PM"?12:0))*60+ +m[2]; };
const fm=m=>((Math.floor(m/60)+11)%12+1)+":"+String(m%60).padStart(2,"0")+" "+(m>=720?"PM":"AM");
const K=o=>Object.assign({src:{kind:"routine"},status:"active",area:"cleaning",verdict:"",note:"",level:1},o);
function household(mode,more){ const h=W.household(mode); Object.assign(h.jobs,more||{}); Object.assign(h.jobs,{
  x_dust:K({label:"Dust the den shelves",emoji:"🪶",who:"kid_a",slot:"chores",cad:"wk:4",minutes:10,pts:8,can:["kid_a","kid_b"],room:"living",order:7,lastDone:"2026-11-06"}),
  x_win:K({label:"Wipe the porch windows",emoji:"🪟",who:"kid_b",slot:"chores",cad:"wk:2",minutes:15,pts:12,can:["kid_b","kid_a","kid_c"],room:"entry",order:3,lastDone:"2026-11-04"}) }); return h; }
async function scene(mode,o){ o=o||{};
  const w=await W.world({mode,household:household(mode,o.jobs),tree:o.tree}); await w.at(2026,11,16,8,0);
  const M=w.boot("M","devM",{mom:true}), Kd=w.boot("K","devK"); Kd.run("kcKid='kid_a';1");
  const D=w.boot("D","devD"); D.run("HA_LS.setItem('ha_kiosk','dad');dadUnlocked=true;1");
  const L=w.boot("L","devL"); L.run("HA_LS.setItem('ha_kiosk','dad');dadUnlocked=false;1");
  await w.flush(); const WK=M.get("WK");
  const s={w,M,Kd,D,L,WK,last:{}};
  s.ck=()=>w.get(WK+"/checked")||{};
  s.play=async upto=>{ const ck=s.ck(); const cards=M.tasks().filter(t=>t.day===DN&&!String(t.id).endsWith("_c")&&!ck[t.id]&&toMin(t.time)!=null).sort((a,b)=>toMin(a.time)-toMin(b.time)||String(a.id).localeCompare(b.id));
    for(const t of cards){ const e=toMin(t.time)+(+t.dur||20); if(e>upto) continue; const at=new Date(2026,10,16,Math.floor(e/60),e%60).getTime(); if(at>w.clock.now) w.clock.now=at; if(M.fn("finalizeDone")(t.id,M.fn("nowTs")())!==false) s.last[t.who]=e; await w.flush(3000); } };
  s.at=async m=>{ w.clock.now=new Date(2026,10,16,Math.floor(m/60),m%60).getTime(); await w.flush(3000); };
  s.lay=(d)=>(d||M).fn("mlQueueLay")((d||M).fn("getActiveTasks")());
  s.open=(L,k)=>{ const ck=s.ck(); return L.filter(t=>t&&t.who===k&&t.day===DN&&!String(t.id).endsWith("_c")&&!t._eowOverflow&&!t._dayDrop&&!/lunch/i.test(t.title||"")&&toMin(t.time)!=null&&!ck[t.id]).sort((a,b)=>toMin(a.time)-toMin(b.time)).map(t=>({id:t.id,at:toMin(t.time),dur:+t.dur||20,key:t.subjectKey||t.famItem||"",mom:t.mom==="required"})); };
  s.all=(L,k)=>L.filter(t=>t&&t.who===k&&t.day===DN&&!String(t.id).endsWith("_c")&&!t._eowOverflow&&!t._dayDrop&&!/lunch/i.test(t.title||"")&&toMin(t.time)!=null).sort((a,b)=>toMin(a.time)-toMin(b.time));
  s.stacked=(L,kids)=>{ const out=[]; kids.forEach(k=>{ const o=s.open(L,k); for(let i=1;i<o.length;i++) if(o[i].at<o[i-1].at+o[i-1].dur) out.push(k+" "+o[i-1].key+"/"+o[i].key); }); return out; };
  s.adj=k=>{ const a=w.get("bank/"+k+"/adjustments")||{}; return Object.keys(a).map(x=>a[x].amount||0).reduce((p,q)=>p+q,0); };
  return s;
}
const KIDS=["kid_a","kid_b","kid_c","kid_d"];
const G=f=>{ try{ return f(); }catch(e){ return false; } };   // a check that reads a missing field fails as a check, not as a crash
(async()=>{
console.log("A · a played morning (plan preview): Mom sends a 1-hour cleaning hour at 9:45");
const s=await scene("preview"); const {w,M,Kd,D,L,WK}=s;
await s.play(toMin("9:40 AM")); await s.at(toMin("9:45 AM"));
M.run("dsStartNow('kid_b')"); await w.flush(); M.run("dayStarts[_todayDay].kid_b='9:10 AM';1"); w.get; M.run("db.ref(WK+'/dayStart/'+_todayDay+'/kid_b').set('9:10 AM')"); await w.flush();   // kid_b's real "ready at" this morning (her morning list done at 9:10)
const L0=s.lay(), tasks0=J(w.get(WK+"/tasks")), ds0=clone(w.get(WK+"/dayStart")||{});
const mid=KIDS.filter(k=>s.open(L0,k).length&&s.last[k]); ok("the kids are mid-morning: three of them have checked cards and still have open ones", mid.length>=3, s.last);
const m0=w.mark(); M.run("ckOpen=true;1"); const d0=M.run("JSON.stringify(ckHOpen())");
ok("open: nothing written yet", w.since(m0).length===0);
const dr=JSON.parse(d0); ok("who's in by default: every school kid not off today; Mom and Dad unticked; all rooms; 1 hour", J(Object.keys(dr.who).sort())===J(KIDS)&&!dr.who.mom&&!dr.who.dad&&dr.mins===60&&Object.keys(dr.rooms).length===M.run("hhRoomList().length"), dr);
const sheet=M.run("ckBtnHTML()");
ok("the sheet: length, who's in, rooms, each person's list, 📨 Send it, 🔁 Rebuild", /🧽 Cleaning hour — yours to change, then send/.test(sheet)&&/ckHSet\('mins',30\)/.test(sheet)&&/ckHSet\('who','mom'\)/.test(sheet)&&/ckHSet\('room','living'\)/.test(sheet)&&/onclick="ckHSend\(\)"/.test(sheet)&&/ckHSet\('rebuild'\)/.test(sheet));
const b=JSON.parse(M.run("JSON.stringify(ckHBuild(ckHDraft,'"+ISO+"'))"));
ok("the extras: the two weekly chores, to someone who can (the dust to kid_a or kid_b, the windows to kid_b, kid_a or kid_c)", !!b.plan.x_dust&&!!b.plan.x_win&&["kid_a","kid_b"].includes(b.plan.x_dust.who)&&["kid_b","kid_a","kid_c"].includes(b.plan.x_win.who), b.plan);
const onAny=JSON.parse(M.run("JSON.stringify((function(){ const o={}; ckHPeople().forEach(function(w){ hhCleanRows(w,'"+ISO+"',_todayDay).forEach(function(r){ o[r.id]=w; }); }); return o; })())"));
ok("nothing on anyone's own list today is handed out again", Object.keys(b.plan).every(id=>!onAny[id])&&Object.keys(onAny).length>=4, [Object.keys(b.plan),onAny]);
ok("each person's minutes stay within the hour", Object.keys(b.left).every(k=>b.left[k]>=0), b.left);
const line=(sheet.match(/School starts again at [^<]*/)||[""])[0];
ok("the line: school starts again at 10:45 for the kids, how many cards won't fit, kids see nothing until sent", /School starts again at 10:45 AM for /.test(line)&&/(won’t fit before the day’s end|Every card still fits)/.test(line)&&/The kids see nothing until you send/.test(line), line);
ok("kid_b's real 9:10 start is earlier than 10:45, so kid_b is in the line too", /kid_b|Kid B|B\b/.test(line)||M.run("_ckHSchoolKids(ckHDraft,'"+ISO+"',"+toMin("10:45 AM")+").indexOf('kid_b')>=0"));
ok("before send: no kid sees a cleaning hour", Kd.run("ckHShows('kid_a')")===false&&!/Cleaning hour/.test(Kd.run("ckHPanelHTML('kid_a')")));
const nSheet=(()=>{ const m=line.match(/(\d+) cards? won’t fit/); return m?+m[1]:0; })();
const m1=w.mark(); const sent=G(()=>M.run("ckHSend()")); await w.flush(); const ws=w.since(m1);
ok("📨 Send: ONE multi-path update, no whole-node set", ws.length===1&&ws[0].op==="update"&&!ws[0].whole, ws.map(l=>[l.op,l.path,l.n]));
const keys=(ws[0]&&ws[0].keys||[]).slice().sort();
const want=["household/cleanhour/"+ISO+"/by","household/cleanhour/"+ISO+"/ds","household/cleanhour/"+ISO+"/end","household/cleanhour/"+ISO+"/mins","household/cleanhour/"+ISO+"/plan","household/cleanhour/"+ISO+"/rooms","household/cleanhour/"+ISO+"/sent","household/cleanhour/"+ISO+"/start","household/cleanhour/"+ISO+"/undone","household/cleanhour/"+ISO+"/who"].concat(KIDS.filter(k=>s.open(L0,k).length||true).map(k=>WK+"/dayStart/monday/"+k)).sort();
ok("…its paths: the record's fields and one day start per school kid in the hour", J(keys)===J(want), keys);
const R=w.get("household/cleanhour/"+ISO)||{};
ok("the record: start 9:45, end 10:45, 60 min, by mom, the kids, the plan, ds keeps each old start (kid_b 9:10, others none)", G(()=>R.start===toMin("9:45 AM")&&R.end===toMin("10:45 AM")&&R.mins===60&&R.by==="mom"&&J(Object.keys(R.who).sort())===J(KIDS)&&R.ds.kid_b.prev==="9:10 AM"&&R.ds.kid_a.prev===false&&R.ds.kid_a.set==="10:45 AM"&&!!R.plan.x_dust), R);
ok("every kid's day start is now 10:45 AM", KIDS.every(k=>w.get(WK+"/dayStart/monday/"+k)==="10:45 AM"));
const L1=s.lay();
KIDS.forEach(k=>{ const o=s.open(L1,k), o0=s.open(L0,k); if(!o0.length) return;
  ok(k+": every open card from 10:45 (school starts again at the hour's end)", o.every(r=>r.at>=toMin("10:45 AM")), o.map(r=>fm(r.at)+" "+r.key));
  const own=x=>x.filter(r=>!r.mom).map(r=>r.id); ok(k+": own cards in the same order as before the hour", J(own(o))===J(own(o0)), [own(o0),own(o)]);
  const a=s.all(L1,k); ok(k+": Closing Notebook last", /closing/i.test(a[a.length-1].subjectKey||""), a.map(t=>t.subjectKey));
  ok(k+": nothing inside lunch (12:00–12:45)", o.every(r=>r.at+r.dur<=toMin("12:00 PM")||r.at>=toMin("12:45 PM"))); });
ok("nothing stacked", s.stacked(L1,KIDS).length===0, s.stacked(L1,KIDS));
const end=M.run("dtDay(_todayDay,'"+ISO+"').e"), nLay=KIDS.reduce((a,k)=>a+s.open(L1,k).filter(r=>r.at+r.dur>end).length,0);
ok("the sheet's “won't fit” number ("+nSheet+") is the lay's: open cards ending after "+fm(end), nSheet===nLay, [nSheet,nLay]);
ok("the saved week is untouched", J(w.get(WK+"/tasks"))===tasks0);
ok("the kid's device: the hour's list at the top, with their own rows and the extras", Kd.run("ckHShows('kid_a')")===true&&/🧽 Cleaning hour · .* · until 10:45 AM/.test(Kd.run("ckHPanelHTML('kid_a')")));
ok("…and the Afternoon/House lists open for them now (as Go clean opens them)", Kd.run("rtAvailable('afternoon','kid_a',_todayDay)")===true);
ok("the button says the hour; the sheet offers ↩ Undo", (M.run("ckOpen=true;1"),/🧽 Cleaning hour until 10:45 AM/.test(M.run("ckBtnHTML()"))&&/onclick="ckHUndo\(\)"/.test(M.run("ckBtnHTML()"))));
ok("Mom not in the hour: no Mom list; her own cards not moved (no day start for her)", M.run("ckHShows('mom')")===false&&!w.get(WK+"/dayStart/monday/mom"));

console.log("\nB · an extra row's check-off pays exactly the chore's stars, once");
const xa=Object.keys(R.plan||{}).find(id=>R.plan[id].who==="kid_a")||Object.keys(R.plan||{x_dust:{who:"kid_a"}})[0], xw=G(()=>R.plan[xa].who)||"kid_a", pts=w.get("household/jobs/"+xa+"/pts");
const Kx=w.boot("Kx","devKx"); Kx.run("kcKid='"+xw+"';1"); await w.flush();
const b0=s.adj(xw), mb=w.mark(); Kx.run("ckHCheck('"+ISO+"','"+xa+"')"); await w.flush();
ok(xw+" checks "+xa+": +"+pts+" ⭐ exactly; done/"+xa+" saved; lastDone today", s.adj(xw)-b0===pts&&w.get("household/cleanhour/"+ISO+"/done/"+xa+"/pts")===pts&&w.get("household/jobs/"+xa+"/lastDone")===ISO, [s.adj(xw)-b0,pts]);
ok("…no whole-node set among its writes", w.since(mb).every(l=>!l.whole), w.since(mb).map(l=>[l.op,l.path]));
Kx.run("ckHCheck('"+ISO+"','"+xa+"')"); await w.flush();
ok("un-check: exactly that taken back, the done mark and lastDone gone", s.adj(xw)===b0&&!w.get("household/cleanhour/"+ISO+"/done/"+xa)&&w.get("household/jobs/"+xa+"/lastDone")!==ISO);
Kx.run("ckHCheck('"+ISO+"','"+xa+"')"); await w.flush(); ok("checked again: paid once more, once", s.adj(xw)-b0===pts);
{ const dev=xw==="kid_a"?w.boot("Kb","devKb"):Kd; if(xw==="kid_a") dev.run("kcKid='kid_b';1"); const other=Object.keys(R.plan||{}).find(id=>R.plan[id].who!==(xw==="kid_a"?"kid_b":"kid_a"));
  const m=w.mark(); const r=other?dev.run("ckHCheck('"+ISO+"','"+other+"')"):"none"; ok("another kid's device can't check "+xw+"'s extra row ("+other+"): refused, nothing written", !!other&&r===null&&w.since(m).length===0, [other,r]); }

console.log("\nC · ↩ Undo");
const unchecked=Object.keys(R.plan).filter(id=>id!==xa), mu=w.mark(); const u=M.run("ckHUndo()"); await w.flush(); const wu=w.since(mu);
ok("Undo: ONE multi-path update", wu.length===1&&wu[0].op==="update", wu.map(l=>[l.op,l.path,l.keys]));
ok("every day start back: kid_b's 9:10 AM, the others removed", J(w.get(WK+"/dayStart")||{})===J(ds0)&&w.get(WK+"/dayStart/monday/kid_b")==="9:10 AM"&&!w.get(WK+"/dayStart/monday/kid_a"), [w.get(WK+"/dayStart"),ds0]);
ok("the lay is back to before the hour, card for card", J(s.lay())===J(L0));
ok("the saved week byte-identical throughout", J(w.get(WK+"/tasks"))===tasks0);
const R2=w.get("household/cleanhour/"+ISO)||{};
ok("the checked row stays done and paid; the unchecked rows are gone; undone stamped", G(()=>!!R2.plan[xa]&&!!R2.done[xa]&&unchecked.every(id=>!R2.plan[id])&&!!R2.undone&&s.adj(xw)-b0===pts), R2);
ok("the kids' lists are gone; the button is back to 🧽 Cleaning…", Kd.run("ckHShows('kid_a')")===false&&/>🧽 Cleaning… ▴</.test(M.run("ckBtnHTML()")));
ok("a second Undo does nothing", M.run("ckHUndo()")===null);
{ const m=w.mark(), b1=s.adj(xw); const r=Kx.run("ckHCheck('"+ISO+"','"+xa+"')"); await w.flush();
  ok("after Undo the checked row can't be un-checked (or checked again): refused, its stars and done mark stay", r===null&&w.since(m).length===0&&s.adj(xw)===b1&&!!w.get("household/cleanhour/"+ISO+"/done/"+xa), [r,w.since(m).map(l=>l.path)]); }

console.log("\nD · a late-afternoon hour stops at the day's end");
{ const t=await scene("preview"); await t.play(toMin("9:30 AM")); await t.at(toMin("2:45 PM"));
  t.M.run("ckOpen=true;ckHOpen();1"); const sh=t.M.run("ckBtnHTML()"), ln=(sh.match(/School starts again at [^<]*/)||[""])[0], n=(ln.match(/(\d+) cards? won’t fit/)||[0,0])[1]|0;
  ok("the sheet: school starts again at 3:30 PM (the day's end), the hour stopped at 45 min", /School starts again at 3:30 PM/.test(ln)&&/The hour stops at the day’s end: 45 min/.test(ln), ln);
  t.M.run("ckHSend()"); await t.w.flush(); const r=t.w.get("household/cleanhour/"+ISO)||{}, e=t.M.run("dtDay(_todayDay,'"+ISO+"').e");
  ok("saved: 2:45 → 3:30, 45 min (never past the day's end)", r.start===toMin("2:45 PM")&&r.end===e&&r.mins===45, r);
  const L=t.lay(), nl=KIDS.reduce((a,k)=>a+t.open(L,k).filter(x=>x.at+x.dur>e).length,0);
  ok("the “won't fit” number ("+n+") = the lay's cards past 3:30 ("+nl+"), and there are some", n===nl&&n>0, [n,nl]);
  ok("nothing stacked", t.stacked(L,KIDS).length===0, t.stacked(L,KIDS));
}

console.log("\nE · plan ON: a chore on the day's plan shows once and pays once; plan off works too");
for(const mode of ["on","off"]){ const t=await scene(mode); await t.play(toMin("9:40 AM")); await t.at(toMin("9:45 AM"));
  if(mode==="on") ok("on: the plan is ON", t.M.run("hdOn()")===true);
  t.M.run("ckHOpen();ckHSend();1"); await t.w.flush(); const r=t.w.get("household/cleanhour/"+ISO);
  ok(mode+": sent; school starts again at 10:45", !!r&&r.end===toMin("10:45 AM")&&t.w.get(t.WK+"/dayStart/monday/kid_a")==="10:45 AM");
  const own=JSON.parse(t.Kd.run("JSON.stringify(ckHOwn('kid_a','"+ISO+"',ckHRec('"+ISO+"').rooms).map(function(x){ return {id:x.id,on:x.on,pts:x.fall!=null?x.fall:x.pts,done:x.done,label:x.label}; }))"));
  const p=t.Kd.run("ckHPanelHTML('kid_a')"), ex=Object.keys(r.plan||{});
  ok(mode+": every job on kid_a's hour list once (own rows and extras never share a job)", own.length>0&&own.every(x=>ex.indexOf(x.id)<0)&&own.every(x=>p.split(">"+x.label+"<").length===2), [own,ex]);
  const row=own.find(x=>!x.done&&x.pts>0); if(row){ const b0=t.adj("kid_a"); t.Kd.run(row.on); await t.w.flush(); const b1=t.adj("kid_a");
    ok(mode+": checking an own row from the hour's list = the normal check-off, paid once ("+row.pts+" ⭐)", b1-b0===row.pts&&t.Kd.run("ckHOwn('kid_a','"+ISO+"',ckHRec('"+ISO+"').rooms).find(function(x){ return x.id==='"+row.id+"'; }).done")===true, [b1-b0,row]);
    t.Kd.run(row.on); await t.w.flush(); ok(mode+": un-check takes exactly that back", t.adj("kid_a")===b0); }
  else ok(mode+": an own row to check", false, own);
  t.M.run("ckUnlock()"); await t.w.flush();   // Go clean on as well: the hour's list must still be the only list
  const kc=t.Kd.run("kcChoresHTML('kid_a')");
  ok(mode+": Kids' Corner with Go clean also on: the hour's list, not the Go clean panel beside it", /🧽 Cleaning hour · /.test(kc)&&!/🧽 Go clean · /.test(kc), kc.slice(0,300));
  t.M.run("ckUnlock()"); await t.w.flush();
}

console.log("\nF · Dad with his code; nobody else; dryrun");
{ const t=await scene("preview"); await t.play(toMin("9:40 AM")); await t.at(toMin("9:45 AM")); const m=t.w.mark();
  const refuse=d=>[d.run("ckHOpen()"),d.run("ckHSend()"),d.run("ckHUndo()"),d.run("ckHSet('mins',30)"),d.run("ckHGive('x_dust','kid_a')")];
  ok("a kid's device and a Dad link without his code: every tap refuses, nothing written, no sheet", J(refuse(t.Kd))===J([null,null,null,null,null])&&J(refuse(t.L))===J([null,null,null,null,null])&&t.w.since(m).length===0&&t.L.run("ckBtnHTML()")==="");
  const md0=t.w.mark(); t.Kd.run("ckHDraft={iso:'"+ISO+"',mins:60,who:{kid_a:1},rooms:{living:1},skip:{},give:{}};1"); t.L.run("ckHDraft={iso:'"+ISO+"',mins:60,who:{kid_a:1},rooms:{living:1},skip:{},give:{}};1");
  ok("📨 Send itself refuses on a kid's device and a code-less Dad link, even with a draft in hand", t.Kd.run("ckHSend()")===null&&t.L.run("ckHSend()")===null&&t.w.since(md0).length===0);
  t.M.run("db.ref(WK+'/dayStart/'+_todayDay+'/kid_c').set('11:30 AM')"); await t.w.flush();   // kid_c is ready only at 11:30 today (later than the hour's end)
  const ds0=clone(t.w.get(t.WK+"/dayStart")||{});
  t.D.run("ckOpen=true;ckHOpen();1"); ok("Dad with his code: the plan in his sheet", /🧽 Cleaning hour — yours to change, then send/.test(t.D.run("ckBtnHTML()")));
  t.D.run("ckHSend()"); await t.w.flush(); const r=t.w.get("household/cleanhour/"+ISO);
  ok("Dad sends: by dad, the kids' starts at 10:45", G(()=>r.by==="dad")&&t.w.get(t.WK+"/dayStart/monday/kid_a")==="10:45 AM");
  ok("a later “ready at” is never pulled earlier: kid_c stays 11:30 and is not in the record's ds", t.w.get(t.WK+"/dayStart/monday/kid_c")==="11:30 AM"&&G(()=>!r.ds.kid_c), G(()=>r.ds));
  t.M.run("dsStartNow('kid_d')"); await t.w.flush(); const kd=t.w.get(t.WK+"/dayStart/monday/kid_d");   // Mom changes kid_d's start during the hour
  t.D.run("ckHUndo()"); await t.w.flush();
  ok("Dad's Undo: the hour's starts back (kid_a, kid_b removed), kid_c's 11:30 kept, kid_d's start Mom set since left as she set it", t.w.get(t.WK+"/dayStart/monday/kid_c")==="11:30 AM"&&!t.w.get(t.WK+"/dayStart/monday/kid_a")&&!t.w.get(t.WK+"/dayStart/monday/kid_b")&&t.w.get(t.WK+"/dayStart/monday/kid_d")===kd&&kd!=="10:45 AM"&&!!t.w.get("household/cleanhour/"+ISO+"/undone"), [t.w.get(t.WK+"/dayStart"),kd]);
  const Dr=t.w.boot("Dr","devDr",{mom:true}); Dr.run("HA_LS.setItem('ha_dryrun','1');1"); await t.w.flush(); t.w.get; const md=t.w.mark();
  Dr.run("ckHOpen();1"); const x=Dr.run("ckHSend()");
  ok("dryrun: Send shows on that device (its own list) and writes nothing", !!x&&Dr.run("ckHShows('kid_a')")===true&&t.w.since(md).length===0, t.w.since(md).map(l=>l.path));
}


console.log("\nH · the guards, one by one (the hub's check 2026-11-30)");
{ const t=await scene("preview",{jobs:{x_shelf:K({label:"Oil the den shelf",emoji:"🫙",who:"kid_c",slot:"chores",cad:"wk:3",minutes:5,pts:7,can:["kid_c","mom","dad"],room:"living",order:4,lastDone:"2026-11-05"})}});
  await t.play(toMin("9:40 AM")); await t.at(toMin("9:45 AM"));
  const P="household/cleanhour/"+ISO, dsOf=()=>clone(t.w.get(t.WK+"/dayStart")||{});
  // 12 — the length
  t.M.run("ckHOpen();1"); const len=v=>{ t.M.run("ckHDraft.mins=60;1"); t.M.run("ckHSet('mins',"+J(v)+")"); return t.M.run("ckHDraft.mins"); };
  ok("12: the length takes 5…180 only: 4, 181, 0, −5 and \"abc\" leave it at 60; 5 and 180 are taken", [4,181,0,-5,"abc"].every(v=>len(v)===60)&&len(5)===5&&len(180)===180&&len("45")===45, [4,181,0,-5,"abc",5,180].map(len));
  t.M.run("ckHDraft.mins=60;1");
  // 8 — skip, 9 — rooms, 10 — the hour's minutes
  const bOf=()=>JSON.parse(t.M.run("JSON.stringify(ckHBuild(ckHDraft,'"+ISO+"'))"));
  const b0=bOf(); ok("the draft hands out the dust, the windows and the shelf to start with", !!b0.plan.x_dust&&!!b0.plan.x_win&&!!b0.plan.x_shelf, b0.plan);
  t.M.run("ckHSet('skip','x_dust')"); ok("8: ✕ Skip takes the dust off the plan", !bOf().plan.x_dust&&!!bOf().plan.x_win); t.M.run("ckHSet('skip','x_dust')");
  t.M.run("ckHSet('room','entry')"); ok("9: unticking the windows' room (entry) takes the windows off; the dust (living) stays", !bOf().plan.x_win&&!!bOf().plan.x_dust); t.M.run("ckHSet('room','entry')");
  t.M.run("ckHSet('mins',20)"); const b20=bOf();
  const fits=Object.keys(b20.own).every(w=>{ const ex=Object.keys(b20.plan).filter(id=>b20.plan[id].who===w); if(!ex.length) return true; const own=b20.own[w].filter(r=>!r.done).reduce((a,r)=>a+r.mins,0); return own+ex.reduce((a,id)=>a+b20.plan[id].mins,0)<=20; });
  ok("10: a 20-minute hour: kid_b has 5 min left after their own rows, so the 10-min dust and the 15-min windows go to nobody; only the 5-min shelf (kid_c, exactly)", J(Object.keys(b20.plan))==='["x_shelf"]'&&b20.plan.x_shelf.who==="kid_c"&&fits&&b20.left.kid_b===5&&b20.left.kid_c===0, [b20.plan,b20.left]);
  t.M.run("ckHSet('mins',60)");
  // 3 — a kid unticked keeps their day start
  t.M.run("ckHSet('who','kid_c')"); const ds0=dsOf(), m3=t.w.mark(); t.M.run("ckHSend()"); await t.w.flush();
  const k3=(t.w.since(m3)[0]||{}).keys||[], r3=t.w.get(P)||{};
  ok("3: kid_c unticked: no day start written for kid_c, no ds/kid_c, kid_c not in who — the other kids moved", !k3.includes(t.WK+"/dayStart/monday/kid_c")&&!t.w.get(t.WK+"/dayStart/monday/kid_c")&&G(()=>!r3.ds.kid_c&&!r3.who.kid_c&&r3.ds.kid_a.set==="10:45 AM")&&k3.includes(t.WK+"/dayStart/monday/kid_a"), [k3,G(()=>r3.ds)]);
  // 2 — a second Send while one is live
  t.M.run("ckHDraft={iso:'"+ISO+"',mins:30,who:{kid_a:1,kid_b:1},rooms:ckHRec('"+ISO+"').rooms,skip:{},give:{}};1"); const m2=t.w.mark();
  ok("2: a second 📨 Send while the hour is live is refused, nothing written (ds keeps the real old starts)", t.M.run("ckHSend()")===null&&t.w.since(m2).length===0&&G(()=>t.w.get(P+"/ds/kid_a/prev")===false), t.w.since(m2).map(l=>l.keys));
  t.M.run("ckHDraft=null;1");
  // 6 — Undo's gate
  const m6=t.w.mark(); t.Kd.run("ckHDraft=null;1");
  ok("6: ↩ Undo from a kid's device or a Dad link without his code: refused, nothing written, the hour still on", t.Kd.run("ckHUndo()")===null&&t.L.run("ckHUndo()")===null&&t.w.since(m6).length===0&&t.M.run("ckHLive('"+ISO+"')")===true);
  t.M.run("ckHUndo()"); await t.w.flush(); ok("…Mom's Undo puts every start back", J(dsOf())===J(ds0));
}
{ const t=await scene("preview",{jobs:{x_shelf:K({label:"Oil the den shelf",emoji:"🫙",who:"kid_c",slot:"chores",cad:"wk:3",minutes:5,pts:7,can:["kid_c","mom","dad"],room:"living",order:4,lastDone:"2026-11-05"})},tree:{calendar:Object.assign(clone(W.FX.db.calendar||{}),{kidOverrides:{kid_d:{[ISO]:{school:false,note:"Sick"}}}})}});
  await t.play(toMin("9:40 AM")); await t.at(toMin("9:45 AM"));
  // 11 — a kid off today
  ok("11: kid_d is off today (😷), so not ticked by default", t.M.run("!!smapIsKidOff('kid_d','"+ISO+"')")===true&&t.M.run("(ckHOpen(),!!ckHDraft.who.kid_d)")===false&&t.M.run("!!ckHDraft.who.kid_a")===true);
  // 13 — a grown-up paid nothing
  t.M.run("ckHSet('who','mom');ckHGive('x_shelf','mom');1"); t.M.run("ckHSend()"); await t.w.flush();
  ok("the shelf (7 ⭐) went to Mom", G(()=>t.w.get("household/cleanhour/"+ISO+"/plan/x_shelf/who")==="mom"));
  const bank0=J(t.w.get("bank")||{}), m13=t.w.mark(); t.M.run("ckHCheck('"+ISO+"','x_shelf')"); await t.w.flush(); const d13=t.w.get("household/cleanhour/"+ISO+"/done/x_shelf")||{};
  ok("13: Mom checks her extra row: done, 0 ⭐, no bank line for anyone", d13.who==="mom"&&d13.pts===0&&!d13.bid&&J(t.w.get("bank")||{})===bank0&&!t.w.since(m13).some(l=>/^bank\//.test(l.path)), [d13,t.w.since(m13).map(l=>l.path)]);
  ok("13: her list shows it without stars", !/🫙<\/span><span[^>]*>Oil the den shelf<\/span><span[^>]*>⏱ 5 min<\/span><span[^>]*>7 ⭐/.test(t.M.run("ckHPanelHTML('mom','"+ISO+"')"))&&/Oil the den shelf/.test(t.M.run("ckHPanelHTML('mom','"+ISO+"')")));
  t.M.run("ckHUndo()"); await t.w.flush();
  // 1 — Send on a cleaning day
  t.M.run("ckHDraft={iso:'"+ISO+"',mins:60,who:{kid_a:1},rooms:{living:1},skip:{},give:{}};1"); t.M.run("hhCleanDayToggle('"+ISO+"')"); await t.w.flush(); const ds1=J(t.w.get(t.WK+"/dayStart")||{}), m1=t.w.mark();
  ok("1: 📨 Send on a cleaning day is refused, nothing written", t.M.run("ckHSend()")===null&&t.w.since(m1).length===0&&J(t.w.get(t.WK+"/dayStart")||{})===ds1);
  t.M.run("hhCleanDayToggle('"+ISO+"');ckHDraft=null;1"); await t.w.flush();
}
{ // 4 — no school moves after school / on a break; 5 — nor when the board is not this week
  const t=await scene("preview"); await t.play(toMin("11:30 AM")); await t.at(toMin("4:00 PM"));
  t.M.run("ckHOpen();1"); const m4=t.w.mark(); t.M.run("ckHSend()"); await t.w.flush(); const k4=(t.w.since(m4)[0]||{}).keys||[], r4=t.w.get("household/cleanhour/"+ISO)||{};
  ok("4: after the school day (4:00 PM): the hour goes out with no day start written and an empty ds", t.w.since(m4).length===1&&!k4.some(k=>/\/dayStart\//.test(k))&&!t.w.get(t.WK+"/dayStart")&&!r4.ds&&r4.mins===60, [k4,r4.ds]);
  t.M.run("ckHUndo()"); await t.w.flush();
  const t2=await scene("preview"); await t2.play(toMin("9:20 AM")); await t2.at(toMin("9:30 AM"));
  t2.M.run("db.ref('calendar/vacations/v_brk').set({name:'Snow day',start:'"+ISO+"',end:'"+ISO+"',pause:'school'})"); await t2.w.flush();
  ok("a snow day today: schoolOffToday() says so", t2.M.run("schoolOffToday()")===true);
  t2.M.run("ckHOpen();1"); ok("on a break day every kid is off, so nobody is ticked to start with", t2.M.run("JSON.stringify(ckHDraft.who)")==="{}");
  t2.M.run("ckHSet('who','kid_a');ckHSet('who','kid_b');1"); const m4b=t2.w.mark(); t2.M.run("ckHSend()"); await t2.w.flush(); const k4b=(t2.w.since(m4b)[0]||{}).keys||[];
  ok("4: on a break day, kid_a and kid_b ticked by hand: the hour goes out, no day start written", t2.w.since(m4b).length===1&&!k4b.some(k=>/\/dayStart\//.test(k))&&!t2.w.get(t2.WK+"/dayStart"), k4b);
  const t3=await scene("preview"); await t3.play(toMin("9:20 AM")); await t3.at(toMin("9:30 AM")); t3.M.run("ckHOpen();1");
  ok("5: the school kids to move, asked directly: everyone on a normal morning — none when the board is not this week", J(JSON.parse(t3.M.run("JSON.stringify(_ckHSchoolKids(ckHDraft,'"+ISO+"',"+toMin("10:30 AM")+"))")))===J(KIDS)&&J(JSON.parse(t3.M.run("(function(){ const keep=boardWeekIsThisWeek; boardWeekIsThisWeek=function(){ return false; }; try{ return JSON.stringify(_ckHSchoolKids(ckHDraft,'"+ISO+"',"+toMin("10:30 AM")+")); } finally{ boardWeekIsThisWeek=keep; } })()")))==="[]");
}
console.log("\nG · the schedule code carries nothing of the hour");
{ const cut=(a,b)=>{ const i=SRC.indexOf(a), j=SRC.indexOf(b,i); return (i<0||j<0)?null:SRC.slice(i,j); };
  [["DAYSTART","// DAYSTART_START","// DAYSTART_END"],["RUNDISP (runDisplacement)","// RUNDISP_START","// RUNDISP_END"],["MOMLOOP","// MOMLOOP_START","// MOMLOOP_END"],["RELAY (relayWeek)","// RELAY_START","// RELAY_END"]].forEach(([n,a,b])=>{ const t0=cut(a,b), t=t0===null?null:t0.split("\n").filter(l=>!/\/\/ 🧽 CKHLATER/.test(l)).join("\n"); ok(n+": no CLEANHOUR, no ckH… (but the later hour's five 🧽 CKHLATER lines, her yeses 2026-11-30 — test_clean_hour_later.js)", t!==null&&!/CLEANHOUR|\bckH[A-Z][a-z]|cleanhour/.test(t)); });
  const h0=SRC.indexOf("// CLEANHOUR_START"), h1=SRC.indexOf("// CLEANHOUR_END"), B=SRC.slice(h0,h1);
  ok("the hour writes only through db.ref().update (no set, no remove)", (B.match(/db\.ref\([^)]*\)\.(set|remove|update)\(/g)||[]).every(x=>x==="db.ref().update("), B.match(/db\.ref\([^)]*\)\.(set|remove|update)\(/g));
  ok("…and only when _hhWrite() (db && !dryrun)", (B.match(/db\.ref\(\)\.update\(/g)||[]).length===(B.match(/if\(_hhWrite\(\)\) db\.ref\(\)\.update\(/g)||[]).length);
}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.log("HARNESS ERROR",e&&e.stack||e); process.exit(2); });

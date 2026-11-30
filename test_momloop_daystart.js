/*
 * test_momloop_daystart.js — MLDSFLOOR: the Mom loop's lay also respects a kid's "ready at" (DAYSTART's <WK>/dayStart/<day>/<kid>).
 * Her "Yes, small change" 2026-11-30 (step 8, so the 🧽 cleaning hour works): two lines in MOMLOOP — the kid's day start joins the
 * floor in _mlKidFloor and _mlFloorNoNow. Before, the card in hand started at the kid's LAST CHECK-OFF and never read the day start,
 * so on a played morning a later "ready at" left cards where they were while the kid's own Day page (dsRetime) moved them.
 * Replays on the made-up demo family (kid_a … kid_d; a scheduler-picked 15-min Read-aloud shared by kid_a and kid_b), two devices
 * on ONE database: A = this tree, B = "the app before" = this tree with the two lines put back (CB_BEFORE_SRC = build it from a
 * clean copy while HOUSE_INDEX carries a planted fault). Lays compared = mlQueueLay(getActiveTasks()), what every screen draws.
 *   1 no day start: byte-identical to the app before — every kid, Mon–Fri, played mornings, around lunch, late afternoon
 *   2 a day start at or before the kid's last check-off (or before school): byte-identical
 *   3 her case — Mom taps "Started at" after the kid already checked a card: the card in hand waits for it; the kid's own cards keep
 *     their order; Closing Notebook last; nothing stacked; lunch stepped over; the co-op end still wins when later
 *   4 the kid's Day page (dsRetime) and the Mom loop agree on the card in hand (they did not before)
 *   5 a Mom-required card keeps Mom's turn (the kid's own cards lay around it); a shared card waits for the later kid, both copies
 *   3b the second everyday case (the hub's count 2026-11-30: 3 of 103 kid-days in her last six weeks): a kid checks a school card
 *     before the morning list is done; when it is done, dsAutoStart records that time as the "ready at" — the card in hand now waits
 *     for it (before: it sat at the last school check-off)
 * run: node test_momloop_daystart.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,900)+")":"")); } };
const J=x=>JSON.stringify(x);
const IDX=process.env.HOUSE_INDEX||path.join(__dirname,"index.html"), SRC=fs.readFileSync(IDX,"utf8");
// ── the app before: the two MLDSFLOOR lines put back ──
const NEW_K='    const _mlKidFloor=function(k){ let dsm=0; try{ dsm=(typeof dsFor==="function"&&toMin(dsFor(k)))||0; }catch(e){} try{ if(typeof coopTimedEndMin==="function"&&typeof routineDateISO==="function"){ const ds=routineDateISO(_todayDay); const ce=ds?(coopTimedEndMin(k,ds)||0):0; return Math.max(nowMin,_mlSchoolMin,ce,dsm); } }catch(e){} return Math.max(nowMin,_mlSchoolMin,dsm); };   // MLDSFLOOR (her "Yes, small change" 2026-11-30): …nor before the kid\'s "ready at" (DAYSTART), as their own Day page shows';
const OLD_K='    const _mlKidFloor=function(k){ try{ if(typeof coopTimedEndMin==="function"&&typeof routineDateISO==="function"){ const ds=routineDateISO(_todayDay); const ce=ds?(coopTimedEndMin(k,ds)||0):0; return Math.max(nowMin,_mlSchoolMin,ce); } }catch(e){} return Math.max(nowMin,_mlSchoolMin); };';
const NEW_F='    const _mlFloorNoNow=function(k){ let dsm=0; try{ dsm=(typeof dsFor==="function"&&toMin(dsFor(k)))||0; }catch(e){} try{ let ce=0; if(typeof coopTimedEndMin==="function"&&typeof routineDateISO==="function"){ const ds=routineDateISO(_todayDay); ce=ds?(coopTimedEndMin(k,ds)||0):0; } return Math.max(_mlSchoolMin,ce,dsm); }catch(e){ return Math.max(_mlSchoolMin,dsm); } };   // MLDSFLOOR: the card in hand waits for a "ready at" later than the last check-off (the cleaning hour\'s end, or Mom\'s "Started at")';
const OLD_F='    const _mlFloorNoNow=function(k){ try{ let ce=0; if(typeof coopTimedEndMin==="function"&&typeof routineDateISO==="function"){ const ds=routineDateISO(_todayDay); ce=ds?(coopTimedEndMin(k,ds)||0):0; } return Math.max(_mlSchoolMin,ce); }catch(e){ return _mlSchoolMin; } };';
const BEFORE=(()=>{ const s0=process.env.CB_BEFORE_SRC?fs.readFileSync(process.env.CB_BEFORE_SRC,"utf8"):SRC;
  const one=(s,a,b,l)=>{ const n=s.split(a).length-1; if(n!==1) throw new Error("test_momloop_daystart: the app before cannot be built — "+l+" found "+n+"×"); return s.replace(a,()=>b); };
  const s=one(one(s0,NEW_K,OLD_K,"_mlKidFloor"),NEW_F,OLD_F,"_mlFloorNoNow"); if(/MLDSFLOOR/.test(s)) throw new Error("the app before still has MLDSFLOOR");
  const t=path.join(os.tmpdir(),"mlds_before_"+process.pid+".html"); fs.writeFileSync(t,s); return t; })();
const toMin=s=>{ const m=/(\d+):(\d+)\s*([AP]M)/i.exec(s||""); if(!m) return null; return (+m[1]%12+(m[3].toUpperCase()==="PM"?12:0))*60+ +m[2]; };
const fm=m=>((Math.floor(m/60)+11)%12+1)+":"+String(m%60).padStart(2,"0")+" "+(m>=720?"PM":"AM");
const hm=(iso,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(Math.floor(m/60),m%60,0,0); return d.getTime(); };
const DN=iso=>["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][new Date(iso+"T12:00:00").getDay()];
const KIDS=["kid_a","kid_b","kid_c","kid_d"], LUNCH=[toMin("12:00 PM"),toMin("12:45 PM")];
async function mkWorld(){
  const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
  FX.db.config.rules.familyBlocks={fb_ra:{name:"Read-aloud",kids:["kid_a","kid_b"],days:["Mon","Tue","Wed","Thu","Fri"],at:"auto",items:[{key:"ra",name:"Read-aloud",minutes:15}]}};   // scheduler-picked, shared
  const clock=S.makeClock(new Date(2026,10,8,0,0,30).getTime()); clock.boot=clock.now; const sched=S.makeScheduler(clock); const db=S.makeDb(FX.db,clock,sched);
  const flush=ms=>sched.run(clock.now+(ms==null?3000:ms));
  const A=S.bootDevice({name:"A",dev:"dev_a",db,clock,sched,family:FX.family,indexPath:IDX}); A.momOn(); await flush(500); A.fn("dayRollCheck")(); await flush(90000);
  const B=S.bootDevice({name:"B",dev:"dev_b",db,clock,sched,family:FX.family,indexPath:BEFORE}); B.momOn(); await flush(5000);
  const w={A,B,db,clock,flush,WK:A.get("WK"),last:{}};
  w.day=async iso=>{ w.iso=iso; w.dn=DN(iso); clock.now=hm(iso,1); A.fn("dayRollCheck")(); B.fn("dayRollCheck")(); await flush(60000); };
  w.at=async m=>{ clock.now=hm(w.iso,m); await flush(); };
  w.ck=()=>db.get(w.WK+"/checked")||{};
  // the kids check their cards off in order, each at its laid end, up to `upto` (min)
  w.play=async upto=>{ const ck=w.ck(); const cards=A.tasks().filter(t=>t.day===w.dn&&!String(t.id).endsWith("_c")&&!ck[t.id]&&toMin(t.time)!=null).sort((a,b)=>toMin(a.time)-toMin(b.time)||String(a.id).localeCompare(b.id));
    for(const t of cards){ const e=toMin(t.time)+(+t.dur||20); if(e>upto) continue; clock.now=Math.max(clock.now,hm(w.iso,e)); if(A.fn("finalizeDone")(t.id,A.fn("nowTs")())!==false){ w.last[t.who]=Math.max(w.last[t.who]||0,Math.floor((clock.now-hm(w.iso,0))/60000)); } await flush(); } };
  w.lay=d=>d.fn("mlQueueLay")(d.fn("getActiveTasks")());
  w.ds=async(k,t)=>{ if(t) A.run('db.ref(WK+"/dayStart/'+w.dn+'/'+k+'").set("'+t+'")'); else A.run('db.ref(WK+"/dayStart/'+w.dn+'/'+k+'").remove()'); await flush(); };
  w.rows=(L,k)=>{ const ck=w.ck(); return L.filter(t=>t&&t.who===k&&t.day===w.dn&&!String(t.id).endsWith("_c")&&!t._eowOverflow&&!t._dayDrop&&toMin(t.time)!=null).sort((a,b)=>toMin(a.time)-toMin(b.time)).map(t=>({id:t.id,at:toMin(t.time),dur:+t.dur||20,key:t.subjectKey||t.famItem||"",mom:t.mom==="required",done:!!ck[t.id]})); };
  w.open=(L,k)=>w.rows(L,k).filter(r=>!r.done);
  w.stacked=L=>{ const out=[]; KIDS.forEach(k=>{ const o=w.open(L,k); for(let i=1;i<o.length;i++) if(o[i].at<o[i-1].at+o[i-1].dur) out.push(k+" "+o[i-1].key+"/"+o[i].key); }); return out; };
  return w;
}
const show=(w,L,k)=>w.rows(L,k).map(r=>(r.done?"✓":"")+fm(r.at).replace(/ (AM|PM)/,"")+" "+r.key+(r.mom?"(M)":"")).join(" | ");
(async()=>{
console.log("0. the change is the two lines");
{ ok("MLDSFLOOR: exactly two lines carry it, each one of the two floors", SRC.split("MLDSFLOOR").length===3&&SRC.indexOf(NEW_K)>0&&SRC.indexOf(NEW_F)>0); }

console.log("\n1. no day start: byte-identical to the app before — Mon–Fri, played mornings, around lunch, late afternoon");
{ const w=await mkWorld(); let n=0; const diffs=[];
  for(const iso of ["2026-11-09","2026-11-10","2026-11-11","2026-11-12","2026-11-13"]){ await w.day(iso);
    for(const [upto,at] of [[toMin("9:30 AM"),toMin("9:30 AM")],[toMin("10:30 AM"),toMin("12:15 PM")],[toMin("11:30 AM"),toMin("2:45 PM")]]){ await w.play(upto); await w.at(at);
      const a=J(w.lay(w.A)), b=J(w.lay(w.B)); n++; if(a!==b) diffs.push(iso+" "+fm(at)); } }
  ok("no day start was ever written", !w.db.get(w.WK+"/dayStart"));
  ok("15 checkpoints, every lay byte-identical", n===15&&diffs.length===0, diffs);
}

console.log("\n2. a day start at or before the last check-off (or before school): byte-identical");
{ const w=await mkWorld(); await w.day("2026-11-11"); await w.play(toMin("10:30 AM")); await w.at(toMin("10:30 AM"));
  const withCk=KIDS.filter(k=>w.last[k]); ok("the kids have checked cards this morning", withCk.length>=3, w.last);
  const cases=[]; for(const k of withCk){ cases.push([k,fm(w.last[k])]); cases.push([k,fm(Math.max(toMin("9:00 AM"),w.last[k]-15))]); } cases.push(["kid_a","8:15 AM"]);
  const diffs=[];
  for(const [k,t] of cases){ await w.ds(k,t); for(const at of ["10:30 AM","10:50 AM"]){ await w.at(toMin(at)); if(J(w.lay(w.A))!==J(w.lay(w.B))) diffs.push(k+"@"+t+" "+at); } await w.ds(k,null); }
  ok("each kid at their last check-off, 15 min before it, and 8:15 (before school): every lay byte-identical ("+cases.length+" cases × 2 times)", diffs.length===0, diffs);
}

console.log("\n3–5. her case: Mom taps “Started at” after the kid already checked a card");
{ const w=await mkWorld(); await w.day("2026-11-13"); await w.play(toMin("9:40 AM")); await w.at(toMin("9:50 AM"));
  const b0=w.lay(w.B), a0=w.lay(w.A); ok("before the tap: the same lay on both", J(a0)===J(b0));
  w.A.run("dsStartNow('kid_a')"); await w.flush();
  ok("the tap wrote kid_a's “ready at” = 9:50 AM (the Admin ▸ Started at button)", w.db.get(w.WK+"/dayStart/friday/kid_a")==="9:50 AM");
  const La=w.lay(w.A), Lb=w.lay(w.B), oa=w.open(La,"kid_a"), ob=w.open(Lb,"kid_a");
  console.log("     before: kid_a "+show(w,Lb,"kid_a")+"\n     after:  kid_a "+show(w,La,"kid_a"));
  const hand=ob.find(r=>!r.mom);
  ok("3: before, the card in hand stayed at the last check-off ("+fm(w.last.kid_a)+"); now it waits for 9:50", hand&&hand.at<toMin("9:50 AM")&&oa.find(r=>r.id===hand.id).at===toMin("9:50 AM")&&oa[0].id===hand.id, [hand,oa[0]]);
  const own=L=>w.open(L,"kid_a").filter(r=>!r.mom).map(r=>r.id);
  ok("3: kid_a's own cards keep their order", J(own(La))===J(own(Lb))&&own(La).length>=3, [own(Lb),own(La)]);
  const ra=w.rows(La,"kid_a"); ok("3: the Closing Notebook is still last", ra[ra.length-1].key==="closing_nb", ra.map(r=>r.key));
  ok("3: nothing stacked, nothing before the 9:50 start", w.stacked(La).length===0&&oa.every(r=>r.at>=toMin("9:50 AM")), w.stacked(La));
  ok("3: the other kids' lays are untouched", ["kid_b","kid_c","kid_d"].every(k=>J(w.rows(La,k))===J(w.rows(Lb,k))));
  // 4 — the kid's own Day page (dsRetime) and the Mom loop
  // every screen draws the same lay: the kid's Day page and Mom's Schedule (renderSchedule), Kids' Corner (_kcTodayCards), Mom's Day
  // (mpSchTasks) all run mlQueueLay over dsRetime's re-time — so the two pieces must agree: nothing of kid_a's open before 9:50
  const draws=[["renderSchedule","dsDoneAtTime(mlQueueLay(dsRetime("],["_kcTodayCards","dsDoneAtTime(mlQueueLay(dsRetime("],["mpSchTasks","dsDoneAtTime(mlQueueLay(src))"]].every(([f,needle])=>{ const i=SRC.indexOf("function "+f+"("); return i>0&&SRC.slice(i,i+8000).indexOf(needle)>0; });
  ok("4: the kid's Day page, Kids' Corner and Mom's Day all draw the Mom loop's lay over dsRetime (one lay for every screen)", draws);
  const dsOpen=d=>d.fn("getActiveTasks")().filter(t=>t.who==="kid_a"&&t.day==="friday"&&!w.ck()[t.id]&&!String(t.id).endsWith("_c")).map(t=>toMin(t.time));
  ok("4: dsRetime (the re-time) has nothing of kid_a's open before 9:50 on either copy; the Mom loop now agrees — before it laid the card in hand at "+fm(hand.at), dsOpen(w.A).every(m=>m>=toMin("9:50 AM"))&&dsOpen(w.B).every(m=>m>=toMin("9:50 AM"))&&oa.every(r=>r.at>=toMin("9:50 AM"))&&ob.some(r=>r.at<toMin("9:50 AM")), [dsOpen(w.A),ob.map(r=>r.at)]);
  // 5 — a Mom-required card
  const ma=oa.find(r=>r.mom), mb=ob.find(r=>r.mom);
  ok("5: kid_a's Mom-required card keeps Mom's turn (the same time as before)", ma&&mb&&ma.id===mb.id&&ma.at===mb.at, [ma,mb]);
  ok("5: …and the card behind the one in hand that no longer fits before Mom's turn lays after it (Piano after Math)", (()=>{ const p=oa.find(r=>r.key==="piano"); return p&&p.at>=ma.at+ma.dur&&ob.find(r=>r.key==="piano").at<mb.at; })(), oa);
  await w.at(toMin("10:30 AM")); const L2=w.lay(w.A), r2=w.rows(L2,"kid_a");
  ok("3: later in the morning (no check-off): still nothing stacked, Closing still last", w.stacked(L2).length===0&&r2[r2.length-1].key==="closing_nb", w.stacked(L2));
  w.A.run("dsClear('kid_a')"); await w.flush(); ok("cleared again: the lay is the app before's", J(w.lay(w.A))===J(w.lay(w.B))&&!w.db.get(w.WK+"/dayStart/friday/kid_a"));
}
{ console.log("   3b: a school card checked before the morning list is done; the list done at 9:35 (dsAutoStart)");
  const w=await mkWorld(); await w.day("2026-11-13"); await w.play(toMin("9:20 AM")); await w.at(toMin("9:35 AM"));
  ok("before the morning list is done: no “ready at”, the same lay on both", !w.db.get(w.WK+"/dayStart/friday/kid_a")&&J(w.lay(w.A))===J(w.lay(w.B)));
  w.A.run("dsAutoStart('kid_a')"); await w.flush();   // what the app does when kid_a's last morning-list step is checked
  ok("dsAutoStart recorded 9:35 AM", w.db.get(w.WK+"/dayStart/friday/kid_a")==="9:35 AM");
  const La=w.lay(w.A), Lb=w.lay(w.B), oa=w.open(La,"kid_a"), ob=w.open(Lb,"kid_a"), hb=ob.find(r=>!r.mom), ha=oa.find(r=>hb&&r.id===hb.id);
  console.log("     before: kid_a "+show(w,Lb,"kid_a")+"\n     after:  kid_a "+show(w,La,"kid_a"));
  ok("3b: before, the card in hand sat at the last school check-off ("+fm(w.last.kid_a)+"); now it waits for 9:35", !!hb&&hb.at===w.last.kid_a&&!!ha&&ha.at===toMin("9:35 AM"), [hb,ha]);
  const own=L=>w.open(L,"kid_a").filter(r=>!r.mom).map(r=>r.id); const ra=w.rows(La,"kid_a");
  ok("3b: own cards keep their order, Closing last, nothing stacked, nothing before 9:35", J(own(La))===J(own(Lb))&&ra[ra.length-1].key==="closing_nb"&&w.stacked(La).length===0&&oa.every(r=>r.at>=toMin("9:35 AM")), [own(Lb),own(La)]);
  ok("3b: the other kids untouched", ["kid_b","kid_c","kid_d"].every(k=>J(w.rows(La,k))===J(w.rows(Lb,k))));
}
{ console.log("   lunch: a “ready at” inside lunch");
  const w=await mkWorld(); await w.day("2026-11-13"); await w.play(toMin("9:20 AM")); await w.at(toMin("11:30 AM")); await w.ds("kid_a","12:10 PM");
  const La=w.lay(w.A), Lb=w.lay(w.B), oa=w.open(La,"kid_a"); console.log("     after:  kid_a "+show(w,La,"kid_a"));
  ok("lunch stepped over: every open card of kid_a from 12:45, none inside 12:00–12:45, nothing stacked", oa.length>=3&&oa.every(r=>r.at>=LUNCH[1])&&w.stacked(La).length===0, oa);
  const r=w.rows(La,"kid_a"); ok("Closing Notebook last", r[r.length-1].key==="closing_nb");
  ok("pinned: Mom's turn comes first at 12:45 (her Math), then the card in hand", oa[0].mom&&oa[0].at===LUNCH[1]&&!oa[1].mom, oa.slice(0,2));
  ok("the other kids untouched", ["kid_b","kid_c","kid_d"].every(k=>J(w.rows(La,k))===J(w.rows(Lb,k))));
}
{ console.log("   co-op: kid_b's timed co-op Thursday 9:00–1:00");
  const w=await mkWorld(); await w.day("2026-11-12"); await w.play(toMin("9:20 AM")); await w.at(toMin("10:00 AM"));
  await w.ds("kid_b","11:00 AM"); ok("a “ready at” before the co-op end: byte-identical (the co-op end wins)", J(w.lay(w.A))===J(w.lay(w.B))&&w.open(w.lay(w.A),"kid_b").every(r=>r.at>=toMin("1:00 PM")));
  await w.ds("kid_b","1:30 PM"); const La=w.lay(w.A), Lb=w.lay(w.B), oa=w.open(La,"kid_b"), ob=w.open(Lb,"kid_b");
  console.log("     before: kid_b "+show(w,Lb,"kid_b")+"\n     after:  kid_b "+show(w,La,"kid_b"));
  ok("a “ready at” after the co-op end: nothing of kid_b's before 1:30 (before, the shared Read-aloud sat at "+fm(ob[0].at)+")", oa.every(r=>r.at>=toMin("1:30 PM"))&&ob.some(r=>r.at<toMin("1:30 PM"))&&w.stacked(La).length===0, oa);
}
{ console.log("   shared: the Read-aloud for kid_a and kid_b, only kid_a starting later");
  const w=await mkWorld(); await w.day("2026-11-13"); await w.play(toMin("9:05 AM")); await w.at(toMin("9:06 AM"));
  ok("before the start: the same lay on both", J(w.lay(w.A))===J(w.lay(w.B)));
  await w.ds("kid_a","9:45 AM"); const La=w.lay(w.A), Lb=w.lay(w.B);
  const raA=w.open(La,"kid_a").find(r=>r.key==="ra"), raB=w.open(La,"kid_b").find(r=>r.key==="ra");
  console.log("     before: kid_a "+show(w,Lb,"kid_a")+" · kid_b "+show(w,Lb,"kid_b")+"\n     after:  kid_a "+show(w,La,"kid_a")+" · kid_b "+show(w,La,"kid_b"));
  ok("5: the shared card waits for kid_a's 9:45 — both copies together (before: still 9:05 for kid_a)", raA&&raB&&raA.at===toMin("9:45 AM")&&raB.at===raA.at&&w.open(Lb,"kid_a").find(r=>r.key==="ra").at<toMin("9:45 AM"), [raA,raB]);
  const ownB=L=>w.open(L,"kid_b").filter(r=>r.key!=="ra"&&!r.mom).map(r=>r.id);
  ok("5: kid_b's own cards keep their order and fill in before it; nothing stacked", J(ownB(La))===J(ownB(Lb))&&w.open(La,"kid_b")[0].key!=="ra"&&w.stacked(La).length===0, [show(w,La,"kid_b")]);
  ok("kid_c and kid_d untouched", ["kid_c","kid_d"].every(k=>J(w.rows(La,k))===J(w.rows(Lb,k))));
}
try{ fs.unlinkSync(BEFORE); }catch(e){}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.log("HARNESS ERROR",e&&e.stack||e); try{ fs.unlinkSync(BEFORE); }catch(x){} process.exit(2); });

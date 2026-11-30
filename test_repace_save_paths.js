/*
 * REPACEPATHS — a re-pace never sends Firebase a row AND a cell inside it in one update (live 2026-11-30, beta family).
 * The live case: a 48-lesson sequential reading subject laid Mon–Thu at 4×/week from Mon 11/30 on Mon–Fri rows (Friday rows
 * empty placeholders). Tap 1, the F day chip (cbPinDay → _gvRelaySubject → cbBuildGate → cbApply), saved. Tap 2, "How many
 * times a week" + (rlSet tpw 5) threw inside cbApply's db.ref("curriculum").update(up):
 *   "values argument contains a path /lessons/<kid>/50 that is ancestor of another path /lessons/<kid>/50/<sk>"
 * — the clear of a moved cell (res.clears) rode with the 🧱 GRIDPRUNE of that emptied trailing row. Nothing of the re-lay saved.
 * The whole app runs in the vm sandbox of test_demo_week.js (test_fixtures/demo_week_sandbox.js), whose fake update() refuses an
 * ancestor-and-descendant pair like the real server. The family is the synthetic demo fixture; kid_c's subjects are replaced by
 * the one live-shaped subject. No real names or data.
 *   run: node test_repace_save_paths.js        (RP_VERBOSE=1 echoes the app's console)
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), vm=require("vm");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,700)+")":"")); } }
const fnIn=(s,name)=>{ const i=s.indexOf("function "+name+"("); if(i<0) return null; let d=0; for(let k=s.indexOf("{",i);k<s.length;k++){ if(s[k]==="{") d++; else if(s[k]==="}"&&--d===0) return s.slice(i,k+1); } return null; };
const KID="kid_c", SK="reading_a", N=48;
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const TEXT=i=>"Reading "+i;

// ── the family: 48 lessons Mon–Thu at 4×/week from Mon 11/30 on Mon–Fri rows (week labels continue the fixture's: 11/30 = Wk 4) ──
function familyDb(){
  const d=JSON.parse(JSON.stringify(FX.db));
  const seq=[], ids=[]; for(let i=1;i<=N;i++){ seq.push(TEXT(i)); ids.push("L"+String(i).padStart(4,"0")); }
  const L={}, W={}; let dt=new Date(2026,10,30), dn=0, wk=3, n=0, last="";
  while(n<N||dt.getDay()!==6){ const g=dt.getDay(); if(g>=1&&g<=5){ if(g===1) wk++; dn++; const r={date:iso(dt),week:"Wk "+wk}; if(g<=4&&n<N){ r[SK]=seq[n++]; last=r.date; } L[dn]=r; (W["Wk "+wk]=W["Wk "+wk]||[]).push(dn); } dt.setDate(dt.getDate()+1); }
  d.curriculum.subjects[KID]={[SK]:{display:"Reading A",device:"paper",mom:"required",minutes:20,rules:"sequential",allowedDays:["Mon","Tue","Wed","Thu"],timesPerWeek:4,cap:1,priority:"normal",
    lessonSeq:seq,lessonIds:ids,nextLid:N+1,total:N,planId:KID+"__"+SK,doneImportedAt:"2026-11-29T12:00:00.000Z",planAnchor:"2026-11-30",
    pacing:{mode:"timesPerWeek",tpw:4,builtAt:"2026-11-29T12:00:00.000Z",builtThrough:last}}};
  d.curriculum.lessons[KID]=L; d.curriculum.weekDays[KID]=W;
  if(d.curriculum.done) delete d.curriculum.done[KID];
  return d;
}

// ── one world: Mon 11/30 7:00 AM, the week builds itself, Mom is on ──
async function world(){
  const clock=S.makeClock(new Date(2026,10,30,7,0,0).getTime()); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const db=S.makeDb(familyDb(),clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  const A=S.bootDevice({name:"A (Mom)",dev:"dev_a",db,clock,sched,family:FX.family,indexPath:INDEX,verbose:!!process.env.RP_VERBOSE});
  A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  const W={A,db,flush};
  W.dbRows=()=>db.get("curriculum/lessons/"+KID)||{};
  W.localRows=()=>JSON.parse(JSON.stringify(A.get("currData.lessons."+KID)||{}));
  W.cells=rows=>Object.keys(rows).map(Number).sort((a,b)=>a-b).filter(k=>rows[k]&&rows[k][SK]).map(k=>({dn:k,date:rows[k].date,text:rows[k][SK]}));
  W.dealt=()=>A.fn("gvDealtDates")(KID,SK)||{};
  // a tap: run it, let the timers settle; report a throw and the curriculum multi-path updates it saved
  W.tap=async code=>{ const m=db.log.length; let err=null; try{ A.run(code); }catch(e){ err=e; } await flush(10000);
    return {err:err&&String(err.message||err),ups:db.log.slice(m).filter(w=>w.op==="update"&&w.path==="curriculum")}; };
  W.pinFri=()=>W.tap("cbKid='"+KID+"'; cbPinDay('"+SK+"','Fri');");
  W.tpw=v=>W.tap("rlSet('"+KID+"','"+SK+"','tpw',"+v+",true);");
  return W;
}
// every lesson once, in order: the grid's cells plus any lesson that lives only on a dealt card (cards win their day)
function sequenceOf(W){
  const cells=W.cells(W.dbRows()); const inGrid=new Set(cells.map(c=>c.text));
  const dealt=W.dealt(); const extra=Object.keys(dealt).filter(d=>!inGrid.has(dealt[d].text)).map(d=>({date:d,text:dealt[d].text}));
  return cells.map(c=>({date:c.date,text:c.text})).concat(extra).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0).map(c=>c.text);
}
const want=Array.from({length:N},(_,i)=>TEXT(i+1));
const dupes=a=>a.filter((t,i)=>a.indexOf(t)!==i);
const sameRows=(a,b)=>JSON.stringify(Object.keys(a).sort().map(k=>[k,a[k]]))===JSON.stringify(Object.keys(b).sort().map(k=>[k,b[k]]));

(async()=>{
  console.log("── the block is marked and wired");
  {
    const a=SRC.indexOf("// REPACEPATHS_START"), b=SRC.indexOf("// REPACEPATHS_END");
    ok("REPACEPATHS block present, citing the live date",a>=0&&b>a&&/2026-11-30/.test(SRC.slice(a,b)));
    const f=fnIn(SRC,"cbApply")||"";
    const prune=f.indexOf("cbPruneTrailingRows(kid,up,snap)"), fold=f.indexOf("cbFoldNested(up);"), upd=f.indexOf('db.ref("curriculum").update(up)');
    ok("cbApply folds the update after the prune and right before its one curriculum update",prune>0&&fold>prune&&upd>fold);
    const fp=f.indexOf("cbFoldNested(prev);"), lb=f.indexOf("cbLastBuild={kid,sk,paths:prev");
    ok("cbApply folds the ↩ Undo snapshot before it is kept",fp>0&&lb>fp);
    ok("the block writes nothing of its own (no db.ref)",a>=0&&!/db\.ref\(/.test(SRC.slice(a,b)));
    ok("no 🔀 anywhere in index.html",SRC.indexOf("🔀")<0);
  }

  console.log("\n── cbFoldNested on its own");
  {
    const code=fnIn(SRC,"cbFoldNested");
    ok("cbFoldNested exists",!!code);
    if(code){
      const ctx={JSON,Set,Object}; vm.createContext(ctx); vm.runInContext(code,ctx); const fold=o=>ctx.cbFoldNested(o);
      const live=fold({"lessons/k/50/sk":null,"lessons/k/49/sk":"L48","lastEdit":"t","lessons/k/50":null,"weekDays/k/Wk 13":[49]});
      ok("the live pair: a cleared cell under a row written null goes; the row stays null; the rest is untouched",
        JSON.stringify(live)===JSON.stringify({"lessons/k/49/sk":"L48","lastEdit":"t","lessons/k/50":null,"weekDays/k/Wk 13":[49]}),live);
      const row={week:"Wk 9",date:"2027-01-29"}; const whole=fold({"lessons/k/61":row,"lessons/k/61/sk":"L50","lessons/k/61/other":null});
      ok("a cell under a row written whole folds into that row (null drops the key); the caller's row object is not mutated",
        JSON.stringify(whole)===JSON.stringify({"lessons/k/61":{week:"Wk 9",date:"2027-01-29",sk:"L50"}})&&!("sk" in row),whole);
      const undo=fold({"lessons/k/50/sk":"L47","lessons/k/50":{date:"2027-02-08",week:"Wk 14"},"lessons/k/70":null,"lessons/k/70/sk":null});
      ok("the Undo snapshot: the pruned row comes back with its cell as it was before the build; a row that did not exist stays absent",
        JSON.stringify(undo)===JSON.stringify({"lessons/k/50":{date:"2027-02-08",week:"Wk 14",sk:"L47"},"lessons/k/70":null}),undo);
      const keys=Object.keys(fold({"a/b":1,"a/bc":2,"a/b/c":3}));
      ok("prefixes are path segments, not characters (a/b is not an ancestor of a/bc)",keys.join(",")==="a/b,a/bc",keys);
    }
  }

  console.log("\n── the live case: F chip, then ×/wk 4 → 5, then back to 4");
  {
    const W=await world();
    ok("premise: the subject is plan-backed with 48 lessons on Mon–Thu rows",W.A.fn("planBacked")(KID,SK)&&W.cells(W.dbRows()).length===N,W.cells(W.dbRows()).length);
    const t1=await W.pinFri();
    ok("tap 1 (F chip) saves its re-lay",!t1.err&&t1.ups.length===1,t1.err);
    const before2=JSON.parse(JSON.stringify(W.dbRows()));
    const t2=await W.tpw(5);
    ok("tap 2 (×/wk +) does not throw — before the fix: refused, lessons/"+KID+"/50 is an ancestor of lessons/"+KID+"/50/"+SK,!t2.err,t2.err);
    ok("…and its curriculum update is saved",t2.ups.length===1,t2.ups.length);
    if(t2.ups.length){ const ks=t2.ups[0].keys.slice().sort(); const bad=ks.filter((k,i)=>i&&k.indexOf(ks[i-1]+"/")===0);
      ok("…with no key under another key",!bad.length,bad.slice(0,5)); }
    ok("the subject says 5 a week",W.db.get("curriculum/subjects/"+KID+"/"+SK+"/timesPerWeek")===5&&W.db.get("curriculum/subjects/"+KID+"/"+SK+"/pacing/tpw")===5);
    const db2=W.dbRows(), loc2=W.localRows();
    ok("the saved rows are exactly what the build meant (the database equals the app's own patched grid)",sameRows(db2,loc2),{db:Object.keys(db2).length,local:Object.keys(loc2).length});
    const c2=W.cells(db2);
    ok("all 48 lessons in the grid, once each, in order",c2.length===N&&JSON.stringify(c2.map(c=>c.text))===JSON.stringify(want),{n:c2.length,dupes:dupes(c2.map(c=>c.text))});
    ok("…on rows in date order, no two on one date",c2.every((c,i)=>!i||c.date>c2[i-1].date));
    ok("the rows the lessons left are trimmed (row 50 and every row after it gone)",Object.keys(db2).every(k=>+k<50)&&Object.keys(before2).some(k=>+k>=50),Object.keys(db2).length);
    ok("rows that stay keep their date and week",Object.keys(db2).every(k=>db2[k].date&&db2[k].week&&before2[k]&&before2[k].date===db2[k].date&&before2[k].week===db2[k].week));
    const wd=W.db.get("curriculum/weekDays/"+KID)||{}; const listed=[].concat(...Object.values(wd).map(a=>Array.isArray(a)?a:Object.values(a))).map(Number);
    ok("weekDays lists exactly the rows that remain",JSON.stringify(listed.slice().sort((a,b)=>a-b))===JSON.stringify(Object.keys(db2).map(Number).sort((a,b)=>a-b)),{listed:listed.length,rows:Object.keys(db2).length});
    const t3=await W.tpw(4);
    ok("back to 4 a week saves cleanly too",!t3.err&&t3.ups.length===1,t3.err);
    const db3=W.dbRows();
    ok("…and the saved rows equal the app's own patched grid",sameRows(db3,W.localRows()));
    const seq3=sequenceOf(W);
    ok("…every lesson once, in order (grid plus today's dealt card)",JSON.stringify(seq3)===JSON.stringify(want),{n:seq3.length,dupes:dupes(seq3)});
    const perWk={}; W.cells(db3).forEach(c=>{ const m=new Date(c.date+"T12:00:00"); m.setDate(m.getDate()-((m.getDay()+6)%7)); const k=iso(m); perWk[k]=(perWk[k]||0)+1; });
    ok("…no week holds more than 4",Object.values(perWk).every(v=>v<=4),perWk);
  }

  console.log("\n── ↩ Undo right after the 4 → 5 re-pace");
  {
    const W=await world();
    await W.pinFri();
    const before=JSON.parse(JSON.stringify(W.dbRows()));
    const t2=await W.tpw(5);
    ok("premise: the re-pace saved",!t2.err&&t2.ups.length===1,t2.err);
    const u=await W.tap("cbUndo();");
    ok("↩ Undo is not refused",!u.err&&u.ups.length===1,u.err);
    const after=W.dbRows();
    ok("↩ Undo puts every lesson row back as it was before the re-pace (the trimmed rows return with their cells)",sameRows(after,before),
      Object.keys(before).filter(k=>JSON.stringify(before[k])!==JSON.stringify(after[k])).slice(0,5).map(k=>[k,before[k],after[k]]));
  }

  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.error("HARNESS ERROR",e&&e.stack||e); process.exit(2); });

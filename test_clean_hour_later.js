/*
 * test_clean_hour_later.js — 🧽 CKHLATER: a cleaning hour picked for LATER today (her "can we do both and b" 2026-11-30; her "Yes,
 * build it" 2026-11-30 to the design check house-step8-hourB-design.md §f: a gap only today's live lay reads; the saved week never moves).
 * The WHOLE app runs per device (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d; school 9:00–3:30, lunch 12:00–12:45,
 * kid_b at a timed co-op Thursday 9:00–1:00; a scheduler-placed 15-min Read-aloud shared by kid_a and kid_b). The kids check their cards
 * off in the order their screen shows them, each at its laid end. Lays compared = what Today and the kid's Day page draw:
 * dsDoneAtTime(mlQueueLay(dsRetime(...))).
 *   0 the change is where she said yes: three one-line 🧽 CKHLATER hooks in MOMLOOP (lunchOf · family time · "who can take Mom"),
 *     ckHHold and ckHShows' time check in CLEANHOUR; nothing in the scheduler, the school-end guard, a re-lay, DAYSTART or EVHOLD
 *   1 inert without a later hour: byte-identical lays to "the app before" (the hooks put back) Mon–Fri, played; also with a start-now hour
 *   2 her example — a late day (every kid ready at 11:30), 🧽 at 2:00 for 1 hour, sent at 11:30: ONE update, no day start; from Send on
 *     no open card of a kid in it sits in 2:00–3:00 and every card before 2:00 keeps its time; the "won't fit" number is the lay's;
 *     the card in hand follows the lunch rule (her choice 1); the kid's list shows at 2:00, not before (choice 3); nothing is written
 *     at 2:00 with devices awake, and a device that wakes after 2:00 draws the same; "who can take Mom" skips a kid in it; Undo after the start
 *   3 change time before it starts (ONE update) · Undo before it starts (the lay and the saved week back exactly) · times refused
 *   4 a kid whose day would START inside the hour gets the start-now hour's "ready at" (Morning Notebook still first); the co-op end
 *   5 the shared Read-aloud: both copies after the hour of the one kid in it · 6 lunch
 *   7 the saved week byte-identical through a played co-op Thursday (where the week cascade writes) — with and without the hour
 *   8 Dad on his link with his code: every step; a kid's device, a Dad link without the code: refused; ?dryrun=1 writes nothing
 *  10 her choice 2, "Hold my time too" (momHold): off = byte-identical to a copy without its line (Mon–Fri, a start-now hour, a later
 *     hour); on = no card that needs Mom inside the hour for any kid, her turn order kept, the sheet's "won't fit" counts it; Change time
 *     flips it; Undo; Dad with his code; hidden after school; the start-now sheet has none
 *  11 her "Yes, there too" (CKHMOMNOW): the tick on the start-now sheet — off = the start-now hour byte for byte against the build before
 *     this commit (CHL_PRE2: sheet apart from the tick row, the one write, every lay, Undo); on = no card that needs Mom from Send to the
 *     hour's end, her order kept, the sheet's "won't fit" counts it, the saved week still, Undo back exactly; Dad; hidden after school
 *   9 her choice 3, the heads-up line: from Send to the start for each kid in it (not for a kid outside it), on Mom's Home Base and Dad's
 *     Day with who's in; gone on Undo; follows Change time · her choice 4, after school too: nothing moves (every lay and the saved week
 *     byte-identical), no day start; the list draws until midnight and leaves at the day roll; stars as in school; stopped at midnight;
 *     latest start 11:30 PM; an hour that starts in school stops at the school day's end
 * CHL_BEFORE_SRC: build "the app before" from a clean copy while HOUSE_INDEX carries a planted fault (a fault fails a check, never the harness).
 *   It must be a pristine copy of THIS branch's own index.html: the builders put back this branch's later-hour lines by their exact text,
 *   so main's index (which has none of them) makes them throw "cannot be built".
 *  12 the hub's four misses (2026-11-30): a momHold record that starts after school holds nothing; a cleaning day switched on over a planned
 *     later hour makes no gap (and hides the heads-up line); a record with at but no sent makes no gap, and the sheet never writes one; a
 *     start-now record never shows the heads-up line, even when its start is a minute ahead of this device's clock
 * run: node test_clean_hour_later.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const W=require(path.join(__dirname,"test_fixtures","house_world.js"));
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,900)+")":"")); } };
const J=x=>JSON.stringify(x);
const G=f=>{ try{ return f(); }catch(e){ return false; } };   // a check that reads a missing field fails as a check, not as a crash
const IDX=process.env.HOUSE_INDEX||path.join(__dirname,"index.html"), SRC=fs.readFileSync(IDX,"utf8");
// ── the app before: the later hour's hooks put back (the three MOMLOOP lines, ckHShows' time check) ──
const BEFORE=(()=>{ let s=process.env.CHL_BEFORE_SRC?fs.readFileSync(process.env.CHL_BEFORE_SRC,"utf8"):SRC;
  const one=(re,b,l)=>{ const m=s.match(re); if(!m||m.length!==1) throw new Error("test_clean_hour_later: the app before cannot be built — "+l); s=s.replace(re,()=>b); };
  one(/\n        \.concat\(\(typeof ckHHold[^\n]*\/\/ 🧽 CKHLATER[^\n]*/g,"","lunchOf");
  one(/          W=W\.concat\(fixedOf\(k\)\)\.concat\([^\n]*\/\/ 🧽 CKHLATER[^\n]*/g,"          W=W.concat(fixedOf(k));","family time");
  one(/\n    if\(typeof ckHHold[^\n]*\/\/ 🧽 CKHLATER[^\n]*/g,"","Mom-take");
  one(/&&\(!r\.at\|\|_lbNowMin\(\)>=r\.start\); \}   \/\/ CKHLATER[^\n]*/g,"; }","ckHShows");
  one(/\n    try\{ if\(typeof ckHMomHold[^\n]*\/\/ 🧽 CKHLATER[^\n]*/g,"","Mom's time");
  one(/        let s=tgt; if\(allHand\) s=_mlHandStep\(s,_grp\[g\]\[0\]\.dur\|\|20,W,\(_lw\?\[_lw\]:\[\]\)\.concat\([^\n]*\/\/ 🧽 CKHLATER · LUNCHGRACE[^\n]*/g,"        let s=tgt; if(allHand) s=_mlHandStep(s,_grp[g][0].dur||20,W,_lw?[_lw]:[]); else {   // LUNCHGRACE","the shared card in hand");
  const t=path.join(os.tmpdir(),"chl_before_"+process.pid+".html"); fs.writeFileSync(t,s); return t; })();
// …and the build before the start-now tick (CKHMOMNOW, its own commit): the five edits put back
const PRE2=(()=>{ let s=process.env.CHL_BEFORE_SRC?fs.readFileSync(process.env.CHL_BEFORE_SRC,"utf8"):SRC;
  const one=(a,b,l)=>{ const n=s.split(a).length-1; if(n!==1) throw new Error("test_clean_hour_later: the build before CKHMOMNOW cannot be built — "+l+" found "+n+"×"); s=s.replace(a,()=>b); };
  one('if(!(r&&r.momHold&&r.sent&&!r.undone&&!hhCleanDay(iso)&&r.end>r.start)) return [];   /* CKHMOMNOW: a start-now hour\'s tick too (her "Yes, there too" 2026-11-30) */','if(!(r&&r.momHold&&r.at&&r.sent&&!r.undone&&!hhCleanDay(iso)&&r.end>r.start)) return [];',"ckHMomHold");
  one("  if(t.school) h+='<label","  if(d.at!=null&&t.school) h+='<label","the tick row");
  one("if(d.mom&&t.school) rec.momHold=true;   // CKHLATER · CKHMOMNOW: the tick, later or now (only in school; absent when off)","if(d.at!=null&&d.mom&&t.school) rec.momHold=true;   // CKHLATER","Send");
  one("const n=d.mom?ckHUnfitMom(d,iso,t,kids):ckHUnfit(kids,t.end,iso);","const n=ckHUnfit(kids,t.end,iso);","the won't-fit");
  one("  if(d.mom&&t.school) line+=' Your time is held too: cards that need you wait until '+fromMin(t.end)+'.';   // CKHMOMNOW\n  else if(d.who.mom)","  if(d.who.mom)","the line");
  const t=path.join(os.tmpdir(),"chl_pre2_"+process.pid+".html"); fs.writeFileSync(t,s); return t; })();
// …and the build without the "Hold my time too" line only (her choice 2): with the tick off every lay must equal it
const NOMH=(()=>{ let s=process.env.CHL_BEFORE_SRC?fs.readFileSync(process.env.CHL_BEFORE_SRC,"utf8"):SRC; const re=/\n    try\{ if\(typeof ckHMomHold[^\n]*\/\/ 🧽 CKHLATER[^\n]*/g, m=s.match(re);
  if(!m||m.length!==1) throw new Error("test_clean_hour_later: the build without the Mom line cannot be built"); s=s.replace(re,""); const t=path.join(os.tmpdir(),"chl_nomh_"+process.pid+".html"); fs.writeFileSync(t,s); return t; })();
const toMin=s=>{ const m=/(\d+):(\d+)\s*([AP]M)/i.exec(s||""); if(!m) return null; return (+m[1]%12+(m[3].toUpperCase()==="PM"?12:0))*60+ +m[2]; };
const fm=m=>((Math.floor(m/60)+11)%12+1)+":"+String(m%60).padStart(2,"0")+" "+(m>=720?"PM":"AM");
const KIDS=["kid_a","kid_b","kid_c","kid_d"], END=toMin("3:30 PM"), MON="2026-11-16", THU="2026-11-19";
const DATE=iso=>{ const [y,m,d]=iso.split("-").map(Number); return [y,m,d]; };
const DN=iso=>["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][new Date(iso+"T12:00:00").getDay()];
async function scene(o){ o=o||{};
  const cfg=JSON.parse(J(W.FX.db.config)); cfg.rules.familyBlocks={fb_ra:{name:"Read-aloud",kids:["kid_a","kid_b"],days:["Mon","Tue","Wed","Thu","Fri"],at:"auto",items:[{key:"ra",name:"Read-aloud",minutes:15}]}};
  const w=await W.world({mode:"preview",tree:{config:cfg}}); const s={w,last:{}};
  s.iso=o.iso||MON; s.dn=DN(s.iso);
  s.M=w.boot("M","devM",{mom:true});
  if(o.before){ s.B=S.bootDevice({name:"B",dev:"devB",db:w.db,clock:w.clock,sched:w.sched,family:W.FX.family,indexPath:BEFORE}); s.B.momOn(); w.devs.push(s.B);
    s.C=S.bootDevice({name:"C",dev:"devC",db:w.db,clock:w.clock,sched:w.sched,family:W.FX.family,indexPath:NOMH}); s.C.momOn(); w.devs.push(s.C); }
  if(o.pre2){ s.P=S.bootDevice({name:"P",dev:"devP",db:w.db,clock:w.clock,sched:w.sched,family:W.FX.family,indexPath:PRE2}); s.P.momOn(); w.devs.push(s.P); }
  s.K=w.boot("K","devK"); s.K.run("kcKid='kid_a';1");
  if(o.dad){ s.D=w.boot("D","devD"); s.D.run("HA_LS.setItem('ha_kiosk','dad');dadUnlocked=true;1"); s.L=w.boot("L","devL"); s.L.run("HA_LS.setItem('ha_kiosk','dad');dadUnlocked=false;1"); }
  await w.flush(); s.WK=s.M.get("WK");
  s.at=async m=>{ const [y,mo,d]=DATE(s.iso); await w.at(y,mo,d,Math.floor(m/60),m%60); };
  s.ck=()=>w.get(s.WK+"/checked")||{};
  s.lay=d=>JSON.parse((d||s.M).run("JSON.stringify(dsDoneAtTime(mlQueueLay(dsRetime(displacedResult?displacedResult.tasks:weekData.tasks))))"));
  s.rows=(L,k)=>{ const ck=s.ck(); return L.filter(t=>t&&t.who===k&&t.day===s.dn&&!String(t.id).endsWith("_c")&&!t._eowOverflow&&!t._dayDrop&&!/lunch/i.test(t.title||"")&&toMin(t.time)!=null).sort((a,b)=>toMin(a.time)-toMin(b.time)).map(t=>({id:t.id,at:toMin(t.time),dur:+t.dur||20,key:t.subjectKey||t.famItem||"",mom:t.mom==="required",done:!!ck[t.id]})); };
  s.open=(L,k)=>s.rows(L,k).filter(r=>!r.done);
  s.inside=(L,a,b,kids)=>{ const o2={}; (kids||KIDS).forEach(k=>{ const x=s.open(L,k).filter(r=>r.at<b&&r.at+r.dur>a).map(r=>fm(r.at)+" "+r.key); if(x.length) o2[k]=x; }); return o2; };
  s.unfit=L=>KIDS.reduce((n,k)=>n+s.open(L,k).filter(r=>r.at+r.dur>END).length,0);
  s.stackedFit=L=>{ const out=[]; KIDS.forEach(k=>{ const q=s.open(L,k).filter(r=>r.at+r.dur<=END); for(let i=1;i<q.length;i++) if(q[i].at<q[i-1].at+q[i-1].dur) out.push(k+" "+q[i-1].key+"/"+q[i].key); }); return out; };
  s.show=(L,k)=>s.rows(L,k).map(r=>(r.done?"✓":"")+fm(r.at).replace(/ (AM|PM)/,"")+" "+r.key).join(" | ");
  s.ds=async(k,v)=>{ s.M.run('db.ref(WK+"/dayStart/'+s.dn+'/'+k+'").set("'+v+'")'); await w.flush(); };
  // the kids check off in the order their screen shows, each at its laid end, up to `upto`; never a card that crosses `skip`
  s.play=async(upto,skip)=>{ for(let g=0;g<90;g++){ const L=s.lay(), ck=s.ck(); let best=null;
      L.forEach(t=>{ if(!t||t.day!==s.dn||String(t.id).endsWith("_c")||t._eowOverflow||t._dayDrop||ck[t.id]||/lunch/i.test(t.title||"")) return; const a=toMin(t.time); if(a==null) return; const e=a+(+t.dur||20); if(e>upto) return; if(skip&&a<skip[1]&&e>skip[0]) return; if(!best||e<best.e) best={t,e}; });
      if(!best) return; const [y,mo,d]=DATE(s.iso); const at=new Date(y,mo-1,d,Math.floor(best.e/60),best.e%60).getTime(); if(at>w.clock.now) w.clock.now=at; s.M.fn("finalizeDone")(best.t.id,s.M.fn("nowTs")()); s.last[best.t.who]=best.e; await w.flush(3000); } };
  s.rec=()=>w.get("household/cleanhour/"+s.iso)||null;
  s.later=(d,at,mins,extra)=>d.run("ckOpen=true;ckHOpen();"+(extra||"")+(mins?"ckHSet('mins',"+mins+");":"")+"ckHSet('at','"+at+"');JSON.stringify(ckHDraft&&ckHDraft.at)");
  s.tasks=()=>J(w.get(s.WK+"/tasks"));
  s.hot=m=>w.since(m).filter(l=>/cleanhour|dayStart|\/tasks|\/checked/.test(l.path+" "+(l.keys||[]).join(" ")));
  return s;
}
(async()=>{
console.log("0 · the change is where she said yes");
{ const cut=(a,b)=>{ const i=SRC.indexOf(a), j=SRC.indexOf(b,i); return (i<0||j<0)?"":SRC.slice(i,j); };
  const ML=cut("// MOMLOOP_START","// MOMLOOP_END"), tagged=ML.split("\n").filter(l=>/\/\/ 🧽 CKHLATER/.test(l));
  ok("MOMLOOP: exactly five 🧽 CKHLATER lines, each one line — three read ckHHold (lunchOf, family time, \"who can take Mom\"), one the shared card in hand (LUNCHGRACE), one reads ckHMomHold (Mom's blocks)", tagged.length===5&&tagged.filter(l=>/ckHHold\(k(id)?,routineDateISO\(_todayDay\)\)/.test(l)).length===3&&tagged.filter(l=>/\/\/ 🧽 CKHLATER · LUNCHGRACE/.test(l)&&/ckHHold\(t\.who,routineDateISO\(_todayDay\)\)/.test(l)).length===1&&tagged.filter(l=>/ckHMomHold\(routineDateISO\(_todayDay\)\)\.forEach\(function\(w\)\{ _blkIv\.push\(w\); \}\)/.test(l)).length===1, tagged.map(l=>l.trim().slice(0,90)));
  ok("MOMLOOP: nothing else of the hour (no ckH…, no cleanhour outside those five lines)", !/\bckH[A-Z][a-z]|cleanhour|CLEANHOUR/.test(ML.split("\n").filter(l=>!/\/\/ 🧽 CKHLATER/.test(l)).join("\n")));
  [["DAYSTART","// DAYSTART_START","// DAYSTART_END"],["RUNDISP","// RUNDISP_START","// RUNDISP_END"],["RELAY","// RELAY_START","// RELAY_END"],["SCHOOLEND (school-end guard)","// SCHOOLEND_START","// SCHOOLEND_END"],["EVHOLD (evHoldFor)","// EVHOLD_START","// EVHOLD_END"]].forEach(([n,a,b])=>{ const t=cut(a,b); ok(n+": carries nothing of the later hour", t.length>0&&!/ckHHold|CKHLATER|cleanhour/.test(t)); });
  const B=cut("// CKHLATER_START","// CKHLATER_END");
  ok("CKHLATER writes only one way: if(_hhWrite()) db.ref().update(…)", (B.match(/db\.ref\(/g)||[]).length===1&&/if\(_hhWrite\(\)\) db\.ref\(\)\.update\(upd\)/.test(B));
  ok("her choice 4 sits in two constants: CKH_AT_AHEAD = 5 min, CKH_AT_LATEST = 11:30 PM", /const CKH_AT_AHEAD=5;/.test(SRC)&&/const CKH_AT_LATEST=23\*60\+30;/.test(SRC));
  const pre=SRC.split("\n").filter(l=>/\/\/ 🧽 CLEANHOUR · CKHLATER: the heads-up line/.test(l));
  ok("her choice 3: the heads-up line sits beside each of the five list hooks (Skylight, the Day page, Kids' Corner, Dad's Day, Home Base)", pre.length===5&&pre.every(l=>/ckHPreHTML\(/.test(l))&&["renderSkylight","renderSchedule","kcChoresHTML","renderDadsDay","renderMomsDay"].every(f=>{ const i=SRC.indexOf("function "+f+"("), j=SRC.indexOf("\nfunction ",i+10); return SRC.slice(i,j).includes("the heads-up line before a later hour"); }), pre.length);
}

console.log("\n1 · inert without a later hour: byte-identical to the app before, Mon–Fri, played");
{ const s=await scene({before:true}); const days=["2026-11-16","2026-11-17","2026-11-18","2026-11-19","2026-11-20"], diff=[];
  for(const iso of days){ s.iso=iso; s.dn=DN(iso); s.last={}; for(const m of [toMin("9:30 AM"),toMin("11:55 AM"),toMin("12:20 PM"),toMin("2:30 PM")]){ await s.at(m); await s.play(m); if(J(s.lay(s.M))!==J(s.lay(s.B))) diff.push(iso+" "+fm(m)); if(J(s.lay(s.M))!==J(s.lay(s.C))) diff.push("no-Mom-line "+iso+" "+fm(m)); } }
  ok("no hour: every lay equal to the app before — main's MOMLOOP, all five later-hour lines out (5 days × 9:30, 11:55, 12:20, 2:30)", diff.length===0, diff);
  ok("…and to the build without the \"Hold my time too\" line (her choice 2: off = nothing)", (()=>{ return J(s.lay(s.M))===J(s.lay(s.C)); })());
  // a start-now hour (1A) on a fresh Monday: still equal
  const t=await scene({before:true}); await t.at(toMin("9:00 AM")); await t.play(toMin("9:40 AM")); await t.at(toMin("9:45 AM"));
  t.M.run("ckOpen=true;ckHOpen();ckHSend();1"); await t.w.flush(); const r=t.rec();
  ok("a start-now hour is still the start-now hour: no at, no momHold in the record", G(()=>r.sent>0&&!("at" in r)&&!("momHold" in r)), r&&Object.keys(r));
  const d1=[]; for(const m of [toMin("9:46 AM"),toMin("11:00 AM"),toMin("1:30 PM")]){ await t.at(m); if(J(t.lay(t.M))!==J(t.lay(t.B))) d1.push(fm(m)); if(J(t.lay(t.M))!==J(t.lay(t.C))) d1.push("no-Mom-line "+fm(m)); }
  ok("…and every lay with it equal to the app before (9:46, 11:00, 1:30)", d1.length===0, d1);
  ok("…its kids' lists show at once (ckHShows on the kid's device)", t.K.run("ckHShows('kid_a')")===true);
  await t.at(toMin("9:50 AM")); ok("…and it holds no window: \"who can take Mom\" answers as the app before during it, no heads-up line", t.M.run("_mlOnTimedCoop('kid_a')")===t.B.run("_mlOnTimedCoop('kid_a')")&&t.M.run("JSON.stringify(ckHHold('kid_a','"+MON+"'))")==="[]"&&t.K.run("ckHPreHTML('kid_a')")==="");
}

console.log("\n2 · her example: a late day (every kid ready at 11:30), 🧽 at 2:00 for 1 hour, sent at 11:30");
const H0=toMin("2:00 PM"), H1=toMin("3:00 PM");
{ const s=await scene({before:true}); const {w,M,K}=s;
  await s.at(toMin("8:50 AM")); for(const k of KIDS) await s.ds(k,"11:30 AM"); await s.at(toMin("11:30 AM"));
  const L0=s.lay(), T0=s.tasks();
  const atv=s.later(M,"14:00"); ok("the sheet takes 2:00 (\"Later today\" · a time)", atv===String(H0), atv);
  const sheet=M.run("ckBtnHTML()"), line=(sheet.match(/Cleaning hour 2:00 PM–3:00 PM[^<]*/)||[""])[0];
  { const nowF=M.run("ckHSet('at','now');ckHFormHTML()"); M.run("ckHSet('at','14:00');1"); ok("\"Hold my time too\" on both sheets, off (the start-now one since her \"Yes, there too\")", /<input type="checkbox" onchange="ckHSet\('momHold'\)"> <b>Hold my time too/.test(nowF)&&/<input type="checkbox" onchange="ckHSet\('momHold'\)"> <b>Hold my time too/.test(M.run("ckHFormHTML()"))); }
  ok("the sheet's line: the hour, cards in it move after it, cards before stay, when the kids see it", /School cards in that time move after it; cards before it stay where they are/.test(line)&&/The kids see their list at 2:00 PM/.test(line), line);
  const nSheet=(()=>{ const m=line.match(/(\d+) cards? won’t fit/); return m?+m[1]:0; })();
  ok("opening the sheet wrote nothing and left no record or day start behind", !s.rec()&&M.run("JSON.stringify(ckHRec('"+MON+"'))")==="null"&&J(w.get(s.WK+"/dayStart"))===J(M.run("JSON.stringify(dayStarts)")&&w.get(s.WK+"/dayStart")), M.run("JSON.stringify(dayStarts[_todayDay])"));
  const m1=w.mark(); G(()=>M.run("ckHSend()")); await w.flush(); const ws=w.since(m1).filter(l=>/cleanhour|dayStart/.test(l.path+" "+(l.keys||[]).join(" ")));
  ok("📨 Send: ONE multi-path update, no whole-node set", ws.length===1&&ws[0].op==="update"&&!ws[0].whole, ws.map(l=>[l.op,l.path]));
  const keys=G(()=>ws[0].keys.slice().sort())||[];
  ok("…the record's fields with at, and NO day start (nobody's day starts inside 2:00–3:00)", J(keys)===J(["at","by","ds","end","mins","plan","rooms","sent","start","undone","who"].map(k=>"household/cleanhour/"+MON+"/"+k).sort().filter(k=>!/\/ds$/.test(k)||keys.includes(k))) && !keys.some(k=>/dayStart/.test(k))&&keys.includes("household/cleanhour/"+MON+"/at"), keys);
  const R=s.rec(); ok("the record: at true, start 2:00, end 3:00, 60 min, by mom", G(()=>R.at===true&&R.start===H0&&R.end===H1&&R.mins===60&&R.by==="mom"), R&&{at:R.at,start:R.start,end:R.end,mins:R.mins,by:R.by});
  const L1=s.lay();
  ok("from Send on: no open card of a kid in it sits in 2:00–3:00", J(s.inside(L1,H0,H1))==="{}", s.inside(L1,H0,H1));
  const before=k=>s.open(L0,k).filter(r=>r.at+r.dur<=H0).map(r=>r.id+"@"+r.at).join();
  ok("every card that ended by 2:00 keeps its time", KIDS.every(k=>before(k)===s.open(L1,k).filter(r=>r.at+r.dur<=H0).map(r=>r.id+"@"+r.at).join()), KIDS.map(k=>s.show(L1,k)));
  ok("the cards that were in the hour are after it, in the same order", KIDS.every(k=>{ const was=s.open(L0,k).filter(r=>r.at+r.dur>H0).map(r=>r.id), now=s.open(L1,k).filter(r=>r.at>=H1).map(r=>r.id); return J(was)===J(now); }), KIDS.map(k=>s.show(L1,k)));
  ok("nothing stacked among the cards that fit the day; the Closing Notebook last where everything fits", s.stackedFit(L1).length===0&&KIDS.every(k=>{ const q=s.open(L1,k); return !q.length||s.unfit(L1)>0&&q.some(r=>r.at+r.dur>END)||/clos/i.test(q[q.length-1].key); }), [s.stackedFit(L1),KIDS.map(k=>s.show(L1,k))]);
  ok("the sheet's \"won't fit\" number is the lay's ("+nSheet+")", nSheet===s.unfit(L1), [nSheet,s.unfit(L1)]);
  ok("the saved week did not move at Send", s.tasks()===T0);
  ok("tick off (the default): the lay equals the build without the \"Hold my time too\" line", J(L1)===J(s.lay(s.C)));
  ok("the kid's list does not show at 11:30 (her choice 3), and the hour does not open their afternoon early", K.run("ckHShows('kid_a')")===false&&!/Cleaning hour/.test(K.run("ckHPanelHTML('kid_a')"))&&K.run("rtAvailable('afternoon','kid_a',_todayDay)")===false);
  ok("her choice 3: the kid's heads-up line from Send — 🧽 Cleaning hour at 2:00 PM — on Kids' Corner, without the list", /🧽 Cleaning hour at 2:00 PM/.test(K.run("kcChoresHTML('kid_a')"))&&!/🧽 Cleaning hour ·/.test(K.run("kcChoresHTML('kid_a')")));
  ok("…Mom's Home Base and Dad's Day: the same line with the end and who's in", /🧽 Cleaning hour at 2:00 PM[^]*3:00 PM[^]*Kid/i.test(M.run("ckHPreHTML('mom')"))&&/🧽 Cleaning hour at 2:00 PM/.test(M.run("ckHPreHTML('dad')")), M.run("ckHPreHTML('mom')"));
  ok("Mom's button says it: 🧽 Cleaning hour at 2:00 PM, with ✏️ Change time and ↩ Undo", /🧽 Cleaning hour at 2:00 PM/.test(M.run("ckBtnHTML()"))&&/ckHRetime\(this\.value\)/.test(M.run("ckOpen=true;ckBtnHTML()"))&&/ckHUndo\(\)/.test(M.run("ckBtnHTML()")));
  // played on to just before the hour
  await s.play(H0-1); await s.at(H0-6); const Lh=s.lay();
  const hand=KIDS.map(k=>{ const q=s.open(Lh,k); return q.length?{k,f:q[0],lc:s.last[k]}:null; }).filter(Boolean);
  ok("1:54: no open card of a kid in it crosses into 2:00–3:00 (each ends by 2:00 or starts at 3:00 or later)", KIDS.every(k=>s.open(Lh,k).every(r=>r.at+r.dur<=H0||r.at>=H1)), KIDS.map(k=>s.show(Lh,k)));
  const crossing=hand.filter(x=>x.lc!=null&&x.lc<H0&&x.lc+x.f.dur>H0);
  ok("her choice 1 (the lunch rule): a card in hand that can't finish by 2:00 is shown after the hour ("+crossing.map(x=>x.k+" "+x.f.key+" "+fm(x.f.at)).join(", ")+")", crossing.length>=1&&crossing.every(x=>x.f.at>=H1), hand.map(x=>[x.k,x.f.key,fm(x.f.at),x.lc&&fm(x.lc)]));
  ok("…and the kid's list still does not show at 1:54", K.run("ckHShows('kid_a')")===false);
  const m2=w.mark(); await s.at(H0+2); const hot=s.hot(m2);
  ok("2:00 comes with three devices awake: nothing is written (no record, no day start, no saved week, no check-off)", hot.length===0, hot.map(l=>[l.op,l.path]));
  ok("at 2:02 the kid's list shows, on the kid's device; the heads-up line is gone", K.run("ckHShows('kid_a')")===true&&/🧽 Cleaning hour/.test(K.run("ckHPanelHTML('kid_a')"))&&K.run("ckHPreHTML('kid_a')")===""&&/🧽 Cleaning hour ·/.test(K.run("kcChoresHTML('kid_a')")));
  const N=w.boot("N","devN"); N.run("kcKid='kid_b';1"); await w.flush();
  ok("a device that wakes after 2:00 draws the same day and the same list", J(s.lay(N))===J(s.lay(M))&&N.run("ckHShows('kid_b')")===true);
  ok("\"who can take Mom\": a kid in the hour is skipped while it runs; the app before would offer them", M.run("_mlOnTimedCoop('kid_c')")===true&&s.B.run("_mlOnTimedCoop('kid_c')")===false);
  await s.at(H0+10); const m3=w.mark(); M.run("ckHUndo()"); await w.flush(); const wu=w.since(m3).filter(l=>/cleanhour|dayStart/.test(l.path+" "+(l.keys||[]).join(" ")));
  ok("↩ Undo after the start (2:10): ONE update, no day start touched", wu.length===1&&!(wu[0].keys||[]).some(k=>/dayStart/.test(k)), wu.map(l=>[l.op,l.path,l.keys]));
  ok("…the lay is the app before's from now (the hole is gone everywhere)", J(s.lay(M))===J(s.lay(s.B))&&J(s.lay(K))===J(s.lay(s.B)), KIDS.map(k=>s.show(s.lay(M),k)));
  ok("…the kid's list is gone", K.run("ckHShows('kid_a')")===false);
}

console.log("\n3 · change time before it starts · Undo before it starts · times refused");
{ const s=await scene({before:true}); const {w,M}=s; await s.at(toMin("9:00 AM")); await s.play(toMin("9:30 AM")); await s.at(toMin("9:30 AM"));
  const L0=s.lay(), T0=s.tasks();
  M.run("ckOpen=true;ckHOpen();1");
  const now=toMin("9:30 AM");
  ok("too soon is refused (now + 2 min): the draft stays \"now\"", M.run("ckHSet('at',"+(now+2)+");JSON.stringify(ckHDraft.at)")==="null");
  ok("now + 5 is taken (her choice 4)", M.run("ckHSet('at',"+(now+5)+");JSON.stringify(ckHDraft.at)")===String(now+5));
  ok("after 11:30 PM is refused (11:31 PM)", M.run("ckHSet('at','23:31');JSON.stringify(ckHDraft.at)")===String(now+5));
  ok("after school is taken (her choice 4: 3:30 PM), and so is 11:30 PM", M.run("ckHSet('at','15:30');JSON.stringify(ckHDraft.at)")===String(toMin("3:30 PM"))&&M.run("ckHSet('at','23:30');JSON.stringify(ckHDraft.at)")===String(toMin("11:30 PM")));
  ok("\"Now\" goes back to the start-now hour", M.run("ckHSet('at','now');JSON.stringify(ckHDraft.at)")==="null");
  M.run("ckHSet('at','10:45');ckHSend();1"); await w.flush();
  const L1=s.lay(); ok("sent for 10:45–11:45: nothing of anyone in it inside", J(s.inside(L1,toMin("10:45 AM"),toMin("11:45 AM")))==="{}"&&G(()=>s.rec().start===toMin("10:45 AM")), s.inside(L1,toMin("10:45 AM"),toMin("11:45 AM")));
  const m1=w.mark(); const ru=M.run("JSON.stringify(ckHRetime('13:00'))"); await w.flush(); const wr=w.since(m1).filter(l=>/cleanhour|dayStart/.test(l.path+" "+(l.keys||[]).join(" ")));
  ok("✏️ Change time to 1:00: ONE update — start, end, mins, ds; nothing else", wr.length===1&&J((wr[0].keys||[]).slice().sort())===J(["ds","end","mins","start"].map(k=>"household/cleanhour/"+MON+"/"+k)), wr.map(l=>[l.op,l.keys]));
  ok("…the heads-up line follows: 🧽 Cleaning hour at 1:00 PM", /Cleaning hour at 1:00 PM/.test(s.K.run("ckHPreHTML('kid_a')"))&&/Cleaning hour at 1:00 PM/.test(M.run("ckHPreHTML('mom')")));
  const L2=s.lay(), R=s.rec();
  ok("…the record says 1:00–2:00; nothing inside 1:00–2:00; nothing stacked", G(()=>R.start===toMin("1:00 PM")&&R.end===toMin("2:00 PM"))&&J(s.inside(L2,toMin("1:00 PM"),toMin("2:00 PM")))==="{}"&&s.stackedFit(L2).length===0, [R&&R.start,s.inside(L2,toMin("1:00 PM"),toMin("2:00 PM"))]);
  ok("…the cards that were held for 10:45 are back where the app before lays them, up to 1:00", KIDS.every(k=>J(s.open(L2,k).filter(r=>r.at+r.dur<=toMin("1:00 PM")).map(r=>r.id+"@"+r.at))===J(s.open(s.lay(s.B),k).filter(r=>r.at+r.dur<=toMin("1:00 PM")).map(r=>r.id+"@"+r.at))), KIDS.map(k=>s.show(L2,k)));
  ok("a bad time is refused and writes nothing", (()=>{ const m=w.mark(); const x=M.run("ckHRetime('9:31')"); return x===null&&w.since(m).length===0; })());
  const m2=w.mark(); M.run("ckHUndo()"); await w.flush(); const wu=w.since(m2).filter(l=>/cleanhour|dayStart/.test(l.path+" "+(l.keys||[]).join(" ")));
  ok("↩ Undo before it starts: ONE update", wu.length===1, wu.map(l=>[l.op,l.path]));
  ok("…the lay is exactly the lay before Send, and the app before's", J(s.lay())===J(L0)&&J(s.lay())===J(s.lay(s.B)), KIDS.map(k=>s.show(s.lay(),k)));
  ok("…the saved week byte-identical to before Send", s.tasks()===T0);
  ok("…the heads-up line is gone (kid, Mom)", s.K.run("ckHPreHTML('kid_a')")===""&&M.run("ckHPreHTML('mom')")==="");
  await s.at(toMin("1:05 PM"));
  // a hour already started can't be re-timed
  M.run("ckOpen=true;ckHOpen();ckHSet('at','13:15');ckHSend();1"); await w.flush(); await s.at(toMin("1:20 PM"));
  ok("✏️ Change time once it has started: refused, nothing written", (()=>{ const m=w.mark(); const x=M.run("ckHRetime('14:00')"); return x===null&&w.since(m).length===0; })());
  // a start-now hour after an undone later one: the at mark goes, so the start-now hour shows at once
  M.run("ckHUndo();1"); await w.flush(); const m3=w.mark(); M.run("ckOpen=true;ckHOpen();ckHSend();1"); await w.flush(); const k3=G(()=>w.since(m3).find(l=>l.op==="update").keys)||[];
  ok("a start-now hour after an undone later one: its update clears at, and the kids see it at once", k3.includes("household/cleanhour/"+MON+"/at")&&!("at" in (s.rec()||{at:1}))&&s.K.run("ckHShows('kid_a')")===true, k3);
}

console.log("\n4 · a kid whose day would start inside the hour · the co-op end");
{ const s=await scene(); const {w,M}=s; await s.at(toMin("8:45 AM"));
  s.later(M,"09:00"); const m1=w.mark(); M.run("ckHSend()"); await w.flush(); const ks=G(()=>w.since(m1).find(l=>/cleanhour/.test(l.path+" "+(l.keys||[]).join(" "))).keys)||[];
  ok("9:00–10:00 sent at 8:45: every school kid's day would start inside, so each gets \"ready at\" 10:00 in the same update", KIDS.every(k=>ks.includes(s.WK+"/dayStart/monday/"+k))&&KIDS.every(k=>w.get(s.WK+"/dayStart/monday/"+k)==="10:00 AM"), ks.filter(k=>/dayStart/.test(k)));
  const R=s.rec(); ok("…the record keeps each one's old start (none) for Undo", G(()=>KIDS.every(k=>R.ds[k].prev===false&&R.ds[k].set==="10:00 AM")), R&&R.ds);
  const L=s.lay(); ok("…the Morning Notebook is still each kid's first card, at 10:00 (before the shared Read-aloud)", KIDS.every(k=>{ const q=s.open(L,k); return q.length&&/morning/i.test(q[0].key)&&q[0].at===toMin("10:00 AM"); }), KIDS.map(k=>s.show(L,k)));
  const m4=w.mark(); M.run("ckHRetime('09:30')"); await w.flush(); const k4=G(()=>w.since(m4).find(l=>/cleanhour/.test(l.path+" "+(l.keys||[]).join(" "))).keys)||[];
  ok("✏️ Change time to 9:30: nobody's day starts inside 9:30–10:30 any more, so the four starts go back (removed) in the same one update", KIDS.every(k=>k4.includes(s.WK+"/dayStart/monday/"+k)&&!w.get(s.WK+"/dayStart/monday/"+k))&&!s.rec().ds, k4);
  M.run("ckHRetime('09:00')"); await w.flush(); ok("…and back to 9:00: the four starts are 10:00 again", KIDS.every(k=>w.get(s.WK+"/dayStart/monday/"+k)==="10:00 AM"));
  M.run("ckHUndo()"); await w.flush();
  ok("↩ Undo: the four day starts removed", KIDS.every(k=>!w.get(s.WK+"/dayStart/monday/"+k)));
  const c=await scene({iso:THU}); await c.at(toMin("8:59 AM")); await c.play(toMin("9:30 AM")); await c.at(toMin("9:30 AM"));
  c.later(c.M,"12:30"); const m2=c.w.mark(); c.M.run("ckHSend()"); await c.w.flush(); const k2=G(()=>c.w.since(m2).find(l=>/cleanhour/.test(l.path+" "+(l.keys||[]).join(" "))).keys)||[];
  ok("co-op Thursday, 12:30–1:30: only kid_b (home at 1:00, inside it) gets \"ready at\" 1:30", J(k2.filter(k=>/dayStart/.test(k)))===J([c.WK+"/dayStart/thursday/kid_b"])&&c.w.get(c.WK+"/dayStart/thursday/kid_b")==="1:30 PM", k2.filter(k=>/dayStart/.test(k)));
  const L2=c.lay(); ok("…nothing of kid_b's before 1:30; no open card of anyone in it inside 12:30–1:30", c.open(L2,"kid_b").every(r=>r.at>=toMin("1:30 PM"))&&J(c.inside(L2,toMin("12:30 PM"),toMin("1:30 PM")))==="{}", [c.show(L2,"kid_b"),c.inside(L2,toMin("12:30 PM"),toMin("1:30 PM"))]);
}

console.log("\n5 · the shared Read-aloud · 6 lunch");
{ const s=await scene({iso:THU}); const {w,M}=s; await s.at(toMin("8:59 AM")); await s.play(toMin("9:30 AM")); await s.at(toMin("9:30 AM"));
  const ra0=s.open(s.lay(),"kid_a").find(r=>r.key==="ra");
  ok("co-op Thursday: the shared Read-aloud waits for kid_b (home at 1:00) — 1:05, inside 12:30–1:30", G(()=>ra0.at===toMin("1:05 PM")), ra0);
  s.later(M,"12:30","","ckHSet('who','kid_b');ckHSet('who','kid_c');ckHSet('who','kid_d');"); M.run("ckHSend()"); await w.flush();
  ok("the heads-up line: kid_a (in it) sees 🧽 Cleaning hour at 12:30 PM; kid_b (not in it) sees nothing", /Cleaning hour at 12:30 PM/.test(s.K.run("ckHPreHTML('kid_a')"))&&s.K.run("ckHPreHTML('kid_b')")===""&&!/Cleaning hour/.test(s.K.run("kcChoresHTML('kid_b')")));
  ok("the hour is kid_a's only, 12:30–1:30", G(()=>J(Object.keys(s.rec().who))===J(["kid_a"])&&s.rec().start===toMin("12:30 PM")), s.rec()&&s.rec().who);
  const L=s.lay(), ra=k=>s.open(L,k).find(r=>r.key==="ra");
  ok("the shared Read-aloud: both copies together, after kid_a's hour (1:30)", G(()=>ra("kid_a").at===ra("kid_b").at&&ra("kid_a").at===toMin("1:30 PM")), [s.show(L,"kid_a"),s.show(L,"kid_b")]);
  ok("…nothing of kid_a's inside 12:30–1:30", J(s.inside(L,toMin("12:30 PM"),toMin("1:30 PM"),["kid_a"]))==="{}", s.show(L,"kid_a"));
  const m=await scene(); await m.at(toMin("9:00 AM")); m.later(m.M,"09:10","","ckHSet('who','kid_b');ckHSet('who','kid_c');ckHSet('who','kid_d');"); m.M.run("ckHSend()"); await m.w.flush();
  const Lm=m.lay(), rm=k=>m.open(Lm,k).find(r=>r.key==="ra");
  ok("her \"Yes, like lunch\" (the shared card in hand): the Read-aloud in hand for both at 9:05 with kid_a's 9:10–10:10 hour → both copies at 10:10", G(()=>rm("kid_a").at===toMin("10:10 AM")&&rm("kid_b").at===toMin("10:10 AM")), [m.show(Lm,"kid_a"),m.show(Lm,"kid_b")]);
  ok("…kid_b (not in the hour) does their own cards first; nothing of kid_a's inside 9:10–10:10; nothing stacked", m.open(Lm,"kid_b").filter(r=>r.at<toMin("10:10 AM")&&r.key!=="ra").length>=1&&m.open(Lm,"kid_b").filter(r=>r.at<toMin("10:10 AM")).every(r=>r.key!=="ra")&&J(m.inside(Lm,toMin("9:10 AM"),toMin("10:10 AM"),["kid_a"]))==="{}"&&m.stackedFit(Lm).length===0, [m.show(Lm,"kid_a"),m.show(Lm,"kid_b"),m.stackedFit(Lm)]);
  const f=await scene(); await f.at(toMin("9:00 AM")); f.later(f.M,"09:25","","ckHSet('who','kid_b');ckHSet('who','kid_c');ckHSet('who','kid_d');"); f.M.run("ckHSend()"); await f.w.flush();
  const Lf=f.lay(), rf=k=>f.open(Lf,k).find(r=>r.key==="ra");
  ok("…a shared card in hand that can finish before the start stays put (hour 9:25: the Read-aloud 9:05–9:20 for both)", G(()=>rf("kid_a").at===toMin("9:05 AM")&&rf("kid_b").at===toMin("9:05 AM")), [f.show(Lf,"kid_a"),f.show(Lf,"kid_b")]);
  const t=await scene(); await t.at(toMin("9:00 AM")); await t.play(toMin("9:30 AM")); await t.at(toMin("9:30 AM")); t.later(t.M,"11:30"); t.M.run("ckHSend()"); await t.w.flush();
  const L2=t.lay(); ok("an hour 11:30–12:30 joins lunch: no open card of anyone in it between 11:30 and 12:45", J(t.inside(L2,toMin("11:30 AM"),toMin("12:45 PM")))==="{}", KIDS.map(k=>t.show(L2,k)));
}

console.log("\n7 · the saved week through a played co-op Thursday (the week cascade writes on that day)");
{ const runs={};
  for(const mode of ["none","hour"]){ const s=await scene({iso:THU}); await s.at(toMin("8:59 AM")); await s.play(toMin("9:30 AM")); await s.at(toMin("9:30 AM"));
    if(mode==="hour"){ s.later(s.M,"12:30"); s.M.run("ckHSend()"); await s.w.flush(); }
    const m=s.w.mark(); await s.play(toMin("12:30 PM"),mode==="hour"?[toMin("12:30 PM"),toMin("1:30 PM")]:null); await s.at(toMin("12:30 PM"));
    runs[mode]={tasks:s.tasks(),cascade:s.w.since(m).filter(l=>l.path===s.WK+"/tasks"&&l.op==="set").length}; }
  ok("the week cascade really ran that morning (whole-week writes on check-offs: "+runs.hour.cascade+")", runs.hour.cascade>0&&runs.none.cascade>0);
  ok("the saved week at 12:30 is byte-identical with and without the hour", runs.hour.tasks===runs.none.tasks);
}

console.log("\n8 · Dad with his code · nobody else · dry-run");
{ const s=await scene({dad:true}); const {w,M,K,D,L}=s; await s.at(toMin("9:00 AM")); await s.play(toMin("9:30 AM")); await s.at(toMin("9:30 AM"));
  const mk=w.mark(); const kx=[K.run("JSON.stringify(ckHOpen())"),K.run("JSON.stringify(ckHSet('at','13:00'))"),K.run("JSON.stringify(ckHSend())"),K.run("JSON.stringify(ckHRetime('13:00'))"),L.run("JSON.stringify(ckHOpen())"),L.run("JSON.stringify(ckHRetime('13:00'))")];
  ok("a kid's device and a Dad link without the code: every step refuses, nothing written", kx.every(x=>x==="null")&&w.since(mk).length===0, kx);
  ok("Dad with his code: sets 1:00", s.later(D,"13:00")===String(toMin("1:00 PM")));
  D.run("ckHSend()"); await w.flush(); ok("…sends it (by dad, at, 1:00–2:00)", G(()=>s.rec().by==="dad"&&s.rec().at===true&&s.rec().start===toMin("1:00 PM")));
  { const mk2=w.mark(); const kr=[K.run("JSON.stringify(ckHRetime('13:30'))"),L.run("JSON.stringify(ckHRetime('13:30'))")]; ok("while it is planned, a kid's device and a Dad link without the code can't change its time", kr.every(x=>x==="null")&&w.since(mk2).length===0&&G(()=>s.rec().start===toMin("1:00 PM")), kr); }
  ok("Dad's Day shows him the heads-up line", /Cleaning hour at 1:00 PM/.test(D.run("ckHPreHTML('dad')")));
  D.run("ckHRetime('13:30')"); await w.flush(); ok("…changes the time (1:30–2:30)", G(()=>s.rec().start===toMin("1:30 PM")&&s.rec().end===toMin("2:30 PM")));
  D.run("ckHUndo()"); await w.flush(); ok("…and undoes it", G(()=>!!s.rec().undone));
  const Dr=w.boot("Dr","devDr",{mom:true}); Dr.run("HA_LS.setItem('ha_dryrun','1');1"); await w.flush(); const md=w.mark();
  s.later(Dr,"13:00"); const x=Dr.run("ckHSend()"); const y=Dr.run("ckHRetime('13:30')");
  ok("dry-run: Send and Change time work on that device and write nothing", !!x&&!!y&&w.since(md).length===0, w.since(md).map(l=>l.path));
}

console.log("\n10 · her choice 2: Hold my time too");
{ const s=await scene({before:true,dad:true}); const {w,M,D}=s;
  await s.at(toMin("8:50 AM")); for(const k of KIDS) await s.ds(k,"11:30 AM"); await s.at(toMin("11:30 AM"));
  const others="ckHSet('who','kid_b');ckHSet('who','kid_c');ckHSet('who','kid_d');";
  s.later(M,"14:00","",others); const offLine=(M.run("ckHFormHTML()").match(/Cleaning hour 2:00 PM[^<]*/)||[""])[0];
  M.run("ckHSet('momHold');1"); const onLine=(M.run("ckHFormHTML()").match(/Cleaning hour 2:00 PM[^<]*/)||[""])[0], nOn=(onLine.match(/(\d+) cards? won’t fit/)||[0,0])[1]*1;
  ok("the sheet says it: tick off — her time isn't held; tick on — cards that need her wait until 3:00", /Your own time isn’t held/.test(offLine)&&/Your time is held too: cards that need you wait until 3:00 PM/.test(onLine), [offLine,onLine]);
  const T10=s.tasks(), m=w.mark(); M.run("ckHSend()"); await w.flush(); const ks=G(()=>w.since(m).find(l=>/cleanhour/.test(l.path+" "+(l.keys||[]).join(" "))).keys)||[];
  ok("📨 Send writes momHold: true in the same one update", ks.includes("household/cleanhour/"+MON+"/momHold")&&G(()=>s.rec().momHold===true), ks);
  const L=s.lay(), mom=KIDS.map(k=>s.open(L,k).filter(r=>r.mom).map(r=>({k,key:r.key,at:r.at}))).flat().sort((a,b)=>a.at-b.at);
  ok("tick on: no card that needs Mom inside 2:00–3:00 for ANY kid (kid_c is not in the hour)", mom.every(r=>r.at+20<=toMin("2:00 PM")||r.at>=toMin("3:00 PM"))&&mom.some(r=>r.k==="kid_c"&&r.at>=toMin("3:00 PM")), mom.map(r=>fm(r.at)+" "+r.k+" "+r.key));
  ok("…her turn order kept (kid_a, kid_b, then kid_c's two at 3:00 and 3:25)", J(mom.map(r=>r.k+" "+r.key+" "+fm(r.at)))===J(["kid_a math 12:45 PM","kid_b math 1:15 PM","kid_c math 3:00 PM","kid_c phonics 3:25 PM"]), mom.map(r=>r.k+" "+r.key+" "+fm(r.at)));
  ok("…the sheet's \"won't fit\" counted it with the tick as drawn: "+nOn+" = the lay's", nOn===1&&nOn===s.unfit(L), [onLine,s.unfit(L)]);
  ok("…it does something: the lay differs from the build without the line", J(L)!==J(s.lay(s.C)));
  ok("…the saved week unchanged", s.tasks()===T10);
  const m2=w.mark(); M.run("ckHRetime('14:00',false)"); await w.flush(); const k2=G(()=>w.since(m2).find(l=>/cleanhour/.test(l.path+" "+(l.keys||[]).join(" "))).keys)||[];
  ok("✏️ before it starts, the tick off: ONE update with momHold removed; the lay equals the build without the line", k2.includes("household/cleanhour/"+MON+"/momHold")&&!s.rec().momHold&&J(s.lay())===J(s.lay(s.C)), k2);
  M.run("ckHRetime('14:00',true)"); await w.flush(); ok("…and on again", G(()=>s.rec().momHold===true)&&J(s.lay())===J(L));
  M.run("ckHUndo()"); await w.flush(); ok("↩ Undo: the lay is the app before's", J(s.lay())===J(s.lay(s.B)));
  s.later(D,"14:00","",others); D.run("ckHSet('momHold');ckHSend();1"); await w.flush();
  ok("Dad with his code sees the tick and sets it (by dad, momHold)", G(()=>s.rec().by==="dad"&&s.rec().momHold===true&&!s.rec().undone));
  D.run("ckHUndo()"); await w.flush();
  s.later(M,"15:45","",others); ok("after school the tick is hidden", !/Hold my time too/.test(M.run("ckHFormHTML()")));
  M.run("ckHSet('momHold');ckHSend();1"); await w.flush(); ok("…and an after-school Send never writes momHold (no Mom cards are left)", G(()=>s.rec().start===toMin("3:45 PM")&&!s.rec().momHold));
}

console.log("\n11 · her \"Yes, there too\": the tick on the start-now hour");
const TICK=/<label style="display:flex;gap:6px;align-items:center;margin-top:8px;font-size:12px;cursor:pointer"><input type="checkbox"[^>]*> <b>Hold my time too<\/b> <span[^>]*>[^<]*<\/span><\/label>/;
const momRows=(s,L)=>KIDS.map(k=>s.open(L,k).filter(r=>r.mom).map(r=>({k,key:r.key,at:r.at}))).flat().sort((a,b)=>a.at-b.at||a.k.localeCompare(b.k));
{ console.log("   tick OFF");
  const s=await scene({pre2:true,before:true}); const {w,M,P}=s; await s.at(toMin("8:50 AM")); for(const k of KIDS) await s.ds(k,"11:30 AM"); await s.at(toMin("11:30 AM")); await s.play(toMin("12:45 PM")); await s.at(toMin("12:45 PM"));
  const L0=J(s.lay()), only="ckHSet('who','kid_a');ckHSet('who','kid_b');ckHSet('who','kid_d');";
  const fA=M.run("ckOpen=true;ckHOpen();"+only+"ckHFormHTML()"), fP=P.run("ckOpen=true;ckHOpen();"+only+"ckHFormHTML()");
  ok("the start-now sheet = the build before this commit, apart from the one tick row (off)", TICK.test(fA)&&!TICK.test(fP)&&fA.replace(TICK,"")===fP, [fA.length,fP.length]);
  const m=w.mark(); M.run("ckHSend()"); await w.flush(); const ws=w.since(m).filter(l=>/cleanhour|dayStart/.test(l.path+" "+(l.keys||[]).join(" "))), ks=G(()=>ws[0].keys.slice().sort())||[];
  ok("📨 Send, tick off: the one start-now write — no at, no momHold key", ws.length===1&&ws[0].op==="update"&&!ks.some(k=>/\/(at|momHold)$/.test(k))&&ks.includes(s.WK+"/dayStart/monday/kid_c"), ks);
  ok("…every lay = the build before this commit (Mom's device, at 12:45 and 1:20)", J(s.lay())===J(s.lay(P)));
  const offRows=momRows(s,s.lay()); const sameLater=(await s.at(toMin("1:20 PM")), J(s.lay())===J(s.lay(P))); ok("…and at 1:20", sameLater); await s.at(toMin("12:45 PM"));
  console.log("     tick off:     "+offRows.map(r=>fm(r.at)+" "+r.k+" "+r.key).join(" · "));
  ok("tick off: a kid not in the hour still gets Mom inside it (as the start-now hour always did)", offRows.some(r=>r.k!=="kid_c"&&r.at<toMin("1:45 PM")&&r.at+20>toMin("12:45 PM")), offRows.map(r=>fm(r.at)+" "+r.k));
  const m2=w.mark(); M.run("ckHUndo()"); await w.flush();
  ok("↩ Undo: one update; the lay = the build before this commit", w.since(m2).filter(l=>/cleanhour|dayStart/.test(l.path+" "+(l.keys||[]).join(" "))).length===1&&J(s.lay())===J(s.lay(P)));
  s.offRows=offRows; global.OFFROWS=offRows;
}
{ console.log("   tick ON");
  const s=await scene({pre2:true,before:true,dad:true}); const {w,M,P,D}=s; await s.at(toMin("8:50 AM")); for(const k of KIDS) await s.ds(k,"11:30 AM"); await s.at(toMin("11:30 AM")); await s.play(toMin("12:45 PM")); await s.at(toMin("12:45 PM"));
  const L0=J(s.lay()), T0=s.tasks(), only="ckHSet('who','kid_a');ckHSet('who','kid_b');ckHSet('who','kid_d');";
  const before=momRows(s,s.lay()); console.log("     before Send: "+before.map(r=>fm(r.at)+" "+r.k+" "+r.key).join(" · "));
  const f=M.run("ckOpen=true;ckHOpen();"+only+"ckHSet('momHold');ckHFormHTML()"), line=(f.match(/School starts again at [^<]*/)||[""])[0], n=(line.match(/(\d+) cards? won’t fit/)||[0,0])[1]*1;
  ok("the sheet: ticked, and the line says her time is held until 1:45", /<input type="checkbox" checked onchange="ckHSet\('momHold'\)">/.test(f)&&/Your time is held too: cards that need you wait until 1:45 PM/.test(line), line);
  const m=w.mark(); M.run("ckHSend()"); await w.flush(); const ks=G(()=>w.since(m).find(l=>/cleanhour/.test(l.path+" "+(l.keys||[]).join(" "))).keys)||[];
  ok("📨 Send: momHold true in the same one update; no at (a start-now hour)", ks.includes("household/cleanhour/"+MON+"/momHold")&&!ks.includes("household/cleanhour/"+MON+"/at")&&G(()=>s.rec().momHold===true&&!s.rec().at), ks);
  const L=s.lay(), on=momRows(s,L), H0n=toMin("12:45 PM"), H1n=toMin("1:45 PM");
  console.log("     tick on:      "+on.map(r=>fm(r.at)+" "+r.k+" "+r.key).join(" · ")); console.log("     kid_b, tick on: "+s.show(L,"kid_b"));
  ok("from Send to the hour's end (12:45–1:45) no kid has a card that needs Mom — kid_b (not in the hour) included", on.every(r=>r.at>=H1n||r.at+20<=H0n)&&on.some(r=>r.k==="kid_b"&&r.at>=H1n), on.map(r=>fm(r.at)+" "+r.k));
  ok("…her turn order after it is the order of the same cards with the tick off", J(on.map(r=>r.k+" "+r.key))===J((global.OFFROWS||[]).map(r=>r.k+" "+r.key)), [on.map(r=>r.k+" "+r.key),(global.OFFROWS||[]).map(r=>r.k+" "+r.key)]);
  ok("…the sheet's \"won't fit\" counted it with the tick as drawn: "+n+" = the lay's", n===s.unfit(L), [line,s.unfit(L)]);
  ok("…the saved week never moved", s.tasks()===T0);
  M.run("ckHUndo()"); await w.flush();
  ok("↩ Undo: the lay is back exactly (= before Send, = the build before this commit)", J(s.lay())===L0&&J(s.lay())===J(s.lay(P)));
  await s.at(toMin("1:00 PM")); s.later; D.run("ckOpen=true;ckHOpen();"+only+"ckHSet('momHold');ckHSend();1"); await w.flush();
  ok("Dad with his code: the same tick on the start-now sheet (by dad, momHold)", G(()=>s.rec().by==="dad"&&s.rec().momHold===true&&!s.rec().at&&!s.rec().undone));
  D.run("ckHUndo()"); await w.flush(); await s.at(toMin("3:35 PM"));
  ok("after school the start-now sheet has no tick", !/Hold my time too/.test(M.run("ckOpen=true;ckHOpen();ckHFormHTML()")));
}

{ console.log("   tick ON at 2:00, where it pushes cards past the day's end");
  const s=await scene({pre2:true}); const {w,M,P}=s; await s.at(toMin("8:50 AM")); for(const k of KIDS) await s.ds(k,"11:30 AM"); await s.at(toMin("11:30 AM")); await s.play(toMin("2:00 PM")); await s.at(toMin("2:00 PM"));
  const only="ckHSet('who','kid_a');ckHSet('who','kid_b');ckHSet('who','kid_c');";
  const fOff=P.run("ckOpen=true;ckHOpen();"+only+"ckHFormHTML()"), nOff=((fOff.match(/(\d+) cards? won’t fit/)||[0,0])[1])*1;
  const fOn=M.run("ckOpen=true;ckHOpen();"+only+"ckHSet('momHold');ckHFormHTML()"), nOn=((fOn.match(/(\d+) cards? won’t fit/)||[0,0])[1])*1;
  M.run("ckHSend()"); await w.flush(); const L=s.lay();
  console.log("     won't fit: tick off "+nOff+", tick on "+nOn+"; lay after Send "+s.unfit(L)+" · "+momRows(s,L).map(r=>fm(r.at)+" "+r.k+" "+r.key).join(" · "));
  ok("a 2:00 start-now hour for kid_d, tick on: the sheet's \"won't fit\" counts the Mom cards it pushes past 3:30 ("+nOn+" > "+nOff+" with it off) = the lay's", nOn>nOff&&nOn===s.unfit(L), [nOff,nOn,s.unfit(L)]);
}

console.log("\n9 · after school (her choice 4): nothing moves; the evening; midnight");
{ const s=await scene({before:true}); const {w,M,K}=s; await s.at(toMin("9:00 AM")); await s.play(toMin("3:30 PM")); await s.at(toMin("3:35 PM"));
  const T0=s.tasks(), L0=J(s.lay());
  ok("the sheet takes 3:45 PM (after school)", s.later(M,"15:45")===String(toMin("3:45 PM")));
  ok("…its line says school is done by then and nothing moves", /School is done by then — nothing on the schedule moves/.test(M.run("ckHFormHTML()")));
  const m=w.mark(); M.run("ckHSend()"); await w.flush(); const ks=G(()=>w.since(m).find(l=>/cleanhour/.test(l.path+" "+(l.keys||[]).join(" "))).keys)||[];
  ok("📨 Send: the record (at, 3:45–4:45, 60 min), no day start", G(()=>s.rec().at===true&&s.rec().start===toMin("3:45 PM")&&s.rec().end===toMin("4:45 PM")&&s.rec().mins===60)&&!ks.some(k=>/dayStart/.test(k)), ks);
  ok("every lay byte-identical to before Send and to the app before; the saved week too", J(s.lay())===L0&&J(s.lay())===J(s.lay(s.B))&&s.tasks()===T0);
  ok("its window holds nothing (no school card moves)", M.run("JSON.stringify(ckHHold('kid_a','"+MON+"'))")==="[]");
  await s.at(toMin("3:40 PM")); ok("3:40: the heads-up line, not the list", /Cleaning hour at 3:45 PM/.test(K.run("kcChoresHTML('kid_a')"))&&K.run("ckHShows('kid_a')")===false);
  const seen=[]; for(const tm of ["3:50 PM","6:05 PM","8:05 PM","10:30 PM","11:58 PM"]){ await s.at(toMin(tm)); if(K.run("ckHShows('kid_a')")===true&&/🧽 Cleaning hour ·/.test(K.run("kcChoresHTML('kid_a')"))) seen.push(tm); }
  ok("the kid's list draws from 3:50 PM through 11:58 PM (past the 8 PM sweep)", seen.length===5, seen);
  const R=s.rec(), ex=Object.keys(R.plan||{})[0];
  ok("there is an extra chore on the hour to check", !!ex, R.plan);
  if(ex){ const who=R.plan[ex].who, pts=M.run("hhJobs()['"+ex+"'].pts"), b0=Object.keys(w.get("bank/"+who+"/adjustments")||{}); M.run("ckHCheck(_todayStr(),'"+ex+"')"); await w.flush(); const a=w.get("bank/"+who+"/adjustments")||{}, nw=Object.keys(a).filter(k=>!b0.includes(k)).map(k=>a[k]);
    ok("stars as in school: one bank line, the chore's stars, the 🧽 note", nw.length===1&&nw[0].amount===pts&&/^🧽 /.test(nw[0].note||""), nw); }
  await w.at(2026,11,17,0,2);
  ok("at the day roll (12:02 AM) the hour leaves every screen; its record stays under its date", K.run("ckHShows('kid_a')")===false&&!/Cleaning hour/.test(K.run("kcChoresHTML('kid_a')"))&&/🧽 Cleaning…/.test(M.run("ckBtnHTML()"))&&!!w.get("household/cleanhour/"+MON));
}
{ const s=await scene(); const {w,M}=s; await s.at(toMin("9:00 AM")); await s.play(toMin("2:45 PM")); await s.at(toMin("2:45 PM"));
  s.later(M,"15:00"); ok("an hour that starts in school stops at the school day's end (3:00 → 3:30, 30 min) and says so", G(()=>M.run("JSON.stringify(ckHTimes(ckHDraft,'"+MON+"'))").includes('"mins":30'))&&/The hour stops at the day’s end: 30 min/.test(M.run("ckHFormHTML()")));
  M.run("ckHSet('at','now');ckHSet('at','23:30');1"); const t=JSON.parse(M.run("JSON.stringify(ckHTimes(ckHDraft,'"+MON+"'))"));
  ok("11:30 PM for 1 hour stops at midnight (30 min) and says so", t.mins===30&&t.end===1440&&/The hour stops at midnight: 30 min/.test(M.run("ckHFormHTML()")), t);
}

console.log("\n12 · the hub's four misses, pinned");
{ console.log("   1 · a momHold record that starts at or after the school day's end holds nothing");
  const s=await scene({before:true}); const {w,M}=s; await s.at(toMin("8:50 AM")); for(const k of KIDS) await s.ds(k,"11:30 AM"); await s.at(toMin("11:30 AM"));
  await s.play(toMin("2:00 PM")); await s.at(toMin("3:00 PM"));   // an idle hour: Mom's cards run past 3:30
  const L0=s.lay(), late=momRows(s,L0).filter(r=>r.at>=END);
  ok("the scene: Mom's cards laid at or after 3:30 ("+late.map(r=>fm(r.at)+" "+r.k+" "+r.key).join(", ")+")", late.length>=1, momRows(s,L0).map(r=>fm(r.at)+" "+r.k));
  for(const st of [END,END+15]){ M.run('db.ref().update({"household/cleanhour/'+MON+'":'+J({start:st,end:st+60,mins:60,at:true,momHold:true,who:{kid_d:1},rooms:{},plan:{},sent:1,by:"mom"})+'})'); await w.flush();
    ok("…a record with momHold starting "+fm(st)+" (planted — the sheet hides the tick then): every lay = the build without the Mom line, and its hold is empty", J(s.lay())===J(s.lay(s.C))&&M.run("JSON.stringify(ckHMomHold('"+MON+"'))")==="[]", momRows(s,s.lay()).map(r=>fm(r.at)+" "+r.k)); }
}
{ console.log("   2 · a cleaning day switched on over a planned later hour");
  const s=await scene({before:true}); const {w,M,K}=s; await s.at(toMin("8:50 AM")); for(const k of KIDS) await s.ds(k,"11:30 AM"); await s.at(toMin("11:30 AM"));
  s.later(M,"14:00"); M.run("ckHSend()"); await w.flush(); const gap=J(s.lay())!==J(s.lay(s.B));
  await s.at(toMin("1:00 PM")); M.run("ckCleanDay()"); await w.flush();
  ok("the scene: the 2:00 hour made a gap at 11:30; at 1:00 Mom turns today into a cleaning day", gap&&!!M.run("JSON.stringify(hhCleanDay('"+MON+"'))")&&G(()=>!s.rec().undone));
  ok("…no gap from the hour now: every lay (Mom's, the kid's device) = the app before's; ckHHold is empty", J(s.lay())===J(s.lay(s.B))&&J(s.lay(K))===J(s.lay(s.B))&&M.run("JSON.stringify(ckHHold('kid_a','"+MON+"'))")==="[]");
  ok("…no heads-up line (kid, Mom), and Mom's button says 🧽 Cleaning day is on", K.run("ckHPreHTML('kid_a')")===""&&M.run("ckHPreHTML('mom')")===""&&/🧽 Cleaning day is on/.test(M.run("ckBtnHTML()")));
  await s.at(toMin("2:05 PM")); ok("…at 2:05 the hour's list doesn't show either (the cleaning day's own lists do)", K.run("ckHShows('kid_a')")===false);
  s.cdBack=null;
}
{ console.log("   3 · a record with at but no sent");
  const s=await scene({before:true}); const {w,M,K}=s; await s.at(toMin("9:00 AM")); await s.play(toMin("9:30 AM")); await s.at(toMin("9:30 AM"));
  const m=w.mark(); M.run("ckOpen=true;ckHOpen();ckHSet('at','13:00');ckHSet('mins',30);ckHSet('who','kid_d');ckHSet('room','living');ckHSet('momHold');ckHSet('rebuild');ckHFormHTML();ckHSet('at','14:00');ckHClose();ckHOpen();ckHSet('at','14:00');ckHFormHTML();1"); await w.flush();
  ok("the sheet never writes a record before Send (open, time, length, who, room, tick, rebuild, close, again): no write, no record on any device", w.since(m).length===0&&M.run("JSON.stringify(ckHRec('"+MON+"'))")==="null"&&K.run("JSON.stringify(ckHRec('"+MON+"'))")==="null");
  ok("…the only place a record gets at is ckHSend, in the same record as sent", (SRC.match(/rec\.at=true/g)||[]).length===1&&/const rec=\{start:t\.start,end:t\.end,mins:t\.mins,who:who,rooms:rooms,plan:b\.plan,sent:Date\.now\(\),by:by,ds:ds\};\n  if\(d\.at!=null\) rec\.at=true;/.test(SRC));
  M.run('db.ref().update({"household/cleanhour/'+MON+'":'+J({start:toMin("1:00 PM"),end:toMin("2:00 PM"),mins:60,at:true,who:{kid_a:1,kid_b:1,kid_c:1,kid_d:1},rooms:{},plan:{}})+'})'); await w.flush();
  ok("…and a record with at but no sent (planted: an older app, a hand edit) makes no gap, no heads-up line, no hold", J(s.lay())===J(s.lay(s.B))&&M.run("JSON.stringify(ckHHold('kid_a','"+MON+"'))")==="[]"&&K.run("ckHPreHTML('kid_a')")==="");
}
{ console.log("   4 · a start-now hour never shows the heads-up line");
  const s=await scene(); const {w,M,K}=s; await s.at(toMin("9:00 AM")); await s.play(toMin("9:40 AM")); await s.at(toMin("9:45 AM"));
  M.run("ckOpen=true;ckHOpen();ckHSend();1"); await w.flush();
  ok("the minute it is sent: no heads-up line (kid, Mom, Dad)", G(()=>!s.rec().at)&&K.run("ckHPreHTML('kid_a')")===""&&M.run("ckHPreHTML('mom')")===""&&M.run("ckHPreHTML('dad')")==="");
  M.run("ckHUndo();1"); await w.flush();
  M.run('db.ref().update({"household/cleanhour/'+MON+'":'+J({start:toMin("9:46 AM"),end:toMin("10:46 AM"),mins:60,who:{kid_a:1,kid_b:1,kid_c:1,kid_d:1},rooms:{},plan:{},sent:1,by:"mom"})+'})'); await w.flush();
  ok("…a start-now record whose start is a minute ahead of this device's clock (sent from a device whose clock runs fast): still no heads-up line", K.run("_lbNowMin()")<toMin("9:46 AM")&&K.run("ckHPreHTML('kid_a')")===""&&M.run("ckHPreHTML('mom')")==="");
}

console.log("\n"+pass+" passed, "+fail+" failed");
try{ fs.unlinkSync(BEFORE); fs.unlinkSync(NOMH); fs.unlinkSync(PRE2); }catch(e){}
process.exit(fail?1:0);
})().catch(e=>{ console.error("HARNESS ERROR",e); try{ fs.unlinkSync(BEFORE); }catch(x){} process.exit(2); });

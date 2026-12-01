/*
 * 🧳 LLTRIP — the trip laundry goes first on the line when we get back (her words 2026-12-01: "i think their needs to be an
 * option to do laundry on the trip if we have access to machines and if not then it would need to put those first when we got
 * back and a reminder to up the daily allotment etc"). llTripLoads(n,label): 1–8 trip loads fill the first days the line runs,
 * each to its own cap, the rest spill on; every trip load is a real bin card with one wash (no prewash) + a jump-in slot.
 * Replay style like test_laundry_bump.js.
 * run: node test_laundry_trip.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const cut=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j); };
const BLOCK=cut("// LAUNDRYLINE_START","// LAUNDRYLINE_END");
const TRIP=cut("// LLTRIP_START","// LLTRIP_END");
const CYCLE=cut("// LAUNDRY_CYCLE_START","// LAUNDRY_CYCLE_END");
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const MON="2026-10-19", TUE="2026-10-20", WED="2026-10-21", THU="2026-10-22", FRI="2026-10-23", SAT="2026-10-24", SUN="2026-10-25";
function mk(o){
  o=o||{}; const writes=[], ls={};
  const ctx={LL_DEFAULT_MODE:"rotate",
    console,Object,Array,String,Number,parseInt,Math,JSON,Date,
    HA_LS:{getItem:k=>ls[k]||null,setItem:(k,v)=>{ ls[k]=v; }}, ls,
    db:{ref:p=>({update:v=>writes.push(["update",p,JSON.parse(JSON.stringify(v))]),set:v=>writes.push(["set",p,JSON.parse(JSON.stringify(v))])})},
    _lbWrite:()=>!o.dry, isMom:!o.noMom, momHere:()=>ctx.isMom, _kioskD:()=>!!o.dad, kitPinGate:()=>{ ctx.gated=true; }, gated:false,
    calendarData:o.cal||{holidays:{},vacations:{}}, calNormDate:s=>s, laundryData:{},
    KID_NAME:{lincoln:"Lincoln",ellis:"Ellis",lucy:"Lucy",julian:"Julian"}, cap:s=>s.charAt(0).toUpperCase()+s.slice(1),
    _hhIsoLocal:ms=>iso(new Date(ms)), esc:s=>String(s==null?"":s), hhRender:()=>{}, mwToast:()=>{}, writes};
  if(o.away) ctx.tripDay=d=>o.away.indexOf(d)>=0?{mode:"away",name:"Beach week"}:null;
  vm.createContext(ctx); vm.runInContext((o.code||BLOCK)+"\n"+CYCLE,ctx);
  vm.runInContext("llToday=function(){ return '"+(o.day||MON)+"'; }; llNowMin=function(){ return "+(o.min==null?600:o.min)+"; };",ctx);
  if(o.line) vm.runInContext("laundryLine="+JSON.stringify(o.line)+";",ctx);
  if(o.data) vm.runInContext("laundryData="+JSON.stringify(o.data)+";",ctx);
  ctx.get=e=>vm.runInContext(e,ctx); return ctx;
}
const caps=n=>({"0":n,"1":n,"2":n,"3":n,"4":n,"5":n,"6":0});
const L=(c,day,n,close)=>c.llProject(day,n||1,!!close).map(r=>r.loads.join(","));
const sets=c=>c.writes.filter(w=>w[0]==="set"), ups=c=>c.writes.filter(w=>w[0]==="update");
const before=L(mk({line:{caps:caps(2),asOf:MON}}),MON,6);

console.log("0. The block");
ok("LLTRIP sits inside LAUNDRYLINE", src.indexOf("// LLTRIP_START")>src.indexOf("// LAUNDRYLINE_START")&&src.indexOf("// LLTRIP_END")<src.indexOf("// LAUNDRYLINE_END"));
{ const b=Buffer.byteLength(src.slice(src.indexOf("// LLTRIP_START"),src.indexOf("// LLTRIP_END")+"// LLTRIP_END\n".length)); ok("under 1.3 KB ("+b+" bytes)", b<1.3*1024, b); }
ok("her words and the date are in the block", /her words 2026-12-01/.test(TRIP));
ok("it writes only through the laundry code's own doors: laundry/<id> set (guarded) and llWrite", !/db\.ref\("laundryLine/.test(TRIP)&&/if\(_lbWrite\(\)\) db\.ref\("laundry\/"\+id\)\.set/.test(TRIP)&&/llWrite\(u\)/.test(TRIP));
ok("no cap is written", !/caps/.test(TRIP));
ok("nothing else in index.html calls it", src.split("llTripLoads(").length===2);

console.log("1. 3 trip loads, caps 2/2 → 2 today, 1 tomorrow; the line's loads after them in their old order");
{ const c=mk({line:{caps:caps(2),asOf:MON}}); const capsBefore=JSON.stringify(c.get("laundryLine.caps"));
  const r=c.llTripLoads(3,"Trip laundry");
  ok("returns {days:[{Mon,2,2},{Tue,1,2}], left:0}", JSON.stringify(r)===JSON.stringify({days:[{iso:MON,n:2,cap:2},{iso:TUE,n:1,cap:2}],left:0}), r);
  ok("before: Mon Lincoln, Ellis · Tue Lucy, Julian · Wed Mom & Dad, Towels …", before.join("|")==="lincoln,ellis|lucy,julian|momdad,towels|lincoln,ellis|lucy,julian|momdad,towels", before);
  const after=L(c,MON,6);
  ok("after: Mon trip only · Tue Lincoln (+1 trip) · Wed Ellis, Lucy · Thu Julian, Mom & Dad · Fri Towels, Lincoln · Sat Ellis, Lucy", after.join("|")==="|lincoln|ellis,lucy|julian,momdad|towels,lincoln|ellis,lucy", after);
  const flat=after.join(",").split(",").filter(Boolean), seq=["lincoln","ellis","lucy","julian","momdad","towels","lincoln","ellis","lucy"];
  ok("nothing lost or reordered: the line reads the same, just later", JSON.stringify(flat)===JSON.stringify(seq), flat);
  ok("Mon holds 2 jump-in slots, Tue 1", c.llProject(MON,2)[0].jumps.length===2&&c.llProject(MON,2)[1].jumps.length===1);
  ok("caps untouched", JSON.stringify(c.get("laundryLine.caps"))===capsBefore);
  const S=sets(c), U=ups(c);
  ok("three laundry/<id> cards written, targeted", S.length===3&&S.every(w=>/^laundry\/lt[a-z0-9]+$/.test(w[1])), S.map(w=>w[1]));
  ok("one laundryLine update with three jump/<day>/<id> paths and nothing else", U.length===1&&U[0][1]==="laundryLine"&&Object.keys(U[0][2]).length===3&&Object.keys(U[0][2]).every(k=>/^jump\/2026-10-(19|20)\/lt/.test(k)), U);
  const cards=S.map(w=>w[2]);
  ok("cards: 🧳 Trip laundry 1/2/3, in the bin, NOT wet, one wash then dry, by Mom", cards.map(x=>x.label).join("|")==="🧳 Trip laundry 1|🧳 Trip laundry 2|🧳 Trip laundry 3"&&cards.every(x=>x.stage==="bin"&&x.bin===true&&!x.wet&&x.by==="mom"&&JSON.stringify(x.cycle)==='[{"k":"wash"},{"k":"dry"}]'), cards);
  ok("each card's jumpDay is the day it holds", cards.map(x=>x.jumpDay).join()===[MON,MON,TUE].join());
  ok("each jump id is its card's id", S.every(w=>{ const id=w[1].split("/")[1]; return Object.keys(U[0][2]).some(k=>k.endsWith("/"+id)); }));
  ok("tomorrow's card isn't 'since' before tomorrow (no bin nag today)", cards[2].ts>=new Date(2026,9,20).getTime());
  ok("the cards are in laundryData and saved on this device", Object.keys(c.get("laundryData")).length===3&&!!c.ls.ha_laundry);
}

console.log("2. Starting a trip card: one wash, no prewash (the bin path without a cycle WOULD prewash)");
{ const c=mk({line:{caps:caps(2),asOf:MON}}); c.llTripLoads(1,"Trip laundry"); const id=Object.keys(c.get("laundryData"))[0], l=c.get("laundryData")[id];
  ok("the button says ▶ Start: Wash", c.lcNextLabel(l)==="▶ Start: Wash", c.lcNextLabel(l));
  c.lcAdvance(l); ok("start → washer (the last wash), not prewash", l.stage==="washer"&&l.step===0, l);
  c.lcAdvance(l); ok("→ dryer", l.stage==="dryer");
  c.lcAdvance(l); ok("→ the fold pile", l.stage==="fold");
  ok("↶ from its first step goes back to the bin (bin:true)", (()=>{ const x={stage:"washer",step:0,bin:true,cycle:[{k:"wash"},{k:"dry"}]}; const b=c.lcBack(x); return b&&b.stage==="bin"; })());
  const adv=src.slice(src.indexOf("function laundryAdvance("),src.indexOf("function laundryAdvanceLabel("));
  ok("laundryAdvance asks the cycle (lcAdvance) BEFORE the wet bin → prewash branch", adv.indexOf("lcAdvance(l)")>0&&adv.indexOf("lcAdvance(l)")<adv.indexOf('l.stage==="bin"||l.stage==="prewash"'));
  ok("(why: a bin card with no cycle goes bin → prewash whether or not it is wet)", /if\(l\.stage==="bin"\|\|l\.stage==="prewash"\)\{[^}]*l\.stage=\(l\.stage==="bin"\)\?"prewash"/.test(adv.replace(/\s+\/\/[^\n]*/g,"")));
}

console.log("3. Paused days are skipped");
{ const c=mk({line:{caps:caps(2),asOf:MON},away:[MON]}); const r=c.llTripLoads(3,"Trip laundry");
  ok("trip away day Mon → Tue 2, Wed 1", JSON.stringify(r.days)===JSON.stringify([{iso:TUE,n:2,cap:2},{iso:WED,n:1,cap:2}]), r);
  ok("nothing jumped onto Mon", !c.get("laundryLine.jump")[MON]);
  const v=mk({line:{caps:caps(2),asOf:MON},cal:{holidays:{},vacations:{v1:{name:"Fall break",start:MON,end:TUE,pause:"all"}}}}); const r2=v.llTripLoads(1,"Trip laundry");
  ok("a paused break Mon–Tue → Wed", r2.days[0].iso===WED, r2);
  const s=mk({day:SAT,line:{caps:caps(1),asOf:MON}}); const r3=s.llTripLoads(2,"Trip laundry");
  ok("Sunday (cap 0) is passed over: Sat 1, Mon 1", JSON.stringify(r3.days.map(d=>d.iso))===JSON.stringify([SAT,"2026-10-26"]), r3);
  const k=mk({line:{caps:caps(2),asOf:MON,plan:{[MON]:["lincoln","ellis"]}}}); const r4=k.llTripLoads(1,"Trip laundry");
  ok("a day she kept (Keep today) is left as it is → Tue", r4.days[0].iso===TUE, r4);
}

console.log("4. The home day counts as away (tripDay: start..home = away) → starts the day after");
{ const c=mk({day:MON,line:{caps:caps(2),asOf:MON},away:["2026-10-17","2026-10-18",MON]}); const r=c.llTripLoads(2,"Trip laundry");
  ok("home day Mon → Tue 2", JSON.stringify(r.days)===JSON.stringify([{iso:TUE,n:2,cap:2}]), r);
  const far=mk({line:{caps:caps(2),asOf:MON},away:Array.from({length:20},(_,i)=>iso(new Date(2026,9,19+i)))}); const r2=far.llTripLoads(2,"Trip laundry");
  ok("no running day within 14 days → nothing placed, nothing written", r2.days.length===0&&r2.left===2&&far.writes.length===0, r2);
}

console.log("5. Today's room: started loads, bumps and jump-ins already there count; after 8 PM starts tomorrow");
{ const c=mk({line:{caps:caps(2),asOf:MON,log:{[MON]:{lincoln:{at:1}}}}}); const r=c.llTripLoads(2,"Trip laundry");
  ok("1 already in on a cap-2 day → 1 today, 1 tomorrow", JSON.stringify(r.days.map(d=>[d.iso,d.n]))===JSON.stringify([[MON,1],[TUE,1]]), r);
  const j=mk({line:{caps:caps(2),asOf:MON,jump:{[MON]:{wt1:{label:"Towels",at:1}}}}}); const r2=j.llTripLoads(2,"Trip laundry");
  ok("a 💦 jump-in already today → 1 today, 1 tomorrow", JSON.stringify(r2.days.map(d=>[d.iso,d.n]))===JSON.stringify([[MON,1],[TUE,1]]), r2);
  const e=mk({min:20*60+5,line:{caps:caps(2),asOf:MON}}); const r3=e.llTripLoads(2,"Trip laundry");
  ok("8:05 PM → Tue 2", JSON.stringify(r3.days.map(d=>[d.iso,d.n]))===JSON.stringify([[TUE,2]]), r3);
  const big=mk({line:{caps:caps(1),asOf:MON}}); const r4=big.llTripLoads(8,"Trip laundry");
  ok("8 loads, cap 1: eight running days (Sunday passed over), left 0", r4.left===0&&r4.days.length===8&&r4.days.every(d=>d.n===1)&&r4.days.every(d=>d.iso!==SUN), r4);
}

console.log("6. Refused");
for(const n of [0,9,-1,2.5,"x",null,undefined]){ const c=mk({line:{caps:caps(2),asOf:MON}}); ok("n="+JSON.stringify(n)+" → null, nothing written", c.llTripLoads(n,"Trip laundry")===null&&c.writes.length===0&&!c.get("laundryLine.jump")); }
{ const k=mk({noMom:true,line:{caps:caps(2),asOf:MON}}); ok("a kid's device / a kiosk (not Mom, not Dad's link) → null, nothing written, no PIN prompt", k.llTripLoads(3,"Trip laundry")===null&&k.writes.length===0&&!k.gated);
  const d=mk({noMom:true,dad:true,line:{caps:caps(2),asOf:MON}}); const r=d.llTripLoads(1,"Trip laundry");
  ok("Dad on his own link → allowed, the card says by Dad", r&&r.left===0&&sets(d)[0][2].by==="dad", d.writes);
  const n=mk(); ok("no laundry line for this family → null", n.llTripLoads(3,"Trip laundry")===null&&n.writes.length===0);
  const e=mk({line:{}}); ok("an empty line → null", e.llTripLoads(3,"Trip laundry")===null&&e.writes.length===0);
}

console.log("7. Dry run");
{ const c=mk({dry:true,line:{caps:caps(2),asOf:MON}}); const r=c.llTripLoads(3,"Trip laundry");
  ok("dry run: it answers, but nothing reaches the database", r&&r.left===0&&c.writes.length===0, c.writes); }

console.log("8. With no call, the line is byte-for-byte what it was");
{ const without=BLOCK.replace(TRIP+"// LLTRIP_END\n","");
  ok("the block minus LLTRIP is the line as it was (no other change inside LAUNDRYLINE)", without.indexOf("llTripLoads")<0&&without.length===BLOCK.length-(TRIP.length+"// LLTRIP_END\n".length));
  const lines=[{caps:caps(2),asOf:MON},{caps:caps(3),asOf:MON,bump:{[MON]:{lucy:5}},jump:{[TUE]:{wt1:{label:"Towels",at:1}}}},{caps:{"0":1,"1":2,"2":0,"3":4,"4":1,"5":2,"6":0},asOf:MON,log:{[MON]:{lincoln:{at:1}}}}];
  lines.forEach((ln,i)=>{ const a=mk({line:ln}), b=mk({line:ln,code:without});
    ok("line "+(i+1)+": three weeks laid the same with and without the block", JSON.stringify(a.llProject(MON,21,false))===JSON.stringify(b.llProject(MON,21,false))&&JSON.stringify(a.get("laundryLine"))===JSON.stringify(b.get("laundryLine"))); });
}

console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);

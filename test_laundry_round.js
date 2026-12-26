/*
 * 🧺 LL_ROUND — the catch-up round (his words 2026-12-26: "the arrows would mean this is how I need it to be this week or this round.
 * The days of the week is how it would need once that round is done to reorder itself"; "a little thing that says … We really need to
 * have an extra wash today to get back on track, or maybe even 2"). A replay of the line from a Saturday where everything is out of
 * order: set the order, start the round, wash, roll the days, and watch every load come back to its own day.
 * run: node test_laundry_round.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const cut=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j); };
const LL=cut("// LAUNDRYLINE_START","// LAUNDRYLINE_END"), RB=cut("// LL_ROUND_START","// LL_ROUND_END");
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function mk(o){
  o=o||{}; const writes=[], ls={};
  const ctx={console,Object,Array,String,Number,parseInt,Math,JSON,Date,
    HA_LS:{getItem:k=>ls[k]||null,setItem:(k,v)=>{ ls[k]=v; }},
    db:{ref:p=>({update:v=>writes.push(["update",p,JSON.parse(JSON.stringify(v))]),set:v=>writes.push(["set",p,v])})},
    dry:false, _lbWrite:()=>!ctx.dry, isMom:!o.noMom, momHere:()=>ctx.isMom, kitPinGate:()=>{ ctx.gated=true; }, gated:false,
    calendarData:Object.assign({holidays:{},vacations:{},kidOverrides:{}},o.cal||{}), calNormDate:s=>s, laundryData:{},
    ROSTER:["lincoln","ellis","lucy","julian"], KID_NAME:{lincoln:"Lincoln",ellis:"Ellis",lucy:"Lucy",julian:"Julian"}, cap:s=>s.charAt(0).toUpperCase()+s.slice(1),
    _hhIsoLocal:ms=>iso(new Date(ms)), esc:s=>String(s==null?"":s), hhRender:()=>{}, mwToast:()=>{}, writes, day:o.day, now:o.now||600};
  vm.createContext(ctx); vm.runInContext(LL,ctx);
  vm.runInContext("llToday=function(){ return day; }; llNowMin=function(){ return now; };",ctx);
  if(o.line) vm.runInContext("laundryLine="+JSON.stringify(o.line)+";",ctx);
  ctx.get=e=>vm.runInContext(e,ctx); ctx.last=()=>writes[writes.length-1][2];
  ctx.wash=(d,id)=>{ vm.runInContext("laundryLine.log=laundryLine.log||{}; laundryLine.log['"+d+"']=laundryLine.log['"+d+"']||{}; laundryLine.log['"+d+"']['"+id+"']={at:Date.now(),by:'mom'}; llStore();",ctx); };
  ctx.go=d=>{ ctx.day=d; vm.runInContext("llMemoReset(); llRoll();",ctx); };
  return ctx;
}
const caps=a=>({"0":a[0],"1":a[1],"2":a[2],"3":a[3],"4":a[4],"5":a[5],"6":a[6]});
const W=(c,day,n,close)=>c.llProject(day,n||7,!!close).map(r=>r.loads.join("+")||"-").join(" | ");
const txt=h=>h.replace(/<[^>]+>/g," ").replace(/\s+/g," ");
const SIX=caps([1,1,1,1,1,1,0]), FIVE=caps([1,1,1,1,1,0,0]);
const SAT="2026-10-24", SUN="2026-10-25", MON="2026-10-26", TUE="2026-10-27", WED="2026-10-28", THU="2026-10-29", FRI="2026-10-30";

console.log("1. Before: in Home days the arrows alone move nothing (his report)");
{ const c=mk({day:SAT,line:{caps:SIX,asOf:SAT,homeFrom:"2026-10-19"}}); const b=W(c,SAT,9);
  ok("a caught-up line from Saturday: every load on its own day", b==="- | - | lincoln | ellis | lucy | julian | momdad | towels | -", b);
  c.llMove("lucy",-1); c.llMove("lucy",-1);
  ok("Lucy moved to the top of the list: the schedule is the same (nothing is waiting, no round)", W(c,SAT,9)===b&&!c.get("laundryLine.round"), W(c,SAT,9));
  const h=c.llCardHTML(true);
  ok("the arrows are still on every row, and Mom has the 🧺 Start a catch-up round button", /llMove\('lucy',1\)/.test(h)&&/llRoundOpen\(\)/.test(h)&&/Start a catch-up round/.test(h));
}
console.log("2. The round: his order drives the schedule, then the days take over");
{ const c=mk({day:SAT,line:{caps:SIX,asOf:SAT,homeFrom:"2026-10-19"}});
  c.llMove("lucy",-1); c.llMove("lucy",-1); c.llRoundOpen();
  ok("set-up box: every load in, each row has its chip", JSON.stringify(c.get("llRoundEd"))==='{"skip":{}}'&&/llRoundSkip\('towels'\)/.test(c.llCardHTML(true))&&/Set up a catch-up round/.test(c.llCardHTML(true)));
  c.llRoundSkip("towels"); ok("Towels marked freshly done", /Freshly done — left out/.test(c.llCardHTML(true)));
  c.writes.length=0; c.llRoundStart(); const w=c.last();
  ok("Start: one targeted update of laundryLine (carry in his order, the round, the freshly-done cover) — no whole-node set", c.writes.length===1&&c.writes[0][0]==="update"&&c.writes[0][1]==="laundryLine"
    &&JSON.stringify(w.carry)==='["lucy","lincoln","ellis","julian","momdad"]'&&JSON.stringify(w.round)==='{"from":"'+SAT+'","left":["lucy","lincoln","ellis","julian","momdad"]}'&&w.credit.towels==="r:"+SAT&&w.asOf===SAT, c.writes);
  ok("the schedule now runs in his order from today, one a day (no extra loads added by itself)", W(c,SAT,6)==="lucy | - | lincoln | ellis | julian | momdad", W(c,SAT,6));
  const h=txt(c.llCardHTML(true)); ok("the bar says what is next, in order", /Catch-up round — 5 loads to go/.test(h)&&/Next, in this order: Lucy, Lincoln, Ellis, Julian, Mom & Dad/.test(h)&&/catch-up 1/.test(h), h.slice(300,700));
  ok("Towels (left out, washed 'today'): its Friday is 6 days on, so it is due then — behind Lucy that day, so Saturday", W(c,SAT,8)==="lucy | - | lincoln | ellis | julian | momdad | lucy | towels", W(c,SAT,8));
  // the arrows keep working while it runs
  c.llMove("julian",-1); c.llMove("julian",-1);
  ok("mid-round, Julian moved up two: he is second now", W(c,SAT,4)==="lucy | - | julian | lincoln", W(c,SAT,4));
  c.llMove("julian",1); c.llMove("julian",1);
  // Saturday: Lucy goes in. Monday: the roll.
  c.wash(SAT,"lucy"); c.writes.length=0; c.go(MON); const r=c.last();
  ok("Monday's roll: Lucy is out of the round with a dated cover; four left", JSON.stringify(r["round/left"])==='["lincoln","ellis","julian","momdad"]'&&r.credit.lucy==="r:"+SAT&&JSON.stringify(r.carry)==='["lincoln","ellis","julian","momdad"]', r);
  ok("Mon Lincoln, Tue Ellis, Wed Julian (round first) — Lucy, washed 4 days before her Wednesday, waits behind them → Fri; towels Sat", W(c,MON,6)==="lincoln | ellis | julian | momdad | lucy | towels", W(c,MON,6));
  // wash the rest on their days
  c.wash(MON,"lincoln"); c.go(TUE); c.wash(TUE,"ellis"); c.go(WED); c.wash(WED,"julian"); c.go(THU); c.wash(THU,"momdad"); c.writes.length=0; c.go(FRI);
  ok("the last one in: the roll clears the round (round:null)", c.last().round===null&&!c.get("laundryLine.round"), c.last());
  ok("…and the card is back to the plain button", /llRoundOpen\(\)/.test(c.llCardHTML(true))&&!/loads? to go/.test(c.llCardHTML(true)));
  const n=W(c,FRI,9);
  ok("the week after: every load is on its own day again", n.split(" | ").slice(3).join(" | ")==="lincoln | ellis | lucy+julian | momdad | towels | -"||n.split(" | ").slice(3).join(" | ")==="lincoln | ellis | lucy | julian | momdad | towels", n);
}
console.log("3. Washed just before its day → that day is covered (his Sunday/Monday example)");
{ const c=mk({day:SAT,line:{caps:caps([2,2,2,2,2,2,0]),asOf:SAT,homeFrom:"2026-10-19"}});
  c.llRoundOpen(); c.llRoundStart();
  ok("round of all six at 2 a day: Sat Lincoln + Ellis, Mon Lucy + Julian, Tue ours + towels", W(c,SAT,4)==="lincoln+ellis | - | lucy+julian | momdad+towels", W(c,SAT,4));
  const p=W(c,SAT,14).split(" | ");
  ok("Lincoln washed Sat → his Monday (2 days on) is covered; Ellis's Tuesday (3 days) too", p[2].indexOf("lincoln")<0&&p[3].indexOf("ellis")<0, p);
  ok("nobody is washed twice that week: Wed–Fri are empty (a lighter week after the catch-up)", p.slice(4,7).join("|")==="-|-|-", p);
  ok("the week after is the goal week", p.slice(9,14).join(" | ")==="lincoln | ellis | lucy+julian | momdad | towels", p);
  c.wash(SAT,"lincoln"); c.wash(SAT,"ellis"); c.writes.length=0; c.go(MON);
  ok("the dated covers ride the saved roll as r:<day> (not a forever-credit)", c.last().credit.lincoln==="r:"+SAT&&c.last().credit.ellis==="r:"+SAT, c.last());
  ok("…Monday: no second Lincoln", W(c,MON,1)==="lucy+julian", W(c,MON,1));
  const f=mk({day:"2026-11-02",line:{caps:caps([2,2,2,2,2,2,0]),asOf:"2026-11-02",homeFrom:"2026-10-19",credit:{towels:"r:"+SAT}}});
  ok("a cover older than 3 days is spent without skipping: towels on its Friday", W(f,"2026-11-02",5).split(" | ")[4]==="towels", W(f,"2026-11-02",5));
}
console.log("4. No round: the app's own order for what is behind, and ↑ ↓ = this one first");
{ const c=mk({day:"2026-10-22",line:{caps:FIVE,asOf:"2026-10-19",homeFrom:"2026-10-19"}}); c.llRoll();
  ok("a dead Mon–Wed: Lincoln, Ellis, Lucy, Julian wait in the order they were missed", c.llRoundWaiting().join()==="lincoln,ellis,lucy,julian"&&W(c,"2026-10-22",2)==="lincoln | ellis", W(c,"2026-10-22",2));
  ok("the card says who is behind and in what order", /Behind its day: Lincoln, Ellis, Lucy, Julian — next, in this order/.test(txt(c.llRoundBarHTML(true))));
  c.writes.length=0; c.llMove("towels",-1); ok("↑ on a load that is NOT waiting: only its place in the list", !c.get("laundryLine.round")&&!("carry" in c.last()), c.last());
  c.llMove("towels",1); c.writes.length=0; c.llMove("lucy",-1); const w=c.last(); c.llMove("lucy",-1);
  ok("↑ on Lucy (waiting): the waiting loads take the list's order, held as a round over just those four", JSON.stringify(w.round)==='{"from":"2026-10-22","left":["lincoln","lucy","ellis","julian"]}'&&JSON.stringify(w.carry.slice(0,4))==='["lincoln","lucy","ellis","julian"]'&&c.llRoundLeftNow().join()==="lucy,lincoln,ellis,julian", [w,c.llRoundLeftNow()]);
  ok("…Lucy is today's load now", W(c,"2026-10-22",2)==="lucy | lincoln", W(c,"2026-10-22",2));
  c.writes.length=0; c.llRoundEnd(); ok("End the round: round:null, the loads stay waiting in that order", c.last().round===null&&!c.get("laundryLine.round")&&c.llRoundWaiting().join()==="lucy,lincoln,ellis,julian"&&W(c,"2026-10-22",2)==="lucy | lincoln", [c.last(),c.llRoundWaiting()]);
}
console.log("5. The note: an extra wash today — a suggestion, a yes for that day only");
{ const c=mk({day:"2026-10-22",line:{caps:FIVE,asOf:"2026-10-19",homeFrom:"2026-10-19"}}); c.llRoll(); const b=W(c,"2026-10-22",5);
  ok("4 behind that today has no room for → the note suggests 2", c.llMoreBehind()===4&&/4 loads are behind\. 2 extra washes today would help get back on track/.test(txt(c.llRoundBarHTML(true))), txt(c.llRoundBarHTML(true)));
  ok("nothing is added by itself: today is still one load", W(c,"2026-10-22",1)==="lincoln"&&/llMoreSet\(1\)/.test(c.llRoundBarHTML(true))&&/llMoreSet\(2\)/.test(c.llRoundBarHTML(true)));
  c.writes.length=0; c.llMoreSet(1); ok("＋ 1 extra today: more/<today> = 1, today takes the next waiting load too", c.last()["more/2026-10-22"]===1&&W(c,"2026-10-22",2)==="lincoln+ellis | lucy", [c.last(),W(c,"2026-10-22",2)]);
  c.llMoreSet(2); ok("＋ 1 more: three today; tomorrow back to its own cap", W(c,"2026-10-22",2)==="lincoln+ellis+lucy | julian", W(c,"2026-10-22",2));
  c.llMoreSet(5); ok("never more than 2 extra", c.get("laundryLine.more['2026-10-22']")===2);
  ok("the note now says what was agreed, with ↩ Not today", /2 extra washes today/.test(txt(c.llRoundBarHTML(true)))&&/llMoreSet\(0\)/.test(c.llRoundBarHTML(true)));
  c.writes.length=0; c.llMoreSet(0); ok("↩ Not today: more/<today> = null and the day is as before", c.last()["more/2026-10-22"]===null&&W(c,"2026-10-22",5)===b, c.last());
  c.llMoreSet(1); c.writes.length=0; c.go("2026-10-23"); ok("the next day's roll clears yesterday's extra", c.last()["more/2026-10-22"]===null, c.last());
  const u=mk({day:SAT,line:{caps:SIX,asOf:SAT,homeFrom:"2026-10-19"}}); ok("caught up: no note", u.llMoreBehind()===0&&!/extra wash/.test(u.llRoundBarHTML(true)));
  const n=mk({day:"2026-10-22",now:20*60+5,line:{caps:FIVE,asOf:"2026-10-22",homeFrom:"2026-10-19",carry:["lincoln","ellis"]}}); ok("after 8 PM: no suggestion for today", n.llMoreBehind()===0);
  const br=mk({day:"2026-10-22",line:{caps:FIVE,asOf:"2026-10-22",homeFrom:"2026-10-19",carry:["lincoln","ellis"],more:{"2026-10-22":2}},cal:{holidays:{h:{name:"Off",start:"2026-10-22",end:"2026-10-22",pause:"all"}}}});
  ok("a paused break day stays empty whatever was agreed", W(br,"2026-10-22",1)==="-");
}
console.log("6. Guards");
{ const k=mk({noMom:true,day:SAT,line:{caps:SIX,asOf:SAT,homeFrom:"2026-10-19"}}); k.llRoundOpen(); k.llMoreSet(1);
  ok("a kid's device: PIN, nothing written, no buttons", k.gated&&k.writes.length===0&&!k.get("llRoundEd")&&!/llRoundOpen|llMoreSet/.test(k.llCardHTML(true)));
  const d=mk({day:SAT,line:{caps:SIX,asOf:SAT,homeFrom:"2026-10-19"}}); d.dry=true; d.llRoundOpen(); d.llRoundStart(); d.llMoreSet(1);
  ok("?dryrun=1: nothing reaches the database", d.writes.length===0);
  const r=mk({day:SAT,line:{caps:SIX,asOf:SAT,mode:"rotate"}}); r.llRoundOpen();
  ok("🔁 Plain rotation: no round, no button (the order already drives it)", !r.get("llRoundEd")&&!/llRoundOpen/.test(r.llCardHTML(true))&&/llMove\(/.test(r.llCardHTML(true)));
  const m=mk({day:SAT,line:{caps:SIX,asOf:SAT,homeFrom:"2026-10-19"}}); m.llRoundOpen(); m.llRoundStart(); m.writes.length=0; m.llModeSet("rotate");
  ok("switching to Plain rotation clears a running round", m.last().round===null&&!m.get("laundryLine.round"), m.last());
  ok("every write in the block goes through llWrite (targeted update)", !/db\.ref|\.set\(/.test(RB)&&/llWrite\(/.test(RB));
  ok("no 🔀", src.indexOf("🔀")<0);
}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

/*
 * 🧮 REVIEWCAP (Andrew's ask 2026-12-14: Ellis's drill was 108 cards, Lucy's small — "we need to figure out a uniform calculation").
 * One "Reviews a day" number per kid: the morning re-deal fills each school day up to it, across every deck and rung, and rolls the
 * rest forward; after a break the backlog drains a day at a time and the new-card budget treats the kid as heavy.
 *   run: node test_review_cap.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,300)+")":"")); } };
const slice=(s,e)=>{ const a=src.indexOf(s), b=src.indexOf(e); if(a<0||b<0) throw new Error("missing "+s); return src.slice(a,b+e.length); };
const RE=slice("// REVIEWENGINE_START","// REVIEWENGINE_END"), EVO=slice("// EVENOUT2_START","// EVENOUT2_END"), RC=slice("// REVIEWCAP_START","// REVIEWCAP_END");
const TIER_LINE=src.match(/const MAST_TIER_INT=\{[^\n]*\};/)[0];
function mk(o){ o=o||{}; const writes=[];
  const ref=p=>({update:v=>{ writes.push(["update",p,v]); return Promise.resolve(); },set:v=>{ writes.push(["set",p,v]); return Promise.resolve(); }});
  const ctx={console:{log:()=>{},warn:()=>{}},Object,Array,String,Number,Math,JSON,Date,Map,Set,Infinity,Promise,isFinite,
    masteryData:o.md||{}, masteryKid:"ellis", ROSTER:["ellis"], mastIsParked:i=>!!(i&&i.status==="parked"), mastIsNeverDrill:i=>!!(i&&i.never),
    mastGetPrintNum:()=>o.pn, mastSchoolDayNum:()=>o.pn, calToday:()=>"2026-12-14", db:{ref}, _dryRun:()=>false, writes,
    mldGrade:o.grade===undefined?(()=>null):(()=>o.grade), envDrillDecks:o.env?(()=>new Set(o.env)):undefined,
    HA_LS:{setItem:()=>{},getItem:()=>null}, gwShowToast:()=>{}, confirm:()=>true, _mastRe:()=>{}, cap:s=>s};
  vm.createContext(ctx); vm.runInContext(TIER_LINE+"\n"+EVO+RE+RC,ctx); ctx.get=e=>vm.runInContext(e,ctx); return ctx; }
const card=(id,subject,tier,next_due,x)=>Object.assign({id,subject,tier,status:"active",next_due,prompt:id},x||{});
const tested=(day,ids)=>({printNum:day,items:ids.map(id=>({id,result:"c"}))});
const perDay=P=>{ const d={}; P.plan.forEach(x=>{ d[x.day]=(d[x.day]||0)+1; }); return d; };
// Ellis-like after light weeks: 8 decks × (12 every-other-day + 10 weekly + 6 bi-weekly), all tested long ago → all rested
function ellis(extra){ const cs=[], H={k60:tested(60,[])};
  for(let d=0;d<8;d++){ [["every_other_day",12],["weekly",10],["bi_weekly",6]].forEach(([t,n])=>{ for(let i=0;i<n;i++){ const id="D"+d+t[0]+i; cs.push(card(id,"Deck"+d,t,70)); H.k60.items.push({id,result:"c"}); } }); }
  return Object.assign({ellis:cs,history:{ellis:H}},extra||{}); }

console.log("1. The number: from the Minutes-a-day dial (his pick 2026-12-14), else by grade");
{ ok("no dial: by grade — Pre-K 15 · K–2 25 · 3–4 35 · 5+ 45 · no grade 35", [-1,0,2,3,4,5,8,null].map(g=>mk({pn:100,grade:g}).get("reCapFor('ellis')")).join()==="15,25,25,35,35,45,45,35");
  const c=mk({pn:100});
  ok("dial: minutes × 60 ÷ secs a card, less the 30 % unknown room — 25 min at 10 s = 150 − 45 = 105", c.get("rcFromDial(25,10)")===105, c.get("rcFromDial(25,10)"));
  ok("…15 min at 20 s = 45 − 13 = 32", c.get("rcFromDial(15,20)")===32);
  ok("…never under 5 or over 150", c.get("rcFromDial(1,60)")===5&&c.get("rcFromDial(120,3)")===150);
  const d=mk({pn:100,grade:4,md:{ellis_settings:{load:{budgetMin:12}}}}); const I=d.get("reCapInfo('ellis')");
  ok("a kid with the dial set uses it (12 min, default 10 s a card → 72 − 21 = 51), not the grade", I.from==="dial"&&I.cap===51&&I.minutes===12, I);
  ok("the dial's split constants are the dial's own (MLD_UNKNOWN 0.3, MLD_SECS_DEF 10)", /MLD_SECS_DEF=10, MLD_UNKNOWN=0\.3/.test(src));
  ok("no new setting key: review_cap appears nowhere", src.indexOf("review_cap")<0);
  ok("Drill Rules shows the number read-only under Even out", /if\(typeof rcLineHtml==="function"\) h\+=rcLineHtml\(masteryKid\);/.test(src));
}
console.log("2. Ellis after a light stretch: capped, nothing lost, rules kept");
{ const c=mk({pn:100,grade:4,md:ellis()});   // grade 4 → 35
  const off=c.get("rePlan('ellis',masteryData.ellis,100,100)"), on=c.get("rePlan('ellis',masteryData.ellis,100,100,35)");
  const d0=perDay(off), d1=perDay(on);
  ok("without the cap the first day back is huge (8 decks × (8+3+1) = 96)", d0[100]===96, d0);
  ok("with the cap no day is over 35", Object.values(d1).every(n=>n<=35), d1);
  ok("…every card still gets a day", on.plan.length===off.plan.length&&on.plan.length===224);
  const lt=c.get("evo2LastTested('ellis')"), IV={every_other_day:2,weekly:5,bi_weekly:10};
  ok("…none before its rest or before today", on.plan.every(x=>x.day>=100&&x.day>=lt[x.it.id]+IV[x.it.tier]));
  const q={}; on.shares.forEach(s=>{ q[s.deck+"/"+s.tier]=s.share; }); const cnt={}; let over=0;
  on.plan.forEach(x=>{ const k=x.it.subject+"/"+x.it.tier, kd=k+"/"+x.day; cnt[kd]=(cnt[kd]||0)+1; if(cnt[kd]>q[k]) over++; });
  ok("…no deck + rung over its own share on a day", over===0, over);
  const decksDay1=new Set(on.plan.filter(x=>x.day===100).map(x=>x.it.subject));
  ok("…every deck gets seats on the first day back (taken in turn, none starves)", decksDay1.size===8, [...decksDay1]);
  ok("catch-up days reported (224 ready ÷ 35 a day → several days)", on.catchUp>=6&&on.catchUp<=8, on.catchUp);
  ok("cap off (absent or 0) → the plan is exactly the old one", JSON.stringify(c.get("rePlan('ellis',masteryData.ellis,100,100,0)").plan.map(x=>[x.it.id,x.day]))===JSON.stringify(off.plan.map(x=>[x.it.id,x.day])));
}
console.log("3. Every-day cards take their seats first; Envirothon decks sit outside");
{ const md=ellis(); for(let i=0;i<20;i++) md.ellis.push(card("dl"+i,"Deck0","daily",null));
  const P=mk({pn:100,md}).get("rePlan('ellis',masteryData.ellis,100,100,35)");
  ok("20 Daily-rung cards → the re-deal fills 15 (35 − 20)", P.room===15&&perDay(P)[100]===15, [P.room,perDay(P)[100]]);
  const md2=ellis(); for(let i=0;i<40;i++) md2.ellis.push(card("dl"+i,"Deck0","daily",null));
  ok("…never under a third of the cap", mk({pn:100,md:md2}).get("rePlan('ellis',masteryData.ellis,100,100,30)").room===10);
  const md3=ellis(); const P3=mk({pn:100,md:md3,env:["Deck7"]}).get("rePlan('ellis',masteryData.ellis,100,100,35)");
  const d100=P3.plan.filter(x=>x.day===100), env=d100.filter(x=>x.it.subject==="Deck7").length;
  ok("🌿 an Envirothon deck keeps its full share and doesn't use the cap", env===12&&d100.length-env===35, [env,d100.length]);
}
console.log("4. Steady days and the write");
{ // a light ladder under the cap: nothing changes vs. the old plan
  const cs=[], H={}; for(let i=0;i<10;i++){ const id="w"+i, d=95+(i%5); cs.push(card(id,"S","weekly",100)); (H["k"+d]=H["k"+d]||tested(d,[])).items.push({id,result:"c"}); }
  const c=mk({pn:100,md:{ellis:cs,history:{ellis:H}}});
  ok("a light ladder well under the cap plans the same as before", JSON.stringify(c.get("rePlan('ellis',masteryData.ellis,100,100,35)").plan.map(x=>[x.it.id,x.day]))===JSON.stringify(c.get("rePlan('ellis',masteryData.ellis,100,100)").plan.map(x=>[x.it.id,x.day])));
  const e=mk({pn:100,grade:4,md:ellis()}); const r=e.get("reApply('ellis',100,100)");
  const up=e.writes.filter(w=>w[0]==="update");
  ok("reApply uses the kid's number and writes next_due only, in ONE multi-path update", up.length===1&&up[0][1]==="mastery/ellis"&&Object.keys(up[0][2]).every(k=>/^\d+\/next_due$/.test(k))&&r.room===35, [up.length,r.room]);
  ok("…plus only evened_at (no other key)", e.writes.filter(w=>w[0]==="set").every(w=>w[1]==="mastery/ellis_settings/evened_at"));
  ok("…no card's tier, status or dots touched", e.get("masteryData.ellis.every(i=>i.status==='active'&&i.tally_dots===undefined)")&&e.get("masteryData.ellis.filter(i=>i.tier==='every_other_day').length")===96);
  ok("reCatchUp reads the same plan", mk({pn:100,grade:4,md:ellis()}).get("reCatchUp('ellis',100)")>=6);
  ok("a kid with nothing waiting: catch-up 0", mk({pn:100,md:{ellis:[card("a","G","weekly",120)],history:{ellis:{k99:tested(99,["a"])}}}}).get("reCatchUp('ellis',100)")===0);
}
console.log("5. Catch-up slows the new-card budget");
{ const nb=slice("// NEWBUDGET_START","// NEWBUDGET_END");
  ok("nbPlan reads reCatchUp and goes heavy past RC_CATCHUP_DAYS", /const catchUp=\(typeof reCatchUp==="function"\)\?reCatchUp\(kid,pn\):0;/.test(nb)&&/catchUp>\(\(typeof RC_CATCHUP_DAYS!=="undefined"\)\?RC_CATCHUP_DAYS:3\)\)\?"heavy"/.test(nb));
  ok("RC_CATCHUP_DAYS is 3", /RC_CATCHUP_DAYS=3;/.test(RC));
  ok("REVIEWCAP writes nothing of its own", RC.indexOf("db.ref(")<0&&RC.indexOf("db&&")<0);
}
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);

/*
 * ⚖️ RUNGSHARE (Andrew's report 2026-12-15: "today Lincoln only has 2 and he had a lot yesterday … if there's every other day, then
 * those are split up into the same formulas … It should be uniform across all the kids"). When a kid's rested review cards add up to
 * more than the kid's Reviews-a-day number, each level gets its even slice of the day (cards ÷ interval, scaled to the number),
 * instead of the longest-waiting cards of any level taking every seat. One rule for every kid.
 *   run: node test_rung_share.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,300)+")":"")); } };
const slice=(s,e)=>{ const a=src.indexOf(s), b=src.indexOf(e); if(a<0||b<0) throw new Error("missing "+s); return src.slice(a,b+e.length); };
const RE=slice("// REVIEWENGINE_START","// REVIEWENGINE_END"), EVO=slice("// EVENOUT2_START","// EVENOUT2_END"), RC=slice("// REVIEWCAP_START","// REVIEWCAP_END"), RS=slice("// RUNGSHARE_START","// RUNGSHARE_END");
const TIER_LINE=src.match(/const MAST_TIER_INT=\{[^\n]*\};/)[0];
function mk(md,withRS,extra){
  const ctx={console:{log:()=>{},warn:()=>{}},Object,Array,String,Number,Math,JSON,Date,Map,Set,Infinity,Promise,isFinite,
    masteryData:md, masteryKid:"k", ROSTER:["k"], mastIsParked:i=>!!(i&&i.status==="parked"), mastIsNeverDrill:i=>!!(i&&i.never),
    mastGetPrintNum:()=>100, mastSchoolDayNum:()=>100, calToday:()=>"2026-12-15", db:null, _dryRun:()=>true,
    mldGrade:()=>null, HA_LS:{setItem:()=>{},getItem:()=>null}, cap:s=>s, esc:s=>String(s), _mastRe:()=>{}};
  Object.assign(ctx,extra||{});
  vm.createContext(ctx); vm.runInContext(TIER_LINE+"\n"+EVO+RE+RC+(withRS?RS:""),ctx); ctx.get=e=>vm.runInContext(e,ctx); return ctx; }
const card=(id,subject,tier)=>({id,subject,tier,status:"active",next_due:0,prompt:id});
// A Lincoln-sized ladder (his numbers in the REVIEWENGINE notes, 2026-10-24: 149 every-other-day + 107 weekly + 26 bi-weekly + 35
// monthly), over 5 decks; the monthly and weekly cards waited longest (a long-ago test), the every-other-day ones were tested lately.
function lincoln(){ const cs=[], H={};
  const add=(tier,n,testedOn)=>{ for(let i=0;i<n;i++){ const id=tier[0]+tier.slice(-3)+i, d="Deck"+(i%5); cs.push(card(id,d,tier));
    const k="k"+testedOn(i); (H[k]=H[k]||{printNum:testedOn(i),items:[]}).items.push({id,result:"c"}); } };
  add("every_other_day",149,i=>97+(i%2)); add("weekly",107,i=>60+(i%5)); add("bi_weekly",26,i=>60); add("monthly",35,i=>50);
  return {k:cs,history:{k:H}}; }
const onDay=(P,t)=>{ const o={}; P.plan.filter(x=>x.day===t).forEach(x=>{ o[x.it.tier]=(o[x.it.tier]||0)+1; }); return o; };

console.log("1. A day over the kid's number: every level gets its slice");
{ const oldP=mk(lincoln(),false).get("rePlan('k',masteryData.k,100,100,45)"), newP=mk(lincoln(),true).get("rePlan('k',masteryData.k,100,100,45)");
  const o=onDay(oldP,100), n=onDay(newP,100);
  console.log("     before:",JSON.stringify(o),"  now:",JSON.stringify(n));
  ok("before: the long-waiting weekly/monthly cards took the day, every-other-day got almost none (5)", (o.every_other_day||0)<=5, o);
  const tot=Object.values(n).reduce((a,b)=>a+b,0);
  ok("now: the day is still exactly the kid's number (45)", tot===45, n);
  // shares: EOD 149/2=74.5, weekly 107/5=21.4, bi-weekly 2.6, monthly 1.75 → 45 × share ÷ 100.25
  ok("now: every other day ≈ ⅔ of the day (33–34)", n.every_other_day>=33&&n.every_other_day<=34, n);
  ok("…weekly ≈ 10, bi-weekly 1, monthly 1 (its slice, not the whole backlog)", n.weekly>=9&&n.weekly<=10&&n.bi_weekly===1&&n.monthly===1, n);
  ok("every card still gets a day, none before it rested", newP.plan.length===317&&newP.plan.every(x=>x.day>=100));
  const q={}; newP.shares.forEach(s=>{ q[s.deck+"/"+s.tier]=s.share; }); const cnt={}; let over=0;
  newP.plan.forEach(x=>{ const k=x.it.subject+"/"+x.it.tier, kd=k+"/"+x.day; cnt[kd]=(cnt[kd]||0)+1; if(cnt[kd]>q[k]) over++; });
  ok("…no deck + level over its own share on any day", over===0, over);
  const eodDecks=new Set(newP.plan.filter(x=>x.day===100&&x.it.tier==="every_other_day").map(x=>x.it.subject));
  ok("…the every-other-day seats are spread over every deck", eodDecks.size===5, [...eodDecks]);
}
console.log("2. Day after day: the same split, no big-day / tiny-day swing");
{ function run(withRS,days){ const md=lincoln(), c=mk(md,withRS), out=[];
    for(let t=100;t<100+days;t++){ const P=c.get("rePlan('k',masteryData.k,"+t+","+t+",45)"), done=P.plan.filter(x=>x.day===t);
      md.history.k["d"+t]={printNum:t,items:done.map(x=>({id:x.it.id,result:"c"}))};   // the kid does the whole day
      out.push(onDay(P,t)); }
    return out; }
  const N=run(true,30), O=run(false,30);
  const eodN=N.map(d=>d.every_other_day||0), eodO=O.map(d=>d.every_other_day||0), totN=N.map(d=>Object.values(d).reduce((a,b)=>a+b,0));
  console.log("     every-other-day a day, before:",eodO.join(" "));
  console.log("     every-other-day a day, now:   ",eodN.join(" "));
  ok("now every day holds the kid's number", totN.every(n=>n===45), totN);
  ok("now every day has its every-other-day slice (30–37)", eodN.every(n=>n>=30&&n<=37), eodN);
  ok("before, some days had almost no every-other-day cards", Math.min(...eodO)<10, eodO);
}
console.log("3. Under the number: nothing changes");
{ const lite=()=>{ const cs=[], H={}; for(let i=0;i<20;i++){ const id="e"+i; cs.push(card(id,"S","every_other_day")); const d=98+(i%2); (H["k"+d]=H["k"+d]||{printNum:d,items:[]}).items.push({id,result:"c"}); }
    for(let i=0;i<10;i++){ const id="w"+i; cs.push(card(id,"S","weekly")); const d=95+(i%5); (H["k"+d]=H["k"+d]||{printNum:d,items:[]}).items.push({id,result:"c"}); } return {k:cs,history:{k:H}}; };
  const a=mk(lite(),true).get("rePlan('k',masteryData.k,100,100,45)"), b=mk(lite(),false).get("rePlan('k',masteryData.k,100,100,45)");
  ok("a light ladder plans exactly as REVIEWCAP did", JSON.stringify(a.plan.map(x=>[x.it.id,x.day]))===JSON.stringify(b.plan.map(x=>[x.it.id,x.day])));
  const c=mk({k:[]},true);
  ok("rsPick: under the room → the same list back", c.get("(function(){ const L=[{x:{iv:2,g:[{tier:'every_other_day'}]}}]; return rsPick(L,5,[])===L; })()"));
  ok("rsPick: room 0 → nothing", c.get("rsPick([{x:{iv:2,g:[{tier:'every_other_day'}]}}],0,[]).length")===0);
}
console.log("4. A level with fewer rested cards than its slice gives its seats to the longest-waiting");
{ const md=lincoln(); md.k=md.k.filter(i=>i.tier!=="every_other_day"||Number(i.id.slice(4))<6);   // only 6 every-other-day cards
  const n=onDay(mk(md,true).get("rePlan('k',masteryData.k,100,100,45)"),100), tot=Object.values(n).reduce((a,b)=>a+b,0);
  ok("the day is still full (45)", tot===45, n);
}
console.log("5. One rule for every kid; writes nothing");
{ ok("rsPick is the only place the capped day is chosen (rcPlan calls it)", /\(typeof rsPick==="function"\)\?rsPick\(capped,room,G\):capped\.slice\(0,room\)/.test(RC));
  ok("no kid's name in the rule", !/lincoln|ellis|lucy|julian/i.test(RS.replace(/^\/\/.*$/mg,"")));
  ok("the plan itself writes nothing (only the settings tap does)", (RS.match(/db\.ref\(/g)||[]).length===1);
  ok("the shares come from MAST_TIER_INT (every other day 2, weekly 5, bi-weekly 10, monthly 20)", /every_other_day:2,every_third_day:3,weekly:5,bi_weekly:10,monthly:20/.test(TIER_LINE));
}
console.log("6. Two numbers per kid: Mom's drill and study sessions (his pick 2026-12-15)");
{ const own=md=>new Set(md.k.filter(i=>i.tier==="every_other_day").map(i=>i.id));   // study sessions own every-other-day
  const md=lincoln(), sp=own(md);
  const c=mk(md,true,{mstOwnedIds:()=>sp, mstSessions:()=>[{sid:"s1",kind:"deck"}], momHere:()=>true});
  const base=JSON.stringify(c.get("rePlan('k',masteryData.k,100,100,45)").plan.map(x=>[x.it.id,x.day]));
  ok("neither number set → exactly the one-number plan", base===JSON.stringify(mk(lincoln(),true).get("rePlan('k',masteryData.k,100,100,45)").plan.map(x=>[x.it.id,x.day])));
  md.k_settings={reviews_day:{drill:20,study:30}};
  const P=c.get("rePlan('k',masteryData.k,100,100,45)"), d=P.plan.filter(x=>x.day===100);
  const st=d.filter(x=>sp.has(x.it.id)).length, dr=d.length-st;
  ok("study side gets its own 30, Mom's drill its own 20", st===30&&dr===20, [st,dr]);
  ok("…every card still gets a day, none before it rested", P.plan.length===317&&P.plan.every(x=>x.day>=100));
  ok("…Mom's drill side keeps its level split (weekly most of it)", (()=>{ const w=d.filter(x=>!sp.has(x.it.id)&&x.it.tier==="weekly").length; return w>=15&&w<=17; })());
  md.k_settings={reviews_day:{drill:20}};
  const P2=c.get("rePlan('k',masteryData.k,100,100,45)"), d2=P2.plan.filter(x=>x.day===100), st2=d2.filter(x=>sp.has(x.it.id)).length;
  ok("only one set → the other side is Auto (the kid's one number, 45)", st2===45&&d2.length-st2===20, [st2,d2.length-st2]);
  ok("numbers are kept 5–150", c.get("(masteryData.k_settings={reviews_day:{drill:2,study:999}}, JSON.stringify(rsDayNums('k')))")==='{"drill":5,"study":150}');
  const W=[]; const c2=mk({k:[]},true,{db:{ref:p=>({set:v=>W.push([p,v])})},_dryRun:()=>false,momHere:()=>true,mstSessions:()=>[]});
  c2.get("rsSetDay('k','drill',1)");
  ok("a tap from Auto steps from the kid's number (no grade 35 → 40) and writes that one path", W.length===1&&W[0][0]==="mastery/k_settings/reviews_day/drill"&&W[0][1]===40, W);
  c2.get("rsSetDay('k','drill',0)");
  ok("↺ back to Auto removes it (set null)", W[1]&&W[1][1]===null&&c2.get("rsDayNums('k').drill")===0, W);
  const c3=mk({k:[]},true,{db:{ref:p=>({set:v=>W.push([p,v])})},_dryRun:()=>false,momHere:()=>false});
  const n=W.length; c3.get("rsSetDay('k','drill',1)");
  ok("not Mom → nothing written", W.length===n);
  const h=c2.get("rsSettingsHtml('k')");
  ok("settings: two rows; Study grayed out for a kid with no study sessions", /Mom’s drill: reviews a day/.test(h)&&/Study sessions: reviews a day/.test(h)&&/opacity:\.45/.test(h)&&/no study sessions/.test(h));
  ok("…shown in Drill Rules (Mom HQ ▸ ⚙ Rules draws the same)", /if\(typeof rsSettingsHtml==="function"\) h\+=rsSettingsHtml\(masteryKid\);/.test(src));
  ok("…the dry run writes nothing", /db&&!\(typeof _dryRun==="function"&&_dryRun\(\)\)\) db\.ref\("mastery\/"\+kid\+"_settings\/reviews_day\/"\+which\)\.set\(v\)/.test(RS));
}
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);

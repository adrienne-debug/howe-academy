/*
 * 🧺 FOLDTIME (her ask 2026-12-28: baskets that are ready belong on the afternoon list, a load still in a machine should say so, what isn't
 * folded moves to the evening and to tomorrow, and the minutes it takes come off that person's chores). The app's own laundry code and plan
 * engine with a made-up family; every write is recorded, nothing is fetched.
 *   run: node test_folding_time.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const cut=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j); };
const J=v=>v==null?v:JSON.parse(JSON.stringify(v)), DAY="2026-12-07", YEST="2026-12-06", at=(d,h)=>new Date(d+"T"+h+":00").getTime();   // a Monday
const CODE=cut("// HOUSEENG_START","// HOUSEENG_END")+"\n"+cut("// LAUNDRYLINE_START","// LAUNDRYLINE_END")+"\n"+cut("const LAUNDRY_STAGES=","// FOLDTIME_END");
const ITEMS={ava:{label:"Ava's clothes",order:0,doer:"ava",home:0},ben:{label:"Ben's clothes",order:1,doer:"ben",home:1},both:{label:"Mom & Dad's clothes",order:2,doer:"both",home:2},towels:{label:"Towels",order:3,doer:"both",home:0},moms:{label:"Mom's coats",order:4,doer:"mom",home:3}};
const LOAD=(label,stage,day,h,line,by)=>Object.assign({label,stage,ts:at(day,h)},line?{line,lineDay:day}:{},by?{by}:{});
function mk(o){ o=o||{}; const writes=[], ls={}; let now=at(o.day||DAY,o.time||"14:30");
  const ref=p=>({update:v=>writes.push(["update",p,J(v)]),set:v=>writes.push(["set",p,J(v)]),remove:()=>writes.push(["rm",p]),transaction(){},on(){},once:()=>Promise.resolve({val:()=>null})});
  const RD=Date, D=class extends RD{ constructor(...a){ if(a.length) super(...a); else super(now); } static now(){ return now; } };
  const iso=ms=>{ const d=new RD(ms); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }, T=()=>iso(now), LIM=Object.assign({mom:[45,90],dad:[45,90],ava:[30,60],ben:[15,30]},o.lim||{});
  const wk=d=>[0,6].indexOf(new RD(d+"T12:00:00").getDay())>=0?1:0, P=o.plan===undefined?{}:o.plan;
  const c={console,Date:D,HA_LS:{getItem:k=>ls[k]||null,setItem:(k,v)=>{ ls[k]=v; }},HA_IS_HOWE:false,db:{ref},_dryRun:()=>!!o.dry,momHere:()=>!o.dad,dadAwardOk:()=>false,_kioskD:()=>!!o.dad,kcKid:null,kid:"",laundryData:J(o.loads||{}),
    tab:"moms-plan",mpSubView:null,renderAll(){},renderMomsPlan(){},calendarData:o.cal||{},ROSTER:["ava","ben"],SL_KIDS:["ava","ben"],KID_NAME:{ava:"Ava",ben:"Ben"},cap:s=>s.charAt(0).toUpperCase()+s.slice(1),_hhIsoLocal:iso,mwTodayIso:T,_todayStr:T,
    esc:s=>String(s==null?"":s),hhRender(){},mwToast(){},kitPinGate(){},confirm:()=>true,setInterval:()=>0,setTimeout:()=>0,document:{body:null,getElementById:()=>null,querySelector:()=>null},mpSlotNow:()=>"afternoon",
    HH_WHO:["mom","dad","ava","ben","grab"],hhBudget:(w,d)=>(LIM[w]||[0,0])[wk(d)],hdLimitOn:(w,d)=>(LIM[w]||[0,0])[wk(d)],hhJobs:()=>o.jobs||{},hdManaged:()=>true,hhMinutesOf:j=>j.minutes,hdLive:()=>P?{plan:P,skip:o.skip||{}}:null,hdKidOff:(k)=>o.off===k,
    rtStepsFor:()=>[],activeSlots:()=>["morning","afternoon","chores","evening"],rtEveningHour:()=>18,writes};
  vm.createContext(c); vm.runInContext(CODE+"\nllSyncKidRows=function(){}; laundryLine="+JSON.stringify(Object.assign({asOf:DAY,homeFrom:"2026-11-16",next:"ava",caps:{0:3,1:3,2:3,3:3,4:3,5:3,6:3},items:ITEMS,log:o.log||{}},o.line||{}))+"; laundryAway="+JSON.stringify(o.away||{})+";",c);
  c.set=(d,h)=>{ now=at(d,h); vm.runInContext("llMemoReset()",c); }; c.get=e=>vm.runInContext(e,c); c.rows=(w,s)=>J(c.get("llParentRows('"+w+"','"+s+"')")).filter(r=>r.kind==="fold").map(r=>(r.done?"✓ ":"")+r.label.replace(/^(Fold \+ put away|Put away): /,"")); return c; }
const OUT={B1:LOAD("Mom & Dad's clothes","basket",YEST,"10:00","both","dad"),Q1:LOAD("💦 Dog stuff · 11:08 AM","basket",DAY,"11:08"),T1:LOAD("Towels","dryer",DAY,"14:10","towels","dad"),A1:LOAD("Ava's clothes","fold",DAY,"12:00","ava","ava"),N1:LOAD("Ben's clothes","basket",YEST,"15:00","ben","ben")};
const LOG={[YEST]:{both:{at:at(YEST,"09:00"),load:"B1",by:"dad"},ben:{at:at(YEST,"09:30"),load:"N1",by:"ben"}},[DAY]:{towels:{at:at(DAY,"13:00"),load:"T1",by:"dad"},ava:{at:at(DAY,"09:00"),load:"A1",by:"ava"}}};
const base=x=>mk(Object.assign({loads:OUT,log:LOG},x||{}));

console.log("1. What is ready is on the list, ahead of what is still in a machine");
{ const c=base({plan:null}); ok("plan off: Mom has the old basket, the quick-button load, then the towels in the dryer", c.rows("mom","afternoon").join()==="Mom & Dad's clothes,Dog stuff,Towels", c.rows("mom","afternoon"));
  ok("Dad has the shared ones, not her quick load or a child's", c.rows("dad","afternoon").join()==="Mom & Dad's clothes,Towels", c.rows("dad","afternoon"));
  const h=c.get("llParentRowHTML(llParentRows('mom','afternoon').filter(function(r){return r.kind==='fold'})[2],'mom')"); ok("the one in the dryer says it is not ready, and until when", /Not ready yet: in the dryer until about 3:10\s?PM/.test(h), h);
  c.set(DAY,"15:20"); ok("a dryer that has finished says so", /The dryer finished at/.test(c.get("ftSubOf(ftUnits().filter(function(u){return u.key==='T1'})[0])"))); }
{ const c=base({plan:null}), H=()=>c.get("llParentRows('mom','afternoon').filter(function(r){return r.kind==='fold'}).map(function(r){return llParentRowHTML(r,'mom')}).join('')"); c.said=[]; c.get("mwToast=function(m){ said.push(m); }"); c.writes.length=0;
  c.get("llParentTick('towels','fold','mom')"); ok("a tap on the one in the dryer checks nothing off, writes nothing, and says where it is", c.get("laundryData.T1.stage")==="dryer"&&c.writes.length===0&&/^🧺 Towels\. Not ready yet: in the dryer until about 3:10/.test(c.said.join()), [c.writes,c.said]);
  ok("…with one button under its row for a load that really is put away", (H().match(/ftPutAway\('towels','mom'\)/g)||[]).length===1);
  c.get("llParentTick('towels','fold','mom')"); ok("a second tap only closes it", !!c.get("laundryData.T1")&&!/ftPutAway/.test(H()));
  c.get("llParentTick('towels','fold','dad')"); ok("the same from Dad's page and the console", !!c.get("laundryData.T1")&&c.writes.length===0);
  c.get("ftPutAway('towels','mom')"); ok("the button puts it away", !c.get("laundryData.T1")&&c.rows("mom","afternoon").indexOf("✓ Towels")>=0, c.rows("mom","afternoon"));
  c.get("llParentTick('towels','fold','mom')"); ok("un-tick: back in the dryer", c.get("laundryData.T1.stage")==="dryer");
  const f=base({plan:null,time:"15:20"}); f.get("llParentTick('towels','fold','mom')"); ok("once the dryer has finished, one tap puts it away", !f.get("laundryData.T1")); }
{ const c=mk({plan:null,loads:{W1:LOAD("Dog stuff","washer",YEST,"11:00")}}); c.get("llParentTick('@W1','fold','mom')"); ok("a quick-button load in the washer, any day: the same", c.get("laundryData.W1.stage")==="washer"&&c.writes.length===0); }
console.log("2. Not done: the evening, then tomorrow");
{ const c=base({plan:null}); c.set(DAY,"17:05"); ok("after 5 PM the rows are on Night, none left on Afternoon", c.rows("mom","afternoon").length===0&&c.rows("mom","night").length===3, [c.rows("mom","afternoon"),c.rows("mom","night")]);
  c.get("llParentTick('@B1','fold','mom')"); ok("ticked in the evening: it stays there, ticked, last", c.rows("mom","night").join()==="Dog stuff,Towels,✓ Mom & Dad's clothes", c.rows("mom","night"));
  c.set("2026-12-08","13:00"); ok("the next afternoon: what is still out is on the list, what was put away is not", c.rows("mom","afternoon").sort().join()==="Dog stuff,Towels", c.rows("mom","afternoon")); }
{ const c=base({plan:null}); c.get("llParentTick('@B1','fold','mom')"); c.set(DAY,"18:00"); ok("ticked in the afternoon: it stays on Afternoon", c.rows("mom","afternoon").join()==="✓ Mom & Dad's clothes", c.rows("mom","afternoon"));
  c.get("llParentTick('@B1','fold','mom')"); ok("un-tick: back in its basket, its note and its away record cleared", c.get("laundryData.B1.stage")==="basket"&&!c.get("laundryLine.log['"+YEST+"'].both.away")&&!c.get("(laundryAway['"+DAY+"']||{}).B1")); }
console.log("3. The minutes");
{ const c=base(); ok("one load = the family's fold + put away minutes (15 + 10 until changed)", c.get("ftBase('towels')")===25&&c.get("ftBase('')")===25);
  ok("folded on an earlier day: only the putting away", c.get("ftMinsOf('towels',{stage:'fold',ts:"+at(YEST,"10:00")+"},'"+DAY+"')")===10);
  c.writes.length=0; c.get("ftSet('T1',15)"); ok("Mom's number for one load: one targeted write, only that load", JSON.stringify(c.writes)===JSON.stringify([["update","laundryLine",{"items/towels/foldMins":15}]])&&c.get("ftBase('towels')")===15&&c.get("ftBase('ava')")===25, c.writes);
  c.writes.length=0; c.get("ftSet('Q1',10)"); ok("a load off the line keeps it on itself", JSON.stringify(c.writes)===JSON.stringify([["set","laundry/Q1/foldMins",10]]), c.writes);
  c.writes.length=0; c.get("ftSetAll(20)"); ok("for every load: the two numbers the schedule already uses", JSON.stringify(c.writes)===JSON.stringify([["update","settings/laundryBlockMins",{fold:12,putaway:8}]])&&c.get("ftBase('ava')")===20, c.writes);
  const d=base({dad:1}); ok("Dad sees the minutes and has no button for them", !/ftOpen/.test(d.get("llParentRowHTML(llParentRows('dad','afternoon').slice(-1)[0],'dad')"))&&/25 min/.test(d.get("llParentRowHTML(llParentRows('dad','afternoon').slice(-1)[0],'dad')")));
  const y=base({dry:1}); y.get("ftSet('T1',15);ftSetAll(20)"); ok("dry run writes nothing", y.writes.length===0, y.writes); }
console.log("4. Each list fits its time");
const JB=(who,cad,m,x)=>Object.assign({label:who+cad+m,who,cad,minutes:m,area:"cleaning",slot:"chores",status:"active",order:1},x||{});
{ const c=base({plan:{x:{who:"mom",mins:20,k:"daily"},y:{who:"dad",mins:15,k:"daily"}}}); const D=J(c.get("ftToday()"));
  ok("room for one each: shared loads go to whoever has more time, nobody twice", D.B1==="dad"&&D.T1===""&&D.Q1==="mom"&&D.A1==="ava"&&D.N1==="ben", D);
  ok("the list holds only what fits", c.rows("mom","afternoon").join()==="Dog stuff"&&c.rows("dad","afternoon").join()==="Mom & Dad's clothes");
  const m=J(c.get("ftMore('mom')")); ok("a shared load the other parent has time for is theirs alone", m.length===0, m);
  ok("a ready load nobody has time for is in the basket, under its own words", (function(){ const z=mk({plan:{},loads:{S1:LOAD("Jackets","basket",YEST,"09:00","moms","mom"),S2:LOAD("Rugs","basket",DAY,"09:00"),S3:LOAD("Bibs","basket",DAY,"10:00")},lim:{mom:[45,90]},log:{[YEST]:{moms:{at:at(YEST,"08:00"),load:"S1",by:"mom"}}}});
    const h=z.get("llParentRows('mom','afternoon').filter(function(r){return r.kind==='fold'}).map(function(r){return llParentRowHTML(r,'mom')}).join('')+ftMoreHTML('mom','afternoon')").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim(); return z.rows("mom","afternoon").join()==="Jackets"&&/^🧺 Baskets 25 min To fold Jackets (✓ Cleared the pile )?If there's time Rugs Bibs$/.test(h)||h; })()===true);
  c.get("llParentTick('@Q1','fold','mom')"); ok("doing one never adds another past the limit", c.rows("mom","afternoon").join()==="✓ Dog stuff", c.rows("mom","afternoon")); }
{ const c=base({plan:{}}); ok("free time takes more loads", c.rows("mom","afternoon").concat(c.rows("dad","afternoon")).length===2, [c.rows("mom","afternoon"),c.rows("dad","afternoon")]);
  const e=base({plan:{x:{who:"ben",mins:15,k:"daily"}}}); ok("a child's first load is always theirs, even over a small limit", J(e.get("ftToday()")).N1==="ben");
  const f=base({off:"ben"}); ok("a child off today has none", J(f.get("ftToday()")).N1===""); }
{ const jobs={a:JB("ava","daily",10),b:JB("ava","wk:0",15),c:JB("ben","wk:0",10),m:JB("mom","daily",20),n:JB("mom","wk:0",20)}, c=base({jobs}), ov=J(c.get("ftOv('"+DAY+"',1)"))[DAY];
  ok("what the plan holds back: a load each, a small limit whole", ov.ava===25&&ov.ben===15&&ov.mom===25&&ov.dad===25, ov);
  const E=c.get("HouseEng"), people={}; [["mom",45,90],["dad",45,90],["ava",30,60],["ben",15,30]].forEach(p=>{ people[p[0]]={school:p[1],weekend:p[2],level:3}; });
  const run=x=>E.day({jobs},DAY,people,Object.assign({kids:["ava","ben"],slots:["chores"],on:"2026-11-16",missed:{from:"2026-12-07",wait:{},keep:{},roll:{}}},x)), p=run({laundry:{[DAY]:ov}}), q=run({});
  ok("without laundry every chore fits", Object.keys(q.plan).length===5, q.plan);
  ok("with it nobody is over: chores + laundry ≤ the limit", Object.keys(p.limit).every(w=>p.used[w]<=p.limit[w]), p.used);
  ok("the daily chore stays, the weekly one gives way and waits", p.plan.m&&!p.plan.n&&p.over.some(o=>o.id==="n")&&p.carryOut.some(o=>o.id==="n"), p);
  ok("what waits because of laundry is marked, so it is not offered at double stars", p.over.filter(o=>o.k!=="daily").every(o=>o.wash===1)&&p.over.filter(o=>o.k==="daily").every(o=>!o.wash), p.over);
  ok("no laundry that day: the plan is byte for byte as before", JSON.stringify(run({laundry:{}}))===JSON.stringify(q)); }
console.log("4b. More than one ready: one Baskets row, like the one on My day's laundry");
{ const L={R1:LOAD("Towels","basket",DAY,"10:00","towels","dad"),R2:LOAD("Dog stuff","basket",DAY,"11:00"),R3:LOAD("Bath mats","fold",DAY,"12:00"),R4:LOAD("Mom & Dad's clothes","washer",DAY,"14:10","both","mom")}, G={[DAY]:{towels:{at:at(DAY,"09:00"),load:"R1",by:"dad"},both:{at:at(DAY,"14:10"),load:"R4",by:"mom"}}}, c=mk({plan:null,loads:L,log:G}); c.luParentOk=()=>true; vm.runInContext("luParentOk=function(){ return true; }",c);
  const H=w=>c.get("llParentRows('"+w+"','afternoon').filter(function(r){return r.kind==='fold'}).map(function(r){return llParentRowHTML(r,'"+w+"')}).join('')+ftMoreHTML('"+w+"','afternoon')"), T=h=>h.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim(), h=H("mom");
  ok("two piles, a name each, the minutes together; the one in the washer keeps its own row", T(h)==="🧺 Baskets 75 min To fold Towels Dog stuff ✓ Cleared the pile Put away Bath mats ✓ Cleared the pile ✓ 👕 Fold + put away: Mom & Dad's clothes Not ready yet: in the washer until about 2:55 PM 25 min".replace("2:55 PM",(T(h).match(/about (\d+:\d+.[AP]M)/)||[])[1]), T(h));
  ok("the count still goes load by load", c.rows("mom","afternoon").length===4);
  c.writes.length=0; c.get("ftBkTap('R2')"); ok("a tap on a name moves nothing: it opens that load's own row, one at a time", c.writes.length===0&&(H("mom").match(/llParentTick\('@R2'/g)||[]).length===2&&!/llParentTick\('towels'/.test(H("mom")));
  c.get("llParentTick('@R2','fold','mom')"); ok("its ✓ puts away that load only", !c.get("laundryData.R2")&&!!c.get("laundryData.R1")&&!!c.get("laundryData.R3")&&/✓ 👕 (Fold \+ put|Put) away: Dog stuff/.test(T(H("mom"))), T(H("mom")));
  c.get("llParentTick('@R2','fold','mom')"); c.get("ftClear('mom',2)"); ok("✓ Cleared the pile: every load named under To fold, no other", !c.get("laundryData.R1")&&!c.get("laundryData.R2")&&!!c.get("laundryData.R3")&&!!c.get("laundryData.R4"));
  ok("one load ready is a plain row again", !/🧺 Baskets/.test(H("mom"))&&/Put away: Bath mats/.test(T(H("mom")))); }
{ const c=mk({plan:null,loads:{R1:LOAD("Towels","basket",DAY,"10:00","towels","dad"),R2:LOAD("Ava's clothes","basket",DAY,"11:00","ava","ava"),R3:LOAD("Mom's coats","basket",DAY,"11:30","moms","mom")},log:{[DAY]:{towels:{at:1,load:"R1"},ava:{at:1,load:"R2"},moms:{at:1,load:"R3"}}}}), h=w=>c.get("ftBasket('"+w+"').mine.map(function(r){return r.ft.key}).join()"); ok("whose is whose: shared ones and her own, never a child's", h("mom")==="R1,R3"&&h("dad")==="R1", [h("mom"),h("dad")]); }
console.log("5. The kids' lists");
{ const S=(c,k,s)=>J(c.get("llRtSteps('"+s+"','"+k+"',[{label:'Tidy',cad:'daily'}],'monday')")), c=base({plan:null}); c.get("_todayDay='monday';day='monday'"); vm.runInContext("var _todayDay='monday',day='monday';",c);
  const a=S(c,"ben","afternoon"), e=S(c,"ben","evening"); ok("yesterday's basket is on his Afternoon list, with its stars, and hidden on Evening", a[1].label==="Fold + put away: Ben's clothes"&&a[1].cad==="asneeded"&&a[1].pts===15&&!a[1].llHidden&&e[1].llHidden===true, [a,e]);
  c.set(DAY,"18:05"); const a2=S(c,"ben","afternoon"), e2=S(c,"ben","evening"); ok("once Evening opens it moves there, both rows keeping their place", a2.length===2&&a2[1].llHidden===true&&e2[1].cad==="asneeded", [a2,e2]);
  c.set(DAY,"14:30"); ok("his 🧺 card points at the list instead of a second ✓", /on your Afternoon list/.test(c.get("llKidOutRowHTML(llKidOutLoads('ben')[0])"))&&!/llPutAway/.test(c.get("llKidOutRowHTML(llKidOutLoads('ben')[0])")));
  c.get("llKidRowHook('ben',{line:'ben',load:'N1',laundry:'lineFold'},true)"); ok("his ✓ puts that load away", !c.get("laundryData.N1")); const a3=S(c,"ben","afternoon"); ok("and the row stays in its place", a3.length===2&&!a3[1].llHidden, a3);
  c.get("llKidRowHook('ben',{line:'ben',load:'N1',laundry:'lineFold'},false)"); ok("un-✓ brings it back", c.get("laundryData.N1.stage")==="basket"); }
console.log("6. A break with laundry paused");
{ const c=base({plan:null,cal:{holidays:{h:{name:"Away",start:DAY,end:DAY,pause:"all",laundry:"off"}}}}); ok("only what went in today is listed", c.rows("mom","afternoon").join()==="Dog stuff,Towels", c.rows("mom","afternoon")); }
console.log("7. house.js, the plan's own page");
{ const H=fs.readFileSync(path.join(__dirname,"house.js"),"utf8"); ok("it hands the engine the laundry minutes, shows them, and lists the kids' rows", /laundry:\(typeof hpLaundry==="function"&&hpLaundry\(\)\)/.test(H)&&/Folding laundry: '\+fm\+' min of that limit/.test(H)&&/ftKidRows\(kid,D\.iso,slot/.test(H)); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

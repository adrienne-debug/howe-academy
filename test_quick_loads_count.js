/*
 * 🧺 LL_PLANASK — a load started with a quick button or by typing can check off the planned one (her laundry double check 2026-12-27). The app's
 * own laundry code (line, stages, quick buttons, undo, Dad's Next card) with made-up loads; every write is recorded.
 *   run: node test_quick_loads_count.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"), OUT=require("./test_fixtures/quick_loads_count_out.js"), before=OUT.out(src);
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const cut=(s,a,b)=>{ const i=s.indexOf(a), j=s.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return s.slice(i,j); };
const J=v=>v==null?v:JSON.parse(JSON.stringify(v)), DAY="2026-12-06", T0=Date.parse(DAY+"T11:00:00");   // a Sunday
function mk(tree,o){ o=o||{}; const writes=[], ls={}, els={"laundry-label":{value:""},"dad-say":{value:""}}; let now=T0;
  const ref=p=>({update:v=>writes.push(["update",p,J(v)]),set:v=>writes.push(["set",p,J(v)]),remove:()=>writes.push(["rm",p]),on(){},off(){},once:()=>Promise.resolve({val:()=>null})});
  const RD=Date, D=class extends RD{ constructor(...a){ if(a.length) super(...a); else super(now); } static now(){ return now; } };
  const iso=ms=>{ const d=new RD(ms); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
  const c={console,Date:D,HA_LS:{getItem:k=>ls[k]||null,setItem:(k,v)=>{ ls[k]=v; }},HA_IS_HOWE:false,db:{ref},_dryRun:()=>!!o.dry,momHere:()=>!o.dad,dadAwardOk:()=>false,_kioskD:()=>!!o.dad,kcKid:null,kid:"",laundryData:J(o.loads||{}),laundryTimes:{},momBlocks:{},
    tab:"moms-plan",mpSubView:o.dad?"dad":null,renderAll(){},renderMomsPlan(){},calendarData:{},ROSTER:["ava","ben"],SL_KIDS:["ava","ben"],KID_NAME:{ava:"Ava",ben:"Ben"},cap:s=>s.charAt(0).toUpperCase()+s.slice(1),_hhIsoLocal:iso,mwTodayIso:()=>DAY,_todayStr:()=>DAY,
    esc:s=>String(s==null?"":s),hhRender(){},mwToast(){},kitPinGate(){},confirm:()=>true,setInterval:()=>0,setTimeout:()=>0,document:{body:{appendChild(e){ els[e.id]=e; }},createElement:()=>({id:"",innerHTML:"",style:{}}),getElementById:id=>els[id]||null,querySelector:()=>null},dadFoldOpen:{},daddayData:{},momdayData:{}};
  vm.createContext(c); const line={asOf:DAY,homeFrom:"2026-10-18",next:"ava",caps:{0:3,1:3,2:3,3:3,4:3,5:3,6:3},items:{ava:{label:"Ava's clothes",order:0,doer:"ava",home:0},ben:{label:"Ben's clothes",order:1,doer:"ben",home:1},towels:{label:"Towels",order:2,doer:"both",home:1},wed:{label:"Mom & Dad's clothes",order:3,doer:"both",home:2},sat:{label:"Mom & Dad's clothes",order:4,doer:"both",home:5},ks:{label:"King sheets",order:5,doer:"both",home:3},kd:{label:"Kitchen-and-dog load (hot)",order:6,doer:"both",home:4}}};
  const w=k=>({k}), Q={_set:true,towels:{emoji:"🧻",label:"Towels",steps:[w("prewash"),w("wash"),w("dry")],who:{mom:true,dad:true,ava:true},slot:true,bin:true,order:0},dog:{emoji:"🐕",label:"Dog stuff",steps:[w("wash"),w("dry")],who:{mom:true,dad:true},slot:true,order:1},king:{emoji:"🛏",label:"Sheets (king)",steps:[w("wash"),w("dry")],who:{mom:true},slot:true,order:2}};
  vm.runInContext(cut(tree,"// LAUNDRYLINE_START","// LAUNDRYLINE_END")+"\n"+cut(tree,"const LAUNDRY_STAGES=","// LAUNDRY_STAGEROW_END")+"\n"+cut(tree,"// DADNEXT_START","// DADNEXT_END")+"\nllSyncKidRows=function(){}; laundryLine="+JSON.stringify(Object.assign(line,o.line||{}))+"; qlData="+JSON.stringify(Q)+";",c);
  const x={writes,run:e=>vm.runInContext(e,c),L:()=>Object.values(J(c.laundryData)),log:()=>J(x.run("(laundryLine.log||{})['"+DAY+"']||{}")),jump:()=>Object.keys(J(x.run("(laundryLine.jump||{})['"+DAY+"']||{}"))).length,
    ask:()=>x.run("llPlanAskHTML()").replace(/<button/g," | <button").replace(/<[^>]+>/g,"").trim(), type:t=>{ now+=1000; els["laundry-label"].value=t; x.run("laundryAdd("+(o.dad?"'dad'":"")+")"); }, say:t=>{ now+=1000; els["dad-say"].value=t; x.run("dadSaySend()"); }, tap:e=>{ now+=1000; return x.run(e); },
    days:id=>J(x.run("llProject(llToday(),8,false).filter(function(r){ return r.loads.indexOf('"+id+"')>=0; }).map(function(r){ return r.iso; })"))}; return x; }

console.log("1. ⚡ Towels on Sunday, with Towels planned for Tuesday");
{ const b=mk(before); b.tap("qlTap('towels','mom')"); ok("before: washed today, and still planned for Tuesday with no way to say so (the gap)", b.days("towels").join()==="2026-12-08"&&!Object.keys(b.log()).length&&!/llPlan/.test(b.run("llDadCardHTML('mom',true)")),b.days("towels"));
  const c=mk(src); c.tap("qlTap('towels','mom')"); ok("now: one question in her My day's laundry", /Is this your planned Towels load\?/.test(c.run("llDadCardHTML('mom',true)"))&&c.ask()==="🧺 Is this your planned Towels load? | ✓ Yes, check it off | No, it’s extra",c.ask());
  c.writes.length=0; c.tap("llPlanYes('towels')"); ok("Yes: on the line, done for today, off Tuesday", c.log().towels&&c.L()[0].line==="towels"&&c.days("towels").join()===DAY,[c.log(),c.days("towels")]);
  ok("…its 💦 slot goes back (one load, one slot)", c.jump()===0&&!c.L()[0].jumpDay); ok("…the question is gone", c.ask()==="");
  ok("…only those paths written", JSON.stringify(c.writes.map(w=>w[1]+":"+Object.keys(w[2]).map(k=>k.replace(/l[^/]*$|ql\w+$/,m=>/^ql/.test(m)?"<id>":m)).sort().join(",")))===JSON.stringify([c.writes[0][1]+":jumpDay,line,lineDay","laundryLine:"+Object.keys(c.writes[1][2]).map(k=>k.replace(/ql\w+$/,"<id>")).sort().join(",")])&&Object.keys(c.writes[1][2]).every(k=>/^(log|jump)\//.test(k)),c.writes);
  const n=mk(src); n.tap("qlTap('towels','mom')"); const w0=n.writes.length; n.tap("llPlanNo()"); ok("No: extra, as before, nothing written", n.writes.length===w0&&n.days("towels").join()==="2026-12-08"&&n.jump()===1&&n.ask()===""); }
console.log("2. taking it back");
{ let c=mk(src); c.tap("qlTap('towels','mom')"); c.tap("llPlanYes('towels')"); c.tap("laundryDel(Object.keys(laundryData)[0])"); ok("✕ while it waits in the bin: planned for Tuesday again", !c.L().length&&!c.log().towels&&c.days("towels").join()==="2026-12-08",[c.log(),c.days("towels")]);
  c=mk(src); c.type("towels"); ok("typed: the same question", /your planned Towels load/.test(c.ask()),c.ask()); c.tap("llPlanYes('towels')"); ok("…checked off", !!c.log().towels); c.tap("laundryDel(Object.keys(laundryData)[0])"); ok("…✕ in the washer puts it back", !c.log().towels&&c.days("towels").join()==="2026-12-08");
 }
console.log("3. Dad types it");
{ let c=mk(src,{dad:true}); c.say("ben in the washer"); ok("a child's planned load he put in: asked on his Next card", /Is this your planned Ben load\?/.test(c.run("dadNextHTML()").replace(/<[^>]+>/g,"")),c.run("dadNextHTML()").replace(/<[^>]+>/g," ").slice(0,300));
  ok("…once on his page, not twice", !/llPlanYes/.test(c.run("llDadCardHTML('dad',true)"))); c.tap("llPlanYes('ben')"); ok("…Yes checks it off, in his name", c.log().ben&&c.log().ben.by==="dad",c.log());
  c.tap("dadNxUndo()"); ok("…his Undo takes the load and the check-off back", !c.L().length&&!c.log().ben,[c.L(),c.log()]);
  c=mk(src,{dad:true}); c.tap("dadNxQuick('towels')"); c.tap("llPlanYes('towels')"); c.tap("dadNxUndo()"); ok("a quick button's Undo too", !c.L().length&&!c.log().towels&&c.jump()===0,[c.L(),c.log()]); }
console.log("4. when it asks, and when it doesn't");
{ const q=(f,o)=>{ const c=mk(src,o); f(c); return c.ask(); };
  ok("two loads of that name: both offered with their days", /one of the planned loads\? \| ✓ Mom & Dad · Wed \| ✓ Mom & Dad · Sat \| No/.test(q(c=>c.type("mom and dad"))),q(c=>c.type("mom and dad")));
  ok("every word has to fit: 'dog stuff' is not the kitchen-and-dog load by its other word only", !/Kitchen/.test(q(c=>c.type("dog rugs"))),q(c=>c.type("dog rugs"))); ok("a load nobody planned: no question", q(c=>c.type("Curtains"))==="");
  ok("the king's sheets keep their own question", q(c=>c.tap("qlTap('king','mom')"))===""&&!!mk(src).run("llBedHostFor({label:'Sheets (king)'})")); ok("a child's quick button: no question", q(c=>c.tap("qlTap('towels','ava')"))==="");
  ok("already in today: no question", q(c=>c.type("towels"),{line:{log:{[DAY]:{towels:{at:1,by:"mom",done:true}}}}})===""); ok("still out from another day: no question", q(c=>c.type("towels"),{loads:{o:{label:"Towels",stage:"basket",ts:1,line:"towels",lineDay:"2026-12-04"}}})==="");
  const d=mk(src,{dry:true}); d.type("towels"); d.tap("llPlanYes('towels')"); ok("dry run writes nothing", d.writes.length===0,d.writes);
  const e=mk(src); e.type("towels"); ok("the question goes with the day", e.run("llPlanQ.day='2026-12-05'; llPlanAskHTML()")===""); }
ok("taken out: no LL_PLANASK left, and taking it out again changes nothing", !/LL_PLANASK|llPlan[A-Z]/.test(before)&&OUT.out(before)===before);
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

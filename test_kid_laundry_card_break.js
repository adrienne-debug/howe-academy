/*
 * 🧺 LL_BRKCARD — a child's "Your laundry" card on a break day (her laundry double check 2026-12-27). The control is the tree with it taken out.
 *   run: node test_kid_laundry_card_break.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"), OUT=require("./test_fixtures/kid_laundry_card_break_out.js"), before=OUT.out(src);
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const cut=(s,a,b)=>{ const i=s.indexOf(a), j=s.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return s.slice(i,j); };
const SUN="2026-12-27", SAT="2026-12-26";
// the page's own two break lines, run as they are
function page(tree,o){ const el={innerHTML:""}, writes=[], ls={}, c={console,Object,Array,String,Number,parseInt,Math,JSON,Date,window:{},LL_DEFAULT_MODE:"home",HA_LS:{getItem:k=>ls[k]||null,setItem:(k,v)=>{ ls[k]=v; }},
    db:{ref:p=>({update:v=>writes.push(p),set:v=>writes.push(p),remove:()=>writes.push(p)})},_lbWrite:()=>true,momHere:()=>false,_kioskD:()=>false,kitPinGate:()=>{},calendarData:{holidays:{b:{name:"Winter break",start:"2026-12-19",end:"2027-01-03"}},vacations:{}},
    calNormDate:s=>s,breakLaundryOn:()=>true,calDateForWeekDay:()=>"2026-12-20",lwDateISO:()=>SUN,ROSTER:["ana","ben"],KID_NAME:{ana:"Ana",ben:"Ben"},cap:s=>s.charAt(0).toUpperCase()+s.slice(1),rtStepsFor:()=>[],
    _hhIsoLocal:ms=>new Date(ms).toISOString().slice(0,10),esc:s=>String(s==null?"":s),hhRender:()=>{},mwToast:()=>{},renderAll:()=>{},tab:"schedule",laundryAdvanceLabel:()=>"→",laundryMeta:()=>["🧺","basket"],
    _todayDay:"sunday",day:o.day||"sunday",kid:o.kid,el,scheduleBreakToday:()=>o.brk,_nextSchoolDayAfterToday:()=>null,gwParseDate:s=>new Date(s+"T12:00"),_todayStr:()=>SUN,boardWeekIsThisWeek:()=>!!o.school,
    laundryData:o.loads||{}};
  vm.createContext(c); vm.runInContext(cut(tree,"function renderScheduleBreakCard(brk){","\n// ── One-tap kid off")+cut(tree,"function hhCleanCardHTML(){","\n}\n")+"\n}\n"+cut(tree,"// LAUNDRYLINE_START","// LAUNDRYLINE_END")+cut(tree,"// LAUNDRY_SYNC_START","// LAUNDRY_SYNC_END"),c);
  vm.runInContext("llToday=function(){ return '"+SUN+"'; }; llNowMin=function(){ return 600; }; laundryLine="+JSON.stringify({caps:{0:3,1:3,2:3,3:3,4:3,5:3,6:2},asOf:SUN,homeFrom:"2026-10-18",next:"ana",items:{ana:{label:"Ana's clothes",doer:"ana",home:0,order:0},ben:{label:"Ben's clothes",doer:"ben",home:1,order:1}},log:{[SAT]:{ana:{at:1,by:"ana",load:"a1"}}}})+";",c);
  const i=tree.indexOf("  const _brk=scheduleBreakToday();\n  if(_brk){ el.innerHTML="), j=tree.indexOf("\n",tree.indexOf('type:"noweek"}); return;',i)); if(i<0) throw new Error("the page's break lines moved");
  vm.runInContext("(function(){\n"+tree.slice(i,j)+"\n el.innerHTML='[school day]'; })()",c); return {h:el.innerHTML,t:el.innerHTML.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().replace(/(\S+ )?(Winter break|No school week planned) No school today\..*$/,"[break: $2]").replace(/\S+ Cleaning day School is paused.*$/,"[clean card]"),writes}; }
const basket={a1:{label:"Ana's clothes",stage:"basket",ts:1,line:"ana",lineDay:SAT,by:"ana"}}, brk={name:"Winter break",type:"holiday"};
console.log("1. clothes washed yesterday, waiting in the basket, on a break day");
{ const o={kid:"ana",brk,loads:basket}, b=page(before,o), n=page(src,o);
  ok("before: only the break card (the bug)", b.t==="[break: Winter break]",b.t);
  ok("now: Your laundry with her clothes and Put away, then the break card", /Your laundry.*Ana's clothes.*in the basket.*✓ Put away.*\[break: Winter break\]$/.test(n.t),n.t);
  ok("Put away is that load's own", /llPutAway\('a1'\)/.test(n.h)); ok("drawing wrote nothing", n.writes.length===0,n.writes); }
console.log("2. everyone else, and other days: as before");
[["Ben, nothing of his",{kid:"ben",brk,loads:basket}],["everyone's page",{kid:"all",brk,loads:basket}],["Mom's page",{kid:"mom",brk,loads:basket}],["another day",{kid:"ana",day:"monday",brk,loads:basket}],["put away already",{kid:"ana",brk,loads:{}}],["a school day",{kid:"ana",brk:null,school:true,loads:basket}]]
  .forEach(([n,o])=>{ const a=page(src,o).h, b=page(before,o).h; ok(n, a===b&&a.length>5,[a,b]); });
console.log("3. the other two break pages");
ok("a cleaning day", /Ana's clothes.*\[clean card\]$/.test(page(src,{kid:"ana",brk:{name:"Clean",type:"cleaning"},loads:basket}).t)&&page(src,{kid:"ben",brk:{type:"cleaning"}}).t==="[clean card]");
ok("no school week planned", /Ana's clothes.*\[break: No school week planned\]$/.test(page(src,{kid:"ana",brk:null,loads:basket}).t));
ok("taken out: no LL_BRKCARD left, and taking it out again changes nothing", !/LL_BRKCARD|llBrkKidHTML/.test(before)&&OUT.out(before)===before);
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

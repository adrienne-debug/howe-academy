/*
 * 🧺 LL_KIDBREAK — the kids' laundry stays on their pages over a break (her ask 2026-12-27: "double check that everything is working properly").
 * Over a break no school week is built, so a day name read the last built week and every child's laundry card and rows were gone.
 * The date arithmetic of the list week (LISTWK) is the real code; the control is the same tree with LL_KIDBREAK taken out.
 *   run: node test_kids_laundry_break.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"), OUT=require("./test_fixtures/kids_laundry_break_out.js");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const cut=(s,a,b)=>{ const i=s.indexOf(a), j=s.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return s.slice(i,j); };
const D=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];
const add=(iso,n)=>{ const d=new Date(iso+"T12:00"); d.setDate(d.getDate()+n); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const dn=iso=>D[(new Date(iso+"T12:00").getDay()+6)%7];
// board = the Monday of the last built school week; gap = no school week covers today
function mk(tree,o){
  const ls={}, writes=[], ctx={console,Object,Array,String,Number,parseInt,Math,JSON,Date,window:{},LL_DEFAULT_MODE:"home",
    HA_LS:{getItem:k=>ls[k]||null,setItem:(k,v)=>{ ls[k]=v; }}, db:{ref:p=>({update:v=>writes.push(["update",p,v]),set:v=>writes.push(["set",p,v]),remove:()=>writes.push(["remove",p])})},
    _lbWrite:()=>true, momHere:()=>true, _kioskD:()=>false, kitPinGate:()=>{}, laundryData:o.loads||{},
    calendarData:{holidays:o.brk||{},vacations:{},kidOverrides:{}}, calNormDate:s=>s, breakLaundryOn:v=>v.pause!=="all",
    calDateForWeekDay:d=>D.indexOf(d)<0?null:add(o.board,D.indexOf(d)), lwGap:()=>o.gap?"gap"+o.gap.replace(/-/g,""):null, gwParseDate:s=>new Date(s+"T12:00"),
    _todayDay:dn(o.today), day:dn(o.today), tab:"kids", renderAll:()=>{}, ROSTER:["ana","ben"], KID_NAME:{ana:"Ana",ben:"Ben"}, cap:s=>s.charAt(0).toUpperCase()+s.slice(1),
    rtStepsFor:()=>[], _hhIsoLocal:ms=>new Date(ms).toISOString().slice(0,10), esc:s=>String(s==null?"":s), hhRender:()=>{}, mwToast:()=>{}};
  vm.createContext(ctx); vm.runInContext(cut(tree,"function lwDateISO(dn){","// …the date as the list code reads it"),ctx);
  vm.runInContext(cut(tree,"// LAUNDRYLINE_START","// LAUNDRYLINE_END"),ctx);
  vm.runInContext("llToday=function(){ return '"+o.today+"'; }; llNowMin=function(){ return 600; };",ctx);
  vm.runInContext("laundryLine="+JSON.stringify(o.line)+";",ctx); ctx.writes=writes;
  ctx.rows=(k,slot,d)=>vm.runInContext("_llRtStepsRaw",ctx)(slot,k,[],d||ctx._todayDay).filter(x=>x.line).map(x=>x.label+(x.llHidden?" (waits)":""));
  ctx.card=(k,d)=>vm.runInContext("llKidCardHTML",ctx)(k,d||ctx._todayDay).replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim(); return ctx;
}
const caps={0:3,1:3,2:3,3:3,4:3,5:3,6:2};
const line=(asOf,log)=>({caps,asOf,homeFrom:"2026-10-18",next:"l_ana",items:{l_ana:{label:"Ana's clothes",emoji:"👕",doer:"ana",home:6,order:0},l_ben:{label:"Ben's clothes",emoji:"👕",doer:"ben",home:1,order:1}},log:log||{}});
const brk={b:{name:"Winter break",start:"2026-12-19",end:"2027-01-03",pause:"school"}};
const SUN="2026-12-27", before=OUT.out(src);

console.log("1. a break Sunday: the last school week on the board began Dec 14");
{ const o={today:SUN,board:"2026-12-14",gap:"2026-12-28",brk,line:line(SUN)}, c=mk(src,o), b=mk(before,o);
  ok("before: Ana's page had no laundry at all (the bug)", b.card("ana")===""&&b.rows("ana","morning").length===0,[b.card("ana"),b.rows("ana","morning")]);
  ok("now: her card is there with its button", /Your laundry/.test(c.card("ana"))&&/It's in the washer/.test(c.card("ana")),c.card("ana"));
  ok("…and her Start row", c.rows("ana","morning").join()==="Start your laundry: Ana's clothes",c.rows("ana","morning"));
  ok("Ben has nothing today", c.card("ben")===""&&c.rows("ben","morning").length===0);
  ok("Tuesday is this week's Tuesday: Ben's, shown ahead", /Your laundry · Tue/.test(c.card("ben","tuesday"))&&c.rows("ben","morning","tuesday").length===1,c.card("ben","tuesday"));
  ok("drawing wrote nothing", c.writes.length===0,c.writes); }
console.log("2. checking off on a break day");
{ const t=Date.now(), log={[SUN]:{l_ana:{at:t,by:"ana",load:"x1"}}};
  const L=st=>({x1:{label:"Ana's clothes",stage:st,ts:t,line:"l_ana",lineDay:SUN}});
  const dry=mk(src,{today:SUN,board:"2026-12-14",gap:"2026-12-28",brk,line:line(SUN,log),loads:L("dryer")});
  ok("in the dryer: the Fold row waits", dry.rows("ana","afternoon").join()==="Fold + put away: Ana's clothes (waits)",dry.rows("ana","afternoon"));
  const bas=mk(src,{today:SUN,board:"2026-12-14",gap:"2026-12-28",brk,line:line(SUN,log),loads:L("basket")});
  ok("in the basket: the Fold row shows", bas.rows("ana","afternoon").join()==="Fold + put away: Ana's clothes",bas.rows("ana","afternoon")); }
console.log("3. a laundry-paused break, and a load started before midnight");
{ const c=mk(src,{today:SUN,board:"2026-12-14",gap:"2026-12-28",brk:{b:{name:"Away",start:"2026-12-19",end:"2027-01-03",pause:"all"}},line:line(SUN)});
  ok("everything paused: nothing on her page", c.card("ana")===""&&c.rows("ana","morning").length===0,c.card("ana")); }
console.log("4. a school week: as before, for every day name");
{ [["2026-12-08","2026-12-07"],["2026-12-13","2026-12-07"]].forEach(([today,board])=>{ const o={today,board,line:line(today)}, c=mk(src,o), b=mk(before,o);
    ok(today+" the same cards and rows", ["ana","ben"].every(k=>D.every(d=>c.card(k,d)===b.card(k,d)&&["morning","afternoon"].every(s=>c.rows(k,s,d).join()===b.rows(k,s,d).join())))); });
  const o={today:"2026-12-13",board:"2026-12-14",line:line("2026-12-13")}, c=mk(src,o);
  ok("a Sunday whose new school week is already on the board: today is still today", /It's in the washer/.test(c.card("ana")),c.card("ana")); }
console.log("5. no day name, and the control");
{ const c=mk(src,{today:SUN,board:"2026-12-14",gap:"2026-12-28",brk,line:line(SUN)});
  ok("no day name: no date, nothing thrown", vm.runInContext("llKidIso('')===null&&llKidIso(undefined)===null&&llKidIso('someday')===null",c));
  ok("taken out: no LL_KIDBREAK left, and taking it out again changes nothing", !/LL_KIDBREAK/.test(before)&&OUT.out(before)===before); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

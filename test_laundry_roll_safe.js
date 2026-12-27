/*
 * 🧺 LL_ROLLSAFE — the day's roll never saves an older copy over the plan (found 2026-12-27 on the live line). Two devices on one pretend
 * server: what one sends while it is off waits and lands on top when it is back, its listener is caught up first, and a transaction is
 * answered from the server's value (checked against the real Firebase SDK, 2026-12-27). The control is the tree with LL_ROLLSAFE taken out.
 *   run: node test_laundry_roll_safe.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"), OUT=require("./test_fixtures/laundry_roll_safe_out.js"), before=OUT.out(src);
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,600)+")":"")); } };
const cut=(s,a,b)=>{ const i=s.indexOf(a), j=s.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return s.slice(i,j); };
const J=o=>JSON.parse(JSON.stringify(o));
const SAT="2026-12-26", SUN="2026-12-27", MON="2026-12-28";
const put=(root,p,v)=>{ const k=p.split("/"); let o=root; k.slice(0,-1).forEach(x=>{ if(o[x]==null||typeof o[x]!=="object") o[x]={}; o=o[x]; }); if(v===null) delete o[k[k.length-1]]; else o[k[k.length-1]]=J(v); };
const get=(root,p)=>p.split("/").reduce((o,k)=>o==null?undefined:o[k],root);
function Server(line){ return {tree:{laundryLine:J(line)},devs:[],log:[],put(p,u,who){ Object.keys(u).forEach(k=>put(this.tree,p+"/"+k,u[k])); this.log.push([who,p,Object.keys(u).sort()]); this.devs.forEach(d=>d.on&&d.hear()); }}; }
function device(tree,S,name,day){
  const q=[], ls={}, d={on:true,q,hear(){ d.c.hear(J(S.tree.laundryLine)); }};
  const send=f=>{ if(d.on) f(); else q.push(f); };
  const ref=p=>({update:u=>send(()=>S.put(p,J(u),name)), set:v=>send(()=>{ const k=p.split("/"); const l=k.pop(); S.put(k.join("/"),{[l]:J(v)},name); }), remove:()=>{},
    transaction:(fn,cb)=>send(()=>{ const cur=get(S.tree,p), v=fn(cur==null?null:cur); if(v===undefined){ cb&&cb(null,false); return; } const k=p.split("/"), l=k.pop(); S.put(k.join("/"),{[l]:v},name); cb&&cb(null,true); })});
  const c={console,Object,Array,String,Number,parseInt,Math,JSON,Date,window:{},LL_DEFAULT_MODE:"home",HA_LS:{getItem:k=>ls[k]||null,setItem:(k,v)=>{ ls[k]=v; }},db:{ref},_lbWrite:()=>!d.dry,
    momHere:()=>true,_kioskD:()=>false,kitPinGate:()=>{},laundryData:{},calendarData:{holidays:{},vacations:{},kidOverrides:{}},calNormDate:s=>s,ROSTER:["ana","ben"],KID_NAME:{ana:"Ana",ben:"Ben"},
    cap:s=>s,_hhIsoLocal:ms=>new Date(ms).toISOString().slice(0,10),esc:s=>String(s==null?"":s),hhRender:()=>{},mwToast:()=>{}};
  vm.createContext(c); vm.runInContext(cut(tree,"// LAUNDRYLINE_START","// LAUNDRYLINE_END")+"\nthis.hear=v=>laundryLineOnValue(v); this.line=()=>laundryLine;",c);
  d.c=c; d.day=iso=>vm.runInContext("llToday=function(){ return '"+iso+"'; }; llNowMin=function(){ return 600; };",c); d.day(day);
  d.off=()=>{ d.on=false; }; d.back=()=>{ d.on=true; d.hear(); while(q.length) q.shift()(); }; d.do=e=>vm.runInContext(e,c); d.line=()=>J(c.line());
  S.devs.push(d); d.hear(); return d; }
const items={ana:{label:"Ana's clothes",doer:"ana",home:0,order:0},ben:{label:"Ben's clothes",doer:"ben",home:1,order:1},sheets:{label:"Sheets",doer:"both",home:2,order:2},towels:{label:"Towels",doer:"both",home:3,order:3},covers:{label:"Seat covers",doer:"both",home:6,order:4}};
const start=()=>({caps:{0:3,1:3,2:3,3:3,4:3,5:3,6:2},asOf:SAT,homeFrom:"2026-10-18",next:"ana",items,carry:["sheets","ben","towels","ana","covers"],log:{[SAT]:{covers:{at:1,by:"dad",load:"c1"}}}});
// Mom, Sunday: a catch-up round, clothes first, the seat covers left out because they were just washed
const round=mom=>mom.do("llRoundEd={skip:{covers:true}}; llRoundStart();");

console.log("1. a tablet that slept through her changes wakes up (the live incident)");
[["before",before],["now",src]].forEach(([w,tree])=>{ const S=Server(start()), mom=device(tree,S,"mom",SAT), tab=device(tree,S,"tab",SAT); tab.off();
  mom.day(SUN); mom.hear(); round(mom); const want=J(S.tree.laundryLine);
  tab.day(SUN); tab.c.hear(tab.line()); tab.back(); const got=S.tree.laundryLine;   // its own first tap of the day makes its listener speak, still off line
  if(w==="before"){ ok("before: its older copy went over her round's order and the washed-yesterday note (the bug)", got.carry.join()!==want.carry.join()&&!got.credit&&!!got.round,[got.carry,got.credit]); return; }
  ok("now: her order and the note stand", got.carry.join()===want.carry.join()&&JSON.stringify(got.credit)===JSON.stringify(want.credit),[got.carry,got.credit]);
  ok("…the whole line is hers but for the day's claim", JSON.stringify(Object.assign({},got,{rolled:0}))===JSON.stringify(Object.assign({},want,{rolled:0})));
  ok("…and the tablet shows it", tab.line().carry.join()===want.carry.join());
  ok("the seat covers are not planned again by Wednesday", !mom.do("llProject('"+SUN+"',4,false).map(r=>r.loads.join()).join()").split(",").includes("covers"),mom.do("llProject('"+SUN+"',4,false).map(r=>r.loads.join())")); });
console.log("2. an ordinary new day: rolled once, the same as before");
{ const run=tree=>{ const S=Server(start()), a=device(tree,S,"a",SAT), b=device(tree,S,"b",SAT); a.day(SUN); b.day(SUN); a.hear(); b.hear(); const t=J(S.tree.laundryLine); delete t.rolled; return {t,S}; };
  const N=run(src), O=run(before); ok("the saved line is the same", JSON.stringify(N.t)===JSON.stringify(O.t),[N.t.carry,O.t.carry]);
  ok("one claim, one save", N.S.log.filter(x=>x[2].join()==="rolled").length===1&&N.S.log.filter(x=>x[2].indexOf("asOf")>=0).length===1,N.S.log); }
console.log("3. a load started on another device while this one was off counts in its roll");
{ const S=Server(start()), a=device(src,S,"a",SAT), b=device(src,S,"b",SAT); a.off();
  S.put("laundryLine/log/"+SAT,{ana:{at:2,by:"mom",load:"a1"}},"b"); a.day(SUN); a.c.hear(a.line()); a.back(); const L=S.tree.laundryLine;
  ok("rolled to Sunday with Ana's load off the waiting list", L.asOf===SUN&&L.carry.indexOf("ana")<0&&L.carry.indexOf("ben")>=0,L.carry); }
console.log("4. nothing is lost when a claim is never followed by its save");
{ const S=Server(Object.assign(start(),{rolled:SUN})), a=device(src,S,"a",SUN); ok("today: the screen is right, nothing saved", S.tree.laundryLine.asOf===SAT&&a.line().asOf===SUN&&a.line().carry.indexOf("covers")<0);
  a.day(MON); a.hear(); ok("tomorrow's roll saves both days", S.tree.laundryLine.asOf===MON&&S.tree.laundryLine.rolled===MON); }
console.log("5. dry run, and the control");
{ const S=Server(start()), a=device(src,S,"a",SAT); a.dry=true; a.day(SUN); a.hear(); ok("dry run: no claim, no save", S.log.length===0,S.log);
  ok("taken out: no LL_ROLLSAFE left, and taking it out again changes nothing", !/LL_ROLLSAFE|_llRollU/.test(before)&&OUT.out(before)===before); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

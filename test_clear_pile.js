/*
 * ✓ CLEARPILE — "Cleared the pile" on Mom's and Dad's 🏡 My day (her ask 2026-12-26: "it would be great to have a cleared the pile for all
 * the things"). One tap puts away every load in "To fold" or in "Put away"; ↩︎ Undo brings the whole pile back; loads forgotten in a machine
 * for over 2 days get the same button on a line of their own.
 * Runs the real laundry blocks on a made-up family. Every write is recorded; nothing touches Firebase.
 * run: node test_clear_pile.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,700)+")":"")); } };
const fn=name=>{ const i=src.indexOf("function "+name+"("); if(i<0) throw new Error("missing "+name); let d=0; for(let k=src.indexOf("{",i);k<src.length;k++){ if(src[k]==="{") d++; else if(src[k]==="}"&&--d===0) return src.slice(i,k+1); } throw new Error("unbalanced "+name); };
const cut=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j); };
const CODE=[cut("const LAUNDRY_STAGES=","const LAUNDRY_STALE_MIN"),cut("// 🧺 LAUNDRYTIMES (her ask","function laundryEditToggle(")]
  .concat([["LAUNDRYLINE"],["LAUNDRY_NUDGE"],["LAUNDRY_SYNC"],["MOMSCHED_LAUNDRY"],["CHOREUNDO"],["LAUNDRYUNDO"],["LAUNDRY_LEDGER"],["LAUNDRYEDIT"],["LAUNDRY_STAGEROW"],["LAUNDRY_NOWONE"],["LAUNDRY_BASKETS"],["CLEARPILE"]].map(x=>cut("// "+x[0]+"_START","// "+x[0]+"_END")))
  .concat(["esc","_lbQ","_lbWrite","laundrySince","laundryAdvance","laundryAdvanceLabel","laundryDel","mdCardLaundry","hhLaundryHTML"].map(fn)).join("\n");
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const TUE="2026-10-27", H=3600000; let NOW=new Date(TUE+"T15:00").getTime();
// Two to fold (one is Avery's own line load), three folded, one just in the dryer, one forgotten in the dryer for 13 days.
const LOADS=()=>({
  a1:{label:"Avery's clothes",stage:"basket",ts:NOW-4*H,line:"avery",lineDay:TUE,by:"avery"},
  a2:{label:"Dog stuff · 8:00 AM",stage:"basket",ts:NOW-1*H},
  f1:{label:"Beach towels",stage:"fold",ts:NOW-5*H}, f2:{label:"Kitchen rags",stage:"fold",ts:NOW-2*H}, f3:{label:"Sheets",stage:"fold",ts:NOW-30*H},
  d1:{label:"Play clothes",stage:"dryer",ts:NOW-30*60000}, d2:{label:"Adult clothes",stage:"dryer",ts:NOW-13*24*H}});
function mk(o){ o=o||{}; const writes=[], ls={}, toasts=[], renders=[], who=o.who||"mom";
  const rec=p=>({update:v=>writes.push(["update",p,JSON.parse(JSON.stringify(v))]),set:v=>writes.push(["set",p,JSON.parse(JSON.stringify(v))]),remove:()=>writes.push(["rm",p])});
  const ctx={console,Object,Array,String,Number,parseInt,isNaN,Math,JSON,RegExp,HA_LS:{getItem:k=>(k in ls)?ls[k]:null,setItem:(k,v)=>{ ls[k]=v; }},db:{ref:rec},
    _dryRun:()=>!!o.dry, momHere:()=>who==="mom", _kioskD:()=>who==="dad", laundryData:o.loads||LOADS(), calDateForWeekDay:d=>({tuesday:TUE})[d]||null, day:"tuesday", _todayDay:"tuesday",
    tab:"moms-plan", renderAll:()=>renders.push("all"), renderMomsPlan:()=>renders.push("plan"), document:{getElementById:id=>(id==="content")?{}:null}, calendarData:{holidays:{},vacations:{},kidOverrides:{}}, calNormDate:s=>s,
    rtStepsFor:()=>[], checked:{}, ROSTER:["avery","blake"], KID_NAME:{avery:"Avery",blake:"Blake"}, cap:s=>s.charAt(0).toUpperCase()+s.slice(1), _hhIsoLocal:ms=>iso(new Date(ms)), hhRender:()=>{}, mwToast:m=>toasts.push(m),
    mwTodayIso:()=>iso(new Date(NOW)), coSchoolEnd:()=>975, toMin:()=>null, fromMin:m=>String(m), laundryAirDryHours:()=>8, laundryTimesEditorHTML:()=>"", confirm:()=>{ throw new Error("asked"); }, kcKid:who==="kid"?"avery":"", kid:"", writes, ls, toasts, renders};
  class FakeDate extends Date { constructor(...a){ if(a.length) super(...a); else super(NOW); } static now(){ return NOW; } } ctx.Date=FakeDate;
  vm.createContext(ctx); vm.runInContext(CODE+"\nlaundryTimes={wash:50,dry:60,grace:5};laundryBlockMins={move:5,fold:15};llNowMin=function(){ return 600; };",ctx);
  vm.runInContext("laundryLine={items:{avery:{label:\"Avery's clothes\",order:0,home:1}},asOf:'"+TUE+"',log:{'"+TUE+"':{avery:{at:1,by:'avery',load:'a1'}}}};",ctx);
  ctx.get=e=>vm.runInContext(e,ctx); return ctx; }
const HB="mdCardLaundry(true,true,true)", n=(h,s)=>h.split(s).length-1, left=c=>Object.keys(c.get("laundryData")).sort().join();
const plain=v=>JSON.stringify(v);

console.log("1. The buttons: one a pile, Mom and Dad, 🏡 My day only");
for(const who of ["mom","dad"]){ const h=mk({who}).get(HB), i=h.indexOf(">To fold<"), j=h.indexOf(">Put away<"), a=h.indexOf("cpClear('basket')"), b=h.indexOf("cpClear('fold')");
  ok(who+": To fold has one after its names, Put away has one after its own", i>0&&a>h.indexOf("lbToggle('a2')")&&a<j&&b>j&&b>h.indexOf("lbToggle('f3')")&&n(h,"cpClear('basket')")===1&&n(h,"cpClear('fold')")===1,[i,a,j,b]);
  ok(who+": the forgotten dryer load has its own line; the one just put in doesn't", n(h,"cpClear('old')")===1&&/In a machine over 2 days: <b>Adult clothes<\/b>/.test(h)); }
ok("a kid's device gets no button and no line", (h=>n(h,"cpClear")===0&&n(h,"cp-line")===0)(mk({who:"kid"}).get(HB)));
ok("Household ▸ Laundry has none of it", (h=>n(h,"cpClear")===0&&n(h,"cp-line")===0)(mk().get("mdCardLaundry(true,false,true)")));
ok("empty piles: no button", (h=>n(h,"cpClear")===0)(mk({loads:{d1:LOADS().d1}}).get(HB)));
ok("only one pile showing: no line break added", !/flex-basis:100%/.test(mk({loads:{a2:LOADS().a2}}).get(HB)));
ok("nothing is written by drawing", (c=>{ c.get(HB); return c.writes.length===0&&!Object.keys(c.ls).length; })(mk()));

console.log("2. One tap clears that pile and only that pile");
{ const c=mk(); c.get("cpClear('basket')");
  ok("To fold: both loads gone, the rest untouched", left(c)==="d1,d2,f1,f2,f3", left(c));
  const w=c.writes.filter(x=>x[1]==="laundry"||/^laundry\//.test(x[1]));
  ok("the loads go in one targeted update of their own ids", w.length===1&&w[0][0]==="update"&&plain(w[0][2])===plain({a1:null,a2:null}), w);
  ok("never a whole-node set of anything", !c.writes.some(x=>x[0]==="set"&&!/\//.test(x[1])), c.writes);
  ok("a line load keeps its FOLD_BACK note", !!c.get("laundryLine.log['"+TUE+"'].avery.away"));
  ok("both are on the every-device put-away list", c.get("luAwayList().length")===2);
  ok("one toast, one redraw, however many loads", c.toasts.length===1&&/2 loads put away/.test(c.toasts[0])&&c.renders.length===1,[c.toasts,c.renders]);
  c.get("cpClear('fold')"); ok("Put away: all three gone", left(c)==="d1,d2");
  c.get("cpClear('old')"); ok("the forgotten one goes; a load still drying never does", left(c)==="d1");
  ok("a second tap on an empty pile does nothing", (k=>c.get("cpClear('fold')")===0&&c.writes.length===k)(c.writes.length)); }
ok("a kid's device can't clear", (c=>c.get("cpClear('basket')")===0&&c.writes.length===0&&left(c)===left(mk()))(mk({who:"kid"})));
ok("?dryrun=1 writes nothing", (c=>{ c.get("cpClear('basket')"); c.get("cpUndo()"); return c.writes.length===0; })(mk({dry:true})));

console.log("3. ↩︎ Undo brings the whole pile back as it was");
for(const st of ["basket","fold","old"]){ const c=mk(), before=plain(c.get("laundryData")); c.get("cpClear('"+st+"')"); const h=c.get(HB);
  ok(st+": Undo shows under the row", n(h,"cpUndo()")===1&&/✓ \d loads? put away/.test(h));
  c.get("cpUndo()"); const b=JSON.parse(before), a=c.get("laundryData");
  ok(st+": every load back at the same stage and clock", Object.keys(b).every(k=>a[k]&&a[k].stage===b[k].stage&&a[k].ts===b[k].ts&&a[k].label===b[k].label)&&Object.keys(a).length===Object.keys(b).length);
  ok(st+": the put-away list and the note are clean, Undo is gone", c.get("luAwayList().length")===0&&!c.get("laundryLine.log['"+TUE+"'].avery.away")&&n(c.get(HB),"cpUndo()")===0); }
{ const only={a2:LOADS().a2,f1:LOADS().f1}, c=mk({loads:only}); c.get("cpClear('basket')"); c.get("cpClear('fold')");
  ok("Undo still shows when the pile was everything", n(c.get(HB),"cpUndo()")===1);
  ok("the ledger carries it as one step", c.get("luLgRows().map(function(r){return r.words;})").filter(x=>/put away/.test(x)).length===2, c.get("luLgRows()"));
  ok("undoing a clear, then the one before it from the ledger", c.get("cpUndo()")===true&&c.get("luLgUndo(0)")===true&&left(c)==="a2,f1", left(c)); }
{ const c=mk(); c.get("cpClear('fold')"); c.get("luLgUndo(0)"); ok("undone from the ledger instead: the line goes too", n(c.get(HB),"cpUndo()")===0&&c.get("cpUndo()")===false); }
{ const c=mk(); c.get("cpClear('fold')"); const t=NOW; NOW=new Date("2026-10-28T08:00").getTime(); ok("the next day it's gone", n(c.get(HB),"cpUndo()")===0&&c.get("cpUndo()")===false); NOW=t; }

console.log("4. The block's shape");
const B=cut("// CLEARPILE_START","// CLEARPILE_END");
ok("no question box, no emoji the app bans", !/confirm\(/.test(B)&&!/\u{1F500}/u.test(B));
ok("every hook is typeof-guarded", n(src,'typeof cpBtnHTML==="function"')===1&&n(src,'typeof cpLinesHTML==="function"')===2);
{ const F=require("./test_fixtures/clear_pile_out.js"), o=F.out(require("./test_fixtures/folding_time_out.js").out(src));   // FOLDTIME: its Baskets row uses cpClear, so it comes out first (the chain's own order)
  ok("the fixture takes it out whole, and is in the control chain", !/CLEARPILE|\bcp(Btn|Clear|Undo|Lines|Pile)/.test(o)&&F.out(o)===o&&require("./test_fixtures/control_chain.js").files().indexOf("clear_pile_out.js")>=0); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

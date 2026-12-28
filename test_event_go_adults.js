/*
 * 🚪 EVGO grown-ups — Mom and Dad on an event's Before leaving list (his ask 2026-12-16: "does the checklist also apply to mom
 * and dad if needed" → "go"). What is proved here (the EVGO block is sliced out of the index.html beside this file and run alone):
 *   1. Off unless ticked: an event with a list gives Mom and Dad nothing until go.adults names them, whoever the event is for.
 *   2. A grown-up ticked gets the shared lines + their own extras; their card draws; a tick is one targeted write at goDone/mom|dad.
 *   3. The grown-ups' count line on the event's row names them after the kids.
 *   4. The form: Mom and Dad rows unticked by default, ticked when saved so; the save writes go.adults and their extras only then.
 *   5. Wiring: Mom's Day and Dad's Day draw their card at the top of 🏡 My day; the control chain can take this out.
 * run: node test_event_go_adults.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const SRC=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } }

const a=SRC.indexOf("// EVGO_START"), b=SRC.indexOf("// EVGO_END");
ok("the block is marked", a>0&&b>a);
const BLK=SRC.slice(a,b);
const els={}, writes=[], EV={};
const ctx={ mom:true, dad:false, document:{getElementById:id=>els[id]||null},
  db:{ref:p=>({set:v=>writes.push(["set",p,v]),remove:()=>writes.push(["remove",p])})}, ROSTER:["ka","kb"] };
ctx.momHere=()=>ctx.mom; ctx._kioskD=()=>ctx.dad; ctx._dryRun=()=>false; ctx.renderAll=()=>{};
ctx.cap=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
ctx.esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
ctx.calEvents=()=>EV;
// the real filter's rule: "all" / "mom" = every event; a kid = family + theirs
ctx.calEventsOn=(iso,who)=>Object.keys(EV).map(id=>Object.assign({id:id},EV[id])).filter(e=>e.date===iso&&!e.pending&&(who==="all"||who==="mom"||!e.who||e.who==="family"||e.who===who));
ctx.evTravel=v=>{ const n=Math.round(+v); return (n>=1&&n<=600)?n:0; };
const cut=n=>{ const i=SRC.indexOf("function "+n+"("); return SRC.slice(i,SRC.indexOf("\n",i)); };
vm.createContext(ctx);
vm.runInContext(cut("evMin")+"\n"+cut("evLeave")+"\n"+SRC.slice(SRC.indexOf("function fromMin("),SRC.indexOf("\n}",SRC.indexOf("function fromMin("))+2)+"\n"+BLK,ctx);

// 1
EV.e1={date:"2026-12-16",time:"1:30 PM",travel:30,who:"family",title:"Show",go:{all:"Shoes on\nWater bottle"}};
ok("off unless ticked: no list for Mom or Dad", ctx.evGoList(EV.e1,"mom").length===0&&ctx.evGoList(EV.e1,"dad").length===0&&ctx.evGoHTML("2026-12-16","dad")==="");
EV.e1.go.adults="dad"; EV.e1.go.extra={dad:"Tickets, phone charger"};
ok("Dad ticked → shared + his extras", JSON.stringify(ctx.evGoList(EV.e1,"dad"))===JSON.stringify(["Shoes on","Water bottle","Tickets","phone charger"]));
ok("…Mom still none", ctx.evGoList(EV.e1,"mom").length===0);
ok("unknown names in adults are ignored", ctx.evGoAdults({go:{adults:"dad,grandma,ka"}}).join()==="dad");
EV.e2={date:"2026-12-16",time:"",who:"kb",title:"Lesson",go:{all:"Bag",adults:"mom"}};
ok("a one-kid event can still include Mom", ctx.evGoList(EV.e2,"mom").length===1&&ctx.evGoList(EV.e2,"ka").length===0);

// 2
const h=ctx.evGoHTML("2026-12-16","dad");
ok("Dad's card draws with leave-by and his count", /Before we leave/.test(h)&&/leave by 1:00 PM/.test(h)&&/<b>0\/4<\/b>/.test(h)&&!/Lesson/.test(h), h);
ok("Mom's card shows only the event she's on", /Lesson/.test(ctx.evGoHTML("2026-12-16","mom"))&&!/Show/.test(ctx.evGoHTML("2026-12-16","mom")));
const k=ctx.evGoKey("Tickets");
ctx.evGoTick("e1","dad",k);
ok("Dad's tick: one targeted set at goDone/dad", writes.length===1&&writes[0][1]==="calendar/events/e1/goDone/dad/"+k&&writes[0][2]===true, writes);
ok("a name that's no one writes nothing", (()=>{ const n=writes.length; ctx.evGoTick("e1","grandma",k); ctx.evGoTick("e1","mom",k); return writes.length===n; })());

// 3
const s=ctx.evGoSum(EV.e1);
ok("the row's line: kids first, then Dad", /Ka 0\/2 · Kb 0\/2 · Dad 1\/4/.test(s), s);

// 4
let f=ctx.evGoFormRow({go:{all:"A"}});
ok("form: Mom and Dad rows, unticked by default", /id="cal-ev-go-in-mom">/.test(f)&&/id="cal-ev-go-in-dad">/.test(f)&&/id="cal-ev-go-x-dad"/.test(f));
ok("…the kids' rows stay ticked by default", /id="cal-ev-go-in-ka" checked/.test(f));
f=ctx.evGoFormRow({go:{all:"A",adults:"dad",extra:{dad:"Tickets"}}});
ok("…ticked and opened when saved so", /id="cal-ev-go-in-dad" checked/.test(f)&&/<details class="ev-go-kids" open>/.test(f)&&/value="Tickets"/.test(f));
els["cal-ev-go"]={value:"Shoes"}; els["cal-ev-go-in-ka"]={checked:true}; els["cal-ev-go-in-kb"]={checked:true};
els["cal-ev-go-in-mom"]={checked:false}; els["cal-ev-go-in-dad"]={checked:true}; els["cal-ev-go-x-dad"]={value:"Tickets, keys"}; els["cal-ev-go-x-mom"]={value:""};
let e={title:"T"}; ctx.evGoEntry(e,null);
ok("save: go.adults names only who's ticked; their extras kept", e.go.adults==="dad"&&e.go.extra.dad==="Tickets\nkeys"&&!("mom" in e.go.extra)&&!("who" in e.go), e.go);
els["cal-ev-go-in-dad"]={checked:false}; els["cal-ev-go-x-dad"]={value:""}; e={title:"T"}; ctx.evGoEntry(e,null);
ok("nobody grown-up ticked → no adults key", !("adults" in e.go));

// 5
ok("Dad's Day: his card just above his 🏡 My day", /evGoHTML\(iso,"dad"\)[^\n]*\n[^\n]*momDayStripHTML\(iso,dn,"dad"\)/.test(SRC));
ok("Mom's Day: her card just above her 🏡 My day", /evGoHTML\(iso,"mom"\)[^\n]*\n[^\n]*momDayStripHTML\(iso,today\)/.test(SRC));
const C=require("./test_fixtures/control_chain.js"), OUT=require("./test_fixtures/event_go_adults_out.js");
ok("in the control chain, ahead of event_go_out", C.files().indexOf("event_go_adults_out.js")>=0&&C.files().indexOf("event_go_adults_out.js")<C.files().indexOf("event_go_out.js"));
const S0=OUT.out(require("./test_fixtures/event_bags_out.js").out(require("./test_fixtures/event_night_out.js").out(require("./test_fixtures/bag_edit_out.js").out(SRC))));   // the newer 🎒 bags change comes out first
ok("taken out: no trace of the grown-ups left; the kids' list stays", S0.indexOf("EVGO_ADULTS")<0&&S0.indexOf('evGoHTML(iso,"mom")')<0&&S0.indexOf('evGoHTML(iso,"dad")')<0&&S0.indexOf("// EVGO_START")>0);

console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

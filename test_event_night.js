/*
 * 🌙 EVNIGHT — a night-before list (his ask 2026-12-17: "a nightly, when you get home, prep for the next day … kind of checklist").
 * What is proved here (EVGO + EVBAG + EVNIGHT sliced out of the index.html beside this file and run alone):
 *   1. A list saved with "🌙 The night before" shows the DAY BEFORE a matching event, on its owner's day — not on the event's day.
 *   2. It never joins the morning's Before leaving card or its count; a bag without it never shows the night before.
 *   3. A tap: one targeted write under TOMORROW's event goDone; all ticked → "All set for tomorrow"; the next night starts fresh.
 *   4. A kid's night list only when that kid is going; the next date is right across a month and a year.
 *   5. The sheet: "When to check it" saves night:true only when picked; the list and the event form mark night lists with 🌙.
 *   6. The control chain can take it out, leaving the bags as they were.
 * run: node test_event_night.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const SRC=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } }

const a=SRC.indexOf("// EVGO_START"), b=SRC.indexOf("// BAGEDIT_END");   // 🎒 BAGEDIT (2026-12-28): the bags' own things live in the next block
ok("the blocks are marked, EVNIGHT right after EVBAG", a>0&&b>a&&SRC.indexOf("// EVNIGHT_START")===SRC.indexOf("// EVBAG_END")+"// EVBAG_END\n".length);
const BLK=SRC.slice(a,b);
const els={}, writes=[], EV={};
const ctx={ mom:true, dad:false, document:{getElementById:id=>els[id]||null,querySelector:()=>null,createElement:()=>({style:{},querySelector:()=>({}),remove(){}}),body:{appendChild(){}}},
  db:{ref:p=>({set:v=>writes.push(["set",p,v]),remove:()=>writes.push(["remove",p])})}, ROSTER:["lincoln","ellis","lucy"],
  calendarData:{events:EV,bags:{}} };
ctx.momHere=()=>ctx.mom; ctx._kioskD=()=>ctx.dad; ctx._dryRun=()=>false; ctx.renderAll=()=>{}; ctx.alert=()=>{}; ctx.keepScroll=(s,f)=>f();
ctx.cap=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
ctx.esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
ctx.calEvents=()=>EV;
ctx.evTravel=v=>{ const n=Math.round(+v); return (n>=1&&n<=600)?n:0; };
ctx.calEventsOn=(iso,who)=>Object.keys(EV).map(id=>Object.assign({id:id},EV[id])).filter(e=>e.date===iso&&(who==="all"||!e.who||e.who==="family"||e.who===who));
const cut=n=>{ const i=SRC.indexOf("function "+n+"("); return SRC.slice(i,SRC.indexOf("\n",i)); };
vm.createContext(ctx);
vm.runInContext(cut("evMin")+"\n"+cut("evLeave")+"\n"+SRC.slice(SRC.indexOf("function fromMin("),SRC.indexOf("\n}",SRC.indexOf("function fromMin("))+2)+"\n"+BLK+"\nthis._setEd=v=>{_evBagEd=v;};",ctx);
const BAGS=ctx.calendarData.bags;

BAGS.n_mom={name:"Polar night prep",who:"mom",for:"Polar",night:true,items:"Lay out costumes\nCharge phones"};
BAGS.n_lin={name:"Lincoln tonight",who:"lincoln",for:"Polar",night:true,items:"Pack snack"};
BAGS.b_mom={name:"Train pocketbook",who:"mom",for:"Polar",items:"Mints"};
EV.p18={title:"Polar shift",date:"2026-12-18",time:"1:30 PM",who:"family"};

// 1
let h=ctx.evGoHTML("2026-12-17","mom");
ok("the evening before: Mom's 🌙 card with her night list", /🌙 Tonight, for tomorrow/.test(h)&&/Polar shift · 1:30 PM/.test(h)&&/Lay out costumes/.test(h)&&/<b>0\/2<\/b>/.test(h), h);
ok("…and not the pocketbook (that's for leaving)", !/Mints/.test(h));
h=ctx.evGoHTML("2026-12-18","mom");
ok("on the event's own day: no night card, the bag on Before leaving", !/Tonight/.test(h)&&/Mints/.test(h)&&!/Lay out costumes/.test(h), h);

// 2
ok("the night list never counts toward the morning", JSON.stringify(ctx.evGoCount(EV.p18,"mom"))==='{"n":1,"d":0}');
ok("the row line counts only the morning", /Mom 0\/1/.test(ctx.evGoSum(EV.p18))&&!/Lincoln/.test(ctx.evGoSum(EV.p18)), ctx.evGoSum(EV.p18));

// 3
const L=ctx.evBagLists(EV.p18,"mom",true)[0];
ctx.evGoTick("p18","mom",L.items[0].key);
ok("a night tap: one targeted set under tomorrow's event", writes.length===1&&writes[0][1]==="calendar/events/p18/goDone/mom/"+L.items[0].key);
ctx.evGoTick("p18","mom",L.items[1].key);
ok("all ticked → All set for tomorrow", /All set for tomorrow/.test(ctx.evGoHTML("2026-12-17","mom")));
ok("…the morning's card is still 0/1", /<b>0\/1<\/b>/.test(ctx.evGoHTML("2026-12-18","mom")));
EV.p19={title:"Polar shift",date:"2026-12-19",time:"1:30 PM",who:"family"};
ok("the next night (for the 19th) starts fresh", /<b>0\/2<\/b>/.test(ctx.evGoHTML("2026-12-18","mom")));

// 4
ok("Lincoln's night list the evening before", /Pack snack/.test(ctx.evGoHTML("2026-12-17","lincoln")));
EV.p18.go={who:"ellis"};
ok("…not when the who's-going list leaves him home", !/Pack snack/.test(ctx.evGoHTML("2026-12-17","lincoln")));
ok("next date across a month and a year", ctx.evNightNext("2026-11-30")==="2026-12-01"&&ctx.evNightNext("2026-12-31")==="2027-01-01"&&ctx.evNightNext("x")===null);

// 5
ctx._setEd({id:null}); els["evbag-name"]={value:"Ellis tonight"}; els["evbag-who"]={value:"ellis"}; els["evbag-for"]={value:"Polar"}; els["evbag-items"]={value:"Shoes by the door"}; els["evbag-night"]={value:"1"};
writes.length=0; ctx.evBagSave();
ok("save with The night before → night:true, one targeted set", writes.length===1&&/^calendar\/bags\//.test(writes[0][1])&&writes[0][2].night===true, writes);
ctx._setEd({id:null}); els["evbag-name"]={value:"Ellis's bag"}; els["evbag-night"]={value:""}; writes.length=0; ctx.evBagSave();
ok("…Before leaving → no night key", writes.length===1&&!("night" in writes[0][2]));
ctx._setEd({id:"n_mom"}); const ed=ctx.evBagSheetHTML();
ok("the edit form shows When, night picked for a night list", /id="evbag-night"/.test(ed)&&/<option value="1" selected>🌙 The night before/.test(ed));
ctx._setEd(null); const ls=ctx.evBagSheetHTML();
ok("the sheet's list marks night lists with 🌙", /🌙 <span style="flex:1"><b>Polar night prep/.test(ls)&&/the night before “polar”/i.test(ls));
ok("the event form names a night list with 🌙", /🌙 Polar night prep/.test(ctx.evBagFormRow(EV.p18)));

// 6
const C=require("./test_fixtures/control_chain.js"), OUT=require("./test_fixtures/event_night_out.js");
ok("in the control chain, ahead of event_bags_out", C.files().indexOf("event_night_out.js")>=0&&C.files().indexOf("event_night_out.js")<C.files().indexOf("event_bags_out.js"));
const S0=OUT.out(require("./test_fixtures/bag_edit_out.js").out(require("./test_fixtures/coop_more_out.js").out(SRC)));   // the newer 🎒 BAGEDIT comes out first
ok("taken out: no trace of the night lists; the bags stay", S0.indexOf("EVNIGHT")<0&&S0.indexOf("evNight")<0&&S0.indexOf("// EVBAG_START")>0&&S0.indexOf("evbag-night")<0);

console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

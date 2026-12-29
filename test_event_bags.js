/*
 * 🎒 EVBAG — saved bags on the 🚪 Before leaving card (his ask 2026-12-17: a train pocketbook, a bag, and each older kid's bag,
 * "stocked and ready" every day of the volunteer season). What is proved here (EVGO + EVBAG sliced out of the index.html beside
 * this file and run alone):
 *   1. A bag joins an event by a word in the event's name (any case, commas for more than one); no word → never.
 *   2. Whose: a kid's bag only when that kid is going; Mom's / Dad's whenever the event matches — even with no Before leaving list.
 *   3. The card: a 🎒 section per bag with a box per item; the count and "Ready to go" include the bag's boxes.
 *   4. A tap on a bag item: one targeted write at calendar/events/<id>/goDone/<who>/<key>; another day's event starts unticked.
 *   5. The row line names bag owners in roster order; the form shows the matching bags; nothing at all when no bags are saved.
 *   6. The sheet: save is one targeted set at calendar/bags/<id>, delete one remove; dry-run writes nothing; not for a kid's device.
 *   7. Wiring: the regen calendar refresh keeps the bags; the control chain can take the feature out.
 * run: node test_event_bags.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const SRC=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } }

const a=SRC.indexOf("// EVGO_START"), b=SRC.indexOf("// BAGEDIT_END");   // 🎒 BAGEDIT (2026-12-28): the bags' own things live in the next block
ok("the blocks are marked, EVBAG right after EVGO", a>0&&b>a&&SRC.indexOf("// EVBAG_START")===SRC.indexOf("// EVGO_END")+"// EVGO_END\n".length);
const BLK=SRC.slice(a,b);
const els={}, writes=[], EV={};
let dry=false;
const ctx={ mom:true, dad:false, alerts:[], document:{getElementById:id=>els[id]||null,querySelector:()=>null,createElement:()=>({style:{},querySelector:()=>({}),remove(){}}),body:{appendChild(){}}},
  db:{ref:p=>({set:v=>writes.push(["set",p,v]),remove:()=>writes.push(["remove",p])})}, ROSTER:["lincoln","ellis","lucy"],
  calendarData:{events:EV,bags:{}} };
ctx.momHere=()=>ctx.mom; ctx._kioskD=()=>ctx.dad; ctx._dryRun=()=>dry; ctx.renderAll=()=>{}; ctx.alert=m=>ctx.alerts.push(m); ctx.confirm=()=>true;
ctx.keepScroll=(s,f)=>f();
ctx.cap=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
ctx.esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
ctx.calEvents=()=>EV;
ctx.evTravel=v=>{ const n=Math.round(+v); return (n>=1&&n<=600)?n:0; };
ctx.calEventsOn=(iso,who)=>Object.keys(EV).map(id=>Object.assign({id:id},EV[id])).filter(e=>e.date===iso&&(who==="all"||!e.who||e.who==="family"||e.who===who));
const cut=n=>{ const i=SRC.indexOf("function "+n+"("); return SRC.slice(i,SRC.indexOf("\n",i)); };
vm.createContext(ctx);
vm.runInContext(cut("evMin")+"\n"+cut("evLeave")+"\n"+SRC.slice(SRC.indexOf("function fromMin("),SRC.indexOf("\n}",SRC.indexOf("function fromMin("))+2)+"\n"+BLK+"\nthis._ed=()=>_evBagEd; this._setEd=v=>{_evBagEd=v;};",ctx);
const BAGS=ctx.calendarData.bags;

// 1
const P={title:"Polar Express shift",date:"2026-12-18",time:"1:30 PM",who:"family"};
ok("a word in the name matches, any case", ctx.evBagMatch({for:"polar"},P)&&ctx.evBagMatch({for:"Train, POLAR"},P));
ok("…a word not there, or no word, never", !ctx.evBagMatch({for:"Co-op"},P)&&!ctx.evBagMatch({},P)&&!ctx.evBagMatch({for:" , "},P));

// 2
BAGS.bag_mom1={name:"Train pocketbook",who:"mom",for:"Polar",items:"Band-Aids\nHair ties\nMints\nmints"};
BAGS.bag_lin={name:"Lincoln's bag",who:"lincoln",for:"Polar",items:"Water bottle, Snack"};
BAGS.bag_lucy={name:"Lucy's bag",who:"lucy",for:"Polar",items:"Coloring book"};
BAGS.bag_co={name:"Co-op bag",who:"ellis",for:"Co-op",items:"Lunch"};
EV.p1=Object.assign({},P);
ok("Mom's bag on a matching event with no Before leaving list; a repeated item once", ctx.evBagLists(EV.p1,"mom").length===1&&ctx.evBagLists(EV.p1,"mom")[0].items.map(i=>i.t).join()==="Band-Aids,Hair ties,Mints");
ok("a family event with no who's-going list: each kid with a bag", ctx.evBagWho(EV.p1).join()==="lincoln,lucy,mom", ctx.evBagWho(EV.p1));
EV.p1.go={all:"Shoes on",who:"lincoln,ellis"};
ok("who's going names Lincoln and Ellis → Lucy's bag stays home", ctx.evBagLists(EV.p1,"lucy").length===0&&ctx.evBagLists(EV.p1,"lincoln").length===1);
ok("an event for one kid: another kid's bag never", ctx.evBagLists({title:"Polar",who:"ellis"},"lincoln").length===0);
ok("Ellis's co-op bag not on a Polar day", ctx.evBagLists(EV.p1,"ellis").length===0);
ok("Dad has no bag → nothing", ctx.evBagLists(EV.p1,"dad").length===0&&ctx.evGoHTML("2026-12-18","dad")==="");

// 3
let h=ctx.evGoHTML("2026-12-18","mom");
ok("Mom's card draws from her bag alone", /Before we leave/.test(h)&&/🎒 <span>Train pocketbook<\/span><b>0\/3<\/b>/.test(h)&&/<b>0\/3<\/b><\/div>/.test(h), h);
h=ctx.evGoHTML("2026-12-18","lincoln");
ok("Lincoln: the event's line + his bag's two, counted together", /<b>0\/3<\/b>/.test(h)&&/Shoes on/.test(h)&&/Water bottle/.test(h)&&/Snack/.test(h), h);

// 4
const L=ctx.evBagLists(EV.p1,"lincoln")[0];
L.items.forEach(it=>ctx.evGoTick("p1","lincoln",it.key));
ok("a bag tap is one targeted set under the event's goDone", writes.length===2&&writes.every(w=>w[0]==="set"&&w[1].indexOf("calendar/events/p1/goDone/lincoln/")===0&&w[2]===true), writes);
h=ctx.evGoHTML("2026-12-18","lincoln");
ok("…the bag shows stocked; not ready until the event's own line too", /✅ stocked/.test(h)&&/<b>2\/3<\/b>/.test(h)&&!/Ready to go/.test(h), h);
ctx.evGoTick("p1","lincoln",ctx.evGoKey("Shoes on"));
ok("…then Ready to go", /Ready to go/.test(ctx.evGoHTML("2026-12-18","lincoln")));
ctx.evGoTick("p1","lincoln",L.items[0].key);
ok("a second tap takes the tick off with one remove", writes[writes.length-1][0]==="remove"&&writes[writes.length-1][1]==="calendar/events/p1/goDone/lincoln/"+L.items[0].key);
const n=writes.length; ctx.evGoTick("p1","lincoln",ctx.evGoKey("bag|bag_mom1|Mints")); ctx.evGoTick("p1","lucy",ctx.evGoKey("bag|bag_lucy|Coloring book"));
ok("someone else's bag item, or a bag that stayed home, writes nothing", writes.length===n);
EV.p2=Object.assign({},P,{date:"2026-12-19"});
ok("the next day's event starts with fresh boxes", /<b>0\/3<\/b>/.test(ctx.evGoHTML("2026-12-19","mom")));

// 5
ok("the row line: bag owners in roster order, Mom after the kids", /🚪 Lincoln 2\/3 · Ellis 0\/1 · Mom 0\/3/.test(ctx.evGoSum(EV.p1)), ctx.evGoSum(EV.p1));
let f=ctx.evGoFormRow(EV.p1);
ok("the form names the bags this event brings in, and opens the sheet", /🎒 Bags/.test(f)&&/Lincoln&#39;s bag|Lincoln's bag/.test(f)&&/Train pocketbook/.test(f)&&/evBagOpen\(\)/.test(f)&&!/Co-op bag/.test(f), f);
ctx.mom=false; ok("no form row off Mom's lens and Dad's link", ctx.evBagFormRow(EV.p1)===""); ctx.mom=true;
const saveB=JSON.stringify(BAGS); Object.keys(BAGS).forEach(k=>delete BAGS[k]);
ok("no bags saved → the card and row are as before", ctx.evGoHTML("2026-12-18","mom")===""&&ctx.evGoSum({title:"Polar",go:null})==="");
Object.assign(BAGS,JSON.parse(saveB));

// 6
ctx._setEd({id:null}); els["evbag-name"]={value:"  Dad's bag "}; els["evbag-who"]={value:"dad"}; els["evbag-for"]={value:"Polar, train"}; els["evbag-items"]={value:"Phone charger\nTickets, Keys"};
writes.length=0; ctx.evBagSave();
ok("save: one targeted set at calendar/bags/<new id>", writes.length===1&&/^calendar\/bags\/bag_[a-z0-9]+$/.test(writes[0][1])&&writes[0][2].name==="Dad's bag"&&writes[0][2].who==="dad"&&writes[0][2].for==="polar, train"&&writes[0][2].items==="Phone charger\nTickets\nKeys", writes);
ok("…and Dad sees it on the Polar day", /Phone charger/.test(ctx.evGoHTML("2026-12-18","dad")));
ctx._setEd({id:null}); els["evbag-name"]={value:""}; writes.length=0; ctx.evBagSave();
ok("no name → asked, nothing written", writes.length===0&&ctx.alerts.length===1);
ctx._setEd({id:"bag_lucy"}); els["evbag-name"]={value:"Lucy's bag"}; els["evbag-who"]={value:"grandma"}; ctx.evBagSave();
ok("an owner who's no one → nothing written", writes.length===0);
dry=true; ctx._setEd({id:"bag_lucy"}); els["evbag-who"]={value:"lucy"}; ctx.evBagSave(); dry=false;
ok("dry-run: nothing written", writes.length===0);
ctx.evBagDelete("bag_co");
ok("delete: one targeted remove", writes.length===1&&writes[0][0]==="remove"&&writes[0][1]==="calendar/bags/bag_co"&&!BAGS.bag_co);
ctx.mom=false; writes.length=0; ctx.evBagDelete("bag_lucy"); ctx._setEd({id:"bag_lucy"}); ctx.evBagSave(); ctx.mom=true;
ok("a kid's device can't save or delete", writes.length===0&&!!BAGS.bag_lucy);
const sh=(ctx._setEd(null),ctx.evBagSheetHTML());
ok("the sheet lists each bag with its owner and word", /Train pocketbook<\/b> · Mom/.test(sh)&&/before “polar”/i.test(sh)&&/\+ New bag/.test(sh), sh.slice(0,400));
ok("a bag sheet redraw keeps its scroll place", /function evBagDraw\(\)[\s\S]*?keepScroll\("#evbag-sheet \.dlg-box"/.test(BLK));

// 7
ok("the regen calendar refresh keeps the bags", /coopMomDays:cv\.coopMomDays\|\|\{\},bags:cv\.bags\|\|\{\}\}/.test(SRC));
const C=require("./test_fixtures/control_chain.js"), OUT=require("./test_fixtures/event_bags_out.js");
ok("in the control chain", C.files().indexOf("event_bags_out.js")>=0);
const S0=OUT.out(require("./test_fixtures/event_night_out.js").out(require("./test_fixtures/bag_edit_out.js").out(SRC)));   // the newer 🌙 night lists come out first
ok("taken out: no trace of the bags left; the Before leaving list stays", S0.indexOf("EVBAG")<0&&S0.indexOf("evBag")<0&&S0.indexOf("// EVGO_START")>0);

console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

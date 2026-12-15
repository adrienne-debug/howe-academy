/*
 * 📋 EVDET — an event can carry DETAILS (his ask 2026-12-15: "there is a lot of info, is there a way to make it look clean and
 * not crammed … a special type event for things that need to show more info … used in other circumstances, not just" one show).
 * What is proved here (the block is sliced out of the index.html beside this file and run alone):
 *   1. evDetLines keeps one fact a line: trims, drops blank lines, at most 12 lines of 80 characters.
 *   2. evDet draws "Label: value" as a bold label + its value, a plain line full width, and escapes everything typed.
 *   3. No details → "" (every existing event draws exactly as before).
 *   4. The box is Mom's lens only; saved from another lens, what the event had stays; empty → no details key written.
 *   5. The day rows and Dad's schedule draw it; the form and the one save call it; chips and the week strip do not.
 *   6. Travel time: "Be there" + "Leave by" open the list only with a readable clock time; saved 1–600 minutes, Mom's lens only.
 * No kid or family names.   run: node test_event_details.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const SRC=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } }

const a=SRC.indexOf("// EVDET_START"), b=SRC.indexOf("// EVDET_END");
ok("the block is marked", a>0&&b>a);
const BLK=SRC.slice(a,b);
const els={};
const ctx={ mom:true, document:{getElementById:id=>els[id]||null} };
ctx.momHere=()=>ctx.mom;
ctx.esc=s=>String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const cut=(n)=>{ const i=SRC.indexOf("function "+n+"("); return SRC.slice(i,SRC.indexOf("\n",i)); };
vm.createContext(ctx); vm.runInContext(cut("evMin")+"\n"+SRC.slice(SRC.indexOf("function fromMin("),SRC.indexOf("\n}",SRC.indexOf("function fromMin("))+2)+"\n"+BLK,ctx);

// 1
ok("lines: trimmed, blanks dropped", JSON.stringify(ctx.evDetLines("  Group: A \r\n\n\n Bring: a coat\n"))===JSON.stringify(["Group: A","Bring: a coat"]));
ok("lines: at most 12", ctx.evDetLines(Array.from({length:30},(_,i)=>"L"+i).join("\n")).length===12);
ok("lines: at most 80 characters each", ctx.evDetLines("x".repeat(300))[0].length===80);
ok("lines: nothing typed → none", ctx.evDetLines("").length===0&&ctx.evDetLines(null).length===0&&ctx.evDetLines(undefined).length===0);

// 2
const h=ctx.evDet({details:"Group: A\nRides: 3\nLeave home: 3:00 PM\nBring a coat"});
ok("a label is bold with its value beside it", h.indexOf("<b>Group</b>")>0&&/<b>Group<\/b><i[^>]*>A<\/i>/.test(h), h);
ok("a value keeps its own colons (a clock time)", /<b>Leave home<\/b><i[^>]*>3:00 PM<\/i>/.test(h), h);
ok("a line with no label runs full width", h.indexOf("<span>Bring a coat</span>")>0, h);
ok("one list, in the order typed", (h.match(/class="ev-det"/g)||[]).length===1&&h.indexOf("Group")<h.indexOf("Rides")&&h.indexOf("Rides")<h.indexOf("Leave home"));
const x=ctx.evDet({details:'Who: <img src=x onerror=1>\n<script>"hi"</script>'});
ok("what was typed is escaped", x.indexOf("<img")<0&&x.indexOf("<script")<0&&x.indexOf("&lt;img")>0, x);

// 3
ok("no details → nothing drawn", ctx.evDet({title:"T"})===""&&ctx.evDet({details:""})===""&&ctx.evDet({details:" \n "})===""&&ctx.evDet(null)==="");

// 4
ok("the box is drawn in Mom's lens, filled from the event", /id="cal-ev-details"/.test(ctx.evDetFormRow({details:"Group: A"}))&&ctx.evDetFormRow({details:"Group: A"}).indexOf(">Group: A</textarea>")>0);
ctx.mom=false;
ok("not Mom's lens → no box", ctx.evDetFormRow({details:"Group: A"})==="");
let e={title:"T"}; ctx.evDetEntry(e,{details:"Group: A"});
ok("saved from another lens → what the event had stays", e.details==="Group: A");
e={title:"T"}; ctx.evDetEntry(e,null);
ok("…and a new event gets no details key", !("details" in e));
ctx.mom=true; els["cal-ev-details"]={value:" Group: B \n\n Rides: 2 "};
e={title:"T"}; ctx.evDetEntry(e,{details:"Group: A"});
ok("Mom's lens → the box's lines are saved, tidied", e.details==="Group: B\nRides: 2", e.details);
els["cal-ev-details"]={value:"  \n "}; e={title:"T"}; ctx.evDetEntry(e,{details:"Group: A"});
ok("Mom empties the box → no details key written", !("details" in e));

// 5
const fn=n=>{ const i=SRC.indexOf("function "+n+"("); return SRC.slice(i,SRC.indexOf("\nfunction ",i+10)); };
ok("the day rows draw it", /evDet\(x\.e\)/.test(fn("evRows")));
ok("Dad's schedule draws it", /evDet\(e\)/.test(fn("dadSchedHTML")));
ok("the week strip and the chips stay the short title", !/evDet\(/.test(fn("evWk"))&&!/evDet\(/.test(fn("_evChip")));
ok("the form offers the box", /evDetFormRow\(ex\)/.test(fn("calRenderEventForm")));
const sv=fn("calSaveEvent");
ok("the one save reads it, before its one targeted set", /evDetEntry\(entry,_evWas\)/.test(sv)&&sv.indexOf("evDetEntry(")<sv.indexOf('db.ref("calendar/events/"+id).set(entry)'));
ok("the block itself writes nothing", !/db\.|\.set\(|\.update\(|\.remove\(/.test(BLK));
ok("no named show, family or kid in the block's code", !/polar|santa|lincoln|ellis|\blucy\b|julian/i.test(BLK.replace(/^\/\/.*$/gm,"")));

// 6
const t=ctx.evDet({time:"3:45 PM",travel:45,details:"Group: A"});
ok("travel: Be there + Leave by open the list", /<b>Be there<\/b><i[^>]*>3:45 PM<\/i><b>Leave by<\/b><i[^>]*>3:00 PM \(45 min to get there\)<\/i><b>Group<\/b>/.test(t), t);
ok("travel alone (no lines) still draws", /Leave by/.test(ctx.evDet({time:"1:30 PM",travel:30}))&&/1:00 PM/.test(ctx.evDet({time:"1:30 PM",travel:30})));
ok("no readable time → no leave line", ctx.evDet({time:"",travel:30})===""&&ctx.evDet({time:"afternoon",travel:30})===""&&ctx.evLeave({time:"14:30",travel:30})===null);
ok("a leave time before midnight of that day only", ctx.evLeave({time:"12:20 AM",travel:30})===null);
ok("travel: only 1–600 whole minutes count", ctx.evTravel(0)===0&&ctx.evTravel(-5)===0&&ctx.evTravel(601)===0&&ctx.evTravel("abc")===0&&ctx.evTravel("45")===45&&ctx.evTravel(600)===600);
ok("no travel → the list is as typed", !/Leave by|Be there/.test(ctx.evDet({time:"3:45 PM",details:"Group: A"})));
els["cal-ev-details"]={value:""}; els["cal-ev-travel"]={value:"40"}; e={title:"T"}; ctx.evDetEntry(e,null);
ok("Mom's lens → travel saved as a number", e.travel===40&&!("details" in e), e);
els["cal-ev-travel"]={value:""}; e={title:"T"}; ctx.evDetEntry(e,{travel:40});
ok("Mom empties it → no travel key", !("travel" in e));
ctx.mom=false; e={title:"T"}; ctx.evDetEntry(e,{travel:40,details:"Group: A"});
ok("saved from another lens → travel stays", e.travel===40&&e.details==="Group: A");
ok("the form has the travel box (Mom's lens)", (ctx.mom=true, /id="cal-ev-travel"/.test(ctx.evDetFormRow({travel:40}))&&/value="40"/.test(ctx.evDetFormRow({travel:40}))));

console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);

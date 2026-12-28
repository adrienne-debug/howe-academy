/*
 * 🚪 EVGO — a get-out-the-door list on an event (his ask 2026-12-15: "a get out of the house individual checklist for kids when
 * there's an event … a little checklist of things that have to be done for that particular thing").
 * What is proved here (the block is sliced out of the index.html beside this file and run alone):
 *   1. A kid's list = the shared lines + their own extras, tidied, deduped, at most 12; only kids the event is for and who go.
 *   2. The kid's card draws boxes, the count, "leave by" from travel time, and "Ready to go!" when every box is ticked.
 *   3. A tick is ONE targeted write at calendar/events/<id>/goDone/<kid>/<key>; untick removes it; ?dryrun writes nothing.
 *   4. The form reads into the record; another lens keeps what the event had; ticks always survive a save.
 *   5. Wiring: the kid's day, Kids' Corner, the agendas' and Dad's rows, the form and the one save call it.
 *   6. No list → nothing drawn. No kid or family names in the code.
 * run: node test_event_go_list.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const SRC=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } }

const a=SRC.indexOf("// EVGO_START"), b=SRC.indexOf("// EVGO_END");
ok("the block is marked", a>0&&b>a);
const BLK=SRC.slice(a,b);
const els={}, writes=[];
const EV={};
const ctx={ mom:true, dad:false, dry:false, renders:0, ROSTER:["ka","kb","kc"],
  document:{getElementById:id=>els[id]||null},
  db:{ref:p=>({set:v=>writes.push(["set",p,v]),remove:()=>writes.push(["remove",p])})} };
ctx.momHere=()=>ctx.mom; ctx._kioskD=()=>ctx.dad; ctx._dryRun=()=>ctx.dry; ctx.renderAll=()=>{ctx.renders++;};
ctx.cap=s=>String(s).toUpperCase();
ctx.esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
ctx.calEvents=()=>EV;
ctx.calEventsOn=(iso,who)=>Object.keys(EV).map(id=>Object.assign({id:id},EV[id])).filter(e=>e.date===iso&&!e.pending&&(!e.who||e.who==="family"||e.who===who));
ctx.evTravel=v=>{ const n=Math.round(+v); return (n>=1&&n<=600)?n:0; };
const cut=n=>{ const i=SRC.indexOf("function "+n+"("); return SRC.slice(i,SRC.indexOf("\n",i)); };
vm.createContext(ctx);
vm.runInContext(cut("evMin")+"\n"+cut("evLeave")+"\n"+SRC.slice(SRC.indexOf("function fromMin("),SRC.indexOf("\n}",SRC.indexOf("function fromMin("))+2)+"\n"+BLK,ctx);

// 1
ok("lines: new lines or commas, trimmed, blanks dropped", JSON.stringify(ctx.evGoLines(" Shoes on \n\n Coat, hat ,"))===JSON.stringify(["Shoes on","Coat","hat"]));
ok("lines: at most 12 of 60 characters", ctx.evGoLines(Array.from({length:30},(_,i)=>"L"+i).join("\n")).length===12&&ctx.evGoLines("x".repeat(99))[0].length===60);
const fam={date:"2026-12-16",time:"3:45 PM",travel:45,who:"family",title:"Show",go:{all:"Shoes on\nWater bottle",who:"ka,kb",extra:{ka:"Costume, shoes on"}}};
ok("a kid's list = shared + their extras, no repeats (case aside)", JSON.stringify(ctx.evGoList(fam,"ka"))===JSON.stringify(["Shoes on","Water bottle","Costume"]), ctx.evGoList(fam,"ka"));
ok("another kid going gets the shared lines", JSON.stringify(ctx.evGoList(fam,"kb"))===JSON.stringify(["Shoes on","Water bottle"]));
ok("a kid not going gets none", ctx.evGoList(fam,"kc").length===0);
ok("no 'who' → every kid the event is for", ctx.evGoList({who:"family",go:{all:"A"}},"kc").length===1);
ok("a one-kid event → only that kid", ctx.evGoList({who:"kb",go:{all:"A"}},"kb").length===1&&ctx.evGoList({who:"kb",go:{all:"A"}},"ka").length===0);
ok("nobody ticked going → none", ctx.evGoKids({who:"family",go:{all:"A",who:""}}).length===0);
ok("no list → none", ctx.evGoList({who:"family"},"ka").length===0&&ctx.evGoList(null,"ka").length===0);

// 2
EV.e1=JSON.parse(JSON.stringify(fam));
let h=ctx.evGoHTML("2026-12-16","ka");
ok("the kid's card: header, leave-by time, count", /Before we leave/.test(h)&&/leave by 3:00 PM/.test(h)&&/<b>0\/3<\/b>/.test(h), h);
ok("one box a line, each a tap", (h.match(/class="ev-go-it/g)||[]).length===3&&/onclick="evGoTick\('e1','ka','g[0-9a-z]+'\)"/.test(h));
ok("another day or a kid not going → nothing", ctx.evGoHTML("2026-12-17","ka")===""&&ctx.evGoHTML("2026-12-16","kc")==="");
ok("what was typed is escaped", (()=>{ EV.e9={date:"2026-12-20",who:"family",title:"<b>x",go:{all:"<img src=x onerror=1>"}}; const x=ctx.evGoHTML("2026-12-20","ka"); delete EV.e9; return x.indexOf("<img")<0&&x.indexOf("&lt;img")>0&&x.indexOf("<b>x")<0; })());
ok("a waiting (pending) event shows no card", (()=>{ EV.e8={date:"2026-12-21",who:"family",pending:true,go:{all:"A"}}; const x=ctx.evGoHTML("2026-12-21","ka"); delete EV.e8; return x===""; })());

// 3
const k0=ctx.evGoKey("Shoes on");
ctx.evGoTick("e1","ka",k0);
ok("a tick: one targeted set", writes.length===1&&writes[0][0]==="set"&&writes[0][1]==="calendar/events/e1/goDone/ka/"+k0&&writes[0][2]===true, writes);
ok("…the mirror shows it at once, and the screen redraws", ctx.evGoIsDone(EV.e1,"ka","Shoes on")&&ctx.renders===1);
ok("the count moves", /<b>1\/3<\/b>/.test(ctx.evGoHTML("2026-12-16","ka")));
ctx.evGoTick("e1","ka",k0);
ok("untick: removes that one path", writes.length===2&&writes[1][0]==="remove"&&writes[1][1]==="calendar/events/e1/goDone/ka/"+k0);
ok("a key not on that kid's list writes nothing", (()=>{ const n=writes.length; ctx.evGoTick("e1","kb",ctx.evGoKey("Costume")); ctx.evGoTick("e1","kc",k0); ctx.evGoTick("nope","ka",k0); return writes.length===n; })());
ctx.dry=true; ctx.evGoTick("e1","ka",k0); ctx.dry=false;
ok("?dryrun: the mirror only, no write", writes.length===2&&ctx.evGoIsDone(EV.e1,"ka","Shoes on"));
ctx.evGoTick("e1","ka",ctx.evGoKey("Water bottle")); ctx.evGoTick("e1","ka",ctx.evGoKey("Costume"));
h=ctx.evGoHTML("2026-12-16","ka");
ok("every box ticked → Ready to go!", /Ready to go!/.test(h)&&/ev-go-ok/.test(h)&&/<b>3\/3<\/b>/.test(h));
ok("a line edited later starts unticked; the rest keep theirs", (()=>{ const e=JSON.parse(JSON.stringify(EV.e1)); e.go.all="Shoes on\nWater bottle\nCoat"; return ctx.evGoCount(e,"ka").d===3&&ctx.evGoCount(e,"ka").n===4; })());
const s=ctx.evGoSum(EV.e1);
ok("grown-ups' row: each kid going and how far", /KA ✅/.test(s)&&/KB 0\/2/.test(s)&&!/KC/.test(s), s);
ok("no list → no row line and no card", ctx.evGoSum({who:"family"})===""&&ctx.evGoSum({who:"family",go:{}})==="");

// 4
ok("the form box: Mom's lens", /id="cal-ev-go"/.test(ctx.evGoFormRow(fam))&&ctx.evGoFormRow(fam).indexOf(">Shoes on\nWater bottle</textarea>")>0);
ctx.mom=false; ctx.dad=true;
ok("…and Dad's link", /id="cal-ev-go"/.test(ctx.evGoFormRow(null)));
ctx.dad=false;
ok("…no one else", ctx.evGoFormRow(fam)==="");
let e={title:"T"}; ctx.evGoEntry(e,EV.e1);
ok("saved from another lens → the list and ticks stay", e.go&&e.go.all===fam.go.all&&e.goDone&&e.goDone.ka);
ctx.mom=true;
els["cal-ev-go"]={value:" Shoes on \n\n Coat "}; els["cal-ev-go-in-ka"]={checked:true}; els["cal-ev-go-in-kb"]={checked:false}; els["cal-ev-go-in-kc"]={checked:true};
els["cal-ev-go-x-ka"]={value:"Hair bun, tights"}; els["cal-ev-go-x-kb"]={value:""}; els["cal-ev-go-x-kc"]={value:" "};
e={title:"T"}; ctx.evGoEntry(e,EV.e1);
ok("Mom's form → the list, who goes, extras", e.go.all==="Shoes on\nCoat"&&e.go.who==="ka,kc"&&e.go.extra.ka==="Hair bun\ntights"&&!("kb" in e.go.extra)&&!("kc" in e.go.extra), e.go);
ok("…and the ticks ride along", e.goDone&&e.goDone.ka&&Object.keys(e.goDone.ka).length===3);
els["cal-ev-go-in-kb"]={checked:true}; els["cal-ev-go-x-ka"]={value:""};
e={title:"T"}; ctx.evGoEntry(e,null);
ok("everyone going → no 'who' key; no extras → no 'extra' key", e.go.all&&!("who" in e.go)&&!("extra" in e.go), e.go);
els["cal-ev-go"]={value:" \n "}; e={title:"T"}; ctx.evGoEntry(e,null);
ok("an empty box → no go key at all (a new event stays as it was)", !("go" in e)&&!("goDone" in e));

// 5
const fn=n=>{ const i=SRC.indexOf("function "+n+"("); return SRC.slice(i,SRC.indexOf("\nfunction ",i+10)); };
ok("the agendas' rows (not the kid's own row) show the count", /span&&typeof evGoSum==="function"\?evGoSum\(x\.e\)/.test(fn("evRows")));
ok("Dad's schedule shows the count", /evGoSum\(e\)/.test(fn("dadSchedHTML")));
ok("Kids' Corner today draws the card", /evGoHTML\(iso,k\)/.test(fn("kcTodayHTML")));
ok("the Schedule's one-kid day draws the card", /evGoHTML\(evDayIso\(day\),kid\)/.test(SRC));
ok("the form offers the box", /evGoFormRow\(ex\)/.test(fn("calRenderEventForm")));
const sv=fn("calSaveEvent");
ok("the one save reads it before its one targeted set", /evGoEntry\(entry,_evWas\)/.test(sv)&&sv.indexOf("evGoEntry(")<sv.indexOf('db.ref("calendar/events/"+id).set(entry)'));
ok("the block's only write is the tick's own path", (BLK.match(/db\.ref\(/g)||[]).length===2&&/db&&!_dryRun\(\)/.test(BLK)&&!/\.update\(/.test(BLK));
ok("no named show, family or kid in the block's code", !/polar|lincoln|ellis|\blucy\b|julian/i.test(BLK.replace(/^\/\/.*$/gm,"")));

// 7 — the control chain can take it out (test_fixtures/event_go_out.js)
const OUT=require("./test_fixtures/event_go_out.js");
ok("in the control chain", require("./test_fixtures/control_chain.js").files().indexOf("event_go_out.js")>=0&&typeof OUT.controlChain==="string");
const S0=OUT.out(require("./test_fixtures/event_go_adults_out.js").out(require("./test_fixtures/event_bags_out.js").out(require("./test_fixtures/event_night_out.js").out(require("./test_fixtures/event_today_out.js").out(require("./test_fixtures/bag_edit_out.js").out(require("./test_fixtures/coop_more_out.js").out(SRC)))))));   // the newer 📅 today's-date, 🎒 bags and grown-ups changes come out first
ok("taken out: no trace left", S0.indexOf("EVGO")<0&&S0.indexOf("evGo")<0&&S0.indexOf(".ev-go")<0);

console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

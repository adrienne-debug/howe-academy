/*
 * 🎒 BAGEDIT — a bag's things added, changed and taken out in a tap or two, all year (Mom's ask 2026-12-28: "make it where their bags for
 * Polar are editable and I can add things that I remember"), and a list two people share, where the first check clears it for everyone.
 *   1. Add: one targeted write of that bag's lines; commas make more; "Only if"; into more than one bag at once; a repeat or a full bag writes nothing.
 *   2. Change and take out, with Undo; worked out from the newest lines, so another device's change is never lost.
 *   3. Shared: on each person's page; one check, from anyone, clears it for everyone and is one write; a bag that isn't shared is as before.
 *   4. The plan in 🎉 Seasons & Events shows the bags that share a word with its name, for any family's plan.
 *   5. Another device's change redraws Mom's Day and Dad's page, never while someone is typing.
 *   6. A kid's device can't change anything; dry-run writes nothing. The control chain can take it out.
 *   A pretend family (Ava, Ben). Nothing here reaches a database.            run: node test_bag_edit.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const SRC=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"), SN=fs.readFileSync(path.join(__dirname,"seasons.js"),"utf8");
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } }
const a=SRC.indexOf("// EVGO_START"), b=SRC.indexOf("// BAGEDIT_END"), els={}, writes=[], EV={};
let dry=false;
const ctx={ mom:true, dad:false, draws:0, snDraws:0, tab:"moms-plan", mpSubView:"plan", document:{activeElement:null,getElementById:id=>els[id]||null,querySelector:()=>null,createElement:()=>({style:{},querySelector:()=>({}),remove(){}}),body:{appendChild(){}}},
  db:{ref:p=>({set:v=>writes.push(["set",p,v]),remove:()=>writes.push(["remove",p])})}, ROSTER:["ava","ben"], calendarData:{events:EV,bags:{}}, _todayStr:()=>"2027-09-10" };
ctx.window=ctx; ctx.snPartyRepaint=()=>{ ctx.snDraws++; };
ctx.momHere=()=>ctx.mom; ctx._kioskD=()=>ctx.dad; ctx._dryRun=()=>dry; ctx.renderAll=()=>{ ctx.draws++; }; ctx.alert=()=>{}; ctx.confirm=()=>true; ctx.keepScroll=(s,f)=>f();
ctx.cap=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
ctx.esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
ctx.calEvents=()=>EV; ctx.evTravel=()=>0;
ctx.calEventsOn=(iso,who)=>Object.keys(EV).map(id=>Object.assign({id:id},EV[id])).filter(e=>e.date===iso&&(who==="all"||!e.who||e.who==="family"||e.who===who));
const cut=n=>{ const i=SRC.indexOf("function "+n+"("); return SRC.slice(i,SRC.indexOf("\n",i)); };
vm.createContext(ctx);
vm.runInContext(cut("evMin")+"\n"+cut("evLeave")+"\n"+SRC.slice(SRC.indexOf("function fromMin("),SRC.indexOf("\n}",SRC.indexOf("function fromMin("))+2)+"\n"+SRC.slice(a,b)+"\nthis._ed=()=>_evBagEd; this._st=()=>_bg;",ctx);
const W=ctx, B=()=>ctx.calendarData.bags, L=id=>B()[id].items.split("\n"), html=()=>W.evBagSheetHTML();
const type=(id,v)=>{ els[id]={value:v,focus(){}}; }, clear=()=>Object.keys(els).forEach(k=>delete els[k]);
const reset=()=>{ clear(); writes.length=0; dry=false; ctx.mom=true; ctx.dad=false; ctx.calendarData.bags={
  b_ava:{name:"Ava's bag",who:"ava",for:"soccer",items:"Water bottle\nIf it's cold: gloves"}, b_ben:{name:"Ben's bag",who:"ben",for:"soccer",items:"Water bottle"},
  b_mom:{name:"Mom's bag",who:"mom",for:"recital",items:"Phone"}, n_wash:{name:"Clean uniforms",who:"mom",with:"dad",for:"soccer",night:true,items:"Uniforms washed"} };
  Object.keys(EV).forEach(k=>delete EV[k]); EV.g1={title:"Soccer game",date:"2027-09-11",time:"9:00 AM",who:"family"}; W.evBagClose(); };

console.log("1. Add");
reset(); W.bagOpenOne("b_ava");
ok("a bag opens on its things, a condition said in small words", /Water bottle/.test(html())&&/gloves<small>only if it's cold<\/small>/.test(html())&&/Add something/.test(html()), html().slice(0,300));
type("bg-new","Shin guards"); W.bagAdd();
ok("one tap adds it: one targeted write of that bag's lines", writes.length===1&&writes[0][1]==="calendar/bags/b_ava/items"&&writes[0][2]==="Water bottle\nIf it's cold: gloves\nShin guards", writes);
clear(); type("bg-new","Snack, Hat"); W.bagAdd(); ok("commas make more than one", L("b_ava").slice(-2).join("|")==="Snack|Hat", L("b_ava"));
clear(); W.bagIf(1); type("bg-new","Umbrella"); W.bagAdd(); ok("Only if it's raining goes into the line's own words", W.evBagItems(B().b_ava.items).pop()==="If it’s raining: Umbrella", L("b_ava"));
ok("…and the next thing starts at Always again", !W._st().c);
clear(); W.bagIf(-2); ok("Something else opens a box", /id="bg-other"/.test(html())); type("bg-other","only if it's a long day:"); type("bg-new","DayQuil"); W.bagAdd();
ok("her own words, and what she typed keeps its capitals", L("b_ava").pop()==="If it's a long day: DayQuil", L("b_ava")); clear();
ok("a condition the family used is offered next time, and one said twice is offered once", W.bagIfs().join("|")==="it’s cold|it’s raining|it's a long day", W.bagIfs());
W.bagIf(-2); writes.length=0; type("bg-new","Blanket"); type("bg-other",""); W.bagAdd(); ok("Something else left empty asks for it, nothing written", writes.length===0); clear();
reset(); W.bagOpenOne("b_ava"); ok("the other bag for the same events is offered; one for other events, or the night list, isn't", /bagAlso\('b_ben'\)/.test(html())&&!/bagAlso\('(b_mom|n_wash)'\)/.test(html()));
W.bagAlso("b_ben"); type("bg-new","Orange slices"); W.bagAdd(); ok("into both bags at once, one write each", writes.map(w=>w[1]).join()==="calendar/bags/b_ava/items,calendar/bags/b_ben/items"&&L("b_ben").pop()==="Orange slices", writes);
clear(); writes.length=0; type("bg-new","orange SLICES"); W.bagAdd(); ok("already in there: said, nothing written", writes.length===0&&/already in there/.test(html()));
reset(); B().b_ben.items=Array.from({length:30},(x,i)=>"Thing "+i).join("\n"); W.bagOpenOne("b_ben"); type("bg-new","One more"); W.bagAdd(); ok("a full bag says so and loses nothing", writes.length===0&&/is full/.test(html())&&L("b_ben").length===30);

console.log("2. Change and take out");
reset(); W.bagOpenOne("b_ava"); W.bagRow(1); ok("a tap opens the thing to change, its condition picked", /id="bg-edit"[^>]*value="gloves"/.test(html())&&/class="bg-chip on" onclick="bagRowIf\(0\)"/.test(html()), html());
type("bg-edit","Warm gloves"); W.bagEditSave(); ok("changed in its place, the condition kept", L("b_ava")[1]==="If it's cold: Warm gloves"&&writes.length===1, L("b_ava")); clear();
W.bagRow(1); W.bagRowIf(-1); type("bg-edit","Warm gloves"); W.bagEditSave(); ok("back to Always", L("b_ava")[1]==="Warm gloves"); clear();
W.bagRow(0); type("bg-edit","Warm gloves"); writes.length=0; W.bagEditSave(); ok("changed into one that's there: said, nothing written", writes.length===0&&/already in there/.test(html())); clear(); W.bagRow(-1);
W.bagTake(0); ok("✕ takes it out in one tap, with Undo showing", L("b_ava").join()==="Warm gloves"&&/Took out “Water bottle”/.test(html())&&/bagUndo\(\)/.test(html()));
B().b_ava.items="Warm gloves\nAdded on Dad's phone"; W.bagUndo(); ok("Undo puts it back in its place and keeps what another device added", L("b_ava").join("|")==="Water bottle|Warm gloves|Added on Dad's phone", L("b_ava"));
B().b_ava.items+="\nHat"; type("bg-new","Snack"); W.bagAdd(); ok("an add starts from the newest lines", L("b_ava").slice(-2).join()==="Hat,Snack"); clear();
reset(); W.bagOpenOne("b_mom"); W.bagTake(0); ok("the last thing can go; the bag stays", B().b_mom.items===""&&/Nothing in it yet/.test(html())&&writes[0][2]==="");
reset(); W.bagOpenOne("b_ava"); type("bg-new","Half ty"); W.bagAlso("b_ben"); ok("typed words stay through a tap on a chip", /id="bg-new"[^>]*value="Half ty"/.test(html())); clear();

console.log("3. Shared");
reset(); const m=()=>W.evGoHTML("2027-09-10","mom"), d=()=>W.evGoHTML("2027-09-10","dad");
ok("the night before, on Mom's page and on Dad's", /Uniforms washed/.test(m())&&/Shared with Dad/.test(m())&&/Uniforms washed/.test(d())&&/Shared with Mom/.test(d()));
ok("not on a child's", !/Uniforms/.test(W.evGoHTML("2027-09-10","ava")));
const key=W.evBagLists(EV.g1,"dad",true)[0].items[0].key; W.evGoTick("g1","dad",key);
ok("Dad checks it: one write", writes.length===1&&writes[0][1]==="calendar/events/g1/goDone/mom/"+key, writes);
ok("…and it's clear for both", /All set for tomorrow/.test(m())&&/All set for tomorrow/.test(d()));
W.evGoTick("g1","mom",key); ok("Mom unchecks it: back for both", /Tonight, for tomorrow/.test(m())&&/Tonight, for tomorrow/.test(d())&&writes[1][0]==="remove");
B().b_ava.with="ben"; const k2=W.evBagLists(EV.g1,"ben")[1]; ok("two children can share a bag", W.evBagLists(EV.g1,"ben").length===2);
W.evGoTick("g1","ben",W.evGoKey("bag|b_ava|Water bottle")); ok("…one check for both, in the counts too", W.evGoCount(EV.g1,"ava").d===1&&W.evGoCount(EV.g1,"ben").d===1);
W.evGoTick("g1","ben",W.evGoKey("bag|b_ben|Water bottle")); ok("a bag that isn't shared keeps its own checks", EV.g1.goDone.ben&&W.evGoCount(EV.g1,"ava").d===1&&W.evGoCount(EV.g1,"ben").d===2);
B().b_ava.with="grandma,ava,ben,ben"; ok("names that aren't in the family, and repeats, don't count", W.evBagOwners(B().b_ava).join()==="ava,ben");
W.bagOpenOne("n_wash"); W.bagMore(); let f=html(); ok("the owner isn't offered to share with themselves", /id="evbag-wl-mom" style="display:none/.test(f)&&/id="evbag-wl-dad" style="display:inline-flex/.test(f)&&/bagWhoPick\(this\.value\)/.test(f));
ok("the Name, whose, when page has Share it with, Dad ticked", /id="evbag-with-dad" checked/.test(f)&&/id="evbag-with-ava">/.test(f), f.slice(0,900));
type("evbag-name","Clean uniforms"); type("evbag-who","dad"); type("evbag-for","soccer"); type("evbag-items","Uniforms washed"); type("evbag-night","1"); els["evbag-with-mom"]={checked:true}; els["evbag-with-dad"]={checked:true}; writes.length=0; W.evBagSave();
ok("saved: shared with the others, never with themselves", writes.length===1&&writes[0][2].who==="dad"&&writes[0][2].with==="mom", writes); ok("…and a saved bag shows its things", W._ed()&&W._ed().v==="list");
reset(); W.bagOpenOne("b_ava"); W.bagMore(); type("evbag-name","Ava's bag"); type("evbag-who","ava"); type("evbag-for","soccer"); type("evbag-items","Water bottle"); els["evbag-with-ben"]={checked:false}; W.evBagSave(); ok("not shared: nothing new is written on the bag", writes.length===1&&!("with" in writes[0][2])); clear();

console.log("4. On the plan");
reset(); const ids=n=>W.bagSnIds(n).join();
ok("Fall soccer 2027 → the soccer bags, the night list last", ids("Fall soccer 2027")==="b_ava,b_ben,n_wash", ids("Fall soccer 2027")); ok("Piano recital → Mom's", ids("Piano recital")==="b_mom");
ok("a shared small word (Fall, show, 2027) is not a match", ids("Fall festival 2027")===""&&ids("Summer 2027")==="");
f=W.bagSeasonHTML("Fall soccer 2027"); ok("each is one tap from its list, with how many things", /onclick="bagOpenOne\('b_ava'\)">Ava's bag · 2</.test(f)&&/🌙 Clean uniforms · 1/.test(f)&&/bagNewFor\('soccer'\)/.test(f), f);
ok("none yet → nothing at the top, one button under Supplies", W.bagSeasonHTML("Camping 2027")===""&&/Pack a bag for it/.test(W.bagSeasonNew("Camping 2027"))&&W.bagSeasonNew("Fall soccer 2027")==="");
W.bagNewFor("camping"); ok("a new bag starts with the plan's word filled in", /id="evbag-for"[^>]*value="camping"/.test(html()));
ok("seasons.js asks for both, only when the page has them", /typeof bagSeasonHTML==="function"\)h\+=bagSeasonHTML\(s\.name\)/.test(SN)&&/typeof bagSeasonNew==="function"\?bagSeasonNew\(s\.name\)/.test(SN));
ctx.mpSubView="seasons"; W.bagOpenOne("b_ava"); type("bg-new","Snack"); ctx.draws=0; ctx.snDraws=0; W.bagAdd(); ok("an add there redraws the plan", ctx.snDraws===1&&ctx.draws===0); ctx.mpSubView="plan"; clear();

console.log("5. Another device");
reset(); let was=W.bagSig(); ok("nothing changed → no redraw", !W.bagLive(was));
EV.g1.goDone={mom:{[key]:true}}; ok("a check for tomorrow → Mom's Day and Dad's page redraw", W.bagLive(was));
was=W.bagSig(); ctx.calendarData.bags=Object.assign({},B(),{b_ben:Object.assign({},B().b_ben,{items:"Ball"})}); ok("a changed bag → redraw", W.bagLive(was));
ctx.document.activeElement={tagName:"INPUT"}; ok("never while someone types", !W.bagLive(was)); ctx.document.activeElement=null;
ctx.tab="mastery"; ok("other pages are left alone", !W.bagLive(was)); ctx.tab="moms-plan";
ok("the calendar listener asks it, with no listener, timer or restart of its own", /if\(typeof bagLive==="function"&&bagLive\(_bgWas\)\) renderAllSoon\(\);/.test(SRC)&&!/\.on\(|setTimeout|setInterval|location\.reload/.test(SRC.slice(SRC.indexOf("// BAGEDIT_START"),b)));

console.log("6. Who can");
reset(); ok("✎ on the card for Mom", /ev-bag-ed/.test(W.evGoHTML("2027-09-11","ava"))); ctx.mom=false; ok("not on a kid's device", !/ev-bag-ed/.test(W.evGoHTML("2027-09-11","ava"))&&W.bagSeasonHTML("soccer")==="");
W.bagOpenOne("b_ava"); ok("…where it won't open", W._ed()===null); ctx.mom=true; W.bagOpenOne("b_ava"); ctx.mom=false; type("bg-new","X"); W.bagAdd(); W.bagTake(0); ok("…or save", writes.length===0); clear();
ctx.dad=true; W.bagTake(0); ok("Dad's page can", writes.length===1); reset(); dry=true; W.bagOpenOne("b_ava"); type("bg-new","X"); W.bagAdd(); ok("dry-run writes nothing", writes.length===0); reset();
ok("words are never read as page code", (B().b_ava.items='<b onclick="x">',W.bagOpenOne("b_ava"),!/<b onclick="x">/.test(html())));
const C=require("./test_fixtures/control_chain.js"), OUT=require("./test_fixtures/bag_edit_out.js"), S0=OUT.out(SRC);
ok("in the control chain", C.files().indexOf("bag_edit_out.js")>=0);
ok("taken out: no trace left, the bags and night lists stay", !/BAGEDIT|bagLive|evBagOwners|evBagAt/.test(S0)&&S0.indexOf("// EVNIGHT_START")>0);
ok("no 🔀", SRC.indexOf("🔀")<0);
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

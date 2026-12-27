/*
 * 🗓 CALSAVERS · 💬 TOASTSEEN (2026-12-26, from putting a family's own dates and a routine into the app and counting the taps)
 *   1. 💬 A short message is seen on every page: a strip at the bottom, only where the green box is not on the screen; ↩ Undo runs once.
 *   2. 🗓 "Add, then another" saves and keeps the form open, empty, on the same date.
 *   3. A time without AM or PM: "14:30" and "noon" are read, an Ends time follows its start, one that could be either is asked about and
 *      nothing is saved; words ("after lunch") stay words.
 *   4. Who: Just Mom / Just Dad. Off the kids' days, on the grown-ups'; ⏰ Hold holds every kid's time; their own Before leaving list.
 *   5. Delete on the ✎ form, and ↩ Undo puts the very same record back.
 *   6. 🏠🚗 My routines: Just Dad's event does not take Mom out; an event with no time is named on the card.
 *   7. 🧳 "Long car ride" brings the car rows; a date taken off a trip can be put back.
 * run: node test_calendar_savers.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const rd=f=>fs.readFileSync(path.join(__dirname,f),"utf8"), SRC=rd("index.html"), HJ=rd("health.js"), TJ=rd("trips.js"), PJ=rd("trippack.js");
let pass=0, fail=0;
const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const cut=(s,a,b)=>{ const i=s.indexOf(a), j=s.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return s.slice(i,j); };
const fnIn=(s,name)=>{ const i=s.indexOf("function "+name+"("); if(i<0) throw new Error("missing "+name); let d=0; for(let k=s.indexOf("{",i);k<s.length;k++){ if(s[k]==="{") d++; else if(s[k]==="}"&&--d===0) return s.slice(i,k+1); } };
const J=x=>JSON.parse(JSON.stringify(x));

// one small page: elements by id, a body that keeps what is added, a clock run by hand
function page(){
  const P={els:{},body:[],timers:[],alerts:[],writes:[],renders:0,box:false};
  const el=t=>({tag:t,style:{},attrs:{},kids:[],textContent:"",setAttribute(k,v){ this.attrs[k]=v; },appendChild(c){ this.kids.push(c); return c; },remove(){ P.body=P.body.filter(x=>x!==this); }});
  const c={console,Object,Array,String,Number,Math,JSON,Date,RegExp,parseInt,isNaN,
    document:{getElementById:id=>P.els[id]||null,createElement:el,body:{appendChild:m=>{ P.body.push(m); return m; }},querySelector:s=>(s==="[data-gwstatus]"&&P.box)?{}:null,querySelectorAll:()=>Object.keys(P.els).map(k=>P.els[k])},
    setTimeout:(f,ms)=>{ P.timers.push({f,ms}); return P.timers.length; },clearTimeout:n=>{ if(P.timers[n-1]) P.timers[n-1].off=true; },
    alert:m=>P.alerts.push(m),confirm:()=>P.yes!==false,renderAll:()=>{ P.renders++; if(P.draw) P.draw(); },
    db:{ref:p=>({set:v=>P.writes.push(["set",p,J(v)]),remove:()=>P.writes.push(["remove",p])})},
    ROSTER:["kid_a","kid_b"],momHere:()=>true,_kioskD:()=>false,_dryRun:()=>false,cap:s=>String(s).charAt(0).toUpperCase()+String(s).slice(1),esc:s=>String(s==null?"":s)};
  P.ctx=vm.createContext(c);
  P.run=x=>vm.runInContext(x,P.ctx);
  P.run("var gwStatus='', calendarData={events:{}}, calAddMode=null, calEditId=null, calPrefillDate='';\n"+cut(SRC,"function gwShowToast(msg){","// TOASTSEEN_START")+cut(SRC,"// TOASTSEEN_START","// TOASTSEEN_END")
    +"\n"+["fromMin","evMin","calEvents","calEventsOn","calRenderEventForm","calDeleteEvent","calSaveEvent"].map(n=>fnIn(SRC,n)).join("\n")+"\n"+cut(SRC,"// CALSAVERS_START","// CALSAVERS_END")
    +cut(SRC,"// EVGO_START","// EVGO_END")+cut(SRC,"// EVHOLD_START","// EVHOLD_END")+"\nfunction evTravel(v){ return +v>0?+v:0; }");
  P.form=o=>{ P.els={}; const d={"cal-ev-title":"","cal-ev-date":"","cal-ev-time":"","cal-ev-who":"family","cal-ev-emoji":"🎉","cal-ev-end":"","cal-ev-hold":false,"cal-ev-go":""}; Object.assign(d,o);
    for(const k in d) P.els[k]={id:k,type:typeof d[k]==="boolean"?"checkbox":"text",tagName:k==="cal-ev-who"?"SELECT":"INPUT",value:typeof d[k]==="boolean"?"on":d[k],checked:d[k]===true,focus(){ P.focus=k; }}; };
  P.ev=()=>J(P.run("calendarData.events")); P.last=()=>{ const e=P.ev(), k=Object.keys(e); return e[k[k.length-1]]; };
  P.strip=()=>P.body.length===1?P.body[0].kids[0].textContent:P.body.length?"MANY":"";
  return P; }

console.log("1. a message is seen");
{ const P=page(); P.run('gwShowToast("Saved zoo day")');
  ok("the words come up at the bottom of any page, once, for a screen reader too", P.strip()==="Saved zoo day"&&P.body[0].attrs.role==="status",P.strip());
  P.run('gwShowToast("Pick the date too.")'); ok("a new message takes the last one's place", P.strip()==="Pick the date too.");
  P.timers.filter(t=>!t.off).forEach(t=>t.f()); ok("…and it goes by itself", P.body.length===0);
  P.box=true; P.run('gwShowToast("Week built")'); ok("where the green box is on the screen it is said once, in the box", P.body.length===0&&P.run("gwStatus")==="Week built");
  ok("the box carries the mark the strip looks for", /if\(gwStatus\) h\+='<div data-gwstatus="1"/.test(SRC));
  P.box=false; P.run('gwShowToast("");gwShowToast(null)'); ok("no words, no strip", P.body.length===0);
  P.run('gwShowToast("<b>hi</b>")'); ok("words are text, never page code", P.strip()==="<b>hi</b>");
  P.run('var N=0; toastUndo("Removed it",function(){ N++; })'); const b=P.body[0].kids[1]; ok("the Undo strip has one button", !!b&&/Undo/.test(b.textContent)); P.run('gwShowToast("Another device is busy")'); ok("a message said meanwhile sits above it and does not take the Undo away", P.body.length===2&&P.body[1].style.bottom!==P.body[0].style.bottom); P.run('toastGone("say")');
  b.onclick(); b.onclick(); ok("…that runs once and closes it", P.run("N")===1&&P.body.length===0); }

console.log("2. add, then another");
{ const P=page(); P.run('calAddMode="event"'); const h=P.run("calRenderEventForm()"); ok("a new event's form has both buttons", /calSaveEvent\(\)/.test(h)&&/calSaveEvent\(true\)/.test(h)&&/Add, then another/.test(h)&&!/calRemoveOpenEvent/.test(h));
  P.form({"cal-ev-title":"Zoo","cal-ev-date":"2027-01-04","cal-ev-time":"10 AM"}); P.run("calSaveEvent(true)");
  ok("the event is saved with one targeted write", P.writes.length===1&&/^calendar\/events\/ev_20270104_/.test(P.writes[0][1])&&P.last().title==="Zoo",P.writes);
  ok("the form is open again on the same date, its boxes empty", P.run("calAddMode")==="event"&&P.run("calPrefillDate")==="2027-01-04"&&P.els["cal-ev-title"].value===""&&P.els["cal-ev-time"].value==="");
  ok("…and says Saved", P.strip()==="Saved Zoo",P.strip());
  P.form({"cal-ev-title":"Park","cal-ev-date":"2027-01-05"}); P.run("calSaveEvent()"); ok("plain Add closes the form, as before", P.run("calAddMode")===null&&P.run("calPrefillDate")===""&&Object.keys(P.ev()).length===2);
  P.form({"cal-ev-title":"","cal-ev-date":"2027-01-05"}); P.run("calSaveEvent(true)"); ok("no name: says so, nothing saved", P.alerts.length===1&&P.writes.length===2); }

console.log("2b. typed words survive a redraw");
(async function(){ const P=page(), mk=(o,key)=>{ const L=Object.keys(o).map(k=>({id:k,tagName:k==="cal-ev-who"?"SELECT":"INPUT",type:typeof o[k]==="boolean"?"checkbox":"text",value:typeof o[k]==="boolean"?"on":o[k],checked:o[k]===true}));
    return {L,getAttribute:()=>key,querySelectorAll:s=>s==="details"?[{open:!!o.op}]:L}; };
  P.run('calAddMode="event";calPrefillDate="2027-01-04"'); const k=P.run("calEvKey()"), old=mk({"cal-ev-title":"Big day","cal-ev-date":"2027-01-09","cal-ev-who":"mom","cal-ev-hold":true},k), now=mk({"cal-ev-title":"","cal-ev-date":"2027-01-04","cal-ev-who":"family","cal-ev-hold":false},k);
  P.els["cal-ev-form"]=old; ok("the form carries its key", P.run("calRenderEventForm()").indexOf('data-key="'+k+'"')>0); P.els["cal-ev-form"]=now; await null; await null;
  const g=i=>now.L.find(x=>x.id===i); ok("name, date, who and the tick are put back", g("cal-ev-title").value==="Big day"&&g("cal-ev-date").value==="2027-01-09"&&g("cal-ev-who").value==="mom"&&g("cal-ev-hold").checked===true);
  P.els["cal-ev-form"]=old; P.run("calEvN++;calRenderEventForm()"); const next=mk({"cal-ev-title":"","cal-ev-date":"2027-01-04"},P.run("calEvKey()")); P.els["cal-ev-form"]=next; await null; await null; ok("the next event starts empty", next.L[0].value===""&&next.L[1].value==="2027-01-04");
  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0); })();

console.log("3. the time");
{ const P=page(), t=(a,b)=>P.run("calTimeTidy("+JSON.stringify(a)+(b===undefined?"":","+b)+")");
  ok("a readable time is left as typed", t("2:00 PM")==="2:00 PM"&&t("10am")==="10am"&&t("")==="");
  ok("24-hour and noon are read", t("14:30")==="2:30 PM"&&t("0:15")==="12:15 AM"&&t("noon")==="12:00 PM",[t("14:30"),t("0:15"),t("noon")]);
  ok("words stay words", t("after lunch")==="after lunch"&&t("25:00")==="25:00");
  ok("either one: null", t("10:00")===null&&t("2")===null);
  ok("an end takes the first AM or PM after the start", t("4",840)==="4:00 PM"&&t("11:30",600)==="11:30 AM"&&t("1",600)==="1:00 PM",[t("4",840),t("11:30",600),t("1",600)]);
  P.form({"cal-ev-title":"Meeting","cal-ev-date":"2027-01-04","cal-ev-time":"10:00"}); P.run("calSaveEvent()"); ok("10:00 is asked about, nothing is saved, the box is ready", P.writes.length===0&&/AM or PM/.test(P.alerts[0])&&P.focus==="cal-ev-time",P.alerts);
  P.form({"cal-ev-title":"Class","cal-ev-date":"2027-01-04","cal-ev-time":"14:30","cal-ev-end":"4","cal-ev-hold":true}); P.run("calSaveEvent()"); const e=P.last(); ok("14:30 to 4, held: 2:30 PM, 90 minutes", e.time==="2:30 PM"&&e.mins===90&&e.hold===true,e); }

console.log("4. just Mom, just Dad");
{ const P=page(); P.form({"cal-ev-title":"Checkup","cal-ev-date":"2027-01-04","cal-ev-time":"9 AM","cal-ev-end":"10 AM","cal-ev-hold":true,"cal-ev-who":"mom","cal-ev-go":"Card"}); P.run("calSaveEvent()"); const e=P.last();
  ok("both are on the Who list", /value="mom">Just Mom/.test(P.run("calRenderEventForm()"))&&/value="dad">Just Dad/.test(P.run("calRenderEventForm()")));
  ok("saved as Mom's; a Before leaving list typed on it is hers", e.who==="mom"&&e.go&&e.go.adults==="mom",e);
  const on=w=>P.run('calEventsOn("2027-01-04",'+JSON.stringify(w)+").length");
  ok("not on a kid's day; on Mom's and the whole-family view", on("kid_a")===0&&on("mom")===1&&on("all")===1);
  ok("⏰ Hold on it holds every kid's time", P.run('evHoldFor("kid_a","2027-01-04").length')===1&&P.run('evHoldFor("kid_b","2027-01-04").length')===1);
  const f=vm.createContext({calEvents:()=>({x:e}),evHeld:P.ctx.evHeld,famBoDayOf:()=>"monday",ROSTER:["kid_a","kid_b"],fromMin:P.ctx.fromMin}); vm.runInContext(fnIn(SRC,"evFamBos"),f); ok("…family time too", J(f.evFamBos())[0].kids.length===2);
  P.form({"cal-ev-title":"Kid thing","cal-ev-date":"2027-01-06","cal-ev-time":"9 AM","cal-ev-who":"kid_a","cal-ev-go":"Shoes"}); P.run("calSaveEvent()"); ok("a kid's event: no grown-up is added to its list", P.last().go&&!P.last().go.adults,P.last()); }

console.log("5. delete and undo");
{ const P=page(); P.form({"cal-ev-title":"Zoo","cal-ev-date":"2027-01-04","cal-ev-time":"9 AM"}); P.run("calSaveEvent()"); const id=Object.keys(P.ev())[0], was=P.ev()[id];
  P.run('calAddMode="event";calEditId='+JSON.stringify(id)); ok("the ✎ form has Delete and no Add another", /calRemoveOpenEvent\(\)/.test(P.run("calRenderEventForm()"))&&!/then another/.test(P.run("calRenderEventForm()")));
  P.yes=false; P.run("calRemoveOpenEvent()"); ok("No to the question: the event and the open form stay", !!P.ev()[id]&&P.run("calEditId")===id);
  P.yes=true; P.run("calRemoveOpenEvent()"); ok("Yes: gone, the form closed, Undo offered", !P.ev()[id]&&P.run("calEditId")===null&&P.strip()==="Removed Zoo",P.strip());
  P.body[0].kids[1].onclick(); ok("↩ Undo: the very same record, at the same place, one write", JSON.stringify(P.ev()[id])===JSON.stringify(was)&&P.writes[P.writes.length-1][0]==="set"&&P.writes[P.writes.length-1][1]==="calendar/events/"+id); }

{ const P=page(), it={name:"Pears",ref:{dish:"e1"}}, KEEP=fnIn(SRC,"ptdKeep"), td={text:"Make pie for Party",done:false,src:"dish",ev:"e1"}; P.run(KEEP+'\nvar T={}, saves=0, grData={items:{}}; function grSave(){ saves++; } function ptdTodoIn(w,d){ return (T[w+d]||{}); } function ptdTodoSet(w,d,k,v){ T[w+d]=T[w+d]||{}; T[w+d][k]=v; }');
  P.run("T={mom9:{ptd_e1:"+JSON.stringify(td)+"}}; grData.items={g1:"+JSON.stringify(it)+'}; calendarData.events={e1:{title:"Party",date:"2027-01-09",time:"",who:"family",take:{dish:{n:"Pie",who:"mom",day:"9",gr:{a:"g1"}}}}}');
  P.run('calDeleteEvent("e1"); delete T.mom9.ptd_e1; delete grData.items.g1;'); P.body[0].kids[1].onclick();
  ok("↩ Undo on a party with a dish: its to-do and its Shopping List row come back too", JSON.stringify(P.run("T.mom9.ptd_e1"))===JSON.stringify(td)&&JSON.stringify(P.run("grData.items.g1"))===JSON.stringify(it)&&P.writes.some(w=>w[1]==="kitchen/grocery/items/g1")); }
{ const f=vm.createContext({evHeld:()=>[540,600],_tocD:d=>d,Object,String}); vm.runInContext(fnIn(SRC,"tocHolds"),f); ok("the time-off note counts a grown-up's held event for every kid", f.tocHolds({a:{title:"x",date:"2027-01-04",who:"mom"}}).a.w==="family"&&f.tocHolds({a:{title:"x",date:"2027-01-04",who:"kid_a"}}).a.w==="kid_a");
  const SN=rd("seasons.js"), s=vm.createContext({roster:()=>[{id:"kid_a"}]}); vm.runInContext(fnIn(SN,"schedWho"),s); ok("Seasons keeps a grown-up's event a grown-up's when it moves", s.schedWho({form:{who:"mom"}})==="mom"&&s.schedWho({form:{who:"kid_a"}})==="kid_a"&&s.schedWho({form:{who:"zz"}})==="family"); }

console.log("6. my routines");
{ const P=page(); P.run("function coopsOnDate(){return [];} function tripDay(){return null;} var hrtData={days:{}};\n"+["hrtEvOut","hrtWhy","hrtNoTime"].map(n=>fnIn(HJ,n)).join("\n"));
  P.run('calendarData.events={a:{title:"Work trip",date:"2027-01-04",time:"9 AM",who:"dad"},b:{title:"Zoo day",date:"2027-01-04",time:"",who:"family"},c:{title:"Checkup",date:"2027-01-05",time:"9 AM",who:"mom"}}');
  ok("Just Dad's event does not take her out", P.run('hrtWhy("2027-01-04").length')===0); ok("hers does", P.run('hrtWhy("2027-01-05")[0]')==="Checkup 9 AM");
  ok("the one with no time is named, Dad's never", JSON.stringify(P.run('hrtNoTime("2027-01-04")'))==='["Zoo day"]'); ok("the card says what to tap", /no clock time on your calendar\. Going out for it\? Tap I’m leaving\./.test(HJ)); }

console.log("7. trips");
{ ok("the form saves the car ride as 'ride', and the packing list reads it", /\["ride","🚗","Long car ride"\]/.test(TJ)&&/if\(does\.ride\|\|does\.drive\)\{/.test(PJ));
  const T={tpTid:"t1",tpData:{dates:{t1:{d1:{t:"Pay the rest",on:"2027-01-04",done:true}}}},puts:[],undo:null}; const c=vm.createContext(Object.assign(T,{clone:J,draw(){},trip:id=>id==="t1",toastUndo:(m,f)=>{ T.said=m; T.undo=f; },put:up=>{ T.puts.push(J(up)); for(const p in up){ const a=p.split("/"); if(up[p]===null) delete T.tpData.dates[a[2]][a[3]]; else T.tpData.dates[a[2]][a[3]]=J(up[p]); } return true; }}));
  vm.runInContext(fnIn(TJ,"tpDateDel"),c); vm.runInContext('tpDateDel("d1")',c); ok("✕ takes the date off and says so", !c.tpData.dates.t1.d1&&c.said==="Removed Pay the rest");
  c.tpTid="t2"; c.undo(); ok("↩ Undo puts it back whole, on its own trip, even from another trip's page", JSON.stringify(c.tpData.dates.t1.d1)===JSON.stringify({t:"Pay the rest",on:"2027-01-04",done:true}),c.puts); }

ok("no 🔀 anywhere", SRC.indexOf("\u{1F500}")<0);

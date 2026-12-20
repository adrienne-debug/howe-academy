/*
 * ⏰ EVFAM — a held calendar event during family time (Andrew's report 2026-12-17, another family's mom: "she put an event in
 * today, but she still has family subjects listed on the schedule, even though they're during that time frame"; his pick on the
 * card: "Mark them Missed, like a blockout").
 *   · the family's held event over the block → every copy is MISSED, named by the event, and the date is owed to the make-up by
 *     that subject's own "If a day is missed" setting; nothing moves
 *   · one kid's held event → that kid's copy is OUT, the others run
 *   · an event that does not hold its time (no ⏰ Hold, no length, waiting for Mom, another week) changes nothing
 *   · a checked copy is never out or missed; with no held event everything is the same as without the block
 * Real FAMBLOCK + FAMTOGETHER + FAMBLOCKOUT + EVFAM + FAMLESSONS code and the real evMin / evHeld on stubs (the env() of
 * test_fam_blockout). No real kid or family names matter here: the roster is the fixture's.
 *   run: node test_ev_fam.js
 */
const fs=require("fs"),path=require("path"); const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
const sl=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("slice "+a); return src.slice(i,j); };
const FAM=sl("// FAMBLOCK_START","// FAMBLOCK_END"), TG=sl("// FAMTOGETHER_START","// FAMTOGETHER_END"), BO=sl("// FAMBLOCKOUT_START","// FAMBLOCKOUT_END"), EF=sl("// EVFAM_START","// EVFAM_END"), FL=sl("// FAMLESSONS_START","// FAMLESSONS_END");
const line=name=>{ const a=src.indexOf("\nfunction "+name+"("); if(a<0) throw new Error("fn "+name); return src.slice(a+1,src.indexOf("\n",a+1)); };
const EV=line("evMin")+"\n"+line("evHeld");
let pass=0,fail=0; const ok=(n,c,x)=>{ if(c){pass++;console.log("  ok  - "+n);} else {fail++;console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x)+")":""));} };
const toMin=t=>{ const m=String(t||"").trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i); if(!m) return 0; let h=+m[1]; const ap=(m[3]||"").toUpperCase(); if(ap==="PM"&&h!==12)h+=12; if(ap==="AM"&&h===12)h=0; return h*60+(+m[2]); };
const fromMin=v=>{ let h=Math.floor(v/60),m=v%60; const ap=h>=12?"PM":"AM"; let hh=h%12; if(hh===0)hh=12; return hh+":"+String(m).padStart(2,"0")+" "+ap; };
function env(E,withEv){
  return new Function("toMin","fromMin","E",`
    var rulesData=E.rulesData, currData=E.currData, weekData={tasks:E.tasks||[]}, checked=E.checked||{}, histState={}, WK="week2", db=null, archive={};
    var blockouts=E.blockouts||{}, window={}, SITTER_NAME="Sitter", _todayDay=E.todayDay||"monday", calendarData={events:E.events||{}};
    const ROSTER=["kid_a","kid_b","kid_c","kid_d"], KID_COLOR={}, DAYS_ALL=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];
    function calEvents(){ return (calendarData&&calendarData.events)||{}; }
    function fbArr(v){ if(!v) return v; if(Array.isArray(v)) return v; if(typeof v==="object"){ const k=Object.keys(v); if(k.length&&k.every(x=>/^\\d+$/.test(x))) return k.sort((a,b)=>a-b).map(x=>v[x]); } return v; }
    function cap(s){ return s?s[0].toUpperCase()+s.slice(1):s; } function esc(s){ return String(s==null?"":s).replace(/</g,"&lt;"); }
    function _dryRun(){ return true; } function momHere(){ return true; } function renderAll(){} function dbg(){} function confirm(){ return true; } function alert(){}
    function gwParseDate(s){ const p=s.split("-"); return new Date(+p[0],+p[1]-1,+p[2]); }
    function smapIsKidOff(){ return false; } function coopTimedEndMin(k,ds){ return (E.coop&&E.coop[k+"|"+ds])||0; }
    function planBacked(){ return false; } function cbTodayISO(){ return E.today; } function routineDateISO(d){ return (E.dayISO||{})[d]||null; } var gvShowPast=false;
    var document={getElementById:()=>null};
    const FX_DOW={monday:"Mon",tuesday:"Tue",wednesday:"Wed",thursday:"Thu",friday:"Fri",saturday:"Sat",sunday:"Sun"};
    ${EV}
    ${FAM}
    ${TG}
    ${BO}
    ${withEv?EF:""}
    ${FL}
    return {famLessonMap,famRowHTML,famSiblings,famDefs,famBoState,famBoMissedAt,famBoSig,famBoAll,rd:()=>rulesData,weekData,setEv:e=>{ calendarData={events:e}; },hasEv:typeof evFamBos==="function"};
  `)(toMin,fromMin,E);
}
const SD={defaultStart:"9:00 AM",defaultEnd:"4:00 PM",lunchStart:"12:00 PM",lunchEnd:"1:00 PM"};
const dates=["2026-10-05","2026-10-06","2026-10-07","2026-10-08","2026-10-09","2026-10-12","2026-10-13","2026-10-14","2026-10-15","2026-10-16","2026-10-26","2026-10-27","2026-10-28","2026-10-29","2026-10-30"];
const KIDS=["kid_a","kid_b","kid_c","kid_d"];
const lessons={kid_c:{}}; dates.forEach((d,i)=>lessons.kid_c[i+1]={date:d,week:"Wk "+(i<5?1:i<10?2:3)});
const coop={}; KIDS.forEach(k=>{ coop[k+"|2026-10-08"]=900; coop[k+"|2026-10-15"]=900; });
const HIST=()=>({key:"h",name:"History",minutes:30,pts:20,track:{mode:"week",book:"History Book",startDate:"2026-10-05",startWeek:7,total:34,days:{Mon:"Day 1",Tue:"Day 2",Wed:"Day 3",Thu:"Map work",Fri:"Review"},topics:{}}});
const FT=()=>({name:"Family Time",kids:KIDS,days:["Mon","Tue","Wed","Thu","Fri"],at:"lunch",items:[HIST(),{key:"s",name:"Science",minutes:30},{key:"r",name:"Read Aloud",minutes:20}]});
const WK2={monday:"2026-10-12",tuesday:"2026-10-13",wednesday:"2026-10-14",thursday:"2026-10-15",friday:"2026-10-16"};
// this week's laid cards: History 1:00, Science 1:30, Read Aloud 2:00 — one copy per kid per day (Thu = co-op, no cards)
function weekCards(){ const out=[]; ["monday","tuesday","wednesday","friday"].forEach(dn=>{ [["h","1:00 PM",30],["s","1:30 PM",30],["r","2:00 PM",20]].forEach(([k,tm,dur])=>{ KIDS.forEach(kid=>out.push({id:"w2_"+k+"_"+dn+"_"+kid,who:kid,day:dn,time:tm,dur,famBlock:"ft",famItem:k,title:"🏡 "+k})); }); }); return out; }
const card=(E,k,dn,kid)=>E.weekData.tasks.find(t=>t.id==="w2_"+k+"_"+dn+"_"+kid);
const base=x=>Object.assign({rulesData:{schoolDay:SD,familyBlocks:{ft:FT()}},currData:{subjects:{},lessons},coop,today:"2026-10-12",todayDay:"monday",dayISO:WK2,tasks:weekCards()},x||{});
const TRIP=o=>Object.assign({title:"Train ride",emoji:"🚂",date:"2026-10-12",time:"1:00 PM",mins:60,hold:true,who:"family"},o||{});
const hist=E=>{ const b=E.famDefs().ft; return E.famLessonMap(b,"ft",b.items[0]); };
const allNull=E=>E.weekData.tasks.every(t=>E.famBoState(t)===null);

console.log("1. the family's held event over family time: the block is MISSED, named by the event");
{ const E=env(base({events:{e1:TRIP()}}),true);
  ok("every kid's History (1:00) and Science (1:30) is missed — everyone’s out (Train ride)", KIDS.every(k=>["h","s"].every(i=>{ const s=E.famBoState(card(E,i,"monday",k)); return s&&s.missed==="everyone’s out (Train ride)"; })), E.famBoState(card(E,"h","monday","kid_a")));
  ok("Read Aloud at 2:00 is after the event: it runs", KIDS.every(k=>E.famBoState(card(E,"r","monday",k))===null));
  ok("the other days are untouched", ["tuesday","wednesday","friday"].every(d=>KIDS.every(k=>E.famBoState(card(E,"h",d,k))===null)));
  const row=E.famRowHTML(card(E,"h","monday","kid_a"),false,"kid_a");
  ok("the card says Missed and why, in place of Mom's check-off line", /Missed — everyone’s out \(Train ride\)/.test(row)&&!/Mom checks this off/.test(row), row);
  ok("the date is known as missed; tomorrow is not", E.famBoMissedAt("ft","h","2026-10-12")==="everyone’s out (Train ride)"&&E.famBoMissedAt("ft","h","2026-10-13")==="");
  ok("nothing moved: every card keeps its day and time", JSON.stringify(E.weekData.tasks.map(t=>[t.id,t.day,t.time]))===JSON.stringify(weekCards().map(t=>[t.id,t.day,t.time])));
  ok("setting 'skip' (the default here): nothing is owed", hist(E).owed.length===0);
  const tr=E.rd().familyBlocks.ft.items[0].track; tr.missed="next"; tr.missedFrom="2026-10-12"; const h=hist(E);
  ok("setting 'next day': Monday is owed and lands on Tuesday", JSON.stringify(h.owed)===JSON.stringify(["2026-10-12"])&&h.madeUp["2026-10-13"]==="2026-10-12", [h.owed,h.madeUp]);
  ok("an event from 1:45 takes Science but not History", (()=>{ const E2=env(base({events:{e1:TRIP({time:"1:45 PM"})}}),true); return E2.famBoState(card(E2,"h","monday","kid_a"))===null&&!!E2.famBoState(card(E2,"s","monday","kid_a")); })());
  ok("an event on Wednesday misses Wednesday, not today", (()=>{ const E2=env(base({events:{e1:TRIP({date:"2026-10-14"})}}),true); return E2.famBoState(card(E2,"h","monday","kid_a"))===null&&!!(E2.famBoState(card(E2,"h","wednesday","kid_a"))||{}).missed; })());
}
console.log("2. one kid's held event: that kid is OUT, the block runs for the others");
{ const E=env(base({events:{e1:TRIP({title:"Dentist",who:"kid_c"})}}),true);
  ok("kid_c's History is Out — Dentist, not missed", JSON.stringify(E.famBoState(card(E,"h","monday","kid_c")))===JSON.stringify({out:"Dentist"}), E.famBoState(card(E,"h","monday","kid_c")));
  ok("the other three are normal", ["kid_a","kid_b","kid_d"].every(k=>E.famBoState(card(E,"h","monday",k))===null)&&E.famBoMissedAt("ft","h","2026-10-12")==="");
  ok("the card reads 'Out — Dentist'", /Out — Dentist/.test(E.famRowHTML(card(E,"h","monday","kid_c"),false,"kid_c")));
  ok("Mom's one check skips the kid who is out", E.famSiblings(card(E,"h","monday","kid_a")).map(t=>t.who).sort().join()==="kid_b,kid_d");
}
console.log("3. an event that does not hold its time changes nothing");
{ const none=(n,ev)=>{ const E=env(base({events:ev}),true); ok(n, allNull(E)&&E.famBoAll().length===0, E.famBoAll()); };
  none("no ⏰ Hold (only a start and an end)",{e1:TRIP({hold:undefined})});
  none("Hold on but no length",{e1:TRIP({mins:undefined})});
  none("Hold on but a time the app can't read",{e1:TRIP({time:"after lunch"})});
  none("a kid's request still waiting for Mom",{e1:TRIP({pending:true})});
  none("an event in another week",{e1:TRIP({date:"2026-10-19"})});
  none("an event for someone who is not the family or a kid",{e1:TRIP({who:"grandma"})});
  none("an evening event with no overlap is listed but hits nothing — here: no events at all",{});
  const E=env(base({events:{e1:TRIP({time:"6:00 PM"})}}),true);
  ok("a held evening event touches no family card", allNull(E));
}
console.log("4. a checked copy happened; and a tree without the block is unchanged");
{ const E=env(base({events:{e1:TRIP()},checked:{w2_h_monday_kid_a:"1:20 PM"}}),true);
  ok("the checked copy is never out or missed", E.famBoState(card(E,"h","monday","kid_a"))===null);
  ok("…and the others read out, not missed (it happened)", E.famBoState(card(E,"h","monday","kid_b")).missed===undefined&&E.famBoMissedAt("ft","h","2026-10-12")==="");
  const B=env(base({events:{e1:TRIP()}}),false);
  ok("without EVFAM the same event marks nothing (what she saw)", !B.hasEv&&allNull(B));
  const A=env(base({events:{}}),true), sig0=A.famBoSig(); A.setEv({e1:TRIP()});
  ok("the lesson map's memo sees a held event come and go", A.famBoSig()!==sig0&&(A.setEv({}),A.famBoSig()===sig0));
}
console.log("5. the block itself");
{ ok("derived only: EVFAM writes nothing", !/\bdb\b|\.set\(|\.update\(|\.remove\(/.test(EF));
  ok("FAMBLOCKOUT reads it in its list and its memo key", /concat\(typeof evFamBos==="function"\?evFamBos\(\):\[\]\)/.test(BO)&&/JSON\.stringify\(evFamBos\(\)\)/.test(BO));
  const CHAIN=require("./test_fixtures/control_chain.js");
  ok("its fixture is in the control chain and takes the feature out whole", !/EVFAM|evFamBos/.test(require("./test_fixtures/ev_fam_out.js").out(src))&&(typeof CHAIN.files!=="function"||CHAIN.files().indexOf("ev_fam_out.js")>=0));
}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

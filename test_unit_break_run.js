/*
 * 🏖 UNITBREAK — a unit can keep going on a break (her words 2026-12-02: "the Thanksgiving unit and all the units need something that
 * says to do during the break … a bypass option for it to still be on the calendar during the break … maybe it doesn't have a set
 * time"). Step 1: the switch, the "Still going this break" part on three break screens, Mom's ticks and "Done for today".
 *
 * The WHOLE app runs in the vm sandbox of test_demo_week.js on a synthetic family, twice: THIS tree, and a CONTROL = this tree with
 * the UNITBREAK block removed and every tagged hook line put back (each before/after pair found exactly once; the control is
 * asserted to lack the feature). No origin/main is read. A made-up 6-day in-order unit runs as a Family Time item for kid_a and
 * kid_b (block days Mon–Thu). The calendar: a one-day holiday added on Wed 11/11 after week 1 was built (pause "chores"), a weekend
 * holiday (Sat 11/14–Sun 11/15) and a full break week Mon 11/16–Fri 11/20 (pause "school", no week record).
 * No kid or family names: the fixture is synthetic.   run: node test_unit_break_run.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
// 🎯 ACTTIME (2026-12-04, Activity time): its block and its whole tagged lines are taken out first, and this tree's world runs that
// copy (test_activity_time.js covers it — its break-day part asks this feature's ubrBreakDay).
function noAct(s){ const i=s.indexOf("// ACTTIME_START"), j=s.indexOf("// ACTTIME_END\n"); if(i<0||j<i||s.indexOf("// ACTTIME_START",i+1)>=0) throw new Error("ACTTIME block not found once");
  return (s.slice(0,i)+s.slice(j+"// ACTTIME_END\n".length)).replace(/^[^\n]*\/\/ ACTTIME: [^\n]*\n/gm,""); }
// 🏖 UNITBREAK2 (2026-12-04, step 2: a break-day time) is taken out too, so step 1 is read as it was (test_unit_break_time.js covers it).
const SRC=require(path.join(__dirname,"test_fixtures","unit_break2_out.js")).out(noAct(fs.readFileSync(INDEX,"utf8")));

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
function firstDiff(a,b){ let i=0; while(i<a.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-120),i+160)+"  ≠  …"+b.slice(Math.max(0,i-120),i+160); }

// ── the control: the block out, every hook back ──
const B0=SRC.indexOf("// UNITBREAK_START"), B1=SRC.indexOf("// UNITBREAK_END\n");
const BLOCK=(B0>=0&&B1>B0)?SRC.slice(B0,B1+"// UNITBREAK_END\n".length):"";
const CHANGES=[
  ["block","// UNITWEEKSW_END\n","// UNITWEEKSW_END\n"+BLOCK],
  ["switch","    if(typeof uwSwHtml===\"function\") h+=uwSwHtml(u);   // UNITWEEKSW: 📅 This week list switch, under 📓 Include in notebooks\n",
   "    if(typeof uwSwHtml===\"function\") h+=uwSwHtml(u);   // UNITWEEKSW: 📅 This week list switch, under 📓 Include in notebooks\n    if(typeof ubrSwHtml===\"function\") h+=ubrSwHtml(u);   // UNITBREAK: 🏖 Keep going on breaks (an in-order Family Time unit)\n"],
  ["schedule","      '<span style=\"font-size:13px;font-weight:700;color:#166534\">'+resumeTxt+'</span></div>':'')+\n    '</div>';\n}\n",
   "      '<span style=\"font-size:13px;font-weight:700;color:#166534\">'+resumeTxt+'</span></div>':'')+\n    ((typeof ubrHTML===\"function\"&&(brk.type===\"holiday\"||brk.type===\"vacation\"))?ubrHTML(\"sched\",kid):\"\")+   // UNITBREAK: a unit still going this break, inside the break card\n    '</div>';\n}\n"],
  ["agenda","  return brkTodayLineHTML()+rest;\n",
   "  rest=((typeof ubrHTML===\"function\")?ubrHTML(\"agenda\",who):\"\")+rest;   // UNITBREAK: a unit still going this break, under the line\n  return brkTodayLineHTML()+rest;\n"],
  ["kc","'No school today \\u2014 '+esc(_brk.name)+' \\u{1F389}'):'No school cards today \\u{1F389}')+'</div>';   // 📅 BWNOWEEK: no break behind it — her answer 1's words alone\n",
   "'No school today \\u2014 '+esc(_brk.name)+' \\u{1F389}'):'No school cards today \\u{1F389}')+'</div>';   // 📅 BWNOWEEK: no break behind it — her answer 1's words alone\n      if(typeof ubrHTML===\"function\") h+=ubrHTML(\"kc\",k);   // UNITBREAK: a unit still going this break (names only, no buttons)\n"],
];
function strip(src){
  for(let i=CHANGES.length-1;i>=0;i--){ const [w,o,n]=CHANGES[i]; if(count(src,n)!==1) throw new Error("change "+w+" not found once"); src=src.split(n).join(o); }
  return src;
}
console.log("the change is where it should be");
ok("the UNITBREAK block is in index.html once, citing her words and 2026-12-02",BLOCK.length>2000&&count(SRC,"// UNITBREAK_START")===1&&count(SRC,"// UNITBREAK_END")===1&&/2026-12-02/.test(BLOCK.split("\n")[0])&&BLOCK.indexOf("bypass option")>0);
ok("every change is in index.html exactly once ("+CHANGES.length+")",CHANGES.every(c=>count(SRC,c[2])===1));
const BASE=strip(SRC);
ok("the control really lacks the feature: no UNITBREAK, no ubr* function, no breakRun / breakDone, and the file is shorter",BASE.indexOf("UNITBREAK")<0&&!/\bubr[A-Z]\w*\(/.test(BASE)&&BASE.indexOf("breakRun")<0&&BASE.indexOf("breakDone")<0&&BASE.length<SRC.length);
ok("…and every old line is back exactly once",CHANGES.every(c=>count(BASE,c[1])===1));
ok("every hook is one whole line tagged \"// UNITBREAK:\" (other features' byte-identical guards can drop them)",CHANGES.slice(1).every(c=>{ const a=c[1].split("\n"), b=c[2].split("\n"), add=b.filter(l=>a.indexOf(l)<0); return add.length===1&&/\/\/ UNITBREAK: /.test(add[0])&&b.filter(l=>l!==add[0]).join("\n")===c[1]; }));
{ const hooks=CHANGES.slice(1).map(c=>c[2].replace(c[1].replace(/\n$/,""),"")).join("\n");
  ok("the hooks write nothing (no db, storage, set/update/remove)",!/\bdb\b|HA_LS|\.set\(|\.update\(|\.remove\(|\.transaction\(/.test(hooks)); }
{ const writes=(BLOCK.match(/db\.ref\("[^"]*"[^)]*\)\.(set|update|remove|transaction)/g)||[]);
  ok("the block's own saves: two targeted leaves, unitStudies/<id>/breakRun and unitStudies/<id>/breakDone (the place goes through famProgBump)",
    writes.length===3&&writes.every(w=>/^db\.ref\("unitStudies\/"\+uid\+"\/(breakRun|breakDone)"\)\.set$/.test(w))&&BLOCK.indexOf("famProgBump(x.at.id,x.at.key,1)")>0&&BLOCK.indexOf("famProgBump(x.at.id,x.at.key,-1)")>0,writes);
  ok("…every save is behind ubrLive() (db && !_dryRun()) and every tap/switch asks momHere() first",count(BLOCK,"if(ubrLive()) db.ref(")===3&&/function ubrLive\(\)\{ return !!\(typeof db!=="undefined"&&db\)&&!\(typeof _dryRun==="function"&&_dryRun\(\)\); \}/.test(BLOCK)
    &&["ubrActTap","ubrDone","ubrUndo","ubrToggle"].every(f=>new RegExp("function "+f+"\\([^)]*\\)\\{\\s*if\\(!\\(typeof momHere===\"function\"&&momHere\\(\\)\\)").test(BLOCK)));
  const code=BLOCK.split("\n").filter(l=>!/^\s*\/\//.test(l)).join("\n");
  ok("no week, scheduler, sweep or projection code is touched: the block's code calls none of their writers",code.length>4000&&!/relayWeek|weekData|WK\+|mlEveningSweep|wkProj|WKPROJ|WKVIEW|uftWrite|famWrite|famProgSet|smapIsOff|uftOnDay\(|famKidIn/.test(code)); }
const BASE_PATH=path.join(os.tmpdir(),"unit_break_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);
const NOW_PATH=path.join(os.tmpdir(),"unit_break_now_"+process.pid+".html");   // 🎯 ACTTIME: this tree without it
fs.writeFileSync(NOW_PATH,SRC);

// ── the made-up family's unit ──
const UID="u_harvest";
const DAYS=[
  {id:"d1",n:1,t:"Arrival",read:{mode:"mom",what:"Chapter one"},res:{books:[{title:"The Long Field",by:"A. Writer"}],links:[{label:"Field video",url:"https://example.com/field"}]},cards:[{deck:"hv",names:["Corn","Squash"]}],nb:{activity:"a1"}},
  {id:"d2",n:2,t:"The garden",cards:[{deck:"hv",names:["Beans"]}],nb:{activity:"a2"}},
  {id:"d3",n:3,t:"Bread day",read:{mode:"listen",what:"A bread song"},res:{books:[{title:"Grain to Loaf"}]},cards:[{deck:"hv",names:["Wheat","Oven"]}],nb:{activity:"a3"}},
  {id:"d4",n:4,t:"Thank-you notes",cards:[{deck:"hv",names:["Letter"]}],nb:{activity:"a4"}},
  {id:"d5",n:5,t:"The table",cards:[{deck:"hv",names:["Platter"]}]},
  {id:"d6",n:6,t:"Feast",cards:[{deck:"hv",names:["Pie"]}]}];
const CARDS=[["Corn",1],["Squash",1],["Beans",2],["Wheat",3],["Oven",3],["Letter",4],["Platter",5],["Pie",6]].map(([name,ch])=>({name,ch,answer:name}));
function fixture(cal){
  const d=JSON.parse(JSON.stringify(FX.db));
  d.unitStudies={[UID]:{id:UID,title:"Harvest Unit",emoji:"\u{1F33D}",enrolled:{kid_a:true,kid_b:true},track:{mode:"seq",days:DAYS},
    activities:{a1:{key:"a1",title:"Make a paper hat",day:1,points:5},a2:{key:"a2",title:"Plant a seed cup",day:2,points:4},a3:{key:"a3",title:"Knead the dough",day:3,points:6},a3b:{key:"a3b",title:"Draw the loaf",day:3,points:2},a4:{key:"a4",title:"Write a note",day:4,points:3}},
    decks:[{key:"hv",name:"Harvest",cards:CARDS}]},
    u_week:{id:"u_week",title:"Weekly Unit",enrolled:{kid_a:true,kid_b:true},track:{mode:"week",days:[{id:"w1",n:1,wk:1,role:"Read",t:"One"}]}},
    u_solo:{id:"u_solo",title:"Solo Unit",enrolled:{kid_c:true},track:{mode:"seq",days:[{id:"s1",n:1,t:"Solo one"}]}}};
  d.config.rules.familyBlocks={fbU:{name:"Unit time",kids:["kid_a","kid_b"],days:["Mon","Tue","Wed","Thu"],at:"1:00 PM",
      items:[{key:"iu",name:"Harvest Unit",minutes:30,track:{mode:"seq",startDate:"2026-11-09",list:DAYS.map(x=>({t:"Day "+x.n+" \u2014 "+x.t,n:1,u:{id:UID,d:x.id}}))}}]},
    fbW:{name:"Week time",kids:["kid_a","kid_b"],days:["Fri"],at:"2:00 PM",items:[{key:"iw",name:"Weekly Unit",minutes:20,track:{mode:"week",startDate:"2026-11-09",startWeek:1,total:4,days:{Fri:"Read"},unit:{id:"u_week",fromWeek:1}}}]}};
  d.curriculum.subjects=d.curriculum.subjects||{}; d.curriculum.subjects.kid_c=d.curriculum.subjects.kid_c||{};
  d.curriculum.subjects.kid_c.solo_unit={display:"Solo Unit",name:"Solo Unit",minutes:20,unit:{id:"u_solo"},days:["Mon"]};
  Object.assign(d.calendar,JSON.parse(JSON.stringify(cal||{})));
  return d;
}
const CAL={holidays:{hw:{name:"Long Weekend",start:"2026-11-14",end:"2026-11-15",pause:"school"},hb:{name:"Harvest Break",start:"2026-11-16",end:"2026-11-20",pause:"school"}}};

async function world(o){
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const db=S.makeDb(fixture(CAL),clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  let seed=4242; const M=Object.create(Math); M.random=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const A=S.bootDevice({name:o.name,dev:"dev_a",db,clock,sched,family:FX.family,indexPath:o.base?BASE_PATH:NOW_PATH,globals:{Math:M}});
  A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  const W={A,db,clock,flush,R:e=>A.run(e),wk:()=>db.get("ha_active_wk")||A.get("WK")};
  W.roll=async iso=>{ clock.now=hm(iso,0,0)+30000; A.fn("dayRollCheck")(); await flush(90000); };
  W.at=async(iso,h,m)=>{ clock.now=hm(iso,h,m); await flush(2000); };
  W.R('__HARNESS_NO_RENDER=true; tab="kids";');
  W.done=()=>((db.get("famProgress/fbU/iu")||{}).done|0);
  W.writes=async expr=>{ const m=db.log.length; const v=W.R(expr); await flush(3000); return {v:v,w:db.log.slice(m).map(l=>l.op+" "+l.path)}; };
  return W;
}
// every break screen, drawn as the app draws it (Mom mode as set by the caller)
const PROBE=`(function(){
  var out={}, sv0={kid:kid,day:day,tab:tab};
  try{
    var S=function(k){ var el={innerHTML:""}; kid=k; renderSchedule(el,{kc:true}); return el.innerHTML; };
    out.sched=S("all"); out.schedA=S("kid_a"); out.schedC=S("kid_c");
    kid=sv0.kid; day=sv0.day;
    out.mom=mpSchAgendaHTML("mom",mdTodayName()); out.all=mpSchAgendaHTML("all",mdTodayName()); out.agC=mpSchAgendaHTML("kid_c",mdTodayName());
    out.dad=(function(){ var el={innerHTML:""}; renderDadAll(el); return el.innerHTML; })();
    ["kid_a","kid_b","kid_c"].forEach(function(k){ out["kc_"+k]=kcSchoolHTML(k); });
  }finally{ kid=sv0.kid; day=sv0.day; tab=sv0.tab; }
  return JSON.stringify(out);
})()`;
const probe=(W,mom)=>{ W.R(mom?"haMomOn()":"haMomOff()"); const o=JSON.parse(W.R(PROBE)); W.R("haMomOn()"); return o; };
const SCREENS=["sched","schedA","mom","all","dad","kc_kid_a","kc_kid_b"];
const has=(h)=>h.indexOf('data-ubr="')>=0;
const partOf=h=>{ const i=h.indexOf('<div data-ubr="'); if(i<0) return ""; let d=0, j=i; const re=/<div\b|<\/div>/g; re.lastIndex=i; let m; while((m=re.exec(h))){ d+=m[0]==="</div>"?-1:1; if(!d){ j=m.index+6; break; } } return h.slice(i,j); };
const tagsBalanced=h=>["div","span","button","a"].every(t=>count(h,"<"+t+">")+count(h,"<"+t+" ")===count(h,"</"+t+">"));
const shows=(o,keys)=>(keys||SCREENS).every(k=>has(o[k]));
const showsNone=o=>Object.keys(o).every(k=>!has(o[k]));
const setSwitch=(W,on)=>W.R('(function(){ var u=unitStudies["'+UID+'"]; if('+on+') u.breakRun=true; else delete u.breakRun; })()');

(async function(){
  const N=await world({name:"this tree"}), C=await world({name:"control",base:true});
  console.log("the world: week 1 is built; the unit runs Mon–Thu for kid_a and kid_b");
  ok("both worlds: week 1 on the board with the unit's cards",[N,C].every(W=>W.wk()==="week1"&&W.R('weekData.tasks.filter(function(t){ return t.famBlock==="fbU"; }).length')>0));
  ok("the unit's item is in order (seq) and points at the unit",N.R('JSON.stringify(ubrItem("'+UID+'")&&[ubrItem("'+UID+'").id,ubrItem("'+UID+'").key])')==='["fbU","iu"]');

  // ── 1 · the switch ──
  console.log("1 · the switch on the unit's page");
  ok("an in-order Family Time unit gets the switch (Mom), OFF by default, in plain words",(function(){ const h=N.R('ubrSwHtml(unitStudies["'+UID+'"])'); return /data-ubrsw="1"/.test(h)&&h.indexOf("\u{1F3D6} Keep going on breaks")>0&&h.indexOf("\u25CB Off")>0&&h.indexOf("\u00B7 off")>0; })());
  ok("a week-by-week unit and a one-kid unit get no switch in this step",N.R('ubrSwHtml(unitStudies.u_week)')===""&&N.R('ubrSwHtml(unitStudies.u_solo)')==="");
  ok("not Mom: no switch",N.R('(function(){ haMomOff(); var h=ubrSwHtml(unitStudies["'+UID+'"]); haMomOn(); return h; })()')==="");
  { const r=await N.writes('(function(){ haMomOff(); var x=ubrToggle("'+UID+'"); haMomOn(); return x; })()');
    ok("not Mom: the toggle refuses and writes nothing",r.v===false&&r.w.length===0&&!N.R('unitStudies["'+UID+'"].breakRun'),r); }
  { N.R('HA_LS.setItem("ha_dryrun","1")'); const r=await N.writes('ubrToggle("'+UID+'")'); N.R('HA_LS.removeItem("ha_dryrun")');
    ok("dry run: on in memory only, nothing written",r.v===true&&r.w.length===0&&N.R('unitStudies["'+UID+'"].breakRun===true'),r);
    setSwitch(N,false); }
  { const r=await N.writes('ubrToggle("'+UID+'")');
    ok("Mom, live: ONE targeted leaf, set unitStudies/"+UID+"/breakRun = true",r.v===true&&r.w.length===1&&r.w[0]==="set unitStudies/"+UID+"/breakRun"&&N.db.get("unitStudies/"+UID+"/breakRun")===true,r);
    ok("…the unit page shows it on",N.R('ubrSwHtml(unitStudies["'+UID+'"])').indexOf("\u2713 On")>0);
    const r2=await N.writes('ubrToggle("'+UID+'")');
    ok("off again: the leaf is removed (one set to null), nothing else",r2.w.length===1&&r2.w[0]==="set unitStudies/"+UID+"/breakRun"&&N.db.get("unitStudies/"+UID+"/breakRun")===null&&!N.R('"breakRun" in unitStudies["'+UID+'"]'),r2);
    await N.writes('ubrToggle("'+UID+'")'); }
  C.R('db.ref("unitStudies/'+UID+'/breakRun").set(true)'); await C.flush(3000);
  ok("the switch is on (from here on) in this tree's data; the control is given the same leaf",N.db.get("unitStudies/"+UID+"/breakRun")===true&&C.R('unitStudies["'+UID+'"].breakRun===true'));

  // ── 2 · a normal school day: nothing, identical to the control ──
  for(const W of [N,C]){ W.R('famProgSet("fbU","iu",1)'); await W.roll("2026-11-09"); await W.roll("2026-11-10"); await W.at("2026-11-10",10,30); }
  console.log("2 · a normal school day (Tue 11/10), switch on");
  { const n=probe(N,true), c=probe(C,true); ok("no part anywhere, and every screen is identical to the control",showsNone(n)&&JSON.stringify(n)===JSON.stringify(c),firstDiff(JSON.stringify(n),JSON.stringify(c))); }

  // ── 3 · a one-day holiday added inside the school week (pause "chores") ──
  await N.roll("2026-11-11"); await C.roll("2026-11-11");
  for(const W of [N,C]){ W.R('calendarData.holidays.h1={name:"Teacher Day",date:"2026-11-11",pause:"chores"}'); await W.at("2026-11-11",10,30); }
  console.log("3 · a single break day inside a school week (Wed 11/11, pause \"chores\", the week is on the board)");
  ok("(set-up) Wednesday is a break, week 1 is on the board, the unit's place is 1 done",N.R("schoolOffToday()")&&N.wk()==="week1"&&N.done()===1);
  { const w0=N.db.log.length; const n=probe(N,true), c=probe(C,true);
    ok("drawing the break screens writes nothing",N.db.log.length===w0,N.db.log.slice(w0).map(l=>l.op+" "+l.path));
    ok("the part shows on the Schedule's break card, Mom's and Dad's agenda and Kids' Corner (kid_a, kid_b)",shows(n),SCREENS.filter(k=>!has(n[k])));
    ok("…not for a kid who isn't in the unit (kid_c: Kids' Corner, his Schedule, his agenda)",!has(n.kc_kid_c)&&!has(n.schedC)&&!has(n.agC));
    ok("…the control has none of it",showsNone(c));
    const p=partOf(n.mom);
    ok("it names the unit and its NEXT day with no time: \u201c\u{1F3D6} Still going this break \u2026 \u{1F33D} Harvest Unit \u2026 Day 2 \u2014 The garden \u00B7 2 of 6 \u00B7 no set time\u201d",
      p.indexOf("\u{1F3D6} Still going this break")>0&&p.indexOf("Harvest Unit")>0&&p.indexOf("Day 2 \u2014 The garden")>0&&p.indexOf("2 of 6 \u00B7 no set time")>0&&!/\d{1,2}:\d{2}\s*[AP]M/.test(p),p);
    ok("…its activity and the cards it opens",p.indexOf("\u{1F3A8} Plant a seed cup")>0&&p.indexOf("\u{1F0CF} New cards: Beans")>0);
    ok("Mom sees a tick chip per enrolled kid and \u201c\u2713 Done for today\u201d",count(p,'data-ubr-actkid="')===2&&p.indexOf('data-ubr-donebtn="1"')>0&&p.indexOf("\u2713 Done for today")>0);
    ok("taking the part out leaves the screen exactly the control's (Mom's agenda, the Schedule, Kids' Corner)",["mom","sched","kc_kid_a","dad"].every(k=>n[k].replace(partOf(n[k]),"")===c[k]),["mom","sched","kc_kid_a","dad"].map(k=>n[k].replace(partOf(n[k]),"")===c[k]));
    ok("Kids' Corner: the day and the activity names, no buttons at all in the part",(function(){ const q=partOf(n.kc_kid_a); return q.indexOf("Plant a seed cup")>0&&q.indexOf("<button")<0&&q.indexOf("onclick")<0; })());
    ok("all screens: balanced tags",SCREENS.every(k=>tagsBalanced(n[k])));
    const k=probe(N,false);
    ok("not Mom (a kid's or Dad's device): the part shows, with no buttons",shows(k,["sched","mom","dad","kc_kid_a"])&&["sched","mom","dad","kc_kid_a"].every(x=>partOf(k[x]).indexOf("<button")<0)); }
  { setSwitch(N,false); setSwitch(C,false); const n=probe(N,true), c=probe(C,true);
    ok("switch OFF on the same break day: every screen identical to the control",JSON.stringify(n)===JSON.stringify(c),firstDiff(JSON.stringify(n),JSON.stringify(c)));
    setSwitch(N,true); setSwitch(C,true); }

  // ── 4 · ticks and "Done for today" ──
  console.log("4 · Mom's ticks and \u201cDone for today\u201d (Wed 11/11)");
  { N.R('var __uad=[]; var __uadO=unitActivityDone; unitActivityDone=function(a,b,c){ __uad.push([a,b,c].join("|")); return __uadO.apply(this,arguments); };');
    const r=await N.writes('ubrActTap("'+UID+'","kid_a","a2")');
    ok("a tick goes through unitActivityDone (the Units page's own \u2713): the same log leaf and the same points",r.v===true&&N.R('__uad.join()')===UID+"|kid_a|a2"&&r.w.indexOf("set unitStudies/"+UID+"/activityLog/kid_a/a2")>=0&&N.db.get("unitStudies/"+UID+"/activityLog/kid_a/a2").points===4,r);
    ok("…the chip now shows \u2713 for kid_a",/data-ubr-actkid="kid_a"[^>]*>[^<]*\u2713/.test(partOf(probe(N,true).mom)));
    const r2=await N.writes('ubrActTap("'+UID+'","kid_a","a2")');
    ok("tapping again undoes it the existing way (the log leaf removed)",r2.v===true&&N.db.get("unitStudies/"+UID+"/activityLog/kid_a/a2")===null&&r2.w.indexOf("remove unitStudies/"+UID+"/activityLog/kid_a/a2")>=0,r2);
    const r3=await N.writes('(function(){ haMomOff(); var x=ubrActTap("'+UID+'","kid_a","a2"); haMomOn(); return x; })()');
    ok("not Mom: no tick, no write",r3.v===false&&r3.w.length===0);
    N.R('unitActivityDone=__uadO;'); }
  { N.R('masteryData.kid_a_settings=masteryData.kid_a_settings||{}; masteryData.kid_a_settings.cat_gate=Object.assign({},masteryData.kid_a_settings.cat_gate,{hv:{fam:"fbU",item:"iu"}});');
    const g0=N.R('psGateUpto("kid_a","hv")');
    const r=await N.writes('ubrDone("'+UID+'")');
    ok("\u201cDone for today\u201d: the place moves on by ONE through famProgBump (a transaction on famProgress/fbU/iu/done) + one leaf breakDone",r.v===true&&N.done()===2&&JSON.stringify(r.w)===JSON.stringify(["tx famProgress/fbU/iu/done","set unitStudies/"+UID+"/breakDone"])&&JSON.stringify(N.db.get("unitStudies/"+UID+"/breakDone"))==='{"d":"2026-11-11","from":1}',r);
    ok("the drill gate opens the next day's cards: psGateUpto 1 → 2 (Beans, ch 2, opens)",g0===1&&N.R('psGateUpto("kid_a","hv")')===2,[g0,N.R('psGateUpto("kid_a","hv")')]);
    const r2=await N.writes('ubrDone("'+UID+'")');
    ok("only once a day: a second tap does nothing",r2.v===false&&r2.w.length===0&&N.done()===2);
    const p=partOf(probe(N,true).mom);
    ok("after it the part still shows the day just done with \u201cDone for today \u2713\u201d and \u21A9 Undo (no Done button)",p.indexOf("Day 2 \u2014 The garden")>0&&p.indexOf("Done for today \u2713")>0&&p.indexOf('data-ubr-undo="1"')>0&&p.indexOf('data-ubr-donebtn')<0,p);
    ok("…Kids' Corner says \u201cDone for today \u2713\u201d too, still no buttons",(function(){ const q=partOf(probe(N,false).kc_kid_a); return q.indexOf("Done for today \u2713")>0&&q.indexOf("<button")<0; })());
    const r3=await N.writes('ubrUndo("'+UID+'")');
    ok("\u21A9 Undo: back by one (the same transaction), the leaf removed",r3.v===true&&N.done()===1&&JSON.stringify(r3.w)===JSON.stringify(["tx famProgress/fbU/iu/done","set unitStudies/"+UID+"/breakDone"])&&N.db.get("unitStudies/"+UID+"/breakDone")===null,r3);
    ok("…and the Done button is back",partOf(probe(N,true).mom).indexOf('data-ubr-donebtn="1"')>0);
    const r4=await N.writes('(function(){ haMomOff(); var x=ubrDone("'+UID+'"); haMomOn(); return x; })()');
    ok("not Mom: Done refuses, no write",r4.v===false&&r4.w.length===0&&N.done()===1);
    N.R('HA_LS.setItem("ha_dryrun","1")'); const r5=await N.writes('ubrDone("'+UID+'")');
    ok("dry run: Done writes nothing (the place moves in this tab's memory only, as famProgBump always does)",r5.v===true&&r5.w.length===0&&N.R('famDoneN("fbU","iu")')===2&&N.done()===1,r5);
    const r5u=await N.writes('ubrUndo("'+UID+'")'); N.R('HA_LS.removeItem("ha_dryrun")');
    ok("dry run: Undo writes nothing either; memory back to 1",r5u.v===true&&r5u.w.length===0&&N.R('famDoneN("fbU","iu")')===1&&N.done()===1,r5u);
    const r6=await N.writes('ubrDone("'+UID+'")'); ok("Done for real (place 2)",r6.v===true&&N.done()===2); }
  { const r=await N.writes('ubrUndo("'+UID+'")'); await N.writes('ubrDone("'+UID+'")');
    ok("undo then done again on the same day: still exactly one sitting counted",r.v===true&&N.done()===2); }
  ok("the board's Thursday card now names Day 3 (the lesson map reads the place)",N.R('(function(){ var t=weekData.tasks.find(function(t){ return t.famBlock==="fbU"&&t.who==="kid_a"&&t.day==="thursday"; }); return t?famLessonFor(t):"none"; })()')==="Day 3 \u2014 Bread day");
  ok("nothing is owed and the week's cards are the control's (same ids, days, times)",N.R('famLessonMap(famDefs().fbU,"fbU",famDefs().fbU.items[0]).owed.length')===0
    &&N.R('JSON.stringify(weekData.tasks.filter(function(t){ return t.famBlock; }).map(function(t){ return t.id+t.day+t.time; }).sort())')===C.R('JSON.stringify(weekData.tasks.filter(function(t){ return t.famBlock; }).map(function(t){ return t.id+t.day+t.time; }).sort())'));

  // ── 5 · Thursday 11/12 (school, the card) — Friday 11/13 normal day off for the block ──
  for(const W of [N,C]){ delete W.R("calendarData").holidays.h1; }
  await N.roll("2026-11-12"); await C.roll("2026-11-12");
  { const n=probe(N,true), c=probe(C,true), a=JSON.stringify(n), b=JSON.stringify(c), lift=a.split("Day 3 \u2014 Bread day").join("Day 2 \u2014 The garden");
    ok("Thu 11/12, a school day: no part; the card names Day 3 here (Day 2 was done on the break) and Day 2 in the control",showsNone(n)&&count(a,"Day 3 \u2014 Bread day")>0&&count(b,"Day 3 \u2014 Bread day")===0);
    ok("…and that label is the ONLY difference from the control on every screen",lift===b,firstDiff(lift,b)); }
  // Mom checks Thursday's card as usual (the existing path): Day 3 done → place 3
  N.R('famProgBump("fbU","iu",1)'); C.R('famProgBump("fbU","iu",1)'); await N.flush(3000); await C.flush(3000);
  // ── 6 · the weekend holiday: not a school weekday ──
  await N.roll("2026-11-14"); await C.roll("2026-11-14"); await N.at("2026-11-14",10,0);
  console.log("5 · a weekend holiday (Sat 11/14)");
  ok("(set-up) Saturday is a break",N.R("!!scheduleBreakToday()"));
  { const n=probe(N,true); ok("a weekend break day: no part",showsNone(n));
    N.R('var __bd=famDefs().fbU.days; delete famDefs().fbU.days;');
    ok("…even with a block that lists no days (runs any day): Saturday is not a school weekday",showsNone(probe(N,true)));
    N.R('famDefs().fbU.days=__bd;'); }

  // ── 7 · the full break week ──
  await N.roll("2026-11-15"); await C.roll("2026-11-15"); await N.roll("2026-11-16"); await C.roll("2026-11-16"); await N.at("2026-11-16",10,0); await C.at("2026-11-16",10,0);
  console.log("6 · a full break week (Mon 11/16, pause \"school\", no week record)");
  ok("(set-up) Monday is a break and the board holds no week for it",N.R("!!scheduleBreakToday()&&schoolOffToday()&&!boardWeekIsThisWeek()"));
  ok("(set-up) the place is 3 here (Day 1, Day 2 on break Wednesday, Day 3 on Thursday's card) and 2 in the control (no break day)",N.done()===3&&C.done()===2,[N.done(),C.done()]);
  { const n=probe(N,true), c=probe(C,true);
    ok("the part shows on every break screen, naming Day 4 \u2014 Thank-you notes",shows(n)&&partOf(n.mom).indexOf("Day 4 \u2014 Thank-you notes")>0&&partOf(n.kc_kid_b).indexOf("Write a note")>0);
    ok("…the control shows none",showsNone(c));
    const h=N.R("JSON.stringify(calendarData.holidays.hb)"); N.R('calendarData.holidays.hb.pause="chores"');
    ok("pause \"chores\" on the same week: still shows",shows(probe(N,true)));
    N.R('calendarData.holidays.hb.pause="all"');
    { const a=probe(N,true), b=(C.R('calendarData.holidays.hb.pause="all"'),probe(C,true)); ok("pause \"all\": no part — identical to the control",showsNone(a)&&JSON.stringify(a)===JSON.stringify(b),firstDiff(JSON.stringify(a),JSON.stringify(b))); C.R('calendarData.holidays.hb.pause="school"'); }
    N.R('calendarData.holidays.hb.pause="school"; calendarData.vacations=calendarData.vacations||{}; calendarData.vacations.tz={name:"Road Trip",start:"2026-11-16",end:"2026-11-17",pause:"trip"}; _tripM={};');
    { const a=probe(N,true); ok("a trip day (tripDay(today) set, the holiday still \"school\"): no part",!!N.R('tripDay("2026-11-16")')&&showsNone(a)); }
    N.R('delete calendarData.vacations.tz; calendarData.vacations.ty={name:"Short Trip",start:"2026-11-13",end:"2026-11-15",pause:"trip",easy:2}; _tripM={};');
    { const a=probe(N,true); ok("an easy day after a trip (tripDay(today) = \"easy\", no trip record covers today): no part",N.R('(tripDay("2026-11-16")||{}).mode')==="easy"&&showsNone(a)); }
    N.R('delete calendarData.vacations.ty; _tripM={};');
    ok("trip gone: it shows again",shows(probe(N,true)));
    N.R('famDefs().fbU.items[0].track.paused=true; famDefs().fbU.items[0].track.pauseFrom="2026-11-16"; _famLmMemo={};');
    ok("the unit paused (FTPAUSE) on that day: no part",showsNone(probe(N,true)));
    N.R('delete famDefs().fbU.items[0].track.paused; delete famDefs().fbU.items[0].track.pauseFrom; _famLmMemo={};');
    N.R('famDefs().fbU.items[0].track.startDate="2026-11-30"; _famLmMemo={};');
    ok("before the unit's start date: no part",showsNone(probe(N,true)));
    N.R('famDefs().fbU.items[0].track.startDate="2026-11-09"; _famLmMemo={};');
    N.R('calendarData.holidays.hb.start="2026-11-17"; calendarData.cleaningDays=Object.assign({},calendarData.cleaningDays,{"2026-11-16":{at:1,by:"mom"}});');
    ok("a cleaning day (no holiday or vacation record): no part",N.R('(scheduleBreakToday()||{}).type')==="cleaning"&&showsNone(probe(N,true)));
    N.R('calendarData.holidays.hb.start="2026-11-16"; delete calendarData.cleaningDays["2026-11-16"];');
    N.R('famDefs().fbU.off=true;'); ok("the block switched off: no part",showsNone(probe(N,true))); N.R('delete famDefs().fbU.off;');
    setSwitch(N,false); setSwitch(C,false);
    { const a=probe(N,true), b=probe(C,true); ok("switch OFF in the full break week: identical to the control",JSON.stringify(a)===JSON.stringify(b),firstDiff(JSON.stringify(a),JSON.stringify(b))); }
    setSwitch(N,true); setSwitch(C,true);
    ok("(the calendar is as it was)",N.R("JSON.stringify(calendarData.holidays.hb)")===h); }
  { const r=await N.writes('ubrDone("'+UID+'")');
    ok("Done for today in the full break week: place 3 → 4, no week record written",r.v===true&&N.done()===4&&r.w.every(w=>!/^\w+ week\d/.test(w)),r); }
  await N.roll("2026-11-17"); await C.roll("2026-11-17"); await N.at("2026-11-17",10,0);
  { const p=partOf(probe(N,true).mom); ok("the next day (Tue 11/17) shows the next unit day: Day 5 \u2014 The table, with a fresh Done button",p.indexOf("Day 5 \u2014 The table")>0&&p.indexOf('data-ubr-donebtn="1"')>0&&p.indexOf("Done for today \u2713")<0,p); }
  { const r=await N.writes('ubrUndo("'+UID+'")'); ok("yesterday's tap can't be undone today",r.v===false&&r.w.length===0&&N.done()===4); }
  await N.writes('ubrDone("'+UID+'")');
  await N.roll("2026-11-18"); await N.at("2026-11-18",10,0);
  await N.writes('ubrDone("'+UID+'")');
  ok("Tue and Wed done: the place is 6 (every day done)",N.done()===6);
  ok("the drill gate is fully open (psFamUpto 6)",N.R('psFamUpto("fbU","iu")')===6);
  { const a=probe(N,true); ok("Wednesday after its tap still shows Day 6 with \u201cDone for today \u2713\u201d",partOf(a.mom).indexOf("Day 6 \u2014 Feast")>0&&partOf(a.mom).indexOf("Done for today \u2713")>0); }
  await N.roll("2026-11-19"); await N.at("2026-11-19",10,0);
  { const a=probe(N,true); ok("a finished unit shows nothing (Thu 11/19)",showsNone(a)); }
  await N.roll("2026-11-20"); await C.roll("2026-11-19"); await C.roll("2026-11-20"); await N.at("2026-11-20",10,0);
  N.R('famProgSet("fbU","iu",4)'); await N.flush(3000);
  { const a=probe(N,true); ok("Friday is not one of the block's days (place 4, a day left): no part",showsNone(a)&&N.done()===4); }

  // ── 8 · after the break ──
  console.log("7 · after the break (Mon 11/23): the unit carries on from its place on its normal days");
  N.R('famProgSet("fbU","iu",4)'); await N.flush(3000);   // as if only one break day had been done: Day 5 is next
  for(const W of [N,C]){ for(const iso of ["2026-11-21","2026-11-22","2026-11-23"]) await W.roll(iso); await W.at("2026-11-23",10,0); }
  ok("(set-up) Monday 11/23 is a school day with a new week on the board",[N,C].every(W=>W.wk()!=="week1"&&!W.R("!!scheduleBreakToday()")),[N.wk(),C.wk()]);
  { const lab=W=>W.R('(function(){ var t=weekData.tasks.find(function(t){ return t.famBlock==="fbU"&&t.who==="kid_a"&&t.day==="monday"; }); return t?famLessonFor(t):"none"; })()');
    ok("Monday's unit card names Day 5 \u2014 The table (this tree, place 4)",lab(N)==="Day 5 \u2014 The table",lab(N));
    ok("…the control at place 2 names Day 3 (the same card; nothing moved it over the break)",lab(C)==="Day 3 \u2014 Bread day",lab(C));
    ok("the unit's cards land on the same days and times in both worlds (the week builder ignores the switch)",N.R('JSON.stringify(weekData.tasks.filter(function(t){ return t.famBlock; }).map(function(t){ return t.who+t.day+t.time; }).sort())')===C.R('JSON.stringify(weekData.tasks.filter(function(t){ return t.famBlock; }).map(function(t){ return t.who+t.day+t.time; }).sort())'));
    ok("nothing owed from the break",N.R('famLessonMap(famDefs().fbU,"fbU",famDefs().fbU.items[0]).owed.length')===0);
    const n=probe(N,true), c=probe(C,true);
    ok("no part on a school day; the break screens are not drawn",showsNone(n)&&showsNone(c)); }

  // ── 9 · switch off everywhere = the control, over many random days ──
  console.log("8 · switch off: the part's function is empty on every day of the autumn, any place");
  { setSwitch(N,false); let bad=[];
    for(let i=0;i<40;i++){ const pl=i%8; N.R('famProgSet("fbU","iu",'+pl+')'); const pa=["school","chores","all"][i%3]; N.R('calendarData.holidays.hx={name:"X",date:"2026-11-23",pause:"'+pa+'"}');
      const v=N.R('[ubrHTML("sched",""),ubrHTML("agenda","mom"),ubrHTML("kc","kid_a")].join("")'); if(v) bad.push(i); }
    ok("40 tries (every place, every pause, a break today): nothing at all",bad.length===0,bad);
    N.R('delete calendarData.holidays.hx'); }

  try{ fs.unlinkSync(BASE_PATH); fs.unlinkSync(NOW_PATH); }catch(e){}
  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); try{ fs.unlinkSync(BASE_PATH); fs.unlinkSync(NOW_PATH); }catch(x){} process.exit(1); });

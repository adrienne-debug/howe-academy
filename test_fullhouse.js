/*
 * 🏠 FULLHOUSE — the full-house reminders board (index.html FULLHOUSE block + 2 tagged lines, fullhouse.js (lazy)).
 * Another family's mom 2026-12-03, guests every day Dec 24 – Jan 2: "Keeping it picked up while they were here", "Keeping the kids
 * busy", "Remembering who needed what"; her picks for the screen: house rules, today's plan, whose turn, things to do off the tablet.
 *
 * The WHOLE app runs in the vm sandbox of test_demo_week.js on a synthetic family, twice: THIS tree, and a CONTROL = this tree with
 * the feature taken out (the FULLHOUSE block removed, every tagged line undone from a literal before/after pair found exactly once;
 * the control is asserted to lack the feature). No origin/main is read. The made-up family (kid_a … kid_d) has a rotating chore,
 * today's meals and events, a 🤫 surprise, a pending kid event, and private things the board must never show (stars, gifts, money,
 * health, messages). No kid or family names: the fixture is synthetic.   run: node test_fullhouse.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const P=require(path.join(__dirname,"perf_budget_measure.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");
const FH=fs.readFileSync(path.join(__dirname,"fullhouse.js"),"utf8");
const PLAY=fs.readFileSync(path.join(__dirname,"play.js"),"utf8");
const SW=fs.readFileSync(path.join(__dirname,"sw.js"),"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
function firstDiff(a,b){ let i=0; while(i<a.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-120),i+160)+"  ≠  …"+b.slice(Math.max(0,i-120),i+160); }

// ── the control: the block out, every tagged line undone ──
const B0=SRC.indexOf("// FULLHOUSE_START"), B1=SRC.indexOf("// FULLHOUSE_END\n");
const BLOCK=(B0>=0&&B1>B0)?SRC.slice(B0,B1+"// FULLHOUSE_END\n".length):"";
const HH=(function(){ const i=SRC.indexOf("if(typeof haHome===\"function\"&&haHome()){ tab=\"moms-plan\";"); return i<0?"<none>":SRC.slice(i,SRC.indexOf("\n",i)+1); })();   // the household boot line, as it stands
const CHANGES=[
  ["block","// ── HELPERS_END ──\nfunction renderMomHQ(el,ah){\n","// ── HELPERS_END ──\n"+BLOCK+"function renderMomHQ(el,ah){\n"],
  ["HQ door","  h+=hqLinksCard();\n  h+='</div>';\n","  h+=hqLinksCard();\n  if(typeof fhDoor===\"function\") h+=fhDoor();   // FULLHOUSE: Mom's door\n  h+='</div>';\n"],
  // after the HHHOME boot line (test_household_my_day pins the _kioskK line and the haHome line as neighbours)
  ["kiosk boot",HH+"paintBuildFp();\n",HH+"if(typeof fhKiosk===\"function\"&&fhKiosk()) fhGo(\"fhBoard\",1);   // FULLHOUSE: the board\npaintBuildFp();\n"],
];
function strip(src){
  for(let i=CHANGES.length-1;i>=0;i--){ const [w,o,n]=CHANGES[i]; if(count(src,n)!==1) throw new Error("change "+w+" not found once"); src=src.split(n).join(o); }
  return src;
}

console.log("the change is where it should be");
ok("the FULLHOUSE block is in index.html once, citing her words and 2026-12-03 / 2026-12-04",BLOCK.length>400&&count(SRC,"// FULLHOUSE_START")===1&&count(SRC,"// FULLHOUSE_END")===1&&/2026-12-03/.test(BLOCK)&&/2026-12-04/.test(BLOCK)&&BLOCK.indexOf("Remembering who needed what")>0);
ok("fullhouse.js carries its own FULLHOUSE block with her words, and sets _haLazy_fullhouse last",count(FH,"// FULLHOUSE_START")===1&&count(FH,"// FULLHOUSE_END")===1&&FH.indexOf("Keeping the kids busy")>0&&/window\._haLazy_fullhouse=true;[^\n]*\n?$/.test(FH));
ok("every change is in index.html exactly once ("+CHANGES.length+")",CHANGES.every(c=>count(SRC,c[2])===1));
const BASE=strip(SRC);
ok("the control really lacks the feature: no FULLHOUSE, no fh* hook, no fullhouse.js, and the file is shorter",BASE.indexOf("FULLHOUSE")<0&&!/\bfh(Door|Kiosk|Go)\b/.test(BASE)&&BASE.indexOf("fullhouse")<0&&BASE.indexOf("kiosk=house")<0&&BASE.length<SRC.length);
ok("…and every old line is back exactly once",CHANGES.every(c=>count(BASE,c[1])===1));
ok("every hook is one whole line tagged \"// FULLHOUSE:\" and guarded with typeof",CHANGES.slice(1).every(c=>{ const a=c[1].split("\n"), b=c[2].split("\n"), add=b.filter(l=>a.indexOf(l)<0); return add.length===1&&/\/\/ FULLHOUSE: /.test(add[0])&&/typeof fh[A-Z]\w*==="function"/.test(add[0]); }));
{ const hooks=CHANGES.map(c=>c[2].split("\n").filter(l=>c[1].split("\n").indexOf(l)<0).join("\n")).join("\n");
  ok("the index.html part writes nothing (no db, storage, set/update/remove)",!/\bdb\b|HA_LS\.setItem|\.set\(|\.update\(|\.remove\(|\.transaction\(|\.push\(/.test(hooks)); }
const GROW=Buffer.byteLength(SRC)-Buffer.byteLength(BASE);
console.log("  (index.html grows "+GROW+" bytes; fullhouse.js "+Buffer.byteLength(FH)+" bytes)");
ok("index.html grows under 1.1 KB (the bulk is in fullhouse.js, loaded only when needed)",GROW>0&&GROW<1126,GROW);
ok("fullhouse.js is named in HA_LAZY_FILES by the block, and sw.js keeps an offline copy (a ?kiosk=house tablet works offline)",/HA_LAZY_FILES\.fullhouse="fullhouse\.js";/.test(BLOCK)&&(function(){ const m=/const lazyM = req\.method === 'GET' && (\/[^\n]*\/)\.exec\(new URL\(req\.url\)\.pathname\);/.exec(SW), r=m&&new Function("return "+m[1])(); return !!r&&r.test("/howe-academy/fullhouse.js")&&!r.test("/howe-academy/xfullhouse.js"); })());
{ const all=[BLOCK,FH].join("\n"), code=all.replace(/\/\/[^\n]*/g,"");
  ok("no regex lookbehind anywhere in the feature",!/\(\?<[=!]/.test(all));
  ok("no syntax newer than the file uses (no ?. / ?? / class fields / arrow functions)",!/\?\.[A-Za-z_$(\[]|\?\?|=>/.test(code));
  ok("no listener anywhere in the feature: no .on( / .off(; reads are .once only",!/\.on\(|\.off\(/.test(code)&&count(code,'.once("value")')===3);
  ok("reads only fullHouse/rules, fullHouse/turns/<today> and the Activities ticks / check-outs",/db\.ref\("fullHouse\/rules"\)\.once/.test(code)&&/db\.ref\("fullHouse\/turns\/"\+iso\)\.once/.test(code)&&/db\.ref\(p\)\.once/.test(code)&&/nf\?"play\/have":"play\/checkouts"/.test(code));
  ok("never names a private store: no bank, gifts, wellness, messages, bills, budget, mastery, seasonSecret, stars",!/\b(bankData|bankDirect|giftsData|gifts\/|wellness|messages|billsData|bills\/|budget|mastery|seasonSecret|snSecret|weekData)\b/.test(code)); }
{ const code=FH.split("\n").filter(l=>!/^\s*\/\//.test(l)).join("\n");
  const w=code.match(/db\.ref\([^)]*\)\.(set|update|remove|transaction|push)\(/g)||[];
  ok("fullhouse.js's saves: rule set · rule remove · turn set · turn remove (4 sites, all under fullHouse/)",w.length===4&&code.indexOf('db.ref("fullHouse/rules/"+id).set(t)')>0&&code.indexOf('db.ref("fullHouse/rules/"+id).remove()')>0&&code.indexOf('db.ref("fullHouse/turns/"+iso+"/"+id).set(x)')>0&&code.indexOf('db.ref("fullHouse/turns/"+iso+"/"+id).remove()')>0,w);
  ok("…each behind fhLive() (db && !_dryRun()) on its own line",count(code,"if(fhLive()) db.ref(")===4&&/function fhLive\(\)\{ return !!\(typeof db!=="undefined"&&db\)&&!\(typeof _dryRun==="function"&&_dryRun\(\)\); \}/.test(code));
  ok("…and each save function starts with a Mom check",["fhRuleAdd","fhRuleDel","fhTurnAdd","fhTurnDel","fhSheet","fhSheetPaint"].every(f=>{ const i=code.indexOf("function "+f+"("); return i>0&&/^function \w+\([^)]*\)\{\s*if\(!fhMom\(\)/.test(code.slice(i,i+200)); })); }
{ const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"fullhouse_base_")); fs.writeFileSync(path.join(tmp,"index.html"),BASE);
  const a=P.measure(__dirname).bootListeners, b=P.measure(tmp).bootListeners;
  ok("start-up listeners unchanged: "+a.count+" in this tree, "+b.count+" in the control (initFb + attachWeekListeners)",a.count===b.count&&JSON.stringify(a.byFunction)===JSON.stringify(b.byFunction));
  fs.rmSync(tmp,{recursive:true,force:true}); }
const BASE_PATH=path.join(os.tmpdir(),"fullhouse_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);

// ── the made-up family ──
const TODAY="2026-11-10", TMRW="2026-11-11";
const HAVE={crayons:true,balls:true,quiet:true,nature:true,movement:true,writing:true,partygames:true};   // two toy kinds + five "no toys needed" switches
const ROUTINES={chores:{
  kid_a:[{emoji:"\u{1F6CF}",label:"Make your bed",pts:5,cad:"daily"},{emoji:"\u{1F37D}",label:"Load the dishwasher",pts:5,cad:"daily",rot:"kitchen"}],
  kid_b:[{emoji:"\u{1F9FA}",label:"Fold the towels",pts:5,cad:"daily",rot:"kitchen"}]}};
const EVENTS={
  e1:{title:"Sledding at the hill",date:TODAY,time:"2:00 PM",who:"family",emoji:"\u{1F6F7}"},
  e2:{title:"A surprise",date:TODAY,time:"10:00 AM",who:"family",emoji:"✨"},
  e3:{title:"PENDINGKIDEVENT",date:TODAY,time:"4:00 PM",who:"kid_a",addedBy:"kid_a",pending:true},
  e4:{title:"TOMORROWEVENT",date:TMRW,time:"9:00 AM",who:"family"},
  e5:{title:"Cookie decorating",date:TODAY,who:"family",emoji:"\u{1F36A}"},
  e6:{title:"Piano lesson",date:TODAY,time:"11:30 AM",who:"kid_b",emoji:"\u{1F3B9}"}};
const PLAN={[TODAY]:{txt:"Taco night",b:{txt:"Pancakes"},l:{txt:"Tomato soup"},s:{txt:"Apple slices"}},[TMRW]:{txt:"TOMORROWDINNER"}};
const PRIVATE={
  bank:{kid_a:{adjustments:{x1:{pts:999,note:"PRIVATEBANKNOTE",ts:1}}}},
  gifts:{people:{p1:{name:"PRIVATEGIFTPERSON",ideas:{i1:{t:"PRIVATEGIFTIDEA",cost:42}}}}},
  wellness:{symptoms:{s1:{t:"PRIVATEHEALTH"}}},
  messages:{m1:{to:"kid_a",t:"PRIVATEMESSAGE"}},
  bills:{b1:{name:"PRIVATEMONEYBILL",amt:123}},
  seasonSecret:{s1:{i1:{t:"PRIVATESURPRISEWORDS",hide:"hint",ev:{e2:true}}}}};
const RULES={r0001aa:"Shoes off at the door",r0002aa:"Snacks stay in the kitchen",r0003aa:"Quiet rooms: the office and the nursery"};
const TURNS={t0001aa:{j:"Set the table",w:"The cousins"}};
function fixture(full){
  const d=JSON.parse(JSON.stringify(FX.db));
  d.play={have:HAVE};
  if(!full) return d;
  d.config.routines=JSON.parse(JSON.stringify(ROUTINES));
  d.calendar.events=JSON.parse(JSON.stringify(EVENTS));
  d.kitchen={plan:JSON.parse(JSON.stringify(PLAN))};
  Object.assign(d,JSON.parse(JSON.stringify(PRIVATE)));
  d.fullHouse={rules:Object.assign({},RULES),turns:{[TODAY]:JSON.parse(JSON.stringify(TURNS)),[TMRW]:{t0009aa:{j:"TOMORROWTURN",w:"Someone"}}}};
  return d;
}
const KIOSK_LOC={search:"?kiosk=house",hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/?kiosk=house",origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}};
async function world(o){
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const db=S.makeDb(fixture(o.full),clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  let seed=4242; const M=Object.create(Math); M.random=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const g={Math:M}; if(o.kiosk) g.location=KIOSK_LOC;
  const A=S.bootDevice({name:o.name,dev:"dev_a",db,clock,sched,family:FX.family,indexPath:o.base?BASE_PATH:INDEX,globals:g});
  A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  const W={A,db,clock,sched,flush,R:e=>A.run(e)};
  W.roll=async iso=>{ clock.now=hm(iso,0,0)+30000; A.fn("dayRollCheck")(); await flush(90000); };
  W.at=async(iso,h,m)=>{ clock.now=hm(iso,h,m); await flush(2000); };
  W.R('__HARNESS_NO_RENDER=true; tab="kids"; var __toasts=[]; gwShowToast=function(s){ __toasts.push(String(s)); };');
  W.writes=async expr=>{ const m=W.db.log.length; const v=W.R(expr); await flush(3000); return {v:v,w:W.db.log.slice(m).map(l=>l.op+" "+l.path)}; };
  W.writesP=async expr=>{ const m=W.db.log.length; W.R('var __pv=undefined; Promise.resolve('+expr+').then(function(v){ __pv=v; });'); await flush(1500); await flush(1500); return {v:W.R("__pv"),w:W.db.log.slice(m).map(l=>l.op+" "+l.path)}; };
  W.listeners=()=>W.db.listeners.length;
  W.board=()=>W.R("fhBoardHTML()");
  return W;
}
const loadFH=W=>W.A.run(FH), loadPlay=W=>W.A.run(PLAY);
const partOf=(h,key)=>{ const i=h.indexOf('<section data-fh="'+key+'"'); if(i<0) return ""; const j=h.indexOf("</section>",i); return h.slice(i,j+10); };
const text=h=>h.replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/\s+/g," ").trim();
const tagsBalanced=h=>["div","span","button","section"].every(t=>count(h,"<"+t+">")+count(h,"<"+t+" ")===count(h,"</"+t+">"));
// every other screen, drawn as the app draws it
const PROBE=`(function(){
  var out={}, sv0={kid:kid,day:day,tab:tab,who:mpSchWho};
  try{
    var S=function(k){ var el={innerHTML:""}; kid=k; day=_todayDay; renderSchedule(el,{kc:true}); return el.innerHTML; };
    out.sched=S("all"); out.schedMom=S("mom"); out.schedA=S("kid_a");
    kid=sv0.kid; day=sv0.day;
    mpSchSet("today"); mpSchWho="mom"; out.mpMom=mpSchBody(); mpSchWho="all"; out.mpAll=mpSchBody();
    out.momsDay=(function(){ var el={innerHTML:""}; renderMomsDay(el); return el.innerHTML; })();
    out.hq=(function(){ var el={innerHTML:""}; renderMomHQ(el); return el.innerHTML; })();
    ["kid_a","kid_b","kid_c"].forEach(function(k){ out["kc_"+k]=kcTodayHTML(k); });
  }finally{ kid=sv0.kid; day=sv0.day; tab=sv0.tab; mpSchWho=sv0.who; }
  return JSON.stringify(out);
})()`;
const probe=(W,mom)=>{ W.R(mom?"haMomOn()":"haMomOff()"); const o=JSON.parse(W.R(PROBE)); W.R("haMomOn()"); return o; };

(async function(){
  // ── 1 · an empty house: nothing loaded at start-up, nothing on the board ──
  console.log("1 · start-up and an empty board");
  const E=await world({name:"this tree, bare"});
  await E.roll("2026-11-09"); await E.roll(TODAY); await E.at(TODAY,10,30);
  ok("a normal device loads nothing at start-up: fullhouse.js not asked for, not in the page",E.R('!(_haLazyP&&_haLazyP.fullhouse)&&!window._haLazy_fullhouse&&typeof fhBoardHTML==="undefined"'));
  loadFH(E); await E.writesP("fhRead()");
  { const h=E.board();
    ok("no rules, meals, events, rotations or ideas (play.js not here): no part at all — “Nothing on the board yet.”",h.indexOf('<section')<0&&h.indexOf('data-fh="empty"')>0,text(h)); }
  loadPlay(E); await E.writesP("fhIdeaRead()");
  { const h=E.board();
    ok("with the family's Activities ideas here: only “Things to do off the tablet” shows",partOf(h,"ideas")&&!partOf(h,"rules")&&!partOf(h,"plan")&&!partOf(h,"turns"),text(h)); }

  // ── 2 · the full house ──
  console.log("2 · the full house (Tue 11/10, 10:30 AM)");
  const N=await world({name:"this tree",full:true}), C=await world({name:"control",full:true,base:true});
  for(const W of [N,C]){ await W.roll("2026-11-09"); await W.roll(TODAY); await W.at(TODAY,10,30); }
  const L0=N.listeners(), L1=C.listeners();
  ok("start-up listeners: the same number in both worlds ("+L0+")",L0===L1,[L0,L1]);
  ok("(set-up) the rotation is on the kids' lists: today each kid holds one of the two rotating jobs, not the same one",N.R('JSON.stringify([rtStepsFor("chores","kid_a",false,todayDay())[1].label,rtStepsFor("chores","kid_b",false,todayDay())[0].label].sort())')==='["Fold the towels","Load the dishwasher"]');
  // every other screen, before the board was ever opened
  const n0=probe(N,true), c0=probe(C,true), nk0=probe(N,false), ck0=probe(C,false);
  loadFH(N); loadPlay(N);
  const n1=probe(N,true), nk1=probe(N,false);
  { const door=N.R("fhDoor()");
    ok("Mom's HQ differs by ONE thing: the 🏠 Full-house board door, right after Screens & links",count(n1.hq,door)===1&&n1.hq.split(door).join("")===c0.hq&&door.indexOf("Full-house board")>0&&door.indexOf("fhGo('fhSheet')")>0&&n1.hq.indexOf("Screens & links")>0&&n1.hq.indexOf(door)>n1.hq.indexOf("Screens & links"),firstDiff(n1.hq,c0.hq));
    ok("every other screen (the Schedule, Mom's Day and its agenda, Kids' Corner) is byte-for-byte the control's",Object.keys(c0).filter(k=>k!=="hq").every(k=>n0[k]===c0[k]&&n1[k]===c0[k]),Object.keys(c0).filter(k=>n1[k]!==c0[k]).map(k=>k+": "+firstDiff(n1[k],c0[k])));
    ok("…the door is the index.html part's own (drawn before fullhouse.js is fetched), the same one",n0.hq===n1.hq);
    ok("not Mom: every screen, HQ included, exactly the control's",JSON.stringify(nk1)===JSON.stringify(ck0)&&JSON.stringify(nk0)===JSON.stringify(ck0),firstDiff(JSON.stringify(nk1),JSON.stringify(ck0))); }

  const L2=N.listeners(), M0=N.db.log.length;
  ok("(set-up) the board opens for Mom",N.R("fhBoard()")===true); await N.flush(6000);
  const H=N.R('document.getElementById("fh-board").innerHTML');
  ok("the board drew itself into #fh-board, full screen above everything",H.indexOf('data-fh="board"')>0&&/position:fixed;top:0;left:0;right:0;bottom:0;z-index:9000/.test(N.R('document.getElementById("fh-board").style.cssText')));
  ok("all four parts show, in order: House rules · Today's plan · Whose turn · Things to do off the tablet",["rules","plan","turns","ideas"].every(k=>partOf(H,k))&&H.indexOf('data-fh="rules"')<H.indexOf('data-fh="plan"')&&H.indexOf('data-fh="plan"')<H.indexOf('data-fh="turns"')&&H.indexOf('data-fh="turns"')<H.indexOf('data-fh="ideas"'),text(H).slice(0,600));
  ok("all tags balanced",tagsBalanced(H));
  { const r=text(partOf(H,"rules"));
    ok("🏠 House rules: Mom's three, in the order she added them",r.indexOf("Shoes off at the door")>0&&r.indexOf("Shoes off")<r.indexOf("Snacks stay")&&r.indexOf("Snacks stay")<r.indexOf("Quiet rooms: the office"),r); }
  { const p=text(partOf(H,"plan")), at=s=>p.indexOf(s);
    ok("📅 Today's plan: the all-day event first, then breakfast · the surprise · the class · lunch · sledding · snack · dinner, by time",
      [at("Cookie decorating"),at("Breakfast: Pancakes"),at("A surprise"),at("Piano lesson"),at("Lunch: Tomato soup"),at("Sledding at the hill"),at("Snack: Apple slices"),at("Dinner: Taco night")].every((v,i,a)=>v>0&&(i===0||v>a[i-1])),p);
    ok("…an event shows its time as typed, and a kid's own event names the kid",p.indexOf("2:00 PM")>0&&p.indexOf("Piano lesson · Kid B")>0,p);
    ok("…a pending kid event, tomorrow's event and tomorrow's dinner are not there",p.indexOf("PENDINGKIDEVENT")<0&&p.indexOf("TOMORROW")<0);
    ok("🤫 the surprise stays a surprise: only “✨ A surprise”, never its words (seasonSecret is never read)",p.indexOf("✨")>=0&&p.indexOf("A surprise")>0&&H.indexOf("PRIVATESURPRISEWORDS")<0); }
  { const t=text(partOf(H,"turns")), a=N.R('rtStepsFor("chores","kid_a",false,todayDay())[1].label'), b=N.R('rtStepsFor("chores","kid_b",false,todayDay())[0].label');
    ok("🔁 Whose turn: today's rotating jobs with whose turn it is — the same job each kid's own list shows today",t.indexOf(a+" Kid A")>=0&&t.indexOf(b+" Kid B")>=0&&a!==b&&["Load the dishwasher","Fold the towels"].indexOf(a)>=0,t);
    ok("…a job that doesn't rotate is not there",t.indexOf("Make your bed")<0);
    ok("…and Mom's line for the guests: “Set the table → The cousins” (today's only)",t.indexOf("Set the table The cousins")>=0&&t.indexOf("TOMORROWTURN")<0,t);
    ok("…no stars or points on it",partOf(H,"turns").indexOf("⭐")<0&&!/\bpts\b|\+5\b/.test(t)); }
  { const ideas=JSON.parse(N.R('JSON.stringify(fhIdeas().map(function(x){ return x.t; }))'));
    const free=JSON.parse(N.R('(function(){ var g={}; plAnyFam.kinds.forEach(function(k){ g[k[0]]=k[2]; }); return JSON.stringify(plActApi.ideas({have:'+JSON.stringify(HAVE)+'}).filter(function(x){ var n=plAnyFam.needs(x); return n&&n.every(function(k){ return g[k]==="none"; }); }).map(function(x){ return x.t; })); })()'));
    const fam=JSON.parse(N.R('JSON.stringify(plActApi.ideas({have:'+JSON.stringify(HAVE)+'}).map(function(x){ return x.t; }))'));
    ok("🌿 Things to do off the tablet: 4 of the family's own ideas, all of them no-toy ones first ("+free.length+" no-toy of "+fam.length+")",ideas.length===4&&free.length>=4&&ideas.every(t=>free.indexOf(t)>=0)&&text(partOf(H,"ideas")).indexOf(ideas[0])>0,ideas);
    N.clock.now+=15*60000; const later=JSON.parse(N.R('JSON.stringify(fhIdeas().map(function(x){ return x.t; }))'));
    ok("…a new few 15 minutes later, still the family's own",later.length===4&&later.join("|")!==ideas.join("|")&&later.every(t=>fam.indexOf(t)>=0),later);
    N.clock.now-=15*60000; }
  { const all=text(H);
    ok("no private data on the board: no stars, bank, gifts, money, health, messages",["PRIVATEBANKNOTE","999","PRIVATEGIFT","PRIVATEMONEYBILL","PRIVATEHEALTH","PRIVATEMESSAGE","PRIVATESURPRISEWORDS","⭐"].every(s=>H.indexOf(s)<0),all.slice(0,400));
    ok("no school cards on it (no subject or lesson words from the week)",N.R('weekData.tasks.filter(function(t){ return t&&t.title&&t.title.length>6; }).every(function(t){ return '+JSON.stringify(H)+'.indexOf(t.title)<0; })')); }
  ok("Mom's board has ONE button — ✕ Close — and no input",count(H,"<button")===1&&H.indexOf('data-fh-close="1"')>0&&H.indexOf("<input")<0&&count(H,"onclick=")===1&&H.indexOf('onclick="fhClose()"')>0);
  // the board's own life: ticks for an hour of minutes
  for(let i=0;i<8;i++){ N.R("fhTick()"); await N.flush(30000); }
  ok("opening it and 8 ticks later: the board wrote nothing and added no listener",N.db.log.length===M0&&N.listeners()===L2,N.db.log.slice(M0).map(l=>l.op+" "+l.path));
  ok("…its timer is the one one-minute interval, only while it shows",N.R("!!fhT")===true);
  N.R("fhClose()");
  ok("✕ Close: the board hides and its timer stops",N.R("fhT===null&&fhOn===false")&&N.R('document.getElementById("fh-board").style.display')==="none");
  { C.clock.now=N.clock.now; await C.flush(0); const p=probe(N,true), c=probe(C,true), d=N.R("fhDoor()"), m=k=>k==="hq"?p.hq.split(d).join(""):p[k];   // the same minute in both worlds (the Schedule's Proj. moves with the clock)
    ok("…and every screen is still the control's at the same minute (HQ: the door only)",Object.keys(c).every(k=>m(k)===c[k]),Object.keys(c).filter(k=>m(k)!==c[k]).map(k=>k+": "+firstDiff(m(k),c[k]))); }

  // ── 3 · each part only with data ──
  console.log("3 · each part shows only when it has something");
  { N.R('fhD.rules=null'); const h=N.board(); ok("no rules: no House rules part (the others stay)",!partOf(h,"rules")&&partOf(h,"plan")&&partOf(h,"turns")&&partOf(h,"ideas")); }
  { N.R('fhD.turns=null; window.__rc=routineCfg2; routineCfg2={}'); const h=N.board(); N.R('routineCfg2=window.__rc');
    ok("no rotating job and no guest line: no Whose turn part",!partOf(h,"turns")&&partOf(h,"plan")); }
  { N.db.api("dev_seed").ref("calendar/events").remove(); N.db.api("dev_seed").ref("kitchen/plan/"+TODAY).remove(); await N.flush(3000);
    const h=N.board(); ok("no meals and no events today: no Today's plan part",!partOf(h,"plan")&&partOf(h,"turns")); }
  { const s=N.R('window.plActApi'); N.R('window.__pa=window.plActApi; window.plActApi=undefined'); const h=N.board(); N.R('window.plActApi=window.__pa');
    ok("no Activities ideas: no Things to do part",!partOf(h,"ideas")&&!!s); }
  for(const p of ["calendar/events","kitchen/plan/"+TODAY]){ const src=p==="calendar/events"?EVENTS:PLAN[TODAY]; N.db.api("dev_seed").ref(p).set(JSON.parse(JSON.stringify(src))); }
  await N.flush(3000); await N.writesP("fhRead()");

  // ── 4 · Mom's door: the sheet and the saves ──
  console.log("4 · Mom's door: rules and guest turns (one leaf each, Mom only, nothing in a dry run)");
  { const r=await N.writes('(function(){ haMomOff(); var x=[fhSheet(),fhRuleAdd("Not Mom"),fhTurnAdd("Dishes","Anyone"),fhRuleDel("r0001aa"),fhTurnDel("t0001aa"),fhBoard()]; haMomOn(); return JSON.stringify(x); })()');
    ok("not Mom: the sheet, every save and Mom's own board refuse, and nothing is written",r.v==="[false,false,false,false,false,false]"&&r.w.length===0,r); }
  { await N.writesP("fhSheet()"); const sh=N.R('document.getElementById("fh-sheet").innerHTML');
    ok("Mom: the sheet — ▶ Open the board, the ?kiosk=house link with Copy, the rules with ✕ and an Add box, the guest turns with ✕ and job + who boxes",
      sh.indexOf("▶ Open the board")>0&&sh.indexOf("?kiosk=house")>0&&sh.indexOf("hqCopy(")>0&&count(sh,"fhRuleDel('")===3&&sh.indexOf('id="fh-rule"')>0&&count(sh,"fhTurnDel('")===1&&sh.indexOf('id="fh-tj"')>0&&sh.indexOf('id="fh-tw"')>0&&tagsBalanced(sh),sh.slice(0,500));
    ok("…it says the rotating jobs show by themselves and that the app never names visitors",sh.indexOf("show by themselves (1 today)")>0||sh.indexOf("show by themselves (2 today)")>0,sh.slice(sh.indexOf("turns for guests"),sh.indexOf("turns for guests")+400));
    ok("…and nothing in the sheet names a private store",["PRIVATE","⭐"].every(s=>sh.indexOf(s)<0)); }
  { N.R('HA_LS.setItem("ha_dryrun","1")'); const d=await N.writes('JSON.stringify([!!fhRuleAdd("Dry rule"),!!fhTurnAdd("Dry job","Dry who"),fhRuleDel("r0001aa"),fhTurnDel("t0001aa")])'); N.R('HA_LS.removeItem("ha_dryrun")');
    ok("dry run: each save works on screen and writes nothing",d.v==="[true,true,true,true]"&&d.w.length===0&&N.R('__toasts.slice(-4).every(function(s){ return s.indexOf("dry run")>0; })'),d);
    await N.writesP("fhRead()"); }
  { const r=await N.writes('fhRuleAdd("  Inside voices   after 8\\npm ")'), id=r.v;
    ok("Mom adds a rule: ONE set of fullHouse/rules/<id>",r.w.length===1&&r.w[0]==="set fullHouse/rules/"+id&&/^r[0-9a-z]+$/.test(id),r);
    ok("…the leaf is the words alone, tidied (one line, trimmed)",N.db.get("fullHouse/rules/"+id)==="Inside voices after 8 pm");
    ok("…the other rules are untouched (no whole-node write)",Object.keys(RULES).every(k=>N.db.get("fullHouse/rules/"+k)===RULES[k]));
    const d=await N.writes('fhRuleDel("'+id+'")');
    ok("✕ takes it off: ONE remove of that leaf",d.v===true&&d.w.length===1&&d.w[0]==="remove fullHouse/rules/"+id&&N.db.get("fullHouse/rules/"+id)==null); }
  { const r=await N.writes('fhRuleAdd("   ")'); ok("an empty rule saves nothing",r.v===false&&r.w.length===0);
    const b=await N.writes('fhRuleDel("../config")'); ok("a strange id is refused",b.v===false&&b.w.length===0); }
  { const r=await N.writes('fhTurnAdd("Walk the dog","The neighbors\' kids")'), id=r.v;
    ok("Mom adds a guest turn: ONE set of fullHouse/turns/"+TODAY+"/<id> = {j, w}",r.w.length===1&&r.w[0]==="set fullHouse/turns/"+TODAY+"/"+id&&JSON.stringify(N.db.get("fullHouse/turns/"+TODAY+"/"+id))==='{"j":"Walk the dog","w":"The neighbors\' kids"}',r);
    ok("…it shows on the board under Whose turn",text(partOf(N.board(),"turns")).indexOf("Walk the dog The neighbors' kids")>=0,text(partOf(N.board(),"turns")));
    const n=await N.writes('fhTurnAdd("Only a job","")'); ok("a turn with no “who” saves nothing",n.v===false&&n.w.length===0);
    const d=await N.writes('fhTurnDel("'+id+'")'); ok("✕ takes it off: ONE remove",d.v===true&&d.w.length===1&&d.w[0]==="remove fullHouse/turns/"+TODAY+"/"+id); }
  ok("every write in this test is under fullHouse/ (the feature writes nowhere else)",N.db.log.slice(M0).every(l=>l.dev==="dev_seed"||(l.dev==="dev_a"&&/^fullHouse\//.test(l.path))),N.db.log.slice(M0).map(l=>l.op+" "+l.path));
  ok("still no listener added",N.listeners()===L2);

  // ── 5 · the shared screen: ?kiosk=house ──
  console.log("5 · the shared screen (?kiosk=house)");
  const K=await world({name:"this tree, kiosk",full:true,kiosk:true}), KC=await world({name:"control, kiosk",full:true,base:true,kiosk:true});
  ok("this tree asks for fullhouse.js at boot on ?kiosk=house; the control does not",K.R("!!_haLazyP.fullhouse")===true&&KC.R("!!(_haLazyP&&_haLazyP.fullhouse)")===false);
  ok("…the same start-up listeners as the control's kiosk",K.listeners()===KC.listeners(),[K.listeners(),KC.listeners()]);
  for(const W of [K]){ await W.roll("2026-11-09"); await W.roll(TODAY); await W.at(TODAY,10,30); }
  loadFH(K); loadPlay(K); K.R("haMomOff()");
  ok("(set-up) fullhouse.js's fhBoard(1), as the loader runs it",K.R("fhBoard(1)")===true); await K.flush(6000);
  { const h=K.R('document.getElementById("fh-board").innerHTML');
    ok("the room sees all four parts with no Mom on the device",["rules","plan","turns","ideas"].every(k=>partOf(h,k)),text(h).slice(0,300));
    ok("nothing on it can be tapped: no button, no input, no onclick",h.indexOf("<button")<0&&h.indexOf("<input")<0&&h.indexOf("onclick")<0);
    ok("it can't be closed from the room (fhClose leaves it up)",(K.R("fhClose()"),K.R('document.getElementById("fh-board").style.display'))==="block"&&K.R("fhOn")===true);
    ok("no private data here either",["PRIVATE","⭐","999"].every(s=>h.indexOf(s)<0)); }
  { const m=K.db.log.length; for(let i=0;i<6;i++){ K.R("fhTick()"); await K.flush(30000); }
    ok("the kiosk board, ticking: no write",K.db.log.slice(m).filter(l=>/^fullHouse|^play|^calendar|^kitchen/.test(l.path)).length===0,K.db.log.slice(m).map(l=>l.op+" "+l.path)); }
  { K.clock.now=hm(TMRW,0,0)+60000; K.R("fhTick()"); await K.flush(3000); K.R("fhTick()"); await K.flush(3000);
    const h=K.R('document.getElementById("fh-board").innerHTML');
    ok("the next day the board moves on by itself: tomorrow's event, dinner and guest line; yesterday's are gone",text(h).indexOf("TOMORROWEVENT")>0&&text(h).indexOf("TOMORROWDINNER")>0&&text(h).indexOf("TOMORROWTURN")>0&&text(h).indexOf("Sledding")<0&&text(h).indexOf("The cousins")<0,text(h).slice(0,600)); }

  try{ fs.unlinkSync(BASE_PATH); }catch(e){}
  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); try{ fs.unlinkSync(BASE_PATH); }catch(_e){} process.exit(1); });

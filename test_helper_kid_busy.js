// test_helper_kid_busy.js — 🙋 HLPBUSY: a kid who is WITH a helper is out of Mom's lineup (her words 2026-12-02).
// Live 2026-12-02: Grandma (approved for phonics only) took a kid's phonics and the loop sent Mom to that same kid for
// arithmetic. This runs the REAL HELPERS block + the REAL MOMLOOP block together in one vm (made-up kids), and a control
// copy = THIS tree's index.html with HLPBUSY taken out (the HLPBUSY_START…END block removed, every 🙋 HLPBUSY line undone)
// to prove nothing changes with no helper here / the Helpers page off. It never reads origin/main, so it means the same
// before and after the merge.
// Usage: node test_helper_kid_busy.js
const fs=require("fs"), vm=require("vm"), path=require("path"), cp=require("child_process");
const SRC=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
// The control: this tree minus HLPBUSY. Each changed line is a literal before/after pair that must be found exactly once,
// so if a later edit touches one of these lines the test says so instead of comparing the new code with itself.
const UNBUSY_PAIRS=[
  ['&&!_kwh(hd.kid)){   // 🙋 HLPBUSY: a started session waits while he is with her (read-time; nothing written)', '){'],
  ['(_hw&&_hw.kid===cursorKid)?("borrowed — "+cap(cursorKid)+" is "+kidWithHelperLbl(_hw.w)):', ''],
  ['const o={kid:k,', 'return {kid:k,'],
  ['(w?"helper" : (mlOff(k)?"off" : (!mlReady(k)?"routine" : (mlPaused(k)?"paused" : ((now&&now.kid===k)?"withMom":"waiting")))))', '(mlOff(k)?"off" : (!mlReady(k)?"routine" : (mlPaused(k)?"paused" : ((now&&now.kid===k)?"withMom":"waiting"))))'],
  [',helper:["#fef3c7","#92400e","with a helper"]};   // 🙋 HLPBUSY', '};'],
  ['(x.helper?esc(x.helper):c[2])', 'c[2]'],
  ['&&!(typeof kidWithHelper==="function"&&kidWithHelper(kid)); }catch(e){ return false; }   // 🙋 HLPBUSY', '; }catch(e){ return false; }'],
];
const UNBUSY_RES=[
  /\n    \/\/ 🙋 HLPBUSY \(her words 2026-12-02\)[\s\S]*?_fr\.concat\(_bz\)[^\n]*/g,   // the lay: busy kids behind the others
  /\n    \/\/ 🙋 HLPBUSY: the later of `until`[\s\S]*?return Math\.max\(w\.until,p\);\n    \};/g,   // the lay: _hbFloor
  /\n    if\(w\) o\.helper=[^\n]*\n    return o;/g,   // mlStatus's words
  /\n[^\n]*\/\/ 🙋 HLPBUSY[^\n]*/g,   // every other tagged line is a whole added line
];
let unbusyMiss=[];
function unbusy(src){
  let x=String(src);
  const a=x.indexOf("// HLPBUSY_START"), b=x.indexOf("// HLPBUSY_END");
  if(a<0||b<a) unbusyMiss.push("HLPBUSY block"); else x=x.slice(0,a)+x.slice(b+"// HLPBUSY_END\n".length);
  UNBUSY_PAIRS.forEach(([n,o])=>{ if(x.split(n).length!==2) unbusyMiss.push(n.slice(0,40)); x=x.split(n).join(o); });
  UNBUSY_RES.forEach(re=>{ if(!re.test(x)) unbusyMiss.push(String(re).slice(0,40)); re.lastIndex=0; x=x.replace(re,""); });
  return x;
}
const OLD=unbusy(SRC);
let pass=0, fail=0;
function ok(c,m,x){ if(c) pass++; else { fail++; console.log("FAIL:",m,x!==undefined?JSON.stringify(x):""); } }

function blocks(src){
  const a=src.indexOf("// ── HELPERS_START"), b=src.indexOf("// ── HELPERS_END");
  const ma=src.indexOf("// MOMLOOP_START"), mb=src.indexOf("// MOMLOOP_END");
  if(a<0||b<a||ma<0||mb<ma) throw new Error("blocks missing");
  const fn=n=>{ const i=src.indexOf("function "+n+"("); return src.slice(i,src.indexOf("\n}",i)+2); };
  return { HELP:src.slice(a,b), LOOP:src.slice(ma,mb), UTIL:fn("toMin")+"\n"+fn("fromMin") };
}
const NEW=blocks(SRC);
ok(NEW.HELP.includes("// HLPBUSY_START")&&NEW.HELP.includes("// HLPBUSY_END"),"HLPBUSY block lives inside HELPERS");
ok(/function kidWithHelper\(kid\)/.test(NEW.HELP),"kidWithHelper defined");
const OLDB=OLD?blocks(OLD):null;
ok(!!OLDB&&unbusyMiss.length===0,"control = this tree minus HLPBUSY: the block and every before/after pair found exactly once",unbusyMiss);
ok(!!OLDB&&!OLD.includes("kidWithHelper")&&!OLD.includes("HLPBUSY")&&!OLD.includes("_hbFloor")&&!OLD.includes("_kwh"),"the control really lacks the feature (no kidWithHelper, no HLPBUSY line left)");

function iso(){ const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
const TODAY=iso();
function at(h,m){ const d=new Date(); d.setHours(h,m||0,0,0); return d.getTime(); }
const stamp=new Date(); const ST=stamp.getFullYear()+"-"+(stamp.getMonth()+1)+"-"+stamp.getDate();   // _mlDayStamp format

function run(B,o){
  o=o||{};
  const tasks=o.tasks;
  const ctx={ console, ROSTER:["ava","ben","cal"], db:null, checked:o.checked||{}, momMoves:{},
    getActiveTasks:()=>tasks, weekData:{tasks}, morningComplete:k=>(o.ready||{})[k]!==false, bbActive:()=>null,
    momHere:()=>true, adminPinUnlocked:true, renderAll:()=>{}, renderAllSoon:()=>{},
    pageOn:k=>k==="helpers"?o.page!==false:true,
    DAYS:["monday","tuesday","wednesday","thursday","friday","saturday"],
    DAY_LBL:{monday:"Monday",tuesday:"Tuesday",wednesday:"Wednesday",thursday:"Thursday",friday:"Friday",saturday:"Saturday"},
    cap:s=>String(s||"").charAt(0).toUpperCase()+String(s||"").slice(1),
    esc:s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),
    document:{activeElement:null,getElementById:()=>null,createElement:()=>({}),body:{appendChild(){}}},
    Object, Array, String, Number, parseInt, isNaN, Math, JSON, Date, RegExp };
  ctx._mlNowOverride=(typeof o.now==="number")?o.now:10*60+30; ctx._mlLunchOverride=false;
  Object.defineProperty(ctx,"_todayDay",{get:()=>"thursday"});
  vm.createContext(ctx);
  vm.runInContext(B.UTIL,ctx); vm.runInContext(B.HELP,ctx); vm.runInContext(B.LOOP,ctx);
  vm.runInContext("momLoop="+JSON.stringify(o.momLoop||{cursor:0,order:["ava","ben","cal"]})+";",ctx);
  vm.runInContext("helpersData="+JSON.stringify(o.helpers||{})+"; helperDaysData="+JSON.stringify(o.days||{})+";",ctx);
  if(o.momHold) vm.runInContext("momHold="+JSON.stringify(o.momHold)+";",ctx);
  const call=x=>vm.runInContext(x,ctx);
  const lay=()=>call("mlQueueLay("+JSON.stringify(tasks)+")");
  return { ctx, call, lay, now:()=>call("mlNow()"), status:()=>call("mlStatus()"),
    kwh:k=>call("typeof kidWithHelper==='function'?kidWithHelper("+JSON.stringify(k)+"):null"),
    take:k=>call("_mlCanTakeMom("+JSON.stringify(k)+")"), hold:()=>call("JSON.stringify(momHold)") };
}
const toMin=s=>{const m=String(s||"").match(/(\d+):(\d+)\s*(AM|PM)/i);if(!m)return 0;let h=+m[1];if(m[3].toUpperCase()==="PM"&&h!==12)h+=12;if(m[3].toUpperCase()==="AM"&&h===12)h=0;return h*60+ +m[2];};
const C=(id,who,time,mom,sk,dur)=>({id,who,day:"thursday",time,dur:dur||20,mom,title:id,subjectKey:sk||id});
// ava: phonics with Grandma at 10:30, then two Mom cards. ben: two Mom cards. cal: independent only.
const T=[
  C("a_ph","ava","10:30 AM","required","phonics"),
  C("a_sp","ava","10:50 AM","required","spelling"),
  C("a_ma","ava","11:10 AM","required","math"),
  C("a_rd","ava","11:30 AM","none","reading"),
  C("b_ma","ben","10:30 AM","required","math"),
  C("b_sp","ben","10:50 AM","required","spelling"),
  C("c_rd","cal","10:30 AM","none","reading"),
];
const G={name:"Grandma",icon:"👵",pick:false,createdAt:1,help:{ava:{phonics:true}}};
const HERE={[TODAY]:{g:{arrived:at(10,0)}}};
const lt=(laid,id)=>toMin(laid.find(t=>t.id===id).time);

// ── 1. mlNow skips the held kid and picks the next one ─────────────────────
let ctl=run(NEW,{tasks:T});
ok(ctl.now().kid==="ava","control (no helper): Mom is with ava, her turn",ctl.now());
let r=run(NEW,{tasks:T,helpers:{g:G},days:HERE});
let w=r.kwh("ava");
ok(w&&w.id==="g","ava is with Grandma",w);
ok(w&&w.until===10*60+50&&!w.over,"until = later of arrival 10:00 / card 10:30 + 20 min = 10:50",w);
ok(r.kwh("ben")===null&&r.kwh("cal")===null,"the other kids are not with her");
{ const r1=run(NEW,{tasks:T,helpers:{g:G},days:{[TODAY]:{g:{arrived:at(10,40)}}}}); ok(r1.kwh("ava").until===10*60+60,"she arrived 10:40 (after now and the card) → until 11:00",r1.kwh("ava")); }
{ const r1=run(NEW,{tasks:T,helpers:{g:G},days:{[TODAY]:{g:{arrived:1}}}}); ok(r1.kwh("ava").until===10*60+50,"an arrival stamp from another day is not read as a time today",r1.kwh("ava")); }
let n=r.now();
ok(n.kid==="ben"&&n.borrowed,"mlNow skips ava and picks ben",n);
ok(/ava is with Grandma till about 10:50 AM/i.test(n.why),"…and says why in plain words",n.why);
ok(r.call('mlRemaining("ava").map(function(t){return t.id;}).join()')==="a_sp,a_ma","the held CARD is still off Mom's list (old rule kept)");
ok(r.call('mlNextCard("ava").id')==="a_sp","ava's own next Mom card is unchanged (spelling)");
ok(r.take("ava")===false&&r.take("ben")===true,"_mlCanTakeMom: never ava while she is with Grandma");
let st=r.status(), sa=st.find(x=>x.kid==="ava");
ok(sa.state==="helper"&&sa.helper==="with Grandma till about 10:50 AM","mlStatus: ava's chip says with Grandma till about 10:50 AM",sa);
ok(st.find(x=>x.kid==="ben").state==="withMom","mlStatus: ben is with Mom");
r.call("momHere=function(){return true;}");
const strip=r.call("mlStripHTML()");
ok(strip.includes("with Grandma till about 10:50 AM")&&/now with <span[^>]*>Ben/.test(strip),"the strip shows the words and Mom with ben");

// ── 2. the moment the held card is ticked she is Mom's again ───────────────
r=run(NEW,{tasks:T,helpers:{g:G},days:HERE,checked:{a_ph:"10:44 AM"}});
ok(r.kwh("ava")===null,"phonics ticked → ava is no longer with Grandma");
ok(r.now().kid==="ava"&&!r.now().borrowed,"…and is back first in Mom's list",r.now());
ok(r.take("ava")===true,"…and can take Mom again");

// ── 3. no momHold lands on the held kid ───────────────────────────────────
r=run(NEW,{tasks:T,helpers:{g:G},days:HERE,momHold:{kid:"ava",id:"a_sp",day:"thursday"}});
n=r.now();
ok(!(n.held&&n.kid==="ava")&&n.kid==="ben","a started session with ava waits while she is with Grandma",n);
ok(r.hold()===JSON.stringify({kid:"ava",id:"a_sp",day:"thursday"}),"…read-time only: the stored hold is untouched (nothing written)");
r=run(NEW,{tasks:T,helpers:{g:G},days:HERE,momHold:{kid:"ava",id:"a_sp",day:"thursday"},checked:{a_ph:"10:44 AM"}});
ok(r.now().held&&r.now().kid==="ava","…and resumes the moment phonics is ticked",r.now());
r=run(NEW,{tasks:T,helpers:{g:G},days:HERE});
r.call('mlOnCheck('+JSON.stringify(T[3])+')');   // ava ticks an independent card
r.call('_mlStayWith('+JSON.stringify(T[1])+')');   // Mom card checked out of band
ok(r.hold()==="{}","mlOnCheck / _mlStayWith: no hold lands on ava while she is with Grandma",r.hold());
// control: the same check with ava as Mom's kid DOES lock (proves the call path is live)
const Tb=T.map(x=>x.id==="a_rd"?Object.assign({},x,{time:"10:10 AM"}):x);
ctl=run(NEW,{tasks:Tb});
ctl.call('mlOnCheck('+JSON.stringify(Tb[3])+')');
ok(JSON.parse(ctl.hold()).kid==="ava","control: without Grandma ava's buffer check locks a session",ctl.hold());
r=run(NEW,{tasks:Tb,helpers:{g:G},days:HERE});
r.call('mlOnCheck('+JSON.stringify(Tb[3])+')');
ok(r.hold()==="{}","with Grandma the same buffer check locks nothing",r.hold());

// ── 4. the lay: ava's Mom block at/after `until`, the helper's card not pushed ──
r=run(NEW,{tasks:T,helpers:{g:G},days:HERE});
let L=r.lay();
w=r.kwh("ava");
const avaMom=Math.min(lt(L,"a_sp"),lt(L,"a_ma"));
ok(avaMom>=w.until,"ava's Mom block starts at/after until (10:50)",{avaMom,until:w.until});
ok(lt(L,"a_ph")===toMin("10:30 AM"),"Grandma's phonics keeps its 10:30 slot",L.find(t=>t.id==="a_ph").time);
ok(lt(L,"b_ma")<avaMom,"ben's block goes first",[lt(L,"b_ma"),avaMom]);
ok(lt(L,"c_rd")===toMin("10:30 AM"),"cal's own card does not move");
// an independent card in hand pushes phonics past `until` → Mom's block waits for phonics' real end, not just `until`
const T2=[C("a_wr","ava","10:20 AM","none","writing")].concat(T);
r=run(NEW,{tasks:T2,helpers:{g:G},days:HERE});
L=r.lay(); w=r.kwh("ava");
const phE=lt(L,"a_ph")+20, m2=Math.min(lt(L,"a_sp"),lt(L,"a_ma"));
ok(phE>w.until,"(setup: phonics really lands after the projected until)",{phE,until:w.until});
ok(m2>=phE,"Mom's block waits for phonics to end — the helper's card is never pushed by it",{m2,phE});
ok(lt(L,"a_ph")===toMin("10:40 AM"),"phonics sits right after the card in hand (10:40)",L.find(t=>t.id==="a_ph").time);
ok(lt(L,"a_wr")===toMin("10:20 AM"),"ava's own card in hand stays put");
ctl=run(OLDB||NEW,{tasks:T2,helpers:{g:G},days:HERE});
const Lold=ctl.lay();
ok(lt(Lold,"a_wr")===lt(L,"a_wr"),"her independent card in hand lays where it did before the change");

// ── 5. the projected time holds still as the clock moves (hub review 2026-12-02: it used to slide with now) ──
// only ava needs Mom here, so nothing else decides where her Mom block starts
const TA=T.filter(t=>t.who!=="ben");
[10*60+5,10*60+28,10*60+45,10*60+50].forEach(nw=>{
  const r5=run(NEW,{tasks:TA,helpers:{g:G},days:HERE,now:nw}), w5=r5.kwh("ava"), L5=r5.lay();
  ok(w5&&w5.until===10*60+50&&!w5.over,"now "+nw+": until is still 10:50 (end), not now + 20",w5);
  ok(r5.status().find(x=>x.kid==="ava").helper==="with Grandma till about 10:50 AM","now "+nw+": the chip still says till about 10:50 AM");
  ok(/Ava is with Grandma till about 10:50 AM/.test(r5.now().why),"now "+nw+": mlNow's words say 10:50 AM",r5.now().why);
  ok(Math.min(lt(L5,"a_sp"),lt(L5,"a_ma"))===10*60+50,"now "+nw+": her Mom block starts at end (10:50)",L5.filter(t=>t.who==="ava").map(t=>t.id+" "+t.time));
  ok(lt(L5,"a_ph")===toMin("10:30 AM"),"now "+nw+": phonics keeps 10:30");
});

// ── 6. `end` passed, card still unticked → the hold stands; until = now + 5, "still with …" ──
[[11*60+5,11*60+10],[11*60+40,11*60+45]].forEach(([nw,u])=>{
  const r6=run(NEW,{tasks:TA,helpers:{g:G},days:HERE,now:nw}), w6=r6.kwh("ava"), L6=r6.lay();
  ok(w6&&w6.until===u&&w6.over===true,"now "+nw+", phonics still open: still with Grandma, until = now + 5, over",w6);
  ok(r6.call("kidWithHelperLbl(kidWithHelper('ava'))")==="still with Grandma","…the words are \"still with Grandma\" (no time)");
  ok(r6.status().find(x=>x.kid==="ava").helper==="still with Grandma","…the chip says still with Grandma");
  ok(r6.now().why==="Ava is still with Grandma"&&!r6.now().kid,"…mlNow says Ava is still with Grandma and sends Mom to nobody",r6.now());
  ok(Math.min(lt(L6,"a_sp"),lt(L6,"a_ma"))===u,"…her Mom block starts at now + 5",L6.filter(t=>t.who==="ava").map(t=>t.id+" "+t.time));
  ok(Math.min(lt(L6,"a_sp"),lt(L6,"a_ma"))>=lt(L6,"a_ph")+20,"…and still after phonics' end (the helper's card is not pushed)");
});
r=run(NEW,{tasks:T,helpers:{g:G},days:HERE,now:11*60+5});
w=r.kwh("ava");
ok(w&&w.until===11*60+10&&w.over,"with ben too: 11:05, until 11:10, over",w);
ok(r.now().kid==="ben"&&/Ava is still with Grandma/.test(r.now().why),"…Mom goes to ben; the borrowed words say still with Grandma",r.now());
ok(r.call("mlStripHTML()").includes("still with Grandma"),"…the strip says still with Grandma");
L=r.lay();
ok(Math.min(lt(L,"a_sp"),lt(L,"a_ma"))>=11*60+10,"…and her Mom block waits");

// ── 7. pick mode: nothing picked → never busy; picked → busy ───────────────
const GP=Object.assign({},G,{pick:true});
r=run(NEW,{tasks:T,helpers:{g:GP},days:HERE});
ok(r.kwh("ava")===null&&r.now().kid==="ava","pick mode, nothing picked: ava is Mom's as before");
const ctlP=run(OLDB||NEW,{tasks:T,helpers:{g:GP},days:HERE});
ok(JSON.stringify(r.lay())===JSON.stringify(ctlP.lay()),"pick mode, nothing picked: lay identical to the code without HLPBUSY");
r=run(NEW,{tasks:T,helpers:{g:GP},days:{[TODAY]:{g:{arrived:at(10,0),took:{a_ph:true}}}}});
ok(r.kwh("ava")&&r.now().kid==="ben","pick mode, phonics picked: ava is with Grandma");

// ── 8. marked left → over at once ─────────────────────────────────────────
r=run(NEW,{tasks:T,helpers:{g:G},days:{[TODAY]:{g:{arrived:at(10,0),left:at(10,35)}}}});
ok(r.kwh("ava")===null&&r.now().kid==="ava","Grandma left: ava is Mom's at once (phonics too)");
ok(r.call('mlNextCard("ava").id')==="a_ph","…phonics is Mom's again");
// not arrived yet, but Mom handed her the card with "Give … more" → not busy
r=run(NEW,{tasks:T,helpers:{g:Object.assign({},G,{days:{thursday:{start:"10:00 AM",end:"12:00 PM"}}})},days:{}});
r.call('helperGiveData={"'+TODAY+'":{g:{a_sp:{at:1,who:"ava",sk:"spelling"}}}}');
ok(r.call('helperGivenTo('+JSON.stringify(T[1])+')')==="g","(setup: spelling handed to Grandma, who has not arrived)");
ok(r.kwh("ava")===null,"a helper who has not arrived does not make the kid busy");

// ── 9. two kids, one helper: only the first is with her ────────────────────
const G2={name:"Grandma",icon:"👵",pick:false,createdAt:1,help:{ava:{phonics:true},ben:{spelling:true}}};
r=run(NEW,{tasks:T,helpers:{g:G2},days:HERE});
ok(r.kwh("ava")&&r.kwh("ben")===null,"ava's held card comes first (10:30) → only ava is with Grandma");
ok(r.now().kid==="ben","…ben stays in Mom's list (his spelling is still Grandma's card)");
ok(r.call('mlNextCard("ben").id')==="b_ma","…Mom does ben's math");
r=run(NEW,{tasks:T,helpers:{g:G2},days:HERE,checked:{a_ph:"10:45 AM"}});
ok(r.kwh("ava")===null&&r.kwh("ben")&&r.kwh("ben").id==="g","phonics ticked → Grandma moves on to ben");
ok(r.now().kid==="ava","…and Mom goes to ava");
// a kid whose ONLY Mom-required card is the held one: done for Mom, never shown as busy, and holds Grandma first
const T3=T.concat([C("c_ph","cal","10:15 AM","required","phonics")]);
const G3={name:"Grandma",icon:"👵",pick:false,createdAt:1,help:{ava:{phonics:true},cal:{phonics:true}}};
r=run(NEW,{tasks:T3,helpers:{g:G3},days:HERE});
ok(r.kwh("cal")&&r.kwh("ava")===null,"cal's only Mom card (10:15) is with Grandma → cal is with her, ava is not yet");
ok(r.status().find(x=>x.kid==="cal").state==="done","cal reads done for Mom (nothing left of hers)");
ok(r.now().kid==="ava","Mom goes to ava as before");
const ctl3=run(OLDB||NEW,{tasks:T3,helpers:{g:G3},days:HERE});
ok(JSON.stringify(r.now())===JSON.stringify(ctl3.now()),"…mlNow identical to the code without HLPBUSY here");

// ── 10. Mom off: helper-held cards behave exactly as today ──────────────────
const OFF={cursor:0,order:["ava","ben","cal"],momOff:ST};
r=run(NEW,{tasks:T,helpers:{g:G},days:HERE,momLoop:OFF});
const ro=run(OLDB||NEW,{tasks:T,helpers:{g:G},days:HERE,momLoop:OFF});
ok(r.now().momOff&&JSON.stringify(r.now())===JSON.stringify(ro.now()),"Mom off: mlNow identical to the code without HLPBUSY");
L=r.lay();
ok(JSON.stringify(L)===JSON.stringify(ro.lay()),"Mom off: lay identical to the code without HLPBUSY (phonics with Grandma, Mom cards greyed)");
ok(!L.find(t=>t.id==="a_ph")._momWait&&L.find(t=>t.id==="a_sp")._momWait,"…phonics not greyed, spelling greyed");

// ── 11. control: no helper here / Helpers page off → identical to the code without HLPBUSY ──
if(OLDB){
  const cases=[
    ["no helper at all",{tasks:T}],
    ["helper defined, not arrived",{tasks:T,helpers:{g:G},days:{}}],
    ["helper arrived, Helpers page off",{tasks:T,helpers:{g:G},days:HERE,page:false}],
    ["helper left",{tasks:T,helpers:{g:G},days:{[TODAY]:{g:{arrived:at(10,0),left:at(10,20)}}}}],
    ["no helper, hold on ava",{tasks:T,momHold:{kid:"ava",id:"a_sp",day:"thursday"}}],
    ["no helper, buffer + 11:05",{tasks:T2,now:11*60+5}],
    ["no helper, cursor on ben",{tasks:T,momLoop:{cursor:1,order:["ava","ben","cal"]}}],
    ["no helper, ava not ready",{tasks:T,ready:{ava:false}}],
    ["no helper, Mom off",{tasks:T,momLoop:OFF}],
  ];
  cases.forEach(([nm,o])=>{
    const a=run(NEW,o), b=run(OLDB,o);
    ok(JSON.stringify(a.now())===JSON.stringify(b.now()),"control "+nm+": mlNow identical",[a.now(),b.now()]);
    ok(JSON.stringify(a.status())===JSON.stringify(b.status()),"control "+nm+": mlStatus identical");
    ok(JSON.stringify(a.lay())===JSON.stringify(b.lay()),"control "+nm+": lay identical");
    ok(["ava","ben","cal"].every(k=>a.take(k)===b.take(k)),"control "+nm+": _mlCanTakeMom identical");
    a.call("momHere=function(){return true;}"); b.call("momHere=function(){return true;}");
    ok(a.call("mlStripHTML()")===b.call("mlStripHTML()"),"control "+nm+": strip identical");
    ["a_rd","a_sp","b_ma"].forEach(id=>{
      const t=JSON.stringify((o.tasks||T).find(x=>x.id===id));
      a.call("mlOnCheck("+t+")"); b.call("mlOnCheck("+t+")");
    });
    ok(a.hold()===b.hold(),"control "+nm+": mlOnCheck holds identical",[a.hold(),b.hold()]);
  });
}

console.log(pass+" passed, "+fail+" failed");
process.exit(fail?1:0);

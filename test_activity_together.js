/*
 * 🎯 ACTTIME2 — Activity time, step 2: together time (acttime.js ACTTIME2 block + tagged lines, index.html's one ACTTIME2 line on
 * Dad's Day). Her words 2026-12-02: "maybe even assign a sibling to do with them … quality time as with kids, each other, mom and
 * dad with a kid"; another family's mom 2026-12-03: an older kid with a younger one, a kid with Dad, a kid with Mom, cousins or
 * friends who visit. Go: 2026-12-04.
 *
 * The WHOLE app runs in the vm sandbox of test_demo_week.js on a synthetic family, twice: THIS tree, and a CONTROL = this tree with
 * step 2 taken out (acttime.js's ACTTIME2 block removed and every tagged line undone from a literal before/after pair found exactly
 * once; index.html's one ACTTIME2 line undone the same way; the control is asserted to lack the feature). Step 1 (ACTTIME) stays in
 * both. No origin/main and no git is read. No kid or family names: the fixture is synthetic (kid_a … kid_d, "Kid A" …).
 *   run: node test_activity_together.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const PM=require(path.join(__dirname,"perf_budget_measure.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const SRC=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
const ACT=fs.readFileSync(path.join(__dirname,"acttime.js"),"utf8");
const PLAY=fs.readFileSync(path.join(__dirname,"play.js"),"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
function firstDiff(a,b){ let i=0; while(i<a.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-120),i+160)+"  ≠  …"+b.slice(Math.max(0,i-120),i+160); }

// ── the control: step 2 out ──
// acttime.js: [step-1 text, this tree's text] — each "this tree" text is found exactly once and put back to step 1's
const ACT_PAIRS=[
  ["    const L=actList(v,kid); if(!L.length) return \"\";\n",
   "    const L=actWith(actList(v,kid),where,kid); if(!L.length) return \"\";   // ACTTIME2: Dad's Day keeps \"with Dad\"; a brother-and-sister pair is one row where every kid is listed\n"],
  ["    return h+'</div>';\n  }catch(e){ return \"\"; }\n}\n",
   "    return where===\"dad\"?'<div style=\"margin:10px 12px 0\">'+h+'</div></div>':h+'</div>';   // ACTTIME2: Dad's Day's own 12px gutters\n  }catch(e){ return \"\"; }\n}\n"],
  ["  if(r.done){\n    h+='<div style=\"display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px\"><span data-act-done=\"1\"",
   "  h+=actWithLine(r);   // ACTTIME2: \"with Kid B\" · \"with Mom\" · \"with Dad\" · \"with <a visitor>\"\n  if(r.done){\n    h+='<div style=\"display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px\"><span data-act-done=\"1\""],
  ["  if(!o.kc) return h+'</div>';\n",
   "  if(o.mom) h+=actEdHTML(I,D);   // ACTTIME2: ✏️ Edit · 🗑 Delete (Mom; a done plan has ↩ Undo instead)\n  if(!o.kc) return h+'</div>';\n"],
  ["  if(!actLive()){ r.done=ts; actToast(",
   "  if(!actLive()) actMateDone(iso,r,ts,n);   // ACTTIME2: dry run — the brother or sister shows done too, in memory\n  if(!actLive()){ r.done=ts; actToast("],
  ["    if(!committed){ r.done=(snap",
   "    if(!committed) actMateDone(iso,r,ts,n);   // ACTTIME2: done on another device — the brother or sister too (their own transaction: still paid once)\n    if(!committed){ r.done=(snap"],
  ["    db.ref(\"play/plPlays\").push({kid:r.kid,act:(r.pick&&r.pick.act)||r.act||null,t:actTitle(r),bin:null,at:ts,done:true});   // the School Room's plays log\n    r.done=ts;",
   "    actLog(P,r,ts);   // ACTTIME2: the School Room's plays log, its push key kept on the record (logKey) so ↩ Undo can take the line back\n    actMateDone(iso,r,ts,n);   // ACTTIME2: the brother or sister is done too, paid once on their own record\n    r.done=ts;"],
  ["    db.ref(\"actTime/\"+iso+\"/\"+id).update({done:null,bid:null});\n",
   "    if(r.logKey) db.ref(\"play/plPlays/\"+r.logKey).remove();   // ACTTIME2: the plays-log line Done added\n    db.ref(\"actTime/\"+iso+\"/\"+id).update(r.logKey?{done:null,bid:null,logKey:null}:{done:null,bid:null});   // ACTTIME2: + logKey (a step-1 Done has none: the same update as before)\n"],
  ["  const r=actRec(iso,id); if(!r||!r.done) return false;\n",
   "  const r=actRec(iso,id), M0=r&&!r.done?actMate(iso,r):null; if(M0&&M0.r.done) return actUndo(iso,M0.id);   // ACTTIME2: only the partner is done — undo that one\n  if(!r||!r.done) return false;\n"],
  ["  delete r.done; delete r.bid; actPaint(); return true;\n",
   "  actMateUndo(iso,r);   // ACTTIME2: the brother or sister's Done undone too\n  delete r.done; delete r.bid; delete r.logKey; actPaint(); return true;   // ACTTIME2: + logKey\n"],
  ["    if(kid&&actKids().some(function(k){ return k.id===kid; })) actP.kids[kid]=1;\n",
   "    if(kid&&actKids().some(function(k){ return k.id===kid; })) actP.kids[kid]=1;\n    actP.w=\"own\"; actP.mate=null; actP.guest=\"\"; actP.ed=null;   // ACTTIME2: Who with? (on their own unless Mom picks) · ed = the plan being edited\n"],
  ["  let h='<h2 '+ACT_H2+'>\\u{1F4C5} Plan an activity</h2>';\n",
   "  let h='<h2 '+ACT_H2+'>\\u{1F4C5} Plan an activity</h2>';\n  if(P.ed) h='<h2 '+ACT_H2+'>\\u270F\\uFE0F Edit the plan</h2>';   // ACTTIME2\n"],
  ["'data-actp-kid=\"'+esc(k.id)+'\"'); }).join(\"\")+'</div>';\n",
   "'data-actp-kid=\"'+esc(k.id)+'\"'); }).join(\"\")+'</div>';\n  h+=actWithPick(P);   // ACTTIME2: Who with?\n"],
  ["  for(let m=7*60;m<=20*60;m+=15) opt+='<option value=\"'+m+'\"'+(P.at===m?' selected':'')+'>'+fromMin(m)+'</option>';\n",
   "  for(let m=7*60;m<=20*60;m+=15) opt+='<option value=\"'+m+'\"'+(P.at===m?' selected':'')+'>'+fromMin(m)+'</option>';\n  if(P.at!=null&&(P.at%15||P.at<7*60||P.at>20*60)) opt+='<option value=\"'+P.at+'\" selected>'+fromMin(P.at)+'</option>';   // ACTTIME2: an edited plan keeps its own time (🙋's \"now\")\n"],
  ["  h+='<button data-actp-save=\"1\" onclick=\"actPlanSave()\" '+ACT_GO+'>\\u{1F4C5} Plan it</button>';\n",
   "  h+='<button data-actp-save=\"1\" onclick=\"actPlanSave()\" '+ACT_GO+'>'+(P.ed?'\\u2713 Save changes':'\\u{1F4C5} Plan it')+'</button>';   // ACTTIME2: an edit saves changes\n"],
  ["function actPlanKid(k){ if(!actP) return; if(actP.kids[k]) delete actP.kids[k]; else actP.kids[k]=1; actPlanPaint(); }\n",
   "function actPlanKid(k){ if(!actP) return; if(actP.ed){ actP.kids={}; actP.kids[k]=1; } else if(actP.kids[k]) delete actP.kids[k]; else actP.kids[k]=1; if(actP.mate===k) actP.mate=null; actPlanPaint(); }   // ACTTIME2: an edit is one kid's plan; a kid is never their own partner\n"],
  ["  if(P.any){ base.kinds=kinds; base.t=actKindsT(kinds); } else { base.act=P.act; base.t=P.t; }\n",
   "  if(P.any){ base.kinds=kinds; base.t=actKindsT(kinds); } else { base.act=P.act; base.t=P.t; }\n  if(!actWithOk(P,kids,base)) return [];   // ACTTIME2: Who with? checked; with Mom / Dad / a visitor rides on base.with\n  if(P.ed||P.w===\"kid\") return actPlanSave2(P,kids,base);   // ACTTIME2: an edit, or a brother and sister together (two linked records, one update)\n"],
  ["  if(actLive()) db.ref(\"actTime/\"+actK.iso+\"/\"+actK.id+\"/pick\").set(r.pick);\n",
   "  if(actLive()) db.ref(\"actTime/\"+actK.iso+\"/\"+actK.id+\"/pick\").set(r.pick);\n  actMatePick(actK.iso,r);   // ACTTIME2: the brother or sister gets the same idea\n"],
];
const IDX_PAIRS=[
  ["  try{ h+=dadSchedHTML(dn); }catch(e){}   // 👨 DADFIX: 🗓 My schedule today\n",
   "  try{ h+=dadSchedHTML(dn); }catch(e){}   // 👨 DADFIX: 🗓 My schedule today\n  if(typeof actHTML===\"function\") h+=actHTML(\"dad\",\"dad\");   // ACTTIME2: 🎯 Activity time with Dad, under his schedule\n"],
];
const K0=ACT.indexOf("// ACTTIME2_START"), K1=ACT.indexOf("// ACTTIME2_END\n");
const BLOCK=(K0>=0&&K1>K0)?ACT.slice(K0,K1+"// ACTTIME2_END\n".length):"";
function undo(src,pairs,what){ pairs.forEach(function(p){ if(count(src,p[1])!==1) throw new Error(what+": change not found once: "+p[1].slice(0,90)); src=src.split(p[1]).join(p[0]); }); return src; }
const ACT_BASE=undo(ACT.split(BLOCK).join(""),ACT_PAIRS,"acttime.js");
const BASE=undo(SRC,IDX_PAIRS,"index.html");

console.log("the change is where it should be");
ok("acttime.js carries ONE ACTTIME2 block citing her words, 2026-12-02 / 2026-12-03, and why two linked records",BLOCK.length>3000&&count(ACT,"// ACTTIME2_START")===1&&count(ACT,"// ACTTIME2_END")===1&&/2026-12-02/.test(BLOCK)&&/2026-12-03/.test(BLOCK)&&BLOCK.indexOf("assign a sibling to do with them")>0&&BLOCK.indexOf("TWO LINKED RECORDS")>0);
ok("every tagged step-2 line in acttime.js is one of the "+ACT_PAIRS.length+" pairs (none untracked)",(function(){ const out=ACT.split(BLOCK).join(""); const tagged=out.split("\n").filter(l=>/ACTTIME2/.test(l)); const inPairs=ACT_PAIRS.map(p=>p[1]).join("\n").split("\n").filter(l=>/ACTTIME2/.test(l)); return tagged.length>0&&tagged.length===inPairs.length&&tagged.every(l=>inPairs.indexOf(l)>=0); })());
ok("the control acttime.js lacks the feature: no ACTTIME2, no with / edit / delete / logKey, and it still parses",ACT_BASE.indexOf("ACTTIME2")<0&&!/\.with\b|actEdit|actDel|actWith|actMate|logKey|actPlanSave2/.test(ACT_BASE)&&(function(){ try{ new Function(ACT_BASE); return true; }catch(e){ return false; } })());
ok("…and every step-1 line is back exactly once",ACT_PAIRS.every(p=>count(ACT_BASE,p[0])===1));
ok("index.html: ONE added line, tagged \"// ACTTIME2:\", drawing only (no db, no storage)",count(SRC,"ACTTIME2")===1&&BASE.indexOf("ACTTIME2")<0&&IDX_PAIRS.every(p=>count(BASE,p[0])===1)&&!/\bdb\b|HA_LS|\.set\(|\.update\(|\.remove\(/.test(IDX_PAIRS[0][1].replace(IDX_PAIRS[0][0],"")));
ok("play.js is untouched by step 2",PLAY.indexOf("ACTTIME2")<0);
{ const all=BLOCK+ACT_PAIRS.map(p=>p[1]).join("\n");
  ok("no regex lookbehind, no ?. / ??, no listener (.on / .off) in step 2",!/\(\?<[=!]/.test(all)&&!/\?\.[A-Za-z_$(\[]|\?\?/.test(all.replace(/\/\/[^\n]*/g,""))&&!/\.on\(|\.off\(/.test(all));
  ok("no week, scheduler, sweep or projection name in step 2",!/weekData|mlQueueLay|packDay|packAround|mlEveningSweep|wkProj|REPROJ|relayWeek/.test(all.replace(/\/\/[^\n]*/g,""))); }
{ const code=BLOCK.split("\n").filter(l=>!/^\s*\/\//.test(l)).join("\n");
  const w=code.match(/db\.ref\([^)]*\)\.(set|update|remove|transaction|push)\(/g)||[];
  ok("the block's saves: together-plan update · edit update · delete update · log push + key · partner done tx, bid, log remove, undo update, pick (10 sites)",w.length===10,w);
  ok("…each behind actLive(): three one-liners, the partner's Done after its dry-run return, its Undo inside if(actLive()){, the log only from live paths",
    count(code,"if(actLive()) db.ref(")===3&&code.indexOf('if(keys.length&&actLive()) db.ref("actTime").update(up);')>0&&/function actMateDone[^]*?if\(!actLive\(\)\)\{ if\(!m\.done\) m\.done=ts; return true; \}[^]*?db\.ref\(P\+"\/done"\)\.transaction/.test(code)&&/function actMateUndo[^]*?if\(actLive\(\)\)\{\n[^]*?db\.ref\("actTime\/"\+iso\+"\/"\+M\.id\)\.update/.test(code)&&count(ACT,"actLog(P,")===3); }   // its definition + Done's call + the partner's
const GROW=Buffer.byteLength(SRC)-Buffer.byteLength(BASE), AGROW=Buffer.byteLength(ACT)-Buffer.byteLength(ACT_BASE);
console.log("  (index.html +"+GROW+" bytes; acttime.js +"+AGROW+" bytes → "+Buffer.byteLength(ACT)+")");
ok("index.html grows under 200 bytes; the rest is in the lazy acttime.js",GROW>0&&GROW<200,GROW);
{ const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"acttogether_base_")); fs.writeFileSync(path.join(tmp,"index.html"),BASE);
  const a=PM.measure(__dirname).bootListeners, b=PM.measure(tmp).bootListeners;
  ok("start-up listeners unchanged ("+a.count+" both)",a.count===b.count&&JSON.stringify(a.byFunction)===JSON.stringify(b.byFunction));
  fs.rmSync(tmp,{recursive:true,force:true}); }
const BASE_PATH=path.join(os.tmpdir(),"act_together_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);

// ── the made-up family (as test_activity_time.js) ──
const HAVE={crayons:true,blocks:true,puzzles:true,balls:true,chalk:true};
function fixture(){ const d=JSON.parse(JSON.stringify(FX.db)); d.play={have:HAVE}; return d; }
async function world(o){
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const db=S.makeDb(fixture(),clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  let seed=4242; const M=Object.create(Math); M.random=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const A=S.bootDevice({name:o.name,dev:"dev_a",db,clock,sched,family:FX.family,indexPath:o.base?BASE_PATH:path.join(__dirname,"index.html"),globals:{Math:M}});
  A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  const W={A,db,clock,sched,flush,R:e=>A.run(e),act:o.base?ACT_BASE:ACT};
  W.roll=async iso=>{ clock.now=hm(iso,0,0)+30000; A.fn("dayRollCheck")(); await flush(90000); };
  W.at=async(iso,h,m)=>{ clock.now=hm(iso,h,m); await flush(2000); };
  W.R('__HARNESS_NO_RENDER=true; tab="kids"; var __toasts=[]; gwShowToast=function(s){ __toasts.push(String(s)); };');
  W.writes=async expr=>{ const m=W.db.log.length; const v=W.R(expr); await flush(3000); return {v:v,w:W.db.log.slice(m).map(l=>l.op+" "+l.path),L:W.db.log.slice(m)}; };
  W.writesP=async expr=>{ const m=W.db.log.length; W.R('var __pv=undefined; Promise.resolve('+expr+').then(function(v){ __pv=v; });'); await flush(1500); await flush(1500); return {v:W.R("__pv"),w:W.db.log.slice(m).map(l=>l.op+" "+l.path),L:W.db.log.slice(m)}; };
  W.toast=()=>W.R('__toasts[__toasts.length-1]');
  return W;
}
const loadFiles=W=>{ W.A.run(PLAY); W.A.run(W.act); W.R("window.plHave="+JSON.stringify(HAVE)); };
const refresh=async W=>{ W.R('Object.keys(_actC).forEach(function(k){ _actC[k].at=0; })'); W.R("kcTodayHTML('kid_a')"); await W.flush(2000); };
const putRec=(Ws,iso,id,r)=>Ws.forEach(W=>{ W.db.api("dev_seed").ref("actTime/"+iso+"/"+id).set(r); });
const PROBE=`(function(){
  var out={}, sv0={kid:kid,day:day,tab:tab,who:mpSchWho,sd:mpSchDay};
  try{
    var S=function(k){ var el={innerHTML:""}; kid=k; day=_todayDay; renderSchedule(el,{kc:true}); return el.innerHTML; };
    out.schedMom=S("mom"); out.schedA=S("kid_a");
    kid=sv0.kid; day=sv0.day;
    mpSchSet("today"); mpSchDay=null; mpSchWho="mom"; out.mpMom=mpSchBody(); mpSchWho="all"; out.mpAll=mpSchBody(); mpSchWho="kid_b"; out.mpB=mpSchBody();
    out.dad=(function(){ var el={innerHTML:""}; renderDadsDay(el); return el.innerHTML; })();
    ["kid_a","kid_b","kid_c"].forEach(function(k){ out["kc_"+k]=kcTodayHTML(k); });
  }finally{ kid=sv0.kid; day=sv0.day; tab=sv0.tab; mpSchWho=sv0.who; mpSchDay=sv0.sd; }
  return JSON.stringify(out);
})()`;
const probe=(W,mom)=>{ W.R(mom?"haMomOn()":"haMomOff()"); const o=JSON.parse(W.R(PROBE)); W.R("haMomOn()"); return o; };
const partOf=(h,attr)=>{ attr=attr||'data-act="'; const i=h.indexOf('<div '+attr); if(i<0) return ""; let d=0, j=i; const re=/<div\b|<\/div>/g; re.lastIndex=i; let m; while((m=re.exec(h))){ d+=m[0]==="</div>"?-1:1; if(!d){ j=m.index+6; break; } } return h.slice(i,j); };
const noEd=h=>{ let x=h; for(let g=0;g<40;g++){ const p=partOf(x,'data-act-ed="1"'); if(!p) break; x=x.replace(p,""); } return x; };
const tagsBalanced=h=>["div","span","button","select","option","input"].every(t=>t==="input"||count(h,"<"+t+">")+count(h,"<"+t+" ")===count(h,"</"+t+">"));
const rows=h=>count(partOf(h),'data-act-row="');
const sheet=W=>W.R('(function(){ var e=document.getElementById("act-sheet"); return e?e.innerHTML:""; })()');
const bankSum=(W,k)=>{ const a=W.db.get("bank/"+k+"/adjustments")||{}; return Object.keys(a).filter(i=>/\u{1F3AF}/u.test(a[i].note||"")).reduce((s,i)=>s+(a[i].amount||0),0); };
const plays=W=>W.db.get("play/plPlays")||{};
const dry=(W,on)=>W.R(on?'HA_LS.setItem("ha_dryrun","1")':'HA_LS.removeItem("ha_dryrun")');
const T="2026-11-10";

(async function(){
  const N=await world({name:"this tree"}), C=await world({name:"control",base:true});
  for(const W of [N,C]){ await W.roll("2026-11-09"); await W.roll(T); await W.at(T,10,30); }
  ok("(set-up) both worlds: a school day, week 1",[N,C].every(W=>W.R("actOk()")===1));

  // ── 1 · plans made before this change: identical ──
  console.log("1 · step-1 records (made before this change) keep working unchanged");
  { const n=probe(N,true), c=probe(C,true);
    ok("no records: every screen, Dad's Day included, is the control's (Mom)",JSON.stringify(n)===JSON.stringify(c),firstDiff(JSON.stringify(n),JSON.stringify(c))); }
  putRec([N,C],T,"s1",{kid:"kid_a",act:"x1",t:"Chalk a hopscotch",mins:30,at:15*60,by:"mom",ts:1});
  putRec([N,C],T,"s2",{kid:"kid_b",kinds:["art"],t:"\u{1F3B2} Any idea: Art",mins:20,by:"mom",ts:2});
  putRec([N,C],T,"s3",{kid:"kid_c",act:"x2",t:"Build a tower",mins:20,at:661,by:"mom",ts:3});
  for(const W of [N,C]){ await W.flush(2000); await refresh(W); loadFiles(W); }
  ok("(set-up) acttime.js + play.js in both pages; only this tree has step 2",N.R('typeof actEdit==="function"&&typeof actPartHTML==="function"')&&C.R('typeof actEdit==="undefined"&&typeof actPartHTML==="function"'));
  { const nk=probe(N,false), ck=probe(C,false), n=probe(N,true), c=probe(C,true);
    ok("a kid's device: every screen byte-for-byte the control's (Kids' Corner, Schedule, agendas, Dad's Day)",JSON.stringify(nk)===JSON.stringify(ck),firstDiff(JSON.stringify(nk),JSON.stringify(ck)));
    ok("Mom: every screen the control's once the ✏️ Edit · 🗑 Delete row is taken out",Object.keys(n).every(k=>noEd(n[k])===c[k]),Object.keys(n).filter(k=>noEd(n[k])!==c[k]).map(k=>k+": "+firstDiff(noEd(n[k]),c[k])));
    ok("…which sits on each not-done row of Mom's agendas (3 on Mom's Day ▸ Schedule), never in Kids' Corner",count(n.mpMom,'data-act-ed="1"')===3&&count(n.mpMom,'data-act-edit="1"')===3&&count(n.mpMom,'data-act-del="1"')===3&&count(n.kc_kid_a,'data-act-ed')===0);
    ok("…no \u201cwith\u201d line on a step-1 record; Dad's Day shows no part (nothing is with Dad)",Object.keys(n).every(k=>n[k].indexOf("data-act-with")<0)&&n.dad.indexOf('data-act="')<0); }
  { const sA=[bankSum(N,"kid_a"),bankSum(C,"kid_a")];
    const a=await N.writes('actDone("'+T+'","s1")'), b=await C.writes('actDone("'+T+'","s1")');
    const norm=w=>w.map(x=>x.replace(/bd[0-9a-z]+$/,"bd*"));
    ok("Done on a step-1 record: the control's writes, plus ONE leaf — the plays-log key",JSON.stringify(norm(a.w))===JSON.stringify(norm(b.w).concat(["set actTime/"+T+"/s1/logKey"])),[a.w,b.w]);
    ok("…the same stars (+5 each world)",bankSum(N,"kid_a")-sA[0]===5&&bankSum(C,"kid_a")-sA[1]===5);
    const rn=N.db.get("actTime/"+T+"/s1"), rc=C.db.get("actTime/"+T+"/s1"), pk=Object.keys(plays(N));
    ok("…the record is the control's + logKey, and logKey names the plays-log line it pushed",JSON.stringify(Object.keys(rn).filter(k=>k!=="logKey").sort())===JSON.stringify(Object.keys(rc).sort())&&rn.logKey===pk[pk.length-1]&&plays(N)[rn.logKey].kid==="kid_a",[rn,rc]);
    const pn=await N.writes('actPickOpen("'+T+'","s2")'), pc=await C.writes('actPickOpen("'+T+'","s2")');
    await N.flush(2000); await C.flush(2000);
    const x=N.R('plActApi.ideas({kinds:["art"]})[0].id');
    const qn=await N.writes('actPickSave("'+x+'")'), qc=await C.writes('actPickSave("'+x+'")');
    ok("🎲 Pick on a step-1 record: the control's one leaf",JSON.stringify(qn.w)===JSON.stringify(qc.w)&&qn.w.length===1&&qn.w[0]==="set actTime/"+T+"/s2/pick",[qn.w,qc.w]);
    const un=await N.writes('actUndo("'+T+'","s1")'), uc=await C.writes('actUndo("'+T+'","s1")');
    ok("↩ Undo of it: the control's two writes with the log-line removal between them",un.w.length===3&&norm([un.w[0],un.w[2]]).join()===norm(uc.w).join()&&/^remove play\/plPlays\/-P/.test(un.w[1]),[un.w,uc.w]);
    ok("…this tree's plays log no longer has the line; the control's keeps it (step 1's known gap)",!plays(N)[rn.logKey]&&Object.keys(plays(C)).length===1);
    ok("…the records end identical (no done, bid or logKey)",JSON.stringify(N.db.get("actTime/"+T+"/s1"))===JSON.stringify(C.db.get("actTime/"+T+"/s1")));
    // a record done BEFORE this change (done + bid, no logKey): its Undo is step 1's exactly
    const d0=await C.writes('actDone("'+T+'","s3")');
    const rec=C.db.get("actTime/"+T+"/s3"), adj=C.db.get("bank/kid_c/adjustments/"+rec.bid);
    N.db.api("dev_seed").ref("actTime/"+T+"/s3").set(rec); N.db.api("dev_seed").ref("bank/kid_c/adjustments/"+rec.bid).set(adj); await N.flush(2000); await refresh(N);
    ok("(set-up) a step-1 Done record in this tree: done + bid, no logKey",N.R('!!actRec("'+T+'","s3").done&&!actRec("'+T+'","s3").logKey')&&d0.w.length===4);
    const u2=await N.writes('actUndo("'+T+'","s3")'), u3=await C.writes('actUndo("'+T+'","s3")');
    ok("…↩ Undo writes exactly what the control writes (no log removal it can't name)",JSON.stringify(norm(u2.w))===JSON.stringify(norm(u3.w))&&u2.w.length===2,[u2.w,u3.w]);
    ok("…and the update is step 1's own {done:null, bid:null}",u2.L[1].keys.join()==="done,bid"); }
  for(const W of [N,C]) W.R('actClose()');

  // ── 2 · Who with? ──
  console.log("2 · 📅 the plan sheet: Who with?");
  const AID=N.R('plActApi.ideas({})[0].id'), AT=N.R('plActApi.find("'+AID+'").t');
  { await N.writesP('actPlanSheet("'+AID+'","kid_a")'); const sh=sheet(N);
    await C.writesP('actPlanSheet("'+AID+'","kid_a")'); const shc=sheet(C);
    ok("the sheet asks \u201cWho with?\u201d: On their own (on) · With a brother or sister · With Mom · With Dad · With a visitor",sh.indexOf(">Who with?<")>0&&["own","kid","mom","dad","guest"].every(w=>count(sh,'data-actp-with="'+w+'"')===1)&&/<button data-actp-with="own"[^>]*background:#0f766e/.test(sh)&&sh.indexOf("With a brother or sister")>0&&sh.indexOf("With a visitor")>0&&tagsBalanced(sh),sh.slice(0,300));
    ok("…the control's sheet has none of it",shc.indexOf("Who with?")<0&&shc.indexOf("data-actp-with")<0);
    ok("…\u201cOn their own\u201d is step 1's save: no with field",N.R('actP.w')==="own");
    const r=await N.writes('actPlanSave()'), id=JSON.parse(JSON.stringify(r.v))[0], x=N.db.get("actTime/"+T+"/"+id);
    ok("On their own: ONE set, step 1's shape exactly {kid, act, t, mins, by, ts}",r.w.length===1&&r.w[0]==="set actTime/"+T+"/"+id&&JSON.stringify(Object.keys(x).sort())==='["act","by","kid","mins","t","ts"]',x);
    global.OWN=id; }
  { await N.writesP('actPlanSheet("'+AID+'","kid_a")'); N.R('actWithSet("mom"); actP.at=14*60;');
    ok("With Mom: no extra question",sheet(N).indexOf("data-actp-mate")<0&&sheet(N).indexOf("data-actp-guest")<0);
    const r=await N.writes('actPlanSave()'), id=JSON.parse(JSON.stringify(r.v))[0], x=N.db.get("actTime/"+T+"/"+id);
    ok("With Mom: ONE set, with = {k:\"mom\"}",r.w.length===1&&JSON.stringify(x.with)==='{"k":"mom"}'&&x.kid==="kid_a",x);
    global.MOM=id; }
  { await N.writesP('actPlanSheet("'+AID+'","kid_b")'); N.R('actWithSet("dad"); actP.at=16*60;');
    const r=await N.writes('actPlanSave()'), id=JSON.parse(JSON.stringify(r.v))[0], x=N.db.get("actTime/"+T+"/"+id);
    ok("With Dad: ONE set, with = {k:\"dad\"}",r.w.length===1&&JSON.stringify(x.with)==='{"k":"dad"}'&&x.kid==="kid_b",x);
    global.DAD=id; }
  { await N.writesP('actPlanSheet("'+AID+'","kid_c")'); N.R('actWithSet("guest")');
    const sh=sheet(N);
    ok("With a visitor: a name box, and the sheet says a visitor gets no stars and nothing in the app",sh.indexOf('data-actp-guest="1"')>0&&sh.indexOf("maxlength=\"40\"")>0&&sh.indexOf("a visitor gets no stars and nothing in the app")>0);
    const e=await N.writes('actPlanSave()');
    ok("…no name: refused (\u201cType the visitor\u2019s name\u201d), nothing written",e.w.length===0&&N.toast()==="Type the visitor\u2019s name");
    N.R('actP.guest="  Guest   Q  "');
    const r=await N.writes('actPlanSave()'), id=JSON.parse(JSON.stringify(r.v))[0], x=N.db.get("actTime/"+T+"/"+id);
    ok("…named: ONE set, with = {k:\"guest\", n:\"Guest Q\"} (spaces tidied) — no other path, no roster or bank entry for them",r.w.length===1&&JSON.stringify(x.with)==='{"k":"guest","n":"Guest Q"}'&&N.R('ROSTER.length')===C.R('ROSTER.length')&&!N.db.get("bank/Guest Q"),x);
    global.GUEST=id; }
  { await N.writesP('actPlanSheet("'+AID+'","kid_a")'); N.R('actPlanKid("kid_c"); actWithSet("kid")');
    const sh=sheet(N);
    ok("With a brother or sister: \u201cWhich brother or sister? It goes on their day too.\u201d — the kids not already picked",sh.indexOf("Which brother or sister? It goes on their day too.")>0&&count(sh,'data-actp-mate="')===2&&sh.indexOf('data-actp-mate="kid_a"')<0&&sh.indexOf('data-actp-mate="kid_c"')<0);
    const e1=await N.writes('actPlanSave()');
    ok("…two kids picked above: refused (\u201cFor together time, pick one kid above\u201d)",e1.w.length===0&&N.toast()==="For together time, pick one kid above");
    N.R('actPlanKid("kid_c")'); const e2=await N.writes('actPlanSave()');
    ok("…no brother or sister picked: refused",e2.w.length===0&&N.toast()==="Pick the brother or sister");
    ok("…a kid can't be their own partner",N.R('actMateSet("kid_a")')===false);
    N.R('actMateSet("kid_b"); actP.mins=45; actP.at=13*60;');
    const r=await N.writes('actPlanSave()'), ids=JSON.parse(JSON.stringify(r.v)), a=N.db.get("actTime/"+T+"/"+ids[0]), b=N.db.get("actTime/"+T+"/"+ids[1]);
    ok("…saved: ONE multi-path update of two record paths (no whole-node write)",r.w.length===1&&r.w[0]==="update actTime"&&r.L[0].keys.slice().sort().join()===[T+"/"+ids[0],T+"/"+ids[1]].sort().join()&&r.L[0].whole===false,r.L);
    ok("…two linked records: each kid's own, each pointing at the other",a.kid==="kid_a"&&b.kid==="kid_b"&&JSON.stringify(a.with)===JSON.stringify({k:"kid",kid:"kid_b",id:ids[1]})&&JSON.stringify(b.with)===JSON.stringify({k:"kid",kid:"kid_a",id:ids[0]})&&a.t===b.t&&a.mins===45&&b.at===780&&a.ts===b.ts,[a,b]);
    global.PA=ids[0]; global.PB=ids[1]; }

  // ── 3 · where each shows ──
  console.log("3 · \u201cwith <name>\u201d, Mom's agenda, Dad's Day");
  { const n=probe(N,true), k=probe(N,false);
    const kA=partOf(n.kc_kid_a), kB=partOf(n.kc_kid_b), kCc=partOf(n.kc_kid_c);
    ok("Kids' Corner (kid_a): \u201c👩 with Mom\u201d and \u201c👫 with Kid B\u201d on their rows",kA.indexOf("\u{1F469} with Mom")>0&&kA.indexOf("\u{1F46B} with Kid B")>0,kA.slice(0,1500));
    ok("Kids' Corner (kid_b): the together plan as \u201c👫 with Kid A\u201d, with its own ▶ Start / ✓ Done; and \u201c👨 with Dad\u201d",kB.indexOf("\u{1F46B} with Kid A")>0&&kB.indexOf("\u{1F468} with Dad")>0&&count(kB,'data-act-donebtn="1"')===count(kB,'data-act-row="')-0);
    ok("Kids' Corner (kid_c): \u201c🤝 with Guest Q\u201d",kCc.indexOf("\u{1F91D} with Guest Q")>0);
    const mp=partOf(n.mpMom);
    ok("Mom's agenda (Mom's Day ▸ Schedule): the With Mom plan as \u201cKid A · … / 👩 with Mom\u201d",mp.indexOf("\u{1F469} with Mom")>0&&mp.indexOf("2:00 PM")>0);
    ok("…the brother-and-sister plan is ONE row there (\u201cKid A · …\u201d + \u201c👫 with Kid B\u201d), not two",count(mp,'data-act-row="'+PA+'"')===1&&count(mp,'data-act-row="'+PB+'"')===0&&mp.indexOf("\u{1F46B} with Kid B")>0);
    ok("…and in Kid B's lens it is Kid B's own row \u201cwith Kid A\u201d",count(partOf(n.mpB),'data-act-row="'+PB+'"')===1&&partOf(n.mpB).indexOf("\u{1F46B} with Kid A")>0);
    const dd=partOf(n.dad), ddk=partOf(k.dad);
    ok("Dad's Day: the part under 🗓 My schedule today with ONLY the With Dad plan (\u201cKid B · … / 👨 with Dad\u201d, 4:00 PM)",rows(n.dad)===1&&dd.indexOf("Kid B \u00B7 ")>0&&dd.indexOf("\u{1F468} with Dad")>0&&dd.indexOf("4:00 PM")>0&&n.dad.indexOf('data-act="dad"')>n.dad.indexOf("My schedule today"),dd.slice(0,600));
    ok("…with his 12px gutters, balanced tags; Edit/Delete only when Mom is signed in",n.dad.indexOf('<div style="margin:10px 12px 0"><div data-act="dad"')>=0&&tagsBalanced(n.dad)&&dd.indexOf('data-act-edit="1"')>0&&ddk.indexOf("data-act-ed")<0&&rows(k.dad)===1);
    ok("the control (same records): no \u201cwith\u201d anywhere and nothing on Dad's Day",(function(){ putRec([C],T,"zz",{kid:"kid_b",act:AID,t:AT,mins:20,with:{k:"dad"},by:"mom",ts:9}); return true; })());
    await C.flush(2000); await refresh(C); const c=probe(C,true);
    ok("…(checked)",Object.keys(c).every(x=>c[x].indexOf("data-act-with")<0)&&c.dad.indexOf('data-act="')<0);
    ok("all screens: balanced tags",Object.keys(n).every(x=>tagsBalanced(n[x]))); }
  { // a With Mom plan for tomorrow: on Mom's agenda for THAT day, not today's; With Dad tomorrow is not on today's Dad's Day
    await N.writesP('actPlanSheet("'+AID+'","kid_d")'); N.R('actWithSet("mom"); actPlanDay("2026-11-11")'); const r=await N.writes('actPlanSave()'); const idm=JSON.parse(JSON.stringify(r.v))[0];
    await N.writesP('actPlanSheet("'+AID+'","kid_d")'); N.R('actWithSet("dad"); actPlanDay("2026-11-11")'); const r2=await N.writes('actPlanSave()'); const idd=JSON.parse(JSON.stringify(r2.v))[0];
    const wed=()=>N.R('(function(){ var s=[mpSchDay,mpSchWho]; mpSchDay="wednesday"; mpSchWho="mom"; var h=mpSchBody(); mpSchDay=s[0]; mpSchWho=s[1]; return h; })()');
    N.R('_actC["2026-11-11"].at=0'); wed(); await N.flush(2000); const w=wed();
    ok("With Mom on Wed 11/11: on Mom's agenda for Wednesday (\u201cKid D · … / 👩 with Mom\u201d), not on today's",partOf(w).indexOf('data-act-row="'+idm+'"')>0&&partOf(w).indexOf("\u{1F469} with Mom")>0&&probe(N,true).mpMom.indexOf(idm)<0,partOf(w).slice(0,400));
    ok("With Dad on Wed 11/11: not on today's Dad's Day",probe(N,true).dad.indexOf(idd)<0); }

  // ── 4 · Done together: each kid paid once ──
  console.log("4 · ✓ Done by either kid: done for both, each paid once");
  { const s=[bankSum(N,"kid_a"),bankSum(N,"kid_b")], p0=Object.keys(plays(N)).length;
    const r=await N.writes('actDone("'+T+'","'+PB+'")');
    const exp=["tx actTime/"+T+"/"+PB+"/done","set bank/kid_b/adjustments/bd*","set actTime/"+T+"/"+PB+"/bid","push play/plPlays","set actTime/"+T+"/"+PB+"/logKey",
               "tx actTime/"+T+"/"+PA+"/done","set bank/kid_a/adjustments/bd*","set actTime/"+T+"/"+PA+"/bid","push play/plPlays","set actTime/"+T+"/"+PA+"/logKey"];
    ok("Kid B taps ✓ Done: their transaction, stars, bid, log line, key — then the same for Kid A on Kid A's own record",JSON.stringify(r.w.map(x=>x.replace(/bd[0-9a-z]+$/,"bd*")))===JSON.stringify(exp),r.w);
    ok("…+5 ⭐ each, once",bankSum(N,"kid_a")-s[0]===5&&bankSum(N,"kid_b")-s[1]===5);
    const a=N.db.get("actTime/"+T+"/"+PA), b=N.db.get("actTime/"+T+"/"+PB);
    ok("…both records done, each with its own bid and its own log line (one per kid)",a.done&&b.done&&a.bid&&b.bid&&a.bid!==b.bid&&plays(N)[a.logKey].kid==="kid_a"&&plays(N)[b.logKey].kid==="kid_b"&&Object.keys(plays(N)).length===p0+2);
    const n=probe(N,true);
    ok("…Kids' Corner: Done ✓ for both kids; Mom's one row shows ↩ Undo, no Edit/Delete",partOf(n.kc_kid_a).indexOf('data-act-row="'+PA+'"')>0&&/data-act-row="[^"]+"/.test(partOf(n.kc_kid_a))&&(function(){ const pa=partOf(n.kc_kid_a), i=pa.indexOf('data-act-row="'+PA+'"'), seg=pa.slice(i,pa.indexOf('data-act-row="',i+5)>0?pa.indexOf('data-act-row="',i+5):pa.length); return seg.indexOf("Done \u2713")>0&&seg.indexOf("data-act-donebtn")<0; })()&&(function(){ const m=partOf(n.mpMom), i=m.indexOf('data-act-row="'+PA+'"'), j=m.indexOf('data-act-row="',i+5), seg=m.slice(i,j>0?j:m.length); return seg.indexOf('data-act-undo="1"')>0&&seg.indexOf("data-act-ed")<0; })());
    // a device that hadn't heard: its own copies (the sandbox's database keeps the very objects a save handed it, so copy first)
    N.R('_actC["'+T+'"].v=JSON.parse(JSON.stringify(_actC["'+T+'"].v)); delete actRec("'+T+'","'+PA+'").done; delete actRec("'+T+'","'+PB+'").done;');
    const r2=await N.writes('actDone("'+T+'","'+PA+'")');
    ok("Kid A taps too, on a device that hadn't heard: both transactions find it done — nothing paid again",JSON.stringify(r2.w)===JSON.stringify(["tx actTime/"+T+"/"+PA+"/done","tx actTime/"+T+"/"+PB+"/done"])&&r2.L.every(l=>l.committed===false)&&bankSum(N,"kid_a")-s[0]===5&&bankSum(N,"kid_b")-s[1]===5,r2.w);
    ok("…and both show done again from what the database said",N.R('!!actRec("'+T+'","'+PA+'").done&&!!actRec("'+T+'","'+PB+'").done'));
    const r3=await N.writes('actDone("'+T+'","'+PB+'")');
    ok("a second tap on a device that knows: nothing at all",r3.v===false&&r3.w.length===0); }
  { const s=bankSum(N,"kid_c"); const r=await N.writes('actDone("'+T+'","'+GUEST+'")');
    ok("With a visitor: Done pays only the kid (the visitor gets nothing)",r.w.filter(w=>/^set bank\//.test(w)).length===1&&/^set bank\/kid_c\//.test(r.w[1])&&bankSum(N,"kid_c")-s===5); }

  // ── 5 · ↩ Undo: both, and the plays-log lines go too ──
  console.log("5 · ↩ Undo (Mom): both kids, stars back, the plays-log lines removed");
  { const snap=p=>JSON.parse(JSON.stringify(N.db.get(p)));   // copies: the sandbox's get hands back the live object
    const a=snap("actTime/"+T+"/"+PA), b=snap("actTime/"+T+"/"+PB);
    const u0=await N.writes('(function(){ haMomOff(); var x=actUndo("'+T+'","'+PA+'"); haMomOn(); return x; })()');
    ok("not Mom: refused, nothing written",u0.v===false&&u0.w.length===0);
    const s=[bankSum(N,"kid_a"),bankSum(N,"kid_b")];
    const u=await N.writes('actUndo("'+T+'","'+PA+'")');
    ok("Mom: Kid A's stars back, their log line removed, their record cleared — then the same for Kid B",u.w.length===6&&/^set bank\/kid_a\//.test(u.w[0])&&u.w[1]==="remove play/plPlays/"+a.logKey&&u.w[2]==="update actTime/"+T+"/"+PA&&/^set bank\/kid_b\//.test(u.w[3])&&u.w[4]==="remove play/plPlays/"+b.logKey&&u.w[5]==="update actTime/"+T+"/"+PB,u.w);
    ok("…−5 each (\u201c↩︎ Mom undid: …\u201d), both log lines gone, done / bid / logKey cleared on both",bankSum(N,"kid_a")===s[0]-5&&bankSum(N,"kid_b")===s[1]-5&&!plays(N)[a.logKey]&&!plays(N)[b.logKey]&&["done","bid","logKey"].every(k=>N.db.get("actTime/"+T+"/"+PA+"/"+k)===null&&N.db.get("actTime/"+T+"/"+PB+"/"+k)===null));
    const g=snap("actTime/"+T+"/"+GUEST), u2=await N.writes('actUndo("'+T+'","'+GUEST+'")');
    ok("a single kid's Undo: stars back, its one log line removed, one update",u2.w.length===3&&u2.w[1]==="remove play/plPlays/"+g.logKey&&!plays(N)[g.logKey]); }

  // ── 6 · 🎲 a together plan with Any idea: one pick for both ──
  console.log("6 · 🎲 Pick on a together plan");
  { await N.writesP('actPlanSheet(null,"kid_c")'); N.R('actPlanKind(plActApi.cats()[0].id); actWithSet("kid"); actMateSet("kid_d")');
    const r=await N.writes('actPlanSave()'), ids=JSON.parse(JSON.stringify(r.v));
    await N.writesP('actPickOpen("'+T+'","'+ids[1]+'")'); const xid=N.R('plActApi.ideas({kinds:[plActApi.cats()[0].id]})[0].id');
    const p=await N.writes('actPickSave("'+xid+'")');
    ok("Kid D picks: their pick leaf, then Kid C's — the same idea for both",JSON.stringify(p.w)===JSON.stringify(["set actTime/"+T+"/"+ids[1]+"/pick","set actTime/"+T+"/"+ids[0]+"/pick"])&&N.db.get("actTime/"+T+"/"+ids[0]+"/pick").act===xid,p.w);
    global.ANYP=ids; }

  // ── 7 · ✏️ Edit (Mom) ──
  console.log("7 · ✏️ Edit (Mom only)");
  const leafOnly=(L,ids)=>L.every(l=>l.keys.every(k=>{ const a=k.split("/"); return a.length===3&&ids.indexOf(a[1])>=0&&["kid","act","t","kinds","mins","at","with","pick"].indexOf(a[2])>=0; }));
  { const r0=await N.writesP('(function(){ haMomOff(); var x=actEdit("'+T+'","'+OWN+'"); haMomOn(); return x; })()');
    ok("not Mom: refused, no sheet",r0.v===false&&r0.w.length===0);
    N.R('actClose()'); const r=await N.writesP('actEdit("'+T+'","'+MOM+'")'); const sh=sheet(N);
    ok("Mom: the plan sheet filled in — “✏️ Edit the plan”, the idea, Kid A, 20 min, 2:00 PM, With Mom, “✓ Save changes”",r.v===true&&r.w.length===0&&sh.indexOf("✏️ Edit the plan")>0&&/data-actp-one="1"[^>]*background:#0f766e/.test(sh)&&/data-actp-kid="kid_a"[^>]*background:#0f766e/.test(sh)&&/data-actp-mins="20"[^>]*background:#0f766e/.test(sh)&&sh.indexOf('<option value="840" selected>')>0&&/data-actp-with="mom"[^>]*background:#0f766e/.test(sh)&&sh.indexOf("✓ Save changes")>0&&sh.indexOf("Plan it</button>")<0,sh.slice(0,400));
    N.R('actPlanKid("kid_b")'); ok("an edit is one kid's plan: tapping Kid B moves it to Kid B",N.R('JSON.stringify(actP.kids)')==='{"kid_b":1}'); N.R('actPlanKid("kid_a")');
    N.R('actP.mins=45; actWithSet("dad")');
    const s0=await N.writesP('actPlanSave()');
    ok("✓ Save changes, the same day: ONE update of only the leaves that changed (mins, with) — never the whole record, never done / bid / logKey",s0.w.length===1&&s0.w[0]==="update actTime"&&s0.L[0].keys.slice().sort().join()===[T+"/"+MOM+"/mins",T+"/"+MOM+"/with"].join()&&N.db.get("actTime/"+T+"/"+MOM+"/mins")===45&&JSON.stringify(N.db.get("actTime/"+T+"/"+MOM+"/with"))==='{"k":"dad"}',s0.L);
    await N.writesP('actEdit("'+T+'","'+MOM+'")'); const s1=await N.writesP('actPlanSave()');
    ok("…nothing changed: nothing written (“Nothing changed”)",s1.w.length===0&&N.toast()==="Nothing changed");
    await N.writesP('actEdit("'+T+'","'+MOM+'")'); N.R('actPlanDay("2026-11-12")');
    const before=JSON.parse(JSON.stringify(N.db.get("actTime/"+T+"/"+MOM)));
    const s=await N.writesP('actPlanSave()'), rec=N.db.get("actTime/2026-11-12/"+MOM);
    ok("another day: ONE update — the record moved whole to Thu 11/12 (null at 11/10), same id / ts / by / plan",s.w.length===1&&s.w[0]==="update actTime"&&s.L[0].keys.slice().sort().join()===["2026-11-10/"+MOM,"2026-11-12/"+MOM].join()&&N.db.get("actTime/"+T+"/"+MOM)===null&&rec.mins===45&&JSON.stringify(rec.with)==='{"k":"dad"}'&&rec.ts===before.ts&&rec.by==="mom"&&rec.at===840&&rec.act===before.act,[s.w,rec]);
    ok("…the sheet closes; today's agenda no longer lists it",N.R('document.getElementById("act-sheet").style.display')==="none"&&probe(N,true).mpMom.indexOf(MOM)<0); }
  { await N.writesP('actEdit("'+T+'","'+PA+'")');
    ok("editing a together plan: With a brother or sister, Kid B picked",N.R('JSON.stringify([actP.w,actP.mate,actP.kids])')==='["kid","kid_b",{"kid_a":1}]');
    N.R('actWithSet("own")'); const s=await N.writesP('actPlanSave()');
    ok("…→ On their own: ONE update — Kid A's with leaf cleared, Kid B's record removed",s.w.length===1&&s.L[0].keys.slice().sort().join()===[T+"/"+PA+"/with",T+"/"+PB].sort().join()&&N.db.get("actTime/"+T+"/"+PB)===null&&!N.db.get("actTime/"+T+"/"+PA+"/with")&&N.db.get("actTime/"+T+"/"+PA+"/kid")==="kid_a",s.L);
    await N.writesP('actEdit("'+T+'","'+PA+'")'); N.R('actWithSet("kid"); actMateSet("kid_c")'); const s2=await N.writesP('actPlanSave()'), ids=JSON.parse(JSON.stringify(s2.v));
    const a=N.db.get("actTime/"+T+"/"+PA), c=N.db.get("actTime/"+T+"/"+ids[1]);
    ok("…→ with Kid C: ONE update — Kid A's with leaf + Kid C's new linked record (same plan)",s2.w.length===1&&s2.L[0].keys.slice().sort().join()===[T+"/"+PA+"/with",T+"/"+ids[1]].sort().join()&&ids[0]===PA&&ids.length===2&&c.kid==="kid_c"&&JSON.stringify(c.with)===JSON.stringify({k:"kid",kid:"kid_a",id:PA})&&JSON.stringify(a.with)===JSON.stringify({k:"kid",kid:"kid_c",id:ids[1]})&&c.t===a.t&&c.ts===a.ts,[a,c,s2.L]);
    global.PC=ids[1]; }
  { await N.writesP('actEdit("'+T+'","'+ANYP[0]+'")'); N.R('actP.mins=30'); const s=await N.writesP('actPlanSave()');
    ok("editing only the length of a picked together plan: the two mins leaves, both picks kept",s.w.length===1&&leafOnly(s.L,ANYP)&&s.L[0].keys.length===2&&N.db.get("actTime/"+T+"/"+ANYP[0]+"/pick")&&N.db.get("actTime/"+T+"/"+ANYP[1]+"/pick")&&N.db.get("actTime/"+T+"/"+ANYP[1]+"/mins")===30,s.L); }
  { await N.writesP('actEdit("'+T+'","s3")'); const sh=sheet(N);
    ok("editing a 🙋 “now” plan (11:01 AM) keeps its own time on the list, selected",sh.indexOf('<option value="661" selected>11:01 AM</option>')>0); N.R('actClose()'); }
  { await N.writes('actDone("'+T+'","'+OWN+'")'); const r=await N.writesP('actEdit("'+T+'","'+OWN+'")');
    ok("after ✓ Done: Edit is refused (“It’s done — ↩ Undo it first”)",r.v===false&&r.w.length===0&&N.toast()==="It’s done — ↩ Undo it first"); }

  // ── 7b · hub review 2026-12-04: a kid's ✓ Done on ANOTHER device inside this device's minute-old copy ──
  console.log("7b · Done on another device, then Mom's Edit / Delete (this device's copy is a minute old)");
  const otherDone=(id,extra)=>N.db.api("dev_b").ref("actTime/"+T+"/"+id).update(Object.assign({done:hm(T,12,0)},extra||{}));
  const stale=()=>N.R('_actC["'+T+'"].v=JSON.parse(JSON.stringify(_actC["'+T+'"].v))');   // this device's own copy (the sandbox shares saved objects)
  { const LN=N.db.listeners.length; await N.writesP('actPlanSheet("'+AID+'","kid_d")'); N.R('actWithSet("mom")'); const R1=JSON.parse(JSON.stringify(N.R('actPlanSave()')))[0];
    stale(); otherDone(R1,{bid:"bdOther",logKey:"-POther"}); await N.flush(1000);
    ok("(set-up) the database says done + paid; this device's copy still says not done",!!N.db.get("actTime/"+T+"/"+R1+"/done")&&N.R('!actRec("'+T+'","'+R1+'").done'));
    const o=await N.writesP('actEdit("'+T+'","'+R1+'")'); N.R('actP.mins=60');
    ok("the sheet still opens from the old copy…",o.v===true&&sheet(N).indexOf("Edit the plan")>0);
    const s=await N.writesP('actPlanSave()');
    ok("…✓ Save changes reads the record fresh and refuses (“It’s done — ↩ Undo it first”): nothing written",JSON.stringify(s.v)==="[]"&&s.w.length===0&&N.toast()==="It’s done — ↩ Undo it first");
    const rec=N.db.get("actTime/"+T+"/"+R1);
    ok("…done / bid / logKey untouched, the stars' record intact; the fresh read shows Done ✓ with ↩ Undo on Mom's agenda",rec.done&&rec.bid==="bdOther"&&rec.logKey==="-POther"&&rec.mins===20&&N.R('!!actRec("'+T+'","'+R1+'").done')&&(function(){ const m=partOf(probe(N,true).mpMom), i=m.indexOf('data-act-row="'+R1+'"'), j=m.indexOf('data-act-row="',i+5), seg=m.slice(i,j>0?j:m.length); return i>0&&seg.indexOf('data-act-undo="1"')>0&&seg.indexOf("data-act-ed")<0; })());
    const R2=JSON.parse(JSON.stringify((await N.writesP('(function(){ actPlanSheet("'+AID+'","kid_d"); return 1; })()'),N.R('actPlanSave()'))))[0];
    stale(); otherDone(R2); await N.flush(1000);
    ok("(set-up) a second plan, done on the other device, not here",N.R('!actRec("'+T+'","'+R2+'").done'));
    const d=await N.writesP('actDel("'+T+'","'+R2+'")');
    ok("🗑 Delete reads fresh and refuses: nothing written, the record stays",d.v===false&&d.w.length===0&&!!N.db.get("actTime/"+T+"/"+R2+"/done")&&N.toast()==="It’s done — ↩ Undo it first");
    await N.writesP('actPlanSheet("'+AID+'","kid_c")'); N.R('actWithSet("kid"); actMateSet("kid_d")'); const P2=JSON.parse(JSON.stringify(N.R('actPlanSave()')));
    stale(); otherDone(P2[1]); await N.flush(1000);
    await N.writesP('actEdit("'+T+'","'+P2[0]+'")'); N.R('actP.mins=10'); const e=await N.writesP('actPlanSave()'), x=await N.writesP('actDel("'+T+'","'+P2[0]+'")');
    ok("a together plan whose PARTNER was done elsewhere: Edit and Delete of the other kid's record both refuse, nothing written",JSON.stringify(e.v)==="[]"&&e.w.length===0&&x.v===false&&x.w.length===0&&N.db.get("actTime/"+T+"/"+P2[0]+"/mins")===20);
    ok("the fresh reads are .once only: no listener added",N.db.listeners.length===LN,[LN,N.db.listeners.length]);
    global.P2=P2; global.R1=R1; }

  // ── 7c · hub review 2026-12-04: only the partner is done (e.g. ✓ on a device still on step 1) ──
  console.log("7c · a pair where only the partner is done");
  { const m=partOf(probe(N,true).mpMom), seg=id=>{ const i=m.indexOf('data-act-row="'+id+'"'), j=m.indexOf('data-act-row="',i+5); return i<0?"":m.slice(i,j>0?j:m.length); };
    ok("Mom's agenda: the pair is ONE row — the done partner's — with Done ✓ and ↩ Undo, no Edit/Delete",seg(P2[0])===""&&seg(P2[1]).indexOf("Done ✓")>0&&seg(P2[1]).indexOf('data-act-undo="1"')>0&&seg(P2[1]).indexOf("data-act-ed")<0&&seg(P2[1]).indexOf("\u{1F46B} with Kid C")>0,seg(P2[1]).slice(0,500));
    const u=await N.writes('actUndo("'+T+'","'+P2[0]+'")');
    ok("↩ Undo on the not-done record finds the done partner and undoes it (one update, nothing else)",u.v===true&&JSON.stringify(u.w)==='["update actTime/'+T+'/'+P2[1]+'"]'&&N.db.get("actTime/"+T+"/"+P2[1]+"/done")===null&&N.db.get("actTime/"+T+"/"+P2[0]+"/done")===null);
    const m2=partOf(probe(N,true).mpMom);
    ok("…the row is back to the first record, with ✏️ Edit · 🗑 Delete",m2.indexOf('data-act-row="'+P2[0]+'"')>0&&m2.indexOf('data-act-row="'+P2[1]+'"')<0&&(function(){ const i=m2.indexOf('data-act-row="'+P2[0]+'"'), j=m2.indexOf('data-act-row="',i+5); return m2.slice(i,j>0?j:m2.length).indexOf('data-act-edit="1"')>0; })()); }

  // ── 8 · 🗑 Delete (Mom) ──
  console.log("8 · 🗑 Delete (Mom only; not after Done)");
  { const r0=await N.writesP('(function(){ haMomOff(); var x=[actDelAsk("'+T+'","'+GUEST+'"),actDel("'+T+'","'+GUEST+'")]; haMomOn(); return JSON.stringify(x); })()');
    ok("not Mom: refused, nothing written",r0.v==="[false,false]"&&r0.w.length===0);
    const d0=await N.writes('actDelAsk("'+T+'","'+OWN+'")'), d=await N.writesP('actDel("'+T+'","'+OWN+'")');
    ok("a done plan: refused, nothing written",d0.v===false&&d.v===false&&d0.w.length===0&&d.w.length===0&&N.db.get("actTime/"+T+"/"+OWN));
    await N.writes('actUndo("'+T+'","'+OWN+'")');
    ok("…after ↩ Undo the sheet asks “🗑 Delete this plan?”",N.R('actDelAsk("'+T+'","'+OWN+'")')===true&&sheet(N).indexOf("\u{1F5D1} Delete this plan?")>0&&sheet(N).indexOf('data-actd-yes="1"')>0);
    const x=await N.writesP('actDel("'+T+'","'+OWN+'")');
    ok("…🗑 Delete: ONE update of a null at the record (actTime/<day>, key = its id)",x.v===true&&JSON.stringify(x.w)==='["update actTime/'+T+'"]'&&x.L[0].keys.join()===OWN&&N.db.get("actTime/"+T+"/"+OWN)===null&&probe(N,true).mpMom.indexOf(OWN)<0);
    const y=await N.writesP('actDel("'+T+'","'+PC+'")');
    ok("a together plan: ONE update removes both kids' records",y.w.length===1&&y.L[0].keys.slice().sort().join()===[PA,PC].sort().join()&&N.db.get("actTime/"+T+"/"+PA)===null&&N.db.get("actTime/"+T+"/"+PC)===null); }

  // ── 9 · nothing in dry-run ──
  console.log("9 · ?dryrun=1: nothing saved");
  { dry(N,true); const m=N.db.log.length;
    await N.writesP('actPlanSheet("'+AID+'","kid_a")'); N.R('actWithSet("kid"); actMateSet("kid_b")'); const ids=JSON.parse(JSON.stringify(N.R('actPlanSave()')));
    ok("a together plan: two linked records in memory only",ids.length===2&&N.R('actRec("'+T+'","'+ids[1]+'").with.id')===ids[0]);
    await N.writesP('actPlanSheet("'+AID+'","kid_c")'); N.R('actWithSet("guest"); actP.guest="Guest R"'); const g=JSON.parse(JSON.stringify(N.R('actPlanSave()')))[0];
    N.R('actDone("'+T+'","'+ids[0]+'")');
    ok("Done: both shown done in memory",N.R('!!actRec("'+T+'","'+ids[0]+'").done&&!!actRec("'+T+'","'+ids[1]+'").done'));
    N.R('actUndo("'+T+'","'+ids[0]+'")');
    ok("Undo: both cleared in memory",N.R('!actRec("'+T+'","'+ids[0]+'").done&&!actRec("'+T+'","'+ids[1]+'").done'));
    await N.writesP('actEdit("'+T+'","'+g+'")'); N.R('actPlanDay("2026-11-11")'); N.R('actPlanSave()');
    N.R('actDel("'+T+'","'+ids[0]+'")');
    await N.flush(3000);
    ok("plan, Done, Undo, Edit, Delete: no write at all",N.db.log.length===m,N.db.log.slice(m).map(l=>l.op+" "+l.path));
    dry(N,false); }

  // ── 10 · Mom only ──
  console.log("10 · Mom only: plan, edit, delete");
  { const r=await N.writesP('(function(){ haMomOff(); var x=[actPlanSheet("'+AID+'","kid_a"),actPlanSave(),actPlanSave2({w:"kid",mate:"kid_b",kids:{kid_a:1},iso:"'+T+'"},["kid_a"],{mins:20,t:"x"})]; haMomOn(); return JSON.stringify(x); })()');
    ok("not Mom: the sheet doesn't open and neither save writes",r.v==='[false,[],[]]'&&r.w.length===0,r); }

  // ── 11 · nothing about school changed ──
  console.log("11 · the week is the control's");
  for(const W of [N,C]) await W.at(T,12,0);   // the same clock in both worlds (the day re-lays from now)
  { const q=W=>W.R('JSON.stringify({tasks:weekData.tasks,kc:["kid_a","kid_b","kid_c"].map(function(k){ return _kcTodayCards(k).map(function(t){ return t.id+"@"+t.time; }); })})');
    ok("the week's cards and each kid's school day: identical to the control",q(N)===q(C),firstDiff(q(N),q(C))); }

  fs.rmSync(BASE_PATH,{force:true});
  const errs=N.sched.errors.filter(e=>/act|plAct/i.test(e.err));
  ok("no error thrown by the feature in the run",errs.length===0,errs.slice(0,2));
  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.log("CRASH",e&&e.stack||e); try{ fs.rmSync(BASE_PATH,{force:true}); }catch(_){} process.exit(1); });

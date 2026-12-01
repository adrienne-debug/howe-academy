/*
 * test_clean_button.js — 🧽 CLEANBTN: the one 🧽 Cleaning… button (Household by room, step 8; DESIGN_household_rooms_2026-11-15 §3.1,
 * §4.6; her answers 2026-11-30 relayed by the hub). Mom has it on the Household page's top row; Dad on his own link, his code in, on his
 * Day's 🧽 Cleaning section. Kids and a Dad link without the code get nothing.
 *   A · 🔓 Unlock chores now = today's Go clean: the same leaf household/today/<iso>/goClean (one set, tap again = one remove), no stars,
 *       nothing else written; the kids' Afternoon/House lists open (rtAvailable; with the plan ON, hdLocked) — plan off, preview and ON.
 *   B · 🧽 Cleaning day = a door to today's cleaning day: for Mom, write for write and screen for screen the app before (THIS tree with
 *       CLEANBTN taken out); Dad on his link with his code starts, builds, sends and undoes it (by:"dad"); a kid's device and a Dad link
 *       without the code: every control refuses, their screens = the app before's.
 * The WHOLE app runs per device (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d). No real names.
 * run: node test_clean_button.js
 */
"use strict";
const fs=require("fs"), path=require("path");
const W=require(path.join(__dirname,"test_fixtures","house_world.js"));
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,700)+")":"")); } };
const J=x=>JSON.stringify(x);
const HJS=fs.readFileSync(path.join(__dirname,"house.js"),"utf8");
const ISO="2026-11-16", DAY="monday";
const SRC=fs.readFileSync(process.env.HOUSE_INDEX||path.join(__dirname,"index.html"),"utf8");   // HOUSE_INDEX: another copy (a mutation check)
const lastW=(w,m)=>w.since(m).map(l=>[l.op,l.path]);
const bankOf=(w)=>J(w.get("bank"));
function devices(w){
  const M=w.boot("M","devM",{mom:true});
  const K=w.boot("K","devK"); K.run("kcKid='kid_a';1");
  const D=w.boot("D","devD"); D.run("HA_LS.setItem('ha_kiosk','dad');dadUnlocked=true;1");
  const L=w.boot("L","devL"); L.run("HA_LS.setItem('ha_kiosk','dad');dadUnlocked=false;1");
  return {M,K,D,L};
}
(async()=>{
console.log("0. the block is where it says, the old door's gate kept");
{ const a=SRC.indexOf("// CLEANBTN_START"), b=SRC.indexOf("// CLEANBTN_END"); ok("one CLEANBTN block", a>0&&b>a&&SRC.split("// CLEANBTN_START").length===2);
  ok("the old Go clean door still asks for Mom, then runs the shared body", /function hhGoCleanToggle\(iso\)\{\n  if\(typeof momHere==="function"&&!momHere\(\)\) return null; return _hhGoCleanFlip\(iso\); \}/.test(SRC));
  ok("the gate: Mom, or Dad's own link with his code in", SRC.indexOf('function ckOk(){ try{ return (typeof momHere==="function"&&momHere())||(typeof _kioskD==="function"&&_kioskD()&&typeof dadAwardOk==="function"&&dadAwardOk()); }catch(e){ return false; } }')>0);
}
for(const mode of ["off","preview","on"]){
  console.log("\nA ("+mode+"). 🔓 Unlock chores now");
  const w=await W.world({mode}); await w.at(2026,11,16,10,0); const {M,K,D,L}=devices(w); await w.flush();
  ok(mode+": the engine reads "+mode, M.run("hhEngineMode()")===mode&&(mode!=="on"||M.run("hdOn()")===true), [M.run("hhEngineMode()"),M.run("hdOn()")]);
  const shut=d=>d.run("rtAvailable('afternoon','kid_a',_todayDay)");
  ok(mode+": 10 AM, school not done — the Afternoon list is shut on Mom's and the kid's device", shut(M)===false&&shut(K)===false);
  if(mode==="on") ok("on: kid_a's House chores are locked before", K.run("hdLocked('chores','kid_a',_todayDay)")===true);
  const day0=J(w.get("household/today/"+ISO)||null), bank0=bankOf(w), m=w.mark();
  ok(mode+": the kid's device, a Dad link without his code: no button, the tap refuses, nothing written",
    K.run("ckBtnHTML()")===""&&K.run("ckUnlock()")===null&&L.run("ckBtnHTML()")===""&&L.run("ckUnlock()")===null&&w.since(m).length===0);
  ok(mode+": the sheet itself refuses to open on the kid's device and a Dad link without his code", K.run("ckSheetToggle()")===null&&K.run("ckOpen")===false&&L.run("ckSheetToggle()")===null&&L.run("ckOpen")===false, [K.run("ckOpen"),L.run("ckOpen")]);
  M.run("ckSheetToggle()"); const sh=M.run("ckBtnHTML()");
  ok(mode+": Mom's sheet: 🔓 Unlock chores now under 🧽 Cleaning…", /🧽 Cleaning… ▴/.test(sh)&&/onclick="ckUnlock\(\)"[^>]*>🔓 Unlock chores now</.test(sh), sh.slice(0,400));
  const t0=w.clock.now; const r=M.run("ckUnlock()"); await w.flush(); const ws=w.since(m), gv=w.get("household/today/"+ISO+"/goClean");
  ok(mode+": on → exactly one write: set household/today/"+ISO+"/goClean = now (ms)", r===true&&ws.length===1&&ws[0].op==="set"&&ws[0].path==="household/today/"+ISO+"/goClean"&&typeof gv==="number"&&gv===t0, [lastW(w,m),gv,t0]);
  ok(mode+": no stars move", bankOf(w)===bank0);
  ok(mode+": the kid's device opens — Afternoon (and House) list available now", shut(K)===true&&K.run("hhGoClean('"+ISO+"')")===true&&(mode!=="on"||K.run("hdLocked('chores','kid_a',_todayDay)")===false));
  const sh2=M.run("ckBtnHTML()"); ok(mode+": the button says 🧽 Chores are open now; the row turns it off", /🧽 Chores are open now ▴/.test(sh2)&&/✓ Chores are open now · turn off/.test(sh2));
  ok(mode+": Home Base's old row reads it too (one leaf)", /Go clean is on/.test(M.run("hhCleanHomeHTML('"+ISO+"',_todayDay)")));
  const m2=w.mark(); const r2=M.run("ckUnlock()"); await w.flush(); const ws2=w.since(m2);
  ok(mode+": off → exactly one remove of the same leaf; the day's record as before", r2===false&&ws2.length===1&&ws2[0].op==="remove"&&ws2[0].path==="household/today/"+ISO+"/goClean"&&J(w.get("household/today/"+ISO)||null)===day0, [lastW(w,m2),day0,w.get("household/today/"+ISO)]);
  ok(mode+": shut again on the kid's device", shut(K)===false);
  // Dad with his code: the same, marked nowhere else
  const m3=w.mark(); const rd=D.run("ckUnlock()"); await w.flush(); const ws3=w.since(m3); const rd2=D.run("ckUnlock()"); await w.flush();
  ok(mode+": Dad's link with his code: the same one set; off again the same one remove", rd===true&&rd2===false&&ws3.length===1&&J(lastW(w,m3))===J([["set","household/today/"+ISO+"/goClean"],["remove","household/today/"+ISO+"/goClean"]])&&!w.get("household/today/"+ISO+"/goClean"), lastW(w,m3));
  // the same as the old door, write for write
  const m4=w.mark(); M.run("hhGoCleanToggle('"+ISO+"')"); M.run("hhGoCleanToggle('"+ISO+"')"); await w.flush(); const old=lastW(w,m4);
  const m5=w.mark(); M.run("ckUnlock()"); M.run("ckUnlock()"); await w.flush();
  ok(mode+": the new row writes what the old 🧽 Go clean writes (set, then remove)", J(old)===J(lastW(w,m5))&&J(old)===J([["set","household/today/"+ISO+"/goClean"],["remove","household/today/"+ISO+"/goClean"]]), [old,lastW(w,m5)]);
  if(mode==="preview"){
    // a cleaning day already on: unlock has nothing to do (the old row hides Go clean then too)
    M.run("hhCleanDayToggle('"+ISO+"')"); await w.flush(); const m6=w.mark();
    ok("a cleaning day on: no Unlock row, the tap refuses, nothing written", M.run("ckUnlock()")===null&&!/ckUnlock\(\)/.test(M.run("ckBtnHTML()"))&&/🧽 Cleaning day is on/.test(M.run("ckBtnHTML()"))&&w.since(m6).length===0);
    M.run("hhCleanDayToggle('"+ISO+"')"); await w.flush();
    // dryrun
    const Dr=w.boot("Dr","devDr",{mom:true}); Dr.run("HA_LS.setItem('ha_dryrun','1');1"); await w.flush(); const m7=w.mark();
    const dr1=Dr.run("ckUnlock()"), dr2=Dr.run("hhGoClean('"+ISO+"')");
    ok("?dryrun=1: the tap shows on that device and writes nothing", dr1===true&&dr2===true&&w.since(m7).length===0, [dr1,dr2,lastW(w,m7),Dr.run("JSON.stringify(householdData.today||null)"),Dr.run("_dryRun()")]);
    // the doors on screen
    if(M.run("typeof hhRoomsPageHTML")!=="function") M.run(HJS);
    const el={innerHTML:""}; M.run("ckOpen=false;rlHistReady=function(){ return true; };1"); M.fn("renderHousehold")(el);
    ok("Mom's Household page: the 🧽 Cleaning… button right after + Add a chore", el.innerHTML.indexOf('onclick="ckSheetToggle()"')>el.innerHTML.indexOf("+ Add a chore")&&el.innerHTML.indexOf("+ Add a chore")>0, el.innerHTML.slice(0,200));
    const de={innerHTML:""}; D.run("ckOpen=false;1"); D.fn("renderDadsDay")(de); const le={innerHTML:""}; L.fn("renderDadsDay")(le);
    ok("Dad's Day on his link: the button in his 🧽 Cleaning section with his code in; without it, none", /onclick="ckSheetToggle\(\)"/.test(de.innerHTML)&&!/ckSheetToggle/.test(le.innerHTML), [de.innerHTML.length,le.innerHTML.length]);
    const me={innerHTML:""}; M.fn("renderDadsDay")(me); ok("Mom looking at Dad's Day (not his link): no second button there", !/ckSheetToggle/.test(me.innerHTML));
  }
}
// ── B · 🧽 Cleaning day: a door to today's cleaning day, unchanged for Mom; Dad with his code; nobody else ──
// "The app before" = THIS tree with CLEANBTN taken out (no git, no pinned commit; each piece must match exactly once).
const RB=(s,a,b,l)=>{ const n=s.split(a).length-1; if(n!==1) throw new Error("test_clean_button: the app before cannot be built — "+l+" found "+n+"×"); return s.replace(a,()=>b); };
// CB_BEFORE_SRC: build "the app before" from a clean copy while HOUSE_INDEX carries a planted fault (so a fault is caught by a check, not by the builder)
const BEFORE=(()=>{ let s=process.env.CB_BEFORE_SRC?fs.readFileSync(process.env.CB_BEFORE_SRC,"utf8"):SRC; const a=s.indexOf("// CLEANBTN_START"), b=s.indexOf("// CLEANBTN_END\n"); if(a<0||b<a) throw new Error("test_clean_button: no CLEANBTN block");
  s=s.slice(0,a)+s.slice(b+"// CLEANBTN_END\n".length);
  // the cleaning hour (CLEANHOUR, step 8's third size) comes out too: its block and its hooks
  const h0=s.indexOf("// CLEANHOUR_START"), h1=s.indexOf("// CLEANHOUR_END\n"); if(h0<0||h1<h0) throw new Error("test_clean_button: no CLEANHOUR block");
  s=s.slice(0,h0)+s.slice(h1+"// CLEANHOUR_END\n".length);
  s=s.replace(/\n[^\n]*\/\/ 🧽 CLEANHOUR · CKHLATER[^\n]*/g,"");   // the later hour's heads-up lines (beside each list hook)
  // …and the later hour's five MOMLOOP lines (CKHLATER, her "Yes, build it", "Hold my time too" and "Yes, like lunch" 2026-11-30), put back as they were
  s=RB(s,/\n    try\{ if\(typeof ckHMomHold[^\n]*\/\/ 🧽 CKHLATER[^\n]*/.exec(s)?/\n    try\{ if\(typeof ckHMomHold[^\n]*\/\/ 🧽 CKHLATER[^\n]*/.exec(s)[0]:"(none)","","the later hour's Mom-time line");
  s=RB(s,/        let s=tgt; if\(allHand\) s=_mlHandStep\([^\n]*\/\/ 🧽 CKHLATER · LUNCHGRACE[^\n]*/.exec(s)?/        let s=tgt; if\(allHand\) s=_mlHandStep\([^\n]*\/\/ 🧽 CKHLATER · LUNCHGRACE[^\n]*/.exec(s)[0]:"(none)","        let s=tgt; if(allHand) s=_mlHandStep(s,_grp[g][0].dur||20,W,_lw?[_lw]:[]); else {   // LUNCHGRACE","the later hour's shared-card line");
  s=RB(s,/\n        \.concat\(\(typeof ckHHold[^\n]*\/\/ 🧽 CKHLATER[^\n]*/.exec(s)?/\n        \.concat\(\(typeof ckHHold[^\n]*\/\/ 🧽 CKHLATER[^\n]*/.exec(s)[0]:"(none)","","the later hour's lunchOf line");
  s=RB(s,/          W=W\.concat\(fixedOf\(k\)\)\.concat\([^\n]*\/\/ 🧽 CKHLATER[^\n]*/.exec(s)?/          W=W\.concat\(fixedOf\(k\)\)\.concat\([^\n]*\/\/ 🧽 CKHLATER[^\n]*/.exec(s)[0]:"(none)","          W=W.concat(fixedOf(k));","the later hour's family-time line");
  s=RB(s,/\n    if\(typeof ckHHold[^\n]*\/\/ 🧽 CKHLATER[^\n]*/.exec(s)?/\n    if\(typeof ckHHold[^\n]*\/\/ 🧽 CKHLATER[^\n]*/.exec(s)[0]:"(none)","","the later hour's Mom-take line");
  s=RB(s,'    if(day===_todayDay&&typeof ckHShows==="function"&&ckHShows(kid)){ try{ h2+=ckHPanelHTML(kid); }catch(e){} }   // 🧽 CLEANHOUR: their hour\'s list\n    else if(day===_todayDay&&typeof hhCleanOn','    if(day===_todayDay&&typeof hhCleanOn',"the hour's hook (all-kids day)");
  s=RB(s,'  if(day===_todayDay&&kid!=="all"&&kid!=="mom"&&typeof ckHShows==="function"&&ckHShows(kid)){ try{ h+=ckHPanelHTML(kid); }catch(e){} }   // 🧽 CLEANHOUR: their hour\'s list\n  else if(day===_todayDay&&kid!=="all"','  if(day===_todayDay&&kid!=="all"',"the hour's hook (a kid's day)");
  s=RB(s,'    if(typeof ckHShows==="function"&&ckHShows(k)){ try{ h+=ckHPanelHTML(k); }catch(e){} }   // 🧽 CLEANHOUR: their hour\'s list\n    else if(typeof hhCleanOn','    if(typeof hhCleanOn',"the hour's hook (Kids' Corner)");
  s=RB(s,'  try{ if(typeof ckHShows==="function"&&ckHShows("dad")) h+=\'<div style="margin:10px 12px 0">\'+ckHPanelHTML("dad",iso)+\'</div>\'; }catch(e){}   // 🧽 CLEANHOUR: his hour\'s list\n','',"the hour's hook (Dad's Day)");
  s=RB(s,'hhCleanOn(iso)&&!(typeof ckHShows==="function"&&ckHShows("dad")))','hhCleanOn(iso))',"Dad's Day panel's hour test");
  s=RB(s,'  try{ if(typeof ckHShows==="function"&&ckHShows("mom")) h+=ckHPanelHTML("mom",iso); }catch(e){}   // 🧽 CLEANHOUR: her own hour\'s list\n','',"the hour's hook (Home Base)");
  s=RB(s,'(d===_todayDay&&typeof ckHShows==="function"&&ckHShows(kid))||','',"rtAvailable's hour test");
  s=RB(s,'  if(typeof momHere==="function"&&!momHere()) return null; return _hhGoCleanFlip(iso); }\nfunction _hhGoCleanFlip(iso){ if(!_hhIsoOk(iso)) return null;   // CLEANBTN: Go clean\'s body, shared with 🧽 Cleaning… ▸ Unlock chores now (step 8, her answers 2026-11-30)\n',
    '  if(typeof momHere==="function"&&!momHere()) return null; if(!_hhIsoOk(iso)) return null;\n',"Go clean's split");
  s=RB(s,'  if(typeof momHere==="function"&&!momHere()) return null; return _hhCleanDayFlip(iso,"mom"); }\nfunction _hhCleanDayFlip(iso,by){ if(!_hhIsoOk(iso)) return null;   // CLEANBTN: the cleaning day\'s body, shared with 🧽 Cleaning… ▸ Cleaning day (by = who started it)\n',
    '  if(typeof momHere==="function"&&!momHere()) return null; if(!_hhIsoOk(iso)) return null;\n',"the cleaning day's split");
  s=RB(s,'calendarData.cleaningDays[iso]={at:Date.now(),by:by};','calendarData.cleaningDays[iso]={at:Date.now(),by:"mom"};',"by");
  s=s.split("if(!_hhPlanCtlOk()) return null;").join('if(typeof momHere==="function"&&!momHere()) return null;');
  s=s.replace(/^function _hhPlanCtlOk\(\)[^\n]*\n/m,"");
  s=RB(s,'function hhPlanHomeHTML(iso,me){\n  if(!_hhPlanCtlOk()) return "";','function hhPlanHomeHTML(iso){\n  if(typeof momHere==="function"&&!momHere()) return "";',"the plan screen's gate");
  s=RB(s,'hhPlanPanelHTML(me||"mom",iso);   // CLEANBTN: Dad\'s own list under it on his Day','hhPlanPanelHTML("mom",iso);',"the sent panel");
  s=RB(s,'  if(typeof ckBtnHTML==="function") h+=ckBtnHTML();   // 🧽 CLEANBTN: the one new door (step 8)\n',"","Mom's door");
  s=RB(s,'  try{ if(_kioskD()&&typeof ckBtnHTML==="function") h+=ckBtnHTML(); }catch(e){}   // 🧽 CLEANBTN: his door, with his code in (step 8)\n',"","Dad's door");
  s=RB(s,'((_kioskD()&&typeof ckOk==="function"&&ckOk()&&hhCleanDay(iso))?hhPlanHomeHTML(iso,"dad"):hhCleanPanelHTML("dad",iso,dn))+\'</div>\'; }catch(e){}   // 🧽 CLEANINGDAY · CLEANBTN: his plan screen with his code',
    'hhCleanPanelHTML("dad",iso,dn)+\'</div>\'; }catch(e){}   // 🧽 CLEANINGDAY',"Dad's Day panel");
  if(/CLEANBTN|CLEANHOUR|\bckH[A-Z][a-z]|_hhPlanCtlOk|ckOk(?!'s gate\))|_hhGoCleanFlip|_hhCleanDayFlip/.test(s)) throw new Error("test_clean_button: the app before still has CLEANBTN");
  const t=path.join(require("os").tmpdir(),"clean_button_before_"+process.pid+".html"); fs.writeFileSync(t,s); return t; })();
const seq=async(w,M,start)=>{ const out={html:[],writes:null,snap:[]}; const m=w.mark(); const snap=()=>out.snap.push(J([w.get("calendar/cleaningDays/"+ISO)||null,w.get("household/cleanday/"+ISO)||null]));
  M.run(start); await w.flush(); snap(); out.html.push(M.run("hhCleanHomeHTML('"+ISO+"',_todayDay)"));
  const ids=JSON.parse(M.run("JSON.stringify(Object.keys(hhPlanDraft('"+ISO+"').plan).sort())")); out.ids=ids;
  if(ids[0]) M.run("hhPlanSkip('"+ISO+"','"+ids[0]+"')"); M.run("hhPlanRebuild('"+ISO+"')"); out.html.push(M.run("hhCleanHomeHTML('"+ISO+"',_todayDay)"));
  M.run("hhPlanSend('"+ISO+"')"); await w.flush(); snap(); out.html.push(M.run("hhCleanHomeHTML('"+ISO+"',_todayDay)"));
  out.kid=M.run("hhCleanPanelHTML('kid_a','"+ISO+"',_todayDay)");
  M.run("hhPlanUnsend('"+ISO+"')"); await w.flush(); M.run("hhPlanSend('"+ISO+"')"); await w.flush();
  M.run(start); await w.flush(); snap(); out.html.push(M.run("hhCleanHomeHTML('"+ISO+"',_todayDay)"));
  out.writes=w.since(m).map(l=>[l.op,l.path,l.keys||null]); return out; };
console.log("\nB. 🧽 Cleaning day — the same door for Mom, Dad with his code, nobody else");
{ const wb=await W.world({mode:"preview",index:BEFORE}); await wb.at(2026,11,16,9,0); const Mb=wb.boot("M","devM",{mom:true}); await wb.flush();
  const wa=await W.world({mode:"preview"}); await wa.at(2026,11,16,9,0); const {M,K,D,L}=devices(wa); await wa.flush();
  const b=await seq(wb,Mb,"hhCleanDayToggle('"+ISO+"')"), a=await seq(wa,M,"ckCleanDay()");
  ok("the sheet: 🧽 Cleaning day under 🧽 Cleaning…", (M.run("ckOpen=true;1"),/onclick="ckCleanDay\(\)"[^>]*>🧽 Cleaning day</.test(M.run("ckBtnHTML()"))));
  ok("the day has a plan to send (the made-up house hands out work)", b.ids.length>=2, b.ids);
  ok("Mom: start · skip · rebuild · 📨 Send · ✎ Change it · send · back to normal through the new row = the app before's old door, write for write (paths, keys, order) and the records after each step", b.writes.length>=5&&J(a.writes)===J(b.writes)&&J(a.snap)===J(b.snap), [b.writes.length,a.writes.length,b.writes.slice(0,3),a.writes.slice(0,3)]);
  const r0=JSON.parse(a.snap[0])[0]; ok("…and the first write is the day record, set calendar/cleaningDays/"+ISO+" = {at, by:\"mom\"}", a.writes[0][0]==="set"&&a.writes[0][1]==="calendar/cleaningDays/"+ISO&&r0&&r0.by==="mom"&&typeof r0.at==="number"&&J(Object.keys(r0).sort())==='["at","by"]', [a.writes[0],r0]);
  ok("Mom's Home Base on the day (draft, rebuilt, sent, after) = the app before's, byte for byte", J(a.html)===J(b.html)&&a.html.length===4);
  ok("the kid's list after 📨 Send = the app before's", a.kid===b.kid&&/Cleaning day · /.test(a.kid));
  const wo=await W.world({mode:"preview"}); await wo.at(2026,11,16,9,0); const Mo=wo.boot("M","devM",{mom:true}); await wo.flush(); const o=await seq(wo,Mo,"hhCleanDayToggle('"+ISO+"')");
  ok("Mom's old door (Home Base, banner, calendar list) after this change = the app before's", J(o.writes)===J(b.writes)&&J(o.html)===J(b.html)&&J(o.snap)===J(b.snap));
  // nobody else: a kid, a Dad link without his code
  const m=wa.mark(); M.run("hhCleanDayToggle('"+ISO+"')"); await wa.flush(); const id=JSON.parse(M.run("JSON.stringify(Object.keys(hhPlanDraft('"+ISO+"').plan).sort())"))[0]; const m1=wa.mark();
  const refuse=d=>[d.run("ckCleanDay()"),d.run("hhPlanSend('"+ISO+"')"),d.run("hhPlanRebuild('"+ISO+"')"),d.run("hhPlanSkip('"+ISO+"','"+id+"')"),d.run("hhPlanGive('"+ISO+"','"+id+"','kid_b')"),d.run("hhPlanUnsend('"+ISO+"')"),d.run("hhPlanHomeHTML('"+ISO+"')"),d.run("hhCleanDayToggle('"+ISO+"')"),d.run("hhGoCleanToggle('"+ISO+"')")];   // …and the two old doors stay Mom's
  ok("a kid's device: every cleaning-day control (and the old Cleaning day / Go clean doors) refuses, nothing written", J(refuse(K))===J([null,null,null,null,null,null,"",null,null])&&wa.since(m1).length===0, refuse(K));
  ok("a Dad link without his code: the same", J(refuse(L))===J([null,null,null,null,null,null,"",null,null])&&wa.since(m1).length===0);
  const Lb=wb.boot("L","devL"); Lb.run("HA_LS.setItem('ha_kiosk','dad');dadUnlocked=false;1"); const Kb=wb.boot("K","devK"); Kb.run("kcKid='kid_a';1"); Mb.run("hhCleanDayToggle('"+ISO+"')"); await wb.flush();
  const dd=d=>{ const e={innerHTML:""}; d.fn("renderDadsDay")(e); return e.innerHTML; };
  ok("on the day, his Day without the code = the app before's (his own sent list, no plan controls)", dd(L)===dd(Lb)&&/🧽 Cleaning day · Dad/.test(dd(L))&&!/hhPlanSend|hhPlanUnsend|ckSheetToggle/.test(dd(L)), [dd(L).length,dd(Lb).length,(dd(L).match(/🧽[^<]{0,80}/g)||[]).slice(0,6)]);
  ok("on the day, the kid's day card and list = the app before's", K.run("hhCleanCardHTML()")===Kb.run("hhCleanCardHTML()")&&K.run("hhCleanPanelHTML('kid_a','"+ISO+"',_todayDay)")===Kb.run("hhCleanPanelHTML('kid_a','"+ISO+"',_todayDay)"));
  ok("Mom looking at Dad's Day on a cleaning day, plan sent = the app before's (his own list, no plan screen)", dd(M)===dd(Mb)&&/🧽 Cleaning day · Dad/.test(dd(M))&&!/hhPlanSend|hhPlanRebuild|Today’s plan/.test(dd(M)), [dd(M).length,dd(Mb).length]);
  M.run("hhPlanUnsend('"+ISO+"')"); Mb.run("hhPlanUnsend('"+ISO+"')"); await wa.flush(); await wb.flush();
  ok("…plan still a draft = the app before's too", dd(M)===dd(Mb)&&!/hhPlanSend|hhPlanRebuild|Today’s plan/.test(dd(M)), [dd(M).length,dd(Mb).length]);
  M.run("hhCleanDayToggle('"+ISO+"')"); Mb.run("hhCleanDayToggle('"+ISO+"')"); await wa.flush(); await wb.flush();
  // an unlock-only day: Dad with his code sees his button and exactly the app before's panel — no plan screen
  const Db=wb.boot("Db","devDb"); Db.run("HA_LS.setItem('ha_kiosk','dad');dadUnlocked=true;rlHistReady=function(){ return true; };1"); D.run("rlHistReady=function(){ return true; };ckOpen=false;1");
  M.run("ckUnlock()"); Mb.run("hhGoCleanToggle('"+ISO+"')"); await wa.flush(); await wb.flush();
  const du=dd(D), btn=D.run("ckBtnHTML()");
  ok("an unlock-only day: his Day with his code = his 🧽 Chores are open now button + exactly the app before's panel; no plan screen", wa.get("household/today/"+ISO+"/goClean")&&!wa.get("calendar/cleaningDays/"+ISO)&&/🧽 Chores are open now/.test(btn)&&du.split(btn).length===2&&du.replace(btn,"")===dd(Db)&&/🧽 Go clean · Dad/.test(du)&&!/hhPlanSend|hhPlanRebuild|hhPlanGive|Today’s plan/.test(du), [du.length,dd(Db).length,du.split(btn).length]);
  M.run("ckUnlock()"); Mb.run("hhGoCleanToggle('"+ISO+"')"); await wa.flush(); await wb.flush();   // the cleaning day is off, the plan a draft
  await wa.flush(); D.run("rlHistReady=function(){ return true; };1");   // the plan back to a draft; his history loaded (rlHistReady fetches it on a real device)
  // Dad with his code: starts it, builds and sends it, his list under it, back to normal
  const m2=wa.mark(); const r=D.run("ckCleanDay()"); await wa.flush(); const w2=wa.since(m2);
  ok("Dad with his code: the day starts — one set of calendar/cleaningDays/"+ISO+" = {at, by:\"dad\"}", r===true&&w2.length===1&&w2[0].op==="set"&&w2[0].path==="calendar/cleaningDays/"+ISO&&J(Object.keys(wa.get("calendar/cleaningDays/"+ISO)).sort())==='["at","by"]'&&wa.get("calendar/cleaningDays/"+ISO).by==="dad", w2.map(l=>[l.op,l.path]));
  ok("every device sees the cleaning day (school paused on the kid's)", K.run("!!hhCleanDay('"+ISO+"')")===true&&K.run("(scheduleBreakToday()||{}).type")==="cleaning");
  const h1=dd(D); ok("his Day: the plan screen to change and send, in his 🧽 Cleaning section", /Today’s plan — yours to change, then send/.test(h1)&&/hhPlanSend\('2026-11-16'\)/.test(h1)&&/ckSheetToggle/.test(h1), (h1.match(/🧽[^<]{0,80}|Loading[^<]{0,40}/g)||[]).slice(0,6));
  const m3=wa.mark(); D.run("hhPlanSend('"+ISO+"')"); await wa.flush(); const w3=wa.since(m3);
  ok("his 📨 Send: the day's record only (one update of household/cleanday/"+ISO+")", w3.length===1&&w3[0].op==="update"&&w3[0].path==="household/cleanday/"+ISO&&!!wa.get("household/cleanday/"+ISO+"/sent"), w3.map(l=>[l.op,l.path]));
  const h2=dd(D); ok("sent: his Day shows the plan is out and his own list (not Mom's)", /Today’s plan is out/.test(h2)&&/🧽 Cleaning day · Dad/.test(h2)&&!/🧽 Cleaning day · Mom/.test(h2));
  ok("the kid's list arrives", /🧽 Cleaning day · /.test(K.run("hhCleanPanelHTML('kid_a','"+ISO+"',_todayDay)"))&&!/Mom is making/.test(K.run("hhCleanPanelHTML('kid_a','"+ISO+"',_todayDay)")));
  const m4=wa.mark(); D.run("ckOpen=true;1"); ok("his sheet offers back to normal", /✓ Cleaning day · back to normal/.test(D.run("ckBtnHTML()")));
  const r2=D.run("ckCleanDay()"); await wa.flush(); const w4=wa.since(m4);
  ok("his Undo: one remove of the day record — the same as Mom's 'Not a cleaning day after all'", r2===false&&w4.length===1&&w4[0].op==="remove"&&w4[0].path==="calendar/cleaningDays/"+ISO&&!wa.get("calendar/cleaningDays/"+ISO)&&K.run("scheduleBreakToday()")===null, w4.map(l=>[l.op,l.path]));
  const Dr=wa.boot("Dr","devDr"); Dr.run("HA_LS.setItem('ha_kiosk','dad');HA_LS.setItem('ha_dryrun','1');dadUnlocked=true;1"); await wa.flush(); const m5=wa.mark();
  ok("?dryrun=1 on his link: the day starts on that screen, nothing reaches the database", Dr.run("ckCleanDay()")===true&&Dr.run("!!hhCleanDay('"+ISO+"')")===true&&wa.since(m5).length===0);
  try{ fs.unlinkSync(BEFORE); }catch(e){}
}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.log("HARNESS ERROR",e&&e.stack||e); process.exit(2); });

/*
 * test_clean_button.js — 🧽 CLEANBTN: the one 🧽 Cleaning… button (Household by room, step 8; DESIGN_household_rooms_2026-11-15 §3.1,
 * §4.6; her answers 2026-11-30 relayed by the hub). Mom has it on the Household page's top row; Dad on his own link, his code in, on his
 * Day's 🧽 Cleaning section. Kids and a Dad link without the code get nothing.
 *   A · 🔓 Unlock chores now = today's Go clean: the same leaf household/today/<iso>/goClean (one set, tap again = one remove), no stars,
 *       nothing else written; the kids' Afternoon/House lists open (rtAvailable; with the plan ON, hdLocked) — plan off, preview and ON.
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
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.log("HARNESS ERROR",e&&e.stack||e); process.exit(2); });

/*
 * 🚿 SHOWERLATE (Andrew's report 2026-12-09: "I don't think Julian took a shower yesterday and it's not showing up that he needs
 * one today"). A missed shower carries on the kid's own list (CHOREWAIT); the 🚿 line on 🧒 Kids today and the 🗂 Board now say
 * "yes · N days late" for it instead of "no". Only on the real today; a waved shower does not count; nothing is written.
 * run: node test_shower_late.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,300)+")":"")); } };
const blk=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j+b.length); };
const KL=blk("// KIDSLATE_START","// KIDSLATE_END"), SL=blk("// SHOWERLATE_START","// SHOWERLATE_END");

// Wednesday (today). Julian's afternoon: 0 Shower Mon/Thu/Sat (missed Monday → 2 days late); evening: 0 Brush teeth (daily).
function mk(o){
  o=o||{}; const writes=[]; const ctx={console,Object,Array,String,Number,Math,JSON,RegExp,Error,
    day:o.day||"wednesday", _todayDay:"wednesday",
    AFT:[{emoji:"🚿",label:"Shower",cad:"wk:0,3,5"}], EVE:[{label:"Brush Teeth",cad:"daily"}],
    LATE:{afternoon:{0:o.late==null?2:o.late}},
    rtStepsFor:function(slot){ return slot==="afternoon"?ctx.AFT:slot==="evening"?ctx.EVE:[]; },
    rtLateDays:function(slot,kid,i){ const st=ctx.rtStepsFor(slot)[i]; if(!st||st.cad==="daily") return 0; return ((ctx.LATE[slot]||{})[i])||0; },
    rtWaved:(slot,kid,d,i)=>!!o.waved&&slot==="afternoon"&&d==="wednesday"&&i===0,
    stepWindowOk:()=>true, writes};
  vm.createContext(ctx); vm.runInContext(KL+"\n"+SL,ctx); ctx.run=e=>vm.runInContext(e,ctx); return ctx;
}
console.log("1. A missed Monday shower, seen on Wednesday");
{ const c=mk();
  ok("showerLate = 2", c.run("showerLate('julian','wednesday')")===2);
  ok("tag reads ' · 2 days late'", c.run("showerLateTag(2)")===" · 2 days late");
  ok("1 day → ' · 1 day late'", c.run("showerLateTag(1)")===" · 1 day late");
  ok("0 → no tag", c.run("showerLateTag(0)")==="");
  ok("the global day is handed back", c.day==="wednesday");
}
console.log("2. Not late");
ok("done since (rtLateDays 0) → 0", mk({late:0}).run("showerLate('julian','wednesday')")===0);
ok("waved today → 0", mk({waved:true}).run("showerLate('julian','wednesday')")===0);
ok("another day's tab → 0 (late only on the real today)", mk().run("showerLate('julian','thursday')")===0);
{ const c=mk(); c.AFT=[{label:"Pickup kitchen",cad:"wk:0"}]; c.LATE.afternoon={0:3};
  ok("a late step that isn't a shower → 0", c.run("showerLate('julian','wednesday')")===0); }
{ const c=mk(); c.AFT=[]; c.EVE=[{label:"Shower",cad:"wk:1,3"}]; c.LATE={evening:{0:1}};
  ok("an evening shower carries too → 1", c.run("showerLate('julian','wednesday')")===1); }
console.log("3. Both 🚿 lines use it");
const board=src.slice(src.indexOf("function renderMomBoard("),src.indexOf("function renderMomBoard(")+6000);
ok("🗂 Board asks showerLate when no shower is due", /var shLate=shower\?0:\(\(typeof showerLate==="function"\)\?showerLate\(kid,day\):0\)/.test(board));
ok("…and shows 'Yes' with the red late tag", /shLate>0\?'<b>Yes<\/b><span class="rt-late">'/.test(board));
const kt=src.slice(src.indexOf("function mdCardKidsToday("),src.indexOf("function mdCardKidsToday(")+20000);
ok("🧒 Kids today asks showerLate(kid,_kd)", /if\(!shower&&typeof showerLate==="function"\) shLate=showerLate\(kid,_kd\)/.test(kt));
ok("…and says yes + showerLateTag", /\(shower\|\|shLate>0\)\?'<b style="color:#0e7490">yes'\+\(\(typeof showerLateTag==="function"\)\?showerLateTag\(shLate\):''\)/.test(kt));
ok("SHOWERLATE writes nothing", !/\.set\(|\.update\(|\.remove\(|db\./.test(SL));
{ const cp=require("child_process"); let mb=""; try{ mb=cp.execSync("git merge-base HEAD origin/main",{cwd:__dirname,encoding:"utf8",stdio:["ignore","pipe","ignore"]}).trim(); }catch(e){}
  const OUT=require(path.join(__dirname,"test_fixtures","shower_late_out.js")).out;
  // KKTODAY (the General Console's Today row, 2026-12-10) came after SHOWERLATE and asks showerLate() behind a typeof guard; it is not
  // part of SHOWERLATE, so its own block is set aside before looking for a trace.
  const KT0=src.indexOf("// KKTODAY_START"), KT1=src.indexOf("// KKTODAY_END");
  const noKT=(KT0>=0&&KT1>KT0)?src.slice(0,KT0)+src.slice(KT1):src;
  ok("taken out again (test_fixtures/shower_late_out.js): no trace left", !/SHOWERLATE|showerLate|shLate/.test(OUT(noKT)));
  ok("…and the console's Today row only asks showerLate behind a typeof guard", KT0<0||/typeof showerLate==="function"&&showerLate\(who,dn\)>0/.test(src.slice(KT0,KT1)));
  if(mb){ let B=""; try{ B=cp.execSync("git show "+mb+":index.html",{cwd:__dirname,encoding:"utf8",maxBuffer:1<<28,stdio:["ignore","pipe","ignore"]}); }catch(e){}
    if(B&&B.indexOf("// SHOWERLATE_START")<0) ok("taken out == the tree the branch grew from, byte for byte", OUT(src)===B); } }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

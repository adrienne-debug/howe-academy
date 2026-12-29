/*
 * test_kc_live_cal.js — KCLIVECAL: a calendar item added on another device shows on Kids' Corner and the Schedule by itself,
 * without a tap (found on the test site with two screens side by side, 2026-12-27).
 * Runs the app's own calendar listener, cut from index.html, in a small world.                       run: node test_kc_live_cal.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,300)+")":"")); } };
const cut=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j+b.length); };
const block=cut("// KCLIVECAL_START","// KCLIVECAL_END");
const listener=cut('    db.ref("calendar").on("value",s=>{',"\n    });");
const ev=(id,t)=>({events:{[id]:{title:t,date:"2026-12-27",who:"bob"}},holidays:{},vacations:{},kidOverrides:{}});
function world(o){
  o=Object.assign({tab:"kids",mp:"cal"},o||{});
  const c={console,JSON,Object,tab:o.tab,mpSubView:o.mp,calendarData:o.was||{events:{},holidays:{},vacations:{},kidOverrides:{}},currData:null,draws:0,
    HA_LS:{setItem(){}},kcPlay:o.play||null,kcAddIso:o.add||null,kcStudyOn:()=>!!o.study,
    document:{getElementById:()=>({}),activeElement:o.focus?{tagName:o.focus}:{tagName:"BODY"}},renderAllSoon(){ c.draws++; }};
  let cb=null; c.db={ref:p=>({on:(k,f)=>{ if(p==="calendar") cb=f; }})};
  vm.createContext(c); vm.runInContext(block+"\n"+listener,c); c.arrive=v=>cb({val:()=>v&&JSON.parse(JSON.stringify(v))}); return c;
}
console.log("Another device changes the calendar");
{ const w=world(); w.arrive(ev("a","Swim")); ok("Kids' Corner redraws with no tap",w.draws===1,w.draws); ok("…from the new calendar",w.calendarData.events.a.title==="Swim");
  w.arrive(ev("a","Swim")); ok("the same calendar again draws nothing",w.draws===1); w.arrive(ev("a","Swim at 4")); ok("a changed item redraws",w.draws===2);
  w.arrive(null); ok("the last item removed redraws, and an empty calendar doesn't break it",w.draws===3&&JSON.stringify(w.calendarData.events)==="{}"); }
{ const w=world({tab:"schedule"}); w.arrive(ev("a","Swim")); ok("the Schedule redraws too",w.draws===1); }
{ const w=world({was:ev("a","Swim")}); w.arrive(ev("a","Swim")); ok("this device's own tap, already drawn, isn't drawn again",w.draws===0); }
console.log("It never interrupts");
[["a game",{play:{who:"bob"}}],["study cards",{study:true}],["the add-an-item box",{add:"2026-12-27"}],["typing",{focus:"INPUT"}],["typing in a big box",{focus:"TEXTAREA"}]].forEach(([n,o])=>{
  const w=world(o); w.arrive(ev("a","Swim")); ok(n+": no redraw, and the new item is kept for the next draw",w.draws===0&&!!w.calendarData.events.a,w.draws); });
console.log("Other pages stay as they were");
{ const w=world({tab:"moms-plan"}); w.arrive(ev("a","Swim")); ok("Mom's Day ▸ Schedule redraws once, as before",w.draws===1,w.draws); }
{ const w=world({tab:"moms-plan",mp:"hq"}); w.arrive(ev("a","Swim")); ok("the rest of Mom's Day doesn't",w.draws===0); }
{ const w=world({tab:"mastery"}); w.arrive(ev("a","Swim")); ok("nor does Mastery",w.draws===0); }
ok("display only: no write, no listener, no timer in the block",!/\.set\(|\.update\(|\.remove\(|\.on\(|setTimeout|setInterval/.test(block));
{ const F=require("./test_fixtures/kc_live_cal_out.js"), o=F.out(require("./test_fixtures/dad_five_out.js").out(src));   /* DAYLIVECAL (2026-12-28) uses it: out first */ ok("taken out, nothing of it is left",!/KCLIVECAL|kcLiveCal/.test(o)&&o.length<src.length); }
ok("no 🔀",src.indexOf("🔀")<0);
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

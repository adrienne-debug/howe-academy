/*
 * "Not today" on Dad's chores (DADOFF, his page's plan, piece 6, 2026-12-26). The whole app runs on a made-up family with the real day plan,
 * Dad's device and Mom's on one database: he puts a job off, it leaves his list, comes back on the day he picked, is never counted as
 * done, and Mom hears about it only when someone else has to do it.      run: node test_dad_not_today.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), W=require(path.join(__dirname,"test_fixtures","house_world.js"));
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,700)+")":"")); } };
const K=o=>Object.assign({status:"active",area:"cleaning",verdict:"",note:"",level:1,minutes:10,who:"dad",slot:"morning"},o);
function hh(){ const h=W.household("on"); h.people.mom={school:90,weekend:90}; h.people.dad={school:90,weekend:90};
  h.jobs.d_sweep=K({src:{kind:"dadChore",id:"sweep"},label:"Sweep the garage",cad:"wk:0",order:1,ts:1});
  h.jobs.d_dog=K({src:{kind:"dadChore",id:"dog"},label:"Walk the dog",cad:"daily",order:2,ts:2});
  h.jobs.d_bins=K({src:{kind:"dadChore",id:"bins"},label:"Take the bins out",cad:"wk:0,3",order:3,ts:3}); return h; }
const J=(d,e)=>JSON.parse(d.run("JSON.stringify("+e+")"));
const list=(d,dn)=>J(d,"ddDueToday('"+dn+"').map(function(k){ return dadList()[k].label; })");
const wall=d=>J(d,"(function(){ const o=kkLane('dad').all(); return Object.keys(o).filter(function(k){ return cadDueOn(o[k].cad||'daily',mdTodayName()); }).map(function(k){ return o[k].label; }); })()");
const has=(a,l)=>a.some(x=>x.indexOf(l)===0), days=(d,k)=>J(d,"dadOffDays('"+k+"',dadList()['"+k+"'],_todayStr())").map(x=>x.to+" "+x.txt);
const strip=h=>h.replace(/<[^>]+>/g," ").replace(/\s+/g," ");
async function world(){ const w=await W.world({household:hh()}), A=w.boot("A","devA",{mom:true}), D=w.boot("D","devD"); await w.flush();
  const at=async(d,h)=>{ await w.at(2026,12,d,h||9,0); [A,D].forEach(x=>x.run("tab='moms-plan'; hhRender()")); await w.flush(); };
  return {w,A,D,at}; }
(async()=>{
  const Mon="2026-12-07";
  { console.log("tomorrow"); const {w,A,D,at}=await world(); await at(7);
    ok("(setup) Monday: the plan hands him all three", ["Sweep the garage","Walk the dog","Take the bins out"].every(l=>has(list(D,"monday"),l)), list(D,"monday"));
    ok("each open chore in My day has Not today; Mom's rows don't", (D.run("momDayStripHTML('"+Mon+"','monday','dad')").match(/>Not today</g)||[]).length===4&&A.run("momDayStripHTML('"+Mon+"','monday','mom')").indexOf("Not today")<0);
    D.run("dadOffAsk('sweep')"); const ask=strip(D.run("momDayStripHTML('"+Mon+"','monday','dad')")); ok("a tap opens the choices under that row", /When should this come back\? Tomorrow The weekend Someone else needs to do this/.test(ask), ask.slice(0,400));
    ok("the days offered: a weekly job tomorrow or Saturday; a daily one, or one due again before Saturday, only tomorrow", days(D,"sweep").join()==="2026-12-08 Tomorrow,2026-12-12 The weekend"&&days(D,"dog").join()==="2026-12-08 Tomorrow"&&days(D,"bins").join()==="2026-12-08 Tomorrow", [days(D,"sweep"),days(D,"dog"),days(D,"bins")]);
    const m=w.mark(); D.run("dadOffPick('sweep','2026-12-08')"); await w.flush(); const wr=w.since(m).filter(x=>["get","once","on"].indexOf(x.op)<0);
    ok("one write, at the job's own place", wr.length===1&&wr[0].op==="set"&&wr[0].path==="dadday/"+Mon+"/off/sweep", wr);
    ok("it leaves his list and the wall console; the others stay", !has(list(D,"monday"),"Sweep")&&has(list(D,"monday"),"Walk the dog")&&!has(wall(D),"Sweep")&&has(wall(D),"Walk the dog"), [list(D,"monday"),wall(D)]);
    ok("My day lists it as put off, with Undo", /Not today · 1 Sweep the garage · back tomorrow Undo/.test(strip(D.run("dadOffListHTML('"+Mon+"')"))), strip(D.run("dadOffListHTML('"+Mon+"')")));
    ok("Mom hears nothing about it", A.run("dadOffNowHTML().n")===0);
    ok("it isn't counted as done", !w.get("houseDay/"+Mon+"/done/d_sweep")&&!((w.get("dadday/"+Mon+"/chores")||{}).sweep)&&!w.get("household/jobs/d_sweep/lastDone"));
    D.run("dadOffUndo('sweep','"+Mon+"')"); await w.flush(); ok("Undo puts it back", has(list(D,"monday"),"Sweep")&&!w.get("dadday/"+Mon+"/off/sweep"));
    D.run("dadOffPick('sweep','2026-12-08'); dadOffPick('dog','2026-12-08')"); await w.flush(); await at(8);
    const tu=list(D,"tuesday"); ok("Tuesday it's back, once, and says from Monday; the daily one just starts over", tu.filter(l=>l==="Sweep the garage").length===1&&has(tu,"Walk the dog")&&has(wall(D),"Sweep the garage · from Monday")&&has(wall(D),"Walk the dog")&&!has(wall(D),"Walk the dog ·"), [tu,wall(D)]);
    D.run("dcToggle('sweep')"); await w.flush(); ok("ticked on Tuesday it counts as done that day", w.get("household/jobs/d_sweep/lastDone")==="2026-12-08"&&w.get("dadday/2026-12-08/chores/sweep")>0);
    await at(9); ok("and it's gone on Wednesday", !has(list(D,"wednesday"),"Sweep"), list(D,"wednesday")); }

  { console.log("the weekend"); const {w,A,D,at}=await world(); await at(7); D.run("dadOffPick('sweep','2026-12-12')"); await w.flush(); const seen=[];
    for(const [d,dn] of [[8,"tuesday"],[9,"wednesday"],[10,"thursday"],[11,"friday"]]){ await at(d); if(has(list(D,dn),"Sweep")||has(wall(D),"Sweep")) seen.push(dn); }
    ok("off his list every day until then", seen.length===0, seen);
    await at(12); const on=!!w.get("houseDay/2026-12-12/plan/d_sweep"); ok("Saturday it's back, once"+(on?"":" (the day plan had let go of it)"), list(D,"saturday").filter(l=>l==="Sweep the garage").length===1&&has(wall(D),"Sweep the garage · from Monday"), [list(D,"saturday"),wall(D)]);
    const before=JSON.stringify(w.get("household/jobs/d_sweep")); D.run("dcToggle('sweep')"); await w.flush();
    ok("ticked: still on the list, done, and the chore knows its last day", D.run("dcDoneOn('2026-12-12','sweep')")===true&&has(list(D,"saturday"),"Sweep")&&w.get("household/jobs/d_sweep/lastDone")==="2026-12-12");
    D.run("dcToggle('sweep')"); await w.flush(); ok("un-ticked: the chore is as it was, still on the list", (x=>!x.lastDone&&!x.doneN)(w.get("household/jobs/d_sweep"))&&has(list(D,"saturday"),"Sweep"), [before,w.get("household/jobs/d_sweep")]);
    await at(14); const mo=list(D,"monday"); ok("the next Monday is a new turn: one row, no from words", mo.filter(l=>l==="Sweep the garage").length===1&&wall(D).indexOf("Sweep the garage")>=0, wall(D)); }

  { console.log("someone else"); const {w,A,D,at}=await world(); await at(7); D.run("dadOffPick('bins','other')"); await w.flush(); const now=A.run("dadOffNowHTML().html");
    ok("Mom gets one line, with two answers", A.run("dadOffNowHTML().n")===1&&/Dad can’t do Take the bins out \. Someone else needs to\. Got it Give it back to Dad/.test(strip(now)), strip(now));
    ok("and it's in the list behind the red number", J(A,"hbAlertItems()").some(x=>/^remind:dadoff_bins_/.test(x.key)&&/Take the bins out/.test(x.label)));
    await at(8); ok("still off his list the next day, and still on Mom's until Mom answers", !has(list(D,"tuesday"),"Take the bins")&&A.run("dadOffNowHTML().n")===1);
    D.run("dadOffGotIt('bins','"+Mon+"')"); await w.flush(); ok("Got it is Mom's tap only", A.run("dadOffNowHTML().n")===1);
    A.run("dadOffGotIt('bins','"+Mon+"')"); await w.flush(); ok("Got it: the line goes, the job stays off his list, nothing is marked done", A.run("dadOffNowHTML().n")===0&&!has(list(D,"tuesday"),"Take the bins")&&!w.get("household/jobs/d_bins/lastDone"));
    await at(10); ok("Thursday is its next regular day: a new turn, his again", has(list(D,"thursday"),"Take the bins")&&A.run("dadOffNowHTML().n")===0, list(D,"thursday"));
    D.run("dadOffPick('bins','other')"); await w.flush(); A.run("dadOffUndo('bins','2026-12-10')"); await w.flush(); ok("Give it back to Dad: on his list again, the line gone", has(list(D,"thursday"),"Take the bins")&&A.run("dadOffNowHTML().n")===0);
    D.run("dadOffPick('bins','other')"); await w.flush(); await w.db.ref; A.run("db.ref('houseDay/2026-12-10/plan/d_bins/who').set('mom')"); await w.flush(); ok("Mom gives it to someone else on the Household page: the line goes by itself", A.run("dadOffNowHTML().n")===0); }

  { console.log("a chore of his own, no day plan"); const w=await W.world({household:W.household("off")}), D=w.boot("D","devD"); await w.flush(); await w.at(2026,12,7,9,0);
    D.run("tab='moms-plan'; dadChoresData={car:{label:'Wash the car',cad:'wk:0',slot:'afternoon',ts:1},mail:{label:'Get the mail',cad:'daily',ts:2}}; dadOffPick('car','2026-12-12'); dadOffPick('mail','2026-12-08')"); await w.flush();
    const chores="dadChoresData={car:{label:'Wash the car',cad:'wk:0',slot:'afternoon',ts:1},mail:{label:'Get the mail',cad:'daily',ts:2}}", L=async(d,dn)=>{ await w.at(2026,12,d,9,0); D.run(chores); return list(D,dn); };
    const mo=list(D,"monday"), tu=await L(8,"tuesday"), sa=await L(12,"saturday"), nx=await L(14,"monday");
    ok("the same: off Monday, back Saturday in its own time of day, a new turn next Monday", !has(mo,"Wash")&&!has(mo,"Get")&&!has(tu,"Wash")&&has(tu,"Get the mail")&&has(sa,"Wash the car")&&nx.filter(l=>l==="Wash the car").length===1, [mo,tu,sa,nx]); }

  { console.log("its next regular day (GROWNSKIP's skip)"); const {w,A,D,at}=await world(); await at(7); const ask=(d,k)=>{ d.run("dadOffOpen='"+k+"'"); const h=strip(d.run("momDayStripHTML('"+Mon+"','monday','dad')")); d.run("dadOffOpen=''"); return h; };
    D.run("_kioskD=function(){ return true; };dadAwardOk=function(){ return false; };1"); ok("Dad without his code: not offered, the others are", !/regular day/.test(ask(D,"sweep"))&&/When should this come back/.test(ask(D,"sweep")));
    D.run("dadAwardOk=function(){ return true; };1"); ok("with his code: a weekly job offers it and names the day; a daily one doesn't", /The weekend Its next regular day \(Mon, Dec 14\) Someone else/.test(ask(D,"sweep"))&&!/regular day/.test(ask(D,"dog")), ask(D,"sweep").slice(0,500));
    ok("one button on his row, not two", D.run("momDayStripHTML('"+Mon+"','monday','dad')").indexOf("✕ today")<0&&A.run("momDayStripHTML('"+Mon+"','monday','mom')").indexOf("✕ today")>0);
    D.run("dadOffSkipTap('sweep')"); await w.flush(); ok("it is the same skip as Mom's: skipped today, nothing of ours saved, nothing for Mom", !!w.get("dadday/"+Mon+"/skips/sweep")&&!w.get("dadday/"+Mon+"/off")&&!has(list(D,"monday"),"Sweep")&&A.run("dadOffNowHTML().n")===0);
    await at(8); ok("not on Tuesday", !has(list(D,"tuesday"),"Sweep")); await at(14); ok("back the next Monday", has(list(D,"monday"),"Sweep the garage")); }

  { console.log("one week in six (CHORESTART / PETCARE)"); const h=hh(); h.jobs.d_groom=K({src:{kind:"dadChore",id:"groom"},label:"Brush the cat",cad:"wk:0",cycW:1,cycN:6,cycStart:"2026-12-06",order:4,ts:4});
    const w=await W.world({household:h}), D=w.boot("D","devD"); await w.flush(); const go=async d=>{ await w.at(2026,12,d,9,0); D.run("tab='moms-plan'; hhRender()"); await w.flush(); };
    await go(7); ok("due this Monday, and Saturday is offered", has(list(D,"monday"),"Brush the cat")&&days(D,"groom").length===2, list(D,"monday")); D.run("dadOffPick('groom','2026-12-12')"); await w.flush();
    await go(9); const a=has(list(D,"wednesday"),"Brush"); await go(12); const b2=list(D,"saturday").filter(l=>l==="Brush the cat").length; D.run("dcToggle('groom')"); await w.flush(); await go(14);
    ok("off till Saturday, back once, and once done not there the next Monday: that isn't its week", !a&&b2===1&&!has(list(D,"monday"),"Brush"), [a,b2,list(D,"monday")]); }

  const b=src.slice(src.indexOf("// DADOFF_START"),src.indexOf("// DADOFF_END"));
  ok("writes only his dadday/<day>/off place and the chore's own last-done stamp, never in dry run; no timer; no family's names", (b.match(/db\.ref\(/g)||[]).length===2&&(b.match(/!_dryRun\(\)/g)||[]).length===2&&!/setInterval|setTimeout/.test(b)&&!/lincoln|ellis|lucy|julian|adrienne/i.test(b));
  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

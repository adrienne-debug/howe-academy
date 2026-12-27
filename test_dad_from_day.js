/*
 * "from Monday" on a job Dad missed (DADFROM, his page's plan, piece 4, 2026-12-26). The whole app runs on a made-up family, with the real
 * day plan carrying the job on: Monday's weekly job goes undone, and Tuesday says so on his page and on the wall console.
 *   run: node test_dad_from_day.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), W=require(path.join(__dirname,"test_fixtures","house_world.js"));
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,600)+")":"")); } };
const K=o=>Object.assign({status:"active",area:"cleaning",verdict:"",note:"",level:1,minutes:15},o);
function hh(){ const h=W.household("on"); h.people.mom={school:90,weekend:90}; h.people.dad={school:60,weekend:60};
  h.jobs.d_sweep=K({src:{kind:"dadChore",id:"dc_sweep"},label:"Sweep the garage",who:"dad",slot:"morning",cad:"wk:0",order:1,ts:8});
  h.jobs.m_tubs=K({src:{kind:"momChore",id:"mc_tubs"},label:"Scrub the tub",who:"mom",slot:"morning",cad:"wk:0",order:3,ts:6}); return h; }
const strip=h=>h.replace(/<[^>]+>/g," ").replace(/\s+/g," ");
// what each place says beside a label, "" = the plain row
const see=(d,iso,dn)=>({ my:strip(d.run("(function(){ const P=mdMine('dad'); return Object.keys(P.list).map(function(k){ return _mcRow(k,P.list[k],'"+iso+"',P); }).join('|'); })()")),
  mom:strip(d.run("(function(){ const P=mcAll(); return Object.keys(P).map(function(k){ return _mcRow(k,P[k],'"+iso+"'); }).join('|'); })()")),
  sched:strip(d.run("dadSchedItems('"+dn+"').map(function(x){ return x.html; }).join('|')")),
  wall:d.run("JSON.stringify((function(){ const o=kkLane('dad').all(); return Object.keys(o).map(function(k){ return o[k].label; }); })())") });
const near=(s,label)=>{ const r=s.split("|").find(x=>x.indexOf(label)>=0)||""; return (/from [A-Z]\w+( \d+)?/.exec(r)||[""])[0]; };
const wall=(s,label)=>JSON.parse(s).find(x=>x.indexOf(label)>=0)||"";

(async()=>{
  const w=await W.world({household:hh()}), d=w.boot("D","devD"); await w.flush();
  await w.at(2026,12,7,9,0); d.run("tab='moms-plan'; hhRender()"); await w.flush();
  const p1=w.get("houseDay/2026-12-07/plan/d_sweep"), mon=see(d,"2026-12-07","monday");
  ok("(setup) Monday's plan gives Dad the weekly job", !!p1&&p1.who==="dad", p1);
  ok("on its own day it says nothing extra", mon.my.indexOf("Sweep the garage")>=0&&!/from [A-Z]/.test(mon.my+mon.sched+mon.wall), mon);

  await w.at(2026,12,8,9,0); d.run("hhRender()"); await w.flush();
  const p2=w.get("houseDay/2026-12-08/plan/d_sweep"), m=w.mark(), tue=see(d,"2026-12-08","tuesday");
  ok("(setup) nobody did it: Tuesday's plan carries it", !!p2&&p2.late===1&&p2.since==="2026-12-07", p2);
  ok("Tuesday, My day: from Monday", near(tue.my,"Sweep the garage")==="from Monday", tue.my);
  ok("Tuesday, My schedule today: from Monday", near(tue.sched,"Sweep the garage")==="from Monday", tue.sched);
  ok("Tuesday, the wall console: from Monday", wall(tue.wall,"Sweep the garage")==="Sweep the garage · from Monday", tue.wall);
  const daily=d.run("Object.keys(dcAll()).filter(function(k){ return dcAll()[k].hd&&(hhJobs()[dcAll()[k].hd].cad||'daily')==='daily'; }).map(function(k){ return dcAll()[k].label; }).join()");
  ok("his daily job says nothing", !!daily&&daily.split(",").every(l=>near(tue.my,l)===""&&near(tue.sched,l)===""&&wall(tue.wall,l)===l), [daily,tue]);
  ok("Mom's rows are as they were, a missed one too", tue.mom.indexOf("Scrub the tub")>=0&&!/from [A-Z]/.test(tue.mom), tue.mom);
  ok("the chore's own name isn't changed anywhere it's kept", d.run("dcAll().dc_sweep.label")==="Sweep the garage"&&w.get("household/jobs/d_sweep/label")==="Sweep the garage");
  ok("looking writes nothing", w.since(m).length===0, w.since(m));

  d.run("dcToggle('dc_sweep')"); await w.flush(); const did=see(d,"2026-12-08","tuesday");
  ok("once ticked it's gone, in all three", !/from [A-Z]/.test(did.my+did.sched+did.wall)&&!!w.get("houseDay/2026-12-08/done/d_sweep"), did);

  // the words and the edges, on plan rows as the app stores them
  const say=(k,since,iso)=>d.run("(function(){ const sv=houseDayData; houseDayData={'"+iso+"':{built:{ok:1},plan:{d_sweep:{who:'dad',k:'"+k+"',since:"+JSON.stringify(since)+"}}}}; try{ return dadFrom({hd:'d_sweep'},'"+iso+"'); } finally{ houseDayData=sv; } })()");
  ok("six days back is still a weekday, a week back is a date", say("days","2026-12-02","2026-12-08")==="from Wednesday"&&say("days","2026-12-01","2026-12-08")==="from Dec 1", [say("days","2026-12-02","2026-12-08"),say("days","2026-12-01","2026-12-08")]);
  ok("a daily job, today's own job, or no day kept: nothing", say("daily","2026-12-07","2026-12-08")===""&&say("days","2026-12-08","2026-12-08")===""&&say("days","","2026-12-08")==="");
  ok("a chore the day plan doesn't hand out: nothing", d.run("dadFrom({label:'x'},'2026-12-08')")===""&&d.run("dadFrom(null,'2026-12-08')")==="");
  const b=src.slice(src.indexOf("// DADFROM_START"),src.indexOf("// DADFROM_END"));
  ok("reads only: no write, no timer, no family's names", !/\.set\(|\.update\(|\.remove\(|setInterval|setTimeout/.test(b)&&!/lincoln|ellis|lucy|julian|adrienne/i.test(b));
  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

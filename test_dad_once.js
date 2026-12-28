/*
 * Each of Dad's chores once on his page (DADONCE, his page's plan, piece 5, 2026-12-26). The whole app draws Dad's Day for a made-up
 * family: a chore has one row to tick, in My day; 🗓 My schedule today keeps what has a clock of its own.
 *   run: node test_dad_once.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), W=require(path.join(__dirname,"test_fixtures","house_world.js"));
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,600)+")":"")); } };
const K=o=>Object.assign({status:"active",area:"cleaning",verdict:"",note:"",level:1,minutes:10,who:"dad"},o), D="2026-12-08";
const NAMES=["Sweep the garage","Fill the bird feeder","Lock the back gate","Oil the hinges"], SL=["morning","afternoon","night",""];
function hh(){ const h=W.household("on"); h.people.mom={school:90,weekend:90}; h.people.dad={school:90,weekend:90};
  NAMES.forEach((l,i)=>{ h.jobs["d"+i]=K({src:{kind:"dadChore",id:"dc"+i},label:l,slot:SL[i],cad:"wk:1",order:i,ts:i+1}); }); return h; }
const n=(h,s)=>h.split(s).length-1;
(async()=>{
  const w=await W.world({household:hh()}), d=w.boot("D","devD"); await w.flush();
  await w.at(2026,12,8,18,30); d.run("tab='moms-plan'; hhRender()"); await w.flush();
  const at=Date.parse(D+"T17:00:00-05:00");
  d.run("laundryData={l1:{label:'Kitchen towels',stage:'washer',ts:"+at+",by:'mom',line:'towel',lineDay:'"+D+"'}}; laundryLine={asOf:'"+D+"',mode:'rotate',next:'towel',caps:{0:4,1:4,2:4,3:4,4:4,5:4,6:4},items:{towel:{label:'Kitchen towels',emoji:'\u{1F9FA}',order:0,doer:'dad'},dark:{label:'Work shirts',emoji:'\u{1F455}',order:1,doer:'dad'}},log:{'"+D+"':{towel:{load:'l1',at:"+at+"}}}}");
  const m=w.mark(), sched=d.run("dadSchedHTML('tuesday')"), my=d.run("momDayStripHTML('"+D+"','tuesday','dad')"), items=JSON.parse(d.run("JSON.stringify(dadSchedItems('tuesday'))"));
  const page=d.run("(function(){ const el={innerHTML:'',querySelector:function(){return null;},querySelectorAll:function(){return [];}}; renderDadsDay(el); return el.innerHTML; })()");
  const ticks=(h,i)=>n(h.replace(/&#39;/g,"'"),"dcToggle('dc"+i+"')")>0;
  ok("My day has every chore, whatever the hour", NAMES.every((l,i)=>n(my,">"+l+"<")===1&&ticks(my,i)), NAMES.map(l=>n(my,l)));
  ok("My schedule today has none of them", NAMES.every((l,i)=>n(sched,l)===0&&!ticks(sched,i)), sched.slice(0,900));
  ok("so on the whole page each has one row to tick", page.length>2000&&NAMES.every(l=>n(page,">"+l+"<")===1), [page.length,NAMES.map(l=>n(page,">"+l+"<"))]);
  ok("a load in a machine stays on the schedule, with its button", /Kitchen towels/.test(sched)&&/laundryAdvance\('l1'\)/.test(sched), sched);
  ok("a load to start is in My day only", n(sched,"Start: ")===0&&n(my,"Start: Work shirts")===1);
  ok("the list behind the Everyone page still has the chores and the load to start", NAMES.every(l=>items.some(x=>x.html.indexOf(l)>=0))&&items.some(x=>/Start: Work shirts/.test(x.html)));
  ok("the wall console still has them", (l=>NAMES.every(x=>l.indexOf(x)>=0)&&/Start: Work shirts/.test(l))(d.run("JSON.stringify(kkLane('dad').all())")));
  ok("drawing writes nothing", w.since(m).length===0, w.since(m));
  d.run("laundryData={}; laundryLine={}"); const none=d.run("dadSchedHTML('tuesday')");
  ok("nothing with a clock: the card says where his chores are", /Nothing on the clock today/.test(none)&&/Your chores are in My day/.test(none), none);
  // his saved page order: the sections and their ids are the same ones
  const R=src.slice(src.indexOf("\nfunction renderDadsDay"),src.indexOf("\nfunction ",src.indexOf("\nfunction renderDadsDay")+5));
  ok("the Schedule and My day sections are both still there for a page order he saved", /_ss\('sched','🗓 Schedule'\)/.test(R)&&/_ss\('myday','🏡 My day'\)/.test(R));
  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });

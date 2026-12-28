/* Node tests — 🏁 HOMEREADY: a new family's last set-up page, Sign out, Forgot password, and lists that wait until they have something on
 * them (home edition only, 2026-12-27). Fake page, storage and database.   run:  node test_home_ready.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x)+")":"")); } };
const src=fs.readFileSync(process.env.HA_SRC||path.join(__dirname,"index.html"),"utf8");
const cut=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); return i<0||j<0?"":src.slice(i,j+b.length); };
const BLOCK=cut("// HOMEREADY_START","// HOMEREADY_END"), fn=n=>{ const m=src.match(new RegExp("^function "+n+"\\(.*\\}$","m")); return m?m[0]:""; };
const PW=["pwIso","pwDate","pwMonday","pwAddDays"].map(fn).join("\n");
function world(o){
  o=o||{}; const G={draws:0,updates:[],mails:[],outs:0,reloads:0,pw:0,sched:[],els:o.els||{},timers:[]}, s=Object.assign({},o.store||{});
  const LS={getItem:k=>k in s?s[k]:null,setItem:(k,v)=>{ s[k]=String(v); },removeItem:k=>{ delete s[k]; },key:i=>Object.keys(s)[i],get length(){ return Object.keys(s).length; }};
  const fid=(o.fam||{}).familyId||"smith", c={
    window:{HA_FAMILY:Object.assign({edition:"home",familyId:"smith"},o.fam||{})},localStorage:LS,HA_LS:{getItem:k=>LS.getItem(fid+":"+k),setItem:(k,v)=>LS.setItem(fid+":"+k,v),removeItem:k=>LS.removeItem(fid+":"+k)},
    sessionStorage:{setItem(){}},location:{host:"school.example",pathname:"/our/index.html",reload(){ G.reloads++; }},navigator:{},console,Date:o.date||Date,
    document:{getElementById:id=>G.els[id]||null},setTimeout(f,ms){ G.timers.push(f); return 1; },
    firebase:{auth:()=>({signOut(){ G.outs++; return o.outFail?Promise.reject(new Error("x")):Promise.resolve(); },sendPasswordResetEmail(e){ G.mails.push(e); return o.mailErr?Promise.reject({code:o.mailErr}):Promise.resolve(); }})},
    homeSiteOn:()=>!!(c.window.HA_FAMILY.edition==="home"),homeSiteForget(){ delete s.ha_home_family; return true; },
    _todayStr:()=>o.today||"2026-12-30",PW_DAYS:["mon","tue","wed","thu","fri","sat"],PW_DEF:["mon","tue","wed","thu","fri"],PW_DAY_NAME:{mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat"},pwStartPick:null,pwDaysPick:null,
    pwShow:()=>o.noWeek!==false&&!G.pw,pwHasDaily:()=>o.daily!==false,pwGo(){ G.pw++; G.start=c.pwStart(); return true; },pwStart:()=>c.pwMonday(c.pwStartPick||c._todayStr()),pwDays:()=>(c.pwDaysPick||c.PW_DEF).slice(),
    esc:x=>String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;"),cap:x=>x[0].toUpperCase()+x.slice(1),svyH:(t,u)=>"<h>"+t+"</h><s>"+u+"</s>",svyLabel:t=>"<l>"+t+"</l>",svyDraw(){ G.draws++; },renderAll(){ G.draws++; },
    svyGapLink:(k,l)=>'<a onclick="'+k+'">'+l+"</a>",svySavedLines:()=>["<b>Ada:</b> saved."],svyKids:()=>["ada","ben"],svyKidSaved:k=>({subjects:(o.own||{})[k]||{}}),SVM_ROWS:[["math","🔢","Math"],["reading","📖","Reading"]],
    svbFind:()=>[],svbLive:()=>true,svyLibReady:()=>true,nflNoWeek:()=>false,weekData:{week:"week1",tasks:[{}]},WK:"week1",currData:{plainWeeks:{days:["mon","wed"]}},nbowHas:k=>o.nb!==false,haNbPdf(k){ G.sched.push([k,c.nbWeekOverride]); return Promise.resolve(); },nbWeekOverride:null,
    hhTakeoverOn:()=>!!o.takeover,hhLive:{routines:o.notLoaded?null:{},morningRoutine:o.notLoaded?null:{}},hdOn:()=>false,_hdHeard:false,routineCfg2:o.lists||{},rtStepsFor:(slot,k)=>((c.routineCfg2[slot]||{})[k])||[],
    db:{ref:()=>({update(u){ G.updates.push(JSON.parse(JSON.stringify(u))); return Promise.resolve(); }})},_dryRun:()=>!!o.dry,momHere:()=>o.mom!==false,_haFbLive:o.live!==false,_todayDay:"monday",day:"monday",tab:"schedule",kid:"all",SL_KIDS:["ada","ben"],
    svyPlanHtml:()=>"PLAN",svySave(){ c._svy.saved={by:{ada:{pending:false,did:[]},ben:{pending:false,did:[]}},order:["ada","ben"],queue:[]}; c.svyStartNext(c._svy.saved); return true; },svyStartNext(){},svyDoneHtml:()=>"OLD DONE",svbBack(){},svyClose(){},mpGoto(v){ G.went=v; },
    activeSlots:()=>["morning","afternoon","chores","evening"],slCellState:()=>({done:true,ts:"x"}),slDotHTML:()=>"DOT",renderSkylight(){},getSlot:()=>({done:false}),homeSignInHtml:()=>"<form></form>",
    kcListsHTML:k=>c.activeSlots().join()||"0 of 0 lists done",kcChoresHTML(){},kcPointsHTML(){},rtDayLists:k=>c.activeSlots(),tsRoutinesDay(){},_calChoresFor(){},kkListHTML(){},_cbParseDate:x=>{ const p=x.split("-"); return new Date(+p[0],+p[1]-1,+p[2],12); } };
  c._svy={kids:{ada:{grade:"3",start:true,subj:{math:"ours",reading:"ours"}},ben:{grade:o.benGrade||"PreK",start:true,subj:{math:"ours",reading:"ours"}}}};
  if(o.svy) o.svy(c); vm.createContext(c); vm.runInContext(PW+"\n"+BLOCK,c);
  return {G,s,c,run:x=>vm.runInContext(x,c),tick:async()=>{ for(let r=0;r<6;r++){ const t=G.timers.splice(0); t.forEach(f=>f()); for(let i=0;i<10;i++) await Promise.resolve(); } }};
}
(async()=>{
  ok("the block is there once, after HOMELOOK", src.split("// HOMEREADY_START").length===2&&src.indexOf("// HOMEREADY_START")>src.indexOf("// HOMELOOK_END"));
  ok("no Howe child, address or project in it", !/lincoln|ellis|lucy|julian|github\.io|howeacademy/i.test(BLOCK));
  ok("the Settings line asks with typeof", /if\(typeof homeOutCardHTML==='function'\) pinHtml\+=homeOutCardHTML\(\);/.test(src));
  { const o=require("./test_fixtures/home_first_out.js").out(src); ok("taken out, nothing of it is left", !/HOMEREADY|homeOutCard|hrWeekend|homeForgot/.test(o)); }
  for(const f of [{edition:"",familyId:"howe"},{edition:"",familyId:"dewalt"},{edition:"envirothon",familyId:"howe"}]){ const w=world({fam:f,store:{"x":"1"}});
    ok((f.edition||f.familyId)+": nothing is wrapped or shown", w.c.svyPlanHtml()==="PLAN"&&w.c.svyDoneHtml()==="OLD DONE"&&w.c.homeSignInHtml()==="<form></form>"&&w.c.activeSlots().length===4&&w.run("homeOutCardHTML()")===""&&!w.run('hrWeekend("2026-12-27")')); }
  // the first week
  for(const [d,m] of [["2026-12-27","2026-12-28"],["2026-12-28","2026-12-28"],["2026-12-29","2027-01-04"],["2027-01-02","2027-01-04"]]) ok("set up on "+d+" offers "+m, world({today:d}).run("hrFirstMonday()")===m);
  { const w=world(); const h=w.c.svyPlanHtml(); ok("the plan screen asks the first week and the days", /first school week/.test(h)&&/Mon, Jan 4/.test(h)&&/Mon, Jan 11/.test(h)&&(h.match(/hrDay/g)||[]).length===6);
    w.run('hrStart("2027-01-13")'); ok("another date moves to its Monday", w.c.pwStartPick==="2027-01-11"); ["mon","tue","wed","thu","fri"].forEach(d=>w.run('hrDay("'+d+'")')); ok("the last school day can't be taken off", w.c.pwDaysPick.join()==="fri"); }
  ok("a family that already has weeks is not asked", world({noWeek:false}).c.svyPlanHtml()==="PLAN");
  ok("a family with only its own books is not asked", world({nb:false,svy:c=>Object.values(c._svy.kids).forEach(k=>{ k.subj={math:"own",reading:"own"}; })}).c.svyPlanHtml()==="PLAN");
  // Save starts the weeks once
  { const w=world(); w.c.svyPlanHtml(); w.c.svySave(); ok("right after Save it says it is getting ready", /Getting your school set up/.test(w.c.svyDoneHtml())); await w.tick(); const h=w.c.svyDoneHtml();
    ok("Save starts the weeks, once, from the week she picked", w.G.pw===1&&w.G.start==="2027-01-04"); ok("…and says when school starts", /School starts Monday, January 4\./.test(h)); ok("…with a print button for each child", (h.match(/Print (Ada|Ben)’s notebook/g)||[]).length===2&&!/disabled/.test(h));
    ok("the address for the kids' devices is this site's own", /school\.example\/our</.test(h));
    w.run("hrPrint(0)"); ok("a week that starts later prints with its own dates", w.G.sched[0][0]==="ada"&&w.G.sched[0][1].wk==="week1"&&w.G.sched[0][1].dates.monday==="January 4"&&w.G.sched[0][1].dates.wednesday==="January 6"&&!w.G.sched[0][1].dates.tuesday); await w.tick(); ok("…and the target week is put back", w.c.nbWeekOverride===null);
    w.c._svy.saved=null; w.c.pwShow=()=>false; w.c.svySave(); ok("opened again later: the screen it always had", w.c.svyDoneHtml()==="OLD DONE"); await w.tick(); ok("…and no weeks are started again", w.G.pw===1); }
  { const w=world({daily:false,nb:false,own:{ada:{math:"own"}},svy:c=>Object.values(c._svy.kids).forEach(k=>{ k.subj={math:"own",reading:"own"}; })}); w.c.svySave(); await w.tick(); const h=w.c.svyDoneHtml(); ok("own books only: no weeks by themselves, the book comes first, nothing to print", w.G.pw===0&&/Add your first book/.test(h)&&/Add a book for Ada/.test(h)&&!/Add a book for Ben/.test(h)&&!/Print/.test(h.replace("tap Share, then Print",""))); }
  { const w=world(); w.c.svySave(); await w.tick(); w.run('HR_MORE.push(function(){ return hrCard("Later",""); }); HR_MORE.push(function(){ throw 1; })'); ok("another block can add a part, and a broken one doesn't stop the page", />Later</.test(w.c.svyDoneHtml())&&/kids’ devices/.test(w.c.svyDoneHtml())); }
  // starter lists
  { const w=world({lists:{morning:{ada:[{label:"Hers"}]}}}); w.c.svySave(); await w.tick(); w.run("hrLists()"); const u=w.G.updates[0]||{};
    ok("starter lists: one update, only empty lists", w.G.updates.length===1&&!("config/routines/morning/ada" in u)&&"config/routines/morning/ben" in u&&Object.keys(u).every(k=>/^config\/routines\/(morning|afternoon|chores|evening)\/(ada|ben)$/.test(k)),Object.keys(u));
    ok("…a little one gets no chores", !("config/routines/chores/ben" in u)&&"config/routines/chores/ada" in u); ok("…no stars, every day", Object.values(u).every(a=>a.every(x=>x.pts===0&&x.cad==="daily"&&x.label&&x.emoji)));
    w.run("hrLists()"); ok("a second tap writes nothing", w.G.updates.length===1); }
  for(const [n,o] of [["dry run",{dry:true}],["Mom mode off",{mom:false}],["the household table is on",{takeover:true}],["lists not loaded",{notLoaded:true}]]){ const w=world(o); w.c._svy.saved={by:{},order:[],queue:[]}; w.run("hrLists()"); ok(n+": no list is written", w.G.updates.length===0); }
  // empty lists
  { const L={morning:{ada:[{label:"x"}]},evening:{ada:[{label:"x"}],ben:[{label:"y"}]}}; const w=world({lists:L}); ok("only lists with something on them are drawn", w.c.activeSlots().join()==="morning,evening"); ok("one child's page counts that child's lists", w.c.kcListsHTML("ben")==="evening"&&w.c.activeSlots().join()==="morning,evening");
    ok("a child without that list gets a dash, not a circle", /–/.test(w.c.slDotHTML("ben",w.c.slCellState("morning","ben")))&&w.c.slDotHTML("ada",w.c.slCellState("morning","ada"))==="DOT"); }
  ok("no lists at all: the child's page says so", world().c.kcListsHTML("ada")==="No lists yet");
  ok("no lists at all: none is drawn", world().c.activeSlots().length===0); ok("lists not loaded yet: as before", world({notLoaded:true}).c.activeSlots().length===4);
  { const a={className:"afternoon",textContent:"warn"}, w=world({els:{"sl-alert":a},lists:{morning:{ada:[{label:"x"}]}}}); w.c.renderSkylight(); ok("no evening warning about lists nobody has", a.textContent===""); const b={className:"afternoon",textContent:"warn"}, v=world({els:{"sl-alert":b},lists:{chores:{ada:[{label:"x"}]}}}); v.c.renderSkylight(); ok("…a real one stays", b.textContent==="warn"); }
  // sign out
  const ST={ha_home_family:"{}","smith:ha_app_pin":"1","smith:a":"2","smithers:a":"3","ha_family":"4"};
  { const w=world({store:ST}); ok("Sign out is offered", /Sign out on this device/.test(w.run("homeOutCardHTML()"))); w.run("hrOutGo()"); ok("one stray call does nothing", w.G.outs===0); w.run("hrOutTap()"); ok("…it asks first", /Your school stays saved/.test(w.run("homeOutCardHTML()"))&&w.G.outs===0); w.run("hrOutGo()"); await w.tick();
    ok("signed out, this family's copy gone, everyone else's kept", w.G.outs===1&&w.G.reloads===1&&Object.keys(w.s).sort().join()==="ha_family,smithers:a",Object.keys(w.s)); ok("nothing is written to the family's data", !w.G.updates.length); }
  { const w=world({store:Object.assign({"smith:ha_outbox":'{"a":1}'},ST)}); w.run("hrOutTap()"); ok("unsaved changes stop it and say so", /hasn’t saved yet/.test(w.run("homeOutCardHTML()"))&&w.G.outs===0); } { const w=world({live:false,store:ST}); w.run("hrOutTap()"); ok("so does being offline", /hasn’t saved yet/.test(w.run("homeOutCardHTML()"))); }
  { const w=world({outFail:true,store:ST}); w.run("hrOutTap()"); w.run("hrOutGo()"); await w.tick(); ok("a sign-out that fails takes nothing off", "smith:a" in w.s&&w.G.reloads===0&&/didn’t work/.test(w.run("homeOutCardHTML()"))); } ok("Mom mode off: no Sign out", world({mom:false}).run("homeOutCardHTML()")==="");
  // forgot password
  const E=v=>({"ha-auth-e":{value:v,focus(){}},"ha-auth-m":{textContent:"",style:{}}});
  ok("the sign-in card has Forgot password", /Forgot password\?/.test(world().c.homeSignInHtml()));
  { const w=world({els:E("")}); w.run("homeForgot()"); ok("no email typed: it asks for it, nothing is sent", /Type your email first/.test(w.G.els["ha-auth-m"].textContent)&&!w.G.mails.length); }
  const say={}; for(const [n,err] of [["ok",""],["none","auth/user-not-found"]]){ const w=world({els:E(" mom@example.com "),mailErr:err}); w.run("homeForgot()"); await w.tick(); say[n]=w.G.els["ha-auth-m"].textContent; ok("a link is asked for once ("+n+")", w.G.mails.join()==="mom@example.com"); w.run("homeForgot()"); ok("…a second tap right away sends no second one", w.G.mails.length===1); }
  ok("the answer doesn't tell whether that email has a login", say.ok===say.none&&/Check your email/.test(say.ok));
  { const w=world({els:E("mom@example.com"),mailErr:"auth/network-request-failed"}); w.run("homeForgot()"); await w.tick(); ok("no connection: it says so, and can be tapped again", /Check the connection/.test(w.G.els["ha-auth-m"].textContent)); w.run("homeForgot()"); ok("…really again", w.G.mails.length===2); }
  { const w=world(); ok("a weekend start is Week 1's weekend, a weekday one is not", w.run('hrWeekend("2026-12-27")')&&w.run('hrWeekend("2026-12-26")')&&!w.run('hrWeekend("2026-12-30")')); }
  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})();

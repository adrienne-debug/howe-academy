/* 🏷 DAYLABELS — labels on days and events, guessed from the calendar; what fits first (2026-12-27).   run: node test_day_labels.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("\nfunction "+name+"(")+1; if(a<1) throw new Error("missing "+name); let i=src.indexOf("{",src.indexOf(")",a)), d=0, j=i; for(;j<src.length;j++){ if(src[j]==="{")d++; else if(src[j]==="}"){ d--; if(!d) break; } } return src.slice(a,j+1); };
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const KO=["kitOutIs","kitOutLbl","kitOutTxt"].map(n=>fn(n).replace("function "+n,n+"=function")).join(";\n")+";";
const CO={c1:{name:"Tuesday Co-op",mode:"timed",start:"9:00 AM",end:"2:00 PM",dates:["2027-01-05","2027-01-12"],kids:["theo"]},c2:{name:"Field trip club",mode:"fullDay",dates:["2027-01-20"],kids:["june"]}};
const EV={a:{title:"Soccer",date:"2027-01-06",time:"4:30 PM",mins:120,travel:15,who:"family"},b:{title:"Recital",date:"2027-01-07",time:"6:00 PM",who:"family"},c:{title:"Birthday dinner",date:"2027-01-08",time:"5:00 PM",mins:120,who:"family"},
  d:{title:"Dad's race",date:"2027-01-09",time:"7:00 AM",mins:420,who:"dad"},e:{title:"Zoo",date:"2027-01-10",who:"family"},f:{title:"Tournament",date:"2027-01-11",time:"8:00 AM",mins:720,travel:60,who:"hazel",meal:{l:"no"}},g:{title:"Book sale",date:"2027-01-12",time:"4:15 PM",mins:120,who:"family"}};
const M={roast:{name:"Pot Roast",steps:"Slow cooker, low 8 hours."},taco:{name:"Tacos",steps:"Brown the beef 10 minutes."},wrap:{name:"Turkey Wraps",steps:""},eggs:{name:"Pancakes",steps:""}};
function world(o){
  o=o||{}; const W={writes:[],els:{},draws:0};
  const ref=p=>({set:v=>W.writes.push(["set",p,JSON.parse(J(v))]),update:v=>W.writes.push(["update",p,JSON.parse(J(v))]),remove:()=>W.writes.push(["remove",p]),on(){}});
  const ctx={console,JSON,Object,Array,String,Math,Date,parseFloat,setTimeout:f=>f(),document:{getElementById:id=>W.els[id]||null},HA_LS:{setItem(){},getItem(){return null;}},db:{ref},_dryRun:()=>!!o.dry,esc:s=>String(s==null?"":s).replace(/</g,"&lt;").replace(/"/g,"&quot;"),momHere:()=>o.mom!==false,_kioskD:()=>false,dadAwardOk:()=>false,kitMealsLSSave(){},_kitRefresh:()=>{ W.draws++; },mwToast(){},calEvKey:()=>"new||0",grSyncWatch:()=>{ W.sync=(W.sync||0)+1; },cap:s=>s};
  vm.createContext(ctx); W.run=e=>vm.runInContext(e,ctx);
  W.run("var kitMeals="+J(M)+", kitPlan="+J(o.plan||{})+", calendarData={events:"+J(EV)+"}; const CO="+J(CO)+"; function coopsMap(){ return Object.fromEntries(Object.keys(CO).map(k=>[k,Object.assign({id:k},CO[k])])); } function coopsOnDate(d){ return Object.values(coopsMap()).filter(c=>c.dates.includes(d)); }"
    +["kitEatGate","calEvents","calEventsOn","_calCoopsFor","kitOutStrip","evMin","evTravel","fromMin"].map(fn).join("\n")+cut("// KITPACE_START","// DAYLABELS_END"));
  W.g=e=>JSON.parse(W.run("JSON.stringify("+e+")")); W.day=(iso,who)=>W.g("dayLabelSlots('"+iso+"'"+(who?",'"+who+"'":"")+").map(x=>x.slot+':'+x.k)").join(" "); return W;
}
const W=world();
ok("block once", src.split("// DAYLABELS_START").length===2);
ok("home from co-op at 2: a crock pot dinner and a packed lunch, and it says why", W.day("2027-01-05")==="d:out l:pack"&&W.g("dayLabel('2027-01-05','d')").why==="Tuesday Co-op until 2:00 PM", W.day("2027-01-05"));
ok("out over supper: on the road, travel counted", W.day("2027-01-06")==="d:road");
ok("a 6 o'clock start: a quick dinner", W.day("2027-01-07")==="d:quick"&&W.g("dayLabel('2027-01-07','d')").why==="Recital at 6:00 PM", W.g("dayLabel('2027-01-07','d')").why);
ok("a birthday dinner is the dinner: no meal needed; Dad's own event and one with no time guess nothing", W.day("2027-01-08")==="d:off"&&W.day("2027-01-09")===""&&W.day("2027-01-10")==="");
ok("an all-day tournament: breakfast and dinner on the road; “no” saved on its lunch is kept", W.day("2027-01-11")==="d:road b:road", W.day("2027-01-11"));
ok("two outings on one day: the one that asks the most", W.day("2027-01-12")==="d:road l:pack", W.day("2027-01-12"));
ok("an all-day co-op counts as one, and says so", W.day("2027-01-20")==="d:out l:pack"&&/all day/.test(W.g("dayLabel('2027-01-20','d')").why));
ok("a kid sees only what they are in", W.day("2027-01-20","hazel")===""&&W.day("2027-01-20","june")==="d:out l:pack");
ok("a guess is never saved, and is dotted", W.writes.length===0&&/dashed/.test(W.run("dayLabelLineHTML('2027-01-05')")));
ok("an eating-out night needs no dinner label", world({plan:{"2027-01-06":{mid:"taco",d:{out:true}}}}).day("2027-01-06")==="");
W.run("dayLabelSet('2027-01-05','d','quick')"); ok("one tap on the day: one targeted write, solid, and it wins", J(W.writes)===J([["set","kitchen/kind/day/2027-01-05/d","quick"]])&&W.day("2027-01-05")==="d:quick l:pack"&&/solid #fdba74/.test(W.run("dayLabelLineHTML('2027-01-05')")));
W.run("dayLabelSet('2027-01-05','d','quick')"); ok("the same chip again goes back to the guess", J(W.writes[1])===J(["remove","kitchen/kind/day/2027-01-05/d"])&&W.day("2027-01-05")==="d:out l:pack");
W.run("dayLabelSet('2027-01-05','d','no')"); ok("“No label” is kept as her pick", J(W.writes[2])===J(["set","kitchen/kind/day/2027-01-05/d","no"])&&W.day("2027-01-05")==="l:pack");
W.run("dayLabelSet('2027-01-05','d','ahead')"); ok("after a pick on a co-op day it offers every one of that co-op's days", /Every Tuesday Co-op day/.test(W.run("dayLabelEditHTML('2027-01-05')")));
W.run("dayLabelCoop('2027-01-05','d')"); ok("…on the co-op, off the day: a targeted write each", J(W.writes.slice(4))===J([["set","kitchen/kind/coop/c1/d","ahead"],["remove","kitchen/kind/day/2027-01-05/d"]])&&W.day("2027-01-05")==="d:ahead l:pack");
{ const h=W.run("dayLabelEditHTML('2027-01-04')"); ok("a plain day shows dinner only, the other three folded", (h.match(/data-dl="d:/g)||[]).length===7&&!/data-dl="l:/.test(h)&&/＋ Lunch, breakfast, snack/.test(h)); W.run("dayLabelMore='2027-01-04'"); const g=W.run("dayLabelEditHTML('2027-01-04')"); ok("one tap opens breakfast, lunch and snack", ["l","b","s"].every(s=>g.includes('data-dl="'+s+':pack"'))); }
W.run("dayLabelSet('2027-01-04','x','quick');dayLabelSet('junk','d','quick');dayLabelSet('2027-01-04','d','zzz')"); ok("junk is refused", W.writes.length===6);
{ const K=world({mom:false}); K.run("dayLabelSet('2027-01-05','d','quick')"); ok("a kid's screen changes nothing and has no chips", K.writes.length===0&&K.run("dayLabelEditHTML('2027-01-05')")===""&&!/button/.test(K.run("dayLabelSheetHTML('2027-01-05')")));
  const R=world({dry:true}); R.run("dayLabelSet('2027-01-05','d','quick');dayLabelCoop('2027-01-05','d')"); ok("?dryrun=1 writes nothing", R.writes.length===0); }
// no meal needed
{ const N=world({plan:{"2027-01-06":{mid:"taco",l:{mid:"wrap"}},"2027-01-08":{mid:"roast"}}}); N.run(["kitOutIs","kitOutLbl","kitOutTxt"].map(n=>"var "+n+"=0;").join("")+KO);
  ok("a party that may be hers to feed is not guessed", N.g("[dayLabelGuess({a:1000,b:1140,title:'Pool party'},'d'),dayLabelGuess({a:1000,b:1140,title:'Church potluck'},'d'),dayLabelGuess({a:600,b:700,title:'Church potluck'},'d')]").join()===",off,");
  ok("a lunch that runs to 4:30 is the lunch, and still a crock pot night", N.g("['l','d'].map(x=>dayLabelGuess({a:690,b:990,title:'Family wedding lunch'},x))").join()==="off,out");
  const g=N.g("kitOutStrip('2027-01-08',kitPlan['2027-01-08'])"); ok("a guess takes nothing off the plan or the list", g.mid==="roast"&&!N.run("kitOutIs('2027-01-08','d')"));
  N.run("dayLabelSet('2027-01-06','l','off')"); ok("said on one meal: one targeted write, the Shopping List hears it, the other meals stand", J(N.writes)===J([["update","kitchen/plan",{"2027-01-06/l/out":true,"2027-01-06/l/none":true}]])&&N.sync===1&&N.run("kitOutIs('2027-01-06','l')")===true&&!N.run("kitOutIs('2027-01-06','d')")&&J(N.g("kitOutStrip('2027-01-06',kitPlan['2027-01-06'])"))===J({mid:"taco"})&&N.g("kitPlan['2027-01-06'].l.mid")==="wrap");
  ok("…and says so in place of “eating out”", /✋ No lunch needed/.test(N.run("kitOutLbl('2027-01-06','l')"))&&N.run("kitOutTxt('2027-01-06','l')")===" · not needed"&&N.run("kitOutLbl('2027-01-06','d')")==="");
  N.run("dayLabelSet('2027-01-06','l','off')"); ok("tapped again: back, and the list hears that too", N.sync===2&&!N.run("kitOutIs('2027-01-06','l')")&&J(N.g("kitPlan['2027-01-06'].l"))===J({mid:"wrap"}));
  N.run("kitPlan['2027-01-14']={txt:'No dinner needed',d:{out:true,none:true}}"); ok("a mark the dinner planner made is the same mark: it shows, and another pick takes it off, words and all", N.day("2027-01-14")==="d:off"&&(N.run("dayLabelSet('2027-01-14','d','quick')"),N.day("2027-01-14")==="d:quick")&&N.run("kitPlan['2027-01-14']")===undefined&&J(N.writes.slice(-2))===J([["set","kitchen/kind/day/2027-01-14/d","quick"],["update","kitchen/plan",{"2027-01-14/d/out":null,"2027-01-14/d/none":null,"2027-01-14/txt":null}]]), N.writes.slice(-2));
  N.run("calendarData.events.b.meal={d:'off'}"); ok("from an event it counts the same; her pick on the day still wins", N.run("kitOutIs('2027-01-07','d')")===true&&(N.run("dayLabelSet('2027-01-07','d','quick')"),!N.run("kitOutIs('2027-01-07','d')")));
  N.run("dayLabelSet('2027-01-05','d','off');dayLabelCoop('2027-01-05','d')"); ok("a co-op that feeds them, every time", N.run("kitOutIs('2027-01-12','d')")===true&&!N.run("kitOutIs('2027-01-20','d')"));
  ok("no recipe carries it, and no picker sorts by it", !N.g("KIT_PACE_DAY.map(d=>d[0])").includes("off")&&N.run("dayLabelHeadHTML('2027-01-05','d',false)")===""&&/n\.no=dayLabelSay\("off","d"\)/.test(src)); }
// the event form
{ const E=world(), v=(id,x)=>{ E.els[id]={value:x}; }; v("cal-ev-title","Swim"); v("cal-ev-time","4:00 PM"); v("cal-ev-end","7:00 PM"); v("cal-ev-travel",""); v("cal-ev-who","family");
  const lit=()=>(E.els["cal-ev-meal"].innerHTML.match(/data-dl="[^"]*"[^>]*aria-pressed="true"/g)||[]).map(x=>/data-dl="([^"]*)"/.exec(x)[1]).join(" ");
  E.run("dayLabelEvRow(null)"); E.els["cal-ev-form"]={}; E.els["cal-ev-meal"]={innerHTML:""}; E.run("dayLabelEvRe()"); ok("the form lights the label from the times", lit()==="d:road", lit());
  E.run("var en={title:'Swim'}; dayLabelEvEntry(en,null)"); ok("left alone: nothing extra is saved with the event", !("meal" in E.g("en")));
  E.run("dayLabelEvTap('d','pack'); en={}; dayLabelEvEntry(en,null)"); ok("a tap is saved inside the event", J(E.g("en"))===J({meal:{d:"pack"}})&&lit()==="d:pack");
  E.run("dayLabelEvRow(null)"); ok("a redraw keeps the tap", E.run("dayLabelEv.meal.d")==="pack"); delete E.els["cal-ev-form"]; E.run("dayLabelEvRow(null)"); ok("a new form starts clean; an old event opens with its own", !E.run("dayLabelEv.meal.d")&&(E.run("dayLabelEvRow({meal:{d:'quick'}})"),E.run("dayLabelEv.meal.d")==="quick"));
  const K=world({mom:false}); K.run("var en={}; dayLabelEvEntry(en,{meal:{d:'quick'}})"); ok("saved from a screen without the row, the event keeps its label", K.run("en.meal.d")==="quick"&&K.run("dayLabelEvRow(null)")===""); }
// what fits first
ok("a crock pot day puts crock pot meals first, the rest after, none hidden", J(W.g("(dayLabelSet('2027-01-20','d','out'),dayLabelSort(['taco','wrap','roast'],'2027-01-20','d'))"))===J(["roast","taco","wrap"]));
ok("nothing fits, or no label: the list is as it was", W.run("(function(){ const a=['taco','eggs']; return dayLabelSort(a,'2027-01-20','d')===a&&dayLabelSort(a,'2027-01-04','d')===a&&dayLabelSort(a,'2027-01-20','b_veg')===a; })()")&&/No recipe has this label yet/.test(W.run("dayLabelHeadHTML('2027-01-20','d',false)")));
ok("near misses count for half", W.run("dayLabelFit({name:'Egg bake',steps:'Assemble the night before.\\nBake 1 hour.'},'out')")===1&&W.run("dayLabelFit(kitMeals.roast,'out')")===2&&W.run("dayLabelFit(kitMeals.taco,'out')")===0);
{ const C=world({plan:{"2027-01-04":{mid:"roast"}}}); ok("a kid's day says it in words", /Packed lunch/.test(W.run("dayLabelKidHTML('2027-01-05','theo')"))&&/Dinner is in the crock pot/.test(C.run("dayLabelKidHTML('2027-01-04','theo')"))&&C.run("dayLabelKidHTML('2027-01-03','theo')")===""); }
ok("shown on the week list, the day sheet, tonight's card, and Dad's page", /dayLabelLineHTML\(iso\)/.test(fn("renderKitchen"))&&/dayLabelEditHTML\(iso\)/.test(fn("renderKitchen"))&&/dayLabelSheetHTML\(iso\)/.test(fn("calDaySheetHTML"))&&/dayLabelKidHTML/.test(fn("calDaySheetHTML"))&&/dayLabelLineHTML/.test(fn("mdCardDinner"))&&/dayLabelLineHTML/.test(fn("panDadWeekHTML"))&&/dayLabelSlots\(iso\)\.forEach/.test(src));
ok("asked on the event form, saved with the event, heard live", /dayLabelEvRow\(ex\)/.test(fn("calRenderEventForm"))&&/dayLabelEvEntry\(entry,_evWas\)/.test(fn("calSaveEvent"))&&/dayLabelsListen\(\)/.test(src)&&/dayLabelFit\(m,dl\.k\)/.test(fn("kitFillIdeas"))&&/dayLabelSort\(mids,P\.iso,P\.slot\)/.test(fn("kitRotPickHTML")));
{ const F=require("./test_fixtures/day_labels_out.js"), dir=path.join(__dirname,"test_fixtures"), newer=fs.readdirSync(dir).filter(f=>/_out\.js$/.test(f)).map(f=>require(path.join(dir,f))).filter(m=>m.controlChain&&m.controlChain>F.controlChain).sort((a,b)=>a.controlChain<b.controlChain?1:-1), o=F.out(newer.reduce((s,m)=>m.out(s),src)); ok("takes out clean", o.indexOf("DAYLABELS")<0&&F.out(o)===o&&o.indexOf("// MEALLABELS_START")>0); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

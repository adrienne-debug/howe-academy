/* A pretend kitchen around mealplan.js with the app's REAL kitchen code (cut out of index.html) and a made-up family. Used by test_meal_planner.js.
   Nothing here reaches a database: every write is only recorded in .writes. */
const fs=require("fs"),path=require("path"),vm=require("vm");
const DIR=path.join(__dirname,".."), SRC=fs.readFileSync(path.join(DIR,"index.html"),"utf8"), MP=fs.readFileSync(path.join(DIR,"mealplan.js"),"utf8");
const fn=name=>{ const a=SRC.indexOf("\nfunction "+name+"(")+1; if(!a) throw new Error("missing "+name); let i=SRC.indexOf("{",a),d=0,j=i; const nl=SRC.indexOf("\n",a), one=SRC.slice(a,nl); try{ new Function(one); return one; }catch(e){} const k=SRC.indexOf("\n}",a); return SRC.slice(a,k+2); };
const blk=(a,b)=>{ const i=SRC.indexOf("// "+a), j=SRC.indexOf("// "+b); if(i<0||j<i) throw new Error("no "+a); return SRC.slice(i,j); };
const FN=["gwParseDate","kitIsoPlus","kitSlug","kitEatGate","kitOutIs","kitOutStrip","grIngParse","kitQtyParse","kitFlagFmt","evMin","evTravel","fromMin","_calCoopsFor"].map(fn).join("\n");
const line=t=>{ const a=SRC.indexOf("\n"+t)+1; if(!a) throw new Error("missing "+t); return SRC.slice(a,SRC.indexOf("\n",a))+"\n"; };
const B=["const GR_ING_UNITS=","const GR_ING_DROP=","const KIT_DEL_DIN=","function kitDelDinUp("].map(line).join("")+fn("kitDelDinOff")+"\n"+blk("KITNOPE_START","KITNOPE_END")+blk("NOMEAL_START","NOMEAL_END")+blk("KITFILL_START","KITFILL_END")+blk("KITAVOID_START","KITAVOID_END")+blk("MEALPLANNER_START","MEALPLANNER_END")+blk("KITPACE_START","KITPACE_END")+blk("MEALLABELS_START","DAYLABELS_END");
module.exports=function(o){
  o=o||{}; const W={writes:[],toasts:[],asks:[]}, LS={};
  const c={console,JSON,Object,Array,String,Number,Math,Date,RegExp,parseInt,isNaN,Set,Promise,setTimeout,Error,location:{hostname:"x"},GR_BTN:vm.runInNewContext(line("const GR_BTN=").replace("const GR_BTN=","")),
    HA_LS:{setItem(k,v){LS[k]=v;},getItem(k){return k in LS?LS[k]:null;},removeItem(k){delete LS[k];}},HA_FAMILY:o.family||{familyId:"howe"},
    ROSTER:o.roster||["sam","rue","pip"],kitMeals:o.meals||{},kitPlan:o.plan||{},kitSettings:o.settings||{},kitPantry:{},kitStaples:{},_today:o.today||"2027-01-04",
    esc:s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),
    momHere:()=>o.mom!==false,_kioskD:()=>false,dadAwardOk:()=>false,_dryRun:()=>!!o.dry,mwToast:m=>W.toasts.push(m),_kitRefresh(){W.refresh=(W.refresh||0)+1;},grPop(h){W.pop=h;},grPopClose(){W.pop="";},kitOpenRecipe(m){W.opened=m;},ROSTER_DEF:(o.roster||["sam","rue","pip"]).map(x=>({id:x,name:x[0].toUpperCase()+x.slice(1)})),grFromWeek(){W.shop=1;},
    kitFlagPlanLS(){},coopsOnDate:d=>(o.coops||{})[d]||[],coopsMap:()=>({}),calEvents:()=>{ const E={}; Object.keys(o.events||{}).forEach(d=>o.events[d].forEach((e,i)=>{ E[d+i]=Object.assign({id:d+i,date:d},e); })); return E; },SHOP_LIST_NAME:"Shopping List",cap:x=>x,grSyncWatch(){},kitFlagDb:()=>c.db,kitRotComingAt:()=>null,kitRotAll:()=>({}),kitMealFlagged:()=>false,kitMealsLSSave(){},kitDinnerWord:()=>o.word||"Dinner",toastUndo(m,f){W.toasts.push(m); W.undo=f;},
    calEventsOn:d=>(o.events||{})[d]||[],tripDay:d=>(o.away||[]).includes(d)?{mode:"away"}:null,kitCapKey:()=>o.key||"",
    kitCapAsk:async(content,tools,opt)=>{ W.asks.push({text:content[0].text,opt}); const r=o.claude; if(typeof r!=="function") throw new Error("no"); const x=await r(content[0].text,W.asks.length); return typeof x==="string"?{text:x,stop:"end_turn"}:x; }};
  if(o.doc) c.document={getElementById:id=>(W.els&&W.els[id])||null};
  c.window=c; c.db={ref:p=>({set:v=>W.writes.push(["set",p,JSON.parse(JSON.stringify(v===undefined?null:v))]),update:v=>W.writes.push(["update",p,JSON.parse(JSON.stringify(v))]),remove:()=>W.writes.push(["remove",p])})};
  vm.createContext(c); vm.runInContext("function _todayStr(){return _today;}\n"+FN+"\nvar kitPickIso=null;"+B+"\n"+MP,c);
  Object.defineProperty(c,"dayLabels",{get:()=>vm.runInContext("dayLabels",c)}); if(o.labels) c.dayLabels.day=JSON.parse(JSON.stringify(o.labels));
  W.run=x=>vm.runInContext(x,c); W.c=c; W.T=c.mplTest; W.LS=LS; return W;
};
module.exports.SRC=SRC;

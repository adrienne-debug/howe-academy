/* 🍽 KITCLEARDAY — taking a dinner off never takes the day's breakfast, lunch and snack with it (meals walk 2026-12-27).
 *   · the Menu page week list's ✕ Clear, a blanked "✎ Type it" and removing a recipe each write the dinner's own keys only
 *   · a rotation day that is cleared keeps its stamp (not refilled); a removed recipe's day loses the dinner's stamp only
 *   · nothing is written with ?dryrun=1 or from a kid's screen
 *   run: node test_kit_clear_day.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,400)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("function "+name+"("); if(a<0) throw new Error("missing "+name); let i=src.indexOf("{",a), d=0, j=i; for(;j<src.length;j++){ if(src[j]==="{")d++; else if(src[j]==="}"){ d--; if(!d) break; } } return src.slice(a,j+1); };
const BLOCK=src.slice(src.indexOf("// KITCLEARDAY_START"),src.indexOf("// KITCLEARDAY_END"));
const MON="2026-12-28", TUE="2026-12-29", WED="2026-12-30";
function world(o){
  o=o||{}; const W={writes:[],mom:!("mom" in o)||o.mom,dry:!!o.dry,prompt:null,watch:0};
  const ref=p=>({set:v=>W.writes.push(["set",p,v]),update:v=>W.writes.push(["update",p,JSON.parse(J(v))]),remove:()=>W.writes.push(["remove",p])});
  const ctx={console,JSON,Object,Date,db:{ref},HA_LS:{setItem(){}},momHere:()=>W.mom,_kioskD:()=>false,dadAwardOk:()=>false,_dryRun:()=>W.dry,kitPinGate:f=>f(),
    confirm:()=>true,prompt:()=>W.prompt,document:{getElementById:()=>null},renderMomsPlan(){},renderAll(){},kitMealsLSSave(){},grSyncWatch:()=>{ W.watch++; }};
  vm.createContext(ctx); W.run=e=>vm.runInContext(e,ctx);
  W.run("var kitMeals={m1:{name:'Tacos'},m2:{name:'Chili'}}, kitPlan="+J(o.plan)+", kitPickIso='"+MON+"', kitRotPick=null, kitView=null;"
    +["kitEatGate","_kitRefresh","kitRotApplyUp","kitAssign","kitPlanFor","kitSidesTxt","kitPlanText","grSyncDb","grSyncDinClear","kitDelMeal","_kitDelMealGo","kitRotClearKeep"].map(fn).join("\n")
    +"\nfunction kitSidesFields(){ return {}; }\n"+BLOCK);
  W.plan=()=>JSON.parse(W.run("JSON.stringify(kitPlan)"));
  return W;
}
const REST={b:{txt:"Oatmeal"},l:{txt:"PB&J, late show"},s:{txt:"Popcorn"}};
const day=()=>Object.assign({mid:"m1",sideList:[{txt:"rice"}],sides:"rice"},REST);
const DIN={mid:null,txt:null,sides:null,sideList:null};

ok("block present once; the week list's ✕ Clear calls it, and nothing on the page clears a whole day any more", src.split("// KITCLEARDAY_START").length===2&&/onclick="kitWkClear\(\\''\+iso\+'\\'\)"/.test(src)&&!/onclick="kitAssign\(\\''\+iso\+'\\',null\)"/.test(src));
{ const W=world({plan:{[MON]:day(),[TUE]:{mid:"m2"}}});
  W.run("kitWkClear('"+MON+"')");
  ok("✕ Clear: the dinner and its sides go; breakfast, lunch and snack stay", J(W.plan()[MON])===J(REST), W.plan());
  ok("one targeted update of the dinner's own keys", J(W.writes)===J([["update","kitchen/plan/"+MON,DIN]]), W.writes);
  ok("the open row closes and the grocery list is told", W.run("kitPickIso")===null&&W.watch===1);
  W.run("kitWkClear('"+TUE+"')");
  ok("a day with only a dinner is gone from the screen's copy", !(TUE in W.plan()));
}
{ const W=world({plan:{[MON]:Object.assign(day(),{fromRot:{d:{id:"fall",wk:0,dow:0}}})}});
  W.run("kitWkClear('"+MON+"')");
  ok("a rotation day keeps its stamp, so the rotation doesn't fill it again", J(W.plan()[MON].fromRot)===J({d:{id:"fall",wk:0,dow:0}}));
}
{ const W=world({plan:{[MON]:Object.assign({txt:"Leftovers"},REST)}});
  W.prompt="   "; W.run("kitPlanText('"+MON+"')");
  ok("✎ Type it left blank takes the dinner only", J(W.plan()[MON])===J(REST)&&J(W.writes)===J([["update","kitchen/plan/"+MON,DIN]]), W.writes);
  W.prompt="Pizza night"; W.run("kitPlanText('"+MON+"')");
  ok("typing a dinner still saves it beside the rest", J(W.plan()[MON])===J(Object.assign({},REST,{txt:"Pizza night"})));
  W.prompt=null; W.writes.length=0; W.run("kitPlanText('"+MON+"')");
  ok("Cancel changes nothing", W.writes.length===0&&W.plan()[MON].txt==="Pizza night");
}
{ const W=world({plan:{[MON]:Object.assign(day(),{eaten:{ts:1},rate:{hazel:"love"},fromRot:{d:{id:"f"},b:{id:"f"}}}),[TUE]:{mid:"m1"},[WED]:Object.assign({},REST,{mid:"m2"})}});
  W.run("kitDelMeal('m1')");
  const p=W.plan();
  ok("removing a recipe: its days keep breakfast, lunch and snack", J(p[MON])===J(Object.assign({},REST,{fromRot:{b:{id:"f"}}})), p[MON]);
  ok("…a day with nothing else goes, and other dinners are untouched", !(TUE in p)&&p[WED].mid==="m2");
  ok("…written as updates of the dinner's keys, never a removed day", W.writes.filter(w=>/plan/.test(w[1])).every(w=>w[0]==="update"&&w[2].mid===null&&!("b" in w[2])&&!("l" in w[2])&&!("s" in w[2]))&&W.writes.some(w=>w[0]==="remove"&&w[1]==="kitchen/meals/m1"), W.writes);
  ok("…the dinner's rotation stamp is taken by its own path", W.writes[0][2]["fromRot/d"]===null);
}
{ const W=world({plan:{[MON]:day()},dry:true}); W.run("kitWkClear('"+MON+"')"); W.run("kitPlan['"+MON+"']="+J(day())+"; kitDelDinOff('"+MON+"')");
  ok("?dryrun=1 writes nothing", W.writes.length===0);
  const K=world({plan:{[MON]:day()},mom:false}); K.run("kitWkClear('"+MON+"')");
  ok("a kid's screen can't clear a dinner", K.writes.length===0&&K.plan()[MON].mid==="m1");
}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

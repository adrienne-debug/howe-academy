/* 🏷 MEALLABELS — five labels on a meal: in the editor, and all recipes on one page (2026-12-27).   run: node test_meal_labels.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("function "+name+"("); if(a<0) throw new Error("missing "+name); let i=src.indexOf("{",src.indexOf(")",a)), d=0, j=i; for(;j<src.length;j++){ if(src[j]==="{")d++; else if(src[j]==="}"){ d--; if(!d) break; } } return src.slice(a,j+1); };
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const M={roast:{name:"Pot Roast",steps:"Put it all in the crock pot.\nLOW 8 hours.",ratings:{a:"love"},uses:[{name:"Beef",qty:1}],ts:5},
  wrap:{name:"Turkey Wraps",steps:""}, soup:{name:"Tomato Soup",steps:"Simmer 40 minutes."}, bowl:{name:"Burrito Bowls",steps:"Cook the rice 20 minutes."},
  rice:{name:"Dirty rice",steps:""}, side:{name:"Pasta Salad",steps:"",tags:["side"]}, mac:{name:"Chili Mac",steps:"Simmer 20 minutes."}, dog:{name:"Corn dogs",steps:"Bake 15 minutes."}, salad:{name:"Caesar Salad",steps:"Toss."}};
function world(o){
  o=o||{}; const W={writes:[],draws:0,els:{}};
  const ref=p=>({set:v=>W.writes.push(["set",p,JSON.parse(J(v))]),update:v=>W.writes.push(["update",p,JSON.parse(J(v))]),remove:()=>W.writes.push(["remove",p])});
  const doc={getElementById:id=>W.els[id]||null,querySelectorAll:()=>[]};
  const ctx={console,JSON,Object,Array,String,Math,Date,parseFloat,document:doc,db:{ref},_dryRun:()=>!!o.dry,esc:s=>String(s==null?"":s).replace(/</g,"&lt;").replace(/"/g,"&quot;"),momHere:()=>!("mom" in o)||o.mom,_kioskD:()=>false,dadAwardOk:()=>false,kitMealsLSSave(){},_kitRefresh:()=>{ W.draws++; },kitPrepMins:s=>10,renderMomsPlan(){ W.draws++; },kitPinGate:f=>f(),mpGoto(){},alert(){}};
  vm.createContext(ctx); W.run=e=>vm.runInContext(e,ctx);
  W.run("var kitMeals="+J(M)+", kitPlan="+J(o.plan||{})+", kitLibQ='', kitLibTag='', kitEditId=null, kitEditDraft=null, kitEditPrep=[], kitView=null, kitCap=null;"+fn("kitEatGate")+cut("// KITPACE_START","// MEALLABELS_END")+cut("// KITKEEPREC_START","// KITKEEPREC_END")+["kitLibMatch","kitRotNorm","kitRotPickMatch","kitRotPickQ","_kitStash","_kitEditMealGo","kitSaveMeal"].map(fn).join("\n"));
  W.g=e=>JSON.parse(W.run("JSON.stringify("+e+")"));
  W.edit=(id,v)=>{ W.run("_kitEditMealGo("+(id?J(id):"")+")"); const d=W.g("kitEditDraft"); ["name","emoji","ing","steps","url","yield"].forEach(k=>{ W.els["kit-"+k]={value:(v&&k in v)?v[k]:d[k]}; }); W.els["kit-label-ed"]={innerHTML:""}; };
  return W;
}
const W=world(), L=id=>W.g("mealLabelsOf(kitMeals."+id+")");
ok("block once; her five labels, one list", src.split("// MEALLABELS_START").length===2&&J(W.g("KIT_PACE_DAY.map(d=>d[2])"))===J(["Crock pot","Quick","Make ahead","On the road","Packed"]));
ok("a crock pot meal", J(L("roast"))===J(["out"]));
ok("wraps go on the road and in a lunch box, even with no steps", J(L("wrap"))===J(["road","pack"]));
ok("soup packs in a thermos; it is not eaten in the car", L("soup").includes("pack")&&!L("soup").includes("road"));
ok("a burrito bowl needs a plate; chili mac isn't packed", !L("bowl").includes("road")&&!L("bowl").includes("pack")&&!L("mac").includes("pack"));
ok("corn dogs are for the road, not the lunch box", L("dog").includes("road")&&!L("dog").includes("pack"));
ok("a side is never a packed dinner; an unknown recipe says nothing", L("side").length===0&&L("rice").length===0&&J(L("salad"))===J(["pack"]));
// the editor
W.edit(null,{name:"Ham sandwiches",steps:""}); W.run("mealLabelEditRe()");
ok("a new recipe shows its labels as soon as it has a name", /data-label="pack"[^>]*aria-pressed="true"/.test(W.els["kit-label-ed"].innerHTML)&&/data-label="out"[^>]*aria-pressed="false"/.test(W.els["kit-label-ed"].innerHTML));
W.els["kit-steps"].value="Put the ham in the slow cooker on low 6 hours."; W.run("mealLabelEditRe()"); ok("…and the crock pot lights when the steps say so", /data-label="out"[^>]*aria-pressed="true"/.test(W.els["kit-label-ed"].innerHTML));
W.run("mealLabelEditTap('road')"); ok("a tap keeps what she typed and changes one label", W.g("kitEditDraft").name==="Ham sandwiches"&&/data-label="road"[^>]*aria-pressed="false"/.test(W.els["kit-label-ed"].innerHTML)&&W.writes.length===0);
W.run("kitSaveMeal()"); { const w=W.writes[0]; ok("saving a new recipe carries only her tap", W.writes.length===1&&w[0]==="set"&&J(w[2].pace)===J({road:false}), W.writes); }
W.edit(null,{name:"Plain pasta",steps:"Boil 9 minutes."}); W.run("kitSaveMeal()"); ok("no taps: the recipe is saved with no label record", !("pace" in W.writes[1][2]));
W.edit("roast"); W.run("mealLabelEditTap('ahead');kitSaveMeal()"); { const w=W.writes[2]; ok("changing one on an old recipe: one path of its own, votes kept", w[0]==="update"&&w[2]["pace/ahead"]===true&&!("pace" in w[2])&&W.g("kitMeals.roast.ratings.a")==="love"&&W.g("kitMeals.roast.pace.ahead")===true, w); }
W.edit("roast"); W.run("kitSaveMeal()"); ok("saving it again writes no label", !Object.keys(W.writes[3][2]).some(k=>/pace/.test(k))&&W.g("kitMeals.roast.pace.ahead")===true);
W.edit("roast"); W.run("mealLabelEditTap('ahead');mealLabelEditTap('ahead');kitSaveMeal()"); ok("two taps back where it was: nothing to write", !Object.keys(W.writes[4][2]).some(k=>/pace/.test(k)));
// one page
const Q=world(); Q.run("mealLabelToggle(true)"); { const h=Q.run("mealLabelListHTML(Object.keys(kitMeals))"); ok("Label my meals: every recipe with all five, the unlabeled first", (h.match(/data-kit-mid=/g)||[]).length===9&&(h.match(/aria-pressed=/g)||[]).length===45&&h.indexOf("Dirty rice")<h.indexOf("Pot Roast")&&/No label yet · 2/.test(h), h.match(/No label yet[^<]*/)); }
Q.els["meal-label-rice"]={innerHTML:""}; const before=Q.draws; Q.run("mealLabelTap('rice','quick')"); ok("one tap: one targeted write, only that row redrawn", J(Q.writes)===J([["set","kitchen/meals/rice/pace/quick",true]])&&Q.draws===before&&/data-label="quick"[^>]*aria-pressed="true"/.test(Q.els["meal-label-rice"].innerHTML));
ok("…and it stays where it was while she works", Q.run("mealLabelListHTML(Object.keys(kitMeals))").indexOf("Dirty rice")<Q.run("mealLabelListHTML(Object.keys(kitMeals))").indexOf("Pot Roast"));
{ const K=world({mom:false}); K.run("mealLabelTap('rice','quick')"); ok("a kid's screen has no button and changes nothing", K.writes.length===0&&K.run("mealLabelBtnHTML()")===""); const R=world({dry:true}); R.run("mealLabelTap('rice','quick')"); ok("?dryrun=1 writes nothing", R.writes.length===0); }
// which meal
{ const A=world({plan:{"2026-12-20":{mid:"soup",l:{mid:"wrap"}},"2026-12-21":{b:{mid:"rice"}},"2026-12-22":{l:{parts:{main:{mid:"rice"}}}}}}), at=(n,tg)=>A.g("MEAL_AT.filter(x=>mealAtGuess("+J({name:n,tags:tg||[]})+")[x[0]]).map(x=>x[0]).join('')"), of=id=>A.run("mealAtSay(mealAt('"+id+"'))");
  const want={"Pot Roast":"d","Blueberry Pancakes":"b","Egg Bites":"b","Overnight Oats":"b","Turkey Wraps":"ld","Tomato Soup":"ld","Banana Muffins":"bs","Chocolate Chip Cookies":"s","Chicken Pot Pie":"d","Apple Pie":"s","Crab Cakes":"d","Lunch Box Bento":"l","Breakfast for Dinner":"bd","Lemon Bars":"s","Grilled Cheese":"ld","Egg Roll in a Bowl":"d","Popcorn Chicken":"d"};
  const got={}; Object.keys(want).forEach(n=>{ const g=at(n); if(g!==want[n]) got[n]=g; }); ok("the meal is read from the name: breakfasts, lunches, dinners, snacks", !Object.keys(got).length, got);
  ok("a drink is breakfast or snack; a side is no meal by itself", at("Green juice",["juice"])==="bs"&&at("Green Beans",["side"])==="");
  ok("where it has been planned counts too", of("rice")==="Breakfast, lunch"&&of("soup")==="Lunch, dinner"&&of("roast")==="Dinner", [of("rice"),of("soup")]);
  A.run("mealAtSet('roast','l')"); ok("one tap: one targeted write, and it wins", J(A.writes)===J([["set","kitchen/meals/roast/at/l",true]])&&of("roast")==="Lunch, dinner");
  A.run("mealAtSet('rice','d')"); ok("…also over where it was planned", J(A.writes[1])===J(["set","kitchen/meals/rice/at/d",true])&&/dinner/i.test(of("rice")), of("rice"));
  A.edit(null,{name:"Pancakes",steps:""}); A.run("mealLabelEditRe()"); ok("a new recipe asks which meal, already lit", /data-at="b"[^>]*aria-pressed="true"/.test(A.els["kit-label-ed"].innerHTML)&&/data-at="d"[^>]*aria-pressed="false"/.test(A.els["kit-label-ed"].innerHTML));
  A.run("mealAtEditTap('d');kitSaveMeal()"); ok("…and saves only what she tapped", J(A.writes[2][2].at)===J({d:true}));
  A.edit("roast"); A.run("mealAtEditTap('l');kitSaveMeal()"); ok("on an old recipe: a path of its own", A.writes[3][2]["at/l"]===false&&!("at" in A.writes[3][2])&&A.g("kitMeals.roast.at.l")===false, A.writes[3]);
  const K=world({mom:false}); K.run("mealAtSet('roast','l')"); const R=world({dry:true}); R.run("mealAtSet('roast','l')"); ok("a kid's screen and ?dryrun=1 write nothing", !K.writes.length&&!R.writes.length&&!/onclick/.test(K.run("mealAtCardHTML('roast')")));
  ok("a picker hides the others behind one tap, only when there are some", A.run("mealAtMoreHTML('pick','b',0)")===""&&/All recipes · 7 more/.test(A.run("mealAtMoreHTML('pick','b',7)"))&&(A.run("mealAtAll='pick'"),/Only breakfast recipes/.test(A.run("mealAtMoreHTML('pick','b',0)")))); }
ok("both pickers, Fill my week and the recipe ask it", /mealAt\(k,atU\)\[atK\]/.test(fn("kitRotPickHTML"))&&/mealAt\(mid,atU\)\.d/.test(fn("renderKitchen"))&&/mealAt\(id,atU\)\.d/.test(fn("kitFillIdeas"))&&/mealAtCardHTML\(mid\)/.test(fn("kitRecipeHTML"))&&/data-off/.test(fn("kitRotPickQ")));
ok("the page is in the library, the strip is in the editor", /mealLabelListHTML\(sortedMids\)/.test(src)&&/mealLabelEditHTML\(\)/.test(fn("kitEditorHTML")));
{ const F=require("./test_fixtures/meal_labels_out.js"), dir=path.join(__dirname,"test_fixtures");   // newer features come out first
  const newer=fs.readdirSync(dir).filter(f=>/_out\.js$/.test(f)).map(f=>require(path.join(dir,f))).filter(m=>m.controlChain&&m.controlChain>F.controlChain).sort((a,b)=>a.controlChain<b.controlChain?1:-1), o=F.out(newer.reduce((s,m)=>m.out(s),src)); ok("takes out clean", o.indexOf("MEALLABELS")<0&&F.out(o)===o&&o.indexOf("// KITPACE_START")>0); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

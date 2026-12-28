/* 🧊 THAWAHEAD — move it to the fridge a day or two ahead (2026-12-27).   run: node test_thaw_ahead.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,400)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("\nfunction "+name+"(")+1; if(a<1) throw new Error("missing "+name); let i=src.indexOf("{",src.indexOf(")",a)), d=0, j=i; for(;j<src.length;j++){ if(src[j]==="{")d++; else if(src[j]==="}"){ d--; if(!d) break; } } return src.slice(a,j+1); };
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const M={pork:{name:"Carnitas",ing:"1 cup chicken broth\n4 lb pork shoulder, frozen\nsalt",steps:"Thaw the pork in the fridge first.\nSlow cooker, low 8 hours."},
  chick:{name:"BBQ Chicken",ing:"2 lb chicken breasts\nbarbecue sauce",steps:"Thaw the chicken in the fridge first.\nLow 6 hours."}, taco:{name:"Tacos",ing:"1 lb ground beef",steps:"Brown the beef."},
  ip:{name:"Instant Pot Chicken",ing:"2 lb frozen chicken breasts",steps:"Cook from frozen 25 minutes."}, dough:{name:"Pizza",ing:"frozen dough\ncheese",steps:"Thaw the dough.\nBake 12 minutes."}, bag:{name:"Curry",ing:"1 freezer bag of curry",steps:"Dump the freezer bag in the crock pot."},
  peas:{name:"Beef stew",ing:"1 lb beef\nfrozen peas",steps:"Simmer 1 hour."}, nb:{name:"Ribs",ing:"2 lb ribs",steps:"Bake.",prep:[{when:"nb",label:"Thaw the ribs"}]}, days:{name:"Ham",ing:"1 ham",steps:"Move to the fridge to thaw 2 days before."}};
function world(o){ o=o||{}; const W={writes:[]}; const ref=p=>({set:v=>W.writes.push(["set",p,typeof v==="number"&&v>9?"ts":v]),remove:()=>W.writes.push(["remove",p])});
  const ctx={console,JSON,Object,Array,String,Math,Date,parseFloat,db:{ref},_dryRun:()=>!!o.dry,esc:s=>String(s==null?"":s).replace(/</g,"&lt;"),momHere:()=>o.mom!==false,_kioskD:()=>false,dadAwardOk:()=>false,kitMealsLSSave(){},_kitRefresh(){},HA_LS:{setItem(){}},document:{getElementById:()=>null},_todayStr:()=>"2027-01-04",kitOutIs:iso=>iso===o.out};
  vm.createContext(ctx); W.run=e=>vm.runInContext(e,ctx);
  W.run("var kitMeals="+J(M)+", kitPrepDone={}, kitPlan="+J(o.plan||{})+"; function kitPlanFor(i){ const p=kitPlan[i]; return p&&{mid:p.mid,meal:kitMeals[p.mid]}; }"+["kitEatGate","kitIsoPlus","gwParseDate","kitMarkPrep"].map(fn).join("\n")+cut("// THAWAHEAD_START","// THAWAHEAD_END"));
  W.g=e=>JSON.parse(W.run("JSON.stringify("+e+")")); return W; }
const W=world({plan:{"2027-01-05":{mid:"chick"},"2027-01-06":{mid:"pork"}}}), G=id=>W.g("kitThawOf(kitMeals."+id+")");
ok("block once", src.split("// THAWAHEAD_START").length===2);
ok("a 4 lb shoulder: two days, and it names the pork, not the broth", J(G("pork"))===J({what:"pork",days:2}), G("pork"));
ok("2 lb of chicken: one day", J(G("chick"))===J({what:"chicken",days:1}), G("chick"));
ok("nothing frozen, cooked from frozen, frozen peas or dough: nothing", ["taco","ip","peas","dough"].every(id=>G(id)===null), ["taco","ip","peas","dough"].map(G));
ok("a freezer bag counts; “2 days” in the recipe counts", J(G("bag"))===J({what:"freezer bag",days:1})&&G("days").days===2, [G("bag"),G("days")]);
{ const h=W.run("kitThawRowsHTML()"); ok("two days before the big one and the day before the small one, on one screen", /Move the chicken to the fridge<\/b>[^]*BBQ Chicken, tomorrow/.test(h)&&/Move the pork to the fridge<\/b>[^]*Carnitas, Wednesday/.test(h)&&(h.match(/data-thaw=/g)||[]).length===2, h.replace(/style="[^"]*"/g,"")); }
W.run("kitMarkPrep('2027-01-06','pork_thaw')"); ok("✓ Done is the prep steps' own tick, one targeted write, and the row goes", J(W.writes)===J([["set","kitchen/prepDone/2027-01-06/pork_thaw","ts"]])&&!/pork/.test(W.run("kitThawRowsHTML()")));
ok("missed two days before → still said the day before", /Move the pork/.test(world({plan:{"2027-01-05":{mid:"pork"}}}).run("kitThawRowsHTML()")));
ok("a one-day meal isn't said two days early; the recipe's own night-before step isn't said twice", world({plan:{"2027-01-06":{mid:"chick"},"2027-01-05":{mid:"nb"}}}).run("kitThawRowsHTML()")==="");
ok("eating out that night: nothing to thaw", world({plan:{"2027-01-05":{mid:"chick"}},out:"2027-01-05"}).run("kitThawRowsHTML()")==="");
{ const S=world({plan:{"2027-01-06":{mid:"taco"}}}); S.run("kitThawSet('taco',2)"); ok("set by hand on the recipe: one targeted write, and it wins", J(S.writes)===J([["set","kitchen/meals/taco/thaw",2]])&&/Move the beef/.test(S.run("kitThawRowsHTML()"))); S.run("kitThawSet('taco',0)"); ok("…and No turns it off", S.g("kitThawOf(kitMeals.taco)")===null&&S.run("kitThawRowsHTML()")===""); S.run("kitThawSet('taco',7);kitThawSet('zzz',1)"); ok("junk is refused", S.writes.length===2); }
{ const K=world({mom:false}); K.run("kitThawSet('taco',1)"); const R=world({dry:true}); R.run("kitThawSet('taco',1)"); ok("a kid's screen and ?dryrun=1 write nothing", !K.writes.length&&!R.writes.length&&K.run("kitThawCardHTML('taco')")===""); }
ok("in 🔴 Now for Mom and Dad alike, and on the recipe", /kitThawRowsHTML\(\)/.test(fn("kitDuePrepHTML"))&&(src.match(/kitDuePrepHTML\(\)/g)||[]).length>=4&&/kitThawCardHTML\(mid\)/.test(fn("kitRecipeHTML"))&&!/"thaw"/.test((/const KIT_EDIT_FIELDS=\[[^\]]*\]/.exec(src)||[""])[0]));
{ const F=require("./test_fixtures/thaw_ahead_out.js"), dir=path.join(__dirname,"test_fixtures"), newer=fs.readdirSync(dir).filter(f=>/_out\.js$/.test(f)).map(f=>require(path.join(dir,f))).filter(m=>m.controlChain&&m.controlChain>F.controlChain).sort((a,b)=>a.controlChain<b.controlChain?1:-1), o=F.out(newer.reduce((s,m)=>m.out(s),src)); ok("takes out clean", o.indexOf("THAWAHEAD")<0&&F.out(o)===o); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

/* 🍲 KITPACE — how much work a meal is, and the day it suits, worked out from the recipe (2026-12-27).   run: node test_kitchen_pace.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("function "+name+"("); if(a<0) throw new Error("missing "+name); let i=src.indexOf("{",a), d=0, j=i; for(;j<src.length;j++){ if(src[j]==="{")d++; else if(src[j]==="}"){ d--; if(!d) break; } } return src.slice(a,j+1); };
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const M={roast:{name:"Pot Roast",ing:"3 lb chuck roast\n4 carrots\n1 onion\n1 cup broth",steps:"Chop the onion and carrots.\nPut it all in the crock pot.\nLOW 8 hours or HIGH 4 hours."},
  taco:{name:"Tacos",ing:"1 lb beef\nshells\ncheese\nlettuce",steps:"Brown the beef 8-10 minutes.\nWarm the shells in the oven 5 minutes."},
  lasagna:{name:"Lasagna",ing:Array(12).fill("1 cup x").join("\n"),steps:"Chop the onion. Brown the meat 10 minutes.\nLayer it.\nBake covered 45 minutes, then rest 10 minutes."},
  egg:{name:"Egg bake",ing:"12 eggs\nham",steps:"Assemble the night before and keep it in the fridge.\nBake 1 hour."},
  nosteps:{name:"Dirty rice",ing:"rice\nkielbasa",steps:""},
  roastlong:{name:"Oven brisket",ing:"brisket",steps:"Roast in the oven 4 hours."},
  bag:{name:"Curry (freezer bag)",ing:"a\nb",steps:"Slow cooker 6 hr on low."}};
function world(o){
  o=o||{}; const W={writes:[],mom:!("mom" in o)||o.mom,dry:!!o.dry,draws:0};
  const ref=p=>({set:v=>W.writes.push(["set",p,v]),remove:()=>W.writes.push(["remove",p])});
  const ctx={console,JSON,Object,Array,String,Math,parseFloat,db:{ref},_dryRun:()=>W.dry,esc:s=>String(s==null?"":s).replace(/</g,"&lt;"),momHere:()=>W.mom,_kioskD:()=>false,dadAwardOk:()=>false,kitMealsLSSave(){},_kitRefresh:()=>{ W.draws++; }};
  vm.createContext(ctx); W.run=e=>vm.runInContext(e,ctx);
  W.run("var kitMeals="+J(M)+", kitLibQ='', kitLibTag='';"+fn("kitEatGate")+cut("// KITPACE_START","// KITPACE_END")+cut("// KITKEEPREC_START","// KITKEEPREC_END")+fn("kitLibMatch"));
  W.g=e=>JSON.parse(W.run("JSON.stringify("+e+")")); return W;
}
const W=world(), P=id=>W.g("kitPace(kitMeals."+id+")");
ok("block once; on the recipe, the library, the week list's picker and the shared picker", src.split("// KITPACE_START").length===2&&/kitPaceCardHTML\(mid\)/.test(fn("kitRecipeHTML"))&&/kitPaceChipsHTML\("lib"\)/.test(src)&&/kitPaceChipsHTML\("week"\)/.test(fn("renderKitchen"))&&/kitPaceChipsHTML\("pick"\)/.test(fn("kitRotPickHTML")));
{ const p=P("roast"); ok("a crock pot meal: cooks while you're out, easy, not quick, LOW or HIGH counted once", p.out&&!p.quick&&p.lv==="easy"&&p.total>=480&&p.total<=520, p); }
{ const p=P("taco"); ok("tacos: quick and easy", p.quick&&p.lv==="easy"&&!p.out, p); }
{ const p=P("lasagna"); ok("lasagna: not quick, more than easy", !p.quick&&p.lv!=="easy"&&p.total>=80, p); }
ok("a bake put together the night before is make ahead", P("egg").ahead&&!P("egg").out);
ok("an oven is never “while you're out”", P("roastlong").out===false);
ok("a freezer bag meal is both", P("bag").ahead&&P("bag").out);
ok("no steps → says nothing, and no chip counts it", P("nosteps")===null&&W.run("kitPaceIs(kitMeals.nosteps,'quick')")===false&&W.run("kitPaceMark(kitMeals.nosteps)")==="");
ok("“an hour”, “1 ½ hours” and “20 to 25 min” read right", J(W.g("kitPaceMins('Simmer an hour')"))===J([{m:60,wait:true}])&&W.g("kitPaceMins('Bake 1 ½ hours')")[0].m===90&&W.g("kitPaceMins('Fry 20 to 25 min')")[0].m===25);
ok("the chips count what fits", /Cooks while you're out 2</.test(W.run("kitPaceChipsHTML('lib')"))&&/Quick 1</.test(W.run("kitPaceChipsHTML('lib')")), W.run("kitPaceChipsHTML('lib')").replace(/style="[^"]*"/g,""));
W.run("kitPaceTap('out')"); ok("one tap narrows the library; a second brings everything back", J(Object.keys(M).filter(id=>W.run("kitLibMatch(kitMeals."+id+")")))===J(["roast","bag"])&&(W.run("kitPaceTap('out')"),Object.keys(M).every(id=>W.run("kitLibMatch(kitMeals."+id+")"))));
ok("…and writes nothing", W.writes.length===0);
{ const h=W.run("kitPaceCardHTML('roast')"); ok("the recipe says what was worked out, in plain words", /Worked out from the steps: about 15 min of your time, 8 hr in all|Worked out from the steps: about \d+ min of your time, 8(½)? hr in all/.test(h), h.replace(/style="[^"]*"/g,"").slice(-300)); }
W.run("kitPaceSet('roast','lv','more')"); ok("one tap fixes a level: one targeted write, and it wins", J(W.writes)===J([["set","kitchen/meals/roast/pace/lv","more"]])&&P("roast").lv==="more"&&P("roast").out===true);
W.run("kitPaceSet('taco','quick')"); ok("tapping a lit day turns it off", J(W.writes[1])===J(["set","kitchen/meals/taco/pace/quick",false])&&P("taco").quick===false);
W.run("kitPaceSet('nosteps','quick')"); ok("a recipe with no steps can be told", P("nosteps").quick===true);
ok("saving the recipe later keeps her taps", J(W.g("kitKeepRec(kitMeals.roast,{name:'Pot Roast',ing:'x',steps:'y',prep:[],ts:1},KIT_EDIT_FIELDS)").pace)===J({lv:"more"})&&!W.g("KIT_EDIT_FIELDS").includes("pace"));
W.run("kitPaceClear('roast')"); ok("“Use the app's guess” clears them", P("roast").lv==="easy"&&J(W.writes[3])===J(["remove","kitchen/meals/roast/pace"]));
{ const K=world({mom:false}); K.run("kitPaceSet('roast','lv','more')"); ok("a kid's screen can't change it", K.writes.length===0&&!/onclick/.test(K.run("kitPaceCardHTML('roast')")));
  const R=world({dry:true}); R.run("kitPaceSet('roast','lv','more');kitPaceClear('roast')"); ok("?dryrun=1 writes nothing", R.writes.length===0); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

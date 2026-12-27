/* 🍽 KITKEEPREC — changing a recipe keeps the kids' votes, the uses list and anything else the editor doesn't show (2026-12-27).
 *   run: node test_kit_keep_votes.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,400)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("function "+name+"("); if(a<0) throw new Error("missing "+name); let i=src.indexOf("{",a), d=0, j=i; for(;j<src.length;j++){ if(src[j]==="{")d++; else if(src[j]==="}"){ d--; if(!d) break; } } return src.slice(a,j+1); };
const BLOCK=src.slice(src.indexOf("// KITKEEPREC_START"),src.indexOf("// KITKEEPREC_END"));
const PHOTO="data:image/png;base64,AA";
const REC=()=>({name:"Tacos",ing:"beef",steps:"cook",prep:[],ts:5,emoji:"🌮",url:"https://x.test",yield:"4",tags:["kid"],photo:PHOTO,ratings:{hazel:"love",theo:"no"},uses:[{name:"Ground beef",qty:1}],later:{x:1}});
function world(parsed){
  const W={writes:[]}; const ref=p=>({set:v=>W.writes.push(["set",p,JSON.parse(J(v))]),update:v=>W.writes.push(["update",p,JSON.parse(J(v))])});
  const ctx={console,JSON,Object,Date,Array,String,db:{ref},HA_LS:{setItem(){}},alert(){},_kitStash(){},kitMealsLSSave(){},kitPrepMins:s=>s.mins||0,document:{getElementById:()=>null},renderMomsPlan(){},kitParseWeek:()=>parsed,kitWkIso:()=>null};
  vm.createContext(ctx); W.run=e=>vm.runInContext(e,ctx);
  W.run("var kitMeals={m1:"+J(REC())+"}, kitPlan={}, kitEditId=null, kitEditDraft=null, kitEditPrep=[], kitView=null, kitWkImportOpen=true;\n"+BLOCK+fn("kitSaveMeal")+"\n"+fn("kitImportWeekApply"));
  W.rec=id=>JSON.parse(W.run("JSON.stringify(kitMeals["+J(id)+"])"));
  return W;
}
{ const W=world(); W.run("kitEditId='m1'; kitEditDraft={name:'Taco Night',ing:'beef\\ntortillas',steps:'cook',emoji:'🌮',url:'https://x.test',yield:'',tags:['kid'],photo:"+J(PHOTO)+"}; kitSaveMeal()");
  const r=W.rec("m1"), w=W.writes[0];
  ok("an edit saves what changed", r.name==="Taco Night"&&r.ing==="beef\ntortillas"&&r.ts===5);
  ok("the kids' votes stay", J(r.ratings)===J(REC().ratings), r);
  ok("the uses list stays, and so does a field added later", J(r.uses)===J(REC().uses)&&J(r.later)===J({x:1}), r);
  ok("a box Mom emptied goes", !("yield" in r));
  ok("one targeted update that never touches votes or uses", W.writes.length===1&&w[0]==="update"&&w[1]==="kitchen/meals/m1"&&!("ratings" in w[2])&&!("uses" in w[2])&&w[2].yield===null&&w[2].name==="Taco Night", w);
}
{ const W=world(); W.run("kitEditId='new'; kitEditDraft={name:'Soup',ing:'',steps:''}; kitSaveMeal()");
  ok("a new recipe is set at its own path as before", W.writes.length===1&&W.writes[0][0]==="set"&&/^kitchen\/meals\/m/.test(W.writes[0][1])&&J(Object.keys(W.writes[0][2]))===J(["name","ing","steps","prep","ts"]), W.writes);
}
{ const W=world({meals:[{name:"tacos",ing:["1 lb beef"],steps:["brown it"],prep:[]}],plan:[]}); W.run("kitImportWeekApply()");
  const r=W.rec("m1");
  ok("re-importing a recipe updates it and keeps its picture, link, labels, servings, votes and uses", r.ing==="1 lb beef"&&r.photo===PHOTO&&r.url==="https://x.test"&&J(r.tags)===J(["kid"])&&r.yield==="4"&&J(r.ratings)===J(REC().ratings)&&J(r.uses)===J(REC().uses)&&r.emoji==="🌮", r);
  ok("…and what is written is what's on screen", J(W.writes[0][2])===J(r));
}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

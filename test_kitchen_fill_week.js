/* ✨ KITFILL — Fill my week: a dinner for every empty night in two taps (2026-12-27).   run: node test_kitchen_fill_week.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("function "+name+"("); if(a<0) throw new Error("missing "+name); let i=src.indexOf("{",a), d=0, j=i; for(;j<src.length;j++){ if(src[j]==="{")d++; else if(src[j]==="}"){ d--; if(!d) break; } } return src.slice(a,j+1); };
const BLOCK=src.slice(src.indexOf("// KITFILL_START"),src.indexOf("// KITFILL_END"));
const T="2027-01-10";   // a Sunday
const MEALS={taco:{name:"Tacos",ratings:{a:"love",b:"love"}},spag:{name:"Spaghetti",ratings:{a:"like"}},chili:{name:"Chili"},fish:{name:"Fish",ratings:{a:"no",b:"like"}},oat:{name:"Oatmeal"},juice:{name:"Green juice",tags:["juice"]},broc:{name:"Broccoli",tags:["side"]},pizza:{name:"Pizza"},soup:{name:"Soup"},bad:{name:"Loaf"},rot:{name:"Fajitas"},wrap:{name:"Wraps"}};
const PLAN={"2026-12-08":{mid:"taco"},"2026-12-15":{mid:"taco"},"2026-12-20":{mid:"spag",b:{mid:"oat"}},"2026-12-21":{mid:"chili"},"2027-01-04":{mid:"soup"},"2027-01-05":{txt:"Eat at Grandma's"},"2027-01-11":{mid:"pizza"},"2027-01-12":{l:{txt:"PB&J"}},"2027-01-13":{d:{out:true}}};
function world(o){
  o=o||{}; const W={writes:[],mom:!("mom" in o)||o.mom,dry:!!o.dry,html:"",watch:0,undoFn:null,toasts:[]};
  const day=(s,n)=>new Date(new Date(s+"T12:00:00Z").getTime()+n*864e5).toISOString().slice(0,10);
  const ctx={console,JSON,Object,Array,String,Math,Date,db:{ref:p=>({update:v=>W.writes.push([p,JSON.parse(J(v))])})},HA_LS:{setItem(){}},_todayStr:()=>T,kitIsoPlus:day,gwParseDate:s=>new Date(s+"T12:00:00"),_dryRun:()=>W.dry,esc:s=>String(s==null?"":s),GR_BTN:"",
    momHere:()=>W.mom,_kioskD:()=>!!o.dad,dadAwardOk:()=>false,mwToast:m=>W.toasts.push(m),toastUndo:(m,f)=>{ W.undoFn=f; },grPop:h=>{ W.html=h; },grPopClose:()=>{ W.html=""; },grSyncWatch:()=>{ W.watch++; },_kitRefresh(){},
    kitOutIs:(iso,s)=>{ const p=ctx.kitPlan[iso]; return !!(p&&p[s]&&p[s].out); },kitRotComingAt:()=>null,kitMealFlagged:id=>id==="bad",kitRotAll:()=>({r:{weeks:[[{d:"Fajitas"}]]}})};
  vm.createContext(ctx); W.run=e=>vm.runInContext(e,ctx);
  W.run("var kitMeals="+J(o.meals||MEALS)+", kitPlan="+J(o.plan||PLAN)+";"+fn("kitEatGate")+BLOCK);
  W.g=e=>JSON.parse(W.run("JSON.stringify("+e+")")); W.nights=()=>W.g("_kitFill.nights").filter(n=>!n.off).map(n=>n.iso.slice(8)+":"+(n.mid||n.txt));
  return W;
}
ok("block once, button in the week list", src.split("// KITFILL_START").length===2&&/h\+=kitFillBtnHTML\(\)/.test(fn("renderKitchen")));
{ const W=world();
  ok("only empty nights: a planned one and an eating-out one are left alone; a night with just a lunch counts", J(W.g("kitFillNights()"))===J(["2027-01-10","2027-01-12","2027-01-14","2027-01-15","2027-01-16"]), W.g("kitFillNights()"));
  ok("the button says how many", /Fill my week · 5 empty nights/.test(W.run("kitFillBtnHTML()")));
  const ids=W.g("kitFillIdeas('2027-01-12',{})").map(x=>x.id);
  ok("never a side, a juice, a breakfast, a flagged meal or one the kids voted down", !ids.some(i=>["broc","juice","oat","bad","fish"].includes(i)), ids);
  ok("what the kids like and what lands on that weekday come first, with the reason", ids[0]==="taco"&&W.g("kitFillIdeas('2027-01-12',{})")[0].why==="often on Tuesdays", W.g("kitFillIdeas('2027-01-12',{})"));
  ok("a dinner from a rotation counts as one of theirs", ids.includes("rot"));
  W.run("kitFillOpen()"); const n=W.nights();
  ok("the sheet has a different dinner on each night, and none that is already planned this week", new Set(n.map(x=>x.slice(3))).size===n.length&&!n.some(x=>/pizza/.test(x)), n);
  ok("opening it writes nothing", W.writes.length===0&&/Put all \d on my week|Put both/.test(W.html));
  const was=W.g("_kitFill.nights[0].mid"); W.run("kitFillSwap('2027-01-10')");
  ok("🔄 gives that night another idea, the others stay", W.g("_kitFill.nights[0].mid")!==was&&J(W.nights().slice(1))===J(n.slice(1)), W.nights());
  W.run("kitFillOff('2027-01-14')"); ok("✕ leaves a night empty", W.g("_kitFill.nights[2].off")===true&&/Left empty/.test(W.html));
  const want=W.nights(); W.run("kitFillGo()"); const p=W.g("kitPlan");
  ok("✅ puts them on in one targeted write of mid only", W.writes.length===1&&W.writes[0][0]==="kitchen/plan"&&Object.keys(W.writes[0][1]).every(k=>/^2027-01-1\d\/mid$/.test(k))&&Object.keys(W.writes[0][1]).length===want.length, W.writes);
  ok("the lunch on Tuesday, Monday's pizza and Wednesday's night out are as they were", J(p["2027-01-12"].l)===J({txt:"PB&J"})&&p["2027-01-11"].mid==="pizza"&&J(p["2027-01-13"])===J(PLAN["2027-01-13"])&&!p["2027-01-14"]);
  ok("the Shopping List is told once", W.watch===1);
  W.run("kitPlan['2027-01-15'].mid='chili2'"); W.undoFn();
  const q=W.g("kitPlan"); ok("Undo empties the nights it filled, but not one she changed since", !q["2027-01-10"]&&J(q["2027-01-12"])===J({l:{txt:"PB&J"}})&&q["2027-01-15"].mid==="chili2"&&!("2027-01-15/mid" in W.writes[1][1]), q);
}
{ const W=world(); W.run("kitFillOpen(); kitFillHow('last')");
  ok("Same as last week copies the dinner, or the typed words, from seven days before", J(W.nights())===J(["12:Eat at Grandma's"]), W.nights());
  W.run("kitFillGo()"); ok("typed words are written as typed", J(W.writes[0][1])===J({"2027-01-12/txt":"Eat at Grandma's"}));
}
{ const m=JSON.parse(J(MEALS)); delete m.wrap; const W=world({meals:m}); W.run("kitFillOpen()"); const a=W.nights(); W.run("kitFillSwap('2027-01-10')"); const b=W.nights();
  ok("🔄 with nothing new left trades with the next night", a[0]!==b[0]&&J(a.map(x=>x.slice(3)).sort())===J(b.map(x=>x.slice(3)).sort()), [a,b]);
}
{ const D=world({mom:false,dad:true}); ok("Dad can fill it from his page", /Fill my week/.test(D.run("kitFillBtnHTML()")));
  const K=world({mom:false}); K.run("kitFillOpen()"); ok("a kid's screen has no button", K.run("kitFillBtnHTML()")===""&&K.html==="");
  const R=world({dry:true}); R.run("kitFillOpen(); kitFillGo()"); ok("?dryrun=1 writes nothing", R.writes.length===0);
  const N=world({meals:{},plan:{}}); ok("an empty recipe box shows no button", N.run("kitFillBtnHTML()")==="");
}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

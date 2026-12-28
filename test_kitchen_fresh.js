/* 🌱 KITFRESH — Start the kitchen fresh after a quiet stretch (2026-12-27).   run: node test_kitchen_fresh.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("function "+name+"("); if(a<0) throw new Error("missing "+name); let i=src.indexOf("{",src.indexOf(")",a)), d=0, j=i; for(;j<src.length;j++){ if(src[j]==="{")d++; else if(src[j]==="}"){ d--; if(!d) break; } } return src.slice(a,j+1); };
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const line=s=>{ const i=src.indexOf(s); if(i<0) throw new Error("missing "+s); return src.slice(i,src.indexOf("\n",i)+1); };
const D=86400000, T=iso=>new Date(iso+"T12:00:00").getTime(), NOW=T("2026-12-27");
const set=(t,p,v)=>{ const k=p.split("/"); let o=t; k.slice(0,-1).forEach(x=>{ o=o[x]=o[x]||{}; }); if(v===null||v===undefined) delete o[k[k.length-1]]; else o[k[k.length-1]]=JSON.parse(J(v)); };
const START=()=>({kitchen:{grocery:{items:{a:{name:"Cheese",sec:"dairy",done:true,doneTs:T("2026-11-03")},b:{name:"Rolls",sec:"pantry"}},vchk:{st_s1:true},putaway:{p1:true}},
  pantry:{p1:{name:"Rice",zone:"pantry",addedIso:"2026-11-01",ts:T("2026-11-01"),qty:2},p2:{name:"Beans",zone:"pantry",addedIso:"2026-11-02",ts:T("2026-11-02")},p3:{name:"Peas",zone:"pantry",addedIso:"2026-10-20",ts:T("2026-10-20"),qty:0}},
  staples:{s1:{name:"Milk",state:"out",ts:1},s2:{name:"Salt",state:"have",ts:1}},buyLog:{"2026-11-01":{rice:1}},
  plan:{"2026-11-16":{mid:"m1",eaten:T("2026-11-16")},"2026-11-18":{mid:"m1"},"2026-12-01":{txt:"Pizza"},"2026-12-26":{mid:"m1"},"2026-12-27":{mid:"m1"},"2026-12-28":{mid:"m1"}}}});
function world(o){
  o=o||{}; const W={tree:o.tree||START(),mom:!("mom" in o)||o.mom,dry:!!o.dry,html:"",writes:[],now:o.now||NOW,undoFn:null};
  const ref=p=>({set:v=>{ W.writes.push(p); set(W.tree,p,v); },update:v=>{ W.writes.push(p); Object.keys(v).forEach(k=>set(W.tree,p+"/"+k,v[k])); },remove:()=>{ W.writes.push(p); set(W.tree,p,null); }});
  const K=JSON.parse(J(W.tree.kitchen)); class Dt extends Date{ constructor(...a){ if(a.length) super(...a); else super(W.now); } static now(){ return W.now; } }
  const iso=()=>new Date(W.now).toISOString().slice(0,10);
  const ctx={console,JSON,Object,Date:Dt,Math,Number,String,parseFloat,parseInt,db:{ref},HA_LS:{setItem(){}},_todayStr:iso,calToday:iso,gwParseDate:s=>new Dt(s+"T12:00:00"),kitIsoPlus:(s,n)=>new Date(T(s)+n*D).toISOString().slice(0,10),_dryRun:()=>W.dry,esc:s=>String(s==null?"":s),GR_BTN:"",
    kitSlug:s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,"-"),momHere:()=>W.mom,mwToast(){},toastUndo:(m,f)=>{ W.undoFn=f; },grPop:h=>{ W.html=h; },grPopClose:()=>{ W.html=""; },grRepaint(){},grSave(){},grIsFrozenZone:()=>false,panZoneMeta:()=>["pantry","Pantry",180],grSecFor:()=>"other",
    grFindDup:()=>null,grQtyTxt:()=>"",grNeedSkip:()=>false,grIsStapleName:()=>null,grPreShopSlots:d=>{ const p=ctx.kitPlan[d]; return p&&p.mid?[{slot:"d",mid:p.mid}]:[]; },kitOutIs:()=>false,kitPlanFor:d=>{ const p=ctx.kitPlan[d]; return p?(p.mid?{mid:p.mid,meal:{name:"Chili"}}:{txt:p.txt}):null; }};
  vm.createContext(ctx); W.run=e=>vm.runInContext(e,ctx);
  W.run("var kitMeals={m1:{name:'Chili',ing:'1 cup rice\\n2 cans beans\\n1 onion'}}, kitPlan="+J(K.plan)+", kitPantry="+J(K.pantry)+", kitStaples="+J(K.staples)+", kitBuyLog="+J(K.buyLog)+", grData=Object.assign({requests:{},vchk:{},vpaid:{},cleared:{},putaway:{},trips:{},prices:{},mem:{},stores:{},cfg:{}},"+J(K.grocery)+");"
    +"function grVirtualRows(){ return Object.keys(kitStaples).filter(k=>kitStaples[k].state!=='have').map(k=>({key:'st_'+k,name:kitStaples[k].name,virt:'staple',sid:k})); }"
    +["GR_ING_UNITS","GR_ING_DROP","GR_BASICS","GR_PAN_STOP"].map(n=>line("const "+n+"=")).join("")+line("const GR_PS_PKG=")+line("const GR_PS_COOK=")+["grKey","kitQtyParse","grIngSplit","grIngParse","grIsBasic","grHaveIt","grMergeQty","grIngRows","grPanSig","grPanFind","panStatus","grWeekNeeds","grPreShopNeeds","grPreShop","grClearedPush","_calDinnerOf"].map(fn).join("\n")+cut("// ALLCAME_START","// ALLCAME_END")+cut("// KITFRESH_START","// KITFRESH_END"));
  W.g=e=>JSON.parse(W.run("JSON.stringify("+e+")")); W.key=o=>W.run("grSnapKey("+J(o)+")");
  return W;
}
const W0=world(), gap=(t,n)=>W0.g("kitFreshGap("+J(t)+","+(n||NOW)+")");
ok("block once; card on the Menu page and the Shopping List, never on Dad's copy of the list", src.split("// KITFRESH_START").length===2&&(src.match(/h\+=kitFreshCardHTML\(\)/g)||[]).length===2&&/!grFromDad&&typeof kitFreshCardHTML/.test(src));
ok("14 quiet days up to now is a stretch; 13 is not", J(gap([NOW-14*D]))===J({since:NOW-14*D,at:NOW})&&gap([NOW-13*D])===null);
ok("it still shows after she starts again, and points at the restart", J(gap([NOW-D,NOW-2*D,NOW-40*D]))===J({since:NOW-40*D,at:NOW-2*D}));
ok("…for 14 days, then an old stretch is history", gap([NOW-D,NOW-8*D,NOW-15*D,NOW-40*D])===null);
ok("a kitchen that never marked anything is never asked", gap([])===null);
{ const W=world(), i=W.g("kitFreshInfo()");
  ok("it counts past unmarked dinners, food that would still count, and the old cart", i.days===3&&i.food===2&&i.cart.length===2&&i.since===T("2026-11-16"), i);
  ok("the card is kind and says since when", /You don't have to catch up/.test(W.run("kitFreshCardHTML()"))&&/Nov 16/.test(W.run("kitFreshCardHTML()")));
  const rows=()=>W.g("grIngRows([{lines:kitMeals.m1.ing,lbl:'Chili'}])").map(r=>[r.p.name,r.on,r.why]);
  ok("before: Shop for the week leaves out food last seen in November", J(rows())===J([["Rice",false,"🥫 in pantry"],["Beans",false,"🥫 in pantry"],["Onion",true,""]]), rows());
  W.run("kitFreshOpen()"); ok("the sheet writes nothing", W.writes.length===0&&/3 past dinners/.test(W.html)&&/2 foods/.test(W.html)&&/2 things/.test(W.html), W.html.slice(0,300));
  W.run("kitFreshGo()");
  ok("after: it is ticked, and says when she had it", J(rows())===J([["Rice",true,"❓ had it Nov 1, check"],["Beans",true,"❓ had it Nov 2, check"],["Onion",true,""]]), rows());
  ok("the pre-shop check says look, with a real amount to add", (()=>{ const r=W.g("grPreShop()"), g=r.groups.find(x=>x.name==="Rice"); return g.unsure&&g.qty>=1&&/Nov 1, so take a look/.test(g.lines[0].why); })());
  ok("this week's meals need it again", W.g("grWeekNeeds()").some(x=>x.name==="Rice"));
  ok("past dinners stop owing a tap; today and ahead are as they were", ["2026-11-18","2026-12-01","2026-12-26"].every(d=>W.g("_calDinnerOf('"+d+"')").st==="past")&&W.g("_calDinnerOf('2026-12-27')").st==="planned"&&W.g("_calDinnerOf('2026-11-16')").st==="ate");
  ok("the cart goes back on the list, staples too, and the old Put away reminder goes", !W.g("grData.items").a.done&&J(W.g("grData.vchk"))==="{}"&&J(W.g("grData.putaway"))==="{}"&&W.tree.kitchen.staples.s1.state==="out");
  ok("no plan day and no food is written", !W.writes.some(p=>/kitchen\/(plan|pantry)/.test(p)), W.writes);
  ok("the offer is gone", W.g("kitFreshInfo()")===null);
  W.run("kitPantry.p1.ts="+(NOW+1000)); ok("food she buys or touches counts again", rows()[0][1]===false);
  W.run("kitPantry.p1.ts="+T("2026-11-01")); W.undoFn();
  ok("Undo puts everything back", W.key(W.tree.kitchen)===W.key(START().kitchen)&&W.g("kitFreshInfo()")!==null, W.tree.kitchen.grocery);
}
{ const W=world(); W.run("kitFreshOpen(); _kitFresh.cart='bought'; kitFreshGo()");
  ok("We bought them: off the list, the staple is have, the item is in Recently cleared", J(Object.keys(W.g("grData.items")))===J(["b"])&&W.g("kitStaples").s1.state==="have"&&W.g("grData.cleared").a.how==="done"&&W.tree.kitchen.staples.s1.state==="have");
  W.undoFn(); ok("…and Undo brings them back", W.key(W.tree.kitchen)===W.key(START().kitchen));
}
{ const t=START(); t.kitchen.pantry.p9={name:"Onion",zone:"pantry",addedIso:"2026-12-26",ts:T("2026-12-26")}; const W=world({tree:t}); W.run("kitFreshOpen(); kitFreshGo()");
  ok("an order put away first: the card still comes, and the new food is not marked", W.g("kitFreshOld(kitPantry.p9)")===false&&W.g("kitFreshOld(kitPantry.p1)")===true&&W.g("grData.cfg").freshIso==="2026-12-26");
}
{ const W=world(); W.run("kitFreshNo()"); ok("Not now is quiet for 14 days", W.g("kitFreshInfo()")===null&&(W.now+=15*D,W.g("kitFreshInfo()")!==null)&&W.writes.join()==="kitchen/grocery/cfg/freshNo");
  const K=world({mom:false}); K.run("kitFreshOpen(); kitFreshGo(); kitFreshNo()"); ok("Mom only", K.run("kitFreshCardHTML()")===""&&K.writes.length===0);
  const R=world({dry:true}); R.run("kitFreshOpen(); kitFreshGo()"); ok("?dryrun=1 writes nothing", R.writes.length===0&&!R.g("grData.cfg").freshTs);
}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

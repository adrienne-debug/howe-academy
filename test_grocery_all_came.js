/* 📦 ALLCAME — one button after a delivery or a pickup, with an exact undo (2026-12-27).   run: node test_grocery_all_came.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("function "+name+"("); if(a<0) throw new Error("missing "+name); let i=src.indexOf("{",src.indexOf(")",a)), d=0, j=i; for(;j<src.length;j++){ if(src[j]==="{")d++; else if(src[j]==="}"){ d--; if(!d) break; } } return src.slice(a,j+1); };
const BLOCK=src.slice(src.indexOf("// ALLCAME_START"),src.indexOf("// ALLCAME_END"));
const set=(t,p,v)=>{ const k=p.split("/"); let o=t; k.slice(0,-1).forEach(x=>{ o=o[x]=o[x]||{}; }); if(v===null||v===undefined) delete o[k[k.length-1]]; else o[k[k.length-1]]=JSON.parse(J(v)); };
const get=(t,p)=>p.split("/").reduce((o,k)=>(o==null?o:o[k]),t);
const START=()=>({kitchen:{grocery:{items:{a:{name:"Eggs",sec:"dairy",qty:2,stores:["aldi"]},b:{name:"Rice",sec:"pantry",done:true,doneTs:9},c:{name:"Glue",sec:"household"}},vchk:{},stores:{aldi:{name:"Aldi",trips:3}}},
  pantry:{p1:{name:"Rice",zone:"pantry",addedIso:"2026-11-01",qty:1}},staples:{s1:{name:"Milk",state:"out",ts:1},s2:{name:"Salt",state:"have",ts:1}},buyLog:{"2027-01-04":{bread:1}}}});
function world(o){
  o=o||{}; const W={tree:START(),mom:!("mom" in o)||o.mom,dry:!!o.dry,html:"",toasts:[],writes:0,gate:0,undoFn:null};
  const ref=p=>({set:v=>{ W.writes++; set(W.tree,p,v); },update:v=>{ W.writes++; Object.keys(v).forEach(k=>set(W.tree,p+"/"+k,v[k])); },remove:()=>{ W.writes++; set(W.tree,p,null); }});
  const K=JSON.parse(J(W.tree.kitchen));
  const ctx={console,JSON,Object,Date,Math,parseFloat,String,db:{ref},HA_LS:{setItem(){},getItem(){return null}},_todayStr:()=>"2027-01-04",_dryRun:()=>W.dry,esc:s=>String(s==null?"":s),GR_BTN:"",
    kitSlug:s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,"-"),momHere:()=>W.mom,dadAwardOk:()=>!!o.dad,kitPinGate:()=>{ W.gate++; },mwToast:m=>W.toasts.push(m),toastUndo:(m,f)=>{ W.toasts.push(m); W.undoFn=f; },
    grPop:h=>{ W.html=h; },grPopClose:()=>{ W.html=""; },grRepaint(){},grSave(){},grFmt$:n=>"$"+n,grQtyTxt:it=>it.qty?"×"+it.qty:"",grSrcTxt:()=>"",grIsUnsorted:()=>false,grSecFor:()=>"other",grCurStore:()=>"all",
    grTripEst:()=>({t:0}),grPlaceGuess:(n,s)=>s==="dairy"?"fridge":"pantry",grMemBought(){},grPriceAdd(){},grPaidStore:()=>null,grEstStore:()=>null,grStoreName:s=>s,grBudgetDefault:()=>null,PAN_ZONES:[["pantry"],["fridge"],["freezer"]],grKey:s=>String(s).toLowerCase(),
    SHOP_LIST_NAME:"grocery list",grVirtualRows:null,grActiveStores:()=>[]};
  vm.createContext(ctx); W.run=e=>vm.runInContext(e,ctx);
  W.run("var grBig=false, kitPantry="+J(K.pantry)+", kitStaples="+J(K.staples)+", kitBuyLog="+J(K.buyLog)+", grData=Object.assign({requests:{},vpaid:{},cleared:{},putaway:{},trips:{},prices:{},mem:{}},"+J(K.grocery)+");"
    +"var GR_SECS=[['dairy','Dairy','fridge'],['pantry','Pantry','pantry'],['household','House',''],['other','Other','pantry']]; function grSecMeta(s){ return GR_SECS.find(x=>x[0]===s); }"
    +"grVirtualRows=function(){ return Object.keys(kitStaples).filter(k=>kitStaples[k].state!=='have').map(k=>({key:'st_'+k,name:kitStaples[k].name,sec:'dairy',virt:'staple',sid:k,tag:''})); };"
    +["grGate","grShowsAt","grStores","grStoreField","grCartCount","grGroups","grMoney","grClearedPush","grTripLog","grPutMark","panAdd","grDoneRun"].map(fn).join("\n")+BLOCK);
  W.d=()=>JSON.parse(W.run("JSON.stringify({g:grData,p:kitPantry,s:kitStaples,b:kitBuyLog})"));
  return W;
}
const names=o=>Object.values(o||{}).map(x=>x.name).sort().join();
ok("the block is there once, and the button sits on the list page", src.split("// ALLCAME_START").length===2&&/grCameBtnHTML\(sid\)/.test(src));
{ const W=world(); W.run("grCameOpen('all')");
  ok("the sheet lists everything, to get, in the cart and the staples that are out, all ticked", (W.html.match(/type="checkbox" checked/g)||[]).length===4&&/Got all 4/.test(W.html)&&["Eggs","Rice","Glue","Milk"].every(n=>W.html.includes(n)), W.html.slice(0,200));
  ok("opening it writes nothing", W.writes===0);
  W.run("grCameGo()"); const d=W.d(), t=W.tree.kitchen;
  ok("two taps: the list is empty, here and in the database", names(d.g.items)===""&&!t.grocery.items||names(t.grocery.items)==="");
  ok("food is in the pantry, and what was there is counted on", names(d.p)==="Eggs,Milk,Rice"&&d.p.p1.qty===2&&d.p.p1.addedIso==="2027-01-04"&&names(t.pantry)==="Eggs,Milk,Rice", d.p);
  ok("the staple is back to have", d.s.s1.state==="have"&&t.staples.s1.state==="have");
  ok("the buy history, the trip and Recently cleared are kept as Checkout keeps them", d.b["2027-01-04"].eggs===2&&Object.values(d.g.trips)[0].n===4&&names(d.g.cleared)==="Eggs,Glue,Rice");
  ok("it says so, with Undo on it", /4 came home and are in the pantry/.test(W.toasts.join("|"))&&typeof W.undoFn==="function"&&/grCameUndo\(\)/.test(W.run("grCameBtnHTML('all')")));
  W.undoFn();
  const S=START().kitchen, T=W.tree.kitchen, clean=o=>W.run("grSnapKey("+J(o)+")");
  ok("Undo: list, pantry, staples and history are exactly what they were", clean(T)===clean(S), T);
  ok("…on the screen too, and Undo is gone", clean({i:W.d().g.items,p:W.d().p,s:W.d().s,b:W.d().b})===clean({i:S.grocery.items,p:S.pantry,s:S.staples,b:S.buyLog})&&!/grCameUndo/.test(W.run("grCameBtnHTML('all')")));
}
{ const W=world(); W.run("grCameOpen('all'); grCameTick('i:a',false); grCameTick('i:b',false)");
  ok("unticked rows say they stay, and the button counts both", /2 came, 2 didn't/.test(W.html)&&(W.html.match(/stays on the list/g)||[]).length===2);
  W.run("grCameTick('i:a',true)"); ok("ticking it again brings it back", /3 came, 1 didn't/.test(W.html));
  W.run("_grCame.total='$41.50'; grCameGo()"); const d=W.d();
  ok("what didn't come is still on the list and out of the cart", names(d.g.items)==="Rice"&&!d.g.items.b.done&&!W.tree.kitchen.grocery.items.b.done&&d.p.p1.qty===1, d.g.items);
  ok("the cost she typed is on the trip", Object.values(d.g.trips)[0].total===41.5);
}
{ const W=world(); W.run("grCameOpen('all'); grCameGo(); kitPantry.p1.qty=7"); W.undoFn();
  ok("Undo leaves alone what changed since, and says so", W.d().p.p1.qty===7&&/1 thing was changed since/.test(W.toasts.join("|"))&&names(W.d().g.items)==="Eggs,Glue,Rice", W.toasts);
}
{ const W=world({dry:true}); W.run("grCameOpen('all'); grCameGo()");
  ok("?dryrun=1 changes nothing", W.writes===0&&names(W.d().g.items)==="Eggs,Glue,Rice"&&/Practice mode/.test(W.toasts.join()));
  const K=world({mom:false}); K.run("grCameOpen('all')"); ok("a kid's screen gets Mom's PIN", K.gate===1&&K.html===""&&K.writes===0);
  const D=world({mom:false,dad:true}); D.run("grCameOpen('all'); grCameGo()"); ok("Dad can do it from his page", D.gate===0&&names(D.d().g.items)==="");
  const E=world(); E.run("grBig=true"); ok("Store mode keeps its own Checkout", E.run("grCameBtnHTML('all')")==="");
}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

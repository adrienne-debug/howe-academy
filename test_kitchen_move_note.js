/* ➡ KITMVNOTE — moving a dinner names the typed lunch it leaves behind (2026-12-27).   run: node test_kitchen_move_note.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,500)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("function "+name+"("); if(a<0) throw new Error("missing "+name); let i=src.indexOf("{",a), d=0, j=i; for(;j<src.length;j++){ if(src[j]==="{")d++; else if(src[j]==="}"){ d--; if(!d) break; } } return src.slice(a,j+1); };
const line=s=>{ const i=src.indexOf(s); return src.slice(i,src.indexOf("\n",i)+1); };
const PLAN={"2026-12-27":{mid:"spag"},"2026-12-28":{mid:"taco",l:{txt:"Leftover spaghetti"}},"2026-12-29":{l:{txt:"Turkey sandwiches"},s:{txt:"Taco dip"}}};
const run=(plan,call,yes)=>{ let msg=null, writes=[]; const ctx={console,JSON,Object,Array,String,RegExp,Date,db:{ref:p=>({update:v=>writes.push([p,v])})},HA_LS:{setItem(){}},_todayStr:()=>"2026-12-27",kitIsoPlus:(s,n)=>new Date(Date.parse(s+"T12:00:00Z")+n*864e5).toISOString().slice(0,10),gwParseDate:s=>new Date(s+"T12:00:00"),
    momHere:()=>true,_kioskD:()=>false,dadAwardOk:()=>false,confirm:m=>{ msg=m; return !!yes; },mwToast(){},renderAll(){},kitPrepDone:{},kitMeals:{spag:{name:"Spaghetti and Meatballs"},taco:{name:"Taco Night"}},kitPlan:JSON.parse(J(plan))};
  vm.createContext(ctx); vm.runInContext(line("const KIT_MOVE_NAMES=")+["kitEatGate","_kitRefresh","_kitMvGet","_kitMvFixed","kitMoveChain","kitMoveForward"].map(fn).join("\n")+src.slice(src.indexOf("const KIT_MVN_STOP"),src.indexOf("// KITMVNOTE_END")),ctx); vm.runInContext(call,ctx); return {msg,writes,plan:ctx.kitPlan}; };
{ const r=run(PLAN,"kitMoveForward('2026-12-27','d')");
  ok("Monday's “Leftover spaghetti” is named before she taps OK", /Monday’s lunch says “Leftover spaghetti”\. It stays there/.test(r.msg), r.msg);
  ok("a dinner that slides along behind it is checked too", /Tuesday’s snack says “Taco dip”/.test(r.msg));
  ok("a lunch that has nothing to do with it isn't mentioned", !/Turkey/.test(r.msg));
  ok("Cancel writes nothing", r.writes.length===0); }
{ const r=run(PLAN,"kitMoveForward('2026-12-27','d')",true); ok("OK moves the dinners and leaves her words alone", r.plan["2026-12-28"].mid==="spag"&&r.plan["2026-12-28"].l.txt==="Leftover spaghetti"&&!Object.keys(r.writes[0][1]).some(k=>/\/[bls]$/.test(k)), r.writes); }
{ const r=run(PLAN,"kitMoveForward('2026-12-28','all')"); ok("moving the whole day takes the lunch along, so it isn't named", !/Leftover spaghetti/.test(r.msg), r.msg); }
{ const p=JSON.parse(J(PLAN)); delete p["2026-12-28"].l; delete p["2026-12-29"].s; const r=run(p,"kitMoveForward('2026-12-27','d')"); ok("nothing to name → the question reads as it always did", /The order stays the same\.$|the order stays the same\.$/.test(r.msg), r.msg); }
{ const r=run(PLAN,"kitMoveForward('2026-12-28','l')"); ok("moving only a lunch says nothing about dinners", !/ says /.test(r.msg)); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

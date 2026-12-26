/*
 * 📝 DADTODO (her words 2026-12-26: "The laundry … to-do list … has moms on here. He wouldn't need to see moms."). Dad's 🏡 My day keeps his own
 * and the "Mom or Dad" laundry to-dos; Mom's Day and Household ▸ Laundry keep everyone's.      run: node test_dad_laundry_todo.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,400)+")":"")); } };
const cut=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j); };
const D="2026-12-08", iso=ms=>{ const d=new Date(ms); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const T=(text,who)=>Object.assign({text,day:D,at:1},who?{who}:{});
function mk(todo){ const w=[], ctx={console,HA_LS:{getItem:()=>null,setItem(){}},db:{ref:p=>({update:v=>w.push([p,v]),set:v=>w.push([p,v])})},_lbWrite:()=>true,momHere:()=>false,_kioskD:()=>true,laundryData:{},
    calendarData:{},ROSTER:["ava","ben"],KID_NAME:{ava:"Ava",ben:"Ben"},cap:s=>s,_hhIsoLocal:iso,esc:s=>String(s==null?"":s),hhRender(){},mwToast(){},document:{getElementById:()=>null},laundryTimesEditorHTML:()=>"",tab:"moms-plan"};
  vm.createContext(ctx); const i=src.indexOf("function mdCardLaundry("), j=src.indexOf("\n}\n",i)+2;
  vm.runInContext(cut("// LAUNDRYLINE_START","// LAUNDRYLINE_END")+"\n"+src.slice(i,j)+"\nllToday=function(){ return '"+D+"'; }; laundryLine="+JSON.stringify({asOf:D,todo})+";",ctx);
  return {h:e=>vm.runInContext(e,ctx),w}; }
const c=mk({a:T("Mom job","mom"),b:T("Dad job","dad"),c:T("Shared job","both"),d:T("Ava job","ava"),e:T("Old job")});
const dad=c.h("llMyDayLaundryHTML('dad')"), mom=c.h("llMyDayLaundryHTML('mom')"), all=["Mom job","Dad job","Shared job","Ava job","Old job"], seen=h=>all.filter(t=>h.indexOf(t)>=0).join();
ok("Dad's My day: his, the shared one, and one with no name on it; not Mom's or a kid's", seen(dad)==="Dad job,Shared job,Old job", seen(dad));
ok("Mom's My day still has every one", seen(mom)===all.join(), seen(mom));
ok("the plain list (Household ▸ Laundry) still has every one", seen(c.h("llTdListHTML()"))===all.join());
ok("＋ To-do is still on his page", /llTdOpenToggle\(\)/.test(dad));
c.h("llTdToggle('c')"); ok("a tick is still the one targeted write", c.w.length===1&&JSON.stringify(c.w[0][1])===JSON.stringify({"todo/c/done":D}), c.w);
{ const e=mk({a:T("Mom job","mom")}), h=e.h("llMyDayLaundryHTML('dad')"); ok("only Mom's on the list: his says nothing on it", h.indexOf("Mom job")<0&&/Nothing on the list/.test(h), h); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

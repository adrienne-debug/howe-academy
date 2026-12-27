// SWSITE — sites on one web address keep separate offline copies (2026-12-27). Runs the real sw.js for two folders against ONE shared
// fake cache store, the way a browser shares it across adrienne-debug.github.io.   run: node test_sw_site.js
const fs=require("fs"), path=require("path"), sw=fs.readFileSync(process.env.HA_SW||path.join(__dirname,"sw.js"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ✓ "+n); } else { fail++; console.log("  ✗ "+n+(x!==undefined?"  → "+JSON.stringify(x):"")); } };
const O="https://adrienne-debug.github.io", store={}, net={up:true};
const caches={ open:async n=>{ const c=store[n]=store[n]||{}; return {put:async(k,v)=>{ c[k]=v; },match:async k=>c[k]}; }, keys:async()=>Object.keys(store), delete:async n=>delete store[n] };
function site(folder){
  const h={}, self={addEventListener:(t,f)=>{ h[t]=f; },skipWaiting(){},clients:{claim:async()=>{}},registration:{scope:O+folder}};
  const f=async req=>{ if(!net.up) throw new Error("offline"); const r={ok:true,text:folder+" "+new URL(req.url).pathname.split("/").pop(),headers:{get:()=>folder},body:{cancel(){}}}; r.clone=()=>r; return r; };
  new Function("self","caches","fetch","URL","Response",sw)(self,caches,f,URL,{error:()=>({text:"ERR"})});
  const get=async(file,extra)=>{ let p; h.fetch({request:Object.assign({url:O+folder+file,method:"GET",mode:"cors",destination:"script"},extra||{}),respondWith:x=>{ p=x; }}); const r=await p; await new Promise(r=>setTimeout(r,0)); return r.text; };
  return { page:()=>get("",{mode:"navigate",destination:"document"}), cfg:()=>get("family-config.js"), lazy:()=>get("house.js"), activate:async()=>{ let p; h.activate({waitUntil:x=>{ p=x; }}); await p; } };
}
(async()=>{
  store["ha-shell-v1"]={"ha-index-fallback":{text:"an older site's page"}}; store["something-else"]={x:1};
  const howe=site("/howe-academy/"), fam=site("/howe-academy-families/");
  store["ha-shell-v0:/howe-academy/"]={}; store["ha-shell-v0:/howe-academy-families/"]={};
  await howe.activate();
  ok("a new worker clears its own older copy only", !store["ha-shell-v0:/howe-academy/"]&&!!store["ha-shell-v0:/howe-academy-families/"]&&!!store["ha-shell-v1"]&&!!store["something-else"], Object.keys(store));
  await howe.page(); await howe.cfg(); await howe.lazy(); await fam.activate(); await fam.page(); await fam.cfg(); await fam.lazy(); await fam.activate();
  net.up=false;
  const h=[await howe.page(),await howe.cfg(),await howe.lazy()], f=[await fam.page(),await fam.cfg(),await fam.lazy()];
  ok("offline, the Howe app opens as itself after another site was opened: page, family file, lazy file", h.every(x=>x.indexOf("/howe-academy/ ")===0), h);
  ok("…and the families' site opens as itself", f.every(x=>x.indexOf("/howe-academy-families/ ")===0), f);
  ok("the older sites' shared copy is untouched", store["ha-shell-v1"]["ha-index-fallback"].text==="an older site's page");
  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})();

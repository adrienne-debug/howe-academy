// HQ Dad star code + Reflex Settings row are per-family (her catch 2026-10-03: Burris + Dewalt
// showed Howe's own code and a Reflex row). Run: node test_hq_family_scope.js
const fs=require("fs"); const src=fs.readFileSync(__dirname+"/index.html","utf8");
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.log("FAIL "+m);} else console.log("ok   "+m); };
const a=src.indexOf("const HQ_SCREENS=["), b=src.indexOf("function _hqGroup(");
const block=src.slice(a,b);
// DSTARTDB 2026-12-02: before — the retired Dad starter's digits were written here; now found by hash (never printed)
const OLD=(() => { const c = require("crypto"); for (let i = 0; i < 10000; i++) { const d = String(i).padStart(4, "0"); if (c.createHash("sha256").update("howe-builtin-dad:" + d).digest("hex") === "9689ade0f172cc4afbdbdd0c5c7cbba3635e06a266ea801d396bfd2aa0cbfbe1") return d; } return null; })();
ok(!!OLD&&!new RegExp(OLD).test(block.replace(/\/\/[^\n]*/g,"")),"no hardcoded Howe star code in HQ screens");
function card(pin){
  const f=new Function("DAD_PIN","hqBaseUrl","pageOn","esc",block+";return hqLinksCard();");
  return f(pin,()=>"https://x/",()=>true,s=>String(s).replace(/</g,"&lt;"));
}
ok(card("4321").includes("Star code: set, change it in PIN Settings")&&!card("4321").includes("4321"),"says the family's own Dad code is set, never its digits");   // DADHIDE 2026-12-26: before — "Star code: 4321"
ok(card("").includes("Star code: off"),"blank Dad code reads off");
ok(!card("4321").includes(OLD),"never shows the retired Howe code for another code");
const r=src.indexOf('<div class="rules-label">Reflex max');
ok(r>0&&src.slice(r-60,r).includes("if(HA_IS_HOWE) h+="),"Reflex max row gated on HA_IS_HOWE");
if(fail){console.log(fail+" failed");process.exit(1);} console.log("all passed");

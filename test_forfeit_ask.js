/*
 * ⭐ FORFEITASK — a day's stars are forfeited only when the server holds no claim (2026-12-27). A tablet that slept through a child's claim used
 * to write "forfeited" over it. The control is the tree with FORFEITASK taken out.   run: node test_forfeit_ask.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"), OUT=require("./test_fixtures/forfeit_ask_out.js"), before=OUT.out(src);
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,400)+")":"")); } };
const cut=(s,a,b)=>{ const i=s.indexOf(a), j=s.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return s.slice(i,j); };
const P="pointClaims/ana/week9/monday";
// tree = the server's records by path; mem = what this device heard; off = off line (its saves wait in q)
function dev(code,server,mem,o){ o=o||{}; const q=[], n={asks:0,sets:0}; const send=f=>{ if(d.off) q.push(f); else f(); };
  const c={Date,Object,parseInt,isNaN,WK:"week9",DAY_DT:{monday:"October 5",tuesday:"October 6"},PACE_KIDS:["ana"],pointClaims:mem,pointClaimsLoaded:o.loaded!==false,nowTs:()=>"now",getKidDayPoints:(k,x)=>x==="monday"?(o.earned==null?40:o.earned):0,
    db:{ref:p=>({set:v=>{ n.sets++; send(()=>{ server[p]=v; }); },transaction:(fn,cb)=>{ n.asks++; send(()=>{ const v=fn(server[p]||null); if(v!==undefined) server[p]=v; cb&&cb(null,v!==undefined,{val:()=>server[p]}); }); }})}};
  c.obSet=(p,v)=>c.db.ref(p).set(v); vm.createContext(c);
  const RD=Date; c.Date=class extends RD{ constructor(...a){ if(a.length) super(...a); else super(2026,9,8,9,0); } };
  vm.runInContext(cut(code,"function getPointClaim(kid,d){","function claimDayPoints(")+cut(code,"const FORFEIT_EPOCH=","// Wallet totals:"),c);
  const d={off:!!o.off,n,mem:()=>c.pointClaims.ana.week9.monday,sweep:()=>vm.runInContext("forfeitSweep()",c),back(){ d.off=false; while(q.length) q.shift()(); }}; return d; }
console.log("1. a tablet asleep when the child claimed and Mom approved");
{ const cashed={status:"cashed",earned:40}; const a={[P]:cashed}, b={[P]:cashed};
  const o=dev(before,a,{},{off:true}); o.sweep(); o.back(); ok("before: the approved stars became forfeited (the bug)", a[P].status==="forfeited",a[P]);
  const n=dev(src,b,{},{off:true}); n.sweep(); n.sweep(); n.sweep(); n.back(); ok("now: Mom's approval stands", b[P]===cashed,b[P]); ok("…and the tablet shows it too", n.mem().status==="cashed",n.mem()); ok("asked once, however often the page is drawn", n.n.asks===1&&n.n.sets===0,n.n); }
console.log("2. a day nobody claimed is forfeited as before");
{ const a={}, b={}; dev(before,a,{}).sweep(); dev(src,b,{}).sweep(); ok("the same record", b[P]&&JSON.stringify(a)===JSON.stringify(b),[a,b]); }
console.log("3. nothing is asked when there is nothing to do");
{ const s={}; let d=dev(src,s,{ana:{week9:{monday:{status:"claimed"}}}}); d.sweep(); ok("this device knows the claim", d.n.asks===0);
  d=dev(src,s,{},{earned:0}); d.sweep(); ok("no stars earned", d.n.asks===0); d=dev(src,s,{},{loaded:false}); d.sweep(); ok("claims not heard yet", d.n.asks===0&&!s[P]); }
ok("taken out: no FORFEITASK left, and taking it out again changes nothing", !/FORFEITASK|_forfeitIfNone/.test(before)&&OUT.out(before)===before);
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

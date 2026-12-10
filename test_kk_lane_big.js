/*
 * 🧭 KKLANEBIG — Mom's and Dad's lanes on the General Console are the kids' size (Andrew's ask 2026-12-09: "on the general console
 * can we make moms and dads the same font size as kids"). Sizes only: the lane is drawn (renderKioskPerson, sliced out of
 * index.html and run on a made-up list) and its sizes are compared with what ✅ My Lists gives a kid's row (.kc-big).
 *   run: node test_kk_lane_big.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,400)+")":"")); } };
const fn=name=>{ const i=src.indexOf("function "+name+"("); if(i<0) throw new Error("missing "+name); let d=0; for(let k=src.indexOf("{",i);k<src.length;k++){ if(src[k]==="{") d++; else if(src[k]==="}"&&--d===0) return src.slice(i,k+1); } throw new Error("unbalanced "+name); };
ok("the block is marked, once, right above renderKioskPerson",src.split("// KKLANEBIG_START").length===2&&/\/\/ KKLANEBIG_END\nfunction renderKioskPerson\(\)\{/.test(src));
// the kids' sizes, read from the stylesheet
const num=(re)=>{ const m=re.exec(src); return m?+m[1]:null; };
const K={name:num(/\.kc-big \.sl-slot-name\{font-size:(\d+)px;font-weight:700\}/), box:num(/\.kc-big \.sl-checkbox\{width:(\d+)px!important/), tick:num(/\.kc-big \.sl-checkbox\{[^}]*font-size:(\d+)px!important/), pad:num(/\.kc-big \.sl-check-row\{padding:(\d+)px;/), gap:num(/\.kc-big \.sl-check-row\{[^}]*gap:(\d+)px/)};
ok("(a kid's My Lists row: 19px bold words, a 38px box with a 20px tick, 14px padding and gap)",K.name===19&&K.box===38&&K.tick===20&&K.pad===14&&K.gap===14,K);
const kDone=num(/<div style="font-size:(\d+)px;font-weight:800;color:#374151">'\+doneN\+' of '\+slots\.length\+' lists done<\/div>/);
ok("(a kid's \"N of M lists done\" is 15px bold)",kDone===15,kDone);
function draw(who,defs,done){
  const el={style:{},innerHTML:""}, toggled=[];
  const lane={all:()=>defs,doneOn:(iso,id)=>!!done[id],toggle:id=>toggled.push(id),title:who==="dad"?"Dad's chores":"My chores",color:"#123456"};
  const ctx={document:{getElementById:id=>id==="kiosk-mom"?el:{style:{}}},_kioskR:()=>true,kkWho:who,kkLane:()=>lane,_todayStr:()=>"2026-11-09",mdTodayName:()=>"monday",
    cadDueOn:()=>true,MC_SLOT_ORDER:["morning","afternoon"],MC_SLOTS:{morning:{ic:"A",nm:"Morning"},afternoon:{ic:"B",nm:"Afternoon"}},mcSlotOf:d=>d.slot||"",esc:s=>String(s),kkTouch:()=>{}};
  vm.createContext(ctx); vm.runInContext(fn("renderKioskPerson")+"\n"+fn("kkPersonToggle"),ctx);
  ctx.renderKioskPerson(); return {h:el.innerHTML,ctx,toggled,el};
}
for(const who of ["mom","dad"]){
  const r=draw(who,{a:{label:"Wipe the counters",slot:"morning",ts:1},b:{label:"Start the wash",slot:"afternoon",ts:2},c:{label:"Water the plants",ts:3}},{b:true}), h=r.h;
  const rows=h.match(/<div onclick="kkPersonToggle\('[a-c]'\)"[^>]*>/g)||[];
  ok(who+": three rows, each still one tap (kkPersonToggle)",rows.length===3&&r.el.style.display==="block",rows);
  ok(who+": a row's padding and gap are the kids'",rows.every(x=>x.indexOf("gap:"+K.gap+"px;padding:"+K.pad+"px;")>0),rows[0]);
  ok(who+": the box is the kids' size with the kids' tick",(h.match(new RegExp('<div style="width:'+K.box+'px;height:'+K.box+'px;flex:0 0 auto;border-radius:9px;[^"]*font-size:'+K.tick+'px;font-weight:800">','g'))||[]).length===3);
  ok(who+": a chore's words are the kids' size, bold — done or not",(h.match(new RegExp('<div style="font-size:'+K.name+'px;font-weight:700;(text-decoration:line-through;opacity:.5)?">(Wipe the counters|Start the wash|Water the plants)</div>','g'))||[]).length===3,h.slice(0,300));
  ok(who+": \"1 of 3 done today\" is the size of the kids' \"N of M lists done\"",h.indexOf('<div style="font-size:'+kDone+'px;font-weight:800;color:#374151;margin-top:2px">1 of 3 done today</div>')>0);
  ok(who+": the headings (Morning, Afternoon, Ongoing) are there, 15px",(h.match(/font-size:15px;font-weight:800;color:var\(--muted\);letter-spacing:\.04em">(A MORNING|B AFTERNOON|ONGOING)<\/div>/g)||[]).length===3);
  ok(who+": no small text is left in the lane (nothing under 15px)",(h.match(/font-size:(\d+)px/g)||[]).every(x=>+x.replace(/\D/g,"")>=15),h.match(/font-size:(\d+)px/g));
  r.ctx.kkPersonToggle("a"); ok(who+": a tap still ticks through the lane's own toggle",r.toggled.join()==="a");
  const e=draw(who,{},{}).h; ok(who+": an empty day's line is the kids' text size too",/font-size:19px;font-weight:700;color:var\(--muted\)">Nothing on your list today/.test(e),e);
}
{ const f=fn("renderKioskPerson").replace(/\/\/[^\n]*/g,"");
  ok("the lane still writes nothing of its own",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.push\(/.test(f));
  ok("drawn on the console only, as before",/if\(!_kioskR\(\)\|\|!kkWho\)\{ el\.style\.display="none"; return; \}/.test(f)); }
ok("no \u{1F500} anywhere in index.html",src.indexOf("\u{1F500}")<0);
console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);

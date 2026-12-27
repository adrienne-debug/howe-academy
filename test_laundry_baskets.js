/*
 * 🧺 LAUNDRY_BASKETS — one "Baskets" row on Home Base's 🫧 Machines now (her ask 2026-11-29: once loads are in a basket or folded but not
 * put up, a full row each "gets really cluttered and crowded. And overwhelming for me and my husband" — "maybe just call it the basket";
 * her yes 2026-11-30 to the hub's mock-up).
 *   • 🏡 My day (llMyDayLaundryHTML → mdCardLaundry bare): loads at basket / fold leave the full rows and sit as name chips in ONE row —
 *     "To fold" (basket) · "Put away" (fold). Machine loads keep their full rows. Household ▸ Laundry is unchanged.
 *   • A chip never moves a load: a tap opens that load's usual full row (the same row code) under the strip, one at a time; screen only.
 *   • The row's 🔴 needs-you light shows on the chip exactly when the full row would show it.
 * Runs the real LAUNDRYLINE, LAUNDRY_NUDGE, LAUNDRY_NOWONE, CHOREUNDO, LAUNDRYEDIT, LAUNDRY_STAGEROW, LAUNDRY_BASKETS, mdCardLaundry,
 * hhLaundryHTML and esc on a made-up family. Every write is recorded; nothing touches Firebase.
 * run: node test_laundry_baskets.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,700)+")":"")); } };
const fn=name=>{ const i=src.indexOf("function "+name+"("); if(i<0) throw new Error("missing "+name); let d=0; for(let k=src.indexOf("{",i);k<src.length;k++){ if(src[k]==="{") d++; else if(src[k]==="}"&&--d===0) return src.slice(i,k+1); } throw new Error("unbalanced "+name); };
const cut=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j); };
const LCONST=cut("const LAUNDRY_STAGES=","const LAUNDRY_STALE_MIN");
const LTIMES=cut("// 🧺 LAUNDRYTIMES (her ask","function laundryEditToggle(");
const LL=cut("// LAUNDRYLINE_START","// LAUNDRYLINE_END"), NUDGE=cut("// LAUNDRY_NUDGE_START","// LAUNDRY_NUDGE_END"), SYNC=cut("// LAUNDRY_SYNC_START","// LAUNDRY_SYNC_END");
const MS=cut("// MOMSCHED_LAUNDRY_START","// MOMSCHED_LAUNDRY_END"), CU=cut("// CHOREUNDO_START","// CHOREUNDO_END");
const LE=cut("// LAUNDRYEDIT_START","// LAUNDRYEDIT_END"), SR=cut("// LAUNDRY_STAGEROW_START","// LAUNDRY_STAGEROW_END");
const NOW1=cut("// LAUNDRY_NOWONE_START","// LAUNDRY_NOWONE_END"), BK=cut("// LAUNDRY_BASKETS_START","// LAUNDRY_BASKETS_END");
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const TUE="2026-10-27", NOW=new Date(TUE+"T15:00").getTime(), H=3600000;
// A made-up family's loads: two in machines, two in the basket (to fold), one folded (put away). The light (3 hours, laundryFoldHrs) is on
// for "Dog stuff" (4 h in the basket) and "Beach towels" (5 h folded), off for "Kitchen rags" (1 h).
const LOADS=()=>({
  lW:{label:"Wool socks",stage:"washer",ts:NOW-20*60000},
  lD:{label:"Play clothes",stage:"dryer",ts:NOW-30*60000},
  lG:{label:"Dog stuff",stage:"basket",ts:NOW-4*H},
  lR:{label:"Kitchen rags",stage:"basket",ts:NOW-1*H},
  lT:{label:"Beach towels",stage:"fold",ts:NOW-5*H}});
const MIDS=["lW","lD"], TOFOLD=["lG","lR"], AWAY=["lT"], BIDS=TOFOLD.concat(AWAY);
// who: "mom" (Mom mode) · "dad" (Dad's own link: momHere() false, _kioskD() true) · "kid" (neither). old: the card as it was before
// LAUNDRY_BASKETS (the block's functions taken away — mdCardLaundry's hook is typeof-guarded, so this IS today's card).
function mk(o){
  o=o||{}; const writes=[], ls={}, toasts=[], renders=[], who=o.who||"mom";
  const ctx={console,Object,Array,String,Number,parseInt,isNaN,Math,JSON,RegExp,
    HA_LS:{getItem:k=>(k in ls)?ls[k]:null,setItem:(k,v)=>{ ls[k]=v; }},
    db:{ref:p=>({update:v=>writes.push(["update",p,JSON.parse(JSON.stringify(v))]),set:v=>writes.push(["set",p,JSON.parse(JSON.stringify(v))]),remove:()=>writes.push(["rm",p])})},
    _dryRun:()=>false, momHere:()=>who==="mom", _kioskD:()=>who==="dad", laundryData:o.loads||LOADS(),
    calDateForWeekDay:d=>({tuesday:TUE})[d]||null, day:"tuesday", _todayDay:"tuesday", tab:"moms-plan", renderAll:()=>renders.push("all"), renderMomsPlan:()=>renders.push("plan"),
    document:{getElementById:id=>(id==="content")?{}:null}, calendarData:{holidays:{},vacations:{},kidOverrides:{}}, calNormDate:s=>s, rtStepsFor:()=>[], checked:{},
    ROSTER:["avery","blake"], KID_NAME:{avery:"Avery",blake:"Blake"}, cap:s=>s.charAt(0).toUpperCase()+s.slice(1),
    _hhIsoLocal:ms=>iso(new Date(ms)), hhRender:()=>{}, mwToast:m=>toasts.push(m), mwTodayIso:()=>TUE, coSchoolEnd:()=>975,
    toMin:()=>null, fromMin:m=>String(m), laundryAirDryHours:()=>8, laundryTimesEditorHTML:()=>"", confirm:()=>true,
    writes, ls, toasts, renders};
  class FakeDate extends Date { constructor(...a){ if(a.length) super(...a); else super(NOW); } static now(){ return NOW; } }
  ctx.Date=FakeDate;
  vm.createContext(ctx);
  vm.runInContext(LCONST+"\n"+LTIMES+"\n"+LL+"\n"+NUDGE+"\n"+SYNC+"\n"+MS+"\n"+CU+"\n"+LE+"\n"+SR+"\n"+NOW1+"\n"+BK+"\n"+fn("esc")+"\n"+fn("_lbQ")+"\n"+fn("_lbWrite")+"\n"+fn("laundrySince")
    +"\n"+fn("laundryAdvance")+"\n"+fn("laundryAdvanceLabel")+"\n"+fn("laundryDel")+"\n"+fn("mdCardLaundry")+"\n"+fn("hhLaundryHTML")
    +"\nlaundryTimes={wash:50,dry:60,grace:5};laundryBlockMins={move:5,fold:15};",ctx);
  vm.runInContext("llToday=function(){ return '"+TUE+"'; }; llNowMin=function(){ return 600; }; laundryLine={};",ctx);
  if(o.old) vm.runInContext("lbRows=undefined; lbToggle=undefined;",ctx);
  ctx.get=e=>vm.runInContext(e,ctx); return ctx;
}
const HB="mdCardLaundry(true,true,true)";   // what llMyDayLaundryHTML draws for Machines now (Mom's and Dad's 🏡 My day)
const count=(h,s)=>h.split(s).length-1;
const ROW='<div style="display:flex;align-items:center;gap:8px;padding:7px 10px;background:#f8fafc;border-left:3px solid #2563eb;border-radius:8px;margin-bottom:6px;flex-wrap:wrap">';
// The full row that carries load id's → button: from its opening div to its balanced close.
function rowOf(h,id){ const a=h.indexOf("laundryAdvance('"+id+"')"); if(a<0) return null; const s=h.lastIndexOf(ROW,a); if(s<0) return null;
  let d=0; const re=/<div\b|<\/div>/g; re.lastIndex=s; let m; while((m=re.exec(h))){ d+=m[0]==="</div>"?-1:1; if(!d) return h.slice(s,m.index+6); } return null; }
function strip(h){ const s=h.indexOf('<div class="lb-row"'); if(s<0) return null; let d=0; const re=/<div\b|<\/div>/g; re.lastIndex=s; let m; while((m=re.exec(h))){ d+=m[0]==="</div>"?-1:1; if(!d) return h.slice(s,m.index+6); } return null; }
const chipOf=(st,id)=>{ const i=st.indexOf("lbToggle('"+id+"')"); if(i<0) return null; const a=st.lastIndexOf("<button",i), b=st.indexOf("</button>",i); return st.slice(a,b+9); };

console.log("1. Home Base: basket / folded loads leave the full rows for one Baskets row");
for(const who of ["mom","dad"]){ const W=who==="mom"?"Mom":"Dad";
  const c=mk({who}), h=c.get(HB), st=strip(h);
  ok(W+": one 🧺 Baskets row under 🫧 Machines now", count(h,'class="lb-row"')===1&&!!st&&/🧺 Baskets/.test(st)&&h.indexOf("🫧 Machines now")<h.indexOf("lb-row"));
  ok(W+": machine loads keep their full rows (→ button, stage buttons)", MIDS.every(id=>count(h,"laundryAdvance('"+id+"')")===1&&new RegExp("ldsrJump\\('"+id+"','").test(rowOf(h,id))), MIDS.map(id=>count(h,"laundryAdvance('"+id+"')")));
  ok(W+": the Baskets row sits under the machine rows", MIDS.every(id=>h.indexOf("laundryAdvance('"+id+"')")<h.indexOf("lb-row")));
  ok(W+": no full row for a basket / folded load", BIDS.every(id=>h.indexOf("laundryAdvance('"+id+"')")<0&&h.indexOf("ldsrJump('"+id+"'")<0&&h.indexOf("laundryDel('"+id+"')")<0), BIDS.map(id=>h.indexOf("laundryAdvance('"+id+"')")));
  ok(W+": one chip per basket / folded load, carrying its name", BIDS.every(id=>count(st,"lbToggle('"+id+"')")===1&&chipOf(st,id).indexOf(c.get("laundryData."+id+".label")+"</button>")>0));
  const iF=st.indexOf(">To fold<"), iA=st.indexOf(">Put away<");
  ok(W+": \"To fold\" holds the basket loads, then \"Put away\" the folded ones", iF>0&&iA>iF&&TOFOLD.every(id=>{ const i=st.indexOf("lbToggle('"+id+"')"); return i>iF&&i<iA; })&&AWAY.every(id=>st.indexOf("lbToggle('"+id+"')")>iA), [iF,iA]);
  ok(W+": To fold is amber, Put away green", /color:#92400e">To fold</.test(st)&&/color:#166534">Put away</.test(st)&&/background:#fffbeb;color:#92400e/.test(chipOf(st,"lR"))&&/background:#f0fdf4;color:#166534/.test(chipOf(st,"lT")));
}
{ const c=mk(), h=c.get(HB), st=strip(h), size=b=>/padding:2px 8px;border-radius:8px;font-size:10.5px;font-weight:800;cursor:pointer;white-space:nowrap;font-family:'DM Sans',sans-serif;/.test(b);
  const stage=/<button onclick="event\.stopPropagation\(\);ldsrJump\('lW','dryer'\)"[^>]*>/.exec(h);
  ok("a chip is the size of a stage chip (the same button maker, _ldsrBtn: 10.5px, 2px 8px)", !!stage&&size(stage[0])&&BIDS.every(id=>size(chipOf(st,id))));
  ok("the chips wrap", /class="lb-row" style="[^"]*flex-wrap:wrap/.test(st));
}

console.log("2. Household ▸ Laundry is unchanged for the same data");
for(const who of ["mom","dad","kid"]){
  const n=mk({who}), o=mk({who,old:true});
  ok(who+": hhLaundryHTML() is exactly today's", n.get("hhLaundryHTML()")===o.get("hhLaundryHTML()"));
  ok(who+": Household's card (mdCardLaundry(true,false,true)) is exactly today's, every load a full row, no Baskets row", (()=>{ const a=n.get("mdCardLaundry(true,false,true)"); return a===o.get("mdCardLaundry(true,false,true)")&&a.indexOf("lb-row")<0&&MIDS.concat(BIDS).every(id=>count(a,"laundryAdvance('"+id+"')")===1); })());
  n.get("lbToggle('lG')");
  ok(who+": a chip opened on Home Base changes nothing on Household", n.get("hhLaundryHTML()")===o.get("hhLaundryHTML()"));
  ok(who+": the plain card (mdCardLaundry(false,false,false)) is today's too", mk({who}).get("mdCardLaundry(false,false,false)")===o.get("mdCardLaundry(false,false,false)"));
}
ok("hhLaundryHTML draws the card with bare off; llMyDayLaundryHTML with bare on", /mdCardLaundry\(true,false,true\)/.test(fn("hhLaundryHTML"))&&/mdCardLaundry\(true,true,true,who\)/.test(fn("llMyDayLaundryHTML")));

console.log("3. A chip tap opens that load's row — and writes nothing");
{ const c=mk(), before=JSON.stringify(c.get("laundryData")), lsBefore=JSON.stringify(c.ls);
  ok("closed to start: no open row", c.get("lbOpenId")===null);
  c.get("lbToggle('lG')"); const h=c.get(HB), st=strip(h);
  ok("lbToggle: no Firebase write, nothing in localStorage, the loads untouched", c.writes.length===0&&JSON.stringify(c.ls)===lsBefore&&JSON.stringify(c.get("laundryData"))===before&&c.toasts.length===0, c.writes);
  ok("…and the card is drawn again (the stage row's _leRe)", c.renders.length===1, c.renders);
  ok("the open load's full row is right under the Baskets row", count(h,"laundryAdvance('lG')")===1&&h.indexOf(st)+st.length===h.indexOf(rowOf(h,"lG")));
  ok("its chip still shows (filled in), the others not open", count(st,"lbToggle('lG')")===1&&/background:#d97706;color:#fff/.test(chipOf(st,"lG"))&&!/color:#fff/.test(chipOf(st,"lR")));
  c.get("lbToggle('lT')"); const h2=c.get(HB);
  ok("one open at a time: Beach towels opens, Dog stuff closes", count(h2,"laundryAdvance('lT')")===1&&count(h2,"laundryAdvance('lG')")===0&&/background:#16a34a;color:#fff/.test(chipOf(strip(h2),"lT")));
  c.get("lbToggle('lT')"); const h3=c.get(HB);
  ok("a second tap closes it", c.get("lbOpenId")===null&&BIDS.every(id=>count(h3,"laundryAdvance('"+id+"')")===0));
  ok("still nothing written after four taps, nothing in localStorage", c.writes.length===0&&JSON.stringify(c.ls)===lsBefore&&JSON.stringify(c.get("laundryData"))===before);
  const st0=strip(mk().get(HB)), clicks=(st0.match(/onclick="[^"]*"/g)||[]);
  ok("every tap in the Baskets row is lbToggle only (never laundryAdvance / laundryBack / ldsrJump / laundryDel)", clicks.length===BIDS.length&&clicks.every(x=>/^onclick="event\.stopPropagation\(\);lbToggle\('[^']+'\)"$/.test(x)), clicks);
  const B=fn("lbRows")+fn("lbToggle")+fn("lbIsBasket");
  ok("the block's functions write nothing (no db / ref / localStorage / laundryAdvance / laundryBack)", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage|laundryAdvance|laundryBack|ldsrJump|laundryDel/.test(B));
}

console.log("4. The opened row is today's row for that load — same controls, same gates");
for(const who of ["mom","dad","kid"]){
  const o=mk({who,old:true}).get(HB);
  for(const id of BIDS){ const c=mk({who}); c.get("lbToggle('"+id+"')"); const r=rowOf(c.get(HB),id), r0=rowOf(o,id);
    ok(who+": "+id+"'s opened row = today's row, byte for byte", !!r&&r===r0, [r&&r.slice(0,200),r0&&r0.slice(0,200)]); }
  const c=mk({who}); c.get("lbToggle('lG')"); const r=rowOf(c.get(HB),"lG");
  if(who==="mom") ok("Mom: ↩︎ back, stage buttons, ✎ Edit, ✕ in the opened row", /laundryBack\('lG'\)/.test(r)&&/ldsrJump\('lG','dryer'\)/.test(r)&&/laundryEditLoad\('lG'\)/.test(r)&&/laundryDel\('lG'\)/.test(r));
  if(who==="dad") ok("Dad (his link): stage buttons and ✕, no ✎ Edit — as today", /ldsrJump\('lG','dryer'\)/.test(r)&&!/laundryEditLoad/.test(r)&&/laundryDel\('lG'\)/.test(r));
  if(who==="kid") ok("a viewer with neither: no stage buttons — as today", !/ldsrJump|ldsrMenuOpen/.test(r)&&/laundryAdvance\('lG'\)/.test(r));
}
{ const c=mk(); c.get("lbToggle('lR')"); c.get("ldsrJump('lR','fold')");
  const w=c.writes.filter(x=>x[1]==="laundry/lR");
  ok("a fix from the opened row is the same targeted write the row makes today (laundry/lR {ts,stage:'fold'})", w.length===1&&JSON.stringify(w[0])===JSON.stringify(["update","laundry/lR",{ts:NOW,stage:"fold"}]), c.writes);
  const h=c.get(HB), st=strip(h);
  ok("…the load's chip moves to Put away and its row stays open (still waiting)", st.indexOf("lbToggle('lR')")>st.indexOf(">Put away<")&&count(h,"laundryAdvance('lR')")===1&&c.get("lbOpenId")==="lR");
}

console.log("5. The open row closes itself when its load moves on or is gone");
{ const c=mk(); c.get("lbToggle('lG')"); c.get("ldsrJump('lG','dryer')"); const h=c.get(HB);
  ok("a wrong tap fixed (back to the dryer): a full machine row again, no chip, closed", c.get("laundryData.lG.stage")==="dryer"&&c.get("lbOpenId")===null&&count(h,"laundryAdvance('lG')")===1&&h.indexOf("lbToggle('lG')")<0&&h.indexOf("laundryAdvance('lG')")<h.indexOf("lb-row"));
  c.get("lbToggle('lR')"); c.get("lbToggle('lR')");   // open, close
  c.get("lbToggle('lR')"); c.get("laundryBack('lR')"); const h2=c.get(HB);
  ok("↩︎ back from the basket: lands in the machine rows, the row closes", c.get("laundryData.lR.stage")!=="basket"&&c.get("lbOpenId")===null&&h2.indexOf("lbToggle('lR')")<0&&count(h2,"laundryAdvance('lR')")===1, c.get("laundryData.lR"));
}
{ const c=mk(); c.get("lbToggle('lT')"); c.get("laundryAdvance('lT')"); const h=c.get(HB);
  ok("put away (→ from folded): the load is gone, no chip, no row, closed", !c.get("laundryData.lT")&&c.get("lbOpenId")===null&&h.indexOf("'lT'")<0&&h.indexOf(">Put away<")<0);
}
{ const c=mk(); c.get("lbToggle('lG')"); c.get("laundryDel('lG')"); const h=c.get(HB);
  ok("✕ removed: gone from the card, closed", !c.get("laundryData.lG")&&c.get("lbOpenId")===null&&h.indexOf("'lG'")<0);
}
{ const c=mk(); c.get("lbToggle('lG')"); c.get("laundryAdvance('lG')"); const h=c.get(HB);
  ok("→ Folded from the basket: the chip moves to Put away, the row stays open (still waiting to be put away)", c.get("laundryData.lG.stage")==="fold"&&c.get("lbOpenId")==="lG"&&strip(h).indexOf("lbToggle('lG')")>strip(h).indexOf(">Put away<")&&count(h,"laundryAdvance('lG')")===1);
}

console.log("6. The 🔴 light: on the chip exactly when the full row shows it");
for(const who of ["mom","dad"]){
  const o=mk({who,old:true}).get(HB), st=strip(mk({who}).get(HB)), lit=id=>/laundry-light/.test(rowOf(o,id)), on=id=>/laundry-light/.test(chipOf(st,id));
  ok(who+": each chip's light = its old full row's light", BIDS.every(id=>lit(id)===on(id)), BIDS.map(id=>[id,lit(id),on(id)]));
  ok(who+": Dog stuff (4 h) and Beach towels (5 h folded) lit, Kitchen rags (1 h) not — the 3-hour fold clock", on("lG")&&on("lT")&&!on("lR"));
}
{ const c=mk(); c.get("laundryTimes.foldHrs=6"); const st=strip(c.get(HB));
  ok("her own fold hours (6): no chip lit", BIDS.every(id=>!/laundry-light/.test(chipOf(st,id))));
}

console.log("7. Empty groups and an empty row are not drawn");
{ const L=LOADS(); delete L.lT; const h=mk({loads:L}).get(HB), st=strip(h);
  ok("no folded loads: \"To fold\" only", /To fold/.test(st)&&!/Put away/.test(st));
  const L2=LOADS(); delete L2.lG; delete L2.lR; const st2=strip(mk({loads:L2}).get(HB));
  ok("no basket loads: \"Put away\" only", /Put away/.test(st2)&&!/To fold/.test(st2));
  const L3=LOADS(); BIDS.forEach(id=>delete L3[id]); const n3=mk({loads:L3}).get(HB), o3=mk({loads:LOADS(),old:true}); BIDS.forEach(id=>o3.get("delete laundryData."+id));
  ok("none in either: no Baskets row, the card exactly as today", n3.indexOf("lb-row")<0&&n3.indexOf("🧺 Baskets")<0&&n3===o3.get(HB));
  const L4=LOADS(); MIDS.forEach(id=>delete L4[id]); const h4=mk({loads:L4}).get(HB);
  ok("baskets but nothing in a machine: the card still shows, just the Baskets row", /🫧 Machines now/.test(h4)&&count(h4,'class="lb-row"')===1&&count(h4,"laundryAdvance(")===0&&!/Nothing running/.test(h4));
  ok("nothing at all: empty, as today", mk({loads:{}}).get(HB)===mk({loads:{},old:true}).get(HB));
}

console.log("8. Names are escaped");
{ const L=LOADS(); L.lG.label='<b>Dog & "stuff"</b>'; const st=strip(mk({loads:L}).get(HB)), ch=chipOf(st,"lG");
  ok("a chip's name goes through esc", ch.indexOf("&lt;b&gt;Dog &amp; &quot;stuff&quot;&lt;/b&gt;</button>")>0&&ch.indexOf("<b>Dog")<0, ch);
  const L2=LOADS(); L2["it's"]={label:"Odd id",stage:"basket",ts:NOW-H}; const st2=strip(mk({loads:L2}).get(HB));
  ok("an id with a quote is passed safely (_lbQ)", st2.indexOf("lbToggle('it\\'s')")>0);
}

console.log("9. A chip shows the load's name without its start stamp (\"if it was towels, it would say towels\")");
{ // the stamps exactly as the wash-today bin and the quick picks build them: " · "+_wtTime() / _qlTime() [+ " · started by Dad" / " · <name>"]
  const probe=mk(); probe.get(fn("_wtTime")+"\n"+fn("_qlTime")); const wt=probe.get("_wtTime()"), qt=probe.get("_qlTime()");
  ok("the real _wtTime / _qlTime give h:mm AM/PM (3:00 PM on the test clock)", /^3:00[  ]PM$/.test(wt)&&wt===qt, [wt,qt]);
  const C={
    s1:["💦 Towels · "+wt,"💦 Towels"],                                   // Mom started it (time only)
    s2:["💦 Towels · "+wt+" · started by Dad","💦 Towels"],               // Dad started it
    s3:["Swim gear · "+qt+" · Avery","Swim gear"],                        // a kid's quick pick
    s4:["💦 Rugs · 11:30 AM · started by Dad","💦 Rugs"],             // a browser that puts a narrow space before AM
    s5:["💦 Sheets (guest bed) · guest room · 9:05 AM","💦 Sheets (guest bed) · guest room"],   // its own " · " part before the stamp stays
    s6:["Blake's clothes · 1st","Blake's clothes · 1st"],                 // a twin's tag, no stamp: kept
    s7:["Dog stuff","Dog stuff"],                                         // no stamp: whole
    s8:["Bath mats · 7:58","Bath mats · 7:58"],                          // not a whole stamp: whole
    s9:["Swim bag · 9:15 AM · pool · 1st","Swim bag · 9:15 AM · pool · 1st"],   // a time with two more parts after it: not an end stamp, whole
    s10:["Swim bag · 9:15 AM practice","Swim bag · 9:15 AM practice"]};   // a time not at the very end: whole
  const L={lW:{label:"Wool socks",stage:"washer",ts:NOW-20*60000}}; Object.keys(C).forEach((k,i)=>{ L[k]={label:C[k][0],stage:i%2?"fold":"basket",ts:NOW-H}; });
  const c=mk({loads:JSON.parse(JSON.stringify(L))}), st=strip(c.get(HB));
  Object.keys(C).forEach(k=>ok(JSON.stringify(C[k][0])+" → chip "+JSON.stringify(C[k][1]), (chipOf(st,k)||"").indexOf(">"+C[k][1]+"</button>")>0, chipOf(st,k)));
  c.get("lbToggle('s2')"); const r=rowOf(c.get(HB),"s2"), r0=rowOf(mk({loads:JSON.parse(JSON.stringify(L)),old:true}).get(HB),"s2");
  ok("opened, the row still shows the full label, byte for byte today's row", r.indexOf(">💦 Towels · "+wt+" · started by Dad</span>")>0&&r===r0);
  ok("Household ▸ Laundry still shows the full labels, exactly today's", mk({loads:JSON.parse(JSON.stringify(L))}).get("hhLaundryHTML()")===mk({loads:JSON.parse(JSON.stringify(L)),old:true}).get("hhLaundryHTML()"));
  ok("the data is untouched (the short name is display only)", Object.keys(C).every(k=>c.get("laundryData."+k+".label")===C[k][0])&&c.writes.length===0);
  const E={lE:{label:'<i>Mop & "rags"</i> · '+wt+' · started by Dad',stage:"basket",ts:NOW-H}}, ch=chipOf(strip(mk({loads:E}).get(HB)),"lE");
  ok("the short name is still escaped", ch.indexOf(">&lt;i&gt;Mop &amp; &quot;rags&quot;&lt;/i&gt;</button>")>0&&ch.indexOf("<i>")<0, ch);
}

console.log("10. The block and the hook");
{ const B=cut("// LAUNDRY_BASKETS_START","// LAUNDRY_BASKETS_END"), md=fn("mdCardLaundry");
  ok("one marked LAUNDRY_BASKETS block, citing her words and dates", src.split("// LAUNDRY_BASKETS_START").length===2&&src.split("// LAUNDRY_BASKETS_END").length===2&&/2026-11-29/.test(B)&&/2026-11-30/.test(B)&&/overwhelming for me and my husband/.test(B));
  ok("the hook in mdCardLaundry: bare (🏡 My day) only, typeof-guarded", /const _lb=\(bare&&typeof lbRows==="function"\)\?lbRows\(lids,_ny\):null;/.test(md));
  ok("the full rows are still drawn by the one loop (no second copy of the row)", count(md,"onclick=\"laundryAdvance(\\''+id+'\\')\"")===1&&count(src,"onclick=\"laundryAdvance(\\''+id+'\\')\"")===1&&!/laundryAdvance|laundryDel|laundryBackBtnHTML|ldsrRowHTML/.test(B));
  ok("kids' rows untouched: no lbOpenId / lbRows outside the block, its hook and CLEARPILE (its line reads lbName)", src.replace(B,"").replace(md,"").replace(cut("// CLEARPILE_START","// CLEARPILE_END"),"").search(/\blb(OpenId|Rows|Toggle|IsBasket|Name)\b/)<0);
  ok("no 🔀", src.indexOf("🔀")<0);
}
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

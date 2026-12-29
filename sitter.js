// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// sitter.js — 🐾 the SITTER'S CONSOLE (lazy). index.html's SITTERSCREEN block loads it (haLazyLoad("sitter")): on the console that stays
// home, on a trip's days; when Mom opens 🧳 House sitter; and on Mom's and Dad's trip screen ("At home today").
// A classic script: its functions join the page's one global scope. Every name starts with "sit".
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// SITTERSCREEN_START — 🐾 the animals' lists for a house sitter, on any family's trip. Her words 2026-12-25: "all the animal chores would
//   send to the sitter … And there may be some that wouldn't be sent to the sitter" (those are done before a trip).
//   THE FAMILY'S SIDE is TRIPMODE, unchanged: on a trip's away days only the rows that travel show, nothing is late, no pile after.
//   THE SITTER'S SIDE is this file. It turns on and off by the trip's own dates (away days: first day … "Home on").
//   WHICH CONSOLE: Mom taps "Does this screen stay home?" ON that console (its own All screen, KKSIT) or "This screen stays home" (🧳 House sitter). The device keeps localStorage
//     "ha_sitter"+<path> = "1|from|to|skipped". On the trip's days index.html's <head> check sees it before anything starts, and NOTHING of
//     the family app runs (no boot, no family listener) — the way the 🧸 Guest screen works. The travelling console is never marked.
//   WHAT IT READS: household (the chore table, the animals and their 📋 About cards, this feature's own node) and the calendar's breaks.
//     No school records, stars, budget, gifts, messages, health or mastery are asked for, so none can be on screen. Names of the people
//     who usually do a job are never drawn.
//   WHAT A SITTER SEES: Today (Morning · Afternoon · Evening · If it needs it), each animal's card, and Mom's house notes. 🔒 asks the
//     Mom PIN and turns the sitter's screen off for this trip.
//   WHICH JOBS: every active animal chore (area animals), and any other chore Mom adds. household/jobs/<id>/sit: missing = the default
//     (an animal chore goes to the sitter, any other does not) · "yes" · "before" (the family does it before leaving) · "skip" (it waits).
//     A 🔁 rotating duty tagged with an animal goes too. The same job on two people's lists shows once.
//   A job on set days that was missed stays one or two more days, marked with its day — an animal still has to eat.
//   WRITES, each one targeted path, only when db && !_dryRun():
//     the sitter's tick  household/sitter/done/<iso>/<job id> = {ts}, through the 📮 outbox (obSet / obRemove: a tick made offline survives
//                        a reload). It pays no stars and ticks nobody's own list.
//     Mom's sheet        household/jobs/<id>/sit · household/sitter/notes · /practice (an ISO day) · /off/<trip id>
//     which console      household/sitter/home = {dev, ts}, by Mom's code on that console, so the others stop asking
const SIT_COL="#A0622D", SIT_LATE=2;
let sitS={tab:"today",heard:0,on:false,day:"",note:null}, sitPaintKey="";
function sitIso(){ return _amToday(); }
function sitNode(){ return (householdData&&householdData.sitter)||{}; }
function sitDone(iso){ const d=sitNode().done; return (d&&d[iso])||{}; }
function sitDow(iso){ return (new Date(iso+"T12:00:00").getDay()+6)%7; }
const SIT_DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
function sitDiff(a,b){ return Math.round((Date.parse(b+"T12:00:00")-Date.parse(a+"T12:00:00"))/864e5); }
function sitTime(ts){ try{ return new Date(ts).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}); }catch(e){ return ""; } }
// ── which jobs ──
function sitUsable(j){ return !!j&&typeof j==="object"&&!!j.label&&j.status!=="retired"&&!j.hold&&!j.free&&j.layer!=="project"&&j.cad!=="none"&&j.cad!=="once"; }
function sitLane(j){ return j.sit==="before"||j.sit==="skip"?j.sit:(j.sit==="yes"||j.area==="animals")?"yes":""; }
function sitPart(slot){ return slot==="morning"?0:(slot==="evening"||slot==="night")?2:1; }
const SIT_PARTS=["☀️ Morning","🌤️ Afternoon","🌙 Evening"];
function sitTags(j){ const s={}; if(j.animal) s[j.animal]=1; Object.keys(j.animals||{}).forEach(function(k){ if(j.animals[k]) s[k]=1; }); return anIds().filter(function(a){ return s[a]; }); }
// Every job that could be hers: {id: row}. A rotating duty tagged with an animal is an everyday job here ("d_"+its id).
function sitAll(){ const J=hhJobs(), o={}; Object.keys(J).forEach(function(id){ if(sitUsable(J[id])) o[id]=J[id]; });
  const D=(householdData&&householdData.duties)||{}; Object.keys(D).forEach(function(k){ const d=D[k]; if(d&&d.label&&d.animals&&!(d.off&&d.off<=sitIso())) o["d_"+k]={label:d.label,emoji:d.emoji,area:"animals",cad:"daily",slot:"chores",animals:d.animals,note:d.sub,duty:1}; });
  return o; }
// Is this job due that day by its own days? last = the last day it is known done ("" = never), for "every N days".
function sitDue(j,iso,last){ const c=j.cad||"daily"; if((j.from&&iso<j.from)||(j.to&&iso>j.to)) return false;
  if(c==="asneeded") return false;
  if(j.cycW&&!stepCycleOk({cycW:j.cycW,cycN:j.cycN,cycStart:j.cycStart,trav:true,hol:true},iso)) return false;   // its week of 4 (trav/hol: a break never hides it here)
  if(c==="daily") return true; if(c==="sat") return sitDow(iso)===5; if(c==="sun") return sitDow(iso)===6;
  if(c.indexOf("wk:")===0) return c.slice(3).split(",").map(Number).indexOf(sitDow(iso))>=0;
  const n=c==="2w"?14:/^\d+d$/.test(c)?parseInt(c,10):0; if(n) return !last||sitDiff(last,iso)>=n;
  return true; }
function sitLast(id,j,iso){ const D=sitNode().done||{}; let b=/^\d{4}-\d{2}-\d{2}$/.test(j.lastDone||"")?j.lastDone:""; Object.keys(D).forEach(function(d){ if(d<iso&&d>b&&D[d]&&D[d][id]) b=d; }); return b; }
// The day's list: [{id, j, part (0–2, 3 = if it needs it), done:{ts}|null, from:"Tuesday" when carried}]. since = the first day it was hers.
function sitRows(iso,since){ const A=sitAll(), dn=sitDone(iso), D=sitNode().done||{}, seen={}, out=[];
  Object.keys(A).forEach(function(id){ const j=A[id]; if(sitLane(j)!=="yes") return; let from="", need=j.cad==="asneeded", due=need||sitDue(j,iso,sitLast(id,j,iso))||!!dn[id];
    if(!due&&/^(wk:|sat|sun)/.test(j.cad||"")) for(let n=1;n<=SIT_LATE;n++){ const d=_amIsoAdd(iso,-n); if(since&&d<since) break; if(D[d]&&D[d][id]) break; if(sitDue(j,d,"")){ due=true; from=SIT_DAYS[sitDow(d)]; break; } }
    if(!due) return; const part=need?3:sitPart(j.slot), tags=sitTags(j), key=part+"|"+String(j.label).trim().toLowerCase()+"|"+tags.join(",");
    const row={id:id,j:j,part:part,tags:tags,done:dn[id]||null,from:from}, had=seen[key];
    if(had){ if(had.from&&!from) had.from=""; if(!had.done&&row.done){ had.id=id; had.done=row.done; } return; }
    seen[key]=row; out.push(row); });
  const I=anIds(), at=function(r){ return r.tags.length?I.indexOf(r.tags[0]):99; };
  return out.sort(function(a,b){ return a.part-b.part||at(a)-at(b)||((a.j.order||0)-(b.j.order||0))||(a.id<b.id?-1:1); }); }
function sitCount(R){ const m=R.filter(function(r){ return r.part<3; }); return {n:m.filter(function(r){ return r.done; }).length,of:m.length,ts:Math.max.apply(null,[0].concat(m.map(function(r){ return (r.done&&r.done.ts)||0; })))}; }
// ── the sitter's console ──
function sitterStart(){
  if(!window.HA_SITTER) return false;
  try{ haMomOff(); }catch(e){}   // the 🔒 door always asks
  renderAll=sitPaint; renderAllSoon=sitPaint; _mastRe=sitPaint; initFb=sitFb; tab="sitter";
  try{ document.title="\u{1F43E} Today"; }catch(e){}
  const b=document.body; while(b.firstChild) b.removeChild(b.firstChild);
  const css=document.getElementById("ha-guest-css"); if(css&&css.parentNode) css.parentNode.removeChild(css);
  const r=document.createElement("div"); r.id="ha-sitter"; b.appendChild(r);
  try{ householdData=JSON.parse(HA_LS.getItem("ha_household"))||{}; }catch(e){ householdData={}; }   // the list still opens with no internet
  try{ const c=JSON.parse(HA_LS.getItem("ha_calendar"))||{}; calendarData={holidays:c.holidays||{},vacations:c.vacations||{}}; }catch(e){}
  sitS.day=sitIso(); sitPaint(); setInterval(sitCheck,6e4); sitFb();
  return true;
}
function sitFb(){   // the family sign-in this console already has, and three reads
  if(!_haAuthOk){ haAuthGate(); return; }
  if(window.HA_NO_FAMILY||db) return;
  try{ if(/Web0S|SmartTV|NetCast/i.test(navigator.userAgent)||localStorage.getItem("ha_lp")==="1") firebase.database.INTERNAL.forceLongPolling(); }catch(e){}   // as initFb: a TV's live socket hangs
  try{
    if(!(firebase.apps&&firebase.apps.length)) firebase.initializeApp(FB_CFG);
    db=(typeof homeDb==="function"&&homeDb())||firebase.database();
    db.ref(".info/connected").on("value",function(s){ sitS.on=s.val()===true; if(sitS.on) setTimeout(obReplay,4000); sitPaint(); });
    db.ref("household").on("value",function(s){ householdData=s.val()||{}; try{ HA_LS.setItem("ha_household",JSON.stringify(householdData)); }catch(e){} sitS.heard|=1; sitCheck(); sitPaint(); });
    ["vacations","holidays"].forEach(function(k,i){ db.ref("calendar/"+k).on("value",function(s){ calendarData[k]=s.val()||{}; sitS.heard|=2<<i; sitCheck(); sitPaint(); }); });
  }catch(e){ console.error("[HA] sitter",e); }
}
// Every minute and on every change: a new day, new dates, or the trip turned off from away. Nothing is decided before the server is heard.
function sitCheck(){ const t=sitIso(), k=window.HA_SITTER; if(!k) return;
  const m=(localStorage.getItem(k)||"").split("|");
  if(sitS.heard===7){ const w=sitterWin();
    if(w&&w.s<=t&&w.id!==m[3]){ const v="1|"+w.s+"|"+w.e+"|"; if(v!==m.join("|")) localStorage.setItem(k,v); }
    else return sitOut(""); }
  else if(m[2]&&t>m[2]) return sitOut("");   // the last day has passed, internet or not
  if(sitS.day!==t){ sitS.day=t; sitPaint(); if(sitS.on) location.reload(); } }   // a new day starts with the newest code
function sitOut(skip){ try{ localStorage.setItem(window.HA_SITTER,"1|||"+skip); }catch(e){} window.HA_SITTER=null; location.reload(); }
function sitLeave(){ if(!sitPin()){ sitLeaveNow(); return; }   // no PIN in this family: nothing to check against
  kitPinGate(sitLeaveNow,"Turning this screen off is for the family."); }
function sitLeaveNow(){ const w=sitterWin(), id=w?w.id:""; try{ haMomOff(); }catch(e){}
  if(w) sitTurn(id,true); sitOut(id); }
function sitTab(k){ sitS.tab=k; sitPaint(); try{ window.scrollTo(0,0); }catch(e){} }
function sitTick(id){ if(sitIso()!==sitS.day){ sitCheck(); return; } const iso=sitS.day, p="household/sitter/done/"+iso+"/"+id, was=sitDone(iso)[id]||null;
  const S=householdData.sitter=householdData.sitter||{}; S.done=S.done||{}; S.done[iso]=S.done[iso]||{};
  if(was) delete S.done[iso][id]; else S.done[iso][id]={ts:Date.now()};
  try{ HA_LS.setItem("ha_household",JSON.stringify(householdData)); }catch(e){}
  if(db&&!_dryRun()){ if(was) obRemove(p,was); else obSet(p,S.done[iso][id],null); }
  sitPaint(); }
const SIT_CSS='<style>#ha-sitter{min-height:100vh;background:#f5f2ec;font-family:\'DM Sans\',sans-serif;color:#292524}'+
  '#ha-sitter .sit-top{display:flex;align-items:center;gap:10px;padding:12px 16px;background:#fff;border-bottom:3px solid '+SIT_COL+';position:sticky;top:0;z-index:5}'+
  '#ha-sitter .sit-ttl{flex:1;min-width:0;font-family:\'Fraunces\',serif;font-size:24px;font-weight:700;color:'+SIT_COL+'}#ha-sitter .sit-ttl small{display:block;font:600 14px \'DM Sans\',sans-serif;color:#57534e}'+
  '#ha-sitter .sit-lock{width:44px;height:44px;border-radius:50%;border:1.5px solid #d6d3d1;background:#fff;font-size:17px;cursor:pointer}'+
  '#ha-sitter .sit-tabs{display:flex;gap:8px;padding:12px 16px 0;max-width:820px;margin:0 auto}'+
  '#ha-sitter .sit-tab{flex:1;min-height:48px;border-radius:12px;border:2px solid #d6d3d1;background:#fff;font:700 16px \'DM Sans\',sans-serif;color:#44403c;cursor:pointer}#ha-sitter .sit-tab.on{background:'+SIT_COL+';border-color:'+SIT_COL+';color:#fff}'+
  '#ha-sitter .sit-in{max-width:820px;margin:0 auto;padding:6px 16px 60px}#ha-sitter h2{font-family:\'Fraunces\',serif;font-size:20px;margin:18px 0 8px}'+
  '#ha-sitter .sit-row{display:flex;align-items:flex-start;gap:14px;width:100%;min-height:60px;text-align:left;padding:14px;margin:0 0 8px;border-radius:14px;border:2px solid #e7e5e4;background:#fff;font:600 17px/1.35 \'DM Sans\',sans-serif;color:#292524;cursor:pointer}'+
  '#ha-sitter .sit-row.ok{background:#f0fdf4;border-color:#86efac;color:#57534e}#ha-sitter .sit-box{flex:0 0 30px;height:30px;border-radius:8px;border:2.5px solid #a8a29e;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:800;color:#fff}#ha-sitter .ok .sit-box{background:#15803d;border-color:#15803d}'+
  '#ha-sitter .sit-row small{display:block;font-weight:500;font-size:15px;color:#57534e;margin-top:3px;white-space:pre-line}#ha-sitter .sit-from{color:#b45309;font-weight:700}'+
  '#ha-sitter .sit-card{background:#fff;border-radius:14px;border:2px solid #e7e5e4;padding:14px 16px;margin:12px 0;font-size:16px;line-height:1.5;overflow-wrap:anywhere}#ha-sitter .sit-card h2{margin:0 0 6px}#ha-sitter .sit-card b{color:#57534e}</style>';
const SIT_FEED=/\b(feed|food|supper|breakfast|dinner|meal|greens|hay|crickets?)\b/i;
function sitInfo(a){ const x=anList()[a]; return (x&&x.info)||{}; }
function sitNames(r){ return r.tags.map(function(a){ return anList()[a].name; }).filter(function(n){ return String(r.j.label).toLowerCase().indexOf(n.toLowerCase())<0; }); }   // the animals its words do not already name
function sitRowHTML(r){ const names=sitNames(r);
  let sub=names.length?names.join(" and "):""; [r.j.note,r.j.how].forEach(function(x){ if(x) sub+=(sub?" · ":"")+x; });   // PETCARE: how to do it
  const food=SIT_FEED.test(r.j.label)?r.tags.map(function(a){ const f=sitInfo(a).food; return f&&(!/cricket/i.test(r.j.label)||/cricket/i.test(f))?(r.tags.length>1?anList()[a].name+": ":"")+f:""; }).filter(Boolean).join("\n"):"";
  return '<button class="sit-row'+(r.done?' ok':'')+'" aria-pressed="'+!!r.done+'" onclick="sitTick(\''+r.id+'\')"><span class="sit-box">'+(r.done?'✓':'')+'</span><span style="flex:1;min-width:0">'+esc((r.j.emoji?r.j.emoji+" ":"")+r.j.label)
    +(r.from&&!r.done?'<small class="sit-from">Still to do from '+r.from+'</small>':'')+(sub?'<small>'+esc(sub)+'</small>':'')+(food&&!r.done?'<small>\u{1F963} '+esc(food)+'</small>':'')+(r.done&&r.done.ts?'<small>Done at '+esc(sitTime(r.done.ts))+'</small>':'')+'</span></button>'; }
function sitTodayHTML(R){ let h=''; for(let p=0;p<4;p++){ const L=R.filter(function(r){ return r.part===p; }); if(L.length) h+='<h2>'+(p<3?SIT_PARTS[p]:'✋ If it needs it')+'</h2>'+L.map(sitRowHTML).join(''); }
  return h||'<div class="sit-card">Nothing on the list today.</div>'; }
function sitAnimalsHTML(){ return anIds().map(function(a){ const x=anList()[a], I=sitInfo(a), L=[["kind","Kind"],["food","Food"],["notes","Notes"],["vet","Vet"]].filter(function(f){ return I[f[0]]; }).map(function(f){ return '<div><b>'+f[1]+':</b> <span style="white-space:pre-line">'+esc(I[f[0]])+'</span></div>'; });
    if(I.vetph) L.push('<div><b>Vet phone:</b> <a href="tel:'+esc(String(I.vetph).replace(/[^0-9+]/g,""))+'">'+esc(I.vetph)+'</a></div>');
    return '<div class="sit-card"><h2>'+esc((x.emoji||"\u{1F43E}")+" "+x.name)+'</h2>'+(L.join('')||'Nothing written down yet. Please ask the family.')+'</div>'; }).join('')||'<div class="sit-card">No animals yet.</div>'; }
function sitPaint(){ const el=document.getElementById("ha-sitter"); if(!el) return; const iso=sitS.day||sitIso(), w=sitterWin(), R=sitRows(iso,w&&w.s<=iso?w.s:iso), c=sitCount(R), d=new Date(iso+"T12:00:00");
  const T=[["today","Today"],["animals","The animals"],["house","The house"]];
  const h=SIT_CSS+'<div class="sit-top"><div class="sit-ttl">\u{1F43E} '+SIT_DAYS[sitDow(iso)]+'<small>'+esc(d.toLocaleDateString([],{month:"long",day:"numeric"}))+' · '+(c.of&&c.n>=c.of?'All '+c.of+' done. Thank you!':c.n+' of '+c.of+' done')+(sitS.on?'':' · no internet, your checks are kept here')+(w&&/^practice_/.test(w.id)?' · practice day':'')+'</small></div><button class="sit-lock" onclick="sitLeave()" aria-label="For the family">\u{1F512}</button></div>'
    +'<div class="sit-tabs">'+T.map(function(t){ return '<button class="sit-tab'+(sitS.tab===t[0]?' on':'')+'" onclick="sitTab(\''+t[0]+'\')">'+t[1]+'</button>'; }).join('')+'</div><div class="sit-in">'
    +(sitS.tab==="animals"?sitAnimalsHTML():sitS.tab==="house"?'<div class="sit-card" style="white-space:pre-line">'+(esc(sitNode().notes||"")||'Nothing written down yet. Please ask the family.')+'</div>':sitTodayHTML(R))+'</div>';
  if(h===sitPaintKey) return; sitPaintKey=h; keepScroll("#ha-sitter",function(){ el.innerHTML=h; }); }
// ── from away: Mom's and Dad's trip screen ──
function sitAwayIn(){ const w=sitterWin(), t=sitIso(); if(!w||w.s>t||/^practice_/.test(w.id)) return "";
  const R=sitRows(t,w.s), c=sitCount(R), left=R.filter(function(r){ return r.part<3&&!r.done; });
  return '<div class="tf-h">\u{1F43E} The animals at home</div><div><b>'+c.n+' of '+c.of+'</b> done today'+(c.ts?', the last at '+esc(sitTime(c.ts)):'')+'</div>'
    +(c.of?'<details><summary style="cursor:pointer;font-weight:700;padding:6px 0">See the list</summary>'+R.filter(function(r){ return r.part<3||r.done; }).map(function(r){ return '<div style="padding:3px 0">'+(r.done?'✅ ':'☐ ')+esc(r.j.label)+(sitNames(r).length?' <span class="tf-soft">'+esc(sitNames(r).join(", "))+'</span>':'')+(r.done?' <span class="tf-soft">'+esc(sitTime(r.done.ts))+'</span>':'')+'</div>'; }).join('')+'</details>':''); }
let sitAwayKey="", sitAwayT=null;
function sitterAwayHTML(){ const h=sitAwayIn(); sitAwayKey=h; if(!h) return ""; if(!sitAwayT) sitAwayT=setInterval(function(){ const e=document.getElementById("sit-away"); if(!e) return; const n=sitAwayIn(); if(n===sitAwayKey) return; sitAwayKey=n; const o=!!(e.querySelector&&e.querySelector("details[open]")); e.innerHTML=n; if(o){ const d=e.querySelector("details"); if(d) d.open=true; } },6e4);
  return '<div class="tf-card" id="sit-away">'+h+'</div>'; }
// ── KKSIT: the General Console's own "Does this screen stay home?" (her words 2026-12-28) ── a number pad, so no keyboard opens on a slow
//   tablet. The right code marks (or unmarks) THIS screen and shuts; Mom mode is never turned on. Shut by itself after a minute.
let sitHm={v:"",msg:"",ok:0,t:null};
function sitHomeOpen(){ sitHm.v=""; sitHm.msg=""; sitHm.ok=0; sitHomeDraw(); sitHomeWait(6e4); }
function sitHomeWait(ms){ clearTimeout(sitHm.t); sitHm.t=setTimeout(sitHomeClose,ms); }
function sitHomeClose(){ clearTimeout(sitHm.t); const o=document.getElementById("sithm"); if(o) o.remove(); }
function sitHomeDraw(){ const w=kkSitWin(); if(!w) return sitHomeClose(); let o=document.getElementById("sithm");
  if(!o){ o=document.createElement("div"); o.id="sithm"; o.style.cssText="position:fixed;inset:0;z-index:8500;background:rgba(17,24,39,.55);display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto;font-family:'DM Sans',sans-serif"; o.onclick=function(e){ if(e.target===o) sitHomeClose(); }; document.body.appendChild(o); }
  const h='<div id="sithm-box" style="background:#fff;color:#292524;border-radius:20px;width:100%;max-width:380px;max-height:100%;overflow:auto;box-sizing:border-box;padding:18px 20px;text-align:center;font-size:16px;line-height:1.4">'+sitHomeIn(w)+'</div>'; keepScroll("#sithm-box",function(){ o.innerHTML=h; }); }
function sitHomeIn(w){ const pr=/^practice_/.test(w.id), me=sitMarked(), T=function(t){ return '<div style="font-family:\'Fraunces\',serif;font-size:23px;font-weight:700;line-height:1.2;margin-bottom:6px">'+t+'</div>'; },
    B=function(on,t,st,lb){ return '<button onclick="'+on+'"'+(lb?' aria-label="'+lb+'"':'')+' style="min-height:54px;border-radius:14px;border:1.5px solid #d6d3d1;background:#fff;color:#292524;font:700 22px \'DM Sans\',sans-serif;cursor:pointer;'+(st||'')+'">'+t+'</button>'; },
    wide='width:100%;margin-top:10px;font-size:16px;', when=w.s<=sitIso()?"The sitter’s list comes on in about a minute.":"It works as usual until "+esc(sitNice(w.s))+". Then the sitter’s list comes on by itself.";
  if(sitHm.ok) return T(me?"✅ This screen stays home":"Undone")+'<div>'+(me?when:"This screen is the family’s for the trip.")+'</div>'+B("sitHomeClose()","Done",wide+'background:'+SIT_COL+';border-color:'+SIT_COL+';color:#fff');
  if(!sitPin()) return T("Set a Mom PIN first")+'<div>Without one, anyone could leave the sitter’s screen.</div>'+B("sitHomeClose()","Close",wide);
  return T(me?"✅ This screen stays home":"Does this screen stay home?")+'<div>'+(me?when:pr?"Today is a practice day.":"For "+esc(w.name)+", "+esc(sitNice(w.s))+" to "+esc(sitNice(w.e))+", it shows the sitter the animals’ jobs.")+'</div>'
    +'<div style="font-weight:700;margin:12px 0 4px">'+(me?"To undo, enter Mom’s code":"If yes, enter Mom’s code")+'</div><div id="sithm-dots" style="font-size:26px;letter-spacing:10px;color:'+SIT_COL+'">'+"●●●●".slice(0,sitHm.v.length)+"○○○○".slice(sitHm.v.length)+'</div><div role="status" style="min-height:22px;color:#b5394a;font-weight:700">'+sitHm.msg+'</div>'
    +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:4px">'+[1,2,3,4,5,6,7,8,9].map(function(n){ return B("sitHomeKey('"+n+"')",n); }).join("")+B("sitHomeClose()","Cancel","font-size:15px")+B("sitHomeKey('0')",0)+B("sitHomeKey('')","⌫","","Take back a digit")+'</div>'; }
function sitHomeKey(d){ if(sitHm.ok) return; sitHm.msg=""; sitHm.v=d===""?sitHm.v.slice(0,-1):(sitHm.v+d).slice(0,4); if(typeof kkTouch==="function") kkTouch(); sitHomeWait(6e4);
  if(sitHm.v.length===4){ if(pinOk(sitHm.v)){ sitHomeSet(!sitMarked()); sitHm.ok=1; sitHomeWait(8e3); setTimeout(sitterTick,2500); } else sitHm.msg="That code isn’t right"; sitHm.v=""; }
  sitHomeDraw(); }
// The mark is this device's own (localStorage); household/sitter/home = {dev, ts} only tells the other consoles, and Mom's sheet, that one is set.
function sitHomeSet(on){ try{ if(on) localStorage.setItem(sitKey(),"1|||"); else localStorage.removeItem(sitKey()); }catch(e){}
  if(sitMarked()!==on) return; const H=sitNode().home; if(on) sitSet("home",{dev:HA_DEV_ID,ts:Date.now()}); else if(H&&H.dev===HA_DEV_ID) sitSet("home",null);
  if(typeof kkSitDraw==="function") kkSitDraw(); }
// ── Mom's sheet: 🧳 House sitter (Health ▸ 🐾 Animals) ──
function sitMom(){ return typeof momHere==="function"&&momHere(); }
function sitKey(){ return "ha_sitter"+location.pathname.replace(/index\.html$/,""); }
function sitMarked(){ try{ return !!localStorage.getItem(sitKey()); }catch(e){ return false; } }
function sitPin(){ try{ return !!(_pinStr(APP_PIN)||_pinStr(ADMIN_PIN)); }catch(e){ return true; } }
function sitNice(iso){ return new Date(iso+"T12:00:00").toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"}); }
function sitPut(path,val){ if(db&&!_dryRun()) return db.ref(path).set(val); return null; }
function sitterSheet(){ if(!sitMom()) return false; let o=document.getElementById("sit-ov"); if(!o){ o=document.createElement("div"); o.id="sit-ov"; o.style.cssText="position:fixed;inset:0;z-index:8500;background:rgba(15,23,42,.45);padding:24px 12px;overflow:auto;font-family:'DM Sans',sans-serif"; o.onclick=function(e){ if(e.target===o) sitClose(); }; document.body.appendChild(o); }
  keepScroll("#sit-ov",function(){ o.innerHTML='<div style="background:var(--bg,#fff);border-radius:16px;max-width:600px;margin:0 auto;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.25);font-size:14px;line-height:1.45">'+sitSheetIn()+'</div>'; }); return true; }
function sitClose(){ sitKeepNotes(); const o=document.getElementById("sit-ov"); if(o) o.remove(); }
function sitSheetIn(){ const btn=function(on,txt,solid){ return '<button onclick="'+on+'" style="padding:9px 13px;border-radius:10px;border:1.5px solid '+SIT_COL+';background:'+(solid?SIT_COL:'#fff')+';color:'+(solid?'#fff':SIT_COL)+';font:700 14px \'DM Sans\',sans-serif;cursor:pointer">'+txt+'</button>'; }, H=function(t){ return '<div style="font-weight:800;font-size:15px;margin:18px 0 6px">'+t+'</div>'; }, soft=function(t){ return '<div style="color:var(--muted,#57534e);font-size:13px">'+t+'</div>'; };
  const w=sitterWin(), t=sitIso(), S=sitNode(), off=tripList().filter(function(x){ return x.h>=t&&S.off&&S.off[x.id]; })[0], A=sitAll(), ids=Object.keys(A).filter(function(id){ return sitLane(A[id]); }), pr=S.practice===t;
  let h='<div style="display:flex;align-items:center;gap:8px"><div style="font-family:\'Fraunces\',serif;font-size:21px;font-weight:700;flex:1">\u{1F9F3} House sitter</div><button onclick="sitClose()" aria-label="Close" style="border:none;background:none;font-size:22px;cursor:pointer;width:44px;height:44px">✕</button></div>';
  h+=off?'<div>The sitter’s screen is turned off for '+esc(off.name)+'. '+btn("sitTurn('"+off.id+"',false)","Turn it back on")+'</div>'
    :w&&!pr?'<div><b>'+esc(w.name)+':</b> '+esc(sitNice(w.s))+' to '+esc(sitNice(w.e))+'. The sitter’s screen comes on by itself the first morning and goes back by itself after the last day.</div>'+soft('Leaving a day later? Change the trip’s first day in Month view, so the family keeps its own lists until then.')+'<div style="margin-top:8px">'+btn("sitTurn('"+w.id+"',true)","Turn it off for this trip")+'</div>'
    :pr?'<div><b>Today is a practice day.</b> The console that stays home shows the sitter’s list until midnight. Checks made there are only the sitter’s. '+btn("sitPractice(false)","Stop practicing")+'</div>'
    :'<div>No trip is on the calendar yet. In Month view add the break and pick “Away on a trip”.</div>';
  h+=H('1. The console that stays home')+(sitMarked()?'<div>✅ This one stays home. '+btn("sitMark(false)","Undo")+'</div>':(S.home?'<div>✅ Another screen is set to stay home. '+btn("sitHomeAgain()","Ask again on every console")+'</div>':'<div>On that console’s All screen, tap <b>🧳 Does this screen stay home?</b> and enter your code. The button shows from 7 days before the trip, and on a practice day.</div>')+'<div style="margin-top:8px">'+btn("sitMark(true)","This screen stays home")+'</div>'+soft('This button is for the device you’re holding. It works as usual until the trip.'))
    +(sitPin()?'':'<div style="color:#b45309;font-weight:700;margin-top:6px">Set a Mom PIN first. Without one, anyone can leave the sitter’s screen.</div>');
  h+=H('2. Who does each job')+soft('Sitter: on her list. Before: the family does it before leaving. Skip: it can wait.');
  const I=anIds(), at=function(id){ const g=sitTags(A[id]); return g.length?I.indexOf(g[0]):99; };
  ids.sort(function(a,b){ return at(a)-at(b)||sitPart(A[a].slot)-sitPart(A[b].slot)||((A[a].order||0)-(A[b].order||0))||(a<b?-1:1); });
  let last=null; ids.forEach(function(id){ const j=A[id], g=sitTags(j), k=g.map(function(a){ return (anList()[a].emoji||"\u{1F43E}")+" "+anList()[a].name; }).join(" + ")||"Other jobs", l=sitLane(j); if(k!==last){ last=k; h+='<div style="font-weight:800;color:'+SIT_COL+';padding:10px 0 2px">'+esc(k)+'</div>'; }
    h+='<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 0;border-top:1px solid #f1f5f9"><div style="flex:1;min-width:150px;font-weight:600">'+esc(j.label)+' <span style="font-weight:500;color:var(--muted,#57534e);font-size:12.5px">'+esc(["morning","afternoon","evening"][sitPart(j.slot)]+(j.cad&&j.cad!=="daily"?", "+cadLabel(j.cad):""))+'</span></div>'
      +(j.duty?soft('Sitter'):[["yes","Sitter"],["before","Before"],["skip","Skip"]].map(function(x){ const on=l===x[0]; return '<button aria-pressed="'+on+'" onclick="sitSit(\''+id+'\',\''+x[0]+'\')" style="min-height:36px;padding:5px 10px;border-radius:9px;border:1.5px solid '+(on?SIT_COL:'#d1d5db')+';background:'+(on?SIT_COL:'#fff')+';color:'+(on?'#fff':'#374151')+';font:700 13px \'DM Sans\',sans-serif;cursor:pointer">'+x[1]+'</button>'; }).join(''))
      +(j.area!=="animals"?'<button onclick="sitSit(\''+id+'\',\'\')" aria-label="Take off this list" style="border:none;background:none;font-size:16px;cursor:pointer;min-width:36px;min-height:36px">✕</button>':'')+'</div>'; });
  const rest=Object.keys(A).filter(function(id){ return !sitLane(A[id]); }).sort(function(a,b){ return String(A[a].label).localeCompare(String(A[b].label)); });
  if(rest.length) h+='<div style="padding:10px 0 0"><select onchange="if(this.value) sitSit(this.value,\'yes\')" style="width:100%;min-height:40px;border-radius:9px;border:1.5px solid #d1d5db;font:600 14px \'DM Sans\',sans-serif"><option value="">＋ Add a house job, like trash or plants</option>'+rest.map(function(id){ return '<option value="'+id+'">'+esc(A[id].label+" ("+cadLabel(A[id].cad)+")")+'</option>'; }).join('')+'</select></div>';
  const no=I.filter(function(a){ return !ids.some(function(id){ return sitTags(A[id]).indexOf(a)>=0; }); }), nf=I.filter(function(a){ return !sitInfo(a).food; }), nm=function(L){ return esc(L.map(function(a){ return anList()[a].name; }).join(", ")); };
  if(no.length||nf.length) h+=H('Before she comes')+(no.length?'<div>⚠️ No job at all yet: '+nm(no)+'.</div>':'')+(nf.length?'<div>⚠️ No food written down: '+nm(nf)+'. Tap the animal, then ＋ Add details.</div>':'');
  h+=H('3. House notes for her')+'<textarea id="sit-notes" oninput="sitS.note=this.value" rows="6" maxlength="3000" placeholder="Trash day, mail, heat, who to call, where things are" style="width:100%;box-sizing:border-box;border-radius:10px;border:1.5px solid #d1d5db;padding:9px;font:500 14px/1.45 \'DM Sans\',sans-serif">'+esc(S.notes||"")+'</textarea>'+soft('Every family device can read these. Tell door codes, alarm codes and passwords in person.')+'<div style="margin-top:8px">'+btn("sitNotes()","Save notes",true)+'</div>';
  if(!pr) h+=H('4. Try it first')+'<div>'+btn("sitPractice(true)","Practice today")+'</div>'+soft('The console that stays home changes within a minute. Nobody else’s lists change.');
  return h; }
function sitHomeAgain(){ if(!sitMom()) return; sitKeepNotes(); sitSet("home",null); sitterSheet(); }   // that screen was replaced or wiped
function sitMark(on){ if(!sitMom()) return; sitKeepNotes(); sitHomeSet(on); sitterSheet(); }
function sitSit(id,v){ if(!sitMom()||["yes","before","skip",""].indexOf(v)<0) return; const j=hhJobs()[id]; if(!j) return; sitKeepNotes(); const val=(v==="yes"&&j.area==="animals")||!v?null:v; if(val===null) delete j.sit; else j.sit=val; sitPut("household/jobs/"+id+"/sit",val); sitterSheet(); }
function sitSet(k,val){ const S=householdData.sitter=householdData.sitter||{}; if(val===null) delete S[k]; else S[k]=val; sitPut("household/sitter/"+k,val); }
function sitKeepNotes(){ if(sitS.note===null) return; const v=String(sitS.note).trim().slice(0,3000); sitS.note=null; if(v!==(sitNode().notes||"")) sitSet("notes",v||null); }   // a tap elsewhere on the sheet never loses typed notes
function sitNotes(){ if(!sitMom()) return; sitKeepNotes(); if(typeof gwShowToast==="function") gwShowToast("Saved"); sitterSheet(); }
function sitPractice(on){ if(!sitMom()) return; sitKeepNotes(); sitSet("practice",on?sitIso():null); sitterSheet(); }
function sitTurn(id,off){ if(!id) return; if(/^practice_/.test(id)){ if(off) sitSet("practice",null); return; } const S=householdData.sitter=householdData.sitter||{}; S.off=S.off||{}; if(off) S.off[id]=true; else delete S.off[id];
  try{ HA_LS.setItem("ha_household",JSON.stringify(householdData)); }catch(e){} const p="household/sitter/off/"+id; if(db&&!_dryRun()){ if(off) obSet(p,true,null); else obRemove(p,true); }
  if(document.getElementById("sit-ov")){ sitKeepNotes(); sitterSheet(); } }
// SITTERSCREEN_END
if(typeof window!=="undefined") window._haLazy_sitter=true;   // haLazyReady("sitter")

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// acttime.js — 🎯 ACTIVITY TIME (lazy). index.html's ACTTIME block loads it (haLazyLoad("acttime")) only when a day it draws has a
// record, or when Mom taps 📅 Plan it / 🙋 I need 20 minutes. A classic script: its functions join the page's one global scope.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// ACTTIME_START — 🎯 Activity time, step 1: independent time. Her words 2026-12-02: "I would like to … be able to start scheduling
//   activities for both her and me for particular kids to be done. And it would be like independent time, or maybe even assign a
//   sibling to do with them. Let's say right now, let's do it independent time". Another family's mom 2026-12-03: "On breaks and
//   holidays, not school days", "But I like the I need 20 min button too!", finishing should earn "A few stars". Go: 2026-12-04.
//   THE RECORD: actTime/<iso>/<id> = {kid, act?, t, kinds?, mins, at?, by:"mom", ts} — ONE per kid per planned activity (t = the
//   words shown, so no screen needs play.js to draw it; act = an idea's id; kinds = the kinds Mom chose for "🎲 Any idea"; at =
//   minutes after midnight, absent = no set time). Later leaves: pick {act,t} (the kid's 🎲 choice), done (a time), bid (the stars'
//   bank entry). No second person yet — a later "with" field fits beside kid.
//   WHERE IT SHOWS (drawing only): a break day at home (ubrBreakDay: holiday/vacation, pause school or chores, not a trip day) →
//   beside the unit part on the break card, the break agenda and Kids' Corner, "no set time" when none; a school day → after the
//   school cards in Kids' Corner and under Mom's agenda, "after school" when no time. Never a school card: nothing here touches
//   weekData, the lay, the school day's end, the Mom loop, the evening sweep, missed lists, pace or the projection.
//   SAVES (each behind actLive() = db && !_dryRun()): Mom's plan = one set per kid · 🎲 pick = one leaf · Done = a transaction on
//   the done leaf (so two taps or two devices pay once), then bankDirect (the stars) + one bid leaf + one plays-log push (as the
//   School Room logs a play) · Mom's ↩ Undo = cuUnpay / bankDirectRemove (the lists' own undo) + one update clearing done/bid ·
//   the stars setting = household/meta/actStars (one leaf, Mom only, default 5).
const ACT_MINS=[10,15,20,30,45,60], ACT_STARS=[0,1,3,5,10], ACT_AHEAD=28;
function actLive(){ return !!(typeof db!=="undefined"&&db)&&!(typeof _dryRun==="function"&&_dryRun()); }
function actMom(){ return typeof momHere==="function"&&!!momHere(); }
function actToday(){ return calToday(); }
function actJ(s){ return String(s==null?"":s).replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;"); }
function actKids(){ return (Array.isArray(ROSTER_DEF)?ROSTER_DEF:[]).filter(function(k){ return k&&k.id&&k.id!=="mom"; }); }
function actKidName(k){ const r=actKids().find(function(x){ return x.id===k; }); return r?r.name:cap(k); }
function actStars(){ const n=+(((typeof householdData!=="undefined"&&householdData&&householdData.meta)||{}).actStars); return (isFinite(n)&&n>=0)?Math.min(50,Math.floor(n)):5; }
function actIsoAdd(iso,n){ const d=new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function actDayLbl(iso){ return iso===actToday()?"today":new Date(iso+"T12:00:00").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}); }
function actHM(ms){ const d=new Date(ms); return fromMin(d.getHours()*60+d.getMinutes()); }
function actNowMin(){ const d=new Date(); return d.getHours()*60+d.getMinutes(); }
function actToast(s){ if(typeof gwShowToast==="function") gwShowToast(s); }
function actPaint(){ if(typeof renderAll==="function") renderAll(); }
function actRec(iso,id){ const c=_actC[iso]; return (c&&c.v&&c.v[id])||null; }
function actPut(iso,id,r){ const c=_actC[iso]||(_actC[iso]={v:null,at:Date.now()}); c.v=c.v||{}; if(r) c.v[id]=r; else delete c.v[id]; }
function actTitle(r){ return (r.pick&&r.pick.t)||r.t||"Activity"; }
function actList(v,kid){ return Object.keys(v||{}).map(function(id){ return Object.assign({id:id},v[id]); })
  .filter(function(r){ return r&&r.kid&&(!kid||r.kid===kid); })
  .sort(function(a,b){ return ((a.at==null?9999:a.at)-(b.at==null?9999:b.at))||((a.ts||0)-(b.ts||0)); }); }

// ── the part (index.html's actHTML calls this once the day has a record) ──
// where = "sched" (the break card) | "agenda" (Mom's / Dad's agenda) | "kc" (Kids' Corner); who = a kid, or anything else = every kid
function actPartHTML(where,who,iso,v){
  try{
    const today=actToday(); let mode="school";
    if(iso===today){ const ok=actOk(); if(!ok) return ""; mode=ok===2?"break":"school"; }
    const kid=(who&&actKids().some(function(k){ return k.id===who; }))?who:"";
    const L=actList(v,kid); if(!L.length) return "";
    const wd=new Date(iso+"T12:00:00").getDay(), none=(mode==="school"&&wd>0&&wd<6)?"after school":"no set time";
    const kc=where==="kc"&&iso===today, mom=where!=="kc"&&actMom();
    let h='<div data-act="'+esc(where)+'" style="margin:12px auto;width:100%;box-sizing:border-box;max-width:560px;text-align:left;background:#f0fdfa;border:1.5px solid #5eead4;border-radius:14px;padding:10px 14px 8px;font-family:\'DM Sans\',sans-serif">'+
      '<div style="font-size:12px;font-weight:800;color:#0f766e;text-transform:uppercase;letter-spacing:.6px;padding-bottom:6px">\u{1F3AF} Activity time</div>';
    L.forEach(function(r){ h+=actRowHTML(r,iso,{kc:kc,mom:mom,names:!kid,none:none}); });
    return h+'</div>';
  }catch(e){ return ""; }
}
function actBtn(label,click,bg,fg,data){ return '<button '+(data||'')+' onclick="'+click+'" style="min-height:36px;padding:6px 14px;border-radius:10px;border:'+(bg?'none':'1.5px solid var(--border)')+';background:'+(bg||'#fff')+';color:'+(fg||'var(--muted)')+';font-size:12.5px;font-weight:800;cursor:pointer;font-family:\'DM Sans\',sans-serif">'+label+'</button>'; }
function actRowHTML(r,iso,o){
  const I=actJ(iso), D=actJ(r.id), run=actRun&&actRun.id===r.id&&actRun.iso===iso?actRun:null;
  let h='<div data-act-row="'+esc(r.id)+'" style="padding:8px 0 6px;border-top:1px solid #ccfbf1">';
  h+='<div style="font-size:15px;font-weight:800;color:#1f2937">'+(o.names?esc(actKidName(r.kid))+' \u00B7 ':'')+esc(actTitle(r))+'</div>';
  h+='<div style="font-size:12.5px;font-weight:700;color:#0f766e;margin-top:2px">'+(r.mins|0)+' min \u00B7 '+(r.at!=null?fromMin(r.at):o.none)+'</div>';
  if(r.done){
    h+='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px"><span data-act-done="1" style="font-size:13px;font-weight:800;color:#15803d">Done \u2713</span>';
    if(o.mom) h+=actBtn('\u21A9 Undo',"actUndo('"+I+"','"+D+"')",null,null,'data-act-undo="1"');
    return h+'</div></div>';
  }
  if(!o.kc) return h+'</div>';
  h+='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px">';
  if(r.kinds&&!r.pick) h+=actBtn('\u{1F3B2} Pick an idea',"actPickOpen('"+I+"','"+D+"')","#111827","#fff",'data-act-pick="1"');
  if(run){
    const up=Date.now()>=run.end;
    h+='<span data-act-timer="1" style="font-size:13px;font-weight:800;color:'+(up?'#b45309':'#0f766e')+'">'+(up?'\u23F0 Time\u2019s up!':'\u23F1 Timer on \u2014 ends at '+actHM(run.end))+'</span>';
    if(!up) h+=actBtn('\u25A0 Stop',"actStop()",null,null,'data-act-stop="1"');
  } else h+=actBtn('\u25B6 Start',"actStart('"+I+"','"+D+"')","#0f766e","#fff",'data-act-start="1"');
  h+=actBtn('\u2713 Done',"actDone('"+I+"','"+D+"')","#15803d","#fff",'data-act-donebtn="1"');
  return h+'</div></div>';
}

// ── the timer: one timeout at the end (no ticking), kept on this device only ──
let actRun=null;
try{ actRun=JSON.parse(HA_LS.getItem("ha_act_run")||"null"); }catch(e){ actRun=null; }
let actRunT=null;
function actArm(){ if(actRunT){ clearTimeout(actRunT); actRunT=null; } if(actRun&&actRun.end>Date.now()) actRunT=setTimeout(actRing,actRun.end-Date.now()+250); }
function actRing(){ actRunT=null; if(!actRun) return; actToast("\u23F0 Time\u2019s up! Tap \u2713 Done when you\u2019re finished."); actPaint(); }
function actStart(iso,id){
  const r=actRec(iso,id); if(!r||r.done) return false;
  actRun={iso:iso,id:id,end:Date.now()+Math.max(1,r.mins|0)*60000};
  try{ HA_LS.setItem("ha_act_run",JSON.stringify(actRun)); }catch(e){}
  actArm(); actPaint(); return true;
}
function actStop(){ actRun=null; try{ HA_LS.removeItem("ha_act_run"); }catch(e){} actArm(); actPaint(); return true; }
actArm();

// ── ✓ Done: pays once ──
function actDone(iso,id){
  const r=actRec(iso,id); if(!r||r.done||r._busy) return false;
  const ts=Date.now(), n=actStars(), label="\u{1F3AF} "+actTitle(r), P="actTime/"+iso+"/"+id;
  if(actRun&&actRun.id===id) actStop();
  if(!actLive()){ r.done=ts; actToast("\u2713 Done (dry run \u2014 nothing saved)"); actPaint(); return true; }
  r._busy=1;
  db.ref(P+"/done").transaction(function(cur){ return cur?undefined:ts; },function(err,committed,snap){
    delete r._busy;
    if(err){ actToast("Couldn\u2019t save that \u2014 try again"); actPaint(); return; }
    if(!committed){ r.done=(snap&&snap.val&&snap.val())||r.done||ts; actPaint(); return; }   // already done somewhere else: no second pay
    let bid=null;
    if(n>0&&typeof bankDirect==="function"){ try{ bid=bankDirect(r.kid,n,label,(typeof choreVerifyOn==="function"&&choreVerifyOn(r.kid)))||null; }catch(e){ bid=null; } }
    if(bid){ r.bid=bid; db.ref(P+"/bid").set(bid); }
    db.ref("play/plPlays").push({kid:r.kid,act:(r.pick&&r.pick.act)||r.act||null,t:actTitle(r),bin:null,at:ts,done:true});   // the School Room's plays log
    r.done=ts; actToast("\u2713 Done!"+(n>0?" +"+n+" \u2B50":"")); actPaint();
  });
  return true;
}
// ── ↩ Undo (Mom): the stars back through the lists' own undo, then the record's done/bid cleared ──
function actUndo(iso,id){
  if(!actMom()) return false;
  const r=actRec(iso,id); if(!r||!r.done) return false;
  if(actLive()){
    if(r.bid){ try{ if(!(typeof cuUnpay==="function"&&cuUnpay(r.kid,r.bid,"\u{1F3AF} "+actTitle(r)))&&typeof bankDirectRemove==="function") bankDirectRemove(r.kid,r.bid); }catch(e){} }
    db.ref("actTime/"+iso+"/"+id).update({done:null,bid:null});
  } else actToast("\u21A9 Undone (dry run \u2014 nothing saved)");
  delete r.done; delete r.bid; actPaint(); return true;
}

// ── the stars setting (family, Mom only, one leaf) ──
function actStarsSet(n){
  if(!actMom()||ACT_STARS.indexOf(n)<0) return false;
  if(typeof householdData!=="undefined"&&householdData){ householdData.meta=householdData.meta||{}; householdData.meta.actStars=n; }
  if(actLive()) db.ref("household/meta/actStars").set(n);
  return true;
}

// ── ideas: play.js holds them (window.plActApi); the family's ticks / the School Room's checked-out bins read once ──
function actPlay(){
  if(window.plActApi) return Promise.resolve(true);
  if(window._actPlP) return window._actPlP;
  window._actPlP=new Promise(function(res,rej){
    const s=document.createElement("script"); s.src=/github\.io$/.test(location.hostname)?("play.js?v="+Date.now()):"play.js";
    s.onload=function(){ window._actPlP=null; if(window.plActApi){ if(typeof tab!=="undefined"&&tab==="play"&&window.renderPlay) window.renderPlay(document.getElementById("content")); res(true); } else rej(new Error("play.js")); };
    s.onerror=function(){ window._actPlP=null; window._plLoading=false; rej(new Error("play.js")); };
    window._plLoading=true; document.head.appendChild(s);
  });
  return window._actPlP;
}
let actData=null;   // {have, out} — read once per sheet opening
function actIdeaData(){
  return actPlay().then(function(){
    const nf=!!window.plActApi.nf(), p=nf?"play/have":"play/checkouts";
    if(typeof db==="undefined"||!db) return (actData={have:window.plHave||{},out:{}});
    return db.ref(p).once("value").then(function(s){ const v=s.val()||{}; actData=nf?{have:v,out:{}}:{have:{},out:v}; return actData; });
  });
}
function actIdeas(kid,o){ return window.plActApi.ideas(Object.assign({kid:kid,have:actData&&actData.have,out:actData&&actData.out},o||{})); }

// ── the sheet ──
function actSheet(h){
  let el=document.getElementById("act-sheet");
  if(!el){ el=document.createElement("div"); el.id="act-sheet"; el.className="dlg-overlay"; el.style.zIndex="320";
    el.onclick=function(e){ if(e&&e.target&&e.target.id==="act-sheet") actClose(); }; document.body.appendChild(el); }
  el.innerHTML='<div class="dlg-box" style="max-width:480px;margin:0 auto;font-family:\'DM Sans\',sans-serif">'+h+
    '<button onclick="actClose()" style="display:block;width:100%;margin-top:10px;padding:10px;border:none;background:none;color:var(--muted);font-size:13px;font-weight:700;cursor:pointer;font-family:inherit">never mind</button></div>';
  el.style.display="flex"; return el;
}
function actClose(){ const el=document.getElementById("act-sheet"); if(el) el.style.display="none"; }
function actChip(label,on,click,data){ return '<button '+(data||'')+' onclick="'+click+'" style="min-height:36px;padding:6px 12px;border-radius:999px;border:1.5px solid '+(on?'#0f766e':'var(--border)')+';background:'+(on?'#0f766e':'#fff')+';color:'+(on?'#fff':'#1f2937')+';font-size:12.5px;font-weight:800;cursor:pointer;font-family:\'DM Sans\',sans-serif">'+label+'</button>'; }
const ACT_H2='style="font-family:\'Fraunces\',serif;font-size:20px;margin:0 0 10px"';
const ACT_LBL='style="font-size:12px;font-weight:800;color:#0f766e;text-transform:uppercase;letter-spacing:.5px;margin:12px 0 6px"';
const ACT_ROW='style="display:flex;gap:6px;flex-wrap:wrap"';
const ACT_GO='style="display:block;width:100%;margin-top:14px;min-height:44px;padding:12px;border:none;border-radius:12px;background:#0f766e;color:#fff;font-size:15px;font-weight:800;cursor:pointer;font-family:\'DM Sans\',sans-serif"';

// ── 📅 Plan an activity (Mom only) ──
let actP=null;
function actPlanSheet(aid,kid){
  if(!actMom()) return false;
  return actPlay().then(function(){
    const A=window.plActApi, x=aid?A.find(aid):null;
    actP={act:x?x.id:null,t:x?x.t:"",any:!x,kinds:{},kids:{},iso:actToday(),mins:20,at:null};
    if(x) actP.kinds[x.cat]=1;
    if(kid&&actKids().some(function(k){ return k.id===kid; })) actP.kids[kid]=1;
    actPlanPaint(); return true;
  });
}
function actPlanPaint(){
  if(!actP) return; const P=actP, A=window.plActApi, today=actToday();
  let h='<h2 '+ACT_H2+'>\u{1F4C5} Plan an activity</h2>';
  h+='<div '+ACT_LBL+'>What</div><div '+ACT_ROW+'>'+(P.act?actChip('\u{1F3AF} '+esc(P.t),!P.any,"actP.any=false;actPlanPaint()",'data-actp-one="1"'):'')+
    actChip('\u{1F3B2} Any idea from these kinds',P.any,"actP.any=true;actPlanPaint()",'data-actp-any="1"')+'</div>';
  if(P.any) h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+A.cats().map(function(c){ return actChip(esc(c.label),!!P.kinds[c.id],"actPlanKind('"+actJ(c.id)+"')",'data-actp-kind="'+esc(c.id)+'"'); }).join("")+'</div>';
  h+='<div '+ACT_LBL+'>Who <span style="text-transform:none;font-weight:600;color:var(--muted)">(each kid gets their own)</span></div><div '+ACT_ROW+'>'+
    actKids().map(function(k){ return actChip(esc(k.name),!!P.kids[k.id],"actPlanKid('"+actJ(k.id)+"')",'data-actp-kid="'+esc(k.id)+'"'); }).join("")+'</div>';
  h+='<div '+ACT_LBL+'>Day</div><input data-actp-day="1" type="date" value="'+P.iso+'" min="'+today+'" max="'+actIsoAdd(today,ACT_AHEAD)+'" onchange="actPlanDay(this.value)" style="padding:8px 10px;border:1.5px solid var(--border);border-radius:10px;font-size:14px;font-family:inherit">';
  h+='<div '+ACT_LBL+'>How long</div><div '+ACT_ROW+'>'+ACT_MINS.map(function(m){ return actChip(m+' min',P.mins===m,"actP.mins="+m+";actPlanPaint()",'data-actp-mins="'+m+'"'); }).join("")+'</div>';
  let opt='<option value="">No set time</option>';
  for(let m=7*60;m<=20*60;m+=15) opt+='<option value="'+m+'"'+(P.at===m?' selected':'')+'>'+fromMin(m)+'</option>';
  h+='<div '+ACT_LBL+'>Time of day</div><select data-actp-at="1" onchange="actP.at=this.value===\'\'?null:+this.value" style="padding:8px 10px;border:1.5px solid var(--border);border-radius:10px;font-size:14px;font-family:inherit">'+opt+'</select>';
  h+='<div '+ACT_LBL+'>\u2B50 Stars for finishing <span style="text-transform:none;font-weight:600;color:var(--muted)">(every activity)</span></div><div '+ACT_ROW+'>'+
    ACT_STARS.map(function(n){ return actChip(String(n),actStars()===n,"actStarsSet("+n+");actPlanPaint()",'data-actp-stars="'+n+'"'); }).join("")+'</div>';
  h+='<button data-actp-save="1" onclick="actPlanSave()" '+ACT_GO+'>\u{1F4C5} Plan it</button>';
  actSheet(h);
}
function actPlanKind(c){ if(!actP) return; if(actP.kinds[c]) delete actP.kinds[c]; else actP.kinds[c]=1; actPlanPaint(); }
function actPlanKid(k){ if(!actP) return; if(actP.kids[k]) delete actP.kids[k]; else actP.kids[k]=1; actPlanPaint(); }
function actPlanDay(v){ if(!actP) return; const t=actToday(); if(/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>=t&&v<=actIsoAdd(t,ACT_AHEAD)) actP.iso=v; actPlanPaint(); }
function actKindsT(ids){ const A=window.plActApi, all=A.cats(); return "\u{1F3B2} Any idea: "+ids.map(function(id){ const c=all.find(function(x){ return x.id===id; }); return c?c.label:id; }).join(", "); }
// one record per kid → the ids written (an empty list when nothing was saved)
function actSave(iso,kids,base){
  if(!actMom()) return [];
  const out=[], ts=Date.now();
  kids.forEach(function(k,i){
    const id="a"+ts.toString(36)+i+Math.floor(Math.random()*1e5).toString(36), r=Object.assign({kid:k},base,{by:"mom",ts:ts});
    actPut(iso,id,r); out.push(id);
    if(actLive()) db.ref("actTime/"+iso+"/"+id).set(r);
  });
  if(!actLive()) actToast("\u{1F4C5} Planned (dry run \u2014 nothing saved)");
  actPaint(); return out;
}
function actPlanSave(){
  const P=actP; if(!P||!actMom()) return [];
  const kids=actKids().map(function(k){ return k.id; }).filter(function(k){ return P.kids[k]; }), kinds=Object.keys(P.kinds);
  if(!kids.length){ actToast("Pick a kid first"); return []; }
  if(P.any&&!kinds.length){ actToast("Pick at least one kind"); return []; }
  const base={mins:P.mins}; if(P.at!=null) base.at=P.at;
  if(P.any){ base.kinds=kinds; base.t=actKindsT(kinds); } else { base.act=P.act; base.t=P.t; }
  const ids=actSave(P.iso,kids,base);
  if(ids.length){ actClose(); actP=null; if(actLive()) actToast("\u{1F4C5} Planned for "+kids.map(actKidName).join(", ")+" \u2014 "+actDayLbl(P.iso)); }
  return ids;
}

// ── 🙋 I need 20 minutes (Mom only): pick a kid → one idea they can do now → ✓ Use this plans it for today, 20 min, now ──
let actN=null;
function actNeedSheet(){
  if(!actMom()) return false;
  actN=null;
  actSheet('<h2 '+ACT_H2+'>\u{1F64B} I need 20 minutes</h2><div style="font-size:13px;color:var(--muted);margin-bottom:8px">Who needs something to do?</div><div '+ACT_ROW+'>'+
    actKids().map(function(k){ return actChip(esc(k.name),false,"actNeedKid('"+actJ(k.id)+"')",'data-actn-kid="'+esc(k.id)+'"'); }).join("")+'</div>');
  return true;
}
function actNeedKid(k){
  if(!actMom()) return Promise.resolve(false);
  actN={kid:k,x:null,last:null};
  return actIdeaData().then(function(){ actNeedNext(); return true; });
}
function actNeedPool(k){ const r=window.plActApi.range(k); return actIdeas(k).filter(function(x){ return !r||(x.lvl>=r[0]&&x.lvl<=r[1]); }); }
function actNeedNext(){
  if(!actN) return null; const k=actN.kid;
  let pool=actNeedPool(k); if(pool.length>1&&actN.last) pool=pool.filter(function(x){ return x.id!==actN.last; });
  if(!pool.length){ actN.x=null; actSheet('<h2 '+ACT_H2+'>Nothing ready for '+esc(actKidName(k))+'</h2><div style="font-size:14px;margin:8px 0">'+(window.plActApi.nf()?'No idea fits right now. On the Activities page, tick what you have.':'No idea fits right now \u2014 their bins may be out. Try again soon.')+'</div>'); return null; }
  const x=pool[Math.floor(Math.random()*pool.length)]; actN.x=x; actN.last=x.id;
  actSheet('<h2 '+ACT_H2+'>\u{1F64B} For '+esc(actKidName(k))+'</h2><div data-actn-idea="'+esc(x.id)+'" style="font-size:17px;font-weight:800;color:#1f2937">'+esc(x.t)+'</div>'+
    '<div style="font-size:13.5px;color:#374151;margin:6px 0">'+esc(x.d)+'</div><div style="font-size:12.5px;font-weight:700;color:#0f766e">20 min \u00B7 starting now</div>'+
    '<button data-actn-use="1" onclick="actNeedUse()" '+ACT_GO+'>\u2713 Use this</button>'+
    '<button data-actn-again="1" onclick="actNeedNext()" '+ACT_GO.replace("background:#0f766e","background:#111827")+'>\u{1F3B2} Another</button>');
  return x;
}
function actNeedUse(){
  if(!actN||!actN.x||!actMom()) return [];
  const ids=actSave(actToday(),[actN.kid],{act:actN.x.id,t:actN.x.t,mins:20,at:actNowMin()});
  if(ids.length){ actClose(); if(actLive()) actToast("\u{1F64B} "+actKidName(actN.kid)+": "+actN.x.t+" \u2014 20 min"); actN=null; }
  return ids;
}

// ── 🎲 the kid picks an idea (Any idea): the School Room's own picker steps — what sounds fun, how big a challenge — limited to
//    the kinds Mom chose and to what the family has ──
let actK=null;
function actPickOpen(iso,id){
  const r=actRec(iso,id); if(!r||!r.kinds||r.done) return Promise.resolve(false);
  actK={iso:iso,id:id,kid:r.kid,kinds:r.kinds.slice(),mood:null,lvl:null,last:null};
  return actIdeaData().then(function(){ actPickMood(); return true; });
}
function actPickPool(){ return actIdeas(actK.kid,{kinds:actK.kinds}); }
function actPickMood(){
  const A=window.plActApi, pool=actPickPool(), moods=A.moods().filter(function(m){ return pool.some(function(x){ return A.moodOk(x,m[0]); }); });
  if(!moods.length){ actSheet('<h2 '+ACT_H2+'>Hmm!</h2><div style="font-size:14px;margin:8px 0">No ideas of these kinds are ready yet. Ask Mom.</div>'); return; }
  actSheet('<h2 '+ACT_H2+'>What sounds fun, '+esc(actKidName(actK.kid))+'?</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+
    moods.map(function(m){ return '<button data-actk-mood="'+esc(m[0])+'" onclick="actPickLvl(\''+actJ(m[0])+'\')" style="min-height:64px;border:none;border-radius:14px;background:#111827;color:#fff;font-size:13px;font-weight:800;cursor:pointer;font-family:\'DM Sans\',sans-serif"><div style="font-size:28px">'+m[1]+'</div>'+esc(m[2])+'</button>'; }).join("")+'</div>');
}
function actPickLvl(mood){
  actK.mood=mood; const r=window.plActApi.range(actK.kid);
  actSheet('<h2 '+ACT_H2+'>How big a challenge?</h2>'+[[1,"\u25CF Easy peasy"],[2,"\u25CF\u25CF A real project"],[3,"\u25CF\u25CF\u25CF BIG challenge"]].map(function(p){
    return '<button data-actk-lvl="'+p[0]+'" onclick="actPickGo('+p[0]+')" style="display:block;width:100%;margin-bottom:8px;min-height:48px;border:none;border-radius:14px;background:'+(r&&p[0]>=r[0]&&p[0]<=r[1]?'#e07b2a':'#d1d5db')+';color:#fff;font-size:15px;font-weight:800;cursor:pointer;font-family:\'DM Sans\',sans-serif">'+p[1]+'</button>'; }).join("")+
    '<div style="font-size:11px;color:var(--muted);text-align:center">'+(r?'orange = usually right for '+esc(actKidName(actK.kid)):'Pick the size that fits today.')+'</div>');
}
function actPickGo(lvl){
  if(lvl) actK.lvl=lvl; const A=window.plActApi;
  let pool=actPickPool().filter(function(x){ return x.lvl==actK.lvl&&A.moodOk(x,actK.mood); });
  if(pool.length>1&&actK.last) pool=pool.filter(function(x){ return x.id!==actK.last; });
  if(!pool.length){ actSheet('<h2 '+ACT_H2+'>Hmm!</h2><div style="font-size:14px;margin:10px 0">Nothing matches \u2014 try a different challenge size.</div><button data-actk-back="1" onclick="actPickLvl(actK.mood)" '+ACT_GO.replace("background:#0f766e","background:#111827")+'>\u21A9 back</button>'); return null; }
  const x=pool[Math.floor(Math.random()*pool.length)]; actK.last=x.id;
  actSheet('<h2 '+ACT_H2+'>'+esc(x.t)+'</h2><div data-actk-idea="'+esc(x.id)+'" style="font-size:14px;color:#374151;margin:6px 0 4px">'+esc(x.d)+'</div>'+
    '<button data-actk-use="1" onclick="actPickSave(\''+actJ(x.id)+'\')" '+ACT_GO+'>\u2713 This one</button>'+
    '<button data-actk-again="1" onclick="actPickGo()" '+ACT_GO.replace("background:#0f766e","background:#111827")+'>\u{1F3B2} Show me another</button>');
  return x;
}
function actPickSave(aid){
  if(!actK) return false; const r=actRec(actK.iso,actK.id), x=window.plActApi.find(aid);
  if(!r||!x||r.done||actK.kinds.indexOf(x.cat)<0) return false;
  r.pick={act:x.id,t:x.t};
  if(actLive()) db.ref("actTime/"+actK.iso+"/"+actK.id+"/pick").set(r.pick);
  actClose(); actK=null; actPaint(); return true;
}
// ACTTIME_END
if(typeof window!=="undefined") window._haLazy_acttime=true;   // haLazyReady("acttime")

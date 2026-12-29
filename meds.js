// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// meds.js — 💊 MEDICINES (lazy). index.html's MEDS block loads it (haLazyLoad("meds")) only when a page asks for it: Mom's Day ▸
// ❤️ Health ▸ 💊 Medicines today, and each person's Health page later (that page calls medCardHTML(person), guarded with typeof).
// A classic script: its functions join the page's one global scope. Every name starts with "med".
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// MEDS_START — 💊 Medicines, slice 6 of PLAN_health_category_2026-11-17.md: enter, the times table, Taken, the record. Her words
//   2026-11-17: "I would love for there to be an option per person to like add medicine reminders". Her answers 2026-11-18:
//   who taps "Taken" for a kid = "You choose per medicine": a parent only, unless she switches on "this kid can tap it" for that
//   medicine; "Every 4 hours" = counted from when the last one was really taken (a late dose moves the next one later). Built on
//   her "start those other 9" (2026-12-05).
//   THE SAFETY RULE (hard): the app records and reminds only what a parent typed. It never suggests a medicine, a dose, a gap or
//   a maximum. Every box starts empty, with no example. A kid can never add, change, stop or undo a medicine.
//   THE RECORD (beside the weigh-ins, in wellness/, which the app already saves to):
//     wellness/meds/<id> = {who, what, how:"every"|"times"|"needed", every?, times?:["HH:MM",…], long:"days"|"date"|"open",
//       days?, start:"YYYY-MM-DD", end?:"YYYY-MM-DD", note?, kidTap?:true, by:"mom"|"dad", ts, edited?, stopped?}
//       who = "mom" | "dad" | a kid's id. what = the parent's own words (name and amount); the app stores the text and never reads it.
//     wellness/medLog/<id>/<key> = {at, by, ts, slot?, fix?} — at = when it was really taken (ms), by = "mom" | "dad" | the kid,
//       ts = when the tap was made, slot = the set time it answers ("times" only), fix = who corrected the time.
//   SAVES (each behind medLive() = db && !_dryRun(); targeted paths only, never the whole wellness node or the whole list):
//     add = ONE set of wellness/meds/<new id> · edit = ONE update of that medicine's own fields · stop / start again = ONE leaf ·
//     Taken = ONE set of wellness/medLog/<id>/<new key> · undo = ONE remove of that entry · fix the time = ONE update of that entry.
//   Slice 7 (MEDREMIND, below and in index.html): reminders, the ding, the 🔴 Now row, "after another medicine", a course ending on
//   its own. Its lines inside this block end /*MEDREMIND*/.
//   READING: the whole list only on a parent's device (medListen). A kid's own tablet reads only the medicines a parent marked for that
//   kid to tap (MEDKID, below). Dad's link reads the kids' and his own, for the doses due on his page (MEDDAD, below).
var medData={meds:{},log:{}}, medOn=false, medWho=null, medF=null, medFold={};
function medLive(){ return !!(typeof db!=="undefined"&&db)&&!(typeof _dryRun==="function"&&_dryRun()); }
// a parent = the Mom switch on, or Dad's own device (her plan §5: "Mom mode, or Dad on his device")
function medParent(){ return (typeof momHere==="function"&&!!momHere())||(typeof _kioskD==="function"&&!!_kioskD()); }
function medParentId(){ return (typeof momHere==="function"&&momHere())?"mom":"dad"; }
function medKids(){ return (typeof ROSTER!=="undefined"&&Array.isArray(ROSTER))?ROSTER.filter(function(k){ return k&&k!=="mom"&&k!=="dad"; }):[]; }
function medIsKid(p){ return medKids().indexOf(p)>=0; }
// the same people, in the same order, as the Health page's row (slice 1: each kid, Mom, Dad)
function medPeople(){ return (typeof hpgPeople==="function")?hpgPeople():medKids().concat(["mom","dad"]); }
function medCountOf(p){ return Object.keys(medData.meds||{}).filter(function(id){ const m=medOf(id); return m&&m.who===p&&!m.stopped&&!medDone(m); }).length; }   /*MEDREMIND: a finished course no longer counts*/
function medName(p){ return (typeof hhWhoName==="function")?hhWhoName(p):(p==="mom"?"Mom":p==="dad"?"Dad":String(p)); }
// who may tap Taken on THIS device: a parent always; the kid only on their own page and only where the parent switched it on
function medActor(m){
  if(!m) return null;
  if(medParent()) return medParentId();
  if(m.kidTap===true&&medIsKid(m.who)&&typeof kcKid!=="undefined"&&kcKid===m.who) return m.who;
  return null;
}
function medListen(){
  if(medOn||typeof db==="undefined"||!db) return;
  if(!((typeof momHereReal==="function"&&momHereReal())||medParent())) return;   // MEDKID: a kid's device never reads the whole list
  medKidStop(); medOn=true;
  db.ref("wellness/meds").on("value",function(s){ medData.meds=s.val()||{}; medKidSaw.meds=true; medKidSync(); medDadSync(); medRepaint(); });
  db.ref("wellness/medLog").on("value",function(s){ medData.log=s.val()||{}; medRepaint(); });
  db.ref("wellness/medKid").on("value",function(s){ medKidSaw.list=s.val()||{}; medKidSync(); });   // MEDKID
  db.ref("wellness/medDad").on("value",function(s){ medDadSaw=s.val()||{}; medDadSync(); });   // MEDDAD
}
// redraws only a page that shows medicines: ❤️ Health ▸ 💊 Medicines, or a person's Health page (slice 1's healthPageRedraw)
function medRepaint(){ try{
  if(typeof medRemind==="function") medRemind();   /*MEDREMIND: the Now row, the list line, the ding and the next due timer*/
  if(typeof medShowing==="function"&&medShowing()&&typeof renderMomsPlan==="function"){ const c=document.getElementById("content"); if(c) renderMomsPlan(c); return; }
  if(typeof hpgShowing==="function"&&hpgShowing()&&typeof healthPageRedraw==="function") healthPageRedraw();
}catch(e){} }
function medToast(s){ if(typeof gwShowToast==="function") gwShowToast(s); }
function medKey(p){ return p+Date.now().toString(36)+Math.floor(Math.random()*1679616).toString(36); }
// ── time ──
function medPad(n){ return String(n).padStart(2,"0"); }
function medIso(ms){ const d=new Date(ms); return d.getFullYear()+"-"+medPad(d.getMonth()+1)+"-"+medPad(d.getDate()); }
function medToday(){ return medIso(Date.now()); }
function medAddDays(iso,n){ const d=new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n); return medIso(d.getTime()); }
function medAt(iso,hhmm){ const p=String(hhmm).split(":"), d=new Date(iso+"T12:00:00"); d.setHours(+p[0],+p[1],0,0); return d.getTime(); }
function medClock(ms){ const d=new Date(ms); let h=d.getHours(); const ap=h>=12?"PM":"AM"; h=h%12||12; return h+":"+medPad(d.getMinutes())+" "+ap; }
function medHHMM(ms){ const d=new Date(ms); return medPad(d.getHours())+":"+medPad(d.getMinutes()); }
function medDay(iso){ return new Date(iso+"T12:00:00").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}); }
function medOkTime(s){ return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(s||"")); }
// ── reading the record ──
function medOf(id){ const m=medData.meds&&medData.meds[id]; return (m&&typeof m==="object")?m:null; }
function medLogOf(id){ const L=(medData.log&&medData.log[id])||{}; return Object.keys(L).filter(function(k){ return L[k]&&isFinite(+L[k].at); }).map(function(k){ return Object.assign({key:k},L[k]); }).sort(function(a,b){ return a.at-b.at; }); }
function medLast(id){ const L=medLogOf(id); return L.length?L[L.length-1]:null; }
function medTakenAt(id,iso,slot){ return medLogOf(id).find(function(e){ return e.slot===slot&&medIso(e.at)===iso; })||null; }
function medTimes(m){ return (Array.isArray(m&&m.times)?m.times:[]).filter(medOkTime).slice().sort(); }
function medOnDay(m,iso){ return !!m&&!m.stopped&&(!m.start||iso>=m.start)&&(!m.end||iso<=m.end); }
// when the next one is due (ms), or null. "every": from when the last one was REALLY taken (her answer 2026-11-18); none yet = null.
// "times": the set time it is now, or the next one, not yet ticked; today, then the next day the course runs. A set time that a later
// one has passed is medMissed (below): it keeps its own row and never stands in the later one's place. "needed": never due.
function medNextDue(id){
  const m=medOf(id); if(!m||m.stopped) return null;
  if(m.how==="every"){ const h=+m.every, last=medLast(id); return (h>0&&last)?last.at+h*3600000:null; }
  if(m.how==="after") return medAfterDue(id,m);   /*MEDREMIND*/
  if(m.how==="times"){
    const T=medTimes(m), t0=medToday();
    for(let d=0;d<2;d++){ const iso=medAddDays(t0,d); if(!medOnDay(m,iso)) continue; for(let i=0;i<T.length;i++){ if(!medTakenAt(id,iso,T[i])&&!medMissed(id,iso,T[i],Date.now())) return medAt(iso,T[i]); } }
  }
  return null;
}
// MEDEACH — each set time reminds on its own (found 2026-12-27 walking the app: with 8:00 AM not ticked, the 8:00 PM one never showed,
//   on any page, and never dinged). A set time is "missed" once a later set time that day has come, or was ticked, and it wasn't. It
//   stays on the list as "not ticked" till the day ends, beside the one that is due now. Only what the parent typed is shown, as
//   before: no advice, and nothing is saved.
function medMissed(id,iso,t,now){
  const m=medOf(id); if(!m||m.how!=="times"||medTakenAt(id,iso,t)) return false;
  return medTimes(m).some(function(u){ return u>t&&(medAt(iso,u)<=now||!!medTakenAt(id,iso,u)); });
}
// the next time this medicine comes due after now, for the timer: an earlier one still waiting must not hide it
function medAhead(id,now){
  const m=medOf(id); if(!m||m.stopped||m.how==="needed") return null;
  if(m.how!=="times"){ const d=medNextDue(id); return (d!=null&&d>now)?d:null; }
  const T=medTimes(m), t0=medIso(now);
  for(let d=0;d<2;d++){ const iso=medAddDays(t0,d); if(!medOnDay(m,iso)) continue; for(let i=0;i<T.length;i++){ const at=medAt(iso,T[i]); if(at>now&&!medTakenAt(id,iso,T[i])) return at; } }
  return null;
}
// ── Taken (a parent, or the kid where the parent allowed it) ──
function medTake(id,slot){
  const m=medOf(id); if(!m||m.stopped) return false;
  const by=medActor(m); if(!by) return false;
  const now=Date.now(), iso=medIso(now);
  if(!medOnDay(m,iso)) return false;   // before its first day or after its last: nothing to tick (Edit moves the dates)
  if(m.how==="times"&&(slot==null||slot==="")) return false;   // a set-times medicine is ticked against one of its times
  if(slot!=null&&slot!==""){
    if(m.how!=="times"||medTimes(m).indexOf(slot)<0||!medOnDay(m,iso)) return false;
    if(medTakenAt(id,iso,slot)){ medToast("Already ticked."); return false; }
  } else slot=null;
  const last=medLast(id); if(last&&now-last.at<60000&&(last.slot||null)===slot){ medToast("Already recorded just now."); return false; }
  // an early tap asks first: the parent's own time, read back (her plan §5). Nothing is ever suggested.
  const due=slot?medAt(iso,slot):((m.how==="every"||m.how==="after")?medNextDue(id):null);   /*MEDREMIND*/
  if(((due&&now<due)||(m.how==="after"&&!due))&&typeof confirm==="function"&&!confirm("Earlier than the time you set. Record anyway?")) return false;   /*MEDREMIND: "after" asks too, before its time or while it still waits*/
  const late=!!slot&&medMissed(id,iso,slot,now);   // MEDEACH: ticked after a later one came due
  const key=medKey("t"), rec={at:now,by:by,ts:now}; if(slot) rec.slot=slot;
  (medData.log[id]=medData.log[id]||{})[key]=rec;
  if(medLive()) db.ref("wellness/medLog/"+id+"/"+key).set(rec);
  else medToast("💊 Taken (dry run, nothing saved)");
  if(late) medToast("Recorded at "+medClock(now)+". A parent can fix the time on the Health page.");
  medRepaint(); return true;
}
function medUndo(id,key){
  if(!medParent()) return false;
  const L=medData.log&&medData.log[id]; if(!L||!L[key]) return false;
  delete L[key];
  if(medLive()) db.ref("wellness/medLog/"+id+"/"+key).remove();
  medRepaint(); return true;
}
// the parent corrects when it was really taken (same day as the entry, never in the future): the next one counts from it
function medFixTime(id,key,hhmm){
  if(!medParent()||!medOkTime(hhmm)) return false;
  const L=medData.log&&medData.log[id], e=L&&L[key]; if(!e) return false;
  const at=medAt(medIso(e.at),hhmm); if(at>Date.now()){ medToast("That time has not come yet."); medRepaint(); return false; }
  const fix=medParentId(); e.at=at; e.fix=fix;
  if(medLive()) db.ref("wellness/medLog/"+id+"/"+key).update({at:at,fix:fix});
  medRepaint(); return true;
}
// ── enter and change (a parent only) ──
function medBlank(who){ return {id:null,who:who,what:"",how:"",every:"",gap:"",after:"",times:[""],long:"",days:"",end:"",note:"",kidTap:false,err:""}; }   /*MEDREMIND*/
function medAdd(who){ if(!medParent()) return false; if(medPeople().indexOf(who)<0) return false; medF=medBlank(who); medRepaint(); return true; }
function medEdit(id){
  if(!medParent()) return false; const m=medOf(id); if(!m) return false;
  medF={id:id,who:m.who,what:m.what||"",how:m.how||"",every:m.every!=null?String(m.every):"",gap:m.gap!=null?String(m.gap):"",after:m.after||"",   /*MEDREMIND*/
    times:medTimes(m).length?medTimes(m):[""],   /*MEDREMIND*/
    long:m.long||"",days:m.days!=null?String(m.days):"",end:m.long==="date"&&m.end?m.end:"",note:m.note||"",kidTap:m.kidTap===true,err:""};
  medRepaint(); return true;
}
// redraws only when a part of the form appears or goes (the time list, the date box): typing never loses its place
function medFSet(k,v){ if(!medF||!medParent()) return; const was=medF[k];
  if(k==="kidTap") medF.kidTap=!!v; else if(["what","how","every","gap","after","long","days","end","note"].indexOf(k)>=0) medF[k]=String(v==null?"":v);   /*MEDREMIND*/
  if((k==="how"&&(was==="times")!==(medF.how==="times"))||(k==="long"&&(was==="date")!==(medF.long==="date"))) medRepaint(); }
function medRadio(el){ try{ const r=el.parentNode.querySelector('input[type=radio]'); if(r) r.checked=true; }catch(e){} }
function medFTime(i,v){ if(medF&&medParent()&&i>=0&&i<medF.times.length) medF.times[i]=String(v||""); }
function medFTimeAdd(){ if(medF&&medParent()){ medF.times.push(""); medRepaint(); } }
function medFTimeDel(i){ if(medF&&medParent()&&medF.times.length>1){ medF.times.splice(i,1); medRepaint(); } }
function medFCancel(){ medF=null; medRepaint(); }
function medSave(){
  if(!medF||!medParent()) return false;
  const F=medF, err=function(s){ F.err=s; medRepaint(); return false; };
  const what=String(F.what||"").trim(); if(!what) return err("Type what it is.");
  if(["every","times","after","needed"].indexOf(F.how)<0) return err("Pick when.");   /*MEDREMIND*/
  let every=null, times=null;
  if(F.how==="every"){ every=parseFloat(F.every); if(!(every>0&&every<=720)||!/^\s*\d+(\.\d+)?\s*$/.test(F.every)) return err("Type the hours."); }
  let gap=null, after=null;   /*MEDREMIND: N hours after another medicine on this person's list*/
  if(F.how==="after"){ gap=parseFloat(F.gap); if(!(gap>0&&gap<=720)||!/^\s*\d+(\.\d+)?\s*$/.test(F.gap)) return err("Type the hours."); if(medAfterChoices(F).indexOf(F.after)<0) return err("Pick the other medicine."); after=F.after; }   /*MEDREMIND*/
  if(F.how==="times"){ times=F.times.filter(function(t){ return String(t||"").trim(); }); if(!times.length) return err("Add a time."); if(!times.every(medOkTime)) return err("Check the times."); times=times.filter(function(t,i){ return times.indexOf(t)===i; }).sort(); }
  if(["days","date","open"].indexOf(F.long)<0) return err("Pick for how long.");
  const old=F.id?medOf(F.id):null, start=(old&&old.start)||medToday();
  let days=null, end=null;
  if(F.long==="days"){ days=parseInt(F.days,10); if(!(days>=1&&days<=3650)||!/^\s*\d+\s*$/.test(F.days)) return err("Type the days."); end=medAddDays(start,days-1); }
  if(F.long==="date"){ if(!/^\d{4}-\d{2}-\d{2}$/.test(F.end)) return err("Pick the last day."); if(F.end<start) return err("The last day is before the start."); end=F.end; }
  const note=String(F.note||"").trim(), kidTap=medIsKid(F.who)&&F.kidTap===true;
  const fields={what:what,how:F.how,every:every,gap:gap,after:after,times:times,long:F.long,days:days,end:end,note:note||null,kidTap:kidTap||null};   /*MEDREMIND*/
  if(F.id){
    if(!old) return err("That medicine is gone.");
    fields.edited=Date.now();
    const m=medData.meds[F.id]; Object.keys(fields).forEach(function(k){ if(fields[k]==null) delete m[k]; else m[k]=fields[k]; });
    if(medLive()) db.ref("wellness/meds/"+F.id).update(fields);
  } else {
    if(medPeople().indexOf(F.who)<0) return err("Pick who it is for.");
    const id=medKey("m"), rec={who:F.who,start:start,by:medParentId(),ts:Date.now()};
    Object.keys(fields).forEach(function(k){ if(fields[k]!=null) rec[k]=fields[k]; });
    medData.meds[id]=rec;
    if(medLive()) db.ref("wellness/meds/"+id).set(rec);
  }
  if(!medLive()) medToast("💊 Saved (dry run, nothing saved)");
  medF=null; medRepaint(); return true;
}
function medStop(id){
  if(!medParent()) return false; const m=medOf(id); if(!m||m.stopped) return false;
  if(typeof confirm==="function"&&!confirm("Stop this medicine? Its record stays.")) return false;
  m.stopped=Date.now();
  if(medLive()) db.ref("wellness/meds/"+id+"/stopped").set(m.stopped);
  medRepaint(); return true;
}
function medRestart(id){
  if(!medParent()) return false; const m=medOf(id); if(!m||!m.stopped) return false;
  delete m.stopped;
  if(medLive()) db.ref("wellness/meds/"+id+"/stopped").remove();
  medRepaint(); return true;
}
function medPick(p){ if(medPeople().indexOf(p)>=0){ medWho=p; medRepaint(); } }
function medFoldT(k){ medFold[k]=!medFold[k]; medRepaint(); }
// ── drawing ──
const MED_BTN="border:1.5px solid #2B7A78;background:#fff;color:#1f5e5c;border-radius:10px;padding:6px 12px;font-size:12.5px;font-weight:800;cursor:pointer;font-family:'DM Sans',sans-serif;min-height:34px";
const MED_GO="border:none;background:#2B7A78;color:#fff;border-radius:10px;padding:7px 14px;font-size:13px;font-weight:800;cursor:pointer;font-family:'DM Sans',sans-serif;min-height:36px";
const MED_SM="border:1px solid #d1d5db;background:#fff;color:#4b5563;border-radius:8px;padding:3px 8px;font-size:11.5px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif";
function medWhen(m){
  if(m.how==="every") return "Every "+esc(String(m.every))+" "+(+m.every===1?"hour":"hours");
  if(m.how==="after"){ const o=medOf(m.after); return esc(String(m.gap))+" "+(+m.gap===1?"hour":"hours")+" after "+(o?esc(o.what):"another medicine"); }   /*MEDREMIND*/
  if(m.how==="times") return "At "+medTimes(m).map(function(t){ return medClock(medAt(medToday(),t)); }).join(", ");
  return "Only when needed";
}
function medLong(m){
  if(m.end) return (medToday()>m.end?"Last day was ":"Last day ")+medDay(m.end);
  return "Until you stop it";
}
function medTick(id,e,P){
  return '<div data-med-taken="'+esc(e.key)+'" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 0;font-size:13px">'
    +'<span style="color:#15803d;font-weight:800">✓ '+medClock(e.at)+'</span>'
    +(e.slot?'<span style="color:var(--muted);font-size:12px">for '+medClock(medAt(medIso(e.at),e.slot))+'</span>':'')
    +'<span style="color:#4b5563;font-size:12px">'+esc(medName(e.by))+(e.fix?' · time fixed':'')+'</span>'
    +(P?'<input type="time" aria-label="Fix the time" value="'+medHHMM(e.at)+'" onchange="medFixTime(\''+id+'\',\''+esc(e.key)+'\',this.value)" style="font-size:12px;padding:2px 4px;border:1px solid #d1d5db;border-radius:6px">'
      +'<button style="'+MED_SM+'" onclick="medUndo(\''+id+'\',\''+esc(e.key)+'\')">↩ Undo</button>':'')
    +'</div>';
}
function medTakeBtn(id,slot,missed){ return '<button data-med-take="'+id+(slot?'|'+slot:'')+'" style="'+(missed?MED_BTN:MED_GO)+'" onclick="medTake(\''+id+'\''+(slot?',\''+slot+'\'':'')+')">'+(missed?'Taken earlier':'✓ Taken')+'</button>'; }   // MEDEACH: the passed one looks and reads different, so it is never the one tapped for now
function medTableHTML(id,P){
  const m=medOf(id), iso=medToday(), today=medLogOf(id).filter(function(e){ return medIso(e.at)===iso; }), can=!!medActor(m);
  let h='';
  if(m.how==="times"){
    if(!medOnDay(m,iso)) return '<div style="font-size:12.5px;color:var(--muted);padding:4px 0">'+(m.start&&iso<m.start?'Starts '+medDay(m.start)+'.':'No set times today.')+'</div>'+today.map(function(e){ return medTick(id,e,P); }).join("");
    const due=medNextDue(id);
    medTimes(m).forEach(function(t){
      const e=medTakenAt(id,iso,t), at=medAt(iso,t);
      if(e) h+=medTick(id,e,P);
      else h+='<div data-med-slot="'+t+'" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 0;font-size:13px"><span style="font-weight:800">'+medClock(at)+'</span>'
        +(medMissed(id,iso,t,Date.now())?'<span data-med-missed="'+t+'" style="color:#b45309;font-weight:800;font-size:12px">not ticked</span>':due===at?'<span style="color:#b45309;font-weight:800;font-size:12px">due</span>':'')+(can?medTakeBtn(id,t,medMissed(id,iso,t,Date.now())):'')+'</div>';
    });
    return h;
  }
  h+=today.map(function(e){ return medTick(id,e,P); }).join("");
  if(!medOnDay(m,iso)) return h+'<div style="font-size:12.5px;color:var(--muted);padding:4px 0">'+(m.start&&iso<m.start?'Starts '+medDay(m.start)+'.':'Last day was '+medDay(m.end)+'.')+'</div>';
  if(m.how==="every"||m.how==="after"){   /*MEDREMIND: "after" waits for the other one, then counts from when it was really taken*/
    const due=medNextDue(id), o=medOf(m.after);   /*MEDREMIND*/
    const line=due?('Next: due '+(medIso(due)===iso?'':medDay(medIso(due))+' ')+medClock(due)):(m.how==="after"?'Waits until '+(o?esc(o.what):'the other medicine')+' is taken.':'Not taken yet. The first Taken starts the count.');   /*MEDREMIND*/
    h+='<div data-med-next="1" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 0;font-size:13px"><span style="color:#b45309;font-weight:800">'+line+'</span>'+(can?medTakeBtn(id):'')+'</div>';
  } else {
    h+='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 0;font-size:13px">'+(today.length?'':'<span style="color:var(--muted)">None today.</span>')+(can?medTakeBtn(id):'')+'</div>';
  }
  return h;
}
function medItemHTML(id,P){
  const m=medOf(id);
  const tap=medIsKid(m.who)?(m.kidTap===true?esc(medName(m.who))+' can tap Taken':'A parent taps Taken'):'';
  return '<div data-med="'+id+'" style="border:1.5px solid #DEF2F1;border-radius:12px;padding:10px 12px;margin-top:8px;background:#fff">'
    +'<div style="font-size:14.5px;font-weight:800;color:#1f2937;word-break:break-word">'+esc(m.what)+'</div>'
    +'<div style="font-size:12px;color:#4b5563;margin-top:2px">'+medWhen(m)+' · '+medLong(m)+(m.note?' · '+esc(m.note):'')+(tap?' · '+tap:'')+'</div>'
    +'<div style="font-size:11.5px;font-weight:800;color:#2B7A78;margin-top:8px;text-transform:uppercase;letter-spacing:.4px">Today</div>'
    +medTableHTML(id,P)
    +(P?'<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button style="'+MED_BTN+'" onclick="medEdit(\''+id+'\')">✎ Edit</button><button style="'+MED_BTN+'" onclick="medStop(\''+id+'\')">⏹ Stop</button></div>':'')
    +'</div>';
}
function medFormHTML(){
  const F=medF, kid=medIsKid(F.who);
  const rad=function(k,v,lbl){ return '<label style="display:flex;align-items:center;gap:6px;font-size:13px;padding:3px 0;cursor:pointer"><input type="radio" name="medf-'+k+'" value="'+v+'"'+(F[k]===v?' checked':'')+' onchange="medFSet(\''+k+'\',\''+v+'\')">'+lbl+'</label>'; };
  const inp='font-size:13px;padding:5px 7px;border:1.5px solid #d1d5db;border-radius:8px;font-family:\'DM Sans\',sans-serif';
  const lab=function(s){ return '<div style="font-size:12px;font-weight:800;color:#374151;margin-top:10px">'+s+'</div>'; };
  let h='<div data-med-form="1" style="border:2px solid #2B7A78;border-radius:12px;padding:12px;margin-top:8px;background:#f8fffe">'
    +'<div style="font-size:14px;font-weight:800">'+(F.id?'✎ Change a medicine':'＋ Add a medicine')+' for '+esc(medName(F.who))+'</div>'
    +lab('What it is and how much, in your words')
    +'<input data-medf="what" type="text" maxlength="160" value="'+esc(F.what)+'" oninput="medFSet(\'what\',this.value)" style="'+inp+';width:100%;box-sizing:border-box">'
    +lab('When')
    +rad("how","every",'Every <input data-medf="every" type="text" inputmode="decimal" size="4" value="'+esc(F.every)+'" oninput="medFSet(\'every\',this.value)" onfocus="medFSet(\'how\',\'every\');medRadio(this)" style="'+inp+';width:56px"> hours, counted from when the last one was taken')
    +rad("how","times","At these times");
  if(F.how==="times"){
    h+='<div style="padding-left:26px">'+F.times.map(function(t,i){ return '<div style="display:flex;gap:6px;align-items:center;margin:3px 0"><input data-medf="time" type="time" value="'+esc(t)+'" onchange="medFTime('+i+',this.value)" style="'+inp+'">'+(F.times.length>1?'<button style="'+MED_SM+'" onclick="medFTimeDel('+i+')">✕</button>':'')+'</div>'; }).join("")
      +'<button style="'+MED_SM+'" onclick="medFTimeAdd()">＋ Another time</button></div>';
  }
  h+=medAfterRadio(rad,inp)   /*MEDREMIND: the plan's order: every · at these times · after another · only when needed*/
    +rad("how","needed","Only when needed")   /*MEDREMIND*/
    +lab('For how long')
    +rad("long","days",'<input data-medf="days" type="text" inputmode="numeric" size="4" value="'+esc(F.days)+'" oninput="medFSet(\'days\',this.value)" onfocus="medFSet(\'long\',\'days\');medRadio(this)" style="'+inp+';width:56px"> days, starting '+(F.id&&medOf(F.id)&&medOf(F.id).start?medDay(medOf(F.id).start):'today'))
    +rad("long","date",'Until a date'+(F.long==="date"?' <input data-medf="end" type="date" value="'+esc(F.end)+'" onchange="medFSet(\'end\',this.value)" style="'+inp+'">':''))
    +rad("long","open","Until I stop it")
    +lab('Note (if you want one)')
    +'<input data-medf="note" type="text" maxlength="160" value="'+esc(F.note)+'" oninput="medFSet(\'note\',this.value)" style="'+inp+';width:100%;box-sizing:border-box">'
    +(kid?'<label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-top:10px;cursor:pointer"><input data-medf="kidTap" type="checkbox"'+(F.kidTap?' checked':'')+' onchange="medFSet(\'kidTap\',this.checked)">'+esc(medName(F.who))+' can tap Taken</label>'
      +'<div style="font-size:11.5px;color:var(--muted);padding-left:26px">Off: only a parent taps Taken.</div>':'')
    +(F.err?'<div data-med-err="1" style="color:#b91c1c;font-size:12.5px;font-weight:800;margin-top:8px">'+esc(F.err)+'</div>':'')
    +'<div style="display:flex;gap:8px;margin-top:12px"><button style="'+MED_GO+'" onclick="medSave()">Save</button><button style="'+MED_BTN+'" onclick="medFCancel()">Cancel</button></div>'
    +'</div>';
  return h;
}
function medRecordHTML(person){
  const ids=Object.keys(medData.meds||{}).filter(function(id){ const m=medOf(id); return m&&m.who===person; });
  const all=[]; ids.forEach(function(id){ medLogOf(id).forEach(function(e){ all.push({id:id,e:e}); }); });
  all.sort(function(a,b){ return b.e.at-a.e.at; });
  const open=!!medFold["rec_"+person];
  let h='<div data-med-record="'+esc(person)+'" style="margin-top:10px"><button style="'+MED_SM+'" onclick="medFoldT(\'rec_'+esc(person)+'\')">'+(open?'▾':'▸')+' 📜 Record ('+all.length+')</button>';
  if(open){
    if(!all.length) h+='<div style="font-size:12.5px;color:var(--muted);padding:6px 2px">Nothing recorded yet.</div>';
    let day='';
    all.slice(0,200).forEach(function(x){ const d=medIso(x.e.at); if(d!==day){ day=d; h+='<div style="font-size:11.5px;font-weight:800;color:#2B7A78;margin-top:8px">'+medDay(d)+'</div>'; }
      h+='<div style="font-size:12.5px;padding:2px 0">'+medClock(x.e.at)+' · '+esc(medOf(x.id).what)+' · '+esc(medName(x.e.by))+(x.e.fix?' · time fixed':'')+'</div>'; });
    if(all.length>200) h+='<div style="font-size:11.5px;color:var(--muted);margin-top:6px">Showing the newest 200. The rest are kept.</div>';
  }
  return h+'</div>';
}
// THE ONE ENTRY for a person's Health page (slice 1 calls it, guarded with typeof). A parent sees everything for that person;
// any other device sees only that kid's own medicines the parent let them tap, on that kid's own page — or nothing ("").
function medCardHTML(person){
  try{
    medListen();
    const P=medParent();
    const ids=Object.keys(medData.meds||{}).filter(function(id){ const m=medOf(id); return m&&m.who===person; })
      .sort(function(a,b){ return (medOf(a).ts||0)-(medOf(b).ts||0); });
    const live=ids.filter(function(id){ return !medOf(id).stopped&&!medDone(medOf(id)); }), stopped=ids.filter(function(id){ return !!medOf(id).stopped; });   /*MEDREMIND: past its last day = Finished*/
    if(!P){ const mine=live.filter(function(id){ return medActor(medOf(id))===person; }); if(!mine.length) return "";
      return '<div data-med-card="'+esc(person)+'" style="background:#fff;border-radius:14px;padding:12px;box-shadow:0 1px 4px rgba(0,0,0,.06)"><div style="font-size:15px;font-weight:800">💊 Medicines</div>'+mine.map(function(id){ return medItemHTML(id,false); }).join("")+'</div>'; }
    let h='<div data-med-card="'+esc(person)+'" style="background:#fff;border-radius:14px;padding:12px;box-shadow:0 1px 4px rgba(0,0,0,.06)">'
      +'<div style="display:flex;align-items:center;gap:8px;justify-content:space-between"><div style="font-size:15px;font-weight:800">💊 Medicines</div>'
      +((medF&&medF.who===person)?'':'<button data-med-add="'+esc(person)+'" style="'+MED_BTN+'" onclick="medAdd(\''+esc(person)+'\')">＋ Add a medicine</button>')+'</div>';
    if(medF&&medF.who===person) h+=medFormHTML();
    if(!live.length&&!(medF&&medF.who===person)) h+='<div style="font-size:12.5px;color:var(--muted);padding:8px 2px 2px">No medicines for '+esc(medName(person))+'.</div>';
    h+=live.map(function(id){ return (medF&&medF.id===id)?'':medItemHTML(id,true); }).join("");
    if(stopped.length){ const open=!!medFold["stop_"+person];
      h+='<div style="margin-top:10px"><button style="'+MED_SM+'" onclick="medFoldT(\'stop_'+esc(person)+'\')">'+(open?'▾':'▸')+' Stopped ('+stopped.length+')</button>'
        +(open?stopped.map(function(id){ const m=medOf(id); return '<div data-med-stopped="'+id+'" style="font-size:12.5px;padding:6px 2px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="font-weight:700">'+esc(m.what)+'</span><span style="color:var(--muted)">stopped '+medDay(medIso(m.stopped))+'</span><button style="'+MED_SM+'" onclick="medRestart(\''+id+'\')">↩ Start again</button></div>'; }).join(""):'')+'</div>'; }
    h+=medFinishedHTML(ids);   /*MEDREMIND*/
    h+=medRecordHTML(person);
    return h+'</div>';
  }catch(e){ return ""; }
}
// Mom's Day ▸ ❤️ Health ▸ 💊 Medicines: one person's 💊 card. Whose is picked on the Health row itself (index.html medRowHTML: the
// people chips there call medPick on this page), so the page draws no second row of people.
function medPage(el){
  medListen();
  const P=medPeople(); if(P.indexOf(medWho)<0){ medWho=P.find(function(p){ return medCountOf(p)>0; })||P[0]; }
  const head=mwBanner('Medicines you type in, and when they were taken')+mpSubnav('meds');
  if(!medParent()){ el.innerHTML=head+'<div style="padding:28px 16px;text-align:center;color:var(--muted);font-size:13px">\ud83d\udd12 For a parent.</div>'; return; }
  el.innerHTML='<div style="font-family:\'DM Sans\',sans-serif;padding-bottom:28px">'+head
    +'<div style="padding:10px 12px 0">'+medCardHTML(medWho)+'</div>'
    +'<div style="font-size:11.5px;color:var(--muted);padding:10px 16px 0;text-align:center">The app keeps only what you type. It never suggests a medicine, an amount or a time.</div></div>';
}
// MEDREMIND_START — 💊 slice 7 of PLAN_health_category_2026-11-17.md: reminders, "after another medicine", a course that ends itself
//   (her "start those other 9", 2026-12-05; plan §5 and the slice 7 row: "The 🔴 Now row, the ding, the line on the list page" ·
//   saves "nothing new"). Her answers 2026-11-18 hold: "every N hours" counts from when the last one was really taken, and a kid
//   taps Taken only where she switched it on for that medicine (medActor, slice 6). Nothing here writes: a reminder is read from
//   wellness/meds and wellness/medLog, which load only where they did before (a parent's device: index.html's MEDREMIND loads this
//   file where Mom mode is really on, as her private pages do; never a kiosk, Dad's link at start-up or the TV; a kid's own tablet reads
//   only that kid's marked medicines, MEDKID below).
//   · "after another": {how:"after", after:<the other medicine's id, same person>, gap:<hours>} on the medicine itself. It waits
//     ("Waits until … is taken.") and gets its time when the other one is ticked: due = when the other was really taken + gap.
//     Ticked since then = waiting again. Her plan's words: it "gets its time when the antibiotic is ticked".
//   · a course ends itself: past its last day (end) it is Finished. Worked out from the dates on every device, never saved, so
//     there is nothing to move and nothing to undo; Edit moves the dates, as before. Its record stays in 📜 Record.
//   · due = medNextDue at or before now, on a day the course runs. Shown as 🔴 Now rows on Home Base (medNowHTML), one line on the
//     kid's list page (medLineHTML), and Home Base's alert list (medAlertList → HBALERT: the red number and the ding, which plays
//     only where Mom mode is really on: hbDingHere). One timer per device waits for the next due time (no repeating interval).
function medDone(m){ return !!(m&&!m.stopped&&m.end&&medToday()>m.end); }
// following "after" links from id reaches target? (so two medicines can never wait for each other)
function medAfterHits(id,target){ for(let i=0;i<50&&id;i++){ if(id===target) return true; const m=medOf(id); id=(m&&m.how==="after")?m.after:null; } return false; }
// what a medicine may wait for: another medicine on the same person's list, running, not waiting (in a chain) for this one
function medAfterChoices(F){
  const old=F.id?medOf(F.id):null;
  return Object.keys(medData.meds||{}).filter(function(id){ const m=medOf(id);
    if(!m||m.who!==F.who||id===F.id) return false;
    if(F.id&&medAfterHits(id,F.id)) return false;
    return (!m.stopped&&!medDone(m))||(old&&old.after===id); });
}
function medAfterDue(id,m){
  const g=+m.gap, o=medLast(m.after), mine=medLast(id);
  if(!(g>0)||!o) return null;   // the other one not taken yet: it waits
  if(mine&&mine.at>=o.at) return null;   // already taken for that one: waits for the next
  return o.at+g*3600000;
}
function medAfterRadio(rad,inp){
  const F=medF, ch=medAfterChoices(F);
  // the other medicine is picked from this person's own list, as she typed it (never a list the app supplies)
  return rad("how","after",'<input data-medf="gap" type="text" inputmode="decimal" size="4" value="'+esc(F.gap)+'" oninput="medFSet(\'gap\',this.value)" onfocus="medFSet(\'how\',\'after\');medRadio(this)" style="'+inp+';width:56px"> hours after another medicine on this list')
    +('<div data-medf="after" style="padding-left:26px">'+(ch.length?ch.map(function(id){ return '<label style="display:flex;align-items:center;gap:6px;font-size:13px;padding:2px 0;cursor:pointer"><input type="radio" name="medf-after" value="'+esc(id)+'"'+(F.after===id?' checked':'')+' onchange="medFSet(\'after\',\''+esc(id)+'\');medFSet(\'how\',\'after\');medRadio(this.closest(\'[data-medf=after]\').previousElementSibling.querySelector(\'input\'))">'+esc(medOf(id).what)+'</label>'; }).join("")
      :'<div style="font-size:12px;color:var(--muted)">Add the other medicine first.</div>')+'</div>');
}
function medFinishedHTML(ids){
  const done=ids.filter(function(id){ return medDone(medOf(id)); }); if(!done.length) return "";
  const who=medOf(done[0]).who, open=!!medFold["done_"+who];
  return '<div style="margin-top:10px"><button style="'+MED_SM+'" onclick="medFoldT(\'done_'+esc(who)+'\')">'+(open?'▾':'▸')+' Finished ('+done.length+')</button>'
    +(open?done.map(function(id){ const m=medOf(id); return '<div data-med-done="'+id+'" style="font-size:12.5px;padding:6px 2px"><span style="font-weight:700">'+esc(m.what)+'</span> <span style="color:var(--muted)">· last day '+medDay(m.end)+'</span></div>'; }).join(""):'')+'</div>';
}
// every dose due right now, oldest first, then the missed ones: [{id, who, due, slot, missed?}]. "Only when needed" is never due. MEDEACH: a set time that a
// later one has passed is listed too (missed), never in the later one's place.
function medDueList(now){
  now=now||Date.now(); const iso=medIso(now), out=[];
  Object.keys(medData.meds||{}).forEach(function(id){ const m=medOf(id);
    if(!m||m.how==="needed"||!medOnDay(m,iso)) return;
    if(m.how==="times") medTimes(m).forEach(function(t){ if(medMissed(id,iso,t,now)) out.push({id:id,who:m.who,due:medAt(iso,t),slot:t,missed:true}); });   /*MEDEACH*/
    const d=medNextDue(id); if(d!=null&&d<=now) out.push({id:id,who:m.who,due:d,slot:m.how==="times"?medHHMM(d):null}); });
  return out.sort(function(a,b){ return (a.missed?1:0)-(b.missed?1:0)||a.due-b.due; });
}
function medDueWords(d){ if(d.missed) return medClock(d.due)+' not ticked'; return 'due '+(medIso(d.due)===medToday()?'':medDay(medIso(d.due))+' ')+medClock(d.due); }
// Home Base's alert list: one key per dose (a new dose = a new ding; a reload never dings it again)
function medAlertList(){ return medDueList().map(function(d){ return {key:d.id+"@"+d.due,label:"💊 "+medName(d.who)+": "+medOf(d.id).what+", "+medDueWords(d)}; }); }
function medDueRow(d,named){
  const m=medOf(d.id), can=!!medActor(m);
  return '<div data-med-due="'+d.id+'" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 10px;background:#fff7ed;border-left:3px solid #c2410c;border-radius:8px;margin-bottom:6px">'
    +'<span style="flex:1;min-width:140px;font-size:13px;font-weight:700;word-break:break-word">'+(named?esc(medName(d.who))+' · ':'')+esc(m.what)+'</span>'
    +'<span style="font-size:11px;font-weight:800;color:#c2410c;white-space:nowrap">'+medDueWords(d)+'</span>'+(can?medTakeBtn(d.id,d.slot,d.missed):'')+'</div>';
}
// 🔴 Now on Home Base (Mom's own page): every dose due, by person. MEDDAD: dad = his page, Mom's left out and no heading (that page has its own)
function medNowHTML(dad){
  if(!medParent()) return {n:0,html:""};
  const L=medDueList().filter(function(d){ return dad!==true||medForDad(medOf(d.id)); }); if(!L.length) return {n:0,html:""};
  return {n:L.length,html:(dad===true?'':'<div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:10px 0 6px">💊 Medicine time</div>')+L.map(function(d){ return medDueRow(d,true); }).join("")};
}
// the line at the top of a kid's list page. A parent sees the medicine and ✓ Taken; the kid sees their own medicine and ✓ Taken only
// where Mom switched that on; anything else is one line with no name: "💊 Medicine time. See Mom."
function medLineHTML(kid){
  const L=medDueList().filter(function(d){ return d.who===kid; }); if(!L.length) return "";
  const P=medParent(), mine=L.filter(function(d){ return P||medActor(medOf(d.id))===kid; }), rest=L.length-mine.length;
  return '<div data-med-line="'+esc(kid)+'" style="margin:0 0 10px">'+mine.map(function(d){ return medDueRow(d,false); }).join("")
    +(rest?'<div style="padding:8px 11px;border-radius:10px;background:#fff7ed;border:1px solid #fed7aa;font-size:13px;font-weight:800;color:#9a3412">💊 Medicine time. See Mom.</div>':'')+'</div>';
}
// one timer per device, set for the next time a dose comes due (6 hours at most, then it looks again)
var medRemT=null;
function medRemindArm(){
  if(medRemT){ try{ clearTimeout(medRemT); }catch(e){} medRemT=null; }
  const now=Date.now(); let next=null;
  Object.keys(medData.meds||{}).forEach(function(id){ const d=medAhead(id,now); if(d!=null&&(next==null||d<next)) next=d; });   /*MEDEACH*/
  if(next==null) return;
  try{ medRemT=setTimeout(function(){ medRemT=null; medRepaint(); },Math.min(next-now+1000,6*3600000)); }catch(e){ medRemT=null; }
}
// after any change (new data, a tap, the timer): the badge and the ding look again, and a page that shows due medicines redraws
function medRemind(){
  medRemindArm();
  try{ if(typeof hbAlertsSoon==="function") hbAlertsSoon(); }catch(e){}
  try{ if(!(typeof medShowing==="function"&&medShowing())&&!(typeof hpgShowing==="function"&&hpgShowing())
    &&(tab==="schedule"||(tab==="kids"&&!(typeof kcPlay!=="undefined"&&kcPlay)&&!(typeof kcStudyKid!=="undefined"&&kcStudyKid))||(typeof giftHomeBase==="function"&&giftHomeBase())||(typeof mrDadShowing==="function"&&mrDadShowing()))&&typeof renderAllSoon==="function") renderAllSoon(); }catch(e){}
}
// MEDREMIND_END
// MEDKID_START — a kid's own tablet gets the medicines that kid may tap ("fix those things all go" 2026-12-24: the "can tap Taken" switch
//   never reached the kid's tablet, because the record loads only on a parent's device). Kept private:
//   · wellness/medKid/<kid>/<id> = true: the short list of what a parent marked for that kid (kidTap, not stopped). No name, no time. Kept
//     by a parent's device from the medicines themselves (medKidSync): written only when it differs, one update of just those leaves, so
//     switches set before this change are picked up the next time Mom's device opens the app.
//   · The kid's tablet (index.html mkWatch) hands that list to medKidFeed, which reads those medicines and their own ticks one path at a
//     time, never wellness/meds or wellness/medLog whole. One marked "after another" also needs WHEN the other was taken: only that
//     medicine's ticks are read (times), never what it is.
//   · What the kid can do is unchanged (medActor): tick ✓ Taken on their own marked medicine, nothing else.
var medKidSaw={meds:false,list:null}, medKidL={}, medKidWho="", medKidIds=[];
function medKidSync(){
  if(!medOn||!medKidSaw.meds||!medKidSaw.list||!medLive()) return;
  const want={}, u={};
  Object.keys(medData.meds||{}).forEach(function(id){ const m=medOf(id); if(m&&m.kidTap===true&&!m.stopped&&medIsKid(m.who)) want[m.who+"/"+id]=1; });
  Object.keys(medKidSaw.list).forEach(function(k){ Object.keys(medKidSaw.list[k]||{}).forEach(function(id){ const p=k+"/"+id; if(want[p]) delete want[p]; else u[p]=null; }); });
  Object.keys(want).forEach(function(p){ u[p]=true; });
  if(Object.keys(u).length) db.ref("wellness/medKid").update(u);
}
function medKidOff(p){ const l=medKidL[p]; if(!l) return; delete medKidL[p]; l.ref.off("value",l.fn); delete medData[l.at][l.id]; }
function medKidStop(){ medKidWho=""; medKidIds=[]; Object.keys(medKidL).forEach(medKidOff); }
function medKidOn(at,id){
  const p="wellness/"+(at==="log"?"medLog":"meds")+"/"+id; if(medKidL[p]) return;
  const l=medKidL[p]={ref:db.ref(p),at:at,id:id};
  l.fn=function(s){ if(medKidL[p]!==l) return; let v=s.val();
    if(at==="meds"&&!(medKidWho==="dad"?medForDad(v):(v&&v.kidTap===true&&v.who===medKidWho))) v=null;   // the medicine itself decides, not the list
    if(v) medData[at][id]=v; else delete medData[at][id];
    if(at==="meds") medKidWire(); medRepaint(); };
  l.ref.on("value",l.fn);
}
function medKidWire(){
  const want={}; medKidIds.forEach(function(id){ want["wellness/meds/"+id]=["meds",id]; want["wellness/medLog/"+id]=["log",id];
    const m=medOf(id); if(m&&m.how==="after"&&m.after) want["wellness/medLog/"+m.after]=["log",m.after]; });
  Object.keys(medKidL).forEach(function(p){ if(!want[p]) medKidOff(p); });
  Object.keys(want).forEach(function(p){ medKidOn(want[p][0],want[p][1]); });
}
function medKidFeed(kid,ids){
  if(medOn||typeof db==="undefined"||!db) return;
  if(kid!==medKidWho) medKidStop();
  medKidWho=kid; medKidIds=ids.slice(); medKidWire(); medRepaint();
}
// MEDKID_END
// MEDDAD_START — Dad's own link gets the kids' medicines and his own, never Mom's (her "Start all five", 2026-12-28).
//   · wellness/medDad/<id> = true: which ones he may see. No name, no time. Kept by a device that has the whole record (medDadSync), the same way as
//     medKid: written only when it differs, one update of just those leaves. It is a path of its own, not medKid/dad, because a device still on
//     the version before this one would clear entries it doesn't know out of medKid, and the two would undo each other for as long as both are open.
//   · His link hands the list to medKidFeed("dad", ids), which reads those medicines and their ticks one path at a time.
//   · What he can do is unchanged (medParent): his own link ticks ✓ Taken as "dad".
var medDadSaw=null;
function medForDad(m){ return !!m&&(m.who==="dad"||medIsKid(m.who)); }
function medDadSync(){
  if(!medOn||!medKidSaw.meds||!medDadSaw||!medLive()) return;
  const u={};
  Object.keys(medData.meds||{}).forEach(function(id){ const m=medOf(id); if(medForDad(m)&&!m.stopped&&!medDadSaw[id]) u[id]=true; });
  Object.keys(medDadSaw).forEach(function(id){ const m=medOf(id); if(!medForDad(m)||m.stopped) u[id]=null; });
  if(Object.keys(u).length) db.ref("wellness/medDad").update(u);
}
// MEDDAD_END
// The file loads only when a page asks for it: a parent's device starts reading the lists now (once per device). MEDDAD: not Dad's link, where the
// file loads for the short list; there the whole record is read only by the Medicines page itself (medPage and medCardHTML ask for it).
if(!(typeof _kioskD==="function"&&_kioskD()&&!(typeof momHereReal==="function"&&momHereReal()))) medListen();
Object.assign(window,{medDueList,medNowHTML,medLineHTML,medAlertList,medTake,medCountOf,medUndo,medFixTime,medAdd,medEdit,medFSet,medRadio,medFTime,medFTimeAdd,medFTimeDel,medFCancel,medSave,medStop,medRestart,medPick,medFoldT,medCardHTML,medPage,medListen,medKidFeed});   /*MEDREMIND*/
// MEDS_END
if(typeof window!=="undefined") window._haLazy_meds=true;   // haLazyReady("meds")

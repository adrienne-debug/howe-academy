// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// duty.js — 🧹 ONGOING DUTIES (lazy). index.html's DUTY block fetches it once after the page starts (haLazyLoad("duty")), Howe only.
// A classic script: its functions join the page's one global scope. Every name starts with "duty".
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// DUTY_START — 🧹 all-day duties for the kids: 🗑️ trash, upstairs and downstairs. Andrew's words 2026-12-09: "I would like to add another
//   little thing there that quickly says who has trash duty that day. And I think there should be an upstairs and a downstairs. And it
//   would say beside it, downstairs or upstairs or none. And then Lucy will not need to take out trash downstairs. That rotation would
//   just be Lincoln and [Ellis]. And that would need to show up on like their all ongoing list, kind of like Mom and Dad have, and they
//   need to have a new ongoing list. And that means for the whole day, they're responsible for the trash." · "Lucy, Lincoln, and Ellis
//   can all do the upstairs trash. And I think Julian could buddy up … a buddy for upstairs trash only … it would need to show up that he
//   is their buddy on their ongoing task as well." · "also mom and dad can be on the rotation every 5th day but alternate which" ·
//   "parents can do one floor" · stars: "You examine the points and decide what is fair" (downstairs 20, upstairs 15, buddy 5) · "go".
//   THE TURNS need no database: a 5-day cycle counted from the date, so every device agrees (as the room rotation's hop does).
//     day 1  Lincoln down · Lucy up      day 2  Ellis down · Lincoln up      day 3  Lincoln down · Ellis up
//     day 4  Ellis down · Lucy up        day 5  Mom or Dad down (taking turns, cycle by cycle) · Lucy up
//   Nobody has both floors on one day; each big kid has trash 3 days in 5; Julian is the 🤝 buddy on the upstairs trash every day.
//   WHERE IT SHOWS: Kids' Corner ▸ My Lists gets a 🧹 Ongoing list under the kid's other lists (dutyKidHTML); Mom's Day ▸ 🧒 Kids today
//   says "🗑️ down / up / none" beside the two 🧺 pickups (dutyKtHTML); Mom's and Dad's 🏡 My day ▸ 🧹 Ongoing shows their day-5 turn
//   (dutyParentHTML).
//   WHAT IT WRITES: one targeted record per tick, duty/<iso>/<duty id>/<who> = {ts, pts, bid} (removed on un-tick), and the stars through
//   bankDirect (wages bank at once; un-tick takes back exactly that entry). Only today can be ticked. Nothing under ?dryrun=1.
const DUTY_ANCHOR="2026-12-10";   // day 1 of the first cycle
const DUTY_CYCLE=[{down:"lincoln",up:"lucy"},{down:"ellis",up:"lincoln"},{down:"lincoln",up:"ellis"},{down:"ellis",up:"lucy"},{down:"@parent",up:"lucy"}];
const DUTY_DEFS=[
  {id:"trash_down",emoji:"🗑️",label:"Downstairs trash",short:"down",seat:"down",pts:20,sub:"All day: empty the downstairs trash when it is full"},
  {id:"trash_up",emoji:"🗑️",label:"Upstairs trash",short:"up",seat:"up",pts:15,buddy:"julian",bpts:5,sub:"All day: empty the upstairs trash when it is full"},
  /*DUTYTABLE*/{id:"table",emoji:"🧽",label:"Kitchen table",short:"table",seat:"@kitchen",pts:10,buddy:"julian",bpts:5,sub:"All day: spray and wipe the kitchen table so it stays clean"}/*DUTYTABLE_*/
];
// DUTYTABLE_START — 🧽 the kitchen table goes with the kitchen pickup. Andrew's words 2026-12-09: "Another ongoing task could be cleaning,
//   spraying off the table, the kitchen table. And that would mean that they are making sure that that table is clean. I think that
//   should be linked to whoever is picking up the kitchen that day." · Julian: "a buddy for wiping table for whoever is supposed to be
//   kitchen cleaning" · stars his "decide what is fair": 10, buddy 5 · "go". Whoever has "Pickup kitchen" on their Afternoon (or Evening)
//   list that day, as the list really shows it (the room rotation, a switched wheel, the house plan), has the table all day. Read-only:
//   it asks the lists, so it follows them. A day outside the week on screen, or a day nobody has the kitchen, has no table duty.
function dutyTableWho(iso){ try{ if(typeof rtStepsFor!=="function"||typeof amIso!=="function"||typeof cadDueOn!=="function") return "";
    const D=(typeof DAYS_ALL!=="undefined"&&DAYS_ALL)||[], dn=D.filter(function(d){ return amIso(d)===iso; })[0]; if(!dn) return "";
    const K=((typeof SL_KIDS!=="undefined"&&SL_KIDS)||ROSTER||[]), S=["afternoon","evening"];
    for(let a=0;a<S.length;a++) for(let b=0;b<K.length;b++){ const st=rtStepsFor(S[a],K[b],false,dn)||[];
      if(st.some(function(x){ return x&&!x.hdHidden&&x.cad!=="none"&&x.cad!=="asneeded"&&/pick ?up/i.test(x.label||"")&&/kitchen/i.test(x.label||"")&&cadDueOn(x.cad||"daily",dn); })) return K[b]; }
  }catch(e){} return ""; }
// DUTYTABLE_END
let dutyData={}, _dutyDb=null;
function dutyOn(){ try{ if(typeof HA_IS_HOWE!=="undefined"&&!HA_IS_HOWE) return false; const R=(typeof ROSTER!=="undefined"&&ROSTER)||[]; return ["lincoln","ellis","lucy","julian"].every(function(k){ return R.indexOf(k)>=0; }); }catch(e){ return false; } }
function dutyNum(iso){ const p=String(iso).split("-").map(Number); return Math.round(Date.UTC(p[0],p[1]-1,p[2])/864e5); }
function dutyIsIso(s){ return /^\d{4}-\d{2}-\d{2}$/.test(String(s||"")); }
function dutyName(w){ return w==="mom"?"Mom":w==="dad"?"Dad":(String(w||"").charAt(0).toUpperCase()+String(w||"").slice(1)); }
// The day's duties: [{id, emoji, label, short, sub, who, pts, buddy, bpts}] — who is a kid, "mom" or "dad".
function dutyDay(iso){ if(!dutyIsIso(iso)) return []; const n=dutyNum(iso)-dutyNum(DUTY_ANCHOR), L=DUTY_CYCLE.length, i=((n%L)+L)%L, round=Math.floor(n/L), c=DUTY_CYCLE[i];
  return DUTY_DEFS.map(function(d){ let who=c[d.seat]; if(who==="@parent") who=(((round%2)+2)%2===0)?"mom":"dad"; /*DUTYTABLE*/if(d.seat==="@kitchen") who=dutyTableWho(iso);/*DUTYTABLE_*/ return {id:d.id,emoji:d.emoji,label:d.label,short:d.short,sub:d.sub,who:who,pts:d.pts,buddy:(d.buddy&&d.buddy!==who)?d.buddy:"",bpts:d.bpts||0}; }).filter(function(d){ return !!d.who; })/*DUTYOWN*/.concat(dutyOwnDay(iso))/*DUTYOWN_*/; }
// One person's rows that day: the duty they lead, and the one they are the buddy on.
function dutyRows(who,iso){ if(!dutyOn()) return []; const out=[]; dutyDay(iso).forEach(function(d){
    if(d.who===who) out.push({id:d.id,emoji:d.emoji,label:d.label,short:d.short,sub:d.sub,role:"lead",mate:d.buddy,pts:(who==="mom"||who==="dad")?0:d.pts});
    else if(d.buddy===who) out.push({id:d.id,emoji:"🤝",label:/*DUTYOWN*/d.own?"Help "+dutyName(d.who)+": "+d.label:/*DUTYOWN_*/"Help "+dutyName(d.who)+" with the "+d.label.toLowerCase(),short:d.short,sub:"All day: you are "+dutyName(d.who)+"’s buddy",role:"buddy",mate:d.who,pts:d.bpts}); });
  return out; }
function dutyRec(iso,id,who){ const a=dutyData&&dutyData[iso], b=a&&a[id]; return (b&&b[who])||null; }
function dutyToday(){ return (typeof _todayStr==="function")?_todayStr():""; }
// Listen to the last two weeks, once the database is there (asked for at every draw; attaches once).
function dutyAttach(){ try{ if(typeof db==="undefined"||!db||_dutyDb===db||!dutyOn()) return; _dutyDb=db; const t=dutyToday(), cut=dutyIsIso(t)?new Date((dutyNum(t)-14)*864e5).toISOString().slice(0,10):"";
    db.ref("duty").orderByKey().startAt(cut).on("value",function(s){ dutyData=s.val()||{}; /*DUTYMISS*/_dutyHeard=true;/*DUTYMISS_*/ if(typeof renderAllSoon==="function") renderAllSoon(); },function(){}); }catch(e){} }
// ✓ / un-✓ — today only, the person's own row (lead or buddy). Kids are paid at once; a parent's turn has no stars.
function dutyToggle(who,iso,id){
  if(!dutyOn()||iso!==dutyToday()) return false; const row=dutyRows(who,iso).filter(function(r){ return r.id===id; })[0]; if(!row) return false;
  const live=(typeof db!=="undefined"&&db&&!(typeof _dryRun==="function"&&_dryRun())), was=dutyRec(iso,id,who), path="duty/"+iso+"/"+id+"/"+who;
  if(was){ if(live){ if(was.bid&&typeof bankDirectRemove==="function") bankDirectRemove(who,was.bid); db.ref(path).remove(); }
    if(dutyData[iso]&&dutyData[iso][id]){ dutyData[iso]=Object.assign({},dutyData[iso]); dutyData[iso][id]=Object.assign({},dutyData[iso][id]); delete dutyData[iso][id][who]; } }
  else { const rec={ts:(typeof nowTs==="function")?nowTs():"",pts:row.pts||0};
    if(live&&row.pts>0&&typeof bankDirect==="function"){ const bid=bankDirect(who,row.pts,row.emoji+" "+row.label); if(bid) rec.bid=bid; }
    if(live) db.ref(path).set(rec);
    dutyData[iso]=Object.assign({},dutyData[iso]); dutyData[iso][id]=Object.assign({},dutyData[iso][id]); dutyData[iso][id][who]=rec; }
  if(typeof renderAll==="function") renderAll(); return true; }   // a tap paints at once (renderAllSoon is for listeners)
function dutyEsc(s){ return (typeof esc==="function")?esc(s):String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function dutyRowHTML(who,iso,r){ const d=dutyRec(iso,r.id,who), can=iso===dutyToday();
  const mate=r.role==="lead"&&r.mate?' <span style="font-weight:700;color:#6b7280">· 🤝 with '+dutyEsc(dutyName(r.mate))+'</span>':'';
  return '<div class="sl-check-row'+(d?" done":"")+'"'+(can?' onclick="dutyToggle(\''+who+'\',\''+iso+'\',\''+r.id+'\')"':' style="cursor:default"')+'>'
    +'<div class="sl-checkbox'+(d?" done":"")+'">'+(d?"✓":"")+'</div>'
    +'<div><div class="sl-slot-name">'+r.emoji+' '+dutyEsc(r.label)+(r.pts>0?' <span style="font-weight:800;color:#b45309">+'+r.pts+' ⭐</span>':'')+mate+'</div>'
    +'<div class="sl-slot-sub">'+dutyEsc(r.sub)+'</div>'+(d&&d.ts?'<div class="sl-slot-ts">Checked '+dutyEsc(d.ts)+'</div>':'')+'</div></div>'; }
// Kids' Corner ▸ My Lists: the 🧹 Ongoing list, under the kid's other lists.
function dutyKidHTML(kid,iso){ if(!dutyOn()) return ''; dutyAttach(); iso=iso||dutyToday(); if(!dutyIsIso(iso)) return '';
  const rows=dutyRows(kid,iso), done=rows.filter(function(r){ return dutyRec(iso,r.id,kid); }).length;
  let h='<div class="duty-list" style="margin:14px 0 8px"><div style="display:flex;align-items:center;gap:8px;font-size:15px;font-weight:800;margin-bottom:6px"><span>🧹 Ongoing</span><span style="font-size:11px;font-weight:700;color:#6b7280">all day</span>'
    +(rows.length?'<span style="margin-left:auto;font-size:12px;font-weight:800;color:#6b7280">'+done+'/'+rows.length+'</span>':'')+'</div>';
  h+=rows.length?rows.map(function(r){ return dutyRowHTML(kid,iso,r); }).join(''):'<div style="font-size:12.5px;color:var(--muted);padding:2px 2px 6px">No all-day job today.</div>';
  return h+'</div>'; }
// Mom's Day ▸ 🧒 Kids today: "🗑️ down" / "🗑️ up" / "🗑️ none", a ✓ once ticked; Julian's reads "🗑️ up 🤝 Lucy". DUTYTABLE: "🧽 table" for whoever has it.
function dutyKtHTML(kid,iso){ if(!dutyOn()||!dutyIsIso(iso)) return ''; dutyAttach(); const all=dutyRows(kid,iso), one=function(r){ return '<b>'+r.short+'</b>'+(r.role==="buddy"?' 🤝 '+dutyEsc(dutyName(r.mate)):'')+(dutyRec(iso,r.id,kid)?' <span style="color:#16a34a;font-weight:800">✓</span>':''); };
  const rows=all.filter(function(r){ return /*DUTYOWN*/!dutyOwnIs(r.id)&&/*DUTYOWN_*/r.id!=="table"; }), tb=all.filter(function(r){ return r.id==="table"; });
  const t=rows.length?rows.map(one).join(' · '):'<b>none</b>';
  return '<span>🗑️ '+t+'</span>'+/*DUTYTABLE*/(tb.length?'<span>🧽 '+one(tb[0])+'</span>':'')/*DUTYTABLE_*/+/*DUTYOWN*/dutyOwnKtHTML(kid,iso,all)/*DUTYOWN_*/+/*DUTYMISS*/dutyMissKtHTML(kid,iso)/*DUTYMISS_*/; }
// DUTYMISS_START — ⚠️ a missed trash day tells Mom. Andrew's words 2026-12-15: "there should always also be someone who's doing the
//   downstairs trash and the upstairs trash. And I think that rotation has to keep going, even if the person doesn't do it the day
//   before. And there just needs to be an alert for mom, even if it's mom or dad who didn't do it."
//   THE TURNS already keep going: they are counted from the date (dutyDay), never from a tick, so a missed day changes nobody's
//   next turn and both floors have a person every day (test_duty_miss.js walks a year of days).
//   THE ALERT: a trash turn (downstairs / upstairs, the person whose turn it was: a kid, Mom or Dad; not the buddy, not the table)
//   with no tick by the end of its day is "missed". Yesterday's missed turns show today, all day:
//     · Mom's 🏡 My day ▸ 🧹 Ongoing: one red card, "🗑️ Trash not checked off yesterday (Monday) — Downstairs: Lincoln · Upstairs: Lucy"
//       with "✓ Got it" (hides it on this device until the next missed day; kept on the device, nothing is saved to the database);
//     · Mom's Day ▸ 🧒 Kids today: "🗑️ missed yesterday" in red on that kid's line.
//   Nothing is written, nothing is carried: today's person has today's trash. Days before DUTY_MISS_FROM are never reported, and a
//   day is only judged once the database has answered (no alert from an empty first paint).
const DUTY_MISS_FROM="2026-12-15";
let _dutyHeard=false;
function dutyIsoAdd(iso,n){ return new Date((dutyNum(iso)+n)*864e5).toISOString().slice(0,10); }
// That day's trash turns nobody ticked: [{id, label, short, who}].
function dutyMissed(iso){ if(!dutyOn()||!dutyIsIso(iso)||iso<DUTY_MISS_FROM) return [];
  return dutyDay(iso).filter(function(d){ return (/^trash_/.test(d.id)/*DUTYOWN*/||(d.own&&d.alert)/*DUTYOWN_*/)&&!dutyRec(iso,d.id,d.who); }).map(function(d){ return {id:d.id,label:d.label,short:d.short,who:d.who/*DUTYOWN*/,own:!!d.own,emoji:d.emoji/*DUTYOWN_*/}; }); }
function dutyMissSeenKey(){ return "ha_dutymiss_seen"; }
function dutyMissSeen(iso){ try{ return (typeof HA_LS!=="undefined"&&HA_LS&&HA_LS.getItem(dutyMissSeenKey())===iso); }catch(e){ return false; } }
function dutyMissGotIt(iso){ try{ if(dutyIsIso(iso)&&typeof HA_LS!=="undefined"&&HA_LS) HA_LS.setItem(dutyMissSeenKey(),iso); }catch(e){} if(typeof renderAll==="function") renderAll(); }
// Mom's 🏡 My day ▸ 🧹 Ongoing, today only: yesterday's missed trash turns.
function dutyMissHTML(who,iso){ try{ if(who!=="mom"||!_dutyHeard||iso!==dutyToday()) return ''; const y=dutyIsoAdd(iso,-1), M=dutyMissed(y); if(!M.length||dutyMissSeen(y)) return '';
    const dn=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date(y+"T12:00:00Z").getUTCDay()];
    return '<div class="duty-miss" style="display:flex;align-items:flex-start;gap:8px;margin:4px 0 8px;padding:8px 10px;border:1.5px solid #fca5a5;background:#fef2f2;border-radius:10px">'
      +'<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:800;color:#b91c1c">'+/*DUTYOWN*/(M.some(function(m){ return m.own; })?'⚠️ Not checked off yesterday (':/*DUTYOWN_*/'🗑️ Trash not checked off yesterday (')+dn+')</div>'
      +'<div style="font-size:12.5px;color:#7f1d1d;margin-top:2px">'+M.map(function(m){ return dutyEsc(/*DUTYOWN*/M.some(function(z){ return z.own; })?(m.own?m.emoji+" "+m.label:"🗑️ "+m.label):/*DUTYOWN_*/m.label.replace(/ trash$/i,""))+': <b>'+dutyEsc(dutyName(m.who))+'</b>'; }).join(' · ')+'</div></div>'
      +'<button onclick="dutyMissGotIt(\''+y+'\')" style="flex:0 0 auto;border:1.5px solid #fca5a5;background:#fff;color:#b91c1c;border-radius:9px;padding:4px 10px;font-size:12px;font-weight:800;cursor:pointer">✓ Got it</button></div>';
  }catch(e){ return ''; } }
// Mom's Day ▸ 🧒 Kids today, today's line only: the kid whose trash turn yesterday was not ticked.
function dutyMissKtHTML(kid,iso){ try{ if(!_dutyHeard||iso!==dutyToday()) return ''; const M=dutyMissed(dutyIsoAdd(iso,-1)).filter(function(m){ return m.who===kid; });
    return /*DUTYOWN*/M.filter(function(m){ return m.own; }).map(function(m){ return '<span class="duty-miss-kt" style="color:#b91c1c;font-weight:800">'+dutyEsc(m.emoji+" "+m.label)+' missed yesterday</span>'; }).join('')+/*DUTYOWN_*/(M.some(function(m){ return !m.own; })?'<span class="duty-miss-kt" style="color:#b91c1c;font-weight:800">🗑️ missed yesterday</span>':''); }catch(e){ return ''; } }
// DUTYMISS_END
// DUTYOWN_START — 🔁 rotating duties Mom and Dad make themselves. Andrew's words 2026-12-16, about the trash rotation: "So what if I
//   wanted to add something else that did this? Is there a setting to do that?" · "yes i have none in mind but want to be able to build
//   and customize as needed". Until now the trash turns were written into this file; this makes the same kind of all-day job a thing a
//   grown-up sets up on a screen: a name, a picture, stars, WHO IS IN THE TURN AND IN WHAT ORDER (kids, Mom, Dad; a person can be in the
//   order more than once, as Lincoln and Ellis are in the trash order), how often the turn moves (every day, every 2 days, every
//   week), a 🤝 buddy, and whether Mom hears about a missed turn.
//   THE TURNS are counted from the date, exactly as the trash turns are (dutyOwnWho): the turn moves to the next person whether or
//   not the last person did it. Nothing is carried and no tick moves a turn.
//   WHERE IT SHOWS: everywhere the trash does — the kid's 🧹 Ongoing list (Kids' Corner ▸ My Lists), Mom's / Dad's 🏡 My day ▸
//   🧹 Ongoing on their turn, Mom's Day ▸ 🧒 Kids today, and (when "Tell Mom" is on) the red "not checked off yesterday" card.
//   WHERE IT IS MADE (Mom only): 🏡 My day ▸ 🧹 Ongoing ▸ "🔁 Rotating duties", and Household ▸ ＋ Add a chore ▸ How often ▸
//   "🔁 Rotating duty" (house.js, one marked chip). The trash and the kitchen table stay as they are, built in.
//   WHAT IT WRITES: household/duties/<id> = {label, emoji, pts, sub, buddy, bpts, alert, from, off?, v:{<iso>:{people:[…], step}}}.
//   A new duty is ONE set of its own record; an edit is ONE update of that record's changed fields; ⏹ Stop is one field (off = today),
//   ↩ Start again one update. A change to the order or the pace is a new v/<date> — from TOMORROW once the duty has been on a list
//   (so today's person keeps today's turn and no tick is orphaned); a duty made today can still be corrected today. Ticks are the
//   trash's own: duty/<iso>/<id>/<who> + bankDirect. Nothing under ?dryrun=1 (the screen still works, on the device only).
const DUTY_OWN_EMOJI=["🔁","🐶","🐱","🐔","🍽️","🧹","🧺","🪴","📬","💡","🧽","🚗"];
const DUTY_OWN_STEPS=[[1,"Every day"],[2,"Every 2 days"],[7,"Every week"]];
function dutyOwnAll(){ try{ const D=(typeof householdData!=="undefined"&&householdData&&householdData.duties); return (D&&typeof D==="object")?D:{}; }catch(e){ return {}; } }
function dutyOwnOkWho(w){ return w==="mom"||w==="dad"||(((typeof ROSTER!=="undefined"&&ROSTER)||[]).indexOf(w)>=0); }
function dutyOwnPeople(V){ const p=V&&V.people, a=Array.isArray(p)?p:(p&&typeof p==="object")?Object.keys(p).sort(function(x,y){ return x-y; }).map(function(k){ return p[k]; }):[]; return a.filter(dutyOwnOkWho); }
// The order in force on a day: the newest v/<date> on or before it.
function dutyOwnVer(d,iso){ const v=(d&&d.v&&typeof d.v==="object")?d.v:{}, ks=Object.keys(v).filter(function(k){ return dutyIsIso(k)&&k<=iso; }).sort(); if(!ks.length) return null;
  const k=ks[ks.length-1], P=dutyOwnPeople(v[k]); return P.length?{iso:k,people:P,step:Math.max(1,parseInt(v[k].step,10)||1)}:null; }
// Whose turn a day is — from the date alone.
function dutyOwnWho(d,iso){ if(!d||!dutyIsIso(iso)||(d.from&&iso<d.from)||(d.off&&iso>=d.off)) return ""; const V=dutyOwnVer(d,iso); if(!V) return "";
  return V.people[Math.floor((dutyNum(iso)-dutyNum(V.iso))/V.step)%V.people.length]; }
function dutyOwnInt(x,max){ const n=parseInt(x,10); return (n>0)?Math.min(n,max||500):0; }
function dutyOwnDay(iso){ const D=dutyOwnAll(); return Object.keys(D).sort().map(function(id){ const d=D[id], who=dutyOwnWho(d,iso); if(!who) return null; const label=String(d.label||"Duty");
    return {id:id,emoji:String(d.emoji||"🔁"),label:label,short:label,sub:String(d.sub||"All day: it is your turn today"),who:who,pts:dutyOwnInt(d.pts),buddy:(d.buddy&&d.buddy!==who&&dutyOwnOkWho(d.buddy))?d.buddy:"",bpts:dutyOwnInt(d.bpts),own:true,alert:d.alert!==false}; }).filter(Boolean); }
function dutyOwnIs(id){ return !/^trash_/.test(id)&&id!=="table"; }
// Mom's Day ▸ 🧒 Kids today: one short piece per duty the kid leads or helps with that day.
function dutyOwnKtHTML(kid,iso,all){ return all.filter(function(r){ return dutyOwnIs(r.id); }).map(function(r){ return '<span>'+dutyEsc(r.role==="buddy"?"🤝":r.emoji)+' <b>'+dutyEsc(r.short)+'</b>'+(r.role==="buddy"?' 🤝 '+dutyEsc(dutyName(r.mate)):'')+(dutyRec(iso,r.id,kid)?' <span style="color:#16a34a;font-weight:800">✓</span>':'')+'</span>'; }).join(''); }
// ── the screen (Mom only) ──
let dutyEd=null;   // null = shut · {id:""} = the list · {id:"__new"|<id>, d:{…the draft…}, sure:bool}
function dutyEdMom(){ return typeof momHere!=="function"||momHere(); }
function dutyEdLive(){ return typeof db!=="undefined"&&db&&!(typeof _dryRun==="function"&&_dryRun()); }
function dutyEdToast(m){ if(typeof mwToast==="function") try{ mwToast(m); }catch(e){} }
function dutyEdWho(){ return ((typeof ROSTER!=="undefined"&&ROSTER)||[]).concat(["mom","dad"]); }
function dutyEdTicked(id,iso){ const a=dutyData&&dutyData[iso], b=a&&a[id]; return !!(b&&Object.keys(b).length); }
// The day a change to the order starts: today for a new duty, or one made today that nobody has ticked; else tomorrow.
function dutyEdEff(id){ const t=dutyToday(), d=dutyOwnAll()[id]; if(!d) return t; const ks=Object.keys(d.v||{});
  return (d.from===t&&ks.every(function(k){ return k===t; })&&!dutyEdTicked(id,t))?t:dutyIsoAdd(t,1); }
function dutyEdOpen(id,aid){ if(!dutyOn()||!dutyEdMom()||!dutyIsIso(dutyToday())) return false; const d=id&&id!=="__new"?dutyOwnAll()[id]:null;
  if(id==="__new"){ dutyEd={id:"__new",d:{label:"",emoji:"🔁",pts:10,sub:"",buddy:"",bpts:5,alert:true,step:1,people:[]}}; /*DUTYANIM*/dutyEd.d.animals={}; if(aid&&dutyAnOk(aid)){ dutyEd.d.animals[aid]=true; dutyEd.d.emoji=dutyAnEmoji(aid); }/*DUTYANIM_*/ }
  else if(d){ const L=dutyOwnVer(d,"9999-12-31")||{people:[],step:1}; dutyEd={id:id,d:{label:String(d.label||""),emoji:String(d.emoji||"🔁"),pts:dutyOwnInt(d.pts),sub:String(d.sub||""),buddy:d.buddy||"",bpts:dutyOwnInt(d.bpts),alert:d.alert!==false,step:L.step,people:L.people.slice()/*DUTYANIM*/,animals:dutyAnMap(d)/*DUTYANIM_*/}}; }
  else dutyEd={id:""};
  dutyEdDraw(); return true; }
function dutyEdClose(){ dutyEd=null; dutyEdDraw(); }
function dutyEdSet(f,v){ if(!dutyEd||!dutyEd.d) return; dutyEd.d[f]=v; dutyEd.sure=false; dutyEdDraw(); }
function dutyEdField(f,el){ if(!dutyEd||!dutyEd.d||!el) return; const v=String(el.value==null?"":el.value); dutyEd.d[f]=(f==="pts"||f==="bpts")?dutyOwnInt(v):v.replace(/\s+/g," ").trim().slice(0,f==="emoji"?8:80); }
function dutyEdAddP(w){ if(!dutyEd||!dutyEd.d||!dutyOwnOkWho(w)||dutyEd.d.people.length>=14) return; dutyEd.d.people.push(w); dutyEdDraw(); }
function dutyEdOutP(i){ if(!dutyEd||!dutyEd.d) return; dutyEd.d.people.splice(i,1); dutyEdDraw(); }
function dutyEdMoveP(i,dir){ if(!dutyEd||!dutyEd.d) return; const P=dutyEd.d.people, k=i+dir; if(i<0||k<0||i>=P.length||k>=P.length) return; const x=P[i]; P[i]=P[k]; P[k]=x; dutyEdDraw(); }
// The next 7 days as the draft would have them.
function dutyEdNext(){ if(!dutyEd||!dutyEd.d||!dutyEd.d.people.length) return []; const t=dutyToday(), old=dutyEd.id!=="__new"?dutyOwnAll()[dutyEd.id]:null, eff=old?dutyEdEff(dutyEd.id):t;
  const tmp={from:old?old.from:t,v:Object.assign({},old&&old.v)}; if(!old||dutyEdTurnNew(old)){ tmp.v[eff]={people:dutyEd.d.people.slice(),step:dutyEd.d.step}; }
  const out=[]; for(let i=0;i<7;i++){ const iso=dutyIsoAdd(t,i); out.push({iso:iso,who:dutyOwnWho(tmp,iso)}); } return out; }
function dutyEdTurnNew(old){ const L=dutyOwnVer(old,"9999-12-31"); return !L||JSON.stringify(L.people)!==JSON.stringify(dutyEd.d.people)||L.step!==Math.max(1,parseInt(dutyEd.d.step,10)||1); }
function dutyEdPut(id,rec){ if(typeof householdData==="undefined"||!householdData) return; householdData.duties=Object.assign({},householdData.duties); if(rec) householdData.duties[id]=rec; else delete householdData.duties[id];
  if(typeof householdOnValue==="function") try{ householdOnValue(householdData); }catch(e){} }
// 💾 Save: a new duty = one set of its own record; an edit = one update of that record.
function dutyEdSave(){ if(!dutyEd||!dutyEd.d||!dutyOn()||!dutyEdMom()) return null; const x=dutyEd.d, t=dutyToday(), label=String(x.label||"").trim();
  if(!label){ dutyEdToast("Give the duty a name first"); return null; }
  if(x.people.length<2){ dutyEdToast("Put at least two turns in the order"); return null; }
  const step=Math.max(1,parseInt(x.step,10)||1), base={label:label,emoji:String(x.emoji||"🔁"),pts:dutyOwnInt(x.pts),sub:String(x.sub||""),buddy:dutyOwnOkWho(x.buddy)?x.buddy:"",bpts:dutyOwnInt(x.bpts),alert:x.alert!==false};
  /*DUTYANIM*/const _an=dutyAnMap(x), _anHas=Object.keys(_an).length>0;/*DUTYANIM_*/
  let id=dutyEd.id;
  if(id==="__new"){ id="own_"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36); const rec=Object.assign({},base,{from:t,v:{}}); /*DUTYANIM*/if(_anHas) rec.animals=_an;/*DUTYANIM_*/ rec.v[t]={people:x.people.slice(),step:step};
    dutyEdPut(id,rec); if(dutyEdLive()) db.ref("household/duties/"+id).set(rec); dutyEdToast("🔁 "+label+" starts today with "+dutyName(x.people[0])); }
  else { const old=dutyOwnAll()[id]; if(!old) return null; const upd=Object.assign({},base), rec=Object.assign({},old,base);
    /*DUTYANIM*/if(JSON.stringify(_an)!==JSON.stringify(dutyAnMap(old))){ upd.animals=_anHas?_an:null; if(_anHas) rec.animals=_an; else delete rec.animals; }/*DUTYANIM_*/
    if(dutyEdTurnNew(old)){ const eff=dutyEdEff(id), V={people:x.people.slice(),step:step}; upd["v/"+eff]=V; rec.v=Object.assign({},old.v); rec.v[eff]=V; dutyEdToast(eff===t?"Saved":"Saved. The new order starts tomorrow"); } else dutyEdToast("Saved");
    dutyEdPut(id,rec); if(dutyEdLive()) db.ref("household/duties/"+id).update(upd); }
  dutyEd={id:""}; dutyEdDraw(); if(typeof renderAll==="function") renderAll(); return id; }
// ⏹ Stop (asks once on the screen) and ↩ Start again. Its old ticks and stars stay.
function dutyEdStop(id){ const d=dutyOwnAll()[id]; if(!d||!dutyEdMom()||!dutyOn()) return false; if(!dutyEd||!dutyEd.sure){ if(dutyEd){ dutyEd.sure=true; dutyEdDraw(); } return false; }
  const t=dutyToday(); dutyEdPut(id,Object.assign({},d,{off:t})); if(dutyEdLive()) db.ref("household/duties/"+id+"/off").set(t); dutyEdToast("Stopped"); dutyEd={id:""}; dutyEdDraw(); if(typeof renderAll==="function") renderAll(); return true; }
function dutyEdStart(id){ const d=dutyOwnAll()[id]; if(!d||!d.off||!dutyEdMom()||!dutyOn()) return false; const t=dutyToday(), rec=Object.assign({},d,{from:t}); delete rec.off;
  dutyEdPut(id,rec); if(dutyEdLive()) db.ref("household/duties/"+id).update({off:null,from:t}); dutyEdToast("On again from today"); dutyEdDraw(); if(typeof renderAll==="function") renderAll(); return true; }
function dutyEdHTML(){ if(!dutyEd||!dutyOn()||!dutyEdMom()) return ''; const t=dutyToday(), D=dutyOwnAll(), E=dutyEsc;
  const chip=function(on,txt,click){ return '<button class="ce-chip'+(on?' sel':'')+'"'+(click?' onclick="'+click+'"':'')+' style="padding:4px 10px;font-size:11.5px'+(click?'':';cursor:default')+'">'+txt+'</button>'; };
  const lbl=function(l,x){ return '<div class="ce-sheet-lbl" style="margin:12px 0 4px">'+l+'</div><div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">'+x+'</div>'; };
  const note=function(x){ return '<div style="font-size:11px;color:var(--muted);margin-top:4px">'+x+'</div>'; };
  const btn=function(on,txt,solid,col){ col=col||"#2B7A78"; return '<button onclick="'+on+'" style="padding:7px 12px;border-radius:9px;border:1.5px solid '+col+';background:'+(solid?col:'#fff')+';color:'+(solid?'#fff':col)+';font-size:12.5px;font-weight:800;cursor:pointer">'+txt+'</button>'; };
  const dayNm=function(iso){ return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][new Date(iso+"T12:00:00Z").getUTCDay()]; };
  let h='<div class="ce-sheet open" onclick="if(event.target===this)dutyEdClose()"><div class="ce-sheet-box duty-ed-box">';
  const head=function(title,back){ return '<div style="display:flex;align-items:center;gap:8px">'+(back?'<button onclick="dutyEdOpen()" style="border:1px solid var(--border);background:#fff;border-radius:8px;height:30px;padding:0 9px;font-size:12px;font-weight:800;cursor:pointer;color:var(--muted)">‹ All</button>':'')+'<div class="ce-sheet-title" style="flex:1;margin-bottom:0">'+title+'</div><button onclick="dutyEdClose()" style="border:1px solid var(--border);background:#fff;border-radius:8px;width:30px;height:30px;font-size:15px;cursor:pointer;color:var(--muted)">✕</button></div>'; };
  if(!dutyEd.d){   // the list
    h+=head('🔁 Rotating duties')+note('An all-day job that takes turns. The turn moves to the next person by the date, whether or not the last person did it.');
    const ids=Object.keys(D).sort(function(a,b){ return String(D[a].label||"").localeCompare(String(D[b].label||"")); }), on=ids.filter(function(id){ return !D[id].off; }), off=ids.filter(function(id){ return !!D[id].off; });
    const row=function(id){ const d=D[id], L=dutyOwnVer(d,"9999-12-31")||{people:[],step:1}, who=dutyOwnWho(d,t), st=(DUTY_OWN_STEPS.filter(function(s){ return s[0]===L.step; })[0]||[0,"Every "+L.step+" days"])[1];
      return '<div style="display:flex;align-items:center;gap:8px;padding:9px 10px;margin-top:8px;border:1.5px solid var(--border);border-radius:11px;background:#fff'+(d.off?';opacity:.7':'')+'">'
        +'<div style="flex:1;min-width:0"><div style="font-size:13.5px;font-weight:800">'+E(String(d.emoji||"🔁"))+' '+E(String(d.label||"Duty"))+(dutyOwnInt(d.pts)?' <span style="color:#b45309">+'+dutyOwnInt(d.pts)+' ⭐</span>':'')+'</div>'
        +'<div style="font-size:11.5px;color:var(--muted);margin-top:2px">'+L.people.map(function(p){ return E(dutyName(p)); }).join(' → ')+' · '+E(st.toLowerCase())+(d.off?' · stopped':who?' · today: <b>'+E(dutyName(who))+'</b>':'')+/*DUTYANIM*/dutyAnLine(d)/*DUTYANIM_*/+'</div></div>'
        +(d.off?btn("dutyEdStart('"+id+"')",'↩ Start again'):btn("dutyEdOpen('"+id+"')",'✎ Change'))+'</div>'; };
    h+=on.map(row).join('')+(on.length?'':'<div style="font-size:12.5px;color:var(--muted);padding:12px 2px 2px">None of your own yet.</div>');
    h+='<div style="margin-top:12px">'+btn("dutyEdOpen('__new')",'＋ New rotating duty',true)+'</div>';
    h+='<div class="ce-sheet-lbl" style="margin:16px 0 0">Built in</div>'+note('🗑️ Downstairs trash · 🗑️ Upstairs trash · 🧽 Kitchen table (goes with the kitchen pickup). These are set in the app and are not changed here.');
    if(off.length) h+='<div class="ce-sheet-lbl" style="margin:16px 0 0">Stopped</div>'+off.map(row).join('');
    return h+'</div></div>'; }
  const x=dutyEd.d, isNew=dutyEd.id==="__new", old=isNew?null:D[dutyEd.id];
  h+=head(isNew?'＋ New rotating duty':'✎ '+E(x.emoji+' '+(x.label||'Duty')),true);
  h+='<div style="display:flex;gap:6px;margin-top:10px"><input class="ce-sheet-input" value="'+E(x.emoji)+'" onchange="dutyEdField(\'emoji\',this)" style="flex:none;width:48px;text-align:center">'
    +'<input class="ce-sheet-input" id="duty-ed-label" value="'+E(x.label)+'" placeholder="What is the duty? (Feed the dog)" onchange="dutyEdField(\'label\',this)">'
    +'<input type="number" class="ce-sheet-input" value="'+x.pts+'" min="0" max="500" title="stars" onchange="dutyEdField(\'pts\',this)" style="flex:none;width:64px"></div>';
  h+='<div style="display:flex;gap:3px;flex-wrap:wrap;margin-top:6px">'+DUTY_OWN_EMOJI.map(function(e){ return '<button onclick="dutyEdSet(\'emoji\',\''+e+'\')" style="width:30px;height:28px;border-radius:7px;border:1.5px solid '+(e===x.emoji?'#2B7A78':'#e5e7eb')+';background:'+(e===x.emoji?'#e6f4f3':'#fff')+';font-size:16px;padding:0;cursor:pointer">'+e+'</button>'; }).join('')+'</div>';
  h+=note('The number is the stars a kid earns for a checked-off turn. Mom and Dad earn none.');
  h+=lbl('What to do (shows under the name)','<input class="ce-sheet-input" value="'+E(x.sub)+'" placeholder="All day: it is your turn today" onchange="dutyEdField(\'sub\',this)">');
  /*DUTYANIM*/h+=dutyAnFormHTML(x,chip,lbl,note);/*DUTYANIM_*/
  h+=lbl('The order of turns',x.people.length?x.people.map(function(p,i){ return '<span style="display:inline-flex;gap:2px;align-items:center;border:1.5px solid #2B7A78;border-radius:9px;padding:3px 6px;font-size:12px;font-weight:800;color:#1f2937">'+(i+1)+'. '+E(dutyName(p))
      +(i?'<button onclick="dutyEdMoveP('+i+',-1)" title="Earlier" style="border:none;background:none;cursor:pointer;font-size:12px;padding:0 3px;color:#475569">◀</button>':'')+(i<x.people.length-1?'<button onclick="dutyEdMoveP('+i+',1)" title="Later" style="border:none;background:none;cursor:pointer;font-size:12px;padding:0 3px;color:#475569">▶</button>':'')
      +'<button onclick="dutyEdOutP('+i+')" title="Take out" style="border:none;background:none;cursor:pointer;font-size:12px;padding:0 3px;color:#b91c1c">✕</button></span>'; }).join(' '):'<span style="font-size:12px;color:var(--muted)">Nobody yet. Tap names below in the order you want.</span>');
  h+=lbl('Add a turn',dutyEdWho().map(function(w){ return chip(false,'＋ '+E(dutyName(w)),"dutyEdAddP('"+w+"')"); }).join(''))+note('Tap a name once for each turn. A name can be in the order more than once.');
  h+=lbl('The turn moves',DUTY_OWN_STEPS.map(function(s){ return chip(+x.step===s[0],s[1],"dutyEdSet('step',"+s[0]+")"); }).join(''))+note('By the date, done or not. A missed turn is not handed to the next person and does not wait.');
  const nx=dutyEdNext(); if(nx.length) h+=lbl('Whose turn',nx.map(function(n,i){ return '<span style="font-size:11.5px;font-weight:800">'+(i?dayNm(n.iso):'Today')+' '+E(n.who?dutyName(n.who):'—')+'</span>'; }).join(' · '));
  if(old&&dutyEdTurnNew(old)&&dutyEdEff(dutyEd.id)!==t) h+=note('The new order starts tomorrow. Today’s turn stays as it is.');
  const kids=((typeof ROSTER!=="undefined"&&ROSTER)||[]);
  h+=lbl('🤝 Buddy (helps every day, optional)',chip(!x.buddy,'No buddy',"dutyEdSet('buddy','')")+kids.map(function(k){ return chip(x.buddy===k,E(dutyName(k)),"dutyEdSet('buddy','"+k+"')"); }).join('')
    +(x.buddy?' <span style="font-size:11.5px">stars</span> <input type="number" class="ce-sheet-input" value="'+x.bpts+'" min="0" max="500" onchange="dutyEdField(\'bpts\',this)" style="flex:none;width:60px;padding:5px 8px">':''));
  if(x.buddy) h+=note('On a day that is '+E(dutyName(x.buddy))+'’s own turn there is no buddy.');
  h+=lbl('If a turn is missed',chip(x.alert!==false,'Tell Mom the next day',"dutyEdSet('alert',true)")+chip(x.alert===false,'Say nothing',"dutyEdSet('alert',false)"));
  h+='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:18px">'+btn("dutyEdSave()",isNew?'💾 Add it':'💾 Save',true)+btn("dutyEdOpen()",'Cancel',false,'#64748b')
    +(isNew?'':'<span style="flex:1"></span>'+(dutyEd.sure?'<span style="font-size:12px;font-weight:800;color:#b91c1c">Stop this duty from today?</span> '+btn("dutyEdStop('"+dutyEd.id+"')",'Yes, stop it',true,'#b91c1c'):btn("dutyEdStop('"+dutyEd.id+"')",'⏹ Stop this duty',false,'#b91c1c')))+'</div>';
  return h+'</div></div>'; }
// Its own layer on the page (not inside a view, so no redraw of the page shuts it); the box keeps its scroll place across a tap.
function dutyEdDraw(){ try{ if(typeof document==="undefined"||!document.body) return; let host=document.getElementById("duty-ed-host");
    if(!dutyEd){ if(host) host.innerHTML=''; return; }
    if(!host){ host=document.createElement("div"); host.id="duty-ed-host"; document.body.appendChild(host); }
    const b=host.querySelector(".duty-ed-box"), top=b?(b.scrollTop||0):0; host.innerHTML=dutyEdHTML(); const n=host.querySelector(".duty-ed-box"); if(n&&top) n.scrollTop=top;
  }catch(e){} }
// The door on Mom's 🏡 My day ▸ 🧹 Ongoing.
function dutyEdDoorHTML(who){ if(who!=="mom"||typeof momHere!=="function"||!momHere()) return ''; const n=Object.keys(dutyOwnAll()).filter(function(id){ return !dutyOwnAll()[id].off; }).length;
  return '<div style="margin:6px 0 2px"><button onclick="dutyEdOpen()" style="border:1.5px dashed #2B7A78;background:#fff;color:#2B7A78;border-radius:9px;padding:5px 10px;font-size:12px;font-weight:800;cursor:pointer">🔁 Rotating duties'+(n?' ('+n+')':'')+'</button></div>'; }
// DUTYANIM_START — 🐾 a rotating duty can belong to an animal. Andrew's words 2026-12-16: "Animal chores can't be rotating duties yet.
//   fix this". The 🔁 Rotating duty form gets "🐾 For which animal" (her animals, household/animals; one or several, as an animal
//   chore can have several); the duty's record keeps them as animals/<animal id> = true, written in the SAME one set / one update as
//   the rest of the duty (taken off = that field removed in that update). An animal's page (❤️ Health ▸ 🐾 Animals ▸ the animal) gets
//   a "🔁 Rotating duties" card: each duty of that animal, whose turn today and whether it is checked off, ✎ Change, and
//   "＋ Rotating duty" (Mom only), which opens the form with that animal picked and its picture. Everything else about the duty is
//   DUTYOWN's: the same turns by the date, the same Ongoing lists, ticks, stars and missed-turn card. A removed animal's tag is
//   simply not shown. Reading only on a draw.
function dutyAnIds(){ try{ return (typeof anIds==="function")?anIds():[]; }catch(e){ return []; } }
function dutyAnOk(aid){ return !!aid&&dutyAnIds().indexOf(String(aid))>=0; }
function dutyAnOne(aid){ try{ return ((typeof anList==="function")?anList():{})[aid]||null; }catch(e){ return null; } }
function dutyAnEmoji(aid){ const a=dutyAnOne(aid); return (a&&a.emoji)||"🐾"; }
function dutyAnMap(d){ const o={}, M=d&&d.animals; if(M&&typeof M==="object") Object.keys(M).sort().forEach(function(k){ if(M[k]&&dutyAnOk(k)) o[k]=true; }); return o; }
function dutyAnNames(d){ return Object.keys(dutyAnMap(d)).map(function(k){ const a=dutyAnOne(k); return dutyAnEmoji(k)+" "+String((a&&a.name)||""); }); }
function dutyAnLine(d){ const n=dutyAnNames(d); return n.length?' · for '+n.map(dutyEsc).join(', '):''; }
function dutyEdAnimal(aid){ if(!dutyEd||!dutyEd.d||!dutyAnOk(aid)) return; const M=dutyEd.d.animals=Object.assign({},dutyEd.d.animals); if(M[aid]) delete M[aid]; else M[aid]=true; dutyEdDraw(); }
function dutyAnFormHTML(x,chip,lbl,note){ const ids=dutyAnIds(); if(!ids.length) return ''; const M=x.animals||{};
  return lbl('🐾 For which animal (optional)',ids.map(function(k){ const a=dutyAnOne(k); return chip(!!M[k],dutyEsc(dutyAnEmoji(k)+" "+String((a&&a.name)||"")),"dutyEdAnimal('"+k+"')"); }).join(''))+note('It then also shows on that animal’s page.'); }
// ❤️ Health ▸ 🐾 Animals ▸ an animal's page.
function dutyAnimalHTML(aid){ try{ if(!dutyOn()||!dutyAnOk(aid)) return ''; dutyAttach(); const t=dutyToday(), D=dutyOwnAll(), mom=typeof momHere==="function"&&momHere();
    const ids=Object.keys(D).sort().filter(function(id){ return !D[id].off&&dutyAnMap(D[id])[aid]; }); if(!ids.length&&!mom) return '';
    const b='border:1.5px solid #A0622D;background:#fff;color:#A0622D;border-radius:8px;padding:5px 9px;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap';
    let h='<div class="duty-animal" style="background:#fff;border:1px solid var(--border);border-radius:14px;padding:12px 14px;margin-bottom:12px"><div style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:800;margin-bottom:4px"><span style="flex:1">🔁 Rotating duties</span>'
      +(mom?'<button onclick="dutyEdOpen(\'__new\',\''+aid+'\')" style="'+b+'">＋ Rotating duty</button>':'')+'</div>';
    h+=ids.length?ids.map(function(id){ const d=D[id], who=dutyOwnWho(d,t), done=who&&dutyRec(t,id,who);
        return '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #f1f5f9"><div style="flex:1;min-width:0;font-size:13px"><b>'+dutyEsc(String(d.emoji||"🔁")+" "+String(d.label||"Duty"))+'</b>'
          +'<div style="font-size:11.5px;color:var(--muted)">'+(who?'Today: <b>'+dutyEsc(dutyName(who))+'</b>'+(done?' <span style="color:#16a34a;font-weight:800">✓ done</span>':' · not checked off yet'):'Starts later')+'</div></div>'
          +(mom?'<button onclick="dutyEdOpen(\''+id+'\')" style="'+b+'">✎ Change</button>':'')+'</div>'; }).join('')
      :'<div style="font-size:12px;color:var(--muted);padding:4px 0">None yet. A rotating duty is an all-day job that takes turns by the date.</div>';
    return h+'</div>'; }catch(e){ return ''; } }
// DUTYANIM_END
// DUTYOWN_END
// Mom's / Dad's 🏡 My day ▸ 🧹 Ongoing: their day-5 turn.
function dutyParentHTML(who,iso){ if(!dutyOn()||!dutyIsIso(iso)) return ''; dutyAttach(); return /*DUTYMISS*/dutyMissHTML(who,iso)+/*DUTYMISS_*/dutyRows(who,iso).map(function(r){ return dutyRowHTML(who,iso,r); }).join('')/*DUTYOWN*/+dutyEdDoorHTML(who)/*DUTYOWN_*/; }
// DUTY_END
if(typeof window!=="undefined") window._haLazy_duty=true;

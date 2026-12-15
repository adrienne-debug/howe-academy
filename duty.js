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
  return DUTY_DEFS.map(function(d){ let who=c[d.seat]; if(who==="@parent") who=(((round%2)+2)%2===0)?"mom":"dad"; /*DUTYTABLE*/if(d.seat==="@kitchen") who=dutyTableWho(iso);/*DUTYTABLE_*/ return {id:d.id,emoji:d.emoji,label:d.label,short:d.short,sub:d.sub,who:who,pts:d.pts,buddy:(d.buddy&&d.buddy!==who)?d.buddy:"",bpts:d.bpts||0}; }).filter(function(d){ return !!d.who; }); }
// One person's rows that day: the duty they lead, and the one they are the buddy on.
function dutyRows(who,iso){ if(!dutyOn()) return []; const out=[]; dutyDay(iso).forEach(function(d){
    if(d.who===who) out.push({id:d.id,emoji:d.emoji,label:d.label,short:d.short,sub:d.sub,role:"lead",mate:d.buddy,pts:(who==="mom"||who==="dad")?0:d.pts});
    else if(d.buddy===who) out.push({id:d.id,emoji:"🤝",label:"Help "+dutyName(d.who)+" with the "+d.label.toLowerCase(),short:d.short,sub:"All day: you are "+dutyName(d.who)+"’s buddy",role:"buddy",mate:d.who,pts:d.bpts}); });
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
  const rows=all.filter(function(r){ return r.id!=="table"; }), tb=all.filter(function(r){ return r.id==="table"; });
  const t=rows.length?rows.map(one).join(' · '):'<b>none</b>';
  return '<span>🗑️ '+t+'</span>'+/*DUTYTABLE*/(tb.length?'<span>🧽 '+one(tb[0])+'</span>':'')/*DUTYTABLE_*/+/*DUTYMISS*/dutyMissKtHTML(kid,iso)/*DUTYMISS_*/; }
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
  return dutyDay(iso).filter(function(d){ return /^trash_/.test(d.id)&&!dutyRec(iso,d.id,d.who); }).map(function(d){ return {id:d.id,label:d.label,short:d.short,who:d.who}; }); }
function dutyMissSeenKey(){ return "ha_dutymiss_seen"; }
function dutyMissSeen(iso){ try{ return (typeof HA_LS!=="undefined"&&HA_LS&&HA_LS.getItem(dutyMissSeenKey())===iso); }catch(e){ return false; } }
function dutyMissGotIt(iso){ try{ if(dutyIsIso(iso)&&typeof HA_LS!=="undefined"&&HA_LS) HA_LS.setItem(dutyMissSeenKey(),iso); }catch(e){} if(typeof renderAll==="function") renderAll(); }
// Mom's 🏡 My day ▸ 🧹 Ongoing, today only: yesterday's missed trash turns.
function dutyMissHTML(who,iso){ try{ if(who!=="mom"||!_dutyHeard||iso!==dutyToday()) return ''; const y=dutyIsoAdd(iso,-1), M=dutyMissed(y); if(!M.length||dutyMissSeen(y)) return '';
    const dn=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date(y+"T12:00:00Z").getUTCDay()];
    return '<div class="duty-miss" style="display:flex;align-items:flex-start;gap:8px;margin:4px 0 8px;padding:8px 10px;border:1.5px solid #fca5a5;background:#fef2f2;border-radius:10px">'
      +'<div style="flex:1;min-width:0"><div style="font-size:12.5px;font-weight:800;color:#b91c1c">🗑️ Trash not checked off yesterday ('+dn+')</div>'
      +'<div style="font-size:12.5px;color:#7f1d1d;margin-top:2px">'+M.map(function(m){ return dutyEsc(m.label.replace(/ trash$/i,""))+': <b>'+dutyEsc(dutyName(m.who))+'</b>'; }).join(' · ')+'</div></div>'
      +'<button onclick="dutyMissGotIt(\''+y+'\')" style="flex:0 0 auto;border:1.5px solid #fca5a5;background:#fff;color:#b91c1c;border-radius:9px;padding:4px 10px;font-size:12px;font-weight:800;cursor:pointer">✓ Got it</button></div>';
  }catch(e){ return ''; } }
// Mom's Day ▸ 🧒 Kids today, today's line only: the kid whose trash turn yesterday was not ticked.
function dutyMissKtHTML(kid,iso){ try{ if(!_dutyHeard||iso!==dutyToday()) return ''; const M=dutyMissed(dutyIsoAdd(iso,-1)).filter(function(m){ return m.who===kid; });
    return M.length?'<span class="duty-miss-kt" style="color:#b91c1c;font-weight:800">🗑️ missed yesterday</span>':''; }catch(e){ return ''; } }
// DUTYMISS_END
// Mom's / Dad's 🏡 My day ▸ 🧹 Ongoing: their day-5 turn.
function dutyParentHTML(who,iso){ if(!dutyOn()||!dutyIsIso(iso)) return ''; dutyAttach(); return /*DUTYMISS*/dutyMissHTML(who,iso)+/*DUTYMISS_*/dutyRows(who,iso).map(function(r){ return dutyRowHTML(who,iso,r); }).join(''); }
// DUTY_END
if(typeof window!=="undefined") window._haLazy_duty=true;

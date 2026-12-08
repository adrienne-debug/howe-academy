// health.js — ❤️ Health on Mom's Day: 📋 Today and a page per person (slice 1 of PLAN_health_category_2026-11-17.md).
//   · Loaded lazily (HA_LAZY_FILES.health, LAZYSPLIT) the first time ❤️ Health opens (HEALTHDOOR in index.html is the door) — new
//     code, born lazy, so it weighs on no device that never opens Health.
//   · test_src.js puts the block back at its marker in index.html (`// ⇢ health.js: HEALTHPAGE`) for the tests.
// ── end of header ──
// HEALTHPAGE_START — ❤️ Health ▸ 📋 Today and a page per person (slice 1 of PLAN_health_category_2026-11-17.md; her "start those other 9"
// 2026-12-05). Her ask 2026-11-17: "things like take vitamins, brush teeth, shower... Those are actually health things. So I feel like
// while we do want these to be able to go into their checklist like they are now, I think they need to be out of household and they
// need to move to the health tab"; her answers: "I think they can stay stored where they are currently" (11/17) and "animals inside
// health" (11/18). What it draws (plan §4, slice 1):
//   · 📋 Today: each person's health items due today (or late, as their own list shows them), by time of day, done or not. A name opens that person's page.
//   · A person's page: ✅ Daily health, every health item of theirs by time of day, today's done mark (or "Not today"), and for a
//     daily item the 28 dots of 📈 Habits (hhHabit: the same numbers, the same look). A tap on an item opens its chore card (hcGo,
//     the ✎ every other page uses: Mom only, Take over on, writes nothing).
//   · Mount points for the later slices, each typeof-guarded and drawn only by its own slice (this file draws nothing in them):
//       on a person's page, inside <div id="hpg-cards" data-who="…">, in this order:
//         medCardHTML(who)            💊 Medicines (slice 6)
//         healthPersonCardsHTML(who)  Mom's and Dad's own cards: Weigh-In, period, blood pressure (slice 5)
//         healthTodoHTML(who)         📝 To do (slice 2b)
//         healthScheduleHTML(who)     📅 Schedule (slice 2b)
//       on 📋 Today, inside <div id="hpg-animals">: healthAnimalsHTML()   🐾 Animals (slice 8)
//     who = a kid's key, "mom" or "dad". Each returns HTML ('' for nothing); a slot that throws is left empty, the page still draws.
//     A slice whose own file lands later calls healthPageRedraw() (index.html) to draw the page again.
// READ ONLY: no db, no saves, no HA_LS, no timers. The rows, the lists and the check marks are read with the app's own functions
// (rtStepsFor, mStepDoneOn, rtDoneOn, mcAll, mcDoneOn, dcAll, dcDoneOn, hhHabit), so a list here is the list the person sees.
function hpgRender(el,top){
  if(typeof rlHistReady==="function"&&!rlHistReady()){ el.innerHTML=top+rlLoadingHTML("chore history"); return; }   // RLWIN: the 28 dots need every week (it draws again when the weeks are in)
  let body='';
  try{ body=(typeof hhTakeoverOn==="function"&&hhTakeoverOn())?(hpgWho==="today"?hpgTodayHTML():hpgPersonHTML(hpgWho)):hpgCard('','#2B7A78','<div style="font-size:13px;color:var(--muted);padding:8px 0">Health items show here once your chores are set up in 🧹 Household.</div>'); }
  catch(e){ body=hpgCard('','#b91c1c','<div style="font-size:13px;color:var(--muted);padding:8px 0">This page could not be drawn. Tap ❤️ Health to try again.</div>'); try{ console.error("[HA] Health page",e); }catch(_e){} }
  el.innerHTML=top+'<div style="font-family:\'DM Sans\',sans-serif;padding:10px 12px 24px;max-width:640px;margin:0 auto">'+body+'</div>';
}
// One person's health items: [{id, job, slot, due, done}] in time-of-day order, then the item's own order. due/done are today's.
function hpgItems(who){
  const J=(typeof hhJobs==="function")?hhJobs():{}, dn=(typeof _todayDay!=="undefined")?_todayDay:"monday", iso=_todayStr();
  const kid=(typeof ROSTER!=="undefined")&&ROSTER.indexOf(who)>=0, slots=(typeof hhSlotsFor==="function")?hhSlotsFor(who):[""];
  const ids=Object.keys(J).filter(id=>{ const j=J[id]; return j&&j.who===who&&j.area==="health"&&j.status!=="retired"; });
  const today={};   // id → {due, done}, from the list the person sees today
  if(kid){ SL_SLOTS.forEach(slot=>{ const raw=rtStepsFor(slot,who,true)||[], d=rtStepsFor(slot,who,false,dn)||[];
      raw.forEach((rw,i)=>{ const id=rw&&rw._hh, st=d[i]; if(!id||!J[id]||today[id]||!st) return;
        const due=(slot==="morning")?((typeof morningDueIdx==="function")?morningDueIdx(who,dn).indexOf(i)>=0:cadDueOn(st.cad||"daily",dn))   // the list's own rule: due, or late from an earlier day
          :((typeof rtDueOrLate==="function")?rtDueOrLate(slot,who,dn,i,st):cadDueOn(st.cad||"daily",dn));
        today[id]={due:due,done:due&&(slot==="morning"?mStepDoneOn(who,dn,i):rtDoneOn(slot,who,dn,i))}; }); }); }
  else { const L=(who==="mom")?((typeof mcAll==="function")?mcAll():{}):((typeof dcAll==="function")?dcAll():{}), doneOn=(who==="mom")?(typeof mcDoneOn==="function"?mcDoneOn:null):(typeof dcDoneOn==="function"?dcDoneOn:null);
    ids.forEach(id=>{ const j=J[id], key=(j.src&&j.src.id)||id, c=L[key]; if(!c||c.hd) return; const due=cadDueOn(c.cad||"daily",dn); today[id]={due:due,done:due&&!!(doneOn&&doneOn(iso,key))}; }); }
  const slotOf=j=>{ const sv=j.slot||""; return slots.indexOf(sv)>=0?sv:slots[0]; };
  return ids.map(id=>({id:id,job:J[id],slot:slotOf(J[id]),due:!!(today[id]&&today[id].due),done:!!(today[id]&&today[id].done)}))
    .sort((a,b)=>(slots.indexOf(a.slot)-slots.indexOf(b.slot))||((a.job.order||0)-(b.job.order||0))||(a.id<b.id?-1:1));
}
function hpgCol(who){ return (typeof KID_COLOR!=="undefined"&&KID_COLOR[who])||(who==="mom"?"#6B4C93":who==="dad"?"#2C5F8A":"#2B7A78"); }
function hpgCard(title,col,inner,click){
  return '<div style="background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(43,122,120,0.10);margin-bottom:10px;overflow:hidden">'
    +(title?'<div'+(click?' onclick="'+click+'" style="cursor:pointer;':' style="')+'display:flex;align-items:center;gap:8px;padding:9px 12px;border-left:4px solid '+col+';font-size:14px;font-weight:800">'+title+'</div>':'')
    +'<div style="padding:0 12px 8px">'+inner+'</div></div>';
}
function hpgSlotHead(who,sl){ return '<div style="padding:7px 0 2px;font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560">'+esc((typeof hhSlotName==="function")?hhSlotName(who,sl):sl)+'</div>'; }
function hpgTapAttr(id){ return (typeof hcGoOk==="function"&&hcGoOk(id))?' onclick="hpgTap(\''+id+'\')" title="Open this item" role="button"':''; }   // hcGoOk refuses an id with a quote or a space
function hpgTap(id){ if(typeof hcGoOk==="function"&&hcGoOk(id)&&typeof hcGo==="function") hcGo(id); }
function hpgMark(it){ return it.done?'✅':(it.due?'☐':'<span style="font-size:10.5px;font-weight:700;color:#94a3b8;white-space:nowrap">Not today</span>'); }
function hpgDone(items){ const due=items.filter(x=>x.due); return due.length?'<span style="margin-left:auto;font-size:11.5px;font-weight:700;color:var(--muted)">'+due.filter(x=>x.done).length+' of '+due.length+' done</span>':''; }
// 📋 Today: everyone's health items due today, by person and time of day. The 🐾 Animals slot sits under the people.
function hpgTodayHTML(){
  let h='<div style="font-size:12px;color:var(--muted);margin-bottom:8px">Today’s health items for everyone. Tap a name for that person’s page.</div>';
  hpgPeople().forEach(w=>{ const items=hpgItems(w).filter(x=>x.due); let inner='', last=null;
    items.forEach(it=>{ if(it.slot!==last){ last=it.slot; inner+=hpgSlotHead(w,it.slot); } inner+=hpgLine(it,false); });
    h+=hpgCard(esc(hpgName(w))+hpgDone(items),hpgCol(w),inner||'<div style="font-size:12px;color:var(--muted);padding:6px 0">No health items today.</div>',"hpgGo('"+w+"')"); });
  h+='<div id="hpg-animals">'+hpgSlot("healthAnimalsHTML",typeof healthAnimalsHTML==="function"?healthAnimalsHTML:null)+'</div>';   // 🐾 slice 8 mounts here
  return h;
}
// A person's page: ✅ Daily health, then the later slices' cards.
function hpgPersonHTML(who){
  const items=hpgItems(who); let inner='', last=null;
  if(items.length) inner+='<div style="font-size:11px;color:var(--muted);padding:6px 0 2px">28 dots = the last 4 weeks, oldest first, up to yesterday. 🔥 = days in a row.'+(items.some(it=>hpgTapAttr(it.id))?' Tap an item to change it.':'')+'</div>';
  items.forEach(it=>{ if(it.slot!==last){ last=it.slot; inner+=hpgSlotHead(who,it.slot); } inner+=hpgLine(it,true); });
  let h=hpgCard('✅ Daily health'+hpgDone(items),hpgCol(who),inner||'<div style="font-size:12px;color:var(--muted);padding:6px 0">No health items yet.</div>');
  h+='<div id="hpg-cards" data-who="'+esc(who)+'">'   // 💊 slice 6 · slice 5 · 📝📅 slice 2b mount here
    +hpgSlot("medCardHTML",typeof medCardHTML==="function"?medCardHTML:null,who)
    +hpgSlot("healthPersonCardsHTML",typeof healthPersonCardsHTML==="function"?healthPersonCardsHTML:null,who)
    +hpgSlot("healthTodoHTML",typeof healthTodoHTML==="function"?healthTodoHTML:null,who)
    +hpgSlot("healthScheduleHTML",typeof healthScheduleHTML==="function"?healthScheduleHTML:null,who)+'</div>';
  return h;
}
function hpgSlot(name,fn,who){ if(typeof fn!=="function") return ''; try{ return String(fn(who)||''); }catch(e){ try{ console.error("[HA] Health slot "+name,e); }catch(_e){} return ''; } }   // a slot that throws stays empty
// One item: done mark, emoji, name; on a person's page also 🔥, the 4-week rate and the 28 dots (a daily item) or how often it comes.
function hpgLine(it,full){
  const j=it.job, daily=!j.cad||j.cad==="daily"; let right='', dots='';
  if(full&&daily&&typeof hhHabit==="function"){ const hb=hhHabit(j), W=hhWindow();
    right=_hhChip('🔥 '+hb.cur+(hb.cur===1?' day':' days'),hb.cur>=3?'#fef3c7':'#f3f4f6',hb.cur>=3?'#92400e':'#64748b')+_hhChip(hhPct(hb.done4,hb.due4),hb.due4&&hb.done4/hb.due4>=.8?'#dcfce7':'#f3f4f6','#1f2937');
    dots='<div style="display:flex;gap:2px;flex-wrap:wrap;margin:4px 0 0 24px">'+hb.dots.map((d,i)=>'<span title="'+_hhIsoOf(W.w4+i)+'" style="width:9px;height:9px;border-radius:2px;background:'+(d?'#16a34a':'#e5e7eb')+(i%7===6?';margin-right:4px':'')+'"></span>').join('')+'</div>'; }
  else if(full) right=_hhChip(esc(cadLabel(j.cad)),'#f3f4f6','#475569');
  const tap=hpgTapAttr(it.id);
  return '<div'+tap+' style="padding:6px 0;border-bottom:1px solid #f3f4f6;'+(tap?'cursor:pointer':'')+'"><div style="display:flex;align-items:center;gap:7px;font-size:13px;font-weight:600;'+(it.done?'color:#6b6560':'')+'">'
    +'<span style="min-width:17px;text-align:center">'+hpgMark(it)+'</span><span>'+esc(j.emoji||'')+'</span><span style="flex:1;min-width:90px;'+(it.done?'text-decoration:line-through':'')+'">'+esc(j.label||'')+'</span>'+right+(tap?'<span style="color:#94a3b8;font-size:12px">✎</span>':'')+'</div>'+dots+'</div>';
}
// HEALTHPAGE_END
// HPCARDS_START — ❤️ Health slice 5: Mom's and Dad's own cards on their Health pages (index.html HEALTHPARENTS holds the rest and her
// words, 2026-11-17 plan §4 and her answers 2026-11-18). Slice 1's slot healthPersonCardsHTML(who) calls this; '' for a kid.
//   · "mom": the ⚖️ Weigh-In page's own cards (renderMPWeigh("cards")): latest weight, 🩸 period log, the comparison, the trend, ➕ log
//     this week, 🫀 blood pressure, 🌡 symptoms, history, ⚙️ cycle settings, in that order, with the same ids, so every save is the
//     Weigh-In page's (each one redraws through renderMomsPlan, which brings her back to this page).
//   · "dad": his 🫀 card from Dad's Day (mdCardBPDad), the same card and save (ddSaveBP).
// Reads no wellness feed and writes nothing: it draws what this device already holds, and only where WELLPRIV lets that device hold it
// (wpHerOk for hers, wpDadOk for his). The one thing it starts is the Weigh-In page's own after-draw step, the cycle-day line under
// ➕ Log This Week (mwUpdateDayBadge), on the next tick, once the page is in.
function healthPersonCardsHTML(who){
  if(who==="mom"){
    if(typeof wpHerOk==="function"&&!wpHerOk()) return '';
    if(typeof renderMPWeigh!=="function") return '';
    const h=String(renderMPWeigh("cards")||'');
    if(h&&typeof mwUpdateDayBadge==="function") Promise.resolve().then(function(){ try{ mwUpdateDayBadge(); }catch(e){} });
    return h;
  }
  if(who==="dad"){
    if(typeof wpDadOk==="function"&&!wpDadOk()) return '';
    return (typeof mdCardBPDad==="function")?'<div style="margin-bottom:10px">'+mdCardBPDad()+'</div>':'';
  }
  return '';
}
// HPCARDS_END
// ── end of health.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_health=true;

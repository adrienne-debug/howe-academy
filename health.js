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
  /*HLK*/h+=hpgSlot("hlkCardHTML",typeof hlkCardHTML==="function"?hlkCardHTML:null);   // 🔍 Look at these (slice 3, HEALTHLOOK below)/*HLK_*/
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
// HEALTHLOOK_START — 🔍 Look at these (slice 3 of PLAN_health_category_2026-11-17.md; her "start those other 9" 2026-12-05). The plan
// (§2, "The rows that look mis-filed"): some health rows read like house work ("words like wipe, sponge, towels, table"). They were
// filed by the word guess, hhGuessArea, which counts "coffee", "clothes", "bottle" and "bath" as health words, so "wipe down the coffee
// table" became a health item. Her rule for the switch: "Nothing moves until you tap."
//   · Which rows: a RULE, never a list of names (the code is public and runs in every family's app). A row is listed when it is
//     filed under health (area "health", not retired) AND its name holds a house-work word (HLK_WORDS, whole words only) AND it has
//     not been filed "Not a room" (room "any" stored: that is what Keep in Health saves, so a kept row leaves the list for good).
//   · 📋 Today shows the card (only when a row is listed): each row with Keep in Health · → Household. → Household opens her rooms;
//     the room she taps is the move. Up for Grabs rows are listed too (they have no person page).
//   · What a tap saves, and nothing else: household/jobs/<id>/area and household/jobs/<id>/room, one targeted multi-path update.
//       Keep in Health      area "health",   room "any" (Not a room: health is never in a room)
//       → Household, a room area "cleaning", room <the room she picked>
//     Mom only (momHere), through _hhWrite (db and not ?dryrun=1). Opening the page, or opening the room picker, saves nothing.
//   · A row moved to Household is a house chore from then on, the same as one she changes on its Household card: the Cleaning level
//     and (with the plan on) the plan engine decide its day. No checklist is rebuilt here; householdOnValue does that, as hhSet does.
var HLK_WORDS=/\b(?:wip(?:e|es|ed|ing)|sponges?|towels?|tables?|counters?|dish(?:es)?|dishwasher|sweep|vacuum|mop|scrub|trash)\b/i;
var hlkOpen="";   // the row whose room picker is open (this device's memory only, never saved)
function hlkOk(s){ return /^[A-Za-z0-9_-]+$/.test(String(s||"")); }   // an id put inside onclick: letters, digits, _ and - only
function hlkRows(){
  const J=(typeof hhJobs==="function")?hhJobs():{}, order=(typeof HH_WHO!=="undefined")?HH_WHO:[];
  const pos=w=>{ const i=order.indexOf(w); return i<0?order.length:i; };
  return Object.keys(J).filter(id=>{ const j=J[id]; return j&&j.area==="health"&&j.status!=="retired"&&j.room!=="any"&&HLK_WORDS.test(String(j.label||"")); })
    .sort((a,b)=>(pos(J[a].who)-pos(J[b].who))||String(J[a].label||"").localeCompare(String(J[b].label||""))||(a<b?-1:1));
}
function hlkCardHTML(){
  const ids=hlkRows(); if(!ids.length) return '';
  const J=hhJobs(), rooms=(typeof hhRoomList==="function")?hhRoomList():[];
  let inner='<div style="font-size:12px;color:var(--muted);padding:6px 0 2px">These health items read like house work. Keep each one in Health, or move it to Household and pick its room. Nothing changes until you tap.</div>';
  ids.forEach(id=>{ const j=J[id], safe=hlkOk(id), rm=(j.room&&j.room!=="any"&&typeof hhRoomName==="function")?hhRoomName(j.room):'';
    inner+='<div style="padding:7px 0;border-bottom:1px solid #f3f4f6"><div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:13px;font-weight:600">'
      +'<span>'+esc(j.emoji||'')+'</span><span style="flex:1;min-width:110px">'+esc(j.label||'')+'<span style="font-size:11px;font-weight:700;color:var(--muted)"> · '+esc(hpgName(j.who))+(rm?' · '+esc(rm):'')+'</span></span>'
      +(safe?_hhBtn("hlkKeep('"+id+"')",'Keep in Health',false,'#2B7A78')+_hhBtn("hlkHouse('"+id+"')",'→ Household',hlkOpen===id,'#b45309'):'')+'</div>';
    if(safe&&hlkOpen===id){ inner+='<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-top:6px;padding:6px 8px;background:#f8fafc;border-radius:9px"><span style="font-size:11px;font-weight:800;color:#475569">Which room?</span>';
      rooms.forEach(r=>{ if(hlkOk(r[0])) inner+=_hhBtn("hlkRoom('"+id+"','"+r[0]+"')",esc(r[1]),false,'#334155'); });
      inner+=_hhBtn("hlkHouse('"+id+"')",'✕',false,'#94a3b8')+'</div>'; }
    inner+='</div>'; });
  return hpgCard('🔍 Look at these','#b45309',inner);
}
function hlkHouse(id){ hlkOpen=(hlkOpen===id)?"":String(id||""); if(typeof healthPageRedraw==="function") healthPageRedraw(); }   // opens or closes the room picker: saves nothing
function hlkKeep(id){ hlkSave(id,"health","any"); }
function hlkRoom(id,room){ hlkSave(id,"cleaning",room); }
function hlkSave(id,area,room){
  if(!(typeof momHere==="function"&&momHere())) return;
  const j=hhJobs()[id]; if(!hlkOk(id)||!j||hlkRows().indexOf(id)<0||!HH_AREAS[area]) return;   // only a row on the list (the rule, read again now)
  if(!hhRoomList().some(r=>r[0]===room)) return;                                             // one of her rooms (or Not a room)
  j.area=area; j.room=room; hlkOpen="";
  householdOnValue(householdData);                                                           // the lists rebuild, as after hhSet
  if(_hhWrite()){ const u={}; u["household/jobs/"+id+"/area"]=area; u["household/jobs/"+id+"/room"]=room; db.ref().update(u); }
  if(typeof healthPageRedraw==="function") healthPageRedraw();
}
// HEALTHLOOK_END
// ── end of health.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_health=true;

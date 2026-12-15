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
  el.innerHTML=top+'<div style="font-family:\'DM Sans\',sans-serif;padding:10px 12px 24px;max-width:640px;margin:0 auto">'+body+'</div>'/*HADJ*/+((typeof hadjCardHTML==="function")?hadjCardHTML():'')+((typeof hadjFullHTML==="function")?hadjFullHTML():'')/*HADJ_*/;
  /*HADJ*/if(typeof hadjKeep==="function") hadjKeep(el);/*HADJ_*/
}
// One person's health items: [{id, job, slot, due, done}] in time-of-day order, then the item's own order. due/done are today's.
function hpgItems(who){
  const J=(typeof hhJobs==="function")?hhJobs():{}, dn=(typeof _todayDay!=="undefined")?_todayDay:"monday", iso=_todayStr();
  const kid=(typeof ROSTER!=="undefined")&&ROSTER.indexOf(who)>=0, slots=(typeof hhSlotsFor==="function")?hhSlotsFor(who):[""];
  const ids=Object.keys(J).filter(id=>{ const j=J[id]; return j&&j.who===who&&j.area==="health"&&j.status!=="retired"/*HTD*/&&!j.hfor/*HTD_*/; });   /* HEALTHTODO: a to-do is on 📝 To do, not here */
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
function hpgTap(id){ /*HADJ*/if(typeof hadjOpen==="function"){ hadjOpen(id); return; }/*HADJ_*/if(typeof hcGoOk==="function"&&hcGoOk(id)&&typeof hcGo==="function") hcGo(id); }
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
  let h=hpgCard('✅ Daily health'+hpgDone(items),hpgCol(who),/*HADJ*/(/*HADJ_*/inner||'<div style="font-size:12px;color:var(--muted);padding:6px 0">No health items yet.</div>'/*HADJ*/)+((typeof hadjAddBtn==="function")?hadjAddBtn(who):'')/*HADJ_*/);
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
    +'<span style="min-width:17px;text-align:center">'+hpgMark(it)+'</span><span>'+esc(j.emoji||'')+'</span><span style="flex:1;min-width:90px;'+(it.done?'text-decoration:line-through':'')+'">'+esc(j.label||'')+'</span>'/*HADJ*/+((full&&typeof hadjTag==="function")?hadjTag(it.id):'')/*HADJ_*/+right+(tap?'<span style="color:#94a3b8;font-size:12px">✎</span>':'')+'</div>'+dots+'</div>';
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
// HEALTHTODO_START — 📝 To do and 📅 Schedule on a person's Health page (slice 2b of PLAN_health_category_2026-11-17.md §4b; her rule
// 2026-11-17 "Yes, every area": each person's Health page gets the same Now · To do · Schedule as Laundry and the rooms; her "start
// those other 9" 2026-12-05). Drawn in slice 1's two slots, healthTodoHTML(who) and healthScheduleHTML(who). Her answer 2026-11-17:
// "I think they can stay stored where they are currently", so nothing new is stored anywhere new:
//   · 📝 To do = the room card's To do (ROOMTODO, house.js) with a person in place of the room. Its rows are one-time jobs in
//     household/jobs filed to this person (hfor = who); each row is drawn by the room card's own rtdRowHTML ("from Tue", Send to…,
//     ✓ I did it myself, a sent one quietly with ⏸ Back to the pile), so its taps are the room card's own writes (hhOnceSend,
//     hhOnceHold, rtdTick). Only a tap on the words differs: it opens the chore card through hpgTap (hcGo), as Daily health does.
//     ＋ To-do saves through the ONE add save, hhAddSave, exactly as the room card's ＋ To-do does (rtdSave: a one-time job for Mom,
//     waiting in the pile, anyone can do it, no stars), with ❤️ Health as its area and hfor = this person in place of the room. The
//     Add form's own draft is put back as it was. A parent adds it: the Health page is Mom's only.
//   · 📅 Schedule = the rooms' week card's own days (HOUSEWEEK hwWeekData: past days from the grid's squares, today from the lists,
//     days ahead from the plan), set to this person and to ❤️ Health items only. No chips (it is always this person's health); ‹ › and
//     a tap on a day open the same things; a tap on an item opens its chore card (hpgTap). A VIEW: nothing on it writes.
// house.js (the room card's and the week card's code) is fetched here if it is not in yet; the page draws again when it lands.
let httOpen={}, httFail=false, htsWho="", htsWk=0, htsDay="";
function httHouse(){ if(typeof haLazyReady==="function"&&haLazyReady("house")) return true;
  if(typeof haLazyLoad==="function") haLazyLoad("house").then(function(){ httFail=false; if(typeof healthPageRedraw==="function") healthPageRedraw(); },function(){ httFail=true; if(typeof healthPageRedraw==="function") healthPageRedraw(); });
  return false; }
function httWait(title,who){ return hpgCard(title,hpgCol(who),'<div style="font-size:12px;color:var(--muted);padding:6px 0">'+(httFail?'Couldn’t load this card. Check the internet and tap ❤️ Health again.':'⏳ Loading…')+'</div>'); }
function httMom(){ return typeof momHere==="function"&&momHere(); }
// This person's to-dos: one-time jobs filed to them, not finished (or ticked ✓ today), waiting ones first, then by day, as a room's.
function httIds(who){ const J=hhJobs(), t=_hhIsoLocal(Date.now()), grp=function(j){ return (j.hold||j.status==="retired")?0:1; };
  return Object.keys(J).filter(function(id){ const j=J[id]; return hhIsOnce(j)&&j.hfor===who&&(j.status!=="retired"||rtdTicked(j,t)); })
    .sort(function(a,b){ const A=J[a], B=J[b]; return (grp(A)-grp(B))||String(A.from||"").localeCompare(String(B.from||""))||((A.ts||0)-(B.ts||0))||(a<b?-1:1); }); }
function healthTodoHTML(who){
  if(hpgPeople().indexOf(who)<0) return ''; if(!httHouse()) return httWait('📝 To do',who);
  const J=hhJobs(), mom=httMom(), t=_hhIsoLocal(Date.now()), ids=httIds(who), inp='padding:5px 7px;border:1.5px solid #e5e7eb;border-radius:8px;font-size:12.5px;font-family:\'DM Sans\',sans-serif;box-sizing:border-box';
  let h='<div id="htt-card" style="'+HP_CARD+'"><div style="display:flex;gap:8px;align-items:center;padding:9px 12px"><span style="font-size:14px;font-weight:800;flex:1">📝 To do <span style="font-size:11px;font-weight:600;color:var(--muted)">one-time health things for '+esc(hpgName(who))+'</span></span>'+(mom?_hhBtn("httToggle('"+who+"')",httOpen[who]?'Cancel':'＋ To-do',false,'#7c3aed'):'')+'</div>';
  if(mom&&httOpen[who]) h+='<div style="display:flex;gap:5px;align-items:center;padding:0 12px 8px"><input id="htt-emoji" placeholder="📝" style="'+inp+';width:44px;text-align:center"><input id="htt-label" placeholder="What needs doing?" style="'+inp+';flex:1;min-width:120px">'+_hhBtn("httSave('"+who+"')",'Save',true,'#7c3aed')+'</div>';
  if(!ids.length) return h+'<div style="padding:0 12px 9px;font-size:12px;color:var(--muted)">Nothing waiting here.</div></div>';
  ids.forEach(function(id){ h+=rtdRowHTML(id,J[id],mom,t).replace(/onclick="hcOpen\(/g,'onclick="hpgTap('); });   // the room card's own row; its words open the chore card from Health
  return h+'<div style="height:4px"></div></div>';
}
function httToggle(who){ if(!httMom()||hpgPeople().indexOf(who)<0) return; httOpen[who]=!httOpen[who]; if(typeof renderAll==="function") renderAll(); }
// ＋ To-do ▸ Save: the room card's rtdSave with ❤️ Health and this person in place of the room. Returns the new id (null = nothing saved).
function httSave(who,label,emoji){
  if(!httMom()||hpgPeople().indexOf(who)<0||typeof hhAddSave!=="function") return null;
  const el=function(id){ return (typeof document!=="undefined"&&document.getElementById)?document.getElementById(id):null; }, val=function(id){ const e=el(id); return (e&&e.value!==undefined)?String(e.value||""):""; };
  if(label===undefined) label=val("htt-label"); if(emoji===undefined) emoji=val("htt-emoji");
  if(!String(label||"").trim()){ hpTell("Write the to-do first"); return null; }
  if(el("hh-add-label")){ hpTell("Close the chore card first"); return null; }   // hhAddSave reads the open card's fields before its draft
  const keep=JSON.parse(JSON.stringify(hhAdd)), keepOpen=hhAddOpen, can={}; hpWho().forEach(function(w){ if(w!=="mom") can[w]=true; });
  Object.assign(hhAdd,{label:String(label),emoji:String(emoji||""),pts:"",who:"mom",slot:"",kind:"once",room:"",level:0,area:"health",can:can,hfor:who});
  let id=null; try{ id=hhAddSave(); } finally { Object.keys(hhAdd).forEach(function(k){ delete hhAdd[k]; }); Object.assign(hhAdd,keep); hhAddOpen=keepOpen; }
  if(id){ httOpen[who]=false; if(typeof renderAll==="function") renderAll(); } return id;
}
// 📅 Schedule: the week card's days for this person, ❤️ Health items only. A new person = this week, no day open.
function htsSet(who){ if(htsWho!==who){ htsWho=who; htsWk=0; htsDay=""; } const b=hwBounds(); htsWk=Math.max(b[0],Math.min(b[1],htsWk)); }
function htsData(who){ const J=hhJobs();
  return ((typeof hlvWithAll==="function")?hlvWithAll:function(f){ return f(); })(function(){ return hwWeekData({k:"who",id:who},htsWk); }).map(   // ❤️ slice 4 hides health rows from the Household readers; this card reads them with health in (bundle 2026-12-08)
    function(d){ let c=null; if(d.cells){ c={}; Object.keys(d.cells).forEach(function(id){ if(J[id]&&J[id].area==="health") c[id]=d.cells[id]; }); } return {iso:d.iso,cells:c}; }); }
function htsWeek(d){ if(!htsWho) return; htsSet(htsWho); const b=hwBounds(); htsWk=Math.max(b[0],Math.min(b[1],htsWk+d)); htsDay=""; if(typeof renderAll==="function") renderAll(); }
function htsDayTap(iso){ htsDay=(htsDay===iso)?"":String(iso); if(typeof renderAll==="function") renderAll(); }
function healthScheduleHTML(who){
  if(hpgPeople().indexOf(who)<0) return ''; if(!httHouse()) return httWait('📅 Schedule',who);
  htsSet(who); const mode=hhEngineMode(), mom=httMom(), J=hhJobs(), t=hpToday(), b=hwBounds(), D=htsData(who), days=D.map(function(d){ return d.iso; });
  const nb=function(d,txt,dis){ return '<button onclick="htsWeek('+d+')"'+(dis?' disabled':'')+' style="padding:1px 9px;border-radius:7px;border:1px solid #cbd5e1;background:#fff;font-size:13px;font-weight:800;cursor:pointer;'+(dis?'opacity:.3':'')+'">'+txt+'</button>'; };
  const tap=function(id){ return (mom&&typeof hcGoOk==="function"&&hcGoOk(id))?' onclick="event.stopPropagation();hpgTap(\''+id+'\')"':''; };
  let h='<div id="hts-card" style="'+HP_CARD+'"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:9px 12px 4px"><span style="font-size:14px;font-weight:800;flex:1">📅 Schedule <span style="font-size:11px;font-weight:600;color:var(--muted)">'+esc(hpgName(who))+'’s health items</span></span>'
    +nb(-1,'‹',htsWk<=b[0])+'<span style="font-size:11.5px;font-weight:800;white-space:nowrap">'+hwWeekLbl(days[0],days[6])+'</span>'+nb(1,'›',htsWk>=b[1])+'</div>';
  h+='<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;padding:4px 8px 0">';
  D.forEach(function(d,i){ const iso=d.iso, now=iso===t, past=iso<t, ids=d.cells?hwOrder(J,d.cells):[], dly=ids.filter(function(id){ return hhLaneOf(J[id])==="daily"; }), rest=ids.filter(function(id){ return hhLaneOf(J[id])!=="daily"; });
    const lines=rest.map(function(id){ const j=J[id], tp=tap(id); return '<div'+tp+' title="'+esc(j.label)+'" style="display:flex;gap:2px;align-items:baseline;font-size:10px;line-height:1.25;padding:1px 2px;min-width:0'+(tp?';cursor:pointer':'')+'"><span>'+esc(j.emoji||'☐')+'</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600">'+esc(j.label)+'</span>'+hwSq(d.cells[id],mode,false,id,iso)+'</div>'; });
    const nd=dly.filter(function(id){ return d.cells[id].done; }).length;
    h+='<div onclick="htsDayTap(\''+iso+'\')" style="border:1.5px solid '+(htsDay===iso?'#0e7490':now?'#2B7A78':'#eef2f0')+';border-radius:8px;padding:4px 2px;min-height:64px;min-width:0;cursor:pointer;background:'+(past?'#f8fafc':now?'#f0fdfa':'#fff')+'">'
      +'<div style="text-align:center;font-size:10px;color:'+(now?'#2B7A78':'#6b6560')+';font-weight:'+(now?'800':'600')+'">'+(now?'Today':["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i])+'<div style="font-weight:400">'+(+iso.slice(5,7))+'/'+(+iso.slice(8))+'</div></div>'
      +lines.slice(0,HW_BOX).join('')+(lines.length>HW_BOX?'<div style="font-size:10px;color:var(--muted);padding:1px 2px">+'+(lines.length-HW_BOX)+' more</div>':'')
      +(dly.length?'<div style="font-size:10px;font-weight:800;padding:2px 2px 0;color:'+(nd===dly.length&&iso<=t?'#16a34a':'#475569')+'">'+dly.length+' daily'+(nd===dly.length&&iso<=t?' ✓':nd?' · '+nd+' ✓':'')+'</div>':'')
      +(!d.cells?'<div style="text-align:center;font-size:10px;color:#9ca3af;padding-top:4px">'+(mode==="off"?'—':'past the plan')+'</div>':(!lines.length&&!dly.length)?'<div style="text-align:center;font-size:10px;color:#9ca3af;padding-top:4px">—</div>':'')+'</div>'; });
  h+='</div>';
  const fut=days[6]>t, td=days[0]<=t&&days[6]>=t;
  h+='<div style="padding:6px 12px 8px;font-size:11px;color:var(--muted)">'+(days[0]<t?'Past days are the record: ✓ = done; pale = theirs that day and not checked. ':'')+(td?'Today is from the lists as they are now. ':'')
    +(fut?(mode==="off"?'The plan is off, so days after today are not worked out.':mode==="preview"?'Days after today are the 🔭 plan preview (dashed): who the plan WOULD give each item. Nobody’s list changes.':'Days after today are the plan as it would lay them now; each day’s own plan is made that morning.'):'')+'</div>';
  const di=days.indexOf(htsDay);
  if(htsDay&&di>=0){ const d=D[di], ids=d.cells?hwOrder(J,d.cells):[];
    h+='<div style="border-top:1.5px solid #e6f4f3"><div style="'+HP_HEAD+';padding-top:8px">'+(d.iso===t?'Today · ':'')+esc(hpDay(d.iso))+' · '+esc(hpgName(who))+'’s health items</div>';
    h+=ids.map(function(id){ const c=d.cells[id], j=J[id], tp=tap(id); return '<div'+tp+' style="display:flex;align-items:center;gap:7px;padding:5px 12px;border-top:1px solid #f3f4f6;font-size:12.5px;font-weight:600'+(tp?';cursor:pointer':'')+(d.iso<=t&&c.done?';color:#6b6560;text-decoration:line-through':'')+'"><span>'+(d.iso<=t?(c.done?'✅':'☐'):'')+'</span><span>'+esc(j.emoji||'')+'</span><span style="flex:1">'+esc(j.label)+'</span>'+(c.skip?_hhChip('skipped','#f3f4f6','#6b7280'):'')+hwSq(c,mode,true,id,d.iso)+'</div>'; }).join('');
    if(!d.cells) h+='<div style="padding:3px 12px 8px;font-size:12px;color:var(--muted)">'+(mode==="off"?'The plan is off, so this day is not worked out.':'This day is past the plan’s 4 weeks: not worked out yet.')+'</div>';
    else if(!ids.length) h+='<div style="padding:3px 12px 8px;font-size:12px;color:var(--muted)">Nothing on this day.</div>';
    h+='<div style="height:6px"></div></div>'; }
  return h+'</div>';
}
// HEALTHTODO_END
// HEALTHADJ_START — ❤️ Adjust on Health: the health card per item and ＋ Add health item (slice 2 of PLAN_health_category_2026-11-17.md;
// her "start those other 9" 2026-12-05). Her ask 2026-11-17: "so that the health things can be adjusted individually as well"; her answer:
// "I think they can stay stored where they are currently" (decided 1: Health is the place that shows and edits them). Plan §2's table:
//   · name, emoji · who (→ Give to…) · copy to another person · time of day · which days · stars (kids) · starts on, ends on
//     · ⏸ pause, and pause until a date · retire, bring back. Plus ＋ Add health item on a person's page, the person filled in.
// The SAME fields, to the SAME place, through the SAME calls as the chore card (house.js HH_CARD): every control is hcCtl's own, so a tap
// writes exactly what that control writes on Household (hhEditSet / hhEditCadMode_set / hhEditDay / hhGiveTo / hhSet / hcList, the Add
// form's hhAdd* + hhAddSave, CHOREPAUSE's ⏸ Pause / ▶ Resume). house.js is fetched the first time a card opens (haLazyLoad, as
// Household does). New here:
//   · Mom's and Dad's end date (hadjTo): one targeted write, household/jobs/<id>/to (their start date is the chore card's Starts control;
//     index.html HADJDOOR makes both act on their lists).
//   · ⏸ Pause until a date (hadjPauseTil): the item's start date, one targeted write (household/jobs/<id>/from). Off the list until then,
//     in its place (a kid's ticks are kept by place, so no other row's tick moves); nothing is late before it. ▶ Back today = today.
//   · Copy to (hadjCopyTo): the Add card, filled in from this item for the other person; Save writes ONE new row, as ＋ Add does (an
//     "every N days" item gets its own N with a second write, hhEditSet, since the Add form has no N).
//   · A kid's 28 dots are found by the item's name and its list (plan §2): the card says so before a change to either.
// Mom only (momHere), Take over on. Nothing at boot, no listener, no timer; drawing writes nothing.
var hadjId="", hadjScr=0, hadjCad="";   // the open card ("__add" = the Add draft, hhAdd) · its scroll · a copied cadence the Add form has no chip for
function hadjOk(){ return typeof momHere==="function"&&momHere()&&typeof hhTakeoverOn==="function"&&hhTakeoverOn(); }
function hadjHouse(){ if(typeof hcCtl==="function") return true;   // house.js: the chore card's controls
  if(typeof haLazyLoad==="function") haLazyLoad("house").then(function(){ if(typeof healthPageRedraw==="function") healthPageRedraw(); },function(){ hadjId="__fail"; if(typeof healthPageRedraw==="function") healthPageRedraw(); });
  return false; }
function hadjRedraw(){ if(typeof healthPageRedraw==="function") healthPageRedraw(); }
function hadjOpen(id){ if(!hadjOk()) return; const j=hhJobs()[id]; if(!j||j.area!=="health") return; hadjId=id; hadjScr=0; hadjCad=""; if(typeof hhGive!=="undefined") hhGive=""; hadjHouse(); hadjRedraw(); }
function hadjClose(){ hadjId=""; hadjCad=""; if(typeof hhGive!=="undefined") hhGive=""; hadjRedraw(); }
function hadjKeep(el){ if(hadjId&&el&&el.querySelector){ const b=el.querySelector(".hadj-box"); if(b) b.scrollTop=hadjScr; } if(hadjFull&&typeof hcKeep==="function") hcKeep(el); }   // HEALTHFULL: the full card keeps its scroll place too
// The Add draft for one person: a daily health item, ☀️ morning for a kid, any time for Mom or Dad.
function hadjDraft(who,o){ o=o||{}; hhAdd.who=who; hhAdd.label=o.label||""; hhAdd.emoji=o.emoji||""; hhAdd.pts=o.pts?String(o.pts):""; hhAdd.slot=o.slot!==undefined?o.slot:(hhIsKid(who)?"morning":"");
  hhAdd.cad=o.cad||"daily"; hhAdd.area="health"; hhAdd.kind="chore"; hhAdd.level=0; hhAdd.can={}; hhAdd.room="any"; delete hhAdd.trav; }
function hadjAdd(who){ if(!hadjOk()||hpgPeople().indexOf(who)<0) return; hadjDraft(who); hadjId="__add"; hadjScr=0; hadjCad=""; hadjHouse(); hadjRedraw(); }
function hadjAddBtn(who){ return hadjOk()?'<div style="padding:8px 0 2px">'+_hhBtn("hadjAdd('"+who+"')",'＋ Add health item',true,'#2B7A78')+'</div>':''; }
// Copy to another person: kid slots and Mom's / Dad's slots meet as Give to… maps them (hhGiveTo), the other way round for a kid.
var HADJ_TO_KID={morning:"morning",afternoon:"afternoon",night:"evening","":"morning"}, HADJ_TO_ADULT={morning:"morning",afternoon:"afternoon",evening:"night",chores:""};
function hadjCopyTo(id,who){ if(!hadjOk()) return; const j=hhJobs()[id]; if(!j||hpgPeople().indexOf(who)<0||who===j.who) return;
  const kid=hhIsKid(who), was=hhIsKid(j.who), slot=kid?(was?j.slot:HADJ_TO_KID[j.slot||""]||"morning"):(was?(HADJ_TO_ADULT[j.slot]||""):(j.slot||"")), cad=j.cad||"daily";
  const addOk=(HH_ADD_CADS.some(function(c){ return c[0]===cad; })||/^wk:[0-6](,[0-6])*$/.test(cad));
  hadjDraft(who,{label:j.label,emoji:j.emoji,pts:(kid&&was)?j.pts:0,slot:slot,cad:addOk?cad:"daily"}); hadjCad=addOk?"":cad; hadjId="__add"; hadjScr=0; hadjHouse(); hadjRedraw(); }
function hadjSave(){ if(!hadjOk()||hadjId!=="__add") return null; const cad=hadjCad, id=hhAddSave(); if(!id) return null;
  if(cad&&typeof hhEditSet==="function") hhEditSet(id,"cad",cad);   // a copied "every N days": the Add form has no N, the card's own setter gives it its N
  hadjId=""; hadjCad=""; hadjRedraw(); return id; }
// Mom's and Dad's end date: one path. "" clears it. Not before the start date.
function hadjTo(id,v){ if(!hadjOk()) return null; const j=hhJobs()[id]; if(!j||j.area!=="health"||hhIsKid(j.who)||j.who==="grab") return null; v=String(v||"");
  if(v&&(!hadjIso(v)||(hadjIso(j.from)&&v<j.from))) return null; const upd={}; upd["household/jobs/"+id+"/to"]=v||null; if(v) j.to=v; else delete j.to;
  householdOnValue(householdData); if(_hhWrite()) db.ref().update(upd); hadjRedraw(); return upd; }
// ⏸ Pause until a date = the start date (the day it comes back; after today). ▶ Back today = today.
function hadjPauseTil(id,v){ if(!hadjOk()||typeof hhEditSet!=="function") return null; const j=hhJobs()[id]; v=String(v||"");
  if(!j||j.area!=="health"||j.status==="retired"||(typeof chpIs==="function"&&chpIs(j))||!hadjIso(v)||v<=_todayStr()||(hadjIso(j.to)&&v>j.to)) return null;
  const r=hhEditSet(id,"from",v); if(r&&typeof mwToast==="function") try{ mwToast("⏸ "+(j.label||"It")+" is off the list until "+hadjDay(v)+"."); }catch(e){} return r; }
function hadjBack(id){ if(!hadjOk()||typeof hhEditSet!=="function") return null; const j=hhJobs()[id]; if(!j||!hadjIso(j.from)||j.from<=_todayStr()) return null; return hhEditSet(id,"from",_todayStr()); }
function hadjDay(iso){ return (typeof chpDay==="function"&&chpDay(iso))||iso; }
function hadjTil(j){ return !!j&&hadjIso(j.from)&&j.from>_todayStr()?j.from:""; }   // off the list until this day
// On a person's page: ⏸ on a paused item's line.
function hadjTag(id){ const j=hhJobs()[id]; if(!j) return ''; const til=hadjTil(j);
  return (typeof chpIs==="function"&&chpIs(j))?_hhChip('⏸ Paused','#f3f4f6','#64748b'):til?_hhChip('⏸ until '+esc(hadjDay(til)),'#f3f4f6','#64748b'):''; }
// The card: a sheet over the Health page, like the chore card over Household.
function hadjCardHTML(){
  if(!hadjId||!hadjOk()) return ''; const add=hadjId==="__add", J=hhJobs();
  const wrap=function(inner){ return '<div class="ce-sheet open" onclick="if(event.target===this)hadjClose()"><div class="ce-sheet-box hadj-box" onscroll="hadjScr=this.scrollTop">'+inner+'</div></div>'; };
  const x='<button onclick="hadjClose()" style="border:1px solid var(--border);background:#fff;border-radius:8px;width:30px;height:30px;font-size:15px;cursor:pointer;color:var(--muted)">✕</button>';
  const head=function(t,extra){ return '<div style="display:flex;align-items:center;gap:8px"><div class="ce-sheet-title" style="flex:1;margin-bottom:0">'+t+'</div>'+(extra||'')+x+'</div>'; };
  if(hadjId==="__fail") return wrap(head('❤️ Health item')+'<div style="font-size:13px;color:var(--muted);padding:16px 0">Couldn’t load the card. Check the internet and tap the item again.</div>');
  if(!add&&!J[hadjId]){ hadjId=""; return ''; }
  if(typeof hcCtl!=="function") return wrap(head('❤️ Health item')+'<div style="font-size:13px;color:var(--muted);padding:16px 0">⏳ Loading the card…</div>');
  const id=add?"":hadjId, j=add?hhAdd:J[id], kid=hhIsKid(j.who);
  const sec=function(n,l){ return '<div style="margin-top:16px;padding-top:8px;border-top:1px solid var(--border);font-size:12px;font-weight:800;color:#2B7A78">'+n+' · '+l+'</div>'; };
  const lbl=function(l,v){ return v?'<div class="ce-sheet-lbl" style="margin:10px 0 4px">'+l+'</div><div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">'+v+'</div>':''; };
  const note=function(t){ return '<div style="font-size:11px;color:var(--muted);margin-top:6px">'+t+'</div>'; };
  const dots=kid?note('A kid’s 28 dots go by the item’s name and its time of day. A new name or time of day starts them over.'):'';
  let h;
  if(add){
    const md=/^wk:/.test(hhAdd.cad||"")?"days":(HC_ADDWHEN.some(function(m){ return m[0]===hhAdd.cad; })?hhAdd.cad:"daily");
    h=head('＋ Add health item')+'<div style="font-size:12px;color:var(--muted);margin-top:4px">For <b>'+esc(hhWhoName(j.who))+'</b>. It goes on their list in its time of day.</div>';
    h+=sec(1,'Basics')+'<div style="display:flex;gap:6px;margin-top:8px">'+hcCtl("","emoji")+hcCtl("","label")+hcCtl("","pts")+'</div>'+hcCtl("","emojis");
    h+=sec(2,'When')+lbl('Time of day',hcCtl("","slot"))+lbl('How often',(hadjCad?_hcChip(true,esc(cadLabel(hadjCad)),""):'')+HC_ADDWHEN.map(function(m){ return _hcChip(!hadjCad&&md===m[0],m[1],"hadjCad='';hhAddCadMode('"+m[0]+"')"); }).join(''))+(hadjCad?'':lbl('Days',hcCtl("","days")));
    h+=sec(3,'Save')+'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center"><span style="flex:1;font-size:11px;color:var(--muted)">One new health item. On the list right away.</span>'+(hadjCad?'':_hhBtn("hadjAllOpts()",'⚙ All chore options',false,'#475569'))+_hhBtn("hadjClose()",'Cancel',false,'#94a3b8')+_hhBtn("hadjSave()",'Save',true,'#2B7A78')+'</div>';   // HEALTHFULL: the full chore card
    return wrap(h);
  }
  const q="'"+id+"'", paused=typeof chpIs==="function"&&chpIs(j), til=hadjTil(j), retired=j.status==="retired";
  h=head(esc((j.emoji||'☐')+' '+(j.label||'')),retired?_hhChip('Retired','#f3f4f6','#64748b'):'');
  if(typeof chpTopHTML==="function") h+=chpTopHTML(id);   // ⏸ CHOREPAUSE: paused since, ▶ Resume
  if(til&&!paused) h+='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px;padding:8px 10px;background:#f1f5f9;border-radius:9px;font-size:12.5px;font-weight:700;color:#475569"><span style="flex:1">⏸ Off the list until '+esc(hadjDay(til))+'. Nothing counts as missed before then.</span>'+_hhBtn("hadjBack("+q+")",'▶ Back today',false,'#2B7A78')+'</div>';
  h+=sec(1,'Basics')+'<div style="display:flex;gap:6px;margin-top:8px">'+hcCtl(id,"emoji")+hcCtl(id,"label")+hcCtl(id,"pts")+'</div>'+hcCtl(id,"emojis")+dots;
  h+=sec(2,'When')+lbl('Time of day',hcCtl(id,"slot"))+lbl('How often',hcCtl(id,"when"))+lbl('Days',hcCtl(id,"days"))+lbl('',hcCtl(id,"every"));
  h+=lbl('Starts',hcCtl(id,"from"))+lbl('Ends',kid?hcCtl(id,"to"):(j.who==="mom"||j.who==="dad")?_hcIn("hadjTo("+q+",this.value)",j.to,"date"):'');
  if(kid&&!(typeof hcAt==="function"&&hcAt(id))) h+=note('The end date can be set while the item is on '+esc(hhWhoName(j.who))+'’s list.');
  h+=sec(3,'Who')+lbl('Usually',hcCtl(id,"who"))+(typeof _hhGiveOrRot==="function"?_hhGiveOrRot(id):'');
  const others=hpgPeople().filter(function(w){ return w!==j.who; });
  if(!retired) h+=lbl('Copy to',others.map(function(w){ return _hcChip(false,'⧉ '+esc(hhWhoName(w)),"hadjCopyTo("+q+",'"+w+"')"); }).join(''))+note('A copy is a new item for that person, with its own check marks.');
  if(!retired&&!paused){ const tm=new Date(Date.now()+864e5), tmIso=tm.getFullYear()+"-"+String(tm.getMonth()+1).padStart(2,"0")+"-"+String(tm.getDate()).padStart(2,"0");
    h+=sec(4,'Pause')+lbl('',(typeof chpBtnHTML==="function"?chpBtnHTML(id):'')+'<span style="font-size:11.5px;color:var(--muted)">until you resume it, or until</span>'+_hcIn("hadjPauseTil("+q+",this.value)",til,"date","",' min="'+tmIso+'"'+(hadjIso(j.to)?' max="'+esc(j.to)+'"':'')))
      +note('A paused item keeps its place on the list. Nothing counts as missed while it is paused.'); }
  h+=sec(retired||paused?4:5,'Actions')+'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'
    +(retired?_hhBtn("hhSet("+q+",'verdict','keep')",'↩ Bring back',false,'#2B7A78'):_hhBtn("hhSet("+q+",'verdict','retire')",'🚫 Retire',false,'#64748b'))
    +'<span style="flex:1"></span>'+_hhBtn("hadjId='';hcGo("+q+")",'🧹 Full chore card',false,'#475569')+'</div>';
  return wrap(h);
}
// HEALTHFULL_START — ⚙ All chore options on ＋ Add health item (his ask 2026-12-15: "I want to be able to add a health or pet chore that
// has all of the options as other chores"). A pet chore already has them: 🐾 Animals ▸ ＋ Chore opens Household's own ＋ Add a chore card
// (house.js anChoreAdd, 2026-12-08). ＋ Add health item keeps its short form (name, time of day, how often); this button on it swaps
// to that SAME Household card (hcCardHTML) over the Health page, with what was typed, the person, and Area 🧼 Health already set, so
// every option Household's ＋ Add a chore has is there: room, level, one time, 🧰 project, who (anyone, Up for Grabs), who else can
// do it. (Start and end dates, clock time and every N days are set on the saved item's card, as for any chore.) Nothing is saved by the swap. The card's own Save is Household's (hcAddSave → hhAddSave): ONE set of the new row
// household/jobs/<id>, the write ＋ Add a chore makes. When the card closes the draft forgets 🧼 Health, so Household's next ＋ Add
// starts plain (as 🐾 anChoreDone). Not offered on a copied "every N days" draft (hadjCad): that copy keeps its N through Save here.
// Mom only, Take over on (hadjOk).
var hadjFull=false;   // the full card is open from the Health page
function hadjAllOpts(){ if(!hadjOk()||hadjId!=="__add"||hadjCad||typeof hcAdd!=="function"||typeof hcCardHTML!=="function"||typeof hhAdd==="undefined") return;
  const g=function(id,k){ const e=(typeof document!=="undefined"&&document.getElementById)?document.getElementById(id):null; if(e&&e.value!==undefined) hhAdd[k]=String(e.value||""); };
  g("hh-add-label","label"); g("hh-add-emoji","emoji"); g("hh-add-pts","pts");   // what is typed and not yet left
  const d=Object.assign({},hhAdd); hadjId=""; hadjFull=true; hcAdd(); if(typeof hcId==="undefined"||hcId!=="__add"){ hadjFull=false; hadjRedraw(); return; }
  Object.assign(hhAdd,d); hadjRedraw(); }
function hadjFullDone(){ hadjFull=false; if(typeof hhAdd!=="undefined"&&hhAdd.area==="health") hhAdd.area=""; }
function hadjFullHTML(){ if(!hadjFull) return ''; if(hadjOk()&&typeof hcId!=="undefined"&&hcId==="__add"&&typeof hcCardHTML==="function"){ try{ return hcCardHTML(); }catch(e){ return ''; } } hadjFullDone(); return ''; }
// HEALTHFULL_END
// HEALTHADJ_END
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

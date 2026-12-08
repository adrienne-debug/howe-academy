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
  return hwWeekData({k:"who",id:who},htsWk).map(function(d){ let c=null; if(d.cells){ c={}; Object.keys(d.cells).forEach(function(id){ if(J[id]&&J[id].area==="health") c[id]=d.cells[id]; }); } return {iso:d.iso,cells:c}; }); }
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
// ── end of health.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_health=true;

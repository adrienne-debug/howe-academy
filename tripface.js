// 🧳 The trip face — Mom's and Dad's trip screen (trip planner slice 7b; DESIGN_trip_planner_2026-11-30.md §3.8 "The whole app puts on
// its trip face"; her words 2026-11-30: "the whole app would go into vacation mode and just the things that mom and dad need would be
// available … if mom wants to work on the app and plan on the app, she can click a button to say go to regular mode and then go back";
// "just mom for regular app").
// TRIPFACE_FILE — loaded lazily by index.html's TRIPFACE block (tfView) the first time Mom's Day or Dad's link opens on an away day, or
// when Mom taps "see it now" the night before. NOTHING here runs at app start; no listener, ever.
//
// ONE DOOR: renderTripFace(el, o) — o = {who:"mom"|"dad", d:tripDay(...) of the day shown, iso, prev:true when it is tonight's preview}.
//   Draws, in order: (Mom, not the preview) 🏠 Regular app · 🧳 Day N of M — <break name> · (Mom) 🙋 a kid asked for Mom · Today on the
//   trip (the day's kind from the trip's `days`, today's calendarData.events) · doors into the trip's tabs (💰 Money, ＋ $, 🎒 Packing,
//   🚗 Drive, 📇 Card, 🧹 Jobs) · each kid's lists at a glance · 🗓 the family calendar's Month view.
//   🧳 My list (her answer 2026-11-30: "yes if those todo list apply to the trip like brush teeth etc"): Mom's screen her own rows, Dad's
//   his, ONLY the ones that travel (household/jobs trav true — set in 🧳 What travels?; needs Take over on, the only place an adult row
//   can carry trav), drawn and ticked by Mom's Day's own row (_mcRow → mcToggle / dcToggle), then their running to-dos (tdRunning, the
//   same tap functions as My day — trip jobs sent to their list included). A row with no trav (home only) never shows here.
//   A break in trip mode with NO trip page gets the same screen without the doors.
// READS: trips/list ONCE when the screen is drawn and again at most once a minute while it is (the TRIPKID tile's way) — to find the
//   trip whose `vac` is today's break. Everything else is already in memory (the lists, the calendar, the help asks).
//   💰 Add today's spending? (her "Yes, build them" 2026-12-01): from 6 PM on an away day, Mom's or Dad's screen, when the trip has no
//   spending entry dated today — trips/spend/<tid> read ONCE per opening of the screen (never a listener). Yesterday is never mentioned.
// 🧳 Today on the trip (her "Yes, build them" 2026-12-01 + "an option to do laundry on the trip if we have access to machines"): right
//   under My list, tripjobs.js's renderTripJobsToday(el, ctx) — today's trip jobs for THIS grown-up (role/me "mom" or "dad"), their own
//   tick. tripjobs.js is fetched lazily if needed. The function reads trips/jobs/<tid> once per call, so it is called ONCE per opening
//   of the screen, into one element kept alive across repaints (moved into each new paint's #tf-jobs). No reads here. A file without
//   the function, a failed fetch or nothing due today → no trace. Not in the preview; not on a break with no trip page.
// SECOND DOOR: tfChipHTML(dad, breaks) — "🧳 ＋ $ for <trip>" on Mom's Home Base / Dad's Day (index.html tfChip: a break near, tkVac):
//   only for a trip tied to one of those breaks, not finished, and not on its own away days (the trip screen has ＋ $ there).
//   trips/list is read once per opening of the page (a hidden #tf-cm marks the page as already open).
// WRITES: nothing to the database. A door sets trips.js's own two device-only keys (ha_tp_tid, ha_tp_tab — what trips.js itself
//   remembers on a tap) so the trip page opens on that trip and tab.
(function(){
"use strict";
const KINDS={drive:"🚗 Drive day",big:"🎢 Big day",easy:"🏊 Easy day",home:"🏠 Home"};
const DOORS=[["money","💰","Money"],["add","＋","Add $"],["pack","🎒","Packing"],["drive","🚗","Drive"],["card","📇","Card"],["jobs","🧹","Jobs"]];
let tfList=null, tfAt=0, tfBusy=false;
const tfSpend={};   // tid → {ok, today, iso} as the last read found it

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function q(s){return "'"+String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'";}
function g(n){try{return typeof window[n]!=="undefined"?window[n]:undefined;}catch(e){return undefined;}}
function cal(){try{return (typeof calendarData!=="undefined"&&calendarData)||{};}catch(e){return {};}}
function onScreen(){try{return !!document.getElementById("tf-home");}catch(e){return false;}}
function hasDb(){return typeof db!=="undefined"&&!!db;}

function readList(force,chip){   // trips/list, once — never a listener
  if(tfBusy||!hasDb()||(!force&&tfList&&(chip||Date.now()-tfAt<6e4)))return;tfBusy=true;tfAt=Date.now();
  try{db.ref("trips/list").once("value").then(s=>{tfBusy=false;const was=JSON.stringify(tfList);tfList=(s&&s.val())||{};
    if(JSON.stringify(tfList)!==was&&(onScreen()||chip)&&typeof renderAllSoon==="function")renderAllSoon();},()=>{tfBusy=false;});}
  catch(e){tfBusy=false;}
}
let tfJobs=null;   // {el, key}: the live "Today on the trip" element for this opening of the screen
function jobsCtx(o,tr){   // the §4 ctx, as trips.js builds it, for this grown-up
  const V=(cal().vacations||{})[tr.t.vac]||{},ok=x=>/^\d{4}-\d{2}-\d{2}$/.test(x||""),s=ok(V.start)?V.start:o.iso,e=ok(V.end)&&V.end>s?V.end:s,h=ok(V.home)&&V.home>=s&&V.home<=e?V.home:e;
  const w=tr.t.who||{},R=(typeof ROSTER_DEF!=="undefined"&&Array.isArray(ROSTER_DEF))?ROSTER_DEF:[],an=id=>{const f=id==="mom"?"Mom":"Dad";try{return typeof haAdult==="function"?haAdult(id,f)||f:f;}catch(x){return f;}};
  const people=R.filter(k=>k&&w[k.id]===true).map(k=>({id:k.id,name:k.name||k.id,kind:"kid"})).concat(["mom","dad"].filter(id=>w[id]===true).map(id=>({id,name:an(id),kind:id})));
  return {tid:tr.tid,trip:JSON.parse(JSON.stringify(tr.t)),days:{start:s,end:e,home:h,n:Math.round((Date.parse(e)-Date.parse(s))/864e5)+1},people,role:o.who,me:o.who,
    redraw:()=>{try{if(typeof renderAllSoon==="function")renderAllSoon();}catch(x){}}};
}
function jobsLoad(){
  if(window._tfJL)return;window._tfJL=1;
  try{const s=document.createElement("script");s.src="tripjobs.js"+(typeof location!=="undefined"&&/github\.io$/.test(location.hostname)?"?v="+Date.now():"");
    s.onload=()=>{if(onScreen()&&typeof renderAllSoon==="function")renderAllSoon();};
    s.onerror=()=>{setTimeout(()=>{window._tfJL=0;},6e4);};document.head.appendChild(s);}catch(e){}
}
function jobsSpot(o,tr){
  if(o.prev||!tr||(o.who!=="mom"&&o.who!=="dad"))return "";
  if(typeof window.renderTripJobsToday!=="function"){if(!window.renderTripJobs)jobsLoad();return "";}   // loaded without it → no trace
  return '<div id="tf-jobs" class="tf-jobs"></div>';
}
function jobsMount(o,tr,open){
  let ph=null;try{ph=document.getElementById("tf-jobs");}catch(e){}if(!ph||!tr)return;
  const key=tr.tid+"|"+o.who+"|"+o.iso;
  if(open||!tfJobs||tfJobs.key!==key){const el=document.createElement("div");el.className="tf-jobs";tfJobs={el,key};
    try{window.renderTripJobsToday(el,jobsCtx(o,tr));}catch(e){el.innerHTML="";}}
  try{if(ph.replaceWith&&ph!==tfJobs.el)ph.replaceWith(tfJobs.el);}catch(e){}
}
function readSpend(tid,iso){   // trips/spend/<tid>, once per opening of the trip screen
  if(!hasDb()||!/^[A-Za-z0-9_-]+$/.test(tid))return;tfSpend[tid]={ok:false,iso};
  try{db.ref("trips/spend/"+tid).once("value").then(s=>{const v=(s&&s.val())||{};
    tfSpend[tid]={ok:true,iso,today:Object.keys(v).some(k=>v[k]&&v[k].day===iso)};
    if(onScreen()&&typeof renderAllSoon==="function")renderAllSoon();},()=>{});}catch(e){}
}
function spendHTML(o,tr,open){   // 💰 from 6 PM, no entry dated today
  if(o.prev||!tr||new Date().getHours()<18)return "";
  const S=tfSpend[tr.tid];if(open||!S||S.iso!==o.iso){readSpend(tr.tid,o.iso);return "";}
  if(!S.ok||S.today)return "";
  return '<button class="tf-spend" onclick="tfGo('+q(tr.tid)+',\'add\','+(o.who==="dad"?"'d'":"'m'")+')">💰 Add today\'s spending?</button>';
}
function tripOf(vid){   // the trip tied to this break: an open one first
  const L=tfList||{};let got=null;
  Object.keys(L).forEach(id=>{const t=L[id];if(!t||typeof t!=="object"||t.vac!==vid)return;if(!got||(got.t.closed&&!t.closed))got={tid:id,t};});
  return got;
}
function kidsOf(tr){
  const R=(typeof ROSTER!=="undefined"&&Array.isArray(ROSTER))?ROSTER:[];
  const w=tr&&tr.t&&tr.t.who;return w&&typeof w==="object"?R.filter(k=>w[k]===true):R.slice();
}
function kidName(k){try{return (typeof KID_NAME!=="undefined"&&KID_NAME[k])||(typeof cap==="function"?cap(k):k);}catch(e){return k;}}
function kidCol(k){try{return (typeof KID_COLOR!=="undefined"&&KID_COLOR[k])||"#2B7A78";}catch(e){return "#2B7A78";}}
function listsOf(k){   // the same count My Lists shows (kcListsHTML): done lists of today's slots
  try{
    const dn=_todayDay,slots=typeof activeSlots==="function"?activeSlots():[];
    const morn=typeof nlMorn==="function"?nlMorn:morningComplete;
    const n=slots.filter(s=>{try{return s==="morning"?morn(k,dn):rtSlotDone(k,s,dn);}catch(e){return false;}}).length;
    return {n,of:slots.length};
  }catch(e){return null;}
}
function eventsOn(iso){const E=cal().events||{};return Object.keys(E).map(id=>E[id]).filter(e=>e&&e.date===iso&&e.title).sort((a,b)=>String(a.time||"").localeCompare(String(b.time||"")));}

function jobOf(J,who,id,c){   // the household row behind a grown-up's list row (hhDerivePerson keys it by src.id, else its own id)
  if(c&&c.hd&&J[c.hd])return J[c.hd];
  for(const k of Object.keys(J)){const j=J[k];if(j&&j.who===who&&j.status!=="retired"&&((j.src&&j.src.id===id)||k===id))return j;}
  return null;
}
function myRows(who){   // ids of this grown-up's rows due today that travel
  if(typeof mdMine!=="function")return [];
  const P=mdMine(who),on=typeof hhTakeoverOn==="function"&&hhTakeoverOn(),J=on?hhJobs():{};
  if(!on)return [];
  return P.due(mdTodayName()).filter(id=>{const j=jobOf(J,who,id,P.list[id]);return !!j&&(j.trav===true||j.trav==="only");});
}
function myListHTML(o){
  if(o.prev||typeof mdMine!=="function")return "";
  const who=o.who==="dad"?"dad":"mom",P=mdMine(who),iso=_todayStr(),ids=myRows(who);
  let h='<div class="tf-card"><div class="tf-h">🧳 My list</div>';
  try{h+=ids.map(id=>_mcRow(id,P.list[id],iso,P.dad?P:undefined)).join("");}catch(e){}
  let T=[];try{T=tdRunning(P.todoData,iso);}catch(e){}
  T.forEach(r=>{const t=r.t,a=P.todoTog+"('"+r.id+"','"+r.iso+"')";
    h+='<div class="tf-todo'+(t.done?' done':'')+'"><span class="tf-tick" onclick="'+a+'">'+(t.done?'✓':'')+'</span><span onclick="'+a+'">'+esc(t.text)+'</span></div>';});
  if(!ids.length&&!T.length)h+='<div class="tf-soft">Nothing on your list today.</div>';
  return h+'<div class="tf-add"><input id="'+P.todoInp+'" placeholder="Add to your list…" onkeydown="if(event.key===\'Enter\')'+P.todoAdd+'()"><button onclick="'+P.todoAdd+'()">＋</button></div></div>';
}
function todayHTML(o,tr){
  const kind=tr&&tr.t.days&&KINDS[tr.t.days[o.iso]],E=eventsOn(o.iso);
  let h='<div class="tf-card"><div class="tf-h">'+(o.prev?"Tomorrow":"Today")+' on the trip</div>';
  if(kind)h+='<div class="tf-kind">'+esc(kind)+'</div>';
  if(E.length)h+=E.map(e=>'<div class="tf-ev">'+(e.time?'<b>'+esc(e.time)+'</b> ':'')+esc((e.emoji?e.emoji+" ":"")+e.title)+'</div>').join("");
  else if(!kind)h+='<div class="tf-soft">Nothing on the calendar '+(o.prev?"tomorrow":"today")+'.</div>';
  return h+'</div>';
}
function doorsHTML(o,tr){
  if(!tr)return '<div class="tf-soft tf-pad">No trip page for this break — the lists and the calendar are here.</div>';
  const w=o.who==="dad"?"'d'":"'m'";
  return '<div class="tf-doors">'+DOORS.map(x=>'<button class="tf-door'+(x[0]==="add"?" add":"")+'" onclick="tfGo('+q(tr.tid)+','+q(x[0])+','+w+')"><span>'+x[1]+'</span>'+esc(x[2])+'</button>').join("")
    +'</div><button class="tf-link" onclick="tfGo('+q(tr.tid)+',\'plan\','+w+')">'+esc((tr.t.emoji||"🧳")+" "+(tr.t.name||"The trip"))+' — the whole trip ›</button>';
}
function kidsHTML(o,tr){
  const K=kidsOf(tr);if(!K.length)return "";
  let h='<div class="tf-card"><div class="tf-h">The kids\' lists</div>';
  K.forEach(k=>{const c=kidCol(k),L=o.prev?null:listsOf(k);
    const st=o.prev?'<span class="tf-soft">tomorrow</span>':!L?'':(L.of&&L.n>=L.of)?'<span class="tf-done">✅ All done</span>':'<span class="tf-not">'+L.n+' of '+L.of+' lists done</span>';
    h+='<div class="tf-kid" style="border-left-color:'+esc(c)+'"><b style="color:'+esc(c)+'">'+esc(kidName(k))+'</b>'+st+'</div>';});
  return h+'</div>';
}
function render(el,o){
  if(!el||!o||!o.d)return;const open=!onScreen();readList();style();
  const tr=tripOf(o.d.id),mom=o.who!=="dad";
  let h='<div id="tf-home" class="tf-page">';
  if(o.prev)h+='<div class="tf-prev">👀 This is how the app will open tomorrow<button onclick="mpGoto(\'plan\')">← Back</button></div>';
  else if(mom)h+='<button class="tf-reg" onclick="tfRegular()">🏠 Regular app</button>';
  h+='<div class="tf-day">🧳 Day '+(+o.d.n||1)+' of '+(+o.d.of||1)+' — '+esc(o.d.name||"Trip")+'</div>';
  if(tr&&tr.t.place)h+='<div class="tf-place">📍 '+esc(tr.t.place)+'</div>';
  h+=spendHTML(o,tr,open);
  if(mom&&!o.prev){try{if(typeof hrMomCardHTML==="function")h+='<div class="tf-pad">'+hrMomCardHTML(null,"md")+'</div>';}catch(e){}}   // 🙋 NEEDMOM: kept on her first screen
  h+=todayHTML(o,tr);
  if(!o.prev&&typeof sitterCard==="function")h+=sitterCard();   // 🐾 SITTERSCREEN: the animals at home, as the sitter ticks them
  h+=myListHTML(o);
  const js=jobsSpot(o,tr);h+=js;
  if(typeof areaOn!=="function"||areaOn("trips"))h+=doorsHTML(o,tr);
  h+=kidsHTML(o,tr);
  h+='<button class="tf-link" onclick="'+(mom?"mpSchSet('month')":"mpGoto('dadcal')")+'">🗓 The family calendar ›</button>';
  el.innerHTML=h+'</div>';
  if(js)jobsMount(o,tr,open);
}
function chipHTML(dad,B){   // 🧳 ＋ $ for <trip>: the soonest near break with an open trip tied to it
  const open=!document.getElementById("tf-cm");readList(open,true);style();
  let h='<span id="tf-cm" hidden></span>';const L=tfList||{},away=typeof tfAway==="function"?tfAway():null;
  const bs=(Array.isArray(B)?B:[]).slice().sort((a,b)=>a.s-b.s);let got=null;
  bs.some(b=>{if(away&&away.id===b.id)return false;return Object.keys(L).some(id=>{const t=L[id];if(t&&typeof t==="object"&&t.vac===b.id&&!t.closed){got={tid:id,t};return true;}return false;});});
  if(!got)return h;
  return h+'<button class="tf-chip" onclick="tfGo('+q(got.tid)+',\'add\','+(dad?"'d'":"'m'")+')">🧳 ＋ $ for '+esc(got.t.name||"the trip")+'</button>';
}
function tfGo(tid,k,w){   // a door: the trip page on that trip and tab (＋ $ opens Money's add sheet)
  const add=k==="add",tb=add?"money":k;
  try{if(typeof HA_LS!=="undefined"){HA_LS.setItem("ha_tp_tid",tid);HA_LS.setItem("ha_tp_tab",tb);}}catch(e){}
  if(typeof mpGoto==="function")mpGoto(w==="d"?"dadtrips":"trips");
  try{if(typeof window.tpOpen==="function"){window.tpOpen(tid);window.tpTabSet(tb);}}catch(e){}
  if(add)[80,600,1600,3200].forEach(ms=>setTimeout(()=>{try{if(!document.getElementById("tpm-amt")&&typeof window.tpmAdd==="function")window.tpmAdd();}catch(e){}},ms));
}
function style(){
  try{if(document.getElementById("tf-style"))return;const s=document.createElement("style");s.id="tf-style";s.textContent=CSS;document.head.appendChild(s);}catch(e){}
}
const CSS=`
.tf-page{font-family:'DM Sans',sans-serif;max-width:640px;margin:0 auto;padding:12px 12px 28px;display:flex;flex-direction:column;gap:10px}
.tf-reg{align-self:flex-end;border:1.5px solid #64748b;background:#fff;color:#334155;border-radius:20px;padding:6px 14px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer}
.tf-prev{display:flex;align-items:center;gap:8px;justify-content:space-between;background:#fef3c7;border:1.5px solid #f59e0b;border-radius:12px;padding:8px 12px;font-size:13px;font-weight:800;color:#92400e}
.tf-prev button{border:1.5px solid #92400e;background:#fff;color:#92400e;border-radius:20px;padding:5px 12px;font:inherit;font-size:12px;font-weight:800;cursor:pointer}
.tf-day{background:linear-gradient(135deg,#2B7A78,#3AAFA9);color:#fff;border-radius:14px;padding:16px 14px;font-family:'Fraunces',serif;font-size:21px;font-weight:700;text-align:center}
.tf-place{text-align:center;font-size:13px;font-weight:700;color:#475569;margin-top:-4px}
.tf-card{background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(43,122,120,0.13);padding:11px 14px 12px}
.tf-h{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#64748b;margin-bottom:6px}
.tf-kind{font-size:16px;font-weight:800;color:#1f5e5c;margin-bottom:4px}
.tf-ev{font-size:14px;padding:3px 0;color:#1f2937}
.tf-soft{font-size:12.5px;color:#94a3b8;font-weight:600}.tf-pad{padding:0 2px}
.tf-doors{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.tf-door{display:flex;flex-direction:column;align-items:center;gap:2px;border:2px solid #2B7A78;background:#fff;color:#2B7A78;border-radius:14px;padding:10px 4px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}
.tf-door span{font-size:22px;line-height:1.1}.tf-door.add{background:#2B7A78;color:#fff}
.tf-link{border:none;background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(43,122,120,0.13);padding:11px 14px;font:inherit;font-size:14px;font-weight:800;color:#1f2937;cursor:pointer;text-align:left}
.tf-kid{display:flex;justify-content:space-between;align-items:center;gap:8px;border-left:4px solid #2B7A78;padding:6px 10px;margin:4px 0;font-size:14px}
.tf-todo{display:flex;align-items:center;gap:9px;padding:7px 9px;background:#f8f7f4;border:1.5px solid #e8e4de;border-radius:9px;margin-bottom:5px;font-size:12.5px;font-weight:600;cursor:pointer}
.tf-todo.done{background:#f0fdf4;border-color:#86efac;color:#6b6560;text-decoration:line-through}
.tf-tick{width:19px;height:19px;border-radius:50%;border:2px solid #2B7A78;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:11px;color:#fff}.tf-todo.done .tf-tick{background:#16a34a;border-color:#16a34a}
.tf-add{display:flex;gap:5px;margin-top:6px}.tf-add input{flex:1;min-width:0;padding:8px 10px;border:1.5px solid #cbd5e1;border-radius:9px;font:inherit;font-size:12.5px}
.tf-add button{padding:8px 12px;border-radius:9px;border:none;background:#3A7D44;color:#fff;font-weight:700;cursor:pointer}
.tf-spend{border:1.5px dashed #b45309;background:#fffbeb;color:#92400e;border-radius:12px;padding:9px 12px;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer;text-align:left}
.tf-chip{display:block;width:calc(100% - 24px);margin:10px 12px 0;border:1.5px solid #2B7A78;background:#fff;color:#2B7A78;border-radius:20px;padding:7px 12px;font:inherit;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:800;cursor:pointer;text-align:left}
.tf-jobs:empty{display:none}
.tf-done{font-size:13px;font-weight:800;color:#15803d}.tf-not{font-size:13px;font-weight:800;color:#b45309}
@media (max-width:380px){.tf-doors{grid-template-columns:repeat(2,1fr)}}
`;
window.renderTripFace=render;
window.tfGo=tfGo;
window.tfChipHTML=chipHTML;
window._tfTest={jobs:()=>tfJobs,jobsCtx,spend:()=>tfSpend,myRows,tripOf,kidsOf,listsOf,eventsOn,setList:L=>{tfList=L;tfAt=Date.now();},list:()=>tfList};
})();

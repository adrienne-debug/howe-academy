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
// WRITES: nothing to the database. A door sets trips.js's own two device-only keys (ha_tp_tid, ha_tp_tab — what trips.js itself
//   remembers on a tap) so the trip page opens on that trip and tab.
(function(){
"use strict";
const KINDS={drive:"🚗 Drive day",big:"🎢 Big day",easy:"🏊 Easy day",home:"🏠 Home"};
const DOORS=[["money","💰","Money"],["add","＋","Add $"],["pack","🎒","Packing"],["drive","🚗","Drive"],["card","📇","Card"],["jobs","🧹","Jobs"]];
let tfList=null, tfAt=0, tfBusy=false;

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function q(s){return "'"+String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'";}
function g(n){try{return typeof window[n]!=="undefined"?window[n]:undefined;}catch(e){return undefined;}}
function cal(){try{return (typeof calendarData!=="undefined"&&calendarData)||{};}catch(e){return {};}}
function onScreen(){try{return !!document.getElementById("tf-home");}catch(e){return false;}}
function hasDb(){return typeof db!=="undefined"&&!!db;}

function readList(){   // trips/list, once — never a listener
  if(tfBusy||!hasDb()||(tfList&&Date.now()-tfAt<6e4))return;tfBusy=true;tfAt=Date.now();
  try{db.ref("trips/list").once("value").then(s=>{tfBusy=false;const was=JSON.stringify(tfList);tfList=(s&&s.val())||{};
    if(JSON.stringify(tfList)!==was&&onScreen()&&typeof renderAllSoon==="function")renderAllSoon();},()=>{tfBusy=false;});}
  catch(e){tfBusy=false;}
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
  if(!el||!o||!o.d)return;readList();style();
  const tr=tripOf(o.d.id),mom=o.who!=="dad";
  let h='<div id="tf-home" class="tf-page">';
  if(o.prev)h+='<div class="tf-prev">👀 This is how the app will open tomorrow<button onclick="mpGoto(\'plan\')">← Back</button></div>';
  else if(mom)h+='<button class="tf-reg" onclick="tfRegular()">🏠 Regular app</button>';
  h+='<div class="tf-day">🧳 Day '+(+o.d.n||1)+' of '+(+o.d.of||1)+' — '+esc(o.d.name||"Trip")+'</div>';
  if(tr&&tr.t.place)h+='<div class="tf-place">📍 '+esc(tr.t.place)+'</div>';
  if(mom&&!o.prev){try{if(typeof hrMomCardHTML==="function")h+='<div class="tf-pad">'+hrMomCardHTML(null,"md")+'</div>';}catch(e){}}   // 🙋 NEEDMOM: kept on her first screen
  h+=todayHTML(o,tr);
  h+=myListHTML(o);
  if(typeof areaOn!=="function"||areaOn("trips"))h+=doorsHTML(o,tr);
  h+=kidsHTML(o,tr);
  h+='<button class="tf-link" onclick="'+(mom?"mpSchSet('month')":"mpGoto('dadcal')")+'">🗓 The family calendar ›</button>';
  el.innerHTML=h+'</div>';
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
.tf-done{font-size:13px;font-weight:800;color:#15803d}.tf-not{font-size:13px;font-weight:800;color:#b45309}
@media (max-width:380px){.tf-doors{grid-template-columns:repeat(2,1fr)}}
`;
window.renderTripFace=render;
window.tfGo=tfGo;
window._tfTest={myRows,tripOf,kidsOf,listsOf,eventsOn,setList:L=>{tfList=L;tfAt=Date.now();},list:()=>tfList};
})();

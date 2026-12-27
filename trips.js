// 🧳 Mom's Day ▸ 🗓 Schedule ▸ 🧳 Trips — a trip planner that is reused for every trip (and Dad's Day ▸ 🧳 Trips on his own link).
// TRIPS slice 1, the shell (her ask 2026-11-30: "a trip planner … what the kids would need to pack, what I would need to pack …
// a needs-to-get-done-before-we-go cleaning list … like the holiday plan where you come up with ideas and then pick the days …
// reused for other vacations … super smart and super well thought out"). Design: DESIGN_trip_planner_2026-11-30.md §3.1–3.3,
// §3.5 (Dates not to miss), §3.10 (the card, v1), §3.14 (data), §4 (how the pieces fit).
//
// This file is the page: the list of trips, ＋ New trip, a trip's header (dates + countdown), 📌 Dates not to miss, and the tabs
// 🗓 Plan · 🎒 Packing · 🧹 Before we go · 🚗 Drive · 💰 Money · 📇 Card · 📓 Book. Packing, Before we go, Drive, Money and Book are their
// own lazy files (trippack.js, tripjobs.js, tripdrive.js, tripmoney.js, tripbook.js), loaded the first time their tab is opened and handed `ctx`
// (below). A part whose file isn't there yet (or fails to load) shows "Coming soon" — parts can arrive in any order.
//
// Data (loaded ONLY here, only once Mom — or Dad on his own link — opens the page; never at app start, never on a kid's device):
//   trips/list/<tid>          {name, emoji, place?, vac?:<break id>, sid?:<season id>, who:{<id>:true}, wash?:true, by:"car"|"air",
//                              does?:{<thing>:true}, low?:<°F>, kids?:true, closed?:true, from?, days?:{<iso>:"drive"|"big"|"easy"|"home"}}
//   trips/dates/<tid>/<id>    {t, on:"YYYY-MM-DD", done?:true}      📌 Dates not to miss — none are baked into the code
//   trips/dates/<tid>/<id>    {t} with no `on` = a date copied from an old trip, waiting for this trip's day (shown first, "pick its day")
//   trips/card/<tid>          📇 the trip card (Mom and Dad only — this whole page is; never in a part's ctx, never on a kid's device):
//                              {stay?, book?, phones?, notes?,
//                               meet?, meetOn?:ISO        "If we get split up": today's meeting spot + the day it was set (she changes it each morning)
//                               words?                    what the kids are told ("find someone with a name tag") — typed by her, nothing baked in
//                               ph?:{<kid>:ISO}           ☎️ "my phone number is on them today" — ticked = today's date (so it un-ticks by itself tomorrow)
//                               kids?:{<kid>:{in?, top?}} height in inches, and a short "top three" (free text — no ride names or heights in the code)
//                               med?:{<who>:text}}        medical notes per person (allergies, medicines, the doctor) — never copied to a new trip
//   trips/book/<tid>, trips/wrap/<tid>                     📓 the trip book + 🧭 wrap-up (tripbook.js, slice 13). This page reads only
//                                                          trips/wrap/<tid>/last, ONCE, for a copied trip's "From last time".
// TRIPBOOK_SHELL (slice 13, design §3.2 "copied from an old one", §3.9, §3.10, §3.11): the 📓 Book tab, the bigger card, Copy a trip,
// and Delete taking the trip's every part with it. Copy and Delete each have their OWN write door with its own path list (TP_COPY_OK,
// TP_GONE_OK) used only by that one action — the everyday put() still writes only trips/list|dates|card|book|wrap.
//   📋 Copy for a new trip: reads the old trip's trips/pack, trips/jobs, trips/drive, trips/money, trips/wrap ONCE each, then (on her
//      yes) ONE update: trips/list/<new> (same people and facts, from:<old>, no break, not closed) · trips/pack/<new>/<who>/<id>
//      (st back to "have", no back, no gr) · trips/jobs/<new>/<id> (no done, no bid, no list copies) · trips/drive/<new>/there|home
//      (stops and the leg's facts, no date) · trips/money/<new>/cats/<cid> (the kinds and plan, no spending) · trips/dates/<new>/<id>
//      ({t} only — no date, no tick) · trips/wrap/<new>/last (the old wrap-up, shown as "From last time"). NEVER copied: trips/spend,
//      trips/env, trips/wants, trips/book, trips/card (medical notes or anything else), trips/car, trips/here, tripSecret.
//   🗑 Delete: ONE update nulling trips/<node>/<tid> for every node in TP_GONE and tripSecret/<tid>, after a plain "can't be undone"
//      ask — asked twice when the trip has spending or trip-book lines (each read once to count them).
// READ, never written: calendarData.vacations[vac] (start, end, home?) — THE TRIP'S DATES COME FROM ITS BREAK. The calendar stays the
// one truth: move the break and the trip moves. This file never writes calendar/ (saving a break re-lays school — that stays her tap
// in Month view ▸ + Add Vacation). calendarData.events — titles under each day of the 🗓 Plan strip. seasons/list — read ONCE when
// the Plan tab is opened, to tie a 🧳 Trip season (its ideas list) to the trip; nothing under seasons/ is ever written here.
// Every write goes through put(up): ONE multi-path db.ref().update, refused unless EVERY path is under trips/list, trips/dates,
// trips/card, trips/book or trips/wrap (and below a trip id — never a whole node), and sent only when db && !_dryRun() (?dryrun=1
// writes nothing). who = a roster kid id, "mom" or "dad".
//
// ctx handed to every part (design §4): {tid, trip, days:{start, end, home, n}, people:[{id, name, kind:"mom"|"dad"|"kid",
// band?:"little"|"early"|"middle"|"upper"}], role:"mom"|"dad", me, redraw()}. trip is a copy (a part never changes ours).
// people = the trip's `who`, kids in roster order then Mom, Dad (adults named by haAdult — a household's own names). A kid's band
// comes from the Family grade (Settings, or the Notebook override — nbLevelGrade): Pre-K/K → little · 1st–2nd → early ·
// 3rd–5th → middle · 6th and up → upper; with no grade set, a kid who isn't school-age is "little", any other "middle".
// home = the break's `home` day when it has one (a later slice), else its last day. n = the days of the trip, first and last counted.
(function(){
"use strict";
let tpData={list:{},dates:{},card:{}}, tpOn=false, tpLoaded=false, tpRoot=null, tpAh="", tpRole="mom";
let tpTid=null, tpTab="plan", tpForm=null, tpDel=null, tpDayPick=null, tpTieOpen=false;
let tpDateT="", tpDateOn="", tpPaste=null, tpPasteMsg="", tpCard=null, tpCardMsg="";
let tpSeasons=null, tpSnAsked=false;
let tpCopy=null, tpDelInfo=null, tpDelStep=0;   // 📋 the copy being asked about · 🗑 what the trip being deleted holds {spend, book}, and which ask we're on
const tpLast={}, tpPackRows={};   // tid → the "From last time" notes (read once) · tid → {<who>:[{id,t,emoji}]} for the Book tab's wrap-up (read once)
const tpPart={};   // file → "loading" | "ok" | "fail"
const TP_OK=/^trips\/(list|dates|card|book|wrap)\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*$/;   // the only paths put() will send
const TP_TABS=[["plan","🗓","Plan"],["pack","🎒","Packing"],["jobs","🧹","Before we go"],["drive","🚗","Drive"],["money","💰","Money"],["card","📇","Card"],["book","📓","Book"]];
const TP_PARTS={pack:{file:"trippack.js",fn:"renderTripPack",leave:"tripPackLeave"},jobs:{file:"tripjobs.js",fn:"renderTripJobs",leave:"tripJobsLeave"},drive:{file:"tripdrive.js",fn:"renderTripDrive",leave:"tripDriveLeave"},money:{file:"tripmoney.js",fn:"renderTripMoney",leave:"tpmStop"},book:{file:"tripbook.js",fn:"renderTripBook",leave:"tripBookLeave"}};
// 🗑 every node a trip owns — Delete nulls each at trips/<node>/<tid>, plus tripSecret/<tid>, in ONE update (TP_GONE_OK, nothing else)
const TP_GONE=["list","dates","card","book","wrap","pack","jobs","drive","money","spend","env","wants","car","here"];
const TP_GONE_OK=new RegExp("^(trips/("+TP_GONE.join("|")+")|tripSecret)/[A-Za-z0-9_-]+$");
// 📋 the only paths "Copy for a new trip" may write (whole records, each at its own depth) — used by that one action alone
const TP_COPY_OK=/^trips\/(list\/[A-Za-z0-9_-]+|pack\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+|jobs\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+|drive\/[A-Za-z0-9_-]+\/(there|home)|money\/[A-Za-z0-9_-]+\/cats\/[A-Za-z0-9_-]+|dates\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+|wrap\/[A-Za-z0-9_-]+\/last)$/;
const TP_COPY_READ=["pack","jobs","drive","money","wrap"];   // read ONCE each from the old trip when she taps 📋   // leave = the part's own "drop your listener" call, made when its tab or trip is left (named in each part's hand-over note; one that isn't there is skipped)
const TP_KINDS=[["drive","🚗","Drive day"],["big","🎢","Big day"],["easy","🏊","Easy day"],["home","🏠","Home"]];
const TP_DOES=[["parks","🎢","Parks"],["pool","🏊","Pool"],["beach","🏖","Beach"],["dinner","🍽","A nice dinner"],["hike","🥾","Hiking"],["snow","❄️","Snow"],["ride","🚗","Long car ride"]];
const TP_CARD=[["stay","🏨","Where we're staying","Name, address, check-in time"],["book","🎟","Booking numbers","Room, tickets, dinners, times"],
  ["phones","📞","Phone numbers","Where we stay, Mom, Dad, the doctor, urgent care"],["notes","📝","Notes",""]];
const TP_CARD_MAX=2000, TP_CARD_IN=[20,90];   // a height is a whole number of inches, 20–90
const TP_FIELDS=["name","emoji","place","vac","who","by","wash","does","low","kids","closed"];   // what ✏️ Edit may change (days and sid have their own buttons)
const DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONL=["january","february","march","april","may","june","july","august","september","october","november","december"];

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function today(){return (typeof _todayStr==="function")?_todayStr():new Date().toISOString().slice(0,10);}
function dry(){return typeof _dryRun==="function"&&_dryRun();}
function live(){return typeof db!=="undefined"&&!!db&&!dry();}
function toast(m){try{if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}
function rid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function slug(t){return String(t||"").toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40)||"trip";}
function isIso(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||""));}
function dOf(iso){const p=String(iso).split("-");return new Date(Date.UTC(+p[0],+p[1]-1,+p[2],12));}
function addDays(iso,n){const d=dOf(iso);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function daysTo(a,b){return Math.round((dOf(b)-dOf(a))/864e5);}
function fmtDay(iso){if(!isIso(iso))return "";const d=dOf(iso);return DOW[d.getUTCDay()]+" "+MON[d.getUTCMonth()]+" "+d.getUTCDate();}
function fmtShort(iso){if(!isIso(iso))return "";const d=dOf(iso);return MON[d.getUTCMonth()]+" "+d.getUTCDate();}
function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}
function attr(s){return esc(s).replace(/\\/g,"\\\\");}
function q(s){return "'"+String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'";}   // a value inside an onclick="…('…')"
function momOk(){try{return typeof momHere==="function"&&!!momHere();}catch(e){return false;}}
function dadOk(){try{return typeof _kioskD==="function"&&!!_kioskD();}catch(e){return false;}}
function isMom(){return tpRole==="mom";}

// ── the one write door ──
function setIn(o,keys,v){let c=o;for(let i=0;i<keys.length-1;i++){if(!c[keys[i]]||typeof c[keys[i]]!=="object")c[keys[i]]={};c=c[keys[i]];}const k=keys[keys.length-1];if(v===null||v===undefined)delete c[k];else c[k]=clone(v);}
function put(up){
  const P=Object.keys(up||{});if(!P.length)return false;
  if(P.some(p=>!TP_OK.test(p))){try{console.warn("trips: refused a write outside its own nodes",P);}catch(e){}return false;}
  P.forEach(p=>{const a=p.split("/");if(!tpData[a[1]])tpData[a[1]]={};setIn(tpData[a[1]],a.slice(2),up[p]);});   // this device sees it now; the listener confirms
  if(live())db.ref().update(up);
  return true;
}

// ── what the page reads ──
function roster(){try{return (typeof ROSTER_DEF!=="undefined"&&Array.isArray(ROSTER_DEF))?ROSTER_DEF:[];}catch(e){return [];}}
function cal(){try{return (typeof calendarData!=="undefined"&&calendarData)?calendarData:{};}catch(e){return {};}}
function vacs(){const V=cal().vacations||{};return Object.keys(V).filter(id=>V[id]&&isIso(V[id].start)).map(id=>({id,name:V[id].name||"Break",start:V[id].start,end:isIso(V[id].end)?V[id].end:V[id].start,home:V[id].home}))
  .sort((a,b)=>a.start<b.start?-1:a.start>b.start?1:0);}
function vacOf(id){return id?vacs().find(v=>v.id===id)||null:null;}
function trip(tid){const t=(tpData.list||{})[tid];return t&&typeof t==="object"?t:null;}
function trips(){const L=tpData.list||{};return Object.keys(L).filter(id=>L[id]&&typeof L[id]==="object").map(id=>Object.assign({id},L[id]))
  .sort((a,b)=>{if(!!a.closed!==!!b.closed)return a.closed?1:-1;const sa=(daysOf(a).start||"9999"),sb=(daysOf(b).start||"9999");return sa<sb?-1:sa>sb?1:String(a.name).localeCompare(String(b.name));});}
function daysOf(t){   // {start, end, home, n} — from the break, never stored on the trip
  const v=vacOf(t&&t.vac);if(!v)return {start:null,end:null,home:null,n:0};
  return {start:v.start,end:v.end,home:isIso(v.home)?v.home:v.end,n:daysTo(v.start,v.end)+1};
}
function dayList(d){const L=[];if(!d||!d.start)return L;for(let i=0;i<d.n&&i<60;i++)L.push(addDays(d.start,i));return L;}
function countdown(d,t){   // {k:"none"|"before"|"during"|"after", text}
  t=t||today();
  if(!d||!d.start)return {k:"none",text:""};
  if(t<d.start){const n=daysTo(t,d.start);return {k:"before",n,text:n===1?"1 sleep to go":n+" sleeps to go"};}
  if(t<=d.end){const n=daysTo(d.start,t)+1;return {k:"during",n,text:"Day "+n+" of "+d.n};}
  return {k:"after",text:t<=d.home?"Heading home":"Home again"};
}
function gradeKey(k){   // "PreK" | "K" | "1"…"12" | ""
  try{if(typeof nbLevelGrade==="function"){const lv=nbLevelGrade(k.id);if(lv&&lv.key)return String(lv.key);}}catch(e){}
  const g=String(k.grade==null?"":k.grade).trim();if(!g)return "";
  if(/^pre-?\s*k/i.test(g))return "PreK";if(/^k$|^kinder/i.test(g))return "K";
  const m=g.match(/^(\d{1,2})(?!\d)/);return m&&+m[1]>=1&&+m[1]<=12?String(+m[1]):"";
}
function bandOf(k){
  const g=gradeKey(k);
  if(g==="PreK"||g==="K")return "little";
  if(g){const n=+g;return n<=2?"early":n<=5?"middle":"upper";}
  return k.schoolAge===false?"little":"middle";
}
function adultName(id){const fb=id==="mom"?"Mom":"Dad";try{return typeof haAdult==="function"?(haAdult(id,fb)||fb):fb;}catch(e){return fb;}}
function everyone(){return roster().map(k=>({id:k.id,name:k.name,kind:"kid",band:bandOf(k)})).concat([{id:"mom",name:adultName("mom"),kind:"mom"},{id:"dad",name:adultName("dad"),kind:"dad"}]);}
function peopleOf(t){const w=(t&&t.who)||{};return everyone().filter(p=>w[p.id]===true);}
function ctxFor(tid){
  const t=trip(tid);if(!t)return null;
  return {tid,trip:clone(t),days:daysOf(t),people:peopleOf(t),role:tpRole,me:tpRole,redraw:()=>{if(onPage())draw();}};
}
function datesOf(tid){const D=(tpData.dates||{})[tid]||{};return Object.keys(D).filter(id=>D[id]&&isIso(D[id].on)).map(id=>Object.assign({id},D[id]))
  .sort((a,b)=>a.on<b.on?-1:a.on>b.on?1:String(a.t).localeCompare(String(b.t)));}
function undatedOf(tid){const D=(tpData.dates||{})[tid]||{};return Object.keys(D).filter(id=>D[id]&&typeof D[id]==="object"&&!isIso(D[id].on)&&D[id].t).map(id=>Object.assign({id},D[id]))
  .sort((a,b)=>String(a.t).localeCompare(String(b.t)));}   // copied from an old trip: waiting for this trip's day
function eventsOn(iso){const E=cal().events||{};return Object.keys(E).map(id=>E[id]).filter(e=>e&&e.date===iso&&e.title).sort((a,b)=>String(a.time||"").localeCompare(String(b.time||"")));}
function bigRuns(t){   // runs of three or more 🎢 big days in a row → [[first, last], …]
  const D=dayList(daysOf(t)),k=(t&&t.days)||{},out=[];let s=null,n=0;
  D.concat([null]).forEach((iso,i)=>{if(iso&&k[iso]==="big"){if(!n)s=iso;n++;}else{if(n>=3)out.push([s,D[i-1]]);n=0;}});
  return out;
}
function tripSeasons(){const S=tpSeasons||{};return Object.keys(S).filter(id=>S[id]&&S[id].kind==="trip").map(id=>Object.assign({id},S[id])).sort((a,b)=>String(a.name).localeCompare(String(b.name)));}

// ── paste several: "Jan 5 — Order the tickets", one per line ──
function nearYear(m,d,ref){   // the year that puts month m / day d closest to ref (the trip's first day, else today)
  const y=+String(ref).slice(0,4);let best=null;
  [y-1,y,y+1].forEach(Y=>{const iso=Y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0");if(!isIso(iso)||dOf(iso).getUTCDate()!==d)return;
    if(!best||Math.abs(daysTo(ref,iso))<Math.abs(daysTo(ref,best)))best=iso;});
  return best;
}
function readDate(s,ref){
  s=String(s||"").trim().replace(/[.,]+$/,"");let m;
  if(isIso(s))return dOf(s).toISOString().slice(0,10)===s?s:null;
  if((m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?$/.exec(s))){const mo=+m[1],d=+m[2];if(mo<1||mo>12||d<1||d>31)return null;
    if(m[3]){const y=m[3].length===2?2000+(+m[3]):+m[3];const iso=y+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0");return isIso(iso)&&dOf(iso).getUTCDate()===d?iso:null;}
    return nearYear(mo,d,ref);}
  if((m=/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?$/.exec(s))){
    const w=m[1].toLowerCase(),mo=MONL.findIndex(x=>x===w||(w.length>=3&&x.slice(0,3)===w.slice(0,3)&&x.indexOf(w)===0))+1,d=+m[2];
    if(!mo||d<1||d>31)return null;
    if(m[3]){const iso=m[3]+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0");return isIso(iso)&&dOf(iso).getUTCDate()===d?iso:null;}
    return nearYear(mo,d,ref);}
  return null;
}
function readLine(line,ref){   // → {on, t} | null
  const s=String(line||"").trim();if(!s)return null;
  const m=/^(.+?)\s*(?:\s[-–—]\s|[–—]|:\s)\s*(.+)$/.exec(s);if(!m)return null;
  let on=readDate(m[1],ref),t=m[2];
  if(!on){on=readDate(m[2],ref);t=m[1];}
  t=String(t||"").trim();
  return on&&t?{on,t:t.slice(0,120)}:null;
}
function readPaste(text,ref){const ok=[],bad=[];String(text||"").split(/\r?\n/).forEach(l=>{if(!l.trim())return;const r=readLine(l,ref);if(r)ok.push(r);else bad.push(l.trim());});return {ok,bad};}

// ── loading: only when the page is opened by Mom, or Dad on his own link ──
function onPage(){try{return typeof tab!=="undefined"&&tab==="moms-plan"&&typeof mpSubView!=="undefined"&&(mpSubView==="trips"||mpSubView==="dadtrips");}catch(e){return false;}}
function busy(){try{const a=document.activeElement;return !!(a&&tpRoot&&tpRoot.contains&&tpRoot.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));}catch(e){return false;}}   // never redraw under her typing
function tpListen(){
  if(tpOn)return;tpOn=true;
  if(typeof db==="undefined"||!db){tpLoaded=true;return;}
  let got=0;const seen={};
  ["list","dates","card"].forEach(k=>db.ref("trips/"+k).on("value",s=>{tpData[k]=s.val()||{};if(!seen[k]){seen[k]=true;if(++got>=3)tpLoaded=true;}if(onPage()&&!busy())draw();}));
}
function seasonsGet(){   // the Plan tab's 💡 ideas link: seasons/list, read once (never written)
  if(tpSnAsked)return;tpSnAsked=true;
  if(typeof db==="undefined"||!db){tpSeasons={};return;}
  try{db.ref("seasons/list").once("value",s=>{tpSeasons=s.val()||{};if(onPage()&&!busy())draw();});}catch(e){tpSeasons={};}
}
function remember(){try{if(typeof HA_LS!=="undefined"){HA_LS.setItem("ha_tp_tid",tpTid||"");HA_LS.setItem("ha_tp_tab",tpTab);}}catch(e){}}

// ── drawing ──
function draw(){
  if(!tpRoot)return;
  if(tpTid&&!trip(tpTid)&&tpLoaded){tpTid=null;tpForm=tpForm&&tpForm.id?null:tpForm;}
  const t=tpTid&&trip(tpTid);
  tpRoot.innerHTML=tpAh+'<div class="tp-wrap">'+(t?tripHTML(tpTid):listHTML())+'</div>';
  if(t&&TP_PARTS[tpTab])partMount();
}
function listHTML(){
  let h='<div class="tp-title">🧳 Trips</div><div class="tp-sub">Each trip takes its dates from a break on your calendar. Packing, the before-we-go list, the drive and the money live inside the trip.</div>';
  if(!tpLoaded&&!Object.keys(tpData.list||{}).length)return h+'<div class="tp-empty">Opening your trips…</div>';
  if(tpForm&&!tpForm.id)h+=formHTML();
  if(tpCopy)h+=copyHTML();
  const L=trips();
  if(!L.length&&!tpForm)h+='<div class="tp-empty">No trips yet.'+(isMom()?' Tap ＋ New trip to start one.':'')+'</div>';
  L.forEach(t=>{const d=daysOf(t),c=countdown(d);
    h+='<div class="tp-cardrow"><button class="tp-card'+(t.closed?' done':'')+'" onclick="tpOpen('+q(t.id)+')"><span class="tp-em">'+esc(t.emoji||"🧳")+'</span><span class="tp-cm"><b>'+esc(t.name||"Trip")+'</b>'
      +'<span>'+(t.place?esc(t.place)+' · ':'')+(d.start?esc(fmtDay(d.start))+' – '+esc(fmtDay(d.end)):'No dates yet')+'</span></span>'
      +(t.closed?'<span class="tp-pill gray">Done</span>':c.text?'<span class="tp-pill'+(c.k==="during"?' on':'')+'">'+esc(c.text)+'</span>':'')+'<span class="tp-go">›</span></button>'
      +(isMom()&&!tpForm&&!tpCopy?'<button class="tp-copy" onclick="tpCopyAsk('+q(t.id)+')" aria-label="Copy for a new trip">📋<span>Copy</span></button>':'')+'</div>';});
  if(isMom()&&!tpForm&&!tpCopy)h+='<button class="tp-btn main" onclick="tpNew()">＋ New trip</button>';
  return h;
}
function chip(on,click,label,cls){return '<button class="tp-chip'+(on?' on':'')+(cls?' '+cls:'')+'" onclick="'+click+'">'+label+'</button>';}
function formHTML(){
  const f=tpForm.f,V=vacs(),isNew=!tpForm.id;
  let h='<div class="tp-form"><div class="tp-h3">'+(isNew?'＋ New trip':'✏️ Edit trip')+'</div>';
  h+='<div class="tp-row"><input id="tp-f-emoji" class="tp-in em" maxlength="4" value="'+attr(f.emoji)+'" oninput="tpF(\'emoji\',this.value)" aria-label="Emoji">'
    +'<input id="tp-f-name" class="tp-in" placeholder="Name — a week at the beach" value="'+attr(f.name)+'" oninput="tpF(\'name\',this.value)"></div>';
  h+='<input id="tp-f-place" class="tp-in" placeholder="Where — a town, a park, Grandma\'s" value="'+attr(f.place)+'" oninput="tpF(\'place\',this.value)">';
  h+='<div class="tp-lbl">Its dates come from a break on your calendar</div>';
  if(V.length){h+='<select id="tp-f-vac" class="tp-in" onchange="tpF(\'vac\',this.value)"><option value="">— pick a break —</option>'
      +V.map(v=>'<option value="'+attr(v.id)+'"'+(f.vac===v.id?' selected':'')+'>'+esc(v.name)+' · '+esc(fmtShort(v.start))+' – '+esc(fmtShort(v.end))+'</option>').join("")+'</select>';}
  if(!V.length||!f.vac)h+='<div class="tp-note">'+(V.length?'No break picked yet — the trip has no dates until you pick one. ':'There are no breaks on your calendar yet. ')+'Add one in 🗓 Schedule ▸ Month ▸ + Add Vacation, then pick it here.</div>';
  h+='<div class="tp-lbl">Who is going</div><div class="tp-chips">'+everyone().map(p=>chip(!!(f.who||{})[p.id],"tpWho("+q(p.id)+")",esc(p.name))).join("")+'</div>';
  h+='<div class="tp-lbl">Getting there</div><div class="tp-chips">'+chip(f.by!=="air","tpF('by','car')","🚗 Car")+chip(f.by==="air","tpF('by','air')","✈️ Plane")+'</div>';
  h+='<div class="tp-lbl">What we\'ll do</div><div class="tp-chips">'+TP_DOES.map(d=>chip(!!(f.does||{})[d[0]],"tpDoes("+q(d[0])+")",d[1]+' '+esc(d[2]))).join("")+'</div>';
  h+='<div class="tp-lbl">Where we stay</div><div class="tp-chips">'+chip(!!f.wash,"tpF('wash',"+(f.wash?'false':'true')+")","🧺 There's a washer")+'</div>';
  h+='<div class="tp-row"><span class="tp-lbl in">Coldest it will be (°F)</span><input id="tp-f-low" class="tp-in sm" inputmode="numeric" placeholder="—" value="'+attr(f.low==null?"":f.low)+'" oninput="tpF(\'low\',this.value)"></div>';
  h+='<div class="tp-chips">'+chip(!!f.kids,"tpF('kids',"+(f.kids?'false':'true')+")","🧒 Kids can see it")+(isNew?'':chip(!!f.closed,"tpF('closed',"+(f.closed?'false':'true')+")","📜 This trip is over"))+'</div>';
  if(tpForm.msg)h+='<div class="tp-msg">'+esc(tpForm.msg)+'</div>';
  h+='<div class="tp-acts"><button class="tp-btn main" onclick="tpSave()">Save</button><button class="tp-btn" onclick="tpCancel()">Cancel</button>';
  if(!isNew&&tpDel!==tpForm.id)h+='<button class="tp-btn red-o" onclick="tpDelAsk()">🗑 Delete trip</button>';
  h+='</div>';
  if(!isNew&&tpDel===tpForm.id)h+=delAskHTML(tpForm.id);
  return h+'</div>';
}
function tripHTML(tid){
  const t=trip(tid),d=daysOf(t),c=countdown(d);
  let h='<div class="tp-top"><button class="tp-btn sm" onclick="tpBack()">← All trips</button>'+(isMom()&&!tpForm?'<button class="tp-btn sm" onclick="tpEdit()">✏️ Edit</button>':'')+'</div>';
  if(tpForm&&tpForm.id===tid)h+=formHTML();
  h+='<div class="tp-head"><div class="tp-h2">'+esc(t.emoji||"🧳")+' '+esc(t.name||"Trip")+(t.closed?' <span class="tp-pill gray">Done</span>':'')+'</div>';
  if(t.place)h+='<div class="tp-sub2">📍 '+esc(t.place)+'</div>';
  if(d.start){h+='<div class="tp-sub2">'+esc(fmtDay(d.start))+' – '+esc(fmtDay(d.end))+' · '+d.n+' day'+(d.n===1?'':'s')+'</div>';if(c.text)h+='<div class="tp-count '+c.k+'">'+esc(c.text)+'</div>';}
  else h+='<div class="tp-note">'+(t.vac?'This trip\'s break isn\'t on the calendar any more. ':'No dates yet — this trip isn\'t tied to a break. ')
    +(isMom()?'Add one in 🗓 Schedule ▸ Month ▸ + Add Vacation, then pick it in ✏️ Edit.':'Mom picks its dates.')+'</div>';
  h+='</div>'+lastHTML(tid)+datesHTML(tid);
  h+='<div class="tp-tabs">'+TP_TABS.map(x=>'<button class="tp-tab'+(tpTab===x[0]?' on':'')+'" onclick="tpTabSet('+q(x[0])+')">'+x[1]+' '+esc(x[2])+'</button>').join("")+'</div>';
  if(tpTab==="plan")h+=planHTML(tid);
  else if(tpTab==="card")h+=cardHTML(tid);
  else h+=partHTML(tid);
  return h;
}
function leftText(on,t){const n=daysTo(t||today(),on);return n===0?"today":n===1?"tomorrow":n>1?n+" days left":n===-1?"yesterday":(-n)+" days ago";}
function datesHTML(tid){
  const L=datesOf(tid),t=today();
  const U=undatedOf(tid);
  let h='<div class="tp-sec"><div class="tp-h3">📌 Dates not to miss</div>';
  if(U.length)h+='<div class="tp-sub">From the trip this was copied from — pick each one\'s day for this trip.</div>';
  U.forEach(x=>{h+='<div class="tp-ln undated"><span class="tp-tick">📅</span><span class="tp-lt">'+esc(x.t)+'</span>'
    +'<input class="tp-in date" type="date" aria-label="Pick its day" onchange="tpDateOnSet('+q(x.id)+',this.value)">'
    +'<button class="tp-x" onclick="tpDateDel('+q(x.id)+')" aria-label="Delete">✕</button></div>';});
  if(!L.length&&!U.length)h+='<div class="tp-sub">Bookings that open, things to order, the mail hold — anything with a last day.</div>';
  L.forEach(x=>{const late=!x.done&&x.on<t;
    h+='<div class="tp-ln'+(x.done?' done':'')+(late?' late':'')+'"><button class="tp-tick" onclick="tpDateTick('+q(x.id)+')" aria-label="Done">'+(x.done?'✅':'⬜')+'</button>'
      +'<span class="tp-lt">'+esc(x.t)+'</span><span class="tp-when">'+esc(fmtShort(x.on))+(x.done?'':' · '+esc(leftText(x.on,t)))+'</span>'
      +'<button class="tp-x" onclick="tpDateDel('+q(x.id)+')" aria-label="Delete">✕</button></div>';});
  h+='<div class="tp-row"><input id="tp-d-t" class="tp-in" placeholder="What — order the tickets" value="'+attr(tpDateT)+'" oninput="tpDateF(\'t\',this.value)">'
    +'<input id="tp-d-on" class="tp-in date" type="date" value="'+attr(tpDateOn)+'" oninput="tpDateF(\'on\',this.value)"><button class="tp-btn main sm" onclick="tpDateAdd()">＋ Add</button></div>';
  if(tpPaste===null)h+='<button class="tp-link" onclick="tpPasteOpen()">📋 Paste several</button>';
  else h+='<div class="tp-paste"><div class="tp-sub">One per line, the date first: <b>Jan 5 — Book dinner</b></div><textarea id="tp-paste" class="tp-in ta" rows="4" oninput="tpPasteF(this.value)">'+esc(tpPaste)+'</textarea>'
    +(tpPasteMsg?'<div class="tp-msg">'+esc(tpPasteMsg)+'</div>':'')+'<div class="tp-acts"><button class="tp-btn main sm" onclick="tpPasteAdd()">Add these</button><button class="tp-btn sm" onclick="tpPasteClose()">Close</button></div></div>';
  return h+'</div>';
}
function planHTML(tid){
  const t=trip(tid),d=daysOf(t),D=dayList(d),k=t.days||{},td=today();
  let h='<div class="tp-sec">';
  if(!D.length)h+='<div class="tp-note">The day strip shows up once the trip has its dates.</div>';
  else{
    h+='<div class="tp-sub">Tap a day to set what kind of day it is. Things on the calendar show under their day.</div><div class="tp-strip">';
    D.forEach(iso=>{const K=TP_KINDS.find(x=>x[0]===k[iso]),E=eventsOn(iso);
      h+='<button class="tp-day'+(iso===td?' now':'')+(tpDayPick===iso?' pick':'')+(K?' k-'+K[0]:'')+'" onclick="tpDay('+q(iso)+')"><span class="tp-dw">'+esc(fmtDay(iso).slice(0,3))+'</span><span class="tp-dd">'+esc(fmtShort(iso))+'</span>'
        +'<span class="tp-dk">'+(K?K[1]:'·')+'</span>'+E.slice(0,3).map(e=>'<span class="tp-ev">'+esc((e.emoji?e.emoji+' ':'')+e.title)+'</span>').join("")+(E.length>3?'<span class="tp-ev">+'+(E.length-3)+' more</span>':'')+'</button>';});
    h+='</div>';
    if(tpDayPick&&D.indexOf(tpDayPick)>=0)h+='<div class="tp-chips pickrow"><span class="tp-lbl in">'+esc(fmtDay(tpDayPick))+' is a…</span>'
      +TP_KINDS.map(x=>chip(k[tpDayPick]===x[0],"tpDayKind("+q(tpDayPick)+","+q(x[0])+")",x[1]+' '+esc(x[2]))).join("")+chip(false,"tpDayKind("+q(tpDayPick)+",'')","✕ Not set")+'</div>';
    bigRuns(t).forEach(r=>{h+='<div class="tp-note soft">🎢 Three big days in a row, '+esc(fmtDay(r[0]))+' – '+esc(fmtDay(r[1]))+'. Most families like an easy day in there.</div>';});
  }
  h+='</div><div class="tp-sec"><div class="tp-h3">💡 Ideas and must-dos</div>'+ideasHTML(t,tid)+'</div>';
  return h;
}
function ideasHTML(t,tid){
  if(tpSeasons===null){seasonsGet();return '<div class="tp-sub">Looking for your trip lists…</div>';}
  const S=tripSeasons(),cur=t.sid&&(tpSeasons||{})[t.sid]?Object.assign({id:t.sid},tpSeasons[t.sid]):null;
  const snOn=isMom()&&!(typeof areaOn==="function"&&!areaOn("seasons"));
  let h='';
  if(cur)h+='<div class="tp-ln"><span class="tp-lt">'+esc(cur.emoji||"🧳")+' '+esc(cur.name||"Ideas")+'</span>'+(snOn?'<button class="tp-btn sm" onclick="tpGoSeason('+q(cur.id)+')">Open ideas ›</button>':'')
    +(isMom()&&!tpTieOpen?'<button class="tp-btn sm" onclick="tpTieAsk()">Change</button>':'')+'</div>';
  else if(t.sid)h+='<div class="tp-note">The ideas list this trip was tied to is gone.</div>';
  if(isMom()&&(!cur||tpTieOpen)){
    if(S.length)h+='<div class="tp-sub">'+(cur?'Tie it to a different list:':'Tie this trip to its ideas list (everyone\'s must-dos and ⭐):')+'</div><div class="tp-chips">'
      +S.map(s=>chip(s.id===t.sid,"tpTie("+q(s.id)+")",esc(s.emoji||"🧳")+' '+esc(s.name||"Trip"))).join("")+(t.sid?chip(false,"tpTie('')","✕ Untie"):'')+'</div>';
    else h+='<div class="tp-sub">No 🧳 Trip list yet. Make one in 🎉 Seasons &amp; Events (pick 🧳 Trip) — everyone\'s ideas and ⭐ go there — then tie it here.</div>'
      +(snOn?'<button class="tp-btn sm" onclick="tpGoSeason(\'\')">🎉 Go to Seasons &amp; Events</button>':'');
  }else if(!cur&&!isMom())h+='<div class="tp-sub">Mom keeps the ideas list in 🎉 Seasons &amp; Events.</div>';
  return h;
}
function cardGet(o,k){let c=o;k.split("/").forEach(x=>{c=(c&&typeof c==="object")?c[x]:undefined;});return c==null?"":String(c);}
function cardKeys(tid){   // every field the card form may save — the per-kid and per-person ones come from who is going
  const P=peopleOf(trip(tid)),K=TP_CARD.map(x=>x[0]).concat(["meet","words"]);
  P.filter(p=>p.kind==="kid").forEach(p=>{K.push("kids/"+p.id+"/in","kids/"+p.id+"/top");});
  P.forEach(p=>K.push("med/"+p.id));
  return K;
}
function cardVal(tid,k){const saved=(tpData.card||{})[tid]||{};return (tpCard&&tpCard.tid===tid&&k in tpCard.f)?tpCard.f[k]:cardGet(saved,k);}
function cardTA(tid,k,ph,rows){return '<textarea id="tp-c-'+k.replace(/\//g,"-")+'" class="tp-in ta" rows="'+(rows||2)+'" placeholder="'+attr(ph||"")+'" oninput="tpCardF('+q(k)+',this.value)">'+esc(cardVal(tid,k))+'</textarea>';}
function cardHTML(tid){
  if(tpRole!=="mom"&&tpRole!=="dad")return '<div class="tp-empty">🔒 Mom and Dad only.</div>';
  const saved=(tpData.card||{})[tid]||{},P=peopleOf(trip(tid)),kids=P.filter(p=>p.kind==="kid"),td=today();
  let h='<div class="tp-sec"><div class="tp-top in"><div class="tp-sub">The trip card — what you\'d want in your pocket. Only Mom and Dad see it.</div><button class="tp-btn sm" onclick="tpCardPrint()">🖨 Print the card</button></div>';
  TP_CARD.slice(0,3).forEach(x=>{h+='<div class="tp-lbl">'+x[1]+' '+esc(x[2])+'</div>'+cardTA(tid,x[0],x[3]);});
  // If we get split up
  h+='<div class="tp-h3 gap">🧭 If we get split up</div>';
  const mOn=saved.meetOn;
  h+='<div class="tp-lbl">📍 Today&#39;s meeting spot'+(saved.meet?(mOn===td?' <span class="tp-pill">set today</span>':isIso(mOn)?' <span class="tp-pill gray">set '+esc(fmtShort(mOn))+' — change it for today</span>':''):'')+'</div>'+cardTA(tid,"meet","Pick one each morning — a spot everyone can see",1);
  h+='<div class="tp-lbl">🗣 What the kids are told</div>'+cardTA(tid,"words","Find someone with a name tag",2);
  if(kids.length){const ph=saved.ph||{};
    h+='<div class="tp-lbl">☎️ My phone number is on them today</div><div class="tp-chips">'+kids.map(p=>chip(ph[p.id]===td,"tpCardPh("+q(p.id)+")",(ph[p.id]===td?'✅ ':'⬜ ')+esc(p.name))).join("")+'</div>';
    h+='<div class="tp-h3 gap">📏 Heights and top three</div>';
    kids.forEach(p=>{h+='<div class="tp-kidrow"><span class="tp-kn">'+esc(p.name)+'</span><input id="tp-c-kids-'+attr(p.id)+'-in" class="tp-in sm" inputmode="numeric" placeholder="in." aria-label="'+attr(p.name)+'\'s height in inches" value="'+attr(cardVal(tid,"kids/"+p.id+"/in"))+'" oninput="tpCardF('+q("kids/"+p.id+"/in")+',this.value)"><span class="tp-unit">in.</span>'
      +'<input id="tp-c-kids-'+attr(p.id)+'-top" class="tp-in" placeholder="Top three" aria-label="'+attr(p.name)+'\'s top three" value="'+attr(cardVal(tid,"kids/"+p.id+"/top"))+'" oninput="tpCardF('+q("kids/"+p.id+"/top")+',this.value)"></div>';});
  }
  h+='<div class="tp-h3 gap">⚕️ Medical notes</div><div class="tp-sub">Allergies, medicines, the doctor\'s number, the nearest urgent care. Never copied to a new trip.</div>';
  P.forEach(p=>{h+='<div class="tp-lbl">'+esc(p.name)+'</div>'+cardTA(tid,"med/"+p.id,"",1);});
  h+='<div class="tp-lbl">'+TP_CARD[3][1]+' '+esc(TP_CARD[3][2])+'</div>'+cardTA(tid,"notes","");
  if(tpCardMsg)h+='<div class="tp-msg'+(/✓|Nothing/.test(tpCardMsg)?' ok':'')+'">'+esc(tpCardMsg)+'</div>';
  return h+'<div class="tp-acts"><button class="tp-btn main" onclick="tpCardSave()">Save the card</button></div></div>';
}
function cardPrintHtml(tid){   // ONE plain page, black and white
  const t=trip(tid)||{},c=(tpData.card||{})[tid]||{},d=daysOf(t),P=peopleOf(t),kids=P.filter(p=>p.kind==="kid");
  const row=(l,v)=>v?'<tr><th>'+esc(l)+'</th><td>'+esc(v)+'</td></tr>':'';
  let b='<h1>'+esc(t.name||"Our trip")+'</h1><div class="sub">'+(t.place?esc(t.place)+' · ':'')+(d.start?esc(fmtDay(d.start))+' – '+esc(fmtDay(d.end)):'')+'</div><table>';
  b+=row("Where we're staying",c.stay)+row("Booking numbers",c.book)+row("Phone numbers",c.phones);
  b+=row("If we get split up, meet at",c.meet)+row("What the kids are told",c.words);
  kids.forEach(p=>{const k=(c.kids||{})[p.id]||{};const v=(k.in?k.in+' in.':'')+(k.in&&k.top?' · ':'')+(k.top||'');b+=row(p.name,v);});
  P.forEach(p=>{const m=(c.med||{})[p.id];if(m)b+=row("Medical — "+p.name,m);});
  b+=row("Notes",c.notes)+'</table>';
  return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc((t.name||"Trip")+" — trip card")+'</title><style>'
    +'@page{size:letter;margin:.5in}body{font-family:Georgia,\'Times New Roman\',serif;color:#000;margin:0;font-size:11.5pt}h1{font-size:18pt;margin:0 0 2pt}.sub{margin-bottom:8pt}'
    +'table{width:100%;border-collapse:collapse}th{text-align:left;vertical-align:top;width:1.9in;padding:4pt 6pt 4pt 0;font-size:10.5pt}td{padding:4pt 0;white-space:pre-wrap;overflow-wrap:anywhere}'
    +'tr{border-bottom:1px solid #999;page-break-inside:avoid}</style></head><body>'+b+'</body></html>';
}
function partHTML(tid){
  const P=TP_PARTS[tpTab];if(!P)return "";
  if(!daysOf(trip(tid)).start)return '<div class="tp-note">Pick this trip\'s break first'+(isMom()?' (✏️ Edit)':'')+' — this part counts the days from it.</div>';
  if(typeof window[P.fn]==="function")return '<div id="tp-part" class="tp-part"></div>';
  if(tpPart[P.file]==="fail")return '<div class="tp-soon">🚧 Coming soon.<span>This part of the trip isn\'t built yet.</span></div>';
  partLoad(P);
  return '<div class="tp-empty">Opening…</div>';
}
function partLoad(P){
  if(tpPart[P.file]==="loading"||tpPart[P.file]==="fail")return;
  tpPart[P.file]="loading";
  try{
    const s=document.createElement("script");
    s.src=(typeof location!=="undefined"&&/github\.io$/.test(location.hostname))?(P.file+"?v="+Date.now()):P.file;
    s.onload=()=>{tpPart[P.file]=typeof window[P.fn]==="function"?"ok":"fail";if(onPage())draw();};
    s.onerror=()=>{tpPart[P.file]="fail";if(onPage())draw();};
    document.head.appendChild(s);
  }catch(e){tpPart[P.file]="fail";}
}
function bookCtx(c){   // 📓 extras: the trip's packing rows (read once, from the home day on, for the wrap-up taps) and Mom's "finished"
  const d=c.days||{},home=isIso(d.home)?d.home:d.end,tid=c.tid;
  if(isIso(home)&&today()>=home){
    if(tpPackRows[tid]===undefined&&typeof db!=="undefined"&&db){tpPackRows[tid]=null;
      try{db.ref("trips/pack/"+tid).once("value",s=>{const v=(s&&s.val&&s.val())||{},R={};
        Object.keys(v).forEach(w=>{const rows=v[w]||{};R[w]=Object.keys(rows).filter(id=>rows[id]&&rows[id].t).map(id=>({id,t:String(rows[id].t),emoji:rows[id].emoji||""}));});
        tpPackRows[tid]=R;if(onPage()&&!busy()&&tpTid===tid&&tpTab==="book")draw();});}catch(e){}}
    if(tpPackRows[tid])c.packRows=clone(tpPackRows[tid]);
  }
  if(isMom())c.closeTrip=()=>{if(trip(tid)&&!trip(tid).closed)put({["trips/list/"+tid+"/closed"]:true});};
  return c;
}
function partMount(){
  const P=TP_PARTS[tpTab];if(!P||typeof window[P.fn]!=="function")return;
  const el=document.getElementById("tp-part");if(!el)return;
  let c=ctxFor(tpTid);
  if(tpTab==="book")c=bookCtx(c);
  try{window[P.fn](el,c);}catch(e){try{console.warn("trips: a part failed to draw",P.file,e);}catch(_){}el.innerHTML='<div class="tp-soon">🚧 Coming soon.<span>This part couldn\'t open just now.</span></div>';}
}

// ── what a tap does ──
function blank(){const w={};everyone().forEach(p=>{w[p.id]=true;});return {name:"",emoji:"🧳",place:"",vac:"",who:w,by:"car",wash:false,does:{},low:"",kids:false,closed:false};}
function tpNew(){if(!isMom())return;tpForm={id:null,f:blank(),msg:""};tpDel=null;draw();}
function tpEdit(){if(!isMom()||!trip(tpTid))return;const t=trip(tpTid),f=blank();
  TP_FIELDS.forEach(k=>{if(t[k]!==undefined)f[k]=clone(t[k]);});if(!t.who)f.who={};if(f.low==null)f.low="";
  tpForm={id:tpTid,f,msg:""};tpDel=null;draw();}
function tpF(k,v){if(!tpForm)return;tpForm.f[k]=v;tpForm.msg="";if(k!=="name"&&k!=="place"&&k!=="emoji"&&k!=="low")draw();}
function tpWho(id){if(!tpForm)return;const w=tpForm.f.who=tpForm.f.who||{};if(w[id])delete w[id];else w[id]=true;draw();}
function tpDoes(id){if(!tpForm)return;const w=tpForm.f.does=tpForm.f.does||{};if(w[id])delete w[id];else w[id]=true;draw();}
function tpCancel(){tpForm=null;tpDel=null;draw();}
function recOf(f){   // the form → the stored record (empty → left out)
  const r={name:String(f.name||"").trim().slice(0,60),emoji:String(f.emoji||"").trim().slice(0,4)||"🧳"};
  const place=String(f.place||"").trim().slice(0,80);if(place)r.place=place;
  if(f.vac&&vacOf(f.vac))r.vac=f.vac;
  r.who={};Object.keys(f.who||{}).forEach(k=>{if(f.who[k])r.who[k]=true;});
  r.by=f.by==="air"?"air":"car";
  if(f.wash)r.wash=true;
  const does={};Object.keys(f.does||{}).forEach(k=>{if(f.does[k])does[k]=true;});if(Object.keys(does).length)r.does=does;
  const low=String(f.low==null?"":f.low).trim();if(low!=="")r.low=Math.round(+low);
  if(f.kids)r.kids=true;
  if(f.closed)r.closed=true;
  return r;
}
function tpSave(){
  if(!tpForm||!isMom())return;const f=tpForm.f;
  if(!String(f.name||"").trim()){tpForm.msg="Give the trip a name first.";draw();return;}
  const low=String(f.low==null?"":f.low).trim();if(low!==""&&!/^-?\d{1,3}$/.test(low)){tpForm.msg="Coldest it will be: a number, like 45.";draw();return;}
  if(!Object.keys(f.who||{}).some(k=>f.who[k])){tpForm.msg="Pick who is going.";draw();return;}
  const r=recOf(f),up={};
  if(!tpForm.id){
    const L=tpData.list||{};let id=slug(r.name),n=2;while(L[id])id=slug(r.name).slice(0,36)+"-"+(n++);
    up["trips/list/"+id]=r;
    if(!put(up))return;
    tpForm=null;tpTid=id;tpTab="plan";remember();draw();return;
  }
  const t=trip(tpForm.id)||{};
  TP_FIELDS.forEach(k=>{const a=t[k]===undefined?null:t[k],b=r[k]===undefined?null:r[k];if(JSON.stringify(a)!==JSON.stringify(b))up["trips/list/"+tpForm.id+"/"+k]=b;});
  if(Object.keys(up).length&&!put(up))return;
  tpForm=null;draw();
}
// ── 🗑 Delete: the trip and every part of it, in ONE update, after a plain ask (twice when it holds spending or book lines) ──
function count(v){return v&&typeof v==="object"?Object.keys(v).length:0;}
function bookLines(v){let n=0;if(v&&typeof v==="object")Object.keys(v).forEach(d=>{n+=count(v[d]);});return n;}
function tpDelAsk(){
  if(!isMom()||!tpForm||!tpForm.id)return;const id=tpForm.id;tpDel=id;tpDelStep=1;tpDelInfo=null;
  if(typeof db==="undefined"||!db)tpDelInfo={spend:0,book:0};
  else{const got={};const done=()=>{if(tpDel!==id||!("spend" in got)||!("book" in got))return;tpDelInfo={spend:got.spend,book:got.book};if(onPage())draw();};
    try{db.ref("trips/spend/"+id).once("value",s=>{got.spend=count(s&&s.val&&s.val());done();});
      db.ref("trips/book/"+id).once("value",s=>{got.book=bookLines(s&&s.val&&s.val());done();});}catch(e){tpDelInfo=null;}}
  draw();
}
function tpDelNo(){tpDel=null;tpDelStep=0;tpDelInfo=null;draw();}
function delAskHTML(id){
  const t=trip(id)||{},I=tpDelInfo,n=I?I.spend+I.book:null;
  const what=(I&&I.spend?I.spend+' money entr'+(I.spend===1?'y':'ies'):'')+(I&&I.spend&&I.book?' and ':'')+(I&&I.book?I.book+' trip-book line'+(I.book===1?'':'s'):'');
  if(tpDelStep>=2)return '<div class="tp-ask big"><b>Are you sure?</b> '+(I?'This trip has '+esc(what)+'.':'This trip may have money entries and trip-book lines.')
    +' They will be gone for good.<div class="tp-acts"><button class="tp-btn red" onclick="tpDelYes()">Yes, delete it all</button><button class="tp-btn" onclick="tpDelNo()">No, keep it</button></div></div>';
  return '<div class="tp-ask big"><b>Delete “'+esc(t.name||"Trip")+'”?</b> This takes away the trip and everything in it: the packing lists, the jobs, the drive, the money and what was spent, '
    +'the kids\' money, the trip book, the wrap-up, the dates and the card. <b>It can\'t be undone.</b>'
    +(I===null&&typeof db!=="undefined"&&db?'<div class="tp-sub">Checking what\'s in this trip…</div>':'')
    +'<div class="tp-acts"><button class="tp-btn red" onclick="tpDelYes()">Yes, delete</button><button class="tp-btn" onclick="tpDelNo()">No, keep it</button></div></div>';
}
function goneUp(id){const up={};TP_GONE.forEach(k=>{up["trips/"+k+"/"+id]=null;});up["tripSecret/"+id]=null;return up;}
function putGone(up){   // the Delete door: ONLY nulls, ONLY trips/<one of TP_GONE>/<id> or tripSecret/<id>
  const P=Object.keys(up||{});if(!P.length)return false;
  if(P.some(p=>!TP_GONE_OK.test(p)||up[p]!==null)){try{console.warn("trips: refused a delete outside the trip's own nodes",P);}catch(e){}return false;}
  P.forEach(p=>{const a=p.split("/");if(a[0]==="trips"&&tpData[a[1]])delete tpData[a[1]][a[2]];});
  if(live())db.ref().update(up);
  return true;
}
function tpDelYes(){
  if(!isMom()||!tpDel)return;const id=tpDel,I=tpDelInfo;
  if(tpDelStep<2&&(I===null||I.spend>0||I.book>0)){tpDelStep=2;draw();return;}   // spending or book lines (or can't tell) → ask again
  if(!putGone(goneUp(id)))return;
  partLeave();delete tpLast[id];delete tpPackRows[id];tpDel=null;tpDelStep=0;tpDelInfo=null;tpForm=null;tpTid=null;remember();toast("Trip deleted");draw();
}

// ── 📋 Copy for a new trip ──
function tpCopyAsk(tid){
  if(!isMom()||!trip(tid))return;const t=trip(tid);
  tpCopy={from:tid,name:String(t.name||"Trip").slice(0,60),src:{},msg:""};tpForm=null;
  if(typeof db==="undefined"||!db)TP_COPY_READ.forEach(k=>{tpCopy.src[k]={};});
  else TP_COPY_READ.forEach(k=>{try{db.ref("trips/"+k+"/"+tid).once("value",s=>{if(!tpCopy||tpCopy.from!==tid)return;tpCopy.src[k]=(s&&s.val&&s.val())||{};if(onPage()&&!busy())draw();});}catch(e){}});
  draw();
}
function tpCopyF(v){if(tpCopy){tpCopy.name=String(v==null?"":v);tpCopy.msg="";}}
function tpCopyNo(){tpCopy=null;draw();}
function copyReady(){return !!tpCopy&&TP_COPY_READ.every(k=>tpCopy.src[k]!==undefined);}
function pick(o,keys){const r={};keys.forEach(k=>{if(o&&o[k]!==undefined&&o[k]!==null&&o[k]!=="")r[k]=clone(o[k]);});return r;}
function copyUp(from,to,name,src){   // PURE: the old trip + what was read → the ONE update (ticks cleared; nothing from spend/env/wants/book/card/car/here/tripSecret)
  const t=trip(from)||{},up={},S=src||{};
  const rec=pick(t,["emoji","place","who","by","wash","does","low","kids"]);rec.name=String(name||t.name||"Trip").trim().slice(0,60);rec.from=from;
  up["trips/list/"+to]=rec;
  const PK=S.pack||{};Object.keys(PK).forEach(w=>{const rows=PK[w]||{};Object.keys(rows).forEach(id=>{const r=rows[id];if(!r||typeof r!=="object"||!r.t)return;
    const n=pick(r,["t","emoji","n","bag","last","own","note"]);n.st="have";up["trips/pack/"+to+"/"+w+"/"+id]=n;});});
  const J=S.jobs||{};Object.keys(J).forEach(id=>{const r=J[id];if(!r||typeof r!=="object"||!r.t)return;up["trips/jobs/"+to+"/"+id]=pick(r,["t","who","kind","days","stars"]);});
  const DR=S.drive||{};["there","home"].forEach(leg=>{const L=DR[leg];if(!L||typeof L!=="object")return;
    const n=pick(L,["leave","from","to","miles","mpg","gas","last","order"]);const st=L.stops||{},ns={};
    Object.keys(st).forEach(id=>{if(st[id]&&typeof st[id]==="object")ns[id]=pick(st[id],["name","kind","mins","leg","note","q","leave"]);});
    if(Object.keys(ns).length)n.stops=ns;if(Object.keys(n).length)up["trips/drive/"+to+"/"+leg]=n;});
  const C=((S.money||{}).cats)||{};Object.keys(C).forEach(id=>{const r=C[id];if(!r||typeof r!=="object")return;up["trips/money/"+to+"/cats/"+id]=pick(r,["name","emoji","plan","set","food","order"]);});
  const D=(tpData.dates||{})[from]||{};Object.keys(D).forEach(id=>{const r=D[id];if(r&&r.t)up["trips/dates/"+to+"/"+id]={t:String(r.t).slice(0,120)};});
  const W=S.wrap||{},last=pick(W,["do","pack","spend","lists"]);
  if(Object.keys(last).length){last.name=String(t.name||"Trip").slice(0,60);if(isIso(W.at))last.at=W.at;up["trips/wrap/"+to+"/last"]=last;}
  return up;
}
function putCopy(up){   // the Copy door: ONLY TP_COPY_OK paths, ONE update
  const P=Object.keys(up||{});if(!P.length)return false;
  if(P.some(p=>!TP_COPY_OK.test(p))){try{console.warn("trips: refused a copy outside its own paths",P);}catch(e){}return false;}
  P.forEach(p=>{const a=p.split("/");if(a[1]==="list"||a[1]==="dates"){if(!tpData[a[1]])tpData[a[1]]={};setIn(tpData[a[1]],a.slice(2),up[p]);}});
  if(live())db.ref().update(up);
  return true;
}
function copyCounts(){const S=tpCopy.src,n={pack:0,jobs:count(S.jobs),stops:0,cats:count((S.money||{}).cats),dates:count((tpData.dates||{})[tpCopy.from]),wrap:!!["do","pack","spend","lists"].some(k=>(S.wrap||{})[k])};
  Object.keys(S.pack||{}).forEach(w=>{n.pack+=count(S.pack[w]);});["there","home"].forEach(l=>{n.stops+=count(((S.drive||{})[l]||{}).stops);});return n;}
function copyHTML(){
  const t=trip(tpCopy.from)||{};
  let h='<div class="tp-form"><div class="tp-h3">📋 Copy “'+esc(t.name||"Trip")+'” for a new trip</div>';
  h+='<input id="tp-copy-name" class="tp-in" placeholder="Name for the new trip" value="'+attr(tpCopy.name)+'" oninput="tpCopyF(this.value)">';
  if(!copyReady())return h+'<div class="tp-sub">Reading the old trip…</div><div class="tp-acts"><button class="tp-btn" onclick="tpCopyNo()">Cancel</button></div></div>';
  const n=copyCounts(),li=[];
  li.push("The same people, and what we'll do");
  if(n.pack)li.push(n.pack+" packing row"+(n.pack===1?"":"s")+" — every tick cleared");
  if(n.jobs)li.push(n.jobs+" job"+(n.jobs===1?"":"s")+" — none done");
  if(n.stops)li.push(n.stops+" drive stop"+(n.stops===1?"":"s"));
  if(n.cats)li.push(n.cats+" money kind"+(n.cats===1?"":"s")+" and the plan — nothing spent");
  if(n.dates)li.push(n.dates+" date"+(n.dates===1?"":"s")+" not to miss — you pick the new days");
  if(n.wrap)li.push("Last time's wrap-up, shown at the top as “From last time”");
  h+='<div class="tp-sub">It brings:</div><ul class="tp-ul">'+li.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'
    +'<div class="tp-sub">It doesn\'t bring: the break (pick the new one in ✏️ Edit), money spent, the kids\' money, the trip book, or the card (medical notes and bookings stay with the old trip).</div>';
  if(tpCopy.msg)h+='<div class="tp-msg">'+esc(tpCopy.msg)+'</div>';
  return h+'<div class="tp-acts"><button class="tp-btn main" onclick="tpCopyYes()">Yes, make the copy</button><button class="tp-btn" onclick="tpCopyNo()">Cancel</button></div></div>';
}
function tpCopyYes(){
  if(!isMom()||!copyReady()||!trip(tpCopy.from))return;
  const name=String(tpCopy.name||"").trim();if(!name){tpCopy.msg="Give the new trip a name first.";draw();return;}
  const L=tpData.list||{};let id=slug(name),n=2;while(L[id])id=slug(name).slice(0,36)+"-"+(n++);
  const up=copyUp(tpCopy.from,id,name,tpCopy.src);
  if(!putCopy(up))return;
  if(up["trips/wrap/"+id+"/last"])tpLast[id]=clone(up["trips/wrap/"+id+"/last"]);
  tpCopy=null;tpTid=id;tpTab="plan";remember();toast("Copied — pick its break in ✏️ Edit");draw();
}
// "From last time": a copied trip's trips/wrap/<tid>/last, read ONCE (never a listener)
function lastHTML(tid){
  const t=trip(tid);if(!t||!t.from)return "";
  if(tpLast[tid]===undefined){tpLast[tid]=null;
    if(typeof db!=="undefined"&&db){try{db.ref("trips/wrap/"+tid+"/last").once("value",s=>{tpLast[tid]=(s&&s.val&&s.val())||false;if(onPage()&&!busy()&&tpTid===tid)draw();});}catch(e){tpLast[tid]=false;}}
    else tpLast[tid]=false;}
  const L=tpLast[tid];if(!L||typeof L!=="object")return "";
  const nm=id=>{const p=everyone().find(x=>x.id===id);return p?p.name:id;};
  let b='';[["do","🔁","Do differently"],["pack","🎒","Pack differently"],["spend","💰","Spend differently"]].forEach(x=>{if(L[x[0]])b+='<div class="tp-lastrow"><b>'+x[1]+' '+esc(x[2])+':</b> '+esc(L[x[0]])+'</div>';});
  const LS=L.lists||{};Object.keys(LS).forEach(w=>{const no=Object.values((LS[w]||{}).no||{}),yes=Object.values((LS[w]||{}).yes||{});
    if(no.length||yes.length)b+='<div class="tp-lastrow"><b>'+esc(nm(w))+':</b> '+(no.length?'didn\'t need '+esc(no.join(", ")):'')+(no.length&&yes.length?' · ':'')+(yes.length?'wished we had '+esc(yes.join(", ")):'')+'</div>';});
  if(!b)return "";
  return '<details class="tp-last" open><summary>📝 From last time'+(L.name?' — '+esc(L.name):'')+'</summary>'+b+'</details>';
}
function partLeave(){const P=TP_PARTS[tpTab];if(!P||!P.leave||typeof window[P.leave]!=="function")return;try{window[P.leave]();}catch(e){}}
function tpOpen(tid){if(!trip(tid))return;if(tpTid&&tid!==tpTid)partLeave();tpTid=tid;tpForm=null;tpDel=null;tpDelStep=0;tpCopy=null;tpDayPick=null;tpTieOpen=false;tpCard=null;tpCardMsg="";tpPaste=null;tpPasteMsg="";remember();draw();}
function tpBack(){partLeave();tpTid=null;tpForm=null;tpDel=null;tpDayPick=null;remember();draw();}
function tpTabSet(k){if(!TP_TABS.some(x=>x[0]===k))return;if(k!==tpTab)partLeave();tpTab=k;tpDayPick=null;tpCardMsg="";remember();draw();}
function tpDay(iso){tpDayPick=tpDayPick===iso?null:iso;draw();}
function tpDayKind(iso,kind){
  const t=trip(tpTid);if(!t||dayList(daysOf(t)).indexOf(iso)<0)return;
  if(kind&&!TP_KINDS.some(x=>x[0]===kind))return;
  if(put({["trips/list/"+tpTid+"/days/"+iso]:kind||null}))tpDayPick=null;
  draw();
}
function tpTieAsk(){tpTieOpen=true;draw();}
function tpTie(sid){if(!isMom()||!trip(tpTid))return;if(sid&&!tripSeasons().some(x=>x.id===sid))return;put({["trips/list/"+tpTid+"/sid"]:sid||null});tpTieOpen=false;draw();}
function tpGoSeason(sid){
  if(!isMom())return;
  try{if(sid&&typeof HA_LS!=="undefined")HA_LS.setItem("ha_sn_sid",sid);}catch(e){}   // Seasons & Events opens on its last-picked list
  try{if(typeof mpGoto==="function")mpGoto("seasons");}catch(e){}
  try{if(sid&&typeof window.snPick==="function")window.snPick(sid);}catch(e){}
}
function tpDateF(k,v){if(k==="t")tpDateT=v;else tpDateOn=v;}
function tpDateAdd(){
  const t=String(tpDateT||"").trim().slice(0,120),on=String(tpDateOn||"");
  if(!t||!isIso(on)){toast(t?"Pick the date too.":"Type what it is first.");return;}
  if(put({["trips/dates/"+tpTid+"/"+rid("d")]:{t,on}})){tpDateT="";tpDateOn="";}
  draw();
}
function tpDateTick(id){const x=((tpData.dates||{})[tpTid]||{})[id];if(!x)return;put({["trips/dates/"+tpTid+"/"+id+"/done"]:x.done?null:true});draw();}
function tpDateOnSet(id,v){const x=((tpData.dates||{})[tpTid]||{})[id];if(!x||!isIso(v))return;put({["trips/dates/"+tpTid+"/"+id+"/on"]:v});draw();}
function tpDateDel(id){   // one tap takes it off; ↩ Undo puts the same date back, on the trip it came from
  const tid=tpTid,x=((tpData.dates||{})[tid]||{})[id];if(!x)return;const was=clone(x);if(put({["trips/dates/"+tid+"/"+id]:null})===false)return;draw();
  if(typeof toastUndo==="function")toastUndo("Removed "+(was.t||"the date"),()=>{if(!trip(tid)||((tpData.dates||{})[tid]||{})[id])return;put({["trips/dates/"+tid+"/"+id]:was});draw();});}
function tpPasteOpen(){tpPaste="";tpPasteMsg="";draw();}
function tpPasteClose(){tpPaste=null;tpPasteMsg="";draw();}
function tpPasteF(v){tpPaste=v;}
function tpPasteAdd(){
  const t=trip(tpTid);if(!t||tpPaste===null)return;
  const R=readPaste(tpPaste,daysOf(t).start||today()),up={};
  R.ok.forEach(x=>{up["trips/dates/"+tpTid+"/"+rid("d")]=x;});
  if(R.ok.length&&!put(up))return;
  tpPaste=R.bad.join("\n");
  tpPasteMsg=(R.ok.length?"Added "+R.ok.length+". ":"")+(R.bad.length?"Couldn't read "+(R.bad.length===1?"this line":"these "+R.bad.length+" lines")+" — put the date first, then a dash.":"");
  if(!R.bad.length&&R.ok.length){tpPaste=null;toast(tpPasteMsg.trim());tpPasteMsg="";}
  draw();
}
function tpCardF(k,v){if(tpRole!=="mom"&&tpRole!=="dad")return;if(cardKeys(tpTid).indexOf(k)<0)return;if(!tpCard||tpCard.tid!==tpTid)tpCard={tid:tpTid,f:{}};tpCard.f[k]=String(v==null?"":v);tpCardMsg="";}
function tpCardSave(){
  if(tpRole!=="mom"&&tpRole!=="dad")return;
  if(!tpCard||tpCard.tid!==tpTid){tpCardMsg="Nothing changed.";draw();return;}
  const saved=(tpData.card||{})[tpTid]||{},up={},P="trips/card/"+tpTid+"/";
  for(const k of Object.keys(tpCard.f)){
    if(cardKeys(tpTid).indexOf(k)<0)continue;
    let v=String(tpCard.f[k]).trim().slice(0,TP_CARD_MAX)||null;const raw=saved&&cardGet(saved,k),was=raw===""?null:raw;
    if(/\/in$/.test(k)&&v!==null){if(!/^\d{2}(\.\d)?$/.test(v)||+v<TP_CARD_IN[0]||+v>TP_CARD_IN[1]){tpCardMsg="Height: a number of inches, like 44.";draw();return;}v=+v;}
    if(v===null?was!==null:String(v)!==was)up[P+k]=v;
  }
  if(up[P+"meet"]!==undefined)up[P+"meetOn"]=up[P+"meet"]===null?null:today();   // the day the meeting spot was set
  if(Object.keys(up).length&&!put(up))return;
  tpCard=null;tpCardMsg=Object.keys(up).length?"Saved ✓":"Nothing changed.";draw();
}
function tpCardPh(kid){   // ☎️ ticked = today's date on that kid; tap again to clear
  if(tpRole!=="mom"&&tpRole!=="dad")return;const p=peopleOf(trip(tpTid)).find(x=>x.id===kid&&x.kind==="kid");if(!p)return;
  const cur=(((tpData.card||{})[tpTid]||{}).ph||{})[kid];
  put({["trips/card/"+tpTid+"/ph/"+kid]:cur===today()?null:today()});draw();
}
function tpCardPrint(){
  if(tpRole!=="mom"&&tpRole!=="dad")return;const html=cardPrintHtml(tpTid);
  try{const w=window.open("","_blank");if(!w){tpCardMsg="The print page was blocked — allow pop-ups and try again.";draw();return;}
    w.document.write(html);w.document.close();w.onload=()=>w.print();}catch(e){}
}

const TP_CSS=`
.tp-wrap{padding:10px 12px 40px;max-width:760px;margin:0 auto;font-family:'DM Sans',sans-serif}
.tp-title{font-family:'Fraunces',serif;font-size:22px;font-weight:700;margin:8px 0 4px}
.tp-h2{font-family:'Fraunces',serif;font-size:21px;font-weight:700;margin:2px 0 4px}
.tp-h3{font-size:14px;font-weight:800;margin:2px 0 6px}
.tp-sub{font-size:12.5px;color:var(--muted);line-height:1.45;margin:4px 0 10px}
.tp-sub2{font-size:13px;color:#475569;margin:2px 0}
.tp-empty{padding:24px;text-align:center;color:var(--muted);font-size:13px}
.tp-note{font-size:12.5px;line-height:1.45;background:#fffbeb;border:1.5px solid #fcd34d;color:#92400e;border-radius:10px;padding:8px 10px;margin:8px 0}
.tp-note.soft{background:#f0fdfa;border-color:#99f6e4;color:#0f766e}
.tp-card{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#fff;border:1.5px solid var(--border);border-radius:12px;padding:10px 12px;margin-bottom:8px;cursor:pointer;font:inherit;color:inherit}
.tp-card.done{opacity:.6}.tp-em{font-size:26px}.tp-cm{flex:1;min-width:0;display:flex;flex-direction:column}.tp-cm span{font-size:12px;color:#64748b}.tp-go{font-size:18px;color:#94a3b8}
.tp-pill{font-size:11px;font-weight:800;border-radius:20px;padding:3px 9px;background:#e0f2f1;color:#0f766e;white-space:nowrap}.tp-pill.on{background:#2B7A78;color:#fff}.tp-pill.gray{background:#f1f5f9;color:#64748b}
.tp-btn{border:1.5px solid #2B7A78;background:#fff;color:#2B7A78;border-radius:20px;padding:7px 14px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}
.tp-btn.main{background:#2B7A78;color:#fff}.tp-btn.sm{padding:5px 11px;font-size:12px}.tp-btn.red{background:#b91c1c;border-color:#b91c1c;color:#fff}.tp-btn.red-o{border-color:#fca5a5;color:#b91c1c}
.tp-link{background:none;border:none;color:#2B7A78;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;padding:6px 0}
.tp-top{display:flex;justify-content:space-between;gap:8px;margin:4px 0 8px}
.tp-head{background:#fff;border:1.5px solid var(--border);border-radius:12px;padding:10px 12px;margin-bottom:10px}
.tp-count{display:inline-block;margin-top:6px;font-size:14px;font-weight:800;background:#e0f2f1;color:#0f766e;border-radius:20px;padding:4px 12px}.tp-count.during{background:#2B7A78;color:#fff}
.tp-sec{background:#fff;border:1.5px solid var(--border);border-radius:12px;padding:10px 12px;margin-bottom:10px}
.tp-ln{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #f1f5f9;font-size:13.5px}
.tp-ln.done .tp-lt{text-decoration:line-through;color:#94a3b8}.tp-ln.late .tp-when{color:#b91c1c;font-weight:800}
.tp-lt{flex:1;min-width:0}.tp-when{font-size:11.5px;color:#64748b;white-space:nowrap}
.tp-tick,.tp-x{background:none;border:none;font-size:16px;cursor:pointer;padding:0 2px;color:#94a3b8}
.tp-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0}
.tp-in{flex:1 1 160px;min-width:0;padding:8px 10px;border:1.5px solid var(--border);border-radius:9px;font:inherit;font-size:13.5px;background:#fff;color:inherit;box-sizing:border-box;width:100%}
.tp-row .tp-in{width:auto}.tp-in.em{flex:0 0 52px;text-align:center;font-size:18px}.tp-in.sm{flex:0 0 70px}.tp-in.date{flex:0 0 150px}.tp-in.ta{resize:vertical;margin:2px 0 6px}
.tp-lbl{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#64748b;margin:10px 0 5px}.tp-lbl.in{margin:0}
.tp-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.tp-chips.pickrow{align-items:center;margin:8px 0}
.tp-chip{border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:20px;padding:5px 11px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.tp-chip.on{border-color:#2B7A78;background:#2B7A78;color:#fff}
.tp-form{background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:12px;padding:10px 12px;margin-bottom:10px}
.tp-msg{font-size:12.5px;font-weight:700;color:#b91c1c;margin:6px 0}.tp-msg.ok{color:#15803d}
.tp-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.tp-ask{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12.5px;font-weight:700;color:#b91c1c}
.tp-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;margin-bottom:2px}
.tp-tab{flex:0 0 auto;border:1.5px solid #2B7A78;background:#fff;color:#2B7A78;border-radius:20px;padding:6px 12px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;white-space:nowrap}.tp-tab.on{background:#2B7A78;color:#fff}
.tp-strip{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px}
.tp-day{flex:0 0 92px;display:flex;flex-direction:column;align-items:center;gap:2px;background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:10px;padding:6px 4px;font:inherit;cursor:pointer;color:inherit;min-height:96px}
.tp-day.now{border-color:#2B7A78}.tp-day.pick{box-shadow:0 0 0 2px #2B7A78}.tp-day.k-big{background:#fef3c7}.tp-day.k-easy{background:#ecfeff}.tp-day.k-drive{background:#eef2ff}.tp-day.k-home{background:#f0fdf4}
.tp-dw{font-size:11px;font-weight:800;color:#64748b}.tp-dd{font-size:12px;font-weight:800}.tp-dk{font-size:22px;line-height:1.2}
.tp-ev{font-size:10.5px;line-height:1.25;color:#334155;text-align:center;max-width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tp-cardrow{display:flex;gap:6px;align-items:stretch}.tp-cardrow .tp-card{flex:1;min-width:0}
.tp-copy{flex:0 0 58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;margin-bottom:8px;background:#fff;border:1.5px solid var(--border);border-radius:12px;font:inherit;font-size:18px;cursor:pointer;color:#2B7A78}.tp-copy span{font-size:10.5px;font-weight:800}
.tp-ask.big{display:block;margin-top:10px;background:#fef2f2;border:1.5px solid #fca5a5;border-radius:10px;padding:10px 12px;line-height:1.45;font-weight:600}
.tp-ul{margin:0 0 8px 18px;padding:0;font-size:13px;line-height:1.5}
.tp-last{background:#f0fdfa;border:1.5px solid #99f6e4;border-radius:12px;padding:8px 12px;margin-bottom:10px;font-size:13px}.tp-last summary{font-weight:800;cursor:pointer;color:#0f766e}
.tp-lastrow{margin:5px 0;line-height:1.4}
.tp-ln.undated .tp-in.date{flex:0 0 150px}
.tp-top.in{align-items:flex-start;margin:0}.tp-h3.gap{margin-top:16px;padding-top:10px;border-top:1px solid #f1f5f9}
.tp-kidrow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0}.tp-kn{flex:0 0 70px;font-weight:800;font-size:13px}.tp-unit{font-size:12px;color:#64748b}
.tp-kidrow .tp-in{width:auto}.tp-kidrow .tp-in.sm{flex:0 0 60px}
.tp-soon{padding:28px 12px;text-align:center;font-size:16px;font-weight:800;color:#475569;background:#fff;border:1.5px dashed #cbd5e1;border-radius:12px}.tp-soon span{display:block;font-size:12.5px;font-weight:600;color:#94a3b8;margin-top:4px}
`;
window.renderTrips=function(el,ah,role){
  const allowed=momOk()||dadOk();
  if(!allowed){el.innerHTML=(ah||"")+'<div class="tp-empty" style="padding:40px">🔒 Mom and Dad only.</div>';return;}   // nothing loads for anyone else
  tpRole=(role==="dad"||!momOk())?"dad":"mom";
  if(!document.getElementById("tp-style")){const s=document.createElement("style");s.id="tp-style";s.textContent=TP_CSS;document.head.appendChild(s);}
  if(tpRoot===null){try{if(typeof HA_LS!=="undefined"){tpTid=HA_LS.getItem("ha_tp_tid")||null;const k=HA_LS.getItem("ha_tp_tab");if(TP_TABS.some(x=>x[0]===k))tpTab=k;}}catch(e){}}
  if(tpRoot!==el){tpForm=null;tpDel=null;}
  tpRoot=el;tpAh=ah||"";tpListen();draw();
};
Object.assign(window,{tpNew,tpEdit,tpF,tpWho,tpDoes,tpCancel,tpSave,tpDelAsk,tpDelNo,tpDelYes,tpOpen,tpBack,tpTabSet,tpDay,tpDayKind,tpTieAsk,tpTie,tpGoSeason,
  tpDateF,tpDateAdd,tpDateTick,tpDateDel,tpDateOnSet,tpPasteOpen,tpPasteClose,tpPasteF,tpPasteAdd,tpCardF,tpCardSave,tpCardPh,tpCardPrint,
  tpCopyAsk,tpCopyF,tpCopyNo,tpCopyYes});
window._tpTest={data:()=>tpData,setData:d=>{tpData=Object.assign({list:{},dates:{},card:{}},clone(d||{}));tpLoaded=true;},setSeasons:s=>{tpSeasons=s==null?null:clone(s);tpSnAsked=s!=null;},
  reset:()=>{tpTid=null;tpTab="plan";tpForm=null;tpDel=null;tpDelStep=0;tpDelInfo=null;tpCopy=null;Object.keys(tpLast).forEach(k=>delete tpLast[k]);Object.keys(tpPackRows).forEach(k=>delete tpPackRows[k]);tpDayPick=null;tpTieOpen=false;tpDateT="";tpDateOn="";tpPaste=null;tpPasteMsg="";tpCard=null;tpCardMsg="";Object.keys(tpPart).forEach(k=>delete tpPart[k]);},
  setRoot:(el,ah,role)=>{tpRoot=el;tpAh=ah||"";if(role)tpRole=role;},draw,put,OK:TP_OK,PARTS:TP_PARTS,daysOf,countdown,ctxFor,peopleOf,bandOf,vacs,bigRuns,readDate,readLine,readPaste,datesOf,
  GONE:TP_GONE,GONE_OK:TP_GONE_OK,COPY_OK:TP_COPY_OK,copyUp,putCopy,putGone,goneUp,cardKeys,cardPrintHtml,bookCtx,undatedOf,copy:()=>tpCopy,delStep:()=>tpDelStep,
  form:()=>tpForm,tid:()=>tpTid,tab:()=>tpTab,role:()=>tpRole,part:()=>Object.assign({},tpPart),eventsOn,recOf};
})();

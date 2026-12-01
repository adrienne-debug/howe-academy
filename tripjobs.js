// tripjobs.js — 🧳 Trip planner slice 4: 🧹 Before we go · 🚪 Walk out the door · 🏠 Home again (design 2026-11-30 §2.2, §3.5,
// §3.9, §3.14, §4). Loaded by the trip shell (trips.js) only when its Jobs tab is opened; it sets window.renderTripJobs(el, ctx).
//
// TRIPJOBS_START — her words 11/30: "a needs-to-get-done-before-we-go cleaning list … like the holiday plan where you come up with
// ideas and then pick the days … a recovery mode". One list in three parts, each job with who + days before/after.
//
// ctx (from the shell, §4) = {tid, trip, days:{start, end, home, n}, people:[{id, name, kind:"mom"|"dad"|"kid", band?}], role, me, redraw()}
// This file never reads the calendar or the roster itself — only ctx.
//
// Data (every write is ONE multi-path db.ref().update, and only when db && !_dryRun()):
//   trips/jobs/<tid>/<id>  {t, who, kind:"before"|"door"|"trip"|"home", days:N, stars?, done?:"YYYY-MM-DD", bid?, lau?}
//       who   = a ctx.people id, "family", or "" (not picked yet — the starter leaves it blank)
//       days  = before: days before the first trip day · door: 0 (the morning we leave) · trip: which day of the trip (0 = the
//               first day; never before the trip starts, never after the home day) · home: days after the home day
//       stars = a number she sets (1–50); a KID'S job pays it when ticked done — see TRIPSTARS below
//       bid   = the bank entry that tick paid (written in the SAME update as done; a job holding one is never paid again)
//     + the same bookkeeping fields seasons.js keeps on a to-do:
//       dadOn?:"YYYY-MM-DD"  the day its copy was put on Dad's list (so a copy Dad ✕'d is never sent again unless its day changes)
//       list?:"YYYY-MM-DD"   the day Mom put it on her own list with "→ My list today" (so it can't be copied twice)
//       via?:"dad"|"mom"     done came from a tick on that copy (so un-ticking the copy un-ticks the job; a tick here clears it)
//       lau   = 🧺 TRIPLAUNDRY: on the ticked "Trip laundry on the line" job only — how many trip loads went on the laundry line
//   The DUE DAY is never stored: it is worked out from ctx.days every time, so moving the break moves every job. tripJobDue(r, days)
//   is the one rule (pure) — tripkid.js uses it too.
//   home day = days.home when set, else days.end.
//
//   dadday/<due>/todos/tp<id>   {text, done, ts, src:"trip", tp:"<tid>/<id>"}   the shape seasons.js dadSync writes (sn → tp)
//       Dad's jobs that are due today or overdue go onto his own running list BY THEMSELVES (like dadSync): one copy, on its due day,
//       never a duplicate (the key is fixed: day + tp<id>); an unticked copy whose job was deleted, done here, moved, or is no longer
//       Dad's is taken off; a copy he ticked is never touched — his tick makes the job done here.
//   momday/<today>/todos/tp<id> {text, done, ts, src:"trip", tp}   ONLY from her "→ My list today" tap (the snTodoMine shape).
//   Ticking a job here ticks its copies in the SAME update; ticking a copy ticks the job (synced when this page is open).
//
// Role "kid" draws nothing and attaches no listener (the kids' page is tripkid.js, which reads the same records).
// The cleaning-day button only tells Mom where that lives (Mom's Day ▸ 🧽 Cleaning…) — it writes nothing.
//
// 🧳 ON THE TRIP (her words 2026-12-01: "i think their needs to be an option to do laundry on the trip if we have access to machines
// and if not then it would need to put those first when we got back and a reminder to up the daily allotment etc") — a fourth part,
// kind "trip". Any job can go there. Its ready list (🧺 Laundry day for the first grown-up + each kid's "Bring my dirty clothes to the
// laundry bag", the middle day of the trip) is offered only when ctx.trip.wash is true; with no washer the part says so and points to
// 🏠 Home again. A kid's trip job shows on their 🧳 Our trip page on its day and pays its ⭐ like any trip job.
//
// renderTripJobsToday(el, ctx) — for the grown-ups' trip screen: the jobs due TODAY (any kind) whose who is ctx.me, tickable with the
// same tick as here. ONE read of trips/jobs/<tid> (no listener); draws nothing when there are none.
// TRIPJOBS_END
//
// TRIPLAUNDRY_START — the same words, the "when we got back" half. On 🏠 Home again, from the home day on, for Mom or Dad, and only
// when this family has a laundry line (typeof llTripLoads / laundryLine): "🧺 The trip laundry" − / + loads (starts at 3) and "Put them
// first on the line" → index.html's llTripLoads(n, "Trip laundry") (LLTRIP: the laundry code makes the loads, its own writes, its own
// dry-run guard — this file never writes under laundry/ or laundryLine/). Then it says where they went ("2 today, 1 tomorrow") and her
// reminder about the loads-a-day, with a button that only TAKES her to Household ▸ Laundry, where that is set (it writes nothing).
// It is recorded as a ticked home job "🧺 Trip laundry on the line" {…, lau:n}; while that job is there, sending more needs a second,
// deliberate "Yes, put N more first".
// TRIPLAUNDRY_END
//
// TRIPSTARS_START — her yes 2026-11-30 to "should ticking a trip job pay its stars?": "yes". A kid's trip job pays its ⭐ exactly the
// way a Seasons job does (seasons.js jobPay / seasonkid.js skJob, SEASONJOBS step B):
//   · tick  → only if who is a roster kid, stars is a whole number above 0 and the job holds NO bid yet: the app's own
//             bankDirect(kid, stars, "🧳 <job>", choreVerifyOn(kid)) — HELD for Mom's check when that kid's chore check is on —
//             and the entry's id goes on the job as bid in the SAME update that writes done.
//   · un-tick of a job holding a bid → take back exactly that entry (cuUnpay when Mom / Dad undoes a paid one, else
//             bankDirectRemove) and bid = null in the same update — so a re-tick pays once more, never twice over.
//   · Mom, Dad, "family", 0 or no stars → never pays. A trip job never costs stars. A dry run (?dryrun=1) never touches the bank.
// ONE rule for both doors: Before we go here (Mom / Dad) and the kid's 🧳 Our trip page (tripkid.js). tripJobPay is pure (it reads
// nothing); tripJobBank is the only place either file reaches the bank. tripkid.js loads THIS file for them — code only: loading it
// reads nothing and listens to nothing (renderTripJobs is never called on a kid's page).
// A tick that reaches the job from a copy on Mom's or Dad's own day list (sync below) marks it done but pays nothing — sync can run on
// more than one grown-up's device at once, and a pay there could pay twice. Ticking it here pays.
// TRIPSTARS_END
(function(){
"use strict";
const TPJ_KINDS=[["before","🧹","Before we go"],["door","🚪","Walk out the door"],["trip","🧳","On the trip"],["home","🏠","Home again"]];
const TPJ_DAYS_MAX=90, TPJ_STARS_MAX=50;
const TPJ_BANDS=["little","early","middle","upper"];
const DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
// Starters (design §2.2, §3.5, §3.9) — generic, for any family. g:1 = an obviously grown-up job → the first adult; everything else
// is left blank for her to pick. b:[bands] = a kid job, offered to the kids whose band fits (she trims before anything is written).
const TPJ_START={
  before:[
    {t:"Car check: tires, spare, oil, washer fluid, wipers",days:14,g:1},
    {t:"Medicine refills",days:14,g:1},
    {t:"Mail and packages on hold",days:7,g:1},
    {t:"Last laundry day — everything clean",days:3},
    {t:"Fresh sheets on every bed",days:2},
    {t:"Bathrooms",days:2},
    {t:"Fridge clean-out",days:1},
    {t:"Run and empty the dishwasher",days:1},
    {t:"Charge everything",days:1},
    {t:"Tidy my room",days:2,b:["little","early","middle","upper"]},
    {t:"Toys and books back where they live",days:1,b:["little","early"]},
    {t:"Clean out my spot in the car",days:1,b:["early","middle","upper"]}
  ],
  door:[
    {t:"Every trash can out"},
    {t:"Heat set low but on",g:1},
    {t:"Water heater on vacation setting",g:1},
    {t:"Unplug the small things",},
    {t:"Lights on a timer"},
    {t:"Windows and doors locked",g:1},
    {t:"A neighbor has a key",g:1},
    {t:"Lights off in my room",b:["early","middle","upper"]}
  ],
  home:[
    {t:"First load in (swimsuits first)",days:0},
    {t:"Easy first dinner",days:0,g:1},
    {t:"Groceries ordered",days:0,g:1},
    {t:"Heat and water heater back",days:0,g:1},
    {t:"Mail",days:1,g:1},
    {t:"Empty my bag",days:0,b:["little","early","middle","upper"]},
    {t:"Dirty clothes to the basket",days:0,b:["little","early","middle","upper"]},
    {t:"Bag back where it lives",days:1,b:["little","early","middle","upper"]}
  ]
};

let J={}, jTid=null, jRef=null, jFn=null, jLoaded=false, jEl=null, jCtx=null, jTab="before", jEdit=null, jStarter=null, jNo={}, jNote="";
let jLau={n:3,ask:false,res:null,err:""}, jTd=null;   // 🧺 TRIPLAUNDRY's row · renderTripJobsToday's {el, ctx}
let jDdFresh=false, jMdFresh=false, jSyncT=null, jSeq=0;

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function today(){return (typeof _todayStr==="function")?_todayStr():new Date().toISOString().slice(0,10);}
function dry(){return typeof _dryRun==="function"&&!!_dryRun();}
function hasDb(){return typeof db!=="undefined"&&!!db;}
function live(){return hasDb()&&!dry();}
function toast(m){try{if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}
function rid(){jSeq=(jSeq+1)%1296;return "j"+Date.now().toString(36)+("0"+jSeq.toString(36)).slice(-2)+Math.random().toString(36).slice(2,5);}
function isIso(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||""));}
function dOf(iso){const p=String(iso).split("-");return new Date(Date.UTC(+p[0],+p[1]-1,+p[2],12));}
function addDays(iso,n){const d=dOf(iso);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function daysTo(a,b){return Math.round((dOf(b)-dOf(a))/864e5);}
function fmtDay(iso){if(!isIso(iso))return "";const d=dOf(iso);return DOW[d.getUTCDay()]+" "+MON[d.getUTCMonth()]+" "+d.getUTCDate();}
function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}
function nDays(v){const n=Math.floor(+v);return n>0?Math.min(n,TPJ_DAYS_MAX):0;}
function nStars(v){const n=Math.floor(+v);return n>0?Math.min(n,TPJ_STARS_MAX):0;}

// ── ⭐ TRIPSTARS: the one pay rule (see the header) ──
function payStars(r){const n=+((r&&typeof r==="object")?r.stars:0);return Number.isInteger(n)&&n>0?Math.min(n,TPJ_STARS_MAX):0;}
// PURE. r = the job record · kids = the roster kids' ids · on = true when it is being ticked done, false when un-ticked.
// → {pay:n, kid, label} · {back:<bid>, kid, label} · null (nothing to pay or take back)
function tripJobPay(r,kids,on){
  if(!r||typeof r!=="object")return null;
  const k=r.who;if(typeof k!=="string"||!Array.isArray(kids)||kids.indexOf(k)<0)return null;   // Mom, Dad, "family", nobody → never
  const label="🧳 "+String(r.t||"").slice(0,80),bid=typeof r.bid==="string"&&r.bid?r.bid:"";
  if(on){const n=payStars(r);return (n&&!r.bid)?{pay:n,kid:k,label}:null;}
  return bid?{back:bid,kid:k,label}:null;
}
// The ONE door to the bank, given tripJobPay's answer — the seasons.js jobPay calls, word for word. Returns the fields to write on
// the job ({bid} or {bid:null}, or {} for nothing). Never in a dry run.
function tripJobBank(d){
  const f={};if(!d||dry())return f;
  if(d.pay){if(typeof bankDirect==="function"){let bid=null;try{bid=bankDirect(d.kid,d.pay,d.label,(typeof choreVerifyOn==="function"&&choreVerifyOn(d.kid)))||null;}catch(e){}if(bid)f.bid=bid;}}
  else if(d.back){try{if(!(typeof cuUnpay==="function"&&cuUnpay(d.kid,d.back,d.label))&&typeof bankDirectRemove==="function")bankDirectRemove(d.kid,d.back);}catch(e){}f.bid=null;}
  return f;
}
// What the ⭐ on a job row says: "⭐ 3" before · "⭐ 3 paid" after · "⭐ 3 saved until Mom checks it" while held for her check.
function tripJobStarText(r){
  const n=payStars(r);if(!n)return "";if(!r.bid)return "⭐ "+n;
  let a=null;try{a=(typeof bank!=="undefined"&&bank&&bank[r.who]&&bank[r.who].adjustments&&bank[r.who].adjustments[r.bid])||null;}catch(e){}
  return a&&a.held?"⭐ "+n+" saved until Mom checks it":"⭐ "+n+" paid";
}
function kidIds(){return kids().map(p=>p.id);}
function setIn(o,parts,v){
  for(let i=0;i<parts.length-1;i++){if(o[parts[i]]==null||typeof o[parts[i]]!=="object"){if(v==null)return;o[parts[i]]={};}o=o[parts[i]];}
  const k=parts[parts.length-1];if(v==null)delete o[k];else o[k]=clone(v);
}

// ── the one door for writes ──────────────────────────────────────────────────
// up = {"full/path": value | null}. Refused unless EVERY path is a job record (or a field of one) under trips/jobs/, or a tp-copy on
// Mom's or Dad's own to-do list. Mirrors into this page's copy; ONE multi-path update, only when db && !_dryRun().
const TPJ_OK=/^(trips\/jobs\/[^\/]+\/[^\/]+|(momday|dadday)\/\d{4}-\d{2}-\d{2}\/todos\/tp[^\/]+)(\/|$)/;
function put(up){
  const P=Object.keys(up||{});if(!P.length)return false;
  if(P.some(p=>!TPJ_OK.test(p))){try{console.warn("tripjobs: refused a write outside its own nodes",P);}catch(e){}return false;}
  P.forEach(p=>{const a=p.split("/"),v=up[p];
    if(a[0]==="trips"){if(a[2]===jTid)setIn(J,a.slice(3),v);}
    else if(!dry()){try{   // the app's own listeners bring these back; mirroring keeps the page quick (never in a dry run)
      if(a[0]==="momday"&&typeof momdayData!=="undefined"&&momdayData)setIn(momdayData,a.slice(1),v);
      if(a[0]==="dadday"&&typeof daddayData!=="undefined"&&daddayData)setIn(daddayData,a.slice(1),v);}catch(e){}}});
  if(live())db.ref().update(up);
  return true;
}

// ── the trip's dates → a job's due day (never stored) ──
function D(){return (jCtx&&jCtx.days)||{};}
function homeDay(){const d=D();return isIso(d.home)?d.home:(isIso(d.end)?d.end:"");}
// PURE — the one due-day rule (tripkid.js uses it too). r = a job record · d = {start, end, home}. "" = no day yet.
function tripJobDue(r,d){
  d=d||{};const s=d.start;if(!r||typeof r!=="object"||!isIso(s))return "";
  const h=isIso(d.home)?d.home:(isIso(d.end)?d.end:"");
  if(r.kind==="door")return s;
  if(r.kind==="home")return h?addDays(h,nDays(r.days)):"";
  if(r.kind==="trip"){const x=addDays(s,nDays(r.days));return h&&h>=s&&x>h?h:x;}   // never after the home day (never before day 1)
  return addDays(s,-nDays(r.days));
}
function due(r){return tripJobDue(r,D());}
function tripLen(){const s=D().start,h=homeDay();return isIso(s)&&h>=s?daysTo(s,h):0;}   // the trip's last day, counted from 0
// Plain headings: "2 weeks before" · "2 days before" · "The day before" · "The morning we leave" · "The day we're home" …
function label(r){
  const n=nDays(r.days);
  if(r.kind==="door")return "The morning we leave";
  if(r.kind==="trip"){const s=D().start,d=due(r);return "Day "+((isIso(s)&&d?daysTo(s,d):n)+1)+" of the trip";}
  if(r.kind==="home"){if(!n)return "The day we’re home";if(n===1)return "The day after we’re home";return (n%7===0?(n/7===1?"1 week":(n/7)+" weeks"):n+" days")+" after we’re home";}
  if(!n)return "The morning we leave";if(n===1)return "The day before";
  return (n%7===0?(n/7===1?"1 week":(n/7)+" weeks"):n+" days")+" before";
}
function when(iso){const t=today();if(!isIso(iso))return "";if(iso===t)return "today";if(iso===addDays(t,1))return "tomorrow";if(iso<t)return "was "+fmtDay(iso);return fmtDay(iso);}

// ── people ──
function people(){return ((jCtx&&jCtx.people)||[]).filter(p=>p&&p.id);}
function person(id){return people().find(p=>p.id===id)||null;}
function isDad(w){const p=person(w);return !!(p&&p.kind==="dad");}
function kids(){return people().filter(p=>p.kind==="kid");}
function firstAdult(){const a=people().find(p=>p.kind==="mom"||p.kind==="dad");return a?a.id:"";}
function whoName(w){if(w==="family")return "Everyone";const p=person(w);return p?p.name:(w?"Someone":"Who?");}
function role(){return (jCtx&&jCtx.role)||"";}

// ── copies on Mom's and Dad's own lists ──
function dayTodos(data,iso){try{return ((data&&data[iso])||{}).todos||{};}catch(e){return {};}}
function mdData(){try{return (typeof momdayData!=="undefined"&&momdayData)||{};}catch(e){return {};}}
function ddData(){try{return (typeof daddayData!=="undefined"&&daddayData)||{};}catch(e){return {};}}
function momCopy(r,id){return isIso(r.list)?(dayTodos(mdData(),r.list)["tp"+id]||null):null;}
function dadCopy(r,id){return isIso(r.dadOn)?(dayTodos(ddData(),r.dadOn)["tp"+id]||null):null;}
function isDone(r,id){const m=momCopy(r,id),d=dadCopy(r,id);return !!(r.done||(m&&m.done)||(d&&d.done));}
function tripName(){const t=(jCtx&&jCtx.trip)||{};return ((t.emoji||"🧳")+" "+(t.name||"Trip")).trim();}
function copyText(r){return String(r.t||"").slice(0,120)+" ("+tripName()+")";}
function tpRef(id){return jTid+"/"+id;}
function base(id){return "trips/jobs/"+jTid+"/"+id;}
function jobs(){return Object.keys(J||{}).filter(id=>J[id]&&typeof J[id]==="object").map(id=>({id,r:J[id]}));}

// Why a job is NOT on Dad's list ("" = it should be). Due today or overdue, his, not done, the trip not closed; a before/door job
// only until the morning we leave (after that it can't help).
function dadWhy(r,id){
  if(!isDad(r.who))return "who";
  if(((jCtx&&jCtx.trip)||{}).closed)return "closed";
  if(isDone(r,id))return "done";
  const d=due(r),t=today();if(!d)return "noday";
  if(d>t)return "later";
  if(r.kind==="trip"?t>homeDay():(r.kind!=="home"&&t>D().start))return "gone";
  return "";
}
// Make Dad's list hold exactly what it should, tick back what was ticked there — ONE update, only the differences.
function sync(){
  if(!jLoaded||!live()||!jTid)return 0;
  const R=role();if(R!=="mom"&&R!=="dad")return 0;
  const up={},t=today();
  // ticks on a copy reach the job (and an un-tick on the copy un-ticks a job that copy had ticked)
  if(jMdFresh||jDdFresh)jobs().forEach(({id,r})=>{
    [["mom",jMdFresh?momCopy(r,id):null],["dad",jDdFresh?dadCopy(r,id):null]].forEach(([v,c])=>{
      if(!c||typeof c!=="object")return;
      if(c.done&&!r.done){up[base(id)+"/done"]=isIso(c.doneOn)?c.doneOn:t;up[base(id)+"/via"]=v;}
      else if(!c.done&&r.done&&r.via===v){up[base(id)+"/done"]=null;up[base(id)+"/via"]=null;}});});
  if(jDdFresh){
    const want={},view=id=>{const r=clone(J[id]);Object.keys(up).forEach(p=>{const a=p.split("/");if(a[3]===id&&a.length===5){if(up[p]==null)delete r[a[4]];else r[a[4]]=up[p];}});return r;};
    jobs().forEach(({id})=>{const r=view(id);if(!dadWhy(r,id))want[due(r)+"/tp"+id]=r;});
    const DD=ddData();
    Object.keys(DD).forEach(iso=>{if(!isIso(iso))return;const T=dayTodos(DD,iso);
      Object.keys(T).forEach(k=>{const c=T[k];if(k.indexOf("tp")!==0||!c||typeof c!=="object"||c.src!=="trip"||c.done)return;
        if(String(c.tp||"").indexOf(jTid+"/")!==0||want[iso+"/"+k])return;
        up["dadday/"+iso+"/todos/"+k]=null;   // its job is gone, moved, done here, or no longer Dad's
        const id=k.slice(2);if(J[id]&&J[id].dadOn===iso)up[base(id)+"/dadOn"]=null;});});
    Object.keys(want).forEach(key=>{const r=want[key],iso=key.slice(0,10),k=key.slice(11),id=k.slice(2),c=dayTodos(DD,iso)[k],txt=copyText(r);
      if(c&&typeof c==="object"){if(c.text!==txt&&!c.done)up["dadday/"+iso+"/todos/"+k+"/text"]=txt;if(r.dadOn!==iso)up[base(id)+"/dadOn"]=iso;return;}
      if(r.dadOn===iso)return;   // it was put there and Dad ✕'d it off his own list: not sent again unless its day changes
      up["dadday/"+iso+"/todos/"+k]={text:txt,done:false,ts:Date.now(),src:"trip",tp:tpRef(id)};up[base(id)+"/dadOn"]=iso;});
  }
  if(!Object.keys(up).length)return 0;
  put(up);return Object.keys(up).length;
}
function syncSoon(){if(jSyncT||typeof setTimeout!=="function")return;try{jSyncT=setTimeout(()=>{jSyncT=null;try{if(sync()&&alive()&&!jEdit)draw();}catch(e){}},80);}catch(e){jSyncT=null;}}

// ── listening: only while drawn ──
function alive(){return !!jEl&&jEl.isConnected!==false;}
function leave(){
  if(jRef&&jFn){try{jRef.off("value",jFn);}catch(e){}}
  jRef=null;jFn=null;
  if(jSyncT){try{clearTimeout(jSyncT);}catch(e){}jSyncT=null;}
}
function listen(){
  if(jRef)return;
  if(!hasDb()){jLoaded=true;return;}
  const tid=jTid;
  jFn=s=>{if(tid!==jTid)return;if(!alive()){leave();return;}J=(s&&typeof s.val==="function"?s.val():null)||{};jLoaded=true;if(!jEdit)draw();syncSoon();};
  jRef=db.ref("trips/jobs/"+tid);jRef.on("value",jFn);
  // never sync against a stale copy of Dad's or Mom's list (a ✕'d copy could come back; a tick could be undone) — wait for the server
  try{if(!jDdFresh)db.ref("dadday").once("value",()=>{jDdFresh=true;syncSoon();});}catch(e){}
  try{if(!jMdFresh)db.ref("momday").once("value",()=>{jMdFresh=true;syncSoon();});}catch(e){}
}

// ── the page ──
function renderTripJobs(el,ctx){
  const c=ctx||{};
  if(c.role!=="mom"&&c.role!=="dad"){leave();if(el)el.innerHTML="";jEl=null;jCtx=c;return;}   // kids' page is a later slice
  if(c.tid!==jTid)fresh(c.tid);
  jEl=el;jCtx=c;
  if(!jTid){if(el)el.innerHTML='<div class="tpj-wrap"><div class="tpj-sub">Pick a trip first.</div></div>';return;}
  listen();draw();
}
function fresh(tid){leave();J={};jLoaded=false;jEdit=null;jStarter=null;jNo={};jNote="";jTab="before";jLau={n:3,ask:false,res:null,err:""};jTid=tid||null;}
function tripJobsLeave(){leave();jEl=null;}

function groupsOf(kind){
  const t=today(),late=[],G={};
  jobs().filter(x=>(x.r.kind||"before")===kind).forEach(x=>{
    const d=due(x.r),done=isDone(x.r,x.id);x.due=d;x.done=done;
    if(!done&&d&&d<t)late.push(x);
    else{const k=d||"~";(G[k]=G[k]||[]).push(x);}});
  const byT=(a,b)=>String(a.r.t||"").localeCompare(String(b.r.t||""))||a.id.localeCompare(b.id);
  late.sort((a,b)=>a.due.localeCompare(b.due)||byT(a,b));
  return {late,days:Object.keys(G).sort().map(k=>({iso:k,list:G[k].sort((a,b)=>(a.done-b.done)||byT(a,b))}))};
}
function openCount(kind){return jobs().filter(x=>(x.r.kind||"before")===kind&&!isDone(x.r,x.id)).length;}
// "N to do before we go · next: <job> (<when>)"
function topLine(){
  const t=today(),s=D().start,home=isIso(s)&&t>s,away=home&&t<homeDay();
  const kinds=home?["trip","home"]:["before","door"];
  const open=jobs().filter(x=>kinds.indexOf(x.r.kind||"before")>=0&&!isDone(x.r,x.id)).map(x=>({x,d:due(x.r)})).filter(o=>o.d);
  if(!open.length){
    if(!jobs().length)return "No jobs yet — add one, or start from a ready list.";
    return away?"All done on the trip ✓":home?"All done now we’re home ✓":"All done before we go ✓";
  }
  open.sort((a,b)=>a.d.localeCompare(b.d)||String(a.x.r.t).localeCompare(String(b.x.r.t)));
  const n=open.length,nx=open[0];
  return n+" to do "+(away?"on the trip":home?"now we’re home":"before we go")+" · next: "+String(nx.x.r.t||"")+" ("+when(nx.d)+")";
}
function cleanDay(){   // the day with the most open 🧹 jobs from today on (ties → the earlier day)
  const t=today(),c={};jobs().forEach(x=>{if((x.r.kind||"before")!=="before"||isDone(x.r,x.id))return;const d=due(x.r);if(d&&d>=t)c[d]=(c[d]||0)+1;});
  let best="";Object.keys(c).sort().forEach(d=>{if(!best||c[d]>c[best])best=d;});return best;
}

function rowHtml(x){
  const r=x.r,id=x.id,done=x.done,R=role(),a="'"+id+"'",sx=tripJobStarText(r),m=momCopy(r,id),dc=dadCopy(r,id);
  let h='<div class="tpj-row'+(done?" done":"")+'">'
    +'<button class="tpj-box'+(done?" on":"")+'" onclick="tpjTick('+a+')" aria-label="Done">'+(done?"✓":"")+'</button>'
    +'<div class="tpj-t"><div class="tpj-words">'+esc(r.t||"")+'</div><div class="tpj-meta">'
    +'<span class="tpj-chip">'+esc(whoName(r.who||""))+'</span>'
    +(sx?'<span class="tpj-chip'+(r.bid?' paid':'')+'">'+esc(sx)+'</span>':'')
    +(x.due?'<span class="tpj-when">'+esc(when(x.due))+'</span>':'')
    +(dc&&!done?'<span class="tpj-chip dad">on Dad’s list</span>':'')
    +(m&&!done?'<span class="tpj-chip">✓ on your list</span>':'')
    +'</div></div>';
  if(R==="mom"&&!done&&!isDad(r.who)&&!m)h+='<button class="tpj-tool" onclick="tpjMine('+a+')">→ My list today</button>';
  h+='<button class="tpj-tool" onclick="tpjEdit('+a+')" aria-label="Edit">✏️</button></div>';
  if(jEdit&&jEdit.id===id)h+=editHtml();
  return h;
}
function editHtml(){
  const e=jEdit,isNew=e.id==="new",door=e.kind==="door",ppl=people();
  let opts='<option value=""'+(e.who?"":" selected")+'>Who? (pick later)</option><option value="family"'+(e.who==="family"?" selected":"")+'>Everyone</option>';
  ppl.forEach(p=>{opts+='<option value="'+esc(p.id)+'"'+(e.who===p.id?" selected":"")+'>'+esc(p.name||p.id)+'</option>';});
  const dl=label({kind:e.kind,days:e.days}),dd=due({kind:e.kind,days:e.days});
  return '<div class="tpj-edit">'
    +'<input id="tpj-t" class="tpj-in" maxlength="120" placeholder="What needs doing?" value="'+esc(e.t)+'" oninput="tpjSet(\'t\',this.value)">'
    +'<div class="tpj-line"><label>Who</label><select class="tpj-in sm" onchange="tpjSet(\'who\',this.value)">'+opts+'</select></div>'
    +(door?'':'<div class="tpj-line"><label>When</label><button class="tpj-pm" onclick="tpjDays(-1)">−</button><span class="tpj-dl">'+esc(dl)+(dd?' · '+esc(fmtDay(dd)):'')+'</span><button class="tpj-pm" onclick="tpjDays(1)">+</button></div>')
    +'<div class="tpj-line"><label>⭐</label><button class="tpj-pm" onclick="tpjStars(-1)">−</button><span class="tpj-dl">'+(nStars(e.stars)||"none")+'</span><button class="tpj-pm" onclick="tpjStars(1)">+</button><span class="tpj-hint">kept for later — nothing is paid yet</span></div>'
    +'<div class="tpj-line end">'+(isNew?'':'<button class="tpj-btn del" onclick="tpjDel()">Delete</button><span style="flex:1"></span>')
    +'<button class="tpj-btn" onclick="tpjCancel()">Cancel</button><button class="tpj-btn go" onclick="tpjSave()">'+(isNew?"Add":"Save")+'</button></div>'
    +(e.err?'<div class="tpj-err">'+esc(e.err)+'</div>':'')
    +'</div>';
}
function starterHtml(kind){
  if(jStarter&&jStarter.kind===kind){
    const K=kids();let h='<div class="tpj-card tpj-st"><div class="tpj-h3">A ready list — untick what you don’t need</div><div class="tpj-sub">Nothing is saved until you tap “Use these”.</div>';
    jStarter.rows.forEach((s,i)=>{
      const d=due({kind,days:s.days});
      h+='<div class="tpj-strow'+(s.on?"":" off")+'"><button class="tpj-box'+(s.on?" on":"")+'" onclick="tpjStRow('+i+')">'+(s.on?"✓":"")+'</button>'
        +'<div class="tpj-t"><div class="tpj-words">'+esc(s.t)+'</div><div class="tpj-meta"><span class="tpj-when">'+esc(label({kind,days:s.days}))+(d?' · '+esc(fmtDay(d)):'')+'</span></div>';
      if(s.b&&K.length){h+='<div class="tpj-kids">';K.forEach(k=>{const on=!!(s.kids||{})[k.id],fits=s.b.indexOf(k.band)>=0||TPJ_BANDS.indexOf(k.band)<0;
          h+='<button class="tpj-kid'+(on?" on":"")+(fits?"":" far")+'" onclick="tpjStKid('+i+',\''+esc(k.id)+'\')">'+(on?"✓ ":"")+esc(k.name||k.id)+'</button>';});h+='</div>';}
      else{let o='<option value="">Who? (pick later)</option><option value="family"'+(s.who==="family"?" selected":"")+'>Everyone</option>';
        people().forEach(p=>{o+='<option value="'+esc(p.id)+'"'+(s.who===p.id?" selected":"")+'>'+esc(p.name||p.id)+'</option>';});
        h+='<select class="tpj-in sm" onchange="tpjStWho('+i+',this.value)">'+o+'</select>';}
      h+='</div></div>';});
    return h+'<div class="tpj-line end"><button class="tpj-btn" onclick="tpjStNo()">Not now</button><button class="tpj-btn go" onclick="tpjStUse()">Use these</button></div></div>';
  }
  let pre="";if(kind==="trip"&&!wash())pre='<div class="tpj-sub">No washer on this trip — the trip laundry waits for home (see 🏠 Home again)</div>';
  if(pre||role()!=="mom"||jNo[kind]||jobs().some(x=>(x.r.kind||"before")===kind))return pre;
  return '<div class="tpj-card tpj-offer"><div>Start from a ready list? You trim it first.</div><button class="tpj-btn go" onclick="tpjStarter(\''+kind+'\')">👀 Show me</button><button class="tpj-btn" onclick="tpjStNo(\''+kind+'\')">No thanks</button></div>';
}
function draw(){
  if(!jEl)return;
  if(!jLoaded){jEl.innerHTML=TPJ_CSS+'<div class="tpj-wrap"><div class="tpj-sub">Loading…</div></div>';return;}
  const kind=jTab,G=groupsOf(kind);
  let h=TPJ_CSS+'<div class="tpj-wrap"><div class="tpj-top">'+esc(topLine())+'</div><div class="tpj-tabs">';
  TPJ_KINDS.forEach(k=>{const n=openCount(k[0]);h+='<button class="tpj-tab'+(k[0]===kind?" on":"")+'" onclick="tpjTab(\''+k[0]+'\')">'+k[1]+' '+k[2]+(n?' <span class="tpj-n">'+n+'</span>':'')+'</button>';});
  h+='</div>';
  if(!isIso(D().start))h+='<div class="tpj-sub">This trip has no dates yet, so the jobs have no days. Set the trip’s dates first.</div>';
  else if(kind==="home"&&!homeDay())h+='<div class="tpj-sub">No home day yet.</div>';
  h+=starterHtml(kind);
  if(kind==="home")h+=lauHtml();
  if(G.late.length){h+='<div class="tpj-card tpj-late"><div class="tpj-h3">Still to do from earlier</div>';G.late.forEach(x=>{h+=rowHtml(x);});h+='</div>';}
  G.days.forEach(g=>{h+='<div class="tpj-card"><div class="tpj-h3">'+esc(g.list.length?label(g.list[0].r):"")+(isIso(g.iso)?' <span class="tpj-date">· '+esc(fmtDay(g.iso))+'</span>':'')+'</div>';g.list.forEach(x=>{h+=rowHtml(x);});h+='</div>';});
  if(jEdit&&jEdit.id==="new")h+='<div class="tpj-card">'+editHtml()+'</div>';
  else h+='<button class="tpj-add" onclick="tpjNew()">＋ Add a job</button>';
  if(kind==="before"&&role()==="mom"){const cd=cleanDay();
    if(cd)h+='<div class="tpj-clean"><button class="tpj-btn" onclick="tpjClean(\''+cd+'\')">🧽 Make '+esc(fmtDay(cd))+' a cleaning day</button>'+(jNote?'<div class="tpj-note">'+esc(jNote)+'</div>':'')+'</div>';}
  jEl.innerHTML=h+'</div>';
}

// ── taps ──
function tpjTab(k){if(!TPJ_KINDS.some(x=>x[0]===k))return;jTab=k;jEdit=null;jNote="";draw();}
function tpjTick(id){
  const r=J[id];if(!r)return;const on=!isDone(r,id),t=today(),up={};
  up[base(id)+"/done"]=on?t:null;if(r.via)up[base(id)+"/via"]=null;
  if(momCopy(r,id)){const m="momday/"+r.list+"/todos/tp"+id+"/";up[m+"done"]=on;up[m+"doneOn"]=on?t:null;}
  if(dadCopy(r,id)){const m="dadday/"+r.dadOn+"/todos/tp"+id;
    if(on&&r.dadOn>t){up[m]=null;up[base(id)+"/dadOn"]=null;}   // not showing yet → off his list
    else{up[m+"/done"]=on;up[m+"/doneOn"]=on?t:null;}}          // showing → crossed off today, gone tomorrow, like anything he ticks
  const f=tripJobBank(tripJobPay(r,kidIds(),on));if("bid" in f)up[base(id)+"/bid"]=f.bid;   // ⭐ TRIPSTARS: a kid's job pays like a Seasons job
  put(up);draw();drawToday();
}
// → My list today: ONE copy onto Mom's own daily to-do list (her tap only; the snTodoMine shape).
function tpjMine(id){
  const r=J[id];if(!r||role()!=="mom"||isDad(r.who)||isDone(r,id))return;   // Dad's jobs reach his own list by themselves
  if(momCopy(r,id)){toast("It’s already on your list");return;}
  const t=today(),up={};
  up["momday/"+t+"/todos/tp"+id]={text:copyText(r),done:false,ts:Date.now(),src:"trip",tp:tpRef(id)};
  up[base(id)+"/list"]=t;put(up);toast("→ On your list today");draw();
}
function tpjNew(){jEdit={id:"new",kind:jTab,t:"",who:"",days:jTab==="before"?1:0,stars:0};draw();focusIn();}
function tpjEdit(id){const r=J[id];if(!r)return;if(jEdit&&jEdit.id===id){jEdit=null;draw();return;}jEdit={id,kind:r.kind||"before",t:r.t||"",who:r.who||"",days:nDays(r.days),stars:nStars(r.stars)};draw();focusIn();}
function focusIn(){try{const i=document.getElementById("tpj-t");if(i&&i.focus)i.focus();}catch(e){}}
function tpjSet(f,v){if(!jEdit)return;if(f==="t")jEdit.t=String(v||"");else if(f==="who")jEdit.who=String(v||"");}
function tpjDays(d){if(!jEdit||jEdit.kind==="door")return;let v=nDays(nDays(jEdit.days)+d);if(jEdit.kind==="trip")v=Math.min(v,tripLen());jEdit.days=v;draw();}
function tpjStars(d){if(!jEdit)return;jEdit.stars=nStars(nStars(jEdit.stars)+d);draw();}
function tpjCancel(){jEdit=null;draw();}
function tpjSave(){
  const e=jEdit;if(!e)return;const t=String(e.t||"").trim().slice(0,120);
  if(!t){e.err="Type what needs doing first.";draw();return;}
  const who=(e.who==="family"||person(e.who))?e.who:"",days=e.kind==="door"?0:nDays(e.days),st=nStars(e.stars),up={};
  if(e.id==="new"){const rec={t,who,kind:e.kind,days};if(st)rec.stars=st;up[base(rid())]=rec;}
  else{const r=J[e.id];if(!r){jEdit=null;draw();return;}const b=base(e.id);
    if(r.t!==t)up[b+"/t"]=t;if((r.who||"")!==who)up[b+"/who"]=who;if(nDays(r.days)!==days||r.days==null)up[b+"/days"]=days;
    if(nStars(r.stars)!==st)up[b+"/stars"]=st||null;
    const m=momCopy(r,e.id);if(m&&!m.done&&r.t!==t)up["momday/"+r.list+"/todos/tp"+e.id+"/text"]=copyText({t});}   // Dad's copy follows by the sync
  jEdit=null;put(up);draw();syncSoon();
}
function tpjDel(){
  const e=jEdit;if(!e||e.id==="new")return;const id=e.id,r=J[id];if(!r)return;
  try{if(typeof confirm==="function"&&!confirm("Delete “"+(r.t||"")+"”?"))return;}catch(x){}
  const up={};up[base(id)]=null;
  const m=momCopy(r,id);if(m&&!m.done)up["momday/"+r.list+"/todos/tp"+id]=null;
  const d=dadCopy(r,id);if(d&&!d.done)up["dadday/"+r.dadOn+"/todos/tp"+id]=null;
  jEdit=null;put(up);draw();
}
// The starter: a preview she trims. "Use these" is the only write.
function wash(){return !!(jCtx&&jCtx.trip&&jCtx.trip.wash===true);}
// 🧳 On the trip's ready list — only when the trip has a washer: the middle day of the trip.
function startRows(kind){
  if(kind!=="trip")return TPJ_START[kind]||null;if(!wash())return null;const m=Math.floor(tripLen()/2);
  return [{t:"🧺 Laundry day",days:m,g:1},{t:"Bring my dirty clothes to the laundry bag",days:m,b:TPJ_BANDS.slice()}];
}
function tpjStarter(kind){
  const S=startRows(kind);if(!S||role()!=="mom")return;const ad=firstAdult(),K=kids();
  jTab=kind;jEdit=null;jStarter={kind,rows:S.map(s=>{const o={t:s.t,days:kind==="door"?0:nDays(s.days),on:true,who:s.g?ad:""};
    if(s.b&&K.length){o.b=s.b.slice();o.kids={};K.forEach(k=>{if(s.b.indexOf(k.band)>=0)o.kids[k.id]=true;});}
    return o;})};
  draw();
}
function tpjStRow(i){if(!jStarter||!jStarter.rows[i])return;jStarter.rows[i].on=!jStarter.rows[i].on;draw();}
function tpjStWho(i,v){if(!jStarter||!jStarter.rows[i])return;jStarter.rows[i].who=(v==="family"||person(v))?v:"";}
function tpjStKid(i,k){const s=jStarter&&jStarter.rows[i];if(!s||!person(k))return;s.kids=s.kids||{};if(s.kids[k])delete s.kids[k];else s.kids[k]=true;if(Object.keys(s.kids).length)s.on=true;draw();}
function tpjStNo(kind){const k=kind||(jStarter&&jStarter.kind);if(k)jNo[k]=true;jStarter=null;draw();}
function tpjStUse(){
  if(!jStarter)return;const kind=jStarter.kind,up={};
  jStarter.rows.forEach(s=>{if(!s.on)return;
    const one=who=>{up[base(rid())]={t:s.t,who,kind,days:s.days};};
    if(s.b&&s.kids)Object.keys(s.kids).forEach(k=>{if(s.kids[k]&&person(k))one(k);});
    else one(s.who||"");});
  jStarter=null;
  if(!Object.keys(up).length){toast("Nothing picked");draw();return;}
  put(up);toast("Added "+Object.keys(up).length+" jobs");draw();syncSoon();
}
// ── 🧺 TRIPLAUNDRY (see the header): the laundry line's own door, never its nodes ──
function lauOk(){try{return typeof llTripLoads==="function"&&typeof laundryLine!=="undefined"&&!!laundryLine&&typeof laundryLine==="object"&&Object.keys(laundryLine).length>0;}catch(e){return false;}}
function lauRec(){return jobs().find(x=>x.r.kind==="home"&&+x.r.lau>0)||null;}
function lauWhere(r){return (r.days||[]).map(d=>d.n+" "+(when(d.iso)||fmtDay(d.iso))).join(", ");}
function lauHtml(){
  const R=role(),h0=homeDay();if((R!=="mom"&&R!=="dad")||!lauOk()||!h0||today()<h0)return "";
  const L=jLau,rec=lauRec(),pick='<div class="tpj-line"><label>Loads</label><button class="tpj-pm" onclick="tpjLauN(-1)">−</button><span class="tpj-dl">'+L.n+'</span><button class="tpj-pm" onclick="tpjLauN(1)">+</button></div>';
  let h='<div class="tpj-card tpj-lau"><div class="tpj-h3">🧺 The trip laundry</div>';
  if(L.res){const r=L.res,c=(r.days[0]||{}).cap||0;
    h+='<div class="tpj-note">Where they went: '+esc(lauWhere(r))+'.'+(r.left?' '+r.left+' didn’t fit in the next two weeks.':'')
      +'<br>Your line does '+c+' load'+(c===1?'':'s')+' a day. To get through the pile faster, raise the loads-a-day for this week.'
      +(R==="mom"?'<br><button class="tpj-btn" onclick="tpjLauCaps()">Take me there</button>':' Mom sets it on Household ▸ Laundry.')+'</div>';}
  if(L.err)h+='<div class="tpj-err">'+esc(L.err)+'</div>';
  if(!rec)return h+'<div class="tpj-sub">How many loads came home? They go first on the laundry line, ahead of the usual loads.</div>'+pick+'<div class="tpj-line end"><button class="tpj-btn go" onclick="tpjLauGo()">Put them first on the line</button></div></div>';
  h+='<div class="tpj-sub">✓ '+(+rec.r.lau)+' trip load'+(+rec.r.lau===1?' is':'s are')+' on the line.</div>';
  if(!L.ask)return h+'<div class="tpj-line end"><button class="tpj-btn" onclick="tpjLauMore()">Send more…</button></div></div>';
  return h+'<div class="tpj-sub">Send more? These go first too.</div>'+pick+'<div class="tpj-line end"><button class="tpj-btn" onclick="tpjLauNo()">Cancel</button><button class="tpj-btn go" onclick="tpjLauGo(true)">Yes, put '+L.n+' more first</button></div></div>';
}
function tpjLauN(d){jLau.n=Math.max(1,Math.min(8,(+jLau.n||3)+d));draw();}
function tpjLauMore(){if(!lauRec())return;jLau.ask=true;jLau.err="";draw();}
function tpjLauNo(){jLau.ask=false;draw();}
function tpjLauGo(more){
  const R=role(),rec=lauRec(),n=jLau.n;if((R!=="mom"&&R!=="dad")||!lauOk()||!jTid)return;
  if(rec&&!(more===true&&jLau.ask))return;   // sent already: only the deliberate second "Yes, put N more first"
  let r=null;try{r=llTripLoads(n,"Trip laundry");}catch(e){r=null;}
  jLau.ask=false;
  if(!r||!Array.isArray(r.days)){jLau.err="Only Mom, or Dad on his own link, can put loads on the laundry line.";draw();return;}
  if(!r.days.length){jLau.err="No laundry day in the next two weeks — nothing was added.";jLau.res=null;draw();return;}
  const sent=r.days.reduce((a,d)=>a+(+d.n||0),0),up={};jLau.err="";jLau.res=r;
  if(rec)up[base(rec.id)+"/lau"]=(+rec.r.lau||0)+sent;
  else up[base(rid())]={t:"🧺 Trip laundry on the line",who:person(jCtx&&jCtx.me)?jCtx.me:"",kind:"home",days:0,done:today(),lau:sent};
  put(up);toast("🧺 "+sent+" trip load"+(sent===1?"":"s")+" first on the line");draw();
}
// Only TAKES her to Household ▸ Laundry, where the loads-a-day are set. Writes nothing.
function tpjLauCaps(){try{if(typeof showTab==="function")showTab("moms-plan");if(typeof laundryNowOpen==="function")laundryNowOpen();}catch(e){}}

// ── today's trip jobs, for the grown-ups' trip screen: one read, no listener ──
function renderTripJobsToday(el,ctx){
  const c=ctx||{};if(!el)return;el.innerHTML="";
  if((c.role!=="mom"&&c.role!=="dad")||!c.tid||!c.me){if(jTd&&jTd.el===el)jTd=null;return;}
  if(alive()&&c.tid!==jTid)return;   // the jobs page is open on another trip — leave it alone
  if(!alive()){if(c.tid!==jTid)fresh(c.tid);jCtx=c;}
  jTd={el,ctx:c};const tid=c.tid;
  if(!hasDb()){jLoaded=true;drawToday();return;}
  try{db.ref("trips/jobs/"+tid).once("value",s=>{if(tid!==jTid)return;if(!jRef){J=(s&&typeof s.val==="function"?s.val():null)||{};jLoaded=true;}drawToday();});}catch(e){}
}
function drawToday(){
  const T=jTd;if(!T||!T.el)return;if(T.el.isConnected===false){jTd=null;return;}
  const t=today(),me=T.ctx.me,E={};TPJ_KINDS.forEach(k=>{E[k[0]]=k[1];});
  const L=jobs().filter(x=>x.r.who===me&&due(x.r)===t).sort((a,b)=>String(a.r.t||"").localeCompare(String(b.r.t||""))||a.id.localeCompare(b.id));
  if(!L.length){T.el.innerHTML="";return;}
  T.el.innerHTML=TPJ_CSS+'<div class="tpj-card tpj-today"><div class="tpj-h3">🧳 Trip jobs today</div>'+L.map(x=>{const d=isDone(x.r,x.id);
    return '<div class="tpj-row'+(d?" done":"")+'"><button class="tpj-box'+(d?" on":"")+'" onclick="tpjTick(\''+x.id+'\')" aria-label="Done">'+(d?"✓":"")+'</button><div class="tpj-t"><div class="tpj-words">'+esc((E[x.r.kind||"before"]||"")+" "+(x.r.t||""))+'</div></div></div>';}).join("")+'</div>';
}

// Only tells her where a cleaning day lives. Writes nothing.
function tpjClean(iso){jNote="A cleaning day is set up in Mom’s Day ▸ 🧽 Cleaning…. Pick "+(fmtDay(iso)||"the day")+" there. Nothing was changed here.";draw();}

const TPJ_CSS='<style>'
+'.tpj-wrap{padding:8px 12px 40px;max-width:760px;margin:0 auto;font-family:\'DM Sans\',sans-serif;color:#0f172a}'
+'.tpj-top{font-weight:800;font-size:14px;background:#f0fdfa;border:1.5px solid #99d5d0;border-radius:12px;padding:10px 14px;margin-bottom:10px}'
+'.tpj-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}'
+'.tpj-tab{padding:8px 13px;border-radius:99px;border:1.5px solid #cbd5e1;background:#fff;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit;color:#475569}'
+'.tpj-tab.on{background:#2B7A78;color:#fff;border-color:#2B7A78}'
+'.tpj-n{display:inline-block;min-width:18px;padding:0 5px;border-radius:99px;background:rgba(0,0,0,.12);font-size:11px}'
+'.tpj-card{background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(43,122,120,.13);padding:10px 12px;margin-bottom:10px}'
+'.tpj-late{background:#fffbeb;box-shadow:none;border:1.5px solid #fde68a}'
+'.tpj-h3{font-family:\'Fraunces\',serif;font-weight:700;font-size:16px;margin:0 0 6px}'
+'.tpj-date{font-family:\'DM Sans\',sans-serif;font-size:12.5px;font-weight:700;color:#64748b}'
+'.tpj-sub{font-size:12.5px;color:#64748b;margin:4px 0 10px;line-height:1.45}'
+'.tpj-row,.tpj-strow{display:flex;align-items:center;gap:9px;padding:8px 4px;border-top:1px solid #f1f5f9}'
+'.tpj-row.done .tpj-words{text-decoration:line-through;opacity:.55}.tpj-strow.off{opacity:.5}'
+'.tpj-box{width:26px;height:26px;flex:0 0 auto;border-radius:8px;border:2px solid #cbd5e1;background:#fff;color:#fff;font-weight:800;cursor:pointer;font-size:14px}'
+'.tpj-box.on{background:#15803d;border-color:#15803d}'
+'.tpj-t{flex:1;min-width:0}.tpj-words{font-weight:700;font-size:14px}'
+'.tpj-meta{display:flex;flex-wrap:wrap;gap:5px;margin-top:3px;align-items:center}'
+'.tpj-chip{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:#f1f5f9;color:#334155}.tpj-chip.dad{background:#dbeafe;color:#1d4ed8}'
+'.tpj-chip.paid{background:#fef9c3;color:#854d0e}'
+'.tpj-when{font-size:11.5px;color:#64748b;font-weight:700}'
+'.tpj-tool{border:1.5px solid #cbd5e1;background:#fff;border-radius:9px;padding:6px 9px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap}'
+'.tpj-edit{background:#f8fafc;border-radius:10px;padding:10px;margin:4px 0 8px}'
+'.tpj-in{width:100%;box-sizing:border-box;padding:9px 11px;border:1.5px solid #cbd5e1;border-radius:9px;font-size:14px;font-family:inherit;background:#fff}'
+'.tpj-in.sm{width:auto;max-width:100%;padding:6px 9px;font-size:13px;margin-top:4px}'
+'.tpj-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px}.tpj-line label{font-weight:800;font-size:12.5px;min-width:40px}.tpj-line.end{justify-content:flex-end}'
+'.tpj-pm{width:34px;height:34px;border-radius:9px;border:1.5px solid #cbd5e1;background:#fff;font-size:18px;font-weight:800;cursor:pointer}'
+'.tpj-dl{font-weight:700;font-size:13px}.tpj-hint{font-size:11.5px;color:#64748b}'
+'.tpj-btn{padding:8px 14px;border-radius:9px;border:1.5px solid #cbd5e1;background:#fff;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit}'
+'.tpj-btn.go{background:#2B7A78;border-color:#2B7A78;color:#fff}.tpj-btn.del{color:#b91c1c;border-color:#fecaca}'
+'.tpj-err{color:#b91c1c;font-weight:700;font-size:12.5px;margin-top:6px}'
+'.tpj-add{width:100%;padding:11px;border-radius:12px;border:2px dashed #99d5d0;background:#fff;font-weight:800;color:#2B7A78;cursor:pointer;font-family:inherit;font-size:14px;margin-bottom:10px}'
+'.tpj-offer{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-weight:700;font-size:13.5px}.tpj-offer div{flex:1;min-width:180px}'
+'.tpj-kids{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}'
+'.tpj-kid{padding:5px 10px;border-radius:99px;border:1.5px solid #cbd5e1;background:#fff;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}'
+'.tpj-kid.on{background:#2B7A78;border-color:#2B7A78;color:#fff}.tpj-kid.far{opacity:.6}'
+'.tpj-lau .tpj-note .tpj-btn{margin-top:8px}'
+'.tpj-clean{margin-top:6px}.tpj-note{font-size:13px;margin-top:8px;padding:9px 12px;border-radius:10px;background:#f0fdfa;border:1.5px solid #99d5d0}'
+'</style>';

Object.assign(window,{renderTripJobs,renderTripJobsToday,tripJobsLeave,tpjLauN,tpjLauMore,tpjLauNo,tpjLauGo,tpjLauCaps,tpjTab,tpjTick,tpjMine,tpjNew,tpjEdit,tpjSet,tpjDays,tpjStars,tpjCancel,tpjSave,tpjDel,
  tpjStarter,tpjStRow,tpjStWho,tpjStKid,tpjStNo,tpjStUse,tpjClean});
window.tripJobDue=tripJobDue;   // the one due-day rule — tripkid.js uses it
window.tripJobPay=tripJobPay;window.tripJobBank=tripJobBank;window.tripJobStarText=tripJobStarText;   // ⭐ TRIPSTARS — tripkid.js uses these too
window._tpjTest={tripJobDue,lauHtml,drawToday,lau:()=>jLau,tripLen,tripJobPay,tripJobBank,tripJobStarText,jobs:()=>J,setJobs:j=>{J=j||{};jLoaded=true;},put,sync,due,label,when,topLine,cleanDay,isDone,dadWhy,OK:TPJ_OK,START:TPJ_START,
  fresh:(d,m)=>{if(d!==undefined)jDdFresh=!!d;if(m!==undefined)jMdFresh=!!m;return {dad:jDdFresh,mom:jMdFresh};},
  state:()=>({tid:jTid,tab:jTab,edit:jEdit,starter:jStarter,listening:!!jRef,loaded:jLoaded,note:jNote}),
  reset:()=>{fresh(null);jEl=null;jCtx=null;jTd=null;jDdFresh=false;jMdFresh=false;},
  draw};
})();

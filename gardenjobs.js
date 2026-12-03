// gardenjobs.js — 🌱 Garden ▸ 📅 This week: send a garden job to a list, to a kid, or to the family calendar (plan step 7).
// GARDENJOBS_START — PLAN_garden_2026-12-01.md §1 ("Jobs for people", "Family calendar"), §4.1 (one home per control: "A garden job
// · Garden ▸ This week · My list / Dad's list / kid's page: a copy that ticks back"), §4.11 ("a garden job can go to your list today,
// Dad's list, or a kid's garden page in Kids' Corner with stars (held for your check where that kid's chores are)"), §4.13. Her
// answers 2026-12-01 ("your picks are great": Garden is Mom and Dad's; kids get only the jobs she sends them; reminders in the app
// first, then dates on the family calendar) and her "do all of them" 2026-12-03. Design: NOTES_garden_jobs_design.md (approved
// 2026-12-03 with: the new garden/jobs node yes · a calendar date's title is seen by everyone who sees the family calendar, said
// next to the button · Dad's list by a tap, never by itself · a refused write must show, never look sent).
//
// Loaded by garden.js (FILES.jobs) only when 📅 This week is drawn for Mom or Dad — never for the 🔴 NOW line, never on a kid's
// device (the Garden page is "🔒 Mom and Dad only"). garden.js hands it a ctx with start(ctx); see THE CTX below.
//
// DATA (every write is ONE multi-path db.ref().update through put(), only when db && !_dryRun()):
//   garden/jobs/<jid>   {k:"s"|"g"|"u", t, to:"mom"|"dad"|<kid id>|"cal", day:"YYYY-MM-DD", by:"mom"|"dad", ts,
//                        + the facts the garden's own Done needs — s: crop,key,year,season,how,f · g: pid,step,f,crop · u: crop,key,pid|year
//                        + ev?:<calendar event id>  (to:"cal")
//                        + mk?:"YYYY-MM-DD"  set once the job is settled: its copy was ticked (and the garden marked), or the garden
//                                            line was done first (and the copy ticked). Settled jobs drop off after 30 days.
//     THE JOB'S ONE HOME. Every copy points back to it with gd:"<jid>".
//   momday/<day>/todos/gd<jid>   {text, done:false, ts, src:"garden", gd}   ← Mom's own list (the seasons sn / trips tp shape)
//   dadday/<day>/todos/gd<jid>   {text, done:false, ts, src:"garden", gd}   ← Dad's own list; a later day shows on that day (tdRunning)
//   gardenJobs/<kid>/<jid>       {t, show, due, stars?, gd, ts}             ← Mom only. The kid's tick adds done (+ bid) from
//                                                                             gardenkid.js; THIS file never writes done or bid there.
//   calendar/events/<evId>       {title, date, time:"", who:"family", emoji:"🌱", addedBy}   ← an ordinary family event, nothing more
// Mom or Dad may send to the two lists and the calendar; ONLY Mom sends a kid a job and types its stars (none preloaded, 0–50).
//
// WHAT THIS FILE NEVER DOES: it never pays and never takes back stars (no bank call at all — a kid's stars are paid only by the
// kid's own tick, in gardenkid.js); it never deletes or changes a kid's job behind the kid's back (only Mom's ✕ takes back one
// the kid hasn't ticked); an un-tick on a copy never undoes the garden (garden changes are undone in the garden); it never keeps
// Mom's or Dad's list in local storage (memory only); its calendar event never carries hold or mins (so the scheduler never reads
// it — index.html evHeld) and it never calls the calendar's re-plan door; nothing here writes week*, config, settings, curriculum,
// or any calendar path but calendar/events/<one id>. Its garden-line Done goes through garden.js's own put() (ctx.markDone).
//
// TICKS COME BACK (the trips way — tripjobs.js sync): while this page is open on Mom's device or Dad's link (never a dry run), each
// unsettled job's copy is watched (one small listener per copy path, dropped when the page closes). Then:
//   copy ticked (or the kid's done)  → ctx.markDone(job, that day) — the very write the line's own button makes — and mk.
//   garden line done first           → a Mom/Dad copy still open is TICKED (crossed off today, gone tomorrow), and mk.
//                                       A kid's job is left alone: the kid can still tick it (and is paid for it).
//   copy deleted from the list       → the job record goes, so the line can be sent again.
//   calendar event gone              → the job record goes (the calendar is the truth for its date).
// A REFUSED WRITE: db.ref().update() returns a promise. While it is out the job says "Saving…" (never "sent"); if the database
// refuses it (the promise rejects — PERMISSION_DENIED, or any error) everything this file put on screen for it is taken back and
// the page says "Couldn't save — try again." Offline, the promise waits, and so does "Saving…".
//
// THE CTX (from garden.js): {role:"mom"|"dad", today?():iso, isDone(job) → true | false | null (null = the garden can't tell yet),
//   markDone(job, day, jid) → true when garden.js wrote it, redraw(), OK?: garden.js's GD_OK (a garden/ path must pass it too)}. A line handed to lineHTML(line) is the line's facts:
//   {k:"s", crop, key, year, season, how, f, name, emoji, act, start?, due?}  a start / sow / plant-out line (not 🌧 missed)
//   {k:"g", pid, step, f, crop, name, emoji, act, due?}                       a seedling's step
//   {k:"u", crop, key, pid?|year?, name, emoji, act, start?, due?}            an upkeep line or one of her own steps (not 👀 watch)
// GARDENJOBS_END
(function(){
"use strict";
const GJ_T_MAX=60, GJ_COPY_MAX=120, GJ_STARS_MAX=50, GJ_KEEP=30, GJ_WATCH_MAX=40, GJ_AHEAD=30;
// The only paths put() sends. A job: the record, or its one mk field · a gd-copy on Mom's or Dad's list: the record, or done/doneOn ·
// a kid's job: the whole record, or null · the family calendar: ONE event record (ev_YYYYMMDD_xxxxx), or null — never a field of one.
const GJ_OK=/^(garden\/jobs\/[A-Za-z0-9_-]{4,40}(\/mk)?|(momday|dadday)\/\d{4}-\d{2}-\d{2}\/todos\/gd[A-Za-z0-9_-]{4,40}(\/(done|doneOn))?|gardenJobs\/[A-Za-z0-9_-]{1,40}\/[A-Za-z0-9_-]{4,40}|calendar\/events\/ev_\d{8}_[a-z0-9]{3,10})$/;
const GJ_EV_KEYS=["title","date","time","who","emoji","addedBy"];
const GJ_JOB_KEYS=["k","t","to","day","by","ts","crop","key","year","season","how","f","pid","step","ev","mk"];
const GJ_F=["sown","out","harden","up","potted","thinned","first","done"];
const DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

let ctx=null, J={}, jOk=false, jRef=null, jFn=null, form=null, msg="", last=null, syncT=null, seq=0;
const C={};      // watched copy path → its value (null = not there); a path not in C has not arrived yet
const W={};      // watched copy path → {r, fn}
const pend={};   // jid → true while its write is out
const lines={};  // ref → the line's facts, as drawn this paint

// ── small helpers ──
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function q(s){return esc("'"+String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'");}
function today(){try{if(ctx&&typeof ctx.today==="function")return ctx.today();if(typeof _todayStr==="function")return _todayStr();}catch(e){}return new Date().toISOString().slice(0,10);}
function isIso(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||""));}
function addDays(iso,n){const p=String(iso).split("-");const d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n,12));return d.toISOString().slice(0,10);}
function dOf(iso){const p=String(iso).split("-");return new Date(Date.UTC(+p[0],+p[1]-1,+p[2],12));}
function fmtDay(iso){if(!isIso(iso))return "";const d=dOf(iso);return DOW[d.getUTCDay()]+" "+MON[d.getUTCMonth()]+" "+d.getUTCDate();}
function when(iso){const t=today();if(iso===t)return "today";if(iso===addDays(t,1))return "tomorrow";return fmtDay(iso);}
function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}
function dry(){try{return typeof _dryRun==="function"&&!!_dryRun();}catch(e){return false;}}
function hasDb(){return typeof db!=="undefined"&&!!db;}
function live(){return hasDb()&&!dry();}
function momOk(){try{return typeof momHere==="function"&&!!momHere()&&!(typeof _kioskD==="function"&&_kioskD());}catch(e){return false;}}
function dadOk(){try{return typeof _kioskD==="function"&&!!_kioskD();}catch(e){return false;}}
function role(){const r=ctx&&ctx.role;return r==="mom"&&momOk()?"mom":r==="dad"&&dadOk()?"dad":"";}
function can(){return !!role();}
function isMom(){return role()==="mom";}
function roster(){try{if(ctx&&Array.isArray(ctx.kids))return ctx.kids;return (typeof ROSTER_DEF!=="undefined"&&Array.isArray(ROSTER_DEF))?ROSTER_DEF:[];}catch(e){return [];}}
function isKid(k){return typeof k==="string"&&!!k&&roster().some(r=>r&&r.id===k);}
function kidName(k){const r=roster().find(x=>x&&x.id===k);return r?String(r.name||k):String(k||"");}
function adult(id){try{if(typeof haAdult==="function")return haAdult(id,id==="mom"?"Mom":"Dad");}catch(e){}return id==="mom"?"Mom":"Dad";}
function toast(m){try{if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}
function rid(){seq=(seq+1)%1296;return "j"+Date.now().toString(36)+("0"+seq.toString(36)).slice(-2)+Math.random().toString(36).slice(2,5);}
function newEvId(d){return "ev_"+d.replace(/-/g,"")+"_"+Math.random().toString(36).slice(2,7).padEnd(5,"0");}
function redraw(){try{if(ctx&&typeof ctx.redraw==="function")ctx.redraw();}catch(e){}}
// the hub's fix 2026-12-03: a job's words are never cut mid-word — cut at a word and end with "…" (never half an emoji)
function words(s,n){
  s=String(s==null?"":s).replace(/\s+/g," ").trim();if(s.length<=n)return s;
  let t=s.slice(0,n-1);const sp=t.lastIndexOf(" ");
  if(sp>=n/2)t=t.slice(0,sp);else if(/[\uD800-\uDBFF]$/.test(t))t=t.slice(0,-1);
  return t.replace(/[\s,;:.–—-]+$/,"")+"…";
}

// ── what a line is, what a job is ──
const ID_RE=/^[A-Za-z0-9_.-]{1,80}$/;
function refOf(x){
  if(!x||typeof x!=="object")return "";
  if(x.k==="s")return "s|"+x.crop+"|"+x.key+"|"+x.year;
  if(x.k==="g")return "g|"+x.pid+"|"+x.step;
  if(x.k==="u")return "u|"+x.crop+"|"+x.key+"|"+(x.pid?x.pid:"y"+x.year);
  return "";
}
function factsOf(L){   // only the facts the garden's own Done needs — nothing else of the line is stored
  if(L.k==="s")return {crop:L.crop,key:L.key,year:L.year,season:L.season||"",how:L.how||"",f:L.f||"sown"};
  if(L.k==="g")return {pid:L.pid,step:L.step,f:L.f,crop:L.crop||""};
  const o={crop:L.crop,key:L.key};if(L.pid)o.pid=L.pid;else o.year=L.year;return o;
}
function lineOk(L){
  if(!L||typeof L!=="object")return false;
  if(L.k==="s")return ID_RE.test(String(L.crop))&&ID_RE.test(String(L.key))&&/^\d{4}$/.test(String(L.year))&&GJ_F.indexOf(L.f||"sown")>=0;
  if(L.k==="g")return ID_RE.test(String(L.pid))&&/^[a-z]{1,20}$/.test(String(L.step))&&GJ_F.indexOf(L.f)>=0;
  if(L.k==="u")return ID_RE.test(String(L.crop))&&ID_RE.test(String(L.key))&&(L.pid?ID_RE.test(String(L.pid)):/^\d{4}$/.test(String(L.year)));
  return false;
}
function lineWords(L){return words((L.emoji?L.emoji+" ":"")+(L.name||"")+(L.act?": "+String(L.act).charAt(0).toLowerCase()+String(L.act).slice(1):""),GJ_T_MAX);}
function jobs(){return Object.keys(J||{}).filter(id=>J[id]&&typeof J[id]==="object").map(id=>({id,r:J[id]}));}
function copyPath(id,r){
  if(r.to==="mom")return "momday/"+r.day+"/todos/gd"+id;
  if(r.to==="dad")return "dadday/"+r.day+"/todos/gd"+id;
  if(isKid(r.to)||(r.to&&r.to!=="cal"))return "gardenJobs/"+r.to+"/"+id;
  return "";
}
function evs(){try{return (typeof calendarData!=="undefined"&&calendarData&&calendarData.events)||null;}catch(e){return null;}}

// ── checking a write (each value is the exact shape, nothing more) ──
function intIn(v,lo,hi){return typeof v==="number"&&isFinite(v)&&Math.floor(v)===v&&v>=lo&&v<=hi;}
function jobRecOk(v){
  if(!v||typeof v!=="object"||Array.isArray(v))return false;
  if(Object.keys(v).some(k=>GJ_JOB_KEYS.indexOf(k)<0))return false;
  if(["s","g","u"].indexOf(v.k)<0||typeof v.t!=="string"||!v.t.trim()||v.t.length>GJ_T_MAX)return false;
  if(!(v.to==="mom"||v.to==="dad"||v.to==="cal"||isKid(v.to)))return false;
  if(!isIso(v.day)||(v.by!=="mom"&&v.by!=="dad")||!intIn(v.ts,1,9e15))return false;
  if(v.mk!==undefined&&!isIso(v.mk))return false;
  if(v.to==="cal"?!/^ev_\d{8}_[a-z0-9]{3,10}$/.test(String(v.ev)):v.ev!==undefined)return false;
  return lineOk(v);
}
function copyRecOk(v,id){
  return !!v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).sort().join()==="done,gd,src,text,ts"&&v.done===false&&v.src==="garden"&&v.gd===id
    &&typeof v.text==="string"&&!!v.text.trim()&&v.text.length<=GJ_COPY_MAX&&intIn(v.ts,1,9e15);
}
function kidRecOk(v,id){
  if(!v||typeof v!=="object"||Array.isArray(v))return false;
  const ks=Object.keys(v);if(ks.some(k=>["t","show","due","stars","gd","ts"].indexOf(k)<0))return false;
  if(typeof v.t!=="string"||!v.t.trim()||v.t.length>GJ_T_MAX||!isIso(v.show)||!isIso(v.due)||v.show>v.due||v.gd!==id||!intIn(v.ts,1,9e15))return false;
  return v.stars===undefined||intIn(v.stars,1,GJ_STARS_MAX);   // 0 / none = no field at all
}
function evRecOk(v){
  if(!v||typeof v!=="object"||Array.isArray(v))return false;
  if(Object.keys(v).sort().join()!==GJ_EV_KEYS.slice().sort().join())return false;   // never hold, never mins, nothing else
  return typeof v.title==="string"&&!!v.title.trim()&&v.title.length<=GJ_T_MAX&&isIso(v.date)&&v.time===""&&v.who==="family"&&v.emoji==="🌱"&&(v.addedBy==="mom"||v.addedBy==="dad");
}
// PURE for the tests: may this one path take this one value? (the state each check needs is read from this file's copies)
function okPath(p,v){
  if(typeof p!=="string"||!GJ_OK.test(p)||!can())return false;
  const a=p.split("/");
  if(a[0]==="garden"){const id=a[2];
    if(ctx&&ctx.OK&&typeof ctx.OK.test==="function"&&!ctx.OK.test(p))return false;   // garden.js's GD_OK names every garden/ path; a job path must be in it too
    if(a.length===4)return isIso(v)&&!!J[id];                        // mk on a job that is there
    return v===null?!!J[id]:(!J[id]&&jobRecOk(v)&&(isKid(v.to)?isMom():true)&&v.by===role());}
  if(a[0]==="momday"||a[0]==="dadday"){const id=a[3].slice(2);
    if(a.length===5)return a[4]==="done"?v===true:isIso(v);           // only ever ticked (the sync's "done first"), never un-ticked here
    if(v===null){const c=C[p];return !c||!c.done;}                     // a copy someone ticked is history
    return copyRecOk(v,id);}
  if(a[0]==="gardenJobs"){if(!isMom()||!isKid(a[1]))return false;
    if(v===null){const c=C[p];return !c||!c.done;}                     // never one the kid has ticked
    return kidRecOk(v,a[2]);}
  if(a[0]==="calendar"){const E=evs()||{};return v===null?!!E[a[2]]:(!E[a[2]]&&evRecOk(v));}
  return false;
}

// ── the one door for writes ──
function setIn(o,parts,v){
  for(let i=0;i<parts.length-1;i++){if(o[parts[i]]==null||typeof o[parts[i]]!=="object"){if(v==null)return;o[parts[i]]={};}o=o[parts[i]];}
  const k=parts[parts.length-1];if(v==null)delete o[k];else o[k]=clone(v);
}
function getIn(o,parts){for(let i=0;i<parts.length&&o!=null;i++)o=typeof o==="object"?o[parts[i]]:undefined;return o===undefined?undefined:clone(o);}
function mirrorOf(p){   // where this device keeps a path: [object, the parts below it]
  const a=p.split("/");
  if(a[0]==="garden")return [J,a.slice(2)];
  if(a[0]==="calendar"){try{if(typeof calendarData!=="undefined"&&calendarData){if(!calendarData.events)calendarData.events={};return [calendarData.events,a.slice(2)];}}catch(e){}return null;}
  return null;
}
function globalOf(a){try{if(a==="momday"&&typeof momdayData!=="undefined"&&momdayData)return momdayData;if(a==="dadday"&&typeof daddayData!=="undefined"&&daddayData)return daddayData;}catch(e){}return null;}
function mirror(p,v){   // this device sees it now (memory only — never local storage); the copy paths are also kept in C
  const m=mirrorOf(p);if(m)setIn(m[0],m[1],v);
  const a=p.split("/"),G=globalOf(a[0]);if(G)setIn(G,a.slice(1),v);
  if(a[0]!=="garden"&&a[0]!=="calendar"){const base=a[0]==="gardenJobs"?a.slice(0,3).join("/"):a.slice(0,4).join("/");
    if(p===base)C[base]=v==null?null:clone(v);else if(C[base]&&typeof C[base]==="object"){if(v==null)delete C[base][a[a.length-1]];else C[base][a[a.length-1]]=v;}}
}
function before(p){const m=mirrorOf(p);if(m)return getIn(m[0],m[1]);const a=p.split("/");
  const G=globalOf(a[0]);if(G)return getIn(G,a.slice(1));const base=a[0]==="gardenJobs"?a.slice(0,3).join("/"):a.slice(0,4).join("/");return p===base?clone(C[base]):getIn(C[base],[a[a.length-1]]);}
// up = {"full/path": value|null}. Refused whole unless EVERY path passes okPath. Mirrors, then ONE update. `ids` = the jobs this write
// is about: they say "Saving…" until the database answers; a refusal takes the whole write back off this screen and says so.
function put(up,ids){
  const P=Object.keys(up||{});if(!P.length)return false;
  const bad=P.filter(p=>!okPath(p,up[p]));
  if(bad.length){try{console.warn("garden jobs: refused a write",bad);}catch(e){}return false;}
  const was={};P.forEach(p=>{was[p]=before(p);});
  P.forEach(p=>mirror(p,up[p]));
  if(!live())return true;
  (ids||[]).forEach(id=>{pend[id]=true;});
  let pr=null;try{pr=db.ref().update(up);}catch(e){pr=Promise.reject(e);}
  const done=()=>{(ids||[]).forEach(id=>{delete pend[id];});};
  if(pr&&typeof pr.then==="function")pr.then(()=>{done();redraw();},err=>{
    done();P.forEach(p=>mirror(p,was[p]===undefined?null:was[p]));
    msg="Couldn’t save — try again.";try{console.warn("garden jobs: the database refused a write",err&&err.code||err);}catch(e){}redraw();});
  else done();
  return true;
}

// ── sending ──
function dueOf(L){const t=today();return isIso(L.due)&&L.due>=t?L.due:addDays(t,GJ_AHEAD);}
function openJobs(ref){return jobs().filter(({id,r})=>refOf(r)===ref&&!gone(id,r));}
function gone(id,r){   // a job whose copy we know is not there any more (the sync tidies it up)
  if(r.to==="cal"){const E=evs();return !!E&&!E[r.ev];}
  const p=copyPath(id,r);return p in C&&C[p]===null;
}
function stateOf(id,r){   // "saving" | "open" | "done" | "gone"
  if(pend[id])return "saving";
  if(gone(id,r))return "gone";
  if(r.to==="cal")return "open";
  const c=C[copyPath(id,r)];
  if(c&&(isKid(r.to)?isIso(c.done):!!c.done))return "done";
  return isIso(r.mk)?"done":"open";
}
// PURE for the tests: the update one send makes (or {err}). f = {to, day, t, stars} from the form; L = the line.
function sendUp(L,f,by,jid,evId){
  const t=today(),to=f.to,day=isIso(f.day)?f.day:t;
  if(!lineOk(L))return {err:"That line can’t be sent."};
  const tt=words(f.t,GJ_T_MAX);if(!tt)return {err:"Type what the job is."};
  if(day<t)return {err:"Pick today or a day after."};
  const rec=Object.assign({k:L.k,t:tt,to,day,by,ts:Date.now()},factsOf(L)),up={};
  if(to==="mom"||to==="dad"){
    if(day>dueOf(L))return {err:"Pick a day by "+fmtDay(dueOf(L))+"."};
    up["garden/jobs/"+jid]=rec;
    up[(to==="mom"?"momday/":"dadday/")+day+"/todos/gd"+jid]={text:words(tt+" (🌱 Garden)",GJ_COPY_MAX),done:false,ts:Date.now(),src:"garden",gd:jid};
    return {up};
  }
  if(to==="cal"){
    const id=evId||newEvId(day);rec.ev=id;
    up["garden/jobs/"+jid]=rec;up["calendar/events/"+id]={title:tt,date:day,time:"",who:"family",emoji:"🌱",addedBy:by};
    return {up};
  }
  if(isKid(to)){
    const s=String(f.stars==null?"":f.stars).trim(),n=s===""?0:+s;
    if(!intIn(n,0,GJ_STARS_MAX))return {err:"Stars: a whole number from 0 to "+GJ_STARS_MAX+"."};
    const due=dueOf(L);if(day>due)return {err:"Pick a day by "+fmtDay(due)+"."};
    const k={t:tt,show:day,due,gd:jid,ts:Date.now()};if(n)k.stars=n;
    up["garden/jobs/"+jid]=rec;up["gardenJobs/"+to+"/"+jid]=k;
    return {up};
  }
  return {err:"Pick who it goes to."};
}
function dupOf(ref,to){return openJobs(ref).find(({id,r})=>r.to===to&&stateOf(id,r)!=="done")||null;}
function toWords(to){const me=role();if(to==="cal")return "the family calendar";if(to===me)return "your list";if(to==="mom"||to==="dad")return adult(to)+"’s list";return kidName(to)+"’s garden jobs";}
function gdjSend(ref){if(!can()||!lines[ref])return;const L=lines[ref];form={ref,to:"",day:today(),t:lineWords(L),stars:""};msg="";redraw();}
// the hub's fix 2026-12-03: a calendar date starts on the line's own date (its window's start, else its due day); today only when the
// line has none or it has passed. She can still change it. The lists and a kid's job start on today.
function gdjTo(to){if(!form)return;if(isKid(to)&&!isMom())return;form.to=to;const L=lines[form.ref]||{},t=today();
  const d=isIso(L.start)?L.start:isIso(L.due)?L.due:"";form.day=to==="cal"&&d>t?d:t;msg="";redraw();}
function gdjSet(k,v){if(!form||["day","t","stars"].indexOf(k)<0)return;form[k]=k==="t"?String(v==null?"":v).slice(0,GJ_T_MAX):String(v==null?"":v);}
function gdjCancel(){form=null;msg="";redraw();}
function gdjSave(){
  if(!form||!can())return;const L=lines[form.ref];if(!L){form=null;redraw();return;}
  if(!form.to){msg="Pick who it goes to.";redraw();return;}
  const d=dupOf(form.ref,form.to);if(d){msg="It’s already on "+toWords(form.to)+".";redraw();return;}
  const jid=rid(),s=sendUp(L,form,role(),jid);
  if(s.err){msg=s.err;redraw();return;}
  const to=form.to,day=s.up["garden/jobs/"+jid].day;
  if(!put(s.up,[jid])){msg="Couldn’t save — try again.";redraw();return;}
  form=null;msg="";last=jid;
  toast(dry()?"Dry run — nothing was saved.":"📤 "+(to==="cal"?"On the family calendar, "+fmtDay(day):"Sent to "+toWords(to)+(day!==today()?", "+fmtDay(day):"")));
  redraw();
}
// ✕ Take back: the job and its copy go in ONE update — only while nobody has ticked the copy (a ticked one is history).
function takeUp(id){
  const r=J[id];if(!r)return null;const up={};up["garden/jobs/"+id]=null;
  if(r.to==="cal"){const E=evs()||{};if(E[r.ev])up["calendar/events/"+r.ev]=null;return up;}
  const p=copyPath(id,r),c=C[p];
  if(c&&(isKid(r.to)?isIso(c.done):!!c.done))return null;
  if(isKid(r.to)&&!isMom())return null;
  if(!(p in C))return null;   // not known yet: never risk taking off a copy someone already ticked
  if(c)up[p]=null;
  return up;
}
function gdjTake(id){const up=takeUp(id);if(!up||!can())return;if(put(up,[]))toast("↩ Taken back");if(last===id)last=null;redraw();}
function gdjUndo(){if(last&&J[last])gdjTake(last);last=null;}

// ── ticks come back: the sync ──
// PURE for the tests: given the jobs, the copies (C), the calendar events (E, null = not known) and the garden's answer isDone(r),
// what to write ({up}) and which garden lines to mark ({marks:[{id, r, day}]}).
function plan(Jn,Cn,E,isDone,t){
  const up={},marks=[],old=addDays(t,-GJ_KEEP);
  Object.keys(Jn||{}).forEach(id=>{const r=Jn[id];if(!r||typeof r!=="object")return;const b="garden/jobs/"+id;
    if(isIso(r.mk)){if(r.mk<old)up[b]=null;return;}                               // settled: drops off after 30 days
    if(r.to==="cal"){if(E&&typeof E==="object"&&!E[r.ev])up[b]=null;else if(isIso(r.day)&&r.day<old)up[b]=null;return;}
    const p=copyPath(id,r);if(!p||!(p in Cn))return;                               // its copy hasn't arrived yet
    const c=Cn[p];
    if(!c||typeof c!=="object"){up[b]=null;return;}                                // the copy was deleted from the list
    const kid=p.indexOf("gardenJobs/")===0,done=kid?isIso(c.done):!!c.done;
    const ld=isDone(r);if(ld!==true&&ld!==false)return;                             // the garden can't tell yet
    if(done){let d=kid?c.done:(isIso(c.doneOn)?c.doneOn:t);if(d>t)d=t;if(!ld)marks.push({id,r,day:d});up[b+"/mk"]=d;return;}
    if(ld&&!kid){up[p+"/done"]=true;up[p+"/doneOn"]=t;up[b+"/mk"]=t;}             // done in the garden first: cross the copy off
  });
  return {up,marks};
}
function sync(){
  if(!ctx||!jOk||!live()||!can())return 0;
  const isDone=r=>{try{return ctx.isDone(r);}catch(e){return null;}};
  const P=plan(J,C,evs(),isDone,today());
  P.marks.forEach(m=>{let ok=false;try{ok=!!ctx.markDone(m.r,m.day,m.id);}catch(e){}if(!ok)delete P.up["garden/jobs/"+m.id+"/mk"];});
  if(!Object.keys(P.up).length)return 0;
  put(P.up,[]);return Object.keys(P.up).length;
}
function syncSoon(){if(syncT||typeof setTimeout!=="function")return;try{syncT=setTimeout(()=>{syncT=null;try{if(sync())redraw();}catch(e){}},80);}catch(e){syncT=null;}}

// ── listening: only while the page is open ──
function watch(){   // one listener per open copy (unsettled list and kid jobs) — dropped when it is settled or the page closes
  if(!hasDb())return;
  const want={};jobs().forEach(({id,r})=>{if(isIso(r.mk)||r.to==="cal")return;const p=copyPath(id,r);if(p&&Object.keys(want).length<GJ_WATCH_MAX)want[p]=1;});
  Object.keys(W).forEach(p=>{if(want[p])return;try{W[p].r.off("value",W[p].fn);}catch(e){}delete W[p];delete C[p];});
  Object.keys(want).forEach(p=>{if(W[p])return;const r=db.ref(p),fn=s=>{try{if(!W[p])return;const v=s&&typeof s.val==="function"?s.val():null;C[p]=v==null?null:v;syncSoon();redraw();}catch(e){try{console.warn("garden jobs: a copy update was skipped",e);}catch(x){}}};   // a listener never throws
    W[p]={r,fn};try{r.on("value",fn);}catch(e){delete W[p];}});
}
function start(c){
  ctx=c||null;if(!can()){stop();return;}
  if(jRef||!hasDb()){if(!hasDb())jOk=true;return;}
  jFn=s=>{try{J=(s&&typeof s.val==="function"?s.val():null)||{};jOk=true;watch();syncSoon();redraw();}catch(e){try{console.warn("garden jobs: an update was skipped",e);}catch(x){}}};   // a listener never throws
  jRef=db.ref("garden/jobs");try{jRef.on("value",jFn);}catch(e){jRef=null;}
}
function stop(){
  if(jRef&&jFn){try{jRef.off("value",jFn);}catch(e){}}jRef=null;jFn=null;
  Object.keys(W).forEach(p=>{try{W[p].r.off("value",W[p].fn);}catch(e){}delete W[p];delete C[p];});
  if(syncT){try{clearTimeout(syncT);}catch(e){}syncT=null;}
  form=null;msg="";
}

// ── what Mom and Dad see ──
function chipOf(id,r){
  const s=stateOf(id,r);
  if(s==="saving")return '<span class="gdj-chip wait">⏳ Saving…</span>';
  if(s==="gone")return "";
  if(r.to==="cal"){const e=(evs()||{})[r.ev];return '<span class="gdj-chip">📅 '+esc(fmtDay(e&&e.date||r.day))+'</span>';}
  if(isKid(r.to)){const c=C[copyPath(id,r)]||{},n=+c.stars||0;
    if(s==="done")return '<span class="gdj-chip ok">✓ '+esc(kidName(r.to))+' did it'+(n?' · ⭐ '+n+(heldOf(r.to,c.bid)?' to check':''):'')+'</span>';
    return '<span class="gdj-chip">🧒 '+esc(kidName(r.to))+(c.show&&c.show>today()?' · from '+esc(fmtDay(c.show)):'')+(n?' · ⭐ '+n:'')+'</span>';}
  const who=r.to===role()?"Your list":adult(r.to)+"’s list";
  if(s==="done")return '<span class="gdj-chip ok">✓ '+esc(who)+'</span>';
  return '<span class="gdj-chip">📝 '+esc(who)+(r.day!==today()?' · '+esc(fmtDay(r.day)):'')+'</span>';
}
function heldOf(k,bid){try{const a=bid&&typeof bank!=="undefined"&&bank&&bank[k]&&bank[k].adjustments&&bank[k].adjustments[bid];return !!(a&&a.held);}catch(e){return false;}}
function choice(to,label){return '<button class="gdj-to'+(form&&form.to===to?' on':'')+'" onclick="gdjTo('+q(to)+')">'+label+'</button>';}
function formHTML(L){
  const me=role(),other=me==="mom"?"dad":"mom",t=today(),due=dueOf(L);
  let h='<div class="gdj-form"><div class="gdj-h">📤 Send this job</div><div class="gdj-tos">'
    +choice(me,"📝 My list")+choice(other,"📝 "+esc(adult(other))+"’s list");
  if(me==="mom")roster().forEach(k=>{if(k&&k.id)h+=choice(k.id,"🧒 "+esc(k.name||k.id));});
  h+=choice("cal","📅 Family calendar")+'</div>';
  const to=form.to;
  if(to){
    h+='<label class="gdj-lb">'+(isKid(to)?'What '+esc(kidName(to))+' will see':to==="cal"?'On the calendar it says':'On the list it says')
      +'<input class="gdj-in" maxlength="'+GJ_T_MAX+'" value="'+esc(form.t)+'" oninput="gdjSet(\'t\',this.value)"></label>';
    const dl=to==="cal"?"The day":isKid(to)?"Show it from":"On the list for";
    h+='<label class="gdj-lb">'+dl+' <input type="date" class="gdj-in sm" value="'+esc(form.day)+'" min="'+t+'"'+(to==="cal"?'':' max="'+due+'"')+' onchange="gdjSet(\'day\',this.value)"></label>';
    if(isKid(to))h+='<label class="gdj-lb">⭐ Stars for doing it <input type="number" inputmode="numeric" class="gdj-in xs" min="0" max="'+GJ_STARS_MAX+'" step="1" value="'+esc(form.stars)+'" placeholder="0" oninput="gdjSet(\'stars\',this.value)"></label>'
      +'<div class="gdj-note">You choose the stars (leave it empty for none). They’re paid when '+esc(kidName(to))+' ticks it, and held for your check like '+esc(kidName(to))+'’s chores.</div>';
    if(to==="cal")h+='<div class="gdj-note warn">Everyone who sees the family calendar will see this.</div>';
  }
  if(msg)h+='<div class="gdj-msg">'+esc(msg)+'</div>';
  return h+'<div class="gdj-btns"><button class="gdj-btn main" onclick="gdjSave()"'+(to?'':' disabled')+'>Send</button><button class="gdj-btn" onclick="gdjCancel()">Cancel</button></div></div>';
}
// The piece garden.js puts on each line that can be sent: the chips of its jobs, then 📤 Send (or the form, when it is open).
function lineHTML(L){
  if(!can()||!lineOk(L))return "";
  style();const ref=refOf(L);lines[ref]=L;
  const chips=openJobs(ref).map(({id,r})=>chipOf(id,r)).join("");
  let h='<div class="gdj-line">'+chips;
  if(form&&form.ref===ref)return h+'</div>'+formHTML(L);
  return h+'<button class="gdj-send" onclick="gdjSend('+q(ref)+')">📤 Send</button></div>';
}
// "📤 Jobs sent": every job still out, newest first, with where it stands and ✕ Take back while nobody has ticked it.
function listHTML(){
  if(!can())return "";style();
  const L=jobs().filter(({id,r})=>stateOf(id,r)!=="gone").sort((a,b)=>(b.r.ts||0)-(a.r.ts||0));
  let h="";
  if(msg&&!form)h+='<div class="gdj-msg">'+esc(msg)+'</div>';
  if(last&&J[last]&&takeUp(last))h+='<div class="gdj-undo">📤 Sent. <button class="gdj-btn sm" onclick="gdjUndo()">↩ Undo</button></div>';
  if(!L.length)return h;
  h+='<details class="gdj-sent"><summary>📤 Jobs sent ('+L.length+')</summary>';
  L.forEach(({id,r})=>{const s=stateOf(id,r),tk=s!=="saving"&&takeUp(id);
    let note="";
    if(s==="done"&&!isKid(r.to)&&r.to!=="cal"){const c=C[copyPath(id,r)];note=c&&!c.done&&isIso(r.mk)?' <span class="gdj-sub">un-ticked on the list — the garden still says done</span>':'';}
    h+='<div class="gdj-row'+(s==="done"?' done':'')+'"><div class="gdj-rt">'+esc(r.t)+note+'</div>'+chipOf(id,r)
      +(tk?'<button class="gdj-x" aria-label="Take back" onclick="gdjTake('+q(id)+')">✕</button>':'')+'</div>';});
  return h+'</details>';
}

const GJ_CSS=`.gdj-line{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px}
.gdj-chip{display:inline-block;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:800;background:#E8F1FB;color:#1e4f86}
.gdj-chip.ok{background:#DCFCE7;color:#166534}.gdj-chip.wait{background:#FEF3C7;color:#92400e}
.gdj-send{border:1.5px dashed #2B7A78;background:#fff;color:#2B7A78;border-radius:999px;padding:5px 12px;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;min-height:32px}
.gdj-form{margin-top:8px;border:2px solid #2B7A78;border-radius:14px;padding:10px;background:#F0FBFA}
.gdj-h{font-weight:800;font-size:14px;margin-bottom:6px}.gdj-tos{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.gdj-to{border:1.5px solid #cbd5e1;background:#fff;border-radius:999px;padding:7px 12px;font-size:13px;font-weight:800;cursor:pointer;font-family:inherit;color:#334155;min-height:36px}
.gdj-to.on{background:#2B7A78;border-color:#2B7A78;color:#fff}
.gdj-lb{display:block;font-size:13px;font-weight:700;color:#334155;margin:6px 0}
.gdj-in{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:9px 10px;border-radius:10px;border:1.5px solid #cbd5e1;font-size:15px;font-family:inherit}
.gdj-in.sm{display:inline-block;width:auto}.gdj-in.xs{display:inline-block;width:80px}
.gdj-note{font-size:12px;color:#475569;font-weight:600;margin:4px 0}.gdj-note.warn{color:#92400e;background:#FEF3C7;border-radius:8px;padding:6px 8px}
.gdj-msg{font-size:13px;font-weight:800;color:#b91c1c;margin:6px 0}
.gdj-btns{display:flex;gap:8px;margin-top:8px}.gdj-btn{border:1.5px solid #cbd5e1;background:#fff;border-radius:10px;padding:8px 14px;font-size:14px;font-weight:800;cursor:pointer;font-family:inherit;min-height:40px}
.gdj-btn.main{background:#2B7A78;border-color:#2B7A78;color:#fff}.gdj-btn[disabled]{opacity:.5;cursor:default}.gdj-btn.sm{padding:4px 10px;min-height:30px;font-size:13px}
.gdj-undo{font-size:13px;font-weight:700;margin:8px 0;display:flex;align-items:center;gap:8px}
.gdj-sent{margin:12px 0;border-radius:12px;background:#fff;padding:8px 10px;box-shadow:0 2px 10px rgba(43,122,120,.12)}
.gdj-sent summary{font-weight:800;font-size:14px;cursor:pointer}
.gdj-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:7px 0;border-top:1px solid #e2e8f0}.gdj-row.done{opacity:.7}
.gdj-rt{flex:1 1 160px;min-width:0;font-size:14px;font-weight:700}.gdj-sub{display:block;font-size:12px;font-weight:600;color:#92400e}
.gdj-x{border:none;background:#f1f5f9;border-radius:50%;width:32px;height:32px;font-size:14px;cursor:pointer;flex-shrink:0}`;
function style(){try{if(typeof document==="undefined"||document.getElementById("gdj-style"))return;const s=document.createElement("style");s.id="gdj-style";s.textContent=GJ_CSS;document.head.appendChild(s);}catch(e){}}

window.HA_GARDEN_JOBS={start,stop,lineHTML,listHTML,sync,refOf,okPath};   // okPath: garden.js put()'s check for garden/jobs
Object.assign(window,{gdjSend,gdjTo,gdjSet,gdjCancel,gdjSave,gdjTake,gdjUndo});
window._gjTest={OK:GJ_OK,okPath,put,sendUp,takeUp,plan,refOf,factsOf,lineOk,jobRecOk,copyRecOk,kidRecOk,evRecOk,stateOf,
  data:()=>J,copies:()=>C,pending:()=>pend,msg:()=>msg,form:()=>form,last:()=>last,watching:()=>Object.keys(W),
  setData:(j,c)=>{J=clone(j||{});jOk=true;Object.keys(C).forEach(k=>delete C[k]);Object.assign(C,clone(c||{}));},
  setCtx:c=>{ctx=c||null;},reset:()=>{stop();J={};jOk=false;last=null;Object.keys(pend).forEach(k=>delete pend[k]);Object.keys(lines).forEach(k=>delete lines[k]);}};
})();

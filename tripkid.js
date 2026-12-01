// 🧳 Kids' Corner ▸ Our trip — the kids' side of the Trip planner (slice 5; her ask 2026-11-30: "what the kids would need to pack …
// its own checklist for the kids"; her answers 11/30: the tablets ARE coming · the littlest one gets a picture list done with Mom).
// Design: DESIGN_trip_planner_2026-11-30.md §3.1 (the tile), §3.4 "How a kid packs", §3.5 (a kid's jobs), §3.14 (data), §4.
// TRIPKID_FILE — loaded lazily by index.html's TRIPKID block the first time a kid taps 🧳 Our trip. NOTHING here runs at app start.
//
// THREE DOORS IN (plus tripKidStop):
//   tripKidTile(k, vac)      — the Kids' Corner tile (see "the 🧳 Our trip tile" below).
//   tripKidPageHTML(k, vac?) — Kids' Corner. vac = the near breaks, soonest first (a list from tkVac(), one {id,…} or an id; tkVac()
//                              when left out). The SOONEST of them with a trip for this kid wins. Reads trips/list ONCE to find the
//                              trip for that break that Mom opened to the kids (kids:true, not 📜 over) with this kid in `who`,
//                              builds ctx itself (the kids' small shell: the break from calendarData.vacations, the band from the
//                              Family grade — the same rule as trips.js), then draws. No trip → the page says so kindly.
//   renderTripKid(el, ctx)   — the §4 part call, ctx = {tid, trip, days:{start,end,home,n}, people, role:"kid", me, redraw}.
//                              Any role but "kid" → el emptied, nothing read. (Trip mode's kid face can call this later.)
//
// READS (only while the page is open; all stop on ← Back, another kid, another tab):
//   trips/list                once, on open (to find the trip)        trips/pack/<tid>/<me>   listener — THIS kid's own list only
//   trips/jobs/<tid>          listener — only jobs whose who = this kid are ever shown
//   The TILE (tripKidTile, only when index.html saw a break near): trips/list + this kid's pack + the jobs, each ONCE, at most once a
//   minute while Kids' Corner draws — the way SEASONJOBS counts ✨ Our plans jobs. Never a listener.
//   NEVER: trips/pack/<tid>/family, anyone else's list, trips/money, trips/spend, trips/card, tripSecret.
//
// WRITES — put(up): ONE multi-path update, refused whole unless EVERY path is one of these, and sent only when db && !_dryRun():
//   trips/pack/<tid>/<me>/<id>/st     the kid's own steps: have|buy → bed ("It's on my bed") · ok → in ("It's in my bag")
//                                     and undo: bed → have|buy · in → bed. A kid NEVER writes "ok" (that is Mom's or Dad's Checked,
//                                     in trippack.js) — so undoing "in my bag" sends it back to the bed for a grown-up to check again.
//   trips/pack/<tid>/<me>/<id>/back   true | null   🏠 Pack to go home (from the trip's last two days on, the same rule as trippack.js)
//   trips/pack/<tid>/<me>/<id>        a NEW row of their own {t, emoji, n, bag, st:"have", own:true} (bands middle/upper only),
//                                     or null = take off a row THEY added, while it is not on the bed yet
//   trips/jobs/<tid>/<id>/done        today | null — only a job whose who is this kid.
//   trips/jobs/<tid>/<id>/bid         ⭐ TRIPSTARS (her yes 2026-11-30): ONLY in the same update as that job's own done — a new entry on
//                                     the tick of a job that holds none, null on the un-tick. The pay rule and the bank call are
//                                     tripjobs.js's tripJobPay / tripJobBank (one rule for both doors); this file loads tripjobs.js for
//                                     them — code only, it reads nothing — and a job tap waits until it is here.
//
// SLOTS (TPC_SLOTS, slice 10): other files' kid views, each {id, file, fn, stop?} — #tpc-<id> under the page, lazy-loaded the same way
// (the file is asked for once, cache-busted on the live site; then fn(el, ctx) with this kid's ctx). A file that isn't there, or a
// part that draws nothing, leaves an empty spot and no trace. stop = that file's own "drop your listeners" call, made when this page
// stops (skipped when it isn't there). 💰 money → tripmoney.js · 🚗 the road → tripdrive.js · 📓 the book → tripbook.js.
(function(){
"use strict";
const TPC_T_MAX=60, TPC_OWN_MAX=20;
const TPC_COMFORT=/comfort|lovey|blank(et|ie)|stuffed|teddy|charger|cord|battery/i;   // 🏠 Pack to go home: these first (as trippack.js)
const DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
let tcK=null, tcVac=null, tcTok=0, tcState="idle", tcCorner=false, tcCtx=null, tcEl=null;
let tcPack={}, tcPackOk=false, tcJobs={}, tcJobsOk=false, tcPR=null, tcPF=null, tcJR=null, tcJF=null;
let tcView="", tcAdd=null, tcAsk=null, tcFrom={}, tcTry={}, tcSeq=0;
const TPC_SLOTS=[{id:"money",file:"tripmoney.js",fn:"renderTripMoney",stop:"tpmStop"},{id:"road",file:"tripdrive.js",fn:"renderTripDrive",stop:"tripDriveKidLeave"},
  {id:"book",file:"tripbook.js",fn:"renderTripBook",stop:"tripBookLeave"}];
const tcN={};   // kid|trip → {n, at}: the tile's count
let tcList=null, tcListAt=0, tcListBusy=false;   // trips/list as the tile last read it (once a minute at most)

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function jq(s){return esc(String(s==null?"":s).replace(/\\/g,"\\\\").replace(/'/g,"\\'"));}
function today(){return (typeof _todayStr==="function")?_todayStr():new Date().toISOString().slice(0,10);}
function dry(){return typeof _dryRun==="function"&&_dryRun();}
function hasDb(){return typeof db!=="undefined"&&!!db;}
function live(){return hasDb()&&!dry();}
function toast(m){try{if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}
function isIso(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||""));}
function dOf(iso){const p=String(iso).split("-");return Date.UTC(+p[0],+p[1]-1,+p[2],12);}
function addDays(iso,n){return new Date(dOf(iso)+n*864e5).toISOString().slice(0,10);}
function daysTo(a,b){return Math.round((dOf(b)-dOf(a))/864e5);}
function fmtDay(iso){if(!isIso(iso))return "";const d=new Date(dOf(iso));return DOW[d.getUTCDay()]+" "+MON[d.getUTCMonth()]+" "+d.getUTCDate();}
function okId(s){return /^[A-Za-z0-9_-]{1,64}$/.test(String(s||""));}
function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}
function setIn(o,keys,v){let c=o;for(let i=0;i<keys.length-1;i++){if(!c[keys[i]]||typeof c[keys[i]]!=="object")c[keys[i]]={};c=c[keys[i]];}const k=keys[keys.length-1];if(v===null||v===undefined)delete c[k];else c[k]=clone(v);}
function rid(){tcSeq=(tcSeq+1)%1296;return "p"+Date.now().toString(36)+tcSeq.toString(36).padStart(2,"0")+Math.random().toString(36).slice(2,5);}   // sorts last, like trippack.js

// ── the kids' small shell: the break, the roster, the band (same rule as trips.js bandOf) ──
function roster(){try{return (typeof ROSTER_DEF!=="undefined"&&Array.isArray(ROSTER_DEF))?ROSTER_DEF:[];}catch(e){return [];}}
function isKid(k){return okId(k)&&roster().some(r=>r.id===k);}
function gradeKey(k){
  try{if(typeof nbLevelGrade==="function"){const lv=nbLevelGrade(k.id);if(lv&&lv.key)return String(lv.key);}}catch(e){}
  const g=String(k.grade==null?"":k.grade).trim();if(!g)return "";
  if(/^pre-?\s*k/i.test(g))return "PreK";if(/^k$|^kinder/i.test(g))return "K";
  const m=g.match(/^(\d{1,2})(?!\d)/);return m&&+m[1]>=1&&+m[1]<=12?String(+m[1]):"";
}
function bandOf(k){const g=gradeKey(k);if(g==="PreK"||g==="K")return "little";if(g){const n=+g;return n<=2?"early":n<=5?"middle":"upper";}return k.schoolAge===false?"little":"middle";}
function adultName(id){const fb=id==="mom"?"Mom":"Dad";try{return typeof haAdult==="function"?(haAdult(id,fb)||fb):fb;}catch(e){return fb;}}
function peopleOf(t){const w=(t&&t.who)||{};return roster().map(k=>({id:k.id,name:k.name,kind:"kid",band:bandOf(k)}))
  .concat([{id:"mom",name:adultName("mom"),kind:"mom"},{id:"dad",name:adultName("dad"),kind:"dad"}]).filter(p=>w[p.id]===true);}
function daysOfVac(id){
  let v=null;try{v=(typeof calendarData!=="undefined"&&calendarData&&calendarData.vacations||{})[id];}catch(e){}
  if(!v||!isIso(v.start))return {start:null,end:null,home:null,n:0};
  const end=isIso(v.end)&&v.end>=v.start?v.end:v.start;
  return {start:v.start,end,home:isIso(v.home)?v.home:end,n:daysTo(v.start,end)+1};
}
function pickTrip(L,vid,k){   // the trip for this break that Mom opened to the kids, with this kid going
  return Object.keys(L||{}).sort().find(id=>{const t=L[id];return okId(id)&&t&&typeof t==="object"&&t.vac===vid&&t.kids===true&&!t.closed&&t.who&&t.who[k]===true;})||null;
}
function vids(vac){   // the near breaks index.html handed over ({id, s:days to start, e:days to end}), a single one, or an id → ids, soonest first
  const L=(Array.isArray(vac)?vac:(vac==null?[]:[vac])).slice(),r=v=>{const e=v&&typeof v==="object"?+v.e:NaN;return isNaN(e)?0:(e<0?99-e:e);};   // on/coming by end day, then just over
  return L.map((v,i)=>({v,i})).sort((a,b)=>r(a.v)-r(b.v)||a.i-b.i).map(o=>o.v&&typeof o.v==="object"?o.v.id:o.v).filter(okId);
}
function pickNear(L,ids,k){   // the SOONEST near break that has a trip open to this kid → {tid, vid}; a break with no trip is skipped
  for(const vid of ids){const tid=pickTrip(L,vid,k);if(tid)return {tid,vid};}
  return null;
}
function ctxOf(tid,t,k,vid){return {tid,trip:clone(t),days:daysOfVac(vid),people:peopleOf(t),role:"kid",me:k,redraw:paint};}
function me(){return tcCtx?(tcCtx.people||[]).find(p=>p.id===tcCtx.me)||{id:tcCtx.me,name:"",band:"middle"}:null;}
function band(){const p=me();return (p&&p.band)||"middle";}
function canAdd(){const b=band();return b==="middle"||b==="upper";}

// ── listening: only while the page is open ──
function gone(){
  if(tcCorner){try{if(typeof tab!=="undefined"&&tab!=="kids")return true;}catch(e){}return false;}
  return !!tcEl&&tcEl.isConnected===false;
}
function look(){   // Kids' Corner: find the trip, once
  const k=tcK,ids=String(tcVac||"").split(",").filter(okId),tok=++tcTok;   // tcVac = the near break ids, soonest first, joinedtcState="looking";
  if(!ids.length){tcState="none";return;}
  if(!hasDb()){tcState="err";return;}
  let p;try{p=db.ref("trips/list").once("value");}catch(e){tcState="err";return;}
  Promise.resolve(p).then(s=>{
    if(tok!==tcTok)return;const L=(s&&s.val&&s.val())||{},got=pickNear(L,ids,k);
    if(!got){tcState="none";paint();return;}
    tcList=L;tcListAt=Date.now();start(ctxOf(got.tid,L[got.tid],k,got.vid));paint();mountSlots();
  },()=>{if(tok!==tcTok)return;tcState="err";paint();});
}
function start(ctx){
  const same=tcCtx&&tcCtx.tid===ctx.tid&&tcCtx.me===ctx.me;
  if(!same){dropData();}
  tcCtx=ctx;tcState="ok";
  if(same&&tcPR)return;
  if(!hasDb()){tcPackOk=tcJobsOk=true;return;}
  const c=ctx,key=c.tid+"/"+c.me,mine=()=>tcCtx&&tcCtx.tid+"/"+tcCtx.me===key;
  tcPR=db.ref("trips/pack/"+c.tid+"/"+c.me);tcPF=s=>{if(!mine())return;if(gone())return stop();tcPack=(s&&s.val())||{};tcPackOk=true;count();paint();};
  tcPR.on("value",tcPF);
  tcJR=db.ref("trips/jobs/"+c.tid);tcJF=s=>{if(!mine())return;if(gone())return stop();tcJobs=(s&&s.val())||{};tcJobsOk=true;count();paint();};
  tcJR.on("value",tcJF);
}
function dropData(){
  if(tcPR){try{tcPR.off("value",tcPF);}catch(e){}}if(tcJR){try{tcJR.off("value",tcJF);}catch(e){}}
  tcPR=tcPF=tcJR=tcJF=null;tcPack={};tcJobs={};tcPackOk=tcJobsOk=false;tcFrom={};tcAdd=null;tcAsk=null;tcView="";
}
function stop(){
  const had=!!tcCtx;dropData();tcCtx=null;tcK=null;tcVac=null;tcTok++;tcState="idle";tcEl=null;tcCorner=false;
  if(had)TPC_SLOTS.forEach(S=>{if(!tcTry[S.id]||!S.stop)return;try{if(typeof window[S.stop]==="function")window[S.stop]();}catch(e){}});
}

// ── what the kid sees, worked out (never stored) ──
function stOf(r){return ["buy","have","bed","ok","in"].indexOf(r&&r.st)>=0?r.st:"have";}
function rows(){const L=tcPack||{};return Object.keys(L).sort().filter(id=>okId(id)&&L[id]&&typeof L[id]==="object").map(id=>({id,r:L[id]}));}
function row(id){const r=(tcPack||{})[id];return r&&typeof r==="object"?r:null;}
function D(d){return d||(tcCtx&&tcCtx.days)||{};}
function homeOffered(d){d=D(d);return isIso(d.end)&&today()>=addDays(d.end,-1);}
function view(){if(!homeOffered())return "go";return tcView==="go"?"go":"home";}
function homeRows(){const R=rows().filter(x=>stOf(x.r)!=="buy"),top=x=>(TPC_COMFORT.test(x.r.t||"")?0:1);
  return R.map((x,i)=>({x,i})).sort((a,b)=>top(a.x)-top(b.x)||a.i-b.i).map(o=>o.x);}
function waiting(r){const s=stOf(r);return s==="have"||s==="buy"||s==="ok";}   // the kid's move is next
function homeDay(d){d=D(d);return isIso(d.home)?d.home:(isIso(d.end)?d.end:"");}
function nDays(v){const n=Math.floor(+v);return n>0?Math.min(n,365):0;}
function due(j,d){   // tripjobs.js's tripJobDue — the one rule (before · door · 🧳 trip · home), never stored, from the trip's days
  if(typeof window.tripJobDue==="function")return window.tripJobDue(j,D(d));
  if(j&&j.kind==="trip"){loadRule(null);return "";}   // a 🧳 trip job waits for the rule (fetched once, code only); then it paints
  const s=D(d).start;if(!j||!isIso(s))return "";   // until tripjobs.js is here: the same answers, so the Corner's count and the first draw work
  if(j.kind==="door")return s;
  if(j.kind==="home"){const h=homeDay(d);return h?addDays(h,nDays(j.days)):"";}
  return addDays(s,-nDays(j.days));
}
function myJobs(){
  const k=tcCtx&&tcCtx.me,J=tcJobs||{};if(!k)return [];
  return Object.keys(J).filter(id=>okId(id)&&J[id]&&typeof J[id]==="object"&&J[id].who===k&&J[id].t)
    .map(id=>({id,j:J[id],on:due(J[id])})).filter(x=>x.on).sort((a,b)=>a.on<b.on?-1:a.on>b.on?1:String(a.j.t).localeCompare(String(b.j.t)));
}
function countOf(packObj,jobsObj,k,d){   // the tile's number: jobs due today (or missed) + rows waiting for this kid
  const t=today(),home=homeOffered(d);let n=0;
  Object.keys(packObj||{}).forEach(id=>{const r=packObj[id];if(!r||typeof r!=="object")return;if(home?(stOf(r)!=="buy"&&!r.back):waiting(r))n++;});
  Object.keys(jobsObj||{}).forEach(id=>{const j=jobsObj[id];if(j&&j.who===k&&!j.done){const on=due(j,d);if(on&&on<=t)n++;}});
  return n;
}
function count(){if(tcCtx&&tcPackOk&&tcJobsOk)tcN[tcCtx.me+"|"+tcCtx.tid]={n:countOf(tcPack,tcJobs,tcCtx.me),at:Date.now()};}
function cnt(r){const n=Math.floor(+r.n);return n>1?Math.min(n,99):1;}
function txt(r){const t=String(r.t||"").trim();return cnt(r)>1&&/^[A-Z][a-z]/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;}   // "6 shirts"
function words(r){return cnt(r)>1?cnt(r)+" "+txt(r):txt(r);}
function countdown(d){
  d=D(d);const t=today();if(!isIso(d.start))return "";
  if(t<d.start){const n=daysTo(t,d.start);return n===1?"1 sleep":n+" sleeps";}
  if(t<=d.end)return "Day "+(daysTo(d.start,t)+1)+" of "+d.n;
  return "Home again";
}
function dayWords(iso){const t=today();if(iso===t)return "Today";if(iso===addDays(t,1))return "Tomorrow";if(iso<t)return "From "+fmtDay(iso);return fmtDay(iso);}

// ── the one write door ──
function okUp(up){
  const c=tcCtx,P=Object.keys(up||{});if(!c||!P.length||!okId(c.tid)||!okId(c.me))return false;
  const pk="trips/pack/"+c.tid+"/"+c.me+"/",jb="trips/jobs/"+c.tid+"/";
  return P.every(p=>{
    const v=up[p];
    if(p.indexOf(pk)===0){
      const a=p.slice(pk.length).split("/"),id=a[0];if(!okId(id)||a.length>2)return false;const r=row(id);
      if(a.length===1){
        if(v===null)return !!r&&r.own===true&&(stOf(r)==="have"||stOf(r)==="buy");
        if(r||!canAdd()||!v||typeof v!=="object")return false;
        const ks=Object.keys(v);if(ks.some(x=>["t","emoji","n","bag","st","own"].indexOf(x)<0))return false;
        return v.own===true&&v.st==="have"&&typeof v.t==="string"&&!!v.t.trim()&&v.t.length<=TPC_T_MAX&&(v.bag==="case")&&+v.n>=1&&+v.n<=99;
      }
      if(!r)return false;const s=stOf(r);
      if(a[1]==="st"){
        if(v==="bed")return s==="have"||s==="buy"||s==="in";
        if(v==="in")return s==="ok";
        if(v==="have"||v==="buy")return s==="bed";
        return false;   // "ok" (Checked) is never the kid's — nor anything else
      }
      if(a[1]==="back")return (v===true||v===null)&&s!=="buy";
      return false;
    }
    if(p.indexOf(jb)===0){
      const a=p.slice(jb.length).split("/"),j=(tcJobs||{})[a[0]];
      if(a.length!==2||!okId(a[0])||!j||j.who!==c.me)return false;
      if(a[1]==="done")return v===null||v===today();
      if(a[1]==="bid"){const dn=up[jb+a[0]+"/done"];   // ⭐ only together with its own done: a new entry on the tick (never a 2nd), null on the un-tick
        return dn===today()?(!j.done&&!j.bid&&typeof v==="string"&&v.length>0&&v.length<60):(dn===null&&v===null);}
      return false;
    }
    return false;
  });
}
function put(up){
  if(!okUp(up)){try{console.warn("tripkid: refused a write that isn't this kid's own",Object.keys(up||{}));}catch(e){}return false;}
  Object.keys(up).forEach(p=>{const a=p.split("/");if(a[1]==="pack")setIn(tcPack,a.slice(4),up[p]);else setIn(tcJobs,a.slice(3),up[p]);});   // this device sees it now
  if(live())db.ref().update(up);
  count();return true;
}
function one(id,f,v){const up={};up["trips/pack/"+tcCtx.tid+"/"+tcCtx.me+"/"+id+(f?"/"+f:"")]=v;return put(up);}

// ── drawing ──
const TPC_CSS=`.tpc-page{max-width:720px;margin:0 auto;padding:10px 12px 30px;font-family:'DM Sans',sans-serif;color:#1f2937}
.tpc-back{padding:10px 14px;border-radius:14px;border:2px solid #2B7A78;background:#fff;color:#2B7A78;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit}
.tpc-head{margin:12px 0 6px;padding:14px;border-radius:18px;background:linear-gradient(135deg,#2B7A78,#3AAFA9);color:#fff}
.tpc-name{font-family:'Fraunces',serif;font-size:24px;font-weight:700}.tpc-cd{font-size:18px;font-weight:800;margin-top:2px}
.tpc-sec{margin-top:16px}.tpc-h{font-size:19px;font-weight:800;margin:6px 0}.tpc-h2{font-size:15px;font-weight:800;margin:12px 0 4px;color:#475569}
.tpc-prog{font-size:15px;font-weight:700;color:#2B7A78;margin:2px 0 8px}.tpc-msg{padding:24px;text-align:center;color:#64748b;font-size:16px;font-weight:600}
.tpc-row{display:flex;align-items:center;gap:8px;background:#fff;border-radius:14px;padding:10px;margin:6px 0;box-shadow:0 2px 10px rgba(43,122,120,.12)}
.tpc-row.done{opacity:.6}.tpc-em{font-size:28px;width:40px;text-align:center;flex-shrink:0}.tpc-t{flex:1;min-width:0;font-size:17px;font-weight:700}
.tpc-t small{display:block;font-size:13px;font-weight:600;color:#64748b}.tpc-n{font-size:22px;font-weight:900;color:#2B7A78}
.tpc-go{border:none;border-radius:12px;padding:10px 12px;font-size:14px;font-weight:800;background:#2B7A78;color:#fff;cursor:pointer;font-family:inherit}
.tpc-go.on{background:#DEF2F1;color:#2B7A78}.tpc-wait{font-size:13px;font-weight:700;color:#b45309;text-align:right;max-width:130px}
.tpc-sm{border:1.5px solid #cbd5e1;background:#fff;border-radius:10px;padding:6px 8px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;color:#475569}
.tpc-say{border:none;background:#FEF3C7;border-radius:50%;width:44px;height:44px;font-size:22px;cursor:pointer;flex-shrink:0}
.tpc-chips{display:flex;gap:6px;margin:6px 0}.tpc-chip{flex:1;padding:9px;border-radius:20px;border:2px solid #2B7A78;background:#fff;color:#2B7A78;font-weight:800;font-size:14px;cursor:pointer;font-family:inherit}
.tpc-chip.on{background:#2B7A78;color:#fff}.tpc-in{flex:1;padding:10px;border-radius:12px;border:2px solid #cbd5e1;font-size:16px;font-family:inherit}
.tpc-next{border:3px solid #2B7A78;border-radius:20px;padding:14px;margin:8px 0;background:#F0FBFA;text-align:center}
.tpc-next .tpc-em{font-size:64px;width:auto}.tpc-next .tpc-t{font-size:24px}.tpc-next .tpc-go{font-size:18px;padding:14px 18px;margin-top:8px}
.tpc-little .tpc-row{flex-wrap:wrap}.tpc-little .tpc-em{font-size:40px;width:54px}.tpc-little .tpc-t{font-size:20px;min-width:calc(100% - 130px)}
.tpc-little .tpc-go{font-size:16px;padding:12px 14px;flex:1}.tpc-little .tpc-wait{flex:1;max-width:none;text-align:left;font-size:15px}
.tpc-star{font-weight:800;color:#b45309;font-size:14px;margin-left:4px}`;
function style(){try{if(document.getElementById("tpc-style"))return;const s=document.createElement("style");s.id="tpc-style";s.textContent=TPC_CSS;document.head.appendChild(s);}catch(e){}}
function sayBtn(id){return band()==="little"&&typeof mastSpeak==="function"?'<button class="tpc-say" aria-label="Read it to me" onclick="tpcSay(\''+jq(id)+'\')">🔊</button>':"";}
function rowHTML(x,o){
  const r=x.r,s=stOf(r),I=jq(x.id);o=o||{};
  let act;
  if(o.home)act='<button class="tpc-go'+(r.back?" on":"")+'" onclick="tpcTap(\''+I+'\')">'+(r.back?"✓ Back in my bag":"☐ Back in my bag")+"</button>";
  else if(s==="have"||s==="buy")act='<button class="tpc-go" onclick="tpcTap(\''+I+'\')">🛏 It’s on my bed</button>';
  else if(s==="bed")act='<span class="tpc-wait">Waiting for a grown-up to check</span><button class="tpc-sm" onclick="tpcUndo(\''+I+'\')">↩ Undo</button>';
  else if(s==="ok")act='<button class="tpc-go" onclick="tpcTap(\''+I+'\')">👍 Checked! It’s in my bag</button>';
  else act='<span class="tpc-go on">✓ In my bag</span><button class="tpc-sm" onclick="tpcUndo(\''+I+'\')">↩ Undo</button>';
  let sub="";if(r.note)sub+=esc(r.note);if(!o.home&&s==="buy")sub+=(sub?" · ":"")+"🛒 Not bought yet";if(r.own)sub+=(sub?" · ":"")+"✋ I added this";
  let del="";if(!o.home&&r.own&&(s==="have"||s==="buy"))del=tcAsk===x.id?'<button class="tpc-sm" onclick="tpcDel(\''+I+'\')">Yes, take it off</button><button class="tpc-sm" onclick="tpcKeep()">Keep it</button>':'<button class="tpc-sm" aria-label="Take it off" onclick="tpcDel(\''+I+'\')">✕</button>';
  const lead=cnt(r)>1?'<span class="tpc-n">'+cnt(r)+"</span> "+esc(txt(r)):esc(txt(r));
  return '<div class="tpc-row'+((o.home?r.back:s==="in")?" done":"")+'"><span class="tpc-em">'+esc(r.emoji||"▫️")+'</span><span class="tpc-t">'+lead+(sub?"<small>"+sub+"</small>":"")+"</span>"+sayBtn(x.id)+act+del+"</div>";
}
function nextHTML(R){   // the little one's "one at a time": the next thing to find, big
  const x=R.find(y=>!y.r.last&&waiting(y.r))||R.find(y=>waiting(y.r));if(!x)return "";
  const r=x.r,s=stOf(r),I=jq(x.id);
  return '<div class="tpc-next"><div class="tpc-h2" style="margin:0">Next</div><div class="tpc-em">'+esc(r.emoji||"▫️")+'</div><div class="tpc-t">'+esc(words(r))+"</div>"+sayBtn(x.id)
    +'<div><button class="tpc-go" onclick="tpcTap(\''+I+'\')">'+(s==="ok"?"👍 It’s in my bag":"🛏 It’s on my bed")+"</button></div></div>";
}
function packHTML(){
  let h='<div class="tpc-sec"><div class="tpc-h">🎒 My packing</div>';
  if(!tcPackOk)return h+'<div class="tpc-msg">Opening…</div></div>';
  const R=rows(),home=homeOffered(),v=view();
  if(home)h+='<div class="tpc-chips"><button class="tpc-chip'+(v==="go"?" on":"")+'" onclick="tpcView(\'go\')">🎒 Packing</button><button class="tpc-chip'+(v==="home"?" on":"")+'" onclick="tpcView(\'home\')">🏠 Pack to go home</button></div>';
  if(v==="home"){
    const H=homeRows();if(!H.length)return h+'<div class="tpc-msg">Nothing on your list yet.</div></div>';
    return h+'<div class="tpc-prog">'+H.filter(x=>x.r.back).length+" of "+H.length+" back in my bag</div>"+H.map(x=>rowHTML(x,{home:true})).join("")+"</div>";
  }
  if(!R.length)h+='<div class="tpc-msg">Your list isn’t ready yet. A grown-up will make it.</div>';
  else{
    h+='<div class="tpc-prog">'+R.filter(x=>stOf(x.r)==="in").length+" of "+R.length+" in my bag</div>";
    if(band()==="little")h+=nextHTML(R);
    const main=R.filter(x=>!x.r.last),am=R.filter(x=>x.r.last);
    h+=main.map(x=>rowHTML(x)).join("");
    if(am.length)h+='<div class="tpc-h2">⏰ The morning we leave</div>'+am.map(x=>rowHTML(x)).join("");
  }
  if(canAdd()){
    if(tcAdd!==null)h+='<div class="tpc-row"><input id="tpc-add" class="tpc-in" maxlength="'+TPC_T_MAX+'" placeholder="What is it?" value="'+esc(tcAdd)+'" oninput="tpcAddSet(this.value)"><button class="tpc-go" onclick="tpcAddSave()">Add</button><button class="tpc-sm" onclick="tpcAddCancel()">Cancel</button></div>';
    else if(R.filter(x=>x.r.own).length<TPC_OWN_MAX)h+='<button class="tpc-chip" style="width:100%;margin-top:6px" onclick="tpcAddOpen()">＋ Add my own thing</button>';
  }
  return h+"</div>";
}
function jobsHTML(){
  if(!tcJobsOk)return "";
  const L=myJobs(),t=today();if(!L.length)return "";if(!rule())loadRule(null);
  const now=L.filter(x=>!x.j.done&&x.on<=t),soon=L.filter(x=>!x.j.done&&x.on>t),done=L.filter(x=>x.j.done);
  const one=x=>{const j=x.j,I=jq(x.id),sx=rule()&&typeof window.tripJobStarText==="function"?window.tripJobStarText(j):"",st=sx?'<span class="tpc-star">'+esc(sx)+"</span>":"";
    return '<div class="tpc-row'+(j.done?" done":"")+'"><span class="tpc-em">🧹</span><span class="tpc-t">'+esc(j.t)+st+"<small>"+esc(dayWords(x.on))+'</small></span><button class="tpc-go'+(j.done?" on":"")+'" onclick="tpcJob(\''+I+'\')">'+(j.done?"✓ Done":"☐ Done")+"</button></div>";};
  let h='<div class="tpc-sec"><div class="tpc-h">🧹 My jobs</div>';
  if(now.length)h+=now.map(one).join("");else h+='<div class="tpc-prog">Nothing to do today.</div>';
  if(soon.length)h+='<div class="tpc-h2">Coming up</div>'+soon.map(one).join("");
  if(done.length)h+='<div class="tpc-h2">Done</div>'+done.map(one).join("");
  return h+"</div>";
}
function body(){
  let h=tcCorner?'<button class="tpc-back" onclick="tpcBack()">← Back</button>':"";
  if(tcState==="looking"||tcState==="idle")return h+'<div class="tpc-msg">Opening…</div>';
  if(tcState==="err")return h+'<div class="tpc-msg">Couldn’t open it — check the internet and try again.</div>';
  if(tcState==="none")return h+'<div class="tpc-msg">🧳 No trip for you to see yet.<br>When a grown-up gets it ready, it will be right here.</div>';
  const t=(tcCtx&&tcCtx.trip)||{},cd=countdown();
  h+='<div class="tpc-head"><div class="tpc-name">'+esc(t.emoji||"🧳")+" "+esc(t.name||"Our trip")+"</div>"+(cd?'<div class="tpc-cd">'+esc(cd)+"</div>":"")+"</div>";
  return h+packHTML()+jobsHTML();
}
function wrap(){
  return '<div id="tpc-root" class="tpc-page'+(tcCtx&&band()==="little"?" tpc-little":"")+'"><div id="tpc-main">'+body()+"</div>"
    +TPC_SLOTS.map(S=>'<div id="tpc-'+S.id+'"></div>').join("")+'</div>';   // each slot's kid view draws in its own spot, or nothing does
}
function keepFocus(){
  let had=false,pos=0;try{const a=document.activeElement;if(a&&a.id==="tpc-add"){had=true;pos=a.selectionStart||String(a.value||"").length;}}catch(e){}
  return ()=>{if(!had)return;setTimeout(()=>{try{const e=document.getElementById("tpc-add");if(e&&document.activeElement!==e){e.focus();e.setSelectionRange(pos,pos);}}catch(x){}},0);};
}
function paint(){
  if(gone()){stop();return;}
  let e=null;try{e=document.getElementById("tpc-main");}catch(x){}if(!e)return;
  const back=keepFocus();e.innerHTML=body();back();
  try{const r=document.getElementById("tpc-root");if(r&&r.className!=null)r.className="tpc-page"+(tcCtx&&band()==="little"?" tpc-little":"");}catch(x){}
}
function mountSlots(){TPC_SLOTS.forEach(mountSlot);}
function mountSlot(S){   // one slot: call its kid view if it can be had; it decides whether to draw anything
  const c=tcCtx;let el=null;try{el=document.getElementById("tpc-"+S.id);}catch(e){}
  if(!c||tcState!=="ok"||!el)return;
  if(typeof window[S.fn]==="function"){try{window[S.fn](el,c);}catch(e){el.innerHTML="";}return;}
  if(tcTry[S.id])return;tcTry[S.id]=true;
  try{const s=document.createElement("script");s.src=(typeof location!=="undefined"&&/github\.io$/.test(location.hostname))?(S.file+"?v="+Date.now()):S.file;
    s.onload=()=>{if(tcCtx)mountSlot(S);};s.onerror=()=>{};document.head.appendChild(s);}catch(e){}
}

// ── the doors ──
window.tripKidPageHTML=function(k,vac){
  if(!isKid(k))return "";
  if(vac==null){try{vac=typeof tkVac==="function"?tkVac():null;}catch(e){vac=null;}}   // the near breaks (index.html TRIPKID)
  const key=vids(vac).join(",");
  if(!tcCorner||tcK!==k||tcVac!==key){stop();tcK=k;tcVac=key||null;tcCorner=true;look();}
  style();const back=keepFocus();back();   // a Corner redraw while the kid types keeps the box
  setTimeout(()=>{try{mountSlots();}catch(e){}},0);
  return wrap();
};
window.renderTripKid=function(el,ctx){
  if(!el)return;
  if(!ctx||ctx.role!=="kid"||!okId(ctx.tid)||!okId(ctx.me)){el.innerHTML="";if(tcEl===el)stop();return;}
  if(tcCorner)stop();
  tcEl=el;start(ctx);style();el.innerHTML=wrap();mountSlots();
};
window.tripKidStop=stop;
// ── the 🧳 Our trip tile (drawn here so index.html stays small). index.html's TRIPKID block calls this ONLY when a break is near
// (calendarData.vacations, in memory); here the tile shows only if a trip for that break is open to the kids with this kid going —
// so a plain break (no trip) never shows a tile. Reads, once a minute at most while Kids' Corner draws (the SEASONJOBS way, never a
// listener): trips/list, then this kid's own trips/pack/<tid>/<k> and trips/jobs/<tid> for the "N to do" count.
function bump(){try{if(typeof tab!=="undefined"&&tab==="kids"&&typeof renderAllSoon==="function")renderAllSoon();}catch(e){}}
function readList(){
  if(tcListBusy||!hasDb()||Date.now()-tcListAt<6e4)return;tcListBusy=true;tcListAt=Date.now();
  try{db.ref("trips/list").once("value").then(s=>{tcListBusy=false;const was=JSON.stringify(tcList);tcList=(s&&s.val())||{};if(JSON.stringify(tcList)!==was)bump();},()=>{tcListBusy=false;});}
  catch(e){tcListBusy=false;}
}
function readCount(k,tid,vid){
  const key=k+"|"+tid,c=tcN[key];if(c&&Date.now()-c.at<6e4)return;
  tcN[key]={n:c?c.n:0,at:Date.now()};
  const days=daysOfVac(vid);let P=null,J=null;
  const fin=()=>{if(P===null||J===null)return;const n=countOf(P,J,k,days),w=(tcN[key]||{}).n;tcN[key]={n,at:Date.now()};if(n!==w)bump();};
  try{db.ref("trips/pack/"+tid+"/"+k).once("value").then(s=>{P=(s&&s.val())||{};fin();},()=>{});
    db.ref("trips/jobs/"+tid).once("value").then(s=>{J=(s&&s.val())||{};fin();},()=>{});}catch(e){}
}
window.tripKidTile=function(k,vac){
  const ids=vids(vac);if(!isKid(k)||!ids.length)return "";
  readList();if(!tcList)return "";   // not known yet → no tile until it is (it re-draws when the list arrives)
  const got=pickNear(tcList,ids,k);if(!got)return "";const tid=got.tid,vid=got.vid;
  const days=daysOfVac(vid),cd=countdown(days);if(!cd)return "";
  let n=0;
  if(tcCtx&&tcCtx.me===k&&tcCtx.tid===tid&&tcPackOk&&tcJobsOk)n=countOf(tcPack,tcJobs,k);
  else if(hasDb()){readCount(k,tid,vid);n=(tcN[k+"|"+tid]||{}).n||0;}
  let col="#2B7A78",big=false;try{col=(typeof KID_COLOR!=="undefined"&&KID_COLOR[k])||col;big=typeof kcLittle==="function"&&!!kcLittle(k);}catch(e){}
  return '<div style="display:flex;padding:8px 12px 0;max-width:640px;margin:0 auto"><button onclick="tkOpen(\''+jq(k)+'\')" style="flex:1;padding:'+(big?'10px':'7px')+' 6px;border-radius:20px;border:2px dashed '+esc(col)+';background:#fff;color:'+esc(col)+';font-size:'+(big?'15px':'13px')+';font-weight:800;cursor:pointer;font-family:inherit">'
    +"🧳 Our trip · "+esc(cd)+(n?" · "+n+" to do":"")+"</button></div>";
};

// ── the kid's taps ──
function tpcTap(id){
  const r=row(id);if(!tcCtx||!r)return;const s=stOf(r);
  if(view()==="home"){if(s!=="buy")one(id,"back",r.back?null:true);paint();return;}
  if(s==="have"||s==="buy"){if(one(id,"st","bed")){tcFrom[id]=s;toast("🛏 On your bed!");}}
  else if(s==="ok"){if(one(id,"st","in"))toast("🧳 In your bag!");}
  paint();
}
function tpcUndo(id){
  const r=row(id);if(!tcCtx||!r)return;const s=stOf(r);
  if(s==="bed"){one(id,"st",tcFrom[id]==="buy"?"buy":"have");delete tcFrom[id];}
  else if(s==="in")one(id,"st","bed");   // back to the bed: a grown-up checks it again (a kid never sets Checked)
  paint();
}
function tpcSay(id){
  const r=row(id);if(!r||typeof mastSpeak!=="function")return;const s=stOf(r);
  const tail=s==="bed"?"It is on your bed. A grown-up will check it.":s==="ok"?"Put it in your bag.":s==="in"?"It is in your bag.":"Put it on your bed.";
  try{mastSpeak(words(r)+". "+tail);}catch(e){}
}
function tpcJob(id){
  const j=(tcJobs||{})[id];if(!tcCtx||!j)return;
  if(!rule()){loadRule(id);return;}   // ⭐ the pay rule isn't here yet — this tap runs once it is
  const on=!j.done,P="trips/jobs/"+tcCtx.tid+"/"+id+"/",up={};up[P+"done"]=on?today():null;
  const d=window.tripJobPay(j,(tcCtx.people||[]).filter(p=>p&&p.kind==="kid").map(p=>p.id),on);let n=0;
  if(d&&!dry()){const t=Object.assign({},up);t[P+"bid"]=d.pay?"check":null;if(!okUp(t))return;   // checked FIRST, paid only if the write is allowed
    const f=window.tripJobBank(d);if("bid" in f){up[P+"bid"]=f.bid;if(f.bid)n=d.pay;}}
  if(put(up)&&on)toast(n?"⭐ +"+n+" — nice work!":"🧹 Nice work!");paint();
}
// ⭐ TRIPSTARS: tripjobs.js holds the one pay rule. Loaded once (code only), the first time this kid's jobs show or a job is tapped.
let tcRule=0,tcRuleTap=null,tcRuleAt=0;   // 1 = loading · when it last failed (a quiet re-try waits a minute; a tap tries now)
function rule(){return typeof window.tripJobPay==="function"&&typeof window.tripJobBank==="function";}
function loadRule(id){
  if(id)tcRuleTap=id;if(rule()||tcRule||(!id&&Date.now()-tcRuleAt<6e4))return;tcRule=1;
  try{const s=document.createElement("script");s.src=(typeof location!=="undefined"&&/github\.io$/.test(location.hostname))?("tripjobs.js?v="+Date.now()):"tripjobs.js";
    s.onload=()=>{tcRule=0;const w=tcRuleTap;tcRuleTap=null;if(!tcCtx||!rule())return;if(w)tpcJob(w);else paint();};
    s.onerror=()=>{tcRule=0;tcRuleAt=Date.now();const w=tcRuleTap;tcRuleTap=null;if(w)toast("Couldn’t do that just now — check the internet and try again.");};
    document.head.appendChild(s);}catch(e){tcRule=0;tcRuleTap=null;}
}
function tpcBack(){   // ← Back to the Corner: index.html's tkClose() clears the open page and calls tripKidStop()
  try{if(typeof tkClose==="function")tkClose();else stop();}catch(e){stop();}
  try{if(typeof renderAll==="function")renderAll();if(typeof scrollTo==="function")scrollTo(0,0);}catch(e){}
}
function tpcView(v){tcView=v==="go"?"go":"home";paint();}
function tpcAddOpen(){if(!canAdd())return;tcAdd="";paint();setTimeout(()=>{try{const e=document.getElementById("tpc-add");if(e)e.focus();}catch(x){}},0);}
function tpcAddSet(v){tcAdd=String(v==null?"":v).slice(0,TPC_T_MAX);}
function tpcAddCancel(){tcAdd=null;paint();}
function tpcAddSave(){
  if(!tcCtx||tcAdd===null)return;const t=String(tcAdd).trim().replace(/\s+/g," ").slice(0,TPC_T_MAX);if(!t)return;
  if(rows().some(x=>String(x.r.t||"").trim().toLowerCase()===t.toLowerCase())){toast("That one is on your list already.");return;}
  const id=rid();if(one(id,null,{t,emoji:"✋",n:1,bag:"case",st:"have",own:true})){tcAdd=null;toast("✋ Added");}
  paint();
}
function tpcDel(id){const r=row(id);if(!r||!r.own)return;if(tcAsk!==id){tcAsk=id;paint();return;}tcAsk=null;one(id,null,null);paint();}
function tpcKeep(){tcAsk=null;paint();}
Object.assign(window,{tpcBack,tpcTap,tpcUndo,tpcSay,tpcJob,tpcView,tpcAddOpen,tpcAddSet,tpcAddCancel,tpcAddSave,tpcDel,tpcKeep});
window._tpcTest={okUp,put,countOf,countdown,pickTrip,daysOfVac,bandOf,peopleOf,words,due,myJobs,homeOffered,
  age:()=>{tcListAt=0;Object.keys(tcN).forEach(k=>{tcN[k].at=0;});},state:()=>({k:tcK,vac:tcVac,st:tcState,ctx:tcCtx,pack:tcPack,jobs:tcJobs,corner:tcCorner,view:view()}),
  setData:(pack,jobs)=>{tcPack=pack||{};tcJobs=jobs||{};tcPackOk=tcJobsOk=true;count();},body,wrap};
})();

// gardenkid.js — 🌱 Kids' Corner ▸ Garden jobs: the kid's side of a garden job Mom sent (plan step 7).
// GARDENKID_START — PLAN_garden_2026-12-01.md §4.11 ("a kid's garden page in Kids' Corner with stars (held for your check where that
// kid's chores are). Kid-sized tags: water the pots, pick beans, hunt hornworms"), §4.13 gardenJobs/<kid>/<id>. Her answer
// 2026-12-01 to "Who sees Garden?" ("your picks are great": you and Dad; kids get only the jobs you send them) and her "do all of
// them" 2026-12-03. Design NOTES_garden_jobs_design.md §3 (approved 2026-12-03).
//
// Loaded on the kids' tab by index.html's GARDENKID block while Garden is switched on for this family. This is NOT the Garden
// page: it never reads garden/, never loads garden.js, and knows nothing about crops, dates or plantings.
//
// WHAT A KID SEES: the jobs Mom sent THIS kid, from their show day (a done one stays, ticked, for the rest of the day it was done):
// her words, "⭐ 2" if she put stars on it, and "by Friday". A tile "🌱 Garden jobs" in their Corner appears only while they have one.
// WHAT A KID CAN DO: tick ✓ I did it! — and, the same day, "Oops, not yet". Nothing else.
//
// READS (this kid only): gardenJobs/<kid> — for the tile, ONE once-read kept a minute (the ✨ Our plans count's way, never a
// listener); while the page is open, one listener on gardenJobs/<kid>, dropped when it closes.
// WRITES (each path checked by okPath for THIS kid, only when db && !_dryRun()):
//   gardenJobs/<kid>/<id>/done   today | null     their own job, once it is showing
//   gardenJobs/<kid>/<id>/bid    <bank entry id> | null
// ⭐ STARS — the way every kid check-off pays (seasonkid.js skJob, tripjobs.js tripJobBank): bankDirect(kid, stars, "🌱 <job>",
// choreVerifyOn(kid)), so it is HELD for Mom's check exactly when that kid's chore check is on; the entry's id is kept as bid; a job
// already holding a bid is never paid again; an un-tick takes back exactly that entry (cuUnpay, else bankDirectRemove).
// SAFE ORDER (the hub's ask 2026-12-03: a refused write must show, and stars are banked only once the tick has landed): the tick
// writes done FIRST and waits for the database's answer (db.ref().update() returns a promise; a refusal — PERMISSION_DENIED or any
// error — rejects it). Only when it has landed are the stars banked, then bid is written; if that second write is refused the bank
// entry is taken straight back. An un-tick writes done:null + bid:null first, and takes the stars back only once that has landed.
// While a write is out the button says "Saving…"; a refusal says "Couldn't save — try again." and nothing looks done. A dry run
// (?dryrun=1) writes nothing and pays nothing.
// A garden job never gates school, the morning gate, a routine or a missed chore: it lives only on this page.
// GARDENKID_END
(function(){
"use strict";
const GK_T_MAX=60, GK_STARS_MAX=50;
const DOW=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
let open=null, K={}, kOk=false, kRef=null, kFn=null, msg="";
const pend={};     // job id → true while its write is out
const N={};        // kid → {J, at, busy}: the tile's once-read, kept a minute

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function jq(s){return String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;");}
function today(){try{if(typeof _todayStr==="function")return _todayStr();}catch(e){}return new Date().toISOString().slice(0,10);}
function isIso(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||""));}
function dOf(iso){const p=String(iso).split("-");return new Date(Date.UTC(+p[0],+p[1]-1,+p[2],12));}
function daysTo(a,b){return Math.round((dOf(b)-dOf(a))/864e5);}
function dry(){try{return typeof _dryRun==="function"&&!!_dryRun();}catch(e){return false;}}
function hasDb(){return typeof db!=="undefined"&&!!db;}
function live(){return hasDb()&&!dry();}
function roster(){try{return (typeof ROSTER_DEF!=="undefined"&&Array.isArray(ROSTER_DEF))?ROSTER_DEF:[];}catch(e){return [];}}
function isKid(k){return typeof k==="string"&&!!k&&roster().some(r=>r&&r.id===k);}
function little(k){try{return typeof kcLittle==="function"&&!!kcLittle(k);}catch(e){return false;}}
function col(k){try{return (typeof KID_COLOR!=="undefined"&&KID_COLOR[k])||"#2B7A78";}catch(e){return "#2B7A78";}}
function toast(m){try{if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}
function draw(){try{if(typeof renderAll==="function")renderAll();}catch(e){}}
function bump(){try{if(typeof tab!=="undefined"&&tab==="kids"&&typeof renderAllSoon==="function")renderAllSoon();}catch(e){}}
function starsOf(j){const n=+((j&&typeof j==="object")?j.stars:0);return Number.isInteger(n)&&n>0?Math.min(n,GK_STARS_MAX):0;}
function label(j){return "🌱 "+String(j.t||"").slice(0,80);}
// "by Friday": today · tomorrow · a weekday this week · else the date
function byWords(due){
  const t=today();if(!isIso(due))return "";const n=daysTo(t,due);
  if(n<0)return "";if(n===0)return "today";if(n===1)return "by tomorrow";
  const d=dOf(due);return n<7?"by "+DOW[d.getUTCDay()]:"by "+MON[d.getUTCMonth()]+" "+d.getUTCDate();
}

// ── which jobs show ──
// PURE: a job shows from its show day; a done one stays (ticked) for the rest of the day it was done.
function showing(j,t){return !!j&&typeof j==="object"&&typeof j.t==="string"&&!!j.t.trim()&&isIso(j.show)&&j.show<=t&&(!j.done||j.done===t);}
function list(J,t){
  const o=J||{};return Object.keys(o).filter(id=>showing(o[id],t)).map(id=>Object.assign({id},o[id]))
    .sort((a,b)=>(!!a.done-!!b.done)||String(a.due||"9999").localeCompare(String(b.due||"9999"))||(a.ts||0)-(b.ts||0));
}

// ── the kid's one door ──
function okPath(p,v,k){
  const m=/^gardenJobs\/([^\/]+)\/([^\/]+)\/(done|bid)$/.exec(String(p||""));if(!m||m[1]!==k||!isKid(k))return false;
  const j=(K||{})[m[2]];if(!j||!showing(Object.assign({},j,{done:null}),today()))return false;   // their own job, once it is showing
  if(m[3]==="done")return v===null||v===today();
  return v===null||(typeof v==="string"&&v.length>0&&v.length<60);
}
// up = {path: value}. Every path must pass okPath. Returns a promise that resolves when the database has the write (at once in a dry
// run or with no database) and rejects when it refuses it. Nothing is changed on this screen before that answer.
function send(up,k){
  const P=Object.keys(up||{});
  if(!P.length||P.some(p=>!okPath(p,up[p],k))){try{console.warn("garden jobs (kid): refused a write",P);}catch(e){}return Promise.reject(new Error("refused"));}
  if(!live())return Promise.resolve();
  try{const r=db.ref().update(up);return (r&&typeof r.then==="function")?r:Promise.resolve();}catch(e){return Promise.reject(e);}
}
function keep(up){P0(up).forEach(([id,f,v])=>{const j=K[id];if(!j)return;if(v===null)delete j[f];else j[f]=v;});}
function P0(up){return Object.keys(up).map(p=>{const a=p.split("/");return [a[2],a[3],up[p]];});}
function bad(id){delete pend[id];msg="Couldn’t save — try again.";paint();}

// ✓ I did it! / Oops, not yet
function gdkTick(id){
  const k=open,j=(K||{})[id];if(!k||!j||pend[id])return;
  const t=today(),on=!j.done,P="gardenJobs/"+k+"/"+id+"/",n=starsOf(j);
  if(!on&&j.done!==t)return;   // only today's tick can be taken back here
  msg="";
  if(on){
    const up={};up[P+"done"]=t;if(!okPath(P+"done",t,k))return;
    pend[id]=true;paint();
    send(up,k).then(()=>{
      keep(up);
      if(dry()||!n||j.bid||typeof bankDirect!=="function"){delete pend[id];paint();toast(n&&!dry()?"⭐ +"+n+" — nice work!":"🌱 Nice work!");return;}
      let bid=null;try{bid=bankDirect(k,n,label(j),(typeof choreVerifyOn==="function"&&choreVerifyOn(k)))||null;}catch(e){bid=null;}
      if(!bid){delete pend[id];paint();return;}
      const u2={};u2[P+"bid"]=bid;
      send(u2,k).then(()=>{keep(u2);delete pend[id];paint();toast("⭐ +"+n+" — nice work!");},
        ()=>{try{if(typeof bankDirectRemove==="function")bankDirectRemove(k,bid);}catch(e){}bad(id);});   // never stars with no record of them
    },()=>bad(id));
    return;
  }
  const up={};up[P+"done"]=null;if(j.bid)up[P+"bid"]=null;
  const old=j.bid||null;
  pend[id]=true;paint();
  send(up,k).then(()=>{
    keep(up);
    if(old&&!dry()){try{if(!(typeof cuUnpay==="function"&&cuUnpay(k,old,label(j)))&&typeof bankDirectRemove==="function")bankDirectRemove(k,old);}catch(e){}}
    delete pend[id];paint();
  },()=>bad(id));
}
function gdkSay(id){const j=(K||{})[id];if(!j||typeof mastSpeak!=="function")return;try{mastSpeak(String(j.t||"")+". "+(j.done?"You did it!":"Tap the button when you have done it."));}catch(e){}}

// ── listening: only while the page is open ──
function listen(k){
  if(kRef)return;
  if(!hasDb()){kOk=true;return;}
  kFn=s=>{try{if(open!==k)return;K=(s&&typeof s.val==="function"?s.val():null)||{};kOk=true;N[k]={J:K,at:Date.now()};paint();}catch(e){try{console.warn("garden kid: an update was skipped",e);}catch(x){}}};   // a listener never throws
  kRef=db.ref("gardenJobs/"+k);try{kRef.on("value",kFn);}catch(e){kRef=null;}
}
function stop(){
  if(kRef&&kFn){try{kRef.off("value",kFn);}catch(e){}}
  kRef=null;kFn=null;open=null;K={};kOk=false;msg="";Object.keys(pend).forEach(i=>delete pend[i]);
}
function paint(){try{const el=document.getElementById("gdk-page");if(el&&open){el.outerHTML=pageHTML(open);return;}}catch(e){}draw();}

// ── the tile (index.html's GARDENKID block calls this; the count is one read a minute, never a listener) ──
function readCount(k){
  const c=N[k];if(!hasDb()||(c&&(c.busy||Date.now()-c.at<6e4)))return;
  N[k]={J:c?c.J:null,at:Date.now(),busy:true};
  try{db.ref("gardenJobs/"+k).once("value").then(s=>{const was=JSON.stringify((N[k]||{}).J||null),J=(s&&typeof s.val==="function"?s.val():null)||{};
    N[k]={J,at:Date.now()};if(JSON.stringify(J)!==was)bump();},()=>{N[k]={J:c?c.J:null,at:Date.now()};});}catch(e){N[k]={J:null,at:Date.now()};}
}
function tileHTML(k){
  if(!isKid(k))return "";
  let J=null;if(open===k&&kOk)J=K;else{readCount(k);J=(N[k]||{}).J;}
  const L=list(J,today());if(!L.length)return "";
  const left=L.filter(j=>!j.done).length,c=col(k),big=little(k);
  return '<div style="display:flex;padding:8px 12px 0;max-width:640px;margin:0 auto"><button onclick="gdkOpen(\''+jq(k)+'\')" style="flex:1;padding:'+(big?'10px':'7px')+' 6px;border-radius:20px;border:2px dashed '+esc(c)+';background:#fff;color:'+esc(c)+';font-size:'+(big?'15px':'13px')+';font-weight:800;cursor:pointer;font-family:\'DM Sans\',sans-serif">'
    +"🌱 Garden jobs · "+(left?left+" to do":"all done!")+"</button></div>";
}

// ── the page ──
function rowHTML(j,k){
  const id=j.id,n=starsOf(j),p=!!pend[id],by=byWords(j.due);
  let held=false;if(j.bid){try{const a=typeof bank!=="undefined"&&bank&&bank[k]&&bank[k].adjustments&&bank[k].adjustments[j.bid];held=!!(a&&a.held);}catch(e){}}
  const say=little(k)&&typeof mastSpeak==="function"?'<button class="gdk-say" aria-label="Read it to me" onclick="gdkSay(\''+jq(id)+'\')">🔊</button>':"";
  let h='<div class="gdk-row'+(j.done?' done':'')+'">'+say+'<div class="gdk-t">'+esc(j.t)
    +'<small>'+(n?'<span class="gdk-star">⭐ '+n+'</span> ':'')+(j.done?(n&&j.bid?(held?'saved until Mom checks it':'in your bank'):'Done!'):esc(by))+'</small></div>';
  if(p)h+='<button class="gdk-go wait" disabled>Saving…</button>';
  else if(j.done)h+='<div class="gdk-did"><span class="gdk-ok">✓ Done!</span><button class="gdk-sm" onclick="gdkTick(\''+jq(id)+'\')">Oops, not yet</button></div>';
  else h+='<button class="gdk-go" onclick="gdkTick(\''+jq(id)+'\')">✓ I did it!</button>';
  return h+'</div>';
}
function pageHTML(k){
  const L=list(K,today()),c=col(k);
  let h='<div id="gdk-page" class="gdk-page'+(little(k)?' gdk-little':'')+'"><button class="gdk-back" style="border-color:'+esc(c)+';color:'+esc(c)+'" onclick="gdkBack()">← Back</button>'
    +'<div class="gdk-head" style="background:'+esc(c)+'"><div class="gdk-title">🌱 Garden jobs</div><div class="gdk-sub">Jobs Mom gave you. Tap when you’ve done one.</div></div>';
  if(msg)h+='<div class="gdk-msg">'+esc(msg)+'</div>';
  if(!kOk)h+='<div class="gdk-empty">Opening…</div>';
  else if(!L.length)h+='<div class="gdk-empty">No garden jobs right now. 🌿</div>';
  else L.forEach(j=>{h+=rowHTML(j,k);});
  return h+'</div>';
}

const GK_CSS=`.gdk-page{max-width:720px;margin:0 auto;padding:10px 12px 40px;font-family:'DM Sans',sans-serif;color:#1f2937}
.gdk-back{padding:10px 14px;border-radius:14px;border:2px solid #2B7A78;background:#fff;color:#2B7A78;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit;min-height:44px}
.gdk-head{margin:12px 0 8px;padding:14px;border-radius:18px;background:#2B7A78;color:#fff}
.gdk-title{font-family:'Fraunces',serif;font-size:24px;font-weight:700}.gdk-sub{font-size:14px;font-weight:600;opacity:.92;margin-top:2px}
.gdk-row{display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;padding:12px;margin:8px 0;box-shadow:0 2px 10px rgba(43,122,120,.12)}
.gdk-row.done{background:#F0FDF4}.gdk-t{flex:1;min-width:0;font-size:18px;font-weight:800;line-height:1.25}
.gdk-t small{display:block;font-size:14px;font-weight:700;color:#64748b;margin-top:3px}.gdk-star{color:#b45309}
.gdk-go{border:none;border-radius:14px;padding:12px 14px;font-size:16px;font-weight:800;background:#2B7A78;color:#fff;cursor:pointer;font-family:inherit;min-height:48px;flex-shrink:0}
.gdk-go.wait{background:#FEF3C7;color:#92400e}
.gdk-did{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0}.gdk-ok{font-size:16px;font-weight:900;color:#15803d}
.gdk-sm{border:1.5px solid #cbd5e1;background:#fff;border-radius:10px;padding:6px 8px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit;color:#475569;min-height:34px}
.gdk-say{border:none;background:#FEF3C7;border-radius:50%;width:44px;height:44px;font-size:22px;cursor:pointer;flex-shrink:0}
.gdk-msg{background:#FEE2E2;color:#991b1b;border-radius:12px;padding:10px 12px;font-size:15px;font-weight:800;margin:8px 0}
.gdk-empty{padding:28px 10px;text-align:center;color:#64748b;font-size:17px;font-weight:700}
.gdk-little .gdk-row{flex-wrap:wrap}.gdk-little .gdk-t{font-size:22px;min-width:calc(100% - 60px)}
.gdk-little .gdk-go{flex:1;font-size:20px;padding:14px}.gdk-little .gdk-did{flex:1;flex-direction:row;justify-content:space-between;align-items:center}`;
function style(){try{if(document.getElementById("gdk-style"))return;const s=document.createElement("style");s.id="gdk-style";s.textContent=GK_CSS;document.head.appendChild(s);}catch(e){}}

// ── the doors index.html calls ──
window.gardenKidTile=function(k,J){if(J&&typeof J==="object"&&!N[k])N[k]={J,at:Date.now()};style();return tileHTML(k);};   // J: the loader's own read (no second read)
window.gardenKidOn=function(k){if(open&&(open!==k||(typeof tab!=="undefined"&&tab!=="kids")))stop();return !!open&&open===k;};
window.gardenKidPage=function(k){if(!isKid(k))return "";style();listen(k);return pageHTML(k);};
window.gardenKidStop=stop;
function gdkOpen(k){
  if(!isKid(k))return;
  try{if(typeof kcPlay!=="undefined"&&kcPlay&&typeof kcPlayClose==="function")kcPlayClose();}catch(e){}
  if(open!==k)stop();open=k;msg="";listen(k);draw();try{if(typeof scrollTo==="function")scrollTo(0,0);}catch(e){}
}
function gdkBack(){stop();draw();try{if(typeof scrollTo==="function")scrollTo(0,0);}catch(e){}}
Object.assign(window,{gdkOpen,gdkBack,gdkTick,gdkSay});
window._gdkTest={showing,list,okPath,byWords,tileHTML,pageHTML,starsOf,pending:()=>pend,msg:()=>msg,data:()=>K,open:()=>open,
  setData:(k,J)=>{open=k;K=JSON.parse(JSON.stringify(J||{}));kOk=true;},counts:()=>N};
})();

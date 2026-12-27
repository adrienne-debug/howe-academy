// 🧳 Trip planner ▸ 🎒 Packing — slice 3 (her ask 2026-11-30: "what the kids would need to pack, what I would need to pack, what my
// husband would need to pack … its own checklist for the kids … reused for other vacations … super smart and super well thought out").
// Design: DESIGN_trip_planner_2026-11-30.md §2.1 (research), §3.4 (packing), §3.14 (data), §4 (how the pieces fit).
// TRIPPACK_START — loaded lazily by the Trips shell (trips.js) when the 🎒 Packing tab is opened; NOTHING here runs at app start.
//
// The shell calls  renderTripPack(el, ctx)  with
//   ctx = {tid, trip:{name, emoji?, wash?, by:"car"|"air", does:{parks?,pool?,dinner?,drive?,…}, low?},
//          days:{start, end, home, n}, people:[{id, name, kind:"mom"|"dad"|"kid", band?:"little"|"early"|"middle"|"upper"}],
//          role:"mom"|"dad"|"kid", me, redraw()}
// This file never reads the calendar or the roster itself — only ctx. Nights away = days.end − days.start (days.n if those are missing).
//
// Data (this file's ONLY home; one record per row):
//   trips/pack/<tid>/<who>/<id>  {t, emoji, n, bag:"case"|"car"|"park"|"night", st:"buy"|"have"|"bed"|"ok"|"in",
//                                 last?:true, own?:true, gr?:<Shopping List row id>, back?:true, note?}
//   who = a ctx.people id (a roster kid id, "mom", "dad") or "family".
//   st  = the ladder: need to buy → have it → on the bed → checked → packed. A KID's row walks every step (the later kids' page,
//         slice 5: the kid taps "on my bed", Mom or Dad taps Checked, the kid taps Packed). A grown-up's or the Family list's row
//         goes have it → packed (nobody checks Mom's bed). The data is the same for both; only the next step differs.
//   last = ⏰ "can't pack until the morning" — those gather into ⏰ Morning we leave.
//   own  = a kid added this row themself (slice 5 writes it; this page shows it as "added by <name>").
//   back = ticked back into the bag on 🏠 Pack to go home (offered from the trip's last two days on).
// Counts like "12 of 31 packed" are worked out on screen, never stored.
//
// Writes: every change is ONE multi-path db.ref().update — put() refuses the whole update unless EVERY path is under trips/pack/,
// and writes only when db && !_dryRun() (?dryrun=1 stays inert). The Shopping List is written only through the Kitchen's own
// grCreate (one tap per row, after the same "already on the list / already have it" check seasons.js does), with
// ref:{tp:"<tid>/<who>/<id>"} and src {k:"trip", lbl}; here only the returned id is kept on the row (gr).
// The first draft is written by a PURE function, draft(trip, days, person), and shown to her as a preview she trims; nothing is
// written until she taps "Use this list". No family's names, places or habits live in this file — the starter suits any family.
// Role "kid" draws nothing here and opens no listener (the kids' page is tripkid.js, slice 5).
//
// TRIPPACK_NIGHT — 🛏 Overnight bag (her yes 2026-12-01, "Yes, build them"; the drive may be split over two days by a 🛏 sleep stop on
// the Drive page, tripdrive.js). When the page opens it reads trips/drive/<tid> ONCE (no listener; a failed read = no view, no error).
// Only when a leg ("there" or "home") has a stop of kind "sleep" does a "🛏 Overnight bag" view appear: every row whose bag is
// "night", across all lists, by person, with the same steps as everywhere else. With no 🛏 stop nothing on this page changes.
// No night rows yet → a starter she trims (per person: one outfit, pajamas, underwear, socks; Family: toothbrushes and toothpaste,
// medicine, a phone charger, and each little one's comfort item), written only on "Use these" as NEW rows with bag "night". Her
// rows are never moved; where a suitcase row has 2 or more, the starter line is "move 1" instead — that row's count goes down by one
// in the SAME single update that adds the night row. Writes only under trips/pack/<tid>, through put() like everything else.
(function(){
"use strict";
let tpkCtx=null, tpkRoot=null, tpkData={}, tpkLoaded=false, tpkRef=null, tpkFn=null, tpkTid="";
let tpkWho="", tpkView="lists", tpkFilter="all", tpkEdit=null, tpkAsk=null, tpkPrev=null, tpkDel="";

const TPK_BAGS=[["case","🧳","Suitcase"],["car","🚗","In the car"],["park","🎒","Park bag"],["night","🛏","Overnight bag"]];
const TPK_ST={buy:["🛒","Need to buy"],have:["✓","Have it"],bed:["🛏","On the bed"],ok:["👍","Checked"],in:["🧳","Packed"]};
const TPK_KID_LADDER=["buy","have","bed","ok","in"], TPK_BIG_LADDER=["buy","have","in"];
const TPK_FILTERS=[["all","All"],["buy","Need to buy"],["notin","Not packed yet"],["bag","By bag"]];
const TPK_N_MAX=99, TPK_T_MAX=60, TPK_NOTE_MAX=80;
const TPK_FAM={id:"family",name:"Family",kind:"family"};
const TPK_COMFORT=/comfort|lovey|blank(et|ie)|stuffed|teddy|charger|cord|battery/i;   // 🏠 Pack to go home: these come first

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function jq(s){return esc(String(s==null?"":s).replace(/\\/g,"\\\\").replace(/'/g,"\\'"));}
function today(){return (typeof _todayStr==="function")?_todayStr():new Date().toISOString().slice(0,10);}
function dry(){return typeof _dryRun==="function"&&_dryRun();}
function toast(m){if(typeof gwShowToast==="function")gwShowToast(m);}
function isIso(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||""));}
function dOf(iso){const p=String(iso).split("-");return Date.UTC(+p[0],+p[1]-1,+p[2],12);}
function addDays(iso,k){const d=new Date(dOf(iso)+k*864e5);return d.toISOString().slice(0,10);}
function okId(s){return /^[A-Za-z0-9_-]{1,64}$/.test(String(s||""));}
function val(id){const e=document.getElementById(id);return e?String(e.value==null?"":e.value):"";}
let tpkSeq=0;
function rid(){tpkSeq=(tpkSeq+1)%1296;return "p"+Date.now().toString(36)+tpkSeq.toString(36).padStart(2,"0")+Math.random().toString(36).slice(2,5);}

// ── writes: ONE multi-path update, every path under trips/pack/ — or nothing at all ──
const TPK_OK=/^trips\/pack\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+){0,3}$/;
function put(up){
  const keys=Object.keys(up||{});if(!keys.length)return false;
  if(!keys.every(k=>TPK_OK.test(k)))return false;
  if(typeof db==="undefined"||!db||dry())return false;
  try{db.ref().update(up);}catch(e){return false;}
  local(up);return true;
}
function local(up){   // the same change on this device's copy at once, so the page answers the tap before the server echoes it
  const pre="trips/pack/"+tpkTid+"/";
  Object.keys(up).forEach(k=>{
    if(k.indexOf(pre)!==0)return;const segs=k.slice(pre.length).split("/");let o=tpkData;
    for(let i=0;i<segs.length-1;i++){if(!o[segs[i]]||typeof o[segs[i]]!=="object"){if(up[k]===null)return;o[segs[i]]={};}o=o[segs[i]];}
    const v=up[k],last=segs[segs.length-1];if(v===null)delete o[last];else o[last]=JSON.parse(JSON.stringify(v));
  });
}
function rowPath(who,id){return "trips/pack/"+tpkTid+"/"+who+"/"+id;}

// ── the self-written first draft (PURE: same trip in → same rows out; no ids, nothing written) ──
function nightsOf(days){
  const d=days||{};
  if(isIso(d.start)&&isIso(d.end)){const x=Math.round((dOf(d.end)-dOf(d.start))/864e5);if(x>=0)return x;}
  const n=Math.floor(+d.n);return n>0?n:0;
}
function washGap(trip,days){const n=Math.max(1,nightsOf(days));return (trip&&trip.wash)?Math.max(1,Math.ceil(n/2)):n;}   // days between washes
function counts(trip,days,person){
  const gap=washGap(trip,days),little=!!(person&&person.band==="little");
  const outfits=gap+1+(little?1:0);   // + 1 spare (+ 1 more for a little one)
  return {gap,outfits,under:outfits+1,pj:gap>3?2:1};
}
function R(t,emoji,n,bag,x){const r={t,emoji,n:Math.max(1,Math.min(TPK_N_MAX,Math.floor(n)||1)),bag,st:"have"};if(x&&x.last)r.last=true;return r;}
function draft(trip,days,person){
  const T=trip||{},does=T.does||{},P=person||{},low=(T.low===0||+T.low)?+T.low:null;
  const fam=P.id==="family"||P.kind==="family",kid=P.kind==="kid",little=kid&&P.band==="little",big=P.kind==="mom"||P.kind==="dad";
  const cold=low!==null&&low<55,freezing=low!==null&&low<45,rows=[];
  if(fam){
    rows.push(R("Medicine (pain, allergy, daily)","💊",1,"car",{last:true}));
    rows.push(R("First aid kit","🩹",1,"case"));
    rows.push(R("Papers (IDs, cards, bookings)","📄",1,"car"));
    rows.push(R("Chargers and cords","🔌",1,"car",{last:true}));
    rows.push(R("Battery pack","🔋",1,does.parks?"park":"car"));
    rows.push(R("Sunscreen","🧴",1,"case"));
    rows.push(R("Toothpaste, shampoo, soap","🫧",1,"case"));
    rows.push(R("Laundry bag","🧺",1,"case"));
    rows.push(R("Snacks","🍎",1,"car"));
    rows.push(R("Cooler food and drinks","🧊",1,"car",{last:true}));
    rows.push(R("Water bottles","💧",Math.max(1,Math.floor(+P.count)||1),"car"));
    if(does.pool)rows.push(R("Wet bag for swimsuits","🛍",1,"case"));
    if(does.parks){
      rows.push(R("Park bag","🎒",1,"park"));
      rows.push(R("Small sunscreen","🧴",1,"park"));
      rows.push(R("Bandages and blister pads","🩹",1,"park"));
      rows.push(R("Wipes and hand gel","🧻",1,"park"));
      rows.push(R("Zip bags for phones","🛍",1,"park"));
      rows.push(R("Park snacks","🍫",1,"park"));
    }
    if(does.ride||does.drive){   // "Long car ride" is saved as does.ride (trips.js TP_DOES); only does.drive was read, so these never came
      rows.push(R("Trash bags","🗑",1,"car"));
      rows.push(R("Paper towels and wipes","🧻",1,"car"));
      rows.push(R("Sick bags and an old towel","🪣",1,"car"));
      rows.push(R("Pillows and blankets","🛏",1,"car"));
      rows.push(R("Car games and activity bags","🎲",1,"car"));
      rows.push(R("Phone holder and car charger","📱",1,"car"));
    }
    return rows;
  }
  const c=counts(T,days,P);
  if(little){   // short, every row a picture, little words
    rows.push(R("Shirts","👕",c.outfits,"case"));
    rows.push(R("Pants","👖",c.outfits,"case"));
    rows.push(R("Underwear","🩲",c.under,"case"));
    rows.push(R("Socks","🧦",c.under,"case"));
    rows.push(R("Pajamas","😴",c.pj,"case"));
    rows.push(R("Shoes","👟",2,"case"));
    if(cold)rows.push(R("Warm coat","🧥",1,"case"));
    if(freezing)rows.push(R("Hat and gloves","🧤",1,"case"));
    if(does.pool)rows.push(R("Swimsuit","🩱",1,"case"));
    if(does.parks)rows.push(R("Rain poncho","🌧",1,"park"));
    rows.push(R("Comfort toy","🧸",1,"car",{last:true}));
    rows.push(R("Toothbrush","🪥",1,"case",{last:true}));
    return rows;
  }
  rows.push(R("Shirts","👕",c.outfits,"case"));
  rows.push(R("Shorts or pants","👖",c.outfits,"case"));
  rows.push(R("Underwear","🩲",c.under,"case"));
  rows.push(R("Socks (pairs)","🧦",c.under,"case"));
  rows.push(R("Pajamas","😴",c.pj,"case"));
  rows.push(R("Walking shoes (pairs)","👟",2,"case"));
  if(cold){rows.push(R("Warm layer (fleece or sweatshirt)","🧥",1,"case"));rows.push(R("Long pants","👖",2,"case"));}
  if(freezing){rows.push(R("Warm hat","🧢",1,"case"));rows.push(R("Gloves","🧤",1,"case"));}
  if(does.pool){rows.push(R("Swimsuit","🩱",1,"case"));if(kid)rows.push(R("Goggles","🥽",1,"case"));}
  if(does.parks)rows.push(R("Rain poncho","🌧",1,"park"));
  if(does.dinner)rows.push(R("One nice outfit","👔",1,"case"));
  rows.push(R("Toothbrush","🪥",1,"case",{last:true}));
  rows.push(R("Hairbrush or comb","💇",1,"case"));
  if(kid){
    rows.push(R("Comfort item (lovey, pillow)","🧸",1,"car",{last:true}));
    rows.push(R("Book or quiet toy","📚",1,"car"));
    rows.push(R("Headphones","🎧",1,"car"));
  }
  if(big||(kid&&P.band==="upper"))rows.push(R("Phone charger","🔌",1,"car",{last:true}));
  return rows;
}

// ── reading ──
function lists(){const P=((tpkCtx&&tpkCtx.people)||[]).filter(p=>p&&okId(p.id)&&p.id!=="family");return P.concat([TPK_FAM]);}
function person(who){return lists().find(p=>p.id===who)||null;}
function rowsOf(who){const L=tpkData[who]||{};return Object.keys(L).sort().filter(id=>L[id]&&typeof L[id]==="object").map(id=>({id,r:L[id]}));}
function row(who,id){const L=tpkData[who]||{};return L[id]&&typeof L[id]==="object"?L[id]:null;}
function stOf(r){return TPK_ST[r&&r.st]?r.st:"have";}
function ladder(who){const p=person(who);return p&&p.kind==="kid"?TPK_KID_LADDER:TPK_BIG_LADDER;}
function nextSt(st,who,dir){
  const L=ladder(who),i=L.indexOf(st);
  if(i<0){   // a kid-only step ("on the bed", "checked") on a grown-up's row: the nearest step of their own ladder that way
    const k=TPK_KID_LADDER.indexOf(st),A=dir<0?L.filter(s=>TPK_KID_LADDER.indexOf(s)<k):L.filter(s=>TPK_KID_LADDER.indexOf(s)>k);
    return A.length?(dir<0?A[A.length-1]:A[0]):st;
  }
  return L[Math.max(0,Math.min(L.length-1,i+(dir<0?-1:1)))];
}
function tally(who){const R=rowsOf(who);return {all:R.length,in:R.filter(x=>stOf(x.r)==="in").length,back:R.filter(x=>x.r.back).length,bed:R.filter(x=>stOf(x.r)==="bed").length,buy:R.filter(x=>stOf(x.r)==="buy").length};}
function morning(){   // ⏰ every row that can't go in until the morning, across every list, grouped by person
  return lists().map(p=>({who:p.id,name:p.name,rows:rowsOf(p.id).filter(x=>x.r.last)})).filter(g=>g.rows.length);
}
function homeOffered(){const d=(tpkCtx&&tpkCtx.days)||{};return isIso(d.end)&&today()>=addDays(d.end,-1);}
function homeRows(who){   // 🏠 Pack to go home: what came on the trip (never a row still "need to buy"), comfort items and chargers first
  const R=rowsOf(who).filter(x=>stOf(x.r)!=="buy"),top=x=>(TPK_COMFORT.test(x.r.t||"")?0:1);
  return R.map((x,i)=>({x,i})).sort((a,b)=>top(a.x)-top(b.x)||a.i-b.i).map(o=>o.x);
}
function canSee(){return !!tpkCtx&&(tpkCtx.role==="mom"||tpkCtx.role==="dad");}

// ── the listener: on while this page is drawn, off when it is left ──
function listen(tid){
  if(tpkRef&&tpkTid===tid)return;
  leave();tpkTid=tid;tpkData={};tpkLoaded=false;
  if(typeof db==="undefined"||!db){tpkLoaded=true;return;}
  tpkRef=db.ref("trips/pack/"+tid);
  tpkFn=s=>{
    if(tpkRoot&&tpkRoot.isConnected===false){leave();return;}   // the page went away without telling us
    tpkData=(s&&typeof s.val==="function"&&s.val())||{};tpkLoaded=true;if(!tpkEdit)draw();
  };
  tpkRef.on("value",tpkFn);
}
function leave(){if(tpkRef&&tpkFn){try{tpkRef.off("value",tpkFn);}catch(e){}}tpkRef=null;tpkFn=null;}

// ── 🛏 Overnight bag (TRIPPACK_NIGHT): only when the drive has a 🛏 sleep stop ──
let tpkNight=false, tpkNightTid="", tpkNPrev=null;
function hasSleep(drive){   // PURE: does either leg of this trip's drive have a 🛏 stop?
  const D=drive&&typeof drive==="object"?drive:{};
  return ["there","home"].some(l=>{const S=D[l]&&D[l].stops;return !!S&&typeof S==="object"&&Object.keys(S).some(k=>S[k]&&S[k].kind==="sleep");});
}
function readDrive(tid){   // ONE read when the page opens — never a listener. A failed read: no view, no error.
  tpkNightTid=tid;tpkNight=false;
  if(typeof db==="undefined"||!db)return;
  try{
    const q=db.ref("trips/drive/"+tid).once("value");
    if(q&&typeof q.then==="function")q.then(s=>{
      if(tpkNightTid!==tid)return;   // left, or another trip, before it came back
      let v=false;try{v=hasSleep(s&&typeof s.val==="function"?s.val():null);}catch(e){v=false;}
      if(v!==tpkNight){tpkNight=v;if(!tpkEdit)draw();}
    },()=>{}).catch(()=>{});
  }catch(e){}
}
function nightRows(){return lists().map(p=>({who:p.id,name:p.name,rows:rowsOf(p.id).filter(x=>bagOf(x.r)[0]==="night")})).filter(g=>g.rows.length);}
const TPK_NIGHT_PER=[["outfit","One outfit for the next day","👕"],["pj","Pajamas","😴"],["under","Underwear","🩲"],["socks","Socks","🧦"]];
const TPK_NIGHT_FAM=[["Toothbrushes and toothpaste","🪥"],["Medicine","💊"],["Phone charger","🔌"]];
const TPK_NIGHT_M={outfit:[/^(t-?)?shirts?\b/i,/pants|shorts/i],pj:[/^paj|^pjs?\b/i],under:[/^underwear/i],socks:[/^socks/i]};
function nightDraft(people){   // PURE: the starter lines [{who, t, emoji, n, k?}] — nothing written, no ids
  const P=(people||[]).filter(p=>p&&okId(p.id)&&p.id!=="family"),out=[];
  P.forEach(p=>TPK_NIGHT_PER.forEach(L=>out.push({who:p.id,k:L[0],t:L[1],emoji:L[2],n:1})));
  TPK_NIGHT_FAM.forEach(L=>out.push({who:"family",t:L[0],emoji:L[1],n:1}));
  P.filter(p=>p.kind==="kid"&&p.band==="little").forEach(p=>out.push({who:"family",t:(String(p.name||"").trim()?String(p.name).trim()+"’s comfort item":"Comfort item").slice(0,TPK_T_MAX),emoji:"🧸",n:1}));
  return out;
}
function moveFrom(L){   // the suitcase rows one of this line can come out of: EVERY pattern must find its own row with 2 or more
  const M=L&&TPK_NIGHT_M[L.k];if(!M)return null;
  const R=rowsOf(L.who).filter(x=>bagOf(x.r)[0]!=="night"&&(Math.floor(+x.r.n)||1)>=2),got=[];
  for(const re of M){const x=R.find(y=>re.test(String(y.r.t||"").trim())&&got.indexOf(y)<0);if(!x)return null;got.push(x);}
  return got.map(x=>({id:x.id,n:Math.floor(+x.r.n)||1,t:String(x.r.t||"")}));
}

// ── drawing ──
const TPK_CSS=`
.tpk-wrap{padding:6px 0 40px;font-family:'DM Sans',sans-serif}
.tpk-tabs,.tpk-who,.tpk-filters{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.tpk-chip{border:1.5px solid var(--border,#d6d3d1);background:var(--card,#fff);color:inherit;border-radius:999px;padding:6px 12px;font-size:13.5px;cursor:pointer;font-family:inherit}
.tpk-chip.on{border-color:#2B7A78;background:#e6f4f3;color:#1d5a58;font-weight:700}
.tpk-h{font-family:'Fraunces',serif;font-size:19px;font-weight:700;margin:12px 0 4px;display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.tpk-sub{font-size:12.5px;color:var(--muted,#78716c);line-height:1.45;margin:2px 0 8px}
.tpk-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 10px;border:1px solid var(--border,#e7e5e4);border-radius:12px;margin:6px 0;background:var(--card,#fff)}
.tpk-row.in{opacity:.6}
.tpk-em{font-size:24px;width:32px;text-align:center}
.tpk-t{flex:1 1 160px;font-size:15px;min-width:120px}
.tpk-t small{display:block;color:var(--muted,#78716c);font-size:12px}
.tpk-n{display:flex;align-items:center;gap:4px;font-weight:700}
.tpk-b{border:1px solid var(--border,#d6d3d1);background:var(--card,#fff);color:inherit;border-radius:9px;padding:5px 9px;font-size:13px;cursor:pointer;font-family:inherit}
.tpk-b.go{background:#2B7A78;color:#fff;border-color:#2B7A78}
.tpk-b.warn{border-color:#f59e0b;background:#fffbeb;color:#92400e}
.tpk-b.off{opacity:.45}
.tpk-st-buy{border-color:#f59e0b;background:#fffbeb;color:#92400e}
.tpk-st-bed{border-color:#7c3aed;background:#f5f3ff;color:#5b21b6}
.tpk-st-ok{border-color:#2563eb;background:#eff6ff;color:#1d4ed8}
.tpk-st-in{border-color:#16a34a;background:#f0fdf4;color:#166534}
.tpk-ask{border:1.5px solid #f59e0b;background:#fffbeb;border-radius:12px;padding:8px 10px;margin:4px 0 8px;font-size:13.5px}
.tpk-in{border:1px solid var(--border,#d6d3d1);border-radius:9px;padding:7px 9px;font-size:15px;font-family:inherit;background:var(--card,#fff);color:inherit}
.tpk-empty{padding:18px;text-align:center;color:var(--muted,#78716c)}
`;
function chip(on,label,click){return '<button class="tpk-chip'+(on?" on":"")+'" onclick="'+click+'">'+label+'</button>';}
function bagOf(r){return TPK_BAGS.find(b=>b[0]===r.bag)||TPK_BAGS[0];}
function stBtn(who,id,r){const s=stOf(r),S=TPK_ST[s];return '<button class="tpk-b tpk-st-'+s+'" title="Next step" onclick="tpkStep(\''+jq(who)+'\',\''+jq(id)+'\',1)">'+S[0]+" "+S[1]+'</button>';}
function rowHtml(who,x,opt){
  const id=x.id,r=x.r,s=stOf(r),W=jq(who),I=jq(id),o=opt||{};
  if(tpkEdit&&tpkEdit.who===who&&tpkEdit.id===id)return editHtml(who,id,r);
  const b=bagOf(r),p=person(who);
  let h='<div class="tpk-row'+(s==="in"&&!o.home?" in":"")+'"><span class="tpk-em">'+esc(r.emoji||"▫️")+'</span><span class="tpk-t">'+esc(r.t||"")
    +(r.note?"<small>"+esc(r.note)+"</small>":"")+(r.own&&p?"<small>✋ added by "+esc(p.name)+"</small>":"")+(o.who?"<small>"+esc(o.who)+"</small>":"")+'</span>';
  if(o.home){
    h+='<span class="tpk-n">'+(+r.n>1?"× "+esc(r.n):"")+'</span><button class="tpk-b'+(r.back?" go":"")+'" onclick="tpkBack(\''+W+'\',\''+I+'\')">'+(r.back?"✓ Back in the bag":"☐ Back in the bag")+"</button></div>";
    return h;
  }
  if(o.night){h+='<span class="tpk-n">'+(+r.n>1?"× "+esc(r.n):"")+'</span>'+(s!=="buy"?'<button class="tpk-b" title="Back a step" onclick="tpkStep(\''+W+'\',\''+I+'\',-1)">↩</button>':"")+stBtn(who,id,r)+"</div>";return h;}
  if(o.morning){h+='<span class="tpk-n">'+(+r.n>1?"× "+esc(r.n):"")+'</span>'+stBtn(who,id,r)+"</div>";return h;}
  h+='<span class="tpk-n"><button class="tpk-b" onclick="tpkCount(\''+W+'\',\''+I+'\',-1)">−</button>'+esc(+r.n||1)+'<button class="tpk-b" onclick="tpkCount(\''+W+'\',\''+I+'\',1)">+</button></span>'
    +'<button class="tpk-b" title="Which bag" onclick="tpkBag(\''+W+'\',\''+I+'\')">'+b[1]+" "+b[2]+"</button>"
    +(s!=="buy"?'<button class="tpk-b" title="Back a step" onclick="tpkStep(\''+W+'\',\''+I+'\',-1)">↩</button>':"")+stBtn(who,id,r)
    +'<button class="tpk-b'+(r.last?" warn":" off")+'" title="Can’t pack until the morning" onclick="tpkLast(\''+W+'\',\''+I+'\')">⏰</button>'
    +'<button class="tpk-b" title="Change words" onclick="tpkOpen(\''+W+'\',\''+I+'\')">✏️</button>';
  if(s==="buy"){
    if(r.gr)h+='<span class="tpk-sub" style="margin:0">🛒 On the Shopping List</span>';
    else if(typeof grCreate==="function")h+='<button class="tpk-b go" onclick="tpkShop(\''+W+'\',\''+I+'\')">🛒 To the list</button>';
  }
  h+="</div>";
  if(tpkAsk&&tpkAsk.who===who&&tpkAsk.id===id){
    h+='<div class="tpk-ask">'+(tpkAsk.why==="on"?"🛒 This looks like it’s already on the Shopping List.":"🏠 The house may already have this"+(tpkAsk.txt?" ("+esc(tpkAsk.txt)+")":"")+".")+'<br>'
      +(tpkAsk.dup?'<button class="tpk-b" onclick="tpkShopSame(\''+W+'\',\''+I+'\')">It’s the same one</button> ':"")
      +(tpkAsk.why==="have"?'<button class="tpk-b" onclick="tpkStepTo(\''+W+'\',\''+I+'\',\'have\')">✓ We have it</button> ':"")
      +'<button class="tpk-b" onclick="tpkShop(\''+W+'\',\''+I+'\',true)">Add it anyway</button> <button class="tpk-b" onclick="tpkAskNo()">Not now</button></div>';
  }
  return h;
}
function editHtml(who,id,r){
  const W=jq(who),I=jq(id),ask=tpkDel===who+"/"+id;
  return '<div class="tpk-row"><input id="tpk-ed-e" class="tpk-in" style="width:56px;text-align:center" maxlength="8" value="'+esc(r.emoji||"")+'">'
    +'<input id="tpk-ed-t" class="tpk-in" style="flex:1 1 180px" maxlength="'+TPK_T_MAX+'" value="'+esc(r.t||"")+'">'
    +'<input id="tpk-ed-note" class="tpk-in" style="flex:1 1 180px" maxlength="'+TPK_NOTE_MAX+'" placeholder="A note (optional)" value="'+esc(r.note||"")+'">'
    +'<button class="tpk-b go" onclick="tpkSave()">Save</button><button class="tpk-b" onclick="tpkCancel()">Cancel</button>'
    +'<button class="tpk-b'+(ask?" warn":"")+'" onclick="tpkDelete(\''+W+'\',\''+I+'\')">'+(ask?"Tap again to delete":"🗑 Delete")+"</button></div>";
}
function previewHtml(){
  const P=tpkPrev,p=person(P.who);if(!p)return "";
  let h='<div class="tpk-h">✨ A first list for '+esc(p.name)+'</div><div class="tpk-sub">Made from this trip: '+esc(nightsOf(tpkCtx.days))+" nights"
    +(tpkCtx.trip&&tpkCtx.trip.wash?", a washer there":", no washer")+". Take off what you don’t want and change any count. Nothing is saved until you tap Use this list.</div>";
  if(!P.rows.length)h+='<div class="tpk-empty">Everything in the starter is already on this list.</div>';
  P.rows.forEach((r,i)=>{const b=bagOf(r);
    h+='<div class="tpk-row"><span class="tpk-em">'+esc(r.emoji)+'</span><span class="tpk-t">'+esc(r.t)+(r.last?"<small>⏰ the morning we leave</small>":"")+'</span>'
      +'<span class="tpk-n"><button class="tpk-b" onclick="tpkPrevCount('+i+',-1)">−</button>'+esc(r.n)+'<button class="tpk-b" onclick="tpkPrevCount('+i+',1)">+</button></span>'
      +'<span class="tpk-sub" style="margin:0">'+b[1]+" "+b[2]+'</span><button class="tpk-b" title="Take it off" onclick="tpkPrevDrop('+i+')">✕</button></div>';});
  h+='<div style="margin:10px 0"><button class="tpk-b go"'+(P.rows.length?"":" disabled")+' onclick="tpkPrevUse()">✓ Use this list ('+P.rows.length+')</button> <button class="tpk-b" onclick="tpkPrevNo()">Cancel</button></div>';
  return h;
}
function nightHtml(){
  const G=nightRows(),all=G.reduce((s,g)=>s+g.rows.length,0),done=G.reduce((s,g)=>s+g.rows.filter(x=>stOf(x.r)==="in").length,0);
  let h='<div class="tpk-h">🛏 Overnight bag'+(all?' <span class="tpk-sub" style="margin:0">'+done+" of "+all+" packed</span>":"")+"</div>"
    +'<div class="tpk-sub">One shared bag for the night on the road, so no suitcase has to come out of the car.</div>';
  if(tpkNPrev)return h+nightPrevHtml();
  if(!G.length)return h+'<div class="tpk-empty">Nothing in the overnight bag yet.<br><br><button class="tpk-b go" onclick="tpkNightDraft()">✨ Starter for the overnight bag</button></div>';
  G.forEach(g=>{h+='<div class="tpk-sub" style="font-weight:700;margin-top:10px">'+esc(g.name)+"</div>";g.rows.forEach(x=>{h+=rowHtml(g.who,x,{night:true});});});
  return h+'<div class="tpk-sub">To put more in, tap a row’s bag on its list until it says 🛏 Overnight bag.</div>';
}
function nightPrevHtml(){
  const P=tpkNPrev;let h='<div class="tpk-sub">Take off what you don’t want. Nothing is saved until you tap Use these.</div>',who=null;
  if(!P.rows.length)h+='<div class="tpk-empty">Nothing left in the starter.</div>';
  P.rows.forEach((L,i)=>{const p=person(L.who);if(!p)return;
    if(L.who!==who){who=L.who;h+='<div class="tpk-sub" style="font-weight:700;margin-top:10px">'+esc(p.name)+"</div>";}
    h+='<div class="tpk-row"><span class="tpk-em">'+esc(L.emoji)+'</span><span class="tpk-t">'+esc(L.t)
      +(L.from?"<small>Move 1 from the suitcase: "+esc(L.from)+"</small>":"")+"</span>"
      +(L.from?"":'<span class="tpk-n"><button class="tpk-b" onclick="tpkNightCount('+i+',-1)">−</button>'+esc(L.n)+'<button class="tpk-b" onclick="tpkNightCount('+i+',1)">+</button></span>')
      +'<button class="tpk-b" title="Take it off" onclick="tpkNightDrop('+i+')">✕</button></div>';});
  return h+'<div style="margin:10px 0"><button class="tpk-b go"'+(P.rows.length?"":" disabled")+' onclick="tpkNightUse()">✓ Use these ('+P.rows.length+')</button> <button class="tpk-b" onclick="tpkNightNo()">Cancel</button></div>';
}
function listHtml(who){
  const p=person(who);if(!p)return "";
  const T=tally(who),W=jq(who),R=rowsOf(who);
  let h='<div class="tpk-h">'+esc(p.name)+' <span class="tpk-sub" style="margin:0;font-family:\'DM Sans\',sans-serif">'+T.in+" of "+T.all+" packed</span>"
    +(T.bed?'<button class="tpk-b go" onclick="tpkAllChecked(\''+W+'\')">👍 All checked ('+T.bed+")</button>":"")+"</div>";
  h+='<div class="tpk-filters">'+TPK_FILTERS.map(f=>chip(tpkFilter===f[0],f[1]+(f[0]==="buy"&&T.buy?" ("+T.buy+")":""),"tpkFilterSet('"+f[0]+"')")).join("")+"</div>";
  if(!R.length)h+='<div class="tpk-empty">Nothing on this list yet.</div>';
  if(tpkFilter==="bag"){
    TPK_BAGS.forEach(b=>{const xs=R.filter(x=>bagOf(x.r)[0]===b[0]);if(!xs.length)return;h+='<div class="tpk-sub" style="font-weight:700;margin-top:10px">'+b[1]+" "+b[2]+" · "+xs.length+"</div>";xs.forEach(x=>{h+=rowHtml(who,x);});});
  }else{
    const xs=R.filter(x=>tpkFilter==="buy"?stOf(x.r)==="buy":tpkFilter==="notin"?stOf(x.r)!=="in":true);
    if(R.length&&!xs.length)h+='<div class="tpk-empty">'+(tpkFilter==="buy"?"Nothing to buy. 🎉":"Everything is packed. 🎉")+"</div>";
    xs.forEach(x=>{h+=rowHtml(who,x);});
  }
  h+='<div class="tpk-row"><input id="tpk-add" class="tpk-in" style="flex:1 1 200px" maxlength="'+TPK_T_MAX+'" placeholder="Add a thing to pack"><button class="tpk-b go" onclick="tpkAdd(\''+W+'\')">＋ Add</button>'
    +'<button class="tpk-b" onclick="tpkDraft(\''+W+'\')">✨ '+(R.length?"Starter ideas":"Write a first list")+"</button></div>";
  return h;
}
function draw(){
  if(!tpkRoot)return;
  if(!canSee()){tpkRoot.innerHTML="";return;}
  if(!tpkLoaded){tpkRoot.innerHTML='<div class="tpk-empty">Loading the packing lists…</div>';return;}
  const L=lists();if(!person(tpkWho))tpkWho=L[0].id;
  const home=homeOffered();if(tpkView==="home"&&!home)tpkView="lists";if(tpkView==="night"&&!tpkNight)tpkView="lists";
  let h='<div class="tpk-wrap"><div class="tpk-tabs">'+chip(tpkView==="lists","🎒 Lists","tpkViewSet('lists')")+chip(tpkView==="morning","⏰ Morning we leave","tpkViewSet('morning')")
    +(tpkNight?chip(tpkView==="night","🛏 Overnight bag","tpkViewSet('night')"):"")+(home?chip(tpkView==="home","🏠 Pack to go home","tpkViewSet('home')"):"")+"</div>";
  if(tpkView==="morning"){
    const G=morning(),all=G.reduce((s,g)=>s+g.rows.length,0),done=G.reduce((s,g)=>s+g.rows.filter(x=>stOf(x.r)==="in").length,0);
    h+='<div class="tpk-h">⏰ Morning we leave <span class="tpk-sub" style="margin:0">'+done+" of "+all+" in</span></div>";
    if(!G.length)h+='<div class="tpk-empty">Nothing marked ⏰ yet. Tap ⏰ on a row when it can’t be packed until the morning.</div>';
    G.forEach(g=>{h+='<div class="tpk-sub" style="font-weight:700;margin-top:10px">'+esc(g.name)+"</div>";g.rows.forEach(x=>{h+=rowHtml(g.who,x,{morning:true});});});
    tpkRoot.innerHTML=h+"</div>";return;
  }
  if(tpkView==="night"){tpkRoot.innerHTML=h+nightHtml()+"</div>";return;}
  h+='<div class="tpk-who">'+L.map(p=>{const T=tally(p.id);return chip(tpkWho===p.id,esc(p.name)+(T.all?" · "+(tpkView==="home"?T.back:T.in)+"/"+T.all:""),"tpkWhoSet('"+jq(p.id)+"')");}).join("")+"</div>";
  if(tpkView==="home"){
    const xs=homeRows(tpkWho),p=person(tpkWho),n=xs.filter(x=>x.r.back).length;
    h+='<div class="tpk-h">🏠 '+esc(p.name)+' <span class="tpk-sub" style="margin:0">'+n+" of "+xs.length+" back in the bag</span></div>"
      +'<div class="tpk-sub">Comfort things and chargers are at the top. Tick each thing as it goes back in.</div>';
    if(!xs.length)h+='<div class="tpk-empty">Nothing on this list.</div>';
    xs.forEach(x=>{h+=rowHtml(tpkWho,x,{home:true});});
  }else if(tpkPrev)h+=previewHtml();
  else h+=listHtml(tpkWho);
  tpkRoot.innerHTML=h+"</div>";
}

// ── taps ──
function tpkViewSet(v){tpkView=v;tpkEdit=null;tpkAsk=null;tpkPrev=null;tpkNPrev=null;draw();}
function tpkWhoSet(w){if(!person(w))return;tpkWho=w;tpkEdit=null;tpkAsk=null;tpkPrev=null;tpkDel="";draw();}
function tpkFilterSet(f){tpkFilter=f;tpkAsk=null;draw();}
function one(who,id,field,v){if(!canSee()||!row(who,id))return false;const up={};up[rowPath(who,id)+(field?"/"+field:"")]=v;const ok=put(up);draw();return ok;}
function tpkCount(who,id,d){const r=row(who,id);if(!r)return;const n=Math.max(1,Math.min(TPK_N_MAX,(Math.floor(+r.n)||1)+d));if(n!==(+r.n||1))one(who,id,"n",n);}
function tpkBag(who,id){const r=row(who,id);if(!r)return;const i=TPK_BAGS.findIndex(b=>b[0]===bagOf(r)[0]);one(who,id,"bag",TPK_BAGS[(i+1)%TPK_BAGS.length][0]);}
function tpkStep(who,id,dir){const r=row(who,id);if(!r)return;const s=stOf(r),n=nextSt(s,who,dir<0?-1:1);if(n!==s){if(tpkAsk&&tpkAsk.id===id)tpkAsk=null;one(who,id,"st",n);}}
function tpkStepTo(who,id,st){if(!TPK_ST[st])return;tpkAsk=null;one(who,id,"st",st);}
function tpkLast(who,id){const r=row(who,id);if(r)one(who,id,"last",r.last?null:true);}
function tpkBack(who,id){const r=row(who,id);if(r)one(who,id,"back",r.back?null:true);}
function tpkAllChecked(who){   // one tap: every "on the bed" row on this list → checked
  if(!canSee())return;const up={};rowsOf(who).forEach(x=>{if(stOf(x.r)==="bed")up[rowPath(who,x.id)+"/st"]="ok";});
  if(Object.keys(up).length&&put(up))toast("👍 Checked");draw();
}
function tpkAdd(who){
  if(!canSee()||!person(who))return;const t=val("tpk-add").trim().slice(0,TPK_T_MAX);if(!t)return;
  const up={};up[rowPath(who,rid())]={t,emoji:"▫️",n:1,bag:"case",st:"have"};if(put(up)){const e=document.getElementById("tpk-add");if(e)e.value="";}draw();
}
function tpkOpen(who,id){if(!row(who,id))return;tpkEdit={who,id};tpkDel="";tpkAsk=null;draw();}
function tpkCancel(){tpkEdit=null;tpkDel="";draw();}
function tpkSave(){
  const e=tpkEdit;if(!e)return;const r=row(e.who,e.id);if(!r){tpkCancel();return;}
  const t=val("tpk-ed-t").trim().slice(0,TPK_T_MAX),em=val("tpk-ed-e").trim().slice(0,8),note=val("tpk-ed-note").trim().slice(0,TPK_NOTE_MAX);
  if(!t){toast("A row needs some words");return;}
  const up={},p=rowPath(e.who,e.id);
  if(t!==(r.t||""))up[p+"/t"]=t;if((em||"▫️")!==(r.emoji||"▫️"))up[p+"/emoji"]=em||"▫️";if(note!==(r.note||""))up[p+"/note"]=note||null;
  if(Object.keys(up).length)put(up);tpkEdit=null;draw();
}
function tpkDelete(who,id){
  if(!row(who,id))return;const k=who+"/"+id;if(tpkDel!==k){tpkDel=k;draw();return;}
  tpkDel="";tpkEdit=null;one(who,id,null,null);
}
// ✨ the first draft: a preview only — written when she taps Use this list. Rows already on the list (same words) are left out.
function tpkDraft(who){
  const p=person(who);if(!canSee()||!p)return;
  const have={};rowsOf(who).forEach(x=>{have[String(x.r.t||"").trim().toLowerCase()]=1;});
  const pp=p.id==="family"?Object.assign({},p,{count:((tpkCtx.people||[]).length)||1}):p;
  tpkPrev={who,rows:draft(tpkCtx.trip,tpkCtx.days,pp).filter(r=>!have[r.t.toLowerCase()])};tpkEdit=null;tpkAsk=null;draw();
}
function tpkPrevDrop(i){if(tpkPrev&&tpkPrev.rows[i]){tpkPrev.rows.splice(i,1);draw();}}
function tpkPrevCount(i,d){const r=tpkPrev&&tpkPrev.rows[i];if(!r)return;r.n=Math.max(1,Math.min(TPK_N_MAX,r.n+d));draw();}
function tpkPrevNo(){tpkPrev=null;draw();}
function tpkPrevUse(){
  const P=tpkPrev;if(!P||!canSee()||!P.rows.length)return;
  const up={};P.rows.forEach(r=>{up[rowPath(P.who,rid())]=JSON.parse(JSON.stringify(r));});
  if(put(up)){tpkPrev=null;toast("🎒 "+P.rows.length+" things on the list");}else if(dry())toast("Dry run — nothing is saved");
  draw();
}
// 🛒 Need to buy → the Shopping List: one tap per row, the same "already there / already have it" check as Seasons
function shopCheck(name){let dup=null,have="";try{if(typeof grFindDup==="function")dup=grFindDup(name)||null;}catch(e){}try{if(typeof grHaveIt==="function")have=grHaveIt(name)||"";}catch(e){}return {dup,have};}
function shopLabel(){const T=(tpkCtx&&tpkCtx.trip)||{};return ((T.emoji||"🧳")+" "+(T.name||"Trip")).trim();}
function tpkShop(who,id,force){
  const r=row(who,id);if(!r||!canSee())return;
  if(r.gr){toast("Already on the Shopping List");return;}
  if(dry()){toast("Dry run — nothing is sent");return;}
  if(typeof grCreate!=="function")return;
  if(!force){const c=shopCheck(r.t);if(c.dup||c.have){tpkAsk={who,id,why:c.dup?"on":"have",txt:c.have,dup:(c.dup&&c.dup.kind==="item"&&c.dup.id)||""};draw();return;}}
  tpkAsk=null;const p={name:String(r.t||"").slice(0,80),ref:{tp:tpkTid+"/"+who+"/"+id}};if(+r.n>1)p.qty=+r.n;
  let gid="";try{gid=grCreate(p,{k:"trip",lbl:shopLabel()},null);}catch(e){gid="";}
  if(gid){const up={};up[rowPath(who,id)+"/gr"]=gid;put(up);toast("🛒 "+r.t+" → Shopping List");}
  draw();
}
function tpkShopSame(who,id){const g=tpkAsk&&tpkAsk.dup;if(!g||!row(who,id))return;tpkAsk=null;one(who,id,"gr",g);}
function tpkAskNo(){tpkAsk=null;draw();}
// 🛏 the overnight-bag starter: a preview only — written when she taps Use these, as ONE update (new night rows, plus "move 1" counts)
function tpkNightDraft(){
  if(!canSee()||!tpkNight||nightRows().length)return;
  tpkNPrev={rows:nightDraft(lists()).filter(L=>person(L.who)).map(L=>{const F=moveFrom(L);if(F)L.from=F.map(f=>f.t+" ("+f.n+")").join(", ");return L;})};
  draw();
}
function tpkNightDrop(i){if(tpkNPrev&&tpkNPrev.rows[i]){tpkNPrev.rows.splice(i,1);draw();}}
function tpkNightCount(i,d){const L=tpkNPrev&&tpkNPrev.rows[i];if(!L||L.from)return;L.n=Math.max(1,Math.min(TPK_N_MAX,L.n+d));draw();}
function tpkNightNo(){tpkNPrev=null;draw();}
function tpkNightUse(){
  const P=tpkNPrev;if(!P||!canSee()||!tpkNight||!P.rows.length)return;
  const up={};let short=0;
  P.rows.forEach(L=>{
    if(!person(L.who))return;
    up[rowPath(L.who,rid())]={t:L.t,emoji:L.emoji,n:L.from?1:L.n,bag:"night",st:"have"};
    if(!L.from)return;
    const F=moveFrom(L),ps=F?F.map(f=>rowPath(L.who,f.id)+"/n"):[];   // read again now: the list may have changed since the preview
    if(F&&ps.every(p=>!(p in up)))F.forEach((f,j)=>{up[ps[j]]=f.n-1;});else short++;
  });
  if(put(up)){tpkNPrev=null;toast("🛏 Overnight bag ready"+(short?" (the suitcase counts changed, so "+short+" stayed as they were)":""));}
  else if(dry())toast("Dry run — nothing is saved");
  draw();
}

window.renderTripPack=function(el,ctx){
  tpkRoot=el||null;tpkCtx=ctx||null;
  if(!el)return;
  if(!canSee()||!ctx||!okId(ctx.tid)){leave();el.innerHTML="";return;}   // role "kid": nothing here (tripkid.js is the kids' page)
  if(tpkNightTid!==ctx.tid){tpkNPrev=null;readDrive(ctx.tid);}   // 🛏 ONE read of the drive per opening
  if(!document.getElementById("tpk-style")){const s=document.createElement("style");s.id="tpk-style";s.textContent=TPK_CSS;document.head.appendChild(s);}
  if(tpkTid!==ctx.tid){tpkWho="";tpkView="lists";tpkFilter="all";tpkEdit=null;tpkAsk=null;tpkPrev=null;tpkDel="";}
  listen(ctx.tid);draw();
};
window.tripPackLeave=function(){leave();tpkRoot=null;tpkEdit=null;tpkAsk=null;tpkPrev=null;tpkNPrev=null;tpkNight=false;tpkNightTid="";};   // the shell calls this when the 🎒 tab is left
Object.assign(window,{tpkViewSet,tpkWhoSet,tpkFilterSet,tpkCount,tpkBag,tpkStep,tpkStepTo,tpkLast,tpkBack,tpkAllChecked,tpkAdd,tpkOpen,tpkCancel,tpkSave,tpkDelete,
  tpkDraft,tpkPrevDrop,tpkPrevCount,tpkPrevNo,tpkPrevUse,tpkShop,tpkShopSame,tpkAskNo,tpkNightDraft,tpkNightDrop,tpkNightCount,tpkNightNo,tpkNightUse});
window._tpkTest={draft,counts,nightsOf,washGap,put,OK:TPK_OK,nextSt,ladder,morning,homeOffered,homeRows,tally,rowsOf,shopCheck,shopLabel,draw,
  data:()=>tpkData,setData:d=>{tpkData=d||{};tpkLoaded=true;},listening:()=>!!tpkRef,preview:()=>tpkPrev,ask:()=>tpkAsk,edit:()=>tpkEdit,
  view:()=>tpkView,who:()=>tpkWho,hasSleep,nightDraft,nightRows,moveFrom,night:()=>tpkNight,nightPrev:()=>tpkNPrev,reset:()=>{tpkWho="";tpkView="lists";tpkFilter="all";tpkEdit=null;tpkAsk=null;tpkPrev=null;tpkDel="";tpkNPrev=null;}};
})();
// TRIPPACK_END

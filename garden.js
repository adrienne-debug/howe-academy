// GARDENPAGE_START — 🌱 Mom's Day ▸ 🌱 Garden (and Dad's Day ▸ 🌱 Garden on his own link). Plan steps 1 and 2 of
// PLAN_garden_2026-12-01.md (§4.1–§4.6, §4.12–§4.14). Her words 2026-12-01: "making sure the seeds are started and when they need
// to be started is going to be the most important thing, since we are in December … the greenhouses, if they're heated versus
// unheated, matters as well"; the dates "preloaded, but if a person would like to change those dates, they could. And then those
// dates would stay in theirs … for the years to come"; "each person can updates a change of dates for their own apps"; "your picks
// are great" (its own tab, NC State's dates word for word with a "play it safe" switch, Mom and Dad only); and, about what a family
// owns, "but remember other people have the other things" — every setup is offered and works, nothing defaults to any one family's.
//
// THE PAGE, three sections (no "coming soon" tabs for later steps):
//   This week   what to do now for the crops the family picked, from gardenstart.thisWeek (greenhouse, frame and cover rows come
//               in through moreRows from gardengh.ghRows): ⏰ last call · ✅ do now · 🔜 coming up · 🕰 still time for a later
//               planting · 🌧 missed, kindly, with the next chance. Each line: ✓ Started (or ✓ Planted) and 💤 Not this week.
//   Crops       NC State's 56, then "More crops" (the extra pack, loaded only when opened or when one of them is picked). Tick =
//               picked; spring / fall / both. A crop's card puts every way to start it side by side (💡 indoors · 🌱 seed in the
//               ground · 🪴 plant out · 🏠 greenhouse · frames and covers) for what the family has, or every way at once.
//   ⚙ My garden ZIP (a plain box for now), the six frost and freeze dates (changeable), play it safe, and what the family has.
//
// DATA — this file is the only reader and the only writer of garden/; index.html never reads it. Nothing is read until the page
// or the 🔴 NOW line asks; the NOW line reads garden/picks first and goes no further for a family with no picks.
//   garden/place                {zip?, pack:"nc-central", frost:{…only the changed fields, "MM-DD"}, safeMode?, has:{shelf, mat,
//                               gh:"unheated"|"35"|"45"|"60", glazing, cover, frame, tunnel, wow, jugs}, ts}        (Mom)
//   garden/picks/<cropId>       {on:true, spring?, fall?, ts}   — no season flag = every season                      (Mom)
//   garden/dates/<cropId>/<key> {from:"MM-DD", to:"MM-DD", by, ts} — a family's own dates: month-day, so they repeat
//                               every year; ↩ Put back removes that one record. A greenhouse row's key carries the house
//                               level ("gh-spring-kept60"), because a heated house's date is not an unheated one's.       (Mom)
//   garden/plantings/<pid>      {crop, year, season, how:<place>, key:<row key>, did:{sown|out|harden:"YYYY-MM-DD"}, ts} —
//                               ✓ Started; the line leaves This week for that window. ↩ Undo removes it.        (Mom or Dad)
//   garden/snooze/<cropId>/<key> "YYYY-MM-DD" = the day the line comes back (7 days on). ↩ Undo removes it.    (Mom or Dad)
// One write door, put(path, value): one record per call, only the paths in GD_OK, Mom-only paths (place, picks, dates) only for
// Mom, and only when db && !_dryRun() (?dryrun=1 writes nothing). Every reminder, every date and every count is worked out each
// time, never stored. The built-in files are never changed.
//
// FILES it loads itself, on demand (cache-busted on GitHub Pages like every lazy file): gardenpack_nc_central.js (NC State's 56),
// gardenstart.js (the date engine), gardengh.js (greenhouse and covers), and gardenpack_nc_central_extra.js only when "More crops"
// is opened or a picked crop is one of them. The extra pack has no windows() of its own: xWins() below turns its dated and "like"
// windows into the engine's shape (keeping their own sureness — never NC State's); a window with only months or words makes no
// reminder and is shown as words on the card.
//
// Words (her rule: plain, for someone who has never gardened): "plant out", "seed in the ground", "sprout"; plain() rewrites the
// data's "transplant", "direct sow" and "germinate". Worked-out and best-guess dates say "about". No family's names or places.
(function(){
"use strict";
const NODES=["place","picks","dates","plantings","snooze"];
const GD_OK=/^garden\/(place|picks\/[a-z0-9-]+|dates\/[a-z0-9-]+\/[a-z0-9-]+|plantings\/[A-Za-z0-9_-]+|snooze\/[a-z0-9-]+\/[a-z0-9-]+)$/;
const GD_MOM=/^garden\/(place|picks|dates)(\/|$)/;   // setting up the plan is Mom's; ✓ Started and 💤 are Mom's or Dad's
const FILES={
  pack:{f:"gardenpack_nc_central.js",ok:()=>!!pk("nc-central")},
  eng:{f:"gardenstart.js",ok:()=>!!window.HA_GARDEN_START},
  gh:{f:"gardengh.js",ok:()=>!!window.HA_GARDEN_GH},
  extra:{f:"gardenpack_nc_central_extra.js",ok:()=>!!pk("nc-central-extra")}
};
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const PLACES=[["indoors","💡","Start indoors under lights"],["seed","🌱","Seed in the ground"],["plant","🪴","Plant out"],["gh","🏠","Greenhouse"],
  ["frame","🧊","Cold frame"],["cover","⛺","Row cover or low tunnel outside"],["wow","💧","Wall-o-Water"],["jugs","🥛","Milk-jug sowing"]];
const FROST=[["lastFreeze","Last freeze in spring","Half of years have no 32°F night after this day."],
  ["lastFrost","Last frost in spring","Half of years have no light frost (36°F) after this day."],
  ["frostFree","Frost-free day","After this, a frost is unlikely."],
  ["safe","Safe for tender plants","Play it safe holds tomatoes, peppers, squash and other tender plants until this day."],
  ["firstFrost","First frost in fall","Half of years have a light frost (36°F) by this day."],
  ["firstFreeze","First freeze in fall","Half of years have a 32°F night by this day."]];
const GH_LV=[["none","No greenhouse"],["unheated","Unheated (or a hoop house)"],["35","Heated, kept just above freezing (35–40°F)"],["45","Heated, kept cool (45–50°F)"],["60","Heated, kept warm (60–65°F nights)"]];
const GLAZE=[["","Not sure"],["poly1","One layer of plastic"],["poly2","Two layers of plastic"],["pc","Twin-wall polycarbonate"],["glass","Glass"]];
const INCOVER=[["none","None"],["ag19","Light"],["ag30","Medium"],["ag50","Heavy"]];
const TICKS=[["shelf","💡","A light shelf indoors (grow lights)"],["mat","🔥","A heat mat for sprouting seed"],["frame","🧊","A cold frame"],
  ["tunnel","⛺","A low tunnel or row cover outside"],["wow","💧","Wall-o-Water (water-filled sleeves around a plant)"],["jugs","🥛","Milk-jug sowing outside (winter sowing)"]];
// "show every way": every greenhouse level side by side (unheated with and without a row cover inside)
const EVERY=[{gh:"unheated",cover:"none"},{gh:"unheated",cover:"ag30"},{gh:"35"},{gh:"45"},{gh:"60"}];
const GROUPS=[["vegetable","🥬 Vegetables"],["herb","🌿 Herbs"],["perennial-veg","🌱 Perennial vegetables"],["small-fruit","🍓 Berries"],["vine","🍇 Vines"],
  ["tree-fruit","🍑 Fruit trees"],["nut","🌰 Nuts"],["flower","🌼 Edible flowers"],["cover","🟫 Cover crops"]];

let gd={place:null,picks:{},dates:{},plantings:{},snooze:{}};
const seen={}, listening={}, fst={};
let root=null, ah="", role="mom", sec="week", card=null, cardFrom="crops", every=false, q0="", more=false;
let startAt=null, edit=null, undo=null, msg="", nowAsked=false, nowLast="", xvCache=null;
const lineMap={};

function pk(id){try{return (window.HA_GARDEN_PACKS||{})[id]||null;}catch(e){return null;}}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function q(s){return esc("'"+String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'");}   // a value inside onclick="…(…)"
function today(){try{if(typeof _todayStr==="function")return _todayStr();}catch(e){}return new Date().toISOString().slice(0,10);}
function isIso(s){return /^\d{4}-\d\d-\d\d$/.test(String(s||""));}
function isMd(s){return /^\d\d-\d\d$/.test(String(s||""));}
function addDays(iso,n){const p=iso.split("-");const d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n,12));return d.toISOString().slice(0,10);}
function fmtIso(iso){return isIso(iso)?MON[+iso.slice(5,7)-1]+" "+(+iso.slice(8)):"";}
function fmtMd(md){return isMd(md)?MON[+md.slice(0,2)-1]+" "+(+md.slice(3)):"";}
function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}
function dry(){try{return typeof _dryRun==="function"&&!!_dryRun();}catch(e){return false;}}
function live(){return typeof db!=="undefined"&&!!db&&!dry();}
function toast(m){try{if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}
function momOk(){try{return typeof momHere==="function"&&!!momHere();}catch(e){return false;}}
function dadOk(){try{return typeof _kioskD==="function"&&!!_kioskD();}catch(e){return false;}}
function isMom(){return role==="mom"&&momOk();}
function rid(){return "p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
// her rule: plain words for someone who has never gardened
function plain(t){
  return String(t==null?"":t)
    .replace(/\btransplant(?:ed)? out\b/gi,"plant out").replace(/\btransplanting\b/gi,"moving young plants").replace(/\btransplanted\b/gi,"moved")
    .replace(/\btransplants\b/gi,"young plants").replace(/\btransplant\b/gi,"young plant")
    .replace(/\bdirect[- ]sow(n|ing)?\b/gi,(m,x)=>"sow"+(x||"")+" in the ground").replace(/\bdirect[- ]seed(ed|ing)?\b/gi,(m,x)=>"seed"+(x||"")+" in the ground")
    .replace(/\bgerminat(ion|ing|es|ed|e)\b/gi,(m,x)=>({ion:"sprouting",ing:"sprouting",es:"sprouts",ed:"sprouted",e:"sprout"})[x.toLowerCase()]);
}

// ── the one write door ──
function put(path,val){
  if(typeof path!=="string"||!GD_OK.test(path)){try{console.warn("garden: refused a write outside its own records",path);}catch(e){}return false;}
  if(GD_MOM.test(path)&&!isMom()){try{console.warn("garden: that one is Mom's",path);}catch(e){}return false;}
  if(val!==null&&typeof val!=="string"&&(typeof val!=="object"||Array.isArray(val)))return false;
  const a=path.split("/");
  if(a.length===2)gd.place=val===null?null:clone(val);
  else{let c=gd[a[1]];if(!c||typeof c!=="object")c=gd[a[1]]={};for(let i=2;i<a.length-1;i++){if(!c[a[i]]||typeof c[a[i]]!=="object")c[a[i]]={};c=c[a[i]];}
    const k=a[a.length-1];if(val===null)delete c[k];else c[k]=clone(val);}   // this device sees it now; the listener confirms
  if(live()){const r=db.ref(path);if(val===null)r.remove();else r.set(val);}
  return true;
}

// ── reading: only after the page or the NOW line asks ──
function listen(k){
  if(listening[k])return;listening[k]=true;
  if(typeof db==="undefined"||!db){seen[k]=true;return;}
  try{db.ref("garden/"+k).on("value",s=>{const v=s.val();gd[k]=(v&&typeof v==="object")?v:(k==="place"?null:{});seen[k]=true;changed();});}catch(e){seen[k]=true;}
}
function allSeen(){return NODES.every(k=>seen[k]);}
function picked(id){const p=(gd.picks||{})[id];return !!(p&&p.on);}
function hasPicks(){return Object.keys(gd.picks||{}).some(picked);}
function need(k){
  const F=FILES[k];if(F.ok()){fst[k]="ok";return;}
  if(fst[k]==="loading"||fst[k]==="fail")return;
  fst[k]="loading";
  let s;try{s=document.createElement("script");}catch(e){fst[k]="fail";return;}
  let host="";try{host=location.hostname||"";}catch(e){}
  s.src=/github\.io$/.test(host)?F.f+"?v="+Date.now():F.f;
  s.onload=()=>{fst[k]=F.ok()?"ok":"fail";changed();};
  s.onerror=()=>{fst[k]="fail";changed();};
  document.head.appendChild(s);
}
function wake(){NODES.forEach(listen);need("pack");need("eng");need("gh");xNeed();}
function core(){return (FILES.pack.ok()&&FILES.eng.ok()&&FILES.gh.ok())?{B:pk("nc-central"),S:window.HA_GARDEN_START,H:window.HA_GARDEN_GH}:null;}
function xNeed(){   // the extra pack: only when "More crops" is open or a picked crop is one of them
  if(FILES.extra.ok())return;
  if(more){need("extra");return;}
  const C=core();if(!C)return;
  if(Object.keys(gd.picks||{}).some(id=>picked(id)&&!C.B.byId(id)))need("extra");
}
function onPage(){try{return typeof tab!=="undefined"&&tab==="moms-plan"&&typeof mpSubView!=="undefined"&&/^(dad)?garden$/.test(mpSubView)&&!!root;}catch(e){return false;}}
function busy(){try{const a=document.activeElement;return !!(a&&root&&root.contains&&root.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));}catch(e){return false;}}
function changed(){
  if(nowAsked&&hasPicks())wake();else if(root)xNeed();
  if(onPage()){if(!busy())draw();else patchMore();return;}
  if(nowAsked){const s=nowSig();if(s!==nowLast){nowLast=s;try{if(typeof giftNowRepaint==="function")giftNowRepaint();}catch(e){}}}
}

// ── the extra pack in the engine's shape (its windows keep their own sureness; never NC State's) ──
const XHOW={seed:"seed",plant:"transplant",slip:"transplant",bulb:"bulb",crown:"crown",tuber:"tuber","bare-root":"plant",container:"plant",division:"plant"};
const XCODE={seed:"S",plant:"T",slip:"T",bulb:"B",crown:"C",tuber:"Tu","bare-root":"P",container:"P",division:"P"};
const XKIND={slip:"slips",bulb:"bulbs or sets",crown:"crowns",tuber:"tubers","bare-root":"bare-root plants",container:"plants in pots",division:"divisions"};
function xWins(crop,B){
  const out=[];if(!crop)return out;
  const st=crop.more&&crop.more.start&&crop.more.start.v;
  const sowable=crop.life!=="perennial"||st==="indoors"||st==="either";   // no "start indoors" row for a tree, a bush or a bought herb plant
  (crop.win||[]).concat(crop.plantWhen||[]).forEach(w=>{
    if(!w||!XCODE[w.how])return;
    let code=XCODE[w.how];if(code==="T"&&!sowable)code="P";
    const base={how:XHOW[w.how],code,season:w.season,src:w.src,sure:w.sure};
    if(w.where==="indoors")base.where="indoors";
    const note=[XKIND[w.how]||"",w.note||""].filter(Boolean).join(" · ");
    if(isMd(w.from)&&isMd(w.to)){out.push(Object.assign(base,{from:w.from,to:w.to},note?{note}:{}));return;}
    if(w.like&&B&&typeof B.byId==="function"){
      const lc=B.byId(w.like);if(!lc)return;
      B.windows(lc).filter(x=>x.season===w.season&&(w.how==="seed"?x.code==="S":x.code!=="S")).forEach(x=>
        out.push(Object.assign({},base,{from:x.from,to:x.to,sure:"calc",note:"same dates as NC State's "+lc.name.toLowerCase()+(note?" · "+note:"")})));
    }
  });
  return out.sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0);
}
function xv(C){
  const X=pk("nc-central-extra");if(!X||!C)return null;
  if(!xvCache||xvCache._x!==X)xvCache={id:X.id,name:X.name,_x:X,crops:X.crops,sources:X.sources,seedlingWeeks:[6,8],byId:id=>X.byId(id),windows:c=>xWins(c,C.B)};
  return xvCache;
}
function packsFor(C){const L=[C.B],X=xv(C);if(X)L.push(X);return L;}
function findCrop(C,id){let c=C.B.byId(id);if(c)return {crop:c,pack:C.B,x:false};const X=xv(C);c=X&&X.byId(id);return c?{crop:c,pack:X,x:true}:null;}

// ── the family's place, what it has, and its own dates ──
function prof(C){
  const p=gd.place||{},f=(p.frost&&typeof p.frost==="object")?p.frost:{},own={};
  FROST.forEach(([k])=>{if(isMd(f[k]))own[k]=f[k];});
  if(p.safeMode)own.safeMode=true;
  return C.S.profileDefault(C.B,own);
}
function hasOf(){const h=gd.place&&gd.place.has;return (h&&typeof h==="object")?clone(h):{};}
function tagOf(h){const g=h&&h.gh;if(g==="unheated")return (h.cover&&h.cover!=="none")?"unheatedcover":"unheated";return (g==="35"||g==="45"||g==="60")?"kept"+g:"";}
function withChanges(C,rows,ch,tag){
  return rows.map(r0=>{
    const r=Object.assign({},r0);r.ckey=(r.place==="gh"&&tag)?r.key+"-"+tag:r.key;
    const c=ch&&ch[r.ckey];
    if(c&&typeof c==="object"){const f=C.S.mdNorm(c.from),t=C.S.mdNorm(c.to);
      if(f||t){r.orig={from:r.from,to:r.to};r.from=f||r.from;r.to=t||r.to;r.sure="yours";if(C.S.mdToDoy(r.from)>C.S.mdToDoy(r.to))r.wraps=true;else delete r.wraps;}}
    return r;
  });
}
function moreFor(C,h){const tag=tagOf(h);return (crop,pack,pr,ch)=>withChanges(C,C.H.ghRows(crop,pack,pr,h),ch,tag);}
function ck(r){return r.ckey||r.key;}

// ── This week ──
function doneFor(crop,key,year){const P=gd.plantings||{};return Object.keys(P).some(id=>{const p=P[id];return p&&p.crop===crop&&p.key===key&&+p.year===year;});}
function snoozed(crop,key,t){const s=((gd.snooze||{})[crop]||{})[key];return isIso(s)&&t<s;}
function yearOf(C,it){
  if(it.start)return +it.start.slice(0,4);
  const y=+it.ended.slice(0,4);return C.S.mdToDoy(it.row.from)<=C.S.mdToDoy(it.ended.slice(5))?y:y-1;   // a missed window: the year it opened
}
function weekNow(t){
  const C=core();if(!C)return null;
  t=t||today();
  const h=hasOf(),w=C.S.thisWeek(gd.picks||{},packsFor(C),prof(C),gd.dates||{},t,{has:h,moreRows:moreFor(C,h)});
  const keep=it=>{it.year=yearOf(C,it);it.ck=ck(it.row);return !doneFor(it.crop,it.ck,it.year)&&!snoozed(it.crop,it.ck,t);};
  const items=w.items.filter(keep),missed=w.missed.filter(keep);
  const by=s=>items.filter(i=>i.status===s);
  return {t,last:by("last"),open:by("open"),soon:by("soon"),later:by("later"),missed,unknown:w.unknown||[],all:items};
}
function actWords(r){
  const p=r.place,a=r.act;
  if(p==="indoors")return "Start indoors under lights";
  if(p==="seed")return "Sow in the garden";
  if(p==="plant"){const k=plain(String(r.note||"").split(/ · |\. /)[0]);return /^(young plants|sets or young plants|crowns|tubers|slips|cloves|bulbs or sets|bare-root plants|plants in pots|divisions)$/.test(k)?"Plant out "+k:"Plant out";}
  if(p==="gh")return a==="sow"?"Sow in the greenhouse":a==="harden"?"Toughen up seedlings (harden off) in the greenhouse":a==="grow"?"Grow seedlings on in the greenhouse":"Plant in the greenhouse";
  if(p==="frame")return a==="sow"?"Sow in the cold frame":"Plant in the cold frame";
  if(p==="cover")return "Plant under a row cover or low tunnel";
  if(p==="wow")return a==="hold"?"Set up the Wall-o-Water":"Plant inside the Wall-o-Water";
  if(p==="jugs")return "Sow in milk jugs outside";
  return a==="sow"?"Sow":"Plant";
}
const PLACE_SHORT={indoors:"start indoors",seed:"sow in the garden",plant:"plant out",gh:"in the greenhouse",frame:"in the cold frame",cover:"under a row cover",wow:"with a Wall-o-Water",jugs:"in milk jugs"};
function noteOf(r){   // the row's note and reason, minus the "what is planted" that actWords already says
  let n=plain(r.note||"");
  if(r.place==="plant"){const k=plain(String(r.note||"").split(/ · |\. /)[0]);if(/^Plant out /.test(actWords(r))&&n.indexOf(k)===0)n=n.slice(k.length).replace(/^(\. | · )/,"");}
  return [n,plain(r.why||"")].filter(Boolean).join(" · ");
}
function about(r){return (r.sure==="calc"||r.sure==="guess")?"about ":"";}
function span(r){return about(r)+fmtMd(r.from)+" – "+fmtMd(r.to);}
function when(it){
  if(it.status==="last")return it.daysLeft===0?"Last day today":"Last call: until "+fmtIso(it.end)+" ("+it.daysLeft+(it.daysLeft===1?" day":" days")+" left)";
  if(it.status==="open")return "Now, until "+fmtIso(it.end);
  if(it.status==="soon")return "Opens "+fmtIso(it.start)+(it.daysUntil===1?" (tomorrow)":" (in "+it.daysUntil+" days)");
  if(it.status==="later")return "Still fine until "+fmtIso(it.end)+" for a later planting";
  const n=it.next;
  return "This window closed "+fmtIso(it.ended)+". "+(n?"Next chance: "+(PLACE_SHORT[n.place]||n.place)+(n.daysUntil===0?" — open now.":", from "+fmtIso(n.start)+" (in "+n.daysUntil+" days)."):"It comes round again next year.");
}
function nowList(t){const w=allSeen()?weekNow(t):null;return w?w.all.filter(i=>i.status!=="later").slice(0,3):[];}
function nowText(it){
  const a=actWords(it.row),lc=a.charAt(0).toLowerCase()+a.slice(1),head=(it.emoji?it.emoji+" ":"")+it.name+": ";
  if(it.status==="last")return head+(it.daysLeft===0?"last day to "+lc:lc+" by "+fmtIso(it.end)+" ("+it.daysLeft+(it.daysLeft===1?" day":" days")+" left)");
  if(it.status==="open")return head+lc+" now, until "+fmtIso(it.end);
  return head+lc+" from "+fmtIso(it.start)+(it.daysUntil===1?" (tomorrow)":" (in "+it.daysUntil+" days)");
}
function nowSig(){return hasPicks()&&core()?JSON.stringify(nowList().map(nowText)):"";}
// 🔴 NOW on Home Base (index.html's gardenNowHTML asks; Mom only — index checks momHere and Dad's link before calling)
window.gardenNowLines=function(){
  nowAsked=true;
  if(!momOk()||dadOk())return {n:0,html:""};
  listen("picks");
  if(!seen.picks||!hasPicks()){nowLast="";return {n:0,html:""};}   // a family with no picks: nothing more is read or loaded
  wake();
  const L=nowList();nowLast=nowSig();
  if(!L.length)return {n:0,html:""};
  let h='<div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:10px 0 6px">🌱 Garden</div>';
  L.forEach(it=>{h+='<button onclick="mpGoto(\'garden\')" style="display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 10px;background:#f0fdf4;border:none;border-left:3px solid #15803d;border-radius:8px;margin-bottom:6px;cursor:pointer;font-family:inherit;color:inherit">'
    +'<span style="flex:1;font-size:13px;font-weight:700">'+esc(nowText(it))+'</span><span style="font-size:11px;font-weight:800;color:#15803d;white-space:nowrap">Open ›</span></button>';});
  return {n:L.length,html:h};
};

// ── badges (one legend on the page). Only a row whose sure is "ncs" ever gets ✅ NC State. ──
function srcName(C,code){
  const X=pk("nc-central-extra"),S=Object.assign({},(C&&C.H&&C.H.SOURCES)||{},(C&&C.B&&C.B.sources)||{},(X&&X.sources)||{}),s=S[code];
  if(!s||!s.t)return "a named source";
  const p=s.t.split(/, | \(| — | – /);let n=p[0].trim();if(/^NC\b/.test(n)&&n.length<12&&p[1])n+=" · "+p[1].trim();   // "NC State · Winter Annual Cover Crops", never a bare "NC State"
  return n.length>44?n.slice(0,42)+"…":n;
}
function badge(C,sure,src){
  if(sure==="ncs")return '<span class="gd-b ncs">✅ NC State</span>';
  if(sure==="yours")return '<span class="gd-b yours">✏️ yours</span>';
  if(sure==="calc")return '<span class="gd-b calc">📐 worked out</span>';
  if(sure==="read"||sure==="quoted"||sure==="other-region")return '<span class="gd-b read">📗 '+esc(srcName(C,src))+'</span>';
  return '<span class="gd-b guess">🤔 best guess</span>';
}
const LEGEND='<div class="gd-legend">✅ NC State\'s calendar · 📗 another named source · 📐 worked out · 🤔 best guess · ✏️ yours</div>';

// ── drawing ──
function draw(){
  if(!root)return;
  root.innerHTML=ah+'<div class="gd-wrap">'+body()+'</div>';
}
function tabs(){
  const b=(k,l)=>'<button class="gd-tab'+(sec===k&&!card?' on':'')+'" onclick="gdSec('+q(k)+')">'+l+'</button>';
  return '<div class="gd-tabs">'+b("week","📅 This week")+b("crops","🌱 Crops")+b("mine","⚙ My garden")+'</div>';
}
function body(){
  let h='<div class="gd-title">🌱 Garden</div>'+tabs();
  const C=core();
  if(!C||!allSeen()){
    if(Object.keys(FILES).some(k=>k!=="extra"&&fst[k]==="fail"))return h+'<div class="gd-empty">Couldn\'t load the garden lists — check the internet.<br><button class="gd-btn" onclick="gdRetry()">Try again</button></div>';
    return h+'<div class="gd-empty">Opening the garden…</div>';
  }
  if(undo)h+='<div class="gd-undo">'+esc(undo.text)+' <button class="gd-btn sm" onclick="gdUndoIt()">↩ Undo</button></div>';
  if(msg)h+='<div class="gd-msg">'+esc(msg)+'</div>';
  if(card)return h+cardHTML(C,card);
  if(sec==="crops")return h+cropsHTML(C);
  if(sec==="mine")return h+mineHTML(C);
  return h+weekHTML(C);
}
function weekHTML(C){
  let h=LEGEND;
  for(const k in lineMap)delete lineMap[k];
  if(!hasPicks())return h+'<div class="gd-start"><b>Pick the crops you want to grow</b>, and this list tells you what to do each week: what to start indoors, what to sow in the garden, and what to plant out.<br><button class="gd-btn main" onclick="gdSec(\'crops\')">🌱 Pick crops</button></div>';
  const w=weekNow();
  const G=[["last","⏰ Last call",w.last],["open","✅ Do now",w.open],["soon","🔜 Coming up this week",w.soon],["later","🕰 Still time for a later planting",w.later],["missed","🌧 Missed — here's the next chance",w.missed]];
  let any=false;
  G.forEach(([k,l,L])=>{if(!L.length)return;any=true;
    if(k==="missed"&&L.length>2){h+='<details class="gd-miss"><summary class="gd-h3">'+l+' ('+L.length+')</summary>';L.forEach(it=>{h+=lineHTML(C,it,k);});h+='</details>';return;}
    h+='<div class="gd-h3">'+l+'</div>';L.forEach(it=>{h+=lineHTML(C,it,k);});});
  if(!any)h+='<div class="gd-empty">Nothing to start or plant this week for the crops you picked. 🌿</div>';
  if(w.unknown.length)h+='<div class="gd-sub">'+(FILES.extra.ok()?w.unknown.length+' picked crop'+(w.unknown.length===1?' is':'s are')+' not in the crop list any more.':'Loading more crops…')+'</div>';
  h+=lateHTML(C);
  h+='<div class="gd-sub">Dates come from NC State\'s Central North Carolina planting calendar, with indoor and greenhouse dates worked out from it.</div>';
  return h;
}
function lineHTML(C,it,k){
  const id=it.crop+"|"+it.ck+"|"+it.year;
  lineMap[id]={crop:it.crop,name:it.name,emoji:it.emoji,row:it.row,key:it.ck,year:it.year,season:it.row.season};
  const r=it.row,note=noteOf(r);
  let h='<div class="gd-line'+(k==="missed"?' missed':'')+'" data-sure="'+esc(r.sure)+'">'
    +'<div class="gd-lt"><button class="gd-cn" onclick="gdOpen('+q(it.crop)+')">'+(it.emoji?esc(it.emoji)+' ':'')+esc(it.name)+'</button>'+badge(C,r.sure,r.src)+'</div>'
    +'<div class="gd-act">'+esc(actWords(r))+' <span class="gd-win">'+esc(span(r))+'</span></div>'
    +'<div class="gd-when">'+esc(when(it))+'</div>';
  if(note)h+='<div class="gd-note">'+esc(note)+'</div>';
  if(startAt===id)h+='<div class="gd-pick">Started on <input type="date" id="gd-sd" class="gd-in" value="'+today()+'" max="'+today()+'"> <button class="gd-btn sm main" onclick="gdStartSave()">Save</button> <button class="gd-btn sm" onclick="gdStartNo()">Cancel</button></div>';
  else h+='<div class="gd-btns"><button class="gd-btn sm main" onclick="gdStartAsk('+q(id)+')">'+(r.act==="plant"?"✓ Planted":"✓ Started")+'</button><button class="gd-btn sm" onclick="gdSnooze('+q(id)+')">💤 Not this week</button></div>';
  return h+'</div>';
}
function lateHTML(C){   // what was ticked ✓ lately, each with ↩ Undo
  const P=gd.plantings||{},t=today(),L=Object.keys(P).filter(id=>{const p=P[id];const d=p&&p.did&&(p.did.sown||p.did.out||p.did.harden);return isIso(d)&&d<=t&&d>=addDays(t,-30);});
  if(!L.length)return "";
  let h='<details class="gd-late"><summary>✓ Done lately ('+L.length+')</summary>';
  L.sort((a,b)=>(P[b].ts||0)-(P[a].ts||0)).forEach(id=>{const p=P[id],f=findCrop(C,p.crop),d=p.did.sown||p.did.out||p.did.harden;
    h+='<div class="gd-lrow">'+esc(f?(f.crop.emoji?f.crop.emoji+" ":"")+f.crop.name:p.crop)+' — '+esc(PLACE_SHORT[p.how]||p.how||"")+', '+esc(fmtIso(d))+' <button class="gd-btn sm" onclick="gdUnplant('+q(id)+')">↩ Undo</button></div>';});
  return h+'</details>';
}

// ── Crops ──
function seasonsOf(C,f){const s={};C.S.rowsFor(f.crop,f.pack,prof(C),{}).forEach(r=>{s[r.season]=1;});return s;}
function cropRow(C,c,pack){
  const on=picked(c.id),dad=!isMom(),n=(c.name+" "+c.id+" "+(c.group||"")).toLowerCase();
  let h='<div class="gd-crow'+(on?' on':'')+'" data-n="'+esc(n)+'"'+(q0&&n.indexOf(q0.toLowerCase())<0?' style="display:none"':'')+'>'
    +'<label class="gd-tick"><input type="checkbox"'+(on?' checked':'')+(dad?' disabled':'')+' onchange="gdPick('+q(c.id)+')"><span>'+(c.emoji?esc(c.emoji)+' ':'')+esc(c.name)+'</span></label>'
    +'<button class="gd-btn sm" onclick="gdOpen('+q(c.id)+')">Card ›</button>';
  if(on){const s=seasonsOf(C,{crop:c,pack});if(s.spring&&s.fall){const p=gd.picks[c.id],cur=(p.spring&&!p.fall)?"spring":(p.fall&&!p.spring)?"fall":"both";
    h+='<div class="gd-seas">'+[["spring","Spring"],["fall","Fall"],["both","Both"]].map(([k,l])=>'<button class="gd-chip'+(cur===k?' on':'')+'"'+(dad?' disabled':'')+' onclick="gdSeason('+q(c.id)+','+q(k)+')">'+l+'</button>').join("")+'</div>';}}
  return h+'</div>';
}
function cropsHTML(C){
  const n=Object.keys(gd.picks||{}).filter(picked).length;
  let h='<div class="gd-sub">Tick the crops you want this year'+(isMom()?'':' (Mom ticks them)')+'. Tap Card for every way to start one. '+(n?n+' picked.':'')+'</div>';
  h+='<input class="gd-in wide" id="gd-q" placeholder="🔎 Find a crop" value="'+esc(q0)+'" oninput="gdFind(this.value)">';
  h+='<div class="gd-h3">✅ On NC State\'s calendar ('+C.B.crops.length+')</div><div class="gd-clist">'+C.B.crops.map(c=>cropRow(C,c,C.B)).join("")+'</div>';
  h+='<button class="gd-btn wide" onclick="gdMoreToggle()">'+(more?'▾':'▸')+' More crops: herbs, fruit, greens and more</button>';
  h+='<div id="gd-more"'+(more?'':' style="display:none"')+'><div class="gd-sub">Not on NC State\'s calendar: their dates come from other named sources or are worked out, and each says which.</div><div id="gd-xlist">'+xlistHTML(C)+'</div></div>';
  return h;
}
function xlistHTML(C){
  const X=xv(C);
  if(!X)return fst.extra==="fail"?'<div class="gd-empty">Couldn\'t load more crops. <button class="gd-btn sm" onclick="gdRetry()">Try again</button></div>':(more?'<div class="gd-empty">Loading more crops…</div>':'');
  return GROUPS.map(([g,l])=>{const L=X.crops.filter(c=>c.group===g);return L.length?'<div class="gd-h3">'+l+'</div><div class="gd-clist">'+L.map(c=>cropRow(C,c,X)).join("")+'</div>':'';}).join("");
}
function patchMore(){try{const C=core(),x=document.getElementById("gd-xlist");if(C&&x&&sec==="crops"&&!card)x.innerHTML=xlistHTML(C);}catch(e){}}

// ── a crop's card: every way to start it, side by side ──
function rowsOnCard(C,f){
  const pr=prof(C),h=hasOf(),ch=(gd.dates||{})[f.crop.id]||{},groups={};
  const add=(place,r,label)=>{(groups[place]=groups[place]||[]).push({r,label});};
  C.S.rowsFor(f.crop,f.pack,pr,ch).forEach(r=>{if(every||C.S.placeShown(r.place,h))add(r.place,r);});
  if(every){
    const sigs={};
    EVERY.forEach(lv=>{const hh={gh:lv.gh,cover:lv.cover||"none",glazing:h.glazing},rows=withChanges(C,C.H.ghRows(f.crop,f.pack,pr,hh).filter(r=>r.place==="gh"),ch,tagOf(hh));
      const sig=JSON.stringify(rows.map(r=>[r.from,r.to,r.act,r.sure]));if(lv.cover==="ag30"&&sigs.unheated===sig)return;sigs[lv.gh]=sig;
      const label=GH_LV.find(x=>x[0]===lv.gh)[1]+(lv.cover==="ag30"?", with a row cover inside":"")+(tagOf(hh)===tagOf(h)?" — yours":"");
      rows.forEach(r=>add("gh",r,label));});
    withChanges(C,C.H.ghRows(f.crop,f.pack,pr,{gh:"none",frame:true,tunnel:true,wow:true,jugs:true}),ch,"").forEach(r=>add(r.place,r));
  }else{
    const lv=GH_LV.find(x=>x[0]===h.gh),label=lv&&h.gh!=="none"?lv[1]+(h.gh==="unheated"&&h.cover&&h.cover!=="none"?", with a row cover inside":""):"";
    withChanges(C,C.H.ghRows(f.crop,f.pack,pr,h),ch,tagOf(h)).forEach(r=>add(r.place,r,r.place==="gh"?label:""));
  }
  return groups;
}
const SEAS={spring:"Spring",fall:"Fall",winter:"Winter"};
function rowHTML(C,crop,x,label,r){
  const k=ck(r),isEd=edit&&edit.crop===crop.id&&edit.key===k,yours=r.sure==="yours"&&((gd.dates||{})[crop.id]||{})[k];
  let h='<div class="gd-row'+(r.sure==="yours"?' yours':'')+'" data-sure="'+esc(r.sure)+'">'
    +'<div class="gd-rw"><b>'+esc(SEAS[r.season]||r.season)+'</b> · '+esc(span(r))+' '+badge(C,r.sure,r.src)+'</div>'
    +'<div class="gd-ra">'+esc(actWords(r))+'</div>';
  const note=noteOf((r.why&&r.sure!=="ncs"&&r.place==="seed"&&x&&!(crop.more&&crop.more.start))?Object.assign({},r,{why:""}):r);
  if(note)h+='<div class="gd-note">'+esc(note)+'</div>';
  if(r.place==="indoors"&&isMd(r.late)&&r.late!==r.to)h+='<div class="gd-note">Still fine until about '+esc(fmtMd(r.late))+' for a later planting.</div>';
  if(r.orig)h+='<div class="gd-orig">'+(yours?'Built-in: ':'Was: ')+esc(fmtMd(r.orig.from)+" – "+fmtMd(r.orig.to))+(yours&&isMom()?' <button class="gd-btn sm" onclick="gdPutBack('+q(crop.id)+','+q(k)+')">↩ Put back</button>':'')+'</div>';
  if(isEd){
    const sel=(id,v,max)=>'<select class="gd-in" id="'+id+'">'+Array.from({length:max},(_,i)=>i+1).map(n=>'<option value="'+n+'"'+(n===v?' selected':'')+'>'+(max===12?MON[n-1]:n)+'</option>').join("")+'</select>';
    h+='<div class="gd-edit">From '+sel("gd-efm",+r.from.slice(0,2),12)+sel("gd-efd",+r.from.slice(3),31)+' to '+sel("gd-etm",+r.to.slice(0,2),12)+sel("gd-etd",+r.to.slice(3),31)
      +'<div class="gd-sub">Your dates stay yours every year, for this crop only.</div><button class="gd-btn sm main" onclick="gdEditSave()">Save</button> <button class="gd-btn sm" onclick="gdEditNo()">Cancel</button></div>';
  }else if(isMom())h+='<button class="gd-btn sm" onclick="gdEditAsk('+q(crop.id)+','+q(k)+','+q(r.from)+','+q(r.to)+')">✏️ Change</button>';
  return h+'</div>';
}
function factsHTML(C,f){
  const c=f.crop,m=c.more||{},L=[];
  if(!f.x&&c.ncs){
    const W={S:"from seed",T:"from young plants",B:"from sets",C:"from crowns",Tu:"from tubers"},d=c.ncs.days||{};
    const ds=Object.keys(d).map(k=>d[k]+(/^[\d–-]+$/.test(d[k])?" days":"")+" "+(W[k]||"")).join(" · ");
    if(ds)L.push('🧺 Ready to pick: '+esc(ds)+' '+badge(C,"ncs"));
    if(c.ncs.space)L.push('📏 Space: '+esc(c.ncs.space)+' inches between plants '+badge(C,"ncs"));
    if(c.ncs.note)L.push('📝 '+esc(plain(c.ncs.note.replace(/^\*+\s*/,"")))+' '+badge(C,"ncs"));
  }else{
    if(c.days&&c.days.v)L.push('🧺 Ready to pick: '+esc(c.days.v)+' days '+badge(C,c.days.sure,c.days.src));
    const s=c.space||{};
    if(s.inRow&&s.inRow.v)L.push('📏 Space: '+esc(s.inRow.v)+' inches between plants '+badge(C,s.inRow.sure,s.inRow.src));
    else if(s.sqft&&s.sqft.v)L.push('📏 '+esc(s.sqft.v)+' per square foot '+badge(C,s.sqft.sure,s.sqft.src));
    if(c.harvest&&c.harvest.v&&c.harvest.v.text)L.push('🗓 Picking time: '+esc(c.harvest.v.text)+' '+badge(C,c.harvest.sure,c.harvest.src));
    if(c.firstCrop&&c.firstCrop.v)L.push('⏳ First harvest in year '+esc(c.firstCrop.v)+' '+badge(C,c.firstCrop.sure,c.firstCrop.src));
    if(c.fit&&c.fit.v==="poor")L.push('⚠️ A poor fit here'+(c.fitWhy&&c.fitWhy.v?': '+esc(plain(c.fitWhy.v)):'')+' '+badge(C,c.fit.sure,c.fit.src));
    if(c.hardyHere&&c.hardyHere.v===false)L.push('❄️ '+esc(plain(c.hardyHere.note||"Not hardy outdoors here"))+' '+badge(C,c.hardyHere.sure,c.hardyHere.src));
    if(c.noWindow&&c.noWindow.v)L.push('🪴 '+esc(plain(c.noWindow.v))+' '+badge(C,c.noWindow.sure,c.noWindow.src));
    if(c.unverified)L.push('🤔 No trusted source gives dates for this crop yet; its dates are best guesses.');
    (c.notes||[]).forEach(n=>{if(n&&n.v)L.push('📝 '+esc(plain(n.v))+' '+badge(C,n.sure,n.src));});
  }
  const info=C.S.startInfo(c,f.pack),st=m.start&&m.start.v;
  if(st==="direct")L.push('🚫 Never start indoors: '+esc(plain(info.why||"it doesn't like being moved"))+' '+badge(C,m.start.whySure||m.start.sure,m.start.src));
  if(st==="vegetative")L.push('🥔 '+esc(plain(info.why))+'.');
  if(info.prep)L.push('🫘 Before sowing: '+esc(plain(info.prep))+' '+badge(C,info.prepSure,info.prepSrc));
  if(m.heatMat&&(m.heatMat.v==="yes"||m.heatMat.v==="mild"))L.push('🔥 Sprout the seed on a heat mat'+(Array.isArray(m.heatMat.setF)?' at '+m.heatMat.setF[0]+'–'+m.heatMat.setF[1]+'°F':'')+'. '+badge(C,m.heatMat.sure,m.heatMat.src));
  else if(m.heatMat&&m.heatMat.v==="optional")L.push('🔥 A heat mat helps it sprout but isn\'t needed. '+badge(C,m.heatMat.sure,m.heatMat.src));
  const cool=(C.H.NOTE_RULES||[]).find(r=>r.id==="coolroom");
  if(cool&&cool.crops.indexOf(c.id)>=0)L.push('❄️ June 1 – September 15: sprout this seed in a cool room (75°F or less). Warm soil keeps it from coming up. '+badge(C,cool.sure,cool.src));
  return L.length?'<div class="gd-facts">'+L.map(t=>'<div>'+t+'</div>').join("")+'</div>':"";
}
function fmtV(v){
  if(v==null)return "";
  if(Array.isArray(v))return v.join("–");
  if(typeof v==="object"){const p=[];if(v.min!=null)p.push("from "+v.min+"°F");if(Array.isArray(v.best))p.push("best "+v.best.join("–")+"°F");if(v.cls)p.push(v.cls);if(v.text)p.push(v.text);return p.join(", ")||"";}
  return String(v);
}
const FIELD={weeks:"Weeks as a seedling",germ:"Sprouting temperature",emerge:"Days to come up",heatMat:"Heat mat",light:"How deep to sow",frost:"Frost",seedYears:"How long seed keeps",nightMinF:"Coldest night for seedlings",start:"How to start it",days:"Days to pick",inRow:"Spacing",rows:"Row spacing"};
function conflictsHTML(C,f,notes){
  const L=[],c=f.crop,m=c.more||{};
  const one=(label,val,cf)=>{(Array.isArray(cf)?cf:[cf]).forEach(x=>{if(!x)return;const a=val&&val.src?srcName(C,val.src)+": "+(fmtV(val.v)||"as shown"):"",b=srcName(C,x.src)+": "+(x.v!==undefined?fmtV(x.v):plain(x.note||"says otherwise"));
    L.push('<div>'+esc(label)+' — '+esc(plain(a?a+" · "+b:b))+'</div>');});};
  Object.keys(m).forEach(k=>{if(m[k]&&m[k].conflict)one(FIELD[k]||k,m[k],m[k].conflict);});
  if(f.x){if(c.conflict)one("Dates",null,c.conflict);if(c.days&&c.days.conflict)one(FIELD.days,c.days,c.days.conflict);const s=c.space||{};["inRow","rows"].forEach(k=>{if(s[k]&&s[k].conflict)one(FIELD[k],s[k],s[k].conflict);});
    if(c.fitWhy&&c.fitWhy.conflict)one("Where to plant it",c.fitWhy,c.fitWhy.conflict);}
  (notes||[]).forEach(n=>{if(n.conflict)L.push('<div>Greenhouse — '+esc(plain(n.conflict))+'</div>');});
  return L.length?'<details class="gd-late"><summary>Where sources disagree ('+L.length+')</summary><div class="gd-sub">Both are kept; nothing is picked for you silently.</div>'+L.join("")+'</details>':"";
}
function cardHTML(C,id){
  const f=findCrop(C,id);
  if(!f)return '<button class="gd-btn sm" onclick="gdBack()">← Back</button><div class="gd-empty">'+(FILES.extra.ok()?'That crop isn\'t in the list.':'Loading…')+'</div>';
  const c=f.crop,on=picked(id),h=hasOf();
  let s='<div class="gd-top"><button class="gd-btn sm" onclick="gdBack()">← '+(cardFrom==="week"?"This week":"Crops")+'</button>'
    +'<label class="gd-tick"><input type="checkbox"'+(on?' checked':'')+(isMom()?'':' disabled')+' onchange="gdPick('+q(id)+')"><span>Growing it this year</span></label></div>';
  s+='<div class="gd-h2">'+(c.emoji?esc(c.emoji)+' ':'')+esc(c.name)+'</div>'+(f.x?'<div class="gd-sub">Not on NC State\'s calendar — each date says where it comes from.</div>':'');
  s+=LEGEND+factsHTML(C,f);
  s+='<label class="gd-tick every"><input type="checkbox"'+(every?' checked':'')+' onchange="gdEvery()"><span>Show every way to start it (every greenhouse, frame and cover), not just what I have</span></label>';
  const G=rowsOnCard(C,f);
  const texts=(c.win||[]).concat(c.plantWhen||[]).filter(w=>w&&!isMd(w.from)&&!w.like&&w.text);   // months or words only: shown, no reminder
  const tplace=w=>w.where==="indoors"?"indoors":w.how==="seed"?"seed":"plant";
  texts.forEach(w=>{if(!G[tplace(w)])G[tplace(w)]=[];});
  let g='';
  PLACES.forEach(([p,em,l])=>{
    const L=G[p]||[];if(!L.length&&!texts.some(w=>tplace(w)===p))return;
    g+='<div class="gd-place"><div class="gd-ph">'+em+' '+esc(l)+'</div>';
    let lab=null;
    L.forEach(({r,label})=>{if(label&&label!==lab){g+='<div class="gd-lv">'+esc(label)+'</div>';lab=label;}g+=rowHTML(C,c,f.x,label,r);});
    texts.filter(w=>tplace(w)===p).forEach(w=>{g+='<div class="gd-row text" data-sure="'+esc(w.sure)+'"><div class="gd-rw"><b>'+esc(SEAS[w.season]||w.season)+'</b> · '+esc(plain(w.text))+' '+badge(C,w.sure,w.src)+'</div><div class="gd-note">No exact dates, so no reminder for this one.'+(w.note?' '+esc(plain(w.note)):'')+'</div></div>';});
    if(p==="gh"&&!every&&h.gh&&h.gh!=="none"){const N=C.H.ghNotes(c,f.pack,prof(C),h);if(N.length)g+='<div class="gd-ghn">'+N.map(n=>'<div>'+esc(plain(n.text))+' '+badge(C,n.sure,n.src)+'</div>').join("")+'</div>';}
    g+='</div>';
  });
  s+=g?'<div class="gd-grid">'+g+'</div>':'<div class="gd-empty">No planting dates for this one'+(every?'':' with what you have')+'.</div>';
  if(!every){
    const hidden=C.S.rowsFor(c,f.pack,prof(C),{}).some(r=>r.place==="indoors")&&!h.shelf;
    if(hidden)s+='<div class="gd-hint">💡 This one can be started indoors under lights. Tick a light shelf in ⚙ My garden, or turn on "Show every way".</div>';
    s+='<div class="gd-hint">Turn on "Show every way" to see what a heated or unheated greenhouse, a cold frame or covers would allow.</div>';
  }
  s+=conflictsHTML(C,f,(!every&&h.gh&&h.gh!=="none")?C.H.ghNotes(c,f.pack,prof(C),h):[]);
  return s;
}

// ── ⚙ My garden ──
function mineHTML(C){
  const p=gd.place||{},h=hasOf(),dis=isMom()?'':' disabled',base=C.S.profileDefault(C.B),pr=prof(C);
  let s=isMom()?'':'<div class="gd-msg">Mom sets these up.</div>';
  s+='<div class="gd-h3">📍 Where</div><input class="gd-in" id="gd-zip" inputmode="numeric" maxlength="5" placeholder="ZIP code" value="'+esc(p.zip||"")+'"'+dis+' onchange="gdZip(this.value)">'
    +'<div class="gd-sub">Dates are NC State\'s Central North Carolina (Piedmont) calendar. Calendars for other areas come later.</div>';
  s+='<div class="gd-h3">❄️ Frost dates</div><div class="gd-sub">Preloaded from long-term weather records (NOAA 1991–2020) for central North Carolina. Change any to match your yard. They don\'t move NC State\'s planting dates; play it safe uses the "safe for tender plants" day.</div>';
  FROST.forEach(([k,l,why])=>{
    const v=pr[k]||"01-01",mine=p.frost&&isMd(p.frost[k]);
    const sel=(id,cur,max)=>'<select class="gd-in" id="'+id+'"'+dis+' onchange="gdFrostSel('+q(k)+')">'+Array.from({length:max},(_,i)=>i+1).map(n=>'<option value="'+n+'"'+(n===cur?' selected':'')+'>'+(max===12?MON[n-1]:n)+'</option>').join("")+'</select>';
    s+='<div class="gd-set"><div class="gd-sl"><b>'+esc(l)+'</b>'+(mine?' '+badge(C,"yours"):'')+'<div class="gd-sub">'+esc(why)+(mine?' Built-in: '+esc(fmtMd(base[k])):'')+'</div></div><div>'+sel("gd-fm-"+k,+v.slice(0,2),12)+sel("gd-fd-"+k,+v.slice(3),31)
      +(mine&&isMom()?' <button class="gd-btn sm" onclick="gdFrost('+q(k)+',null)">↩</button>':'')+'</div></div>';
  });
  s+='<div class="gd-h3">🛡 Play it safe</div><label class="gd-tick"><input type="checkbox"'+(p.safeMode?' checked':'')+dis+' onchange="gdSafe()"><span>Hold tomatoes, peppers and other frost-tender plants until '+esc(fmtMd(pr.safe))+' before planting them out</span></label>';
  s+='<div class="gd-h3">🧰 What you have</div><div class="gd-sub">Tick what you have. Each crop card then shows the ways to start it that work for you. Nothing is ticked until you tick it.</div>';
  const tick=([k,em,l])=>'<label class="gd-tick"><input type="checkbox"'+(h[k]?' checked':'')+dis+' onchange="gdHas('+q(k)+',this.checked)"><span>'+em+' '+esc(l)+'</span></label>';
  s+=TICKS.slice(0,2).map(tick).join("");
  const opt=(L,cur)=>L.map(([v,l])=>'<option value="'+esc(v)+'"'+(v===(cur||L[0][0])?' selected':'')+'>'+esc(l)+'</option>').join("");
  s+='<div class="gd-set"><div class="gd-sl"><b>🏠 Greenhouse</b></div><select class="gd-in" id="gd-gh"'+dis+' onchange="gdHas(\'gh\',this.value)">'+opt(GH_LV,h.gh||"none")+'</select></div>';
  if(h.gh&&h.gh!=="none"){
    s+='<div class="gd-set"><div class="gd-sl">What it\'s made of</div><select class="gd-in"'+dis+' onchange="gdHas(\'glazing\',this.value)">'+opt(GLAZE,h.glazing||"")+'</select></div>';
    s+='<div class="gd-set"><div class="gd-sl">Row cover inside it</div><select class="gd-in"'+dis+' onchange="gdHas(\'cover\',this.value)">'+opt(INCOVER,h.cover||"none")+'</select></div>';
  }
  s+=TICKS.slice(2).map(tick).join("");
  return s;
}
function placeNext(){const n=clone(gd.place||{});n.pack="nc-central";n.ts=Date.now();return n;}

// ── what the buttons do ──
function gdSec(k){sec=["week","crops","mine"].indexOf(k)>=0?k:"week";card=null;edit=null;startAt=null;msg="";remember();draw();}
function gdOpen(id){cardFrom=card?cardFrom:sec;card=id;edit=null;msg="";const C=core();if(C&&!C.B.byId(id))need("extra");draw();try{window.scrollTo(0,0);}catch(e){}}
function gdBack(){card=null;edit=null;sec=cardFrom||"crops";draw();}
function gdEvery(){every=!every;draw();}
function gdPick(id){
  if(!isMom()||!/^[a-z0-9-]+$/.test(String(id)))return;
  put("garden/picks/"+id,picked(id)?null:{on:true,ts:Date.now()});
  xNeed();draw();
}
function gdSeason(id,which){
  if(!isMom()||!picked(id))return;
  const v={on:true,ts:Date.now()};if(which==="spring")v.spring=true;else if(which==="fall")v.fall=true;
  put("garden/picks/"+id,v);draw();
}
function gdFind(v){
  q0=String(v||"").trim();
  if(q0&&!more){more=true;need("extra");try{const m=document.getElementById("gd-more");if(m&&m.style)m.style.display="";}catch(e){}}
  let L=null;try{L=root&&root.querySelectorAll?root.querySelectorAll(".gd-crow"):null;}catch(e){}
  if(L&&L.length){const t=q0.toLowerCase();L.forEach(e=>{e.style.display=!t||String(e.getAttribute("data-n")).indexOf(t)>=0?"":"none";});}
  else draw();
}
function gdMoreToggle(){more=!more;if(more)need("extra");draw();}
function gdStartAsk(id){if(!lineMap[id])return;startAt=id;draw();}
function gdStartNo(){startAt=null;draw();}
function gdStartSave(iso){
  const L=lineMap[startAt];if(!L){startAt=null;draw();return;}
  if(!isIso(iso)){try{iso=(document.getElementById("gd-sd")||{}).value;}catch(e){}}
  if(!isIso(iso)||iso>today())iso=today();
  const did={};did[{plant:"out",harden:"harden"}[L.row.act]||"sown"]=iso;
  const id=rid();
  if(put("garden/plantings/"+id,{crop:L.crop,year:L.year,season:L.season,how:L.row.place,key:L.key,did,ts:Date.now()}))
    undo={path:"garden/plantings/"+id,text:"✓ "+L.name+": "+(PLACE_SHORT[L.row.place]||L.row.place)+", "+fmtIso(iso)};
  startAt=null;draw();
}
function gdSnooze(id){
  const L=lineMap[id];if(!L)return;
  const back=addDays(today(),7),path="garden/snooze/"+L.crop+"/"+L.key;
  if(put(path,back))undo={path,text:"💤 "+L.name+" is back on "+fmtIso(back)};
  draw();
}
function gdUndoIt(){if(undo)put(undo.path,null);undo=null;draw();}
function gdUnplant(id){if(/^[A-Za-z0-9_-]+$/.test(String(id)))put("garden/plantings/"+id,null);undo=null;draw();}
function gdEditAsk(crop,key,from,to){if(!isMom())return;edit={crop,key,from,to};msg="";draw();}
function gdEditNo(){edit=null;msg="";draw();}
function gdEditSave(from,to){
  const C=core();if(!edit||!C||!isMom())return;
  const v=id=>{try{return +(document.getElementById(id)||{}).value;}catch(e){return NaN;}};
  const md=(m,d)=>(m<10?"0":"")+m+"-"+(d<10?"0":"")+d;
  if(from===undefined){from=md(v("gd-efm"),v("gd-efd"));to=md(v("gd-etm"),v("gd-etd"));}
  const f=isMd(from)&&C.S.mdNorm(from),t=isMd(to)&&C.S.mdNorm(to);
  if(!f||!t){msg="That isn't a real day — pick another.";draw();return;}
  put("garden/dates/"+edit.crop+"/"+edit.key,{from:f,to:t,by:role,ts:Date.now()});
  edit=null;msg="";draw();
}
function gdPutBack(crop,key){if(!isMom())return;put("garden/dates/"+crop+"/"+key,null);draw();}
function gdZip(v){if(!isMom())return;const z=String(v||"").replace(/\D/g,"").slice(0,5),n=placeNext();if(z.length===5)n.zip=z;else delete n.zip;put("garden/place",n);draw();}
function gdFrost(k,md){
  const C=core();if(!C||!isMom()||!FROST.some(x=>x[0]===k))return;
  const n=placeNext(),base=C.S.profileDefault(C.B),v=md?C.S.mdNorm(md):null;
  n.frost=Object.assign({},n.frost||{});
  if(!v||v===base[k])delete n.frost[k];else n.frost[k]=v;
  if(!Object.keys(n.frost).length)delete n.frost;
  put("garden/place",n);draw();
}
function gdFrostSel(k){
  let m=NaN,d=NaN;try{m=+document.getElementById("gd-fm-"+k).value;d=+document.getElementById("gd-fd-"+k).value;}catch(e){}
  if(!(m>=1&&m<=12&&d>=1&&d<=31))return;
  const C=core(),md=(m<10?"0":"")+m+"-"+(d<10?"0":"")+d;
  if(C&&!C.S.mdNorm(md)){msg="That isn't a real day — pick another.";draw();return;}
  gdFrost(k,md);
}
function gdSafe(){if(!isMom())return;const n=placeNext();if(n.safeMode)delete n.safeMode;else n.safeMode=true;put("garden/place",n);draw();}
function gdHas(k,v){
  if(!isMom())return;
  const n=placeNext(),h=Object.assign({},n.has||{});
  if(k==="gh"){if(GH_LV.some(x=>x[0]===v)&&v!=="none")h.gh=v;else{delete h.gh;delete h.glazing;delete h.cover;}}
  else if(k==="glazing"){if(GLAZE.some(x=>x[0]===v)&&v)h.glazing=v;else delete h.glazing;}
  else if(k==="cover"){if(INCOVER.some(x=>x[0]===v)&&v!=="none")h.cover=v;else delete h.cover;}
  else if(TICKS.some(x=>x[0]===k)){if(v)h[k]=true;else delete h[k];}
  else return;
  n.has=h;put("garden/place",n);draw();
}
function gdRetry(){Object.keys(fst).forEach(k=>{if(fst[k]==="fail")delete fst[k];});wake();draw();}
function remember(){try{if(typeof HA_LS!=="undefined")HA_LS.setItem("ha_gd_sec",sec);}catch(e){}}

const GD_CSS=`
.gd-wrap{padding:10px 12px 40px;max-width:900px;margin:0 auto;font-family:'DM Sans',sans-serif;color:var(--text,#1f2937)}
.gd-title{font-family:'Fraunces',serif;font-size:22px;font-weight:700;margin:6px 0 8px}
.gd-h2{font-family:'Fraunces',serif;font-size:21px;font-weight:700;margin:6px 0 2px}
.gd-h3{font-size:14px;font-weight:800;margin:14px 0 6px}
.gd-sub{font-size:12.5px;color:#64748b;line-height:1.45;margin:4px 0 8px}
.gd-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.gd-tab{flex:1 1 auto;padding:8px 10px;border-radius:20px;border:2px solid #2B7A78;background:#fff;color:#2B7A78;font:800 13px 'DM Sans',sans-serif;cursor:pointer;white-space:nowrap}
.gd-tab.on{background:#2B7A78;color:#fff}
.gd-legend{font-size:11.5px;color:#475569;background:#f8fafc;border-radius:10px;padding:6px 10px;margin:4px 0 8px;line-height:1.5}
.gd-b{display:inline-block;font-size:10.5px;font-weight:800;border-radius:20px;padding:1px 7px;margin-left:4px;white-space:nowrap;vertical-align:1px}
.gd-b.ncs{background:#dcfce7;color:#166534}.gd-b.read{background:#e0f2fe;color:#075985;white-space:normal}.gd-b.calc{background:#f1f5f9;color:#475569}
.gd-b.guess{background:#fef3c7;color:#92400e}.gd-b.yours{background:#ede9fe;color:#5b21b6}
.gd-line{background:#fff;border:1.5px solid var(--border,#e5e7eb);border-left:4px solid #15803d;border-radius:12px;padding:9px 11px;margin-bottom:8px}
.gd-line.missed{border-left-color:#94a3b8;background:#f8fafc}
.gd-lt{display:flex;align-items:center;flex-wrap:wrap;gap:4px}
.gd-cn{border:none;background:none;padding:0;font:800 15px 'DM Sans',sans-serif;color:inherit;cursor:pointer;text-align:left}
.gd-act{font-size:13.5px;font-weight:700;margin-top:3px}.gd-win{font-weight:600;color:#475569;white-space:nowrap}
.gd-when{font-size:12.5px;color:#15803d;font-weight:700;margin-top:2px}.gd-line.missed .gd-when{color:#475569}
.gd-note{font-size:12px;color:#64748b;line-height:1.4;margin-top:3px}
.gd-btns,.gd-pick{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:7px;font-size:12.5px}
.gd-btn{border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:20px;padding:7px 13px;font:800 13px 'DM Sans',sans-serif;cursor:pointer}
.gd-btn.sm{padding:5px 11px;font-size:12px}.gd-btn.main{background:#2B7A78;border-color:#2B7A78;color:#fff}.gd-btn.wide{display:block;width:100%;margin:12px 0 6px;text-align:left}
.gd-in{border:1.5px solid #cbd5e1;border-radius:9px;padding:6px 8px;font:600 13px 'DM Sans',sans-serif;background:#fff;color:inherit;max-width:100%}.gd-in.wide{width:100%;box-sizing:border-box;margin-bottom:4px}
.gd-empty{padding:22px 10px;text-align:center;color:#64748b;font-size:13px}
.gd-start{background:#f0fdf4;border:1.5px solid #bbf7d0;border-radius:12px;padding:12px;font-size:13.5px;line-height:1.5}.gd-start .gd-btn{margin-top:8px}
.gd-undo{background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:10px;padding:7px 10px;font-size:13px;font-weight:700;margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.gd-msg{background:#fffbeb;border:1.5px solid #fcd34d;color:#92400e;border-radius:10px;padding:7px 10px;font-size:13px;margin-bottom:8px}
.gd-late{margin:12px 0;font-size:13px}.gd-late summary{font-weight:800;cursor:pointer;color:#0f766e}.gd-late>div{margin:5px 0;line-height:1.4}
.gd-miss summary{cursor:pointer;color:#475569}
.gd-lrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.gd-clist{display:grid;grid-template-columns:1fr;gap:6px}
.gd-crow{display:flex;align-items:center;flex-wrap:wrap;gap:6px;background:#fff;border:1.5px solid var(--border,#e5e7eb);border-radius:11px;padding:6px 8px}
.gd-crow.on{border-color:#86efac;background:#f0fdf4}
.gd-tick{display:flex;align-items:flex-start;gap:8px;flex:1;min-width:0;font-size:14px;font-weight:700;cursor:pointer;margin:4px 0}.gd-tick input{width:20px;height:20px;flex:0 0 auto;margin:0}
.gd-tick.every{font-size:13px;font-weight:600;background:#f8fafc;border-radius:10px;padding:8px 10px}
.gd-seas{display:flex;gap:4px;width:100%}.gd-chip{border:1.5px solid #cbd5e1;background:#fff;border-radius:20px;padding:3px 10px;font:800 11.5px 'DM Sans',sans-serif;color:#475569;cursor:pointer}.gd-chip.on{background:#15803d;border-color:#15803d;color:#fff}
.gd-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.gd-facts{background:#fff;border:1.5px solid var(--border,#e5e7eb);border-radius:12px;padding:8px 11px;margin:8px 0;font-size:13px;line-height:1.5}.gd-facts>div{margin:3px 0}
.gd-grid{display:grid;grid-template-columns:1fr;gap:10px;margin-top:10px;align-items:start}
.gd-place{background:#fff;border:1.5px solid var(--border,#e5e7eb);border-radius:12px;padding:9px 11px;min-width:0}
.gd-ph{font-size:14.5px;font-weight:800;margin-bottom:4px}
.gd-lv{font-size:12px;font-weight:800;color:#0f766e;margin:8px 0 2px;text-transform:none}
.gd-row{border-top:1px solid #f1f5f9;padding:7px 0}.gd-row:first-of-type{border-top:none}
.gd-row.yours{background:#faf5ff;border-radius:8px;padding:7px 6px}
.gd-rw{font-size:13px;line-height:1.45}.gd-ra{font-size:12.5px;font-weight:700;color:#334155;margin:1px 0}
.gd-orig{font-size:11.5px;color:#64748b;margin:3px 0;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.gd-row .gd-btn{margin-top:5px}
.gd-edit{background:#f8fafc;border-radius:10px;padding:8px;margin-top:6px;font-size:13px;display:flex;flex-wrap:wrap;gap:5px;align-items:center}.gd-edit .gd-sub{width:100%;margin:2px 0}
.gd-ghn{font-size:12px;color:#475569;line-height:1.45;margin-top:6px;border-top:1px dashed #cbd5e1;padding-top:6px}.gd-ghn>div{margin:3px 0}
.gd-hint{font-size:12.5px;color:#0f766e;background:#f0fdfa;border-radius:10px;padding:7px 10px;margin:8px 0}
.gd-set{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px solid #f1f5f9;padding:7px 0}.gd-sl{flex:1 1 200px;font-size:13.5px}.gd-sl .gd-sub{margin:1px 0 0}
@media (min-width:700px){.gd-grid{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}.gd-clist{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}}
`;
window.renderGarden=function(el,ahtml,r){
  if(!(momOk()||dadOk())){el.innerHTML=(ahtml||"")+'<div class="gd-empty" style="padding:40px">🔒 Mom and Dad only.</div>';return;}   // nothing is read for anyone else
  role=(r==="dad"||!momOk())?"dad":"mom";
  try{if(!document.getElementById("gd-style")){const s=document.createElement("style");s.id="gd-style";s.textContent=GD_CSS;document.head.appendChild(s);}}catch(e){}
  if(root===null){try{const k=typeof HA_LS!=="undefined"?HA_LS.getItem("ha_gd_sec"):null;if(["week","crops","mine"].indexOf(k)>=0)sec=k;}catch(e){}}
  if(root!==el){edit=null;startAt=null;}
  root=el;ah=ahtml||"";
  wake();draw();
};
Object.assign(window,{gdSec,gdOpen,gdBack,gdEvery,gdPick,gdSeason,gdFind,gdMoreToggle,gdStartAsk,gdStartNo,gdStartSave,gdSnooze,gdUndoIt,gdUnplant,
  gdEditAsk,gdEditNo,gdEditSave,gdPutBack,gdZip,gdFrost,gdFrostSel,gdSafe,gdHas,gdRetry});
window._gdTest={data:()=>gd,setData:d=>{gd=Object.assign({place:null,picks:{},dates:{},plantings:{},snooze:{}},clone(d||{}));NODES.forEach(k=>{seen[k]=true;});},
  reset:()=>{sec="week";card=null;cardFrom="crops";every=false;q0="";more=false;startAt=null;edit=null;undo=null;msg="";for(const k in lineMap)delete lineMap[k];},
  setRoot:(el,a,r)=>{root=el;ah=a||"";if(r)role=r;},draw,put,OK:GD_OK,MOM:GD_MOM,weekNow,nowList,nowText,xWins,xv:()=>xv(core()),core,plain,actWords,badge,
  files:()=>Object.assign({},fst),seen:()=>Object.assign({},seen),listening:()=>Object.keys(listening).filter(k=>listening[k]),lines:()=>lineMap,
  sec:()=>sec,card:()=>card,role:()=>role,every:()=>every,undo:()=>undo,edit:()=>edit,rowsOnCard:id=>{const C=core();const f=C&&findCrop(C,id);return f?rowsOnCard(C,f):null;},prof:()=>{const C=core();return C?prof(C):null;}};
})();
// GARDENPAGE_END

// tripbook.js — 🧳 Trip planner slice 13: 📓 the trip book · 🖨 print the book · 🧭 wrap-up (design 2026-11-30 §2.5, §3.9 "Wrap-up",
// §3.11, §3.14, §4). Loaded by the trip shell (trips.js) when its 📓 Book tab is opened, and by the kids' 🧳 Our trip page
// (tripkid.js) for a kid's own line. It sets window.renderTripBook(el, ctx) and window.tripBookLeave().
//
// TRIPBOOK_START — her ask 11/30: a trip planner "reused for other vacations … if you can think of anything else that would be
// important in a trip, that would be included … a feature that people will love". Design §3.11: "Each night, one line each: 'best
// part of today'. Kids type on their tile or you type for them … After the trip it prints as a small book — a page per day, each
// person's line, room to glue a photo or draw." §3.9: "Wrap-up (two minutes): what we'd do differently · pack differently · spend
// differently. Saved with the trip for next time."
//
// ctx (from the shell or the kids' page, §4) = {tid, trip, days:{start, end, home, n}, people:[{id, name, kind, band?}],
//   role:"mom"|"dad"|"kid", me, redraw(), packRows?:{<who>:[{id, t, emoji?}]}, closeTrip?()}. Only ctx is read — never the
//   calendar or the roster. packRows (optional) = each person's packing rows, so Mom can tap "didn't need" instead of typing.
//   closeTrip (optional) = the shell's "this trip is over" (trips/list/<tid>/closed) — this file never writes trips/list itself.
//
// Data (every write is ONE multi-path db.ref().update through put(), only when db && !_dryRun()):
//   trips/book/<tid>/<ISO>/<who>   {t, by, ts}   one line per person per trip day — "the best part of today".
//                                  by = who typed it (a grown-up typing for a kid who told them → by:"mom", who:<kid>).
//   trips/wrap/<tid>               {do, pack, spend, at}   the three "next time" boxes (at = the day it was saved)
//   trips/wrap/<tid>/lists/<who>   {no:{<id>:<text>}, yes:{<id>:<text>}}   "didn't need" / "wished we had", per person.
//                                  (Stored under lists/, not pack/, because `pack` is already the "pack differently" box.)
//   trips/wrap/<tid>/last          written ONLY by the shell's "Copy for a new trip" (last trip's wrap-up) — read-only here.
// put() refuses the whole update unless EVERY path is under trips/book/<tid>/ or trips/wrap/<tid>/ (this trip). On a kid's device
// it is narrower still: ONLY trips/book/<tid>/<ISO>/<me> — a kid never writes anyone else's line, or the wrap-up.
//
// Reads: grown-ups listen to trips/book/<tid> and trips/wrap/<tid> while the tab is drawn. A KID'S DEVICE NEVER READS THE WHOLE
// BOOK: it listens to one small record per trip day so far — trips/book/<tid>/<ISO>/<me> — and nothing else (no wrap-up, no one
// else's lines). Every listener is dropped on tripBookLeave(), on a different trip/person, or when the element is gone
// (isConnected false at the next snapshot).
//
// Grown-ups see every trip day up to today (future days are not offered); past days stay editable. Each can write their own line,
// and type a line FOR a kid. A kid (band early and up) types their own line on a trip day; a "little" kid is told "Tell a grown-up
// your best part" instead. The app never suggests what to write. Nothing here stores a photo.
// TRIPBOOK_END
(function(){
"use strict";
const TPB_MAX=280, TPB_WRAP_MAX=1000, TPB_ITEM_MAX=60;
const TPB_WRAP=[["do","🔁","Next time we'd do differently"],["pack","🎒","Next time we'd pack differently"],["spend","💰","Next time we'd spend differently"]];
const TPB_LISTS=[["no","Didn't need"],["yes","Wished we had"]];
const DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DOWL=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], MONL=["January","February","March","April","May","June","July","August","September","October","November","December"];

let B={}, Wr={}, bKey=null, bTid=null, bEl=null, bCtx=null, bRefs=[], bLoaded=false;
let bEdit=null, kidV=null, wF=null, wMsg="", wAdd={}, bNote="";

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function q(s){return "'"+String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'";}
function today(){return (typeof _todayStr==="function")?_todayStr():new Date().toISOString().slice(0,10);}
function dry(){return typeof _dryRun==="function"&&_dryRun();}
function hasDb(){return typeof db!=="undefined"&&!!db;}
function live(){return hasDb()&&!dry();}
function toast(m){try{if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}
function rid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function isIso(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||""));}
function dOf(iso){const p=String(iso).split("-");return new Date(Date.UTC(+p[0],+p[1]-1,+p[2],12));}
function addDays(iso,n){const d=dOf(iso);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function daysTo(a,b){return Math.round((dOf(b)-dOf(a))/864e5);}
function fmtDay(iso){if(!isIso(iso))return "";const d=dOf(iso);return DOW[d.getUTCDay()]+" "+MON[d.getUTCMonth()]+" "+d.getUTCDate();}
function fmtLong(iso){if(!isIso(iso))return "";const d=dOf(iso);return DOWL[d.getUTCDay()]+", "+MONL[d.getUTCMonth()]+" "+d.getUTCDate();}
function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}
function key(s){return String(s||"").replace(/[^A-Za-z0-9_-]/g,"_").slice(0,64)||"x";}
function clean(s,max){return String(s==null?"":s).replace(/\s+/g," ").trim().slice(0,max);}

// ── who is looking ──
function role(){return bCtx&&bCtx.role;}
function grown(){return role()==="mom"||role()==="dad";}
function kid(){return role()==="kid";}
function me(){return bCtx&&bCtx.me;}
function people(){return (bCtx&&Array.isArray(bCtx.people))?bCtx.people:[];}
function person(id){return people().find(p=>p.id===id)||null;}
function nameOf(id){const p=person(id);return p?p.name:(id==="mom"?"Mom":id==="dad"?"Dad":String(id||""));}
function canWrite(who){   // a grown-up: their own line and any kid's (typed for them). A kid: only their own.
  if(kid())return who===me();
  if(!grown())return false;
  const p=person(who);return !!p&&(who===me()||p.kind==="kid");
}

// ── the trip's days ──
function tripDays(){const d=(bCtx&&bCtx.days)||{},L=[];if(!isIso(d.start))return L;const end=isIso(d.end)?d.end:d.start;
  for(let i=0,iso=d.start;iso<=end&&i<60;i++,iso=addDays(d.start,i))L.push(iso);return L;}
function offered(){const t=today();return tripDays().filter(iso=>iso<=t);}   // never a day still to come
function homeDay(){const d=(bCtx&&bCtx.days)||{};return isIso(d.home)?d.home:(isIso(d.end)?d.end:null);}
function wrapOpen(){const h=homeDay();return !!h&&today()>=h;}
function lineOf(iso,who){const L=(B[iso]||{})[who];return L&&typeof L==="object"&&L.t?L:null;}

// ── the one write door ──
function setIn(o,keys,v){let c=o;for(let i=0;i<keys.length-1;i++){if(!c[keys[i]]||typeof c[keys[i]]!=="object")c[keys[i]]={};c=c[keys[i]];}const k=keys[keys.length-1];if(v===null||v===undefined)delete c[k];else c[k]=clone(v);}
function okPath(p){
  if(!bTid)return false;
  const T=bTid.replace(/[^A-Za-z0-9_-]/g,"");if(T!==bTid)return false;
  if(kid()){const m=new RegExp("^trips/book/"+T+"/(\\d{4}-\\d{2}-\\d{2})/([A-Za-z0-9_-]+)$").exec(p);return !!m&&m[2]===me();}
  if(!grown())return false;
  return new RegExp("^trips/(book|wrap)/"+T+"/[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*$").test(p);
}
function put(up){
  const P=Object.keys(up||{});if(!P.length)return false;
  if(P.some(p=>!okPath(p))){try{console.warn("tripbook: refused a write outside its own nodes",P);}catch(e){}return false;}
  P.forEach(p=>{const a=p.split("/");setIn(a[1]==="book"?B:Wr,a.slice(3),up[p]);});   // this device sees it now; the listener confirms
  if(live())db.ref().update(up);
  return true;
}

// ── listening: only while drawn ──
function alive(){return !!bEl&&bEl.isConnected!==false;}
function busy(){try{const a=document.activeElement;return !!(a&&bEl&&bEl.contains&&bEl.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));}catch(e){return false;}}
function leave(){bRefs.forEach(r=>{try{r.ref.off("value",r.fn);}catch(e){}});bRefs=[];}
function on(path,got){
  if(bRefs.some(r=>r.path===path))return;
  const tid=bTid,fn=s=>{if(tid!==bTid)return;if(!alive()){leave();return;}got(s&&typeof s.val==="function"?s.val():null);bLoaded=true;if(!busy())draw();};
  const ref=db.ref(path);bRefs.push({path,ref,fn});ref.on("value",fn);
}
function listen(){
  if(!hasDb()){bLoaded=true;return;}
  const T="trips/book/"+bTid;
  if(kid()){   // one tiny record per trip day so far — never the family's whole book
    offered().forEach(iso=>on(T+"/"+iso+"/"+me(),v=>{if(!B[iso])B[iso]={};if(v&&typeof v==="object")B[iso][me()]=v;else delete B[iso][me()];}));
    if(!offered().length)bLoaded=true;
    return;
  }
  on(T,v=>{B=(v&&typeof v==="object")?v:{};});
  on("trips/wrap/"+bTid,v=>{Wr=(v&&typeof v==="object")?v:{};});
}

// ── the page ──
function renderTripBook(el,ctx){
  const c=ctx||{},k=[c.tid,c.role,c.me].join("|");
  if(k!==bKey){leave();B={};Wr={};bLoaded=false;bEdit=null;kidV=null;wF=null;wMsg="";wAdd={};bNote="";bKey=k;bTid=c.tid||null;}
  bEl=el;bCtx=c;
  if(!el)return;
  styleOnce();
  if(!bTid||!(grown()||kid())){leave();el.innerHTML="";return;}
  if(kid()&&!person(me())){leave();el.innerHTML="";return;}   // a kid who isn't on this trip sees nothing and reads nothing
  listen();draw();
}
function tripBookLeave(){leave();bEl=null;bKey=null;}
function draw(){
  if(!bEl)return;
  bEl.innerHTML='<div class="tpb-wrap">'+(kid()?kidHTML():grownHTML())+'</div>';
}

// ── 🧒 a kid's own line ──
function kidHTML(){
  const t=today(),D=tripDays(),p=person(me())||{},onTrip=D.indexOf(t)>=0,mine=lineOf(t,me());
  let h='<div class="tpb-sec"><div class="tpb-h3">📓 My trip book</div>';
  if(!D.length||t<D[0])h+='<div class="tpb-sub">Your trip book opens on the first day of the trip.</div>';
  else if(onTrip){
    if(p.band==="little")h+='<div class="tpb-tell">🗣 Tell a grown-up your best part.</div>'+(mine?'<div class="tpb-mine">⭐ '+esc(mine.t)+'</div>':'');
    else{
      const v=kidV!==null?kidV:(mine?mine.t:"");
      h+='<label class="tpb-ask" for="tpb-kid">What was the best part of today?</label>'
        +'<textarea id="tpb-kid" class="tpb-in ta" rows="2" maxlength="'+TPB_MAX+'" oninput="tpbKidF(this.value)">'+esc(v)+'</textarea>'
        +'<div class="tpb-acts"><button class="tpb-btn main" onclick="tpbKidSave()">Save</button>'+(bNote?'<span class="tpb-ok">'+esc(bNote)+'</span>':'')+'</div>';
    }
  }
  const back=offered().filter(iso=>iso!==t&&lineOf(iso,me())).reverse();
  if(back.length){h+='<div class="tpb-lbl">My best parts</div>';
    back.forEach(iso=>{h+='<div class="tpb-ln"><span class="tpb-day">'+esc(fmtDay(iso))+'</span><span class="tpb-t">'+esc(lineOf(iso,me()).t)+'</span></div>';});}
  return h+'</div>';
}

// ── 👪 grown-ups: every day so far, a row of people ──
function grownHTML(){
  const D=tripDays(),O=offered().slice().reverse(),t=today();
  let h='<div class="tpb-sec"><div class="tpb-top"><div class="tpb-h3">📓 The trip book</div><button class="tpb-btn sm" onclick="tpbPrint()">🖨 Print the book</button></div>'
    +'<div class="tpb-sub">Each night, one line each: the best part of today. Type your own, or type a kid\'s for them.</div>';
  if(bNote)h+='<div class="tpb-msg">'+esc(bNote)+'</div>';
  if(!D.length)h+='<div class="tpb-sub">The book opens once the trip has its dates.</div>';
  else if(!O.length)h+='<div class="tpb-sub">The book opens on the first day of the trip, '+esc(fmtDay(D[0]))+'.</div>';
  O.forEach(iso=>{
    h+='<div class="tpb-dayh">Day '+(D.indexOf(iso)+1)+' · '+esc(fmtDay(iso))+(iso===t?' <span class="tpb-pill">Today</span>':'')+'</div>';
    people().forEach(p=>{
      const L=lineOf(iso,p.id),can=canWrite(p.id),ed=bEdit&&bEdit.iso===iso&&bEdit.who===p.id;
      h+='<div class="tpb-ln"><span class="tpb-who">'+esc(p.name)+'</span>';
      if(ed)h+='<span class="tpb-t"><input id="tpb-ed" class="tpb-in" maxlength="'+TPB_MAX+'" value="'+esc(bEdit.v)+'" oninput="tpbF(this.value)" aria-label="'+esc(p.name)+'\'s best part">'
        +'<span class="tpb-acts"><button class="tpb-btn main sm" onclick="tpbSave()">Save</button><button class="tpb-btn sm" onclick="tpbCancel()">Cancel</button></span></span>';
      else{
        h+='<span class="tpb-t'+(L?'':' none')+'">'+(L?esc(L.t):'—')+(L&&L.by&&L.by!==p.id?' <span class="tpb-by">typed by '+esc(nameOf(L.by))+'</span>':'')+'</span>';
        if(can)h+='<button class="tpb-ed" onclick="tpbEdit('+q(iso)+','+q(p.id)+')" aria-label="'+(L?'Change':'Write')+'">'+(L?'✏️':'＋')+'</button>';
      }
      h+='</div>';
    });
  });
  h+='</div>';
  return h+wrapHTML();
}

// ── 🧭 wrap-up (grown-ups, from the day the family is home) ──
function wrapHTML(){
  const hd=homeDay(),c=bCtx||{},closed=!!(c.trip&&c.trip.closed);
  let h='<div class="tpb-sec"><div class="tpb-h3">🧭 Wrap-up</div>';
  if(!wrapOpen())return h+'<div class="tpb-sub">Two minutes, once you\'re home'+(hd?' ('+esc(fmtDay(hd))+')':'')+': what you\'d do, pack and spend differently next time.</div></div>';
  const f=wF||{};
  h+='<div class="tpb-sub">Two minutes. Saved with the trip, and shown at the top when you copy it for next time.</div>';
  TPB_WRAP.forEach(x=>{const v=f[x[0]]!==undefined?f[x[0]]:(Wr[x[0]]||"");
    h+='<label class="tpb-lbl" for="tpb-w-'+x[0]+'">'+x[1]+' '+esc(x[2])+'</label><textarea id="tpb-w-'+x[0]+'" class="tpb-in ta" rows="2" maxlength="'+TPB_WRAP_MAX+'" oninput="tpbWrapF('+q(x[0])+',this.value)">'+esc(v)+'</textarea>';});
  h+='<div class="tpb-acts"><button class="tpb-btn main" onclick="tpbWrapSave()">Save the wrap-up</button>'+(wMsg?'<span class="tpb-ok">'+esc(wMsg)+'</span>':'')+'</div>';
  // per person: didn't need / wished we had
  h+='<div class="tpb-lbl">🎒 Each person\'s bag</div><div class="tpb-sub">Tap what wasn\'t needed. Type what you wished you\'d had.</div>';
  const PR=(c.packRows&&typeof c.packRows==="object")?c.packRows:null,LS=Wr.lists||{};
  people().forEach(p=>{
    const mine=LS[p.id]||{},rows=PR&&Array.isArray(PR[p.id])?PR[p.id]:[];
    h+='<div class="tpb-pp"><div class="tpb-ppn">'+esc(p.name)+'</div>';
    TPB_LISTS.forEach(L=>{const set=mine[L[0]]||{};
      h+='<div class="tpb-pl"><span class="tpb-plt">'+esc(L[1])+'</span><span class="tpb-chips">';
      if(L[0]==="no")rows.forEach(r=>{const rt=typeof r==="string"?r:(r&&r.t),id="r_"+key(typeof r==="string"?r:(r&&(r.id||r.t)));if(!rt)return;
        h+='<button class="tpb-chip'+(set[id]?' on':'')+'" onclick="tpbList('+q(p.id)+','+q(L[0])+','+q(id)+')">'+(r&&r.emoji?esc(r.emoji)+' ':'')+esc(rt)+'</button>';});
      Object.keys(set).filter(id=>id.indexOf("r_")!==0||!rows.some(r=>"r_"+key(typeof r==="string"?r:(r&&(r.id||r.t)))===id)).forEach(id=>{
        h+='<button class="tpb-chip on" onclick="tpbList('+q(p.id)+','+q(L[0])+','+q(id)+')" aria-label="Take off">'+esc(set[id])+' ✕</button>';});
      const ak=p.id+"|"+L[0];
      h+='</span><span class="tpb-add"><input class="tpb-in sm" maxlength="'+TPB_ITEM_MAX+'" placeholder="Type one" value="'+esc(wAdd[ak]||"")+'" oninput="tpbListF('+q(p.id)+','+q(L[0])+',this.value)" aria-label="'+esc(p.name)+': '+esc(L[1])+'">'
        +'<button class="tpb-btn sm" onclick="tpbListAdd('+q(p.id)+','+q(L[0])+')">＋</button></span></div>';});
    h+='</div>';
  });
  if(closed)h+='<div class="tpb-done">📜 This trip is finished.</div>';
  else if(typeof c.closeTrip==="function"&&Wr.at)h+='<div class="tpb-acts"><button class="tpb-btn" onclick="tpbFinish()">📜 Mark this trip finished</button></div>';
  return h+'</div>';
}

// ── 🖨 the printed book: a cover, then a page per day ──
function printHtml(){
  const c=bCtx||{},t=c.trip||{},D=tripDays(),P=people();
  let b='<section class="pg cover"><div class="cv"><h1>'+esc(t.name||"Our trip")+'</h1>'
    +(t.place?'<div class="pl">'+esc(t.place)+'</div>':'')
    +(D.length?'<div class="dt">'+esc(fmtLong(D[0]))+(D.length>1?' – '+esc(fmtLong(D[D.length-1])):'')+'</div>':'')
    +'<div class="who">'+P.map(p=>esc(p.name)).join(" · ")+'</div><div class="by">Our trip book</div></div></section>';
  D.forEach((iso,i)=>{
    b+='<section class="pg"><h2>Day '+(i+1)+' <span>'+esc(fmtLong(iso))+'</span></h2><div class="q">The best part of today</div>';
    P.forEach(p=>{const L=lineOf(iso,p.id);
      b+='<div class="ln"><div class="nm">'+esc(p.name)+'</div>'+(L?'<div class="tx">'+esc(L.t)+'</div>':'<div class="blank"></div>')+'</div>';});
    b+='<div class="box">glue a photo or draw here</div></section>';
  });
  return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc((t.name||"Our trip")+" — trip book")+'</title><style>'
    +'@page{size:letter;margin:.5in}html,body{margin:0;padding:0;background:#fff;color:#000}'
    +'body{font-family:Georgia,\'Times New Roman\',serif;-webkit-print-color-adjust:economy}'
    +'.pg{box-sizing:border-box;min-height:9.8in;display:flex;flex-direction:column;page-break-after:always;break-after:page;padding:0}'
    +'.pg:last-child{page-break-after:auto;break-after:auto}'
    +'.cover{justify-content:center;text-align:center}.cv{border:3px double #000;padding:.6in .4in}'
    +'h1{font-size:34pt;margin:0 0 12pt;line-height:1.15;word-wrap:break-word;overflow-wrap:anywhere}.pl{font-size:18pt;margin-bottom:8pt}.dt{font-size:14pt;margin-bottom:18pt}'
    +'.who{font-size:13pt;margin-bottom:6pt}.by{font-size:12pt;font-style:italic}'
    +'h2{font-size:20pt;margin:0 0 2pt;border-bottom:2px solid #000;padding-bottom:4pt}h2 span{font-size:13pt;font-weight:normal;margin-left:8pt}'
    +'.q{font-size:11pt;font-style:italic;margin:4pt 0 10pt}'
    +'.ln{display:flex;gap:10pt;align-items:flex-start;margin:0 0 9pt;page-break-inside:avoid;break-inside:avoid}'
    +'.nm{flex:0 0 1.2in;font-weight:bold;font-size:12pt;overflow-wrap:anywhere}.tx{flex:1;font-size:12.5pt;line-height:1.35;overflow-wrap:anywhere;white-space:pre-wrap}'
    +'.blank{flex:1;border-bottom:1px solid #000;height:22pt}'
    +'.box{flex:1 1 auto;min-height:2.6in;margin-top:10pt;border:2px dashed #000;display:flex;align-items:center;justify-content:center;font-size:12pt;font-style:italic;color:#444}'
    +'</style></head><body>'+b+'</body></html>';
}

// ── taps ──
function tpbEdit(iso,who){if(!grown()||offered().indexOf(iso)<0||!canWrite(who))return;const L=lineOf(iso,who);bEdit={iso,who,v:L?L.t:""};bNote="";draw();
  try{const e=document.getElementById("tpb-ed");if(e&&e.focus)e.focus();}catch(e){}}
function tpbF(v){if(bEdit)bEdit.v=String(v==null?"":v);}
function tpbCancel(){bEdit=null;draw();}
function lineUp(iso,who,v){const t=clean(v,TPB_MAX);return {["trips/book/"+bTid+"/"+iso+"/"+who]:t?{t,by:me(),ts:Date.now()}:null};}
function tpbSave(){
  if(!bEdit||!grown())return;const {iso,who,v}=bEdit;
  if(offered().indexOf(iso)<0||!canWrite(who)){bEdit=null;draw();return;}
  const L=lineOf(iso,who),t=clean(v,TPB_MAX);
  if((L?L.t:"")===t){bEdit=null;draw();return;}   // nothing changed → nothing written
  if(put(lineUp(iso,who,v)))bEdit=null;
  draw();
}
function tpbKidF(v){kidV=String(v==null?"":v);bNote="";}
function tpbKidSave(){
  if(!kid())return;const t=today(),p=person(me());
  if(!p||p.band==="little"||tripDays().indexOf(t)<0)return;
  const L=lineOf(t,me()),v=clean(kidV!==null?kidV:(L?L.t:""),TPB_MAX);
  if((L?L.t:"")===v){kidV=null;draw();return;}
  if(put(lineUp(t,me(),v))){kidV=null;bNote=v?"Saved ✓":"";}
  draw();
}
function tpbPrint(){
  if(!grown())return;
  const html=printHtml();
  try{const w=window.open("","_blank");if(!w){bNote="The print page was blocked — allow pop-ups and try again.";draw();return;}
    w.document.write(html);w.document.close();w.onload=()=>w.print();}catch(e){}
}
function tpbWrapF(k,v){if(!TPB_WRAP.some(x=>x[0]===k))return;if(!wF)wF={};wF[k]=String(v==null?"":v);wMsg="";}
function tpbWrapSave(){
  if(!grown()||!wrapOpen())return;
  const f=wF||{},up={},P="trips/wrap/"+bTid+"/";let changed=false;
  TPB_WRAP.forEach(x=>{const was=Wr[x[0]]||"",v=f[x[0]]!==undefined?String(f[x[0]]).trim().slice(0,TPB_WRAP_MAX):was;if(v!==was)changed=true;up[P+x[0]]=v||null;});
  if(!changed){wMsg="Nothing changed.";draw();return;}
  up[P+"at"]=today();
  if(put(up)){wF=null;wMsg="Saved ✓";}
  draw();
}
function tpbList(who,list,id){
  if(!grown()||!wrapOpen()||!person(who)||!TPB_LISTS.some(x=>x[0]===list))return;
  id=key(id);const cur=(((Wr.lists||{})[who]||{})[list]||{})[id];
  let text=null;
  if(!cur){const R=(bCtx&&bCtx.packRows&&Array.isArray(bCtx.packRows[who]))?bCtx.packRows[who]:[];
    const r=R.find(r=>"r_"+key(typeof r==="string"?r:(r&&(r.id||r.t)))===id);if(!r)return;text=clean(typeof r==="string"?r:r.t,TPB_ITEM_MAX);if(!text)return;}
  put({["trips/wrap/"+bTid+"/lists/"+who+"/"+list+"/"+id]:cur?null:text});
  draw();
}
function tpbListF(who,list,v){wAdd[who+"|"+list]=String(v==null?"":v);}
function tpbListAdd(who,list){
  if(!grown()||!wrapOpen()||!person(who)||!TPB_LISTS.some(x=>x[0]===list))return;
  const k=who+"|"+list,t=clean(wAdd[k],TPB_ITEM_MAX);if(!t)return;
  if(put({["trips/wrap/"+bTid+"/lists/"+who+"/"+list+"/"+rid("w")]:t}))wAdd[k]="";
  draw();
}
function tpbFinish(){const c=bCtx||{};if(!grown()||typeof c.closeTrip!=="function")return;try{c.closeTrip();}catch(e){}if(c.trip)c.trip.closed=true;toast("Trip marked finished");draw();}

function styleOnce(){
  try{if(document.getElementById("tpb-style"))return;const s=document.createElement("style");s.id="tpb-style";s.textContent=TPB_CSS;document.head.appendChild(s);}catch(e){}
}
const TPB_CSS=`
.tpb-wrap{font-family:'DM Sans',sans-serif;color:#0f172a}
.tpb-sec{background:#fff;border:1.5px solid var(--border,#e2e8f0);border-radius:12px;padding:10px 12px;margin-bottom:10px}
.tpb-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.tpb-h3{font-size:14px;font-weight:800;margin:2px 0 6px}
.tpb-sub{font-size:12.5px;color:#64748b;line-height:1.45;margin:4px 0 8px}
.tpb-lbl{display:block;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#64748b;margin:12px 0 5px}
.tpb-dayh{font-size:13px;font-weight:800;color:#2B7A78;margin:12px 0 4px;padding-top:6px;border-top:1px solid #f1f5f9}
.tpb-pill{font-size:10.5px;font-weight:800;border-radius:20px;padding:2px 8px;background:#2B7A78;color:#fff;margin-left:4px}
.tpb-ln{display:flex;align-items:flex-start;gap:8px;padding:5px 0;border-bottom:1px solid #f8fafc;font-size:13.5px}
.tpb-who{flex:0 0 72px;font-weight:800;color:#334155;overflow:hidden;text-overflow:ellipsis}
.tpb-day{flex:0 0 86px;font-size:12px;font-weight:800;color:#64748b}
.tpb-t{flex:1;min-width:0;line-height:1.4;overflow-wrap:anywhere}.tpb-t.none{color:#cbd5e1}
.tpb-by{font-size:11px;color:#94a3b8;font-style:italic}
.tpb-ed{background:none;border:none;font-size:15px;cursor:pointer;padding:0 2px;color:#2B7A78}
.tpb-in{width:100%;box-sizing:border-box;padding:8px 10px;border:1.5px solid #cbd5e1;border-radius:9px;font:inherit;font-size:14px;background:#fff;color:inherit}
.tpb-in.ta{resize:vertical}.tpb-in.sm{width:auto;flex:1 1 120px;padding:5px 8px;font-size:12.5px}
.tpb-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
.tpb-btn{border:1.5px solid #2B7A78;background:#fff;color:#2B7A78;border-radius:20px;padding:7px 14px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}
.tpb-btn.main{background:#2B7A78;color:#fff}.tpb-btn.sm{padding:5px 11px;font-size:12px}
.tpb-ok{font-size:12.5px;font-weight:800;color:#15803d}.tpb-msg{font-size:12.5px;font-weight:700;color:#b91c1c;margin:6px 0}
.tpb-ask{display:block;font-size:17px;font-weight:800;margin:4px 0 8px}
.tpb-tell{font-size:18px;font-weight:800;text-align:center;padding:18px 10px;background:#f0fdfa;border-radius:12px;color:#0f766e}
.tpb-mine{font-size:15px;margin:8px 0;text-align:center}
.tpb-pp{border-top:1px solid #f1f5f9;padding:8px 0}.tpb-ppn{font-weight:800;font-size:13px;margin-bottom:4px}
.tpb-pl{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 0}.tpb-plt{flex:0 0 110px;font-size:12px;font-weight:700;color:#64748b}
.tpb-chips{display:flex;flex-wrap:wrap;gap:5px;flex:1 1 200px}.tpb-add{display:flex;gap:5px;flex:1 1 180px}
.tpb-chip{border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:20px;padding:4px 10px;font:inherit;font-size:12px;font-weight:700;cursor:pointer}
.tpb-chip.on{border-color:#2B7A78;background:#2B7A78;color:#fff}
.tpb-done{margin-top:10px;font-size:13px;font-weight:800;color:#475569}
`;

Object.assign(window,{renderTripBook,tripBookLeave,tpbEdit,tpbF,tpbCancel,tpbSave,tpbKidF,tpbKidSave,tpbPrint,tpbWrapF,tpbWrapSave,tpbList,tpbListF,tpbListAdd,tpbFinish});
window._tpbTest={book:()=>B,wrap:()=>Wr,setBook:b=>{B=clone(b)||{};bLoaded=true;},setWrap:w=>{Wr=clone(w)||{};},put,okPath,printHtml,offered,tripDays,wrapOpen,canWrite,draw,
  refs:()=>bRefs.map(r=>r.path),edit:()=>bEdit,reset:()=>{leave();B={};Wr={};bKey=null;bTid=null;bEl=null;bCtx=null;bEdit=null;kidV=null;wF=null;wMsg="";wAdd={};bNote="";bLoaded=false;},
  MAX:TPB_MAX,WRAP:TPB_WRAP};
})();

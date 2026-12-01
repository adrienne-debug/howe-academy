// tripdrive.js — 🧳 Trip planner slice 6, Drive A: 🚗 The way there · 🏠 The way home — stops, the clock, map links, gas
// (design 2026-11-30 §2.3, §3.6, §3.14, §4). Loaded by the trip shell (trips.js) only when its 🚗 Drive tab is opened; it sets
// window.renderTripDrive(el, ctx) and window.tripDriveLeave().
//
// TRIPDRIVE_START — her ask 11/30: a long family drive, and she is "not sure about 1 or 2 days yet" — so ONE leg can be one day or
// two: a 🛏 sleep stop ends the day, and the next day starts at that stop's own leave time. Nothing about any road is baked in.
//
// ctx (from the shell, §4) = {tid, trip, days:{start, end, home, n}, people, role, me, redraw()}. Only ctx is read — never the
// calendar or the roster. trip.from / trip.place (when the trip has them) are the starting guesses for where a leg starts and ends.
//
// Data (one record per leg; every write is ONE multi-path db.ref().update, only when db && !_dryRun()):
//   trips/drive/<tid>/<leg>   leg = "there" | "home"
//     {date?:"YYYY-MM-DD", leave?:"HH:MM", from?, to?, miles?, mpg?, gas?:<$ a gallon>, last?:<minutes of driving, last stop → the end>,
//      order?:[<stop id>…], stops:{<id>:{name, kind, mins, leg:<minutes of driving from the stop before, or the start>, note?, q?,
//      leave?:"HH:MM" (🛏 only: when we leave in the morning)}}}
//     date  missing → the trip's first day (there) / its home day, else last day (home) — so moving the break moves the drive
//     leave missing → 7:00 AM.  from/to missing → trip.from / trip.place (swapped for the way home); "" = she cleared it on purpose
//     kind  = bathroom | food | play | gas | sleep   (a 🛏 stop's mins is not used: its stay runs to its own `leave`, default 8:00)
//   THE ORDER OF STOPS: `order` is the truth. A stop that isn't in `order` (say, added on another phone at the same moment) is put
//   after the listed ones, oldest first (stop ids start with the time they were made, so they sort by age). Ids in `order` with no
//   stop are skipped. Moving a stop rewrites only `order`; adding writes the stop and `order`; deleting removes the stop, writes
//   `order`, and hands its drive time to the next stretch (so the drive total stays the same).
//   Times are never stored (only typed things are): the clock works everything out each time — change anything and it all moves.
// put() refuses any path that isn't under trips/drive/<tid>/there or trips/drive/<tid>/home.
//
// Gentle notes (never scolding): a stretch of driving over 2½ hours · a day over 10 hours door to door · getting in after 9 PM.
// Map links need no account or key: each stop's "Go to this stop" (from wherever the phone is), and one "See the whole day" link per
// day — phones only take three stops in one link, so it carries the first three and says so when there are more.
// Nothing is fetched from the internet here; gas = miles ÷ mpg × price, all typed by her.
//
// Role "kid" draws nothing and attaches no listener. NOT in this slice (Drive B, later): the car plan, kids' car ideas, surprise
// bags, snack boxes, "we are here" (trips/car, tripSecret, trips/here are never read or written here).
// TRIPDRIVE_END
(function(){
"use strict";
const TPD_LEGS=[["there","🚗","The way there"],["home","🏠","The way home"]];
const TPD_KINDS=[["bathroom","🚻","Bathroom",15],["food","🍔","Food",45],["play","🛝","Play",30],["gas","⛽","Gas",15],["sleep","🛏","Sleep",0]];
const TPD_LONG=150, TPD_DAY=600, TPD_LATE=21*60, TPD_WAYPTS=3;   // 2½ h of driving · 10 h door to door · 9 PM
const TPD_LEAVE="07:00", TPD_WAKE="08:00", TPD_STAY_MAX=600, TPD_LEG_MAX=24*60, TPD_TEXT_MAX=200;
const TPD_OK=/^trips\/drive\/[A-Za-z0-9_-]{1,64}\/(there|home)(\/[A-Za-z0-9_-]{1,64})*$/;   // the only paths put() will send
const TPD_ID=/^[A-Za-z0-9_-]{1,64}$/;
const GM="https://www.google.com/maps/dir/?api=1";
const DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
// words the paste box understands for each kind
const TPD_WORDS={bathroom:["bathroom","bathrooms","restroom","restrooms","rest","potty","toilet","bath","🚻"],food:["food","eat","lunch","dinner","breakfast","meal","snack","🍔"],
  play:["play","park","playground","stretch","run","🛝"],gas:["gas","fuel","fill","⛽"],sleep:["sleep","hotel","motel","night","overnight","🛏","🛏️"],end:["end","arrive","finish","there","🏁"]};

let DR={}, dTid=null, dRef=null, dFn=null, dLoaded=false, dEl=null, dCtx=null, dLeg="there", dEdit=null, dPaste=null, dNote="", dSeq=0;

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function qa(s){return "'"+String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'";}   // a value inside onclick="…('…')"
function dry(){return typeof _dryRun==="function"&&!!_dryRun();}
function hasDb(){return typeof db!=="undefined"&&!!db;}
function live(){return hasDb()&&!dry();}
function toast(m){try{if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}
function rid(){dSeq=(dSeq+1)%1296;return "s"+Date.now().toString(36)+("0"+dSeq.toString(36)).slice(-2)+Math.random().toString(36).slice(2,5);}
function isIso(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||""));}
function dOf(iso){const p=String(iso).split("-");return new Date(Date.UTC(+p[0],+p[1]-1,+p[2],12));}
function addDays(iso,n){const d=dOf(iso);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function fmtDay(iso){if(!isIso(iso))return "";const d=dOf(iso);return DOW[d.getUTCDay()]+" "+MON[d.getUTCMonth()]+" "+d.getUTCDate();}
function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}
function str(v){return typeof v==="string"?v:"";}
function txt(v){return String(v==null?"":v).replace(/\s+/g," ").trim().slice(0,TPD_TEXT_MAX);}
function nMin(v,max){const n=Math.round(+v);return n>0?Math.min(n,max):0;}
function num(v){const n=parseFloat(String(v==null?"":v).replace(/[$,\s]/g,""));return isFinite(n)&&n>0?n:null;}
function setIn(o,parts,v){
  for(let i=0;i<parts.length-1;i++){if(o[parts[i]]==null||typeof o[parts[i]]!=="object"){if(v==null)return;o[parts[i]]={};}o=o[parts[i]];}
  const k=parts[parts.length-1];if(v==null)delete o[k];else o[k]=clone(v);
}

// ── the one door for writes ──
function put(up){
  const P=Object.keys(up||{});if(!P.length)return false;
  if(P.some(p=>!TPD_OK.test(p))){try{console.warn("tripdrive: refused a write outside trips/drive",P);}catch(e){}return false;}
  P.forEach(p=>{const a=p.split("/");if(a[2]===dTid)setIn(DR,a.slice(3),up[p]);});   // this page sees it now; the listener confirms
  if(live())db.ref().update(up);
  return true;
}

// ── times ──
function hm(s){const m=/^(\d{1,2}):(\d{2})$/.exec(String(s==null?"":s).trim());if(!m)return null;const h=+m[1],n=+m[2];return h<24&&n<60?h*60+n:null;}
function hhmm(min){const m=((min%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");}
function clock12(min){const m=((min%1440)+1440)%1440,h=Math.floor(m/60);return ((h%12)||12)+":"+String(m%60).padStart(2,"0")+" "+(h<12?"AM":"PM");}
// minutes from midnight of the leg's date → "7:00 AM", or "Sun 5:10 PM" when withDay (a leg that runs past its first calendar day)
function at(min,date,withDay){
  if(!withDay)return clock12(min);
  const d=Math.floor(min/1440);
  if(isIso(date))return DOW[dOf(addDays(date,d)).getUTCDay()]+" "+clock12(min);
  return (d===0?"":d===1?"next day ":"+"+d+" days ")+clock12(min);
}
function dur(m){m=Math.max(0,Math.round(+m||0));const h=Math.floor(m/60),n=m%60;if(!h)return n+" min";return h+" h"+(n?" "+n+" min":"");}

// ── kinds ──
function kindOf(k){return TPD_KINDS.some(x=>x[0]===k)?k:"";}
function kindInfo(k){const K=TPD_KINDS.find(x=>x[0]===k);return K?{k:K[0],em:K[1],name:K[2],mins:K[3]}:{k:"",em:"📍",name:"Stop",mins:15};}
function stayOf(s){const K=kindInfo(kindOf(s&&s.kind));return s&&s.mins!=null&&s.mins!==""?nMin(s.mins,TPD_STAY_MAX):K.mins;}

// ── a leg's record ──
function raw(key){const r=DR&&DR[key];return r&&typeof r==="object"?r:{};}
function base(key){return "trips/drive/"+dTid+"/"+key;}
function defDate(key){const d=(dCtx&&dCtx.days)||{};if(key==="there")return isIso(d.start)?d.start:"";return isIso(d.home)?d.home:(isIso(d.end)?d.end:"");}
function eff(key){   // the record with every blank filled by its starting guess
  const r=raw(key),t=(dCtx&&dCtx.trip)||{},there=key==="there";
  return Object.assign({},r,{date:isIso(r.date)?r.date:defDate(key),leave:hm(r.leave)!=null?r.leave:TPD_LEAVE,
    from:typeof r.from==="string"?r.from:(there?str(t.from):str(t.place)),to:typeof r.to==="string"?r.to:(there?str(t.place):str(t.from)),
    stops:(r.stops&&typeof r.stops==="object")?r.stops:{}});
}
function orderOf(rec){
  const S=(rec&&rec.stops&&typeof rec.stops==="object")?rec.stops:{};
  let O=rec&&rec.order;if(O&&typeof O==="object"&&!Array.isArray(O))O=Object.keys(O).sort((a,b)=>a-b).map(k=>O[k]);
  const out=[],seen={};
  (Array.isArray(O)?O:[]).forEach(id=>{if(typeof id==="string"&&S[id]&&typeof S[id]==="object"&&!seen[id]){seen[id]=1;out.push(id);}});
  Object.keys(S).filter(id=>S[id]&&typeof S[id]==="object"&&!seen[id]).sort().forEach(id=>out.push(id));
  return out;
}

// ── THE CLOCK (pure) ──
// rec = {date, leave:"HH:MM", stops, order, last}. Every time is minutes from midnight of rec.date (so 1500 = 1:00 AM the next day).
// → {date, span (last calendar day reached), days:[{n, date, start, end, drive, stop, door, from, to, stops, long, late}],
//    rows:[{id, s, kind, drive, long, arrive, stay, leave, day}], last:{drive, long}, arrive, totals:{drive, stop, door}, notes:[…]}
function clock(rec){
  rec=rec||{};
  const date=isIso(rec.date)?rec.date:"", t0=hm(rec.leave)!=null?hm(rec.leave):hm(TPD_LEAVE), S=(rec.stops&&typeof rec.stops==="object")?rec.stops:{};
  const rows=[],days=[],notes=[];let t=t0;
  let day={n:1,start:t0,drive:0,stop:0,from:null,to:null,stops:[]};
  function drive(mins,to){const m=nMin(mins,TPD_LEG_MAX),long=m>TPD_LONG;day.drive+=m;t+=m;if(long)notes.push({k:"stretch",day:day.n,to,mins:m});return {m,long};}
  function close(end){
    const cal=Math.floor(day.start/1440);
    day.end=end;day.door=end-day.start;day.date=date?addDays(date,cal):"";
    day.long=day.door>TPD_DAY;day.late=end>cal*1440+TPD_LATE;
    if(day.long)notes.push({k:"day",day:day.n,mins:day.door});
    if(day.late)notes.push({k:"late",day:day.n,at:end,to:day.to});
    days.push(day);
  }
  orderOf(Object.assign({},rec,{stops:S})).forEach(id=>{
    const s=S[id],kind=kindOf(s.kind),seg=drive(s.leg,id),arrive=t;
    const row={id,s,kind,drive:seg.m,long:seg.long,arrive,day:day.n};
    if(kind==="sleep"){   // the day ends here; the next one starts the next morning at this stop's own leave time
      const w=hm(s.leave)!=null?hm(s.leave):hm(TPD_WAKE);
      let next=(Math.floor(day.start/1440)+1)*1440+w;if(next<arrive)next=arrive;
      row.stay=next-arrive;row.leave=next;rows.push(row);
      day.stops.push(id);day.to=id;close(arrive);
      day={n:day.n+1,start:next,drive:0,stop:0,from:id,to:null,stops:[]};t=next;
    }else{
      row.stay=stayOf(s);row.leave=arrive+row.stay;rows.push(row);
      day.stop+=row.stay;day.stops.push(id);t=row.leave;
    }
  });
  const L=drive(rec.last,"end"),arrive=t;close(arrive);
  const totals={drive:0,stop:0,door:0};days.forEach(d=>{totals.drive+=d.drive;totals.stop+=d.stop;totals.door+=d.door;});
  return {date,start:t0,span:Math.floor(arrive/1440),days,rows,last:{drive:L.m,long:L.long},arrive,totals,notes};
}
function noteText(n,C,S){
  const wd=C.span>0;
  if(n.k==="stretch")return "A long stretch — maybe a stop here?";
  if(n.k==="day")return (C.days.length>1?"Day "+n.day+" is":"That’s")+" a long day — "+dur(n.mins)+" door to door."+(C.days.length>1?"":" Two shorter days might be easier.");
  if(n.k==="late"){const s=n.to&&S&&S[n.to];return (s?"We’d reach "+(s.name||"the stop"):"We’d get in")+" after 9 PM ("+at(n.at,C.date,wd)+"). Leaving a little earlier would help.";}
  return "";
}

// ── map links (no account, no key) ──
function placeText(s){return txt((s&&(s.q||s.name))||"");}
function stopLink(s){const d=placeText(s);return d?GM+"&destination="+encodeURIComponent(d)+"&travelmode=driving":"";}
// one link per day: {day, url, shown, more} — origin = where the day starts (left out when blank: the phone's own spot),
// destination = where it ends (or its last stop), waypoints = the stops between, first three only
function dayLinks(rec,C){
  const S=(rec&&rec.stops)||{};C=C||clock(rec);
  return C.days.map(d=>{
    const origin=d.from?placeText(S[d.from]):txt(rec.from);
    const mid=d.stops.filter(id=>id!==d.to).map(id=>placeText(S[id])).filter(Boolean);
    let dest=d.to?placeText(S[d.to]):txt(rec.to);
    if(!dest&&mid.length)dest=mid.pop();
    if(!dest)return {day:d.n,url:"",shown:0,more:0};
    const wp=mid.slice(0,TPD_WAYPTS);
    return {day:d.n,shown:wp.length,more:Math.max(0,mid.length-TPD_WAYPTS),
      url:GM+(origin?"&origin="+encodeURIComponent(origin):"")+"&destination="+encodeURIComponent(dest)
        +(wp.length?"&waypoints="+wp.map(encodeURIComponent).join("%7C"):"")+"&travelmode=driving"};
  });
}

// ── gas ──
function gasRaw(rec){const mi=num(rec&&rec.miles),mpg=num(rec&&rec.mpg),p=num(rec&&rec.gas);return mi&&mpg&&p?mi/mpg*p:null;}
function gasCost(rec){const v=gasRaw(rec);return v==null?null:Math.round(v);}
// round trip (hub's answer 2026-11-30): shown only when BOTH legs have miles, mpg and a price; summed before rounding
function gasBoth(a,b){const x=gasRaw(a),y=gasRaw(b);return x==null||y==null?null:Math.round(x+y);}

// ── paste several: "Maple Rest Stop — bathroom — 2:15 — 20", one per line ──
function durParse(s){
  s=String(s==null?"":s).trim().toLowerCase();if(!s)return null;let m;
  if((m=/^(\d{1,2}):(\d{2})$/.exec(s))&&+m[2]<60)return +m[1]*60+ +m[2];
  if((m=/^(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours)\s*(?:(\d{1,2})\s*(m|min|mins|minutes)?)?$/.exec(s)))return Math.round(+m[1]*60)+(m[3]?+m[3]:0);
  if((m=/^(\d{1,4})\s*(m|min|mins|minutes)?$/.exec(s)))return +m[1];
  return null;
}
function timeParse(s){   // "8:00", "8", "8 AM", "7:30 pm", "20:00" → minutes, or null
  const m=/^(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?$/i.exec(String(s==null?"":s).trim());if(!m)return null;
  let h=+m[1];const n=m[2]?+m[2]:0,ap=(m[3]||"").toLowerCase().charAt(0);
  if(n>59)return null;if(ap){if(h<1||h>12)return null;h=h%12+(ap==="p"?12:0);}else if(h>23)return null;
  return h*60+n;
}
function kindWord(w){
  const s=String(w==null?"":w).trim().toLowerCase();if(!s)return null;
  const first=s.replace(/[^\p{L}\p{N}\p{Extended_Pictographic}\s]/gu," ").trim().split(/\s+/)[0]||"";
  for(const k in TPD_WORDS){if(TPD_WORDS[k].some(x=>x===first||s.indexOf(x)===0&&/\p{Extended_Pictographic}/u.test(x)))return k;}
  return null;
}
function parsePaste(text){
  const good=[],bad=[];let last=null;
  String(text==null?"":text).split(/\r?\n/).forEach((line,i)=>{
    const L=line.trim();if(!L)return;
    const f=L.split(/\s*[—–|\t]\s*|\s+-\s+/).map(x=>x.trim());
    const why=w=>bad.push({line:i+1,text:L,why:w});
    const kind=kindWord(f[1]);
    if(kind==="end"){const d=durParse(f[2]!=null&&f[2]!==""?f[2]:f[0]);if(d==null||d>TPD_LEG_MAX)return why("The drive time should look like 1:30");last=d;return;}
    const name=txt(f[0]);if(!name)return why("It needs a name first");
    if(f.length<3)return why("It needs: name — kind — drive time — minutes there");
    if(!kind)return why("I couldn’t tell the kind — use bathroom, food, play, gas or sleep");
    const leg=durParse(f[2]);if(leg==null||leg>TPD_LEG_MAX)return why("The drive time should look like 2:15");
    const r={name,kind,leg,line:i+1};
    if(kind==="sleep"){const w=f[3]?timeParse(f[3]):hm(TPD_WAKE);if(w==null)return why("The leave time should look like 8:00 AM");r.leave=hhmm(w);}
    else if(f[3]!=null&&f[3]!==""){const m=durParse(f[3]);if(m==null||m>TPD_STAY_MAX)return why("Minutes there should be a number, like 20");r.mins=m;}
    else r.mins=kindInfo(kind).mins;
    if(f[4])r.note=txt(f.slice(4).join(" — "));
    good.push(r);
  });
  return {good,bad,last};
}
function pasteUp(key,P){   // the one update "Add these" sends
  const up={},ids=orderOf(raw(key));
  P.good.forEach(g=>{const id=rid(),r={name:g.name,kind:g.kind,leg:g.leg};
    if(g.kind==="sleep")r.leave=g.leave;else r.mins=g.mins;if(g.note)r.note=g.note;
    up[base(key)+"/stops/"+id]=r;ids.push(id);});
  if(P.good.length)up[base(key)+"/order"]=ids;
  if(P.last!=null)up[base(key)+"/last"]=P.last;
  return up;
}

// ── listening: only while drawn ──
function alive(){return !!dEl&&dEl.isConnected!==false;}
function busy(){try{const a=typeof document!=="undefined"&&document.activeElement;return !!(a&&dEl&&dEl.contains&&dEl.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));}catch(e){return false;}}
function leave(){if(dRef&&dFn){try{dRef.off("value",dFn);}catch(e){}}dRef=null;dFn=null;}
function listen(){
  if(dRef)return;
  if(!hasDb()){dLoaded=true;return;}
  const tid=dTid;
  dFn=s=>{if(tid!==dTid)return;if(!alive()){leave();return;}DR=(s&&typeof s.val==="function"?s.val():null)||{};dLoaded=true;if(!dEdit&&!dPaste&&!busy())draw();};
  dRef=db.ref("trips/drive/"+tid);dRef.on("value",dFn);
}

// ── the page ──
function renderTripDrive(el,ctx){
  const c=ctx||{};
  if(c.role!=="mom"&&c.role!=="dad"){leave();if(el)el.innerHTML="";dEl=null;dCtx=c;return;}   // the kids' road page is a later slice
  const tid=TPD_ID.test(String(c.tid||""))?c.tid:null;
  if(tid!==dTid){leave();DR={};dLoaded=false;dEdit=null;dPaste=null;dNote="";dLeg="there";dTid=tid;}
  dEl=el;dCtx=c;
  if(!dTid){if(el)el.innerHTML=TPD_CSS+'<div class="tpd-wrap"><div class="tpd-sub">Pick a trip first.</div></div>';return;}
  listen();draw();
}
function tripDriveLeave(){leave();dEl=null;dEdit=null;dPaste=null;}

function segHtml(m,long,lastEdit){
  let h='<div class="tpd-seg'+(long?" long":"")+'"><span class="tpd-road"></span><div class="tpd-segt">🚗 ';
  if(lastEdit){const H=Math.floor(m/60),M=m%60;
    h+='Drive to the end <input class="tpd-in hm" type="number" min="0" max="24" inputmode="numeric" value="'+H+'" aria-label="Hours" onchange="tpdLastSet(\'h\',this.value)"> h '
      +'<input class="tpd-in hm" type="number" min="0" max="59" inputmode="numeric" value="'+M+'" aria-label="Minutes" onchange="tpdLastSet(\'m\',this.value)"> min';}
  else h+=m?dur(m)+' of driving':'<span class="tpd-dim">No drive time yet</span>';
  return h+(long?'<div class="tpd-gentle">A long stretch — maybe a stop here?</div>':'')+'</div></div>';
}
function stopHtml(r,C,ids){
  const s=r.s,K=kindInfo(r.kind),wd=C.span>0,i=ids.indexOf(r.id),link=stopLink(s);
  let h='<div class="tpd-stop'+(r.kind==="sleep"?" sleep":"")+'"><div class="tpd-em">'+K.em+'</div><div class="tpd-t">'
    +'<div class="tpd-name">'+esc(s.name||"A stop")+'</div><div class="tpd-when">'
    +(r.kind==="sleep"?'Get there <b>'+esc(at(r.arrive,C.date,wd))+'</b> · back on the road <b>'+esc(at(r.leave,C.date,true))+'</b>'
      :'<b>'+esc(at(r.arrive,C.date,wd))+'</b> – '+esc(at(r.leave,C.date,wd))+' · '+esc(dur(r.stay))+' here')+'</div>'
    +(s.note?'<div class="tpd-snote">'+esc(s.note)+'</div>':'')
    +(link?'<a class="tpd-map" href="'+esc(link)+'" target="_blank" rel="noopener">📍 Go to this stop</a>':'')
    +'</div><div class="tpd-tools">'
    +'<button class="tpd-tool" aria-label="Move up"'+(i<=0?' disabled':'')+' onclick="tpdMove('+qa(r.id)+',-1)">↑</button>'
    +'<button class="tpd-tool" aria-label="Move down"'+(i>=ids.length-1?' disabled':'')+' onclick="tpdMove('+qa(r.id)+',1)">↓</button>'
    +'<button class="tpd-tool" aria-label="Change" onclick="tpdEdit('+qa(r.id)+')">✏️</button></div></div>';
  if(dEdit&&dEdit.id===r.id)h+=editHtml();
  return h;
}
function editHtml(){
  const f=dEdit.f,isNew=dEdit.id==="new",sleep=f.kind==="sleep";
  let h='<div class="tpd-edit"><div class="tpd-h4">'+(isNew?'＋ A new stop':'✏️ Change this stop')+'</div>'
    +'<input id="tpd-f-name" class="tpd-in" maxlength="200" placeholder="Name — like Maple Rest Stop" value="'+esc(f.name)+'" oninput="tpdSet(\'name\',this.value)">'
    +'<div class="tpd-kinds">';
  TPD_KINDS.forEach(k=>{h+='<button class="tpd-kind'+(f.kind===k[0]?" on":"")+'" onclick="tpdKind(\''+k[0]+'\')">'+k[1]+' '+k[2]+'</button>';});
  h+='</div><div class="tpd-line"><label>Drive to it</label><input class="tpd-in hm" type="number" min="0" max="24" inputmode="numeric" value="'+esc(f.dh)+'" aria-label="Hours" oninput="tpdSet(\'dh\',this.value)"> h '
    +'<input class="tpd-in hm" type="number" min="0" max="59" inputmode="numeric" value="'+esc(f.dm)+'" aria-label="Minutes" oninput="tpdSet(\'dm\',this.value)"> min</div>'
    +(sleep?'<div class="tpd-line"><label>Back on the road</label><input class="tpd-in sm" type="time" value="'+esc(f.wake)+'" oninput="tpdSet(\'wake\',this.value)"><span class="tpd-hint">the next morning</span></div>'
      :'<div class="tpd-line"><label>We stay</label><input class="tpd-in hm" type="number" min="0" max="600" inputmode="numeric" value="'+esc(f.mins)+'" aria-label="Minutes there" oninput="tpdSet(\'mins\',this.value)"> min</div>')
    +'<input class="tpd-in" maxlength="200" placeholder="Map search or address (optional)" value="'+esc(f.q)+'" oninput="tpdSet(\'q\',this.value)">'
    +'<input class="tpd-in" maxlength="200" placeholder="A note (optional) — like: playground out back" value="'+esc(f.note)+'" oninput="tpdSet(\'note\',this.value)">';
  if(dEdit.err)h+='<div class="tpd-err">'+esc(dEdit.err)+'</div>';
  if(dEdit.del)return h+'<div class="tpd-line end"><span class="tpd-ask">Delete this stop? Its drive time joins the next stretch.</span><button class="tpd-btn" onclick="tpdDelNo()">Keep it</button><button class="tpd-btn del" onclick="tpdDelYes()">Delete</button></div></div>';
  return h+'<div class="tpd-line end">'+(isNew?'':'<button class="tpd-btn del" onclick="tpdDel()">Delete</button><span style="flex:1"></span>')
    +'<button class="tpd-btn" onclick="tpdCancel()">Cancel</button><button class="tpd-btn go" onclick="tpdSave()">Save</button></div></div>';
}
function pasteHtml(){
  if(!dPaste)return '<button class="tpd-btn wide" onclick="tpdPasteOpen()">📋 Paste several stops</button>';
  let h='<div class="tpd-card"><div class="tpd-h4">📋 Paste several stops</div>';
  if(!dPaste.prev){
    return h+'<div class="tpd-sub">One per line: <b>name — kind — drive time to it — minutes there</b><br>Like: Maple Rest Stop — bathroom — 2:15 — 20<br>'
      +'For a 🛏 sleep stop the last part is when you leave the next morning (8:00 AM if you leave it off). A line like <b>End — end — 1:30</b> sets the drive from the last stop to the end.</div>'
      +'<textarea class="tpd-in ta" rows="5" placeholder="Maple Rest Stop — bathroom — 2:15 — 20" oninput="tpdPasteTxt(this.value)">'+esc(dPaste.txt)+'</textarea>'
      +'<div class="tpd-line end"><button class="tpd-btn" onclick="tpdPasteClose()">Cancel</button><button class="tpd-btn go" onclick="tpdPasteRead()">Look at them first</button></div></div>';
  }
  const P=dPaste.prev;
  h+='<div class="tpd-sub">Nothing is saved yet. Here is what I read:</div>';
  P.good.forEach(g=>{const K=kindInfo(g.kind);h+='<div class="tpd-prev">'+K.em+' <b>'+esc(g.name)+'</b> · '+esc(dur(g.leg))+' of driving to it · '
    +(g.kind==="sleep"?'leave next day '+esc(clock12(hm(g.leave))):esc(dur(g.mins))+' there')+(g.note?' · '+esc(g.note):'')+'</div>';});
  if(P.last!=null)h+='<div class="tpd-prev">🏁 Drive from the last stop to the end: <b>'+esc(dur(P.last))+'</b></div>';
  P.bad.forEach(b=>{h+='<div class="tpd-prev bad">Line '+b.line+': “'+esc(b.text)+'” — '+esc(b.why)+'</div>';});
  const n=P.good.length;
  return h+'<div class="tpd-line end"><button class="tpd-btn" onclick="tpdPasteBack()">Fix the lines</button>'
    +((n||P.last!=null)?'<button class="tpd-btn go" onclick="tpdPasteAdd()">Add '+(n?(n===1?'this stop':'these '+n+' stops'):'the drive to the end')+'</button>':'')+'</div></div>';
}
function totalsHtml(C){
  const T=C.totals;let h='<div class="tpd-card tpd-tot">';
  if(C.days.length>1){
    C.days.forEach(d=>{h+='<div><b>Day '+d.n+(d.date?' · '+esc(fmtDay(d.date)):'')+'</b> — driving '+esc(dur(d.drive))+' · stopped '+esc(dur(d.stop))+' · door to door '+esc(dur(d.door))+'</div>';});
    h+='<div class="tpd-all">'+(C.days.length===2?'Both days':'All '+C.days.length+' days')+': driving '+esc(dur(T.drive))+' · stopped '+esc(dur(T.stop))+' · on the road '+esc(dur(T.door))+'</div>';
  }else h+='<div>Driving <b>'+esc(dur(T.drive))+'</b> · stopped <b>'+esc(dur(T.stop))+'</b> · door to door <b>'+esc(dur(T.door))+'</b></div>';
  return h+'</div>';
}
function legName(key){const L=TPD_LEGS.find(x=>x[0]===key);return L?L[2]:"";}
function draw(){
  if(!dEl)return;
  if(!dLoaded){dEl.innerHTML=TPD_CSS+'<div class="tpd-wrap"><div class="tpd-sub">Loading…</div></div>';return;}
  const key=dLeg,E=eff(key),C=clock(E),ids=orderOf(E),S=E.stops,wd=C.span>0,links=dayLinks(E,C),multi=C.days.length>1;
  let h=TPD_CSS+'<div class="tpd-wrap"><div class="tpd-tabs">';
  TPD_LEGS.forEach(L=>{const e=eff(L[0]),c=clock(e),has=orderOf(e).length||nMin(e.last,TPD_LEG_MAX);
    h+='<button class="tpd-tab'+(L[0]===key?" on":"")+'" onclick="tpdTab(\''+L[0]+'\')">'+L[1]+' '+L[2]+(has?'<span class="tpd-tabt">get there '+esc(at(c.arrive,c.date,true))+'</span>':'')+'</button>';});
  h+='</div>';
  // the leg: when, from, to, gas
  const g=gasCost(E),g2=gasBoth(eff("there"),eff("home"));
  h+='<div class="tpd-card tpd-set"><div class="tpd-line"><label>Day</label><input class="tpd-in sm" type="date" value="'+esc(E.date)+'" onchange="tpdLegSet(\'date\',this.value)">'
    +'<label>We leave at</label><input class="tpd-in sm" type="time" value="'+esc(hhmm(C.start))+'" onchange="tpdLegSet(\'leave\',this.value)"></div>'
    +'<div class="tpd-line"><label>From</label><input class="tpd-in grow" maxlength="200" placeholder="Where we start (for the map)" value="'+esc(E.from)+'" onchange="tpdLegSet(\'from\',this.value)"></div>'
    +'<div class="tpd-line"><label>To</label><input class="tpd-in grow" maxlength="200" placeholder="Where we’re going (for the map)" value="'+esc(E.to)+'" onchange="tpdLegSet(\'to\',this.value)"></div>'
    +'<div class="tpd-line"><label>⛽ Gas</label><input class="tpd-in num" type="number" min="0" inputmode="decimal" placeholder="miles" value="'+esc(num(E.miles)||"")+'" aria-label="Miles" onchange="tpdLegSet(\'miles\',this.value)"> miles ÷ '
    +'<input class="tpd-in num" type="number" min="0" inputmode="decimal" placeholder="mpg" value="'+esc(num(E.mpg)||"")+'" aria-label="Miles per gallon" onchange="tpdLegSet(\'mpg\',this.value)"> mpg × $'
    +'<input class="tpd-in num" type="number" min="0" step="0.01" inputmode="decimal" placeholder="a gallon" value="'+esc(num(E.gas)||"")+'" aria-label="Price a gallon" onchange="tpdLegSet(\'gas\',this.value)">'
    +(g!=null?'<span class="tpd-gas">about $'+g+' each way</span>':'')+'</div>'
    +(g2!=null?'<div class="tpd-line"><span class="tpd-gas tpd-gas2">⛽ about $'+g2+' there and back</span></div>':'')+'</div>';
  // the clock
  h+='<div class="tpd-card tpd-clock">';
  C.days.forEach((d,di)=>{
    if(multi)h+='<div class="tpd-day">Day '+d.n+(d.date?' · '+esc(fmtDay(d.date)):'')+'</div>';
    h+='<div class="tpd-pt">'+(d.from?'🛏 Leave '+esc((S[d.from]&&S[d.from].name)||"the stop"):'🏠 Leave'+(E.from?' '+esc(E.from):''))+' · <b>'+esc(at(d.start,C.date,wd))+'</b></div>';
    C.rows.filter(r=>r.day===d.n).forEach(r=>{h+=segHtml(r.drive,r.long)+stopHtml(r,C,ids);});
    if(!d.to)h+=segHtml(C.last.drive,C.last.long,true)+'<div class="tpd-pt end">🏁 Get there'+(E.to?' · '+esc(E.to):'')+' · <b>'+esc(at(d.end,C.date,true))+'</b></div>';
    C.notes.filter(n=>n.day===d.n&&n.k!=="stretch").forEach(n=>{h+='<div class="tpd-gentle">'+esc(noteText(n,C,S))+'</div>';});
    const lk=links[di];
    if(lk&&lk.url)h+='<a class="tpd-map day" href="'+esc(lk.url)+'" target="_blank" rel="noopener">🗺 See '+(multi?'day '+d.n:'the whole day')+' on the map</a>'
      +(lk.more?'<div class="tpd-hint">This map link shows the first 3 stops — phones only take three. Use each stop’s own link for the rest.</div>':'');
  });
  if(!ids.length&&!C.last.drive)h+='<div class="tpd-sub">Add the stops in order, with how long the drive to each one is — the times fill in by themselves.</div>';
  h+='</div>';
  if(dNote)h+='<div class="tpd-note">'+esc(dNote)+'</div>';
  if(dEdit&&dEdit.id==="new")h+='<div class="tpd-card">'+editHtml()+'</div>';
  else h+='<button class="tpd-add" onclick="tpdNew()">＋ Add a stop</button>';
  h+=pasteHtml();
  h+=totalsHtml(C);
  h+='<button class="tpd-btn wide" onclick="tpdPrint()">🖨 Print '+esc(legName(key).toLowerCase())+'</button>';
  dEl.innerHTML=h+'</div>';
}

// ── the printable page (one leg, plain) ──
function printHtml(key){
  const E=eff(key),C=clock(E),S=E.stops,wd=C.span>0,t=(dCtx&&dCtx.trip)||{},g=gasCost(E);
  let b='<h1>'+esc((t.emoji?t.emoji+" ":"")+(t.name||"Our trip"))+' — '+esc(legName(key))+'</h1>'
    +'<div class="sub">'+esc(E.date?fmtDay(E.date):"")+(E.from?' · from '+esc(E.from):'')+(E.to?' · to '+esc(E.to):'')+(g!=null?' · gas about $'+g:'')+'</div><table>';
  C.days.forEach(d=>{
    if(C.days.length>1)b+='<tr class="day"><td colspan="3">Day '+d.n+(d.date?' · '+esc(fmtDay(d.date)):'')+'</td></tr>';
    b+='<tr><td class="tm">'+esc(at(d.start,C.date,wd))+'</td><td colspan="2"><b>Leave</b> '+esc(d.from?((S[d.from]&&S[d.from].name)||""):E.from)+'</td></tr>';
    C.rows.filter(r=>r.day===d.n).forEach(r=>{const K=kindInfo(r.kind);
      b+='<tr class="dr"><td></td><td colspan="2">'+esc(dur(r.drive))+' of driving'+(r.long?' — a long stretch':'')+'</td></tr>'
        +'<tr><td class="tm">'+esc(at(r.arrive,C.date,wd))+'</td><td>'+K.em+' <b>'+esc(r.s.name||"A stop")+'</b>'+(r.s.note?'<div class="nt">'+esc(r.s.note)+'</div>':'')+'</td>'
        +'<td class="st">'+(r.kind==="sleep"?'leave '+esc(at(r.leave,C.date,true)):esc(dur(r.stay))+', leave '+esc(at(r.leave,C.date,wd)))+'</td></tr>';});
    if(!d.to)b+='<tr class="dr"><td></td><td colspan="2">'+esc(dur(C.last.drive))+' of driving'+(C.last.long?' — a long stretch':'')+'</td></tr><tr><td class="tm">'+esc(at(d.end,C.date,true))+'</td><td colspan="2"><b>Get there</b> '+esc(E.to)+'</td></tr>';
  });
  b+='</table><div class="tot">Driving '+esc(dur(C.totals.drive))+' · stopped '+esc(dur(C.totals.stop))+' · '+(C.days.length>1?'on the road ':'door to door ')+esc(dur(C.totals.door))+'</div>';
  C.notes.forEach(n=>{if(n.k!=="stretch")b+='<div class="nt">'+esc(noteText(n,C,S))+'</div>';});
  return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc(legName(key))+'</title><style>'
    +'body{font-family:\'Times New Roman\',serif;margin:.6in;color:#111}h1{font-size:20px;margin:0 0 4px}.sub{color:#444;margin-bottom:14px}'
    +'table{width:100%;border-collapse:collapse;font-size:14px}td{padding:5px 6px;border-bottom:1px solid #ddd;vertical-align:top}'
    +'.tm{white-space:nowrap;font-weight:bold;width:1%}.st{white-space:nowrap;color:#333;width:1%}.dr td{color:#666;font-size:12px;border:none;padding:2px 6px}'
    +'.day td{font-weight:bold;background:#eee;padding-top:8px}.nt{color:#555;font-size:12px;margin-top:3px}.tot{margin-top:12px;font-weight:bold}'
    +'@page{size:letter;margin:.5in}</style></head><body>'+b+'</body></html>';
}

// ── taps ──
function tpdTab(k){if(!TPD_LEGS.some(x=>x[0]===k))return;dLeg=k;dEdit=null;dPaste=null;dNote="";draw();}
function tpdLegSet(f,v){
  if(!dTid)return;const p=base(dLeg)+"/"+f;let val;
  if(f==="date")val=isIso(v)?v:null;
  else if(f==="leave"){if(hm(v)==null)return draw();val=hhmm(hm(v));}
  else if(f==="from"||f==="to")val=txt(v);
  else if(f==="miles"||f==="mpg"||f==="gas"){const n=num(v);val=n==null?null:Math.round(n*100)/100;}
  else return;
  put({[p]:val});dNote="";draw();
}
function tpdLastSet(part,v){
  if(!dTid)return;const cur=nMin(raw(dLeg).last,TPD_LEG_MAX);let H=Math.floor(cur/60),M=cur%60;const n=Math.max(0,Math.floor(+v||0));
  if(part==="h")H=n;else M=n;
  put({[base(dLeg)+"/last"]:Math.min(H*60+M,TPD_LEG_MAX)});draw();
}
function blankForm(){return {name:"",kind:"bathroom",dh:"",dm:"",mins:kindInfo("bathroom").mins,wake:TPD_WAKE,q:"",note:""};}
function tpdNew(){dEdit={id:"new",f:blankForm(),touched:false,err:"",del:false};dPaste=null;dNote="";draw();}
function tpdEdit(id){
  const s=raw(dLeg).stops&&raw(dLeg).stops[id];if(!s)return;const L=nMin(s.leg,TPD_LEG_MAX),k=kindOf(s.kind)||"bathroom";
  dEdit={id,f:{name:str(s.name),kind:k,dh:String(Math.floor(L/60)),dm:String(L%60),mins:String(stayOf(s)),wake:hm(s.leave)!=null?hhmm(hm(s.leave)):TPD_WAKE,q:str(s.q),note:str(s.note)},touched:true,err:"",del:false};
  dPaste=null;dNote="";draw();
}
function tpdSet(f,v){if(!dEdit||!(f in dEdit.f))return;dEdit.f[f]=String(v==null?"":v);if(f==="mins")dEdit.touched=true;}
function tpdKind(k){if(!dEdit||!kindOf(k))return;dEdit.f.kind=k;if(!dEdit.touched)dEdit.f.mins=String(kindInfo(k).mins);draw();}
function tpdCancel(){dEdit=null;draw();}
function tpdSave(){
  if(!dEdit||!dTid)return;const f=dEdit.f,name=txt(f.name),kind=kindOf(f.kind);
  const H=f.dh===""?0:Math.floor(+f.dh),M=f.dm===""?0:Math.floor(+f.dm),leg=H*60+M;
  let err="";
  if(!name)err="Give the stop a name.";
  else if(!kind)err="Pick what kind of stop it is.";
  else if(!(H>=0&&M>=0)||isNaN(leg)||leg>TPD_LEG_MAX)err="The drive time should be hours and minutes, like 2 h 15 min.";
  const r={name,kind,leg:err?0:leg};
  if(!err&&kind==="sleep"){const w=hm(f.wake);if(w==null)err="Pick when you leave the next morning.";else r.leave=hhmm(w);}
  else if(!err){const m=f.mins===""?kindInfo(kind).mins:Math.floor(+f.mins);if(!(m>=0)||m>TPD_STAY_MAX)err="How long you stay should be minutes, up to 600.";else r.mins=m;}
  if(err){dEdit.err=err;return draw();}
  const q=txt(f.q),note=txt(f.note);if(q)r.q=q;if(note)r.note=note;
  const up={};let id=dEdit.id;
  if(id==="new"){id=rid();const ids=orderOf(raw(dLeg));ids.push(id);up[base(dLeg)+"/order"]=ids;}
  up[base(dLeg)+"/stops/"+id]=r;
  put(up);dEdit=null;draw();
}
function tpdDel(){if(!dEdit||dEdit.id==="new")return;dEdit.del=true;draw();}
function tpdDelNo(){if(dEdit)dEdit.del=false;draw();}
function tpdDelYes(){
  if(!dEdit||!dEdit.del||!dTid)return;const id=dEdit.id,rec=raw(dLeg),S=rec.stops||{},s=S[id];if(!s){dEdit=null;return draw();}
  const ids=orderOf(rec),i=ids.indexOf(id),nx=ids[i+1],add=nMin(s.leg,TPD_LEG_MAX),up={};
  up[base(dLeg)+"/stops/"+id]=null;
  if(nx)up[base(dLeg)+"/stops/"+nx+"/leg"]=Math.min(nMin(S[nx].leg,TPD_LEG_MAX)+add,TPD_LEG_MAX);
  else up[base(dLeg)+"/last"]=Math.min(nMin(rec.last,TPD_LEG_MAX)+add,TPD_LEG_MAX);
  up[base(dLeg)+"/order"]=ids.filter(x=>x!==id);
  put(up);dEdit=null;dNote="Stop deleted. Its drive time was added to the next stretch.";draw();
}
function tpdMove(id,dir){
  if(!dTid)return;const ids=orderOf(raw(dLeg)),i=ids.indexOf(id),j=i+(dir<0?-1:1);if(i<0||j<0||j>=ids.length)return;
  const t=ids[i];ids[i]=ids[j];ids[j]=t;
  put({[base(dLeg)+"/order"]:ids});dEdit=null;dNote="Moved. Check the drive times around it — each one is from the stop before.";draw();
}
function tpdPasteOpen(){dPaste={txt:"",prev:null};dEdit=null;dNote="";draw();}
function tpdPasteTxt(v){if(dPaste)dPaste.txt=String(v==null?"":v);}
function tpdPasteRead(){if(!dPaste)return;dPaste.prev=parsePaste(dPaste.txt);draw();}
function tpdPasteBack(){if(dPaste)dPaste.prev=null;draw();}
function tpdPasteClose(){dPaste=null;draw();}
function tpdPasteAdd(){
  if(!dPaste||!dPaste.prev||!dTid)return;const P=dPaste.prev;if(!P.good.length&&P.last==null)return;
  put(pasteUp(dLeg,P));dPaste=null;dNote=P.good.length?(P.good.length===1?"1 stop added.":P.good.length+" stops added."):"Drive to the end set.";
  toast(dNote);draw();
}
function tpdPrint(){
  const html=printHtml(dLeg);
  try{const w=window.open("","_blank");if(!w){dNote="The print page was blocked — allow pop-ups and try again.";return draw();}
    w.document.write(html);w.document.close();w.onload=()=>w.print();}catch(e){}
}

const TPD_CSS='<style>'
+'.tpd-wrap{padding:8px 12px 40px;max-width:760px;margin:0 auto;font-family:\'DM Sans\',sans-serif;color:#0f172a}'
+'.tpd-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}'
+'.tpd-tab{padding:8px 14px;border-radius:14px;border:1.5px solid #cbd5e1;background:#fff;font-weight:800;font-size:13.5px;cursor:pointer;font-family:inherit;color:#475569;text-align:left}'
+'.tpd-tab.on{background:#2B7A78;color:#fff;border-color:#2B7A78}.tpd-tabt{display:block;font-size:11px;font-weight:700;opacity:.85}'
+'.tpd-card{background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(43,122,120,.13);padding:10px 12px;margin-bottom:10px}'
+'.tpd-h4{font-family:\'Fraunces\',serif;font-weight:700;font-size:15px;margin:0 0 6px}'
+'.tpd-sub{font-size:12.5px;color:#64748b;margin:4px 0 8px;line-height:1.5}'
+'.tpd-line{display:flex;align-items:center;gap:6px 8px;flex-wrap:wrap;margin-top:7px;font-size:13px}.tpd-line label{font-weight:800;font-size:12.5px}.tpd-line.end{justify-content:flex-end}'
+'.tpd-in{box-sizing:border-box;width:100%;padding:8px 10px;border:1.5px solid #cbd5e1;border-radius:9px;font-size:14px;font-family:inherit;background:#fff;margin-top:6px}'
+'.tpd-line .tpd-in{margin-top:0}.tpd-in.sm{width:auto}.tpd-in.grow{flex:1;min-width:160px;width:auto}.tpd-in.hm{width:62px}.tpd-in.num{width:84px}.tpd-in.ta{min-height:96px;resize:vertical}'
+'.tpd-gas{font-weight:800;color:#2B7A78;margin-left:4px}'
+'.tpd-day{font-family:\'Fraunces\',serif;font-weight:700;font-size:15.5px;margin:12px 0 4px;padding-top:8px;border-top:2px solid #e2e8f0}.tpd-day:first-child{margin-top:0;padding-top:0;border:none}'
+'.tpd-pt{font-size:13.5px;padding:6px 2px}.tpd-pt.end{font-weight:700}'
+'.tpd-seg{display:flex;gap:10px;align-items:stretch;padding:2px 0 2px 12px;font-size:12.5px;color:#475569}'
+'.tpd-road{width:3px;border-radius:2px;background:#cbd5e1;flex:0 0 auto}.tpd-seg.long .tpd-road{background:#f59e0b}.tpd-segt{padding:6px 0}'
+'.tpd-dim{color:#94a3b8}'
+'.tpd-gentle{font-size:12.5px;color:#92400e;background:#fffbeb;border:1.5px solid #fde68a;border-radius:9px;padding:5px 9px;margin:4px 0}'
+'.tpd-stop{display:flex;gap:9px;align-items:flex-start;padding:8px;border-radius:10px;background:#f8fafc;margin:2px 0}.tpd-stop.sleep{background:#eef2ff}'
+'.tpd-em{font-size:20px;line-height:1.2}.tpd-t{flex:1;min-width:0}.tpd-name{font-weight:800;font-size:14px}.tpd-when{font-size:12.5px;color:#334155;margin-top:2px}'
+'.tpd-snote{font-size:12px;color:#64748b;margin-top:2px}'
+'.tpd-map{display:inline-block;margin-top:5px;font-size:12.5px;font-weight:800;color:#2B7A78;text-decoration:none}.tpd-map.day{margin:8px 0 2px}'
+'.tpd-tools{display:flex;gap:4px;flex:0 0 auto}'
+'.tpd-tool{border:1.5px solid #cbd5e1;background:#fff;border-radius:9px;min-width:32px;height:32px;font-size:13px;font-weight:800;cursor:pointer;font-family:inherit}.tpd-tool:disabled{opacity:.35;cursor:default}'
+'.tpd-edit{background:#fff;border:1.5px solid #99d5d0;border-radius:10px;padding:10px;margin:4px 0 8px}'
+'.tpd-kinds{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}'
+'.tpd-kind{padding:6px 11px;border-radius:99px;border:1.5px solid #cbd5e1;background:#fff;font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit}.tpd-kind.on{background:#2B7A78;border-color:#2B7A78;color:#fff}'
+'.tpd-hint{font-size:11.5px;color:#64748b}.tpd-ask{font-weight:700;font-size:12.5px;flex:1;min-width:180px}'
+'.tpd-btn{padding:8px 14px;border-radius:9px;border:1.5px solid #cbd5e1;background:#fff;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit}'
+'.tpd-btn.go{background:#2B7A78;border-color:#2B7A78;color:#fff}.tpd-btn.del{color:#b91c1c;border-color:#fecaca}.tpd-btn.wide{width:100%;margin-bottom:10px}'
+'.tpd-err{color:#b91c1c;font-weight:700;font-size:12.5px;margin-top:6px}'
+'.tpd-add{width:100%;padding:11px;border-radius:12px;border:2px dashed #99d5d0;background:#fff;font-weight:800;color:#2B7A78;cursor:pointer;font-family:inherit;font-size:14px;margin-bottom:10px}'
+'.tpd-prev{font-size:13px;padding:6px 8px;border-top:1px solid #f1f5f9}.tpd-prev.bad{color:#92400e;background:#fffbeb}'
+'.tpd-tot{font-size:13px;line-height:1.6}.tpd-all{margin-top:4px;font-weight:700}'
+'.tpd-note{font-size:13px;margin:0 0 10px;padding:9px 12px;border-radius:10px;background:#f0fdfa;border:1.5px solid #99d5d0}'
+'</style>';

Object.assign(window,{renderTripDrive,tripDriveLeave,tpdTab,tpdLegSet,tpdLastSet,tpdNew,tpdEdit,tpdSet,tpdKind,tpdCancel,tpdSave,tpdDel,tpdDelNo,tpdDelYes,
  tpdMove,tpdPasteOpen,tpdPasteTxt,tpdPasteRead,tpdPasteBack,tpdPasteClose,tpdPasteAdd,tpdPrint});
window._tpdTest={data:()=>DR,setData:d=>{DR=clone(d)||{};dLoaded=true;},put,clock,orderOf,eff,noteText,stopLink,dayLinks,gasCost,gasBoth,parsePaste,pasteUp,
  durParse,timeParse,kindWord,at,dur,hm,printHtml,OK:TPD_OK,KINDS:TPD_KINDS,LEGS:TPD_LEGS,
  state:()=>({tid:dTid,leg:dLeg,edit:dEdit,paste:dPaste,listening:!!dRef,loaded:dLoaded,note:dNote}),
  reset:()=>{leave();DR={};dTid=null;dLoaded=false;dEl=null;dCtx=null;dLeg="there";dEdit=null;dPaste=null;dNote="";},
  draw};
})();

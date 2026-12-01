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
// TRIPDRIVE_END
//
// TRIPDRIVE_B_START — slice 10, Drive B (her ask 11/30: "the ride down is a lot of hours … I would like to be able to plan activities
// and things for them to do"; design §2.3, §3.6). Grown-ups (role mom / dad), on each leg under the stops and the clock:
//   🚗 THE CAR PLAN — one stretch of driving between each pair of stops (start → first stop … last stop → the end), its times taken
//     from the clock above, so moving a stop or the leave time moves the plan with it. A stretch holds a block; a block holds parts
//     laid end to end; the LAST part always runs to the end of the stretch (its own `mins` is not used), so a part never has to be
//     re-typed when the clock moves. In a part each kid in ctx.people — or "all" — gets one thing: 🎧 listen · 🎲 game · 📺 screen ·
//     🤫 quiet · 🎁 bag · 🍎 snack · 📓 pages, plus a few words. A kid's own thing wins over the one for everyone.
//     trips/drive/<tid>/<leg>/blocks/<bid> = {after:<stop id | "start">, parts:{<pid>:{mins, n:<order>, do:{<kid id | "all">:{k, t}}}}}
//     (`n` orders the parts — added beyond the brief so a split can put the new part right after the old one.)
//     A 🎁 part stores {k:"bag"} only — never words — because a kid's device reads this node; what's in a bag lives in tripSecret.
//     A STOP DELETED: its drive time joins the stretch before it (Drive A), so its blocks are re-pointed to the stop before it (or
//     "start") in the same update and their parts follow that stretch's own. A block whose stop is gone some other way (an older
//     phone) is kept and shown in the leg's LAST stretch with a note, so nothing she planned ever disappears.
//   Gentle pacing hints, worked out each time, never stored, never blocking (design §2.3): a part longer than a kid can hold one thing
//     (little 15 · early 25 · middle 30 · upper 45 min) · more than 45 min of screen in a row · nothing quiet or restful for a little
//     one after lunch (from the 🍔 stop between 11 and 2, else from 12:30, for 2½ h) · nothing planned in a day's last two hours.
//   💡 The idea bank: a short built-in list by band (games with nothing to bring, listening, quiet things, and a "queasy tummy — eyes
//     out the front" set). No brands, no places, nothing to buy. She can always type her own words instead.
//   💡 Kids' car ideas: trips/car/<tid>/<id> = {t, by, want:{who:true}, star:{who:true}, ts, used?} — she sees who wants what and drops
//     one into a part (that marks it `used`, so its kid can no longer take it off).
//   🎁 Surprise bags — tripSecret/<tid>/bags/<id> = {name, when:<block id | words>, for:<kid id | "all">, dad?:true,
//     items:{<id>:{t, have?, gr?}}}. Mom's only, unless she ticks "Dad can see" on that bag. Never read on a kid's device.
//   🍎 Snack boxes — trips/drive/<tid>/snacks/<kid id | "car">/<id> = {t, have?, gr?}.
//   Bag items and snacks have "🛒 To the list" exactly as trippack.js: grFindDup / grHaveIt ask first, then grCreate(p, {k:"trip",
//     lbl}, null) with p.ref = {tpb:"<tid>/<bag>/<item>"} or {tps:"<tid>/<who>/<id>"}; hidden when grCreate isn't in the app.
//   📍 We are here — trips/here/<tid> = {leg, stop:<stop id | "start" | "end">, at:<ms>}: one tap per stop, grown-ups only.
//   🖨 Road-trip pages — window.tripPagesPrint(ctx, legRecord) from notebooks.js (legRecord = this leg's record + which:"there"|"home");
//     shown when that or haLoadNotebooksLib() is there; a tap loads notebooks.js first when it must (hub's wiring 11/30).
//   The printed leg page gains the car plan as a plain timetable (a 🎁 shows as "a surprise" there too).
// Grown-ups' put() sends only: trips/drive/<tid>/there|home/…, trips/drive/<tid>/snacks/…, trips/car/<tid>/…, trips/here/<tid>,
//   tripSecret/<tid>/bags/… — ONE multi-path update, only when db && !_dryRun().
//
// THE KIDS' SIDE — renderTripDrive(el, ctx) with ctx.role "kid" (tripkid.js hands it the 🚗 slot). It reads ONLY trips/drive/<tid>,
//   trips/here/<tid> and trips/car/<tid> (three listeners while drawn; tripDriveKidLeave() or a gone element drops them) — never
//   tripSecret. It draws: 🚗 The road (start, each stop, the end, and the car where a grown-up last tapped "We're here"), "2 more
//   stops", the next stop, and what THIS kid does now / next from the car plan (their own thing or everyone's — never a sibling's;
//   a 🎁 shows only "🎁 a surprise"). No clock times: "after the next stop", never "at 2:15".
//   Then "Things I want to do in the car" (the Seasons kids' page manners): add an idea in words, ✋ me too, three ⭐, and take off
//   their OWN idea while nobody else has marked it and Mom hasn't used it. The kid's door refuses everything else.
// TRIPDRIVE_B_END
// TRIPDRIVE_GAS_START — ⛽ gas into the money plan (her yes 2026-12-01, "Yes, build them"). Where the page shows the gas for the
//   trip — "about $N there and back", or "about $N one way" when only one leg has numbers — Mom and Dad get
//   "→ Put $N in the money plan". A tap hands the whole dollars to tripmoney.js: window.tripMoneyGas(tid, amount, cb(true|false)),
//   loading tripmoney.js first if it isn't there (the github.io cache-buster rule, as tripkid.js loads its parts). tripmoney.js does
//   the write itself, under trips/money only; THIS file writes nothing for it (trips/money is not on its door).
//   ✓ "Gas plan is $N" after it took; "Couldn't do that just now — try again" when it didn't or the file wouldn't load; "Coming soon"
//   when the file loads without tripMoneyGas. New gas numbers after it was sent → the button again, with the new amount.
//   A kid never sees it (the kids' road is drawn by its own code, which has no gas line).
// TRIPDRIVE_GAS_END
(function(){
"use strict";
const TPD_LEGS=[["there","🚗","The way there"],["home","🏠","The way home"]];
const TPD_KINDS=[["bathroom","🚻","Bathroom",15],["food","🍔","Food",45],["play","🛝","Play",30],["gas","⛽","Gas",15],["sleep","🛏","Sleep",0]];
const TPD_LONG=150, TPD_DAY=600, TPD_LATE=21*60, TPD_WAYPTS=3;   // 2½ h of driving · 10 h door to door · 9 PM
const TPD_LEAVE="07:00", TPD_WAKE="08:00", TPD_STAY_MAX=600, TPD_LEG_MAX=24*60, TPD_TEXT_MAX=200;
const TPD_OK=/^trips\/drive\/[A-Za-z0-9_-]{1,64}\/(there|home)(\/[A-Za-z0-9_-]{1,64})*$/;   // a leg (Drive A + its car plan)
const TPD_OK_B=[/^trips\/drive\/[A-Za-z0-9_-]{1,64}\/snacks(\/[A-Za-z0-9_-]{1,64}){1,3}$/,   // 🍎 snack boxes
  /^trips\/car\/[A-Za-z0-9_-]{1,64}(\/[A-Za-z0-9_-]{1,64}){1,3}$/,                          // 💡 kids' car ideas
  /^trips\/here\/[A-Za-z0-9_-]{1,64}$/,                                                      // 📍 we are here
  /^tripSecret\/[A-Za-z0-9_-]{1,64}\/bags(\/[A-Za-z0-9_-]{1,64}){1,4}$/];                   // 🎁 surprise bags
function okPath(p){return TPD_OK.test(p)||TPD_OK_B.some(r=>r.test(p));}   // the only paths a grown-up's put() will send
const TPD_ID=/^[A-Za-z0-9_-]{1,64}$/;
const GM="https://www.google.com/maps/dir/?api=1";
const DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
// words the paste box understands for each kind
const TPD_WORDS={bathroom:["bathroom","bathrooms","restroom","restrooms","rest","potty","toilet","bath","🚻"],food:["food","eat","lunch","dinner","breakfast","meal","snack","🍔"],
  play:["play","park","playground","stretch","run","🛝"],gas:["gas","fuel","fill","⛽"],sleep:["sleep","hotel","motel","night","overnight","🛏","🛏️"],end:["end","arrive","finish","there","🏁"]};

let DR={}, dTid=null, dRef=null, dFn=null, dLoaded=false, dEl=null, dCtx=null, dLeg="there", dEdit=null, dPaste=null, dNote="", dSeq=0;
let DC={}, DH=null, DB={}, dX=[];   // Drive B (grown-ups): kids' car ideas · we are here · surprise bags · their listeners
let dPart=null, dAsk=null, dShopAsk=null, dBagDel=null;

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
  if(P.some(p=>!okPath(p))){try{console.warn("tripdrive: refused a write outside the drive's own paths",P);}catch(e){}return false;}
  P.forEach(p=>{const a=p.split("/"),v=up[p];   // this page sees it now; the listener confirms
    if(a[0]==="tripSecret"){if(a[1]===dTid)setIn(DB,a.slice(3),v);return;}
    if(a[2]!==dTid)return;
    if(a[1]==="drive")setIn(DR,a.slice(3),v);else if(a[1]==="car")setIn(DC,a.slice(3),v);else if(a[1]==="here")DH=clone(v);});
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
function rawOf(D,key){const r=D&&D[key];return r&&typeof r==="object"?r:{};}
function raw(key){return rawOf(DR,key);}
function base(key){return "trips/drive/"+dTid+"/"+key;}
function defDate(key,c){const d=((c||dCtx)&&(c||dCtx).days)||{};if(key==="there")return isIso(d.start)?d.start:"";return isIso(d.home)?d.home:(isIso(d.end)?d.end:"");}
function eff(key){return effOf(DR,dCtx,key);}
function effOf(D,c,key){   // the record with every blank filled by its starting guess (D = trips/drive/<tid>, c = the ctx)
  const r=rawOf(D,key),t=(c&&c.trip)||{},there=key==="there";
  return Object.assign({},r,{date:isIso(r.date)?r.date:defDate(key,c),leave:hm(r.leave)!=null?r.leave:TPD_LEAVE,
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
function leave(){
  if(dRef&&dFn){try{dRef.off("value",dFn);}catch(e){}}dRef=null;dFn=null;
  dX.forEach(x=>{try{x.r.off("value",x.f);}catch(e){}});dX=[];
}
function val(s){return (s&&typeof s.val==="function"?s.val():null);}
function calm(){return !dEdit&&!dPaste&&!dPart&&!busy();}   // a listener redraws only when she isn't in the middle of typing
function listen(){
  if(dRef)return;
  if(!hasDb()){dLoaded=true;return;}
  const tid=dTid;
  dFn=s=>{if(tid!==dTid)return;if(!alive()){leave();return;}DR=val(s)||{};dLoaded=true;if(calm())draw();};
  dRef=db.ref("trips/drive/"+tid);dRef.on("value",dFn);
  // Drive B: the kids' car ideas, we-are-here, and (grown-ups only — this page never draws for a kid) the surprise bags
  [["trips/car/"+tid,v=>{DC=v||{};}],["trips/here/"+tid,v=>{DH=v&&typeof v==="object"?v:null;}],["tripSecret/"+tid+"/bags",v=>{DB=v||{};}]].forEach(L=>{
    const r=db.ref(L[0]),f=s=>{if(tid!==dTid)return;if(!alive()){leave();return;}L[1](val(s));if(dLoaded&&calm())draw();};
    r.on("value",f);dX.push({r,f,p:L[0]});
  });
}

// ── the page ──
function renderTripDrive(el,ctx){
  const c=ctx||{};
  if(c.role==="kid"){if(el&&el===dEl){leave();dEl=null;}renderKid(el,c);return;}   // the kids' road (Drive B) — its own state, below; a grown-up's page elsewhere is left alone
  if(c.role!=="mom"&&c.role!=="dad"){leave();if(el)el.innerHTML="";dEl=null;dCtx=c;return;}
  if(kEl&&kEl===el)kidLeave();
  const tid=TPD_ID.test(String(c.tid||""))?c.tid:null;
  if(tid!==dTid){leave();DR={};DC={};DH=null;DB={};dLoaded=false;dEdit=null;dPaste=null;dNote="";dLeg="there";dPart=null;dAsk=null;dShopAsk=null;dBagDel=null;dGas=null;dGasTried=false;dTid=tid;}
  dEl=el;dCtx=c;
  if(!dTid){if(el)el.innerHTML=TPD_CSS+'<div class="tpd-wrap"><div class="tpd-sub">Pick a trip first.</div></div>';return;}
  listen();draw();
}
function tripDriveLeave(){leave();dEl=null;dEdit=null;dPaste=null;dPart=null;dAsk=null;dShopAsk=null;dBagDel=null;}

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
  const g=gasCost(E);
  h+='<div class="tpd-card tpd-set"><div class="tpd-line"><label>Day</label><input class="tpd-in sm" type="date" value="'+esc(E.date)+'" onchange="tpdLegSet(\'date\',this.value)">'
    +'<label>We leave at</label><input class="tpd-in sm" type="time" value="'+esc(hhmm(C.start))+'" onchange="tpdLegSet(\'leave\',this.value)"></div>'
    +'<div class="tpd-line"><label>From</label><input class="tpd-in grow" maxlength="200" placeholder="Where we start (for the map)" value="'+esc(E.from)+'" onchange="tpdLegSet(\'from\',this.value)"></div>'
    +'<div class="tpd-line"><label>To</label><input class="tpd-in grow" maxlength="200" placeholder="Where we’re going (for the map)" value="'+esc(E.to)+'" onchange="tpdLegSet(\'to\',this.value)"></div>'
    +'<div class="tpd-line"><label>⛽ Gas</label><input class="tpd-in num" type="number" min="0" inputmode="decimal" placeholder="miles" value="'+esc(num(E.miles)||"")+'" aria-label="Miles" onchange="tpdLegSet(\'miles\',this.value)"> miles ÷ '
    +'<input class="tpd-in num" type="number" min="0" inputmode="decimal" placeholder="mpg" value="'+esc(num(E.mpg)||"")+'" aria-label="Miles per gallon" onchange="tpdLegSet(\'mpg\',this.value)"> mpg × $'
    +'<input class="tpd-in num" type="number" min="0" step="0.01" inputmode="decimal" placeholder="a gallon" value="'+esc(num(E.gas)||"")+'" aria-label="Price a gallon" onchange="tpdLegSet(\'gas\',this.value)">'
    +(g!=null?'<span class="tpd-gas">about $'+g+' each way</span>':'')+'</div>'
    +gasHtml()+'</div>';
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
  h+=hereHtml(key,E,ids)+carHtml(key,E,C)+carIdeasHtml()+bagsHtml(key,E,C)+snacksHtml();   // Drive B
  h+='<button class="tpd-btn wide" onclick="tpdPrint()">🖨 Print '+esc(legName(key).toLowerCase())+'</button>';
  if(pagesOn())h+='<button class="tpd-btn wide" onclick="tpdPages()">🖨 Road-trip pages</button>';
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
  b+='</table>'+printCar(E,C)+'<div class="tot">Driving '+esc(dur(C.totals.drive))+' · stopped '+esc(dur(C.totals.stop))+' · '+(C.days.length>1?'on the road ':'door to door ')+esc(dur(C.totals.door))+'</div>';
  C.notes.forEach(n=>{if(n.k!=="stretch")b+='<div class="nt">'+esc(noteText(n,C,S))+'</div>';});
  return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc(legName(key))+'</title><style>'
    +'body{font-family:\'Times New Roman\',serif;margin:.6in;color:#111}h1{font-size:20px;margin:0 0 4px}.sub{color:#444;margin-bottom:14px}'
    +'table{width:100%;border-collapse:collapse;font-size:14px}td{padding:5px 6px;border-bottom:1px solid #ddd;vertical-align:top}'
    +'.tm{white-space:nowrap;font-weight:bold;width:1%}.st{white-space:nowrap;color:#333;width:1%}.dr td{color:#666;font-size:12px;border:none;padding:2px 6px}'
    +'.day td{font-weight:bold;background:#eee;padding-top:8px}.nt{color:#555;font-size:12px;margin-top:3px}.tot{margin-top:12px;font-weight:bold}'
    +'h2{font-size:16px;margin:16px 0 6px}.car td{font-size:13px}.car .who{white-space:nowrap;font-weight:bold;width:1%}'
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
  // Drive B: the car plan for the stretch after this stop joins the stretch it now belongs to — the one after the stop before it
  const B=blocksOf(rec),to=i>0?ids.slice(0,i).pop():"start";
  Object.keys(B).forEach(bid=>{if(TPD_ID.test(bid)&&B[bid]&&B[bid].after===id)up[base(dLeg)+"/blocks/"+bid+"/after"]=to;});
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

// ══ DRIVE B (slice 10): the car plan, hints, idea bank, kids' car ideas, surprise bags, snack boxes, we are here, the kids' road ══
const TPD_DO=[["listen","🎧","Listen"],["game","🎲","Game"],["screen","📺","Screen"],["quiet","🤫","Quiet"],["bag","🎁","Bag"],["snack","🍎","Snack"],["pages","📓","Pages"]];
const TPD_BAND={little:15,early:25,middle:30,upper:45};   // how long one thing holds a kid (design §2.3: about 2–3 min a year of age)
const TPD_BAND_NAME={little:"little ones",early:"early grades",middle:"middle grades",upper:"older kids"};
const TPD_SCREEN=45, TPD_LAST2=120, TPD_LUNCH_FROM=11*60, TPD_LUNCH_TO=14*60, TPD_LUNCH=12*60+30, TPD_REST=150;
const TPD_RESTW=/\b(rest|nap|naps|sleep|quiet)\b/i;
const TPD_STARS=3, TPD_IDEA_T=60, TPD_KID_MAX=20, TPD_ITEM_MAX=40;
// 💡 THE IDEA BANK — short and good; nothing to buy, no brands, no places. s = the set it shows under, k = the kind it drops in as.
const TPD_SETS=[["game","🎲","Games — nothing to bring"],["listen","🎧","Listening"],["quiet","🤫","Quiet things"],["front","👀","A queasy tummy — eyes out the front"]];
const TPD_IDEAS=[
  {s:"game",k:"game",t:"I spy a color",b:["little","early"]},
  {s:"game",k:"game",t:"Count the trucks (or cows, or red cars)",b:["little","early"]},
  {s:"game",k:"game",t:"Animal sounds — one makes it, everyone guesses",b:["little","early"]},
  {s:"game",k:"game",t:"Rhyme time — say a word, everyone rhymes it",b:["early","middle"]},
  {s:"game",k:"game",t:"Story chain — each person adds one sentence",b:["early","middle","upper"]},
  {s:"game",k:"game",t:"Would you rather…",b:["early","middle","upper"]},
  {s:"game",k:"game",t:"Twenty questions",b:["middle","upper"]},
  {s:"game",k:"game",t:"Alphabet hunt — find A to Z on signs",b:["middle","upper"]},
  {s:"game",k:"game",t:"License plates — how many different ones?",b:["middle","upper"]},
  {s:"game",k:"game",t:"Categories — a food for every letter",b:["middle","upper"]},
  {s:"game",k:"game",t:"Hum a song, everyone guesses it",b:["middle","upper"]},
  {s:"listen",k:"listen",t:"Sing-along songs",b:["little","early","middle"]},
  {s:"listen",k:"listen",t:"A grown-up tells a story",b:["little","early"]},
  {s:"listen",k:"listen",t:"An audiobook borrowed free from the library",b:["early","middle","upper"]},
  {s:"listen",k:"listen",t:"A kids' science or story podcast",b:["early","middle","upper"]},
  {s:"listen",k:"listen",t:"Music turns — each person picks a song",b:["middle","upper"]},
  {s:"quiet",k:"quiet",t:"Rest time — pillow, blanket, eyes closed",b:["little","early"]},
  {s:"quiet",k:"quiet",t:"Look at books from home",b:["little","early","middle"]},
  {s:"quiet",k:"quiet",t:"Draw what you see out the window",b:["early","middle","upper"]},
  {s:"quiet",k:"quiet",t:"Write in a trip notebook",b:["middle","upper"]},
  {s:"quiet",k:"quiet",t:"Quiet music and a rest",b:["middle","upper"]},
  {s:"front",k:"game",t:"Look out the front — spot the next bridge",b:["little","early","middle","upper"]},
  {s:"front",k:"quiet",t:"Slow breaths and cloud shapes out the front",b:["little","early","middle","upper"]},
  {s:"front",k:"game",t:"Find the next sign with a number on it",b:["early","middle","upper"]},
  {s:"front",k:"listen",t:"Listen only — a story, eyes on the road ahead",b:["early","middle","upper"]},
  {s:"front",k:"game",t:"Count the mile markers to ten",b:["middle","upper"]}
];
function doKind(k){return TPD_DO.some(x=>x[0]===k)?k:"";}
function doInfo(k){const K=TPD_DO.find(x=>x[0]===k);return K?{k:K[0],em:K[1],name:K[2]}:{k:"",em:"•",name:""};}
function bid36(p){dSeq=(dSeq+1)%1296;return p+Date.now().toString(36)+("0"+dSeq.toString(36)).slice(-2)+Math.random().toString(36).slice(2,5);}
function okWho(w){return typeof w==="string"&&TPD_ID.test(w);}
function isKidP(p){return !!p&&p.kind==="kid"&&okWho(p.id)&&p.id!=="mom"&&p.id!=="dad"&&p.id!=="family"&&p.id!=="all"&&p.id!=="car";}
function kidsOf(people){return (Array.isArray(people)?people:[]).filter(isKidP);}
function people(){return (dCtx&&dCtx.people)||[];}
function bandOf(p){return p&&TPD_BAND[p.band]?p.band:"middle";}
function nameOf(c,id){if(id==="all")return "Everyone";if(id==="car")return "The car";const p=((c&&c.people)||[]).find(x=>x&&x.id===id);return p?String(p.name||id):String(id||"");}
function objs(o){return o&&typeof o==="object"?Object.keys(o).filter(k=>TPD_ID.test(k)&&o[k]&&typeof o[k]==="object"):[];}
function marks(o){return o&&typeof o==="object"?Object.keys(o).filter(k=>o[k]===true):[];}
function nowMs(){return TPD_NOW!=null?TPD_NOW:Date.now();}
let TPD_NOW=null;   // tests set the time

// ── the car plan (pure) ──
function blocksOf(rec){const B=rec&&rec.blocks;return B&&typeof B==="object"?B:{};}
function partsOf(B,bid){
  const P=(B[bid]&&B[bid].parts&&typeof B[bid].parts==="object")?B[bid].parts:{};
  return objs(P).map(pid=>({bid,pid,p:P[pid]})).sort((a,b)=>((+a.p.n||0)-(+b.p.n||0))||(a.pid<b.pid?-1:a.pid>b.pid?1:0));
}
function doOf(p,who){   // the thing this person has in a part: their own, else everyone's
  const D=(p&&p.do&&typeof p.do==="object")?p.do:{},mine=D[who],all=D.all;
  if(who!=="all"&&mine&&typeof mine==="object"&&doKind(mine.k))return mine;
  return all&&typeof all==="object"&&doKind(all.k)?all:null;
}
function hasDo(p){const D=(p&&p.do&&typeof p.do==="object")?p.do:{};return Object.keys(D).some(w=>D[w]&&typeof D[w]==="object"&&doKind(D[w].k));}
// rec = an eff() leg; C = its clock. → the stretches of driving, in order:
//   [{after:"start"|stop id, next:stop id|"end", day, from, to, mins, blocks:[bid], orphans:[bid], parts:[{bid,pid,p,start,len,last}], over}]
// A part's start/len are minutes on the leg's clock; the last part of a stretch runs to its end; `over` = the earlier parts are longer
// than the stretch. A block whose `after` is no stretch here (its stop is gone) is kept, in the LAST stretch, and listed in orphans.
function plan(rec,C){
  C=C||clock(rec);const B=blocksOf(rec),R=C.rows,G=[];
  G.push({after:"start",next:R.length?R[0].id:"end",day:1,from:C.start,to:R.length?R[0].arrive:C.arrive});
  R.forEach((r,i)=>G.push({after:r.id,next:i+1<R.length?R[i+1].id:"end",day:r.kind==="sleep"?r.day+1:r.day,from:r.leave,to:i+1<R.length?R[i+1].arrive:C.arrive}));
  const by={};G.forEach(g=>{g.mins=Math.max(0,g.to-g.from);g.blocks=[];g.orphans=[];g.parts=[];g.over=false;by[g.after]=g;});
  const lastG=G[G.length-1];
  objs(B).sort().forEach(bid=>{const g=by[str(B[bid].after)];if(g)g.blocks.push(bid);else{lastG.blocks.push(bid);lastG.orphans.push(bid);}});
  G.forEach(g=>{
    const P=[];g.blocks.forEach(bid=>partsOf(B,bid).forEach(x=>P.push(x)));
    let t=g.from;
    P.forEach((x,i)=>{x.last=i===P.length-1;x.start=t;
      if(x.last)x.len=Math.max(0,g.to-t);
      else{x.len=nMin(x.p.mins,TPD_LEG_MAX);if(t+x.len>g.to)g.over=true;}
      t+=x.len;});
    g.parts=P;
  });
  return G;
}
function overlap(s,len,a,b){return len>0&&s<b&&s+len>a;}
// 💬 the gentle pacing hints (never stored, never blocking): [{k:"long"|"screen"|"rest"|"save", after, pid?, who?, day?, text}]
function hintsOf(rec,C,ppl){
  C=C||clock(rec);const G=plan(rec,C),kids=kidsOf(ppl),H=[];
  const planned=G.some(g=>g.parts.some(x=>hasDo(x.p)));
  if(!planned)return H;
  // a part longer than a kid can hold one thing
  G.forEach(g=>g.parts.forEach(x=>kids.forEach(k=>{
    if(x.len>TPD_BAND[bandOf(k)]&&doOf(x.p,k.id))H.push({k:"long",after:g.after,pid:x.pid,who:k.id,text:"That’s long for "+(k.name||"one kid")+" — maybe split it."});})));
  // more than 45 minutes of screen in a row (a stop is a break)
  const W=kids.length?kids:[{id:"all",name:"everyone"}];
  G.forEach(g=>W.forEach(k=>{let run=0,first=null,said=false;
    g.parts.forEach(x=>{const d=doOf(x.p,k.id);
      if(d&&d.k==="screen"){if(!first)first=x;run+=x.len;if(run>TPD_SCREEN&&!said){said=true;H.push({k:"screen",after:g.after,pid:first.pid,who:k.id,text:"More than "+TPD_SCREEN+" minutes of screen in a row for "+(k.name||"everyone")+" — maybe a break in the middle."});}}
      else if(x.len>0){run=0;first=null;said=false;}});}));
  // nothing quiet or restful for a little one after lunch
  kids.filter(k=>bandOf(k)==="little").forEach(k=>C.days.forEach(d=>{
    const cal=Math.floor(d.start/1440)*1440;
    const food=C.rows.find(r=>r.day===d.n&&r.kind==="food"&&r.arrive>=cal+TPD_LUNCH_FROM&&r.arrive<=cal+TPD_LUNCH_TO);
    const a=food?food.leave:cal+TPD_LUNCH,b=a+TPD_REST;
    const gs=G.filter(g=>g.day===d.n&&overlap(g.from,g.mins,a,b));if(!gs.length)return;
    const ok=gs.some(g=>g.parts.some(x=>{const q=doOf(x.p,k.id);return overlap(x.start,x.len,a,b)&&!!q&&(q.k==="quiet"||TPD_RESTW.test(str(q.t)));}));
    if(!ok)H.push({k:"rest",after:gs[0].after,who:k.id,day:d.n,text:"Nothing quiet or restful for "+(k.name||"the little one")+" after lunch — little ones often rest then."});
  }));
  // save something good for each day's last two hours
  C.days.forEach(d=>{const a=d.end-TPD_LAST2,b=d.end;
    const gs=G.filter(g=>g.day===d.n&&overlap(g.from,g.mins,a,b));if(!gs.length)return;
    if(!gs.some(g=>g.parts.some(x=>overlap(x.start,x.len,a,b)&&hasDo(x.p))))
      H.push({k:"save",after:gs[gs.length-1].after,day:d.n,text:"Save something good for the last two hours"+(C.days.length>1?" of day "+d.n:"")+" — that’s when it’s hardest."});
  });
  return H;
}
// the bank for one person ("all" → every idea that suits at least one kid going; no kids → all of it)
function ideasFor(who,ppl){
  const kids=kidsOf(ppl);let bands;
  if(who!=="all"){const p=kids.find(x=>x.id===who);bands=[bandOf(p)];}
  else bands=kids.length?kids.map(bandOf):Object.keys(TPD_BAND);
  return TPD_IDEAS.map((x,i)=>Object.assign({i},x)).filter(x=>x.b.some(b=>bands.indexOf(b)>=0));
}

// ── grown-ups: drawing ──
function gapName(g,S,E,key){
  const nm=id=>id==="start"?"":((S[id]&&S[id].name)||"the stop");
  const to=g.next==="end"?"the end":nm(g.next);
  return (g.after==="start"?"Leave":"After "+nm(g.after))+" → "+to;
}
function bagsVisible(){const role=dCtx&&dCtx.role;return objs(DB).filter(id=>role==="mom"||DB[id].dad===true);}
function doChip(c,who,d,bid){
  const I=doInfo(d.k);let words=esc(str(d.t));
  if(d.k==="bag"){const names=bagsVisible().filter(id=>DB[id].when===bid&&bid).map(id=>str(DB[id].name)||"a bag");words=names.length?esc(names.join(", ")):"a surprise";}
  return '<span class="tpd-do"><b>'+esc(nameOf(c,who))+'</b> '+I.em+' '+(words||esc(I.name))+'</span>';
}
function partHtml(g,x,E,C,H,c){
  const wd=C.span>0,D=(x.p.do&&typeof x.p.do==="object")?x.p.do:{},whos=["all"].concat(kidsOf(c.people).map(k=>k.id)).filter(w=>D[w]&&typeof D[w]==="object"&&doKind(D[w].k));
  let h='<div class="tpd-part"><div class="tpd-pt2"><span class="tpd-ptime">'+esc(at(x.start,C.date,wd))+' · '+esc(x.len?dur(x.len):"no time left")+'</span>'
    +'<span class="tpd-tools"><button class="tpd-tool" aria-label="Change" onclick="tpdCar('+qa(g.after)+','+qa(x.bid)+','+qa(x.pid)+')">✏️</button>'
    +'<button class="tpd-tool" aria-label="Split" title="Split in two" onclick="tpdSplit('+qa(x.bid)+','+qa(x.pid)+')">✂</button>'
    +'<button class="tpd-tool" aria-label="Take off" onclick="tpdPartDel('+qa(x.bid)+','+qa(x.pid)+')">✕</button></span></div>';
  h+=whos.length?'<div class="tpd-dos">'+whos.map(w=>doChip(c,w,D[w],x.bid)).join("")+'</div>':'<div class="tpd-dim">Nothing yet — tap ✏️</div>';
  const long=H.filter(n=>n.pid===x.pid&&n.k==="long").map(n=>nameOf(c,n.who));   // one gentle line per part, naming everyone it's long for
  if(long.length)h+='<div class="tpd-gentle">That’s long for '+esc(long.length>1?long.slice(0,-1).join(", ")+" and "+long[long.length-1]:long[0])+' — maybe split it.</div>';
  H.filter(n=>n.pid===x.pid&&n.k!=="long").forEach(n=>{h+='<div class="tpd-gentle">'+esc(n.text)+'</div>';});
  if(dAsk&&dAsk.bid===x.bid&&dAsk.pid===x.pid)h+='<div class="tpd-line end"><span class="tpd-ask">Take this part off? What’s planned in it goes too.</span><button class="tpd-btn" onclick="tpdPartKeep()">Keep it</button><button class="tpd-btn del" onclick="tpdPartDel('+qa(x.bid)+','+qa(x.pid)+',1)">Take off</button></div>';
  if(dPart&&dPart.pid===x.pid&&dPart.bid===x.bid)h+=partEditHtml(c);
  return h+'</div>';
}
function carHtml(key,E,C){
  const c=dCtx||{},G=plan(E,C),H=hintsOf(E,C,c.people),S=E.stops,wd=C.span>0,multi=C.days.length>1;
  let h='<div class="tpd-card tpd-car"><div class="tpd-h4">🚗 The car plan</div><div class="tpd-sub">Between each stop: one thing for each kid, or one for everyone. ✂ splits a long stretch into parts.</div>';
  let day=0;
  G.forEach(g=>{
    if(multi&&g.day!==day){day=g.day;h+='<div class="tpd-cday">Day '+g.day+'</div>';}
    h+='<div class="tpd-gap"><div class="tpd-gh"><b>'+esc(at(g.from,C.date,wd))+' – '+esc(at(g.to,C.date,wd))+'</b> · '+esc(dur(g.mins))+' · '+esc(gapName(g,S,E,key))+'</div>';
    if(g.orphans.length)h+='<div class="tpd-gentle">Some of this was planned after a stop that isn’t on the list any more — move it if it belongs somewhere else.</div>';
    g.parts.forEach(x=>{h+=partHtml(g,x,E,C,H,c);});
    if(!g.parts.length){
      if(dPart&&dPart.after===g.after&&!dPart.pid)h+=partEditHtml(c);
      else h+='<button class="tpd-plan" onclick="tpdCar('+qa(g.after)+')">＋ Plan this stretch</button>';
    }
    if(g.over)h+='<div class="tpd-gentle">The parts add up to more than this stretch ('+esc(dur(g.mins))+') — make one shorter.</div>';
    H.filter(n=>!n.pid&&n.after===g.after).forEach(n=>{h+='<div class="tpd-gentle">'+esc(n.text)+'</div>';});
    h+='</div>';
  });
  return h+'</div>';
}
function partEditHtml(c){
  const P=dPart,kids=kidsOf(c.people),whos=[["all","Everyone"]].concat(kids.map(k=>[k.id,k.name||k.id]));
  let h='<div class="tpd-edit">';
  if(kids.length){h+='<div class="tpd-kinds">';whos.forEach(w=>{const cur=P.cur&&P.cur[w[0]];h+='<button class="tpd-kind'+(P.who===w[0]?" on":"")+'" onclick="tpdCarWho('+qa(w[0])+')">'+(cur?doInfo(cur.k).em+' ':'')+esc(w[1])+'</button>';});h+='</div>';}
  h+='<div class="tpd-kinds">';TPD_DO.forEach(d=>{h+='<button class="tpd-kind'+(P.k===d[0]?" on":"")+'" onclick="tpdCarKind(\''+d[0]+'\')">'+d[1]+' '+d[2]+'</button>';});h+='</div>';
  if(P.k==="bag")h+='<div class="tpd-sub">🎁 What’s in it stays in Surprise bags below — the kids only ever see “a surprise”.</div>';
  else h+='<input id="tpd-c-t" class="tpd-in" maxlength="80" placeholder="A few words — like: license plates" value="'+esc(P.t)+'" oninput="tpdCarSet(\'t\',this.value)">';
  if(P.pid&&!P.last)h+='<div class="tpd-line"><label>This part lasts</label><input class="tpd-in hm" type="number" min="5" max="600" inputmode="numeric" value="'+esc(P.mins)+'" aria-label="Minutes" oninput="tpdCarSet(\'mins\',this.value)"> min</div>';
  else if(P.pid)h+='<div class="tpd-hint" style="margin-top:6px">This part runs to the next stop.</div>';
  if(P.err)h+='<div class="tpd-err">'+esc(P.err)+'</div>';
  h+='<div class="tpd-line"><button class="tpd-btn" onclick="tpdCarBank()">💡 Ideas'+(P.bank?' ▲':' ▼')+'</button>';
  const kidIdeas=carIdeas();if(kidIdeas.length)h+='<button class="tpd-btn" onclick="tpdCarKids()">✋ The kids’ ideas ('+kidIdeas.length+')'+(P.kids?' ▲':' ▼')+'</button>';
  h+='</div>';
  if(P.bank){const L=ideasFor(P.who,c.people);
    TPD_SETS.forEach(S=>{const xs=L.filter(x=>x.s===S[0]);if(!xs.length)return;
      h+='<div class="tpd-bset">'+S[1]+' '+esc(S[2])+'</div><div class="tpd-bank">'+xs.map(x=>'<button class="tpd-idea" onclick="tpdIdea('+x.i+')">'+doInfo(x.k).em+' '+esc(x.t)+'</button>').join("")+'</div>';});}
  if(P.kids)h+='<div class="tpd-bank">'+kidIdeas.map(x=>'<button class="tpd-idea" onclick="tpdCarIdea('+qa(x.id)+')">'+esc(x.t)+' <span class="tpd-hint">'+esc(wantText(c,x))+'</span></button>').join("")+'</div>';
  const has=P.cur&&P.cur[P.who];
  return h+'<div class="tpd-line end">'+(has?'<button class="tpd-btn del" onclick="tpdCarClear()">Clear '+esc(nameOf(c,P.who))+'</button><span style="flex:1"></span>':'')
    +'<button class="tpd-btn" onclick="tpdCarDone()">Done</button><button class="tpd-btn go" onclick="tpdCarSave()">Save'+(kids.length?' for '+esc(nameOf(c,P.who)):'')+'</button></div></div>';
}
// 💡 the kids' car ideas, for grown-ups
function carIdeas(){
  return objs(DC).filter(id=>typeof DC[id].t==="string"&&DC[id].t.trim()).map(id=>Object.assign({id},DC[id]))
    .sort((a,b)=>marks(b.star).length-marks(a.star).length||marks(b.want).length-marks(a.want).length||(a.id<b.id?-1:1));
}
function wantText(c,x){const w=marks(x.want),s=marks(x.star);return (w.length?"✋ "+w.map(id=>nameOf(c,id)+(s.indexOf(id)>=0?" ⭐":"")).join(", "):"")+(x.used?" · in the plan":"");}
function carIdeasHtml(){
  const L=carIdeas(),c=dCtx||{};if(!L.length||!kidsOf(c.people).length)return "";
  return '<div class="tpd-card"><div class="tpd-h4">✋ What the kids want to do in the car</div>'
    +L.map(x=>'<div class="tpd-row"><span class="tpd-rt">'+esc(x.t)+'</span><span class="tpd-hint">'+esc(wantText(c,x))+'</span></div>').join("")
    +'<div class="tpd-sub">Drop one into the plan from a part’s ✏️.</div></div>';
}
// 📍 we are here (grown-ups tap; kids watch)
function hereOf(H){return H&&typeof H==="object"&&(H.leg==="there"||H.leg==="home")&&typeof H.stop==="string"?H:null;}
function hereHtml(key,E,ids){
  const H=hereOf(DH),S=E.stops,cur=H&&H.leg===key?H.stop:null;
  const pts=[["start","🏠 Start"]].concat(ids.map(id=>[id,kindInfo(kindOf(S[id].kind)).em+" "+(S[id].name||"A stop")])).concat([["end","🏁 The end"]]);
  return '<div class="tpd-card"><div class="tpd-h4">📍 We are here</div><div class="tpd-sub">On the road, tap where you are — the kids’ road moves with it.</div><div class="tpd-kinds">'
    +pts.map(p=>'<button class="tpd-kind'+(cur===p[0]?" on":"")+'" onclick="tpdHere('+qa(p[0])+')">'+(cur===p[0]?'🚗 ':'')+esc(p[1])+'</button>').join("")+'</div></div>';
}
// 🛒 one row (a bag item or a snack) with have / to the list
function shopRowHtml(kind,a,b,r){
  const A=qa(kind)+','+qa(a)+','+qa(b);
  let h='<div class="tpd-row"><span class="tpd-rt'+(r.have?' have':'')+'">'+esc(str(r.t))+'</span>'
    +'<button class="tpd-tool" aria-label="We have it" title="We have it" onclick="tpdHave('+A+')">'+(r.have?'✅':'☐')+'</button>';
  if(!r.have){if(r.gr)h+='<span class="tpd-hint">🛒 On the Shopping List</span>';
    else if(typeof grCreate==="function")h+='<button class="tpd-btn sm" onclick="tpdShop('+A+')">🛒 To the list</button>';}
  h+='<button class="tpd-tool" aria-label="Take off" onclick="tpdRowDel('+A+')">✕</button></div>';
  const q=dShopAsk;
  if(q&&q.kind===kind&&q.a===a&&q.b===b){
    h+='<div class="tpd-gentle">'+(q.why==="on"?"🛒 This looks like it’s already on the Shopping List.":"🏠 The house may already have this"+(q.txt?" ("+esc(q.txt)+")":"")+".")+'<br>'
      +(q.dup?'<button class="tpd-btn sm" onclick="tpdShopSame()">It’s the same one</button> ':'')
      +(q.why==="have"?'<button class="tpd-btn sm" onclick="tpdHave('+A+',1)">✓ We have it</button> ':'')
      +'<button class="tpd-btn sm" onclick="tpdShop('+A+',1)">Add it anyway</button> <button class="tpd-btn sm" onclick="tpdShopNo()">Not now</button></div>';
  }
  return h;
}
function addRowHtml(kind,a){return '<div class="tpd-line"><input class="tpd-in grow" maxlength="80" placeholder="Add one…" id="tpd-add-'+esc(kind+"-"+a)+'" onkeydown="if(event.key===\'Enter\')tpdRowAdd('+qa(kind)+','+qa(a)+',this.value)"><button class="tpd-btn" onclick="tpdRowAdd('+qa(kind)+','+qa(a)+',(document.getElementById(\'tpd-add-'+esc(kind+"-"+a)+'\')||{}).value)">Add</button></div>';}
// 🎁 surprise bags
function stretchOpts(key,E,C,when){
  const G=plan(E,C),S=E.stops,B=blocksOf(E);let o='<option value="">— when —</option>',found=!when;
  G.forEach(g=>{const bid=g.blocks[0]||"";const v=bid?"b:"+bid:"g:"+g.after,sel=bid&&bid===when;if(sel)found=true;
    o+='<option value="'+esc(v)+'"'+(sel?' selected':'')+'>'+esc(gapName(g,S,E,key))+'</option>';});
  if(!found){let lbl=str(when);const other=key==="there"?"home":"there",OB=blocksOf(rawOf(DR,other));
    if(OB[when])lbl=legName(other)+" · a stretch";else if(B[when])lbl="a stretch";
    o+='<option value="w:" selected>'+esc(lbl)+'</option>';}
  return o;
}
function bagsHtml(key,E,C){
  const c=dCtx||{},mom=c.role==="mom",ids=bagsVisible().sort(),kids=kidsOf(c.people);
  let h='<div class="tpd-card"><div class="tpd-h4">🎁 Surprise bags</div><div class="tpd-sub">The kids never see these. '+(mom?'Only you see a bag unless you tick “Dad can see”.':'')+'</div>';
  ids.forEach(id=>{const g=DB[id],I=objs(g.items).sort();
    h+='<div class="tpd-bag"><div class="tpd-line"><input class="tpd-in grow" maxlength="60" value="'+esc(str(g.name))+'" aria-label="Bag name" onchange="tpdBagSet('+qa(id)+',\'name\',this.value)">'
      +'<button class="tpd-tool" aria-label="Delete bag" onclick="tpdBagDel('+qa(id)+')">🗑</button></div>'
      +'<div class="tpd-line"><label>When</label><select class="tpd-in sm" onchange="tpdBagWhen('+qa(id)+',this.value)">'+stretchOpts(key,E,C,str(g.when))+'</select>'
      +'<input class="tpd-in grow" maxlength="60" placeholder="or words — like: at the state line" value="'+esc(isBlock(str(g.when))?"":str(g.when))+'" onchange="tpdBagSet('+qa(id)+',\'when\',this.value)"></div>'
      +'<div class="tpd-line"><label>For</label><select class="tpd-in sm" onchange="tpdBagSet('+qa(id)+',\'for\',this.value)">'
      +[["all","Everyone"]].concat(kids.map(k=>[k.id,k.name||k.id])).map(w=>'<option value="'+esc(w[0])+'"'+((str(g.for)||"all")===w[0]?' selected':'')+'>'+esc(w[1])+'</option>').join("")+'</select>'
      +(mom?'<label class="tpd-tick"><input type="checkbox"'+(g.dad===true?' checked':'')+' onchange="tpdBagDad('+qa(id)+',this.checked)"> Dad can see</label>':'')+'</div>';
    if(dBagDel===id)h+='<div class="tpd-line end"><span class="tpd-ask">Delete this bag and its list?</span><button class="tpd-btn" onclick="tpdBagDel(null)">Keep it</button><button class="tpd-btn del" onclick="tpdBagDel('+qa(id)+',1)">Delete</button></div>';
    I.forEach(i=>{h+=shopRowHtml("bag",id,i,g.items[i]);});
    h+=addRowHtml("bag",id)+'</div>';});
  return h+'<button class="tpd-btn wide" onclick="tpdBagNew()">＋ A surprise bag</button></div>';
}
function isBlock(w){return !!w&&(!!blocksOf(rawOf(DR,"there"))[w]||!!blocksOf(rawOf(DR,"home"))[w]);}
// 🍎 snack boxes: one short list per kid, and the car
function snacksOf(){const S=DR&&DR.snacks;return S&&typeof S==="object"?S:{};}
function snacksHtml(){
  const c=dCtx||{},S=snacksOf(),whos=kidsOf(c.people).map(k=>k.id).concat(["car"]);
  let h='<div class="tpd-card"><div class="tpd-h4">🍎 Snack boxes</div><div class="tpd-sub">Protein and crunchy things travel best; a trash bag emptied at every stop helps.</div>';
  whos.forEach(w=>{const L=S[w]&&typeof S[w]==="object"?S[w]:{},I=objs(L).sort();
    h+='<div class="tpd-bag"><div class="tpd-bset">'+(w==="car"?'🚗 The car':'🍎 '+esc(nameOf(c,w)))+'</div>';
    I.forEach(i=>{h+=shopRowHtml("snack",w,i,L[i]);});h+=addRowHtml("snack",w)+'</div>';});
  return h+'</div>';
}
// the printed leg page: the car plan as a plain timetable (a 🎁 is "a surprise" on paper too)
function printCar(E,C){
  const c=dCtx||{},G=plan(E,C),wd=C.span>0,S=E.stops;let rows="";
  G.forEach(g=>g.parts.forEach(x=>{const D=(x.p.do&&typeof x.p.do==="object")?x.p.do:{};
    const whos=["all"].concat(kidsOf(c.people).map(k=>k.id)).filter(w=>D[w]&&typeof D[w]==="object"&&doKind(D[w].k));if(!whos.length)return;
    rows+='<tr><td class="tm">'+esc(at(x.start,C.date,wd))+'</td><td>'+esc(gapName(g,S,E,""))+'<div class="nt">'+esc(dur(x.len))+'</div></td><td>'
      +whos.map(w=>{const d=D[w],I=doInfo(d.k);return '<div><b>'+esc(nameOf(c,w))+':</b> '+I.em+' '+(d.k==="bag"?"a surprise":esc(str(d.t)||I.name))+'</div>';}).join("")+'</td></tr>';}));
  return rows?'<h2>🚗 The car plan</h2><table class="car">'+rows+'</table>':'';
}

// ── grown-ups: taps ──
function gapOf(after){const E=eff(dLeg),C=clock(E);return plan(E,C).find(g=>g.after===after)||null;}
function partRec(bid,pid){const B=blocksOf(raw(dLeg)),P=B[bid]&&B[bid].parts;return P&&P[pid]&&typeof P[pid]==="object"?P[pid]:null;}
function curDo(p){const D=(p&&p.do&&typeof p.do==="object")?p.do:{},o={};Object.keys(D).forEach(w=>{if(D[w]&&typeof D[w]==="object"&&doKind(D[w].k))o[w]=D[w];});return o;}
function tpdCar(after,bid,pid){
  if(!dTid)return;const g=gapOf(after);if(!g)return;
  let cur={},last=true,mins="";
  if(bid&&pid){const x=g.parts.find(y=>y.bid===bid&&y.pid===pid);if(!x)return;cur=curDo(x.p);last=x.last;mins=String(x.len);}
  const who=kidsOf(people()).length&&!cur.all?(Object.keys(cur)[0]||"all"):"all",d=cur[who]||{};
  dPart={after,bid:bid||"",pid:pid||"",who,cur,k:doKind(d.k)||"",t:str(d.t),mins,last,bank:false,kids:false,car:"",err:""};
  dEdit=null;dPaste=null;dAsk=null;draw();
}
function tpdCarWho(w){if(!dPart)return;dPart.who=w;const d=dPart.cur[w]||{};dPart.k=doKind(d.k)||"";dPart.t=str(d.t);dPart.car="";dPart.err="";draw();}
function tpdCarKind(k){if(!dPart||!doKind(k))return;dPart.k=k;dPart.err="";draw();}
function tpdCarSet(f,v){if(!dPart)return;if(f==="t")dPart.t=String(v==null?"":v).slice(0,80);else if(f==="mins")dPart.mins=String(v==null?"":v);}
function tpdCarBank(){if(!dPart)return;dPart.bank=!dPart.bank;dPart.kids=false;draw();}
function tpdCarKids(){if(!dPart)return;dPart.kids=!dPart.kids;dPart.bank=false;draw();}
function tpdIdea(i){const x=TPD_IDEAS[+i];if(!dPart||!x)return;dPart.k=x.k;dPart.t=x.t;dPart.car="";dPart.bank=false;draw();}
function tpdCarIdea(id){const x=DC[id];if(!dPart||!x||typeof x!=="object")return;dPart.t=txt(x.t).slice(0,80);if(!dPart.k||dPart.k==="bag")dPart.k="game";dPart.car=id;dPart.kids=false;draw();}
function tpdCarDone(){dPart=null;draw();}
function tpdCarSave(){
  if(!dPart||!dTid)return;const P=dPart,k=doKind(P.k);
  if(!k){P.err="Pick what kind of thing it is.";return draw();}
  const v=k==="bag"?{k}:{k,t:txt(P.t).slice(0,80)};
  if(k!=="bag"&&!v.t)delete v.t;
  const up={};let bid=P.bid,pid=P.pid;
  if(!pid){const g=gapOf(P.after);if(!g)return;
    if(g.blocks.length)bid=g.blocks[0];else{bid=bid36("b");up[base(dLeg)+"/blocks/"+bid+"/after"]=P.after;}
    pid=bid36("p");up[base(dLeg)+"/blocks/"+bid+"/parts/"+pid]={mins:g.mins,n:1,do:{[P.who]:v}};}
  else{
    if(!partRec(bid,pid)){dPart=null;return draw();}
    up[base(dLeg)+"/blocks/"+bid+"/parts/"+pid+"/do/"+P.who]=v;
    if(!P.last&&P.mins!==""){const m=Math.floor(+P.mins);if(!(m>=5&&m<=600)){P.err="A part should be 5 to 600 minutes.";return draw();}up[base(dLeg)+"/blocks/"+bid+"/parts/"+pid+"/mins"]=m;}
  }
  if(P.car&&DC[P.car])up["trips/car/"+dTid+"/"+P.car+"/used"]=true;
  put(up);P.bid=bid;P.pid=pid;P.cur[P.who]=v;P.car="";P.err="";
  const kids=kidsOf(people());if(!kids.length)dPart=null;
  toast("Saved");draw();
}
function tpdCarClear(){
  if(!dPart||!dPart.pid||!dTid)return;const P=dPart;
  put({[base(dLeg)+"/blocks/"+P.bid+"/parts/"+P.pid+"/do/"+P.who]:null});delete P.cur[P.who];P.k="";P.t="";draw();
}
// ✂ split a part in two: the first half keeps what's planned, the new part (right after it) starts empty
function tpdSplit(bid,pid){
  if(!dTid)return;const E=eff(dLeg),G=plan(E,clock(E));let g=null,i=-1;
  G.some(y=>{const j=y.parts.findIndex(x=>x.bid===bid&&x.pid===pid);if(j>=0){g=y;i=j;return true;}return false;});
  if(!g){return;}const x=g.parts[i];
  if(x.len<10){dNote="That part is too short to split.";return draw();}
  const first=Math.max(5,Math.round(x.len/10)*5),rest=x.len-first,same=g.parts.filter(y=>y.bid===bid),k=same.findIndex(y=>y.pid===pid);
  const n0=+x.p.n||0,nx=same[k+1]?(+same[k+1].p.n||0):null,n=nx!=null&&nx>n0?(n0+nx)/2:n0+1;
  const np=bid36("p"),up={};
  up[base(dLeg)+"/blocks/"+bid+"/parts/"+pid+"/mins"]=first;
  up[base(dLeg)+"/blocks/"+bid+"/parts/"+np]={mins:Math.max(5,rest),n};
  if(x.p.n==null)up[base(dLeg)+"/blocks/"+bid+"/parts/"+pid+"/n"]=n0;
  put(up);dNote="Split into "+dur(first)+" and "+dur(rest)+". Tap ✏️ on the new part to plan it.";dPart=null;draw();
}
function tpdPartDel(bid,pid,yes){
  if(!dTid||!partRec(bid,pid))return;
  if(!yes){dAsk={bid,pid};draw();return;}
  dAsk=null;if(dPart&&dPart.pid===pid)dPart=null;
  put({[base(dLeg)+"/blocks/"+bid+"/parts/"+pid]:null});draw();   // the block stays (a bag may point at it); its stretch is just empty
}
function tpdPartKeep(){dAsk=null;draw();}
function tpdHere(stop){
  if(!dTid)return;const ids=orderOf(raw(dLeg));if(stop!=="start"&&stop!=="end"&&ids.indexOf(stop)<0)return;
  put({["trips/here/"+dTid]:{leg:dLeg,stop,at:nowMs()}});toast("📍 Moved");draw();
}
// 🖨 Road-trip pages live in notebooks.js (tripPagesPrint), which the app loads only on demand through haLoadNotebooksLib() — so the
// button shows when either is there; a tap loads the notebooks first if it must, then hands over the ctx and this leg's record.
function pagesOn(){return (typeof window!=="undefined"&&typeof window.tripPagesPrint==="function")||typeof haLoadNotebooksLib==="function";}
function legRec(key){return Object.assign({},eff(key),{which:key});}   // the pages read leg.which ("there" | "home")
function tpdPages(){
  const key=dLeg,c=dCtx,say=m=>{dNote=m;draw();};
  const go=()=>{if(typeof window.tripPagesPrint!=="function")return false;
    try{window.tripPagesPrint(c,legRec(key));if(dNote)say("");}catch(e){say("Couldn’t open the pages — try again.");}return true;};
  if(go())return;
  if(typeof haLoadNotebooksLib!=="function")return say("Road-trip pages are coming soon.");
  let p;try{p=Promise.resolve(haLoadNotebooksLib());}catch(e){p=Promise.reject(e);}
  return p.then(()=>{if(!go())say("Road-trip pages are coming soon.");},()=>say("Couldn’t open the pages — try again."));
}
// ⛽ → the money plan (TRIPDRIVE_GAS, header). The amount: the round trip when both legs have numbers, else the one leg that has
// them. dGas = {amt, st:"busy"|"ok"|"err"|"soon"} — what happened to the last tap; a different amount on the page → the button again.
let dGas=null, dGasTried=false, dGasSeq=0;
const TPD_GAS_ERR="Couldn’t do that just now — try again.";
function gasPlan(){
  const a=eff("there"),b=eff("home"),both=gasBoth(a,b);
  if(both!=null)return both>0?{amt:both,both:true}:null;
  const x=gasCost(a),one=x!=null?x:gasCost(b);   // both legs with numbers would have made a round trip, so this is the only one
  return one!=null&&one>0?{amt:one,both:false}:null;
}
function grownUp(){return !!dCtx&&(dCtx.role==="mom"||dCtx.role==="dad");}
function gasHtml(){
  const G=gasPlan();if(!G)return "";
  let h='<div class="tpd-line"><span class="tpd-gas tpd-gas2">⛽ about $'+G.amt+(G.both?' there and back':' one way')+'</span>';
  if(!grownUp())return h+'</div>';
  const st=dGas&&dGas.amt===G.amt?dGas.st:"";
  if(st==="ok")return h+'<span class="tpd-gasok">✓ Gas plan is $'+G.amt+'</span></div>';
  h+='<button class="tpd-btn sm tpd-gasbtn"'+(st==="busy"?' disabled':'')+' onclick="tpdGasMoney()">→ Put $'+G.amt+' in the money plan</button>';
  if(st==="err")h+='<span class="tpd-gasmsg">'+esc(TPD_GAS_ERR)+'</span>';
  if(st==="soon")h+='<span class="tpd-gasmsg">Coming soon</span>';
  return h+'</div>';
}
function tpdGasMoney(){
  const G=gasPlan();if(!dTid||!G||!grownUp()||(dGas&&dGas.st==="busy"))return;
  const tid=dTid,amt=G.amt,seq=++dGasSeq;
  const fin=st=>{if(seq!==dGasSeq||tid!==dTid)return;dGas={amt,st};if(dEl&&dEl.isConnected!==false)draw();};
  const call=()=>{let done=false;
    try{window.tripMoneyGas(tid,amt,r=>{if(done)return;done=true;fin(r?"ok":"err");});}
    catch(e){if(!done){done=true;fin("err");}}};
  dGas={amt,st:"busy"};
  if(typeof window.tripMoneyGas==="function"){draw();call();return;}
  if(dGasTried){fin("soon");return;}   // tripmoney.js already came in without it — never run the file twice
  draw();
  try{const s=document.createElement("script");
    s.src=(typeof location!=="undefined"&&/github\.io$/.test(location.hostname))?("tripmoney.js?v="+Date.now()):"tripmoney.js";
    s.onload=()=>{dGasTried=true;if(seq!==dGasSeq||tid!==dTid)return;if(typeof window.tripMoneyGas==="function")call();else fin("soon");};
    s.onerror=()=>fin("err");   // a failed load may be tried again
    document.head.appendChild(s);}
  catch(e){fin("err");}
}
// bags
function bagPath(id){return "tripSecret/"+dTid+"/bags/"+id;}
function tpdBagNew(){
  if(!dTid)return;const id=bid36("g"),n=objs(DB).length+1,r={name:"Surprise bag "+n,for:"all"};
  if(dCtx&&dCtx.role==="dad")r.dad=true;   // a bag Dad makes is one Dad can see
  put({[bagPath(id)]:r});draw();
}
function tpdBagSet(id,f,v){
  if(!dTid||!DB[id]||["name","when","for"].indexOf(f)<0)return;
  let x=txt(v).slice(0,60);if(f==="for"&&x!=="all"&&!kidsOf(people()).some(k=>k.id===x))x="all";
  if(f==="name"&&!x)return draw();
  put({[bagPath(id)+"/"+f]:x||null});draw();
}
function tpdBagWhen(id,v){
  if(!dTid||!DB[id])return;v=String(v||"");const up={};
  if(v.indexOf("b:")===0)up[bagPath(id)+"/when"]=v.slice(2);
  else if(v.indexOf("g:")===0){const g=gapOf(v.slice(2));if(!g)return;const bid=bid36("b");up[base(dLeg)+"/blocks/"+bid+"/after"]=g.after;up[bagPath(id)+"/when"]=bid;}
  else if(v==="")up[bagPath(id)+"/when"]=null;
  else return;
  put(up);draw();
}
function tpdBagDad(id,on){if(!dTid||!DB[id]||!dCtx||dCtx.role!=="mom")return;put({[bagPath(id)+"/dad"]:on?true:null});draw();}
function tpdBagDel(id,yes){if(!id){dBagDel=null;return draw();}if(!dTid||!DB[id])return;if(!yes){dBagDel=id;return draw();}dBagDel=null;put({[bagPath(id)]:null});draw();}
// a bag item or a snack: where it lives, and its Shopping List ref
function rowAt(kind,a,b){
  if(kind==="bag"){const g=DB[a];const r=g&&g.items&&g.items[b];return r&&typeof r==="object"?{r,p:bagPath(a)+"/items/"+b,ref:{tpb:dTid+"/"+a+"/"+b}}:null;}
  if(kind==="snack"){const L=snacksOf()[a];const r=L&&L[b];return r&&typeof r==="object"?{r,p:"trips/drive/"+dTid+"/snacks/"+a+"/"+b,ref:{tps:dTid+"/"+a+"/"+b}}:null;}
  return null;
}
function tpdRowAdd(kind,a,t){
  if(!dTid)return;t=txt(t).slice(0,80);if(!t)return;let p;
  if(kind==="bag"){if(!DB[a])return;if(objs(DB[a].items).length>=TPD_ITEM_MAX)return;p=bagPath(a)+"/items/";}
  else if(kind==="snack"){if(a!=="car"&&!kidsOf(people()).some(k=>k.id===a))return;p="trips/drive/"+dTid+"/snacks/"+a+"/";}
  else return;
  put({[p+bid36("i")]:{t}});draw();
  try{const e=document.getElementById("tpd-add-"+kind+"-"+a);if(e)e.focus();}catch(x){}
}
function tpdRowDel(kind,a,b){const R=rowAt(kind,a,b);if(!R)return;put({[R.p]:null});draw();}
function tpdHave(kind,a,b){const R=rowAt(kind,a,b);if(!R)return;dShopAsk=null;put({[R.p+"/have"]:R.r.have?null:true});draw();}
function shopLabel(){const T=(dCtx&&dCtx.trip)||{};return ((T.emoji||"🧳")+" "+(T.name||"Trip")).trim();}
function shopCheck(name){let dup=null,have="";try{if(typeof grFindDup==="function")dup=grFindDup(name)||null;}catch(e){}try{if(typeof grHaveIt==="function")have=grHaveIt(name)||"";}catch(e){}return {dup,have};}
function tpdShop(kind,a,b,force){
  const R=rowAt(kind,a,b);if(!R)return;
  if(R.r.gr){toast("Already on the Shopping List");return;}
  if(dry()){toast("Dry run — nothing is sent");return;}
  if(typeof grCreate!=="function")return;
  const name=str(R.r.t);
  if(!force){const c=shopCheck(name);if(c.dup||c.have){dShopAsk={kind,a,b,why:c.dup?"on":"have",txt:c.have,dup:(c.dup&&c.dup.kind==="item"&&c.dup.id)||""};draw();return;}}
  dShopAsk=null;let gid="";try{gid=grCreate({name:name.slice(0,80),ref:R.ref},{k:"trip",lbl:shopLabel()},null);}catch(e){gid="";}
  if(gid){put({[R.p+"/gr"]:gid});toast("🛒 "+name+" → Shopping List");}
  draw();
}
function tpdShopSame(){const q=dShopAsk;if(!q||!q.dup)return;const R=rowAt(q.kind,q.a,q.b);dShopAsk=null;if(R)put({[R.p+"/gr"]:q.dup});draw();}
function tpdShopNo(){dShopAsk=null;draw();}

// ══ THE KIDS' ROAD (role "kid") — its own state; reads trips/drive/<tid>, trips/here/<tid>, trips/car/<tid> and nothing else ══
let kEl=null, kCtx=null, kTid=null, kMe=null, kDR={}, kHere=null, kCar={}, kRefs=[], kGot={}, kAdd=null, kAsk=null, kMsg="";
function kidOkCtx(c){return !!c&&TPD_ID.test(String(c.tid||""))&&okWho(String(c.me||""))&&["mom","dad","family","all","car"].indexOf(c.me)<0;}
function kidLeave(){kRefs.forEach(x=>{try{x.r.off("value",x.f);}catch(e){}});kRefs=[];}
function tripDriveKidLeave(){kidLeave();kEl=null;kCtx=null;kTid=null;kMe=null;kDR={};kHere=null;kCar={};kGot={};kAdd=null;kAsk=null;kMsg="";}
function kAlive(){return !!kEl&&kEl.isConnected!==false;}
function kBusy(){try{const a=typeof document!=="undefined"&&document.activeElement;return !!(a&&a.id==="tpd-k-add");}catch(e){return false;}}
function renderKid(el,c){
  if(!el)return;
  if(!kidOkCtx(c)||(c.trip&&c.trip.by==="air")){if(kEl===el||!kEl)tripDriveKidLeave();el.innerHTML="";return;}
  if(c.tid!==kTid||c.me!==kMe){tripDriveKidLeave();kTid=c.tid;kMe=c.me;}
  kEl=el;kCtx=c;
  if(!kRefs.length){
    if(!hasDb()){kGot={d:1,h:1,c:1};}
    else{const tid=kTid,me=kMe;
      [["trips/drive/"+tid,"d",v=>{kDR=v||{};}],["trips/here/"+tid,"h",v=>{kHere=v&&typeof v==="object"?v:null;}],["trips/car/"+tid,"c",v=>{kCar=v||{};}]].forEach(L=>{
        const r=db.ref(L[0]),f=s=>{if(tid!==kTid||me!==kMe)return;if(!kAlive()){tripDriveKidLeave();return;}L[2](val(s));kGot[L[1]]=1;if(!kBusy())kDraw();};
        r.on("value",f);kRefs.push({r,f,p:L[0]});});}
  }
  kDraw();
}
function kLoaded(){return !!(kGot.d&&kGot.h&&kGot.c);}
function kToday(){try{return typeof _todayStr==="function"?_todayStr():new Date().toISOString().slice(0,10);}catch(e){return "";}}
function kLeg(){const H=hereOf(kHere);if(H)return H.leg;const d=(kCtx&&kCtx.days)||{},h=isIso(d.home)?d.home:(isIso(d.end)?d.end:"");return h&&kToday()>=h?"home":"there";}
function kMine(p){const d=doOf(p,kMe);if(!d)return null;return d.k==="bag"?{em:"🎁",t:"a surprise"}:{em:doInfo(d.k).em,t:str(d.t)||doInfo(d.k).name};}
// what the road says for this kid: {leg, pts:[{id,em,name}], pos (index; -1 = not left yet), more, next, now, then, after}
function kidRoad(){
  const c=kCtx||{},key=kLeg(),E=effOf(kDR,c,key),ids=orderOf(E),S=E.stops,t=c.trip||{},H=hereOf(kHere);
  const home={em:"🏠",name:"Home"},away={em:"🏁",name:str(t.name)||"Our trip"};
  const a=key==="there"?home:away,z=key==="there"?away:home;
  const pts=[{id:"start",em:a.em,name:a.name}].concat(ids.map(id=>({id,em:kindInfo(kindOf(S[id].kind)).em,name:str(S[id].name)||"A stop"}))).concat([{id:"end",em:z.em,name:z.name}]);
  let pos=-1;if(H&&H.leg===key){pos=pts.findIndex(p=>p.id===H.stop);}
  const at0=pos<0?0:pos,out={leg:key,pts,pos,more:pos>=pts.length-1?0:ids.length-at0,next:pos>=pts.length-1?null:pts[at0+1],now:null,then:null,after:null};
  if(pos===pts.length-1)return out;
  const C=clock(E),G=plan(E,C),cur=pts[at0].id,g=G.find(y=>y.after===cur),gi=G.indexOf(g);
  const mine=(g?g.parts:[]).map(x=>({x,m:kMine(x.p)}));
  let i=-1;   // which part is now (from the time since "We're here", never shown as a time)
  if(pos>=0&&H&&+H.at>0){let el=(nowMs()-(+H.at))/60000;const row=C.rows.find(r=>r.id===cur);if(row)el-=row.stay;
    if(el>=0){let s=0;i=mine.length-1;for(let j=0;j<mine.length;j++){s+=mine[j].x.len;if(el<s){i=j;break;}}}}
  const rest=mine.slice(i+1).filter(y=>y.m);
  if(i>=0&&mine[i]&&mine[i].m)out.now=mine[i].m;
  if(rest.length)out.then=rest[0].m;
  const ng=gi>=0?G[gi+1]:null;if(ng){const f=ng.parts.map(x=>kMine(x.p)).find(Boolean);if(f)out.after=f;}
  return out;
}
function kIdeas(){return objs(kCar).filter(id=>typeof kCar[id].t==="string"&&kCar[id].t.trim()).map(id=>Object.assign({id},kCar[id]));}
function kStars(){return kIdeas().filter(x=>x.star&&x.star[kMe]===true).length;}
function kCanRemove(x,me){
  if(!x||typeof x!=="object"||x.by!==me||x.used)return false;
  return marks(x.want).every(w=>w===me)&&marks(x.star).every(w=>w===me);
}
function kidHtml(){
  const c=kCtx||{},R=kidRoad(),little=bandOf((c.people||[]).find(p=>p&&p.id===kMe))==="little";
  let h=TPD_CSS+'<div class="tpd-kid'+(little?' little':'')+'"><div class="tpd-kh">🚗 The road</div><div class="tpd-roadk">';
  R.pts.forEach((p,i)=>{const here=R.pos===i||(R.pos<0&&i===0),past=R.pos>=0&&i<R.pos;
    h+='<div class="tpd-kpt'+(here?' here':'')+(past?' past':'')+'"><span class="tpd-kdot"></span><span class="tpd-kem">'+p.em+'</span><span class="tpd-kname">'+esc(p.name)+'</span>'
      +(here&&R.pos>=0?'<span class="tpd-kcar">🚗 We’re here</span>':'')+'</div>';});
  h+='</div><div class="tpd-kinfo">';
  if(R.pos===R.pts.length-1)h+='<div class="tpd-kbig">🎉 We made it!</div>';
  else{
    if(R.pos<0)h+='<div class="tpd-kbig">We haven’t left yet · '+R.more+(R.more===1?' stop':' stops')+' on the way</div>';
    else h+='<div class="tpd-kbig">'+(R.more?R.more+' more '+(R.more===1?'stop':'stops'):'No more stops — next is the end!')+'</div>';
    if(R.next&&R.more)h+='<div>Next stop: '+R.next.em+' <b>'+esc(R.next.name)+'</b></div>';
    if(R.now)h+='<div class="tpd-know">Now: '+R.now.em+' '+esc(R.now.t)+'</div>';
    if(R.then)h+='<div class="tpd-know">'+(R.now?'Next':R.pos<0?'First in the car':'Next in the car')+': '+R.then.em+' '+esc(R.then.t)+'</div>';
    if(R.after)h+='<div class="tpd-know">After the next stop: '+R.after.em+' '+esc(R.after.t)+'</div>';
  }
  h+='</div>'+kIdeasHtml(c)+'</div>';
  return h;
}
function kIdeasHtml(c){
  const L=kIdeas().sort((a,b)=>(!!(b.star&&b.star[kMe]===true)-!!(a.star&&a.star[kMe]===true))||marks(b.star).length-marks(a.star).length||(a.id<b.id?-1:1));
  const used=Math.min(TPD_STARS,kStars()),left=TPD_STARS-used;
  let h='<div class="tpd-kh">✋ Things I want to do in the car</div><div class="tpd-kstars">'+"⭐".repeat(used)+"☆".repeat(left)+' <span>'+(left?left+(left===1?' star':' stars')+' left — tap ☆ on what you want most':'all your stars are out')+'</span></div>';
  if(kMsg)h+='<div class="tpd-gentle">'+esc(kMsg)+'</div>';
  L.forEach(x=>{const mine=!!(x.want&&x.want[kMe]===true),star=!!(x.star&&x.star[kMe]===true),who=marks(x.want);
    h+='<div class="tpd-kidea"><div class="tpd-kt">'+esc(x.t)+'</div>'
      +(who.length?'<div class="tpd-kwho">'+who.map(w=>esc(nameOf(c,w))+(x.star&&x.star[w]===true?' ⭐':'')).join(' · ')+'</div>':'')
      +'<div class="tpd-kacts"><button class="tpd-kbtn'+(mine?' on':'')+'" onclick="tpdKMe('+qa(x.id)+')">✋ '+(mine?'I want this ✓':'Me too')+'</button>'
      +'<button class="tpd-kbtn star'+(star?' on':'')+'" aria-label="Star" onclick="tpdKStar('+qa(x.id)+')">'+(star?'⭐':'☆')+'</button>'
      +(kCanRemove(x,kMe)?(kAsk===x.id?'<button class="tpd-kbtn del" onclick="tpdKDel('+qa(x.id)+')">Take it off?</button>':'<button class="tpd-kbtn del" aria-label="Take my idea off" onclick="tpdKDel('+qa(x.id)+')">✕</button>'):'')
      +'</div></div>';});
  if(!L.length)h+='<div class="tpd-sub">Nothing yet — what would you like to do in the car?</div>';
  const mineN=L.filter(x=>x.by===kMe).length;
  if(kAdd!==null)h+='<div class="tpd-kadd"><input id="tpd-k-add" class="tpd-in" maxlength="'+TPD_IDEA_T+'" placeholder="Type your idea" value="'+esc(kAdd)+'" oninput="tpdKSet(this.value)" onkeydown="if(event.key===\'Enter\')tpdKAdd()">'
    +'<div class="tpd-line end"><button class="tpd-btn" onclick="tpdKCancel()">Cancel</button><button class="tpd-btn go" onclick="tpdKAdd()">Add</button></div></div>';
  else if(mineN<TPD_KID_MAX)h+='<button class="tpd-add" onclick="tpdKNew()">＋ My idea</button>';
  return h;
}
function kDraw(){
  if(!kEl)return;
  if(!kLoaded()){kEl.innerHTML="";return;}
  kEl.innerHTML=kidHtml();
}
// the kid's door: ONE update, refused whole unless every path is their own idea / ✋ / ⭐ under trips/car/<this trip>
function kidOk(p,v){
  if(!kCtx||!kidOkCtx(kCtx))return false;
  const m=/^trips\/car\/([A-Za-z0-9_-]{1,64})\/([A-Za-z0-9_-]{1,64})(?:\/(want|star)\/([A-Za-z0-9_-]{1,64}))?$/.exec(String(p));
  if(!m||m[1]!==kTid)return false;
  const cur=(kCar||{})[m[2]],has=!!cur&&typeof cur==="object";
  if(m[3]){if(m[4]!==kMe||!has||!(v===true||v===null))return false;
    return !(m[3]==="star"&&v===true&&!(cur.star&&cur.star[kMe]===true)&&kStars()>=TPD_STARS);}
  if(v===null)return kCanRemove(cur,kMe);
  if(has||!v||typeof v!=="object"||Array.isArray(v))return false;
  const K=Object.keys(v);if(K.some(k=>["t","by","want","ts"].indexOf(k)<0))return false;
  const w=v.want&&typeof v.want==="object"?Object.keys(v.want):[];
  return v.by===kMe&&typeof v.t==="string"&&!!v.t.trim()&&v.t.length<=TPD_IDEA_T&&w.length===1&&w[0]===kMe&&v.want[kMe]===true;
}
function kidPut(up){
  const P=Object.keys(up||{});
  if(!P.length||P.some(p=>!kidOk(p,up[p]))){if(P.length){try{console.warn("tripdrive: a kid's write was refused",P);}catch(e){}}return false;}
  P.forEach(p=>setIn(kCar,p.split("/").slice(3),up[p]));
  if(live())db.ref().update(up);
  return true;
}
function tpdKNew(){if(!kCtx)return;kAdd="";kMsg="";kDraw();setTimeout(()=>{try{const e=document.getElementById("tpd-k-add");if(e)e.focus();}catch(x){}},0);}
function tpdKSet(v){if(kAdd!==null)kAdd=String(v==null?"":v).slice(0,TPD_IDEA_T);}
function tpdKCancel(){kAdd=null;kMsg="";kDraw();}
function tpdKAdd(){
  if(!kCtx||kAdd===null)return;const t=String(kAdd).trim().replace(/\s+/g," ").slice(0,TPD_IDEA_T);if(!t)return;
  if(kIdeas().some(x=>String(x.t).trim().toLowerCase()===t.toLowerCase())){kMsg="That one is on the list already. Tap ✋ on it.";return kDraw();}
  if(kIdeas().filter(x=>x.by===kMe).length>=TPD_KID_MAX){kMsg="You added a lot! Take one off to add another.";return kDraw();}
  const id="k"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),rec={t,by:kMe,want:{[kMe]:true},ts:Date.now()};
  if(!kidPut({["trips/car/"+kTid+"/"+id]:rec})){kMsg="That didn’t work — try again.";return kDraw();}
  kAdd=null;kMsg="";toast("✋ On the list");kDraw();
}
function tpdKMe(id){   // ✋ me too — taking it back takes their ⭐ back too
  const x=kCar[id];if(!kCtx||!x)return;const b="trips/car/"+kTid+"/"+id+"/",on=!(x.want&&x.want[kMe]===true),up={[b+"want/"+kMe]:on?true:null};
  if(!on&&x.star&&x.star[kMe]===true)up[b+"star/"+kMe]=null;
  kMsg="";kAsk=null;kidPut(up);kDraw();
}
function tpdKStar(id){   // ⭐ — three per trip; a star also says "me too"
  const x=kCar[id];if(!kCtx||!x)return;const b="trips/car/"+kTid+"/"+id+"/",up={};
  if(x.star&&x.star[kMe]===true)up[b+"star/"+kMe]=null;
  else{if(kStars()>=TPD_STARS){kMsg="All "+TPD_STARS+" of your stars are out. Tap a ⭐ to take one back first.";kAsk=null;return kDraw();}
    up[b+"star/"+kMe]=true;if(!(x.want&&x.want[kMe]===true))up[b+"want/"+kMe]=true;}
  kMsg="";kAsk=null;kidPut(up);kDraw();
}
function tpdKDel(id){   // a kiosk can't show confirm(): the second tap is the yes
  const x=kCar[id];if(!kCtx||!kCanRemove(x,kMe))return;
  if(kAsk!==id){kAsk=id;return kDraw();}
  kAsk=null;kidPut({["trips/car/"+kTid+"/"+id]:null});kDraw();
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
+'.tpd-gasbtn{margin-left:8px}.tpd-gasok{margin-left:8px;font-weight:800;color:#2B7A78}.tpd-gasmsg{margin-left:8px;color:#8A5A00;font-size:13px}'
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
// Drive B — the car plan, bags, snacks (grown-ups)
+'.tpd-cday{font-family:\'Fraunces\',serif;font-weight:700;font-size:14.5px;margin:10px 0 2px}'
+'.tpd-gap{border-left:3px solid #cbd5e1;padding:4px 0 6px 10px;margin:6px 0}.tpd-gh{font-size:12.5px;color:#334155}'
+'.tpd-part{background:#f8fafc;border-radius:10px;padding:6px 8px;margin:5px 0}.tpd-pt2{display:flex;align-items:center;gap:6px;justify-content:space-between}'
+'.tpd-ptime{font-size:12px;font-weight:800;color:#475569}.tpd-dos{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:4px;font-size:13px}'
+'.tpd-do b{font-weight:800}.tpd-plan{width:100%;padding:8px;border-radius:10px;border:1.5px dashed #99d5d0;background:#fff;color:#2B7A78;font-weight:800;cursor:pointer;font-family:inherit;font-size:13px;margin-top:4px}'
+'.tpd-bset{font-weight:800;font-size:12.5px;margin:9px 0 3px}.tpd-bank{display:flex;flex-direction:column;gap:4px}'
+'.tpd-idea{text-align:left;padding:7px 10px;border-radius:9px;border:1.5px solid #e2e8f0;background:#fff;font-size:13px;cursor:pointer;font-family:inherit}'
+'.tpd-row{display:flex;align-items:center;gap:6px;padding:5px 0;border-top:1px solid #f1f5f9;font-size:13px}.tpd-rt{flex:1;min-width:0}.tpd-rt.have{color:#94a3b8;text-decoration:line-through}'
+'.tpd-bag{border:1.5px solid #e2e8f0;border-radius:10px;padding:6px 9px;margin:6px 0}.tpd-tick{font-size:12.5px;font-weight:700;display:flex;align-items:center;gap:4px}'
+'.tpd-btn.sm{padding:5px 9px;font-size:12px}'
// the kids' road
+'.tpd-kid{padding:4px 2px 10px;font-family:\'DM Sans\',sans-serif;color:#0f172a}.tpd-kh{font-family:\'Fraunces\',serif;font-weight:700;font-size:19px;margin:12px 0 8px}'
+'.tpd-roadk{position:relative;padding-left:6px}.tpd-kpt{display:flex;align-items:center;gap:9px;padding:7px 0;position:relative;font-size:15px}'
+'.tpd-kdot{width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid #2B7A78;flex:0 0 auto}.tpd-kpt.past{opacity:.5}.tpd-kpt.past .tpd-kdot{background:#2B7A78}'
+'.tpd-kpt.here .tpd-kname{font-weight:800}.tpd-kem{font-size:20px}.tpd-kcar{margin-left:auto;background:#fef3c7;border-radius:99px;padding:3px 10px;font-weight:800;font-size:13px}'
+'.tpd-kinfo{background:#f0fdfa;border-radius:12px;padding:10px 12px;margin-top:8px;font-size:15px;line-height:1.6}.tpd-kbig{font-weight:800;font-size:17px}.tpd-know{font-weight:700}'
+'.tpd-kstars{font-size:22px;letter-spacing:2px;margin-bottom:8px}.tpd-kstars span{display:block;font-size:13px;font-weight:700;color:#475569;letter-spacing:0}'
+'.tpd-kidea{background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:9px 11px;margin:6px 0}.tpd-kt{font-weight:800;font-size:15px}.tpd-kwho{font-size:12.5px;color:#475569;margin-top:2px}'
+'.tpd-kacts{display:flex;gap:6px;margin-top:7px}.tpd-kbtn{padding:8px 12px;border-radius:10px;border:2px solid #cbd5e1;background:#fff;font-weight:800;font-size:14px;cursor:pointer;font-family:inherit}'
+'.tpd-kbtn.on{background:#2B7A78;border-color:#2B7A78;color:#fff}.tpd-kbtn.star{font-size:20px;padding:4px 12px}.tpd-kbtn.star.on{background:#fffbeb;border-color:#f59e0b;color:inherit}.tpd-kbtn.del{color:#64748b}'
+'.tpd-kadd{margin:8px 0}.tpd-kid.little .tpd-kpt{font-size:18px}.tpd-kid.little .tpd-kinfo{font-size:18px}.tpd-kid.little .tpd-kbtn{font-size:17px;padding:10px 14px}'
+'</style>';

Object.assign(window,{renderTripDrive,tripDriveLeave,tpdTab,tpdLegSet,tpdLastSet,tpdNew,tpdEdit,tpdSet,tpdKind,tpdCancel,tpdSave,tpdDel,tpdDelNo,tpdDelYes,
  tpdMove,tpdPasteOpen,tpdPasteTxt,tpdPasteRead,tpdPasteBack,tpdPasteClose,tpdPasteAdd,tpdPrint,
  tripDriveKidLeave,tpdCar,tpdCarWho,tpdCarKind,tpdCarSet,tpdCarBank,tpdCarKids,tpdIdea,tpdCarIdea,tpdCarDone,tpdCarSave,tpdCarClear,tpdSplit,tpdPartDel,tpdPartKeep,
  tpdHere,tpdPages,tpdGasMoney,tpdBagNew,tpdBagSet,tpdBagWhen,tpdBagDad,tpdBagDel,tpdRowAdd,tpdRowDel,tpdHave,tpdShop,tpdShopSame,tpdShopNo,
  tpdKNew,tpdKSet,tpdKCancel,tpdKAdd,tpdKMe,tpdKStar,tpdKDel});
window._tpdTest={data:()=>DR,setData:d=>{DR=clone(d)||{};dLoaded=true;},put,clock,orderOf,eff,noteText,stopLink,dayLinks,gasCost,gasBoth,parsePaste,pasteUp,
  durParse,timeParse,kindWord,at,dur,hm,printHtml,OK:TPD_OK,KINDS:TPD_KINDS,LEGS:TPD_LEGS,
  okPath,plan,hintsOf,ideasFor,doOf,kidOk,kidPut,kidRoad,kidHtml,kCanRemove,IDEAS:TPD_IDEAS,SETS:TPD_SETS,DO:TPD_DO,BAND:TPD_BAND,
  setNow:t=>{TPD_NOW=t==null?null:+t;},kid:()=>({el:kEl,tid:kTid,me:kMe,refs:kRefs.map(x=>x.p),car:kCar,here:kHere}),
  gasPlan,gas:()=>({gas:dGas,tried:dGasTried}),
  b:()=>({car:DC,here:DH,bags:DB,part:dPart,ask:dAsk,shopAsk:dShopAsk,refs:dX.map(x=>x.p)}),
  state:()=>({tid:dTid,leg:dLeg,edit:dEdit,paste:dPaste,listening:!!dRef,loaded:dLoaded,note:dNote}),
  reset:()=>{leave();DR={};DC={};DH=null;DB={};dTid=null;dLoaded=false;dEl=null;dCtx=null;dLeg="there";dEdit=null;dPaste=null;dNote="";dPart=null;dAsk=null;dShopAsk=null;dBagDel=null;dGas=null;dGasTried=false;tripDriveKidLeave();TPD_NOW=null;},
  draw};
})();

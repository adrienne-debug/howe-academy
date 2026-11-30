// 💰 Trip planner ▸ Money — TRIP slice 2 "Money A" (her ask 2026-11-30: a reusable Trip planner, first for a January park trip;
// design DESIGN_trip_planner_2026-11-30.md §2.4, §3.7, §3.14, §4). Loaded lazily by the trips shell (trips.js), which calls
// window.renderTripMoney(el, ctx) when the 💰 Money tab is opened. This file never touches index.html, the calendar or the roster.
//   ctx = {tid, trip, days:{start, end, home, n}, people:[{id, name, kind:"mom"|"dad"|"kid", band?}], role:"mom"|"dad"|"kid", me, redraw()}
// Data (design §3.14 — the ONLY places this file writes; put() refuses anything else):
//   trips/money/<tid>/cats/<cid>  {name, emoji, plan, set?:true, food?:true, order}
//                                 set  = money already paid or booked (stay, tickets) — kept out of "left to spend today"
//                                 food = counts in "Food by place" (pre-set on the meal / snack / grocery starters)
//   trips/spend/<tid>/<id>        {amt, cat, day:ISO, by, where?, kid?, note?}
//                                 "before we go" is worked out from day < days.start — never stored
//   trips/env/<tid>/… · trips/wants/<tid>/…  (kids' money — a later slice; allowed by put(), not written here yet)
// Rules (design §3.7 / §3.14): ＋ $ is two taps — type the amount, tap a kind (that tap saves; day = today, by = ctx.me).
// Every total is worked out fresh each draw; nothing but the plan rows and the entries is stored. Missed days are never called
// out; going past the plan is shown calmly (no red). Kids see nothing here (role "kid" draws nothing and reads nothing).
// Listeners on trips/money/<tid> and trips/spend/<tid> start when drawn and stop when the element is left (isConnected false
// at the next snapshot), when a different trip or element is drawn, or on window.tpmStop(). `?dryrun=1` writes nothing.
(function(){
"use strict";

// The usual kinds (generic — no family's places or bookings). [id, emoji, name, flags]
const TPM_STARTERS=[
  ["stay","🏨","Stay",{set:true}],
  ["tickets","🎟","Tickets",{set:true}],
  ["passes","⚡","Passes & extras",{}],
  ["gas","⛽","Gas",{}],
  ["parking","🅿️","Tolls & parking",{}],
  ["groceries","🛒","Groceries",{food:true}],
  ["quick","🍔","Quick meals",{food:true}],
  ["sitdown","🍽","Sit-down meals",{food:true}],
  ["snacks","🍦","Snacks & treats",{food:true}],
  ["souvenirs","🧸","Souvenirs",{}],
  ["prebuys","🛍","Before-we-go buys",{}],
  ["other","🧾","Other",{}]];
const TPM_PATH=/^trips\/(money|spend|env|wants)\/[^\/.#$\[\]]+(\/[^\/.#$\[\]]+)*$/;
const WD=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

let S={el:null,tid:null,ctx:null,money:{},spend:{},gotM:false,gotS:false,refs:[],sheet:null,amt:"",lastId:null,form:null,planEdit:false,all:false,dirty:false};

// ── little helpers ───────────────────────────────────────────────────────────
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function js(s){return esc(JSON.stringify(String(s==null?"":s)));}   // a safe string argument inside onclick="…"
function r2(n){return Math.round((+n||0)*100)/100;}
function money(n){n=r2(n);const neg=n<0,p=Math.abs(n).toFixed(2).split(".");return (neg?"−":"")+"$"+p[0].replace(/\B(?=(\d{3})+$)/g,",")+(p[1]==="00"?"":"."+p[1]);}   // cents only when not whole dollars
function num(v){v=String(v==null?"":v).replace(/[^0-9.]/g,"");if(v===""||isNaN(+v))return null;return r2(+v);}
function pad(n){return (n<10?"0":"")+n;}
function today(){if(typeof _todayStr==="function")return _todayStr();const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
function dry(){return typeof _dryRun==="function"&&!!_dryRun();}
function toast(m){try{if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}
function uid(){return "s"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function dayDiff(a,b){return Math.round((Date.parse(b+"T12:00:00Z")-Date.parse(a+"T12:00:00Z"))/864e5);}   // days from a to b
function dateLabel(iso){const d=new Date(iso+"T12:00:00Z");return isNaN(d)?String(iso||""):WD[d.getUTCDay()]+" "+MO[d.getUTCMonth()]+" "+d.getUTCDate();}
function days(){return (S.ctx&&S.ctx.days)||{};}
function isPre(e,D){D=D||days();return !!(D.start&&e&&e.day&&String(e.day)<D.start);}
function gone(){return !S.el||S.el.isConnected===false;}
function byEl(id){try{return typeof document!=="undefined"&&document.getElementById?document.getElementById(id):null;}catch(e){return null;}}
function fieldVal(id,fallback){const f=byEl(id);return f&&typeof f.value==="string"&&f.value!==""?f.value:fallback;}

// ── the one way this file writes ─────────────────────────────────────────────
function okPath(p){return typeof p==="string"&&TPM_PATH.test(p);}
// put(up): ONE multi-path update. Refused (false, nothing written, nothing changed) unless every path is under trips/money,
// trips/spend, trips/env or trips/wants. Written only when db && !_dryRun(); the page still shows the change locally either way.
function put(up){
  const keys=Object.keys(up||{});
  if(!keys.length||!keys.every(okPath))return false;
  apply(up);
  if(typeof db==="undefined"||!db||dry())return false;
  db.ref().update(up);
  return true;
}
function apply(up){   // mirror a write into what this page holds, so it answers at once (and in dry-run)
  Object.keys(up).forEach(p=>{
    const seg=p.split("/");if(seg[2]!==S.tid)return;
    const top=seg[1]==="money"?S.money:seg[1]==="spend"?S.spend:null;if(!top)return;
    let o=top;for(let i=3;i<seg.length-1;i++){if(!o[seg[i]]||typeof o[seg[i]]!=="object")o[seg[i]]={};o=o[seg[i]];}
    const k=seg[seg.length-1],v=up[p];
    if(seg.length===3){if(seg[1]==="money")S.money=v||{};else S.spend=v||{};return;}
    if(v===null||v===undefined)delete o[k];else o[k]=JSON.parse(JSON.stringify(v));
  });
}

// ── what's there ─────────────────────────────────────────────────────────────
function cats(){const c=(S.money&&S.money.cats)||{};return Object.keys(c).filter(k=>c[k]&&typeof c[k]==="object").map(id=>Object.assign({id},c[id]))
  .sort((x,y)=>(+x.order||0)-(+y.order||0)||String(x.name||"").localeCompare(String(y.name||"")));}
function entries(){const s=S.spend||{};return Object.keys(s).filter(k=>s[k]&&typeof s[k]==="object"&&+s[k].amt).map(id=>Object.assign({id},s[id]));}
function catName(C,cid){const c=C.find(x=>x.id===cid);return c?(c.emoji?c.emoji+" ":"")+(c.name||"Kind"):"🧾 Kind removed";}
function personName(id){const P=(S.ctx&&S.ctx.people)||[];const p=P.find(x=>x.id===id);return p?p.name:"";}

// ── the sums (all worked out fresh; never stored) ────────────────────────────
function sums(C,E,D,t){
  const by={};C.forEach(c=>{by[c.id]=c;});
  const r={plan:0,spent:0,pre:0,on:0,freePlan:0,freeSpent:0,freeBefore:0,freeToday:0,byCat:{},removed:0};
  C.forEach(c=>{const p=+c.plan||0;r.plan+=p;if(!c.set)r.freePlan+=p;r.byCat[c.id]=0;});
  E.forEach(e=>{const v=+e.amt||0,c=by[e.cat];r.spent+=v;
    if(isPre(e,D))r.pre+=v;else r.on+=v;
    if(c)r.byCat[c.id]+=v;else r.removed+=v;
    if(!c||!c.set){r.freeSpent+=v;if(e.day===t)r.freeToday+=v;else r.freeBefore+=v;}});
  Object.keys(r).forEach(k=>{if(typeof r[k]==="number")r[k]=r2(r[k]);});Object.keys(r.byCat).forEach(k=>{r.byCat[k]=r2(r.byCat[k]);});
  return r;
}
// Left to spend today (from the first trip day): the money not yet spent and not already paid/booked (kinds not `set`), shared
// over the days left including today — today's share = (plans not set − spending in kinds not set before today) ÷ days left;
// left today = that share − what was spent today in kinds not set. At the start of a day (nothing spent yet) this is exactly
// (plans not set − spending not set) ÷ days left; a purchase today then comes off today's number dollar for dollar.
function leftToday(C,E,D,t){
  const s=sums(C,E,D,t);
  if(!D||!D.start||t<D.start)return {phase:"before",pre:s.pre,plan:s.plan,spent:s.spent,toGo:D&&D.start?dayDiff(t,D.start):null};
  if(D.end&&t>D.end)return {phase:"after",plan:s.plan,spent:s.spent};
  const n=dayDiff(t,D.end||t)+1;
  const share=r2((s.freePlan-s.freeBefore)/n);
  return {phase:"on",n,share,left:r2(share-s.freeToday),spentToday:s.freeToday,plan:s.plan,spent:s.spent};
}
function placeKey(w){return String(w||"").trim().toLowerCase();}
function byPlace(C,E){   // food kinds only, grouped by where (first spelling wins), biggest first
  const food={};C.forEach(c=>{if(c.food)food[c.id]=1;});const m={},order=[];
  E.forEach(e=>{if(!food[e.cat])return;const k=placeKey(e.where);if(!m[k]){m[k]={where:String(e.where||"").trim(),amt:0,n:0};order.push(k);}m[k].amt+=+e.amt||0;m[k].n++;});
  return order.map(k=>Object.assign(m[k],{amt:r2(m[k].amt)})).sort((a,b)=>b.amt-a.amt||(a.where?0:1)-(b.where?0:1));
}
function byDay(C,E,D){   // only days that have spending (missed days are never shown)
  const food={};C.forEach(c=>{if(c.food)food[c.id]=1;});const m={};
  E.forEach(e=>{const d=String(e.day||"");if(!d)return;const x=m[d]||(m[d]={day:d,amt:0,food:0,n:0,pre:isPre(e,D)});x.amt+=+e.amt||0;if(food[e.cat])x.food+=+e.amt||0;x.n++;});
  return Object.keys(m).sort().map(d=>Object.assign(m[d],{amt:r2(m[d].amt),food:r2(m[d].food)}));
}
function places(E){   // learned from this trip's earlier entries: most used first, then most recent
  const m={};E.slice().sort((a,b)=>String(a.day).localeCompare(String(b.day))||String(a.id).localeCompare(String(b.id))).forEach((e,i)=>{
    const w=String(e.where||"").trim();if(!w)return;const k=placeKey(w);const x=m[k]||(m[k]={where:w,n:0,last:0});x.n++;x.last=i;});
  return Object.keys(m).map(k=>m[k]).sort((a,b)=>b.n-a.n||b.last-a.last).slice(0,8).map(x=>x.where);
}

// ── listeners ────────────────────────────────────────────────────────────────
function stop(){
  S.refs.forEach(p=>{try{p[0].off("value",p[1]);}catch(e){}});
  S.refs=[];S.el=null;S.tid=null;S.money={};S.spend={};S.gotM=S.gotS=false;S.sheet=null;S.form=null;S.lastId=null;S.amt="";S.planEdit=false;S.all=false;S.dirty=false;
}
function start(tid){
  if(typeof db==="undefined"||!db){S.gotM=S.gotS=true;return;}
  const rm=db.ref("trips/money/"+tid),rs=db.ref("trips/spend/"+tid);
  const fm=snap=>{if(S.tid!==tid)return;if(gone()){stop();return;}S.money=(snap&&snap.val&&snap.val())||{};S.gotM=true;later();};
  const fs=snap=>{if(S.tid!==tid)return;if(gone()){stop();return;}S.spend=(snap&&snap.val&&snap.val())||{};S.gotS=true;later();};
  rm.on("value",fm);rs.on("value",fs);S.refs.push([rm,fm],[rs,fs]);
}
function later(){if(S.sheet){S.dirty=true;return;}draw();}   // never redraw over a half-typed sheet; it draws when closed

function renderTripMoney(el,ctx){
  if(!el)return;
  if(!ctx||!ctx.tid||(ctx.role!=="mom"&&ctx.role!=="dad")){   // kids' money is its own later slice: nothing here for a kid
    stop();el.innerHTML="";return;}
  style();
  if(S.el!==el||S.tid!==ctx.tid){stop();S.el=el;S.tid=ctx.tid;S.ctx=ctx;start(ctx.tid);}
  S.ctx=ctx;draw();
}

// ── drawing ──────────────────────────────────────────────────────────────────
function bar(spent,plan){
  const over=plan>0&&spent>plan,pct=plan>0?Math.min(100,Math.round(spent/plan*100)):(spent>0?100:0);
  return '<div class="tpm-bar"><i class="'+(over?"over":"")+'" style="width:'+pct+'%"></i></div>';
}
function head(L){
  if(L.phase==="before")return '<div class="tpm-hero"><div class="tpm-hl">Before we go so far</div><div class="tpm-big">'+money(L.pre)+'</div>'+
    (L.toGo>0?'<div class="tpm-sub">'+L.toGo+(L.toGo===1?" day":" days")+' until the trip</div>':"")+'</div>';
  if(L.phase==="after")return '<div class="tpm-hero"><div class="tpm-hl">The trip is done</div><div class="tpm-big">'+money(L.spent)+'</div><div class="tpm-sub">spent of '+money(L.plan)+' planned</div></div>';
  const left=L.left>0?L.left:0;
  return '<div class="tpm-hero"><div class="tpm-hl">Left to spend today</div><div class="tpm-big">'+money(left)+'</div>'+
    '<div class="tpm-sub">'+(L.left<0?"Today went "+money(-L.left)+" past its share — it's spread over the days left. ":"")+
    (L.n===1?"Last day":L.n+" days left, today too")+' · today\'s share '+money(L.share>0?L.share:0)+'</div></div>';
}
function page(){
  const t=today(),D=days(),C=cats(),E=entries();
  if(!S.gotM||!S.gotS)return '<div class="tpm"><div class="tpm-empty">Loading money…</div></div>';
  const s=sums(C,E,D,t),L=leftToday(C,E,D,t);
  let h='<div class="tpm">';
  h+='<button class="tpm-add" onclick="tpmAdd()">＋ $</button>';
  h+=head(L);
  h+='<div class="tpm-two"><div><div class="tpm-hl">Before we go</div><b>'+money(s.pre)+'</b></div><div><div class="tpm-hl">On the trip</div><b>'+money(s.on)+'</b></div></div>';
  if(!C.length){
    h+='<div class="tpm-card"><div class="tpm-h">The plan</div><p class="tpm-p">Make a row for each kind of spending, each with the money you plan for it.</p>'+
      '<button class="tpm-btn wide" onclick="tpmStarter()">Start with the usual kinds</button>'+
      '<button class="tpm-btn ghost wide" onclick="tpmPlan()">Make my own</button>'+(S.planEdit?planEditor(C):"")+'</div>';
  }else{
    h+='<div class="tpm-card"><div class="tpm-row"><div class="tpm-h">Spent of planned</div><button class="tpm-link" onclick="tpmPlan()">'+(S.planEdit?"✓ Done":"✏️ Change the plan")+'</button></div>';
    h+='<div class="tpm-tot"><b>'+money(s.spent)+'</b> of '+money(s.plan)+(s.spent>s.plan&&s.plan>0?' · '+money(s.spent-s.plan)+' past the plan':s.plan>0?' · '+money(s.plan-s.spent)+' to go':'')+'</div>'+bar(s.spent,s.plan);
    if(S.planEdit)h+=planEditor(C);
    else{
      h+='<div class="tpm-kinds">';
      C.forEach(c=>{const sp=s.byCat[c.id]||0,p=+c.plan||0;
        h+='<div class="tpm-kind"><div class="tpm-row"><span>'+esc((c.emoji?c.emoji+" ":"")+(c.name||"Kind"))+(c.set?' <small class="tpm-tag">🔒 paid or booked</small>':"")+'</span>'+
          '<span class="tpm-amt">'+money(sp)+' <small>of '+money(p)+'</small></span></div>'+bar(sp,p)+
          (p>0&&sp>p?'<div class="tpm-note">'+money(sp-p)+' past the plan</div>':'')+'</div>';});
      if(s.removed)h+='<div class="tpm-kind"><div class="tpm-row"><span>🧾 Kind removed</span><span class="tpm-amt">'+money(s.removed)+'</span></div></div>';
      h+='</div>';
    }
    h+='</div>';
  }
  const P=byPlace(C,E);
  if(P.length){h+='<div class="tpm-card"><div class="tpm-h">🍽 Food by place</div>';
    P.forEach(x=>{h+='<div class="tpm-line"><span>'+esc(x.where||"No place given")+' <small>'+x.n+(x.n===1?" time":" times")+'</small></span><b>'+money(x.amt)+'</b></div>';});h+='</div>';}
  const Y=byDay(C,E,D);
  if(Y.length){h+='<div class="tpm-card"><div class="tpm-h">📅 By day</div>';
    const pre=Y.filter(y=>y.pre),on=Y.filter(y=>!y.pre);
    if(pre.length){const a=r2(pre.reduce((x,y)=>x+y.amt,0)),f=r2(pre.reduce((x,y)=>x+y.food,0));
      h+='<div class="tpm-line"><span>Before we go</span><span><b>'+money(a)+'</b>'+(f?' <small>food '+money(f)+'</small>':'')+'</span></div>';}
    on.forEach(y=>{const n=D.start?dayDiff(D.start,y.day)+1:0;
      h+='<div class="tpm-line"><span>'+(n>0&&(!D.end||y.day<=D.end)?"Day "+n+" · ":"")+esc(dateLabel(y.day))+'</span><span><b>'+money(y.amt)+'</b>'+(y.food?' <small>food '+money(y.food)+'</small>':'')+'</span></div>';});
    h+='</div>';}
  if(E.length){
    const R=E.slice().sort((a,b)=>String(b.day).localeCompare(String(a.day))||String(b.id).localeCompare(String(a.id)));
    const show=S.all?R:R.slice(0,8);
    h+='<div class="tpm-card"><div class="tpm-h">Spending <small>(tap to change)</small></div>';
    show.forEach(e=>{const who=personName(e.by),kid=e.kid?personName(e.kid):"";
      h+='<button class="tpm-ent" onclick="tpmEdit('+js(e.id)+')"><span><b>'+money(e.amt)+'</b> '+esc(catName(C,e.cat))+
        '<small>'+esc(dateLabel(e.day))+(isPre(e,D)?" · before we go":"")+(e.where?" · "+esc(e.where):"")+(kid?" · for "+esc(kid):"")+(who?" · "+esc(who):"")+(e.note?" · "+esc(e.note):"")+'</small></span><span class="tpm-chev">›</span></button>';});
    if(R.length>8)h+='<button class="tpm-link" onclick="tpmAll()">'+(S.all?"Show fewer":"Show all "+R.length)+'</button>';
    h+='</div>';
  }
  return h+'</div>';
}
function planEditor(C){
  let h='<div class="tpm-ped">';
  C.forEach(c=>{const id=js(c.id);
    h+='<div class="tpm-prow"><div class="tpm-row">'+
      '<input class="tpm-emo" value="'+esc(c.emoji||"")+'" aria-label="Emoji" onchange="tpmCat('+id+',&quot;emoji&quot;,this.value)">'+
      '<input class="tpm-nm" value="'+esc(c.name||"")+'" aria-label="Name" onchange="tpmCat('+id+',&quot;name&quot;,this.value)">'+
      '<input class="tpm-pl" inputmode="decimal" value="'+esc(c.plan?r2(c.plan):"")+'" placeholder="$0" aria-label="Planned" onchange="tpmCat('+id+',&quot;plan&quot;,this.value)">'+
      '</div><div class="tpm-row tpm-flags">'+
      '<label><input type="checkbox"'+(c.set?" checked":"")+' onchange="tpmCat('+id+',&quot;set&quot;,this.checked)"> 🔒 Paid or booked</label>'+
      '<label><input type="checkbox"'+(c.food?" checked":"")+' onchange="tpmCat('+id+',&quot;food&quot;,this.checked)"> 🍽 Food</label>'+
      '<button class="tpm-x" onclick="tpmCatDel('+id+')" aria-label="Remove">🗑</button></div></div>';});
  h+='<div class="tpm-row tpm-newcat"><input id="tpm-newcat" placeholder="Add a kind (like Pool day)"><button class="tpm-btn" onclick="tpmCatAdd()">＋ Add</button></div>';
  h+='<p class="tpm-p small">🔒 Paid or booked = money already promised (a stay, tickets). It counts in the plan but not in "left to spend today".</p>';
  return h+'</div>';
}
function sheet(){
  if(!S.sheet)return "";
  const C=cats(),E=entries();let h='<div class="tpm-back" onclick="tpmClose()"></div><div class="tpm-sheet" role="dialog">';
  if(S.sheet==="add"){
    h+='<div class="tpm-row"><div class="tpm-h">How much?</div><button class="tpm-x" onclick="tpmClose()" aria-label="Close">✕</button></div>'+
      '<div class="tpm-amtwrap"><span>$</span><input id="tpm-amt" class="tpm-amtin" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="'+esc(S.amt)+'" oninput="tpmAmt(this.value)"></div>'+
      '<div class="tpm-h small">Then tap what it was for</div>';
    if(!C.length)h+='<p class="tpm-p">There are no kinds yet.</p><button class="tpm-btn wide" onclick="tpmStarter()">Start with the usual kinds</button>';
    else{h+='<div class="tpm-chips">';C.forEach(c=>{h+='<button class="tpm-chip" onclick="tpmPick('+js(c.id)+')">'+esc((c.emoji?c.emoji+" ":"")+(c.name||"Kind"))+'</button>';});h+='</div>';}
  }else if(S.sheet==="after"){
    const e=(S.spend||{})[S.lastId];
    if(!e){S.sheet=null;return "";}
    h+='<div class="tpm-row"><div class="tpm-h">✓ Saved '+money(e.amt)+' · '+esc(catName(C,e.cat))+'</div><button class="tpm-x" onclick="tpmClose()" aria-label="Close">✕</button></div>';
    h+='<div class="tpm-h small">Where? <small>(if you like)</small></div><div class="tpm-chips wrap">';
    places(E.filter(x=>x.id!==S.lastId)).forEach(w=>{const on=placeKey(w)===placeKey(e.where);h+='<button class="tpm-chip sm'+(on?" on":"")+'" onclick="tpmWhere('+js(w)+')">'+esc(w)+'</button>';});
    h+='</div><div class="tpm-row tpm-newcat"><input id="tpm-where" placeholder="A new place" value="'+esc(e.where&&!places(E.filter(x=>x.id!==S.lastId)).some(w=>placeKey(w)===placeKey(e.where))?e.where:"")+'"><button class="tpm-btn" onclick="tpmWhereNew()">Add</button></div>'+
      '<input id="tpm-note" class="tpm-in" placeholder="A note (if you like)" value="'+esc(e.note||"")+'" onchange="tpmNote(this.value)">'+
      '<div class="tpm-row tpm-foot"><button class="tpm-btn ghost" onclick="tpmUndo()">↩ Undo</button><button class="tpm-btn ghost" onclick="tpmAdd()">＋ Another</button><button class="tpm-btn" onclick="tpmDone()">Done</button></div>';
  }else if(S.sheet==="edit"&&S.form){
    const f=S.form;
    h+='<div class="tpm-row"><div class="tpm-h">Change this</div><button class="tpm-x" onclick="tpmClose()" aria-label="Close">✕</button></div>'+
      '<div class="tpm-amtwrap"><span>$</span><input id="tpm-e-amt" class="tpm-amtin" type="text" inputmode="decimal" value="'+esc(f.amt)+'" oninput="tpmF(&quot;amt&quot;,this.value)"></div><div class="tpm-chips">';
    C.forEach(c=>{h+='<button class="tpm-chip sm'+(c.id===f.cat?" on":"")+'" onclick="tpmF(&quot;cat&quot;,'+js(c.id)+',1)">'+esc((c.emoji?c.emoji+" ":"")+(c.name||"Kind"))+'</button>';});
    if(f.cat&&!C.some(c=>c.id===f.cat))h+='<button class="tpm-chip sm on">🧾 Kind removed</button>';
    h+='</div><label class="tpm-lab">Day <input id="tpm-e-day" class="tpm-in" type="date" value="'+esc(f.day||"")+'" onchange="tpmF(&quot;day&quot;,this.value)"></label>'+
      '<label class="tpm-lab">Where <input id="tpm-e-where" class="tpm-in" list="tpm-places" value="'+esc(f.where||"")+'" oninput="tpmF(&quot;where&quot;,this.value)"></label>'+
      '<datalist id="tpm-places">'+places(E).map(w=>'<option value="'+esc(w)+'">').join("")+'</datalist>'+
      '<label class="tpm-lab">Note <input id="tpm-e-note" class="tpm-in" value="'+esc(f.note||"")+'" oninput="tpmF(&quot;note&quot;,this.value)"></label>'+
      '<div class="tpm-row tpm-foot"><button class="tpm-btn ghost" onclick="tpmEditDel()">🗑 Delete</button><button class="tpm-btn" onclick="tpmEditSave()">Save</button></div>';
  }
  return h+'</div>';
}
function draw(){
  if(!S.el)return;
  if(gone()){stop();return;}
  S.dirty=false;
  S.el.innerHTML=page()+sheet();
}
function focus(id){try{const f=byEl(id);if(f&&f.focus)setTimeout(()=>{try{f.focus();}catch(e){}},30);}catch(e){}}

// ── handlers ─────────────────────────────────────────────────────────────────
function base(){return "trips/spend/"+S.tid+"/";}
function cbase(){return "trips/money/"+S.tid+"/cats/";}
function tpmAdd(){if(!S.tid)return;S.sheet="add";S.amt="";S.lastId=null;S.form=null;draw();focus("tpm-amt");}
function tpmAmt(v){S.amt=String(v==null?"":v);}
// The second tap: saves exactly one record. day = today, by = who is using the page.
function tpmPick(cid){
  if(S.sheet!=="add"||!S.tid)return false;
  const v=num(fieldVal("tpm-amt",S.amt));
  if(!(v>0)){toast("Type the amount first");focus("tpm-amt");return false;}
  if(!cats().some(c=>c.id===cid))return false;
  const id=uid(),me=(S.ctx&&(S.ctx.me||S.ctx.role))||"";
  const rec={amt:v,cat:cid,day:today(),by:me};
  put({[base()+id]:rec});
  S.lastId=id;S.amt="";S.sheet="after";draw();
  return id;
}
function tpmWhere(w){
  if(!S.lastId||!(S.spend||{})[S.lastId])return;
  w=String(w==null?"":w).trim().slice(0,60);
  const cur=String(S.spend[S.lastId].where||"");
  put({[base()+S.lastId+"/where"]:w&&placeKey(w)!==placeKey(cur)?w:null});   // tapping the chosen place again clears it
  draw();
}
function tpmWhereNew(){const w=String(fieldVal("tpm-where","")).trim();if(!w){focus("tpm-where");return;}
  if(!S.lastId||!(S.spend||{})[S.lastId])return;put({[base()+S.lastId+"/where"]:w.slice(0,60)});draw();}
function tpmNote(v){
  if(!S.lastId||!(S.spend||{})[S.lastId])return;
  v=String(v==null?"":v).trim().slice(0,200);
  if(v===String(S.spend[S.lastId].note||""))return;
  put({[base()+S.lastId+"/note"]:v||null});
}
function tpmDone(){const n=byEl("tpm-note");if(n&&typeof n.value==="string")tpmNote(n.value);tpmClose();}
function tpmUndo(){if(S.lastId&&(S.spend||{})[S.lastId])put({[base()+S.lastId]:null});S.lastId=null;tpmClose();}
function tpmClose(){S.sheet=null;S.form=null;S.amt="";draw();}
function tpmEdit(id){const e=(S.spend||{})[id];if(!e)return;S.form=Object.assign({id},JSON.parse(JSON.stringify(e)));S.sheet="edit";draw();}
function tpmF(k,v,redraw){if(!S.form)return;S.form[k]=v;if(redraw)draw();}
function tpmEditSave(){
  const f=S.form;if(!f||!S.tid)return false;
  const orig=(S.spend||{})[f.id];if(!orig){tpmClose();return false;}
  const v=num(fieldVal("tpm-e-amt",f.amt));if(!(v>0)){toast("Type the amount");focus("tpm-e-amt");return false;}
  const day=String(fieldVal("tpm-e-day",f.day)||orig.day||today());
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)){toast("Pick a day");return false;}
  const rec=Object.assign({},orig,{amt:v,cat:f.cat||orig.cat,day});
  const where=String(fieldVal("tpm-e-where",f.where||"")).trim().slice(0,60),note=String(fieldVal("tpm-e-note",f.note||"")).trim().slice(0,200);
  if(where)rec.where=where;else delete rec.where;
  if(note)rec.note=note;else delete rec.note;
  delete rec.pre;   // before / on the trip is worked out from the day, never stored
  put({[base()+f.id]:rec});
  tpmClose();return true;
}
function tpmEditDel(){
  const f=S.form;if(!f)return false;const orig=(S.spend||{})[f.id];if(!orig){tpmClose();return false;}
  if(typeof confirm==="function"&&!confirm("Delete this "+money(orig.amt)+"?"))return false;
  put({[base()+f.id]:null});tpmClose();return true;
}
function tpmAll(){S.all=!S.all;draw();}
function tpmPlan(){S.planEdit=!S.planEdit;draw();}
function tpmStarter(){
  if(!S.tid||cats().length)return false;
  const up={};TPM_STARTERS.forEach((s,i)=>{const r={name:s[2],emoji:s[1],plan:0,order:i};if(s[3].set)r.set=true;if(s[3].food)r.food=true;up[cbase()+s[0]]=r;});
  put(up);if(!S.sheet)S.planEdit=true;draw();return true;   // from the ＋ $ sheet: the chips appear and the sheet stays open
}
function tpmCat(cid,k,v){
  const c=((S.money||{}).cats||{})[cid];if(!c)return false;let val;
  if(k==="name"){val=String(v==null?"":v).trim().slice(0,40);if(!val){draw();return false;}}
  else if(k==="emoji")val=String(v==null?"":v).trim().slice(0,8);
  else if(k==="plan"){const n=num(v);val=n==null?0:n;}
  else if(k==="set"||k==="food")val=v?true:null;
  else return false;
  put({[cbase()+cid+"/"+k]:val});draw();return true;
}
function tpmCatAdd(){
  const name=String(fieldVal("tpm-newcat","")).trim().slice(0,40);if(!name){focus("tpm-newcat");return false;}
  const C=cats(),order=C.reduce((m,c)=>Math.max(m,+c.order||0),-1)+1,id="c"+uid().slice(1);
  put({[cbase()+id]:{name,emoji:"🧾",plan:0,order}});draw();return id;
}
function tpmCatDel(cid){
  const c=((S.money||{}).cats||{})[cid];if(!c)return false;
  const n=entries().filter(e=>e.cat===cid).length;
  if(typeof confirm==="function"&&!confirm("Remove "+(c.name||"this kind")+"?"+(n?" Its "+n+(n===1?" entry stays":" entries stay")+" in the totals as \"Kind removed\".":"")))return false;
  put({[cbase()+cid]:null});draw();return true;
}
function tpmStop(){stop();}

// ── looks: phone width first, big targets, calm colours (no red) ─────────────
const TPM_CSS=`
.tpm{max-width:560px;margin:0 auto;padding:8px 12px 96px;font-size:16px;color:#1e293b}
.tpm small{color:#64748b;font-weight:400}
.tpm-add{display:block;width:100%;min-height:64px;font-size:28px;font-weight:800;border:0;border-radius:18px;background:#0f766e;color:#fff;margin:4px 0 12px;box-shadow:0 2px 8px #0f766e44;cursor:pointer}
.tpm-hero{background:#ecfeff;border:1px solid #a5f3fc;border-radius:16px;padding:14px 16px;margin-bottom:10px;text-align:center}
.tpm-hl{font-size:13px;color:#475569;font-weight:600}
.tpm-big{font-size:40px;font-weight:800;color:#0f172a;line-height:1.15}
.tpm-sub{font-size:13px;color:#475569}
.tpm-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}
.tpm-two>div{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:10px 12px}
.tpm-two b{font-size:20px}
.tpm-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:12px 14px;margin-bottom:10px}
.tpm-h{font-weight:800;font-size:17px;margin-bottom:6px}
.tpm-h.small{font-size:14px;margin:12px 0 6px}
.tpm-p{margin:4px 0 10px;color:#475569}.tpm-p.small{font-size:13px;margin-top:10px}
.tpm-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.tpm-tot{margin:2px 0 6px}
.tpm-bar{height:10px;background:#f1f5f9;border-radius:6px;overflow:hidden;margin:4px 0}
.tpm-bar i{display:block;height:100%;background:#14b8a6;border-radius:6px}
.tpm-bar i.over{background:#a78bfa}
.tpm-kinds{margin-top:10px}
.tpm-kind{padding:6px 0;border-top:1px solid #f1f5f9}
.tpm-amt{white-space:nowrap;font-weight:700}
.tpm-tag{font-size:12px}
.tpm-note{font-size:13px;color:#6d28d9}
.tpm-line{display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid #f1f5f9}
.tpm-line small{margin-left:4px}
.tpm-ent{display:flex;width:100%;justify-content:space-between;align-items:center;text-align:left;background:none;border:0;border-top:1px solid #f1f5f9;padding:10px 0;font:inherit;color:inherit;cursor:pointer;min-height:48px}
.tpm-ent small{display:block;font-size:13px}
.tpm-chev{color:#94a3b8;font-size:22px}
.tpm-link{background:none;border:0;color:#0f766e;font-weight:700;font-size:15px;padding:8px 0;cursor:pointer}
.tpm-btn{min-height:48px;padding:0 16px;border-radius:12px;border:0;background:#0f766e;color:#fff;font-weight:700;font-size:16px;cursor:pointer}
.tpm-btn.ghost{background:#f1f5f9;color:#0f172a}
.tpm-btn.wide{display:block;width:100%;margin-top:8px}
.tpm-x{background:none;border:0;font-size:20px;min-width:44px;min-height:44px;cursor:pointer}
.tpm-empty{padding:40px;text-align:center;color:#64748b}
.tpm-ped{margin-top:10px}
.tpm-prow{border-top:1px solid #f1f5f9;padding:8px 0}
.tpm-prow input:not([type=checkbox]),.tpm-newcat input,.tpm-in{min-height:44px;border:1px solid #cbd5e1;border-radius:10px;padding:0 10px;font-size:16px;box-sizing:border-box}
.tpm-emo{width:52px;text-align:center}.tpm-nm{flex:1;min-width:0}.tpm-pl{width:92px;text-align:right}
.tpm-flags{justify-content:flex-start;gap:14px;font-size:14px;margin-top:4px}.tpm-flags .tpm-x{margin-left:auto}
.tpm-newcat{margin-top:10px}.tpm-newcat input{flex:1;min-width:0}
.tpm-back{position:fixed;inset:0;background:#0f172a55;z-index:9000}
.tpm-sheet{position:fixed;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;max-height:90vh;overflow:auto;background:#fff;border-radius:20px 20px 0 0;
  padding:14px 16px calc(18px + env(safe-area-inset-bottom));z-index:9001;box-shadow:0 -6px 24px #0f172a33;box-sizing:border-box;color:#1e293b}
.tpm-amtwrap{display:flex;align-items:center;gap:6px;border:2px solid #0f766e;border-radius:14px;padding:4px 12px;margin:4px 0}
.tpm-amtwrap span{font-size:34px;font-weight:800;color:#0f766e}
.tpm-amtin{flex:1;min-width:0;border:0;outline:0;font-size:40px;font-weight:800;padding:4px 0;background:transparent;color:#0f172a}
.tpm-chips{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.tpm-chips.wrap{display:flex;flex-wrap:wrap}
.tpm-chip{min-height:54px;border:1px solid #cbd5e1;border-radius:14px;background:#f8fafc;font-size:16px;font-weight:700;padding:6px 10px;text-align:left;cursor:pointer;color:#0f172a}
.tpm-chip.sm{min-height:44px;font-size:15px}
.tpm-chip.on{background:#0f766e;color:#fff;border-color:#0f766e}
.tpm-in{width:100%;margin-top:8px}
.tpm-lab{display:block;font-size:13px;color:#475569;font-weight:600;margin-top:10px}
.tpm-foot{margin-top:14px}.tpm-foot .tpm-btn{flex:1;padding:0 8px;white-space:nowrap}
`;
function style(){try{if(typeof document==="undefined"||!document.head)return;if(document.querySelector&&document.querySelector("#tpm-css"))return;
  const s=document.createElement("style");s.id="tpm-css";s.textContent=TPM_CSS;document.head.appendChild(s);}catch(e){}}

Object.assign(window,{renderTripMoney,tpmAdd,tpmAmt,tpmPick,tpmWhere,tpmWhereNew,tpmNote,tpmDone,tpmUndo,tpmClose,tpmEdit,tpmF,tpmEditSave,tpmEditDel,tpmAll,tpmPlan,tpmStarter,tpmCat,tpmCatAdd,tpmCatDel,tpmStop});
window._tpmTest={okPath,put,sums,leftToday,byPlace,byDay,places,isPre,money,cats,entries,dayDiff,STARTERS:TPM_STARTERS,state:()=>S,
  setData:(m,s)=>{S.money=m||{};S.spend=s||{};S.gotM=S.gotS=true;},stop,draw,page};
})();

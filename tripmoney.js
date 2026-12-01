// 💰 Trip planner ▸ Money — TRIP slice 2 "Money A" (her ask 2026-11-30: a reusable Trip planner, first for a January park trip;
// design DESIGN_trip_planner_2026-11-30.md §2.4, §3.7, §3.14, §4). Loaded lazily by the trips shell (trips.js), which calls
// window.renderTripMoney(el, ctx) when the 💰 Money tab is opened. This file never touches index.html, the calendar or the roster.
//   ctx = {tid, trip, days:{start, end, home, n}, people:[{id, name, kind:"mom"|"dad"|"kid", band?}], role:"mom"|"dad"|"kid", me, redraw()}
// Data (design §3.14 — the ONLY places this file writes; put() refuses anything else):
//   trips/money/<tid>/cats/<cid>  {name, emoji, plan, set?:true, food?:true, gas?:true, order}
//                                 set  = money already paid or booked (stay, tickets) — kept out of "left to spend today"
//                                 food = counts in "Food by place" (pre-set on the meal / snack / grocery starters)
//                                 gas  = the kind the Drive page's gas plan goes in (TPM_GAS; pre-set on the Gas starter)
//   trips/spend/<tid>/<id>        {amt, cat, day:ISO, by, where?, kid?, note?, grp?}
//                                 "before we go" is worked out from day < days.start — never stored
//                                 grp  = the parts of one receipt split across kinds share it (TPM_SPLIT); each part is its own
//                                 entry, counted once, changed or deleted on its own
//   trips/money/<tid>/kidsOn      true = kids' spending money is on for this trip (TPM_KIDS, slice 9; missing/false = off)
//   trips/money/<tid>/kidsCat     the kind kids' buys count in (missing = the Souvenirs kind)
//   trips/env/<tid>/<kid>         {amt, card?:true, paid?:{<spend id>:amt}}   paid = a copy of each of that kid's buys, so a
//                                 kid's own device works out "left" without loading the family's spending (never a total)
//   trips/wants/<tid>/<kid>/<id>  {t, price?, got?:ISO, wait?:false, by}
// Rules (design §3.7 / §3.14): ＋ $ is two taps — type the amount, tap a kind (that tap saves; day = today, by = ctx.me).
// Every total is worked out fresh each draw; nothing but the plan rows and the entries is stored. Missed days are never called
// out; going past the plan is shown calmly (no red). Kids see only their own money, and only when Mom turned it on (TPM_KIDS).
// Listeners on trips/money/<tid> and trips/spend/<tid> start when drawn and stop when the element is left (isConnected false
// at the next snapshot), when a different trip or element is drawn, or on window.tpmStop(). `?dryrun=1` writes nothing.
// TPM_RCPT (her ask 2026-11-30 "make sure that it has the receipt AI thing" + her pick "Just read it"): 📸 Receipt in the ＋ $ sheet
// — a photo / screenshot / PDF goes from the phone to Claude with the family key (kitCapKey, the Gifts reader's way); it fills the
// amount, the day printed, the store (as where) and lights up the kind it guesses. The photo is NEVER kept and nothing is written
// by the read: the entry still saves on the kind tap, as ONE record. No key / a failed read → type the amount as usual.
(function(){
"use strict";

// The usual kinds (generic — no family's places or bookings). [id, emoji, name, flags]
const TPM_STARTERS=[
  ["stay","🏨","Stay",{set:true}],
  ["tickets","🎟","Tickets",{set:true}],
  ["passes","⚡","Passes & extras",{}],
  ["gas","⛽","Gas",{gas:true}],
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

let S={el:null,tid:null,ctx:null,mode:null,money:{},spend:{},env:{},wants:{},gotM:false,gotS:false,gotE:false,gotW:false,refs:[],krefs:[],kStarted:false,
  sheet:null,amt:"",lastId:null,lastGrp:null,sp:null,form:null,planEdit:false,all:false,dirty:false,rc:null,kb:null,kOpen:null,kEdit:null,kd:{},gd:{}};
// TPM_SPLIT: sp = the ✂️ Split sheet {total, parts:[{amt, cat}], amt (the half-typed part), fromRc}; lastGrp = the ids of the
// parts just saved (the after-sheet's where / note / Undo then go to every part), null after a one-kind save.
// TPM_KIDS: mode "grown" (Mom / Dad) or "kid:<id>"; env / wants are keyed by kid id (a kid's device only ever holds its own);
// krefs = the kids'-money listeners, started only while kidsOn; kb = the Bought sheet {kid, wid?, amt, t}; kOpen / kEdit = the
// kid's tapped / changing want; kd = the kid's half-typed new want; gd[kid] = a grown-up's half-typed new want for that kid.
// S.rc (TPM_RCPT) = {busy, msg, day?, where?, cat?, n} — what the receipt read filled in for the ＋ $ sheet now open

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
// On a kid's device (TPM_KIDS) it is narrower still: refused unless kids' money is on and every path is under
// trips/wants/<tid>/<me>/ — a new want {t, price?, by:me}, a change to its t / price, or removing it — and never a bought one,
// never `got` (only Mom or Dad mark Bought) and never `wait` (only Mom says "fine").
function put(up){
  const keys=Object.keys(up||{});
  if(!keys.length||!keys.every(okPath))return false;
  if(kidMode()&&(!kidsOn()||!keys.every(k=>kidOk(k,up[k]))))return false;
  apply(up);
  if(typeof db==="undefined"||!db||dry())return false;
  db.ref().update(up);
  return true;
}
function apply(up){   // mirror a write into what this page holds, so it answers at once (and in dry-run)
  Object.keys(up).forEach(p=>{
    const seg=p.split("/");if(seg[2]!==S.tid)return;
    const name=seg[1];if(name!=="money"&&name!=="spend"&&name!=="env"&&name!=="wants")return;
    const k=seg[seg.length-1],v=up[p],del=v===null||v===undefined;
    if(seg.length===3){S[name]=v||{};return;}
    let o=S[name]||(S[name]={});
    for(let i=3;i<seg.length-1;i++){if(!o[seg[i]]||typeof o[seg[i]]!=="object"){if(del)return;o[seg[i]]={};}o=o[seg[i]];}
    if(del)delete o[k];else o[k]=JSON.parse(JSON.stringify(v));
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
  dropKids();
  S.refs=[];S.el=null;S.tid=null;S.mode=null;S.money={};S.spend={};S.gotM=S.gotS=false;S.sheet=null;S.form=null;S.lastId=null;S.amt="";S.planEdit=false;S.all=false;S.dirty=false;
  S.kb=null;S.kOpen=null;S.kEdit=null;S.kd={};S.gd={};S.sp=null;S.lastGrp=null;
}
function start(tid){
  if(kidMode())return startKid(tid);
  if(typeof db==="undefined"||!db){S.gotM=S.gotS=true;return;}
  const rm=db.ref("trips/money/"+tid),rs=db.ref("trips/spend/"+tid);
  const fm=snap=>{if(S.tid!==tid)return;if(gone()){stop();return;}S.money=(snap&&snap.val&&snap.val())||{};S.gotM=true;later();};
  const fs=snap=>{if(S.tid!==tid)return;if(gone()){stop();return;}S.spend=(snap&&snap.val&&snap.val())||{};S.gotS=true;later();};
  rm.on("value",fm);rs.on("value",fs);S.refs.push([rm,fm],[rs,fs]);
}
function later(){if(S.sheet){S.dirty=true;return;}draw();}   // never redraw over a half-typed sheet; it draws when closed

// A kid's own page needs a real kid: role "kid" and `me` a kid's id (never mom / dad / family, never a grown-up in people).
function kidCtx(ctx){
  if(!ctx||ctx.role!=="kid")return false;
  const me=String(ctx.me==null?"":ctx.me);if(!me||me==="mom"||me==="dad"||me==="family")return false;
  const p=(ctx.people||[]).find(x=>x&&x.id===me);return !p||p.kind==="kid";
}
function renderTripMoney(el,ctx){
  if(!el)return;
  const kid=kidCtx(ctx);
  if(!ctx||!ctx.tid||(!kid&&ctx.role!=="mom"&&ctx.role!=="dad")){stop();el.innerHTML="";return;}
  style();
  const mode=kid?"kid:"+ctx.me:"grown";
  if(S.el!==el||S.tid!==ctx.tid||S.mode!==mode){stop();S.el=el;S.tid=ctx.tid;S.ctx=ctx;S.mode=mode;start(ctx.tid);}
  S.ctx=ctx;draw();
}

// TPM_KIDS_START — 🧒 Kids' spending money, TRIP slice 9 (her ask 2026-11-30: "the kids picking and choosing things … and then
// keeping up with the budget that we allow them to spend"; her answer 11/30 "not sure about kids spending money yet but should have
// the option if we decide" → a switch, OFF until Mom turns it on for a trip). Design §3.7 "Kids' money", §3.14.
//   Off: Mom sees one line + "Turn on for this trip"; Dad sees nothing; a kid sees nothing; nothing extra is read or written.
//   On (trips/money/<tid>/kidsOn:true): Mom and Dad set each kid's amount (+ a "gift card" tick), keep each kid's Things I want,
//   and tap Bought (the real price, pre-filled with the guess) → ONE update: the want's `got`, ONE spend entry {amt, cat:<the kids'
//   kind>, day, by, kid, note:<the want's words>} and the kid's `paid` copy. Undo removes all three. Each kid's "left" is worked out
//   fresh, never stored. A want costing more than half of what is left gets "💤 sleep on it" (worked out) unless Mom taps "fine".
//   Kids' buys are ordinary spend entries, so the family totals count them exactly once (the paid copy is never summed there).
//   A kid's own page (role "kid", me = that kid) reads ONLY trips/money/<tid>/kidsOn, trips/env/<tid>/<me> and
//   trips/wants/<tid>/<me> — never the family's spending: an RTDB query on `kid` would still download the whole spend list to the
//   device without an index, so the kid's balance comes from the `paid` copy in its own env row instead.
//   Stars → trip dollars is NOT part of this slice (stars and the Star Bank are never touched here).
function kidMode(){return !!S.mode&&S.mode!=="grown";}
function kidsOn(){return !!(S.money&&S.money.kidsOn===true);}
function kidsList(){return ((S.ctx&&S.ctx.people)||[]).filter(p=>p&&p.kind==="kid"&&p.id);}
function kidOk(p,v){
  const me=String((S.ctx&&S.ctx.me)||""),pre="trips/wants/"+S.tid+"/"+me+"/";
  if(!me||p.indexOf(pre)!==0)return false;
  const rest=p.slice(pre.length).split("/");if(rest.length>2||!rest[0])return false;
  const w=((S.wants||{})[me]||{})[rest[0]];
  if(w&&w.got)return false;                                       // bought = the grown-ups' to change
  if(rest.length===2)return (rest[1]==="t"||rest[1]==="price")&&(!!w);
  if(v===null||v===undefined)return !!w;                          // take one off
  return !w&&!!v&&typeof v==="object"&&typeof v.t==="string"&&v.by===me&&Object.keys(v).every(k=>k==="t"||k==="price"||k==="by");
}
function startKid(tid){
  if(typeof db==="undefined"||!db){S.gotM=S.gotS=true;return;}
  const r=db.ref("trips/money/"+tid+"/kidsOn");
  const f=snap=>{if(S.tid!==tid)return;if(gone()){stop();return;}S.money={kidsOn:((snap&&snap.val&&snap.val())===true)};S.gotM=S.gotS=true;later();};
  r.on("value",f);S.refs.push([r,f]);
}
// The kids' listeners run only while kids' money is on: grown-ups read trips/env/<tid> + trips/wants/<tid>; a kid only its own.
function syncKids(){
  if(!S.tid||!S.gotM||!kidsOn()){if(S.kStarted)dropKids();return;}
  if(S.kStarted)return;
  S.kStarted=true;
  if(typeof db==="undefined"||!db){S.gotE=S.gotW=true;return;}
  const tid=S.tid,me=kidMode()?String(S.ctx.me):null,tail=me?"/"+me:"";
  const re=db.ref("trips/env/"+tid+tail),rw=db.ref("trips/wants/"+tid+tail);
  const fe=snap=>{if(S.tid!==tid||!S.kStarted)return;if(gone()){stop();return;}const v=(snap&&snap.val&&snap.val())||null;
    if(me){S.env={};if(v)S.env[me]=v;}else S.env=v||{};S.gotE=true;later();};
  const fw=snap=>{if(S.tid!==tid||!S.kStarted)return;if(gone()){stop();return;}const v=(snap&&snap.val&&snap.val())||null;
    if(me){S.wants={};if(v)S.wants[me]=v;}else S.wants=v||{};S.gotW=true;later();};
  re.on("value",fe);rw.on("value",fw);S.krefs.push([re,fe],[rw,fw]);
}
function dropKids(){
  S.krefs.forEach(p=>{try{p[0].off("value",p[1]);}catch(e){}});
  S.krefs=[];S.kStarted=false;S.env={};S.wants={};S.gotE=S.gotW=false;S.kb=null;S.kOpen=null;S.kEdit=null;
}
// ── kids' sums (worked out fresh; never stored) ──
function hasAmt(env){return !!env&&env.amt!=null&&env.amt!==""&&!isNaN(+env.amt);}
function kidSpent(E,kid){return r2(E.reduce((s,e)=>s+(e.kid===kid?(+e.amt||0):0),0));}   // grown-ups: from the spend entries
function paidSum(env){const p=(env&&env.paid)||{};return r2(Object.keys(p).reduce((s,k)=>s+(+p[k]||0),0));}   // a kid: its own copy
function kidBal(kid,E){const env=(S.env||{})[kid]||{},amt=r2(+env.amt||0),spent=kidMode()?paidSum(env):kidSpent(E||entries(),kid);
  return {has:hasAmt(env),amt,spent,left:r2(amt-spent),card:!!env.card};}
function sleepy(w,left){   // over half of what is left, not bought, and Mom hasn't said "fine"
  if(!w||w.got||w.wait===false)return false;const p=num(w.price);return p!=null&&p>0&&p>r2(left/2);}
function wantsOf(kid){const W=(S.wants||{})[kid]||{};return Object.keys(W).filter(id=>W[id]&&typeof W[id]==="object").sort().map(id=>Object.assign({id},W[id]));}
function kidsCat(C){C=C||cats();const pick=S.money&&S.money.kidsCat;
  if(pick&&C.some(c=>c.id===pick))return pick;
  if(C.some(c=>c.id==="souvenirs"))return "souvenirs";
  const s=C.find(c=>/souvenir/i.test(String(c.name||"")));return s?s.id:null;}
// TPM_KIDS_END (the drawing and the taps for kids' money are in TPM_KIDS_UI below)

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
        '<small>'+esc(dateLabel(e.day))+(isPre(e,D)?" · before we go":"")+(e.where?" · "+esc(e.where):"")+(kid?" · for "+esc(kid):"")+(who?" · "+esc(who):"")+(e.note?" · "+esc(e.note):"")+(e.grp?" · ✂️ part of a split":"")+'</small></span><span class="tpm-chev">›</span></button>';});
    if(R.length>8)h+='<button class="tpm-link" onclick="tpmAll()">'+(S.all?"Show fewer":"Show all "+R.length)+'</button>';
    h+='</div>';
  }
  h+=kidsSection(C,E);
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
      '<div class="tpm-row tpm-amtrow"><div class="tpm-amtwrap"><span>$</span><input id="tpm-amt" class="tpm-amtin" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="'+esc(S.amt)+'" oninput="tpmAmt(this.value)"></div>'+
      '<label class="tpm-rcbtn'+(S.rc&&S.rc.busy?" busy":"")+'">'+(S.rc&&S.rc.busy?"Reading…":"📸 Receipt")+'<input type="file" accept="image/*,application/pdf" multiple onchange="tpmRcpt(this)"'+(S.rc&&S.rc.busy?" disabled":"")+'></label></div>'+
      rcLine()+
      '<div class="tpm-row"><div class="tpm-h small">Then tap what it was for</div>'+(C.length>1?'<button class="tpm-link'+(S.rc&&S.rc.parts?" guess":"")+'" onclick="tpmSplit()">✂️ Split</button>':'')+'</div>';
    if(!C.length)h+='<p class="tpm-p">There are no kinds yet.</p><button class="tpm-btn wide" onclick="tpmStarter()">Start with the usual kinds</button>';
    else{const g=S.rc&&S.rc.cat;h+='<div class="tpm-chips">';C.forEach(c=>{h+='<button class="tpm-chip'+(g===c.id?" guess":"")+'" onclick="tpmPick('+js(c.id)+')">'+esc((c.emoji?c.emoji+" ":"")+(c.name||"Kind"))+'</button>';});h+='</div>';}
  }else if(S.sheet==="split"&&S.sp){
    h+=splitSheet(C);
  }else if(S.sheet==="after"){
    const ids=lastIds(),e=ids.length?S.spend[ids[0]]:null;
    if(!e){S.sheet=null;return "";}
    const others=E.filter(x=>ids.indexOf(x.id)<0);
    if(ids.length>1){const P=ids.map(id=>S.spend[id]);   // TPM_SPLIT: one receipt saved as parts
      h+='<div class="tpm-row"><div class="tpm-h">✓ Saved '+money(P.reduce((s,x)=>s+(+x.amt||0),0))+' in '+P.length+' parts</div><button class="tpm-x" onclick="tpmClose()" aria-label="Close">✕</button></div>'+
        '<div class="tpm-p small">'+P.map(x=>money(x.amt)+' '+esc(catName(C,x.cat))).join(" · ")+'</div>';}
    else h+='<div class="tpm-row"><div class="tpm-h">✓ Saved '+money(e.amt)+' · '+esc(catName(C,e.cat))+'</div><button class="tpm-x" onclick="tpmClose()" aria-label="Close">✕</button></div>';
    h+='<div class="tpm-h small">Where? <small>(if you like)</small></div><div class="tpm-chips wrap">';
    places(others).forEach(w=>{const on=placeKey(w)===placeKey(e.where);h+='<button class="tpm-chip sm'+(on?" on":"")+'" onclick="tpmWhere('+js(w)+')">'+esc(w)+'</button>';});
    h+='</div><div class="tpm-row tpm-newcat"><input id="tpm-where" placeholder="A new place" value="'+esc(e.where&&!places(others).some(w=>placeKey(w)===placeKey(e.where))?e.where:"")+'"><button class="tpm-btn" onclick="tpmWhereNew()">Add</button></div>'+
      '<input id="tpm-note" class="tpm-in" placeholder="A note (if you like)" value="'+esc(e.note||"")+'" onchange="tpmNote(this.value)">'+
      '<div class="tpm-row tpm-foot"><button class="tpm-btn ghost" onclick="tpmUndo()">↩ Undo</button><button class="tpm-btn ghost" onclick="tpmAdd()">＋ Another</button><button class="tpm-btn" onclick="tpmDone()">Done</button></div>';
  }else if(S.sheet==="kbuy"&&S.kb){
    h+=kbuySheet();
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
  syncKids();
  if(!S.el)return;
  S.el.innerHTML=kidMode()?kidPage():page()+sheet();
}
function focus(id){try{const f=byEl(id);if(f&&f.focus)setTimeout(()=>{try{f.focus();}catch(e){}},30);}catch(e){}}

// ── handlers ─────────────────────────────────────────────────────────────────
function base(){return "trips/spend/"+S.tid+"/";}
function cbase(){return "trips/money/"+S.tid+"/cats/";}
function tpmAdd(){if(!S.tid)return;S.sheet="add";S.amt="";S.lastId=null;S.lastGrp=null;S.sp=null;S.form=null;S.rc=null;S.rcN=(S.rcN||0)+1;draw();focus("tpm-amt");}
function tpmAmt(v){S.amt=String(v==null?"":v);}
// The second tap: saves exactly one record. day = today, by = who is using the page.
function tpmPick(cid){
  if(S.sheet!=="add"||!S.tid)return false;
  const v=num(fieldVal("tpm-amt",S.amt));
  if(!(v>0)){toast("Type the amount first");focus("tpm-amt");return false;}
  if(!cats().some(c=>c.id===cid))return false;
  const id=uid(),me=(S.ctx&&(S.ctx.me||S.ctx.role))||"";
  const rc=S.rc&&!S.rc.busy?S.rc:null;   // TPM_RCPT: the receipt's own day and store, when one was read
  const rec={amt:v,cat:cid,day:(rc&&rc.day)||today(),by:me};
  if(rc&&rc.where)rec.where=rc.where;
  put({[base()+id]:rec});
  S.lastId=id;S.lastGrp=null;S.amt="";S.rc=null;S.sheet="after";draw();
  return id;
}
// The after-sheet's where / note / Undo go to what was just saved: one entry, or every part of a split (TPM_SPLIT) in ONE update.
function lastIds(){return (S.lastGrp||(S.lastId?[S.lastId]:[])).filter(id=>(S.spend||{})[id]);}
function toAll(k,v){const up={};lastIds().forEach(id=>{up[base()+id+(k?"/"+k:"")]=v;});return up;}
function tpmWhere(w){
  const ids=lastIds();if(!ids.length)return;
  w=String(w==null?"":w).trim().slice(0,60);
  const cur=String(S.spend[ids[0]].where||"");
  put(toAll("where",w&&placeKey(w)!==placeKey(cur)?w:null));   // tapping the chosen place again clears it
  draw();
}
function tpmWhereNew(){const w=String(fieldVal("tpm-where","")).trim();if(!w){focus("tpm-where");return;}
  if(!lastIds().length)return;put(toAll("where",w.slice(0,60)));draw();}
function tpmNote(v){
  const ids=lastIds();if(!ids.length)return;
  v=String(v==null?"":v).trim().slice(0,200);
  if(v===String(S.spend[ids[0]].note||""))return;
  put(toAll("note",v||null));
}
function tpmDone(){const n=byEl("tpm-note");if(n&&typeof n.value==="string")tpmNote(n.value);tpmClose();}
function tpmUndo(){if(lastIds().length)put(toAll("",null));S.lastId=null;S.lastGrp=null;tpmClose();}   // a split: every part goes
function tpmClose(){S.sheet=null;S.form=null;S.kb=null;S.sp=null;S.amt="";S.rc=null;S.rcN=(S.rcN||0)+1;draw();}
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
  const up={[base()+f.id]:rec};
  if(orig.kid)up["trips/env/"+S.tid+"/"+orig.kid+"/paid/"+f.id]=v;   // TPM_KIDS: the kid's own copy follows the change
  put(up);
  tpmClose();return true;
}
function tpmEditDel(){
  const f=S.form;if(!f)return false;const orig=(S.spend||{})[f.id];if(!orig){tpmClose();return false;}
  if(typeof confirm==="function"&&!confirm("Delete this "+money(orig.amt)+"?"))return false;
  put(orig.kid?kidUndoUp(f.id,orig.kid):{[base()+f.id]:null});tpmClose();return true;   // TPM_KIDS: a kid's buy un-buys fully
}
function tpmAll(){S.all=!S.all;draw();}
function tpmPlan(){S.planEdit=!S.planEdit;draw();}
function tpmStarter(){
  if(!S.tid||cats().length)return false;
  const up={};TPM_STARTERS.forEach((s,i)=>{const r={name:s[2],emoji:s[1],plan:0,order:i};if(s[3].set)r.set=true;if(s[3].food)r.food=true;if(s[3].gas)r.gas=true;up[cbase()+s[0]]=r;});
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

// TPM_SPLIT_START — ✂️ Split one receipt across kinds (her yes 2026-12-01 to the trip planner's small extras: one store run that
// is part groceries, part gas). From the ＋ $ sheet: the whole amount is typed (or read from the 📸 receipt), ✂️ Split, then each
// part = an amount + a kind tap; "Left to place" counts down as she goes, and a kind tap with the amount left empty gives that
// kind the rest. Save needs two parts or more that add up to the whole, to the cent. It writes ONE update: one
// trips/spend/<tid>/<id> entry per part, each with the same grp, day, by and where (the receipt's day / store when one was read);
// the after-sheet's where / note go to every part, and ↩ Undo right after removes them all. Later each part is its own entry
// (tap to change or delete it alone), so every total, "left today", food by place and by day count each part once. Parts the
// 📸 reader lists are only a start: nothing is saved until she taps Save.
function spLeft(){const sp=S.sp;return sp?r2(sp.total-sp.parts.reduce((s,p)=>s+(+p.amt||0),0)):0;}
function splitSheet(C){
  const sp=S.sp,left=spLeft(),ready=left===0&&sp.parts.length>1;
  let h='<div class="tpm-row"><div class="tpm-h">✂️ Split '+money(sp.total)+'</div><button class="tpm-x" onclick="tpmClose()" aria-label="Close">✕</button></div>';
  h+='<div class="tpm-left'+(left<0?" over":"")+'">'+(left>0?'Left to place: <b>'+money(left)+'</b>':left<0?'The parts are '+money(-left)+' more than the whole — take one off':'✓ All '+money(sp.total)+' placed')+'</div>';
  if(sp.fromRc&&sp.parts.length)h+='<div class="tpm-rcmsg">From the receipt — change anything, then Save.</div>';
  sp.parts.forEach((p,i)=>{h+='<div class="tpm-line"><span><b>'+money(p.amt)+'</b> '+esc(catName(C,p.cat))+'</span><button class="tpm-x" onclick="tpmSpDel('+i+')" aria-label="Take this part off">🗑</button></div>';});
  if(left>0){
    h+='<div class="tpm-amtwrap"><span>$</span><input id="tpm-sp-amt" class="tpm-amtin" type="text" inputmode="decimal" autocomplete="off" placeholder="'+esc(money(left).slice(1))+'" value="'+esc(sp.amt)+'" oninput="tpmSpAmt(this.value)"></div>'+
      '<div class="tpm-h small">Type a part, then tap its kind <small>(leave it empty to give that kind the rest)</small></div><div class="tpm-chips">';
    C.forEach(c=>{h+='<button class="tpm-chip" onclick="tpmSpPick('+js(c.id)+')">'+esc((c.emoji?c.emoji+" ":"")+(c.name||"Kind"))+'</button>';});
    h+='</div>';
  }
  return h+'<div class="tpm-row tpm-foot"><button class="tpm-btn ghost" onclick="tpmSpBack()">↩ Back</button><button class="tpm-btn'+(ready?"":" ghost")+'" onclick="tpmSpSave()">Save '+(sp.parts.length>1?sp.parts.length+" parts":"")+'</button></div>';
}
function tpmSplit(){
  if(S.sheet!=="add"||!S.tid||(S.rc&&S.rc.busy))return false;
  const C=cats(),v=num(fieldVal("tpm-amt",S.amt));
  if(C.length<2)return false;
  if(!(v>0)){toast("Type the whole amount first");focus("tpm-amt");return false;}
  const rp=((S.rc&&S.rc.parts)||[]).filter(p=>p&&p.amt>0&&C.some(c=>c.id===p.cat)).map(p=>({amt:r2(p.amt),cat:p.cat}));
  S.amt=String(v);S.sp={total:v,parts:rp,amt:"",fromRc:rp.length>0};S.sheet="split";draw();focus("tpm-sp-amt");return true;
}
function tpmSpAmt(v){if(S.sp)S.sp.amt=String(v==null?"":v);}
function tpmSpPick(cid){
  if(S.sheet!=="split"||!S.sp||!cats().some(c=>c.id===cid))return false;
  const left=spLeft();
  if(!(left>0)){toast(left<0?"The parts are more than the whole":"It's all placed — tap Save");return false;}
  const typed=num(fieldVal("tpm-sp-amt",S.sp.amt)),v=typed>0?typed:left;   // nothing typed = the rest, in one tap
  if(v>left){toast("That's more than is left ("+money(left)+")");focus("tpm-sp-amt");return false;}
  const p=S.sp.parts.find(x=>x.cat===cid);if(p)p.amt=r2(p.amt+v);else S.sp.parts.push({amt:v,cat:cid});   // one part per kind
  S.sp.amt="";draw();if(spLeft()>0)focus("tpm-sp-amt");return true;
}
function tpmSpDel(i){if(!S.sp||!S.sp.parts[i])return false;S.sp.parts.splice(i,1);draw();return true;}
function tpmSpBack(){if(S.sheet!=="split")return;S.sp=null;S.sheet="add";draw();}   // the whole amount and any receipt read stay
function tpmSpSave(){
  if(S.sheet!=="split"||!S.sp||!S.tid)return false;
  const C=cats(),P=S.sp.parts;
  if(P.length<2||!P.every(p=>p.amt>0&&C.some(c=>c.id===p.cat))){toast("A split needs two parts or more");return false;}
  const left=spLeft();if(left!==0){toast(left>0?"Place the last "+money(left)+" first":"The parts are more than the whole");return false;}
  const g=uid(),me=(S.ctx&&(S.ctx.me||S.ctx.role))||"",rc=S.rc&&!S.rc.busy?S.rc:null,day=(rc&&rc.day)||today(),up={},ids=[];
  P.forEach((p,i)=>{const id=g+"-"+(i+1),r={amt:p.amt,cat:p.cat,day,by:me,grp:g};if(rc&&rc.where)r.where=rc.where;up[base()+id]=r;ids.push(id);});
  put(up);
  S.lastId=ids[0];S.lastGrp=ids;S.amt="";S.rc=null;S.sp=null;S.sheet="after";draw();
  return ids;
}
// TPM_SPLIT_END

// TPM_GAS_START — ⛽ the Drive page sets the gas plan (her yes 2026-12-01). window.tripMoneyGas(tid, amount, cb, role?):
// grown-ups only (a 4th argument role / ctx of "kid", or a kid's page open here, is refused); amount = whole dollars, 0 to
// 100,000 (a number or "$123"-style text; anything else refused). It reads trips/money/<tid>/cats ONCE (no listener — the
// Money page need never have been opened), finds this trip's gas kind: the one flagged gas:true; else one named "Gas" (any
// capitals), which it then flags; else it adds a "⛽ Gas" kind with gas:true at the end. Then ONE update under
// trips/money/<tid>/cats/… sets that kind's plan; cb(true) when written, cb(false) otherwise (dry-run, no db, refused, read failed).
const TPM_ID=/^[^\/.#$\[\]]+$/;
function gasAmt(a){
  let v=NaN;
  if(typeof a==="number")v=a;else if(typeof a==="string"&&/^\s*\$?\s*\d[\d,]*(\.\d+)?\s*$/.test(a))v=+a.replace(/[$,\s]/g,"");
  return isFinite(v)&&v>=0&&v<=100000?Math.round(v):null;
}
function gasUp(tid,cats,plan){
  const c=cats||{},ids=Object.keys(c).filter(k=>c[k]&&typeof c[k]==="object").sort((x,y)=>(+c[x].order||0)-(+c[y].order||0)||(x<y?-1:1));
  const cb="trips/money/"+tid+"/cats/";
  let id=ids.find(k=>c[k].gas===true);
  if(id)return {[cb+id+"/plan"]:plan};
  id=ids.find(k=>String(c[k].name||"").trim().toLowerCase()==="gas");
  if(id)return {[cb+id+"/plan"]:plan,[cb+id+"/gas"]:true};
  const order=ids.reduce((m,k)=>Math.max(m,+c[k].order||0),-1)+1;
  id=c.gas===undefined||c.gas===null?"gas":"c"+uid().slice(1);
  return {[cb+id]:{name:"Gas",emoji:"⛽",plan,order,gas:true}};
}
function tripMoneyGas(tid,amount,cb,role){
  const done=v=>{try{if(typeof cb==="function")cb(v);}catch(e){}return v;};
  const r=role&&typeof role==="object"?role.role:role;
  if((r!=null&&r!=="mom"&&r!=="dad")||kidMode())return Promise.resolve(done(false));
  const plan=gasAmt(amount);
  if(typeof tid!=="string"||!TPM_ID.test(tid)||plan==null)return Promise.resolve(done(false));
  if(typeof db==="undefined"||!db||dry())return Promise.resolve(done(false));
  let q;try{q=db.ref("trips/money/"+tid+"/cats").once("value");}catch(e){return Promise.resolve(done(false));}
  return Promise.resolve(q).then(snap=>{
    if(kidMode())return done(false);
    const cats=(snap&&typeof snap.val==="function"&&snap.val())||{};
    try{return done(put(gasUp(tid,cats,plan)));}catch(e){return done(false);}
  },()=>done(false));
}
// TPM_GAS_END

// TPM_KIDS_UI_START — 🧒 Kids' spending money: what Mom / Dad see at the bottom of the Money page, the Bought sheet, the kid's
// own "My money" page, and the taps (TRIP slice 9; see TPM_KIDS above for the rules and the data).
function kLine(p,b){
  if(!b.has)return '<b>'+esc(p.name||p.id)+'</b> <small>— no amount yet</small>';
  return '<b>'+esc(p.name||p.id)+'</b> — '+money(b.amt)+' · spent '+money(b.spent)+' · '+
    (b.left<0?'<span class="tpm-past">'+money(-b.left)+' past</span>':money(b.left)+' left');
}
function kidsSection(C,E){
  const mom=S.ctx&&S.ctx.role==="mom";
  if(!kidsOn()){
    if(!mom)return "";
    return '<div class="tpm-card tpm-kids off"><div class="tpm-h">🧒 Kids\' spending money</div>'+
      '<p class="tpm-p">Off for this trip. Turn it on to give each kid money to spend and a list of things they want.</p>'+
      '<button class="tpm-btn ghost wide" onclick="tpmKidsOn(true)">Turn on for this trip</button></div>';
  }
  let h='<div class="tpm-card tpm-kids"><div class="tpm-row"><div class="tpm-h">🧒 Kids\' spending money</div>'+
    (mom?'<button class="tpm-link" onclick="tpmKidsOn(false)">Turn off</button>':'')+'</div>';
  if(!S.gotE||!S.gotW)return h+'<p class="tpm-p">Loading…</p></div>';
  const K=kidsList();
  if(!K.length)return h+'<p class="tpm-p">No kids on this trip.</p></div>';
  const kc=kidsCat(C);
  if(!C.length)h+='<p class="tpm-p small">Make the plan first, so kids\' buys have a kind to count in.</p>';
  else{h+='<div class="tpm-h small">Kids\' buys count in</div><div class="tpm-chips wrap">';
    C.forEach(c=>{h+='<button class="tpm-chip sm'+(c.id===kc?" on":"")+'" onclick="tpmKidsCat('+js(c.id)+')">'+esc((c.emoji?c.emoji+" ":"")+(c.name||"Kind"))+'</button>';});h+='</div>';}
  K.forEach(p=>{h+=kidCard(p,E);});
  return h+'</div>';
}
function kidCard(p,E){
  const k=js(p.id),env=(S.env||{})[p.id]||{},b=kidBal(p.id,E),W=wantsOf(p.id),d=S.gd[p.id]||{},mom=S.ctx.role==="mom";
  let h='<div class="tpm-kid"><div class="tpm-kline">'+kLine(p,b)+'</div>'+
    '<div class="tpm-row tpm-flags"><label>Money to spend <input class="tpm-pl" inputmode="decimal" placeholder="$" value="'+esc(b.has?r2(env.amt):"")+'" aria-label="Money for '+esc(p.name||p.id)+'" onchange="tpmKAmt('+k+',this.value)"></label>'+
    '<label><input type="checkbox"'+(env.card?" checked":"")+' onchange="tpmKCard('+k+',this.checked)"> 🎁 On a gift card</label></div>';
  const open=W.filter(w=>!w.got);
  h+='<div class="tpm-h small">Things '+esc(p.name||p.id)+' wants</div>';
  if(!open.length)h+='<p class="tpm-p small">Nothing on the list yet.</p>';
  open.forEach(w=>{const id=js(w.id),z=sleepy(w,b.left)&&b.has;
    h+='<div class="tpm-want"><div class="tpm-row">'+
      '<input class="tpm-nm" value="'+esc(w.t||"")+'" aria-label="What" onchange="tpmKW('+k+','+id+',&quot;t&quot;,this.value)">'+
      '<input class="tpm-pl" inputmode="decimal" placeholder="$ guess" value="'+esc(num(w.price)!=null?num(w.price):"")+'" aria-label="Price guess" onchange="tpmKW('+k+','+id+',&quot;price&quot;,this.value)">'+
      '</div><div class="tpm-row tpm-flags">'+
      (z?'<span class="tpm-sleep">💤 sleep on it</span>'+(mom?'<button class="tpm-link" onclick="tpmKFine('+k+','+id+')">fine</button>':''):w.wait===false&&mom?'<button class="tpm-link" onclick="tpmKFine('+k+','+id+')">✓ fine</button>':'')+
      '<button class="tpm-x" onclick="tpmKWDel('+k+','+id+')" aria-label="Remove">🗑</button>'+
      '<button class="tpm-btn" onclick="tpmKBuy('+k+','+id+')">Bought</button></div></div>';});
  h+='<div class="tpm-row tpm-newcat"><input id="tpm-kw-t-'+esc(p.id)+'" placeholder="Add a want" value="'+esc(d.t||"")+'" oninput="tpmKDraft('+k+',&quot;t&quot;,this.value)">'+
    '<input id="tpm-kw-p-'+esc(p.id)+'" class="tpm-pl" inputmode="decimal" placeholder="$ guess" value="'+esc(d.price||"")+'" oninput="tpmKDraft('+k+',&quot;price&quot;,this.value)">'+
    '<button class="tpm-btn" onclick="tpmKWAdd('+k+')">＋</button></div>';
  const got=(E||entries()).filter(e=>e.kid===p.id).sort((a,c)=>String(a.day).localeCompare(String(c.day))||String(a.id).localeCompare(String(c.id)));
  if(got.length){h+='<div class="tpm-h small">Bought</div>';
    got.forEach(e=>{h+='<div class="tpm-line"><span>✓ '+esc(e.note||"Something")+' <small>'+esc(dateLabel(e.day))+'</small></span><span><b>'+money(e.amt)+'</b> '+
      '<button class="tpm-link" onclick="tpmKUndo('+js(e.id)+')">↩ Undo</button></span></div>';});}
  h+='<button class="tpm-btn ghost wide" onclick="tpmKElse('+k+')">＋ Bought something else</button>';
  return h+'</div>';
}
function kbuySheet(){
  const kb=S.kb,w=kb.wid?((S.wants||{})[kb.kid]||{})[kb.wid]:null;
  let h='<div class="tpm-row"><div class="tpm-h">Bought for '+esc(personName(kb.kid)||kb.kid)+'</div><button class="tpm-x" onclick="tpmClose()" aria-label="Close">✕</button></div>';
  if(w)h+='<p class="tpm-p"><b>'+esc(w.t||"")+'</b></p>';
  else h+='<input id="tpm-kb-t" class="tpm-in" placeholder="What was it?" value="'+esc(kb.t||"")+'">';
  h+='<div class="tpm-h small">What did it really cost?</div>'+
    '<div class="tpm-amtwrap"><span>$</span><input id="tpm-kb-amt" class="tpm-amtin" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="'+esc(kb.amt)+'"></div>'+
    '<div class="tpm-row tpm-foot"><button class="tpm-btn ghost" onclick="tpmClose()">Cancel</button><button class="tpm-btn" onclick="tpmKBuySave()">✓ Bought</button></div>';
  return h;
}
// The kid's own page: only when kids' money is on AND this kid has an amount. Never the plan, never anyone's spending.
function kidPage(){
  const me=String(S.ctx.me);
  if(!S.gotM||!kidsOn()||!S.gotE||!S.gotW)return "";
  const env=(S.env||{})[me];if(!hasAmt(env))return "";
  const b=kidBal(me),W=wantsOf(me),open=W.filter(w=>!w.got),got=W.filter(w=>w.got),paid=env.paid||{},d=S.kd||{};
  let h='<div class="tpm tpm-me"><div class="tpm-hero"><div class="tpm-hl">My money</div>'+
    '<div class="tpm-big">You have '+money(b.left>0?b.left:0)+' left</div>'+
    '<div class="tpm-sub">'+(b.left<0?"You used all your money. ":"")+'You started with '+money(b.amt)+(b.card?' · 🎁 on your gift card':'')+'</div></div>';
  h+='<div class="tpm-card"><div class="tpm-h">Things I want</div>';
  if(!open.length)h+='<p class="tpm-p">Nothing yet. Add something you want!</p>';
  open.forEach(w=>{const id=js(w.id),pr=num(w.price);
    if(S.kEdit===w.id){
      h+='<div class="tpm-want"><input id="tpm-my-et" class="tpm-in" value="'+esc(w.t||"")+'" aria-label="What">'+
        '<input id="tpm-my-ep" class="tpm-in" inputmode="decimal" placeholder="$ about how much?" value="'+esc(pr!=null?pr:"")+'" aria-label="Price">'+
        '<div class="tpm-row tpm-foot"><button class="tpm-btn ghost" onclick="tpmMyEdit(null)">Cancel</button><button class="tpm-btn" onclick="tpmMySave('+id+')">Save</button></div></div>';
      return;}
    h+='<button class="tpm-ent" onclick="tpmMyOpen('+id+')"><span><b>'+esc(w.t||"")+'</b>'+(pr!=null?' '+money(pr):'')+
      (sleepy(w,b.left)?' <span class="tpm-sleep">💤 sleep on it</span>':'')+'</span><span class="tpm-chev">›</span></button>';
    if(S.kOpen===w.id){
      const after=pr!=null?r2(b.left-pr):null;
      h+='<div class="tpm-if">'+(after==null?"Add about how much it costs to see what you'd have left.":after>=0?"If you get this you'd have "+money(after)+" left.":"You'd need "+money(-after)+" more for this.")+
        '<div class="tpm-row tpm-foot"><button class="tpm-btn ghost" onclick="tpmMyEdit('+id+')">✏️ Change</button><button class="tpm-btn ghost" onclick="tpmMyDel('+id+')">🗑 Take it off</button></div></div>';}
  });
  h+='<div class="tpm-row tpm-newcat"><input id="tpm-my-t" placeholder="I want…" value="'+esc(d.t||"")+'" oninput="tpmMyDraft(&quot;t&quot;,this.value)">'+
    '<input id="tpm-my-p" class="tpm-pl" inputmode="decimal" placeholder="$ about" value="'+esc(d.price||"")+'" oninput="tpmMyDraft(&quot;price&quot;,this.value)">'+
    '<button class="tpm-btn" onclick="tpmMyAdd()">＋ Add</button></div></div>';
  const ids={};got.forEach(w=>{ids[w.id]=1;});
  const others=Object.keys(paid).filter(id=>!ids[id]&&+paid[id]>0);
  if(got.length||others.length){h+='<div class="tpm-card"><div class="tpm-h">Things I got</div>';
    got.forEach(w=>{h+='<div class="tpm-line"><span>✓ '+esc(w.t||"")+'</span><b>'+(paid[w.id]!=null?money(paid[w.id]):"")+'</b></div>';});
    others.forEach(id=>{h+='<div class="tpm-line"><span>✓ Something else</span><b>'+money(paid[id])+'</b></div>';});
    h+='</div>';}
  return h+'</div>';
}
// ── grown-up taps ──
function grown(){return !!S.tid&&!kidMode()&&S.ctx&&(S.ctx.role==="mom"||S.ctx.role==="dad");}
function isKid(kid){return kidsList().some(p=>p.id===kid);}
function tpmKidsOn(on){   // Mom's switch. Off hides everything and deletes nothing.
  if(!grown()||S.ctx.role!=="mom")return false;
  put({["trips/money/"+S.tid+"/kidsOn"]:!!on});draw();return true;
}
function tpmKidsCat(cid){if(!grown()||!kidsOn()||!cats().some(c=>c.id===cid))return false;put({["trips/money/"+S.tid+"/kidsCat"]:cid});draw();return true;}
function tpmKAmt(kid,v){if(!grown()||!kidsOn()||!isKid(kid))return false;const n=num(v);put({["trips/env/"+S.tid+"/"+kid+"/amt"]:n});draw();return true;}
function tpmKCard(kid,on){if(!grown()||!kidsOn()||!isKid(kid))return false;put({["trips/env/"+S.tid+"/"+kid+"/card"]:on?true:null});draw();return true;}
function tpmKDraft(kid,k,v){if(!S.gd[kid])S.gd[kid]={};S.gd[kid][k]=String(v==null?"":v);}
function newWant(t,price,by){const r={t:String(t).trim().slice(0,80),by};const p=num(price);if(p!=null&&p>0)r.price=p;return r;}
function tpmKWAdd(kid){
  if(!grown()||!kidsOn()||!isKid(kid))return false;const d=S.gd[kid]||{};
  const t=String(fieldVal("tpm-kw-t-"+kid,d.t||"")).trim();if(!t){focus("tpm-kw-t-"+kid);return false;}
  const id="w"+uid().slice(1);
  put({["trips/wants/"+S.tid+"/"+kid+"/"+id]:newWant(t,fieldVal("tpm-kw-p-"+kid,d.price||""),S.ctx.me||S.ctx.role)});
  delete S.gd[kid];draw();return id;
}
function want(kid,id){return ((S.wants||{})[kid]||{})[id]||null;}
function tpmKW(kid,id,k,v){
  const w=want(kid,id);if(!grown()||!kidsOn()||!w||w.got)return false;let val;
  if(k==="t"){val=String(v==null?"":v).trim().slice(0,80);if(!val){draw();return false;}}
  else if(k==="price"){const n=num(v);val=n!=null&&n>0?n:null;}
  else return false;
  put({["trips/wants/"+S.tid+"/"+kid+"/"+id+"/"+k]:val});draw();return true;
}
function tpmKWDel(kid,id){
  const w=want(kid,id);if(!grown()||!w||w.got)return false;   // a bought want comes off with ↩ Undo first
  if(typeof confirm==="function"&&!confirm("Take "+(w.t||"this")+" off the list?"))return false;
  put({["trips/wants/"+S.tid+"/"+kid+"/"+id]:null});draw();return true;
}
function tpmKFine(kid,id){   // Mom's "fine" on 💤 sleep on it (tap again to put the tag back)
  const w=want(kid,id);if(!grown()||S.ctx.role!=="mom"||!w||w.got)return false;
  put({["trips/wants/"+S.tid+"/"+kid+"/"+id+"/wait"]:w.wait===false?null:false});draw();return true;
}
function tpmKBuy(kid,id){
  const w=want(kid,id);if(!grown()||!kidsOn()||!w||w.got)return false;
  const p=num(w.price);S.kb={kid,wid:id,amt:p!=null?String(p):"",t:""};S.sheet="kbuy";draw();focus("tpm-kb-amt");return true;
}
function tpmKElse(kid){if(!grown()||!kidsOn()||!isKid(kid))return false;S.kb={kid,wid:null,amt:"",t:""};S.sheet="kbuy";draw();focus("tpm-kb-t");return true;}
// ✓ Bought: ONE update — the want's got, ONE spend entry (same id as the want), the kid's paid copy.
function tpmKBuySave(){
  const kb=S.kb;if(S.sheet!=="kbuy"||!kb||!grown()||!kidsOn())return false;
  const v=num(fieldVal("tpm-kb-amt",kb.amt));if(!(v>0)){toast("Type what it cost");focus("tpm-kb-amt");return false;}
  const cid=kidsCat();if(!cid){toast("Pick the kind kids' buys count in");return false;}
  let id,note;
  if(kb.wid){const w=want(kb.kid,kb.wid);if(!w||w.got){tpmClose();return false;}id=kb.wid;note=String(w.t||"").trim().slice(0,200);}
  else{note=String(fieldVal("tpm-kb-t",kb.t||"")).trim().slice(0,200);id="k"+uid().slice(1);}
  if((S.spend||{})[id]){tpmClose();return false;}
  const t=today(),rec={amt:v,cat:cid,day:t,by:S.ctx.me||S.ctx.role,kid:kb.kid};if(note)rec.note=note;
  const up={[base()+id]:rec,["trips/env/"+S.tid+"/"+kb.kid+"/paid/"+id]:v};
  if(kb.wid)up["trips/wants/"+S.tid+"/"+kb.kid+"/"+id+"/got"]=t;
  put(up);S.sheet=null;S.kb=null;draw();return id;
}
function kidUndoUp(id,kid){   // un-buy: the spend entry, the kid's paid copy, and the want's got (a no-op when there is no want)
  return {[base()+id]:null,["trips/env/"+S.tid+"/"+kid+"/paid/"+id]:null,["trips/wants/"+S.tid+"/"+kid+"/"+id+"/got"]:null};
}
function tpmKUndo(id){
  const e=(S.spend||{})[id];if(!grown()||!e||!e.kid)return false;
  put(kidUndoUp(id,e.kid));draw();return true;
}
// ── the kid's taps (its own un-bought wants only; put() checks every path again) ──
function myBase(){return "trips/wants/"+S.tid+"/"+S.ctx.me+"/";}
function tpmMyDraft(k,v){S.kd[k]=String(v==null?"":v);}
function tpmMyAdd(){
  if(!kidMode())return false;
  const t=String(fieldVal("tpm-my-t",S.kd.t||"")).trim();if(!t){focus("tpm-my-t");return false;}
  const id="w"+uid().slice(1);
  if(!put({[myBase()+id]:newWant(t,fieldVal("tpm-my-p",S.kd.price||""),String(S.ctx.me))})&&!want(S.ctx.me,id))return false;
  S.kd={};draw();return id;
}
function tpmMyOpen(id){if(!kidMode())return;S.kOpen=S.kOpen===id?null:id;S.kEdit=null;draw();}
function tpmMyEdit(id){if(!kidMode())return;S.kEdit=id;draw();}
function tpmMySave(id){
  const w=want(S.ctx.me,id);if(!kidMode()||!w||w.got)return false;
  const t=String(fieldVal("tpm-my-et",w.t||"")).trim().slice(0,80);if(!t){focus("tpm-my-et");return false;}
  const p=num(fieldVal("tpm-my-ep",""));
  const ok=put({[myBase()+id+"/t"]:t,[myBase()+id+"/price"]:p!=null&&p>0?p:null});
  S.kEdit=null;draw();return ok||!!want(S.ctx.me,id);
}
function tpmMyDel(id){
  const w=want(S.ctx.me,id);if(!kidMode()||!w||w.got)return false;
  if(typeof confirm==="function"&&!confirm("Take "+(w.t||"this")+" off your list?"))return false;
  put({[myBase()+id]:null});S.kOpen=null;draw();return true;
}
// TPM_KIDS_UI_END

// TPM_RCPT_START — 📸 Receipt read for the ＋ $ sheet (her ask 2026-11-30 "make sure that it has the receipt AI thing"; her pick
// "Just read it": the photo is never kept). The Gifts reader's way (gifts.js GIFTS_RCPT): shrink on this device, send straight from
// the phone to Claude with the family key, take the first {…} of the answer. This reads only; the kind tap is still the one save.
const RC_MAXF=4, RC_PDF_MAX=4*1024*1024, RC_MODEL="claude-sonnet-5-5";
function rcKey(){try{if(typeof kitCapKey==="function")return kitCapKey()||"";}catch(e){}return "";}
function rcPrompt(C){
  return 'Read this receipt (photos of ONE paper receipt from top to bottom, a screenshot, or a PDF). Reply with ONLY strict JSON, no prose:\n'+
    '{"store":"the store or place name, a few words, or null","date":"YYYY-MM-DD as printed, or null","total":number or null,"kind":"one id from the list below, or null","parts":[{"kind":"id","amt":number}] or null}\n'+
    'total = the final amount paid: after discounts, with tax, and with the tip when a tip is written in. Never invent a number; null when no total shows.\n'+
    'parts = only when the lines on the receipt clearly fit two or more different kinds (like groceries and gas): the money for each kind, each with its share of tax, adding up to the total. Otherwise null.\n'+
    'kind = the one that fits best for what was bought there. Kinds (id: name): '+C.map(c=>c.id+": "+(c.name||"")).join("; ");
}
function dataParts(url){const m=/^data:([^;,]+);base64,(.*)$/.exec(String(url||""));return m?{type:m[1],b64:m[2]}:null;}
function rcContent(parts,C){
  const out=[],imgs=parts.filter(p=>!p.pdf);
  parts.forEach(p=>{const d=dataParts(p.url);if(!d)return;
    if(p.pdf)out.push({type:"document",source:{type:"base64",media_type:"application/pdf",data:d.b64}});
    else{if(imgs.length>1)out.push({type:"text",text:"Photo "+(imgs.indexOf(p)+1)+" of "+imgs.length});out.push({type:"image",source:{type:"base64",media_type:d.type,data:d.b64}});}});
  out.push({type:"text",text:rcPrompt(C)});
  return out;
}
function firstJson(txt){   // the first complete top-level {…} (gifts.js / the grocery reader's rule)
  const t=String(txt==null?"":txt),i=t.indexOf("{");if(i<0)return null;let depth=0,inStr=false,bs=false;
  for(let j=i;j<t.length;j++){const c=t[j];if(inStr){if(bs)bs=false;else if(c==="\\")bs=true;else if(c==='"')inStr=false;continue;}
    if(c==='"')inStr=true;else if(c==="{")depth++;else if(c==="}"){depth--;if(depth===0)return t.slice(i,j+1);}}
  return null;
}
// Claude's answer → {amt?, day?, where?, cat?}. A day after today, or more than a year back (a misread year), is dropped;
// a kind that isn't one of this trip's kinds is dropped; null when nothing readable came back.
function rcParse(txt,C,t){
  const j=firstJson(txt);if(j==null)return null;let d;try{d=JSON.parse(j);}catch(e){return null;}if(!d||typeof d!=="object")return null;
  const out={},tot=typeof d.total==="number"?d.total:(d.total==null?null:num(d.total));
  if(tot!=null&&tot>0)out.amt=r2(tot);
  const day=String(d.date||"").trim();
  if(/^\d{4}-\d{2}-\d{2}$/.test(day)&&!isNaN(Date.parse(day+"T12:00:00Z"))&&day<=t&&dayDiff(day,t)<=366)out.day=day;
  const w=String(d.store==null?"":d.store).trim();if(w&&w.toLowerCase()!=="null")out.where=w.slice(0,60);
  const k=String(d.kind==null?"":d.kind);if(C.some(c=>c.id===k))out.cat=k;
  if(Array.isArray(d.parts)){   // TPM_SPLIT: lines that fit different kinds → starting parts (one per kind); only offered, never saved
    const m={},ord=[];
    d.parts.forEach(p=>{if(!p||typeof p!=="object")return;const pk=String(p.kind==null?"":p.kind),a=typeof p.amt==="number"?p.amt:(p.amt==null?null:num(p.amt));
      if(!C.some(c=>c.id===pk)||!(a>0))return;if(!(pk in m)){m[pk]=0;ord.push(pk);}m[pk]+=a;});
    if(ord.length>1){out.parts=ord.map(x=>({amt:r2(m[x]),cat:x}));if(out.amt==null)out.amt=r2(ord.reduce((s,x)=>s+m[x],0));}
  }
  return out;
}
function rcLine(){
  const r=S.rc;if(!r)return "";
  if(r.busy)return '<div class="tpm-rcmsg">📸 Reading the receipt…</div>';
  if(r.msg)return '<div class="tpm-rcmsg">'+esc(r.msg)+'</div>';
  const bits=[];if(r.amt!=null)bits.push(money(r.amt));if(r.day&&r.day!==today())bits.push(dateLabel(r.day));if(r.where)bits.push(r.where);
  return '<div class="tpm-rcmsg">✓ Read'+(bits.length?": "+esc(bits.join(" · ")):"")+(r.cat?" — the lit-up kind is a guess; tap the right one to save":" — tap the kind to save")+
    (r.parts?'. It looks like '+r.parts.length+' kinds — ✂️ Split starts with them':'')+'</div>';
}
function shrinkTo(file,max,q){return new Promise((res,rej)=>{const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{try{const r=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",q));}catch(e){rej(e);}};
  img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Couldn't open that photo — type the amount instead."));};img.src=url;});}
async function shrink(file){let out=await shrinkTo(file,1600,0.78);if(out.length>420000)out=await shrinkTo(file,1280,0.65);return out;}   // the Gifts reader's sizes
function readUrl(file){return new Promise((res,rej)=>{const rd=new FileReader();rd.onload=()=>res(String(rd.result||""));rd.onerror=()=>rej(new Error("Couldn't open that file."));rd.readAsDataURL(file);});}
async function tpmRcpt(input){
  if(S.sheet!=="add")return false;
  const files=[].slice.call((input&&input.files)||[]);try{input.value="";}catch(e){}
  if(!files.length)return false;
  S.amt=fieldVal("tpm-amt",S.amt);
  const key=rcKey(),C=cats(),n=S.rcN=(S.rcN||0)+1;
  if(!key){S.rc={msg:"Reading a receipt needs the family Claude key (Admin ▸ Settings ▸ ✨ AI key). Type the amount instead."};draw();return false;}
  S.rc={busy:true};draw();
  let rc;
  try{
    const parts=[];
    for(const f of files.slice(0,RC_MAXF)){
      if(/pdf/i.test(f.type||"")||/\.pdf$/i.test(f.name||"")){if(f.size>RC_PDF_MAX)throw new Error("That PDF is too big — a screenshot works too.");parts.push({pdf:true,url:await readUrl(f)});}
      else parts.push({pdf:false,url:await shrink(f)});
    }
    const resp=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",
      headers:{"content-type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify({model:RC_MODEL,max_tokens:600,messages:[{role:"user",content:rcContent(parts,C)}]})});
    if(!resp.ok)throw new Error("Claude couldn't read it just now ("+resp.status+") — type the amount instead.");
    const data=await resp.json();
    const got=rcParse((data.content||[]).filter(b=>b&&b.type==="text").map(b=>b.text).join(""),C,today());
    if(!got||(got.amt==null&&!got.where&&!got.day))throw new Error("Couldn't find a total on that — type the amount instead.");
    rc=got;
  }catch(e){rc={msg:String(e&&e.message||e)};}
  if(S.rcN!==n||S.sheet!=="add")return false;   // the sheet was closed, or another photo was picked, while it read
  const typed=num(fieldVal("tpm-amt",S.amt));
  if(rc.amt!=null&&!(typed>0))S.amt=String(rc.amt);   // what she already typed wins
  S.rc=rc;draw();
  return !rc.msg;
}
// TPM_RCPT_END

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
.tpm-amtrow{gap:8px;align-items:stretch}.tpm-amtrow .tpm-amtwrap{flex:1;min-width:0;margin:4px 0}
.tpm-rcbtn{position:relative;display:flex;align-items:center;justify-content:center;margin:4px 0;padding:0 12px;border-radius:14px;background:#f1f5f9;border:1px solid #cbd5e1;font-weight:700;font-size:15px;white-space:nowrap;cursor:pointer;color:#0f172a}
.tpm-rcbtn.busy{color:#64748b}.tpm-rcbtn input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.tpm-rcmsg{font-size:14px;color:#475569;margin:6px 0 0}
.tpm-chip.guess{border:2px solid #0f766e;background:#ecfdf5}
.tpm-foot{margin-top:14px}.tpm-foot .tpm-btn{flex:1;padding:0 8px;white-space:nowrap}
.tpm-kids .tpm-kid{border-top:1px solid #e2e8f0;padding:12px 0 6px;margin-top:8px}
.tpm-kline{font-size:17px;margin-bottom:6px}
.tpm-past{color:#6d28d9;font-weight:700}
.tpm-want{border-top:1px solid #f1f5f9;padding:8px 0}
.tpm-want .tpm-nm{min-height:44px;border:1px solid #cbd5e1;border-radius:10px;padding:0 10px;font-size:16px;box-sizing:border-box}
.tpm-kids .tpm-pl,.tpm-me .tpm-pl{min-height:44px;border:1px solid #cbd5e1;border-radius:10px;padding:0 10px;font-size:16px;box-sizing:border-box}
.tpm-sleep{display:inline-block;font-size:13px;font-weight:700;color:#5b21b6;background:#f5f3ff;border:1px solid #ddd6fe;border-radius:999px;padding:2px 8px}
.tpm-want .tpm-flags .tpm-btn{margin-left:0}
.tpm-me .tpm-big{font-size:34px}
.tpm-if{background:#f0fdfa;border-radius:12px;padding:10px 12px;margin:4px 0 8px;font-size:17px;font-weight:600}
.tpm-link.guess{border:2px solid #0f766e;border-radius:10px;padding:6px 10px;background:#ecfdf5}
.tpm-left{background:#ecfeff;border:1px solid #a5f3fc;border-radius:12px;padding:10px 12px;margin:6px 0;font-size:17px}
.tpm-left.over{background:#f5f3ff;border-color:#ddd6fe;color:#5b21b6}
`;
function style(){try{if(typeof document==="undefined"||!document.head)return;if(document.querySelector&&document.querySelector("#tpm-css"))return;
  const s=document.createElement("style");s.id="tpm-css";s.textContent=TPM_CSS;document.head.appendChild(s);}catch(e){}}

Object.assign(window,{tpmKidsOn,tpmKidsCat,tpmKAmt,tpmKCard,tpmKDraft,tpmKWAdd,tpmKW,tpmKWDel,tpmKFine,tpmKBuy,tpmKElse,tpmKBuySave,tpmKUndo,tpmMyDraft,tpmMyAdd,tpmMyOpen,tpmMyEdit,tpmMySave,tpmMyDel});
Object.assign(window,{tpmSplit,tpmSpAmt,tpmSpPick,tpmSpDel,tpmSpBack,tpmSpSave,tripMoneyGas});
Object.assign(window,{renderTripMoney,tpmRcpt,tpmAdd,tpmAmt,tpmPick,tpmWhere,tpmWhereNew,tpmNote,tpmDone,tpmUndo,tpmClose,tpmEdit,tpmF,tpmEditSave,tpmEditDel,tpmAll,tpmPlan,tpmStarter,tpmCat,tpmCatAdd,tpmCatDel,tpmStop});
window._tpmTest={rcParse,rcContent,rcPrompt,RC_MODEL,okPath,put,sums,leftToday,byPlace,byDay,places,isPre,money,cats,entries,dayDiff,STARTERS:TPM_STARTERS,state:()=>S,
  setData:(m,s)=>{S.money=m||{};S.spend=s||{};S.gotM=S.gotS=true;},stop,draw,page,
  kidSpent,paidSum,kidBal,sleepy,kidsCat,kidCtx,kidOk,kidPage,spLeft,gasAmt,gasUp};
})();

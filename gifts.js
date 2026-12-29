// 🎁 Mom's Day ▸ 💰 Budget ▸ Gifts — the present tracker. GIFTS slice 1 (her ask + "Yes, start slice 1" 2026-11-20):
// "a christmas list, present tracker … start off similar to the ESA grant … separate each item per kid, or even per person …
// pick like a holiday … track how much you've spent on each of those people … section off like stocking versus like Christmas
// Eve present … a place to put where that Christmas present is located … what kind of wrapping paper it has" + "a budget for it
// versus how much you paid for it" + "some gifts will be split between kids … one or two of the kids … all of the kids" +
// "move this gift to … a different person" + "categories of people … mom's side of the family, dad's side of the family".
// Plan: PLAN_gift_tracker_budget_2026-11-20.md (slice 1 = this file; views, receipts, reminders, Dad sharing come later).
// Data (all under gifts/, loaded ONLY by this file, which only runs inside Mom's Day for Mom — never at app start, never on a
// kid's device or Dad's TV; the presents are a secret):
//   gifts/occasions/<oid>   {name, kind:"christmas"|"birthday"|"easter"|"other", date, budget?, closed?, ts,
//                            secs:{<sid>:{name, emoji, order, paper?}}}
//   gifts/groups/<gid>      {name, emoji, order, gone?}         her own groups + changes to the starter ones (GF_GROUPS)
//   gifts/people/<pid>      {name, group, kid?, paper?, birthday?, note?, gone?, ts}   kids are k_<roster id>, drawn from the
//                            family list until something about them is saved
//   gifts/plan/<oid>/<pid>  {budget?, sec?:{<sid>:$}}           a person's budget for one occasion (+ optional per section)
//   gifts/plan/<oid>/g_<gid> {budget?, secEach?:{<sid>:$}}      a group's budget for one occasion (+ GIFTTUNE: each person's budget
//                            per section — used where that person has no section budget of their own; never adds to any money)
//   gifts/items/<iid>       {occ, pids:[…], sec, name, status, plan?, paid?, store?, link?, where?, paper?, note?, ts}
//   gifts/log/<push>        {at, text}
// GIFTSAVE (Andrew's report 2026-12-25) — a save that doesn't get through is kept on this device and said out loud; see GIFTSAVE_START
// GIFTS slice 2 (her "Yes, slice 2" 2026-11-20) — the Christmas views, read from the same presents:
//   ⚖️ Even (the kids side by side: dollars AND number of gifts, her pick) · 🎀 To wrap (by paper) · 📍 Where (by hiding spot) ·
//   📦 Coming (ordered, by "coming by") · 🛍 Shop (ideas, by store) · 🗄 Closet (presents for no one yet) · 🌙 Eve (the gather list,
//   counts per kid, batteries / assembly / charging, her own lines) · ☑ Select to change several presents' status at once.
//   New on a present: due ("coming by" date) · needs {batt:"AA ×4"|true, build:true, charge:true}.
//   gifts/eve/<oid>/done/<iid>_<batt|build|charge> = ts      a ticked Christmas Eve job
//   gifts/eve/<oid>/lines/<id> {text, order, done?}           her own Christmas Eve lines
//   gifts/settings/even {pct, n}                              when ⚖️ flags a kid behind (default 15% or 2 gifts)
// GIFTS slice 3 (📸 Receipts, her ask "submit receipts, like have a picture" 2026-11-20) — see GIFTS_RCPT_START below:
//   gifts/receipts/<rid> {store, iso, orderNo?, total?, returnBy?, lines:[{t, p?, item?}], photoCount, occ, ts}
//   giftPhotos/<rid> [dataURL, …]  ← its own top node, read only when she opens that receipt
//   New on a present: rcpt (the receipt it came from) · returnBy · orderNo.
// GIFTS slice 6 (any occasion + history + birthdays, plan §3.2 / §4 "Lucy turns 9 in 30 days — start her list?") — see GIFTS_OCC_START:
//   gifts/occasions/<oid>.for = <pid>   a birthday is about ONE person (their People view puts them first; everyone else folds away)
//   gifts/people/<pid>.sizes            "shirt 8 · pants 8 slim · shoe 1Y", shown on their page
//   🎂 nudge (birthday within 30 days, no occasion yet — nothing written until she taps) · 🕰 Last time strip · 📜 Past with totals.
// GIFTS slice 7 (kids' wish lists, plan §3.7 / §4) — see GIFTS_WISH_START: a kid's page shows their own wishes/<kid> list;
//   💭 Add as an idea → a present with wish:"<kid>/<wid>". Nothing is ever written under wishes/ about a present (the secret).
// GIFTS_DAD (👨 Dad sharing, her answer "dad can too if given permission from mom and that can be per person per holiday", plan §5.1)
//   — see GIFTS_DAD_START: gifts/share/<oid>/<pid> = "look"|"edit" (absent = off) · gifts/people/<pid>.isDad · giftShare/<oid> = true
//   (own top node, no names — all Dad's Day reads before his code). The ONE other way this file's data loads: Dad's Day ▸ 🎁 Gifts,
//   after Dad's code is typed that visit (window.renderGiftsDad) — only what Mom shared is ever drawn there.
// GIFTS slice 5 (⏰ reminders, plan §3.6) — see GIFTS_REMIND_START: computed lines at the top of Gifts and in Home Base's 🔴 NOW
//   (window.giftNowLines — Mom only, never a present's name). gifts/occasions/<oid>.orderBy = her "order the last presents by" date.
// GIFTS_GROUPS (her ask + "yes" 2026-11-20) — see GIFTS_GROUPS_START: 👧 Kids · <each group> buttons on People (always opens on Kids);
//   gifts/groups/<gid>/secs/<sid> {name, emoji, order}  a group's OWN sections, kept across occasions (none = one 🎁 Gifts, unsaved);
//   the kids keep the occasion's sections. Section choices follow the (first) person's group.
// FROMOTHERS (a mom's ask 2026-11-22: "a section for me to put in what certain grandparents or aunt and uncles are buying … I always
//   struggle about who did I tell which things to and forgetting if they are buying it or I am") — see FROMOTHERS_START:
//   gifts/items/<iid>.from = <pid>  someone else is buying it (absent = us) · .told / .yes / .got = "YYYY-MM-DD" (🗣 told them · 👍 they said yes · ✅ they've got it)
//   A from-others present never counts in Mom's money or lists (items() leaves it out; tally() too). Its status is kept, unused.
//   GIFTTUNE: it DOES count as a gift for that kid — "N presents · 🎁 M from others" on the People row, their page, Dad's rows, and
//   ⚖️ Even's gift count / "gifts behind" (never its dollars).
// GIFTFIND (Andrew's ask 2026-12-22) — 🔎 find a present by its name, to see who it's for; see GIFTFIND_START. Display only.
// GIFTPAPER (Andrew's ask 2026-12-22) — 🎨 the holiday's wrapping papers: who each one is for, a small picture, look up by paper; see
//   GIFTPAPER_START: gifts/papers/<id> {occ, name, auto?, pids?:[…], pic?, ts}. A present still carries its paper's NAME (items/.paper).
// GIFTSTEPS (Andrew's ask 2026-12-22) — every list of presents is split by status, left to do first, wrapped at the bottom. Display only.
// GIFTORDER (Andrew's ask 2026-12-24) — a bought present shows its order and its receipt; see GIFTORDER_START:
//   gifts/receipts/<rid>.orderUrl = the order's page (a present with no receipt keeps its own: gifts/items/<iid>.orderUrl)
// GIFTAUTO (Andrew's ask 2026-12-24) — a present on the list saves each change as it's made, no Save button; see GIFTAUTO_START.
// GIFTAUTOALL (Andrew's yes 2026-12-24) — so does every other pop-up here; something new is added when its pop-up closes.
// GIFTEACH (Andrew's ask 2026-12-25) — a 🤝 shared present can be marked given person by person (Advanced since GIFTOWN); see GIFTEACH_START:
//   gifts/items/<iid>.each = true (given person by person) · .gave = {<pid>: true} (who already has their part, while someone is still waiting)
// GIFTOWN (Andrew's fix 2026-12-25) — ✂️ split = each person's own present, with its own status, the price divided; see GIFTOWN_START:
//   gifts/items/<iid>.splitOf = <iid of the present they were split from> (the same on each of them)
// GIFTEXTRA (Andrew's ask 2026-12-25) — extras of a split pack wait in the 🗄 Stash; see GIFTEXTRA_START: gifts/items/<iid> {occ:"_hold", heldFrom, splitOf, extra:true}
// GIFTSTMENU (Andrew's ask 2026-12-25) — tap the status under a present's name for a small menu of statuses; see GIFTSTMENU_START.
// GIFTCATSTATUS (Andrew's ask 2026-12-25) — on a person's page, one status for a whole category at once; see GIFTCATSTATUS_START.
// GIFTWHEN (Andrew's ask 2026-12-25) — the day each person gets their presents, with reminders, linked to 🎉 Seasons & Events; see GIFTWHEN_START:
//   gifts/give/<oid>/<pid> {date?, sid?, iid?}   sid (+ iid) = the season/event (and its idea) it goes with; its day is read live
// GIFTSUBS (Andrew's ask 2026-12-25) — 🎉 sub-groups inside a group (the parties on Dad's side), and a give date for a whole sub-group or group; see GIFTSUBS_START:
//   gifts/groups/<gid>/subs/<sid> {name, order} · gifts/people/<pid>.sub = <sid> · gifts/give/<oid>/s_<sid> or g_<gid> = the same record as a person's
// GIFTPRICES (Andrew's ask 2026-12-25) — 💵 type prices right in a group's or sub-group's list; see GIFTPRICES_START
// GIFTFAST (Andrew's ask 2026-12-25) — ✅ All given and "4 left to give" on each group and sub-group, ＋ Present and Save and add another; see
//   GIFTFAST_START. A price paid on an 💭 Idea makes it 📦 Here (🛒 Ordered with a "coming by" date): GIFTPAIDST. No new data.
// GIFTHSAVE (Andrew's ask 2026-12-26) — 🎄 the monthly Christmas savings goal, on the newest Christmas's Budget; see GIFTHSAVE_START and holidaysave.js
// GIFTSHCOST (Andrew's ask 2026-12-26) — 🤝 a group's costs shared evenly with someone (Brooke in Polar); see GIFTSHCOST_START:
//   gifts/costs/<oid>/<gid> {with:{<pid>:true}, off?, budget?} · gifts/items/<iid>.pay = {gid, who, was?}: money sent, not a present (paid − = sent to Mom)
// GIFTCLOSE (Adrienne's ask 2026-12-27) — 🏁 wrap up a holiday and budget the next one; see GIFTCLOSE_START and closeout.js:
//   gifts/occasions/<oid>.wrap {act?, extra?, again?, change?, left?, at?} · .season = <the plan in 🎉 Seasons & Events it goes with> or "-" (none) ·
//   on the one it starts: .from = <oid> · .act = the budget for activities
// Totals are COMPUTED here, never stored (the esa.js rule). A gift for several people splits its cost evenly between them and
// counts once for each (🤝). Every write = one set/update/remove of ONE record (+ a log line). Nothing here touches schedules.
(function(){
"use strict";
let gfShF="all", gfShN=0, gfShKey="", gfData={}, gfOn=false, gfLoaded=false, gfOcc=null, gfView="people", gfPid=null, gfEdit=null, gfRoot=null, gfAh="", gfSelOn=false, gfSel={}, gfQuiet=null;
const GF_STATUS=[["idea","💭 Idea","#64748b"],["ordered","🛒 Ordered","#d97706"],["here","📦 Here","#0f766e"],["wrapped","🎀 Wrapped","#be185d"],["out","🎄 Under the tree","#15803d"],["packed","🚗 Packed","#0369a1"],["given","✅ Given","#16a34a"],["returned","↩ Returned","#7c3aed"],["dropped","✕ Dropped","#94a3b8"]];
const GF_NEXT={idea:"ordered",ordered:"here",here:"wrapped",wrapped:"given",out:"given",packed:"given"};
function nextOf(it){const s=it.status||"idea";if(s==="wrapped")return atHome(it)?"out":"packed";return GF_NEXT[s];}   // JOURNEY: wrapped → 🎄 under the tree (home) or 🚗 packed (somewhere else) → ✅ given
const GF_DEAD=["returned","dropped"];   // no longer counts toward money or gift counts
const GF_KINDS={
  christmas:{label:"🎄 Christmas",secs:[["special","⭐","Special"],["parents","🎁","From Mom & Dad"],["stocking","🧦","Stocking"],["eve","🌙","Christmas Eve box"]]},   // her pick 2026-11-20 · NOSANTA (her ask 2026-11-20: "reword the santa section in case a kid sees it while working"; her word "⭐ Special")
  birthday:{label:"🎂 Birthday",secs:[["main","🎁","Main gift"],["party","🎈","Party"],["small","🧁","Small things"]]},
  easter:{label:"🐣 Easter",secs:[["basket","🧺","Basket"],["main","🎁","Gift"]]},
  other:{label:"🎁 Other",secs:[["gifts","🎁","Gifts"]]}};
const GF_GROUPS=[["kids","👧","Kids"],["mom","👩","Mom's side"],["dad","👨","Dad's side"],["friends","🤝","Friends"],["teachers","🍎","Teachers"],["other","🎁","Everyone else"]];
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function money(n){n=+n||0;return "$"+n.toFixed(2).replace(/\.00$/,"").replace(/\B(?=(\d{3})+(?!\d))/g,",");}
function num(v){v=String(v==null?"":v).replace(/[^0-9.\-]/g,"");return v===""||isNaN(+v)?null:+v;}
function today(){return (typeof _todayStr==="function")?_todayStr():new Date().toISOString().slice(0,10);}
function dry(){return typeof _dryRun==="function"&&_dryRun();}
function write(path,val,op){svWrite(path,val,op);}   // GIFTSAVE: every save is watched until the server has it
function log(text){if(gfQuiet){gfQuiet.log=text;return;}const rec={at:Date.now(),text:String(text).slice(0,200)};const d=gfData;(d.log=d.log||{})["local"+rec.at]=rec;write("gifts/log",rec,"push");}
// GIFTSAVE_START — a save that doesn't get through is kept and said out loud (Andrew's report 2026-12-25: two people saved, then five presents and a
// bulk ✅ Given were gone after a reload, with no warning). Firebase holds a save in the page's memory until the server has it, so when the
// connection goes quiet everything looks saved ("✓ Saved", the Live dot) and a reload throws it away. A refused save was never checked either.
//   · Every write (but the log's lines) is noted on this device (localStorage ha_gf_out: where, what, and what was there before) and forgotten when the server has it.
//   · Notes left by an earlier page load go in as soon as the gift list is in, each only where the server still has what this device saw before
//     the change. Already there, or changed by someone since = the note is dropped, theirs stays. Kept 7 days, as index.html's 📮 OUTBOX does.
//   · Not on the server after 4 seconds, or refused: a bar at the top of Gifts (and Dad's Gifts) says how many, with Try again. It never names a present.
//   · window.gfBusy: a new version of the app waits while a save is on its way or a Gifts pop-up is open (haBusyReason).
// A receipt's photos are too big to note, so the bar asks her to keep the page open for those. Dry run notes and writes nothing.
const SV_KEY="ha_gf_out",SV_SESS=Date.now().toString(36)+Math.random().toString(36).slice(2,6),SV_SLOW=4000,SV_AGE=7*864e5,SV_BIG=60000;
let svSnap=null,svN=0,svP={},svNoDb=false,svWarned=false;   // svSnap = the list as Firebase last gave it · svP {<note id>: {at,L,kept,no}} saves on their way (no = refused)
function svLoad(){try{const o=JSON.parse(HA_LS.getItem(SV_KEY)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{};}catch(e){return {};}}
function svStore(o){try{if(Object.keys(o).length)HA_LS.setItem(SV_KEY,JSON.stringify(o));else if(HA_LS.removeItem)HA_LS.removeItem(SV_KEY);else HA_LS.setItem(SV_KEY,"{}");return true;}catch(e){return false;}}
function svForget(id){const o=svLoad();if(o[id]){delete o[id];svStore(o);}}
function svCanon(v){   // the same value however Firebase hands it back
  if(v==null)return "null";if(typeof v!=="object")return JSON.stringify(v);
  const K=Object.keys(v).filter(k=>svCanon(v[k])!=="null").sort();return K.length?"{"+K.map(k=>JSON.stringify(k)+":"+svCanon(v[k])).join(",")+"}":"null";
}
function svAt(path){return svSnap&&/^gifts\//.test(path)?svSnap.child(path.slice(6)).val():undefined;}   // undefined = can't tell
function svLeaves(path,val,op){   // what a write changes: [{p,v,w}] (w = what was there)
  const L=op==="update"?Object.keys(val||{}).map(k=>({p:path+"/"+k,v:val[k]})):[{p:path,v:op==="remove"?null:val}];
  return L.map(x=>{const w=svAt(x.p),o={p:x.p,v:x.v===undefined?null:x.v};if(w!==undefined)o.w=w;return o;});
}
function svWrite(path,val,op){
  if(dry())return;if(typeof db==="undefined"||!db){svNoDb=true;svShow();return;}
  if(op==="push"){db.ref(path).push(val);return;}   // a line in the log isn't watched
  const L=svLeaves(path,val,op);let p=null,err=false;
  try{const r=db.ref(path);p=op==="set"?r.set(val):op==="remove"?r.remove():r.update(val);}catch(e){err=true;try{console.error("gifts: save failed",e);}catch(x){}}
  if(!err&&!(p&&typeof p.then==="function"))return;
  const id=SV_SESS+"_"+(++svN),txt=JSON.stringify(L),rec=svP[id]={at:Date.now(),L:JSON.parse(txt),kept:false,no:err};
  if(L.length&&txt.length<=SV_BIG){const o=svLoad();o[id]={s:SV_SESS,n:svN,at:rec.at,L:rec.L};rec.kept=svStore(o);}
  const t=typeof setTimeout==="function"?setTimeout(svShow,SV_SLOW+50):0,stop=()=>{if(t&&typeof clearTimeout==="function")clearTimeout(t);};   // one look, once it should have been there
  if(p&&p.then)p.then(()=>{stop();delete svP[id];svForget(id);svShow();},()=>{stop();rec.no=true;svShow();});
  svShow();
}
function svDue(x,mine){   // mine = {path: what this device just sent there again}; a noted change → what to do with it now: "send" · "drop" (it's there already, or someone changed it since)
  if(!/^gifts\//.test(x.p))return "send";
  const cur=svCanon(svAt(x.p)),it=/^gifts\/items\/([^\/]+)\/./.exec(x.p);
  if(cur===svCanon(x.v)||(it&&svAt("gifts/items/"+it[1])==null))return "drop";   // a present deleted meanwhile doesn't come back as a scrap
  return ("w" in x&&cur===svCanon(x.w))||(mine&&cur===mine[x.p])?"send":"drop";
}
function svSend(L,mine){   // → true when something was sent again
  const up={};let n=0;
  L.forEach(x=>{if(svDue(x,mine)!=="send")return;n++;if(mine)mine[x.p]=svCanon(x.v);
    if(/^gifts\//.test(x.p))up[x.p.slice(6)]=x.v;
    else if(/^giftShare\//.test(x.p)){const on=shareAny(x.p.slice(10));svWrite(x.p,on?true:null,on?"set":"remove");}   // Dad's flag follows what's shared now
    else svWrite(x.p,x.v,x.v==null?"remove":"set");});
  if(Object.keys(up).length)svWrite("gifts",up,"update");return n>0;
}
function svReplay(){   // the list has just come in: what an earlier page load couldn't save
  if(dry()||!svSnap)return;const o=svLoad(),K=Object.keys(o).filter(k=>o[k]&&o[k].s!==SV_SESS).sort((a,b)=>(o[a].at-o[b].at)||(o[a].n-o[b].n));if(!K.length)return;let n=0;const mine={};
  K.forEach(k=>{const e=o[k];if(Date.now()-(e.at||0)<SV_AGE&&Array.isArray(e.L)&&svSend(e.L,mine))n++;svForget(k);});   // sent again = noted again under this page load
  if(n){const t="🔁 Put back "+n+" gift change"+(n===1?"":"s")+" that hadn't saved";log(t);toast(t);}
}
function gfSaveRetry(){
  const no=Object.keys(svP).filter(k=>svP[k].no),mine={};
  if(no.length)no.forEach(k=>{const e=svP[k];delete svP[k];svSend(e.L,mine);svForget(k);});
  else try{db.goOffline();db.goOnline();}catch(e){}   // a connection that went quiet: a fresh one sends everything still waiting
  svShow();try{if(typeof gdRoot!=="undefined"&&gdRoot)gdDraw();else if(!gfEdit)gfDraw();}catch(e){}
}
function svText(){   // "" = nothing to say
  const now=Date.now(),W=Object.keys(svP).map(k=>svP[k]),no=W.filter(x=>x.no),slow=W.filter(x=>!x.no&&now-x.at>=SV_SLOW),n=no.length||(slow.length?W.length:0),what=n+" gift change"+(n===1?"":"s");
  if(svNoDb)return "⚠ Not connected. Changes here aren't being saved. Reload the app.";
  if(!n)return "";const keep=(no.length?no:W).every(x=>x.kept)?"":" Keep this page open until they do.";
  return no.length?"⚠ "+what+" didn't save."+keep:"⚠ "+what+(n===1?" hasn't":" haven't")+" saved yet. Check the internet."+(keep||" Kept on this device until then.");
}
function svPage(){try{return document.querySelector("#gf-page")||document.querySelector("#gd-page")||null;}catch(e){return null;}}
function svShow(){   // the bar lives beside the page, so it goes when she leaves Gifts and every draw puts it back
  try{
    const t=svText(),here=svPage();let b=document.getElementById("gf-unsaved");
    if(t&&here){
      if(!b){b=document.createElement("div");b.id="gf-unsaved";b.setAttribute("role","alert");b.style.cssText="position:fixed;top:0;left:0;right:0;z-index:10000;background:#b91c1c;color:#fff;font:700 13px 'DM Sans',sans-serif;padding:10px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 2px 8px rgba(0,0,0,.25)";
        b.innerHTML='<span style="flex:1"></span><button onclick="gfSaveRetry()" style="font:inherit;padding:7px 12px;border:none;border-radius:9px;background:#fff;color:#b91c1c;cursor:pointer">Try again</button>';here.parentNode.appendChild(b);}
      b.firstChild.textContent=t;b.lastChild.style.display=svNoDb?"none":"";svWarned=true;
    }else if(b)b.remove();
    if(!t&&svWarned){svWarned=false;toast("✓ Everything in Gifts is saved now");}
  }catch(e){}
}
function gfBusy(){return Object.keys(svP).length>0||(!!svPage()&&!!(gfEdit||(typeof gdEdit!=="undefined"&&gdEdit)||Object.keys(gfPrcD).length));}
Object.assign(window,{gfSaveRetry,gfBusy});
// GIFTSAVE_END
function toast(m){if(gfQuiet){gfQuiet.msg=m;return;}if(typeof gwShowToast==="function")gwShowToast(m);}
function slug(t){return String(t||"").toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40)||"x";}
function newId(node,base){let id=base,n=2;const o=gfData[node]||{};while(o[id])id=base+"-"+(n++);return id;}
function uid(){return "g"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function node(n){return gfData[n]=gfData[n]||{};}
function chip(t,c,solid){return '<span class="gf-chip" style="'+(solid?"background:"+c+";color:#fff;border-color:"+c:"color:"+c+";border-color:"+c+"55")+'">'+esc(t)+'</span>';}
function st(k){return GF_STATUS.find(s=>s[0]===k)||GF_STATUS[0];}

// ── what's there ─────────────────────────────────────────────────────────────
function occs(){const o=gfData.occasions||{};return Object.keys(o).map(id=>Object.assign({id},o[id])).sort((a,b)=>String(a.date||"").localeCompare(String(b.date||""))||String(a.name).localeCompare(String(b.name)));}
function occ(oid){const o=(gfData.occasions||{})[oid];return o?Object.assign({id:oid},o):null;}
function secsOf(o){const s=(o&&o.secs)||{};return Object.keys(s).map(id=>Object.assign({id},s[id])).sort((a,b)=>(a.order||0)-(b.order||0));}
function groups(){
  const S=gfData.groups||{};const out=GF_GROUPS.map((g,i)=>{const a=(g[0]==="mom"||g[0]==="dad")&&typeof haAdult==="function"?haAdult(g[0],""):"";return Object.assign({id:g[0],emoji:g[1],name:a?a+"'s side":g[2],order:i},S[g[0]]||{});});   // 🏡 HHNAMES: a household's "Wendy's side"
  Object.keys(S).forEach(id=>{if(!GF_GROUPS.some(g=>g[0]===id))out.push(Object.assign({id,order:99},S[id]));});
  return out.filter(g=>!g.gone).sort((a,b)=>(a.order||0)-(b.order||0));
}
function roster(){try{return (typeof ROSTER_DEF!=="undefined"&&Array.isArray(ROSTER_DEF))?ROSTER_DEF:[];}catch(e){return [];}}
function people(){
  const S=gfData.people||{};
  const kids=roster().map(k=>Object.assign({id:"k_"+k.id,name:k.name,group:"kids",kid:k.id,color:k.color},S["k_"+k.id]||{},{name:k.name,kid:k.id,color:k.color}));
  const rest=Object.keys(S).filter(id=>!/^k_/.test(id)).map(id=>Object.assign({id},S[id]));
  return kids.concat(rest).filter(p=>!p.gone);
}
function person(pid){return people().find(p=>p.id===pid)||((gfData.people||{})[pid]?Object.assign({id:pid},gfData.people[pid]):null);}
function allItems(oid){const o=gfData.items||{};return Object.keys(o).map(id=>Object.assign({id},o[id])).filter(it=>!oid||it.occ===oid);}   // FROMOTHERS: every present, someone else's too
function ours(it){return !(it&&it.from);}   // FROMOTHERS: THE rule — a present someone else is buying is never in Mom's money or lists
function items(oid){return allItems(oid).filter(it=>ours(it)&&!isPay(it));}   // Mom's own presents (every total, view, reminder and offer reads these)
function pidsOf(it){return Array.isArray(it.pids)?it.pids.filter(Boolean):(it.pids&&typeof it.pids==="object"?Object.values(it.pids):[]);}
function live(it){return GF_DEAD.indexOf(it.status)<0;}
function curOcc(){
  const O=occs();if(gfOcc&&O.some(o=>o.id===gfOcc))return gfOcc;
  let saved=null;try{saved=HA_LS.getItem("ha_gf_occ");}catch(e){}
  if(saved&&O.some(o=>o.id===saved))return gfOcc=saved;
  const t=today(),open=O.filter(o=>!o.closed);const next=open.find(o=>String(o.date||"")>=t)||open[open.length-1]||O[O.length-1];
  return gfOcc=next?next.id:null;
}

// ── money (computed, never stored) ───────────────────────────────────────────
function plan(oid,key){return ((gfData.plan||{})[oid]||{})[key]||{};}
function share(it,pid){const P=pidsOf(it);if(P.indexOf(pid)<0)return 0;   // SPLIT: her own split when she set one, else even
  const sp=it.split;if(sp&&typeof sp==="object"){const tot=P.reduce((a,x)=>a+(+sp[x]>0?+sp[x]:0),0);if(tot>0)return (+sp[pid]>0?+sp[pid]:0)/tot;}
  return 1/P.length;}
function tally(list,w){   // w(it) = this item's weight for whoever we're adding up (1 for the whole occasion)
  const T={paid:0,toBuy:0,count:0,shared:0,by:{}};
  list.forEach(it=>{const f=w(it);if(!f||!live(it)||!ours(it))return;   // FROMOTHERS: never Mom's money, whatever list it's handed
    const paid=num(it.paid),pl=num(it.plan);
    if(paid!=null)T.paid+=paid*f;else if(pl!=null)T.toBuy+=pl*f;
    if(isPay(it))return;   // GIFTSHCOST: money sent is Mom's money, but not a present
    T.count++;if(pidsOf(it).length>1)T.shared++;T.by[it.status||"idea"]=(T.by[it.status||"idea"]||0)+1;});
  return T;
}
function personTot(oid,pid,sid){const T=tally(items(oid).filter(it=>!sid||it.sec===sid).map(it=>forPid(it,pid)),it=>share(it,pid));const p=plan(oid,pid);T.budget=sid?secBudget(oid,pid,sid):num(p.budget);return T;}
function secEachOf(oid,pid){const pr=person(pid);return pr?(plan(oid,"g_"+(pr.group||"other")).secEach||{}):{};}   // GIFTTUNE 4 (worksheet: "a budget for each category … the same for every kid")
function secBudget(oid,pid,sid){const own=num((plan(oid,pid).sec||{})[sid]);return own!=null?own:num(secEachOf(oid,pid)[sid]);}   // their own number always wins
function groupTot(oid,gid){
  const T=tally(items(oid).concat(pays(oid)),grpWeight(gid));   // GIFTSHCOST: + money sent for this group
  T.budget=num(plan(oid,"g_"+gid).budget);return T;
}
function occTot(oid){const T=tally(items(oid).concat(pays(oid)),()=>1);/* GIFTSHCOST */const o=occ(oid)||{};T.budget=num(o.budget);return T;}
function left(T){return T.budget==null?null:T.budget-T.paid-T.toBuy;}

// ── drawing ──────────────────────────────────────────────────────────────────
function bar(T){
  if(T.budget==null||!(T.budget>0))return "";
  const p=Math.min(100,T.paid/T.budget*100),q=Math.min(100-p,T.toBuy/T.budget*100),over=T.paid+T.toBuy>T.budget+0.005;
  return '<div class="gf-bar"><i style="width:'+p.toFixed(1)+'%;background:'+(over?"#dc2626":"#16a34a")+'"></i><i style="width:'+q.toFixed(1)+'%;background:'+(over?"#fca5a5":"#bbf7d0")+'"></i></div>';
}
function sumLine(T){
  let h='<b>'+money(T.paid)+'</b> paid';
  if(T.toBuy)h+=' · '+money(T.toBuy)+' still to buy';
  if(T.budget!=null){const L=left(T);h+=' · budget '+money(T.budget)+' · <b style="color:'+(L<-0.005?"#dc2626":"#16a34a")+'">'+(L<-0.005?money(-L)+" over":money(L)+" left")+'</b>';}
  return h;
}
function counts(T){return GF_STATUS.filter(s=>T.by[s[0]]).map(s=>'<span title="'+esc(s[1])+'">'+s[1].split(" ")[0]+T.by[s[0]]+'</span>').join(" ");}
function occBar(){
  const O=occs(),cur=curOcc();
  let h='<div class="gf-occs">'+O.filter(o=>!o.closed||o.id===cur).map(o=>'<button class="gf-occ'+(o.id===cur?" on":"")+'" onclick="gfPickOcc(\''+esc(o.id)+'\')">'+esc(o.name)+'</button>').join("");
  h+='<button class="gf-occ" onclick="gfNewOcc()">＋ Occasion</button>';
  const past=O.filter(o=>o.closed&&o.id!==cur);
  if(past.length)h+='<select class="gf-sel" onchange="if(this.value)gfPickOcc(this.value)"><option value="">📜 Past…</option>'+past.slice().reverse().map(o=>'<option value="'+esc(o.id)+'">'+esc(pastLabel(o))+'</option>').join("")+'</select>';   // GIFTS_OCC: totals, newest first
  return h+'</div>';
}
function emptyView(){
  const t=today(),y=+t.slice(0,4)+((t.slice(5)>"12-25")?1:0);
  return '<div class="gf-card gf-start"><div style="font-size:40px">🎄</div><div class="gf-h2">Christmas '+y+'</div>'+
    '<div class="gf-sub">'+((typeof hhWords==="function"&&hhWords())?'Add the people you buy for':'Every kid is already on the list. Add anyone else')/* 🏡 HHWORDS */+', give each person a budget, and track every present — what you planned, what you paid, where it\'s hidden and which paper it\'s in.</div>'+
    '<button class="gf-big" onclick="gfStartOcc(\'christmas\')">Start Christmas '+y+'</button>'+
    '<div style="margin-top:10px"><button class="gf-tool" onclick="gfNewOcc()">Or start a birthday or another occasion</button></div></div>';
}
function occHead(o){
  const T=occTot(o.id);
  return '<div class="gf-card"><div class="gf-hd"><span>'+esc(o.name)+'</span>'+(o.date?'<span class="gf-days">'+daysTo(o.date)+'</span>':'')+
    '<button class="gf-tool gf-hdb" onclick="gfOccEdit()">✏️</button></div><div class="gf-bd"><div'+prcTag("occ")+'>'+bar(T)+'<div class="gf-line">'+sumLine(T)+'</div>'+
    '<div class="gf-line" style="color:#475569">'+T.count+' present'+(T.count===1?'':'s')+(T.count?' · '+counts(T):'')+'</div></div>'+
    dadSeesLine(o)+   // GIFTS_DAD: 👨 Dad sees: …
    (o.closed&&!clCard(o)/* GIFTCLOSE: its own card says it, with Reopen */?'<div class="gf-line" style="color:#64748b">📜 Past — ✏️ and untick Done to reopen it.</div>':'')+'</div></div>';   // GIFTS_OCC
}
function daysTo(iso){const a=new Date(today()+"T12:00:00"),b=new Date(String(iso)+"T12:00:00");const d=Math.round((b-a)/864e5);return isNaN(d)?"":d>1?d+" days to go":d===1?"tomorrow":d===0?"today":"";}
function peopleView(o){
  let h=occHead(o)+clCard(o)/* GIFTCLOSE */+hsCard(o)/* GIFTHSAVE */+stashCard(o);   // STASH: presents on hold, offered to this holiday
  const star=occStar(o);   // GIFTS_OCC: a birthday's person first and open; everyone else folds under "Others giving or getting"
  if(star)h+=starCard(o,star)+othersBtn(o,star);
  const P=people().filter(p=>p.id!==star);
  if(!star||gfOthersOpen===o.id)h+=grpBar();   // GIFTS_GROUPS: 👧 Kids · each group · ＋ Group
  if(!star||gfOthersOpen===o.id)groups().filter(g=>g.id===curGrp()).forEach(g=>{   // GIFTS_GROUPS: only the group she picked
    const ps=P.filter(p=>(p.group||"other")===g.id);if(!ps.length){if(g.id!=="kids")h+=grpEmptyCard(g);return;}   // GIFTS_GROUPEDIT: a new group shows, with ＋ Add a person
    const T=groupTot(o.id,g.id);
    h+='<div class="gf-card"><div class="gf-ghd"><span>'+esc(g.emoji||"")+' '+esc(g.name)+'</span><span class="gf-gsum"'+prcTag("g")+'>'+money(T.paid)+(T.budget!=null?' / '+money(T.budget):'')+'</span>'+(g.id!=="kids"?'<button class="gf-tool" onclick="gfEditGroup(\''+esc(g.id)+'\')">✏️</button>':'')+   // GIFTS_GROUPEDIT: rename / delete this group
      '<button class="gf-tool" onclick="gfGroupBudget(\''+esc(g.id)+'\')">💲</button></div>'+(T.budget!=null?'<div style="padding:0 14px"'+prcTag("gbar")+'>'+bar(T)+'</div>':'')+fastRow(o,"g_"+g.id)/* GIFTFAST */+shPart(o,g)/* GIFTSHCOST */+grpSecLine(g)+grpGiveRow(o,g)/* GIFTSUBS */+dadGroupRow(o,g)+'<div class="gf-bd">';   // GIFTS_GROUPS · GIFTS_DAD: 👨 share the whole group
    subParts(g,ps).forEach(part=>{h+=subHead(o,g,part);part.ps.forEach(p=>{const PT=personTot(o.id,p.id),FN=othersFor(o.id,p.id).length,N=PT.count+FN;   // FROMOTHERS: their count of presents someone else is buying · GIFTTUNE: they count as gifts (N), never money
      h+='<button class="gf-prow" onclick="gfOpenPerson(\''+esc(p.id)+'\')"><span class="gf-dot" style="background:'+esc(p.color||"#94a3b8")+'"></span>'+
        '<span class="gf-pn"'+prcTag("p_"+p.id)+'>'+esc(p.name)+'<span class="gf-pc">'+(N?N+' present'+(N===1?'':'s')+(PT.shared?' · 👤 '+(PT.count-PT.shared)+' own · 🤝 '+PT.shared+' shared':'')+(PT.count?' · '+counts(PT):''):'nothing yet')+(FN?' · 🎁 '+FN+' from others':'')+giveTag(o.id,p.id)+'</span>'+bar(PT)+secChips(o,p.id,PT)+'</span>'+   // SECTOTALS: money by section under the row
        moreBox(o.id,p.id)+'<span class="gf-amt"'+prcTag("a_"+p.id)+'>'+money(PT.paid)+(PT.budget!=null?'<small> / '+money(PT.budget)+'</small>':'')+'</span></button>'+prcRows(o,g,p);});});   // GIFTSUBS: under their sub-group
    h+='</div></div>';
  });
  const nobody=items(o.id).filter(it=>!pidsOf(it).length);
  if(nobody.length)h+='<div class="gf-card"><div class="gf-ghd"><span>💭 Not for anyone yet</span></div><div class="gf-bd">'+stepRows(nobody,null)+'</div></div>';
  h+='<div class="gf-acts"><button class="gf-tool" onclick="gfNewItem(null,null)">＋ Present</button><button class="gf-tool" onclick="gfNewPerson()">＋ Person</button><button class="gf-tool" onclick="gfGo(\'dates\')">🎂 People &amp; dates</button><button class="gf-tool" onclick="gfTagsToggle()">🏷 Want · need · wear · read: '+(tagsOn()?'on':'off')+'</button></div>';   // GIFTS_GROUPS: ＋ Group is on the group bar · WNWR
  return h;
}
// SECTOTALS (Sara's ask 2026-11-22: "where it says what you have spent on each kids could it separate it to the categories? … so I can see
// which category is low … on the overview page too"): under each person's row on People, one small chip per section they have — paid,
// + still to buy, / that section's budget (red over, green under). Same numbers as their page (personTot per section; shared presents
// by share; returned/dropped don't count). No chips for someone with nothing, or for a group with just one section. Display only.
function secChips(o,pid,PT){
  const S=secsFor(o,[pid]);if(S.length<2||subsOf(grpOfPids([pid])).length)return "";   // GIFTSUBS: a group with sub-groups doesn't repeat its sections under each person
  const R=S.map(s=>({s,T:personTot(o.id,pid,s.id)})),known=S.map(s=>s.id);
  if(!PT.count&&!R.some(r=>r.T.budget!=null))return "";
  const NT=tally(items(o.id).filter(it=>known.indexOf(it.sec)<0),it=>share(it,pid));NT.budget=null;   // 📦 No section, as on their page — only when it has something
  if(NT.count)R.push({s:{emoji:"📦",name:"No section"},T:NT});
  return '<span class="gf-secs">'+R.map(r=>{const T=r.T,L=left(T);
    return '<span class="gf-sc">'+esc(r.s.emoji||"")+' '+esc(r.s.name)+' <b>'+money(T.paid)+'</b>'+(T.toBuy?' +'+money(T.toBuy)+' to buy':'')+
      (T.budget!=null?' <b style="color:'+(L<-0.005?"#dc2626":"#16a34a")+'">/ '+money(T.budget)+'</b>':'')+'</span>';}).join("")+'</span>';
}
function needsChips(it){const n=it.needs||{};return (n.batt?'<span>🔋 '+esc(n.batt===true?"batteries":n.batt)+'</span>':'')+(n.build?'<span>🔧 assemble</span>':'')+(n.charge?'<span>🔌 charge</span>':'');}
function dueChip(it){if(!it.due||it.status!=="ordered")return "";const late=String(it.due)<today();return late?chip("📦 late — due "+shortDate(it.due),"#dc2626"):'<span>📦 by '+esc(shortDate(it.due))+'</span>';}
function shortDate(iso){const d=new Date(String(iso)+"T12:00:00");return isNaN(d)?String(iso):d.toLocaleDateString("en-US",{month:"short",day:"numeric"});}
function itemRow(it,pid){
  it=forPid(it,pid);   // GIFTEACH: on a person's page, their own part
  const P=pidsOf(it),menu=stMenu(it,pid),nm=x=>(person(x)||{}).name||"?";
  const both="🤝 ",sib=pid?ownSibs(it):[],who=pid?(P.length>1?chip(both+"with "+P.filter(x=>x!==pid).map(nm).join(", "),"#0e7490"):sib.length?chip("✂️ split with "+names(sib.reduce((a,x)=>a.concat(pidsOf(x)),[])),"#0e7490"):""):(P.length?chip((P.length>1?both:"👤 ")+P.map(nm).join(", "),P.length>1?"#0e7490":"#334155"):chip("🗄 no one yet","#64748b"));
  const amt=num(it.paid)!=null?money(num(it.paid)):(num(it.plan)!=null?'<span style="color:#64748b">plan '+money(num(it.plan))+'</span>':'—');
  const picked=!!gfSel[it.id];
  const onHold=it.occ===GF_HOLD?chip("🗄 on hold","#7c3aed"):"";   // STASH
  return '<div class="gf-item'+(live(it)?'':' dead')+(picked?' picked':'')+(menu?' gf-sto':'')+'"><button class="gf-ib" onclick="'+(gfSelOn?'gfPick':'gfEditItem')+'(\''+esc(it.id)+'\')">'+(gfSelOn?'<span class="gf-box">'+(picked?'✓':'')+'</span>':'')+'<div class="gf-it"><b>'+esc(it.name)+'</b></div><div class="gf-im">'+stChip(it,pid)+onHold+who+eachChip(it,pid)+
    dueChip(it)+(it.where?'<span>📍 '+esc(it.where)+'</span>':'')+(it.paper?'<span>🎀 '+paperPic(it.paper,it.occ)+esc(it.paper)+'</span>':'')+(it.store?'<span>🏬 '+esc(it.store)+'</span>':'')+rcptChip(it)+needsChips(it)+'</div></button>'+
    '<div class="gf-ia"><div class="gf-amt">'+amt+(P.length>1&&pid&&num(it.paid)!=null?'<small> ('+money(Math.round(num(it.paid)*share(it,pid)*100)/100)+(it.split?' their share':' each')+')</small>':'')+kindChip(it)+'</div>'+(gfSelOn?'':'<div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end">'+nextBtns(it,pid)+
    '<button class="gf-tool gf-mini" title="Move to…" onclick="gfMove(\''+esc(it.id)+'\')">↪</button></div>')+'</div>'+menu+'</div>';
}
function personView(o,pid){
  const p=person(pid);if(!p){gfView="people";return peopleView(o);}
  const T=personTot(o.id,pid),S=secsFor(o,[pid]),mine=items(o.id).filter(it=>pidsOf(it).indexOf(pid)>=0),FN=othersFor(o.id,pid).length,N=T.count+FN;   // GIFTTUNE: someone else's present counts as a gift, never money
  let h='<button class="gf-tool" style="margin-bottom:8px" onclick="gfBack()">← Everyone</button>';
  h+='<div class="gf-card"><div class="gf-hd" style="background:'+esc(p.color||"#475569")+'"><span>'+esc(p.name)+' · '+esc(o.name)+'</span><button class="gf-tool gf-hdb" onclick="gfEditPerson(\''+esc(pid)+'\')">✏️</button></div>'+
    '<div class="gf-bd">'+bar(T)+'<div class="gf-line">'+sumLine(T)+'</div><div class="gf-line" style="color:#475569">'+N+' present'+(N===1?'':'s')+(T.shared?' · 👤 '+(T.count-T.shared)+' just theirs · 🤝 '+T.shared+' shared':'')+(FN?' · 🎁 '+FN+' from others':'')+(p.paper?' · 🎀 '+esc(p.paper):'')+'</div>'+
    (p.sizes?'<div class="gf-line">👕 '+esc(p.sizes)+'</div>':'')+   // GIFTS_OCC
    pdLine(p)+   // PEOPLEDATES: their dates + ticks (✏️ edits them)
    giveLine(o.id,pid)+subRow(p)+   // GIFTWHEN · GIFTSUBS
    '<div style="margin-top:6px"><button class="gf-tool" onclick="gfBudget(\''+esc(pid)+'\')">💲 Budget</button><button class="gf-tool" onclick="gfGive(\''+esc(pid)+'\')">📅 Give date</button>'+moreBtn(curOcc(),pid)+'</div></div></div>';
  h+=dadShareCard(o,pid);   // GIFTS_DAD: 👨 Share with Dad — off · look · edit, this holiday
  h+=lastTime(o,pid);   // GIFTS_OCC: 🕰 what they got before
  h+=wishCard(o,pid);   // GIFTS_WISH: 💌 a kid's own wish list
  h+=kindRow(mine,pid);   // WNWR: the kid's want · need · wear · read · do boxes
  h+=ownSharedRow(mine);   // OWNSHARED: All · Just theirs · Shared (by how many kids)
  const known=S.map(s=>s.id);
  S.concat(mine.some(it=>known.indexOf(it.sec)<0)?[{id:"",emoji:"📦",name:"No section"}]:[]).forEach(s=>{
    const L=mine.filter(it=>(s.id?it.sec===s.id:known.indexOf(it.sec)<0)&&ownSharedPass(it)),ST=s.id?personTot(o.id,pid,s.id):null;
    h+='<div class="gf-card"><div class="gf-ghd"><span>'+esc(s.emoji||"")+' '+esc(s.name)+'</span><span class="gf-gsum">'+(ST?money(ST.paid)+(ST.budget!=null?' / '+money(ST.budget):''):'')+'</span>'+
      (s.id?'<button class="gf-tool" onclick="gfNewItem(\''+esc(pid)+'\',\''+esc(s.id)+'\')">＋</button>':'')+catBtn(pid,s.id)+'</div>'+(ST&&ST.budget!=null?'<div style="padding:0 14px">'+bar(ST)+'</div>':'')+
      '<div class="gf-bd">'+catMenu(pid,s.id)+(L.length?stepRows(L,pid):'<div class="gf-empty">'+(gfShF==="all"?'Nothing here yet.':'None of these here.')+'</div>')+'</div></div>';
  });
  h+=fromPart(o,pid);   // FROMOTHERS: 🎁 what someone else is buying them — after the sections, outside every total
  return h;
}
// OWNSHARED_START (her ask + yes 2026-11-20: "when you … click on the kid, I would like the option to see all those things separated for
// the things that are individual … how many individual items they have as well versus how many group items. And then there should also
// be a filter for like the group items if it has, all 4 kids or if it just has 2 kids"): a kid's page counts 👤 just theirs vs 🤝 shared,
// and filters the list — All · 👤 Just theirs · 🤝 Shared, then by how many kids share it. Opens on All every time (gfOpenPerson);
// display only — the money is unchanged (a kid still carries their share of a shared present).
function ownSharedPass(it){const n=pidsOf(it).length;if(gfShF==="own")return n===1;if(gfShF==="shared")return n>1&&(!gfShN||n===gfShN);return true;}
function ownSharedRow(mine){
  const L=mine.filter(live),own=L.filter(it=>pidsOf(it).length===1).length,sh=L.filter(it=>pidsOf(it).length>1);if(!sh.length)return "";   // nothing shared → no filter
  const b=(on,click,lbl)=>'<button class="gf-vw'+(on?" on":"")+'" onclick="'+click+'">'+lbl+'</button>';
  let h='<div class="gf-views" style="margin:0 0 8px">'+b(gfShF==="all","gfShareSet('all')","All ("+L.length+")")+b(gfShF==="own","gfShareSet('own')","👤 Just theirs ("+own+")")+b(gfShF==="shared","gfShareSet('shared')","🤝 Shared ("+sh.length+")")+'</div>';
  if(gfShF==="shared"){const kidsN=kids().length,by={};sh.forEach(it=>{const n=pidsOf(it).length;by[n]=(by[n]||0)+1;});
    h+='<div class="gf-views" style="margin:-4px 0 10px">'+b(!gfShN,"gfShareSize(0)","All shared")+Object.keys(by).map(Number).sort((a,b)=>b-a).map(n=>b(gfShN===n,"gfShareSize("+n+")",(n===kidsN?"With everyone ("+n+")":n+" kids")+" · "+by[n])).join("")+'</div>';}
  return h;
}
function gfShareSet(f){gfShF=f;gfShN=0;gfDraw();}
function gfShareSize(n){gfShF="shared";gfShN=+n||0;gfDraw();}
// OWNSHARED_END
// FROMOTHERS_START (a mom's ask 2026-11-22: "Is there a section for me to put in what certain grandparents or aunt and uncles are
// buying? … I always struggle about who did I tell which things to and forgetting if they are buying it or I am"):
//   · a present's sheet: 🎁 Who's buying it? — 🏠 Us (nothing stored) or one of her own people (not the kids, not Dad), or a typed
//     name (an existing person with that name, else a new person in "Everyone else" — ONE update on gifts/people, then the present).
//     Saved on the present as from:<pid>, in its ONE set. Picking 🏠 Us takes from off — its status was never touched, so it is back
//     exactly where it was.
//   · two ticks on it: 🗣 Told them · ✅ They've got it — told / got = the day, ONE update each; un-ticking removes it. They stand in
//     for the 🛒 → 📦 → 🎀 journey on screen. Changing the giver clears them (telling one person isn't telling another).
//   · never in Mom's money or logistics: items() leaves it out (and tally() checks too), so no total, budget, ⚖️ Even, list, Eve,
//     ☑ Select, receipt, reminder, Last time, Past total or Stash offer ever sees it.
//   · it shows: on the person's page (🎁 From others, by giver, after the sections) · their People row ("· 🎁 N from others") ·
//     ⚖️ Even (a count row, never behind / ahead) · 🎁 From others view (one card per giver, "N told · N got it") · Dad's side (his
//     shared people only, the ticks his to tap only on ✏️ edit, never in his totals). A present for several kids counts for each.
//   · ↪ Move keeps from / told / got (it only changes who / which holiday / section). It can't be put on hold in the Stash.
//   · GIFTTUNE (a mom's worksheet answer 2026-11-24: keep straight "who I told about which idea, whether they said yes, they're buying
//     it"): a third tick between them, 👍 They said yes = .yes (the day, ONE update; un-ticking removes it) — everywhere the two show
//     or are counted, the three do; changing the giver clears all three, going back restores all three, ↪ Move keeps all three.
const GF_TICKS=["told","yes","got"];
function fromOthers(oid){return allItems(oid).filter(it=>!ours(it));}
function othersFor(oid,pid){return fromOthers(oid).filter(it=>pidsOf(it).indexOf(pid)>=0);}   // a shared one counts for each kid
function giverName(pid){return (person(pid)||{}).name||"someone";}
function givers(cur){   // who can be picked: her own people, group by group — never the kids, never Dad (he's "us")
  const D=dadIds(),out=[];
  groups().forEach(g=>{if(g.id==="kids")return;people().filter(p=>(p.group||"other")===g.id&&(!D[p.id]||p.id===cur)).forEach(p=>out.push(p));});
  if(cur&&!out.some(p=>p.id===cur)&&person(cur))out.push(person(cur));   // someone taken off the list stays picked
  return out;
}
function byGiver(L){const G={};L.forEach(it=>{(G[it.from]=G[it.from]||[]).push(it);});
  return Object.keys(G).map(g=>({pid:g,name:giverName(g),items:G[g].sort((a,b)=>(a.ts||0)-(b.ts||0))})).sort((a,b)=>String(a.name).localeCompare(String(b.name)));}
function tickBtns(it,click){   // click(k) → its onclick; none = read-only
  return '<div class="gf-picks" style="flex-basis:100%;margin-top:4px">'+[["told","🗣 Told them"],["yes","👍 They said yes"],["got","✅ They've got it"]].map(x=>{const on=!!it[x[0]];
    return click?'<button class="gf-pick'+(on?" on":"")+'" onclick="'+click(x[0])+'">'+x[1]+'</button>':'<span class="gf-pick'+(on?" on":"")+'" style="cursor:default">'+x[1]+'</span>';}).join("")+'</div>';
}
function fromRow(it,pid){
  const P=pidsOf(it),nm=x=>(person(x)||{}).name||"?";
  const who=pid?(P.length>1?chip("🤝 with "+P.filter(x=>x!==pid).map(nm).join(", "),"#0e7490"):""):(P.length?chip((P.length>1?"🤝 ":"👤 ")+P.map(nm).join(", "),P.length>1?"#0e7490":"#334155"):chip("🗄 no one yet","#64748b"));
  return '<div class="gf-item" style="flex-wrap:wrap"><button class="gf-ib" onclick="gfEditItem(\''+esc(it.id)+'\')"><div class="gf-it"><b>'+esc(it.name)+'</b></div><div class="gf-im">'+chip("🎁 from "+giverName(it.from),"#9333ea")+who+shGone(it)+'</div></button>'+
    '<div class="gf-ia">'+shPrice(it)/* GIFTSHCOST */+'<button class="gf-tool gf-mini" title="Move to…" onclick="gfMove(\''+esc(it.id)+'\')">↪</button></div>'+tickBtns(it,k=>"gfFromTick('"+esc(it.id)+"','"+k+"')")+'</div>';
}
function fromPart(o,pid){   // the person's page, after the sections
  const L=othersFor(o.id,pid);if(!L.length)return "";
  let h='<div class="gf-card"><div class="gf-ghd"><span>🎁 From others</span><span class="gf-gsum">'+L.length+'</span></div><div class="gf-bd"><div class="gf-sub" style="margin:0 0 6px">Someone else is buying these — they don\'t count in your money.</div>';
  byGiver(L).forEach(g=>{h+='<div class="gf-spot">🎁 '+esc(g.name)+'</div>'+g.items.map(it=>fromRow(it,pid)).join("");});
  return h+'</div></div>';
}
function othersView(o){   // 🎁 From others: one card per giver
  const L=fromOthers(o.id);
  let h=intro("Presents someone else is buying — a grandparent, aunt or uncle. Tick 🗣 when you've told them what to get, 👍 when they say yes and ✅ when they've got it. These never count in your money or your lists.");
  if(!L.length)return h+'<div class="gf-card"><div class="gf-empty">Nobody else is buying anything yet. Open a present and pick who\'s buying it.</div></div>';
  byGiver(L).forEach(g=>{const t=g.items.filter(it=>it.told).length,y=g.items.filter(it=>it.yes).length,gt=g.items.filter(it=>it.got).length;
    h+='<div class="gf-card"><div class="gf-ghd"><span>🎁 '+esc(g.name)+'</span><span class="gf-gsum">'+g.items.length+' · '+t+' told · '+y+' said yes · '+gt+' got it</span></div><div class="gf-bd">'+textActs(o,g)+g.items.map(it=>fromRow(it,null)).join("")+'</div></div>';});
  return h;
}
function fromField(f){   // the present's sheet
  const pick=(v,lbl,on)=>'<button class="gf-pick'+(on?" on":"")+'" onclick="gfFromPick('+esc(JSON.stringify(v))+')">'+esc(lbl)+'</button>';
  let h='<div class="gf-f wide"><span>🎁 Who\'s buying it?</span><div class="gf-picks">'+pick("","🏠 Us",!f.from)+givers(f.from).map(p=>pick(p.id,p.name,f.from===p.id)).join("")+'</div>'+
    '<input value="'+esc(f.fromNew||"")+'" placeholder="Someone else buying it, not on your list yet? Type their name" oninput="gfSet(\'fromNew\',this.value)" style="margin-top:4px"></div>';   // GIFTADDP (2026-11-29): reads as the BUYER's name, not who it's for
  if(f.from)h+='<div class="gf-f wide"><span>🎁 '+esc(giverName(f.from))+' is buying it — it doesn\'t count in your money or your lists. 🏠 Us puts it back where it was.</span>'+tickBtns(f,k=>"gfFromFormTick('"+k+"')")+'</div>';
  return h;
}
function gfFromPick(v){if(!gfEdit||gfEdit.kind!=="item")return;const f=gfEdit.form,w=f.was||{};f.from=v||"";f.fromNew="";
  if(f.from&&f.from===w.from){f.told=w.told||"";f.yes=w.yes||"";f.got=w.got||"";}else{f.told="";f.yes="";f.got="";}gfDraw();}   // back to the first giver = their ticks back
function gfFromFormTick(k){if(!gfEdit||gfEdit.kind!=="item"||!gfEdit.form.from||GF_TICKS.indexOf(k)<0)return;const f=gfEdit.form;f[k]=f[k]?"":today();gfDraw();}
function fromResolve(f){   // the giver to save: a typed name wins (an existing person by that name, else a new one) · "" = us
  const typed=String(f.fromNew||"").trim().slice(0,60);if(!typed)return f.from||"";
  const hit=people().find(p=>(p.group||"other")!=="kids"&&String(p.name||"").trim().toLowerCase()===typed.toLowerCase());if(hit){if(dadIds()[hit.id]){toast(hit.name+" is “us” — it stays one of your own presents");return "";}return hit.id;}   // Dad typed in = us, so the money can't leave her totals by accident
  const pid=newId("people","p-"+slug(typed)),up={name:typed,group:"other",ts:Date.now()};
  node("people")[pid]=Object.assign({},up);write("gifts/people/"+pid,up,"update");log("Added person: "+typed);return pid;
}
function gfFromTick(id,k){   // ONE update: told / yes / got = today, or removed
  const it=(gfData.items||{})[id];if(!it||ours(it)||GF_TICKS.indexOf(k)<0)return;const g=giverName(it.from);
  if(it[k]){delete it[k];write("gifts/items/"+id,{[k]:null},"update");log("🎁 "+it.name+": "+(k==="told"?"not told "+g+" yet":k==="yes"?g+" hasn't said yes yet":g+" hasn't got it yet"));}
  else{it[k]=today();write("gifts/items/"+id,{[k]:it[k]},"update");log(k==="told"?"🗣 Told "+g+" about "+it.name:k==="yes"?"👍 "+g+" said yes to "+it.name:"✅ "+g+" has got "+it.name);}
  gfDraw();
}
// GIFTTUNE 3 (worksheet: "Would you want to hand a relative their list?" → "Yes, something I can text them"): 📤 on each giver's card in
// 🎁 From others builds plain text — a first line, then one line per present THIS giver is buying this occasion: who it's for + its name
// (+ its link). Never a price, hiding spot, paper, note, or anyone else's present. Handed to the device's share sheet, else copied to the
// clipboard; no network call. Then ONE tap 🗣 Mark these N as told (one multi-path update of told only) — nothing is ticked by itself.
let gfTextOffer=null;   // {oid, gid, ids}: the not-yet-told presents in the list she just handed over
function fromText(oid,gid){
  const o=occ(oid)||{},nm=x=>(person(x)||{}).name||"?",L=(byGiver(fromOthers(oid).filter(it=>it.from===gid))[0]||{items:[]}).items;
  return {L,text:["Hi "+giverName(gid)+"! Here's your gift list for "+(o.name||"the holidays")+":"].concat(L.map(it=>{const P=pidsOf(it),ln=String(it.link||"").trim();
    return "• "+(P.length?P.map(nm).join(" & ")+": ":"")+String(it.name||"").trim()+(ln?" — "+ln:"");})).join("\n")};
}
function textActs(o,g){
  const f=gfTextOffer,I=gfData.items||{},n=f&&f.oid===o.id&&f.gid===g.pid?f.ids.filter(id=>I[id]&&!ours(I[id])&&I[id].from===f.gid&&!I[id].told).length:0;
  return '<div class="gf-acts" style="margin:0 0 6px"><button class="gf-tool" onclick="gfFromText(\''+esc(g.pid)+'\')">📤 Text '+esc(g.name)+' their list</button>'+
    (n?'<button class="gf-tool" onclick="gfFromToldAll()">🗣 Mark these '+n+' as told</button><button class="gf-tool gf-mini" onclick="gfFromTextNo()">Not now</button>':'')+'</div>';
}
function gfFromText(gid){
  const oid=curOcc();if(!oid)return;const r=fromText(oid,gid);if(!r.L.length)return;
  const ids=r.L.filter(it=>!it.told).map(it=>it.id),nav=typeof navigator!=="undefined"?navigator:null;
  const done=msg=>{gfTextOffer=ids.length?{oid,gid,ids}:null;if(msg)toast(msg);gfDraw();};
  try{
    if(nav&&typeof nav.share==="function"){Promise.resolve(nav.share({text:r.text})).then(()=>done(""),()=>{});return;}   // cancelled or refused: quietly nothing
    if(nav&&nav.clipboard&&typeof nav.clipboard.writeText==="function"){Promise.resolve(nav.clipboard.writeText(r.text)).then(()=>done("📋 Copied — paste it into a text to "+giverName(gid)),()=>toast("Couldn't copy on this device"));return;}
  }catch(e){return;}
  toast("Couldn't copy on this device");
}
function gfFromToldAll(){   // ONE multi-path update: <iid>/told = today, only for the ones still not told
  const f=gfTextOffer;gfTextOffer=null;if(!f)return;const I=gfData.items||{},t=today(),up={};
  f.ids.forEach(id=>{const it=I[id];if(it&&!ours(it)&&it.from===f.gid&&!it.told){it.told=t;up[id+"/told"]=t;}});
  const n=Object.keys(up).length;if(n){write("gifts/items",up,"update");log("🗣 Told "+giverName(f.gid)+" about "+n+" present"+(n===1?"":"s")+" (sent their list)");}
  gfDraw();
}
function gfFromTextNo(){gfTextOffer=null;gfDraw();}
// FROMOTHERS_END

// ── the Christmas views (slice 2) ─────────────────────────────────────────────
const GF_VIEWS=[["people","👨‍👩‍👧 People"],["even","⚖️ Even"],["wrap","🎀 To wrap"],["papers","🎨 Papers"],["where","📍 Where"],["coming","📦 Coming"],["shop","🛍 Shop"],["closet","🗄 Stash"],["going","🚗 Going"],["eve","🌙 Eve"],["receipts","🧾 Receipts"]];
const GF_SELECTABLE=["person","wrap","where","coming","shop","closet","going"];
function viewNav(){
  return '<div class="gf-views">'+GF_VIEWS.filter(v=>v[0]!=="even"||roster().length/* 🧹 HHDEADENDS D11: Even compares the kids */).map(v=>'<button class="gf-vw'+((gfView===v[0]||(gfView==="person"&&v[0]==="people"))?" on":"")+'" onclick="gfGo(\''+v[0]+'\')">'+v[1]+'</button>').join("")+
    (gfView==="others"||fromOthers(curOcc()).length?'<button class="gf-vw'+(gfView==="others"?" on":"")+'" onclick="gfGo(\'others\')">🎁 From others</button>':'')+   // FROMOTHERS: only when someone else is buying something
    '<button class="gf-vw add" onclick="gfRcptNew()">📸 Add a receipt</button>'+
    (GF_SELECTABLE.indexOf(gfView)>=0?'<button class="gf-vw sel'+(gfSelOn?" on":"")+'" onclick="gfSelToggle()">'+(gfSelOn?"✕ Done picking":"☑ Select")+'</button>':'')+'</div>';
}
function groupBy(list,keyFn,emptyLabel){
  const G={},label={};list.forEach(it=>{const raw=String(keyFn(it)||"").trim(),k=raw.toLowerCase();(G[k]=G[k]||[]).push(it);if(raw&&!label[k])label[k]=raw;});
  return Object.keys(G).sort((a,b)=>(a===""?1:0)-(b===""?1:0)||a.localeCompare(b)).map(k=>({key:k,label:k===""?emptyLabel:label[k],items:G[k]}));
}
// GIFTSTEPS_START — what's left to do first, wrapped at the bottom (Andrew's ask 2026-12-22: "when something is wrapped in a list, it
// goes to the bottom … and things can be separated into like where they are in that category. So that way it's easy to look what's left
// to do"): inside every list of presents (a person's sections, 🎨 a paper, 📍 a spot, 🎀 To wrap, 🗄 Stash, not for anyone yet) the presents
// sit under a small heading per status, in GF_STATUS order: 💭 Idea · 🛒 Ordered · 📦 Here, then 🎀 Wrapped · 🎄 Under the tree ·
// 🚗 Packed · ✅ Given, then ↩ Returned · ✕ Dropped. Presents keep their order inside a step; a list all on one step has no heading.
// Display only.
function stepRows(list,pid){
  list=list.map(it=>forPid(it,pid));   // GIFTEACH
  const at=it=>st(it.status)[0],G=GF_STATUS.map(s=>({s,L:list.filter(it=>at(it)===s[0])})).filter(g=>g.L.length);
  return G.map(g=>(G.length>1?'<div class="gf-step" style="color:'+g.s[2]+'">'+esc(g.s[1])+' · '+g.L.length+'</div>':'')+g.L.map(it=>itemRow(it,pid)).join("")).join("");
}
const STEP_CSS=`
.gf-step{font-weight:800;font-size:12px;margin:10px 0 5px}
.gf-step:first-child{margin-top:2px}
`;
// GIFTSTEPS_END
function listCard(title,sub,list,extra){
  return '<div class="gf-card"><div class="gf-ghd"><span>'+title+'</span><span class="gf-gsum">'+(sub||"")+'</span>'+(extra||"")+'</div><div class="gf-bd">'+stepRows(list,null)+'</div></div>';
}
function intro(t){return '<div class="gf-sub" style="margin:0 2px 10px">'+t+'</div>';}
function kids(){return people().filter(p=>p.group==="kids");}
function evenSet(){const e=((gfData.settings||{}).even)||{};return {pct:e.pct!=null?+e.pct:15,n:e.n!=null?+e.n:2};}
function evenData(oid){
  const K=kids(),S=secsOf(occ(oid));
  const row=sid=>K.map(p=>{const T=personTot(oid,p.id,sid),fo=othersFor(oid,p.id).filter(it=>!sid||it.sec===sid).length;return {pid:p.id,amt:T.paid+T.toBuy,paid:T.paid,count:T.count+fo};});   // GIFTTUNE: someone else's present counts in how many (and "gifts behind"), never in the dollars
  return {kids:K,all:row(null),secs:S.map(s=>({sec:s,cells:row(s.id)}))};
}
function behind(cells){   // which kids are behind the one furthest ahead, by dollars and by count (her pick: both)
  const E=evenSet(),maxA=Math.max(0,...cells.map(c=>c.amt)),maxN=Math.max(0,...cells.map(c=>c.count));
  return cells.map(c=>({amt:maxA>0&&(maxA-c.amt)/maxA*100>E.pct+1e-9,count:maxN-c.count>=E.n,gapA:maxA-c.amt,gapN:maxN-c.count}));
}
function evenView(o){
  const D=evenData(o.id),E=evenSet();if(!D.kids.length)return intro("No kids on the family list.");
  const cell=(c,b)=>'<td class="'+(b.amt||b.count?"gf-behind":"")+'"><b>'+money(c.amt)+'</b><br><span>'+c.count+' gift'+(c.count===1?'':'s')+'</span></td>';
  let h=intro("Each kid's presents — what's paid plus what's still planned, and how many. A shared present counts for each kid it's for, with their share of the cost."+(D.kids.some(p=>othersFor(o.id,p.id).length)?" A present someone else is buying counts as a gift, never in the dollars.":"")+" <b style=\"color:#b45309\">Amber</b> = more than "+E.pct+"% or "+E.n+" gifts behind. <button class=\"gf-tool gf-mini\" onclick=\"gfEvenEdit()\">✏️</button>");
  h+='<div class="gf-card" style="overflow-x:auto"><table class="gf-even"><tr><th></th>'+D.kids.map(p=>'<th><span class="gf-dot" style="display:inline-block;background:'+esc(p.color||"#94a3b8")+'"></span> '+esc(p.name)+'</th>').join("")+'</tr>';
  const bA=behind(D.all);h+='<tr class="gf-tot"><th>All</th>'+D.all.map((c,i)=>cell(c,bA[i])).join("")+'</tr>';
  D.secs.forEach(r=>{const b=behind(r.cells);h+='<tr><th>'+esc((r.sec.emoji||"")+" "+r.sec.name)+'</th>'+r.cells.map((c,i)=>cell(c,b[i])).join("")+'</tr>';});
  {const FO=D.kids.map(p=>othersFor(o.id,p.id).length);   // FROMOTHERS: how many someone else is buying — GIFTTUNE: already inside each kid's gift count; this row tells them apart
    if(FO.some(Boolean))h+='<tr><th>🎁 From others</th>'+FO.map(n=>'<td><span>'+(n?'🎁 '+n+' from others':'—')+'</span></td>').join("")+'</tr>';}
  h+='</table></div>';
  const notes=[];D.all.forEach((c,i)=>{const b=bA[i],p=D.kids[i];if(b.amt||b.count)notes.push(esc(p.name)+' is '+[b.amt?money(b.gapA):"",b.count?b.gapN+" gift"+(b.gapN===1?"":"s"):""].filter(Boolean).join(" and ")+' behind');});
  h+=notes.length?'<div class="gf-card"><div class="gf-bd" style="color:#b45309;font-weight:700;font-size:13px">⚖️ '+notes.join(' · ')+'</div></div>':'<div class="gf-card"><div class="gf-bd" style="color:#16a34a;font-weight:700;font-size:13px">⚖️ Everyone is even.</div></div>';
  return h;
}
function wrapView(o){
  const L=items(o.id).filter(it=>it.status==="here"||it.status==="ordered");   // JOURNEY: everything bought and not wrapped (🛒 ones not here yet)
  let h=intro("Everything bought and not wrapped yet, grouped by paper — one roll out at a time. 🛒 Ordered ones aren't here yet.");
  if(!L.length)return h+'<div class="gf-card"><div class="gf-empty">Nothing waiting to be wrapped. 🎀</div></div>';
  groupBy(L,it=>it.paper,"No paper picked yet").forEach(g=>{
    const here=g.items.filter(it=>it.status==="here");
    h+=listCard("🎀 "+paperPic(g.key,o.id)+esc(g.label),g.items.length+" to wrap",g.items,here.length?'<button class="gf-tool" onclick="gfBulkIds(\''+here.map(it=>it.id).join(",")+'\',\'wrapped\')">'+(here.length===g.items.length?'All wrapped':here.length+' here — wrapped')+'</button>':'');});
  return h;
}
function whereView(o){
  const L=items(o.id).filter(it=>live(it)&&it.status!=="given"&&it.status!=="idea").concat(held().filter(it=>it.status!=="idea"));   // STASH: held presents are still in the house
  let h=intro("Every present in the house, by where it's hidden — and the ones under the tree or packed to go.");
  if(!L.length)return h+'<div class="gf-card"><div class="gf-empty">Nothing in the house yet.</div></div>';
  // JOURNEY: 📍 needs a spot first (here or wrapped, no spot yet) — ☑ Select several, then 📍 Put in…
  const spotOf=it=>it.status==="out"?"\u0001🎄 Under the tree":it.status==="packed"?"\u0001🚗 Packed for "+(giveAt(it)||"somewhere"):(it.where||"");
  const need=L.filter(it=>!spotOf(it)&&it.status!=="ordered"),notYet=L.filter(it=>!spotOf(it)&&it.status==="ordered"),rest=L.filter(it=>spotOf(it));
  if(need.length)h+=listCard('<span style="color:#b45309">📍 Needs a spot</span>',need.length+"",need,gfSelOn?'':'<button class="gf-tool" onclick="gfSpotPick(\''+need.map(it=>it.id).join(",")+'\')">📍 Put in…</button>');
  groupBy(rest,spotOf,"").forEach(g=>{const lbl=String(g.label).replace(/^\u0001/,"");h+=listCard((/^\u0001/.test(g.label)?"":"📍 ")+esc(lbl),g.items.length+"",g.items);});
  if(notYet.length)h+=listCard("📦 Not here yet",notYet.length+"",notYet);
  return h;
}
function comingView(o){
  const t=today(),L=items(o.id).filter(it=>it.status==="ordered").sort((a,b)=>(a.due?0:1)-(b.due?0:1)||String(a.due||"").localeCompare(String(b.due||"")));
  const late=L.filter(it=>it.due&&it.due<t),rest=L.filter(it=>!(it.due&&it.due<t));
  let h=intro("Ordered and not here yet. Tap 📦 when it arrives.");
  if(!L.length)return h+'<div class="gf-card"><div class="gf-empty">Nothing on the way.</div></div>';
  if(late.length)h+=listCard('<span style="color:#dc2626">⏰ Late</span>',late.length+"",late);
  if(rest.length)h+=listCard("📦 On the way",rest.length+"",rest);
  return h;
}
// BUYMORE_START (her ask + "Yes, build it" 2026-12-13: "beside of each person's name … a little check mark that says 'Still need to buy
// more' … if it's checked, you know that it still needs to be on the shopping list … even like a little budget amount that's left …
// if anything is bought or added, it will need to be asked, okay, are we now done? … it would become unchecked and come off the list"):
// 🛒 on each person's row (People, their page, a birthday card) = still need to buy more for THIS holiday, with an optional $ left.
// Saved as ONE targeted write at gifts/plan/<occ>/<pid>/more = {on:true,left?,ts}; ✅ Done removes just that path. Checked people are
// on 🛍 Shop. When a present for a checked person is added, or one of theirs goes from 💭 idea to bought (save, ➡ next, ☑ Select,
// a receipt), a pop-up asks "Done shopping for <name>?" — ✅ Done takes them off; Not yet keeps them (and can change the $ left).
let gfMoreQ=[];
function moreOf(oid,pid){const m=plan(oid,pid).more;return m&&m.on?m:null;}
function moreLeftTxt(m){return m&&num(m.left)!=null?money(num(m.left))+' left':'';}
function moreBox(oid,pid){const m=moreOf(oid,pid);   // inside a row button: a span that stops the row's tap
  return '<span class="gf-more'+(m?' on':'')+'" role="checkbox" aria-checked="'+(m?'true':'false')+'" title="Still need to buy more" onclick="event.stopPropagation();gfMore(\''+esc(pid)+'\')">'+(m?'☑':'☐')+' 🛒'+(m&&moreLeftTxt(m)?' '+moreLeftTxt(m):'')+'</span>';}
function moreBtn(oid,pid){const m=moreOf(oid,pid);
  return '<button class="gf-tool gf-more-b'+(m?' on':'')+'" onclick="gfMore(\''+esc(pid)+'\')">'+(m?'☑ 🛒 Still need more'+(moreLeftTxt(m)?' · '+moreLeftTxt(m):''):'☐ 🛒 Still need to buy more')+'</button>';}
function moreList(o){return people().filter(p=>moreOf(o.id,p.id));}
function gfMore(pid,ask){const oid=curOcc();if(!oid)return;const m=moreOf(oid,pid);
  gfEdit={kind:"more",id:pid,form:{occ:oid,pid,on:!!m,ask:!!ask,left:m&&num(m.left)!=null?String(num(m.left)):""}};gfDraw();}
function moreSheet(){const f=gfEdit.form,nm=esc((person(f.pid)||{}).name||"them"),T=personTot(f.occ,f.pid);
  const head=f.ask?'Done shopping for '+nm+'?':(f.on?'🛒 Still need more for '+nm:'🛒 Still need to buy more for '+nm+'?');
  let h='<button class="gf-x" onclick="gfCancel()">✕</button><div style="font-weight:800;font-size:15px;margin-bottom:6px">'+head+'</div>'+
    '<div class="gf-sub" style="margin-bottom:8px">So far: '+money(T.paid)+' paid'+(T.toBuy?' · '+money(T.toBuy)+' planned':'')+' · '+T.count+' present'+(T.count===1?'':'s')+'.</div>'+
    '<div class="gf-form"><label class="gf-f"><span>$ left to spend (optional)</span><input inputmode="decimal" value="'+esc(f.left)+'" oninput="gfSet(\'left\',this.value)" placeholder="e.g. 40"></label></div>';
  h+='<div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap">';
  if(f.ask)h+='<button class="gf-tool gf-save" onclick="gfMoreDone()">✅ Done — take '+nm+' off</button><button class="gf-tool" onclick="gfMoreSave()">Not yet — keep on the list</button>';
  else if(f.on)h+=sheetBtns()+'<button class="gf-tool" onclick="gfMoreDone()">✅ Finished — take off the list</button>';
  else h+='<button class="gf-tool gf-save" onclick="gfMoreSave()">🛒 Put on the Shop list</button><button class="gf-tool" onclick="gfCancel()">Cancel</button>';
  return h+'</div>';}
function moreWrite(f,rec){const P=node("plan"),O=P[f.occ]=P[f.occ]||{},R=O[f.pid]=Object.assign({},O[f.pid]||{});
  if(rec)R.more=rec;else delete R.more;write("gifts/plan/"+f.occ+"/"+f.pid+"/more",rec,rec?"set":"remove");}
function moreKeep(f){const l=num(f.left);   // → true when saved
  if(String(f.left||"").trim()&&(l==null||l<0)){toast("$ left needs to be a number");return false;}
  const rec={on:true,ts:Date.now()};if(l!=null)rec.left=l;moreWrite(f,rec);
  log("🛒 Still need more: "+((person(f.pid)||{}).name||f.pid)+(l!=null?" ("+money(l)+" left)":""));return true;}
function gfMoreSave(){if(!gfEdit||gfEdit.kind!=="more")return;const f=gfEdit.form;
  if(sheetAutos(gfEdit))return sheetDone(true);   // GIFTAUTOALL: already on the list = saves itself
  if(!moreKeep(f))return;toast(f.on||f.ask?"✓ Still on the Shop list":"✓ On the Shop list");moreNext();}
function gfMoreDone(){if(!gfEdit||gfEdit.kind!=="more")return;const f=gfEdit.form;moreWrite(f,null);
  log("🛒 Done shopping: "+((person(f.pid)||{}).name||f.pid));toast("✓ "+((person(f.pid)||{}).name||"They")+" is off the Shop list");moreNext();}
function moreTouched(oid,pids){(pids||[]).forEach(pid=>{if(moreOf(oid,pid)&&!gfMoreQ.some(q=>q.oid===oid&&q.pid===pid))gfMoreQ.push({oid,pid});});}
function moreNext(){   // the next "Done shopping?" waiting, else close the pop-up
  while(gfMoreQ.length){const q=gfMoreQ.shift();if(moreOf(q.oid,q.pid)){gfOcc=q.oid;gfMore(q.pid,true);return true;}}
  gfEdit=null;gfDraw();return false;}
// BUYMORE_END
// SHOPLEFT (her ask 2026-12-13: "when a person has been added and there is nothing yet as their status, they also need to go into the
// shop list and say that nothing has been added … so that would be a quick, what do I have left?"): 🛍 Shop opens with everyone who has
// nothing yet for this holiday (same "nothing yet" as People: no live present of Mom's and none from others), then the ideas by store.
// A birthday only asks about its birthday person. Tap a name → a new present already for them; saving comes back here (GIFTFAST). Display only.
function nothingYet(o){
  const star=occStar(o),P=star?people().filter(p=>p.id===star):people();
  return P.filter(p=>!personTot(o.id,p.id).count&&!othersFor(o.id,p.id).length);
}
function shopView(o){
  const L=items(o.id).filter(it=>it.status==="idea"&&notBought(it)),NY=nothingYet(o);   // GIFTPAIDST: one with a price paid isn't still to buy
  let h=intro("What's left: people with nothing yet, people marked 🛒 still need more, then ideas still to buy by store — the planned $ add up per store.")+leftDadRow(o);   // DADLEFT
  if(NY.length){const G={};groups().forEach(g=>{G[g.id]=g;});
    h+='<div class="gf-card"><div class="gf-ghd"><span style="color:#b45309">👤 Nothing yet</span><span class="gf-gsum">'+NY.length+' '+(NY.length===1?'person':'people')+'</span></div><div class="gf-bd">'+
      NY.map(p=>{const g=G[p.group||"other"];return '<button class="gf-prow" onclick="gfFastNew(\'\',\''+esc(p.id)+'\')"><span class="gf-dot" style="background:'+esc(p.color||"#94a3b8")+'"></span>'+
        '<span class="gf-pn">'+esc(p.name)+'<span class="gf-pc">nothing added yet'+(g?' · '+esc((g.emoji||"")+" "+g.name):'')+(moreLeftTxt(moreOf(o.id,p.id))?' · 🛒 '+moreLeftTxt(moreOf(o.id,p.id)):'')+'</span></span><span class="gf-amt">＋</span></button>';}).join("")+'</div></div>';}
  {const M=moreList(o).filter(p=>!NY.some(n=>n.id===p.id));   // BUYMORE: checked people who have something but need more
    if(M.length)h+='<div class="gf-card"><div class="gf-ghd"><span style="color:#0f766e">🛒 Still need more</span><span class="gf-gsum">'+M.length+' '+(M.length===1?'person':'people')+'</span></div><div class="gf-bd">'+
      M.map(p=>{const m=moreOf(o.id,p.id),T=personTot(o.id,p.id);return '<button class="gf-prow" onclick="gfOpenPerson(\''+esc(p.id)+'\')"><span class="gf-dot" style="background:'+esc(p.color||"#94a3b8")+'"></span>'+
        '<span class="gf-pn">'+esc(p.name)+'<span class="gf-pc">'+T.count+' present'+(T.count===1?'':'s')+' so far · '+money(T.paid)+' paid</span></span><span class="gf-amt">'+(moreLeftTxt(m)||'🛒')+'</span></button>';}).join("")+'</div></div>';}
  if(!L.length)return h+'<div class="gf-card"><div class="gf-empty">'+(NY.length||moreList(o).length?'No ideas waiting to be bought.':'Nothing left to buy. 🎉')+'</div></div>';
  groupBy(L,it=>it.store,"🏬 No store yet").forEach(g=>{const sum=g.items.reduce((a,it)=>a+(num(it.plan)||0),0);h+=listCard((g.key?"🏬 ":"")+esc(g.label),sum?"plan "+money(sum):"",g.items);});
  return h;
}
function closetView(o){
  const A=held(),H=A.filter(it=>holdFor(it,o)),mine=A.filter(it=>!holdFor(it,o));   // STASH: on hold for a future holiday · never offered to the holiday it just left
  let hh="";
  if(H.length){hh+=intro("🗄 On hold for a future holiday — bought already, waiting for its day. Bring one into "+esc((o&&o.name)||"this holiday")+" and give it a person and section.");
    hh+='<div class="gf-acts" style="margin-bottom:8px"><button class="gf-tool gf-save" onclick="gfBringIn(\''+H.map(it=>it.id).join(",")+'\')">Bring all '+H.length+' into '+esc((o&&o.name)||"this holiday")+'</button></div>';
    hh+='<div class="gf-card"><div class="gf-ghd"><span>🗄 On hold</span><span class="gf-gsum">'+H.length+' · '+money(H.reduce((a,it)=>a+(num(it.paid)||0),0))+' paid</span></div><div class="gf-bd">'+
      H.map(it=>itemRow(it,null).replace('<div class="gf-ia">','<div class="gf-ia"><button class="gf-tool gf-mini" onclick="gfBringIn(\''+esc(it.id)+'\')">Bring in</button>')).join("")+'</div></div>';}
  if(mine.length)hh+='<div class="gf-card"><div class="gf-ghd"><span>🗄 Held from '+esc(o.name)+'</span><span class="gf-gsum">'+mine.length+' · '+money(mine.reduce((a,it)=>a+(num(it.paid)||0),0))+' paid</span></div><div class="gf-bd"><div class="gf-sub" style="margin:0 0 8px">Waiting for a later holiday, which will offer '+(mine.length===1?"it":"them")+'. Changed your mind? ↪ sends one back.</div>'+mine.map(it=>itemRow(it,null)).join("")+'</div></div>';
  const L=items().filter(it=>live(it)&&!pidsOf(it).length&&it.occ!==GF_HOLD);
  if(!L.length&&A.length)return hh+'<div class="gf-acts"><button class="gf-tool" onclick="gfNewItem(null,null)">＋ Closet present</button></div>';
  return hh+closetNoOne(L);
}
function closetNoOne(L){
  let h=intro("Bought ahead or saved for later, not for anyone yet. ↪ hands one to a person (or another occasion) when its day comes.");
  h+='<div class="gf-acts" style="margin-bottom:10px"><button class="gf-tool" onclick="gfNewItem(null,null)">＋ Closet present</button></div>';
  if(!L.length)return h+'<div class="gf-card"><div class="gf-empty">The gift closet is empty.</div></div>';
  groupBy(L,it=>(occ(it.occ)||{}).name,"").forEach(g=>{h+=listCard("🗄 "+esc(g.label),g.items.length+"",g.items);});
  return h;
}
// STASH_START (her ask + yes 2026-11-20: "every year … I end up buying a few extra things that I end up keeping to use for other holidays …
// push send to, and it could be a different holiday, or it can even be like hold for another holiday, and then when a new holiday is
// picked or created, then I could pull that out"): 📤 Send to… on a present = ↪ Move with the holiday picker first, plus
// "🗄 Hold for a future holiday". A held present has occ "_hold" (+ heldFrom): it leaves every holiday's totals, counts, Even, Eve and
// reminders, but stays on 📍 Where (it's still in the house). 🗄 Stash lists them with "Bring in"; a card on People offers them whenever
// any are waiting. Bringing one in = ONE update {occ, sec} on that present (its person stays; the section becomes the holiday's first one
// for that person when its old one isn't there). What she paid then counts toward the holiday it joins.
const GF_HOLD="_hold";
function held(){return items().filter(it=>it.occ===GF_HOLD&&live(it)).sort((a,b)=>(b.ts||0)-(a.ts||0));}
function holdFor(it,o){return !(o&&it.heldFrom===o.id&&!it.extra);}   // may this holiday be offered it? Not the one it was put on hold from (Andrew 2026-12-25); an extra of a split pack (GIFTEXTRA) was never given there, so it still is
function gfSendTo(id){gfMove(id);}
function gfBringIn(csv){
  const oid=curOcc(),o=occ(oid);if(!o)return;const S=secsOf(o),ids=String(csv||"").split(",").filter(Boolean);let n=0;
  ids.forEach(id=>{const it=(gfData.items||{})[id];if(!it||it.occ!==GF_HOLD)return;
    const sec=S.some(s=>s.id===it.sec)?it.sec:((S[0]&&S[0].id)||"");const up={occ:oid,sec,heldFrom:null};
    it.occ=oid;it.sec=sec;delete it.heldFrom;write("gifts/items/"+id,up,"update");n++;});
  if(n){log("🗄 Brought "+n+" present"+(n===1?"":"s")+" from the Stash into "+o.name);toast("✓ "+n+" in "+o.name+" — give "+(n===1?"it":"them")+" a person and section");}
  gfDraw();
}
function stashCard(o){
  if(!o||o.closed)return "";const H=held().filter(it=>holdFor(it,o));if(!H.length)return "";
  return '<div class="gf-card"><div class="gf-bd" style="display:flex;align-items:center;gap:10px"><span style="font-size:22px">🗄</span><span style="flex:1;font-size:13px">You have <b>'+H.length+' present'+(H.length===1?'':'s')+' on hold</b> — bring any into '+esc(o.name)+'?</span><button class="gf-tool" onclick="gfGo(\'closet\')">Open Stash</button></div></div>';
}
// STASH_END
// JOURNEY_START (her ask + "yes to all of those" 2026-11-20: "no presents have been wrapped, so they should all be in the to wrap area …
// the location, they should be all there waiting for a location … eventually things would be under the tree … but for like taking it
// to other family and other places, they may still not be under the tree until they're given. So really think that part out"):
//   💭 idea → 🛒 ordered → 📦 here → 🎀 wrapped ─┬─ 🎄 under the tree (given at home) ─┐
//                                               └─ 🚗 packed for <place>  ─────────────┴─ ✅ given
//  · each present is given at 🏠 home or a place (giveAt: "home" | "Grandma's house" | blank = its person's group's usual place
//    gifts/groups/<gid>.giveAt, else home). 🌙 Eve's gather list is the home presents; a tick = 🎄 under the tree; ✅ All opened = given.
//  · 🚗 Going: one card per place — how many, wrapped / packed, each one ticks 🚗 packed; ✅ All given after the visit.
//  · 🎀 To wrap = everything bought and not wrapped (🛒 ones aren't here yet); 📍 Where puts 📍 Needs a spot first, then the spots,
//    🎄 under the tree, 🚗 packed for each place, 📦 not here yet; 📍 Put in… stores several at once (☑ Select or the Needs-a-spot card).
//  · a receipt's order more than 2 weeks old defaults to 📦 here (her 32 Woot/Amazon presents all came in as 🛒 ordered).
//  Every write = one targeted update per present (status / where / giveAt) or the group's giveAt.
function giveAt(it){
  const v=String(it.giveAt||"").trim();if(v)return v.toLowerCase()==="home"?"":v;
  const p=person(pidsOf(it)[0]);if(!p||(p.group||"other")==="kids")return "";const g=(gfData.groups||{})[p.group||"other"];return (g&&g.giveAt)||"";
}
function atHome(it){return !giveAt(it);}
function placeChoices(){const seen={},out=[];items().forEach(it=>{const v=String(it.giveAt||"").trim();if(v&&v.toLowerCase()!=="home"&&!seen[v.toLowerCase()]){seen[v.toLowerCase()]=1;out.push(v);}});
  Object.values(gfData.groups||{}).forEach(g=>{const v=String((g&&g.giveAt)||"").trim();if(v&&!seen[v.toLowerCase()]){seen[v.toLowerCase()]=1;out.push(v);}});return out.slice(0,10);}
function giveAtField(f){
  const cur=String(f.giveAt||"").trim(),dflt=giveAt({giveAt:"",pids:f.pids||[]});
  const pick=(v,lbl,on)=>'<button class="gf-pick'+(on?" on":"")+'" onclick="gfSetDraw(\'giveAt\','+esc(JSON.stringify(v))+')">'+esc(lbl)+'</button>';
  return '<div class="gf-f wide"><span>🎁 Given at'+(dflt?' (usually '+esc(dflt)+' for this group)':'')+'</span><div class="gf-picks">'+
    pick("",dflt?"Usual — "+dflt:"🏠 Home",!cur)+(dflt?pick("home","🏠 Home",cur.toLowerCase()==="home"):"")+placeChoices().filter(v=>v!==dflt).map(v=>pick(v,"🚗 "+v,cur===v)).join("")+'</div>'+
    '<input value="'+esc(cur.toLowerCase()==="home"?"":cur)+'" placeholder="Somewhere else? e.g. Grandma\'s house" oninput="gfSet(\'giveAt\',this.value)" style="margin-top:4px"></div>';
}
function goingView(o){
  const L=items(o.id).filter(it=>live(it)&&!atHome(it));
  let h=intro("Presents given somewhere other than home — one list per place. Tick each one as it's packed; after the visit, ✅ marks them given.");
  if(!L.length)return h+'<div class="gf-card"><div class="gf-empty">Everything is given at home. Pick a place under "🎁 Given at" on a present — or give a group its usual place (✏️ Sections on that group).</div></div>';
  groupBy(L,giveAt,"").forEach(g=>{
    const left=g.items.filter(it=>it.status!=="given"&&!notBought(it)),ideas=g.items.filter(notBought).length/* GIFTFAST: an idea never bought isn't given */,wr=g.items.filter(it=>["wrapped","packed","given"].indexOf(it.status)>=0).length,pk=g.items.filter(it=>it.status==="packed").length;
    h+='<div class="gf-card"><div class="gf-ghd"><span>🚗 '+esc(g.label)+'</span><span class="gf-gsum">'+g.items.length+' · '+wr+' wrapped · '+pk+' packed</span>'+(left.length?'<button class="gf-tool" onclick="gfGivenAt(\''+left.map(it=>it.id).join(",")+'\','+ideas+')">✅ All given</button>':'')+'</div><div class="gf-bd">'+
      g.items.map(it=>{const on=it.status==="packed"||it.status==="given",P=waiting(it).map(x=>(person(x)||{}).name||"?").join(" + ")||"no one",unwr=["idea","ordered","here"].indexOf(it.status||"idea")>=0;
        return '<button class="gf-tick'+(on?" on":"")+'" onclick="gfPack(\''+esc(it.id)+'\')"><span class="gf-box">'+(on?'✓':'')+'</span><span><b>'+esc(it.name)+'</b> — '+esc(P)+(it.where?' · 📍 '+esc(it.where):'')+(it.paper?' · 🎀 '+paperPic(it.paper,it.occ)+esc(it.paper):'')+(unwr?' · <i style="color:#b45309">not wrapped</i>':'')+(it.status==="given"?' · ✅ given':'')+'</span></button>';}).join("")+'</div></div>';});
  return h;
}
function gfPack(id){const it=(gfData.items||{})[id];if(!it||it.status==="given")return;const to=it.status==="packed"?(it.wasStatus||"wrapped"):"packed";
  const up={status:to,wasStatus:to==="packed"?(it.status||"wrapped"):null};it.status=to;if(up.wasStatus)it.wasStatus=up.wasStatus;else delete it.wasStatus;write("gifts/items/"+id,up,"update");gfDraw();}
function gfOpened(csv){const n=setStatus(String(csv||"").split(",").filter(Boolean),"given");if(n)log("✅ "+n+" present"+(n===1?"":"s")+" opened");gfDraw();}
function gfGivenAt(csv,ideas){const ids=String(csv||"").split(",").filter(Boolean);if(!ids.length||!confirm(fastAsk(ids.length,ideas)))return;const n=setStatus(ids,"given");if(n){log("✅ "+n+" present"+(n===1?"":"s")+" given");toast(fastDone(n,ideas));}if(gfMoreQ.length){moreNext();return;}gfDraw();}
function gfSpotPick(csv){const ids=String(csv||"").split(",").filter(Boolean);if(!ids.length)return;gfEdit={kind:"spot",id:null,form:{ids,where:""}};gfDraw();}
function spotSheet(){const f=gfEdit.form;return '<div class="gf-form"><div class="gf-sub wide" style="margin:0">Where are these '+f.ids.length+' going? Pick a spot or type a new one.</div><div class="gf-f wide">'+field("where","📍 Spot","e.g. master closet, top shelf")+picks("where",distinct("where"))+'</div></div>';}
function spotSave(f){const w=String(f.where||"").trim().slice(0,80);if(!w){toast("Pick or type a spot");return false;}let n=0;
  f.ids.forEach(id=>{const it=(gfData.items||{})[id];if(!it||it.where===w)return;it.where=w;write("gifts/items/"+id,{where:w},"update");n++;});
  if(n)log("📍 "+n+" present"+(n===1?"":"s")+" → "+w);gfSel={};gfSelOn=false;return true;}
// JOURNEY_END
// SPLITTAGS_START (her "finish all the builds needed for the gift tracker" 2026-11-20 — the two pieces left from the plan):
//  · SPLIT (plan §3.3, her shared-gift ask: "some gifts will be split between kids"): a shared present splits evenly unless she sets
//    her own — on the present sheet, with 2+ people picked, "Split: even ▸ my own" shows a % box per person. Saved as
//    items.split {<pid>: number} only when it isn't even; every total, Even and "their share" follow it. One present = one set.
//  · WNWR (plan Q9, her pick left open → optional, off until she turns it on): 🏷 Want · need · wear · read (· do). The switch is
//    gifts/settings/tags (ONE set). On: a present gets an optional kind, shown as a chip, and each kid's page shows the five boxes
//    with how many of each. Off: nothing shows and nothing is asked; a kind saved earlier is kept.
const GF_KINDS_WNWR=[["want","💝","Want"],["need","🧰","Need"],["wear","👕","Wear"],["read","📚","Read"],["do","🎟","Do"]];
function tagsOn(){return !!((gfData.settings||{}).tags);}
function gfTagsToggle(){const on=!tagsOn();node("settings").tags=on?true:null;if(!on)delete gfData.settings.tags;write("gifts/settings/tags",on?true:null,on?"set":"remove");log("🏷 Want/need/wear/read "+(on?"on":"off"));gfDraw();}
function kindOf(k){return GF_KINDS_WNWR.find(x=>x[0]===k);}
function kindChip(it){const k=tagsOn()&&kindOf(it.kind);return k?' <span class="gf-chip" style="color:#7c3aed;border-color:#7c3aed55;vertical-align:middle">'+k[1]+' '+k[2]+'</span>':'';}
function kindField(f){
  if(!tagsOn())return "";
  return '<div class="gf-f wide"><span>🏷 Kind (optional)</span><div class="gf-picks">'+GF_KINDS_WNWR.map(k=>'<button class="gf-pick'+(f.kind===k[0]?" on":"")+'" onclick="gfSetDraw(\'kind\',\''+(f.kind===k[0]?"":k[0])+'\')">'+k[1]+' '+k[2]+'</button>').join("")+'</div></div>';
}
function kindRow(mine,pid){
  const p=person(pid);if(!tagsOn()||!p||(p.group||"other")!=="kids")return "";const L=mine.filter(live);
  return '<div class="gf-card"><div class="gf-bd" style="display:flex;gap:6px;padding:10px 12px">'+GF_KINDS_WNWR.map(k=>{const n=L.filter(it=>it.kind===k[0]).length;
    return '<div class="gf-kind'+(n?" on":"")+'"><div style="font-size:18px">'+k[1]+'</div><div>'+k[2]+'</div><b>'+(n||"—")+'</b></div>';}).join("")+'</div></div>';
}
function splitField(f){
  if(!f.pids||f.pids.length<2)return "";const own=!!f.split;
  let h='<div class="gf-f wide"><span>🤝 Split the cost</span><div class="gf-picks"><button class="gf-pick'+(own?"":" on")+'" onclick="gfSplitMode(0)">Even</button><button class="gf-pick'+(own?" on":"")+'" onclick="gfSplitMode(1)">My own split</button></div>';
  if(own)h+='<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">'+f.pids.map(x=>'<label style="display:flex;align-items:center;gap:4px;font-size:12px;font-weight:700;color:#334155">'+esc((person(x)||{}).name||"?")+
    '<input inputmode="decimal" style="width:64px" value="'+esc(f.split[x]==null?"":f.split[x])+'" oninput="gfSplitSet(\''+esc(x)+'\',this.value)">%</label>').join("")+'</div><div class="gf-sub" style="margin:4px 0 0">Any numbers work — 60 and 40, or 2 and 1. They\'re shared out in that proportion.</div>';
  return h+'</div>';
}
function gfSplitMode(on){const f=gfEdit&&gfEdit.form;if(!f)return;if(on){const even=Math.round(1000/f.pids.length)/10;f.split=f.split||{};f.pids.forEach(x=>{if(f.split[x]==null||f.split[x]==="")f.split[x]=String(even);});}else f.split=null;gfDraw();}
function gfSplitSet(pid,v){const f=gfEdit&&gfEdit.form;if(f&&f.split)f.split[pid]=v;}
function splitClean(f){   // her split, only for the people still picked, only when it isn't even
  if(!f.split||!f.pids||f.pids.length<2)return null;const out={};let any=false;f.pids.forEach(x=>{const v=num(f.split[x]);out[x]=v!=null&&v>0?v:0;if(out[x]>0)any=true;});
  if(!any)return null;const vals=f.pids.map(x=>out[x]);return vals.every(v=>Math.abs(v-vals[0])<1e-9)?null:out;
}
// SPLITTAGS_END
// GIFTEACH_START — given person by person. GIFTOWN made ✂️ Split each person's own present; this is what's under ▸ Advanced on a 🤝 shared one
// (his words: "u can keep what you added as an advanced option"), and "split" below means that. First written for (Andrew's ask 2026-12-25, a 2-pack where one was given and the other wasn't: "Shared would mean
// that if it's checked off given, then it's given to the other person. Split would mean that their portion won't be given until it's
// marked off"): a present for 2+ people is shared unless it's marked split. Shared works as it always has: one present, one status.
//   · Split: each person's part is given on its own. On the present, "✅ Who has theirs?" stands in for the ✅ Given status; on a person's
//     page the ✅ button (and ☑ Select ▸ Given) gives only that person's part; in the other lists there's one ✅ button per person waiting.
//   · Until the last part is given the present keeps its own status, so it stays on every list of what's left. The last part = ✅ Given.
//   · The rest (🛒 📦 🎀 📍 what it cost, who pays what) is one present either way. ✅ on a whole place or 🌙 Eve still gives everyone's.
function isEach(it){return !!(it&&it.each)&&pidsOf(it).length>1;}
function hasPart(it,pid){return isEach(it)&&(it.status==="given"||!!(it.gave||{})[pid]);}
function waiting(it){return isEach(it)&&it.status!=="given"&&live(it)?pidsOf(it).filter(x=>!hasPart(it,x)):pidsOf(it);}   // who it's still to be given to (all of them when it isn't split)
function forPid(it,pid){return pid&&live(it)&&hasPart(it,pid)&&it.status!=="given"?Object.assign({},it,{status:"given"}):it;}   // the present as it stands for one person
function eachUp(it,pid,status){   // one person's part → <status>: the fields to save
  const P=pidsOf(it),g={};P.forEach(x=>{if(x===pid?status==="given":hasPart(it,x))g[x]=true;});
  if(P.every(x=>g[x]))return {status:"given",gave:null};
  return {status:status!=="given"?status:it.status||"idea",gave:Object.keys(g).length?g:null};
}
function eachPids(it,pids){   // ↪ Move changed who it's for → what else to save
  if(!it.each)return {};if(pids.length<2)return {each:null,gave:null,status:pids.length&&hasPart(it,pids[0])?"given":it.status==="given"?"here":it.status};
  const g={};pids.forEach(x=>{if(pidsOf(it).indexOf(x)>=0&&hasPart(it,x))g[x]=true;});
  if(pids.every(x=>g[x]))return {gave:null,status:"given"};
  return {gave:Object.keys(g).length?g:null,status:it.status==="given"?"here":it.status};
}
function saveUp(id,up){const it=gfData.items[id];Object.keys(up).forEach(k=>{if(up[k]==null)delete it[k];else it[k]=up[k];});write("gifts/items/"+id,up,"update");}
function givePart(id,pid,status){const it=gfData.items[id];saveUp(id,eachUp(it,pid,status));return it.name+" → "+st(status)[1]+" ("+((person(pid)||{}).name||"?")+"'s)";}
function eachChip(it,pid){const L=isEach(it)&&live(it)?pidsOf(it).filter(x=>x!==pid&&(it.gave||{})[x]):[];return L.length&&!(it.status==="given"&&!pid)?chip("✅ "+L.map(x=>(person(x)||{}).name||"?").join(", ")+(L.length===1?" has theirs":" have theirs"),"#16a34a"):"";}
function nextBtns(it,pid){   // the row's one-tap next step
  const nx=nextOf(it);if(!nx)return "";const b=(who,label)=>'<button class="gf-tool gf-mini" title="Next: '+esc(st(nx)[1])+'" onclick="gfNext(\''+esc(it.id)+'\''+(who?',\''+esc(who)+'\'':'')+')">'+st(nx)[1].split(" ")[0]+esc(label)+'</button>';
  if(nx!=="given"||!isEach(it))return b("","");
  return pid?b(pid,""):waiting(it).map(x=>b(x," "+((person(x)||{}).name||"?"))).join("");
}
function gaveField(f){
  return '<div class="gf-f wide"><span>✅ Who has theirs?</span><div class="gf-picks">'+f.pids.map(x=>'<button class="gf-pick'+(f.gave[x]?" on":"")+'" onclick="gfGave(\''+esc(x)+'\')">'+(f.gave[x]?"✓ ":"")+esc((person(x)||{}).name||"?")+'</button>').join("")+'</div></div>';
}
function eachIn(f){return !!f.each&&!f.from&&f.pids.length>1;}
function eachSync(f){   // everyone has theirs = ✅ Given; someone doesn't = not given yet
  if(f.each&&!f.from&&f.pids.length===1&&f.gave[f.pids[0]]&&f.status!=="given"){f.back=f.status;f.status="given";}   // the only one left already has it
  if(!eachIn(f))return;const all=f.pids.every(x=>f.gave[x]);
  if(all&&f.status!=="given"){f.back=f.status;f.status="given";}else if(!all&&f.status==="given")f.status=f.back||"here";
}
function gfEach(on){const f=gfEdit&&gfEdit.kind==="item"&&gfEdit.form;if(!f)return;f.each=!!on;f.gave=f.gave||{};if(on&&f.status==="given")f.pids.forEach(x=>{f.gave[x]=true;});eachSync(f);gfDraw();}
function gfGave(pid){const f=gfEdit&&gfEdit.kind==="item"&&gfEdit.form;if(!f||!eachIn(f)||f.pids.indexOf(pid)<0)return;f.gave[pid]=!f.gave[pid];eachSync(f);gfDraw();}
// GIFTEACH_END
// GIFTOWN_START — 🤝 Shared or ✂️ Split (Andrew 2026-12-25: "i want either split or shared … if its split then its two individual gifts and
// price is split between the people if its shared its one item shared and the cost is split. so split would mean when one person status
// changes the others doesnt shared it would"):
//   · 🤝 Shared (how a present for 2+ people starts) = one present, one status, each person carries their part of the cost.
//   · ✂️ Split = one present EACH: a record per person with its own status, place, paper and price, the price divided (evenly, or by "My own
//     split"). So every list, total and reminder treats them as what they are. They remember each other by splitOf, the person's page says
//     who it's split with, and 🤝 Shared puts them back together: prices added up, the status kept if they agree, else the one with the
//     most left to do (she's asked first). One that was moved to another holiday, returned or dropped stays out of that.
//   · ▸ Advanced on a shared one: mark ✅ Given person by person (GIFTEACH), for one present whose parts are handed over separately.
//   · ✏️ Fix prices on a receipt divides a split present's price over all of them again (its line points at the first).
// Splitting or putting back = ONE update naming only those presents (gifts/items {<iid>: record | null}).
let gfOwnAdv=false;
function ownGroup(it){return it&&it.splitOf?allItems(it.occ).filter(x=>x.splitOf===it.splitOf&&ours(x)&&live(x)&&pidsOf(x).length):[];}
function ownSibs(it){return ownGroup(it).filter(x=>x.id!==it.id);}
function ownCut(total,w){   // a price in parts, to the cent, that add up to it again
  const T=w.reduce((a,b)=>a+b,0)||1,c=Math.round(total*100);let run=0,done=0;return w.map(x=>{run+=x;const upTo=Math.round(c*run/T),v=upTo-done;done=upTo;return v/100;});}
const OWN_MONEY=["paid","plan","tax","disc"];
function ownRecs(id,rec,first){   // one present for several → one each: {<iid>: record}; first keeps the id
  const P=pidsOf(rec).slice().sort((a,b)=>(b===first)-(a===first)),out={},w=P.map(x=>share(rec,x)),cut={};
  OWN_MONEY.forEach(k=>{if(num(rec[k])!=null)cut[k]=ownCut(num(rec[k]),w);});
  P.forEach((x,i)=>{const o=Object.assign({},rec,{pids:[x],status:forPid(rec,x).status||"idea",splitOf:rec.splitOf||id,ts:(rec.ts||Date.now())+i});
    delete o.id;delete o.each;delete o.gave;delete o.split;Object.keys(cut).forEach(k=>{o[k]=cut[k][i];});
    if(o.wish&&P.indexOf("k_"+String(o.wish).split("/")[0])>=0&&"k_"+String(o.wish).split("/")[0]!==x)delete o.wish;   // the wish stays with the kid who made it
    out[i?uid()+i:id]=o;});
  return out;
}
function ownWrite(up){const I=node("items");Object.keys(up).forEach(k=>{if(up[k])I[k]=up[k];else delete I[k];});write("gifts/items",up,"update");}
function ownSplit(id){
  const it=gfData.items[id],P=pidsOf(it),first=gfView==="person"&&P.indexOf(gfPid)>=0?gfPid:P[0],up=ownRecs(id,it,first);
  ownWrite(up);log("✂️ Split: "+it.name+" → one each for "+names(P));toast("✂️ One each for "+names(P));
}
function ownJoin(id){   // → the id of the one present · null = she said no
  const G=ownGroup(Object.assign({id},gfData.items[id])),me=G.find(x=>x.id===id);if(!me||G.length<2)return null;
  const rank=x=>GF_STATUS.findIndex(s=>s[0]===(x.status||"idea")),same=G.every(x=>rank(x)===rank(me)&&!x.each),least=G.reduce((a,x)=>rank(x)<rank(a)?x:a,me).status||"idea";
  const P=[];G.forEach(x=>pidsOf(x).forEach(y=>{if(P.indexOf(y)<0)P.push(y);}));
  if(!same&&!confirm("Make it one shared present for "+names(P)+"? Its status will be "+st(least)[1]+" for everyone."))return null;
  const keep=(G.find(x=>x.id===me.splitOf)||me).id,rec=Object.assign({},gfData.items[id],{pids:P,status:least}),up={};["splitOf","each","gave","split"].forEach(k=>{delete rec[k];});
  OWN_MONEY.forEach(k=>{const v=G.map(x=>num(x[k])).filter(x=>x!=null);if(v.length)rec[k]=Math.round(v.reduce((a,b)=>a+b,0)*100)/100;});
  {const c=P.map(y=>G.reduce((a,x)=>a+(num(x.paid)!=null?num(x.paid):num(x.plan)||0)*share(x,y),0));if(Math.max.apply(null,c)-Math.min.apply(null,c)>0.02){rec.split={};P.forEach((y,i)=>{rec.split[y]=Math.round(c[i]*100)/100;});}}   // who paid what stays
  const wish=G.map(x=>x.wish).filter(Boolean)[0];if(wish)rec.wish=wish;
  G.forEach(x=>{up[x.id]=null;});up[keep]=rec;ownWrite(up);log("🤝 Shared: "+rec.name+" → one for "+names(P));toast("🤝 One present for "+names(P));return keep;
}
function ownField(f){   // on the present, under who it's for
  if(f.from||!f.pids)return "";const it=gfEdit.id&&(gfData.items||{})[gfEdit.id],sib=it&&f.pids.length===1?ownSibs(Object.assign({id:gfEdit.id},it)):[];
  if(f.pids.length<2&&!sib.length)return "";const own=f.pids.length<2||!!f.own;
  let h='<div class="gf-f wide"><span>One present together, or one each?</span><div class="gf-picks"><button class="gf-pick'+(own?"":" on")+'" onclick="gfOwn(0)">🤝 Shared</button><button class="gf-pick'+(own?" on":"")+'" onclick="gfOwn(1)">✂️ Split</button></div>'+
    '<div class="gf-sub" style="margin:4px 0 0">'+(own?"One each, the price divided. Changing one person's status doesn't change the other's.":"One present for all of them, the cost divided. One status for everyone.")+'</div>';
  if(sib.length)h+='<div class="gf-picks" style="margin-top:6px">'+sib.map(x=>'<button class="gf-pick" onclick="gfOwnOpen(\''+esc(x.id)+'\')">'+esc(names(pidsOf(x)))+"'s: "+esc(st(x.status)[1])+' ›</button>').join("")+'</div>';
  if(!own){const open=gfOwnAdv||f.each;h+=open?'<label style="display:flex;align-items:center;gap:6px;margin-top:8px;font-size:13px;font-weight:700"><input type="checkbox" style="width:auto"'+(f.each?" checked":"")+' onchange="gfEach(this.checked)">Mark ✅ Given one person at a time</label>'
    :'<button class="gf-tool gf-mini" style="margin-top:6px;align-self:flex-start" onclick="gfOwnMore()">▸ Advanced</button>';}
  return h+'</div>';
}
function ownTheirs(pid){   // "For": someone who already has their own of this one → theirs opens, instead of a second one for them
  const E=itemOpen(),x=E&&E.form.pids.length&&ownSibs(Object.assign({id:E.id},gfData.items[E.id])).find(y=>pidsOf(y).indexOf(pid)>=0);if(!x)return false;
  toast(names([pid])+" has their own — here it is");gfOwnOpen(x.id);return true;
}
function gfOwnMore(){gfOwnAdv=true;gfDraw();}
function gfOwnOpen(id){if((gfData.items||{})[id]){itemLeave();gfEditItem(id);}}
function gfOwn(on){
  const E=gfEdit;if(!E||E.kind!=="item"||E.form.from)return;const f=E.form;
  if(!E.id){f.own=!!on;if(on)f.each=false;gfDraw();return;}   // a new one is made as one each when it's added
  if(!itemOpen())return;itemLeave();   // what she typed is saved first
  if(on){if(f.pids.length>1){ownSplit(E.id);gfEditItem(E.id);}return;}
  if(f.pids.length>1){if(f.each){gfEach(false);itemAuto();gfDraw();}return;}
  const keep=ownJoin(E.id);if(keep)gfEditItem(keep);
}
function ownPriced(id,iu){   // ✏️ Fix prices → {<iid>: fields}: a split present's line price is for all of them
  const G=exGroup(id),out={};if(G.length<2)return {[id]:iu};   // GIFTEXTRA: the extras in the Stash carry their part too
 
  const w=G.map(x=>num(x.paid)||0),W=w.some(x=>x>0)?w:G.map(()=>1),c={};Object.keys(iu).forEach(k=>{c[k]=iu[k]==null?null:ownCut(iu[k],W);});
  G.forEach((x,i)=>{out[x.id]={};Object.keys(iu).forEach(k=>{out[x.id][k]=c[k]?c[k][i]||(k==="paid"?0:null):null;});});return out;
}
function ownPaid(id){const it=(gfData.items||{})[id]||{},G=exGroup(id);return G.length<2?num(it.paid):G.some(x=>num(x.paid)!=null)?Math.round(G.reduce((a,x)=>a+(num(x.paid)||0),0)*100)/100:null;}
function ownNames(id){const it=(gfData.items||{})[id]||{},G=ownGroup(Object.assign({id},it));return G.length<2?names(pidsOf(it)):names(G.reduce((a,x)=>a.concat(pidsOf(x)),[]));}
Object.assign(window,{gfOwn,gfOwnMore,gfOwnOpen});
// GIFTOWN_END
// GIFTEXTRA_START — 🗄 extras of a split present for the Stash (Andrew 2026-12-25: "the split needs an option to also add more than one stash
// person and each stash person shows as a stash option", then "u can keep what you added as an advanced option"): ▸ Advanced on a ✂️ split
// present (or one for just one person, from a pack) → ＋ One for the Stash, as many as she likes.
//   · Each one is a present of its own on hold (occ "_hold", nobody picked), so 🗄 Stash lists it by itself with its own "Bring in", and 📍 Where has it.
//   · The price is divided again over everyone and the extras when they all cost the same so far; if she's changed one, the extra starts with no price.
//   · What an extra cost isn't in this holiday's money until it's brought in (as with anything on hold). Taking one back out divides the price again.
// Each tap = ONE update naming only these presents.
function exGroup(id){const it=Object.assign({id},gfData.items[id]),k=it.splitOf||id;return allItems().filter(x=>ours(x)&&live(x)&&(x.id===id||x.splitOf===k)&&(x.occ===it.occ||exStash(x,it.occ)));}
function exStash(x,oid){return x.occ===GF_HOLD&&!!x.extra&&x.heldFrom===oid;}
function exEven(G,n){   // the price over n parts, when they're all the same so far → [{paid,plan,tax,disc}] · null = she's changed one
  const out=[];for(let i=0;i<n;i++)out.push({});
  for(const k of OWN_MONEY){const v=G.map(x=>num(x[k])).filter(x=>x!=null);if(!v.length)continue;if(v.length<G.length||Math.max.apply(null,v)-Math.min.apply(null,v)>0.011)return null;
    ownCut(v.reduce((a,b)=>a+b,0),out.map(()=>1)).forEach((c,i)=>{out[i][k]=c;});}
  return out;
}
function exSave(id,G,add,drop){
  const L=G.filter(x=>x.id!==drop).concat(add?[add]:[]),M=exEven(G,L.length),up={};
  L.forEach((x,i)=>{const o=Object.assign({},x);delete o.id;if(M)Object.assign(o,M[i]);if(x.id===id&&!o.splitOf&&L.length>1)o.splitOf=id;up[x.id]=o;});if(drop)up[drop]=null;
  ownWrite(up);return !!M;
}
function gfExtraAdd(){
  const E=itemOpen();if(!E||E.form.from||E.form.pids.length>1)return;itemLeave();const it=gfData.items[E.id],G=exGroup(E.id),s=it.status||"idea",x=Object.assign({},it,{id:uid(),occ:GF_HOLD,heldFrom:it.occ,extra:true,splitOf:it.splitOf||E.id,status:["idea","ordered"].indexOf(s)>=0?s:"here",ts:Date.now()});
  ["pids","split","each","gave","wish","paper","giveAt","wasStatus"].concat(OWN_MONEY).forEach(k=>{delete x[k];});
  const even=exSave(E.id,G,x);log("🗄 One more "+it.name+" for the Stash");toast(even?"🗄 One for the Stash":"🗄 One for the Stash — prices left as they are");gfEditItem(E.id);gfOwnAdv=true;gfDraw();
}
function gfExtraDrop(){
  const E=itemOpen();if(!E)return;const it=gfData.items[E.id],X=exGroup(E.id).filter(x=>exStash(x,it.occ)).sort((a,b)=>(b.ts||0)-(a.ts||0))[0];if(!X)return;
  itemLeave();exSave(E.id,exGroup(E.id),null,X.id);log("🗄 One less "+it.name+" in the Stash");gfEditItem(E.id);gfOwnAdv=true;gfDraw();
}
function exField(f){
  const id=gfEdit.id;if(!id||f.from||f.pids.length!==1||f.occ===GF_HOLD||!(gfData.items||{})[id])return "";const n=exGroup(id).filter(x=>exStash(x,f.occ)).length;
  if(!gfOwnAdv&&!n)return '<div class="gf-f wide"><button class="gf-tool gf-mini" style="align-self:flex-start" onclick="gfOwnMore()">▸ Advanced</button></div>';
  return '<div class="gf-f wide"><span>🗄 Extras for the Stash</span><div class="gf-picks" style="align-items:center"><button class="gf-pick" onclick="gfExtraDrop()"'+(n?'':' disabled style="opacity:.4"')+' aria-label="One less">−</button><b style="min-width:20px;text-align:center">'+n+'</b><button class="gf-pick" onclick="gfExtraAdd()">＋ One for the Stash</button></div>'+
    '<div class="gf-sub" style="margin:4px 0 0">For a pack with more in it than people. Each extra waits in 🗄 Stash by itself, with its part of the price.</div></div>';
}
Object.assign(window,{gfExtraAdd,gfExtraDrop});
// GIFTEXTRA_END
// GIFTSTMENU_START — the status under a present's name is a button (Andrew's ask 2026-12-25: "it would be easier if that button when clicked
// just showed a small menu to click the status change"): a tap opens a small menu of every status right under the present; a pick saves at
// once (setStatus: ONE update of that present) and closes it. The same button or a tap anywhere else closes it. A ✂️ split present gives
// one person's part: on a person's page ✅ Given is theirs; in the other lists there's a "✅ Given to …" for each person still waiting.
let gfSt=null;   // {id,pid} of the open menu
function stChip(it,pid){   // the row's status — a plain chip while ☑ Select is on
  const s=st(it.status);if(gfSelOn)return chip(s[1],s[2]);
  return '<span class="gf-chip gf-stb" role="button" tabindex="0" title="Change status" style="color:'+s[2]+';border-color:'+s[2]+'55" onclick="event.stopPropagation();gfStMenu(\''+esc(it.id)+'\',\''+esc(pid||"")+'\')">'+esc(s[1])+' ▾</span>';
}
function stMenu(it,pid){
  if(gfSelOn||!gfSt||gfSt.id!==it.id||gfSt.pid!==(pid||""))return "";const cur=it.status||"idea";
  const b=(k,label,who)=>'<button class="gf-pick'+(cur===k?" on":"")+'" onclick="gfStPick(\''+k+'\',\''+esc(who||pid||"")+'\')">'+esc(label)+'</button>';
  return '<div class="gf-stx" onclick="gfStMenu()"></div><div class="gf-stm"><div class="gf-picks">'+GF_STATUS.map(s=>s[0]==="given"&&!pid&&isEach(it)&&cur!=="given"?waiting(it).map(x=>b("given","✅ Given to "+((person(x)||{}).name||"?"),x)).join(""):b(s[0],s[1])).join("")+'</div></div>';
}
function gfStMenu(id,pid){gfSt=id&&!(gfSt&&gfSt.id===id&&gfSt.pid===(pid||""))?{id,pid:pid||""}:null;gfDraw();}
function gfStPick(status,pid){
  const id=gfSt&&gfSt.id,it=id&&(gfData.items||{})[id];gfSt=null;
  if(it&&setStatus([id],status,pid))log(it.name+" → "+st(status)[1]+(pid&&isEach(it)&&status==="given"?" ("+((person(pid)||{}).name||"?")+"'s)":""));
  if(gfMoreQ.length){moreNext();return;}gfDraw();   // BUYMORE
}
const STM_CSS=`
.gf-chip.gf-stb{font-size:12px;padding:4px 10px;cursor:pointer;background:#fff}
.gf-stx{position:fixed;inset:0;z-index:40}
.gf-stm{position:relative;z-index:41;flex:1 1 100%;padding:8px;background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 6px 18px rgba(15,23,42,.16)}
.gf-item.gf-sto{flex-wrap:wrap;opacity:1}
`;
// GIFTSTMENU_END
// GIFTCATSTATUS_START — a whole category at once (Andrew's ask 2026-12-25: "an option on the gifts categories to change all status in that
// category for that person so each individual doesn't need to be changed"): on a person's page each category's heading has "Status ▾",
// which opens the same small menu for every present showing in it. A pick saves at once and leaves an ↩ Undo in that category.
//   · Presents already ✅ given, ↩ returned or ✕ dropped stay as they are.
//   · Each present = the same ONE update a single pick makes (setStatus): a ✂️ split one changes only this person's part when it's ✅ Given.
let gfCat=null,gfCatUndo=null;   // {pid,sid} of the open menu · {pid,sid,status,was:[{id,status,gave}]} the last one changed
function catList(pid,sid){
  const o=occ(curOcc());if(!o)return [];const known=secsFor(o,[pid]).map(s=>s.id);
  return items(o.id).filter(it=>pidsOf(it).indexOf(pid)>=0&&(sid?it.sec===sid:known.indexOf(it.sec)<0)&&ownSharedPass(it)&&live(it)&&forPid(it,pid).status!=="given");
}
function catBtn(pid,sid){return !gfSelOn&&catList(pid,sid).length?'<button class="gf-tool" onclick="gfCatMenu(\''+esc(pid)+'\',\''+esc(sid)+'\')">Status ▾</button>':"";}
function catMenu(pid,sid){
  const on=x=>x&&x.pid===pid&&x.sid===sid&&x.oid===curOcc();
  if(on(gfCat)&&!gfSelOn){const L=catList(pid,sid);if(!L.length)return "";
    return '<div class="gf-stx" onclick="gfCatMenu()"></div><div class="gf-stm" style="margin-bottom:8px"><div class="gf-sub" style="margin:0 0 6px">Change '+(L.length===1?"this present":"all "+L.length+" presents")+' to:'+(L.some(it=>pidsOf(it).length>1&&!isEach(it))?" (🤝 shared ones change for everyone)":"")+'</div><div class="gf-picks">'+
      GF_STATUS.map(s=>'<button class="gf-pick" onclick="gfCatPick(\''+s[0]+'\')">'+esc(s[1])+'</button>').join("")+'</div></div>';}
  if(on(gfCatUndo)){const n=gfCatUndo.was.length;return '<div class="gf-sub" style="margin:0 0 8px;display:flex;align-items:center;gap:8px"><span>✓ '+n+' present'+(n===1?"":"s")+' → '+esc(st(gfCatUndo.status)[1])+'</span><button class="gf-tool gf-mini" onclick="gfCatBack()">↩ Undo</button></div>';}
  return "";
}
function gfCatMenu(pid,sid){const same=gfCat&&gfCat.pid===pid&&gfCat.sid===sid;gfCat=pid&&!same?{pid,sid:sid||"",oid:curOcc()}:null;gfDraw();}
function gfCatPick(status){
  const C=gfCat;gfCat=null;if(!C||C.oid!==curOcc()||!GF_STATUS.some(s=>s[0]===status))return gfDraw();
  const L=catList(C.pid,C.sid).filter(it=>(forPid(it,C.pid).status||"idea")!==status),was=L.map(it=>({id:it.id,status:it.status||"idea",gave:it.gave||null})),n=setStatus(L.map(it=>it.id),status,C.pid);
  if(n){gfCatUndo=Object.assign({status,was},C);const s=secsFor(occ(C.oid),[C.pid]).find(x=>x.id===C.sid);log(((person(C.pid)||{}).name||"?")+" · "+(s?s.name:"No section")+": "+n+" present"+(n===1?"":"s")+" → "+st(status)[1]);}
  if(gfMoreQ.length){moreNext();return;}gfDraw();   // BUYMORE
}
function gfCatBack(){   // ↩ Undo: only the ones still as that change left them
  const U=gfCatUndo;gfCatUndo=null;if(!U)return;let n=0;
  U.was.forEach(w=>{const it=(gfData.items||{})[w.id];if(!it||(forPid(it,U.pid).status||"idea")!==U.status)return;const up={status:w.status};if(JSON.stringify(it.gave||null)!==JSON.stringify(w.gave))up.gave=w.gave;saveUp(w.id,up);n++;});
  if(n)log("↩ Undid: "+n+" present"+(n===1?"":"s")+" back from "+st(U.status)[1]);gfDraw();
}
// GIFTCATSTATUS_END
// GIFTWHEN_START — 📅 when each person gets their presents (Andrew's ask 2026-12-25: "by person it would be awesome to have an expected date
// to give so check list can remind to wrap or buy or pack or whatever and it would be great if it could be linked to the events and season
// and events and vice versa"):
//   · 📅 Give date on a person's page: a date, and/or something in 🎉 Seasons & Events (the event itself or one of its ideas). While what
//     it's linked to has a day, THAT day is the give date, read live, so moving it there moves it here. The date saved with the link is
//     only the fallback (nothing scheduled yet, or Seasons & Events hasn't loaded).
//   · The person's page says what's left (to buy · on the way · to wrap · to pack), and so does an ⏰ reminder: from 14 days before while
//     something is still to buy or on the way, from 7 days before for the rest, and until 14 days after for anything not marked given.
//     Same places as the other reminders (top of Gifts, 🔴 NOW on Home Base), and by the same rule Home Base never says who or what.
//   · The other way round: seasons.js asks giftEvPeople / giftEvChoices / giftEvLink below, so an event shows and links its people. The link
//     is only ever saved here in gifts/, never in seasons/ (the kids' page reads that). Mom only.
// One ONE-record write per change: gifts/give/<oid>/<pid>.
const GIVE_BUY=14, GIVE_DAYS=7, GIVE_LATE=14;
function giveMom(){try{return typeof momHere==="function"&&!!momHere()&&!(typeof _kioskD==="function"&&_kioskD());}catch(e){return false;}}
function giveOwn(oid,key){const g=((gfData.give||{})[oid]||{})[key];return g&&typeof g==="object"?g:null;}
function giveSrc(oid,key){return giveChain(key).find(k=>giveOwn(oid,k))||"";}   // GIFTSUBS: whose date it is — their own, else their sub-group's, else their group's
function giveRec(oid,key){return giveOwn(oid,giveSrc(oid,key));}
function evAsk(fn){   // seasons.js's answer · null = not here (yet): it is loaded, and calls gfGiveRepaint when it's in
  if(!giveMom())return null;
  if(typeof window.snGiftEvents!=="function"){try{if(typeof seasonsLoad==="function"&&!(typeof areaOn==="function"&&!areaOn("seasons")))seasonsLoad();}catch(e){}return null;}
  try{return fn();}catch(e){return null;}
}
function giveEv(g){return g&&g.sid?evAsk(()=>window.snGiftEvent(g.sid,g.iid||"")):null;}   // {label,day} · null = not known · {gone:true} = deleted
function giveOf(oid,pid){const g=giveRec(oid,pid);if(!g)return null;const e=giveEv(g),d=(e&&isIso(e.day)&&e.day)||(isIso(g.date)?g.date:"");return {date:d,label:e&&!e.gone?e.label:"",live:!!(e&&isIso(e.day)),gone:!!(e&&e.gone),sid:g.sid||"",iid:g.iid||"",src:giveSrc(oid,pid)};}
function giveLeft(oid,key){   // what's left to do for one person · GIFTSUBS: or for everyone who goes by this group's date (a present they share counts once)
  const W=giveSet(oid,key),L=items(oid).filter(it=>live(it)&&pidsOf(it).some(x=>W.indexOf(x)>=0)).map(it=>{const m=pidsOf(it).filter(x=>W.indexOf(x)>=0);return m.every(x=>forPid(it,x).status==="given")?forPid(it,m[0]):it;}),s=it=>it.status||"idea",n=f=>L.filter(f).length;
  const c={all:L.length,buy:n(it=>s(it)==="idea"),coming:n(it=>s(it)==="ordered"),wrap:n(it=>s(it)==="here"),pack:n(it=>s(it)==="wrapped"&&!atHome(it)),open:n(it=>s(it)!=="given"),give:n(it=>s(it)!=="given"&&!notBought(it))};
  c.txt=[[c.buy,"to buy"],[c.coming,"on the way"],[c.wrap,"to wrap"],[c.pack,"to pack"]].filter(x=>x[0]).map(x=>x[0]+" "+x[1]).join(" · ");return c;
}
function giveLine(oid,pid){   // on the person's page
  const G=giveOf(oid,pid);if(!G||!(G.date||G.sid))return "";const c=giveLeft(oid,pid),d=G.date?dayDiff(today(),G.date):null;
  return '<div class="gf-line">📅 '+(G.date?"Give "+(d<0?"was "+esc(remDate(G.date)):esc(remWhen(today(),G.date))):"No day yet")+(G.label?' · '+esc(G.label):G.gone?' · <span style="color:#b45309">its event was deleted</span>':"")+(G.src!==pid?' <span style="color:#64748b">(everyone in '+esc(giveWho(G.src).name)+')</span>':"")+
    ' <span style="color:#475569">— '+(c.txt?esc(c.txt):!c.all?"nothing yet":c.open?"all ready":"all given ✅")+'</span></div>';
}
function giveTag(oid,pid){const G=giveOf(oid,pid);return G&&G.date&&G.src===pid?' · 📅 '+esc(shortDate(G.date)):"";}
function giveReminders(t,o,add){
  Object.keys((gfData.give||{})[o.id]||{}).forEach(pid=>{
    const G=giveWho(pid)&&giveSet(o.id,pid).length&&giveOf(o.id,pid);if(!G||!isIso(G.date))return;const c=giveLeft(o.id,pid),d=dayDiff(t,G.date),day=d<0?remDate(G.date):remWhen(t,G.date);
    if(d<-GIVE_LATE||d>(c.buy||c.coming||!c.all?GIVE_BUY:GIVE_DAYS)||(c.all&&!c.open)||(d<0&&!c.give))return;   // GIFTFAST: after the day, only what was bought is waiting to be marked
    const text=d<0?plural(c.give,"present")+" to give "+day+" "+(c.give===1?"isn't":"aren't")+" marked given":!c.all?"Nothing on the list yet for someone — their day is "+day:c.txt?"To give "+day+": "+c.txt:d<=1?plural(c.open,"present")+" to give "+day:"";
    if(text)add("give",o,d<0?c.give:c.open,"people","📅 "+text,pid);
  });
}
function gfGiveGo(oid,pid){const w=occ(oid)&&giveWho(pid);if(!w)return;gfOcc=oid;try{HA_LS.setItem("ha_gf_occ",oid);}catch(e){}gfEdit=null;gfSelOn=false;gfSel={};if(w.gid){gfView="people";gfPid=null;gfGrp=w.gid;gfOthersOpen=oid;gfDraw();return;}/* GIFTSUBS */gfOpenPerson(pid);}
function gfGive(pid){const oid=curOcc();if(!oid)return;if(!giveWho(pid))return;const g=giveOwn(oid,pid)||{};gfEdit={kind:"give",id:pid,form:{occ:oid,date:g.date||"",ev:g.sid?g.sid+"/"+(g.iid||""):""}};gfDraw();}
function giveSheet(){
  const f=gfEdit.form,p=giveWho(gfEdit.id)||{},up=giveChain(gfEdit.id).slice(1).find(k=>giveOwn(f.occ,k)),U=up&&!f.date&&!f.ev?giveOf(f.occ,up):null,L=evAsk(()=>window.snGiftEvents()),at=f.ev.split("/"),e=f.ev?evAsk(()=>window.snGiftEvent(at[0],at[1]||"")):null,day=e&&isIso(e.day)?e.day:"";
  let h='<div class="gf-form"><div class="gf-sub wide" style="margin:0">When '+(p.gid?"everyone in ":"")+esc(p.name||"")+' gets their presents for '+esc((occ(f.occ)||{}).name||"")+'. You\'ll be reminded what\'s left to buy, wrap or pack.'+(p.gid?" Anyone with their own date keeps it.":"")+'</div>';
  if(U)h+='<div class="gf-sub wide" style="margin:0">📅 Now: '+(U.date?esc(remDate(U.date)):"no day yet")+(U.label?' · '+esc(U.label):"")+', with everyone in '+esc(giveWho(up).name)+'. Pick something here only if theirs is different.</div>';   // GIFTSUBS
  h+=day?'<div class="gf-f wide"><span>Give date</span><div style="font-weight:800">📅 '+esc(remDate(day))+'</div><div class="gf-sub" style="margin:2px 0 0">It follows '+esc(e.label)+'. Move it there and it moves here.</div></div>':field("date","Give date","","date");
  h+='<label class="gf-f wide"><span>🎉 Goes with (Seasons &amp; Events)</span>'+(L?'<select onchange="gfGiveEv(this.value)"><option value="">Nothing — just the date</option>'+(f.ev&&!L.some(x=>x.id===f.ev)?'<option value="'+esc(f.ev)+'" selected>'+esc(e&&e.label||"An event that\'s gone")+'</option>':"")+
    L.map(x=>'<option value="'+esc(x.id)+'"'+(x.id===f.ev?" selected":"")+'>'+(x.sub?"\u00a0\u00a0":"")+esc(x.label+(x.day?" — "+remDate(x.day):""))+'</option>').join("")+'</select>':'<span class="gf-sub">Opening Seasons &amp; Events…</span>')+'</label>';
  if(f.ev&&e&&!e.gone)h+='<div class="gf-f wide"><button class="gf-tool" onclick="gfGiveEvent()">🎉 Open it in Seasons &amp; Events</button></div>';
  return h+'</div>';
}
function gfGiveEv(v){if(!gfEdit||gfEdit.kind!=="give")return;const f=gfEdit.form;f.ev=/^[^\/]+\/[^\/]*$/.test(String(v||""))?v:"";const a=f.ev.split("/"),e=f.ev?evAsk(()=>window.snGiftEvent(a[0],a[1]||"")):null;if(e&&isIso(e.day))f.date=e.day;gfDraw();}
function gfGiveEvent(){if(!gfEdit||gfEdit.kind!=="give"||!gfEdit.form.ev)return;const a=gfEdit.form.ev.split("/");sheetDone();evAsk(()=>window.snGiftOpen(a[0],a[1]||""));}
function giveWrite(oid,pid,rec){   // rec null = no give date
  const N=node("give"),O=N[oid]=N[oid]||{};if(rec)O[pid]=rec;else{delete O[pid];if(!Object.keys(O).length)delete N[oid];}
  write("gifts/give/"+oid+"/"+pid,rec,rec?"set":"remove");
}
function giveSave(pid,f){
  const a=f.ev.split("/"),rec={};if(isIso(f.date))rec.date=f.date;if(f.ev){rec.sid=a[0];if(a[1])rec.iid=a[1];}
  giveWrite(f.occ,pid,Object.keys(rec).length?rec:null);const G=giveOf(f.occ,pid);
  log("📅 Give date: "+((giveWho(pid)||{}).name||pid)+" → "+(G&&G.date?remDate(G.date):G?"no day yet":"none")+(G&&G.label?" · "+G.label:""));return true;
}
function gfGiveRepaint(){try{if(gfLoaded&&typeof tab!=="undefined"&&tab==="moms-plan"&&typeof mpSubView!=="undefined"&&mpSubView==="gifts"&&(!gfEdit||gfEdit.kind==="give"))gfDraw();else nowRepaint();}catch(e){}}   // Seasons & Events came in or changed
// what seasons.js asks (Mom only) — null = the gift list isn't in yet
function evIn(){if(!giveMom())return false;gfListen();return gfLoaded;}
function giftEvPeople(sid,iid){
  if(!evIn())return null;const out=[],G=gfData.give||{};
  occs().forEach(o=>{Object.keys(G[o.id]||{}).forEach(pid=>{const g=giveOwn(o.id,pid),p=giveWho(pid);if(!g||!p||g.sid!==sid||(g.iid||"")!==(iid||""))return;const c=giveLeft(o.id,pid);out.push({oid:o.id,pid,name:p.gid?p.name+" ("+giveSet(o.id,pid).length+")":p.name,occ:o.name,all:c.all,open:c.open,txt:c.txt});});});
  return out;
}
function giftEvChoices(sid,iid){const o=evIn()&&occ(curOcc());if(!o||o.closed)return null;return {oid:o.id,occ:o.name,people:giveKeys().map(giveWho).concat(people()).filter(p=>{const g=giveOwn(o.id,p.id);return !(g&&g.sid===sid&&(g.iid||"")===(iid||""));}).map(p=>({pid:p.id,name:p.gid?"Everyone in "+p.name:p.name}))};}
function giftEvLink(oid,pid,sid,iid,on){
  if(!evIn()||!occ(oid)||!giveWho(pid))return;const g=giveOwn(oid,pid)||{},e=evAsk(()=>window.snGiftEvent(sid,iid||"")),date=(on&&e&&isIso(e.day)&&e.day)||(isIso(g.date)?g.date:""),rec={};
  if(!on&&!(g.sid===sid&&(g.iid||"")===(iid||"")))return;
  if(date)rec.date=date;if(on){rec.sid=sid;if(iid)rec.iid=iid;}
  giveWrite(oid,pid,Object.keys(rec).length?rec:null);log("📅 "+giveWho(pid).name+(on?" goes with ":" no longer goes with ")+((e&&e.label)||"an event"));
}
function giftEvOpen(oid,pid){if(!evIn())return;try{mpGoto("gifts");}catch(e){}gfGiveGo(oid,pid);}
Object.assign(window,{gfGive,gfGiveGo,gfGiveEv:autoTap(gfGiveEv),gfGiveEvent,gfGiveRepaint,giftEvPeople,giftEvChoices,giftEvLink,giftEvOpen});
// GIFTWHEN_END
// GIFTFAST_START — fewer taps to add and to give (Andrew's ask 2026-12-25):
//   · Every group's card, and each of its sub-groups, says "4 left to give"; a tap lists them by who they're for. ✅ All given asks once, with the
//     count, and marks everything bought. Ideas are left alone and it says how many. So a 📅 "isn't marked given" reminder opens on its button.
//   · A present counts once. 🤝 Shared with someone in another group is one present with one status, so it's given for them too (the question says
//     who). Marked person by person (GIFTEACH) = only this group's parts. ✂️ One each = only this group's own.
//   · ＋ Present on a group starts one with that group's people first. "Save and add another" adds it and stays open for the next: same group, or
//     the same person when it was started for one. 🛍 Shop ▸ Nothing yet starts one for the person tapped and comes back to that list.
// The same targeted writes as one tap each (setStatus / givePart / the present's own set).
let gfLeft=null;   // {k,oid} the group or sub-group whose "left to give" list is open
function fastPids(key){const w=giveWho(key);return !w||!w.gid?[]:(w.sub?subPeople(w.sub):people().filter(p=>(p.group||"other")===w.gid)).map(p=>p.id);}
function fastLeft(oid,key){   // {go,ideas: [{it,who}], given} · who = the people here it's still to be given to
  const W=fastPids(key),R={go:[],ideas:[],given:0};
  items(oid).filter(live).forEach(it=>{const here=pidsOf(it).filter(x=>W.indexOf(x)>=0);if(!here.length)return;const who=it.status==="given"?[]:waiting(it).filter(x=>W.indexOf(x)>=0);if(who.length)R[notBought(it)?"ideas":"go"].push({it,who});else R.given++;});
  return R;
}
function fastIdeas(n){return n+" idea"+(n===1?"":"s");}
function fastAsk(n,ideas,also){return "Mark "+n+" present"+(n===1?"":"s")+" given?"+(also||"")+(ideas?" "+fastIdeas(ideas)+" not bought yet "+(ideas===1?"stays":"stay")+" as "+(ideas===1?"it is.":"they are."):"");}
function fastDone(n,ideas){return "✅ "+n+" given"+(ideas?" · "+fastIdeas(ideas)+" left alone":"");}
function fastRow(o,key){
  const R=fastLeft(o.id,key),n=R.go.length,i=R.ideas.length,grp=/^g_/.test(key),open=!!n&&!!gfLeft&&gfLeft.k===key&&gfLeft.oid===o.id,k=esc(key);if(!grp&&!n&&!i&&!R.given)return "";
  const say=n?'<button class="gf-lefts" aria-expanded="'+open+'" onclick="gfLeftList(\''+k+'\')">'+n+' left to give '+(open?"▾":"›")+'</button>':R.given?'<b style="color:#15803d">Everything bought is given ✅</b>':"";
  return '<div class="gf-fast"'+prcTag("left_"+key)+'><span>'+say+(i?'<small>'+(say?" · ":"")+fastIdeas(i)+' not bought yet</small>':"")+'</span>'+(n?'<button class="gf-tool gf-mini" onclick="gfAllGiven(\''+k+'\')">✅ All given</button>':"")+(grp?'<button class="gf-tool gf-mini" onclick="gfFastNew(\''+esc(key.slice(2))+'\')">＋ Present</button>':"")+'</div>'+(open?fastList(R.go,key):"");
}
function fastList(go,key){   // by who they're for: each person, then the ones they share
  const G={},K=[],W=fastPids(key);go.forEach(x=>{const k=x.who.join();if(!G[k]){G[k]={who:x.who,L:[]};K.push(k);}G[k].L.push(x.it);});
  return '<div class="gf-fastl">'+K.sort((a,b)=>G[a].who.length-G[b].who.length||W.indexOf(G[a].who[0])-W.indexOf(G[b].who[0])).map(k=>'<div class="gf-spot">'+esc(names(G[k].who))+' · '+G[k].L.length+'</div>'+G[k].L.map(it=>itemRow(it,G[k].who.length===1?G[k].who[0]:null)).join("")).join("")+'</div>';
}
function gfLeftList(key){const oid=curOcc();gfLeft=gfLeft&&gfLeft.k===key&&gfLeft.oid===oid?null:{k:key,oid};gfDraw();}
function gfAllGiven(key){
  const oid=curOcc(),w=giveWho(key);if(!oid||!w)return;const R=fastLeft(oid,key),W=fastPids(key),i=R.ideas.length;if(!R.go.length)return;
  const S=R.go.filter(x=>!isEach(x.it)&&pidsOf(x.it).some(p=>W.indexOf(p)<0)),them=[];S.forEach(x=>pidsOf(x.it).forEach(p=>{if(W.indexOf(p)<0&&them.indexOf(p)<0)them.push(p);}));
  if(!confirm(fastAsk(R.go.length,i,S.length?" "+S.length+(S.length===1?" is":" are")+" shared with "+names(them)+", so "+(S.length===1?"it's":"they're")+" given for them too.":"")))return;
  R.go.forEach(x=>{if(isEach(x.it))x.who.forEach(p=>givePart(x.it.id,p,"given"));else setStatus([x.it.id],"given");});
  gfLeft=null;log("✅ "+w.name+": "+R.go.length+" present"+(R.go.length===1?"":"s")+" given");toast(fastDone(R.go.length,i));if(gfMoreQ.length){moreNext();return;}gfDraw();
}
function gfFastNew(gid,pid,sec,added){   // a new present for this group (nobody picked yet) or this person
  gfNewItem(pid||null,sec||null);if(!gfEdit||gfEdit.kind!=="item")return;const f=gfEdit.form;f.pid0=pid||"";f.added=added||0;
  if(gid){f.grp=gid;if(!pid){const S=gid==="kids"?secsOf(occ(f.occ)):grpSecs(gid);if(!S.some(s=>s.id===f.sec))f.sec=(S[0]&&S[0].id)||"";}}
  gfEdit.key=undefined;gfDraw();fastFocus();   // untouched = as it is now, so ✕ adds nothing
}
function fastFocus(){try{const b=document.querySelector("#gf-sheet .gf-sh");b.scrollTop=0;b.querySelector("input").focus();}catch(e){}}   // ready to type
function gfSaveMore(){
  const E=gfEdit;if(!E||E.kind!=="item"||E.id||addpLive())return;const f=E.form,p0=f.pid0===undefined?(gfView==="person"?gfPid:""):f.pid0,gid=f.grp||(f.pids.length?grpOfPids(f.pids):"");if(!itemAdd(f))return;
  toast("✓ "+String(f.name).trim()+" → "+names(f.pids));gfFastNew(gid,p0,f.sec,(f.added||0)+1);
}
const FAST_CSS=`.gf-fast{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 14px 2px;font-size:13px}.gf-fast>span{flex:1;min-width:130px}.gf-fast small{font-size:12px;color:#64748b}
.gf-lefts{font:inherit;font-weight:800;color:#b45309;background:none;border:none;padding:6px 0;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.gf-stick{position:sticky;bottom:-28px;z-index:2;background:#fff;border-top:1px solid #e2e8f0;padding:10px 0 14px}
.gf-fastl{margin:4px 14px 8px;padding:2px 0 2px 10px;border-left:3px solid #fcd34d}
`;
Object.assign(window,{gfLeftList,gfAllGiven,gfFastNew,gfSaveMore});
// GIFTFAST_END
// GIFTPRICES_START — 💵 prices right in the list (Andrew's ask 2026-12-25: "id like to do a quick edit to the price i spent on each of the
// hero kids in polar … in sub groups or whole groups u can edit prices directly in the list quicky"): 💵 Prices on a group's card, or 💵 on
// one of its sub-groups, puts a price box for every present under each person, right in the list. ✓ Done puts them away.
//   · A price saves when she leaves its box (Enter goes to the next one): ONE update of that present's paid and nothing else. An empty box
//     clears it; something that isn't a number is refused and the old price stays. A 🤝 shared present's box is its whole price.
//   · Someone with no present yet gets two boxes, what it is and its price: the price adds a present for them (📦 Here, as it's been bought;
//     called "Gift" when it isn't named) and both boxes go on editing that one.
//   · Saving never rebuilds the list (prcPatch: only the totals and the other boxes change), so the box she taps next keeps its cursor. What's
//     being typed is kept (gfPrcD) if something else redraws the page, and saved if the list goes away.
//   · Presents someone else is buying, returned and dropped ones have no box: they aren't in the money. (GIFTSHCOST: one from someone sharing
//     the group's costs has a box, under Mom's own.)
let gfPrc=null,gfPrcD={};   // {g,s,made:{<pid>:<iid>}} the group (and sub-group) being priced · {<box id>:{v,go}} typed, not saved yet
function prcTag(k){return gfPrc?' data-prk="'+esc(k)+'"':"";}   // a piece prcPatch may refresh
function prcIs(g,s){return !!gfPrc&&gfPrc.g===g&&gfPrc.s===s;}
function prcBtn(g,s){const on=prcIs(g,s);return '<button class="gf-tool gf-mini'+(on?" gf-prcon":"")+'" title="Type prices in the list" onclick="gfPrices(\''+esc(g)+'\',\''+esc(s)+'\')">'+(on?"✓ Done":s?"💵":"💵 Prices")+'</button>';}
function gfPrices(g,s){Object.keys(gfPrcD).forEach(prcSave);gfPrc=prcIs(g,s)?null:{g,s,made:{}};gfDraw();}
function prcBox(id,go,v,ph,cls){
  const d=gfPrcD[id];return '<input id="'+esc(id)+'" class="'+cls+'"'+(cls==="gf-prc"?' inputmode="decimal"':'')+' autocomplete="off" aria-label="'+esc(ph)+'" placeholder="'+esc(cls==="gf-prc"?"price":ph)+'" value="'+esc(d?d.v:v==null?"":v)+'" oninput="gfPrcType(this.id,\''+esc(go)+'\',this.value)" onchange="gfPrcSet(this.id)" onkeydown="gfPrcKey(event,this)">';
}
function prcRows(o,g,p){
  if(!gfPrc||gfPrc.g!==g.id||(gfPrc.s&&(subOf(p)||{}).id!==gfPrc.s))return "";
  const L=items(o.id).filter(it=>live(it)&&pidsOf(it).indexOf(p.id)>=0).sort((a,b)=>(a.ts||0)-(b.ts||0)),made=gfPrc.made[o.id+"/"+p.id],row=(a,b)=>'<div class="gf-prcr">'+a+'<label>$'+b+'</label></div>';
  const own=it=>row(prcBox("prc-nm-"+p.id,"n/"+o.id+"/"+p.id,it&&it.name!=="Gift"?it.name:"","What is it? (optional)","gf-prcn"),prcBox("prc-new-"+p.id,"p/"+o.id+"/"+p.id,it&&num(it.paid),"Price for "+p.name,"gf-prc"));
  const W=shWith(o.id,g.id),H=W.length?othersFor(o.id,p.id).filter(it=>live(it)&&W.indexOf(it.from)>=0).sort((a,b)=>(a.ts||0)-(b.ts||0)):[],line=it=>row('<span><b>'+esc(it.name)+'</b>'+(ours(it)?'':' <small>🎁 from '+esc(giverName(it.from))+'</small>')+(pidsOf(it).length>1?' <small>🤝 whole price, with '+esc(names(pidsOf(it).filter(x=>x!==p.id)))+'</small>':'')+(num(it.paid)==null&&num(it.plan)!=null?' <small>plan '+money(num(it.plan))+'</small>':'')+'</span>',
    prcBox("prc-"+it.id+"-"+p.id,"i/"+it.id,num(it.paid),"Price of "+it.name,"gf-prc"));
  return '<div class="gf-prcs">'+(L.length?L.map(it=>it.id===made?own(it):line(it)).join(""):own(null))+H.map(line).join("")+'</div>';
}
function gfPrcType(id,go,v){gfPrcD[id]={v:String(v),go};}
function gfPrcSet(id){if(prcSave(id))prcPatch()||gfDraw();}
function prcSave(id){   // → true when there was something typed
  const d=gfPrcD[id];if(!d)return false;delete gfPrcD[id];const v=d.v.trim(),go=d.go.split("/"),I=node("items");
  const iid=go[0]==="i"?go[1]:(gfPrc&&gfPrc.made[go[1]+"/"+go[2]])||"",it=I[iid];
  if(go[0]==="n"){if(!it){gfPrcD[id]=d;return false;}const name=v.slice(0,120)||"Gift";if(name!==it.name){it.name=name;write("gifts/items/"+iid,{name},"update");}return true;}   // no price yet: the name waits for it
  let n=num(v);if(v&&(n==null||n<0)){toast("Type the price as a number");prcPut(id,it&&num(it.paid));return true;}if(n!=null)n=Math.round(n*100)/100;
  if(it){const was=num(it.paid);if(n===was)return true;const up={paid:n};if(n!=null&&ours(it)&&(it.status||"idea")==="idea")up.status=it.status=paidSt(it.due);/* GIFTPAIDST */if(n==null)delete it.paid;else it.paid=n;write("gifts/items/"+iid,up,"update");log("💵 "+it.name+" ("+names(pidsOf(it))+"): "+(was==null?"":money(was)+" → ")+(n==null?"no price":money(n)));return true;}
  const oid=go[1],pid=go[2];if(go[0]!=="p"||n==null||!occ(oid)||!person(pid))return true;
  const nm=gfPrcD["prc-nm-"+pid];delete gfPrcD["prc-nm-"+pid];const sec=(secsFor(occ(oid),[pid])[0]||{}).id||"",paper=defaultPaper([pid],sec,oid),k=uid();
  const rec={occ:oid,pids:[pid],sec,name:(nm&&nm.v.trim().slice(0,120))||"Gift",status:"here",paid:n,ts:Date.now()};if(paper)rec.paper=paper;
  I[k]=rec;if(gfPrc)gfPrc.made[oid+"/"+pid]=k;write("gifts/items/"+k,rec,"set");log("Added: "+rec.name+" → "+names([pid])+" "+money(n));return true;
}
function prcPut(id,v){try{const b=document.getElementById(id);if(b)b.value=v==null?"":v;}catch(e){}}
function prcPatch(){   // → true when the boxes are on screen: the totals and the other boxes follow, nothing is rebuilt
  if(!gfPrc||!gfRoot||gfEdit)return false;
  try{const page=gfRoot.querySelector("#gf-find-body");if(!page||!page.querySelector(".gf-prcs"))return false;
    const T=document.createElement("div");T.innerHTML=gfBody();const at={};T.querySelectorAll("[data-prk]").forEach(x=>{at[x.getAttribute("data-prk")]=x.innerHTML;});
    page.querySelectorAll("[data-prk]").forEach(x=>{const h=at[x.getAttribute("data-prk")];if(h!=null&&h!==x.innerHTML)x.innerHTML=h;});
    const V={};T.querySelectorAll(".gf-prcs input").forEach(x=>{V[x.id]=x.value;});page.querySelectorAll(".gf-prcs input").forEach(x=>{if(V[x.id]!=null&&x!==document.activeElement&&x.value!==V[x.id])x.value=V[x.id];});
    return true;}catch(e){return false;}
}
function prcSweep(){   // the list went away with something typed in it → saved
  let n=false;Object.keys(gfPrcD).forEach(id=>{let here=true;try{here=!!document.getElementById(id);}catch(e){}if(here)return;if(prcSave(id))n=true;else delete gfPrcD[id];});return n;
}
function gfPrcKey(ev,box){
  if(!ev||ev.key!=="Enter")return;if(ev.preventDefault)ev.preventDefault();gfPrcSet(box.id);
  try{const L=Array.from(gfRoot.querySelectorAll(".gf-prcs input")),i=L.findIndex(x=>x.id===box.id),nx=box.className==="gf-prcn"?L[i+1]:L.slice(i+1).find(x=>x.className==="gf-prc");if(nx){nx.focus();nx.select();}else box.blur();}catch(e){}
}
const PRC_CSS=`.gf-prcs{margin:0 0 8px 20px;padding:2px 0 2px 10px;border-left:3px solid #bbf7d0}
.gf-prcr{display:flex;align-items:center;gap:8px;padding:4px 0;font-size:13px}.gf-prcr>span{flex:1;min-width:0;overflow-wrap:anywhere}.gf-prcr small{color:#64748b;font-size:11.5px}
.gf-prcr label{display:flex;align-items:center;gap:4px;font-weight:800;color:#475569}
.gf-prcs input{font:inherit;font-size:16px;color:#0f172a;padding:7px 9px;border:1.5px solid var(--border);border-radius:9px;background:#fff;box-sizing:border-box}
.gf-prc{width:92px;text-align:right;font-weight:700!important}.gf-prcn{flex:1;min-width:0}.gf-tool.gf-prcon{background:#15803d;color:#fff;border-color:#15803d}
`;
Object.assign(window,{gfPrices,gfPrcType,gfPrcSet,gfPrcKey});
// GIFTPRICES_END
// GIFTSHCOST_START — 🤝 shared costs for a group (Andrew's ask 2026-12-26: "I pick who shares the costs with me, for example Brooke in Polar.
// The group's card then shows the whole cost, what I bought, what they bought, what one of us sent the other, what came out of my own pocket,
// and whether we're even or who owes what. The split is even"):
//   · Turned on in the group's 💲 pop-up (🤝 Shared costs). A group without it looks and adds up exactly as before.
//   · A separate sum (shSum): FROMOTHERS' rule (ours / tally) still decides every other total, so a present from Brooke is never in Mom's money.
//     It counts for the group the way groupTot does (its share for the people in the group); returned and dropped ones are out; a giver who
//     isn't sharing is out. With two or more sharing, each one settles up with Mom.
//   · 💸 Money sent is a record beside the presents, gifts/items/<iid>.pay = {gid, who, was?}, whose paid is + when Mom sent it and − when
//     they did. So the group's and the holiday's totals stay what really left Mom's pocket. It isn't a present: items() leaves it out of
//     every list, count and person, and Dad's side with them.
//   · An entry she'd put in as a present ("Evening up with Brooke") becomes one with one tap that asks first (gfToPay: ONE update adding .pay;
//     nothing else on it changes, so "Turn it back into a present" is exact). Offered on the card by its name, or from any present's pop-up.
//   · The next holiday of the same kind starts with the same people sharing (worked out, nothing written until she changes something) and
//     shows last time's whole cost and Mom's part. The shared budget counts what everyone sharing buys; it starts empty each time.
//   · The price of a sharing person's present shows in Mom's lists and gets a 💵 box. It's never in the list she texts, or on Dad's side.
// gifts/costs/<oid>/<gid> {with:{<pid>:true}, off?:true (turned off, so last time's people don't come back), budget?}   (gifts/share is Dad's)
function isPay(it){return !!(it&&it.pay);}
function pays(oid){return allItems(oid).filter(it=>ours(it)&&isPay(it));}
function grpWeight(gid){const ids=people().filter(p=>(p.group||"other")===gid).map(p=>p.id);
  return it=>isPay(it)?(it.pay.gid===gid?1:0):pidsOf(it).reduce((a,pid)=>a+(ids.indexOf(pid)>=0?share(it,pid):0),0);}
function shPays(oid,gid){return pays(oid).filter(it=>it.pay.gid===gid).sort((a,b)=>(a.ts||0)-(b.ts||0));}
function shOwn(oid,gid){return ((gfData.costs||{})[oid]||{})[gid]||null;}
function shPrev(oid){   // the last holiday of the same sort (a birthday: the same person's; "other": the same name, whatever its year)
  const o=occ(oid);
  return o&&o.date?occs().filter(x=>x.date&&x.date<o.date&&shSame(x,o)).pop()||null:null;
}
function shSame(x,o){const sort=x=>[x.kind||"other",x.kind==="birthday"?x.for||"":"",(x.kind||"other")==="other"?slug(String(x.name||"").replace(/\d+/g,"")):""].join("|");return sort(x)===sort(o);}
function shPicked(oid,gid){const r=shOwn(oid,gid);if(r)return Object.keys(r.with||{}).filter(k=>r.with[k]);const p=shPrev(oid);return p?shWith(p.id,gid):[];}
function shWith(oid,gid){const L=shPicked(oid,gid);shPays(oid,gid).forEach(it=>{if(L.indexOf(it.pay.who)<0)L.push(it.pay.who);});return L;}   // someone money went to or came from is always in it
function shTheirs(it){   // someone else's present whose cost is shared with Mom
  return !!it&&!ours(it)&&pidsOf(it).some(x=>{const p=person(x);return p&&shWith(it.occ,p.group||"other").indexOf(it.from)>=0;});}
function shSum(oid,gid){
  const W=shWith(oid,gid);if(!W.length)return null;const w=grpWeight(gid),mine=tally(items(oid),w),P=shPays(oid,gid),R={who:[],mine:mine.paid,whole:mine.paid,toBuy:mine.toBuy,pocket:mine.paid,budget:num((shOwn(oid,gid)||{}).budget)};
  W.forEach(pid=>{const t={pid,paid:0,toBuy:0,sent:0,got:0};
    allItems(oid).forEach(it=>{const f=it.from===pid&&live(it)?w(it):0;if(!f)return;const paid=num(it.paid),pl=num(it.plan);if(paid!=null)t.paid+=paid*f;else if(pl!=null)t.toBuy+=pl*f;});
    P.forEach(it=>{const n=num(it.paid)||0;if(it.pay.who!==pid)return;if(n>=0)t.sent+=n;else t.got-=n;});
    R.whole+=t.paid;R.toBuy+=t.toBuy;R.pocket+=t.sent-t.got;R.who.push(t);});
  R.part=R.whole/(W.length+1);
  R.who.forEach(t=>{const d=R.part-(t.paid+t.got-t.sent);t.owes=Math.abs(d)<0.011?0:Math.round(d*100)/100;});   // + they owe Mom · − Mom owes them · an odd cent is even
  return R;
}
function shSentTxt(it){const n=num(it.paid)||0,nm=giverName(it.pay.who);return n<0?nm+" sent you":"You sent "+nm;}
function shLast(oid,gid){const p=shPrev(oid),R=p&&shSum(p.id,gid);return R&&(R.whole||R.pocket)?{o:p,R}:null;}
function shPart(o,g){   // on the group's card
  const R=shSum(o.id,g.id);if(!R)return "";const row=(a,b,c)=>'<div class="gf-shr'+(c||"")+'"><span>'+a+'</span><b>'+b+'</b></div>',nm=esc(names(R.who.map(t=>t.pid))),plus=n=>n?' <small>+ '+money(n)+' to buy</small>':"";
  const mineToBuy=R.toBuy-R.who.reduce((a,t)=>a+t.toBuy,0),B={budget:R.budget,paid:R.whole,toBuy:R.toBuy},L=left(B),last=shLast(o.id,g.id);
  return '<div class="gf-shc"'+prcTag("sh_"+g.id)+'><div class="gf-shh"><span>🤝 Shared costs with '+nm+'</span><button class="gf-tool gf-mini" aria-label="Change shared costs" onclick="gfCosts(\''+esc(g.id)+'\')">✏️</button></div>'+
    bar(B)+(L==null?"":'<div class="gf-line">Budget for everyone sharing '+money(R.budget)+' · <b style="color:'+(L<-0.005?"#dc2626":"#16a34a")+'">'+(L<-0.005?money(-L)+" over":money(L)+" left")+'</b></div>')+
    row("Whole cost"+plus(R.toBuy),money(R.whole)," top")+row("You bought"+plus(mineToBuy),money(R.mine))+R.who.map(t=>row(esc(giverName(t.pid))+" bought"+plus(t.toBuy),money(t.paid))).join("")+
    shPays(o.id,g.id).map(it=>'<button class="gf-shr" onclick="gfPay(\''+esc(g.id)+'\',\''+esc(it.id)+'\')"><span>💸 '+esc(shSentTxt(it))+' <small>✏️</small></span><b>'+money(Math.abs(num(it.paid)||0))+'</b></button>').join("")+
    row("Out of your own pocket",money(R.pocket)," top")+row("Your part, split evenly",money(R.part))+
    R.who.map(t=>{const n=esc(giverName(t.pid));return '<div class="gf-she'+(t.owes?" owe":"")+'">'+(!t.owes?"✅ You and "+n+" are even":t.owes>0?n+" owes you "+money(t.owes):"You owe "+n+" "+money(-t.owes))+'</div>';}).join("")+
    shOffers(o.id,g.id).map(x=>'<button class="gf-tool gf-sho" onclick="gfToPay(\''+esc(x.it.id)+'\',\''+esc(g.id)+'\',\''+esc(x.who)+'\')">💸 “'+esc(x.it.name)+'” '+money(num(x.it.paid))+' is counted as a present. Make it money you sent '+esc(giverName(x.who))+'?</button>').join("")+
    '<div style="margin-top:6px"><button class="gf-tool gf-mini" onclick="gfPay(\''+esc(g.id)+'\')">💸 Add money sent</button></div>'+
    (last?'<div class="gf-line" style="color:#475569">🕰 '+esc(last.o.name)+': '+money(last.R.whole)+' whole cost · '+money(last.R.part)+' your part</div>':"")+'</div>';
}
// ── an entry that was really money sent ──
function shFor(it){   // → [{gid,who}]: whose shared costs it could be a payment in
  if(!it||!ours(it)||isPay(it)||it.splitOf||!live(it)||!(num(it.paid)>0))return [];const P=pidsOf(it),out=[];
  groups().forEach(g=>{const W=shWith(it.occ,g.id);if(W.length&&(!P.length||P.some(x=>W.indexOf(x)>=0||((person(x)||{}).group||"other")===g.id)))W.forEach(who=>out.push({gid:g.id,who}));});return out;
}
function shLooks(name,who,W){   // does its name say it's money sent to them?
  const n=findNorm(name),first=x=>findNorm(giverName(x)).split(" ")[0],has=x=>!!first(x)&&(" "+n+" ").indexOf(" "+first(x)+" ")>=0;
  if(!has(who)&&W.some(has))return false;   // it names someone else who's sharing
  return /\b(even|evening|evened|settle|settled|settling)\b.*\bup\b|\b(paid|pay|paying) back\b|\breimburs/.test(n)||(has(who)&&/\b(sent|paid|owe|owed|money|cash|venmo|zelle|paypal)\b/.test(n));
}
function shOffers(oid,gid){const W=shWith(oid,gid),out=[];items(oid).forEach(it=>shFor(it).forEach(x=>{if(x.gid===gid&&shLooks(it.name,x.who,W))out.push({it,who:x.who});}));return out;}
function shPayField(f){   // on a present that's already on the list
  const id=gfEdit&&gfEdit.id,L=id&&!f.from?shFor(Object.assign({id},(gfData.items||{})[id])):[];if(!L.length)return "";const many=L.some(x=>x.gid!==L[0].gid);
  return '<div class="gf-f wide"><span>🤝 Not really a present?</span><div class="gf-picks">'+L.map(x=>'<button class="gf-pick" onclick="gfToPay(\''+esc(id)+'\',\''+esc(x.gid)+'\',\''+esc(x.who)+'\')">💸 It\'s money I sent '+esc(giverName(x.who))+(many?" ("+esc((groups().find(g=>g.id===x.gid)||{}).name||"")+")":"")+'</button>').join("")+'</div></div>';
}
function gfToPay(id,gid,who){
  itemLeave();const it=(gfData.items||{})[id];if(!it||!shFor(Object.assign({id},it)).some(x=>x.gid===gid&&x.who===who))return;
  const n=num(it.paid),up=n*(1-grpWeight(gid)(it)),g=(groups().find(x=>x.id===gid)||{}).name||"group",nm=giverName(who),on=(occ(it.occ)||{}).name||"holiday";
  if(!confirm("Turn \""+it.name+"\" ("+money(n)+") into money you sent "+nm+"? It stops counting as a present. "+(up>0.005?"Your "+on+" total stays the same. "+g+" goes up by "+money(up)+", because it wasn't counted there.":"Your "+g+" and "+on+" totals stay the same.")))return;
  it.pay={gid,who,was:true};write("gifts/items/"+id,{pay:it.pay},"update");log("💸 "+it.name+" is now money sent to "+nm+" for "+g+": "+money(n));gfEdit=null;gfDraw();
}
function gfPayBack(){   // … and back
  const E=gfEdit,it=E&&E.kind==="pay"&&E.id&&(gfData.items||{})[E.id];if(!it||!isPay(it)||!it.pay.was)return;
  if(!confirm("Turn \""+it.name+"\" back into a present? It counts as something you bought again."))return;
  const up={pay:null};if(num(it.paid)<0)up.paid=-num(it.paid);saveUp(E.id,up);log("🎁 "+it.name+" is a present again");gfEdit=null;gfDraw();
}
// ── its pop-ups ──
function gfCosts(gid,oid){
  oid=oid||curOcc();if(!occ(oid)||!groups().some(g=>g.id===gid))return;sheetAuto();if(gfEdit&&gfEdit.log)log(gfEdit.log);
  const w={},b=(shOwn(oid,gid)||{}).budget;shWith(oid,gid).forEach(x=>{w[x]=true;});gfEdit={kind:"costs",id:oid+"/"+gid,form:{oid,gid,with:w,budget:b==null?"":String(b)}};gfDraw();
}
function costsSheet(){
  const f=gfEdit.form,g=groups().find(x=>x.id===f.gid)||{},P=givers(null);Object.keys(f.with).forEach(x=>{if(!P.some(p=>p.id===x))P.push({id:x,name:giverName(x)});});
  return '<div class="gf-form"><div class="gf-sub wide" style="margin:0">'+esc((g.emoji?g.emoji+" ":"")+(g.name||""))+' — pick who splits the cost of this group with you. Presents marked as from them count with yours, split evenly. Your own totals stay your money only.</div>'+
    '<div class="gf-f wide"><span>Who shares the costs with you?</span>'+(P.length?'<div class="gf-picks">'+P.map(p=>'<button class="gf-pick'+(f.with[p.id]?" on":"")+'" onclick="gfShWho(\''+esc(p.id)+'\')">'+esc(p.name)+'</button>').join("")+'</div>':'<div class="gf-sub">Add them with ＋ Person first.</div>')+'</div>'+
    (Object.keys(f.with).length?'<div class="gf-f wide">'+field("budget","One budget for the whole group, counting what all of you buy (optional)","","money")+'</div>':"")+'</div>';
}
function gfShWho(pid){
  const f=gfEdit&&gfEdit.kind==="costs"&&gfEdit.form;if(!f)return;
  if(f.with[pid]&&shPays(f.oid,f.gid).some(it=>it.pay.who===pid)){toast("There's money sent with "+giverName(pid)+" here. Delete that first");return;}
  if(f.with[pid])delete f.with[pid];else f.with[pid]=true;gfDraw();
}
function costsSave(f){
  const cur=shOwn(f.oid,f.gid),up=onlyNew(g=>{const k=Object.keys(g.with);return {with:k.length?Object.assign({},g.with):null,off:k.length?null:true,budget:num(g.budget)};},f,cur);if(!Object.keys(up).length)return true;
  const O=node("costs")[f.oid]=node("costs")[f.oid]||{},r=O[f.gid]=Object.assign({},cur||{});Object.keys(up).forEach(k=>{if(up[k]==null)delete r[k];else r[k]=up[k];});
  write("gifts/costs/"+f.oid+"/"+f.gid,up,"update");
  log("🤝 Shared costs for "+((groups().find(x=>x.id===f.gid)||{}).name||f.gid)+": "+(r.with?names(Object.keys(r.with))+(r.budget!=null?", budget "+money(r.budget):""):"off"));return true;
}
function gfPay(gid,id){
  const it=id&&(gfData.items||{})[id],oid=it?it.occ:curOcc(),W=shWith(oid,gid);if(!W.length||(id&&!isPay(it)))return;
  gfEdit={kind:"pay",id:id||null,form:{oid,gid,who:it?it.pay.who:W[0],dir:it&&num(it.paid)<0?"in":"out",amt:it?String(Math.abs(num(it.paid)||0)):""}};gfDraw();
}
function gfPayDir(who,dir){const f=gfEdit&&gfEdit.kind==="pay"&&gfEdit.form;if(f){f.who=who;f.dir=dir;gfDraw();}}
function paySheet(){
  const f=gfEdit.form,it=(gfData.items||{})[gfEdit.id],b=(who,dir,t)=>'<button class="gf-pick'+(f.who===who&&f.dir===dir?" on":"")+'" onclick="gfPayDir(\''+esc(who)+'\',\''+dir+'\')">'+esc(t)+'</button>';
  return '<div class="gf-form"><div class="gf-f wide"><span>Who sent it?</span><div class="gf-picks">'+shWith(f.oid,f.gid).map(x=>b(x,"out","I sent "+giverName(x))+b(x,"in",giverName(x)+" sent me")).join("")+'</div></div>'+field("amt","How much?","75.50","money")+
    '<div class="gf-sub wide" style="margin:0">Money you send is added to your own totals. Money sent to you comes off them. It never changes the whole cost.</div>'+
    (it&&isPay(it)&&it.pay.was?'<div class="gf-f wide"><button class="gf-tool" style="align-self:flex-start" onclick="gfPayBack()">🎁 Turn “'+esc(it.name)+'” back into a present</button></div>':"")+'</div>';
}
function paySave(id,f){
  let n=num(f.amt);if(n==null||!(n>0)){toast("How much was sent?");return false;}n=Math.round(n*100)/100*(f.dir==="in"?-1:1);const said=shSentTxt({paid:n,pay:{who:f.who}})+" "+money(Math.abs(n));
  if(!id){const k=uid(),rec={occ:f.oid,name:"Money sent",status:"given",paid:n,pay:{gid:f.gid,who:f.who},ts:Date.now()};node("items")[k]=rec;write("gifts/items/"+k,rec,"set");log("💸 "+said);return true;}
  const it=(gfData.items||{})[id];if(!isPay(it))return true;const up={};if(num(it.paid)!==n)up.paid=n;if(it.pay.who!==f.who)up.pay=Object.assign({},it.pay,{who:f.who});
  if(Object.keys(up).length){saveUp(id,up);log("💸 "+said);}return true;
}
function payDelete(id){
  const it=(gfData.items||{})[id];if(!isPay(it)||!confirm("Delete this? "+shSentTxt(it)+" "+money(Math.abs(num(it.paid)||0))+"."))return false;
  delete gfData.items[id];write("gifts/items/"+id,null,"remove");log("Deleted: "+shSentTxt(it)+" "+money(Math.abs(num(it.paid)||0)));return true;
}
function shKnows(pid){const C=gfData.costs||{};return pays().some(it=>it.pay.who===pid)||Object.keys(C).some(o=>Object.keys(C[o]||{}).some(g=>((C[o][g]||{}).with||{})[pid]));}   // they stay on the record
// ── a sharing person's presents ──
function shPrice(it){   // on Mom's row of it
  if(!shTheirs(it))return "";const paid=num(it.paid),pl=num(it.plan);
  return '<div class="gf-amt">'+(paid!=null?money(paid):pl!=null?'<span style="color:#64748b">plan '+money(pl)+'</span>':"—")+'</div>';
}
function shGone(it){return !live(it)&&shTheirs(it)?chip(st(it.status)[1],st(it.status)[2]):"";}
function shBackField(f){   // on its pop-up: it went back, or isn't happening (its status row is hidden, it's theirs)
  if(!shTheirs({from:f.from,pids:f.pids,occ:f.occ}))return "";
  return '<div class="gf-f wide"><span>🤝 '+esc(giverName(f.from))+' shares the costs, so its price counts there. Did it go back?</span><div class="gf-picks">'+GF_STATUS.filter(s=>GF_DEAD.indexOf(s[0])>=0).map(s=>'<button class="gf-pick'+(f.status===s[0]?" on":"")+'" onclick="gfShGone(\''+s[0]+'\')">'+esc(s[1])+'</button>').join("")+'</div></div>';
}
function gfShGone(k){const f=gfEdit&&gfEdit.kind==="item"&&gfEdit.form;if(!f||!f.from||GF_DEAD.indexOf(k)<0)return;if(f.status===k)f.status=f.liveSt||(num(f.paid)!=null?"here":"idea");else{if(live(f))f.liveSt=f.status;f.status=k;}gfDraw();}
const SHC_CSS=`.gf-shc{margin:8px 14px 4px;padding:8px 12px 10px;border:1.5px solid #a5f3fc;border-radius:12px;background:#f0fdff}
.gf-shh{display:flex;align-items:center;gap:8px;font-weight:800;font-size:13px}.gf-shh span{flex:1;min-width:0}
.gf-shr{display:flex;align-items:baseline;gap:8px;width:100%;box-sizing:border-box;text-align:left;background:none;border:none;padding:4px 0;font:inherit;font-size:13px;color:inherit}button.gf-shr{cursor:pointer}
.gf-shr span{flex:1;min-width:0;overflow-wrap:anywhere}.gf-shr small{color:#64748b}.gf-shr.top{border-top:1px solid #cffafe;margin-top:3px;padding-top:6px;font-weight:800}
.gf-she{margin-top:5px;padding:6px 10px;border-radius:9px;background:#dcfce7;color:#166534;font-weight:800;font-size:13px}.gf-she.owe{background:#fef3c7;color:#92400e}
.gf-tool.gf-sho{display:block;width:100%;text-align:left;margin-top:8px;border-color:#f59e0b;line-height:1.4;padding:8px 10px}
`;
Object.assign(window,{gfCosts,gfShWho:autoTap(gfShWho),gfPay,gfPayDir:autoTap(gfPayDir),gfPayBack,gfToPay,gfShGone:autoTap(gfShGone)});
const SHC_TEST={sum:shSum,with:shWith,last:shLast,pays,offers:shOffers,theirs:shTheirs,looks:shLooks};
// GIFTSHCOST_END
// GIFTHSAVE_START — 🎄 Christmas savings on the holiday's Budget (Andrew's ask 2026-12-26: a monthly "Set aside $___ for Christmas?"). The record,
// the sums and the question are holidaysave.js (loaded by index.html's hsvReady, Mom only); here only where the card sits and its pop-up,
// which saves the GIFTAUTOALL way. On the newest Christmas only, since there is one savings record (GIFTCLOSE: or on the holiday its goal names). Never on Dad's side.
function hsCard(o){
  try{
    if(!(giveMom()&&typeof hsvReady==="function"&&hsvReady()))return "";
    const w=window.hsvWhose&&window.hsvWhose();   // GIFTCLOSE: a goal started while closing a holiday says which holiday it is for
    if(w&&occ(w))return w===o.id?window.hsvCard():"";
    if(o.kind!=="christmas"||occs().some(x=>x.kind==="christmas"&&String(x.date||"")>String(o.date||"")))return "";
    return window.hsvCard();
  }catch(e){return "";}
}
function gfHs(fresh){if(!window.hsvForm)return;gfEdit={kind:"hsave",id:"hs",form:window.hsvForm(fresh)};gfDraw();}
function gfHsSet(k,v){   // as she types: the monthly amount follows, the box she's in is left alone
  gfSet(k,v);const f=gfEdit&&gfEdit.form,m=document.getElementById("hs-math"),a=document.getElementById("hs-monthly");if(!f)return;
  if(m)m.innerHTML=window.hsvMath(f);if(a)a.placeholder=window.hsvAuto(f);
}
function hsSheet(){
  const f=gfEdit.form,box=(k,l,date)=>'<label class="gf-f"><span>'+l+'</span><input id="hs-'+k+'"'+(date?' type="date"':' inputmode="decimal"')+' value="'+esc(f[k])+'"'+(k==="monthly"?' placeholder="'+esc(window.hsvAuto(f))+'"':'')+' oninput="gfHsSet(\''+k+'\',this.value)"></label>';
  return '<div class="gf-form">'+(f.fresh?'<div class="gf-sub wide" style="margin:0">This starts a new count in place of the last one.</div>':'')+
    box("goal","Goal $")+box("saved","Saved so far $")+box("by","Have it saved by",true)+box("monthly","Each month $ (worked out for you, or type your own)")+
    '<div class="gf-sub wide" id="hs-math" style="margin:0">'+window.hsvMath(f)+'</div>'+
    '<div class="gf-sub wide" style="margin:0">'+(today()<"2027-01-01"?'The first question comes in January 2027 or later. ':'')+'The app only keeps count and never moves money. Empty the goal to stop the questions.</div></div>';
}
function gfHsRepaint(data){   // data = the record just came in: never under a pop-up or a box she's typing in
  if(!gfRoot||data&&(gfEdit||(document.activeElement||{}).id==="hsv-amt"))return;gfDraw();
}
Object.assign(window,{gfHs,gfHsSet,gfHsRepaint});
// GIFTHSAVE_END
// GIFTCLOSE_START — 🏁 Wrap up a holiday and budget the next one (Adrienne's ask 2026-12-27: "a phase to closeout a holiday and use it to
// prepare a budget for the next holiday"). The steps are closeout.js, a lazy file; here only its card under a holiday's header, its loader and
// what it may use. Mom only, never on a device the kids use, never on Dad's side. It has no database call of its own: every write goes through
// write() here (GIFTSAVE watches it) or seasons.js's apply().
let clLoading=false;
function clSecs(o){const S=secsOf(o);if(!S.length)return null;const r={};S.forEach((s,i)=>{r[s.id]={emoji:s.emoji||"🎁",name:s.name||"Gifts",order:i};});return r;}   // the sections of an earlier holiday, for a new one (a section's paper stays behind)
function clMom(){return giveMom()&&!kidsDev();}
function clCard(o){
  if(!clMom())return "";
  if(!window.coCard){if(o.closed||o.from||(isIso(o.date)&&o.date<today()))clLoad();return "";}   // fetched only once there is something for it to show
  try{return window.coCard({oid:o.id});}catch(e){try{console.error("closeout",e);}catch(x){}return "";}
}
function clLoad(){
  if(window.coCard||clLoading)return;clLoading=true;
  const s=document.createElement("script");let gh=false;try{gh=/github\.io$/.test(location.hostname);}catch(e){}
  s.src=gh?("closeout.js?v="+Date.now()):"closeout.js";
  s.onload=()=>{clLoading=false;try{if(tab==="moms-plan"&&mpSubView==="gifts"&&!gfEdit&&!prcPatch())gfDraw();}catch(e){}};
  s.onerror=()=>{setTimeout(()=>{clLoading=false;},60000);};
  document.head.appendChild(s);
}
function clPut(up){   // {"occasions/x/closed":true, …} under gifts/ → the list here, then ONE update
  Object.keys(up).forEach(p=>{const a=p.split("/");let o=gfData;
    for(let i=0;i<a.length-1;i++){if(o[a[i]]==null||typeof o[a[i]]!=="object"){if(up[p]==null)return;o[a[i]]={};}o=o[a[i]];}
    if(up[p]==null)delete o[a[a.length-1]];else o[a[a.length-1]]=JSON.parse(JSON.stringify(up[p]));});
  write("gifts",up,"update");
}
window._gfClose={ok:clMom,ready:()=>{if(!clMom())return false;gfListen();return gfLoaded;},occs,occ,items,live,num,money,esc,plan,secs:clSecs,people,groups,person,names,pidsOf,occTot,groupTot,secsOf,today,toast,log,put:clPut,get:p=>p.split("/").reduce((o,k)=>o==null?null:o[k],gfData),notBought,
  newId:base=>newId("occasions",slug(base)),same:shSame,
  open:oid=>{if(occ(oid)){gfOcc=oid;try{HA_LS.setItem("ha_gf_occ",oid);}catch(e){}gfView="people";gfEdit=null;}},repaint:()=>{try{if(tab==="moms-plan"&&mpSubView==="gifts")gfDraw();}catch(e){}},
  given:ids=>setStatus(ids,"given"),status:(id,k)=>setStatus([id],k),hold:id=>{const it=(gfData.items||{})[id];if(it&&it.occ!==GF_HOLD)saveUp(id,{occ:GF_HOLD,heldFrom:it.occ});},unhold:(id,oid)=>{const it=(gfData.items||{})[id];if(it&&it.occ===GF_HOLD)saveUp(id,{occ:oid,heldFrom:null});},
  paid:(id,v)=>{if((gfData.items||{})[id])saveUp(id,{paid:v});}};
// GIFTCLOSE_END
// GIFTSUBS_START — 🎉 sub-groups (Andrew's asks 2026-12-25: "could we add sub groups. so like dads side then we could do sub groups of different
// parties like christmas eve, rockhill, mimi and pawpaws house" · "this could also be linked up the whole group to the date"):
//   · Any group but 👧 Kids can have sub-groups: 🎉 Sub-groups on the group's card names them and ticks who's in each. A person is in one at
//     a time (or none); their own pop-up has it too. Once picked for one, they're off the others' lists there ("when subgroups pick a person
//     lets take it off the list for the other subgroups"); tapped off, they're back on all of them. They last from one holiday to the next, like the group.
//   · The group's card lists its people under each one, with how many and what's been paid; whoever is in none comes last.
//   · 📅 on a sub-group, or on a whole group, is one give date (a date and/or an event, GIFTWHEN) for everyone in it. Someone's own date beats
//     their sub-group's, which beats their group's. One reminder line for all of them; Home Base never says which group.
//   · A party she'd already made as a ✏️ Section (the only way before, so it showed under every person: "i dont want the sections to show up on
//     each person but split the people into the seperate groups … people could be marked for that location and all those gifts move with them")
//     turns into a sub-group with one tap (gfSubFrom): whoever has presents in it is put there, those presents go to the group's first section,
//     and the section is gone. Someone already in a sub-group stays in theirs. ONE update, naming only what changes. Once a group has
//     sub-groups, its people's rows don't list sections. A person's page has a row to mark their sub-group.
//   · Deleting one only takes people out of it, and its dates go with it; presents aren't touched.
function subsOf(gid){const S=(((gfData.groups||{})[gid])||{}).subs||{};return Object.keys(S).filter(k=>S[k]&&S[k].name).map(k=>Object.assign({id:k,gid},S[k])).sort((a,b)=>(a.order||0)-(b.order||0));}
function subOf(p){return p&&p.sub&&p.group!=="kids"?subsOf(p.group||"other").find(s=>s.id===p.sub)||null:null;}   // one from a group they've left doesn't count
function subPeople(s){return people().filter(p=>(subOf(p)||{}).id===s.id);}
function giveKeys(){return groups().reduce((a,g)=>a.concat(grpHas(g)?["g_"+g.id]:[],subsOf(g.id).map(s=>"s_"+s.id)),[]);}
function grpHas(g){return people().some(p=>(p.group||"other")===g.id);}
function giveWho(key){   // a person, a sub-group (s_) or a group (g_) → {id,name} · gid = the group's card to open, for the last two
  if(!key)return null;const k=String(key).slice(2);
  if(/^g_/.test(key)){const g=groups().find(x=>x.id===k);return g?{id:key,name:g.name,gid:k,group:g}:null;}
  if(/^s_/.test(key)){for(const g of groups()){const s=subsOf(g.id).find(x=>x.id===k);if(s)return {id:key,name:s.name,gid:g.id,sub:s};}return null;}
  const p=person(key);return p&&!p.gone?{id:key,name:p.name,person:p}:null;
}
function giveChain(key){const w=giveWho(key);if(!w)return [key];if(w.group)return [key];if(w.sub)return [key,"g_"+w.gid];const s=subOf(w.person);return [key].concat(s?["s_"+s.id]:[],["g_"+(w.person.group||"other")]);}
function giveSet(oid,key){   // the people who go by this one's date
  const w=giveWho(key);if(!w)return [];if(w.person)return [key];
  return people().filter(p=>(w.sub?(subOf(p)||{}).id===w.sub.id:(p.group||"other")===w.gid)&&[key,""].indexOf(giveSrc(oid,p.id))>=0).map(p=>p.id);
}
function subParts(g,ps){   // the group's people, sub-group by sub-group
  const S=g.id==="kids"?[]:subsOf(g.id);if(!S.length)return [{ps}];
  const none=ps.filter(p=>!subOf(p));return S.map(s=>({s,ps:ps.filter(p=>(subOf(p)||{}).id===s.id)})).concat(none.length?[{none:true,ps:none}]:[]);
}
function giveGrpLine(oid,key){const G=giveOwn(oid,key)&&giveOf(oid,key);if(!G||!(G.date||G.sid)||!giveSet(oid,key).length)return "";return '<div style="padding:0 14px">'+giveLine(oid,key)+'</div>';}
function subHead(o,g,part){
  if(!part.s&&!part.none)return "";if(part.none)return '<div class="gf-sub2"><span>Not in a sub-group</span></div>';
  const s=part.s,ids=part.ps.map(p=>p.id),T=tally(items(o.id),it=>ids.reduce((a,x)=>a+share(it,x),0)),k="s_"+s.id;
  return '<div class="gf-sub2"><span'+prcTag(k)+'>🎉 '+esc(s.name)+' <small>'+(ids.length?ids.length+(ids.length===1?" person":" people")+(T.count?' · '+T.count+' present'+(T.count===1?'':'s'):'')+(T.paid?' · '+money(T.paid):''):'no one yet')+'</small></span>'+(ids.length?prcBtn(g.id,s.id):'')+
    '<button class="gf-tool gf-mini" title="Give date for everyone here" onclick="gfGive(\''+esc(k)+'\')">📅</button><button class="gf-tool gf-mini" title="Add a person here" onclick="gfSubPerson(\''+esc(g.id)+'\',\''+esc(s.id)+'\')">＋</button></div>'+fastRow(o,k)/* GIFTFAST */+giveGrpLine(o.id,k);
}
function grpGiveRow(o,g){   // on the group's card
  return giveGrpLine(o.id,"g_"+g.id)+'<div style="padding:6px 14px 0;display:flex;gap:6px;flex-wrap:wrap"><button class="gf-tool gf-mini" onclick="gfGive(\'g_'+esc(g.id)+'\')">📅 Give date for everyone</button>'+prcBtn(g.id,"")+(g.id==="kids"?"":'<button class="gf-tool gf-mini" onclick="gfSubs(\''+esc(g.id)+'\')">🎉 Sub-groups</button>')+'</div>';
}
function gfSubPerson(gid,sid){gfNewPerson();if(gfEdit&&gfEdit.kind==="person"){gfEdit.form.group=gid;gfEdit.form.sub=sid;gfDraw();}}
function subField(f){   // on a person
  const S=subsOf(f.group||"other");if(!S.length)return "";
  return '<div class="gf-f wide"><span>🎉 Sub-group</span><div class="gf-picks">'+[{id:"",name:"None"}].concat(S).map(s=>'<button class="gf-pick'+((S.some(x=>x.id===f.sub)?f.sub:"")===s.id?" on":"")+'" onclick="gfSetDraw(\'sub\',\''+esc(s.id)+'\')">'+esc(s.name)+'</button>').join("")+'</div></div>';
}
function subKeep(f){return subsOf(f.group||"other").some(s=>s.id===f.sub)?f.sub:null;}
function gfSubs(gid){
  if(gid==="kids"||!groups().some(g=>g.id===gid))return;const who={};grpPeople(gid).forEach(p=>{const s=subOf(p);if(s)who[p.id]=s.id;});
  const subs=subsOf(gid).map(s=>({id:s.id,name:s.name}));if(!subs.length)subs.push({id:uid(),name:""});gfEdit={kind:"gsubs",id:gid,form:{subs,who,del:[]}};gfDraw();
}
function subFree(f,s,pid){return !f.who[pid]||f.who[pid]===s.id;}   // in this one, or in none
function subPicks(f,s,i,P){
  if(!P.length)return "";const L=P.filter(p=>subFree(f,s,p.id));if(!L.length)return '<div class="gf-sub" style="margin:6px 0 0">Everyone is already in another sub-group.</div>';
  return '<div class="gf-picks" style="margin-top:6px">'+L.map(p=>'<button class="gf-pick'+(f.who[p.id]===s.id?" on":"")+'" onclick="gfSubPid('+i+',\''+esc(p.id)+'\')">'+esc(p.name)+'</button>').join("")+'</div>';
}
function subsSheet(){
  const f=gfEdit.form,g=groups().find(x=>x.id===gfEdit.id)||{},P=grpPeople(gfEdit.id);
  return '<div class="gf-form"><div class="gf-sub wide" style="margin:0">'+esc((g.emoji?g.emoji+" ":"")+(g.name||""))+' — the different parties or places you give presents at. Name each one, then tap who\'s there. Someone in one isn\'t listed in the others; tap them off to move them.</div>'+
    (subFromSecs(gfEdit.id).length?'<div class="gf-f wide"><span>Already made one as a section? Tap it to make it a sub-group</span><div class="gf-picks">'+subFromSecs(gfEdit.id).map(s=>'<button class="gf-pick" onclick="gfSubFrom(\''+esc(s.id)+'\')">'+esc((s.emoji?s.emoji+" ":"")+s.name)+' → 🎉</button>').join("")+'</div></div>':"")+
    f.subs.map((s,i)=>'<div class="gf-f wide" style="border:1.5px solid var(--border);border-radius:12px;padding:8px"><div style="display:flex;gap:6px"><input style="flex:1;min-width:0" value="'+esc(s.name)+'" placeholder="e.g. Christmas Eve" oninput="gfSubName('+i+',this.value)"><button class="gf-tool" title="Delete this sub-group" onclick="gfSubDel('+i+')">🗑</button></div>'+
      subPicks(f,s,i,P)+'</div>').join("")+
    '<div class="gf-f wide"><button class="gf-tool" style="align-self:flex-start" onclick="gfSubAdd()">＋ Sub-group</button>'+(P.length?'':'<div class="gf-sub">No one is in this group yet. Add people, then put them in a sub-group.</div>')+'</div></div>';
}
function subRow(p){   // on a person's page: which one they're marked for
  const S=p.group==="kids"?[]:subsOf(p.group||"other");if(!S.length)return "";const at=(subOf(p)||{}).id||"";
  return '<div class="gf-picks" style="margin-top:8px">'+S.map(s=>'<button class="gf-pick'+(at===s.id?" on":"")+'" onclick="gfSubSet(\''+esc(p.id)+'\',\''+esc(s.id)+'\')">🎉 '+esc(s.name)+'</button>').join("")+'</div>';
}
function gfSubSet(pid,sid){   // tapped again = in none
  const p=person(pid),s=p&&subsOf(p.group||"other").find(x=>x.id===sid);if(!s)return;const to=(subOf(p)||{}).id===sid?null:sid,r=node("people")[pid]=Object.assign({},node("people")[pid]||{});
  if(to)r.sub=to;else delete r.sub;write("gifts/people/"+pid,{sub:to},"update");log("🎉 "+p.name+(to?" → "+s.name:" is in no sub-group"));gfDraw();
}
function subFromSecs(gid){return grpSecs(gid).filter(s=>!s.virtual&&s.id!==GRP_GIFTS.id);}
function gfSubFrom(sid){
  const E=gfEdit,gid=subF()&&E.id,sec=gid&&subFromSecs(gid).find(s=>s.id===sid);if(!sec)return;sheetAuto();
  const L=allItems().filter(it=>it.sec===sid&&pidsOf(it).length&&grpOfPids(pidsOf(it))===gid),P=grpPeople(gid).filter(p=>L.some(it=>pidsOf(it).indexOf(p.id)>=0)),go=P.filter(p=>!subOf(p)),stay=P.filter(p=>subOf(p));
  if(!confirm("Make \""+sec.name+"\" a sub-group? "+(go.length?names(go.map(p=>p.id))+(go.length===1?" goes":" go")+" in it, with all their presents.":"Nobody goes in it yet.")+(stay.length?" "+stay.map(p=>p.name+" stays in "+subOf(p).name).join(", ")+".":"")+" It stops being a section."))return;
  const same=subsOf(gid).find(x=>x.name.trim().toLowerCase()===sec.name.trim().toLowerCase()),id=same?same.id:uid(),g=node("groups")[gid]=Object.assign({},node("groups")[gid]||{}),up={};
  if(!same){const rec={name:sec.name,order:subsOf(gid).reduce((m,x)=>Math.max(m,+x.order||0),-1)+1};g.subs=Object.assign({},g.subs||{},{[id]:rec});up["groups/"+gid+"/subs/"+id]=rec;}
  g.secs=Object.assign({},g.secs);delete g.secs[sid];if(!Object.keys(g.secs).length)delete g.secs;up["groups/"+gid+"/secs/"+sid]=null;
  const to=grpSecs(gid)[0].id;L.forEach(it=>{gfData.items[it.id].sec=to;up["items/"+it.id+"/sec"]=to;});
  go.forEach(p=>{node("people")[p.id]=Object.assign({},node("people")[p.id],{sub:id});up["people/"+p.id+"/sub"]=id;});
  write("gifts",up,"update");if(E.log)log(E.log);log("🎉 "+sec.name+" is now a sub-group of "+((groups().find(x=>x.id===gid)||{}).name||gid)+(go.length?": "+names(go.map(p=>p.id)):""));gfSubs(gid);
}
function subF(){return gfEdit&&gfEdit.kind==="gsubs"?gfEdit.form:null;}
function gfSubName(i,v){const f=subF();if(f&&f.subs[i])f.subs[i].name=v;}
function gfSubAdd(){const f=subF();if(f){f.subs.push({id:uid(),name:""});gfDraw();}}
function gfSubPid(i,pid){const f=subF(),s=f&&f.subs[i];if(!s||!subFree(f,s,pid))return;if(!String(s.name||"").trim()){toast("Name it first");return;}if(f.who[pid]===s.id)delete f.who[pid];else f.who[pid]=s.id;gfDraw();}
function gfSubDel(i){
  const f=subF(),s=f&&f.subs[i];if(!s)return;const n=Object.keys(f.who).filter(x=>f.who[x]===s.id).length;
  if(subsOf(gfEdit.id).some(x=>x.id===s.id)&&!confirm("Delete the sub-group \""+(s.name||"this")+"\"?"+(n?" "+n+(n===1?" person stays":" people stay")+" in the group, and their presents stay as they are.":"")))return;
  Object.keys(f.who).forEach(x=>{if(f.who[x]===s.id)delete f.who[x];});f.del.push(s.id);f.subs.splice(i,1);gfDraw();
}
function subsSave(gid,f){   // one targeted write per sub-group, person or date that changed since it was opened (or last saved)
  const g=node("groups")[gid]=Object.assign({},node("groups")[gid]||{}),S=g.subs=Object.assign({},g.subs||{}),was=(gfEdit&&gfEdit.open)||{subs:[],who:{}},said=[];
  let next=Object.keys(S).reduce((m,k)=>Math.max(m,+(S[k].order)||0),-1)+1;
  f.subs.forEach(s=>{const name=String(s.name||"").trim().slice(0,40),old=S[s.id];if(!name||(old&&old.name===name))return;
    const up=old?{name}:{name,order:next++};S[s.id]=Object.assign({},old||{},up);write("gifts/groups/"+gid+"/subs/"+s.id,up,"update");said.push(name);});
  Object.keys(Object.assign({},was.who,f.who)).forEach(pid=>{const to=f.who[pid]||null;if(to===((was.who||{})[pid]||null)||(to&&!S[to]))return;
    const r=node("people")[pid]=Object.assign({},(gfData.people||{})[pid]||{});if(to)r.sub=to;else delete r.sub;write("gifts/people/"+pid,{sub:to},"update");said.push(((person(pid)||{}).name||pid)+(to?" in "+S[to].name:" in none"));});
  f.del.splice(0).forEach(id=>{if(!S[id])return;said.push("deleted "+S[id].name);delete S[id];write("gifts/groups/"+gid+"/subs/"+id,null,"remove");
    Object.keys(gfData.give||{}).forEach(oid=>{if(giveOwn(oid,"s_"+id))giveWrite(oid,"s_"+id,null);});});
  if(!Object.keys(S).length)delete g.subs;
  if(said.length)log("🎉 Sub-groups for "+((groups().find(x=>x.id===gid)||{}).name||gid)+": "+said.join(", "));return true;
}
const SUB_CSS=`.gf-sub2{display:flex;align-items:center;gap:6px;margin:10px 0 2px;padding:6px 8px 6px 14px;background:#f1f5f9;border-radius:10px;font-size:13px;font-weight:800;color:#0f172a}
.gf-sub2 span{flex:1;min-width:0}.gf-sub2 small{font-size:11.5px;font-weight:600;color:#64748b}
`;
Object.assign(window,{gfSubs,gfSubSet,gfSubFrom,gfSubPerson,gfSubName,gfSubAdd:autoTap(gfSubAdd),gfSubPid:autoTap(gfSubPid),gfSubDel:autoTap(gfSubDel)});
// GIFTSUBS_END

function eveDone(oid,key){return !!(((gfData.eve||{})[oid]||{}).done||{})[key];}
function eveLines(oid){const L=(((gfData.eve||{})[oid]||{}).lines)||{};return Object.keys(L).map(id=>Object.assign({id},L[id])).sort((a,b)=>(a.order||0)-(b.order||0));}
function eveView(o){
  const all=items(o.id).filter(live),out=all.filter(it=>atHome(it)&&["here","wrapped","out","given"].indexOf(it.status)>=0),under=out.filter(it=>it.status==="out"||it.status==="given");   // JOURNEY: home presents only; tick = 🎄 under the tree
  let h=intro("Christmas Eve: walk the house spot by spot and tick each present as it goes under the tree. Presents going somewhere else are on 🚗 Going. Then the jobs, "+(kids().length?"the counts per kid, ":"")+"and your own list.");   // 🧹 HHDEADENDS D11
  // the gather list
  const opened=under.filter(it=>it.status==="out");
  h+='<div class="gf-card"><div class="gf-ghd"><span>🎄 Gather — '+under.length+' of '+out.length+' under the tree</span>'+(opened.length?'<button class="gf-tool" onclick="gfOpened(\''+opened.map(it=>it.id).join(",")+'\')">✅ All opened</button>':'')+'</div><div class="gf-bd">';
  if(!out.length)h+='<div class="gf-empty">No presents in the house yet.</div>';
  groupBy(out,it=>it.where,"📍 Not written down").forEach(g=>{
    h+='<div class="gf-spot">'+(g.key?"📍 ":"")+esc(g.label)+'</div>'+g.items.map(it=>{const on=it.status==="out"||it.status==="given",P=waiting(it).map(x=>(person(x)||{}).name||"?").join(" + ")||"no one",sec=((o.secs||{})[it.sec]||{});
      return '<button class="gf-tick'+(on?" on":"")+'" onclick="gfGather(\''+esc(it.id)+'\')"><span class="gf-box">'+(on?'✓':'')+'</span><span><b>'+esc(it.name)+'</b> — '+esc(P)+(sec.name?' · '+esc((sec.emoji||"")+" "+sec.name):'')+(it.paper?' · 🎀 '+paperPic(it.paper,it.occ)+esc(it.paper):'')+(it.status==="here"?' · <i style="color:#b45309">not wrapped</i>':'')+'</span></button>';}).join("");
  });
  h+='</div></div>';
  // jobs from the presents
  const jobs=[];all.forEach(it=>{const n=it.needs||{};if(n.batt)jobs.push([it,"batt","🔋 Batteries in"+(n.batt!==true?" ("+n.batt+")":"")]);if(n.build)jobs.push([it,"build","🔧 Put together"]);if(n.charge)jobs.push([it,"charge","🔌 Charge it"]);});
  h+='<div class="gf-card"><div class="gf-ghd"><span>🔋 Jobs</span><span class="gf-gsum">'+jobs.filter(j=>eveDone(o.id,j[0].id+"_"+j[1])).length+' of '+jobs.length+'</span></div><div class="gf-bd">';
  const batts=all.map(it=>(it.needs||{}).batt).filter(b=>b&&b!==true);
  if(batts.length)h+='<div class="gf-sub" style="margin:0 0 6px">Batteries to have on hand: '+esc(batts.join(" · "))+'</div>';
  h+=jobs.length?jobs.map(j=>{const k=j[0].id+"_"+j[1],on=eveDone(o.id,k);return '<button class="gf-tick'+(on?" on":"")+'" onclick="gfEveTick(\''+esc(k)+'\')"><span class="gf-box">'+(on?'✓':'')+'</span><span>'+esc(j[2])+' — <b>'+esc(j[0].name)+'</b></span></button>';}).join(""):'<div class="gf-empty">Tick 🔋 batteries, 🔧 assembly or 🔌 charge on a present and it shows up here.</div>';
  h+='</div></div>';
  // counts per kid, per section
  const S=secsOf(o);
  if(kids().length)/* 🧹 HHDEADENDS D11: a count per kid */h+='<div class="gf-card" style="overflow-x:auto"><div class="gf-ghd"><span>🧮 Count check</span></div><table class="gf-even"><tr><th></th>'+kids().map(p=>'<th>'+esc(p.name)+'</th>').join("")+'</tr>'+
    S.map(s=>'<tr><th>'+esc((s.emoji||"")+" "+s.name)+'</th>'+kids().map(p=>{const L=all.filter(it=>it.sec===s.id&&pidsOf(it).indexOf(p.id)>=0);const u=L.map(it=>forPid(it,p.id)).filter(it=>it.status==="out"||it.status==="given").length;return '<td><b>'+u+'</b> / '+L.length+'</td>';}).join("")+'</tr>').join("")+
    '</table><div class="gf-sub" style="margin:4px 14px 10px">Out / planned for each kid.</div></div>';
  // her own lines
  const L=eveLines(o.id);
  h+='<div class="gf-card"><div class="gf-ghd"><span>📝 My Christmas Eve list</span></div><div class="gf-bd">'+L.map(l=>'<div style="display:flex;align-items:center;gap:6px"><button class="gf-tick'+(l.done?" on":"")+'" style="flex:1" onclick="gfLineTick(\''+esc(l.id)+'\')"><span class="gf-box">'+(l.done?'✓':'')+'</span><span>'+esc(l.text)+'</span></button><button class="gf-tool gf-mini" onclick="gfLineDel(\''+esc(l.id)+'\')">✕</button></div>').join("")+
    '<div style="display:flex;gap:6px;margin-top:6px"><input id="gf-line" class="gf-in" placeholder="e.g. cookies + milk out" onkeydown="if(event.key===\'Enter\')gfLineAdd()"><button class="gf-tool" onclick="gfLineAdd()">＋</button></div>';
  const prev=occs().filter(x=>x.id!==o.id&&x.kind===o.kind&&eveLines(x.id).length&&String(x.date||"")<String(o.date||"")).pop();
  if(!L.length&&prev)h+='<button class="gf-tool" style="margin-top:8px" onclick="gfLinesCopy(\''+esc(prev.id)+'\')">Copy last time\'s list ('+esc(prev.name)+')</button>';
  h+='</div></div>';
  return h;
}
function selBar(){
  if(!gfSelOn)return "";const n=Object.keys(gfSel).length;
  return '<div class="gf-selbar"><b>'+n+' picked</b>'+(n?'<button class="gf-pick" onclick="gfSpotPick(\''+Object.keys(gfSel).join(",")+'\')">📍 Put in…</button>':'')+(n?GF_STATUS.map(s=>'<button class="gf-pick" onclick="gfBulk(\''+s[0]+'\')">'+esc(s[1])+'</button>').join(""):'<span style="color:#cbd5e1">— tap presents to pick them</span>')+'</div>';
}

// ── sheets: present · move · person · budget · group · occasion ──────────────
function field(k,label,ph,type){const f=gfEdit.form;return '<label class="gf-f"><span>'+label+'</span><input'+(type?' type="'+type+'"':'')+(type==="money"?' inputmode="decimal"':'')+' value="'+esc(f[k])+'" placeholder="'+esc(ph||"")+'" oninput="gfSet(\''+k+'\',this.value)"></label>';}
function picks(k,vals){return vals.length?'<div class="gf-picks">'+vals.map(v=>'<button class="gf-pick" onclick="gfSetDraw(\''+k+'\','+esc(JSON.stringify(v))+')">'+esc(v)+'</button>').join("")+'</div>':"";}
function distinct(k){const seen={},out=[];items().sort((a,b)=>(b.ts||0)-(a.ts||0)).forEach(it=>{const v=String(it[k]||"").trim();if(v&&!seen[v.toLowerCase()]){seen[v.toLowerCase()]=1;out.push(v);}});return out.slice(0,12);}
function forPicker(){
  const f=gfEdit.form;let h='<div class="gf-f wide"><span>For (tap everyone it\'s for — two or more can share it or split it)</span><div class="gf-picks">';
  groups().sort((a,b)=>(b.id===f.grp)-(a.id===f.grp))/* GIFTFAST: the group she's adding for comes first */.forEach(g=>{people().filter(p=>(p.group||"other")===g.id).forEach(p=>{const on=f.pids.indexOf(p.id)>=0;
    h+='<button class="gf-pick'+(on?" on":"")+'" style="'+(on?"background:"+esc(p.color||"#0f172a")+";border-color:"+esc(p.color||"#0f172a"):"")+'" onclick="gfTogglePid(\''+esc(p.id)+'\')">'+esc(p.name)+'</button>';});});
  if(gfEdit.kind==="item")h+=addpBtn();   // GIFTADDP: ➕ Add a person at the end of the present's For row (not ↪ Move)
  return h+'</div></div>';
}
function secPicker(oid){
  const f=gfEdit.form;const S=!f.pids.length&&f.grp&&f.grp!=="kids"?grpSecs(f.grp):secsFor(occ(oid),f.pids);   // GIFTS_GROUPS: the first person's group's sections
  return '<div class="gf-f wide"><span>Section</span><div class="gf-picks">'+S.map(s=>'<button class="gf-pick'+(f.sec===s.id?" on":"")+'" onclick="gfSetDraw(\'sec\',\''+esc(s.id)+'\')">'+esc((s.emoji||"")+" "+s.name)+'</button>').join("")+'</div></div>';
}
function itemSheet(){
  const f=gfEdit.form;let h='<div class="gf-form">';
  h+='<label class="gf-f wide"><span>What</span><input value="'+esc(f.name)+'" placeholder="e.g. LEGO treehouse" oninput="gfSet(\'name\',this.value)"></label>';
  h+=orderPart(f);   // GIFTORDER: 🧾 where it was bought, its order and its receipt
  h+=forPicker()+ownField(f)+exField(f)+splitField(f)+secPicker(f.occ)+kindField(f);   // SPLIT · WNWR
  h+=shPayField(f)+fromField(f)+shBackField(f);   // GIFTSHCOST · FROMOTHERS: 🎁 Who's buying it? — Us, or someone else (then the two ticks stand in for the status)
  if(!f.from)h+='<div class="gf-f wide"><span>Status</span><div class="gf-picks">'+GF_STATUS.filter(s=>s[0]!=="given"||!eachIn(f)).map(s=>'<button data-gfst="'+s[0]+'" class="gf-pick'+(f.status===s[0]?" on":"")+'" onclick="gfSetDraw(\'status\',\''+s[0]+'\')">'+esc(s[1])+'</button>').join("")+'</div></div>'+(eachIn(f)?gaveField(f):"");   // GIFTEACH
  h+=field("plan","Planned $","","money")+field("paid","Paid $","","money")+field("store","Store","e.g. Target")+field("link","Link","https://…")+field("due","📦 Coming by","","date");
  h+='<div class="gf-f wide"><span>Christmas Eve jobs</span><div class="gf-picks">'+[["batt","🔋 Batteries"],["build","🔧 Assembly"],["charge","🔌 Charge it"]].map(x=>'<button class="gf-pick'+(f.needs[x[0]]?" on":"")+'" onclick="gfNeed(\''+x[0]+'\')">'+x[1]+'</button>').join("")+'</div></div>';
  if(f.needs.batt)h+=field("batt","Which batteries","e.g. AA ×4");
  h+='<div class="gf-f wide">'+field("where","📍 Where it's hidden","e.g. master closet, top shelf")+picks("where",distinct("where"))+'</div>';
  h+='<div class="gf-f wide">'+field("paper","🎀 Wrapping paper","e.g. gold stars")+paperPicks(f)+'</div>';
  h+=giveAtField(f);   // JOURNEY
  h+='<label class="gf-f wide"><span>Notes</span><textarea rows="2" oninput="gfSet(\'note\',this.value)">'+esc(f.note)+'</textarea></label>';
  return h+'</div>';
}
function moveSheet(){
  const f=gfEdit.form,held=f.occ===GF_HOLD,fromO=!ours((gfData.items||{})[gfEdit.id]);   // FROMOTHERS: someone else's present can't go to the Stash
  return '<div class="gf-form"><div class="gf-sub wide">Who it\'s for and which holiday — everything else (what you paid, where it is, its status, its receipt) goes with it.</div>'+
    '<label class="gf-f wide"><span>📤 Send to</span><select onchange="gfSetDraw(\'occ\',this.value)">'+occs().filter(o=>!o.closed||o.id===f.occ).map(o=>'<option value="'+esc(o.id)+'"'+(o.id===f.occ?" selected":"")+'>'+esc(o.name)+'</option>').join("")+
    (fromO&&!held?'':'<option value="'+GF_HOLD+'"'+(held?" selected":"")+'>🗄 Hold for a future holiday (Stash)</option>')+'</select></label>'+
    (held?'<div class="gf-sub wide" style="margin:0">It leaves this holiday\'s totals and lists and waits in 🗄 Stash — still on 📍 Where. Bring it into any holiday later.</div>':forPicker()+secPicker(f.occ))+'</div>';
}
function personSheet(){
  const f=gfEdit.form,kid=/^k_/.test(f.id||"");
  let h='<div class="gf-form">'+(kid?'<div class="gf-f wide"><span>Name</span><b style="font-size:14px;color:#0f172a">'+esc(f.name)+'</b></div>':field("name","Name","e.g. Grandma Jo"));
  if(!kid)h+='<label class="gf-f"><span>Group</span><select onchange="gfSetDraw(\'group\',this.value)">'+groups().filter(g=>g.id!=="kids").map(g=>'<option value="'+esc(g.id)+'"'+(g.id===f.group?" selected":"")+'>'+esc(g.emoji+" "+g.name)+'</option>').join("")+'</select></label>'+subField(f);   // GIFTSUBS
  h+=field("paper","🎀 Their paper (fills in on new presents)","e.g. pink snowflakes")+field("birthday","Birthday","","date");
  h+=pdSheet();   // PEOPLEDATES: the birthday's ticks + other dates
  h+=prShipField();   // PEOPLEREMIND: how it gets there (a card's and a present's mail-by day)
  h+='<div class="gf-f wide">'+field("sizes","👕 Sizes","e.g. shirt 8 · pants 8 slim · shoe 1Y")+'</div>';   // GIFTS_OCC
  h+='<label class="gf-f wide"><span>Likes, notes</span><textarea rows="2" oninput="gfSet(\'note\',this.value)">'+esc(f.note)+'</textarea></label>';
  return h+'</div>';
}
function budgetSheet(){
  const f=gfEdit.form,o=occ(f.occ);let h='<div class="gf-form">'+field("budget","Budget for "+esc((o||{}).name||"this occasion"),"","money");
  const ge=f.secs?secEachOf(f.occ,f.key):{},gk=((person(f.key)||{}).group||"other")==="kids";   // GIFTTUNE 4: the group's "each person" amount shows as the placeholder
  if(f.secs)secsFor(o,[f.key]).forEach(s=>{const e=num(ge[s.id]);h+='<label class="gf-f"><span>'+esc((s.emoji||"")+" "+s.name)+' (optional)</span><input inputmode="decimal" value="'+esc(f.secs[s.id]||"")+'"'+(e!=null?' placeholder="'+esc(money(e)+" — the same for "+(gk?"each kid":"each person"))+'"':'')+' oninput="gfSecBudget(\''+esc(s.id)+'\',this.value)"></label>';});   // GIFTS_GROUPS: a person in a group gets that group's sections
  if(f.each){const gk2=f.gid==="kids",S=gk2?secsOf(o):grpSecs(f.gid);   // GIFTTUNE 4: one amount per section for everyone in the group
    if(S.length)h+='<div class="gf-sub wide" style="margin:0">The same amount for everyone in this group. Anyone with their own section budget keeps theirs.</div>';
    S.forEach(s=>{h+='<label class="gf-f"><span>'+(gk2?"Each kid's ":"Each person's ")+esc((s.emoji||"")+" "+s.name)+' budget</span><input inputmode="decimal" value="'+esc(f.each[s.id]||"")+'" oninput="gfEachBudget(\''+esc(s.id)+'\',this.value)"></label>';});
    h+='<div class="gf-f wide"><span>Does someone split the cost of this group with you?</span><button class="gf-tool" style="align-self:flex-start" onclick="gfCosts(\''+esc(f.gid)+'\',\''+esc(f.occ)+'\')">🤝 Shared costs</button></div>';}   // GIFTSHCOST
  return h+'</div>';
}
function evenSheet(){return '<div class="gf-form"><div class="gf-sub wide">Flag a kid as behind when they are more than…</div>'+field("pct","% behind in dollars","15","money")+field("n","gifts behind","2","money")+'</div>';}
function groupSheet(){return '<div class="gf-form">'+field("emoji","Emoji","🏡")+field("name","Group name","e.g. Neighbors")+grpMoveField()+'</div>';}   // GIFTS_GROUPEDIT: + where its people go if it's deleted
function occSheet(){   // OCCFIX (2026-11-20): editing an occasion shows its Sections + Done again — the checks read f.id, which the form never has, so they hid since slice 1
  const f=gfEdit.form;let h='<div class="gf-form">';
  if(!gfEdit.id)h+='<div class="gf-f wide"><span>Kind</span><div class="gf-picks">'+Object.keys(GF_KINDS).map(k=>'<button class="gf-pick'+(f.kind===k?" on":"")+'" onclick="gfSetDraw(\'kind\',\''+k+'\')">'+esc(GF_KINDS[k].label)+'</button>').join("")+'</div></div>';
  h+=occForPicker(f);   // GIFTS_OCC: whose birthday
  h+=field("name","Name","e.g. a birthday 2027")+field("date","Date","","date")+field("budget","Whole budget (optional)","","money");
  h+=remOrderField(f);   // GIFTS_REMIND: 🚚 her order-by date
  if(gfEdit.id){h+='<div class="gf-f wide"><span>Sections</span>'+f.secs.map((s,i)=>'<div style="display:flex;gap:6px;margin-top:4px"><input style="width:56px" value="'+esc(s.emoji)+'" oninput="gfSecEdit('+i+',\'emoji\',this.value)"><input style="flex:1;min-width:0" value="'+esc(s.name)+'" oninput="gfSecEdit('+i+',\'name\',this.value)">'+secDelBtn(f,i)+'</div>').join("")+
    '<button class="gf-tool" style="margin-top:6px;align-self:flex-start" onclick="gfSecAdd()">＋ Section</button></div>';
    h+='<label class="gf-f wide" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" style="width:auto"'+(f.closed?" checked":"")+' onchange="gfSet(\'closed\',this.checked)"> Done — move it to 📜 Past</label>';}
  return h+'</div>';
}
const SHEETS={hsave:["🎄 Christmas savings",hsSheet]/* GIFTHSAVE */,costs:["🤝 Shared costs",costsSheet],pay:["💸 Money sent",paySheet]/* GIFTSHCOST */,give:["📅 Give date",giveSheet],rfix:["Fix prices",rfixSheet],spot:["📍 Put in…",spotSheet],gsecs:["Sections",grpSecsSheet],gsubs:["Sub-groups",subsSheet],even:["⚖️ When is a kid behind?",evenSheet],item:["Present",itemSheet],move:["↪ Move to…",moveSheet],person:["Person",personSheet],budget:["💲 Budget",budgetSheet],group:["Group",groupSheet],occ:["Occasion",occSheet],rcpt:["Receipt",rcptSheet],paper:["Wrapping paper",paperSheet]};
function sheet(){if(addpLive())return addpSheets();   // GIFTADDP: the pop-up underneath + ➕ Add a person on top
  return gfEdit?'<div id="gf-sheet" onclick="if(event.target.id===\'gf-sheet\')gfCancel()"><div class="gf-sh" onchange="gfAutoIn()">'+sheetInner()+'</div></div>':"";}   // GIFTAUTO: a changed box saves (a present already on the list only)
function sheetInner(){   // what's inside the pop-up (SHEETINPLACE redraws only this when the same pop-up stays open)
  if(gfEdit.kind==="more")return moreSheet();   // BUYMORE: its own buttons
  if(gfEdit.kind==="groups")return groupsSheet();   // GIFTS_GROUPEDIT: ✏️ Groups & people — its own buttons
  const S=SHEETS[gfEdit.kind];const id=gfEdit.id;
  const title=gfEdit.kind==="hsave"||gfEdit.kind==="costs"||gfEdit.kind==="pay"||gfEdit.kind==="give"||gfEdit.kind==="move"||gfEdit.kind==="budget"||gfEdit.kind==="even"||gfEdit.kind==="spot"||gfEdit.kind==="remtimes"?S[0]:(id?"✏️ "+S[0]:"➕ New "+S[0].toLowerCase());   // PEOPLEREMIND: + remtimes
  const del=id&&(gfEdit.kind==="item"||gfEdit.kind==="pay"||gfEdit.kind==="paper"||(gfEdit.kind==="person"&&!/^k_/.test(id))||(gfEdit.kind==="group"&&grpDeletable(id)));   // GIFTS_GROUPEDIT: never 👧 Kids or 🎁 Everyone else
  return '<button class="gf-x" onclick="gfCancel()">✕</button><div style="font-weight:800;font-size:15px;margin-bottom:8px">'+esc(title)+'</div>'+S[1]()+
    '<div'+(gfEdit.kind==="item"&&!id?' class="gf-stick"':'')/* GIFTFAST: always in reach on a new present */+' style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap;align-items:center">'+sheetBtns()+   // GIFTAUTO · GIFTAUTOALL
    (gfEdit.kind==="item"&&id?'<button class="gf-tool" onclick="gfMove(\''+esc(id)+'\')">↪ Move to…</button><button class="gf-tool" onclick="gfSendTo(\''+esc(id)+'\')">📤 Send to…</button>':'')+
    (del?'<button class="gf-tool" style="margin-left:auto;color:#b5394a;border-color:#fecaca" onclick="gfDelete()">Delete</button>':'')+'</div>';
}

// ── actions ──────────────────────────────────────────────────────────────────
function gfStartOcc(kind,name,date,extra){   // extra (GIFTS_OCC) = {for?, budget?} — rides in the same ONE set
  kind=GF_KINDS[kind]?kind:"other";const t=today();
  if(kind==="christmas"&&!name){const y=+t.slice(0,4)+((t.slice(5)>"12-25")?1:0);name="Christmas "+y;date=y+"-12-25";}
  let secs={};GF_KINDS[kind].secs.forEach((s,i)=>{secs[s[0]]={emoji:s[1],name:s[2],order:i};});
  secs=clSecs(occs().filter(x=>shSame(x,Object.assign({kind,name},extra||{}))).pop())||secs;   // GIFTCLOSE: the names she gave the sections last time
  const id=newId("occasions",slug(name));const rec=Object.assign({name,kind,date:date||"",secs,ts:Date.now()},extra||{});
  {const p=occs().filter(x=>shSame(x,rec)&&String(x.date||"")<String(rec.date||"")).pop();if(p&&p.closed&&p.wrap&&!occs().some(x=>x.from===p.id))rec.from=p.id;}   // GIFTCLOSE: last time's notes and ideas show on it
  node("occasions")[id]=rec;write("gifts/occasions/"+id,rec,"set");log("Started "+name);
  gfOcc=id;try{HA_LS.setItem("ha_gf_occ",id);}catch(e){}gfView="people";gfDraw();
}
function gfPickOcc(id){gfOcc=id;try{HA_LS.setItem("ha_gf_occ",id);}catch(e){}gfView="people";gfDraw();}
function gfOpenPerson(pid){gfPid=pid;gfCat=gfCatUndo=null;gfView="person";gfShF="all";gfShN=0;gfDraw();try{window.scrollTo(0,0);}catch(e){}}
function gfBack(){gfView="people";gfDraw();}
function defaultPaper(pids,sec,oid){const s=((occ(oid)||{}).secs||{})[sec];if(s&&s.paper)return s.paper;
  {const m=paperFor(pids,oid);if(m)return m.name;if(pids.length>1&&papers(oid).some(x=>x.pids.length))return "";}   // GIFTPAPER: the paper for exactly these people; once papers say who they're for, a shared present never borrows one kid's
  const p=person(pids[0]);return (p&&p.paper)||"";}
function gfNewItem(pid,sid){
  const oid=curOcc();if(!oid)return;const pids=pid?[pid]:[];const S=secsFor(occ(oid),pids);const sec=sid||(S[0]&&S[0].id)||"";
  gfEdit={kind:"item",id:null,form:{occ:oid,name:"",pids,sec,status:"idea",plan:"",paid:"",store:"",link:"",due:"",where:"",paper:defaultPaper(pids,sec,oid),note:"",giveAt:"",needs:{},batt:"",split:null,each:false,gave:{},kind:"",from:"",fromNew:"",told:"",yes:"",got:"",was:{from:"",told:"",yes:"",got:""}}};gfDraw();   // FROMOTHERS: starts as Us
}
function gfEditItem(id){const it=(gfData.items||{})[id];if(!it)return;gfOwnAdv=false;const f={occ:it.occ,pids:pidsOf(it).slice(),sec:it.sec||"",status:it.status||"idea"};
  ["name","plan","paid","store","link","due","where","paper","note","giveAt"].forEach(k=>{f[k]=it[k]==null?"":String(it[k]);});
  const n=it.needs||{};f.needs={batt:!!n.batt,build:!!n.build,charge:!!n.charge};f.batt=n.batt&&n.batt!==true?String(n.batt):"";
  f.each=!!it.each;f.gave={};f.pids.forEach(x=>{if(hasPart(it,x))f.gave[x]=true;});   // GIFTEACH
  f.kind=it.kind||"";f.split=null;if(it.split&&typeof it.split==="object"){f.split={};f.pids.forEach(x=>{f.split[x]=it.split[x]==null?"":String(it.split[x]);});}   // SPLIT · WNWR
  f.from=it.from||"";f.fromNew="";f.told=f.from&&it.told?String(it.told):"";f.yes=f.from&&it.yes?String(it.yes):"";f.got=f.from&&it.got?String(it.got):"";f.was={from:f.from,told:f.told,yes:f.yes,got:f.got};   // FROMOTHERS · GIFTTUNE 👍
  f.paidSeen=f.paid;f.orderUrl=orderUrlOwn(it);gfOrdBig=null;if(orderShows(it)&&it.rcpt)rcptPhotoLoad(it.rcpt);   // GIFTORDER
  gfEdit={kind:"item",id,form:f};itemStart();gfDraw();}
function gfNeed(k){if(!gfEdit||!gfEdit.form.needs)return;gfEdit.form.needs[k]=!gfEdit.form.needs[k];gfDraw();}
function gfMove(id){itemLeave();const it=(gfData.items||{})[id];if(!it)return;gfEdit={kind:"move",id,form:{occ:it.occ,pids:pidsOf(it).slice(),sec:it.sec||"",was:{pids:pidsOf(it).slice(),occ:it.occ,sec:it.sec||""}}};gfDraw();}
function gfSet(k,v){if(!gfEdit)return;gfEdit.form[k]=v;if(k==="name")gfEdit.form.autoName=false;if(k==="date")gfEdit.form.autoDate=false;}
function gfSetDraw(k,v){if(!gfEdit)return;const f=gfEdit.form;
  if(k==="status"&&gfEdit.kind==="item"&&eachIn(f)&&f.status==="given")f.gave={};   // GIFTEACH: all given → another status = nobody has theirs yet
  if(k==="status")f.paidAuto=false;   // GIFTPAIDST: her own pick stands
  if(k==="sec"&&gfEdit.kind==="item"&&!gfEdit.id&&(!f.paper||f.paper===defaultPaper(f.pids,f.sec,f.occ))){f.sec=v;f.paper=defaultPaper(f.pids,v,f.occ);}
  f[k]=v;if(k==="occ"){const S=secsFor(occ(v),f.pids);if(!S.some(s=>s.id===f.sec))f.sec=(S[0]&&S[0].id)||"";}
  if(k==="kind"&&!f.id&&(!f.name||f.autoName)){f.name=GF_KINDS[v].label.replace(/^\S+\s/,"")+" "+today().slice(0,4);f.autoName=true;}
  if(k==="kind")occAuto(f);   // GIFTS_OCC
  gfDraw();}
function gfTogglePid(pid){if(!gfEdit)return;if(ownTheirs(pid))return;/* GIFTOWN */const f=gfEdit.form;const auto=gfEdit.kind==="item"&&!gfEdit.id&&(!f.paper||f.paper===defaultPaper(f.pids,f.sec,f.occ));
  const i=f.pids.indexOf(pid);if(i>=0)f.pids.splice(i,1);else f.pids.push(pid);grpSecFix(f);if(auto)f.paper=defaultPaper(f.pids,f.sec,f.occ);if(gfEdit.kind==="item")eachSync(f);gfDraw();}
function gfSecBudget(sid,v){if(gfEdit&&gfEdit.form.secs)gfEdit.form.secs[sid]=v;}
function gfEachBudget(sid,v){if(gfEdit&&gfEdit.form.each)gfEdit.form.each[sid]=v;}   // GIFTTUNE 4
function gfSecEdit(i,k,v){if(gfEdit&&gfEdit.form.secs[i])gfEdit.form.secs[i][k]=v;}
function gfSecAdd(){if(!gfEdit)return;gfEdit.form.secs.push({id:null,emoji:"🎁",name:""});gfDraw();}
// GIFTSECDEL_START — 🗑 delete a section (Andrew's ask 2026-12-25: "i need the ability to delete sections"), in ✏️ Sections of a group and in a
// holiday's own ✏️ (the kids' sections):
//   · The presents in it are never deleted: they move to the first section that's left, and she's asked first, with how many and where. A
//     group's moves its presents in every holiday (its sections last); a holiday's, only that holiday's.
//   · A budget set for just that section goes with it (so a new section of the same name doesn't start with an old number).
//   · There's always one left: a holiday's last one can't be deleted; a group's last one gives way to the plain 🎁 Gifts.
// One it hasn't saved yet just goes. Otherwise ONE update naming only the section, its presents' .sec and its budgets.
function secKids(){return gfEdit.kind==="occ";}
function secRest(f,i){return f.secs.filter((x,k)=>k!==i&&x.id);}
function secDelBtn(f,i){const s=f.secs[i];if(s.id&&(s.virtual||(!secRest(f,i).length&&(secKids()||s.id===GRP_GIFTS.id))))return "";return '<button class="gf-tool" title="Delete this section" aria-label="Delete this section" onclick="gfSecDel('+i+')">🗑</button>';}
function secItems(sid){   // the presents in it: a group's by who they're for, a holiday's by the kids (or no one yet)
  const id=gfEdit.id;return secKids()?allItems(id).filter(it=>it.sec===sid&&grpOfPids(pidsOf(it))==="kids"):allItems().filter(it=>it.sec===sid&&pidsOf(it).length&&grpOfPids(pidsOf(it))===id);
}
function secPlans(sid){   // the budgets set for just this section → [[oid,key,"sec"|"secEach"]]
  const P=gfData.plan||{},id=gfEdit.id,g=secKids()?"kids":id,out=[];
  Object.keys(P).filter(o=>!secKids()||o===id).forEach(o=>Object.keys(P[o]||{}).forEach(k=>["sec","secEach"].forEach(w=>{
    if(((P[o][k]||{})[w]||{})[sid]==null)return;if(w==="secEach"?k==="g_"+g:(person(k)||{}).id&&((person(k).group||"other")===g))out.push([o,k,w]);})));
  return out;
}
function gfSecDel(i){
  const E=gfEdit,f=E&&(E.kind==="occ"||E.kind==="gsecs")&&E.id&&E.form;if(!f||!f.secs[i])return;const s=f.secs[i];
  if(!s.id){f.secs.splice(i,1);gfDraw();return;}
  if(!secDelBtn(f,i))return;sheetAuto();
  const occasion=secKids(),R=occasion?node("occasions")[E.id]:node("groups")[E.id],path=(occasion?"occasions/":"groups/")+E.id,old=((R||{}).secs||{})[s.id];if(!old)return;
  const left=Object.keys(R.secs).filter(k=>k!==s.id).map(k=>Object.assign({id:k},R.secs[k])).sort((a,b)=>(a.order||0)-(b.order||0)),to=left[0]||GRP_GIFTS;if(occasion&&!left.length)return;
  const L=secItems(s.id).filter(it=>!isPay(it)),B=secPlans(s.id);
  if(!confirm("Delete the section \""+old.name+"\"?"+(L.length?" Its "+plural(L.length,"present")+(L.length===1?" moves":" move")+" to "+to.name+".":"")+(B.length?" The budget set for it goes too.":"")))return;
  const up={};R.secs=Object.assign({},R.secs);delete R.secs[s.id];if(!left.length)delete R.secs;up[path+"/secs/"+s.id]=null;
  L.forEach(it=>{gfData.items[it.id].sec=to.id;up["items/"+it.id+"/sec"]=to.id;});
  B.forEach(b=>{delete gfData.plan[b[0]][b[1]][b[2]][s.id];up["plan/"+b[0]+"/"+b[1]+"/"+b[2]+"/"+s.id]=null;});
  write("gifts",up,"update");log("🗑 Deleted the section "+old.name+(L.length?" ("+L.length+" to "+to.name+")":""));
  f.secs.splice(i,1);if(!left.length)f.secs.unshift(Object.assign({virtual:true},GRP_GIFTS));E.key=sheetKey(E);sheetOpen(E);E.changed=true;E.note="✓ Deleted";gfDraw();
}
Object.assign(window,{gfSecDel});
// GIFTSECDEL_END
function gfCancel(){   // ✕ and a tap outside
  const E=gfEdit;
  if(itemOpen())return itemDone();   // GIFTAUTO: they close it like Done
  if(sheetAutos(E))return sheetDone();   // GIFTAUTOALL
  if(sheetCloses(E)&&E.key!==undefined&&sheetKey(E)!==E.key)return gfSave();   // GIFTAUTOALL: something new she's filled in is kept
  gfDrop();
}
function names(pids){return pids.map(x=>(person(x)||{}).name||"?").join(" + ")||"no one";}
const ITEM_KEYS=["occ","pids","sec","name","status","plan","paid","store","link","due","where","paper","note","needs","giveAt","split","kind","from","told","yes","got","each","gave"];   // what the present's sheet can change
function itemRec(id,f,from,name){   // the sheet → the present's record
  const old=(id&&(gfData.items||{})[id])||{},prev=Object.assign({},old);ITEM_KEYS.forEach(k=>{delete prev[k];});   // fields this sheet doesn't show (later slices) ride along
  const rec=Object.assign(prev,{occ:f.occ,pids:f.pids.slice(),sec:f.sec||"",name,status:f.status||"idea",ts:prev.ts||Date.now()});
  {const sp=splitClean(f);if(sp)rec.split=sp;if(tagsOn()&&f.kind)rec.kind=f.kind;else if(!tagsOn()&&old.kind)rec.kind=old.kind;}   // SPLIT · WNWR (a tag set earlier survives the switch being off)
  if(f.each&&f.pids.length>1){rec.each=true;const g={};f.pids.forEach(x=>{if((f.gave||{})[x])g[x]=true;});if(rec.status!=="given"&&Object.keys(g).length)rec.gave=g;}   // GIFTEACH
  {const ga=String(f.giveAt||"").trim();if(ga)rec.giveAt=ga;}   // JOURNEY: "home", a place, or blank = the group's usual
  ["store","link","due","where","paper","note"].forEach(k=>{const v=String(f[k]||"").trim();if(v)rec[k]=v;});
  const nd={};if(f.needs&&f.needs.batt)nd.batt=String(f.batt||"").trim()||true;if(f.needs&&f.needs.build)nd.build=true;if(f.needs&&f.needs.charge)nd.charge=true;if(Object.keys(nd).length)rec.needs=nd;
  ["plan","paid"].forEach(k=>{const v=num(f[k]);if(v!=null)rec[k]=v;});
  if(!rec.pids.length)delete rec.pids;
  if(!id&&f.wish)rec.wish=f.wish;   // GIFTS_WISH: the kid's wish it came from ("<kid>/<wid>")
  if(from){rec.from=from;if(from===f.from){if(f.told)rec.told=f.told;if(f.yes)rec.yes=f.yes;if(f.got)rec.got=f.got;}}   // FROMOTHERS: the ticks belong to the giver they were ticked for
  return rec;
}
// GIFTAUTO_START — a present saves itself (Andrew's ask 2026-12-24: "I'd also like it to automatically save when I click an option instead
// of having to push the save button"): on a present that's already on the list, every tap on an option saves at once, and a typed box
// saves when she leaves it. The sheet stays open and says ✓ Saved; Done, ✕ and a tap outside all just close it (saving anything typed).
//   · Each save = ONE update of only the fields she changed since the last one, so a change made on another device meanwhile stays.
//   · A blank name is never saved (the old one stays). A new present is added when its sheet closes (GIFTAUTOALL).
//   · The log line and 🛒 "Done shopping for …?" come once, when the sheet closes.
//   · A save from a typed box never redraws the sheet, so the tap that left the box still lands.
function itemOpen(){return gfEdit&&gfEdit.kind==="item"&&gfEdit.id&&(gfData.items||{})[gfEdit.id]?gfEdit:null;}
function itemStart(){const E=itemOpen();if(E){const it=gfData.items[E.id];E.base=itemRec(E.id,E.form,E.form.from,it.name);E.was={status:it.status||"idea",from:it.from||""};E.changed=false;}}
function itemAuto(){   // → true when something was written
  const E=itemOpen();if(!E||!E.base)return false;const f=E.form,it=gfData.items[E.id];paidFlip(f);   // GIFTPAIDST
  const from=fromResolve(f);if(from!==(f.from||"")){f.from=from;f.told=f.yes=f.got="";}f.fromNew="";   // FROMOTHERS: a typed giver is now the one picked
  const rec=itemRec(E.id,f,from,String(f.name||"").trim()||it.name),up={};
  ITEM_KEYS.forEach(k=>{if(JSON.stringify(rec[k])!==JSON.stringify(E.base[k]))up[k]=rec[k]===undefined?null:rec[k];});
  const n=Object.keys(up).length;if(n){Object.keys(up).forEach(k=>{if(up[k]===null)delete it[k];else it[k]=up[k];});write("gifts/items/"+E.id,up,"update");E.base=rec;}
  const ord=orderSave(E.id,f);   // GIFTORDER: the order page link
  if(n||ord)E.changed=true;
  E.note=ord===false?"⚠ The order page link should start with https://":E.changed?"✓ Saved":"";
  savedShow(E);
  return !!(n||ord);
}
function gfAutoIn(){if(gfEdit&&gfEdit.kind==="item"&&!gfEdit.id)paidFlip(gfEdit.form);/* GIFTPAIDST */autoSave();}   // a typed box, date or list was changed
function autoTap(fn){return function(){const out=fn.apply(null,arguments);if(autoSave())gfDraw();return out;};}   // an option was tapped
function itemLeave(){   // the sheet is about to close, or give way to ↪ Move
  const E=itemOpen();if(!E||!E.base)return;itemAuto();if(!E.changed)return;E.changed=false;const it=gfData.items[E.id];
  if(ours(it)&&E.was.status==="idea"&&(it.status||"idea")!=="idea")moreTouched(it.occ,pidsOf(it));   // BUYMORE: bought for someone still marked 🛒 → ask
  log("Edited: "+it.name+" → "+names(pidsOf(it))+(it.paid!=null?" "+money(it.paid):"")+(it.from?" · 🎁 "+giverName(it.from)+" is buying it":E.was.from?" · 🏠 back to us":""));
}
function itemDone(stay){
  itemLeave();const E=itemOpen();if(stay&&E&&/^⚠/.test(E.note||""))return;   // Done waits for a link that can be saved; ✕ just closes
  gfEdit=null;if(gfMoreQ.length){moreNext();return;}gfDraw();}
// GIFTAUTO_END
// GIFTPAIDST_START — a price paid means it's bought (Andrew's ask 2026-12-25: "Typing what was paid on an Idea should make it Here, or Ordered if it
// has an arrival date"): in the present's pop-up and in 💵 Prices. Her own status pick always stands; clearing the price again in the same
// visit puts it back. A present saved before this as an Idea with a price isn't changed, but 🛍 Shop no longer lists it.
function notBought(it){return (it.status||"idea")==="idea"&&num(it.paid)==null;}   // still only an idea
function paidSt(due){return String(due||"").trim()?"ordered":"here";}
function paidFlip(f){
  if(f.from)return;const p=num(f.paid),typed=String(f.paid||"")!==String(f.paidSeen||""),was=f.status;f.paidSeen=f.paid;
  if(p==null){if(f.paidAuto&&typed)f.status="idea";f.paidAuto=false;}
  else if(typed&&(f.status||"idea")==="idea"){f.status=paidSt(f.due);f.paidAuto=true;}
  else if(f.paidAuto&&["here","ordered"].indexOf(f.status)>=0)f.status=paidSt(f.due);   // the arrival date came after the price
  if(f.status!==was)try{document.querySelectorAll("#gf-sheet [data-gfst]").forEach(b=>{b.classList.toggle("on",b.getAttribute("data-gfst")===f.status);});}catch(e){}   // not redrawn, so the tap that left the box still lands
}
// GIFTPAIDST_END
// GIFTAUTOALL_START — every other Gifts pop-up saves on its own too (Andrew's "yes all save on their own please" 2026-12-24):
//   · Something that's already there (AUTO_KINDS: a budget, person, group, sections, occasion, paper, a receipt's prices, ⚖️ and ⏰ settings,
//     📍 Put in…, 🛒 $ left) saves the GIFTAUTO way: a tap at once, a typed box when she leaves it, through the pop-up's own targeted
//     save (saveKind). Nothing changed = nothing written. What can't be saved yet says so beside Done (⚠ …) and Done waits for it.
//   · Something NEW (present, person, group, occasion, paper, receipt) and ↪ Move make or change records only when they're finished, so
//     they save when the pop-up closes, however it closes (Done, ✕, a tap outside). Opened and left alone = nothing is added.
//     "Don't add it" (Move: "Don't move it") is the one way to leave without saving. If something's missing it stays open and says what.
//   · One log line per visit to a pop-up. Dad's own pop-up is not one of these.
const AUTO_KINDS=["hsave","costs","pay","give","gsubs","budget","person","group","gsecs","occ","paper","rfix","even","remtimes","spot","more"];
function sheetAutos(E){return !!E&&AUTO_KINDS.indexOf(E.kind)>=0&&(E.kind==="more"?!!E.form.on&&!E.form.ask:["even","remtimes","spot"].indexOf(E.kind)>=0||!!E.id);}
function sheetCloses(E){return !!E&&(E.kind==="move"||(!E.id&&["pay","item","person","group","occ","paper","rcpt"].indexOf(E.kind)>=0));}
function sheetKey(E){return JSON.stringify(E.form,(k,v)=>["msg","busy","adding","was","moveTo","dateErr","datesWas","paidSeen","paidAuto","added"].indexOf(k)>=0?undefined:v);}   // what she can change
function sheetSeen(){if(gfEdit&&gfEdit.key===undefined){gfEdit.key=sheetKey(gfEdit);sheetOpen(gfEdit);}}   // as it opened (after the first draw: some boxes fill in then)
function sheetOpen(E){if(sheetAutos(E))E.open=JSON.parse(JSON.stringify(E.form));}   // the form as it was last saved
function onlyNew(mk,f,cur){   // mk(form) → the fields; → only the ones she changed since the last save (a change made on another device meanwhile stays). No record yet (cur) = all of them
  const up=mk(f),was=cur&&gfEdit&&gfEdit.open?mk(gfEdit.open):null;
  if(was)Object.keys(up).forEach(k=>{if(JSON.stringify(up[k])===JSON.stringify(was[k]))delete up[k];});
  return up;
}
function savedShow(E){try{const s=document.getElementById("gf-saved");if(s){s.textContent=E.note;if(s.style)s.style.color=savedCol(E);}}catch(e){}}
function savedCol(E){return /^⚠/.test(E.note||"")?"#b45309":"#15803d";}
function sheetAuto(){   // → true when it saved
  const E=gfEdit;if(!sheetAutos(E)||E.key===undefined||E.form.busy)return false;
  const key=sheetKey(E);if(key===E.key){if(E.note&&!E.form.dateErr){E.note=E.changed?"✓ Saved":"";savedShow(E);}return false;}
  const Q=gfQuiet={};let done;try{done=E.kind==="more"?moreKeep(E.form):saveKind(E.kind,E.id,E.form);}finally{gfQuiet=null;}
  if(done===true){E.key=sheetKey(E);sheetOpen(E);if(Q.log){E.log=Q.log;E.changed=true;}}
  E.why=done===true?E.form.dateErr||"":Q.msg||"Something's missing";   // what she still has to fix
  E.note=E.why?"⚠ Not saved yet: "+E.why:E.changed?"✓ Saved":"";
  savedShow(E);return done===true;
}
function autoSave(){return itemOpen()?itemAuto():sheetAuto();}
function sheetDone(stay){   // stay = the Done button: it waits when something can't be saved; ✕ and a tap outside just close
  sheetAuto();const E=gfEdit;if(stay&&/^⚠/.test(E.note||"")){toast(E.why);return;}
  if(E.log)log(E.log);gfEdit=grpBack(E);gfDraw();
}
function gfDrop(){   // "Don't add it": close, nothing written
  if(addpLive()){gfEdit=gfUnder;gfUnder=null;gfDraw();return;}   // GIFTADDP: back to the pop-up underneath
  const added=gfEdit&&gfEdit.kind==="item"&&gfEdit.form.added;gfEdit=grpBack(gfEdit);if(added&&gfMoreQ.length){moreNext();return;}gfDraw();   // GIFTFAST: "Done shopping for …?" waited for the last one
}
function sheetBtns(){   // the pop-up's first buttons
  const E=gfEdit,done='<button class="gf-tool gf-save" onclick="gfSave()">Done</button>';
  return sheetCloses(E)?done+(E.kind==="item"?'<button class="gf-tool" onclick="gfSaveMore()">Save and add another</button>':"")/* GIFTFAST */+'<button class="gf-tool" onclick="gfDrop()">'+(E.kind==="move"?"Don\'t move it":"Don\'t add it")+'</button>':
    done+'<span id="gf-saved" style="font-size:12.5px;font-weight:700;color:'+savedCol(E)+'">'+esc(E.note||"Changes save as you make them")+'</span>';
}
function pdReady(f,old,kept){   // the date rows that can be saved now; f.dateErr = what's wrong with the ones that can't (an old one stays as it was)
  f.dateErr="";
  return (f.dates||[]).filter(x=>{
    if(!x.id&&!x.m&&!x.d&&!x.y&&!x.label&&!x.when)return false;   // a new row she hasn't touched
    if(pdChanges({bdayGets:f.bdayGets,dates:[x]},old))return true;   // each one checked by itself
    f.dateErr=(gfQuiet&&gfQuiet.msg)||"a date isn't finished";if(x.id)kept[x.id]=1;return false;});
}
function pdSeen(f,rows,up,OD){   // the rows just added learn their ids, so the next save changes them instead of adding them again
  const ids=Object.keys(up).filter(k=>/^dates\/[^\/]+$/.test(k)&&up[k]).map(k=>k.slice(6));
  rows.filter(x=>!(x.id&&OD[x.id]&&typeof OD[x.id]==="object")).forEach((x,i)=>{x.id=ids[i];});
  f.datesWas=f.dates.filter(x=>x.id).map(x=>x.id);
}
// GIFTAUTOALL_END
function saveKind(kind,id,f){   // one pop-up's save → true · false = something to fix (a toast said what) · "gone" = it has already closed or moved on
  if(kind==="rcpt"){if(!rcptSave())return false;   // GIFTS_RCPT
  }else if(kind==="rfix"){if(!rfixSave(f))return false;   // RCPTFIX
  }else if(kind==="paper"){if(!paperSave(id,f))return false;   // GIFTPAPER
  }else if(kind==="spot"){if(!spotSave(f))return false;   // JOURNEY
  }else if(kind==="hsave"){const why=window.hsvSave(f);if(why){toast(why);return false;}   // GIFTHSAVE
  }else if(kind==="costs"){costsSave(f);   // GIFTSHCOST
  }else if(kind==="pay"){if(!paySave(id,f))return false;
  }else if(kind==="gsubs"){subsSave(id,f);   // GIFTSUBS
  }else if(kind==="give"){giveSave(id,f);   // GIFTWHEN
  }else if(kind==="gsecs"){grpSecsSave(f);   // GIFTS_GROUPS
  }else if(kind==="remtimes"){if(!prTimesSave(f))return;   // PEOPLEREMIND: ⏰ Reminder times — only the numbers she changed
  }else if(kind==="even"){
    const rec={pct:Math.max(0,num(f.pct)==null?15:num(f.pct)),n:Math.max(1,num(f.n)==null?2:Math.round(num(f.n)))};
    node("settings").even=rec;write("gifts/settings/even",rec,"set");log("Even-steven: "+rec.pct+"% or "+rec.n+" gifts");
  }else if(kind==="move"){
    const it=gfData.items[id];if(!it){gfEdit=null;gfDraw();return "gone";}
    const held=f.occ===GF_HOLD,up={pids:f.pids.length?f.pids.slice():null,occ:f.occ,sec:held?(it.sec||""):(f.sec||"")};   // STASH: held keeps its person + section until it's brought in
    if(held&&f.was.occ!==GF_HOLD)up.heldFrom=f.was.occ;
    if(it.paper&&it.paper===defaultPaper(f.was.pids,f.was.sec,f.was.occ)){const np=defaultPaper(f.pids,f.sec,f.occ);if(np)up.paper=np;}   // auto paper follows the new person
    if(f.pids.join()!==f.was.pids.join())Object.assign(up,eachPids(it,f.pids));   // GIFTEACH
    Object.keys(up).forEach(k=>{if(up[k]==null)delete it[k];else it[k]=up[k];});write("gifts/items/"+id,up,"update");
    log(f.occ===GF_HOLD?"🗄 On hold: "+it.name+" (from "+((occ(f.was.occ)||{}).name||"")+")":"Moved: "+it.name+": "+names(f.was.pids)+" → "+names(f.pids)+(f.occ!==f.was.occ?" ("+((occ(f.occ)||{}).name||"")+")":""));
  }else if(kind==="person"){
    const pid=id||newId("people","p-"+slug(f.name));const kid=/^k_/.test(pid);
    const name=kid?f.name:String(f.name||"").trim();if(!name){toast("Needs a name");return false;}
    const pd=pdChanges(f,(gfData.people||{})[pid],!!id);if(!pd)return false;   // PEOPLEDATES: ticks + dates as slash paths, only what changed (null = fix a date first)
    prShipChange(f,(gfData.people||{})[pid],pd);   // PEOPLEREMIND: how it gets there, in the same ONE update
    const up=onlyNew(g=>{const u={paper:String(g.paper||"").trim()||null,birthday:g.birthday||null,sizes:String(g.sizes||"").trim().slice(0,120)||null,note:String(g.note||"").trim()||null};   // sizes: GIFTS_OCC
      if(!kid){u.name=String(g.name||"").trim();u.group=g.group||"other";if(g.sub||((gfData.people||{})[pid]||{}).sub)u.sub=subKeep(g);/* GIFTSUBS */}return u;},f,(gfData.people||{})[pid]);   // GIFTAUTOALL
    if(kid&&!((gfData.people||{})[pid]||{}).kid){up.group="kids";up.kid=pid.slice(2);}
    if(id&&!Object.keys(up).length&&!Object.keys(pd).length)return true;   // GIFTAUTOALL: nothing new
    if(!id)up.ts=Date.now();
    const cur=node("people")[pid]=Object.assign({},node("people")[pid]||{});Object.keys(up).forEach(k=>{if(up[k]==null)delete cur[k];else cur[k]=up[k];});
    pdApply(cur,pd);write("gifts/people/"+pid,Object.assign(up,pd),"update");log((id?"Edited person: ":"Added person: ")+name);   // PEOPLEDATES: ticks + dates in the same ONE update
    if(!id&&addpLive()){addpBack(pid);return "gone";}   // GIFTADDP: back to the receipt / present underneath, the new person picked
  }else if(kind==="budget"){
    const b=num(f.budget),rec={};if(b!=null)rec.budget=b;
    if(f.secs){const s={};Object.keys(f.secs).forEach(k=>{const v=num(f.secs[k]);if(v!=null)s[k]=v;});if(Object.keys(s).length)rec.sec=s;}
    if(f.each){const s={};Object.keys(f.each).forEach(k=>{const v=num(f.each[k]);if(v!=null)s[k]=v;});if(Object.keys(s).length)rec.secEach=s;}   // GIFTTUNE 4: in the group plan's ONE set, as sec is for a person
    {const was=plan(f.occ,f.key).more;if(was)rec.more=was;}   // BUYMORE: the 🛒 mark rides along
    (node("plan")[f.occ]=node("plan")[f.occ]||{})[f.key]=rec;write("gifts/plan/"+f.occ+"/"+f.key,Object.keys(rec).length?rec:null,Object.keys(rec).length?"set":"remove");
    log("Budget "+f.label+" → "+(b!=null?money(b):"none"));
  }else if(kind==="group"){
    const name=String(f.name||"").trim();if(!name){toast("Needs a name");return false;}
    {const twin=groups().find(g=>g.id!==id&&String(g.name||"").trim().toLowerCase()===name.toLowerCase());if(twin){toast("There's already a group called "+twin.name);if(!id){gfEdit=null;gfGrp=twin.id;gfDraw();return "gone";}return false;}}   // GIFTS_GROUPEDIT: no second "Polar"
    const gid=id||newId("groups",slug(name));if(!id)gfGrp=gid;const up={name,emoji:String(f.emoji||"").trim()||"👥"};if(!id)up.order=50+groups().length;   // GIFTS_GROUPEDIT: a new group opens, ready for ＋ Add a person
    node("groups")[gid]=Object.assign({},node("groups")[gid]||{},up);write("gifts/groups/"+gid,up,"update");log((id?"Renamed group: ":"Added group: ")+name);
  }else if(kind==="occ"){
    const name=String(f.name||"").trim();if(!name){toast("Needs a name");return false;}
    if(!id){gfEdit=null;gfStartOcc(f.kind||"other",name,f.date||"",occExtra(f));return "gone";}   // GIFTS_OCC: for + budget in the ONE set
    const up=onlyNew(g=>{const u={name:String(g.name||"").trim(),date:g.date||"",budget:num(g.budget),closed:g.closed?true:null};
      if(g.kind==="birthday")u.for=g.for||null;   // GIFTS_OCC
      if(g.orderBy!==undefined)u.orderBy=isIso(g.orderBy)?g.orderBy:null;   // GIFTS_REMIND: in the same ONE update
      return u;},f,gfData.occasions[id]);   // GIFTAUTOALL
    const o=gfData.occasions[id];Object.keys(up).forEach(k=>{if(up[k]==null)delete o[k];else o[k]=up[k];});let n=Object.keys(up).length;if(n)write("gifts/occasions/"+id,up,"update");
    const secs=o.secs=o.secs||{};let nextOrder=Object.keys(secs).reduce((m,k)=>Math.max(m,+(secs[k].order)||0),-1)+1;
    f.secs.forEach((s,i)=>{const nm=String(s.name||"").trim();if(!nm)return;const sid=s.id||newId2(secs,slug(nm));const rec={name:nm,emoji:String(s.emoji||"").trim()||"🎁",order:s.id?((secs[s.id]||{}).order||0):nextOrder++};
      const old=secs[sid]||{};if(old.name===rec.name&&old.emoji===rec.emoji&&s.id)return;secs[sid]=Object.assign({},old,rec);write("gifts/occasions/"+id+"/secs/"+sid,rec,"update");s.id=sid;n++;});   // GIFTAUTOALL: s.id = the next save knows it
    if(n)log("Edited "+name);
  }
  return true;
}
function gfSave(){
  if(!gfEdit)return;const {kind,id,form:f}=gfEdit;const back=grpBack(gfEdit);   // GIFTS_GROUPEDIT
  if(kind==="item"&&id)return itemDone(true);   // GIFTAUTO: already on the list = saved as it's changed; Done only closes
  if(sheetAutos(gfEdit))return sheetDone(true);   // GIFTAUTOALL
  if(kind==="item"){if(!itemAdd(f))return;
  }else if(saveKind(kind,id,f)!==true)return;
  gfEdit=back;toast("✓ Saved");if(gfMoreQ.length){moreNext();return;}gfDraw();   // BUYMORE: "Done shopping for …?" next
}
function itemAdd(f){   // a new present → true when it's added
    const name=String(f.name||"").trim();if(!name){toast("What is it?");return false;}paidFlip(f);   // GIFTPAIDST
    const from=fromResolve(f),rec=itemRec(null,f,from,name);   // FROMOTHERS: a typed new name becomes their person first (ONE update)
    const iid=uid();if(f.own&&!from&&f.pids.length>1)ownWrite(ownRecs(iid,rec,f.pids[0]));else{node("items")[iid]=rec;write("gifts/items/"+iid,rec,"set");}   // GIFTOWN: ✂️ = one each
    if(!rec.from)moreTouched(rec.occ,rec.pids);   // BUYMORE: added for someone still marked 🛒 → ask
    log("Added: "+name+" → "+names(f.pids)+(rec.paid!=null?" "+money(rec.paid):"")+(from?" · 🎁 "+giverName(from)+" is buying it":""));return true;
}
function newId2(o,base){let id=base,n=2;while(o[id])id=base+"-"+(n++);return id;}
function gfDelete(){
  if(!gfEdit||!gfEdit.id)return;const {kind,id}=gfEdit;
  if(kind==="item"){const it=gfData.items[id]||{};if(!confirm("Delete \""+(it.name||"this")+"\"? (↪ Move or ✕ Dropped keep it on the record.)"))return;delete gfData.items[id];write("gifts/items/"+id,null,"remove");log("Deleted: "+(it.name||id));}
  else if(kind==="person"){const p=person(id)||{};if(!confirm("Take "+(p.name||"them")+" off the list? Their past presents stay on the record."))return;
    const has=allItems().some(it=>pidsOf(it).indexOf(id)>=0||it.from===id)||shKnows(id);   // FROMOTHERS: a giver stays on the record too
    if(has){node("people")[id]=Object.assign({},gfData.people[id]||{},{gone:true});write("gifts/people/"+id,{gone:true},"update");}else{delete gfData.people[id];write("gifts/people/"+id,null,"remove");}
    log("Removed person: "+(p.name||id));if(gfPid===id)gfView="people";}
  else if(kind==="pay"){if(!payDelete(id))return;}   // GIFTSHCOST
  else if(kind==="paper"){if(!paperDelete(id))return;}   // GIFTPAPER
  else if(kind==="group"){if(!grpDelete(id,gfEdit.form.moveTo))return;}   // GIFTS_GROUPEDIT: its people move to the group she picks
  gfEdit=grpBack(gfEdit);gfDraw();
}
function gfNext(id,pid){const it=(gfData.items||{})[id];if(!it||!ours(it))return;const nx=nextOf(it);if(!nx)return;if((it.status||"idea")==="idea")moreTouched(it.occ,pidsOf(it));
  if(pid&&nx==="given"&&isEach(it))log(givePart(id,pid,nx));   // GIFTEACH: only their part
  else{it.status=nx;write("gifts/items/"+id,{status:nx},"update");log(it.name+" → "+st(nx)[1]);}
  if(gfMoreQ.length){moreNext();return;}gfDraw();}
function gfGo(v){gfView=v;gfPaperK=null;gfSelOn=false;gfSel={};gfDraw();try{window.scrollTo(0,0);}catch(e){}}
function gfSelToggle(){gfSelOn=!gfSelOn;gfSel={};gfDraw();}
function gfPick(id){if(gfSel[id])delete gfSel[id];else gfSel[id]=1;gfDraw();}
function setStatus(ids,status,pid){let n=0;ids.forEach(id=>{const it=(gfData.items||{})[id];
  if(it&&pid&&ours(it)&&isEach(it)&&(status==="given"||hasPart(it,pid))){if(forPid(it,pid).status!==status){givePart(id,pid,status);n++;}return;}   // GIFTEACH: ☑ Select on a person's page = their part
  if(!it||!ours(it)||it.status===status)return;if((it.status||"idea")==="idea"&&status!=="idea"&&live({status}))moreTouched(it.occ,pidsOf(it));it.status=status;write("gifts/items/"+id,{status},"update");n++;});return n;}   // one targeted update per present
function gfBulk(status){const ids=Object.keys(gfSel);if(!ids.length)return;const n=setStatus(ids,status,gfView==="person"?gfPid:null);if(n)log(n+" present"+(n===1?"":"s")+" → "+st(status)[1]);gfSel={};gfSelOn=false;toast("✓ "+n+" → "+st(status)[1]);if(gfMoreQ.length){moreNext();return;}gfDraw();}
function gfBulkIds(csv,status){const n=setStatus(String(csv||"").split(",").filter(Boolean),status);if(n)log(n+" present"+(n===1?"":"s")+" → "+st(status)[1]);if(gfMoreQ.length){moreNext();return;}gfDraw();}
function gfGather(id){const it=(gfData.items||{})[id];if(!it)return;const to=it.status==="out"||it.status==="given"?(it.wasStatus||"wrapped"):"out";   // JOURNEY: tick = 🎄 under the tree
  const up={status:to,wasStatus:to==="out"?(it.status||"wrapped"):null};it.status=to;if(up.wasStatus)it.wasStatus=up.wasStatus;else delete it.wasStatus;write("gifts/items/"+id,up,"update");gfDraw();}
function eveNode(oid){const e=node("eve");return e[oid]=e[oid]||{};}
function gfEveTick(key){const oid=curOcc();if(!oid)return;const d=eveNode(oid).done=eveNode(oid).done||{};if(d[key]){delete d[key];write("gifts/eve/"+oid+"/done/"+key,null,"remove");}else{d[key]=Date.now();write("gifts/eve/"+oid+"/done/"+key,d[key],"set");}gfDraw();}
function gfLineAdd(){const oid=curOcc(),el=document.getElementById("gf-line");const t=String((el&&el.value)||"").trim();if(!oid||!t)return;
  const L=eveNode(oid).lines=eveNode(oid).lines||{};const id=uid(),rec={text:t.slice(0,140),order:Object.keys(L).length};L[id]=rec;write("gifts/eve/"+oid+"/lines/"+id,rec,"set");gfDraw();
  const n=document.getElementById("gf-line");if(n&&n.focus)n.focus();}
function gfLineTick(id){const oid=curOcc(),l=((eveNode(oid).lines)||{})[id];if(!l)return;l.done=!l.done;write("gifts/eve/"+oid+"/lines/"+id+"/done",l.done?true:null,l.done?"set":"remove");if(!l.done)delete l.done;gfDraw();}
function gfLineDel(id){const oid=curOcc(),L=eveNode(oid).lines||{};if(!L[id])return;delete L[id];write("gifts/eve/"+oid+"/lines/"+id,null,"remove");gfDraw();}
function gfLinesCopy(from){const oid=curOcc();if(!oid)return;const L=eveNode(oid).lines=eveNode(oid).lines||{};
  eveLines(from).forEach((l,i)=>{const id=uid()+i,rec={text:l.text,order:i};L[id]=rec;write("gifts/eve/"+oid+"/lines/"+id,rec,"set");});log("Copied the Christmas Eve list from "+((occ(from)||{}).name||""));gfDraw();}
function gfEvenEdit(){const E=evenSet();gfEdit={kind:"even",id:null,form:{pct:String(E.pct),n:String(E.n)}};gfDraw();}
function gfNewPerson(){gfEdit={kind:"person",id:null,form:pdForm(null,{name:"",group:curGrp()!=="kids"?curGrp():"mom",paper:"",birthday:"",sizes:"",note:""})};gfDraw();}   // PEOPLEDATES: + ticks, dates
function gfEditPerson(pid){const p=person(pid);if(!p)return;gfEdit={kind:"person",id:pid,form:pdForm(p,{name:p.name||"",group:p.group||"other",sub:p.sub||"",paper:p.paper||"",birthday:p.birthday||"",sizes:p.sizes||"",note:p.note||""})};gfDraw();}
function gfBudget(pid){const oid=curOcc(),p=plan(oid,pid),secs={};Object.keys(p.sec||{}).forEach(k=>{secs[k]=String(p.sec[k]);});
  gfEdit={kind:"budget",id:pid,form:{occ:oid,key:pid,label:(person(pid)||{}).name||pid,budget:p.budget==null?"":String(p.budget),secs}};gfDraw();}
function gfGroupBudget(gid){const oid=curOcc(),p=plan(oid,"g_"+gid),g=groups().find(x=>x.id===gid)||{},each={};Object.keys(p.secEach||{}).forEach(k=>{each[k]=String(p.secEach[k]);});   // GIFTTUNE 4
  gfEdit={kind:"budget",id:"g_"+gid,form:{occ:oid,key:"g_"+gid,gid,label:g.name||gid,budget:p.budget==null?"":String(p.budget),secs:null,each}};gfDraw();}
function gfNewGroup(){gfEdit={kind:"group",id:null,form:{name:"",emoji:"👥"}};gfDraw();}
function gfNewOcc(){gfEdit={kind:"occ",id:null,form:{kind:"birthday",name:"",date:"",budget:"",autoName:true}};gfSetDraw("kind","birthday");}
function gfOccEdit(){const o=occ(curOcc());if(!o)return;gfEdit={kind:"occ",id:o.id,form:{kind:o.kind||"other",for:o.for||null,name:o.name||"",date:o.date||"",budget:o.budget==null?"":String(o.budget),orderBy:o.orderBy||"",closed:!!o.closed,secs:secsOf(o).map(s=>({id:s.id,emoji:s.emoji||"",name:s.name||""}))}};gfDraw();}

// GIFTS_WISH_START — 💌 a kid's own wish list on their page, slice 7 (her answer "Kids' wish lists → yes, later" + her yes to
// building it, 2026-11-20; plan §3.7 + §4 slice 7: "Mom sees them as 💭 ideas on that kid's page. The kid's list never shows what
// was bought."). The kids write wishes/<kid>/<wid> {text?, stars?, hasPhoto?, ts} from Kids' Corner (wishes.js); the picture is
// wishPhotos/<kid>/<wid>, read here only when she taps it. Mom only (this file only runs for Mom inside Mom's Day):
//   · "💌 Their wish list" card on a kid's page — words, ⭐s, 🖼 picture on tap, newest first
//   · 💭 Add as an idea → the normal new-present sheet, prefilled (the wish's words, for that kid, this occasion); the present it
//     makes keeps wish:"<kid>/<wid>" (gifts/items, ONE set as always) and the wish then shows "✓ on your list" — HERE only.
//   · ✕ Remove → one multi-path remove of the wish + its photo (it goes off the kid's list too — she's asked first).
// THE SECRET: nothing about a present is ever written under wishes/ — the kid's list can't change because of what she did here.
let gfWishes={}, gfWishOn=false, gfWishLoaded=false, gfWishPic=null, gfWishAll={};   // all kids' wishes · the picture open (kid/wid) · kids whose whole list is unfolded
const gfWishPh={};   // "kid/wid" → dataURL | "loading" | "err"
const WISH_SHOW=5;
function wishListen(){
  if(gfWishOn)return;gfWishOn=true;
  if(typeof db==="undefined"||!db){gfWishLoaded=true;return;}
  db.ref("wishes").on("value",s=>{gfWishes=s.val()||{};gfWishLoaded=true;if(gfView==="person"&&!gfEdit)gfDraw();});
}
function wishesOf(kid){const o=(gfWishes||{})[kid]||{};return Object.keys(o).filter(w=>o[w]&&typeof o[w]==="object").map(w=>Object.assign({id:w},o[w])).sort((a,b)=>(b.ts||0)-(a.ts||0));}
function wishLinked(kid,wid){const key=kid+"/"+wid;return allItems().filter(it=>it.wish===key&&(!ours(it)||live(it)));}   // FROMOTHERS: one someone else is buying is on the list too   // any occasion
function wishStyle(){if(typeof document==="undefined"||document.getElementById("gf-wish-style"))return;const s=document.createElement("style");s.id="gf-wish-style";s.textContent=WISH_CSS;document.head.appendChild(s);}
function wishRow(kid,w){
  const key=kid+"/"+w.id,L=wishLinked(kid,w.id),on=gfWishPic===key,P=gfWishPh[key];
  const when=w.ts?new Date(w.ts).toLocaleDateString("en-US",{month:"short",day:"numeric"}):"";
  let h='<div class="gf-wish"><div class="gf-wrow">'+(w.hasPhoto?'<button class="gf-wpic" title="See the picture" onclick="gfWishPicShow(\''+esc(kid)+'\',\''+esc(w.id)+'\')">🖼</button>':'')+
    '<span class="gf-pn">'+(w.text?esc(w.text):'<i style="font-weight:600;color:#64748b">a picture</i>')+'<span class="gf-pc">'+(w.stars?"⭐".repeat(Math.min(3,+w.stars||0))+" · ":"")+esc(when)+'</span></span>'+
    (L.length?chip("✓ on your list · "+(ours(L[0])?st(L[0].status)[1]:"🎁 from "+giverName(L[0].from)),"#16a34a"):'<button class="gf-tool gf-mini" onclick="gfWishAdd(\''+esc(kid)+'\',\''+esc(w.id)+'\')">💭 Add as an idea</button>')+
    '<button class="gf-tool gf-mini" title="Remove this wish" onclick="gfWishDel(\''+esc(kid)+'\',\''+esc(w.id)+'\')">✕</button></div>';
  if(on)h+='<div class="gf-wbig">'+(P&&P!=="loading"&&P!=="err"?'<img src="'+esc(P)+'" alt="">':'<div class="gf-sub" style="margin:4px 0">'+(P==="err"?"The picture couldn't load right now.":"Loading the picture…")+'</div>')+'</div>';
  return h+'</div>';
}
function wishCard(o,pid){
  const p=person(pid);if(!p||!p.kid)return "";wishListen();wishStyle();
  const kid=p.kid,W=wishesOf(kid),all=!!gfWishAll[kid],show=all?W:W.slice(0,WISH_SHOW);
  let h='<div class="gf-card"><div class="gf-ghd"><span>💌 Their wish list</span><span class="gf-gsum">'+(gfWishLoaded?W.length:'')+'</span></div><div class="gf-bd">';
  if(!gfWishLoaded)h+='<div class="gf-empty">Loading…</div>';
  else if(!W.length)h+='<div class="gf-empty">'+esc(p.name)+' hasn\'t added any wishes yet — Kids\' Corner ▸ 🎁 My wish list.</div>';
  else{h+=show.map(w=>wishRow(kid,w)).join("");
    if(W.length>WISH_SHOW)h+='<button class="gf-tool" style="margin-top:6px" onclick="gfWishMore(\''+esc(kid)+'\')">'+(all?"Show fewer":"Show all "+W.length)+'</button>';}
  return h+'</div></div>';
}
function gfWishPicShow(kid,wid){
  const key=kid+"/"+wid;gfWishPic=gfWishPic===key?null:key;
  if(gfWishPic&&gfWishPh[key]===undefined){
    if(typeof db==="undefined"||!db)gfWishPh[key]="err";
    else{gfWishPh[key]="loading";db.ref("wishPhotos/"+kid+"/"+wid).once("value").then(s=>{gfWishPh[key]=s.val()||"err";if(!gfEdit)gfDraw();}).catch(()=>{gfWishPh[key]="err";if(!gfEdit)gfDraw();});}
  }
  gfDraw();
}
function gfWishMore(kid){gfWishAll[kid]=!gfWishAll[kid];gfDraw();}
function gfWishAdd(kid,wid){
  const w=wishesOf(kid).find(x=>x.id===wid);if(!w)return;
  gfNewItem("k_"+kid);if(!gfEdit||gfEdit.kind!=="item")return;   // this occasion, its first section, for that kid, their paper
  gfEdit.form.name=String(w.text||"").slice(0,140);gfEdit.form.wish=kid+"/"+wid;gfDraw();
}
function gfWishDel(kid,wid){
  const w=((gfWishes||{})[kid]||{})[wid];if(!w)return;const nm=(person("k_"+kid)||{}).name||"their";
  if(!confirm("Take "+(w.text?"\""+w.text+"\"":"this picture")+" off "+nm+"'s wish list? It goes off their list too."))return;
  delete gfWishes[kid][wid];delete gfWishPh[kid+"/"+wid];if(gfWishPic===kid+"/"+wid)gfWishPic=null;
  if(typeof db!=="undefined"&&db&&!dry()){const up={};up["wishes/"+kid+"/"+wid]=null;if(w.hasPhoto)up["wishPhotos/"+kid+"/"+wid]=null;db.ref().update(up);}
  gfDraw();
}
const WISH_CSS=`
.gf-wish{border-top:1px solid #f1f5f9;padding:7px 0}
.gf-wish:first-child{border-top:none}
.gf-wrow{display:flex;align-items:center;gap:8px}
.gf-wrow .gf-pn{flex:1;min-width:0;word-wrap:break-word}
.gf-wrow .gf-chip{white-space:normal;text-align:center}
.gf-wpic{border:1.5px solid var(--border);background:#f8fafc;border-radius:9px;width:36px;height:36px;font-size:17px;cursor:pointer;flex:none}
.gf-wbig img{width:100%;max-width:420px;border-radius:10px;border:1px solid #e2e8f0;margin-top:6px;display:block}
`;
Object.assign(window,{gfWishPicShow,gfWishMore,gfWishAdd,gfWishDel});
window._gfWishTest={setWishes:d=>{gfWishes=d||{};gfWishLoaded=true;},wishes:()=>gfWishes,wishesOf,wishLinked,photos:gfWishPh,on:()=>gfWishOn};
// GIFTS_WISH_END

// GIFTS_RCPT_START — 📸 Receipts, slice 3 (her ask 2026-11-20: "submit receipts, like have a picture"; plan §3.5; her answer to
// question 6: "each line gets its own person"). Snap up to 6 photos (shrunk on this device, ≈⅓ MB each) or pick a PDF / screenshot
// (an Amazon order page) → the family Claude key reads store, date, order #, total, every line and a printed return-by date, and
// says which 💭 idea a line probably is → a check screen, one row per line: who it's for (tap 2+ = 🤝 shared) · section · 🗄 no one
// yet · ✕ not a gift; a line that is one of her ideas offers "mark that idea bought" instead of a new present. NOTHING saves until
// she taps Save. No Claude key → she still attaches the photos and types the total (and any lines) by hand.
//   gifts/receipts/<rid>  {store, iso, orderNo?, total?, returnBy?, lines:[{t, p?, item?}], photoCount, occ, ts}
//                         (p = the line's price: the plan wrote "$", but Firebase forbids "$" in a key; item = the present it became)
//   giftPhotos/<rid>      [dataURL, …]  its OWN top node, read only when she opens that receipt — never at start (the page-size /
//                         LG-speed rule; the messages/messagePhotos pattern). A PDF is kept as a data:application/pdf URL.
//   each present it made or marked bought gets paid, store, status (🛒 on the way / 📦 here — her pick on the check screen),
//   rcpt:<rid>, returnBy?, orderNo?  — one targeted set (new) or update (an idea) per present.
const RC_MAX=6, RC_PDF_MAX=4*1024*1024;
let gfRcOpen=null;const gfPhotos={};   // the receipt open in the list · photos read so far this visit (rid → [urls] | "loading" | "err")
const RC_PROMPT='Read this receipt or online order (photos of ONE paper receipt, a screenshot, or a PDF such as an Amazon order page). The items are holiday presents. Reply with ONLY strict JSON, no prose:\n'
  +'{"store":"store name","date":"YYYY-MM-DD or null","orderNo":"order number as printed, or null","total":number or null,"returnBy":"YYYY-MM-DD or null","subtotal":number or null,"discount":number or null,"tax":number or null,"lines":[{"text":"the item as printed","name":"a short plain name for it (a few words)","qty":whole number,"price":number,"taxed":true or false or null,"idea":"the exact idea name from her list below, or null"}]}\n'
  +'price = what was paid for that line after any discount printed ON THAT LINE — always the LINE total for all of its items: when it prints "N @ $X", X is the price of ONE, so price = N × X (2 @ 9.99 = 19.98; 3 @ $30.99 = 92.97). A crossed-out or "reference" price is never the price. subtotal = the items subtotal printed (null if none). discount = the total of the ORDER-LEVEL discounts printed below the items — coupons, promo codes, "Prime discount", savings, rewards — as a POSITIVE number (90.46 for "-$90.46"); never a discount already taken off a line, never a gift card or payment; null if none. qty = how many of the item that line is (2 @ 9.99 → 2; 1 when no count is printed). tax = the sales tax total printed on it (null if none is shown). taxed = whether that line is marked as taxed (stores print a letter such as T, X or A beside taxed lines; false when it is marked not taxed; null when the receipt does not show). returnBy = only a return-by date or the end of a return window that is PRINTED on it; never work one out yourself. '
  +'Several photos are one receipt from top to bottom and neighbouring photos may overlap: list each line ONCE. Skip tax, subtotal, total, shipping, bag fees, payment and change lines. Never invent lines or prices.';
function claudeKey(){try{return (typeof kitCapKey==="function"&&kitCapKey())||"";}catch(e){return "";}}
function firstJson(txt){   // the first complete top-level {…} (the grocery reader's rule, GR_RCPTLONG) — null when it never closed
  const t=String(txt==null?"":txt),i=t.indexOf("{");if(i<0)return null;let depth=0,inStr=false,bs=false;
  for(let j=i;j<t.length;j++){const c=t[j];if(inStr){if(bs)bs=false;else if(c==="\\")bs=true;else if(c==='"')inStr=false;continue;}
    if(c==='"')inStr=true;else if(c==="{")depth++;else if(c==="}"){depth--;if(depth===0)return t.slice(i,j+1);}}
  return null;
}
function isoOk(v){v=String(v||"").trim();return /^\d{4}-\d{2}-\d{2}$/.test(v)?v:"";}
function ideas(oid){return items(oid).filter(it=>(it.status||"idea")==="idea");}
const RC_SKIP=["the","and","for","with","set","pack","pk","kit","new","toy","toys","kids","gift"];
function toks(s){return String(s||"").toLowerCase().replace(/[^a-z0-9 ]+/g," ").split(/\s+/).filter(w=>w.length>=3&&RC_SKIP.indexOf(w)<0);}
function matchIdea(line,guess,oid,used){   // Claude's pick first (exact name), else most of the idea's words are in the line
  const L=ideas(oid).filter(it=>used.indexOf(it.id)<0),g=String(guess||"").trim().toLowerCase();
  if(g){const hit=L.find(it=>String(it.name||"").trim().toLowerCase()===g);if(hit)return hit.id;}
  const lt=toks(line);let best=null,bs=0;
  L.forEach(it=>{const w=toks(it.name);if(!w.length)return;const s=w.filter(x=>lt.indexOf(x)>=0).length/w.length;if(s>bs){bs=s;best=it.id;}});
  return bs>=0.6?best:null;
}
function rcRow(oid,t,p){const S=secsFor(occ(oid),[]);return {t:t||"",p:p==null?"":String(p),pids:[],sec:(S[0]&&S[0].id)||"",nog:false,idea:null,useIdea:false,taxed:null,of:""};}
// RCPTTAX (her ask 2026-11-20: "is there a way to include in a receipt and figure out the tax per item … one item I had three of, and it
// just did it as one thing … maybe it should pull it out three different times also so it could do the tax as well"):
//  · a line Claude reads as qty N (2–12) becomes N rows, each 1/N of the line's price (cents split so they add up exactly), "1 of 3"…
//  · the receipt's tax is shared across the taxed lines by price — every line on the receipt, a "not a gift" one too, so the presents
//    only carry their own share; lines marked not taxed get none (when the receipt marks none either way, every line is taxed).
//    The shares are worked out in whole cents (leftover cents to the lines nearest the next cent), so they add up to the tax exactly.
//  · a present's paid = its price + its tax share (what it really cost — her pick 2026-11-20), and its tax share is kept on it as tax.
// RCPTDISC (her report 2026-11-20, a Woot order: "it didnt account for the discount and accounted for the price before the discount
// which was significant" — a −$90.46 "Prime discount" below the items was skipped, and "3 @ $30.99" was read as $30.99 for all three):
//  · Claude also reads the items subtotal and the order-level discount (coupons, promos, "Prime discount" — never a gift card).
//  · the discount is shared across the lines by price, in whole cents that add up exactly (the tax rule's way), and the TAX is then
//    shared on what each line cost after its discount;  a present's paid = price − its discount share + its tax share.
//  · "N @ $X" read as $X for the whole line: when the prices only add up to the printed subtotal as each × N, they are each × N.
//  · the check screen adds it up — items − discount + tax — against the receipt's total: ✓ when it matches, ⚠ when it doesn't.
// RCPTNET (her ask 2026-11-20: "id rather see the real number i think other families will be confused"): each line on the check
// screen spells out "$17.99 − $10.80 off + $0.50 tax = $7.69" before Save, and the 🧾 list leads with what each line really cost.
function rcShares(rows,amt,on,base){   // share a cents amount across rows by weight (base cents), leftover cents to the nearest-next
  const T=Math.round((num(amt)||0)*100),out=rows.map(()=>0);if(!T)return out;const sum=base.reduce((a,b,i)=>a+(on[i]?b:0),0);if(!sum)return out;
  const fr=[];let given=0;rows.forEach((r,i)=>{if(!on[i])return;const x=T*base[i]/sum;out[i]=Math.floor(x);given+=out[i];fr.push([x-out[i],i]);});
  fr.sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,T-given).forEach(z=>{out[z[1]]++;});return out.map(c=>c/100);
}
function rcDiscShares(rows,disc){const P=rows.map(r=>Math.round((num(r.p)||0)*100));return rcShares(rows,disc,P.map(p=>p>0),P);}
function rcTaxShares(rows,tax,disc){
  const D=rcDiscShares(rows,disc),T=Math.round((num(tax)||0)*100),P=rows.map((r,i)=>Math.max(0,Math.round((num(r.p)||0)*100)-Math.round(D[i]*100))),out=rows.map(()=>0);if(!T)return out;
  const marked=rows.some(r=>r.taxed===true||r.taxed===false),on=rows.map((r,i)=>P[i]>0&&(marked?r.taxed!==false:true));
  const base=P.reduce((a,p,i)=>a+(on[i]?p:0),0);if(!base)return out;
  const fr=[];let given=0;rows.forEach((r,i)=>{if(!on[i])return;const x=T*P[i]/base;out[i]=Math.floor(x);given+=out[i];fr.push([x-out[i],i]);});
  fr.sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,T-given).forEach(z=>{out[z[1]]++;});   // the leftover cents go to the lines closest to the next cent
  return out.map(c=>c/100);
}
function rcSplit(price,n){const c=Math.round((num(price)||0)*100),b=Math.floor(c/n),r=c-b*n;return Array.from({length:n},(_,k)=>(b+(k<r?1:0))/100);}
function rcptLoad(f,d,oid){   // Claude's answer → the form; what she already typed wins
  d=d||{};if(!String(f.store||"").trim()&&d.store)f.store=String(d.store).slice(0,60);
  if((!f.iso||f.iso===today())&&isoOk(d.date))f.iso=isoOk(d.date);   // the sheet starts on today; the printed date beats that
  if(!String(f.orderNo||"").trim()&&d.orderNo)f.orderNo=String(d.orderNo).slice(0,60);
  if(num(f.total)==null&&num(d.total)!=null)f.total=String(num(d.total));if(!f.returnBy&&isoOk(d.returnBy))f.returnBy=isoOk(d.returnBy);
  if(num(f.tax)==null&&num(d.tax)!=null)f.tax=String(num(d.tax));   // RCPTTAX
  if(num(f.discount)==null&&num(d.discount)!=null&&num(d.discount)>0)f.discount=String(num(d.discount));   // RCPTDISC
  const L0=(Array.isArray(d.lines)?d.lines:[]).filter(l=>l&&(l.name||l.text)),sub=num(d.subtotal);   // RCPTDISC: "3 @ $30.99" read as the line → each × 3
  const qOf=l=>Math.max(1,Math.min(12,Math.round(+l.qty)||1)),s1=L0.reduce((a,l)=>a+(num(l.price)||0),0),s2=L0.reduce((a,l)=>a+(num(l.price)||0)*qOf(l),0);
  const each=sub!=null&&Math.abs(s1-sub)>0.015&&Math.abs(s2-sub)<=0.02;
  if(!f.statusSet){const age=isoOk(f.iso)?Math.round((new Date(today()+"T12:00:00")-new Date(f.iso+"T12:00:00"))/864e5):0;f.status=f.orderNo&&age<=14?"ordered":"here";}   // JOURNEY: an order from more than 2 weeks ago has come
  const used=[];f.rows=[];(Array.isArray(d.lines)?d.lines:[]).filter(l=>l&&(l.name||l.text)).forEach(l=>{
    const nm=String(l.name||l.text).trim().slice(0,140),q=Math.max(1,Math.min(12,Math.round(+l.qty)||1)),tx=l.taxed===true||l.taxed===false?l.taxed:null;   // RCPTTAX: ×3 → three rows
    const prices=num(l.price)==null?Array(q).fill(null):(each?Array(q).fill(num(l.price)):rcSplit(l.price,q));
    prices.forEach((p,k)=>{const r=rcRow(oid,nm,p);r.taxed=tx;if(q>1)r.of=(k+1)+" of "+q;
      const iid=matchIdea((l.text||"")+" "+(l.name||""),k?null:l.idea,oid,used);if(iid){used.push(iid);r.idea=iid;r.useIdea=true;}
      f.rows.push(r);});});
  f.read=true;
}
function dataParts(url){const m=/^data:([^;,]+);base64,(.*)$/.exec(String(url||""));return m?{type:m[1],b64:m[2]}:null;}
async function gfRcptRead(){
  const E=gfEdit;if(!E||E.kind!=="rcpt")return;const f=E.form,key=claudeKey(),oid=curOcc();
  if(!key){f.msg="Reading needs the family Claude key ("+(typeof hhKeyWhere==="function"?hhKeyWhere():"Admin ▸ Settings ▸ ✨ AI key")+"). You can still type it in below.";/* 🧹 HHDEADENDS D4 */return gfDraw();}
  if(!f.files.length){f.msg="Add a photo or a PDF first.";return gfDraw();}
  f.busy=true;f.msg="";gfDraw();
  try{
    const imgs=f.files.filter(x=>!x.pdf),pdfs=f.files.filter(x=>x.pdf),content=[];
    imgs.forEach((x,i)=>{const d=dataParts(x.url);if(!d)return;if(imgs.length>1)content.push({type:"text",text:"Photo "+(i+1)+" of "+imgs.length+(i===0?" (top of the receipt)":i===imgs.length-1?" (bottom)":"")});
      content.push({type:"image",source:{type:"base64",media_type:d.type,data:d.b64}});});
    pdfs.forEach((x,i)=>{const d=dataParts(x.url);if(!d)return;content.push({type:"text",text:"PDF"+(pdfs.length>1?" "+(i+1)+" of "+pdfs.length:"")});content.push({type:"document",source:{type:"base64",media_type:"application/pdf",data:d.b64}});});
    const I=ideas(oid).map(it=>JSON.stringify(String(it.name||"")));
    content.push({type:"text",text:RC_PROMPT+(I.length?"\nHer present ideas (name a line's idea ONLY when it is clearly that item): "+I.join("; "):"\nShe has no ideas on her list — idea is always null.")});
    const resp=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",
      headers:{"content-type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify({model:"claude-sonnet-5",max_tokens:8000,messages:[{role:"user",content}]})});
    if(!resp.ok){const t=await resp.text();throw new Error("Claude "+resp.status+" — "+String(t).slice(0,120));}
    const data=await resp.json();
    if(data.stop_reason==="max_tokens")throw new Error("That receipt came back incomplete — try again, or fewer photos at a time.");
    const txt=(data.content||[]).filter(b=>b&&b.type==="text").map(b=>b.text).join(""),js=firstJson(txt);
    if(js==null)throw new Error("Claude didn't send back a receipt — try a clearer photo.");
    let d;try{d=JSON.parse(js);}catch(pe){throw new Error("Claude's answer didn't come out readable — try again.");}
    rcptLoad(f,d,oid);
    f.msg=f.rows.length?"✓ Read "+f.rows.length+" line"+(f.rows.length===1?"":"s")+" — say who each is for, then Save.":"Claude found no lines — type them in below, or just the total.";
  }catch(e){f.msg=String(e&&e.message||e);}
  f.busy=false;if(gfEdit===E)gfDraw();
}
function shrinkTo(file,max,q){return new Promise((res,rej)=>{const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{try{const r=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",q));}catch(e){rej(e);}};
  img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Couldn't read a photo."));};img.src=url;});}
async function shrink(file){let out=await shrinkTo(file,1600,0.78);if(out.length>420000)out=await shrinkTo(file,1280,0.65);return out;}   // msgShrink's sizes
function readUrl(file){return new Promise((res,rej)=>{const rd=new FileReader();rd.onload=()=>res(String(rd.result||""));rd.onerror=()=>rej(new Error("Couldn't open that file."));rd.readAsDataURL(file);});}
async function gfRcptPick(input){
  const E=gfEdit;if(!E||E.kind!=="rcpt")return;const f=E.form,files=[].slice.call((input&&input.files)||[]);try{input.value="";}catch(e){}
  const room=RC_MAX-f.files.length;f.msg=files.length>room?"Only "+RC_MAX+" fit on one receipt — the first "+Math.max(0,room)+" were added.":"";f.adding=true;gfDraw();
  for(const x of files.slice(0,Math.max(0,room))){
    try{if(/pdf/i.test(x.type||"")||/\.pdf$/i.test(x.name||"")){if(x.size>RC_PDF_MAX){f.msg="That PDF is too big to keep (over 4 MB) — a screenshot of the order page works too.";continue;}f.files.push({url:await readUrl(x),pdf:true});}
      else f.files.push({url:await shrink(x),pdf:false});}catch(e){f.msg="One file couldn't be read — try a different one.";}
  }
  f.adding=false;if(gfEdit===E)gfDraw();
}
function rcF(){return gfEdit&&gfEdit.kind==="rcpt"?gfEdit.form:null;}
function rcR(i){const f=rcF();return f&&f.rows[i];}
function gfRcptNew(){if(!curOcc())return;gfEdit={kind:"rcpt",id:null,form:{files:[],store:"",iso:today(),orderNo:"",total:"",tax:"",discount:"",returnBy:"",status:"here",statusSet:false,rows:[],read:false,busy:false,adding:false,msg:""}};gfDraw();}
function gfRcptDrop(i){const f=rcF();if(!f)return;f.files.splice(i,1);gfDraw();}
function gfRcSet(i,k,v){const r=rcR(i);if(r)r[k]=v;}
function gfRcPid(i,pid){const r=rcR(i);if(!r)return;r.nog=false;const j=r.pids.indexOf(pid);if(j>=0)r.pids.splice(j,1);else r.pids.push(pid);gfDraw();}
function gfRcNone(i){const r=rcR(i);if(!r)return;r.pids=[];r.nog=false;gfDraw();}
function gfRcNog(i){const r=rcR(i);if(!r)return;r.nog=!r.nog;if(r.nog){r.pids=[];r.useIdea=false;}gfDraw();}
function gfRcSec(i,sid){const r=rcR(i);if(r)r.sec=sid;gfDraw();}
function gfRcUseIdea(i){const r=rcR(i);if(!r||!r.idea)return;r.useIdea=!r.useIdea;if(r.useIdea)r.nog=false;gfDraw();}
function gfRcIdea(i,iid){const f=rcF(),r=rcR(i);if(!r)return;f.rows.forEach((o,j)=>{if(j!==i&&iid&&o.idea===iid){o.idea=null;o.useIdea=false;}});r.idea=iid||null;r.useIdea=!!iid;if(iid)r.nog=false;gfDraw();}
function gfRcTaxed(i){const r=rcR(i);if(!r)return;r.taxed=r.taxed===false?true:false;gfDraw();}   // RCPTTAX: tap "+ tax" / "no tax" to flip it
function gfRcRedraw(){if(rcF())gfDraw();}
function gfRcAdd(){const f=rcF();if(!f)return;f.rows.push(rcRow(curOcc(),"",null));gfDraw();}
function gfRcDel(i){const f=rcF();if(!f)return;f.rows.splice(i,1);gfDraw();}
function gfRcStatus(s){const f=rcF();if(!f)return;f.status=s;f.statusSet=true;gfDraw();}
function rcptSheet(){
  const f=gfEdit.form,oid=curOcc(),o=occ(oid),S=secsOf(o),key=claudeKey(),I=ideas(oid);
  let h='<div class="gf-form"><div class="gf-f wide"><span>📸 Photos of the receipt, or a PDF / screenshot of the order ('+f.files.length+' of '+RC_MAX+')</span><div class="gf-rcph">'+
    f.files.map((x,i)=>'<div class="gf-rcth">'+(x.pdf?'<div class="gf-rcpdf">📄 PDF</div>':'<img src="'+esc(x.url)+'">')+'<button onclick="gfRcptDrop('+i+')">✕</button></div>').join("")+
    (f.files.length<RC_MAX?'<label class="gf-rcadd"><input type="file" accept="image/*,application/pdf,.pdf" multiple onchange="gfRcptPick(this)" style="display:none">'+(f.adding?'⏳':'＋ 📸')+'</label>':'')+'</div></div>';
  h+=key?'<div class="gf-f wide"><button class="gf-tool gf-save" style="align-self:flex-start"'+(f.busy||!f.files.length?' disabled':'')+' onclick="gfRcptRead()">'+(f.busy?'⏳ Reading…':'✨ Read it')+'</button></div>'
    :'<div class="gf-sub wide" style="color:#92400e;margin:0">No Claude key on this device, so it can\'t read the receipt — type the total (and the presents, if you like) below. The photos still save as proof for returns.</div>';
  if(f.msg)h+='<div class="gf-sub wide" style="margin:0;font-weight:700;color:'+(/^✓/.test(f.msg)?"#15803d":"#b45309")+'">'+esc(f.msg)+'</div>';
  h+=field("store","Store","e.g. Target")+field("iso","Date","","date")+field("total","Total $","","money")+field("tax","Tax $","","money")+field("discount","Order discount $","","money")+field("orderNo","Order #","optional")+field("returnBy","⏰ Return by","","date");
  if(f.rows.length){
    h+='<div class="gf-f wide"><span>These presents are…</span><div class="gf-picks">'+[["ordered","🛒 On the way"],["here","📦 Here"]].map(s=>'<button class="gf-pick'+(f.status===s[0]?" on":"")+'" onclick="gfRcStatus(\''+s[0]+'\')">'+s[1]+'</button>').join("")+'</div></div>';
    h+='<div class="gf-sub wide" style="margin:4px 0 0">Each line: who it\'s for (tap two or more = 🤝 shared), the section — or 🗄 no one yet, or ✕ not a gift.</div>';
  }
  const shares=rcTaxShares(f.rows,f.tax,f.discount),anyTax=num(f.tax)>0,dsh=rcDiscShares(f.rows,f.discount),anyDisc=num(f.discount)>0;   // RCPTTAX · RCPTDISC
  if(f.rows.length){const it=f.rows.reduce((a,r)=>a+(num(r.p)||0),0),calc=Math.round((it-(num(f.discount)||0)+(num(f.tax)||0))*100)/100,tot=num(f.total);   // RCPTDISC: does it add up?
    const okSum=tot==null||Math.abs(calc-tot)<=0.02;
    h+='<div class="gf-sub wide" style="margin:2px 0 0;font-weight:700;color:'+(okSum?'#15803d':'#b45309')+'">'+(okSum?'✓ ':'⚠ ')+'Items '+money(it)+(anyDisc?' − '+money(num(f.discount))+' off':'')+(anyTax?' + '+money(num(f.tax))+' tax':'')+' = '+money(calc)+(tot!=null?(okSum?' — matches the receipt':' — the receipt says '+money(tot)+'. Check the prices, the discount and the tax before you save.'):'')+'</div>';}
  f.rows.forEach((r,i)=>{
    const idea=r.idea&&(gfData.items||{})[r.idea];
    h+='<div class="gf-rcrow'+(r.nog?" nog":"")+'"><div style="display:flex;gap:6px;align-items:center"><input class="gf-in" value="'+esc(r.t)+'" placeholder="What is it?" oninput="gfRcSet('+i+',\'t\',this.value)">'+
      '<input class="gf-in" style="flex:none;width:76px" inputmode="decimal" value="'+esc(r.p)+'" placeholder="$" oninput="gfRcSet('+i+',\'p\',this.value)" onchange="gfRcRedraw()"><button class="gf-tool gf-mini" title="Take this line off" onclick="gfRcDel('+i+')">✕</button></div>';
    const pn=num(r.p),net=pn==null?null:Math.round((pn-(dsh[i]||0)+(shares[i]||0))*100)/100;   // RCPTNET: the real cost, shown before Save
    if(r.of||anyTax||anyDisc)h+='<div class="gf-im" style="margin-top:0">'+(r.of?chip("×"+r.of.split(" of ")[1]+" · "+r.of,"#0e7490"):'')+(pn!=null&&(anyDisc||anyTax)?'<span>'+money(pn)+'</span>':'')+(anyDisc&&dsh[i]?'<span style="color:#15803d;font-weight:700">− '+money(dsh[i])+' off</span>':'')+(anyTax?'<button class="gf-pick" style="padding:2px 9px;font-size:11px" onclick="gfRcTaxed('+i+')">'+(shares[i]?'+ '+money(shares[i])+' tax':'no tax')+'</button>':'')+(net!=null&&(anyDisc||anyTax)?'<span class="gf-rcnet">= '+money(net)+'</span>':'')+'</div>';   // RCPTTAX · RCPTDISC · RCPTNET
    if(idea)h+='<button class="gf-tick'+(r.useIdea?" on":"")+'" onclick="gfRcUseIdea('+i+')"><span class="gf-box">'+(r.useIdea?'✓':'')+'</span><span>💭 That\'s your idea <b>'+esc(idea.name)+'</b>'+(pidsOf(idea).length?' ('+esc(names(pidsOf(idea)))+')':'')+' — mark it bought</span></button>';
    if(!(r.useIdea&&idea)){
      h+='<div class="gf-picks">';groups().forEach(g=>{people().filter(p=>(p.group||"other")===g.id).forEach(p=>{const on=r.pids.indexOf(p.id)>=0;
        h+='<button class="gf-pick'+(on?" on":"")+'" style="'+(on?"background:"+esc(p.color||"#0f172a")+";border-color:"+esc(p.color||"#0f172a"):"")+'" onclick="gfRcPid('+i+',\''+esc(p.id)+'\')">'+esc(p.name)+'</button>';});});
      h+='<button class="gf-pick'+(!r.nog&&!r.pids.length?" on":"")+'" onclick="gfRcNone('+i+')">🗄 No one yet</button><button class="gf-pick'+(r.nog?" on":"")+'" onclick="gfRcNog('+i+')">✕ Not a gift</button>'+addpBtn(i)+'</div>';   // GIFTADDP
      if(!r.nog&&r.pids.length)h+='<div class="gf-picks">'+rcSecs(o,r).map(s=>'<button class="gf-pick'+(r.sec===s.id?" on":"")+'" onclick="gfRcSec('+i+',\''+esc(s.id)+'\')">'+esc((s.emoji||"")+" "+s.name)+'</button>').join("")+'</div>';
    }
    if(!r.nog&&I.length)h+='<select class="gf-sel" style="margin-top:6px" onchange="gfRcIdea('+i+',this.value)"><option value="">'+(r.idea?"Not one of my ideas":"Or it\'s one of my 💭 ideas…")+'</option>'+I.map(it=>'<option value="'+esc(it.id)+'"'+(it.id===r.idea?" selected":"")+'>'+esc(it.name)+(pidsOf(it).length?' — '+esc(names(pidsOf(it))):'')+'</option>').join("")+'</select>';
    h+='</div>';
  });
  h+='<div class="gf-f wide"><button class="gf-tool" style="align-self:flex-start" onclick="gfRcAdd()">＋ A line by hand</button></div>';
  return h+'</div>';
}
function rcptSave(){   // photos (own node) → the receipt (ONE set) → one set/update per present it made or marked bought
  const f=gfEdit.form,oid=curOcc();if(f.busy||f.adding){toast("Still reading — one moment");return false;}
  const rows=f.rows.filter(r=>String(r.t||"").trim()||num(r.p)!=null);
  if(rows.some(r=>!r.nog&&!(r.useIdea&&r.idea)&&!String(r.t||"").trim())){toast("Each present needs a name");return false;}
  if(!f.files.length&&!rows.length&&num(f.total)==null){toast("Add a photo or type the total");return false;}
  const rid=uid(),store=String(f.store||"").trim().slice(0,60),ord=String(f.orderNo||"").trim().slice(0,60),ret=isoOk(f.returnBy),status=f.status==="ordered"?"ordered":"here";
  if(f.files.length){const urls=f.files.map(x=>x.url);gfPhotos[rid]=urls;write("giftPhotos/"+rid,urls,"set");}
  const lines=[],todo=[],shares=rcTaxShares(rows,f.tax,f.discount),dsh=rcDiscShares(rows,f.discount),tax=num(f.tax),disc=num(f.discount)>0?num(f.discount):null;let made=0,bought=0;   // RCPTTAX · RCPTDISC
  rows.forEach((r,ri)=>{const t=String(r.t||"").trim().slice(0,140),p=num(r.p),sh=shares[ri]||0,ds=dsh[ri]||0,line={t};if(p!=null)line.p=p;if(ds)line.disc=ds;if(sh)line.tax=sh;
    if(!r.nog){const fill={status,rcpt:rid};if(p!=null)fill.paid=Math.round((p-ds+sh)*100)/100;if(ds)fill.disc=ds;if(sh)fill.tax=sh;if(store)fill.store=store;if(ret)fill.returnBy=ret;if(ord)fill.orderNo=ord;
      const idea=r.useIdea&&r.idea&&(gfData.items||{})[r.idea];
      if(idea){line.item=r.idea;moreTouched(idea.occ,pidsOf(idea));todo.push(()=>{Object.assign(idea,fill);write("gifts/items/"+r.idea,fill,"update");});bought++;}
      else{const iid=uid()+lines.length,pids=r.pids.slice(),rec=Object.assign({occ:oid,sec:r.sec||"",name:t,ts:Date.now()},fill);if(pids.length)rec.pids=pids;moreTouched(oid,pids);
        const pp=defaultPaper(pids,rec.sec,oid);if(pp)rec.paper=pp;line.item=iid;todo.push(()=>{node("items")[iid]=rec;write("gifts/items/"+iid,rec,"set");});made++;}}
    lines.push(line);});
  const sum=lines.reduce((a,l)=>a+(l.p||0),0)-(disc||0)+(tax||0),total=num(f.total)!=null?num(f.total):(lines.some(l=>l.p!=null)?Math.round(sum*100)/100:null);
  const rec={store,iso:isoOk(f.iso)||today(),lines,photoCount:f.files.length,occ:oid,ts:Date.now()};if(total!=null)rec.total=total;if(tax)rec.tax=tax;if(disc)rec.discount=disc;if(ord)rec.orderNo=ord;if(ret)rec.returnBy=ret;
  node("receipts")[rid]=rec;write("gifts/receipts/"+rid,rec,"set");todo.forEach(fn=>fn());
  log("🧾 Receipt: "+(store||"a store")+(total!=null?" "+money(total):"")+(made?" · "+made+" new present"+(made===1?"":"s"):"")+(bought?" · "+bought+" idea"+(bought===1?"":"s")+" bought":""));
  gfView="receipts";gfRcOpen=rid;return true;
}
// RCPTFIX_START (her ask + "Yes, build it" 2026-12-13: "the receipt I uploaded shows everything I got, but it didn't show the price …
// is there a way that we could … edit the amount of price where it will still then calculate? … 11 mixed tiles, so it evenly should
// have distributed … if not, I'm going to have to erase them all"): ✏️ Fix prices on a saved receipt.
//   · ⚖️ Split evenly (default when no present on it has a price): what she paid in all for the receipt's presents → each present the
//     same, leftover cents to the first ones so it adds up exactly. Lines that aren't a gift keep their own price (counted in the total).
//   · ✏️ Price per line: each line's price + tax + discount, shared out exactly like a new receipt (rcDiscShares / rcTaxShares).
// Save = ONE update on gifts/receipts/<rid> {lines,total,tax,discount} + ONE update per present on it {paid,tax,disc}. Nothing else.
function rfixRows(r){const I=gfData.items||{};return (r.lines||[]).map((l,i)=>l?{i,t:l.t||"",item:l.item&&I[l.item]?l.item:null,p:l.p!=null?String(l.p):"",taxed:l.taxed}:null).filter(Boolean);}
function gfRcptFix(rid){const r=(gfData.receipts||{})[rid];if(!r)return;const rows=rfixRows(r);
  if(!rows.some(x=>x.item)){toast("No presents on this receipt to price");return;}
  const priced=rows.some(x=>x.item&&x.p!=="");
  gfEdit={kind:"rfix",id:rid,form:{rid,mode:priced?"line":"even",total:r.total!=null&&!priced?String(r.total):"",rows,tax:r.tax!=null?String(r.tax):"",discount:r.discount!=null?String(r.discount):""}};gfDraw();}
function rfixCalc(f){   // → {ok,msg,lines:[{i,item?,p,disc?,tax?,paid?}],total}
  const G=f.rows.filter(x=>x.item),N=f.rows.filter(x=>!x.item);
  if(f.mode==="even"){const T=num(f.total);if(T==null||T<0)return {ok:false,msg:"Type what you paid for "+(G.length===1?"the present":"the "+G.length+" presents")};
    const c=Math.round(T*100),each=Math.floor(c/G.length),extra=c-each*G.length,out=[];
    G.forEach((x,k)=>{const v=(each+(k<extra?1:0))/100;out.push({i:x.i,item:x.item,p:v,paid:v});});
    let other=0;N.forEach(x=>{const v=num(x.p);if(v!=null){out.push({i:x.i,p:v});other+=v;}});
    return {ok:true,lines:out,total:Math.round((T+other)*100)/100};}
  const bad=f.rows.find(x=>String(x.p).trim()&&num(x.p)==null);if(bad)return {ok:false,msg:"“"+bad.t+"” needs a number"};
  if(G.some(x=>!String(x.p).trim()))return {ok:false,msg:"Every present needs a price (or use ⚖️ Split evenly)"};
  const rows=f.rows.map(x=>({p:x.p,taxed:x.taxed})),D=rcDiscShares(rows,f.discount),X=rcTaxShares(rows,f.tax,f.discount);
  const out=f.rows.map((x,k)=>{const p=num(x.p);if(p==null)return null;const o={i:x.i,p};if(x.item)o.item=x.item;if(D[k])o.disc=D[k];if(X[k])o.tax=X[k];if(x.item)o.paid=Math.round((p-(D[k]||0)+(X[k]||0))*100)/100;return o;}).filter(Boolean);
  const sum=out.reduce((a,o)=>a+o.p,0)-(num(f.discount)>0?num(f.discount):0)+(num(f.tax)||0);
  return {ok:true,lines:out,total:Math.round(sum*100)/100};}
function rfixPrev(f){const C=rfixCalc(f);if(!C.ok)return '<div class="gf-sub" style="color:#b45309">'+esc(C.msg)+'</div>';
  const I=gfData.items||{};
  return '<div class="gf-sub" style="margin-bottom:4px">What each present will say it cost:</div>'+C.lines.filter(o=>o.item).map(o=>{const it=I[o.item]||{},was=ownPaid(o.item);   // GIFTOWN
    return '<div class="gf-rfx"><span><b>'+esc(it.name||"")+'</b> <span class="gf-pc">'+esc(pidsOf(it).length?ownNames(o.item):"🗄 no one yet")+'</span></span><span class="gf-amt">'+money(o.paid)+(was!=null&&Math.abs(was-o.paid)>0.004?'<small> (was '+money(was)+')</small>':'')+'</span></div>';}).join("")+
    '<div class="gf-rfx" style="border-top:1.5px solid #e2e8f0;font-weight:800"><span>Receipt total</span><span class="gf-amt">'+money(C.total)+'</span></div>';}
function gfRfixIn(k,i,v){if(!gfEdit||gfEdit.kind!=="rfix")return;const f=gfEdit.form;if(i==null)f[k]=v;else{const x=f.rows.find(r=>r.i===i);if(x)x.p=v;}
  const el=typeof document!=="undefined"&&document.getElementById&&document.getElementById("gf-rfix-prev");if(el)el.innerHTML=rfixPrev(f);}
function rfixSheet(){const f=gfEdit.form,G=f.rows.filter(x=>x.item),r=(gfData.receipts||{})[f.rid]||{};
  let h='<div class="gf-sub" style="margin-bottom:8px">🧾 '+esc(r.store||"Receipt")+(r.iso?' · '+esc(shortDate(r.iso)):'')+' · '+G.length+' present'+(G.length===1?'':'s')+'</div>';
  h+='<div class="gf-acts" style="margin-bottom:8px"><button class="gf-tool'+(f.mode==="even"?' gf-save':'')+'" onclick="gfSetDraw(\'mode\',\'even\')">⚖️ Split evenly</button><button class="gf-tool'+(f.mode==="line"?' gf-save':'')+'" onclick="gfSetDraw(\'mode\',\'line\')">✏️ Price per line</button></div>';
  h+='<div class="gf-form">';
  if(f.mode==="even")h+='<label class="gf-f"><span>What you paid for '+(G.length===1?'the present':'these '+G.length+' presents')+' (with shipping &amp; tax)</span><input inputmode="decimal" value="'+esc(f.total)+'" placeholder="e.g. 187.00" oninput="gfRfixIn(\'total\',null,this.value)"></label>';
  else{f.rows.forEach(x=>{h+='<label class="gf-f"><span>'+esc(x.t||"(no name)")+(x.item?'':' <i style="color:#94a3b8">· not a gift</i>')+'</span><input inputmode="decimal" value="'+esc(x.p)+'" placeholder="price" oninput="gfRfixIn(\'p\','+x.i+',this.value)"></label>';});
    h+='<label class="gf-f"><span>Discount (optional)</span><input inputmode="decimal" value="'+esc(f.discount)+'" oninput="gfRfixIn(\'discount\',null,this.value)"></label>'+
       '<label class="gf-f"><span>Tax (optional)</span><input inputmode="decimal" value="'+esc(f.tax)+'" oninput="gfRfixIn(\'tax\',null,this.value)"></label>';}
  return h+'</div><div id="gf-rfix-prev" style="margin-top:10px">'+rfixPrev(f)+'</div>';}
function rfixSave(f){const C=rfixCalc(f);if(!C.ok){toast(C.msg);return false;}
  const r=(gfData.receipts||{})[f.rid];if(!r)return false;const I=gfData.items||{};
  const lines=(r.lines||[]).map(l=>l?Object.assign({},l):l),by={};C.lines.forEach(o=>{by[o.i]=o;});
  lines.forEach((l,i)=>{if(!l)return;delete l.disc;delete l.tax;const o=by[i];if(o){l.p=o.p;if(o.disc)l.disc=o.disc;if(o.tax)l.tax=o.tax;}else if(f.mode==="line")delete l.p;});
  const even=f.mode==="even",tax=even?null:(num(f.tax)||null),disc=even?null:(num(f.discount)>0?num(f.discount):null);
  const up={lines,total:C.total,tax,discount:disc};
  Object.keys(up).forEach(k=>{if(up[k]==null)delete r[k];else r[k]=up[k];});write("gifts/receipts/"+f.rid,up,"update");
  let n=0;C.lines.forEach(o=>{if(!o.item||!I[o.item])return;const iu={paid:o.paid,tax:o.tax||null,disc:o.disc||null};const by=ownPriced(o.item,iu);   // GIFTOWN
    Object.keys(by).forEach(id=>{const it=I[id],u=by[id];Object.keys(u).forEach(k=>{if(u[k]==null)delete it[k];else it[k]=u[k];});write("gifts/items/"+id,u,"update");});n++;});
  log("🧾 Fixed prices: "+(r.store||"a receipt")+" "+money(C.total)+" · "+n+" present"+(n===1?"":"s")+(even?" (split evenly)":""));
  return true;}
// RCPTFIX_END
function rcpts(oid){
  const R=gfData.receipts||{},I=gfData.items||{},t=today(),open=r=>r.returnBy&&r.returnBy>=t;
  return Object.keys(R).map(id=>Object.assign({id},R[id])).filter(r=>r.occ===oid||(r.lines||[]).some(l=>l&&l.item&&I[l.item]&&I[l.item].occ===oid))
    .sort((a,b)=>(open(b)?1:0)-(open(a)?1:0)||(open(a)?String(a.returnBy).localeCompare(String(b.returnBy)):String(b.iso||"").localeCompare(String(a.iso||"")))||(b.ts||0)-(a.ts||0));
}
function retChip(iso,label){if(!iso)return "";const t=today();if(iso<t)return '<span style="color:#94a3b8">⏰ return window closed</span>';
  const d=Math.round((new Date(iso+"T12:00:00")-new Date(t+"T12:00:00"))/864e5);return d<=7?chip("⏰ "+(label||"return by")+" "+shortDate(iso)+(d===0?" — today":" — "+d+" day"+(d===1?"":"s")),"#d97706"):'<span>⏰ '+esc((label||"return by")+" "+shortDate(iso))+'</span>';}
function rcptChip(it){if(!it.rcpt)return "";return '<span>🧾 receipt</span>'+(it.returnBy&&live(it)&&it.status!=="given"?retChip(it.returnBy):"");}
function gfRcptToggle(rid){
  gfRcOpen=gfRcOpen===rid?null:rid;const r=(gfData.receipts||{})[rid];
  if(gfRcOpen&&r)rcptPhotoLoad(rid);
  gfDraw();
}
function rcptPhotoLoad(rid){   // read once a visit: she opened the receipt, or (GIFTORDER) a present that came from it
  const r=(gfData.receipts||{})[rid];if(!r||!r.photoCount||(gfPhotos[rid]&&gfPhotos[rid]!=="err"))return;
  if(typeof db==="undefined"||!db){gfPhotos[rid]="err";return;}
  const done=v=>{gfPhotos[rid]=v;if(!gfEdit||orderOpenOn(rid))gfDraw();};
  gfPhotos[rid]="loading";db.ref("giftPhotos/"+rid).once("value").then(s=>done([].concat(s.val()||[]).filter(Boolean))).catch(()=>done("err"));
}
function gfRcptPdf(rid,i){const u=(gfPhotos[rid]||[])[i];if(!u)return;try{fetch(u).then(r=>r.blob()).then(b=>{window.open(URL.createObjectURL(b),"_blank");});}catch(e){}}
function rcptPhotos(r){
  const P=gfPhotos[r.id];if(!r.photoCount)return '<div class="gf-sub" style="margin:4px 0">No photos — typed in by hand.</div>';
  if(P==="loading"||!P)return '<div class="gf-sub" style="margin:4px 0">Loading '+r.photoCount+' photo'+(r.photoCount===1?'':'s')+'…</div>';
  if(P==="err"||!P.length)return '<div class="gf-sub" style="margin:4px 0">The photos couldn\'t load right now.</div>';
  return '<div class="gf-rcbig">'+P.map((u,i)=>/^data:application\/pdf/.test(u)?'<button class="gf-tool" onclick="gfRcptPdf(\''+esc(r.id)+'\','+i+')">📄 Open the PDF</button>':'<img src="'+esc(u)+'">').join("")+'</div>';
}
function rcptView(o){
  const L=rcpts(o.id),I=gfData.items||{};
  let h=intro("Every receipt for "+esc(o.name)+" — the ones whose return window closes soonest on top. Tap one for its photos and lines.");
  h+='<div class="gf-acts" style="margin-bottom:10px"><button class="gf-tool gf-save" onclick="gfRcptNew()">📸 Add a receipt</button></div>';
  if(!L.length)return h+'<div class="gf-card"><div class="gf-empty">No receipts yet. Snap one (or pick an Amazon order PDF) and Claude fills in what you paid.</div></div>';
  L.forEach(r=>{const on=gfRcOpen===r.id,its=(r.lines||[]).map(l=>l&&l.item&&I[l.item]).filter(Boolean);
    h+='<div class="gf-card"><button class="gf-prow" style="border:none;padding:10px 14px" onclick="gfRcptToggle(\''+esc(r.id)+'\')"><span style="font-size:20px">🧾</span><span class="gf-pn">'+esc(r.store||"Receipt")+
      '<span class="gf-pc">'+esc(shortDate(r.iso))+(r.orderNo?' · #'+esc(r.orderNo):'')+' · '+(its.length?its.map(it=>esc(it.name)).join(", "):'no presents')+'</span><span class="gf-im" style="margin-top:2px">'+retChip(r.returnBy)+'</span></span>'+
      '<span class="gf-amt">'+(r.total!=null?money(r.total):'—')+'</span></button>';
    if(on){h+='<div class="gf-bd"><div class="gf-acts" style="margin:0 0 6px"><button class="gf-tool" onclick="gfRcptFix(\''+esc(r.id)+'\')">✏️ Fix prices</button>'+orderBtn(orderUrlFor(r))+'</div>'+rcptPhotos(r)+(r.lines||[]).map(l=>{const it=l&&l.item&&I[l.item];if(!l)return "";
        const where=it?(pidsOf(it).length?names(pidsOf(it)):"🗄 no one yet")+(((o.secs||{})[it.sec]||{}).name?" · "+((o.secs||{})[it.sec].emoji||"")+" "+o.secs[it.sec].name:""):(l.item?"present deleted":"✕ not a gift");
        return '<div class="gf-rcline">'+(it?'<button class="gf-ib" onclick="gfEditItem(\''+esc(l.item)+'\')"><b>'+esc(l.t)+'</b>':'<span style="flex:1;color:#94a3b8">'+esc(l.t))+'<span class="gf-pc">'+esc(where)+'</span>'+(it?'</button>':'</span>')+'<span class="gf-amt">'+(l.p!=null&&(l.disc||l.tax)?money(Math.round((l.p-(l.disc||0)+(l.tax||0))*100)/100)+'<small> ('+money(l.p)+(l.disc?' − '+money(l.disc)+' off':'')+(l.tax?' + '+money(l.tax)+' tax':'')+')</small>':(l.p!=null?money(l.p):''))+'</span></div>';}).join("")+'</div>';}
    h+='</div>';});
  return h;
}
const RC_CSS=`
.gf-rcph{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.gf-rcth{position:relative;width:64px;height:64px;border-radius:9px;overflow:hidden;border:1.5px solid var(--border)}
.gf-rcth img{width:100%;height:100%;object-fit:cover;display:block}
.gf-rcth button{position:absolute;top:2px;right:2px;border:none;border-radius:99px;width:20px;height:20px;font-size:10px;background:rgba(15,23,42,.7);color:#fff;cursor:pointer;padding:0}
.gf-rcpdf{display:flex;align-items:center;justify-content:center;height:100%;font-size:12px;font-weight:800;color:#b91c1c;background:#fef2f2}
.gf-rcadd{display:flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:9px;border:1.5px dashed #94a3b8;font-size:13px;font-weight:800;color:#334155;cursor:pointer;background:#f8fafc}
.gf-rcrow{grid-column:1/-1;border:1.5px solid var(--border);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:6px;min-width:0}
.gf-rcrow.nog{opacity:.6;background:#f8fafc}
.gf-rcrow .gf-in{min-width:0}
.gf-rcrow .gf-tick{border-top:none;padding:2px 0}
.gf-rcrow .gf-tick.on span:last-child{color:#0f172a;text-decoration:none}
.gf-rfx{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:5px 0;border-top:1px solid #f1f5f9;font-size:13px}
.gf-rcbig{display:flex;flex-direction:column;gap:8px;margin:4px 0 8px}
.gf-rcbig img{width:100%;border-radius:8px;border:1px solid #e2e8f0}
.gf-kind{flex:1;text-align:center;border:1.5px dashed var(--border);border-radius:10px;padding:6px 2px;font-size:11px;font-weight:700;color:#94a3b8}
.gf-kind.on{border-style:solid;border-color:#7c3aed;color:#5b21b6;background:#f5f3ff}
.gf-kind b{display:block;font-size:14px}
.gf-rcnet{font-weight:900;color:#0f172a;font-size:12.5px}
.gf-rcline{display:flex;align-items:center;gap:8px;border-top:1px solid #f1f5f9;padding:7px 0;font-size:13px}
.gf-rcline .gf-pc{display:block;font-weight:500;font-size:11.5px;color:#64748b}
`;
Object.assign(window,{gfRcTaxed,gfRcRedraw,gfRcptNew,gfRcptPick,gfRcptDrop,gfRcptRead,gfRcSet,gfRcPid,gfRcNone,gfRcNog,gfRcSec,gfRcUseIdea,gfRcIdea,gfRcAdd,gfRcDel,gfRcStatus,gfRcptToggle,gfRcptPdf});
const RC_TEST={discShares:rcDiscShares,taxShares:rcTaxShares,split:rcSplit,load:rcptLoad,prompt:RC_PROMPT,firstJson,matchIdea,ideas,rcpts,photos:gfPhotos,open:()=>gfRcOpen,addFile:(url,pdf)=>{const f=rcF();if(f)f.files.push({url,pdf:!!pdf});}};
// GIFTS_RCPT_END

// GIFTS_OCC_START — any occasion + history + birthdays, slice 6 (her ask 2026-11-20: "being able to pick other things besides
// Christmas, like birthdays"; plan §3.2 "old occasions are kept (closed), never deleted — that is how 'what did we give Grandma last
// year?' works" + §4 slice 6 "a person's birthday → 'Lucy turns 9 in 30 days — start her list?'; close an occasion; 'last year'
// strip on each person; sizes").
//   · A birthday is about ONE person: gifts/occasions/<oid>.for = <pid>, picked with the person chips when it's made (the name fills
//     in "<name>'s birthday <year>" and the date from their birthday, next one coming). Its People view puts that person first and
//     open — presents, budget, ＋ Present — and folds everyone else under "Others giving or getting" (closed until she opens it).
//   · 🎂 nudge at the top of Gifts: a person whose birthday is within 30 days and who has no occasion for it yet. NOTHING is written
//     until she taps it; the tap = ONE set of the birthday occasion (with for). Age only when the birth year is known.
//   · 🕰 Last time on a person's page: their presents from earlier occasions of the same kind (and their last birthday), newest
//     first, 8 at most — read-only.
//   · gifts/people/<pid>.sizes — saved in the person's ONE update, shown on their page.
//   · 📜 Past lists each closed occasion with what was paid and how many presents; reopening = ✏️, untick Done.
const OCC_DAYS=30, OCC_PAST_MAX=8;
let gfOthersOpen=null;   // the birthday occasion whose "Others giving or getting" is unfolded (closed by default)
function pad2(n){return String(n).padStart(2,"0");}
function bdayOn(m,d,y){if(m===2&&d===29&&!(y%4===0&&(y%100!==0||y%400===0)))d=28;return y+"-"+pad2(m)+"-"+pad2(d);}
function nextBday(b,from){   // "YYYY-MM-DD" (or "--MM-DD" / "MM-DD" with no year) → the next one on or after `from`
  const m=/^(?:(\d{4})-|--)?(\d{1,2})-(\d{1,2})$/.exec(String(b||"").trim());if(!m)return null;
  const mo=+m[2],da=+m[3];if(mo<1||mo>12||da<1||da>31)return null;from=from||today();
  let y=+from.slice(0,4),iso=bdayOn(mo,da,y);if(iso<from)iso=bdayOn(mo,da,++y);
  const by=m[1]?+m[1]:0,age=by>=1900&&y-by>=1?y-by:null;
  return {iso,year:y,age,days:Math.round((new Date(iso+"T12:00:00")-new Date(from+"T12:00:00"))/864e5)};
}
function bdayName(p,year){return String((p&&p.name)||"").trim()+"'s birthday "+year;}
function bdayOcc(pid,iso){const t=today();return occs().find(o=>o.kind==="birthday"&&o.for===pid&&(o.date===iso||(!o.closed&&String(o.date||"")>=t)))||null;}
function nudges(){
  return people().filter(p=>p.birthday).map(p=>({p,nb:nextBday(p.birthday)})).filter(x=>x.nb&&x.nb.days<=OCC_DAYS&&!bdayOcc(x.p.id,x.nb.iso))
    .sort((a,b)=>a.nb.days-b.nb.days||String(a.p.name).localeCompare(String(b.p.name)));
}
function whenTxt(d){return d===0?"today":d===1?"tomorrow":"in "+d+" days";}
function bdayNudges(){
  return nudges().map(x=>{const p=x.p,nb=x.nb;
    return '<div class="gf-card gf-nudge"><button class="gf-prow" onclick="gfBdayStart(\''+esc(p.id)+'\')"><span style="font-size:22px">🎂</span><span class="gf-pn">'+
      esc(p.name)+(nb.age!=null?' turns '+nb.age:"'s birthday is")+' on '+esc(shortDate(nb.iso))+' — start their list?<span class="gf-pc">'+whenTxt(nb.days)+' · one tap makes '+esc(bdayName(p,nb.year))+'</span></span>'+
      '<span class="gf-tool">Start</span></button></div>';}).join("");
}
function gfBdayStart(pid){
  const p=person(pid),nb=p&&nextBday(p.birthday);if(!nb)return;
  const have=bdayOcc(pid,nb.iso);if(have)return gfPickOcc(have.id);
  gfStartOcc("birthday",bdayName(p,nb.year),nb.iso,{for:pid});
}
function occExtra(f){const x={},b=num(f.budget);if(f.kind==="birthday"&&f.for)x.for=f.for;if(b!=null)x.budget=b;return x;}
function occAuto(f){   // a new birthday with its person picked: name + date fill in until she types her own
  if(f.id||f.kind!=="birthday"||!f.for)return;const p=person(f.for);if(!p)return;
  const nb=nextBday(p.birthday);if(nb&&(f.autoDate||!f.date)){f.date=nb.iso;f.autoDate=true;}
  if(f.autoName||!f.name){f.name=bdayName(p,(f.date||today()).slice(0,4));f.autoName=true;}
}
function occForPicker(f){
  if(f.kind!=="birthday")return "";
  return '<div class="gf-f wide"><span>Whose birthday?</span><div class="gf-picks">'+people().map(p=>{const on=f.for===p.id;
    return '<button class="gf-pick'+(on?" on":"")+'" style="'+(on?"background:"+esc(p.color||"#0f172a")+";border-color:"+esc(p.color||"#0f172a"):"")+'" onclick="gfOccFor(\''+esc(p.id)+'\')">'+esc(p.name)+(p.birthday?' 🎂':'')+'</button>';}).join("")+'</div></div>';
}
function gfOccFor(pid){if(!gfEdit||gfEdit.kind!=="occ")return;const f=gfEdit.form;f.for=f.for===pid?null:pid;occAuto(f);gfDraw();}
function occStar(o){return o&&o.kind==="birthday"&&o.for&&people().some(p=>p.id===o.for)?o.for:null;}
function starCard(o,pid){
  const p=person(pid),T=personTot(o.id,pid),S=secsFor(o,[pid]),ord=s=>{const i=S.findIndex(x=>x.id===s);return i<0?99:i;};
  const mine=items(o.id).filter(it=>pidsOf(it).indexOf(pid)>=0).sort((a,b)=>ord(a.sec)-ord(b.sec)||(a.ts||0)-(b.ts||0));
  const nb=nextBday(p.birthday,o.date||today());
  let h='<div class="gf-card"><div class="gf-hd" style="background:'+esc(p.color||"#475569")+'"><span>🎂 '+esc(p.name)+(nb&&nb.age!=null&&nb.iso===o.date?' · turns '+nb.age:'')+'</span>'+
    '<button class="gf-tool gf-hdb" onclick="gfOpenPerson(\''+esc(pid)+'\')">Their page →</button></div><div class="gf-bd">'+bar(T)+'<div class="gf-line">'+sumLine(T)+'</div>'+
    (p.sizes?'<div class="gf-line">👕 '+esc(p.sizes)+'</div>':'')+
    '<div class="gf-acts" style="margin:6px 0 8px"><button class="gf-tool" onclick="gfNewItem(\''+esc(pid)+'\','+(S[0]?'\''+esc(S[0].id)+'\'':'null')+')">＋ Present</button><button class="gf-tool" onclick="gfBudget(\''+esc(pid)+'\')">💲 Budget</button>'+moreBtn(curOcc(),pid)+'</div>';
  h+=mine.length?mine.map(it=>itemRow(it,pid)).join(""):'<div class="gf-empty">Nothing on their list yet.</div>';
  return h+'</div></div>';
}
function othersBtn(o,pid){
  const n=items(o.id).filter(it=>pidsOf(it).some(x=>x!==pid)).length,on=gfOthersOpen===o.id;
  return '<button class="gf-tool gf-others" onclick="gfOthers()">'+(on?'▾':'▸')+' Others giving or getting'+(n?' · '+n+' present'+(n===1?'':'s'):'')+'</button>';
}
function gfOthers(){const oid=curOcc();gfOthersOpen=gfOthersOpen===oid?null:oid;gfDraw();}
function pastGifts(o,pid){   // their presents from earlier occasions of the same kind + their last birthday, newest first
  const t=today(),d=String(o.date||t),ref=d<t?d:t,before=x=>x&&x.id!==o.id&&String(x.date||"")<ref;   // already happened: before this occasion AND before today
  const lastB=occs().filter(x=>before(x)&&x.kind==="birthday"&&x.for===pid).pop();
  const O={};occs().forEach(x=>{if(before(x)&&(x.kind===o.kind||(lastB&&x.id===lastB.id)))O[x.id]=x;});
  return items().filter(it=>O[it.occ]&&pidsOf(it).indexOf(pid)>=0&&["idea","dropped"].indexOf(it.status||"idea")<0)
    .sort((a,b)=>String(O[b.occ].date||"").localeCompare(String(O[a.occ].date||""))||(b.ts||0)-(a.ts||0)).slice(0,OCC_PAST_MAX)
    .map(it=>({id:it.id,name:it.name,paid:num(it.paid),status:forPid(it,pid).status||"idea",occ:O[it.occ].name,shared:pidsOf(it).length>1}));
}
function lastTime(o,pid){
  const L=pastGifts(o,pid);if(!L.length)return "";
  return '<div class="gf-card"><div class="gf-ghd"><span>🕰 Last time</span><span class="gf-gsum">'+L.length+'</span></div><div class="gf-bd">'+L.map(r=>{const s=st(r.status);
    return '<div class="gf-past"><span class="gf-pn">'+esc(r.name)+'<span class="gf-pc">'+esc(r.occ)+(r.shared?' · 🤝 shared':'')+' · '+esc(s[1])+'</span></span><span class="gf-amt">'+(r.paid!=null?money(r.paid):'—')+'</span></div>';}).join("")+'</div></div>';
}
function pastLabel(o){const T=occTot(o.id);return o.name+" — "+money(T.paid)+" paid · "+T.count+" present"+(T.count===1?"":"s");}
const OCC_CSS=`
.gf-nudge{border:2px solid #f9a8d4;box-shadow:none}
.gf-nudge .gf-prow{border-top:none;padding:10px 12px}
.gf-nudge .gf-tool{background:#be185d;color:#fff;border-color:#be185d}
.gf-others{display:block;width:100%;text-align:left;margin:0 0 10px;padding:9px 12px;color:#475569}
.gf-past{display:flex;align-items:center;gap:8px;border-top:1px solid #f1f5f9;padding:7px 0}
.gf-past .gf-pn{font-size:13px;font-weight:700}
`;
Object.assign(window,{gfBdayStart,gfOccFor,gfOthers});
const OCC_TEST={nextBday,nudges,pastGifts,occStar,bdayName,pastLabel,othersOpen:()=>gfOthersOpen};
// GIFTS_OCC_END

// GIFTS_DAD_START — 👨 Dad sharing (her answer 2026-11-20 to "Who can see the gift list?": "dad can too if given permission from
// mom and that can be per person per holiday etc"; plan §5 answer 1. She never picked look-only or edit, so Mom picks per share:
// off · 👀 look · ✏️ edit).
// MOM'S SIDE (inside Gifts, Mom only as always):
//   · a person's page: 👨 Share with Dad — Off · 👀 Look · ✏️ Edit, for THIS holiday.   gifts/share/<oid>/<pid> = "look" | "edit"
//     (absent = off) — ONE targeted set / remove per person. A new holiday starts with nothing shared.
//   · a group card: the same three buttons set everyone in the group — one write EACH, only for the people whose share changes.
//   · the occasion card: "👨 Dad sees: <name> (edit), <name> (look)".
//   · "👨 This person is Dad" tick on a person who isn't a kid: gifts/people/<pid>.isDad (ONE update). That person can never be
//     shared (ticking it takes his shares away, one remove each), and a present whose pids include him NEVER renders on Dad's side,
//     whatever else is shared. One Dad at a time (ticking another unticks the first).
//   · giftShare/<oid> = true — its OWN top node (the giftPhotos pattern), no names: "something is shared for this holiday". Written
//     only when a holiday goes from nothing shared to something (set) or back (remove). It is all index.html reads to decide whether
//     Dad's Day shows "🎁 Gifts 🔒" — index.html still never reads gifts/.
// DAD'S SIDE (Dad's Day ▸ 🎁 Gifts → window.renderGiftsDad, drawn by this block only):
//   · THE SECRET: nothing under gifts/ is read until Dad's code has been typed THIS visit — index.html's giftDadOpen() (dadPinOk at
//     its lock screen; his ?kiosk=dad link alone is never enough, nor are his 🔒 Dad's controls). renderGiftsDad draws nothing and
//     starts no listener without it. Leaving the page, the screen sleeping, or 5 quiet minutes locks it again (index.html) and
//     gfDadLock() then stops the gifts/ listener and drops the data from this device's memory (unless Mom is using this device).
//   · he sees ONLY the holidays with someone shared, ONLY those people, ONLY their presents for that holiday: name, status,
//     planned / paid, 📍 where, 🎀 paper — and that person's own budget bar. A present shared with someone who is NOT shared with him
//     shows as "🤝 shared" and names only the people he is shared on (the safer pick: never a name he wasn't given).
//   · his totals add up only the presents he can see (so a hidden one can't be worked out from the sum).
//   · 👀 look = rows with no buttons at all (a present that is also for an ✏️ person is still read-only on the 👀 person's page).
//     ✏️ edit = ＋ a present for that person (ONE set: occ, pids:[that person], sec, name,
//     status, plan?, paid?, store?, where?, paper?, by:"dad") and, on a present, status / where / paper / paid (ONE update of just
//     the fields he changed). He can't move, re-assign, rename or delete anything. A 📜 Past holiday is look-only.
//   · never on his side: people not shared, ⚖️ Even, 🧾 receipts, the 🗄 Stash, presents for no one, wish lists, group / holiday
//     budgets and totals, reminders, notes, links — or anything for HIM.
//   · every change he makes is logged "Dad: …" in gifts/log.
// Honest limit: the database has one lock per family, so once unlocked Dad's device downloads the whole gifts/ node — the app just
// never shows him the rest. And the gift view is only as secret as Dad's code.
// DADLEFT_START (her ask 2026-12-13: "i want it for everyone where he can see the everyone whats left list"): Mom's 🛍 Shop has
// "👨 Dad sees this list" Off · 👀 On, per holiday (her 11/20 rule: Dad sees gifts only with Mom's permission). On = gifts/shareLeft/<oid>
// = true (ONE set / remove) and that holiday shows on Dad's side even with no one shared; giftShare/<oid> follows (flagSync).
// Dad's 🛍 What's left = the same list Mom sees for EVERYONE — 👤 nothing yet · 🛒 still need more · 💭 ideas by store — but never
// anything for HIM (no row for Dad, no idea with Dad in it) and never an idea for no one. Look only: no buttons, no writes. A name
// opens their page only when that person is also shared with him.
function shareLeft(oid){return !!(oid&&(gfData.shareLeft||{})[oid]===true);}
let gdLeft=false;
function gfShareLeft(on){const oid=curOcc(),o=occ(oid);if(!o)return;on=!!on;if(shareLeft(oid)===on)return gfDraw();
  const was=shareAny(oid),S=node("shareLeft");if(on)S[oid]=true;else delete S[oid];
  write("gifts/shareLeft/"+oid,on?true:null,on?"set":"remove");flagSync(oid,was);log("👨 Dad "+(on?"sees":"no longer sees")+" 🛍 What's left for "+o.name);gfDraw();}
function leftDadRow(o){const on=shareLeft(o.id);
  return '<div class="gf-card"><div class="gf-dadg" style="padding:10px 14px"><span>👨 Dad sees this list (everyone, never his own)</span>'+
    '<button class="gf-pick'+(on?'':' on')+'" onclick="gfShareLeft(false)">Off</button><button class="gf-pick'+(on?' on':'')+'" onclick="gfShareLeft(true)">👀 On</button></div></div>';}
function dadLeftView(o){
  const D=dadIds(),nd=p=>!D[p.id],I=it=>{const P=pidsOf(it);return P.length&&!P.some(x=>D[x]);};
  const NY=nothingYet(o).filter(nd),M=moreList(o).filter(p=>nd(p)&&!NY.some(n=>n.id===p.id)),L=items(o.id).filter(it=>it.status==="idea"&&I(it));
  const name=p=>shareMode(o.id,p.id)?'<button class="gf-prow" onclick="gdOpen(\''+esc(p.id)+'\')">':'<div class="gf-prow gd-ro">',end=p=>shareMode(o.id,p.id)?'</button>':'</div>';
  let h='<button class="gf-tool" style="margin-bottom:8px" onclick="gdBack()">← Back</button>'+intro("🛍 What's left for "+esc(o.name)+" — everyone Mom is buying for. Look only.");
  if(NY.length)h+='<div class="gf-card"><div class="gf-ghd"><span style="color:#b45309">👤 Nothing yet</span><span class="gf-gsum">'+NY.length+'</span></div><div class="gf-bd">'+
    NY.map(p=>{const m=moreOf(o.id,p.id);return name(p)+'<span class="gf-dot" style="background:'+esc(p.color||"#94a3b8")+'"></span><span class="gf-pn">'+esc(p.name)+'<span class="gf-pc">nothing added yet'+(moreLeftTxt(m)?' · 🛒 '+moreLeftTxt(m):'')+'</span></span>'+end(p);}).join("")+'</div></div>';
  if(M.length)h+='<div class="gf-card"><div class="gf-ghd"><span style="color:#0f766e">🛒 Still need more</span><span class="gf-gsum">'+M.length+'</span></div><div class="gf-bd">'+
    M.map(p=>{const m=moreOf(o.id,p.id),T=personTot(o.id,p.id);return name(p)+'<span class="gf-dot" style="background:'+esc(p.color||"#94a3b8")+'"></span><span class="gf-pn">'+esc(p.name)+'<span class="gf-pc">'+T.count+' present'+(T.count===1?'':'s')+' so far</span></span><span class="gf-amt">'+(moreLeftTxt(m)||'🛒')+'</span>'+end(p);}).join("")+'</div></div>';
  if(!L.length)return h+'<div class="gf-card"><div class="gf-empty">'+(NY.length||M.length?'No ideas waiting to be bought.':'Nothing left to buy. 🎉')+'</div></div>';
  groupBy(L,it=>it.store,"🏬 No store yet").forEach(g=>{const sum=g.items.reduce((a,it)=>a+(num(it.plan)||0),0);
    h+='<div class="gf-card"><div class="gf-ghd"><span>'+(g.key?"🏬 ":"")+esc(g.label)+'</span><span class="gf-gsum">'+(sum?"plan "+money(sum):"")+'</span></div><div class="gf-bd">'+
      g.items.map(it=>'<div class="gf-item"><div class="gf-ib gd-ro"><div class="gf-it"><b>'+esc(it.name)+'</b></div><div class="gf-im">'+chip((pidsOf(it).length>1?"🤝 ":"👤 ")+names(pidsOf(it)),pidsOf(it).length>1?"#0e7490":"#334155")+'</div></div><div class="gf-ia"><div class="gf-amt">'+(num(it.plan)!=null?'<span style="color:#64748b">plan '+money(num(it.plan))+'</span>':'—')+'</div></div></div>').join("")+'</div></div>';});
  return h;}
function gdLeftGo(){gdLeft=true;gdPid=null;gdEdit=null;gdDraw();try{window.scrollTo(0,0);}catch(e){}}
// DADLEFT_END
const GD_MODES=[["","Off"],["look","👀 Look"],["edit","✏️ Edit"]];
let gdRoot=null, gdAh="", gdOcc=null, gdPid=null, gdEdit=null;
function dadIds(){const S=gfData.people||{},o={};Object.keys(S).forEach(id=>{if(S[id]&&S[id].isDad&&!S[id].gone&&!/^k_/.test(id))o[id]=1;});return o;}
function shareRaw(oid,pid){const v=((gfData.share||{})[oid]||{})[pid];return v==="look"||v==="edit"?v:"";}
function shareMode(oid,pid){if(!oid||!pid||dadIds()[pid])return "";return people().some(p=>p.id===pid)?shareRaw(oid,pid):"";}   // what Dad really gets: never Dad himself, never someone taken off the list
function sharedPeople(oid){return people().filter(p=>shareMode(oid,p.id));}
function shareAny(oid){return sharedPeople(oid).length>0||shareLeft(oid);}   // DADLEFT: the What's left list counts as shared
function modeWord(m){return m==="edit"?"edit":m==="look"?"look":"off";}
function flagSync(oid,was){const now=shareAny(oid);if(now!==was)write("giftShare/"+oid,now?true:null,now?"set":"remove");}   // the no-names flag Dad's Day reads
function setShare(oid,pid,mode){   // ONE targeted write for this person — false when nothing changed
  mode=mode==="look"||mode==="edit"?mode:"";if(dadIds()[pid])mode="";
  if(shareRaw(oid,pid)===mode)return false;
  const S=node("share"),O=S[oid]=S[oid]||{};
  if(mode){O[pid]=mode;write("gifts/share/"+oid+"/"+pid,mode,"set");}
  else{delete O[pid];if(!Object.keys(O).length)delete S[oid];write("gifts/share/"+oid+"/"+pid,null,"remove");}
  return true;
}
function gfShareDad(pid,mode){
  const oid=curOcc(),o=occ(oid),p=person(pid);if(!o||!p)return;
  if(dadIds()[pid]){toast("That's Dad — his presents are never shared");return;}
  const was=shareAny(oid);
  if(setShare(oid,pid,mode)){flagSync(oid,was);log("👨 Dad + "+p.name+" for "+o.name+": "+modeWord(shareRaw(oid,pid)));}
  gfDraw();
}
function gfShareGroup(gid,mode){
  const oid=curOcc(),o=occ(oid);if(!o)return;const g=groups().find(x=>x.id===gid)||{},D=dadIds();
  const P=people().filter(p=>(p.group||"other")===gid&&!D[p.id]),was=shareAny(oid);let n=0;
  P.forEach(p=>{if(setShare(oid,p.id,mode))n++;});   // one write each, only where it changes
  if(n){flagSync(oid,was);const m=mode==="look"||mode==="edit"?mode:"";log("👨 Dad + "+(g.name||gid)+" ("+n+") for "+o.name+": "+modeWord(m));toast("✓ "+(g.name||"Group")+" — "+(m?"Dad can "+m:"not shared"));}
  gfDraw();
}
function gfDadIs(pid,on){   // "👨 This person is Dad" — never a kid; his shares go, everywhere
  const P=node("people"),cur=P[pid];if(!cur||/^k_/.test(pid))return;on=!!on;
  const was={};occs().forEach(o=>{was[o.id]=shareAny(o.id);});
  if(on){
    Object.keys(dadIds()).forEach(x=>{if(x!==pid){delete P[x].isDad;write("gifts/people/"+x,{isDad:null},"update");}});   // one Dad at a time
    cur.isDad=true;write("gifts/people/"+pid,{isDad:true},"update");
    Object.keys(gfData.share||{}).forEach(oid=>{if(shareRaw(oid,pid))setShare(oid,pid,"");});
  }else{if(!cur.isDad)return;delete cur.isDad;write("gifts/people/"+pid,{isDad:null},"update");}
  occs().forEach(o=>flagSync(o.id,was[o.id]));
  log("👨 "+(cur.name||pid)+(on?" is Dad — presents for him never show on his side":" is no longer marked as Dad"));gfDraw();
}
function dadStyle(){
  if(typeof document==="undefined"||!document.getElementById)return;
  try{if(!document.getElementById("gf-style")){const s=document.createElement("style");s.id="gf-style";s.textContent=GF_CSS+RC_CSS+OCC_CSS+GRP_CSS;document.head.appendChild(s);}   // Dad's side opens without Mom's page ever drawing
    if(!document.getElementById("gf-dad-style")){const s=document.createElement("style");s.id="gf-dad-style";s.textContent=DAD_CSS;document.head.appendChild(s);}}catch(e){}
}
function dadPickRow(cur,call){return GD_MODES.map(m=>'<button class="gf-pick'+(cur===m[0]?" on":"")+'" onclick="'+call(m[0])+'">'+m[1]+'</button>').join("");}
function dadShareCard(o,pid){   // Mom: on a person's page
  const p=person(pid);if(!o||!p)return "";dadStyle();
  const kid=/^k_/.test(pid),isD=!!dadIds()[pid],m=shareMode(o.id,pid),nm=esc(p.name),on=esc(o.name);
  let h='<div class="gf-card gf-dadc"><div class="gf-ghd"><span>👨 Share with Dad</span><span class="gf-gsum">'+on+'</span></div><div class="gf-bd">';
  if(isD)h+='<div class="gf-sub" style="margin:0">This is Dad. Presents for him never show on his side, and he can\'t be shared.</div>';
  else{h+='<div class="gf-picks">'+dadPickRow(m,v=>"gfShareDad('"+esc(pid)+"','"+v+"')")+'</div><div class="gf-sub" style="margin:6px 0 0">'+
      (m==="edit"?"✏️ Dad sees "+nm+"'s presents for "+on+" and can add one, or change a present's status, spot, paper and what was paid."
       :m==="look"?"👀 Dad sees "+nm+"'s presents for "+on+" — looking only."
       :"Off — Dad doesn't see "+nm+" for "+on+".")+
      ' He opens it from Dad\'s Day ▸ 🎁 Gifts with his code. Every holiday starts with nothing shared.</div>';
    if(!Object.keys(dadIds()).length)h+='<div class="gf-sub" style="margin:6px 0 0;color:#b45309">Is Dad on your list? Open his page and tick “This person is Dad” so presents for him never show on his side.</div>';}
  if(!kid&&(gfData.people||{})[pid])h+='<label class="gf-dadis"><input type="checkbox"'+(isD?" checked":"")+' onchange="gfDadIs(\''+esc(pid)+'\',this.checked)"> 👨 This person is Dad</label>';
  return h+'</div></div>';
}
function dadGroupRow(o,g){   // Mom: on a group card — the whole group in one tap
  if(!o||!g)return "";const D=dadIds(),P=people().filter(p=>(p.group||"other")===g.id&&!D[p.id]);if(!P.length)return "";dadStyle();
  const M=P.map(p=>shareMode(o.id,p.id)),all=M.every(x=>x===M[0])?M[0]:null,n=M.filter(Boolean).length;
  return '<div class="gf-dadg"><span>👨 Share all with Dad'+(n&&all===null?' · '+n+' of '+P.length+' shared':'')+'</span>'+dadPickRow(all,v=>"gfShareGroup('"+esc(g.id)+"','"+v+"')")+'</div>';
}
function dadSeesLine(o){   // Mom: on the occasion card
  if(!o)return "";const P=sharedPeople(o.id);if(!P.length)return "";
  return '<div class="gf-line">👨 Dad sees: '+P.map(p=>esc(p.name)+' ('+modeWord(shareMode(o.id,p.id))+')').join(", ")+'</div>';
}
// ── Dad's side ──
function dadIn(){try{return typeof giftDadOpen==="function"&&giftDadOpen()===true;}catch(e){return false;}}   // his code, typed this visit (index.html)
function dadOccs(){return occs().filter(o=>shareAny(o.id));}
function dadCurOcc(){
  const O=dadOccs();if(gdOcc&&O.some(o=>o.id===gdOcc))return gdOcc;
  const t=today(),open=O.filter(o=>!o.closed),next=open.find(o=>String(o.date||"")>=t)||open[open.length-1]||O[O.length-1];
  return gdOcc=next?next.id:null;
}
function dadSees(it,oid){const D=dadIds(),P=pidsOf(it);return !!it&&it.occ===oid&&P.length>0&&!P.some(x=>D[x])&&P.some(x=>shareMode(oid,x));}   // never one for Dad, never one for no one
function dadItems(oid,pid){return items(oid).filter(it=>dadSees(it,oid)&&(!pid||pidsOf(it).indexOf(pid)>=0));}
function dadCanEdit(it,pid){   // on <pid>'s page: only when THAT person is shared as ✏️ edit — a 👀 look page is read-only all the way down
  const o=it&&occ(it.occ);return !!o&&!o.closed&&dadSees(it,it.occ)&&!!pid&&pidsOf(it).indexOf(pid)>=0&&shareMode(it.occ,pid)==="edit";}
function dadOthers(oid,pid){return allItems(oid).filter(it=>!ours(it)&&dadSees(it,oid)&&pidsOf(it).indexOf(pid)>=0);}   // FROMOTHERS: the ones someone else is buying that he may see — same sharing rule, never in his totals
function dadTot(oid,pid){const T=tally(dadItems(oid,pid).map(it=>forPid(it,pid)),it=>share(it,pid));T.budget=num(plan(oid,pid).budget);return T;}   // only what he can see + that person's own budget
function dadModeChip(m){return m==="edit"?chip("✏️ you can edit","#2C5F8A"):chip("👀 look only","#64748b");}
function dadRow(it,pid,oid){
  it=forPid(it,pid);   // GIFTEACH
  const s=st(it.status),others=pidsOf(it).filter(x=>x!==pid),seen=others.filter(x=>shareMode(oid,x)).map(x=>(person(x)||{}).name||"?");
  const who=others.length?chip("🤝 shared"+(seen.length?" with "+seen.join(", "):""),"#0e7490"):"";   // only names he was given
  const paid=num(it.paid),pl=num(it.plan),can=dadCanEdit(it,pid);
  const amt=paid!=null?money(paid):(pl!=null?'<span style="color:#64748b">plan '+money(pl)+'</span>':'—');
  const inner='<div class="gf-it"><b>'+esc(it.name)+'</b></div><div class="gf-im">'+chip(s[1],s[2])+who+(it.where?'<span>📍 '+esc(it.where)+'</span>':'')+(it.paper?'<span>🎀 '+esc(it.paper)+'</span>':'')+(paid!=null&&pl!=null?'<span>planned '+money(pl)+'</span>':'')+'</div>';
  return '<div class="gf-item'+(live(it)?'':' dead')+'">'+(can?'<button class="gf-ib" onclick="gdEditItem(\''+esc(it.id)+'\')">'+inner+'</button>':'<div class="gf-ib gd-ro">'+inner+'</div>')+
    '<div class="gf-ia"><div class="gf-amt">'+amt+'</div>'+(can?'<span class="gd-pen">✏️</span>':'')+'</div></div>';
}
function dadOccBar(){const O=dadOccs(),cur=dadCurOcc();if(O.length<2)return "";
  return '<div class="gf-occs">'+O.map(o=>'<button class="gf-occ'+(o.id===cur?" on":"")+'" onclick="gdPickOcc(\''+esc(o.id)+'\')">'+esc(o.name)+'</button>').join("")+'</div>';}
function dadListView(o){
  const P=sharedPeople(o.id);
  let h='<div class="gf-card"><div class="gf-hd"><span>'+esc(o.name)+'</span>'+(o.date&&!o.closed?'<span class="gf-days">'+daysTo(o.date)+'</span>':'')+'</div><div class="gf-bd"><div class="gf-line" style="color:#475569">'+(P.length||!shareLeft(o.id)?'Mom shared '+P.length+' '+(P.length===1?'person':'people')+' with you':'Mom shared the 🛍 What\'s left list with you')+(o.closed?' — this one is over, so it\'s look only':'')+'. Everything else stays a surprise.</div>'+(shareLeft(o.id)?'<div style="margin-top:8px"><button class="gf-tool gf-save" onclick="gdLeftGo()">🛍 What\'s left — everyone</button></div>':'')+'</div></div>';   // DADLEFT
  if(P.length)h+='<div class="gf-card"><div class="gf-bd">'+P.map(p=>{const T=dadTot(o.id,p.id),m=o.closed?"look":shareMode(o.id,p.id),FN=dadOthers(o.id,p.id).length,N=T.count+FN;   // GIFTTUNE: counts as a gift, never money
    return '<button class="gf-prow" onclick="gdOpen(\''+esc(p.id)+'\')"><span class="gf-dot" style="background:'+esc(p.color||"#94a3b8")+'"></span>'+
      '<span class="gf-pn">'+esc(p.name)+' '+dadModeChip(m)+'<span class="gf-pc">'+(N?N+' present'+(N===1?'':'s')+(T.count?' · '+counts(T):'')+(FN?' · 🎁 '+FN+' from others':''):'nothing yet')+'</span>'+bar(T)+'</span>'+
      '<span class="gf-amt">'+money(T.paid)+(T.budget!=null?'<small> / '+money(T.budget)+'</small>':'')+'</span></button>';}).join("")+'</div></div>';
  return h;
}
function dadPersonView(o,pid){
  const p=person(pid),m0=shareMode(o.id,pid);if(!p||!m0){gdPid=null;return dadListView(o);}
  const m=o.closed?"look":m0,T=dadTot(o.id,pid),S=secsFor(o,[pid]),mine=dadItems(o.id,pid),known=S.map(s=>s.id),oth=dadOthers(o.id,pid),N=T.count+oth.length;
  let h='<button class="gf-tool" style="margin-bottom:8px" onclick="gdBack()">← Everyone shared</button>';
  h+='<div class="gf-card"><div class="gf-hd" style="background:'+esc(p.color||"#475569")+'"><span>'+esc(p.name)+' · '+esc(o.name)+'</span></div><div class="gf-bd">'+bar(T)+'<div class="gf-line">'+sumLine(T)+'</div>'+
    '<div class="gf-line" style="color:#475569">'+N+' present'+(N===1?'':'s')+(oth.length?' · 🎁 '+oth.length+' from others':'')+' · '+dadModeChip(m)+'</div>'+
    (m==="edit"?'<div class="gf-sub" style="margin:6px 0 0">Tap a present to change its status, spot, paper or what was paid. ＋ adds one for '+esc(p.name)+'.</div>':'')+'</div></div>';
  S.concat(mine.some(it=>known.indexOf(it.sec)<0)?[{id:"",emoji:"📦",name:"No section"}]:[]).forEach(s=>{
    const L=mine.filter(it=>s.id?it.sec===s.id:known.indexOf(it.sec)<0);if(!L.length&&m!=="edit")return;
    h+='<div class="gf-card"><div class="gf-ghd"><span>'+esc(s.emoji||"")+' '+esc(s.name)+'</span><span class="gf-gsum"></span>'+(m==="edit"&&s.id?'<button class="gf-tool" onclick="gdNew(\''+esc(pid)+'\',\''+esc(s.id)+'\')">＋</button>':'')+'</div>'+
      '<div class="gf-bd">'+(L.length?L.map(it=>dadRow(it,pid,o.id)).join(""):'<div class="gf-empty">Nothing here yet.</div>')+'</div></div>';});
  if(!mine.length&&!oth.length&&m!=="edit")h+='<div class="gf-card"><div class="gf-empty">No presents for '+esc(p.name)+' yet.</div></div>';
  if(oth.length){h+='<div class="gf-card"><div class="gf-ghd"><span>🎁 From others</span><span class="gf-gsum">'+oth.length+'</span></div><div class="gf-bd">';
    byGiver(oth).forEach(g=>{h+='<div class="gf-spot">🎁 '+esc(g.name)+'</div>'+g.items.map(it=>dadFromRow(it,pid,o.id)).join("");});h+='</div></div>';}
  return h;
}
function dadFromRow(it,pid,oid){   // FROMOTHERS: the giver + the ticks (GIFTTUNE: three) — his to tap only on an ✏️ edit page
  const others=pidsOf(it).filter(x=>x!==pid),seen=others.filter(x=>shareMode(oid,x)).map(x=>(person(x)||{}).name||"?"),can=dadCanEdit(it,pid);
  const who=others.length?chip("🤝 shared"+(seen.length?" with "+seen.join(", "):""),"#0e7490"):"";   // only names he was given
  return '<div class="gf-item" style="flex-wrap:wrap"><div class="gf-ib gd-ro"><div class="gf-it"><b>'+esc(it.name)+'</b></div><div class="gf-im">'+chip("🎁 from "+giverName(it.from),"#9333ea")+who+'</div></div>'+
    tickBtns(it,can?k=>"gdFromTick('"+esc(it.id)+"','"+k+"')":null)+'</div>';
}
function gdFromTick(id,k){
  const it=(gfData.items||{})[id];if(!dadIn()||!it||ours(it)||GF_TICKS.indexOf(k)<0||!dadCanEdit(Object.assign({id},it),gdPid))return;const g=giverName(it.from);
  if(it[k]){delete it[k];write("gifts/items/"+id,{[k]:null},"update");log("Dad: 🎁 "+it.name+" — "+(k==="told"?"not told "+g+" yet":k==="yes"?g+" hasn't said yes yet":g+" hasn't got it yet"));}
  else{it[k]=today();write("gifts/items/"+id,{[k]:it[k]},"update");log("Dad: "+(k==="told"?"🗣 told "+g+" about "+it.name:k==="yes"?"👍 "+g+" said yes to "+it.name:"✅ "+g+" has got "+it.name));}
  gdDraw();
}
function gdField(k,label,ph,type){const f=gdEdit.form;return '<label class="gf-f"><span>'+label+'</span><input id="gd-f-'+k+'"'+(type==="money"?' inputmode="decimal"':'')+' value="'+esc(f[k])+'" placeholder="'+esc(ph||"")+'" oninput="gdSet(\''+k+'\',this.value)"></label>';}
function gdSheetInner(){   // every box has an id (gd-f-<field>) so the app's own repaint (_preserveUI) puts his cursor back mid-typing
  const E=gdEdit,f=E.form,nw=E.kind==="new",o=occ(dadCurOcc()),it=nw?null:(gfData.items||{})[E.id];
  let h='<button class="gf-x" onclick="gdCancel()">✕</button><div style="font-weight:800;font-size:15px;margin-bottom:8px">'+(nw?"➕ New present for "+esc((person(E.pid)||{}).name||""):"✏️ "+esc((it||{}).name||"Present"))+'</div><div class="gf-form">';
  if(nw){h+='<label class="gf-f wide"><span>What</span><input id="gd-f-name" value="'+esc(f.name)+'" placeholder="e.g. LEGO treehouse" oninput="gdSet(\'name\',this.value)"></label>';
    h+='<div class="gf-f wide"><span>Section</span><div class="gf-picks">'+secsFor(o,[E.pid]).map(s=>'<button class="gf-pick'+(f.sec===s.id?" on":"")+'" onclick="gdSetDraw(\'sec\',\''+esc(s.id)+'\')">'+esc((s.emoji||"")+" "+s.name)+'</button>').join("")+'</div></div>';}
  h+='<div class="gf-f wide"><span>Status</span><div class="gf-picks">'+GF_STATUS.map(s=>'<button class="gf-pick'+(f.status===s[0]?" on":"")+'" onclick="gdSetDraw(\'status\',\''+s[0]+'\')">'+esc(s[1])+'</button>').join("")+'</div></div>';
  if(nw)h+=gdField("plan","Planned $","","money");
  h+=gdField("paid","Paid $","","money");
  if(nw)h+=gdField("store","Store","e.g. Target");
  h+='<div class="gf-f wide">'+gdField("where","📍 Where it's hidden","e.g. garage, top shelf")+'</div><div class="gf-f wide">'+gdField("paper","🎀 Wrapping paper","e.g. gold stars")+'</div></div>';
  return h+'<div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap"><button class="gf-tool gf-save" onclick="gdSave()">Save</button><button class="gf-tool" onclick="gdCancel()">Cancel</button></div>';
}
function gdSheet(){return gdEdit?'<div id="gd-sheet" onclick="if(event.target.id===\'gd-sheet\')gdCancel()"><div class="gf-sh">'+gdSheetInner()+'</div></div>':"";}
function gdDraw(){
  if(!gdRoot)return;
  if(!dadIn()){gdEdit=null;gdRoot.innerHTML=gdAh+'<div class="gf-empty" style="padding:40px">🔒 Locked.</div>';return;}
  let body;
  if(!gfLoaded)body='<div class="gf-empty" style="padding:40px">Loading…</div>';
  else{const oid=dadCurOcc(),o=oid&&occ(oid);
    if(gdLeft&&!(o&&shareLeft(o.id)))gdLeft=false;   // DADLEFT: Mom turned it off while he was looking
    body=o?dadOccBar()+(gdLeft?dadLeftView(o):gdPid?dadPersonView(o,gdPid):dadListView(o)):'<div class="gf-card"><div class="gf-empty" style="padding:24px">Nothing is shared with you right now.</div></div>';
    if(!o)gdEdit=null;}
  gdRoot.innerHTML=gdAh+'<div id="gd-page"><div class="gf-wrap"><div class="gf-title">🎁 Gifts <span class="gd-tag">shared with Dad</span></div>'+body+'</div></div>'+gdSheet();svShow();   // GIFTSAVE
}
function dadOnData(){if(gdRoot&&!gdEdit)gdDraw();}   // gifts/ changed (Mom shared or bought something) while he's looking
function gdPickOcc(id){gdOcc=id;gdLeft=false;gdPid=null;gdEdit=null;gdDraw();}
function gdOpen(pid){gdLeft=false;gdPid=pid;gdEdit=null;gdDraw();try{window.scrollTo(0,0);}catch(e){}}
function gdBack(){gdLeft=false;gdPid=null;gdEdit=null;gdDraw();}
function gdCancel(){gdEdit=null;gdDraw();}
function gdSet(k,v){if(gdEdit)gdEdit.form[k]=v;}
function gdSetDraw(k,v){if(!gdEdit)return;gdEdit.form[k]=v;let sh=null;try{sh=gdRoot&&gdRoot.querySelector&&gdRoot.querySelector("#gd-sheet .gf-sh");}catch(e){}
  if(sh){const keep=sh.scrollTop||0;sh.innerHTML=gdSheetInner();try{sh.scrollTop=keep;}catch(e){}}else gdDraw();}   // the pop-up keeps its place (SHEETINPLACE)
function gdEditItem(id){
  const it=(gfData.items||{})[id];if(!dadIn()||!it||!dadCanEdit(Object.assign({id},it),gdPid))return;
  gdEdit={kind:"edit",id,pid:gdPid,form:{status:forPid(it,gdPid).status||"idea",where:it.where||"",paper:it.paper||"",paid:it.paid==null?"":String(it.paid)}};gdDraw();
}
function gdNew(pid,sid){
  const oid=dadCurOcc(),o=occ(oid);if(!dadIn()||!o||o.closed||shareMode(oid,pid)!=="edit")return;
  const S=secsFor(o,[pid]),sec=S.some(s=>s.id===sid)?sid:((S[0]&&S[0].id)||"");
  gdEdit={kind:"new",id:null,pid,form:{name:"",sec,status:"idea",plan:"",paid:"",store:"",where:"",paper:defaultPaper([pid],sec,oid)}};gdDraw();
}
function gdSave(){
  if(!gdEdit)return;if(!dadIn()){gdEdit=null;return gdDraw();}
  const E=gdEdit,f=E.form,stOk=GF_STATUS.some(s=>s[0]===f.status);
  if(E.kind==="edit"){
    const it=(gfData.items||{})[E.id];if(!it||!dadCanEdit(Object.assign({id:E.id},it),E.pid)){gdEdit=null;return gdDraw();}
    const up={},said=[];   // ONLY status / where / paper / paid, and only what he changed
    if(stOk&&f.status!==(forPid(it,E.pid).status||"idea")){if(isEach(it)&&(f.status==="given"||hasPart(it,E.pid)))Object.assign(up,eachUp(it,E.pid,f.status));else up.status=f.status;   // GIFTEACH: ✅ on their page = their part
      said.push(st(f.status)[1]);}
    [["where","📍"],["paper","🎀"]].forEach(x=>{const v=String(f[x[0]]||"").trim().slice(0,80);if(v!==String(it[x[0]]||"")){up[x[0]]=v||null;said.push(x[1]+" "+(v||"cleared"));}});
    const pd=num(f.paid);if(pd!==num(it.paid)){up.paid=pd;said.push(pd==null?"paid cleared":"paid "+money(pd));}
    if(Object.keys(up).length){Object.keys(up).forEach(k=>{if(up[k]==null)delete it[k];else it[k]=up[k];});
      write("gifts/items/"+E.id,up,"update");log("Dad: "+it.name+" — "+said.join(" · "));toast("✓ Saved");}
  }else{
    const pid=E.pid,oid=dadCurOcc(),o=occ(oid),p=person(pid);if(!o||o.closed||!p||shareMode(oid,pid)!=="edit"){gdEdit=null;return gdDraw();}
    const name=String(f.name||"").trim().slice(0,140);if(!name){toast("What is it?");return;}
    const S=secsFor(o,[pid]),rec={occ:oid,pids:[pid],sec:S.some(s=>s.id===f.sec)?f.sec:((S[0]&&S[0].id)||""),name,status:stOk?f.status:"idea",ts:Date.now(),by:"dad"};
    ["store","where","paper"].forEach(k=>{const v=String(f[k]||"").trim().slice(0,80);if(v)rec[k]=v;});
    ["plan","paid"].forEach(k=>{const v=num(f[k]);if(v!=null)rec[k]=v;});
    const iid=uid();node("items")[iid]=rec;write("gifts/items/"+iid,rec,"set");
    log("Dad: added "+name+" → "+p.name+(rec.paid!=null?" "+money(rec.paid):""));toast("✓ Added");
  }
  gdEdit=null;gdDraw();
}
function gfDadLock(){   // index.html: he left the page, the screen slept, or 5 quiet minutes — forget it all on this device
  gdRoot=null;gdEdit=null;gdPid=null;gdOcc=null;gdLeft=false;
  let mom=false;try{mom=typeof momHere==="function"&&momHere();}catch(e){}
  if(mom||!gfOn)return;   // Mom's own Gifts on this device keeps its listener
  try{if(typeof db!=="undefined"&&db){const r=db.ref("gifts");if(r&&typeof r.off==="function")r.off();}}catch(e){}
  gfData={};gfLoaded=false;gfOn=false;svSnap=null;
}
window.renderGiftsDad=function(el,ah){
  if(!el||kidsDev())return;
  if(!dadIn()){gdRoot=null;el.innerHTML=(ah||"")+'<div class="gf-empty" style="padding:40px">🔒 Dad\'s code first.</div>';return;}   // no code this visit → nothing is read, nothing is drawn
  dadStyle();gdRoot=el;gdAh=ah||"";gfListen();gdDraw();
};
const DAD_CSS=`
.gf-dadc .gf-bd{padding-top:4px}
.gf-dadis{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12.5px;font-weight:700;color:#334155;cursor:pointer}
.gf-dadis input{width:18px;height:18px;flex:none}
.gf-dadg{display:flex;flex-wrap:wrap;align-items:center;gap:5px;padding:4px 14px 0;font-size:11.5px;color:#64748b;font-weight:700}
.gf-dadg span{flex:1;min-width:120px}
.gf-dadg .gf-pick{padding:3px 9px;font-size:11.5px}
#gd-sheet{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:300;display:flex;align-items:flex-end;justify-content:center}
.gd-tag{font-family:'DM Sans',sans-serif;font-size:11px;font-weight:800;color:#2C5F8A;background:#e0ecf7;border-radius:99px;padding:2px 9px;vertical-align:middle;margin-left:6px}
.gd-ro{cursor:default}
.gd-pen{font-size:12px;opacity:.6}
`;
Object.assign(window,{gfShareLeft,gdLeftGo,gdFromTick,gfShareDad,gfShareGroup,gfDadIs,gfDadLock,gdPickOcc,gdOpen,gdBack,gdCancel,gdSet,gdSetDraw,gdEditItem,gdNew,gdSave});
window._gfDadTest={shareLeft,dadLeftView,left:()=>gdLeft,shareMode,shareRaw,shareAny,sharedPeople,dadIds,dadOccs,dadItems,dadSees,dadCanEdit,dadTot,dadSeesLine,dadGroupRow,dadShareCard,edit:()=>gdEdit,pid:()=>gdPid,root:()=>gdRoot,on:()=>gfOn,loaded:()=>gfLoaded,draw:gdDraw};
// GIFTS_DAD_END

// GIFTS_REMIND_START — ⏰ Reminders, slice 5 (plan §3.6 "Reminders (inside Mom's Day only)" + §4 slice 5: "⏰ return windows (and
// early buys whose window ends before the 25th) · 📦 late orders · 🚚 order-by date · 🎀 left to wrap · 🔎 Jan 2 'never marked given'
// — on the Budget tab and in 🔴 NOW on Home Base"). Computed from the presents + receipts every time, never stored. Each reminder is
// {kind, text, n, view, occ}; a tap opens that view on that occasion.
//   🌙 eve     Christmas Eve from 5 PM: time to gather → 🌙 Eve
//   ⏰ return  a present's return window (its own returnBy, else its receipt's) closes within 7 days; a receipt with no present on it
//              counts on its own · given / returned / dropped presents never nag → 🧾 Receipts
//   📦 late    ordered presents past their 📦 coming-by date ("3 orders should have come by now") → 📦 Coming
//   🚚 orderby from 7 days before the occasion's order-by date: "Order the last presents by Tue Dec 15 — N ideas not bought yet" → 🛍 Shop.
//              The date is hers: gifts/occasions/<oid>.orderBy, set on ✏️ (Christmas with none = Dec 15; USPS Ground's 2025 cut-off
//              was Dec 17, so Dec 15 leaves two days' room)
//   🎀 wrap    the 7 days before an occasion: presents here and not wrapped → 🎀 To wrap
//   ⏰ early   bought early: a return window that ends BEFORE the occasion (plan §3.6 "anything bought before November gets a nudge if
//              its normal return window ends before the 25th") — once it's 7 days off it moves to the ⏰ return line → 🧾 Receipts
//   🏁 close   GIFTCLOSE: 2 to 30 days after a holiday that isn't wrapped up yet → its page
//   🔎 hidden  Jan 2–10 after a Christmas: presents bought but never marked given — "still hidden?" (55% of parents find one later) → 📍 Where
// The SAME lines show at the top of Gifts and in 🔴 NOW on Mom's Day ▸ 🏡 Home Base: index.html never reads gifts/ itself (plan §3.7) —
// it asks window.giftNowLines(), which answers [] for anyone but Mom and on Dad's TV (?kiosk=dad), starts the gifts/ listener only for
// Mom, answers [] until gifts/ is in, then asks Home Base to repaint ONCE (giftNowRepaint, index.html's GIFTS block).
// SECRET: a line says "presents", never a present's name or who it's for — Home Base can be seen by a kid walking by. Names stay
// inside Gifts. Her rule 2026-11-20 ("reword the santa section in case a kid sees it … so the reminders don't pop up saying it"):
// no reminder ever names a section either (no "Santa") — only counts and neutral words (presents, orders, ideas, to wrap).
// Data: only gifts/occasions/<oid>.orderBy, inside the occasion sheet's ONE update.
const CL_FROM=2, CL_TO=30;   // GIFTCLOSE: the 🏁 line shows from 2 days after a holiday, for a month
const REM_DAYS=7, REM_EVE_HOUR=17, REM_ORDER_BY="12-15";
const REM_KINDS=["eve","return","late","give","orderby","wrap","early","hidden","close"];   // most urgent first
const REM_WD=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], REM_MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
let gfNowWant=false;   // Home Base asked for its lines → repaint it once when gifts/ first arrives
function isIso(v){return /^\d{4}-\d{2}-\d{2}$/.test(String(v||""));}
function dayDiff(a,b){return Math.round((new Date(String(b)+"T12:00:00")-new Date(String(a)+"T12:00:00"))/864e5);}
function addDays(iso,n){const d=new Date(String(iso)+"T12:00:00");d.setDate(d.getDate()+n);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function remDate(iso){const d=new Date(String(iso)+"T12:00:00");return isNaN(d)?String(iso):REM_WD[d.getDay()]+" "+REM_MO[d.getMonth()]+" "+d.getDate();}
function remWhen(t,iso){const d=dayDiff(t,iso);return d===0?"today":d===1?"tomorrow":remDate(iso);}
function plural(n,w){return n+" "+w+(n===1?"":"s");}
function occWord(o){return o.kind==="christmas"?"Christmas":o.kind==="birthday"?"the birthday":o.kind==="easter"?"Easter":"the day";}   // never the occasion's own name on Home Base
function orderByOf(o){if(!o)return "";if(isIso(o.orderBy))return o.orderBy;return o.kind==="christmas"&&isIso(o.date)?o.date.slice(0,4)+"-"+REM_ORDER_BY:"";}
function retBy(it){if(isIso(it.returnBy))return it.returnBy;const r=it.rcpt&&(gfData.receipts||{})[it.rcpt];return r&&isIso(r.returnBy)?r.returnBy:"";}
function bareRcpts(oid){   // receipts for this occasion that no present came from (she typed just the total) — their window still matters
  const R=gfData.receipts||{},I=gfData.items||{};
  return Object.keys(R).map(id=>Object.assign({id},R[id])).filter(r=>r.occ===oid&&isIso(r.returnBy)&&!(r.lines||[]).some(l=>l&&l.item&&I[l.item])&&!Object.keys(I).some(k=>I[k].rcpt===r.id));
}
function giftReminders(t,hour){
  t=isIso(t)?t:today();if(hour==null)hour=new Date().getHours();
  const out=[],byOcc={},md=t.slice(5);
  items().forEach(it=>{(byOcc[it.occ]=byOcc[it.occ]||[]).push(it);});
  const add=(kind,o,n,view,text,pid)=>{out.push(Object.assign({kind,text,n,view,occ:o.id,occName:o.name||"",date:o.date||""},pid?{pid}:{}));};   // pid: GIFTWHEN
  occs().forEach(o=>{
    const L=(byOcc[o.id]||[]).filter(live),open=!o.closed,dd=isIso(o.date)?dayDiff(t,o.date):null,word=occWord(o);
    const unGiven=L.filter(it=>(it.status||"idea")!=="given"),inHouse=L.filter(it=>["here","wrapped","out","packed"].indexOf(it.status)>=0);   // JOURNEY: 🎄 / 🚗 aren't given yet
    // 🌙 Christmas Eve, from 5 PM
    if(open&&o.kind==="christmas"&&dd===1&&hour>=REM_EVE_HOUR&&L.length){const setOut=L.filter(it=>atHome(it)&&(it.status==="here"||it.status==="wrapped"));add("eve",o,setOut.length,"eve","🌙 Time to gather"+(setOut.length?" — "+plural(setOut.length,"present")+" to set out":"")+" · open 🌙 Eve");}   // JOURNEY: the home ones not under the tree yet
    // ⏰ a return window closes within 7 days
    const soon=unGiven.filter(it=>it.status!=="idea"&&retBy(it)&&dayDiff(t,retBy(it))>=0&&dayDiff(t,retBy(it))<=REM_DAYS);
    const bare=bareRcpts(o.id).filter(r=>dayDiff(t,r.returnBy)>=0&&dayDiff(t,r.returnBy)<=REM_DAYS);
    if(soon.length||bare.length){
      const n=soon.length+bare.length,first=soon.map(retBy).concat(bare.map(r=>r.returnBy)).sort()[0];
      const what=[soon.length?plural(soon.length,"present"):"",bare.length?plural(bare.length,"receipt"):""].filter(Boolean).join(" and ");
      add("return",o,n,"receipts",n===1?"⏰ The return window for "+what+" closes "+remWhen(t,first):"⏰ Return windows close this week for "+what+" — the first "+remWhen(t,first));
    }
    // 📦 ordered and should be here by now
    const late=L.filter(it=>it.status==="ordered"&&isIso(it.due)&&it.due<t);
    if(late.length)add("late",o,late.length,"coming","📦 "+plural(late.length,"order")+" should have come by now");
    // 🚚 her order-by date, from 7 days before it
    const ob=orderByOf(o),dob=ob?dayDiff(t,ob):null,ideasLeft=L.filter(notBought);
    if(open&&ob&&dob>=0&&dob<=REM_DAYS&&(dd==null||dd>=0)&&ideasLeft.length)
      add("orderby",o,ideasLeft.length,"shop","🚚 Order the last presents by "+remWhen(t,ob)+" — "+plural(ideasLeft.length,"idea")+" not bought yet");
    // 🎀 the week of: still to wrap
    if(open)giveReminders(t,o,add);   // GIFTWHEN: 📅 each person's own day
    const toWrap=L.filter(it=>(it.status==="here"||it.status==="ordered")&&!(pidsOf(it).length&&pidsOf(it).every(x=>(giveOf(o.id,x)||{}).date)));   // JOURNEY: everything bought, not wrapped · GIFTWHEN: a present whose people all have their own day is in that line
    if(open&&dd!=null&&dd>=0&&dd<=REM_DAYS&&toWrap.length)
      add("wrap",o,toWrap.length,"wrap","🎀 "+plural(toWrap.length,"present")+" still to wrap — "+word+(dd===0?" is today":dd===1?" is tomorrow":" in "+dd+" days"));
    // ⏰ bought early: the window ends before the day (and isn't this week's ⏰ line yet)
    const early=open&&dd!=null&&dd>0?unGiven.filter(it=>{const r=retBy(it);return it.status!=="idea"&&r&&r<o.date&&dayDiff(t,r)>REM_DAYS;}):[];
    if(early.length){const first=early.map(retBy).sort()[0];
      add("early",o,early.length,"receipts",early.length===1?"⏰ 1 present's return window ends "+remDate(first)+" — before "+word:"⏰ "+early.length+" presents' return windows end before "+word+" — the first "+remDate(first));}
    // 🔎 Jan 2–10 after Christmas: bought, never marked given
    if(o.kind==="christmas"&&isIso(o.date)&&o.date<t&&md>="01-02"&&md<="01-10"&&+t.slice(0,4)===+o.date.slice(0,4)+1&&inHouse.length)
      add("hidden",o,inHouse.length,"where","🔎 "+plural(inHouse.length,"present")+" never got marked given — still hidden?");
    // 🏁 GIFTCLOSE: over, and not wrapped up yet (a birthday only has the card on its own page)
    if(open&&dd!=null&&dd<=-CL_FROM&&dd>=-CL_TO&&o.kind!=="birthday"&&L.length)add("close",o,1,"people","🏁 "+(occWord(o)==="the day"?"Your last holiday":word)+" is over. Wrap it up and budget the next one");
  });
  return out.sort((a,b)=>REM_KINDS.indexOf(a.kind)-REM_KINDS.indexOf(b.kind)||String(a.date).localeCompare(String(b.date)));
}
function giftNowLines(){   // 🔴 NOW on Home Base — Mom only, never Dad's TV; [] until gifts/ is in
  try{if(typeof momHere!=="function"||!momHere())return [];if(typeof _kioskD==="function"&&_kioskD())return [];}catch(e){return [];}
  gfNowWant=true;gfListen();if(!gfLoaded)return [];
  return giftReminders(today()).map(r=>({kind:r.kind,text:r.text,n:r.n,view:r.view,occ:r.occ}));   // no occasion name, no present names
}
function nowRepaint(){if(!gfNowWant)return;try{if(typeof giftNowRepaint==="function")giftNowRepaint();}catch(e){}}
function gfRemGo(view,oid,quiet){   // a reminder tapped (here, or on Home Base with quiet = index.html opens Gifts itself)
  if(oid&&occ(oid)){gfOcc=oid;try{HA_LS.setItem("ha_gf_occ",oid);}catch(e){}}
  gfView=GF_VIEWS.some(v=>v[0]===view)?view:"people";gfSelOn=false;gfSel={};gfEdit=null;
  if(!quiet){gfDraw();try{window.scrollTo(0,0);}catch(e){}}
}
function remCard(){   // top of the Gifts page, above the occasions + views
  if(!gfLoaded)return "";const R=giftReminders(today()).filter(r=>r.kind!=="close"||r.occ!==curOcc());/* GIFTCLOSE: its card is right there */if(!R.length)return "";
  if(typeof document!=="undefined"&&document.getElementById&&!document.getElementById("gf-rem-style")){try{const s=document.createElement("style");s.id="gf-rem-style";s.textContent=REM_CSS;document.head.appendChild(s);}catch(e){}}
  const many=occs().filter(o=>!o.closed).length>1,cur=curOcc();
  return '<div class="gf-card gf-rem"><div class="gf-bd">'+R.map(r=>'<button class="gf-remrow'+(!r.pid&&r.view===gfView&&r.occ===cur?" on":"")+'" onclick="'+(r.pid?'gfGiveGo(\''+esc(r.occ)+'\',\''+esc(r.pid)+'\')':'gfRemGo(\''+esc(r.view)+'\',\''+esc(r.occ)+'\')')+'"><span class="gf-pn">'+esc(r.pid?r.text.replace(/^📅 (.)/,(m,c)=>"📅 "+(giveWho(r.pid)||{}).name+": "+c.toLowerCase()):r.text)+
    (many||r.occ!==cur?'<span class="gf-pc">'+esc(r.occName)+'</span>':'')+'</span><span class="gf-remgo">›</span></button>').join("")+'</div></div>';
}
function remOrderField(f){   // ✏️ occasion (gfEdit.id — the form itself has no id): her own order-by date (Christmas with none = Dec 15)
  if(!gfEdit||!gfEdit.id)return "";const def=f.kind==="christmas"&&isIso(f.date)?f.date.slice(0,4)+"-"+REM_ORDER_BY:"";
  return field("orderBy","🚚 Order the last presents by"+(def?" (empty = "+shortDate(def)+")":""),"","date");
}
const REM_CSS=`
.gf-rem{border:2px solid #fcd34d;box-shadow:none}
.gf-rem .gf-bd{padding:4px 12px}
.gf-remrow{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:none;border:none;border-top:1px solid #fef3c7;padding:8px 0;cursor:pointer;font:inherit;color:inherit}
.gf-remrow:first-child{border-top:none}
.gf-remrow .gf-pn{font-size:13px;font-weight:700}
.gf-remrow.on .gf-pn{color:#92400e}
.gf-remgo{font-size:18px;font-weight:800;color:#b45309}
`;
Object.assign(window,{gfRemGo,giftNowLines,giftReminders});
window._gfRemTest={giftReminders,orderByOf,retBy,remDate,nowWant:()=>gfNowWant,setNowWant:v=>{gfNowWant=!!v;},setLoaded:v=>{gfLoaded=!!v;},on:()=>gfOn,setOn:v=>{gfOn=!!v;}};
// GIFTS_REMIND_END

// GIFTS_GROUPS_START — group buttons + each group's own sections (her ask 2026-11-20: "I do like having the four kids there easy
// because they're the ones I'm going to be buying for the most. But then maybe a button beside it that has the other group … if you
// click that button, it then shows that group and makes like the kids disappear unless you click back to the kids button, but the
// kids should be open … And then those wouldn't have the categories that the kids have … connect those with whatever groups that
// particular group has made" — and her "yes" to this design the same day).
//   · 👨‍👩‍👧 People: a row of buttons — 👧 Kids · each group that has people · ＋ Group. Gifts always OPENS on Kids (a fresh visit;
//     a redraw while she's on the page keeps her pick). A group's button shows only that group (its people, its total + budget bar);
//     the occasion card on top keeps the whole occasion's total (everyone).
//   · A group other than Kids has its OWN sections, kept across occasions: gifts/groups/<gid>/secs/<sid> {name, emoji, order}.
//     None saved = one section 🎁 Gifts (id "gifts", nothing written until she edits). ✏️ Sections in that group's view adds and
//     renames — ONE update per section that changed (when a group has none saved yet, 🎁 Gifts is saved with her first change, so
//     presents already in it stay in it). The kids keep the occasion's sections (gifts/occasions/<oid>/secs).
//   · Section choices follow the person (the first one picked): a kid → the occasion's sections, anyone else → their group's — in
//     the present sheet, ↪ Move, the person page, their 💲 budget sheet and the receipt check screen's per-line chips. A present
//     whose section isn't in its person's list shows under 📦 No section (as before).
const GRP_GIFTS={id:"gifts",emoji:"🎁",name:"Gifts",order:0};
let gfGrp="kids";   // the group button she picked (People view)
function grpSecs(gid){
  const s=(((gfData.groups||{})[gid])||{}).secs||{};
  const L=Object.keys(s).filter(id=>s[id]&&typeof s[id]==="object").map(id=>Object.assign({id},s[id])).sort((a,b)=>(a.order||0)-(b.order||0));
  return L.length?L:[Object.assign({virtual:true},GRP_GIFTS)];
}
function grpOfPids(pids){const p=(pids||[]).length?person(pids[0]):null;return p?(p.group||"other"):"kids";}   // no one yet → the occasion's
function secsFor(o,pids){const g=grpOfPids(pids);return g==="kids"?secsOf(o):grpSecs(g);}
function grpSecFix(f){const S=secsFor(occ(f.occ),f.pids);if(!S.some(s=>s.id===f.sec))f.sec=(S[0]&&S[0].id)||"";}   // a new person → their group's first section
function rcSecs(o,r){const S=secsFor(o,r.pids);if(!S.some(s=>s.id===r.sec))r.sec=(S[0]&&S[0].id)||"";return S;}   // a receipt line's chips follow its person
function grpTabs(){const P=people();return groups().filter(g=>g.id!=="kids"&&(P.some(p=>(p.group||"other")===g.id)||grpMine(g.id)||g.id===gfGrp));}   // GIFTS_GROUPEDIT: + a group she made, even before anyone is in it, or the one she just opened
function curGrp(){return gfGrp!=="kids"&&grpTabs().some(g=>g.id===gfGrp)?gfGrp:((!roster().length&&grpTabs()[0])?grpTabs()[0].id:"kids");}   // 🧹 HHDEADENDS D11: no kids — the first group with people
function grpOpen(el){let here=false;try{here=!!(el&&el.querySelector&&el.querySelector("#gf-page"));}catch(e){}if(!here)gfGrp="kids";}
function grpBar(){
  const cur=curGrp(),K=groups().find(g=>g.id==="kids")||{emoji:"👧",name:"Kids"};
  const b=(id,g)=>'<button class="gf-grp'+(cur===id?" on":"")+'" onclick="gfGroup(\''+esc(id)+'\')">'+esc((g.emoji?g.emoji+" ":"")+g.name)+'</button>';
  return '<div class="gf-grps">'+(roster().length?b("kids",K):'')/* 🧹 HHDEADENDS D11 */+grpTabs().map(g=>b(g.id,g)).join("")+'<button class="gf-grp add" onclick="gfNewGroup()">＋ Group</button><button class="gf-grp add" onclick="gfGroupsOpen()">✏️ Groups &amp; people</button></div>';   // GIFTS_GROUPEDIT
}
function grpSecLine(g){
  if(g.id==="kids")return "";
  return '<div class="gf-grpsec"><span>'+grpSecs(g.id).map(s=>esc((s.emoji||"")+" "+s.name)).join(" · ")+(g.giveAt?' · 🚗 given at '+esc(g.giveAt):'')+'</span><button class="gf-tool gf-mini" onclick="gfGrpSecs(\''+esc(g.id)+'\')">✏️ Sections</button></div>';
}
function gfGroup(gid){gfGrp=gid||"kids";gfDraw();}
function gfGrpSecs(gid){gfEdit={kind:"gsecs",id:gid,form:{gid,giveAt:(((gfData.groups||{})[gid])||{}).giveAt||"",secs:grpSecs(gid).map(s=>({id:s.id,emoji:s.emoji||"",name:s.name||"",virtual:!!s.virtual}))}};gfDraw();}
function grpSecsSheet(){
  const f=gfEdit.form,g=groups().find(x=>x.id===f.gid)||{};
  return '<div class="gf-form"><div class="gf-sub wide" style="margin:0">'+esc((g.emoji?g.emoji+" ":"")+(g.name||""))+' — these sections are for everyone in this group, every occasion. The kids keep the occasion\'s own sections.</div>'+
    '<div class="gf-f wide"><span>Sections</span>'+f.secs.map((s,i)=>'<div style="display:flex;gap:6px;margin-top:4px"><input style="width:56px" value="'+esc(s.emoji)+'" oninput="gfSecEdit('+i+',\'emoji\',this.value)"><input style="flex:1;min-width:0" value="'+esc(s.name)+'" placeholder="e.g. Stocking" oninput="gfSecEdit('+i+',\'name\',this.value)">'+secDelBtn(f,i)+'</div>').join("")+
    '<button class="gf-tool" style="margin-top:6px;align-self:flex-start" onclick="gfSecAdd()">＋ Section</button></div>'+
    '<div class="gf-f wide">'+field("giveAt","🎁 Usually given at (blank = 🏠 home)","e.g. Grandma's house")+picks("giveAt",placeChoices())+'</div></div>';   // JOURNEY
}
function grpSecsSave(f){   // ONE update per section that changed, under gifts/groups/<gid>/secs/<sid>
  const gid=f.gid,G=node("groups"),g=G[gid]=Object.assign({},G[gid]||{}),secs=g.secs=Object.assign({},g.secs||{});
  {const ga=String(f.giveAt||"").trim().slice(0,60);if(ga!==(g.giveAt||"")){if(ga)g.giveAt=ga;else delete g.giveAt;write("gifts/groups/"+gid,{giveAt:ga||null},"update");}}   // JOURNEY: the group's usual place
  const rows=f.secs.map(s=>({s,nm:String(s.name||"").trim().slice(0,40),em:String(s.emoji||"").trim()||"🎁"})).filter(x=>x.nm);
  const same=(x,old)=>old&&old.name===x.nm&&old.emoji===x.em;
  const any=rows.some(x=>!x.s.id||!same(x,x.s.virtual?GRP_GIFTS:secs[x.s.id]));   // anything new or renamed?
  let next=Math.max(Object.keys(secs).reduce((m,k)=>Math.max(m,+(secs[k].order)||0),-1)+1,rows.some(x=>x.s.virtual)?1:0),n=0;   // 🎁 Gifts keeps 0
  rows.forEach(x=>{
    if(!any)return;const old=x.s.virtual?null:secs[x.s.id];if(old&&same(x,old))return;
    const sid=x.s.id||newId2(secs,slug(x.nm)),rec={name:x.nm,emoji:x.em,order:old?(+old.order||0):x.s.virtual?0:next++};
    x.s.id=sid;x.s.virtual=false;   // GIFTAUTOALL: the next save knows it
    secs[sid]=Object.assign({},old||{},rec);write("gifts/groups/"+gid+"/secs/"+sid,rec,"update");n++;
  });
  if(!Object.keys(secs).length)delete g.secs;
  if(n)log("Sections for "+((groups().find(x=>x.id===gid)||{}).name||gid)+": "+grpSecs(gid).map(s=>s.name).join(", "));
}
const GRP_CSS=`
.gf-grps{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.gf-grp{padding:8px 14px;border-radius:12px;border:1.5px solid var(--border);background:#fff;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit;color:#334155}
.gf-grp.on{background:#0f172a;color:#fff;border-color:#0f172a}
.gf-grp.add{border-style:dashed;color:#64748b;font-size:12px}
.gf-grpsec{display:flex;align-items:center;gap:8px;padding:2px 14px 0;font-size:11.5px;color:#64748b;font-weight:600}
.gf-grpsec span{flex:1;min-width:0}
/* GIFTS_GROUPEDIT: ✏️ Groups & people */
.gf-mg{border:1.5px solid var(--border);border-radius:12px;padding:8px 10px;margin-bottom:8px;background:#fff}
.gf-mgh{display:flex;align-items:center;gap:8px;width:100%;background:none;border:none;padding:2px 0;font-family:inherit;font-weight:800;font-size:14px;color:#334155;cursor:pointer;text-align:left}
.gf-mgh span{flex:1;min-width:0}
.gf-mgh small{font-size:11.5px;color:#64748b;font-weight:700;white-space:nowrap}
.gf-mg .gf-picks{margin-top:6px}
`;
Object.assign(window,{gfGroup,gfGrpSecs});
const GRP_TEST={secsFor,grpSecs,grpTabs,cur:()=>curGrp(),set:g=>{gfGrp=g;},open:grpOpen};
// GIFTS_GROUPS_END

// GIFTS_GROUPEDIT_START — ✏️ Groups & people: see, rename and delete groups and people (Andrew's report 2026-12-17: "I added groups
// and I didn't see them show up … I had several polar groups added and I only need one, but I don't see a way where you can delete
// groups. So if we could have an area where I could go in and delete groups and probably delete people as well"). The holes:
//   · a new group had no button until someone was in it, and saving didn't open it — so it looked like nothing happened and he made
//     it again. Now a group she MADE always has its button (the starter groups still show only once they have people), a new group
//     opens straight away with "No one in this group yet · ＋ Add a person", and a second group with the same name isn't made (it
//     opens the one there).
//   · the Delete button for a group was only on a sheet nothing opened. Now ✏️ on each group's header opens it, and the bar has
//     ✏️ Groups & people: every group (count of people) and everyone in it, one tap to rename/delete a group or edit/delete a person
//     (the person sheet's own Delete — past presents stay on the record, as before). Save / Cancel / Delete come back to the list.
//   · deleting a group with people in it used to refuse; now its sheet says who's in it and where they go (🎁 Everyone else unless
//     she picks another group) — one targeted update per person (gifts/people/<pid> {group}), then gifts/groups/<gid> {gone:true}.
//     👧 Kids and 🎁 Everyone else (the catch-all) can't be deleted.
function grpMine(gid){return !GF_GROUPS.some(g=>g[0]===gid)&&!!(gfData.groups||{})[gid];}
function grpDeletable(gid){return !!gid&&gid!=="kids"&&gid!=="other";}
function grpBack(e){return e&&e.back?{kind:"groups",id:null,form:{}}:null;}
function grpPeople(gid){return people().filter(p=>(p.group||"other")===gid&&p.group!=="kids");}
function grpEmptyCard(g){
  return '<div class="gf-card"><div class="gf-ghd"><span>'+esc(g.emoji||"")+' '+esc(g.name)+'</span><button class="gf-tool" onclick="gfEditGroup(\''+esc(g.id)+'\')">✏️</button></div>'+
    '<div class="gf-empty">No one in this group yet.<div style="margin-top:8px"><button class="gf-tool" onclick="gfNewPerson()">＋ Add a person</button></div></div></div>';
}
function grpMoveField(){
  const e=gfEdit,id=e&&e.id;if(!id||!grpDeletable(id))return "";const P=grpPeople(id);if(!P.length)return "";
  const to=e.form.moveTo||"other";
  return '<div class="gf-sub wide" style="margin:0">In this group: '+esc(P.map(p=>p.name).join(", "))+'</div>'+
    '<label class="gf-f wide"><span>If you delete it, they move to</span><select onchange="gfSet(\'moveTo\',this.value)">'+
    groups().filter(g=>g.id!=="kids"&&g.id!==id).map(g=>'<option value="'+esc(g.id)+'"'+(g.id===to?" selected":"")+'>'+esc((g.emoji?g.emoji+" ":"")+g.name)+'</option>').join("")+'</select></label>';
}
function grpDelete(gid,moveTo){   // false = she said no
  const g=groups().find(x=>x.id===gid);if(!g||!grpDeletable(gid))return false;
  if(pays().some(it=>it.pay.gid===gid)){toast("There's money sent for "+(g.name||"this group")+" in its shared costs. Delete that first");return false;}   // GIFTSHCOST: it would be left where she can't reach it
  const P=grpPeople(gid),to=groups().find(x=>x.id===(moveTo||"other")&&x.id!==gid&&x.id!=="kids")||groups().find(x=>x.id==="other")||{id:"other",name:"Everyone else"};
  if(!confirm("Delete the group \""+(g.name||gid)+"\"?"+(P.length?" "+P.length+(P.length===1?" person moves":" people move")+" to "+to.name+".":"")))return false;
  P.forEach(p=>{const r=node("people")[p.id]=Object.assign({},(gfData.people||{})[p.id]||{});r.group=to.id;write("gifts/people/"+p.id,{group:to.id},"update");});
  node("groups")[gid]=Object.assign({},(gfData.groups||{})[gid]||{},{gone:true});write("gifts/groups/"+gid,{gone:true},"update");
  log("Removed group: "+(g.name||gid)+(P.length?" ("+P.length+" moved to "+to.name+")":""));
  if(gfGrp===gid)gfGrp=P.length&&to.id!=="kids"?to.id:"kids";
  return true;
}
function groupsSheet(){
  const P=people();
  let h='<button class="gf-x" onclick="gfCancel()">✕</button><div style="font-weight:800;font-size:15px;margin-bottom:4px">✏️ Groups &amp; people</div>'+
    '<div class="gf-sub" style="margin:0 0 10px">Tap a group to rename or delete it. Tap a person to change or delete them.</div>';
  groups().filter(g=>g.id!=="kids").forEach(g=>{const ps=P.filter(p=>(p.group||"other")===g.id);
    h+='<div class="gf-mg"><button class="gf-mgh" onclick="gfEditGroup(\''+esc(g.id)+'\',1)"><span>'+esc((g.emoji?g.emoji+" ":"")+g.name)+'</span><small>'+(ps.length?ps.length+(ps.length===1?" person":" people"):"empty")+' ✏️</small></button>'+
      (ps.length?'<div class="gf-picks">'+ps.map(p=>'<button class="gf-pick" onclick="gfMgPerson(\''+esc(p.id)+'\')">'+esc(p.name)+'</button>').join("")+'</div>':'')+'</div>';});
  return h+'<div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap"><button class="gf-tool" onclick="gfNewGroup()">＋ Group</button><button class="gf-tool gf-save" style="margin-left:auto" onclick="gfCancel()">Done</button></div>';
}
function gfGroupsOpen(){gfEdit={kind:"groups",id:null,form:{}};gfDraw();}
function gfEditGroup(gid,back){const g=groups().find(x=>x.id===gid);if(!g||gid==="kids")return;gfEdit={kind:"group",id:gid,back:!!back,form:{name:g.name||"",emoji:g.emoji||"👥",moveTo:"other"}};gfDraw();}
function gfMgPerson(pid){gfEditPerson(pid);if(gfEdit&&gfEdit.id===pid)gfEdit.back=true;}
Object.assign(window,{gfGroupsOpen,gfEditGroup,gfMgPerson});
const GRPEDIT_TEST={grpMine,grpDeletable,grpDelete,groupsSheet};
// GIFTS_GROUPEDIT_END

// GIFTADDP_START — ➕ Add a person from inside a receipt or a present (her ask 2026-11-29: "when you add a receipt, I would like to
// add a button to add a person that would allow you to do all the things to add a person and pick the group, etc. … instead of no
// one yet or not a gift there would also be an add a person, and it would be … another pop-up on top of this one … and then it would
// go into what is currently in your receipt … and then you're able to do everything"; her "Yes, build both" 2026-11-29). The live
// incident: a receipt had no way to add someone new, so she saved a present as 🗄 No one yet, then typed the new name into the only
// name box on the present — the one under 🎁 Who's buying it? — which made them the GIVER, and it never showed on their page.
//   · a receipt line's picker (after ✕ Not a gift) and the present's "For" row end with ➕ Add a person (not ↪ Move's).
//   · it opens the SAME add-person form (personSheet: name, group, paper, birthday, sizes, notes) as a second pop-up on top. The
//     pop-up underneath is held exactly as it was (gfUnder) and its box is never rebuilt, so its photos, lines, picks and scroll stay.
//   · Save = today's add-person save, unchanged (ONE update gifts/people/<pid> + its "Added person: …" log line); then back to the
//     pop-up underneath with the new person picked on THAT line (✕ Not a gift off; the section chips follow their group, rcSecs) or
//     in the present's pids. Cancel / ✕ / tapping outside = back, nothing written. An empty name stops on "Needs a name", as today.
//   · Mom's Gifts only, like ＋ Person: Dad's shared view has its own pop-up (gdSheetInner) and never shows it.
let gfUnder=null;   // the receipt / present pop-up held underneath while the person form is on top
let addpOpening=false;   // true only inside gfAddPerson, while gfNewPerson builds and draws the form
// ADDPSTALE (hub review 2026-11-29: a 🎁 reminder tapped on Home Base runs gfRemGo → gfEdit=null with the person form on top; the
// held receipt then went on being drawn on top of nothing and every later draw of Gifts threw until a reload): the stack is real
// ONLY while the open pop-up is the NEW-person form ➕ Add a person opened. Anything else closed or replaced it (gfEdit null, or any
// other pop-up) → the held one is dropped, nothing written, and Gifts draws exactly as before GIFTADDP. Every read goes through here.
function addpLive(){const E=gfEdit;if(gfUnder&&!(E&&E.kind==="person"&&!E.id&&(E.addp||addpOpening)))gfUnder=null;return gfUnder;}
function addpBtn(i){return '<button class="gf-pick" onclick="gfAddPerson('+(i==null?'':i)+')">➕ Add a person</button>';}
function gfAddPerson(i){
  if(!gfEdit||addpLive())return;const k=gfEdit.kind;
  if(k==="rcpt"){if(!rcR(i))return;if(gfEdit.form.busy||gfEdit.form.adding){toast("Still reading — one moment");return;}}   // Claude's read could swap the lines underneath
  else if(k!=="item")return;
  gfUnder=gfEdit;addpOpening=true;try{gfNewPerson();}finally{addpOpening=false;}gfEdit.addp={line:k==="rcpt"?i:null};
}
function addpBack(pid){   // the person is saved: back to the pop-up underneath, the new person picked where she tapped
  const line=(gfEdit.addp||{}).line;gfEdit=gfUnder;gfUnder=null;toast("✓ Saved");
  if(gfEdit.kind==="rcpt"){const r=rcR(line);if(r&&r.pids.indexOf(pid)<0)return gfRcPid(line,pid);}
  else if(gfEdit.kind==="item"&&gfEdit.form.pids.indexOf(pid)<0)return window.gfTogglePid(pid);   // the present: into pids, its section + paper as a tap does
  gfDraw();
}
function addpTopHtml(){return '<div id="gf-top" onclick="if(event.target.id===\'gf-top\')gfCancel()" style="position:fixed;inset:0;background:rgba(15,23,42,.3);z-index:301;display:flex;align-items:flex-end;justify-content:center"><div class="gf-sh">'+sheetInner()+'</div></div>';}
function addpSheets(){   // a full rebuild: the pop-up underneath, then the person form on top
  const top=gfEdit,under=gfUnder;let base="";gfEdit=under;gfUnder=null;
  try{base=sheet();}finally{gfEdit=top;gfUnder=under;}
  return base+addpTopHtml();
}
function addpTop(){   // the in-place redraw (SHEETINPLACE): add, redraw or take away the top pop-up; the one underneath is not touched
  let el=null;try{el=gfRoot.querySelector&&gfRoot.querySelector("#gf-top");}catch(e){}
  if(!gfUnder){if(el){if(el.remove)el.remove();else if(el.parentNode)el.parentNode.removeChild(el);}return;}
  let sh=null;try{sh=el&&el.querySelector&&el.querySelector(".gf-sh");}catch(e){}
  if(sh){const keep=sh.scrollTop||0;sh.innerHTML=sheetInner();if((sh.scrollTop||0)!==keep){try{sh.scrollTop=keep;}catch(e){}}return;}
  if(gfRoot.insertAdjacentHTML)gfRoot.insertAdjacentHTML("beforeend",addpTopHtml());
}
Object.assign(window,{gfAddPerson});
const ADDP_TEST={under:()=>gfUnder,btn:addpBtn};
// GIFTADDP_END

// PEOPLEDATES_START — 🎂 People & dates, step 1 (her ask 2026-12-02: "Master birthday list. So like friends, family, different sides
// of the family, work, all different kinds of categories. So be able to make the category and then add the people, and then options
// that should be clicked, like will get present for them, would just need a card, or would need a text, or would need a phone call …
// anniversaries and any other important date … finding the right place for this matters"; her "Yes, two doors" + "Yes, start it"
// 2026-12-02). ONE people list — the same gifts/people and the same categories (her groups, gifts/groups + GF_GROUPS) — two doors:
//   1. Mom's Day ▸ 🗓 Schedule ▸ 🎂 People & dates (index.html mpDatesPill sets window.gfGoDates and opens Gifts; renderGifts
//      turns that into this view). 2. 💰 Budget ▸ 🎁 Gifts ▸ People ▸ 🎂 People & dates (a link on People; a person's page shows
//      their dates; ✏️ edits them in the same person form).
// Data — on the person record, saved in the person's ONE update as slash paths, only what changed (never a whole-node set):
//   gifts/people/<pid>.bdayGets      {present?, card?, text?, call?: true}   what their BIRTHDAY gets. The birthday itself stays
//                                     .birthday, untouched: the 30-day 🎂 nudge and birthday occasions read it exactly as before.
//   gifts/people/<pid>.dates/<did>   {kind:"anniversary"|"other", label? (her words, "other" only), date, gets?{…}, ts}
//                                     date = "YYYY-MM-DD" with a year, "--MM-DD" without — the two forms nextBday (GIFTS_OCC) reads.
// The list shows names, categories, dates and ticks ONLY — never a present, an idea, a budget or a total (a kid may walk past).
// Mom only (renderGifts' momHere gate); Dad's shared view (GIFTS_DAD) never shows it. No reminders in step 1.
const PD_GETS=[["present","🎁","Present"],["card","✉️","Card"],["text","💬","Text"],["call","📞","Call"]];
const PD_KINDS=[["anniversary","💍","Anniversary"],["other","⭐","Other"]];
const PD_MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const PD_MDAYS=[31,29,31,30,31,30,31,31,30,31,30,31];
let pdCat="";   // the category filter on the list ("" = everyone)
function pdGets(g){const o={};g=g&&typeof g==="object"?g:{};PD_GETS.forEach(t=>{if(g[t[0]])o[t[0]]=true;});return o;}
function pdDates(p){const D=(p&&p.dates)||{};return Object.keys(D).filter(id=>D[id]&&typeof D[id]==="object").map(id=>Object.assign({id},D[id])).sort((a,b)=>(a.ts||0)-(b.ts||0)||a.id.localeCompare(b.id));}
function pdParse(s){const m=/^(?:(\d{4})-|--)?(\d{1,2})-(\d{1,2})$/.exec(String(s||"").trim());return m?{y:m[1]||"",m:String(+m[2]),d:String(+m[3])}:{y:"",m:"",d:""};}
function pdForm(p,f){   // the person form's extra fields (ticks + dates), from their record
  f.bdayGets=pdGets(p&&p.bdayGets);
  f.dates=pdDates(p).map(x=>Object.assign({id:x.id,kind:x.kind==="other"?"other":"anniversary",label:x.label||"",gets:pdGets(x.gets)},pdParse(x.date),pd3Row(x)));   // PEOPLEDATES3: + how often (Nth weekday / once)
  f.datesWas=f.dates.map(x=>x.id);return f;
}
function pdLeap(y){return y%4===0&&(y%100!==0||y%400===0);}
function pdDateStr(x){   // a form row → {date:"YYYY-MM-DD"|"--MM-DD"} or {err:"words"}
  const m=+x.m,d=+x.d,y=String(x.y||"").trim();
  if(!(m>=1&&m<=12)||!(d>=1))return {err:"Pick a month and a day for each date"};
  if(d>PD_MDAYS[m-1])return {err:PD_MONTHS[m-1]+" only has "+PD_MDAYS[m-1]+" days"};
  if(y&&!/^\d{4}$/.test(y))return {err:"A year is 4 numbers, like 2012 — or leave it empty"};
  if(y&&m===2&&d===29&&!pdLeap(+y))return {err:"February "+y+" had no 29th"};
  return {date:(y||"-")+"-"+pad2(m)+"-"+pad2(d)};
}
function pdChanges(f,old,skip){   // → {"<path under the person>": value | null} — only what changed. null = something to fix (toast said what)
  if(!f||!f.bdayGets)return {};   // a form without these fields changes nothing here
  old=old||{};const up={},ob=pdGets(old.bdayGets),OD=old.dates||{},kept={},rows=skip?pdReady(f,old,kept):(f.dates||[]);   // GIFTAUTOALL: skip = save the dates that are finished, leave the rest
  const ticks=(p,a,b)=>PD_GETS.forEach(t=>{const on=!!a[t[0]];if(on!==!!b[t[0]])up[p+t[0]]=on?true:null;});
  ticks("bdayGets/",f.bdayGets,ob);
  for(let i=0;i<rows.length;i++){const x=rows[i];
    const r=pd3Str(x);if(r.err){toast(r.err);return null;}   // PEOPLEDATES3: every year, Nth weekday or once
    const kind=x.kind==="other"?"other":"anniversary",label=kind==="other"?String(x.label||"").trim().slice(0,60):"",gets=pdGets(x.gets);
    const o=x.id&&OD[x.id]&&typeof OD[x.id]==="object"?OD[x.id]:null;
    if(!o){const rec=Object.assign({kind},pd3Rec(r),{ts:Date.now()});if(label)rec.label=label;if(Object.keys(gets).length)rec.gets=gets;up["dates/"+uid()+i]=rec;continue;}   // PEOPLEDATES3: date | when+nth | when+date
    kept[x.id]=1;const p="dates/"+x.id+"/";
    if(o.kind!==kind)up[p+"kind"]=kind;
    if((o.label||"")!==label)up[p+"label"]=label||null;
    pd3Up(up,p,o,r);   // PEOPLEDATES3: date / when / nth — only the leaves that changed
    ticks(p+"gets/",gets,pdGets(o.gets));
  }
  (f.datesWas||[]).forEach(id=>{if(!kept[id]&&OD[id])up["dates/"+id]=null;});   // only dates this form showed (one added elsewhere meanwhile stays)
  if(skip)pdSeen(f,rows,up,OD);
  return up;
}
function pdApply(rec,up){   // the same slash paths onto this device's copy (empty parents go, as they do in the database)
  Object.keys(up).forEach(k=>{const P=k.split("/"),chain=[];let o=rec;
    for(let i=0;i<P.length-1;i++){o[P[i]]=Object.assign({},o[P[i]]&&typeof o[P[i]]==="object"?o[P[i]]:{});chain.push([o,P[i]]);o=o[P[i]];}
    const last=P[P.length-1];if(up[k]==null)delete o[last];else o[last]=JSON.parse(JSON.stringify(up[k]));
    for(let i=chain.length-1;i>=0;i--){const c=chain[i];if(!Object.keys(c[0][c[1]]).length)delete c[0][c[1]];}});
  return rec;
}
function pdOf(p,start){   // one person's dates, each the next one on or after `start` (so a list from the 1st runs 12 months)
  const out=[];
  if(p.birthday){const nb=nextBday(p.birthday,start);if(nb)out.push({p,kind:"birthday",iso:nb.iso,age:nb.age,gets:pdGets(p.bdayGets)});}
  pdDates(p).forEach(x=>{const nb=pd3Next(x,start);if(nb)out.push({p,did:x.id,kind:x.kind==="other"?"other":"anniversary",label:x.label||"",iso:nb.iso,gets:pdGets(x.gets)});});   // PEOPLEDATES3: pd3Next — a floating or one-time date too
  return out;
}
function pdStart(from){return String(from||today()).slice(0,7)+"-01";}
function pdEntries(from){const s=pdStart(from),out=[];people().forEach(p=>{pdOf(p,s).forEach(e=>out.push(e));});
  return out.sort((a,b)=>a.iso.localeCompare(b.iso)||String(a.p.name).localeCompare(String(b.p.name)));}
function pdWhat(e){return e.kind==="birthday"?"🎂 Birthday"+(e.age!=null?" · turns "+e.age:""):e.kind==="anniversary"?"💍 Anniversary":"⭐ "+(e.label||"Special day");}
function pdIcons(g){const s=PD_GETS.filter(t=>g&&g[t[0]]).map(t=>'<span title="'+t[2]+'">'+t[1]+'</span>').join("");return s?'<span class="pd-gets">'+s+'</span>':'';}
function pdGrp(p){const g=groups().find(x=>x.id===(p.group||"other"));return g?(g.emoji?g.emoji+" ":"")+g.name:"";}
function pdRow(p,sub,past){return '<button class="gf-prow pd-row'+(past?" pd-past":"")+'" onclick="gfEditPerson(\''+esc(p.id)+'\')">'+sub[0]+'<span class="gf-pn">'+esc(p.name)+'<span class="gf-pc">'+esc(sub[1])+'</span></span>'+(sub[2]||"")+'</button>';}
function datesView(from){   // 🎂 the list: by month from this month for 12 months · category filter · No date yet — names, categories, dates, ticks
  const t=from||today(),s=pdStart(t),P=people(),used=groups().filter(g=>P.some(p=>(p.group||"other")===g.id));
  if(pdCat&&!used.some(g=>g.id===pdCat))pdCat="";
  const inCat=p=>!pdCat||(p.group||"other")===pdCat;
  let h=intro("Birthdays, anniversaries and other days, month by month. 🎁 present · ✉️ card · 💬 text · 📞 call — tap a name to change them.");
  const prL=prLines(t).filter(r=>inCat(person(r.pid)||{}));h+=prCard(prL);   // PEOPLEREMIND: ⏰ what's due, at the top (the category chip filters it too)
  h+=pd3Card(t);   // PEOPLEDATES3: 🗓 next month's cards and presents, from the 25th
  h+='<div class="gf-grps">'+[{id:"",name:"Everyone"}].concat(used).map(g=>'<button class="gf-grp'+(pdCat===g.id?" on":"")+'" onclick="gfPdCat(\''+esc(g.id)+'\')">'+esc((g.emoji?g.emoji+" ":"")+g.name)+'</button>').join("")+'</div>';
  const E=[],none=[];P.filter(inCat).forEach(p=>{const L=pdOf(p,s);if(L.length)L.forEach(e=>E.push(e));else none.push(p);});
  E.sort((a,b)=>a.iso.localeCompare(b.iso)||String(a.p.name).localeCompare(String(b.p.name)));
  const M={};E.forEach(e=>{(M[e.iso.slice(0,7)]=M[e.iso.slice(0,7)]||[]).push(e);});
  Object.keys(M).sort().forEach(ym=>{
    h+='<div class="gf-card"><div class="gf-ghd"><span>'+PD_MONTHS[+ym.slice(5)-1]+' '+ym.slice(0,4)+'</span><span class="gf-gsum">'+M[ym].length+'</span></div><div class="gf-bd">'+
      M[ym].map(e=>pdRow(e.p,['<span class="pd-day">'+(+e.iso.slice(8))+'</span>',[pdWhat(e),pdGrp(e.p)].filter(Boolean).join(" · "),pdIcons(e.gets)+prDue(e,prL)],e.iso<t)).join("")+'</div></div>';   // PEOPLEREMIND: a "due" mark
  });
  if(!E.length)h+='<div class="gf-card"><div class="gf-empty">No dates yet'+(pdCat?' in this category':'')+'. Tap a name below, or ＋ Add a person.</div></div>';
  if(none.length)h+='<div class="gf-card"><div class="gf-ghd"><span>📭 No date yet</span><span class="gf-gsum">'+none.length+'</span></div><div class="gf-bd">'+
    none.sort((a,b)=>String(a.name).localeCompare(String(b.name))).map(p=>pdRow(p,['<span class="pd-day">—</span>',pdGrp(p)])).join("")+'</div></div>';
  return h+'<div class="gf-acts"><button class="gf-tool" onclick="gfDatesAdd()">＋ Add a person</button><button class="gf-tool" onclick="gfPrTimes()">⏰ Reminder times</button><button class="gf-tool" onclick="gfGo(\'people\')">🎁 Back to Gifts</button></div>';   // PEOPLEREMIND: ⏰ Reminder times
}
function pdLine(p){   // a person's page (Gifts ▸ People): their dates + ticks, one line
  const E=pdOf(p,today()).sort((a,b)=>a.iso.localeCompare(b.iso));
  return '<div class="gf-line">'+(E.length?E.map(e=>esc(pdWhat(e))+' · '+esc(shortDate(e.iso))+' '+pdIcons(e.gets)).join(" &nbsp; "):'🎂 No dates yet — ✏️ to add them')+'</div>';
}
function pdTicks(which,g){return '<div class="gf-picks">'+PD_GETS.map(t=>'<button class="gf-pick'+(g[t[0]]?" on":"")+'" onclick="gfPdTick(\''+which+'\',\''+t[0]+'\')">'+t[1]+' '+t[2]+'</button>').join("")+'</div>';}
function pdSheet(){   // inside the person form (personSheet): the birthday's ticks + other dates
  const f=gfEdit.form;if(!f.bdayGets)pdForm(null,f);
  let h='<div class="gf-f wide"><span>🎂 On their birthday they get</span>'+pdTicks("b",f.bdayGets)+'</div><div class="gf-f wide"><span>Other dates</span>';
  f.dates.forEach((x,i)=>{
    h+='<div class="pd-ed"><div class="pd-edr"><select onchange="gfPdSet('+i+',\'kind\',this.value,1)">'+PD_KINDS.map(k=>'<option value="'+k[0]+'"'+(x.kind===k[0]?" selected":"")+'>'+k[1]+' '+k[2]+'</option>').join("")+'</select>'+
      (x.kind==="other"?'<input value="'+esc(x.label)+'" placeholder="What is it?" oninput="gfPdSet('+i+',\'label\',this.value)">':'')+
      '<button class="gf-tool gf-mini" title="Take this date off" onclick="gfPdDel('+i+')">✕</button></div>'+
      pd3DateRow(i,x)+pdTicks(i,x.gets)+'</div>';   // PEOPLEDATES3: how often + the day (step 1's month / day / year row for an every-year date)
  });
  return h+'<button class="gf-tool" style="align-self:flex-start;margin-top:6px" onclick="gfPdAdd()">＋ Add a date</button></div>';
}
function pdF(){const f=gfEdit&&gfEdit.kind==="person"?gfEdit.form:null;if(f&&!f.bdayGets)pdForm(null,f);return f;}
function gfPdTick(which,t){const f=pdF();if(!f||!PD_GETS.some(x=>x[0]===t))return;const g=which==="b"?f.bdayGets:(f.dates[+which]||{}).gets;if(!g)return;if(g[t])delete g[t];else g[t]=true;gfDraw();}
function gfPdAdd(){const f=pdF();if(!f)return;f.dates.push({id:null,kind:"anniversary",label:"",m:"",d:"",y:"",gets:{}});gfDraw();}
function gfPdSet(i,k,v,redraw){const f=pdF(),x=f&&f.dates[i];if(!x||["kind","label","m","d","y"].indexOf(k)<0)return;x[k]=String(v==null?"":v);if(redraw)gfDraw();}
function gfPdDel(i){const f=pdF();if(!f||!f.dates[i])return;f.dates.splice(i,1);gfDraw();}
function gfPdCat(c){pdCat=c||"";gfDraw();}
function gfDatesAdd(){gfNewPerson();if(pdCat&&pdCat!=="kids"&&gfEdit&&groups().some(g=>g.id===pdCat)){gfEdit.form.group=pdCat;gfDraw();}}   // the add-person path, in the category she's looking at
const PD_CSS=`
.pd-row{gap:8px}
.pd-row .gf-pn{overflow-wrap:anywhere}
.pd-day{flex:none;width:30px;text-align:center;font-weight:900;font-size:16px;color:#be185d}
.pd-past{opacity:.55}
.pd-gets{flex:none;display:flex;gap:3px;font-size:15px;white-space:nowrap}
.pd-ed{border:1.5px solid var(--border);border-radius:10px;padding:8px;margin-top:6px;display:flex;flex-direction:column;gap:6px}
.pd-edr{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.pd-edr select,.pd-edr input{flex:1 1 96px;width:auto;min-width:0}
`;
Object.assign(window,{gfPdTick,gfPdAdd,gfPdSet,gfPdDel,gfPdCat,gfDatesAdd});
const PD_TEST={entries:pdEntries,of:pdOf,changes:pdChanges,apply:pdApply,dateStr:pdDateStr,form:pdForm,view:datesView,line:pdLine,cat:()=>pdCat,setCat:c=>{pdCat=c||"";},css:PD_CSS};
// PEOPLEDATES_END
// PEOPLEREMIND_START — ⏰ People & dates reminders, step 2 (her ask 2026-12-02: "if those things were the case, they need to show up
// in the reminders to buy a present, say a week before or whatever time the mom sets. Send a card, how many days would you need to send
// it ahead of time for it to get there about their birthday … make that adjustable as well."; her "Yes, start it" 2026-12-03).
// Lines come from the ticks step 1 saved (bdayGets, dates/<did>/gets), for each date's NEXT time (or the one just gone, for 7 days):
//   🎁 present   handed over: from (date − present days). Mailed: from (mail-by day − present days) — her week to buy it before it has
//                to go out (hub review 2026-12-03: from the date it showed up ON the mail-by day). "🎁 Present for <Name> — <what> <day>",
//                + "· mail it by <day>" unless handed over → ✓ Bought
//   ✉️ card      from (date − card days): "✉️ Have a card for <Name> — <what> <day>" → ✓ Have it; and, unless handed over, from 2 days
//                before the mail-by day: "✉️ Mail <Name>'s card by <day>" → ✓ Mailed (which also ends the "have a card" line)
//   💬 text / 📞 call   on the day itself, or from 5 PM the evening before if she picked that → ✓ Sent / ✓ Called
//   Mail-by day = the date − the mail days for how far that person is; a Sunday or a US postal holiday moves it to the day before
//   (again if that one is too). Missed: for 7 days after the date an unticked line says "belated — still send?"; then it drops.
// Where: the top of the 🎂 People & dates list (a "due" mark on the date's row) and Home Base's 🔴 NOW through window.giftNowLines —
// GIFTS_REMIND's own lines first and untouched, these after them; Mom only and the same loading rule (it asks GIFTS_REMIND first);
// a tap opens the 🎂 list. A line says a name, the kind of day and dates — never a present, an idea, a price or a section.
// Data (targeted, only when db && !dry):
//   gifts/people/<pid>.ship     "hand"|"near"|"far"|"abroad" — how it gets there (unset = mailed in the US), in the person's ONE update
//   gifts/settings/remind/{present, have, talk, mail/{near, us, far, abroad}}   her numbers (0–60 days; talk "morning"|"eve"),
//                               only the leaves she changed, ONE update
//   gifts/remDone/<pid>/<bday|did>/<year>/<present|have|mail|text|call> = when she ticked it — one leaf; ↩ Undo removes it. Keyed by
//                               the year of that date, so next year starts clean.
const PR_SHIP=[["hand","🤝","Handed over"],["near","📮","Mailed nearby"],["us","📮","Mailed in the US"],["far","✈️","Mailed to Alaska, Hawaii or Canada"],["abroad","🌍","Mailed overseas"]];
const PR_DEF={present:7,have:10,mail:{near:5,us:7,far:11,abroad:14},talk:"morning"};
const PR_MAX=60, PR_LATE=7, PR_MAIL_LEAD=2, PR_EVE_HOUR=17;
const PR_DONE={present:"✓ Bought",have:"✓ Have it",mail:"✓ Mailed",text:"✓ Sent",call:"✓ Called"};
const PR_ORDER=["present","have","mail","text","call"];
let prUndo=[];   // lines ticked on this visit → ↩ Undo
function prShipOf(p){const s=p&&p.ship;return PR_SHIP.some(x=>x[0]===s)?s:"us";}
function prNum(v,d){if(v===""||v==null)return d;const n=Number(v);return Number.isInteger(n)&&n>=0&&n<=PR_MAX?n:d;}
function prSet(){   // her numbers, the defaults where she has none
  const s=((gfData.settings||{}).remind)||{},m=s.mail||{},o={present:prNum(s.present,PR_DEF.present),have:prNum(s.have,PR_DEF.have),mail:{},talk:s.talk==="eve"?"eve":"morning"};
  Object.keys(PR_DEF.mail).forEach(k=>{o.mail[k]=prNum(m[k],PR_DEF.mail[k]);});return o;
}
// US postal holidays (the post office is closed): the date itself, and for the fixed ones its observed day (Saturday → the Friday
// before, Sunday → the Monday after — a Saturday Jan 1 is observed on Dec 31 of the year before).
function prNth(y,m,wd,n){const first=new Date(y,m-1,1,12).getDay();return y+"-"+pad2(m)+"-"+pad2(1+(wd-first+7)%7+(n-1)*7);}
function prLast(y,m,wd){const d=new Date(y,m,0,12);return y+"-"+pad2(m)+"-"+pad2(d.getDate()-(d.getDay()-wd+7)%7);}
function prHolidays(y){   // → {"YYYY-MM-DD": "name"} for year y
  const out={},put=(iso,n)=>{if(+iso.slice(0,4)===y&&!out[iso])out[iso]=n;};
  const fixed=[[1,1,"New Year's Day"],[6,19,"Juneteenth"],[7,4,"Independence Day"],[11,11,"Veterans Day"],[12,25,"Christmas Day"]];
  [y,y+1].forEach(Y=>fixed.forEach(f=>{const iso=Y+"-"+pad2(f[0])+"-"+pad2(f[1]),wd=new Date(iso+"T12:00:00").getDay();
    put(iso,f[2]);if(wd===6)put(addDays(iso,-1),f[2]+" (observed)");if(wd===0)put(addDays(iso,1),f[2]+" (observed)");}));
  put(prNth(y,1,1,3),"Martin Luther King Jr. Day");put(prNth(y,2,1,3),"Presidents' Day");put(prLast(y,5,1),"Memorial Day");
  put(prNth(y,9,1,1),"Labor Day");put(prNth(y,10,1,2),"Columbus Day");put(prNth(y,11,4,4),"Thanksgiving Day");
  return out;
}
const prHolCache={};
function prHoliday(iso){const y=+String(iso).slice(0,4);return (prHolCache[y]=prHolCache[y]||prHolidays(y))[iso]||"";}
function prMailBy(iso,days){let d=addDays(iso,-days),n=0;while(n++<14&&(new Date(d+"T12:00:00").getDay()===0||prHoliday(d)))d=addDays(d,-1);return d;}
function prWhat(e){return e.kind==="birthday"?"birthday":e.kind==="anniversary"?"anniversary":(e.label||"special day");}
function prDoneOf(pid,key,year){return ((((gfData.remDone||{})[pid]||{})[key]||{})[year])||{};}
function prLines(t,hour){   // → [{pid,key,year,what,iso,by,late,text}] showing on day t — names, kinds of day and dates only
  t=isIso(t)?t:today();if(hour==null)hour=new Date().getHours();
  const S=prSet(),out=[],from=addDays(t,-PR_LATE);
  people().forEach(p=>{
    const name=String(p.name||"").trim();if(!name)return;
    const ship=prShipOf(p),mailed=ship!=="hand";
    const D=[];if(p.birthday)D.push({key:"bday",kind:"birthday",date:p.birthday,gets:pdGets(p.bdayGets)});
    pdDates(p).forEach(x=>D.push({key:x.id,kind:x.kind==="other"?"other":"anniversary",label:x.label||"",date:x.date,when:x.when,nth:x.nth,gets:pdGets(x.gets)}));   // PEOPLEDATES3: + when, nth
    D.forEach(e=>{
      const g=e.gets;if(!Object.keys(g).length)return;
      const nb=pd3Next(e,from);if(!nb)return;   // PEOPLEDATES3: a floating or one-time date too
      const iso=nb.iso,late=iso<t,done=prDoneOf(p.id,e.key,nb.year),what=prWhat(e),mailBy=prMailBy(iso,S.mail[ship]);
      const day=what+" "+(late?"was "+remDate(iso):remWhen(t,iso)),belated=" · belated — still send?";
      const add=(w,start,by,text)=>{if(done[w]||t<start)return;out.push({pid:p.id,key:e.key,year:nb.year,what:w,iso,by,late,text});};
      if(g.present)add("present",addDays(mailed?mailBy:iso,-S.present),iso,"🎁 Present for "+name+" — "+day+
        (late?belated:mailed?(mailBy<t?" · mail it now":" · mail it by "+remWhen(t,mailBy)):""));
      if(g.card){
        if(!done.mail&&!(late&&mailed))add("have",addDays(iso,-S.have),iso,late?"✉️ Card for "+name+" — "+day+belated:"✉️ Have a card for "+name+" — "+day);
        if(mailed)add("mail",addDays(mailBy,-PR_MAIL_LEAD),mailBy,late?"✉️ Mail "+name+"'s card — "+day+belated:
          mailBy<t?"✉️ Mail "+name+"'s card now — "+day:"✉️ Mail "+name+"'s card "+(mailBy===t?"today":"by "+remWhen(t,mailBy)));
      }
      const talkOn=t>=iso||(S.talk==="eve"&&t===addDays(iso,-1)&&hour>=PR_EVE_HOUR);
      if(g.text&&talkOn)add("text",t,iso,"💬 Text "+name+" — "+day+(late?belated:""));
      if(g.call&&talkOn)add("call",t,iso,"📞 Call "+name+" — "+day+(late?" · belated — still call?":""));
    });
  });
  return out.sort((a,b)=>a.by.localeCompare(b.by)||a.iso.localeCompare(b.iso)||String(a.text).localeCompare(String(b.text))||PR_ORDER.indexOf(a.what)-PR_ORDER.indexOf(b.what));
}
function prCard(L){   // top of the 🎂 list: each line with its one tap, then this visit's ↩ Undo
  if(!L.length&&!prUndo.length)return "";
  return '<div class="gf-card pr-rem"><div class="gf-bd">'+L.map(r=>'<div class="pr-row"><span class="pr-tx'+(r.late?" pr-late":"")+'">'+esc(r.text)+'</span><button class="gf-pick pr-tick" onclick="gfPrTick(\''+esc(r.pid)+'\',\''+esc(r.key)+'\','+r.year+',\''+r.what+'\')">'+PR_DONE[r.what]+'</button></div>').join("")+
    prUndo.map((u,i)=>'<div class="pr-row pr-undo"><span class="pr-tx">'+PR_DONE[u.what]+' · '+esc(u.text)+'</span><button class="gf-tool gf-mini" onclick="gfPrUndo('+i+')">↩ Undo</button></div>').join("")+'</div></div>';
}
function prDue(e,L){return L.some(r=>r.pid===e.p.id&&r.key===(e.did||"bday"))?'<span class="pr-due">due</span>':'';}
function gfPrTick(pid,key,year,what){   // ONE leaf: gifts/remDone/<pid>/<key>/<year>/<what> — only for a line that's showing
  const r=prLines(today()).find(x=>x.pid===pid&&x.key===key&&x.year===+year&&x.what===what);if(!r)return gfDraw();
  const path=pid+"/"+key+"/"+r.year+"/"+what,ts=Date.now();
  pdApply(node("remDone"),{[path]:ts});write("gifts/remDone/"+path,ts,"set");
  prUndo.push({pid,key,year:r.year,what,text:r.text});gfDraw();
}
function gfPrUndo(i){const u=prUndo[+i];if(!u)return;const path=u.pid+"/"+u.key+"/"+u.year+"/"+u.what;
  pdApply(node("remDone"),{[path]:null});write("gifts/remDone/"+path,null,"remove");prUndo.splice(+i,1);gfDraw();}
function prShipField(){   // the person form: how it gets there
  const f=gfEdit.form;if(f.ship===undefined)f.ship=prShipOf(gfEdit.id?(gfData.people||{})[gfEdit.id]:null);
  return '<label class="gf-f wide"><span>📬 How it gets there</span><select onchange="gfSet(\'ship\',this.value)">'+PR_SHIP.map(s=>'<option value="'+s[0]+'"'+(f.ship===s[0]?" selected":"")+'>'+s[1]+' '+s[2]+'</option>').join("")+'</select></label>';
}
function prShipChange(f,old,pd){   // into the person's ONE update, only if it changed ("us" = unset)
  if(!pd||!f||f.ship===undefined)return;const v=PR_SHIP.some(x=>x[0]===f.ship)&&f.ship!=="us"?f.ship:null;
  if(v!==(PR_SHIP.some(x=>x[0]===(old&&old.ship))&&old.ship!=="us"?old.ship:null))pd.ship=v;
}
function gfPrTimes(){const S=prSet();gfEdit={kind:"remtimes",id:null,form:{present:String(S.present),have:String(S.have),near:String(S.mail.near),us:String(S.mail.us),far:String(S.mail.far),abroad:String(S.mail.abroad),talk:S.talk}};gfDraw();}
function prTimesSheet(){
  const f=gfEdit.form,num=(k,label)=>'<label class="gf-f"><span>'+label+'</span><input inputmode="numeric" maxlength="2" value="'+esc(f[k])+'" oninput="gfSet(\''+k+'\',this.value)"></label>';
  return '<div class="gf-form"><div class="gf-sub wide" style="margin:0">How many days before each date its reminder shows up (0 to '+PR_MAX+').</div>'+
    num("present","🎁 Present — days before")+num("have","✉️ Have a card — days before")+
    '<div class="gf-sub wide" style="margin:0">🎁 A present that gets mailed counts back from its mail-by day, so you have those days to buy it before it has to go out.</div>'+
    '<div class="gf-sub wide" style="margin:6px 0 0">✉️ Mail the card — days before, by how far it goes. A mail-by day on a Sunday or a postal holiday moves a day earlier.</div>'+
    num("near","📮 Nearby")+num("us","📮 In the US")+num("far","✈️ Alaska, Hawaii, Canada")+num("abroad","🌍 Overseas")+
    '<div class="gf-f wide"><span>💬 Text and 📞 call</span><div class="gf-picks">'+[["morning","☀️ The morning of the day"],["eve","🌙 The evening before"]].map(x=>'<button class="gf-pick'+(f.talk===x[0]?" on":"")+'" onclick="gfSetDraw(\'talk\',\''+x[0]+'\')">'+x[1]+'</button>').join("")+'</div></div></div>';
}
function prTimesSave(f){   // only the leaves she changed, ONE update; a number outside 0–60 stops with a toast
  const S=prSet(),up={};let bad=false;
  const chk=(k,path,cur)=>{const s=String(f[k]==null?"":f[k]).trim();if(!/^\d{1,2}$/.test(s)||+s>PR_MAX){bad=true;return;}if(+s!==cur)up[path]=+s;};
  chk("present","present",S.present);chk("have","have",S.have);Object.keys(PR_DEF.mail).forEach(k=>chk(k,"mail/"+k,S.mail[k]));
  if(bad){toast("Each one is a number of days, 0 to "+PR_MAX);return false;}
  const talk=f.talk==="eve"?"eve":"morning";if(talk!==S.talk)up.talk=talk;
  if(Object.keys(up).length){const st=node("settings");st.remind=pdApply(Object.assign({},st.remind||{}),up);write("gifts/settings/remind",up,"update");}
  return true;
}
SHEETS.remtimes=["⏰ Reminder times",prTimesSheet];
// 🔴 NOW on Home Base: GIFTS_REMIND's lines exactly as they were, then these (same gate: Mom only, never Dad's TV, [] until gifts/ is in)
const prNowBase=giftNowLines, prGoBase=gfRemGo;
function prNowLines(){
  const L=prNowBase();
  try{if(typeof momHere!=="function"||!momHere())return L;if(typeof _kioskD==="function"&&_kioskD())return L;}catch(e){return L;}
  if(!gfLoaded)return L;
  return L.concat(prLines(today()).map(r=>({kind:"people",text:r.text,n:1,view:"dates",occ:""})));
}
function prGo(view,oid,quiet){   // a 🎂 line tapped on Home Base (quiet: index.html opens Gifts next) → the 🎂 People & dates list
  if(view!=="dates")return prGoBase(view,oid,quiet);
  gfSelOn=false;gfSel={};gfEdit=null;if(quiet){window.gfGoDates=1;return;}
  gfView="dates";gfDraw();try{window.scrollTo(0,0);}catch(e){}
}
const PR_CSS=`
.pr-rem{border:2px solid #fcd34d;box-shadow:none}
.pr-rem .gf-bd{padding:4px 12px}
.pr-row{display:flex;align-items:center;gap:8px;border-top:1px solid #fef3c7;padding:7px 0}
.pr-row:first-child{border-top:none}
.pr-tx{flex:1;min-width:0;font-size:13px;font-weight:700;line-height:1.35;overflow-wrap:anywhere}
.pr-late{color:#92400e}
.pr-tick{flex:none;white-space:nowrap}
.pr-undo .pr-tx{font-weight:500;color:#94a3b8;text-decoration:line-through}
.pr-due{flex:none;font-size:10px;font-weight:800;color:#92400e;background:#fef3c7;border-radius:99px;padding:1px 7px;white-space:nowrap}
`;
Object.assign(window,{giftNowLines:prNowLines,gfRemGo:prGo,gfPrTick,gfPrUndo,gfPrTimes});
window._prTest={lines:prLines,holidays:prHolidays,holiday:prHoliday,mailBy:prMailBy,settings:prSet,ship:prShipOf,card:prCard,undo:()=>prUndo,resetUndo:()=>{prUndo=[];},css:PR_CSS,DEF:PR_DEF};
// PEOPLEREMIND_END
// PEOPLEDATES3_START — 🎂 People & dates, step 3 (her ask 2026-12-02: "a master birthday list … reminders … anniversaries and any
// other important date type things that are important for making sure you shop"; her "also do all next steps" 2026-12-04). Three things:
//   1. 🗓 Month batch — from the 25th, ONE line for next month on the 🎂 list and in 🔴 NOW: "January has 5 dates: 3 cards, 2 presents".
//      🛒 Add cards and stamps puts one line per card that month needs (+ ONE "Stamps" line if any card is mailed) on the Shopping List
//      through index.html's own grocery writer grCreate, each with a back-link (src "🎂 People & dates", ref {pd:"<YYYY-MM>/<pid>_<key>"}).
//      A second tap adds only cards that weren't added yet (Stamps once a month). ✓ Done ends the line for that month (↩ Undo as step 2).
//      Never a present's name or an idea — counts, kinds of day and (on the Shopping List) "Birthday card for <Name>".
//   2. Floating and one-time dates on a person's other dates: "every year on the Nth <weekday> of <month>" (quick picks Mother's Day,
//      Father's Day, Thanksgiving) and "just once on <date>". The list, the reminders and the calendar work each one out; a one-time
//      date is gone once it has passed (the reminders keep it the usual 7 belated days).
//   3. 🎂 / 💍 / ⭐ on Mom's Day ▸ 🗓 Schedule ▸ Month — window.gfPdCalMarks(year, month) answers the marks for that month, worked out
//      every time from the people (never saved as calendar events). index.html asks only if this file is ALREADY on the page (no load,
//      no listener) and only from Mom's Schedule Month; this answers {} unless Mom is here, gifts/ is in, and it isn't Dad's link, the
//      TV, the School Room or Kids' Corner.
// Data (targeted, only when db && !dry):
//   gifts/people/<pid>/dates/<did>.when = "nth" | "once"   (absent = every year on .date, as in step 1)
//   gifts/people/<pid>/dates/<did>.nth  = "MM-N-W"         month, which one (1–4, 5 = the last), weekday (0 = Sunday); no .date
//                                                          "once": .date is "YYYY-MM-DD" (a year is needed). Saved in the person's ONE update.
//   gifts/monthBatch/<YYYY-MM>/{cards/<pid>_<key>, stamps} = the Shopping List item's id — what's been added; ONE update a tap
//   gifts/remDone/_month/<MM>/<YYYY>/batch = when she ticked ✓ Done (one leaf; ↩ Undo removes it — the step-2 tick path)
// Shopping List writes are grCreate's own (kitchen/grocery/items/<id>, one set each) and are skipped in dry-run.
const PD3_FROM=25;   // the day of the month the batch line starts
const PD3_NTH=[["1","1st"],["2","2nd"],["3","3rd"],["4","4th"],["5","Last"]];
const PD3_WD=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const PD3_PICKS=[["Mother's Day","05-2-0"],["Father's Day","06-3-0"],["Thanksgiving","11-4-4"]];
const PD3_WHEN=[["year","Every year on this day"],["nth","Every year on a set weekday (like the 2nd Sunday of May)"],["once","Just once"]];
function pd3Nth(s){const m=/^(\d{2})-([1-5])-([0-6])$/.exec(String(s||""));if(!m||+m[1]<1||+m[1]>12)return null;return {m:+m[1],n:+m[2],wd:+m[3]};}
function pd3On(y,q){return q.n===5?prLast(y,q.m,q.wd):prNth(y,q.m,q.wd,q.n);}
function pd3Next(x,from){   // a date (or a birthday entry) → its next time on or after `from` — every year, Nth weekday, or once
  from=from||today();
  if(x&&x.when==="nth"){const q=pd3Nth(x.nth);if(!q)return null;let y=+from.slice(0,4),iso=pd3On(y,q);if(iso<from)iso=pd3On(++y,q);return {iso,year:y,age:null,days:dayDiff(from,iso)};}
  if(x&&x.when==="once"){const d=String(x.date||"");return isIso(d)&&d>=from?{iso:d,year:+d.slice(0,4),age:null,days:dayDiff(from,d)}:null;}
  return nextBday(x&&x.date,from);
}
function pd3Row(x){   // a saved date → the form row's extra fields ({} for an every-year date, so its row is step 1's)
  if(x&&x.when==="nth"){const q=pd3Nth(x.nth)||{};return {when:"nth",m:q.m?String(q.m):"",n:q.n?String(q.n):"",wd:q.wd!=null?String(q.wd):"",d:"",y:""};}
  return x&&x.when==="once"?{when:"once"}:{};
}
function pd3Str(x){   // a form row → {date} (every year, step 1) | {when:"nth",nth} | {when:"once",date} | {err}
  if(x.when==="nth"){const m=+x.m,n=+x.n,wd=x.wd===""||x.wd==null?-1:+x.wd;
    if(!(m>=1&&m<=12)||!(n>=1&&n<=5)||!(wd>=0&&wd<=6))return {err:"Pick which one, the day and the month for each date"};
    return {when:"nth",nth:pad2(m)+"-"+n+"-"+wd};}
  const r=pdDateStr(x);if(r.err||x.when!=="once")return r;
  return r.date.charAt(0)==="-"?{err:"A one-time date needs its year"}:{when:"once",date:r.date};
}
function pd3Rec(r){return r.when==="nth"?{when:"nth",nth:r.nth}:r.when==="once"?{when:"once",date:r.date}:{date:r.date};}
function pd3Up(up,p,o,r){const w=pd3Rec(r);["date","when","nth"].forEach(k=>{if((o[k]||"")!==(w[k]||""))up[p+k]=w[k]||null;});}   // only the leaves that changed
function pd3DateRow(i,x){   // the person form: how often, then the day
  const w=x.when==="nth"||x.when==="once"?x.when:"year",sel=(k,opts,cur,first)=>'<select onchange="gfPd3Set('+i+',\''+k+'\',this.value)">'+(first?'<option value="">'+first+'</option>':'')+opts.map(o=>'<option value="'+o[0]+'"'+(String(cur)===o[0]?" selected":"")+'>'+o[1]+'</option>').join("")+'</select>';
  let h='<div class="pd-edr">'+sel("when",PD3_WHEN,w)+'</div>';
  if(w==="nth")return h+'<div class="pd-edr">'+sel("n",PD3_NTH,x.n,"Which")+sel("wd",PD3_WD.map((n,j)=>[String(j),n]),x.wd,"Day")+'<span class="pd3-of">of</span>'+sel("m",PD_MONTHS.map((n,j)=>[String(j+1),n]),x.m,"Month")+'</div>'+
    '<div class="gf-picks">'+PD3_PICKS.map((p,j)=>'<button class="gf-pick'+(x.label===p[0]&&pad2(+x.m)+"-"+x.n+"-"+x.wd===p[1]?" on":"")+'" onclick="gfPd3Pick('+i+','+j+')">'+esc(p[0])+'</button>').join("")+'</div>';
  return h+'<div class="pd-edr">'+sel("m",PD_MONTHS.map((n,j)=>[String(j+1),n]),+x.m||"","Month")+sel("d",Array.from({length:31},(_,j)=>[String(j+1),String(j+1)]),+x.d||"","Day")+
    '<input inputmode="numeric" maxlength="4" placeholder="'+(w==="once"?"Year":"Year (if known)")+'" value="'+esc(x.y)+'" oninput="gfPdSet('+i+',\'y\',this.value)"></div>';
}
function gfPd3Set(i,k,v){const f=pdF(),x=f&&f.dates[+i];if(!x||["when","n","wd","m","d"].indexOf(k)<0)return;x[k]=String(v==null?"":v);if(k==="when"&&x[k]==="year")delete x.when;gfDraw();}
function gfPd3Pick(i,j){const f=pdF(),x=f&&f.dates[+i],p=PD3_PICKS[+j],q=p&&pd3Nth(p[1]);if(!x||!q)return;
  if(!String(x.label||"").trim()||PD3_PICKS.some(o=>o[0]===x.label))x.label=p[0];
  Object.assign(x,{kind:"other",when:"nth",m:String(q.m),n:String(q.n),wd:String(q.wd),d:"",y:""});gfDraw();}
// ── 🗓 the month batch ──
function pd3Next1(t){let y=+t.slice(0,4),m=+t.slice(5,7)+1;if(m>12){m=1;y++;}return {y,m,ym:y+"-"+pad2(m)};}
function pd3Batch(t){   // → null, or next month's {ym, text, n, cards, presents, mailed, todo:[cards not yet added], stampsTodo, added}
  t=isIso(t)?t:today();if(+t.slice(8)<PD3_FROM)return null;
  const M=pd3Next1(t);if((prDoneOf("_month",pad2(M.m),M.y)||{}).batch)return null;
  const E=[];people().forEach(p=>{if(!String(p.name||"").trim())return;pdOf(p,M.ym+"-01").forEach(e=>{if(e.iso.slice(0,7)===M.ym)E.push(e);});});
  const cards=E.filter(e=>e.gets.card),presents=E.filter(e=>e.gets.present).length;
  if(!cards.length&&!presents)return null;
  const rec=(gfData.monthBatch||{})[M.ym]||{},had=rec.cards||{};
  const C=cards.map(e=>{const nm=String(e.p.name).trim(),k=e.p.id+"_"+(e.did||"bday"),w=prWhat(e);
    return {k,pid:e.p.id,iso:e.iso,mailed:prShipOf(e.p)!=="hand",item:w.charAt(0).toUpperCase()+w.slice(1)+" card for "+nm};}).sort((a,b)=>a.iso.localeCompare(b.iso)||a.item.localeCompare(b.item));
  const mailed=C.filter(c=>c.mailed).length,todo=C.filter(c=>!had[c.k]);
  const text="🗓 "+PD_MONTHS[M.m-1]+" has "+plural(E.length,"date")+": "+[C.length?plural(C.length,"card"):"",presents?plural(presents,"present"):""].filter(Boolean).join(", ");
  return {ym:M.ym,y:M.y,m:M.m,text,n:E.length,cards:C,presents,mailed,todo,stampsTodo:mailed>0&&!rec.stamps,stampsAdded:!!rec.stamps,added:C.length-todo.length};
}
function pd3Card(t){   // the 🎂 list, at the top: the batch line, its 🛒 and ✓ Done
  const b=pd3Batch(t);if(!b)return "";
  if(typeof document!=="undefined"&&document.getElementById&&!document.getElementById("pd3-style")){try{const s=document.createElement("style");s.id="pd3-style";s.textContent=PD3_CSS;document.head.appendChild(s);}catch(e){}}
  const add=b.todo.length||b.stampsTodo?(b.added?"🛒 Add "+(b.todo.length?plural(b.todo.length,"more card"):"stamps"):b.mailed?"🛒 Add cards and stamps":"🛒 Add cards"):"";
  return '<div class="gf-card pr-rem pd3-bat"><div class="gf-bd"><div class="pr-row"><span class="pr-tx">'+esc(b.text)+
    (b.added?'<span class="gf-pc">'+plural(b.added,"card")+(b.stampsAdded?" and stamps":"")+' on the Shopping List</span>':'')+'</span>'+
    (add?'<button class="gf-tool pd3-add" onclick="gfPd3Add()">'+add+'</button>':'')+
    '<button class="gf-pick pr-tick" onclick="gfPd3Done()">✓ Done</button></div></div></div>';
}
function gfPd3Add(){   // one line per card not added yet (+ Stamps once) → the Shopping List; what went on → gifts/monthBatch/<ym>, ONE update
  const b=pd3Batch(today());if(!b)return gfDraw();
  if(!b.todo.length&&!b.stampsTodo){toast("Already on the Shopping List");return gfDraw();}
  if(dry()){toast("Dry run — nothing added");return;}
  if(typeof grCreate!=="function"||typeof grData==="undefined"||!grData||!grData.items){toast("The Shopping List isn't ready — open it once, then try again");return;}
  const src={k:"pd",lbl:"🎂 People & dates"},up={};
  b.todo.forEach(c=>{const id=grCreate({name:c.item,ref:{pd:b.ym+"/"+c.k}},src,null);if(id)up["cards/"+c.k]=id;});
  if(b.stampsTodo){const id=grCreate({name:"Stamps",qty:b.mailed,ref:{pd:b.ym+"/stamps"}},src,null);if(id)up.stamps=id;}
  if(!Object.keys(up).length)return gfDraw();
  const mb=node("monthBatch");mb[b.ym]=pdApply(Object.assign({},mb[b.ym]||{}),up);write("gifts/monthBatch/"+b.ym,up,"update");
  const nc=Object.keys(up).filter(k=>k!=="stamps").length;
  toast("🛒 Added "+[nc?plural(nc,"card"):"",up.stamps?"stamps":""].filter(Boolean).join(" and ")+" to the Shopping List");gfDraw();
}
function gfPd3Done(){   // ✓ Done for next month: ONE leaf on the step-2 tick path (↩ Undo there removes it)
  const b=pd3Batch(today());if(!b)return gfDraw();
  const path="_month/"+pad2(b.m)+"/"+b.y+"/batch",ts=Date.now();
  pdApply(node("remDone"),{[path]:ts});write("gifts/remDone/"+path,ts,"set");
  prUndo.push({pid:"_month",key:pad2(b.m),year:b.y,what:"batch",text:b.text});gfDraw();
}
if(typeof PR_DONE!=="undefined")PR_DONE.batch="✓ Done";   // ↩ Undo's words for it
// 🔴 NOW: everything that was there, then the batch line (Mom only, never Dad's TV, nothing until gifts/ is in)
const pd3NowBase=window.giftNowLines;
function pd3Now(){
  const L=pd3NowBase();
  try{if(typeof momHere!=="function"||!momHere())return L;if(typeof _kioskD==="function"&&_kioskD())return L;}catch(e){return L;}
  if(!gfLoaded)return L;const b=pd3Batch(today());
  return b?L.concat([{kind:"people",text:b.text,n:1,view:"dates",occ:""}]):L;
}
// ── 🎂 the Month calendar's marks (read-only; nothing stored) ──
const PD3_MARK={birthday:"🎂",anniversary:"💍",other:"⭐"};
function pd3Marks(y,m){   // → {"YYYY-MM-DD": {m:"🎂💍", t:"🎂 <Name> · 💍 <Name>"}} for month m (1–12) of year y
  y=+y;m=+m;if(!(y>=1900&&y<=2200)||!(m>=1&&m<=12))return {};
  const ym=y+"-"+pad2(m),out={};
  people().forEach(p=>{const nm=String(p.name||"").trim();if(!nm)return;pdOf(p,ym+"-01").forEach(e=>{if(e.iso.slice(0,7)!==ym)return;
    const o=out[e.iso]=out[e.iso]||{m:"",t:[]},mk=PD3_MARK[e.kind]||"⭐";if(o.m.indexOf(mk)<0)o.m+=mk;o.t.push(mk+" "+nm+(e.kind==="other"&&e.label?" — "+e.label:""));});});
  Object.keys(out).forEach(k=>{out[k].t=out[k].t.join(" · ");});
  return out;
}
function gfPdCalMarks(y,m){   // index.html's Month view asks this ONLY if gifts.js is already here — {} for anyone but Mom, before gifts/ is in, on a kiosk
  try{if(typeof momHere!=="function"||!momHere())return {};
    if([typeof _kioskD==="function"&&_kioskD(),typeof _kiosk==="function"&&_kiosk(),typeof _kioskR==="function"&&_kioskR(),typeof _kioskK==="function"&&_kioskK()].some(Boolean))return {};}catch(e){return {};}
  if(!gfOn||!gfLoaded)return {};
  return pd3Marks(y,m);
}
const PD3_CSS=`
.pd3-bat .pr-row{flex-wrap:wrap}
.pd3-add{flex:none;white-space:nowrap}
.pd3-of{flex:none;font-size:12px;font-weight:700;color:var(--muted)}
`;
Object.assign(window,{giftNowLines:pd3Now,gfPd3Set,gfPd3Pick:autoTap(gfPd3Pick),gfPd3Add,gfPd3Done,gfPdCalMarks});
window._pd3Test={next:pd3Next,nth:pd3Nth,str:pd3Str,row:pd3Row,batch:pd3Batch,card:pd3Card,marks:pd3Marks,calMarks:gfPdCalMarks,dateRow:pd3DateRow,css:PD3_CSS,PICKS:PD3_PICKS};
// PEOPLEDATES3_END

// GIFTORDER_START — 🧾 Order and receipt on a bought present (Andrew's ask 2026-12-24: "when I click something that I have bought … it
// should also link up to the actual order and also show the actual uploaded receipt so someone could backtrack to figure out where it
// is or if it arrived"): opening a present that's past 💭 Idea shows, under its name,
//   · where it stands: status, 📦 by / late, 📍 spot · store, day bought, order #, the receipt's total
//   · 📦 Open the order: the order page link she pasted, else an Amazon order's own page made from its order number
//   · the receipt's photos, small; tap one to see it full width (tap again to shrink). Read once a visit, only when such a present opens.
// Data (targeted): gifts/receipts/<rid>/orderUrl — one link for every present on that receipt; a present with no receipt keeps its own in
// gifts/items/<iid>.orderUrl. Written only when she changes it. Mom's sheet only: Dad's never shows it.
let gfOrdBig=null;   // the receipt photo shown full width in the open present
function orderUrlOk(u){u=String(u||"").trim();return /^https?:\/\/[^\s"'<>]+$/i.test(u)?u:"";}
function orderRcpt(it){const r=it&&it.rcpt&&(gfData.receipts||{})[it.rcpt];return r?Object.assign({id:it.rcpt},r):null;}
function orderShows(it){return !!it&&ours(it)&&(!!it.rcpt||(it.status||"idea")!=="idea");}
function orderUrlOwn(it){const r=orderRcpt(it);return String((r?r.orderUrl:it.orderUrl)||"");}
function orderAmazon(x){const n=String((x&&x.orderNo)||"").replace(/[^0-9-]/g,""),st=String((x&&x.store)||"").trim();return /^\d{3}-\d{7}-\d{7}$/.test(n)&&(!st||/amazon/i.test(st))?"https://www.amazon.com/gp/your-account/order-details?orderID="+n:"";}
function orderUrlFor(x){return orderUrlOk(x&&x.orderUrl)||orderAmazon(x);}
function orderBtn(u){return u?'<a class="gf-tool gf-ordb" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">📦 Open the order</a>':"";}
function orderOpenOn(rid){return !!(gfEdit&&gfEdit.kind==="item"&&gfEdit.id&&((gfData.items||{})[gfEdit.id]||{}).rcpt===rid);}
function orderPart(f){
  const it=gfEdit.id&&(gfData.items||{})[gfEdit.id];if(!orderShows(it)||f.from)return "";
  const r=orderRcpt(it),src=r||it,no=(r&&r.orderNo)||it.orderNo,s=st(it.status),auto=orderAmazon({store:src.store,orderNo:no}),url=orderUrlOk(f.orderUrl)||auto;
  const facts=[src.store?esc(src.store):"",r&&r.iso?"bought "+esc(shortDate(r.iso)):"",no?"order #"+esc(no):"",r&&r.total!=null?"receipt total "+money(r.total):""].filter(Boolean);
  let h='<div class="gf-f wide gf-ord"><span>🧾 Order and receipt</span><div class="gf-im" style="margin-top:0">'+chip(s[1],s[2])+dueChip(it)+(it.where?'<span>📍 '+esc(it.where)+'</span>':'')+'</div>'+(facts.length?'<div class="gf-ordf">'+facts.join(" · ")+'</div>':'');
  if(url)h+='<div class="gf-acts">'+orderBtn(url)+'</div>';
  h+=r?orderPhotos(r):'<div class="gf-ordn">No receipt is linked to this present.</div>';
  h+=field("orderUrl",auto?"Different order page link (optional)":"Order page link (paste it from the store's site or email)","https://…");
  return h+'</div>';
}
function orderPhotos(r){
  const P=gfPhotos[r.id];if(!r.photoCount||!Array.isArray(P)||!P.length)return rcptPhotos(r);
  const big=gfOrdBig!=null&&P[gfOrdBig]?P[gfOrdBig]:"";
  return '<div class="gf-rcph">'+P.map((u,i)=>/^data:application\/pdf/.test(u)?'<button class="gf-tool" onclick="gfRcptPdf(\''+esc(r.id)+'\','+i+')">📄 Open the PDF</button>':'<button class="gf-ordt" aria-label="Show this receipt photo" onclick="gfOrdPhoto('+i+')"><img alt="" src="'+esc(u)+'"></button>').join("")+'</div>'+
    (big?'<div class="gf-rcbig" onclick="gfOrdPhoto('+gfOrdBig+')"><img alt="Receipt" src="'+esc(big)+'"></div>':'<div class="gf-ordn">Tap a receipt to see it big.</div>');
}
function gfOrdPhoto(i){gfOrdBig=gfOrdBig===i?null:i;gfDraw();}
function orderSave(id,f){   // true = changed and written (ONE leaf) · false = it isn't a web link · null = nothing to do
  const it=(gfData.items||{})[id];if(!orderShows(it)||f.orderUrl===undefined)return null;
  const v=String(f.orderUrl||"").trim();if(v===orderUrlOwn(it).trim())return null;if(v&&!orderUrlOk(v))return false;
  const r=it.rcpt&&(gfData.receipts||{})[it.rcpt],at=r||it;if(v)at.orderUrl=v;else delete at.orderUrl;
  write((r?"gifts/receipts/"+it.rcpt:"gifts/items/"+id)+"/orderUrl",v||null,v?"set":"remove");return true;
}
const ORDER_CSS=`
.gf-ord{border:1.5px solid var(--border);border-radius:12px;padding:10px 12px;background:#f8fafc;gap:7px}
.gf-ordf{font-size:13px;font-weight:600;color:#0f172a;line-height:1.4;overflow-wrap:anywhere}
.gf-ordn{font-size:12px;font-weight:500}
.gf-ordb{text-decoration:none;display:inline-block}
.gf-ordt{width:72px;height:72px;padding:0;border:1.5px solid var(--border);border-radius:9px;overflow:hidden;background:#fff;cursor:pointer}
.gf-ordt img{width:100%;height:100%;object-fit:cover;display:block}
`;
Object.assign(window,{gfOrdPhoto});
const ORDER_TEST={url:orderUrlFor,part:()=>gfEdit?orderPart(gfEdit.form):""};
// GIFTORDER_END

// GIFTPAPER_START — 🎨 Wrapping papers (Andrew's ask 2026-12-22: "assign wrapping papers … each of my kids … will all have their own
// individual wrapping paper, but then there will also be wrapping paper that will be all the kids … just Lucy and Julian, or just Lucy
// and Ellis … I don't like to label them, so it'd be really cool if I could assign a wrapping paper and then be able to look by the
// wrapping paper … could be like a written, but it could also be a small picture where I take a picture of the wrapping paper"):
//   · 🎨 Papers lists this holiday's papers: picture, name, who it's for, how many presents. Tap one → every present in it and who each
//     is for. A paper only typed on a present shows too, with a button to give it a picture and people.
//   · A paper has a name, a picture, or both, and who it's for (one, any two, all the kids …). No name typed = it's called by its people
//     ("Lucy + Ellis"), or "Paper 1" — and follows them if they change (auto).
//   · A new present fills in the paper for EXACTLY its people (defaultPaper). Presents already on the list get it only when she taps
//     "Put it on N presents" — the ones for exactly those people, this holiday, not given, with no paper yet.
//   · The picture is a small square from the middle of the photo (PAPER_PX, about 10 KB), so it can sit on the paper itself.
//   · Papers belong to ONE holiday: Christmas paper never fills in on a birthday present.
// Data (targeted): gifts/papers/<id> {occ, name, auto?, pids?:[…], pic?, ts} — a present carries the paper's name in items/<iid>.paper as
// before, so 🎀 To wrap, Eve and Dad's list read it unchanged. A rename = ONE multi-path update: the paper + every present that has it.
// Deleting a paper takes away its picture and people; its presents keep the name.
let gfPaperK=null;   // the paper open in 🎨 Papers (its name, lower case)
const PAPER_PX=240;
function paperKey(n){return String(n||"").trim().toLowerCase();}
function papers(oid){const o=gfData.papers||{};return Object.keys(o).filter(id=>o[id]&&o[id].name&&o[id].occ===oid).map(id=>Object.assign({},o[id],{id,pids:pidsOf(o[id])})).sort((a,b)=>(a.ts||0)-(b.ts||0));}
function paperNamed(name,oid){const k=paperKey(name);return k?papers(oid).find(p=>paperKey(p.name)===k)||null:null;}
function paperFor(pids,oid){const want=(pids||[]).slice().sort().join();return want?papers(oid).find(p=>p.pids.slice().sort().join()===want)||null:null;}
function paperImg(p,cls){return p&&/^data:image\//.test(p.pic||"")?'<img class="'+cls+'" alt="" src="'+esc(p.pic)+'">':"";}
function paperPic(name,oid){return paperImg(paperNamed(name,oid),"gf-ppic");}
function paperWho(pids){const K=kids().map(k=>k.id);return !pids.length?"":K.length>1&&pids.length===K.length&&K.every(k=>pids.indexOf(k)>=0)?"All the kids":pids.map(x=>(person(x)||{}).name||"?").join(" + ");}
function paperItems(key,oid){return items(oid).filter(it=>live(it)&&paperKey(it.paper)===key);}
function paperBare(p){const want=p.pids.slice().sort().join();return want?items(p.occ).filter(it=>live(it)&&it.status!=="given"&&!paperKey(it.paper)&&pidsOf(it).slice().sort().join()===want):[];}
function paperPicks(f){   // on a present: this holiday's papers (the ones for exactly its people first), then names typed before
  const S=papers(f.occ),want=f.pids.slice().sort().join(),fits=p=>!!want&&p.pids.slice().sort().join()===want,on=paperKey(f.paper);
  const btn=(name,img)=>'<button class="gf-pick'+(paperKey(name)===on?" on":"")+'" onclick="gfSetDraw(\'paper\','+esc(JSON.stringify(name))+')">'+img+esc(name)+'</button>';
  const L=S.filter(fits).concat(S.filter(p=>!fits(p))).map(p=>btn(p.name,paperImg(p,"gf-ppic"))).concat(distinct("paper").filter(n=>!S.some(p=>paperKey(p.name)===paperKey(n))).map(n=>btn(n,"")));
  return L.length?'<div class="gf-picks">'+L.join("")+'</div>':"";
}
function papersView(o){
  if(gfPaperK){const h=paperPage(o,gfPaperK);if(h)return h;gfPaperK=null;}
  const S=papers(o.id),n=(c)=>c+" present"+(c===1?"":"s");
  let h=intro("Which paper is whose, so nothing needs a label. Tap a paper to see what's wrapped in it.")+'<div class="gf-acts" style="margin-bottom:10px"><button class="gf-tool gf-save" onclick="gfPaperNew()">＋ Add a paper</button></div>';
  const row=(name,p)=>'<button class="gf-prow" onclick="gfPaperOpen('+esc(JSON.stringify(name))+')">'+(paperImg(p,"gf-pthumb")||'<span class="gf-pthumb">🎀</span>')+
    '<span class="gf-pn">'+esc(name)+'<span class="gf-pc">'+(p&&p.pids.length?"For "+esc(paperWho(p.pids)):"Not set for anyone yet")+'</span></span><span class="gf-amt"><small>'+n(paperItems(paperKey(name),o.id).length)+'</small></span></button>';
  if(S.length)h+='<div class="gf-card"><div class="gf-bd">'+S.map(p=>row(p.name,p)).join("")+'</div></div>';
  const typed=groupBy(items(o.id).filter(it=>live(it)&&paperKey(it.paper)&&!paperNamed(it.paper,o.id)),it=>it.paper,"");
  if(typed.length)h+='<div class="gf-card"><div class="gf-ghd"><span>Typed on presents</span></div><div class="gf-bd">'+typed.map(g=>row(g.label,null)).join("")+'</div></div>';
  if(!S.length&&!typed.length)h+='<div class="gf-card"><div class="gf-empty">No papers yet. Add one with a picture, a name, or both.</div></div>';
  return h;
}
function paperPage(o,key){
  const p=paperNamed(key,o.id),L=paperItems(key,o.id);if(!p&&!L.length)return "";
  const name=p?p.name:String(L[0].paper).trim(),bare=p?paperBare(p):[];
  return '<button class="gf-tool" style="margin-bottom:8px" onclick="gfGo(\'papers\')">← All papers</button>'+
    '<div class="gf-card"><div class="gf-bd gf-phead">'+(paperImg(p,"gf-pbig")||'<span class="gf-pbig">🎀</span>')+'<div style="flex:1;min-width:0"><div class="gf-h2">'+esc(name)+'</div><div class="gf-line">'+(p&&p.pids.length?"For <b>"+esc(paperWho(p.pids))+"</b>":"Not set for anyone yet")+'</div>'+
    '<div class="gf-acts" style="margin-top:8px">'+(p?'<button class="gf-tool" onclick="gfPaperEdit(\''+esc(p.id)+'\')">✏️ Change</button>':'<button class="gf-tool" onclick="gfPaperNew('+esc(JSON.stringify(name))+')">＋ Picture and who it\'s for</button>')+
    (bare.length?'<button class="gf-tool" onclick="gfPaperFill(\''+esc(p.id)+'\')">🎀 Put it on '+bare.length+' present'+(bare.length===1?"":"s")+' for '+esc(paperWho(p.pids))+' with no paper yet</button>':'')+'</div></div></div></div>'+
    (L.length?listCard("In this paper",L.length+"",L):'<div class="gf-card"><div class="gf-empty">No presents in this paper yet.</div></div>');
}
function gfPaperOpen(name){gfPaperK=paperKey(name);gfDraw();try{window.scrollTo(0,0);}catch(e){}}
function gfPaperNew(name){const oid=curOcc();if(!oid)return;name=String(name||"");gfEdit={kind:"paper",id:null,form:{occ:oid,name,was:name,pids:[],pic:"",msg:""}};gfDraw();}
function gfPaperEdit(id){const p=(gfData.papers||{})[id];if(!p)return;gfEdit={kind:"paper",id,form:{occ:p.occ,name:p.auto?"":p.name,was:p.name,pids:pidsOf(p).slice(),pic:p.pic||"",msg:""}};gfDraw();}
function paperSheet(){
  const f=gfEdit.form,K=kids().map(k=>k.id),all=K.length>1&&f.pids.length===K.length&&K.every(k=>f.pids.indexOf(k)>=0);
  let h='<div class="gf-form"><div class="gf-f wide"><span>📷 Picture of the paper (the middle of the photo is kept)</span><div class="gf-phead" style="margin-top:4px">'+(paperImg(f,"gf-pbig")||'<span class="gf-pbig">🎀</span>')+
    '<div class="gf-acts"><label class="gf-tool"><input type="file" accept="image/*" onchange="gfPaperPic(this)" style="display:none">'+(f.busy?"⏳ One moment…":f.pic?"📷 Change picture":"📷 Add a picture")+'</label>'+(f.pic?'<button class="gf-tool" onclick="gfSetDraw(\'pic\',\'\')">✕ Take it off</button>':'')+'</div></div>'+(f.msg?'<div style="color:#b45309">'+esc(f.msg)+'</div>':'')+'</div>';
  h+='<div class="gf-f wide"><span>Who it\'s for (tap one, two, or more)</span><div class="gf-picks">'+(K.length>1?'<button class="gf-pick'+(all?" on":"")+'" onclick="gfPaperAll()">All the kids</button>':'')+
    people().map(p=>{const on=f.pids.indexOf(p.id)>=0;return '<button class="gf-pick'+(on?" on":"")+'" style="'+(on?"background:"+esc(p.color||"#0f172a")+";border-color:"+esc(p.color||"#0f172a"):"")+'" onclick="gfPaperPid(\''+esc(p.id)+'\')">'+esc(p.name)+'</button>';}).join("")+'</div></div>';
  return h+'<div class="gf-f wide">'+field("name","Name (optional)",paperWho(f.pids)||"e.g. gold stars")+'</div></div>';
}
function paperF(){return gfEdit&&gfEdit.kind==="paper"?gfEdit.form:null;}
function gfPaperPid(pid){const f=paperF();if(!f)return;const i=f.pids.indexOf(pid);if(i>=0)f.pids.splice(i,1);else f.pids.push(pid);gfDraw();}
function gfPaperAll(){const f=paperF();if(!f)return;const K=kids().map(k=>k.id);f.pids=f.pids.length===K.length&&K.every(k=>f.pids.indexOf(k)>=0)?[]:K;gfDraw();}
function squareTo(file,px,q){return new Promise((res,rej)=>{const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{try{const d=Math.min(img.width,img.height),c=document.createElement("canvas");c.width=c.height=px;c.getContext("2d").drawImage(img,(img.width-d)/2,(img.height-d)/2,d,d,0,0,px,px);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",q));}catch(e){rej(e);}};
  img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Couldn't read that picture."));};img.src=url;});}
async function gfPaperPic(input){
  const E=gfEdit,f=paperF(),file=input&&input.files&&input.files[0];if(!f||!file)return;f.busy=true;f.msg="";gfDraw();
  try{f.pic=await squareTo(file,PAPER_PX,0.72);}catch(e){f.msg="That picture couldn't be read. Try a different one.";}
  f.busy=false;if(gfEdit===E){sheetAuto();gfDraw();}   // GIFTAUTOALL: a paper already on the list saves its new picture
}
function paperSave(id,f){
  if(f.busy){toast("The picture is still loading");return false;}
  const typed=String(f.name||"").trim().slice(0,80),others=papers(f.occ).filter(p=>p.id!==id),taken=n=>others.some(p=>paperKey(p.name)===paperKey(n));
  if(!typed&&!f.pic&&!f.pids.length){toast("Add a picture, a name, or who it's for");return false;}
  if(typed&&taken(typed)){toast("There's already a paper called "+typed);return false;}
  let name=typed;
  if(!name){   // called by its people, or Paper 1, 2 … — never a name another paper (or a present in some other paper) already has
    const busy=n=>taken(n)||(paperKey(n)!==paperKey(f.was)&&paperItems(paperKey(n),f.occ).length>0),base=paperWho(f.pids).slice(0,70);let n=1;
    name=base||"Paper 1";while(busy(name)){n++;name=(base||"Paper")+" "+n;}
  }
  const pid=id||uid(),was=(gfData.papers||{})[id]||{},rec={occ:f.occ,name,ts:was.ts||Date.now()};
  if(!typed)rec.auto=true;if(f.pids.length)rec.pids=f.pids.slice();if(f.pic)rec.pic=f.pic;
  const up={},moved=f.was&&f.was!==name?allItems(f.occ).filter(it=>paperKey(it.paper)===paperKey(f.was)):[];
  node("papers")[pid]=rec;moved.forEach(it=>{gfData.items[it.id].paper=name;up["items/"+it.id+"/paper"]=name;});
  if(moved.length){up["papers/"+pid]=rec;write("gifts",up,"update");}else write("gifts/papers/"+pid,rec,"set");
  log((id?"🎨 Changed paper: ":"🎨 Added paper: ")+name+(rec.pids?" → "+paperWho(rec.pids):""));
  f.was=name;gfView="papers";gfPaperK=paperKey(name);return true;
}
function paperDelete(id){
  const p=(gfData.papers||{})[id];if(!p)return true;const n=paperItems(paperKey(p.name),p.occ).length;
  if(!confirm("Delete the paper \""+p.name+"\"?"+(n?" "+n+" present"+(n===1?" keeps":"s keep")+" its name, without the picture.":"")))return false;
  delete gfData.papers[id];write("gifts/papers/"+id,null,"remove");log("🎨 Deleted paper: "+p.name);gfPaperK=null;return true;
}
function gfPaperFill(id){   // ONE multi-path update: <iid>/paper, only the ones still without a paper
  const p=papers(curOcc()).find(x=>x.id===id);if(!p)return;const L=paperBare(p),up={};if(!L.length)return;
  L.forEach(it=>{gfData.items[it.id].paper=p.name;up[it.id+"/paper"]=p.name;});
  write("gifts/items",up,"update");log("🎀 "+p.name+" on "+L.length+" present"+(L.length===1?"":"s"));toast("✓ On "+L.length+" present"+(L.length===1?"":"s"));gfDraw();
}
const PAPER_CSS=`
.gf-ppic{width:20px;height:20px;border-radius:5px;object-fit:cover;vertical-align:middle;margin-right:4px;border:1px solid var(--border)}
.gf-pthumb,.gf-pbig{flex:none;display:inline-flex;align-items:center;justify-content:center;object-fit:cover;border-radius:10px;border:1px solid var(--border);background:#f8fafc;box-sizing:border-box}
.gf-pthumb{width:52px;height:52px;font-size:22px}
.gf-pbig{width:104px;height:104px;font-size:40px}
.gf-phead{display:flex;gap:12px;align-items:center}
`;
Object.assign(window,{gfPaperOpen,gfPaperNew,gfPaperEdit,gfPaperPid,gfPaperAll,gfPaperPic,gfPaperFill});
const PAPER_TEST={list:papers,forPids:paperFor,def:defaultPaper,who:paperWho,bare:paperBare,open:()=>gfPaperK};
// GIFTPAPER_END

// GIFTFIND_START — 🔎 Find a present by its name (Andrew's ask 2026-12-22: "it would be really good if I could search presents by the
// name of it to figure out who it belongs to"): one box at the top of Gifts, on every view but 🎂 People & dates.
//   · Every word typed has to be somewhere in the present's name (capitals, accents and punctuation don't matter).
//   · It looks through everything: this holiday first, then the 🗄 Stash, then the other holidays, newest first — and presents someone
//     else is buying. Each answer leads with who it's FOR; under that is the present's usual row (status, 📍 spot, 🎀 paper; tap = open it).
//   · While something is typed the answers stand in for the view underneath; ✕ (or an empty box) brings that view back as it was.
//   · Typing redraws only what's under the box, so the cursor stays. A redraw from elsewhere puts the cursor back (gfFindFocus).
// Display only: nothing here is saved, and a fresh visit to Gifts starts with an empty box.
let gfQ="";
const FIND_MAX=60;
function findNorm(t){return String(t==null?"":t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();}
function findOn(){return !!findNorm(gfQ);}
function findHits(q){
  const W=findNorm(q).split(" ").filter(Boolean);if(!W.length)return [];
  const cur=curOcc(),rank=it=>it.occ===cur?0:it.occ===GF_HOLD?1:2,day=it=>String((occ(it.occ)||{}).date||"");
  return allItems().filter(it=>{if(isPay(it))return false;/* GIFTSHCOST */const n=findNorm(it.name);return W.every(w=>n.indexOf(w)>=0);})
    .sort((a,b)=>rank(a)-rank(b)||day(b).localeCompare(day(a))||String(a.occ).localeCompare(String(b.occ))||String(a.name).localeCompare(String(b.name)));
}
function findBar(){return '<div class="gf-find"><input id="gf-find" type="text" autocomplete="off" aria-label="Find a present by name" placeholder="🔎 Find a present by name" value="'+esc(gfQ)+'" oninput="gfFindSet(this.value)"><button id="gf-find-x" class="gf-tool" style="'+(gfQ?'':'display:none')+'" aria-label="Clear" onclick="gfFindClear()">✕</button></div>';}
function findView(){
  const L=findHits(gfQ);if(!L.length)return '<div class="gf-card"><div class="gf-empty">No present with “'+esc(gfQ.trim())+'” in its name.</div></div>';
  const G=[];L.slice(0,FIND_MAX).forEach(it=>{let g=G[G.length-1];if(!g||g.occ!==it.occ)G.push(g={occ:it.occ,items:[]});g.items.push(it);});
  return G.map(g=>'<div class="gf-card"><div class="gf-ghd"><span>'+(g.occ===GF_HOLD?"🗄 Stash":esc((occ(g.occ)||{}).name||"Another holiday"))+'</span></div><div class="gf-bd">'+
    g.items.map(it=>{const P=pidsOf(it);return '<div class="gf-ffor">'+(P.length?"For "+esc(P.map(x=>(person(x)||{}).name||"?").join(" + ")):"Not for anyone yet")+'</div>'+(ours(it)?itemRow(it,null):fromRow(it,null));}).join("")+'</div></div>').join("")+
    (L.length>FIND_MAX?'<div class="gf-sub">Showing the first '+FIND_MAX+' of '+L.length+'. Type a little more to narrow it down.</div>':'');
}
function gfFindSet(v){
  const was=findOn();gfQ=String(v==null?"":v);if(findOn()&&gfSelOn){gfSelOn=false;gfSel={};return gfDraw();}   // ☑ Select belongs to the view underneath
  let b=null,x=null;try{b=document.getElementById("gf-find-body");x=document.getElementById("gf-find-x");}catch(e){}
  if(x&&x.style)x.style.display=gfQ?"":"none";
  if(b&&(was||findOn()))b.innerHTML=gfBody();
}
function gfFindClear(){gfQ="";gfDraw();try{const i=document.getElementById("gf-find");if(i&&i.focus)i.focus();}catch(e){}}
function gfFindFocus(draw){   // the box keeps its cursor when the page redraws while she types
  let at=null;try{const a=document.activeElement;if(a&&a.id==="gf-find")at=[a.selectionStart,a.selectionEnd];}catch(e){}
  draw();if(!at)return;
  try{const i=document.getElementById("gf-find");if(i&&i!==document.activeElement){i.focus({preventScroll:true});i.setSelectionRange(at[0],at[1]);}}catch(e){}
}
const FIND_CSS=`
.gf-find{display:flex;gap:6px;margin:0 0 10px}
.gf-find input{flex:1;min-width:0;padding:10px 14px;border:1.5px solid var(--border);border-radius:99px;font-size:16px;font-family:inherit;background:#fff;color:#0f172a;box-sizing:border-box}
.gf-ffor{font-weight:800;font-size:15px;color:#0f172a;margin:8px 0 4px}
`;
Object.assign(window,{gfFindSet,gfFindClear});
const FIND_TEST={hits:findHits,q:()=>gfQ,norm:findNorm};
// GIFTFIND_END

function gfBody(){   // what's under the 🔎 box: the answers while something is typed, else the view she's on
  if(findOn())return findView();   // GIFTFIND
  const oid=curOcc(),o=oid&&occ(oid);
  const V={even:evenView,wrap:wrapView,where:whereView,coming:comingView,shop:shopView,closet:closetView,going:goingView,eve:eveView,receipts:rcptView,papers:papersView,others:othersView};   // FROMOTHERS: 🎁 From others
  return (!o||gfView==="people"?bdayNudges():"")+   // GIFTS_OCC: 🎂 at the top of Gifts
    remCard()+   // GIFTS_REMIND: ⏰ reminders above the occasions + views
    (o?occBar()+viewNav()+(gfView==="person"&&gfPid?personView(o,gfPid):V[gfView]?V[gfView](o):peopleView(o)):emptyView());
}
function gfDraw(){gfFindFocus(gfPaint);if(prcSweep())gfFindFocus(gfPaint);sheetSeen();svShow();/* GIFTSAVE */}   // GIFTFIND: keep the cursor in the 🔎 box
function gfPaint(){
  if(!gfRoot)return;
  let body;
  if(!gfLoaded)body='<div class="gf-empty" style="padding:40px">Loading presents…</div>';
  else if(gfView==="dates")body=datesView();   // PEOPLEDATES: names, dates and ticks only — no nudges, reminders, occasions or money
  else body=(allItems().length?findBar():"")+'<div id="gf-find-body">'+gfBody()+'</div>';   // GIFTFIND: the box, once there's a present to find
  // SHEETSCROLL (her report 2026-11-20, adding a receipt: "every time I click something, it jumps it back up to the top"): every tap
  // redraws the page AND the open pop-up, and a fresh pop-up starts scrolled to the top. Keep the pop-up's place when the SAME pop-up
  // is still open after the redraw (a different one — ↪ Move from a present, say — still starts at the top).
  // SHEETINPLACE (her report 2026-11-20, after SHEETSCROLL went live: "it was fixed and now not working again" — tapping ✕ Not a gift
  // on a receipt still bounced to the top): putting the scroll back after rebuilding the pop-up isn't enough on every browser (a
  // phone/iPad browser can reset it after the rebuild). So while the SAME pop-up stays open, the pop-up itself is never rebuilt:
  // the page behind it and the pop-up's insides are redrawn in place, and the pop-up box — and its scroll — simply stays.
  const shE=addpLive()||gfEdit;   // GIFTADDP: while ➕ Add a person is on top, the pop-up underneath keeps its key (ADDPSTALE: a stale one is dropped)
  const shKey=shE?shE.kind+":"+(shE.id||""):"";let shTop=0;
  const page=gfAh+'<div class="gf-wrap"><div class="gf-title">'+(gfView==="dates"?"🎂 People &amp; dates":"🎁 Gifts")+'</div>'+body+'</div>'+selBar();
  let pageEl=null,shEl=null;try{pageEl=gfRoot.querySelector&&gfRoot.querySelector("#gf-page");shEl=gfRoot.querySelector&&gfRoot.querySelector("#gf-sheet .gf-sh");}catch(e){}
  if(gfEdit&&shKey&&shKey===gfShKey&&pageEl&&shEl){
    const keep=shEl.scrollTop||0;pageEl.innerHTML=page;if(!gfUnder)shEl.innerHTML=sheetInner();   // GIFTADDP: the pop-up underneath is left as it is
    if((shEl.scrollTop||0)!==keep){try{shEl.scrollTop=keep;}catch(e){}}
    addpTop();   // GIFTADDP: the person form on top
    return;
  }
  try{const old=document.querySelector&&document.querySelector(".gf-sh");if(old&&shKey&&shKey===gfShKey)shTop=old.scrollTop||0;}catch(e){}
  gfRoot.innerHTML='<div id="gf-page">'+page+'</div>'+sheet();
  gfShKey=shKey;
  if(shTop){try{const nw=document.querySelector&&document.querySelector(".gf-sh");if(nw)nw.scrollTop=shTop;}catch(e){}}
}
// 🧒 KIDSDEV (2026-12-26): "Kids use this device" is on (index.html kidsDevice) → nothing here is read or drawn; gfForget drops what was already in
function kidsDev(){try{return typeof kidsDevice==="function"&&kidsDevice();}catch(e){return false;}}
function gfForget(){   // saves on their way still go through; the ones noted on the device (GIFTSAVE) wait for the switch to go off
  gfRoot=null;gdRoot=null;gfEdit=null;gdEdit=null;gfPid=null;gdPid=null;gfView="people";gfQ="";gfSelOn=false;gfSel={};gfNowWant=false;
  try{if(typeof db!=="undefined"&&db)["gifts","wishes"].forEach(p=>{if(p==="gifts"?gfOn:gfWishOn)db.ref(p).off();});}catch(e){}
  gfData={};gfLoaded=false;gfOn=false;svSnap=null;gfWishes={};gfWishOn=false;gfWishLoaded=false;
}
window.gfForget=gfForget;
function gfListen(){
  if(gfOn||kidsDev())return;gfOn=true;
  if(typeof db==="undefined"||!db){gfLoaded=true;return;}
  db.ref("gifts").on("value",s=>{const first=!gfLoaded;svSnap=s&&typeof s.child==="function"?s:null;gfData=s.val()||{};gfLoaded=true;if(first)svReplay();/* GIFTSAVE */try{if(typeof tab!=="undefined"&&tab==="moms-plan"&&typeof mpSubView!=="undefined"&&mpSubView==="gifts"&&!gfEdit&&!prcPatch())gfDraw();}catch(e){}
    dadOnData();   // GIFTS_DAD: Dad's own view (only ever mounted after his code) repaints too
    if(first)nowRepaint();
    try{if(typeof window.snGiftRepaint==="function")window.snGiftRepaint();}catch(e){}});   // GIFTS_REMIND: Home Base asked before gifts/ was in → its 🔴 NOW lines, once
}
const GF_CSS=`
.gf-wrap{padding:10px 12px 40px;max-width:760px;margin:0 auto;font-family:'DM Sans',sans-serif}
.gf-title{font-family:'Fraunces',serif;font-size:22px;font-weight:700;margin:8px 0 6px}
.gf-h2{font-family:'Fraunces',serif;font-size:20px;font-weight:700;margin:4px 0}
.gf-sub{font-size:12.5px;color:var(--muted);line-height:1.45;margin:4px 0 12px}
.gf-occs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.gf-occ{padding:7px 12px;border-radius:99px;border:1.5px solid var(--border);background:#fff;font-weight:800;font-size:12.5px;cursor:pointer;font-family:inherit;color:#475569}
.gf-occ.on{background:#2B7A78;color:#fff;border-color:#2B7A78}
.gf-sel{padding:6px 8px;border:1.5px solid var(--border);border-radius:99px;background:#fff;font-size:12px;font-family:inherit}
.gf-card{background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(43,122,120,.13);overflow:hidden;margin-bottom:10px}
.gf-start{text-align:center;padding:22px 18px}
.gf-big{border:none;background:#b91c1c;color:#fff;border-radius:12px;padding:12px 22px;font-size:15px;font-weight:800;cursor:pointer;font-family:inherit}
.gf-hd{display:flex;align-items:center;gap:8px;padding:10px 14px;color:#fff;font-weight:800;font-size:14px;background:#b91c1c}
.gf-hdb{margin-left:auto;background:rgba(255,255,255,.9)!important}
.gf-days{font-size:11.5px;font-weight:700;opacity:.9}
.gf-bd{padding:8px 14px 12px}
.gf-line{font-size:12.5px;margin-top:5px;line-height:1.4}
.gf-ghd{display:flex;align-items:center;gap:8px;padding:10px 14px 4px;font-weight:800;font-size:13.5px}
.gf-gsum{margin-left:auto;font-size:12.5px;color:#475569}
.gf-bar{display:flex;height:7px;border-radius:99px;background:#f1f5f9;overflow:hidden;margin:6px 0 2px}
.gf-bar i{display:block;height:100%}
.gf-prow{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#fff;border:none;border-top:1px solid #f1f5f9;padding:9px 0;cursor:pointer;font:inherit;color:inherit}
.gf-dot{width:12px;height:12px;border-radius:50%;flex:none}
.gf-pn{flex:1;min-width:0;font-weight:800;font-size:13.5px}
.gf-more{flex:none;font-size:12px;font-weight:700;color:#64748b;border:1px solid #e2e8f0;border-radius:999px;padding:4px 8px;white-space:nowrap;cursor:pointer;background:#fff}
.gf-more.on{color:#0f766e;border-color:#5eead4;background:#f0fdfa}
.gf-more-b.on{color:#0f766e;border-color:#5eead4;background:#f0fdfa}
.gf-pc{display:block;font-weight:500;font-size:11.5px;color:#64748b}
.gf-amt{font-weight:800;font-size:13.5px;white-space:nowrap;text-align:right}
.gf-amt small{font-weight:600;color:#64748b;font-size:11px}
.gf-secs{display:flex;flex-wrap:wrap;gap:3px 5px;margin-top:4px}
.gf-sc{font-weight:600;font-size:11px;color:#64748b;background:#f8fafc;border:1px solid #f1f5f9;border-radius:99px;padding:1px 7px;max-width:100%;box-sizing:border-box}
.gf-sc b{font-weight:800;color:#334155}
.gf-item{display:flex;gap:8px;align-items:center;border:1.5px solid var(--border);border-radius:10px;padding:7px 8px;margin-bottom:6px}
.gf-item.dead{opacity:.55}
.gf-ib{flex:1;min-width:0;text-align:left;background:none;border:none;padding:0;cursor:pointer;font:inherit;color:inherit}
.gf-ia{display:flex;flex-direction:column;align-items:flex-end;gap:4px}
.gf-it{font-size:13px;line-height:1.3}
.gf-im{display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:4px;font-size:11px;color:#475569;align-items:center}
.gf-chip{font-size:10px;font-weight:700;border:1px solid;border-radius:99px;padding:1px 7px;white-space:nowrap}
.gf-tool{border:1.5px solid var(--border);background:#fff;border-radius:9px;padding:5px 10px;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;color:#0f172a}
.gf-mini{padding:3px 8px;font-size:13px}
.gf-save{background:#111827;color:#fff;border-color:#111827;padding:8px 16px}
.gf-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.gf-empty{padding:10px;text-align:center;color:var(--muted);font-size:12.5px}
#gf-sheet{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:300;display:flex;align-items:flex-end;justify-content:center}
.gf-sh{position:relative;background:#fff;width:100%;max-width:640px;max-height:90vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 16px 28px;box-sizing:border-box;font-family:'DM Sans',sans-serif}
.gf-x{position:absolute;right:12px;top:10px;border:none;background:var(--bg);border-radius:99px;width:32px;height:32px;font-size:15px;cursor:pointer}
.gf-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px 10px}
.gf-f{display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700;color:var(--muted)}
.gf-f.wide,.gf-sub.wide{grid-column:1/-1}
.gf-f input,.gf-f select,.gf-f textarea{font:inherit;font-size:14px;font-weight:500;color:#0f172a;padding:8px 9px;border:1.5px solid var(--border);border-radius:9px;background:#fff;font-family:inherit;width:100%;box-sizing:border-box}
.gf-picks{display:flex;flex-wrap:wrap;gap:5px;margin-top:2px}
.gf-pick{border:1.5px solid var(--border);background:#fff;border-radius:99px;padding:5px 11px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;color:#334155}
.gf-pick.on{background:#0f172a;color:#fff;border-color:#0f172a}
.gf-views{display:flex;flex-wrap:wrap;gap:5px;margin:-2px 0 10px}
.gf-vw{padding:6px 10px;border-radius:99px;border:1.5px solid transparent;background:none;font-weight:800;font-size:12px;cursor:pointer;font-family:inherit;color:#6b7280}
.gf-vw.on{background:#DEF2F1;border-color:#2B7A78;color:#1f5e5c}
.gf-vw.sel{margin-left:auto;border-color:var(--border);background:#fff;color:#0f172a}
.gf-vw.add{border-color:var(--border);background:#fff;color:#0f172a}
.gf-vw.sel.on{background:#0f172a;color:#fff;border-color:#0f172a}
.gf-even{width:100%;border-collapse:collapse;font-size:12.5px}
.gf-even th,.gf-even td{padding:7px 4px;border-bottom:1px solid #f1f5f9;text-align:center;white-space:nowrap}
.gf-even th:first-child{text-align:left;font-weight:700;color:#475569;white-space:normal;min-width:64px;max-width:92px;font-size:11.5px;padding-left:10px}
.gf-even td span{color:#64748b;font-size:11px}
.gf-even tr.gf-tot td,.gf-even tr.gf-tot th{background:#f8fafc}
.gf-even td.gf-behind{background:#fef3c7;color:#92400e}
.gf-box{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border:2px solid #94a3b8;border-radius:6px;margin-right:8px;flex:none;font-weight:900;color:#fff;vertical-align:middle}
.gf-item.picked{border-color:#0f172a;background:#f8fafc}
.gf-item.picked .gf-box,.gf-tick.on .gf-box{background:#16a34a;border-color:#16a34a}
.gf-ib .gf-box{float:left;margin-top:2px}
.gf-tick{display:flex;align-items:flex-start;gap:2px;width:100%;text-align:left;background:none;border:none;border-top:1px solid #f1f5f9;padding:8px 0;cursor:pointer;font:inherit;font-size:13px;color:inherit;line-height:1.35}
.gf-tick.on span:last-child{color:#94a3b8;text-decoration:line-through}
.gf-spot{font-weight:800;font-size:12.5px;color:#0f172a;margin:10px 0 2px}
.gf-in{flex:1;padding:8px 10px;border:1.5px solid var(--border);border-radius:9px;font-size:14px;font-family:inherit}
.gf-selbar{position:fixed;left:0;right:0;bottom:0;z-index:250;background:#0f172a;color:#fff;padding:10px 12px calc(10px + env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px}
.gf-selbar .gf-pick{background:#fff}
`;
window.renderGifts=function(el,ah){
  if(kidsDev())return;   // KIDSDEV: index.html opens the Budget page instead
  if(typeof momHere==="function"&&!momHere()){el.innerHTML=(ah||"")+'<div class="gf-empty" style="padding:40px">🔒 Mom only.</div>';return;}   // the presents are a secret: no data loads without Mom
  if(!document.getElementById("gf-style")){const s=document.createElement("style");s.id="gf-style";s.textContent=FAST_CSS+PRC_CSS+SHC_CSS+SUB_CSS+STM_CSS+FIND_CSS+PAPER_CSS+STEP_CSS+ORDER_CSS+GF_CSS+RC_CSS+OCC_CSS+GRP_CSS+PD_CSS+PR_CSS;document.head.appendChild(s);}   // PEOPLEDATES: + PD_CSS · PEOPLEREMIND: + PR_CSS
  {let here=false;try{here=!!(el&&el.querySelector&&el.querySelector("#gf-page"));}catch(e){}   // PEOPLEDATES: Schedule's 🎂 door asks for the list; a fresh visit to Gifts opens on the presents
    if(window.gfGoDates){window.gfGoDates=0;gfView="dates";gfSelOn=false;gfSel={};gfEdit=null;}else if(gfView==="dates"&&!here)gfView="people";if(!here)gfQ="";}
  try{if(!(el&&el.querySelector&&el.querySelector("#gf-page")))prUndo=[];}catch(e){}   // PEOPLEREMIND: ↩ Undo lasts for this visit
  grpOpen(el);   // GIFTS_GROUPS: a fresh visit opens on 👧 Kids
  gfRoot=el;gfAh=ah||"";gfListen();gfDraw();
};
Object.assign(window,{gfRcptFix,gfRfixIn,gfMore,gfMoreSave,gfMoreDone,gfFromPick,gfFromFormTick,gfFromTick,gfFromText,gfFromToldAll,gfFromTextNo,gfTagsToggle,gfSplitMode,gfSplitSet,gfPack,gfOpened,gfGivenAt,gfSpotPick,gfSendTo,gfBringIn,gfShareSet,gfShareSize,gfGo,gfSelToggle,gfPick,gfBulk,gfBulkIds,gfGather,gfEveTick,gfLineAdd,gfLineTick,gfLineDel,gfLinesCopy,gfEvenEdit,gfNeed,gfStartOcc,gfPickOcc,gfOpenPerson,gfBack,gfNewItem,gfEditItem,gfMove,gfSet,gfSetDraw,gfTogglePid,gfSecBudget,gfEachBudget,gfSecEdit,gfSecAdd,gfCancel,gfSave,gfDelete,gfNext,gfNewPerson,gfEditPerson,gfBudget,gfGroupBudget,gfNewGroup,gfNewOcc,gfOccEdit});
Object.assign(window,{gfStMenu,gfStPick,gfCatMenu,gfCatPick,gfCatBack,gfAutoIn,gfEach:autoTap(gfEach),gfGave:autoTap(gfGave),gfSetDraw:autoTap(gfSetDraw),gfTogglePid:autoTap(gfTogglePid),gfNeed:autoTap(gfNeed),gfSplitMode:autoTap(gfSplitMode),gfFromPick:autoTap(gfFromPick),gfFromFormTick:autoTap(gfFromFormTick),
  gfDrop,gfPaperPid:autoTap(gfPaperPid),gfPaperAll:autoTap(gfPaperAll),gfOccFor:autoTap(gfOccFor),gfPdTick:autoTap(gfPdTick),gfPdDel:autoTap(gfPdDel)});   // GIFTAUTO · GIFTAUTOALL: a tapped option saves itself
window._gfTest={allItems,ours,fromOthers,othersFor,tally,giveAt,atHome,nextOf,reminders:(t,h)=>giftReminders(t,h),held,evenData,behind,evenSet,sel:()=>gfSel,selOn:()=>gfSelOn,data:()=>gfData,setData:d=>{gfData=d||{};gfLoaded=true;},people,groups,occs,secsOf,items,personTot,groupTot,occTot,left,share,curOcc,
  setOcc:o=>{gfOcc=o;},view:()=>gfView,edit:()=>gfEdit,draw:gfDraw,setRoot:(el,ah)=>{gfRoot=el;gfAh=ah||"";},reset:()=>{gfTextOffer=null;gfGrp="kids";gfOcc=null;gfView="people";gfPid=null;gfEdit=null;gfRcOpen=null;gfOthersOpen=null;gfUnder=null;pdCat="";gfQ="";gfPaperK=null;gfPrc=null;gfPrcD={};gfLeft=null;},fast:{left:fastLeft,notBought},find:FIND_TEST,sh:SHC_TEST,order:ORDER_TEST,papers:PAPER_TEST,rc:RC_TEST,oc:OCC_TEST,gr:GRP_TEST,ge:GRPEDIT_TEST,ap:ADDP_TEST,pd:PD_TEST};   // PEOPLEDATES: pd   // GIFTADDP: gfUnder · ap
})();

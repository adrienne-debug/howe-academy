// CLOSEOUT — 🏁 Wrap up a holiday or a season, and budget the next one (Adrienne's ask 2026-12-27: "we need to … a phase to closeout a holiday
// and use it to prepare a budget for the next holiday"). Lazy: gifts.js (GIFTCLOSE) and seasons.js (SNCLOSE) load it, only for Mom, never on a
// device the kids use, never on Dad's side. It has no database call: gifts/ is written through gifts.js's write(), seasons/ through seasons.js's
// apply(), the savings goal through holidaysave.js. ?dryrun=1 writes nothing, as those three already see to.
//
// Three steps, from one button on the holiday (🎁 Gifts) or the plan (🎉 Seasons & Events), from the day after it's over:
//   1  Check off what's left: presents not marked given (✅ Given · 🗄 Save for later · ↩ Returned) and activities still open (✓ Did it ·
//      💾 Save for next year, with its supplies: have them / use them up soon · ✕ Let it go), and anything else left over. 🗑 Delete on any of
//      them takes it off for good, with ↩ Undo in its place (Adrienne's ask 2026-12-27; ✕ Let it go still remembers it).
//      Then what they did, each with 🔁 Do again, all starting on (Adrienne's ask 2026-12-27: "the activities that we did complete that we
//      would like to do again"): on the idea once:true = not again. The rest go into next year's plan by name, beside the saved ones, as ideas
//      with no day: next year's days aren't known yet, and nothing reaches the calendar or anyone's list until she schedules it.
//      Then 🌱 new ideas for next year that were never on the list, with who asked. Kept on the plan (seasons/extra/<sid>/next, SNCLOSE), where its own
//      page can add them all season; with no plan, on the holiday (wrap/next), and next year's page in Gifts lists them.
//   2  What it cost: presents by group against their budgets, presents with no price, activities, extras, and two short notes.
//   3  What's next: the same holiday next year, another one, or nothing yet; a first budget; what to put aside a month; close.
// Every tap in step 1 and 2 saves as it's made, so she can stop and come back. Nothing closes until the last button. ↩ Undo takes back everything
// that button did; later, Reopen only opens the holiday again (the next one stays).
//
// THE BUDGET IS WORKED OUT FROM WHAT SHE SPENT: each group's presents (paid, + the planned price of one bought with no price typed), her
// activities and her extras, each rounded up to the next $5. Nothing is guessed: a group with nothing spent is left empty, and a holiday
// with no earlier one of its sort starts with empty boxes. A person's own budget keeps its share of the group's.
// Money sent (GIFTSHCOST) counts, presents from others never do — the same rules as every total in Gifts.
//
// Data: gifts/occasions/<oid>/wrap {act, extra, again, change, left:{<id>:{t,k:"have"|"soon"}}, del:{<id>}, at} (a plan with no holiday in Gifts:
// seasons/extra/<sid>/wrap) · occasions/<oid>/season = its plan, or "-" · on the new one: from, season, act · seasons/extra/<new>/bud = an
// activities budget when there is no holiday in Gifts. wrap/del/<id> {k:"g"|"a", r:<the whole record>, paid?, ev?, gear?} = one she deleted, kept
// so it can be put back even after a reopen; paid = she still paid for it, so it counts under Extras. A deleted 🤫 surprise in a plan with no
// holiday in Gifts waits in seasonSecret/del-<sid>/<id>, so its words never leave that node. Totals are computed each time, never stored.
(function(){
"use strict";
if(window.coCard)return;   // both pages asked for it at once
const UP=5, PAST=3;
let E=null, wait=null;
const G=()=>{const g=window._gfClose;return g&&g.ok()&&!(typeof areaOn==="function"&&!areaOn("budget"))?g:null;}, S=()=>{const s=window._snClose;return s&&s.ok()&&s.area()?s:null;};
const J=v=>v==null?null:JSON.parse(JSON.stringify(v));
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function usd(n){n=Math.round((+n||0)*100)/100;return "$"+n.toFixed(2).replace(/\.00$/,"").replace(/\B(?=(\d{3})+(?!\d))/g,",");}
function num(v){v=String(v==null?"":v).replace(/[$,\s]/g,"");return /^\d*\.?\d+$|^\d+\.$/.test(v)?Math.round(+v*100)/100:null;}
function isIso(v){return /^\d{4}-\d{2}-\d{2}$/.test(String(v||""));}
function today(){return (typeof _todayStr==="function")?_todayStr():new Date().toISOString().slice(0,10);}
function pad(n){return String(n).padStart(2,"0");}
function add(iso,n){const d=new Date(iso+"T12:00:00");d.setDate(d.getDate()+n);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], MOL=["January","February","March","April","May","June","July","August","September","October","November","December"];
function day(iso){return isIso(iso)?MO[+iso.slice(5,7)-1]+" "+(+iso.slice(8)):"";}
function n(k,w,ws){return k+" "+(k===1?w:ws||w+"s");}
function bare(name){return String(name||"").replace(/\b20\d\d\b/g,"").replace(/\s+/g," ").trim();}   // "Christmas 2026" → "Christmas"
function key(name){return bare(name).toLowerCase().replace(/[^a-z0-9]+/g,"");}
function uid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function ceil(v){return v>0?Math.ceil(Math.round(v*100)/100/UP)*UP:0;}
function toast(m){try{if(typeof mwToast==="function")mwToast(m);else if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}

// ── dates ──
function thu4(y){const d=new Date(y,10,1).getDay();return y+"-11-"+pad(1+((4-d+7)%7)+21);}   // Thanksgiving
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),x=h+l-7*m+114;return y+"-"+pad(Math.floor(x/31))+"-"+pad(x%31+1);}
function nextYear(kind,name,iso){   // the same holiday, a year on
  if(!isIso(iso))return "";const y=+iso.slice(0,4)+1;
  if(kind==="easter")return easter(y);if(/thanksgiving/i.test(name||""))return thu4(y);
  return y+(iso.slice(5)==="02-29"?"-02-28":iso.slice(4));
}
function saveBy(kind,date){   // when it should all be set aside: Cyber Monday for Christmas, else two weeks before
  if(!isIso(date))return "";const t=today(),d=kind==="christmas"?add(thu4(+date.slice(0,4)),4):add(date,-14);
  return d>t&&d<date?d:date;
}

// ── a holiday in Gifts and its plan in Seasons & Events ──
function linkOf(o){const s=S();return o.season&&s&&s.season(o.season)?s.season(o.season):null;}
function plans(){const s=S();return s?s.seasons().filter(x=>!odd(x)):[];}
function odd(s){return s.kind==="outing"||s.kind==="visit";}   // these have their own endings
function outings(s){   // what the outings inside a plan really cost her, less what people paid her back
  const sn=S();return sn.seasons().filter(x=>x.kind==="outing").map(x=>sn.get("seasons/extra/"+x.id+"/out")||{}).filter(o=>o.partOf===s.id).reduce((a,o)=>{
    const add=(m,f)=>Object.keys(m||{}).reduce((t,k)=>t+(num((m[k]||{})[f])||0),0);return a+Math.max(0,add(o.cost,"real")-add(o.who,"paid"));},0);
}
function taken(sid,oid){const g=G();return !!g&&g.occs().some(x=>x.id!==oid&&x.season===sid);}
function fits(s,o){return isIso(o.date)&&isIso(s.start)&&isIso(s.end)&&s.start<=o.date&&o.date<=s.end;}
function yearOf(s){const m=/\b20\d\d\b/.exec(s.name||"");return m?m[0]:String(s.start||s.end||"").slice(0,4);}
function sure(s,o){return !!key(o.name)&&key(s.name)===key(o.name)&&yearOf(s)===String(o.date||"").slice(0,4);}   // the same name and year
function pair(at){   // → {o, s, ask:[plans it could be]}
  const g=G(),sn=S();let o=at.oid&&g?g.occ(at.oid):null,s=at.sid&&sn?sn.season(at.sid):null,ask=[];
  if(o&&!s){s=linkOf(o);if(!s&&o.season!=="-"){const L=plans().filter(x=>!taken(x.id,o.id));s=L.find(x=>sure(x,o))||null;if(!s&&!o.closed&&o.kind!=="birthday")ask=L.filter(x=>!x.closed&&fits(x,o)).map(x=>({o,s:x}));}}
  else if(s&&!o&&g){const L=g.occs();o=L.find(x=>x.season===s.id)||null;
    if(!o){const F=L.filter(x=>!x.season);o=F.find(x=>sure(s,x))||null;if(!o&&!s.closed)ask=F.filter(x=>!x.closed&&x.kind!=="birthday"&&fits(s,x)).map(x=>({o:x,s}));}}
  return {o,s,ask};
}
function over(o,s){const t=today();if(o&&isIso(o.date))return o.date<t;const d=s&&(isIso(s.end)?s.end:s.start);return isIso(d)&&d<t;}
function ended(P){return over(P.o,P.s)||P.ask.some(x=>over(x.o,x.s));}   // or over by the date of the holiday it may go with
function shut(o,s){return !!(o||s)&&(!o||!!o.closed)&&(!s||!!s.closed);}
function title(o,s){return (o||s||{}).name||"This holiday";}
function wrap(o,s){return (o?o.wrap:s&&S()?S().wrap(s.id):null)||{};}
function wrapPut(o,s,up){   // {act:12, "left/x":{…}} → its own fields
  const r={},b=o?"occasions/"+o.id+"/wrap/":"seasons/extra/"+s.id+"/wrap/";Object.keys(up).forEach(k=>{r[b+k]=up[k];});
  if(o)G().put(r);else S().apply(r);
}
function ready(){const g=window._gfClose,s=window._snClose;let ok=true;
  if(typeof kidsDevice==="function"&&kidsDevice())return false;
  const money=!(typeof areaOn==="function"&&!areaOn("budget")),area=!(typeof areaOn==="function"&&!areaOn("seasons"));
  if(money){if(!g){try{giftsLoad();}catch(e){}ok=false;}else if(!g.ready())ok=false;}
  if(area){if(!s){try{seasonsLoad();}catch(e){}ok=false;}else if(!s.ready())ok=false;}
  return ok;
}

// ── what it came to ──
function bought(it){return (it.status||"idea")!=="idea";}
function spent(o,s){   // everything, computed now
  const g=G(),w=wrap(o,s),R={groups:[],gifts:0,nobody:0,count:0,noPrice:[],budget:null,act:num(w.act)||0,outs:0,gone:0,extra:0};
  R.gone=Math.round(dels(o,s).reduce((a,x)=>a+(num(x.paid)||0),0)*100)/100;R.extra=Math.round(((num(w.extra)||0)+R.gone)*100)/100;   // what she paid for things she deleted still counts
  if(o&&g){
    const T=g.occTot(o.id),I=g.items(o.id).filter(g.live);R.gifts=T.paid;R.count=I.filter(bought).length;R.budget=T.budget;
    R.noPrice=I.filter(it=>bought(it)&&g.num(it.paid)==null);let sum=0;
    g.groups().forEach(x=>{const t=g.groupTot(o.id,x.id),ids=g.people().filter(p=>(p.group||"other")===x.id).map(p=>p.id);sum+=t.paid;
      const mine=it=>g.pidsOf(it).some(p=>ids.indexOf(p)>=0),np=R.noPrice.filter(mine);
      const guess=np.reduce((a,it)=>a+(g.num(it.plan)||0)*g.pidsOf(it).filter(p=>ids.indexOf(p)>=0).length/Math.max(1,g.pidsOf(it).length),0);
      if(t.paid||t.budget!=null||I.some(mine))R.groups.push({id:x.id,name:x.name,emoji:x.emoji||"",spent:t.paid,budget:t.budget,np:np.length,guess});});
    R.nobody=Math.round((R.gifts-sum)*100)/100;if(Math.abs(R.nobody)<0.01)R.nobody=0;
  }
  if(s&&S())R.outs=Math.round(outings(s)*100)/100;
  R.all=Math.round((R.gifts+R.act+R.outs+R.extra)*100)/100;
  const acts=o&&num(o.act),bud=s&&!o&&S()?num(S().get("seasons/extra/"+s.id+"/bud")):null;
  R.actBudget=acts!=null?acts:bud;R.plan=R.budget!=null||R.actBudget!=null?(R.budget||0)+(R.actBudget||0):null;
  return R;
}
function acts(s){return s&&S()?S().ideasOf(s.id):[];}
function mark(it){return it.did?"did":it.gone?"gone":it.skip?"keep":"";}
function actCount(s){const c={did:0,keep:0,gone:0,open:0};acts(s).forEach(it=>{c[mark(it)||"open"]++;});return c;}
function nexts(o,s){   // 🌱 new ideas for next year → [{id,t,who?}]
  const M=((o&&o.wrap)||{}).next||{};return (s&&S()?S().next(s.id):[]).concat(Object.keys(M).filter(i=>M[i]&&M[i].t).map(i=>Object.assign({id:i,on:"o"},M[i])));
}
function kids(){try{return typeof ROSTER_DEF!=="undefined"&&Array.isArray(ROSTER_DEF)?ROSTER_DEF:[];}catch(e){return [];}}
function asked(x){return Object.keys(x.who||{}).filter(k=>x.who[k]).map(k=>k==="family"?"everyone":k==="mom"?"Mom":k==="dad"?"Dad":(kids().find(r=>r.id===k)||{name:k}).name).join(" and ");}
function heirs(o,s){const g=G(),sn=S();return {o:o&&g?g.occs().find(x=>x.from===o.id)||null:null,s:s&&sn?sn.seasons().find(x=>x.from===s.id)||null:null};}

// ── the card on the holiday's page and on the plan's ──
window.coCard=function(at){
  const P=pair(at),o=P.o,s=P.s;if(!o&&!s||s&&odd(s))return "";css();
  const a="'"+esc(o?o.id:"")+"','"+esc(s?s.id:"")+"'",box=b=>'<div class="co-card'+(at.sid?" in":"")+'">'+b+'</div>',btn=(f,l,c)=>'<button class="co-b'+(c?" "+c:"")+'" onclick="'+f+'">'+l+'</button>';
  const old=pastOf(o,s).length>1?btn("coPast("+a+")","🕰 Past years","sm"):"";
  if(shut(o,s)){const H=heirs(o,s),nx=H.o||H.s,w=wrap(o,s);
    return box('<div class="co-t">📜 '+esc(title(o,s))+' is closed</div>'+(w.at?noteLines(w):"")+'<div class="co-row">'+(nx?btn(H.o?"coGo('g','"+esc(H.o.id)+"')":"coGo('s','"+esc(H.s.id)+"')","Open "+esc(nx.name),"go"):btn("coPlan("+a+")","Budget the next one","go"))+
      btn("coLook("+a+")","See how it went")+btn("coReopen("+a+")","Reopen")+old+'</div>');}
  if(ended(P)){
    return box('<div class="co-t">🏁 '+esc(title(o,s))+(/s$/i.test(bare(title(o,s)))&&!/christmas$/i.test(bare(title(o,s)))?" are over":" is over")+'</div><div class="co-s">Check off what’s left, see what you spent, and get a first budget for the next one.</div><div class="co-row">'+btn("coOpen('"+esc(at.oid||(o?o.id:""))+"','"+esc(at.sid||(s?s.id:""))+"')","Wrap it up","go")+old+'</div>');}
  const from=o&&o.from&&G()?G().occ(o.from):null,sf=!from&&s&&s.from&&S()?S().season(s.from):null;let h="";
  const act=o?num(o.act):s&&S()?num(S().get("seasons/extra/"+s.id+"/bud")):null;
  if(act)h+='<div class="co-s"><b>Budget:</b> '+(o&&num(o.budget)?'presents '+usd(o.budget)+' + activities '+usd(act)+' = <b>'+usd(num(o.budget)+act)+'</b>':'activities <b>'+usd(act)+'</b>')+'</div>';
  if(!o&&s&&hsv()&&window.hsvWhose()==="s:"+s.id){const L=window.hsvLive();h+='<div class="co-s"><b>Set aside:</b> '+usd(L.saved)+" of "+usd(L.goal)+'</div>';}
  if(from||sf){const fs=from?linkOf(from):sf,R=spent(from,fs),w=wrap(from,fs),L=left(w,"have"),N=at.oid?nexts(from,fs):[];   // the plan's own page has them as ideas
    if(shut(from,fs)&&N.length)h+='<div class="co-s"><b>🌱 New ideas:</b> '+N.map(x=>esc(x.t)).join(", ")+'</div>';
    if(shut(from,fs)&&w.at)h+='<div class="co-s">Last time, '+esc(title(from,fs))+' came to <b>'+usd(R.all)+'</b>.</div>'+noteLines(w)+(L.length?'<div class="co-s"><b>You already have:</b> '+L.map(x=>esc(x.t)).join(", ")+'</div>':"");}
  return h||old?box(h+(old?'<div class="co-row">'+old+'</div>':"")):"";
};
window.coEnds=at=>{const P=pair(at);return shut(P.o,P.s)||ended(P);};   // the card takes the place of 🔁 Copy to next year
function noteLines(w){return (w.again?'<div class="co-s"><b>Do again:</b> '+esc(w.again)+'</div>':"")+(w.change?'<div class="co-s"><b>Change:</b> '+esc(w.change)+'</div>':"");}
function left(w,k){const L=w.left||{};return Object.keys(L).filter(i=>L[i]&&L[i].k===k).map(i=>Object.assign({id:i},L[i]));}

// ── opening ──
function mom(){try{return momHere()&&!_kioskD()&&!(typeof kidsDevice==="function"&&kidsDevice());}catch(e){return false;}}
function start(oid,sid,step){if(!mom())return;E={oid:oid||"",sid:sid||"",step:step||1,g:null};tryDraw();}
function tryDraw(){   // both lists have to be in: she may have opened this from either page
  if(!E||!mom())return;clearTimeout(wait);
  if(!ready()){paint('<div class="co-s" style="padding:30px;text-align:center">Opening…</div>');wait=setTimeout(tryDraw,250);return;}
  if(!E.g){const P=pair(E);if(P.ask.length&&E.step===1){E.ask=P.ask;draw();return;}take(P);}
  draw();
}
function take(P){   // what's open when she starts, so a row stays put while she marks it
  E.oid=P.o?P.o.id:"";E.sid=P.s?P.s.id:"";E.ask=null;const g=G();
  E.g={};if(P.o)g.items(E.oid).filter(it=>g.live(it)&&bought(it)&&it.status!=="given").forEach(it=>{E.g[it.id]=it.status;});
  E.q="";E.a={};acts(P.s).filter(it=>!it.did).forEach(it=>{E.a[it.id]=J(raw(it));});
  E.np=P.o?spent(P.o,P.s).noPrice.map(it=>it.id):[];E.ev={};
}
function raw(it){const o={};["did","skip","keep","gone","supOk","ev","on"].forEach(k=>{if(it[k]!=null)o[k]=it[k];});return o;}
function O(){return E.oid&&G()?G().occ(E.oid):null;}
function P_(){return E.sid&&S()?S().season(E.sid):null;}
window.coOpen=(oid,sid)=>start(oid,sid,1);
window.coLook=(oid,sid)=>{start(oid,sid,2);if(!E)return;E.look=true;tryDraw();};
window.coPlan=(oid,sid)=>{start(oid,sid,3);if(!E)return;E.only=true;tryDraw();};
window.coClose=()=>{keepNotes();E=null;clearTimeout(wait);const w=document.getElementById("co-wrap");if(w)w.remove();again();};
function again(){try{if(G())G().repaint();}catch(e){}try{if(S())S().repaint();}catch(e){}}
window.coGo=(k,id)=>{if(E)window.coClose();try{if(k==="g"){G().open(id);if(mpSubView==="gifts")G().repaint();else mpGoto("gifts");}else{S().open(id);if(mpSubView==="seasons")S().repaint();else mpGoto("seasons");}}catch(e){}};
window.coSame=(i,yes)=>{const x=E&&E.ask&&E.ask[i];if(yes&&x){G().put({["occasions/"+x.o.id+"/season"]:x.s.id});take({o:x.o,s:x.s});}
  else{const P=pair(E);if(P.o)G().put({["occasions/"+P.o.id+"/season"]:"-"});take(P);}draw();};
window.coStep=k=>{if(!E)return;keepNotes();E.step=k;E.msg=E.q="";draw(true);};

// ── step 1: check off what's left ──
window.coGift=(id,k)=>{const g=G(),it=g&&(g.items().find(x=>x.id===id));if(!it||!(id in E.g))return;const cur=giftMark(it);
  if(cur==="hold")g.unhold(id,E.oid);if(cur===k||cur==="hold"||cur)g.status(id,E.g[id]);
  if(cur!==k){if(k==="hold")g.hold(id);else g.status(id,k);}draw();};
function giftMark(it){return it.occ==="_hold"?"hold":it.status==="given"?"given":it.status==="returned"?"returned":"";}
window.coGivenAll=()=>{const g=G(),L=g.items(E.oid).filter(it=>it.id in E.g&&!giftMark(it)).map(it=>it.id);if(L.length)g.given(L);draw();};
function actPath(it){return S().base(E.sid,it.id,S().hideOf(it));}
window.coAct=(iid,k)=>{setAct(iid,k);draw();};
function setAct(iid,k,only){
  const sn=S(),it=acts(P_()).find(x=>x.id===iid);if(!it||!(iid in E.a))return;const b=actPath(it),up={},cur=mark(it),was=E.a[iid];if(only&&cur)return;
  const back=()=>{Object.keys(E.ev[iid]||{}).forEach(p=>{up[p]=E.ev[iid][p];});delete E.ev[iid];};   // days taken off the calendar here come back
  if(cur===k){["did","skip","keep","gone","supOk","once"].forEach(f=>{up[b+"/"+f]=null;});back();if(was.skip&&cur!=="keep"){up[b+"/skip"]=true;if(was.keep)up[b+"/keep"]=true;if(was.gone)up[b+"/gone"]=true;}sn.apply(up);return;}
  back();const t=today(),W=sn.whens(it),past=W.filter(w=>w.d<=t);
  if(k==="did"){const s=P_(),end=isIso(s.end)&&s.end<t?s.end:t;up[b+"/did"]=past.length?past[past.length-1].d:end;["skip","keep","gone","supOk"].forEach(f=>{up[b+"/"+f]=null;});}
  else{const keep=k==="keep";up[b+"/did"]=null;up[b+"/skip"]=true;up[b+"/keep"]=keep?true:null;up[b+"/gone"]=keep?null:true;if(!keep)up[b+"/supOk"]=null;
    const E1={};W.filter(w=>w.d>t).forEach(w=>{const off={};if(w.k==="ev"){off["calendar/events/"+w.id]=1;off[b+"/ev/"+w.id]=1;}else off[b+"/on/"+w.id]=1;Object.keys(off).forEach(p=>{E1[p]=J(sn.get(p));up[p]=null;});});   // a day still to come leaves the calendar; one that went by stays as it was
    if(Object.keys(E1).length)E.ev[iid]=E1;}
  sn.apply(up);
}
window.coAgain=iid=>{const it=acts(P_()).find(x=>x.id===iid);if(!it)return;S().apply({[actPath(it)+"/once"]:it.once?null:true});draw();};
function againBtn(it){return '<button class="co-p" style="'+(it.once?"":"background:#dcfce7;border-color:#86efac;color:#166534")+'" aria-pressed="'+!it.once+'" onclick="coAgain(\''+esc(it.id)+'\')">'+(it.once?"Not again":"🔁 Do again")+'</button>';}
function didRows(L){return '<div class="co-did">'+L.map(it=>'<div class="co-l"><span'+(it.once?' class="no"':"")+'>'+esc((it.emoji?it.emoji+" ":"")+(it.t||"(no name)"))+'</span>'+againBtn(it)+'</div>').join("")+'</div>';}
function didList(all){return acts(P_()).filter(it=>it.did&&(all||!(it.id in E.a))).sort((a,b)=>String(a.did).localeCompare(String(b.did)));}
window.coNxT=v=>{E.nt=v;};
window.coNxWho=k=>{const w=E.nw=E.nw||{};if(w[k])delete w[k];else w[k]=true;draw();};
window.coNxAdd=()=>{const s=P_(),t=String(E.nt||"").trim().slice(0,80);if(!t){E.msg="Type the idea first.";draw();return;}
  const x={t,ts:Date.now()},id=uid("n");if(Object.keys(E.nw||{}).length)x.who=E.nw;E.nt="";E.nw={};E.msg="";if(s)S().apply({["seasons/extra/"+s.id+"/next/"+id]:x});else wrapPut(O(),null,{["next/"+id]:x});draw();};
window.coNxDel=id=>{const o=O(),s=P_(),x=nexts(o,s).find(y=>y.id===id);if(!x)return;if(x.on==="o")wrapPut(o,null,{["next/"+id]:null});else S().apply({["seasons/extra/"+s.id+"/next/"+id]:null});draw();};
function nextBox(){
  const L=nexts(O(),P_()),K=kids();
  return '<h3>🌱 New ideas for next year'+(L.length?'<small>'+L.length+'</small>':"")+'</h3><div class="co-s">Something you saw, or didn’t get to, that was never on the list.</div>'+
    L.map(x=>'<div class="co-i line"><div class="co-n">'+esc(x.t)+(asked(x)?'<small>'+esc(asked(x))+' asked for it</small>':"")+'</div><button class="co-p" aria-label="Take off '+esc(x.t)+'" onclick="coNxDel(\''+esc(x.id)+'\')">✕</button></div>').join("")+
    '<div class="co-add"><div class="co-nx"><input id="co-next" maxlength="80" value="'+esc(E.nt||"")+'" placeholder="Like the train museum" aria-label="A new idea for next year" oninput="coNxT(this.value)" onkeydown="if(event.key===\'Enter\')coNxAdd()"><button class="co-b go" onclick="coNxAdd()">＋ Add</button></div>'+
    (K.length?'<div class="co-ps"><span>Who asked? (if you like)</span>'+K.map(k=>pick((E.nw||{})[k.id],"coNxWho('"+esc(k.id)+"')",esc(k.name))).join("")+'</div>':"")+'</div>';
}
window.coActs=k=>{Object.keys(E.a).forEach(i=>setAct(i,k,true));draw();};
function supOk(it){if(it.supOk)return it.supOk;return S().lines(E.sid,"sup").some(L=>L.iid===it.id&&S().supState(L)==="have")?"have":"";}
window.coSup=(iid,k)=>{const it=acts(P_()).find(x=>x.id===iid);if(!it)return;S().apply({[actPath(it)+"/supOk"]:supOk(it)===k?"none":k});draw();};
window.coLeft=(id,k,t)=>{const w=wrap(O(),P_()),r=(w.left||{})[id];wrapPut(O(),P_(),{["left/"+id]:r&&(r.k===k||k==="x")?null:{t:r?r.t:t,k}});draw();};
window.coLeftAdd=k=>{const e=document.getElementById("co-left"),t=String((e&&e.value)||"").trim().slice(0,80);if(!t){E.msg="Type what’s left over first.";draw();return;}E.msg="";wrapPut(O(),P_(),{["left/"+uid("l")]:{t,k}});draw();};
function supLines(){   // supplies in the house that aren't an activity's she's saving
  const s=P_();if(!s)return [];const keep={};acts(s).forEach(it=>{if(mark(it)!=="did")keep[it.id]=1;});
  return S().lines(E.sid,"sup").filter(L=>!keep[L.iid]&&S().supState(L)==="have"&&!(L.it&&S().hideOf(L.it)));
}
function pick(on,f,l){return '<button class="co-p'+(on?" on":"")+'" aria-pressed="'+!!on+'" onclick="'+f+'">'+l+'</button>';}
function step1(){
  const o=O(),s=P_(),g=G(),w=wrap(o,s);let h='<h2>Check off what’s left</h2>',any=false;
  const D=dels(o,s),dg=D.filter(x=>x.k==="g"&&!(x.id in E.g)),da=D.filter(x=>x.k==="a"&&!(x.id in E.a)),byId=id=>D.find(x=>x.id===id),todo=(k,all)=>'<small>'+(!k?"all answered":k===all?all+" to answer":k+" of "+all+" still to answer")+'</small>';   // a row she deletes stays where it was, with ↩ Undo; one deleted another day is at the end
  const gi=o?Object.keys(E.g).map(id=>g.items().find(x=>x.id===id)||byId(id)).filter(Boolean):[],ideas=o?g.items(o.id).filter(it=>g.live(it)&&!bought(it)).length:0;
  if(gi.length||dg.length){any=true;const L=gi.filter(it=>!it.r),open=L.filter(it=>!giftMark(it)).length;
    h+='<h3>🎁 Presents not marked given'+todo(open,L.length)+'</h3>'+(open>1?'<button class="co-b go" onclick="coGivenAll()">✅ '+(open===L.length?"All ":"The other ")+open+' were given</button>':"")+
      gi.concat(dg).map(it=>{if(it.r)return delLine(it);const m=giftMark(it),i="'"+esc(it.id)+"'",who=g.pidsOf(it);return '<div class="co-i"><div class="co-hd"><div class="co-n">'+esc(it.name||"(no name)")+'<small>'+(who.length?"for "+esc(g.names(who)):"for no one yet")+(g.num(it.paid)!=null?" · "+usd(it.paid):"")+'</small></div>'+(E.q===it.id?"":bin("g",it.id,it.name))+'</div>'+(E.q===it.id?'<div class="co-ask" role="alert"><b>Did you still pay for it?</b><div class="co-ps">'+pick(false,"coDel('g',"+i+",'yes')","Yes, count "+usd(it.paid))+pick(false,"coDel('g',"+i+",'no')","No, drop it")+pick(false,"coDel('g',"+i+",'keep')","Don’t delete")+'</div></div></div>':'<div class="co-ps">'+
        pick(m==="given","coGift("+i+",'given')",who.length?"✅ Given":"✅ We used it")+pick(m==="hold","coGift("+i+",'hold')","🗄 Save for later")+pick(m==="returned","coGift("+i+",'returned')","↩ Returned")+'</div>'+(m==="hold"?'<div class="co-s">It waits in the Stash, and its price goes with it to the holiday it’s used for.</div>':"")+'</div>');}).join("");}
  if(ideas)h+='<div class="co-s">💭 '+n(ideas,"idea")+' never got bought. '+(ideas===1?"It doesn’t count and stays":"They don’t count and stay")+' on this year’s list.</div>';
  const AA=s?Object.keys(E.a).map(i=>acts(s).find(x=>x.id===i)||byId(i)).filter(Boolean):[],A=AA.filter(it=>!it.r);
  if(AA.length||da.length){any=true;const open=A.filter(it=>!mark(it)).length;
    h+='<h3>🎉 Activities not checked off'+todo(open,A.length)+'</h3>'+(open>1?'<div class="co-row"><button class="co-b" onclick="coActs(\'did\')">✓ We did them all</button><button class="co-b" onclick="coActs(\'keep\')">💾 Save '+(open===A.length?"them all":"the other "+open)+' for next year</button></div>':"")+
      AA.concat(da).map(it=>{if(it.r)return delLine(it);const m=mark(it),i="'"+esc(it.id)+"'",W=S().whens(it),d=W.length?day(W[W.length-1].d):"",k=supOk(it);
        return '<div class="co-i"><div class="co-hd"><div class="co-n">'+esc((it.emoji?it.emoji+" ":"")+(it.t||"(no name)"))+(d?'<small>'+(W[W.length-1].d>today()?"planned for ":"was ")+d+'</small>':"")+'</div>'+bin("a",it.id,it.t)+'</div><div class="co-ps">'+pick(m==="did","coAct("+i+",'did')","✓ Did it")+pick(m==="keep","coAct("+i+",'keep')","💾 Save for next year")+pick(m==="gone","coAct("+i+",'gone')","✕ Let it go")+'</div>'+
          (m==="keep"?'<div class="co-ps sub"><span>Supplies on hand?</span>'+pick(k==="have","coSup("+i+",'have')","They’ll keep")+pick(k==="soon","coSup("+i+",'soon')","Use up soon")+'</div>':m==="did"?'<div class="co-ps sub"><span>Next year?</span>'+againBtn(it)+'</div>':"")+'</div>';}).join("");}
  const DL=didList();if(DL.length)h+='<h3>✅ What you did<small>'+(DL.some(it=>it.once)?DL.filter(it=>!it.once).length+" of "+DL.length+" to do again":n(DL.length,"activity","activities"))+'</small></h3><div class="co-s">These go into next year’s plan. Tap any you wouldn’t do again.</div>'+didRows(DL);
  h+=nextBox();
  const L=supLines(),mine=Object.keys(w.left||{}).filter(i=>!L.some(x=>x.id===i));
  h+='<h3>📦 Anything left over?</h3><div class="co-s">Things that will keep are on hand next time, so you don’t buy them twice. Food that won’t keep that long goes on your list to use up.</div>'+
    L.map(x=>{const k=((w.left||{})[x.id]||{}).k,a="'"+esc(x.id)+"',";return '<div class="co-i"><div class="co-n">'+esc(x.r.name)+'</div><div class="co-ps">'+pick(k==="have","coLeft("+a+"'have',"+q(x.r.name)+")","It’ll keep")+pick(k==="soon","coLeft("+a+"'soon',"+q(x.r.name)+")","Use up soon")+'</div></div>';}).join("")+
    mine.map(i=>{const r=w.left[i];return '<div class="co-i line"><div class="co-n">'+esc(r.t)+'<small>'+(r.k==="soon"?"use up soon":"on hand for next time")+'</small></div><button class="co-p" aria-label="Take off '+esc(r.t)+'" onclick="coLeft(\''+esc(i)+'\',\'x\')">✕</button></div>';}).join("")+
    '<div class="co-add"><input id="co-left" maxlength="80" placeholder="Like wrapping paper or cookie mix" aria-label="Something left over"><div class="co-ps">'+pick(false,"coLeftAdd('have')","＋ It’ll keep")+pick(false,"coLeftAdd('soon')","＋ Use up soon")+'</div></div>';
  if(!any)h=h.replace("</h2>",'</h2><div class="co-ok">✅ Nothing left to check off.</div>');
  const un=A.filter(it=>!mark(it)).length;
  if(un)h+='<div class="co-s">You can leave any of these. Activities with no answer are saved for next year.</div>';
  return h;
}
function q(t){return esc(JSON.stringify(String(t||"")));}

// ── 🗑 delete, and put back ──
function secretDel(sid){return "seasonSecret/del-"+sid;}   // no plan has this id, so no page draws it
function dels(o,s){   // → [{id, k, r, paid?, …}]
  const D=wrap(o,s).del||{},X=!o&&s&&S()?S().get(secretDel(s.id))||{}:{};return Object.keys(D).map(i=>Object.assign({id:i},D[i])).concat(Object.keys(X).map(i=>Object.assign({id:i},X[i]))).filter(x=>x.r);
}
function delPut(id,rec,hide){const o=O(),s=P_();if(!o&&hide)S().apply({[secretDel(s.id)+"/"+id]:rec});else wrapPut(o,s,{["del/"+id]:rec});}
window.coDel=(k,id,ans)=>{   // ans: undefined = the 🗑 itself · "yes" / "no" = did you still pay for it? · "keep" = never mind
  if(ans==="keep"){E.q="";draw();return;}
  if(k==="g"){const g=G(),r=J(g.get("items/"+id));if(!r)return;const paid=g.num(r.paid);if(paid>0&&!ans){E.q=id;draw();return;}
    E.q="";const rec={k,r};if(ans==="yes"&&paid>0)rec.paid=paid;g.put({["occasions/"+E.oid+"/wrap/del/"+id]:rec,["items/"+id]:null});g.log("🗑 Deleted: "+(r.name||id));draw();return;}
  const sn=S(),it=acts(P_()).find(x=>x.id===id);if(!it)return;const b=actPath(it),h=sn.hideOf(it),rec={k,r:J(sn.get(b))},up={[b]:null},ev={},gear={};if(h)rec.hide=h;
  Object.keys(it.ev||{}).forEach(i=>{const e=sn.get("calendar/events/"+i);if(e){ev[i]=J(e);up["calendar/events/"+i]=null;}});
  Object.keys(it.sup||{}).forEach(i=>{const x=sn.get("seasons/extra/"+E.sid+"/gear/"+i);if(x){gear[i]=J(x);up["seasons/extra/"+E.sid+"/gear/"+i]=null;}});
  if(Object.keys(ev).length)rec.ev=ev;if(Object.keys(gear).length)rec.gear=gear;delPut(id,rec,h);sn.apply(up);draw();
};
window.coBack=id=>{   // ↩ just as it was
  const x=dels(O(),P_()).find(y=>y.id===id);if(!x)return;
  if(x.k==="g"){G().put({["items/"+id]:x.r,["occasions/"+E.oid+"/wrap/del/"+id]:null});G().log("↩ Put back: "+(x.r.name||id));if(!(id in E.g))E.g[id]=x.r.status;draw();return;}
  const up={[(x.hide?"seasonSecret/":"seasons/ideas/")+E.sid+"/"+id]:x.r};Object.keys(x.ev||{}).forEach(i=>{up["calendar/events/"+i]=x.ev[i];});Object.keys(x.gear||{}).forEach(i=>{up["seasons/extra/"+E.sid+"/gear/"+i]=x.gear[i];});
  S().apply(up);delPut(id,null,x.hide);if(!(id in E.a))E.a[id]=raw(x.r);draw();
};
function bin(k,id,name){return '<button class="co-d" aria-label="Delete '+esc(name||"this")+'" onclick="coDel(\''+k+"','"+esc(id)+'\')">🗑</button>';}
function delLine(x){return '<div class="co-i line"><div class="co-n"><s>'+esc(x.r.name||x.r.t||"(no name)")+'</s><small>deleted'+(x.paid?" · "+usd(x.paid)+" counts under Extras":"")+'</small></div><button class="co-p" onclick="coBack(\''+esc(x.id)+'\')">↩ Undo</button></div>';}

// ── step 2: what it cost ──
window.coPaid=(id,v)=>{const x=num(v);if(x==null&&String(v).trim()){E.msg="A price is a number, like 12 or 12.50.";draw();return;}E.msg="";G().paid(id,x);draw();};
window.coCost=(k,v)=>{const x=num(v);if(x==null&&String(v).trim()){E.msg="An amount is a number, like 85.";draw();return;}E.msg="";wrapPut(O(),P_(),{[k]:x||null});draw();};
window.coNote=(k,v)=>{(E.notes=E.notes||{})[k]=v;};
function keepNotes(){   // saved when she leaves the box, the step or the pop-up
  if(!E||!E.notes||!(O()||P_()))return;const w=wrap(O(),P_()),up={};Object.keys(E.notes).forEach(k=>{const v=String(E.notes[k]||"").trim().slice(0,400);if(v!==(w[k]||""))up[k]=v||null;});E.notes=null;if(Object.keys(up).length)wrapPut(O(),P_(),up);
}
window.coNoteKeep=keepNotes;
function bud(sp,b){if(b==null)return "";const d=Math.round((b-sp)*100)/100;return '<small>budget '+usd(b)+' · '+(d<0?'<b class="over">'+usd(-d)+' over</b>':d===0?"right on it":usd(d)+" left")+'</small>';}
function moneyBox(id,k,v,label){return '<label class="co-m"><span>'+label+'</span><i>$</i><input id="'+id+'" inputmode="decimal" autocomplete="off" value="'+(v?esc(v):"")+'" placeholder="0" onchange="'+k+'"></label>';}
function table(o,s,R){
  const line=(a,v,c,sub)=>'<div class="co-l'+(c?" "+c:"")+'"><span>'+a+(sub||"")+'</span><b>'+usd(v)+'</b></div>';
  return '<div class="co-tb">'+R.groups.filter(x=>x.spent||x.budget!=null).map(x=>line(esc(x.emoji+" "+x.name),x.spent,"",bud(x.spent,x.budget))).join("")+(R.nobody>0?line("🎁 Not for anyone on the list",R.nobody):"")+
    (R.act||R.outs||R.actBudget!=null||s?line("🎉 Activities",R.act+R.outs,"",bud(R.act+R.outs,R.actBudget)):"")+(R.extra?line("🧾 Extras",R.extra):"")+line("Everything",R.all,"sum",R.actBudget==null&&R.act+R.outs>0&&R.budget!=null?bud(R.gifts,R.budget).replace("budget ","presents budget "):bud(R.all,R.plan))+'</div>';
}
function step2(){
  const o=O(),s=P_(),g=G(),w=wrap(o,s),R=spent(o,s),c=actCount(s),N=E.notes||{};let h='<h2>'+(E.look?esc(title(o,s)):"What it cost")+'</h2>'+table(o,s,R);
  const bits=[];if(o)bits.push(n(R.count,"present"));if(s){bits.push(n(c.did,"activity","activities")+" done");const k=c.keep+c.open;if(k)bits.push(k+" saved for next year");}
  h+='<div class="co-s">'+bits.join(" · ")+'</div>';if(E.look)return h+noteLines(w);
  const NP=o?E.np.map(id=>g.items(o.id).find(x=>x.id===id)).filter(Boolean):[];
  if(NP.length)h+='<h3>Presents with no price</h3><div class="co-s">Type what you remember. One you leave empty doesn’t count, so next year’s budget may start a little low.</div>'+(E.allNp||NP.length<7?NP:NP.slice(0,5)).map(it=>moneyBox("co-p-"+esc(it.id),"coPaid('"+esc(it.id)+"',this.value)",it.paid,esc(it.name||"(no name)")+'<small>for '+esc(g.names(g.pidsOf(it)))+'</small>')).join("")+(!E.allNp&&NP.length>=7?'<button class="co-b" onclick="coAllNp()">Show the other '+(NP.length-5)+'</button>':"");
  h+='<h3>What isn’t on the list</h3>'+moneyBox("co-act","coCost('act',this.value)",w.act,"🎉 Activities<small>tickets, food and supplies"+(R.outs?", on top of "+usd(R.outs)+" from your outings":"")+"</small>")+(o||!s?moneyBox("co-extra","coCost('extra',this.value)",w.extra,"🧾 Extras<small>wrapping, shipping, or things bought and never given"+(R.gone?", on top of "+usd(R.gone)+" for what you deleted":"")+"</small>"):"");
  const ta=(k,l,p)=>'<label class="co-ta"><span>'+l+'</span><textarea rows="2" maxlength="400" placeholder="'+p+'" oninput="coNote(\''+k+'\',this.value)" onchange="coNoteKeep()">'+esc(N[k]!=null?N[k]:w[k]||"")+'</textarea></label>';
  return h+'<h3>For next time <small>you can skip these</small></h3>'+ta("again","Do this again","What worked?")+ta("change","Change this","What was too much, or came too late?");
}
window.coAllNp=()=>{E.allNp=true;draw();};

// ── step 3: the next one ──
function sameKind(o,f){return G()?G().occs().filter(x=>isIso(x.date)&&G().same(x,f)&&(!o||x.id!==o)):[];}
function choices(){   // [key, label, holiday in Gifts or null]
  const o=O(),s=P_(),H=heirs(o,s),L=[],t=today(),nd=o?nextYear(o.kind,o.name,o.date):s?S().cpYear(s.start||s.end):"";
  const ex=H.o||(o&&G()?sameKind(o.id,o).filter(x=>x.date>o.date&&!x.closed)[0]:null)||null;
  L.push(["same",ex?ex.name:H.s?H.s.name:nextName(title(o,s),nd),ex]);
  if(G())G().occs().filter(x=>!x.closed&&isIso(x.date)&&x.date>t&&(!o||x.id!==o.id)&&(!ex||x.id!==ex.id)&&!(x.kind==="birthday"&&num(x.budget))).slice(0,4).forEach(x=>L.push(["o:"+x.id,x.name,x]));
  if(G())L.push(["new","A different one",null]);L.push(["none","Nothing yet",null]);
  return L;
}
function nextName(name,date){const y=String(date||"").slice(0,4)||String(+today().slice(0,4)+1),m=/\b20\d\d\b/.test(name||"");return m?String(name).replace(/\b20\d\d\b/,y):(String(name||"").trim()+" "+y).trim();}
function basis(k,x){   // which holiday the budget is worked out from
  const o=O(),s=P_();if(k==="same")return {o,s};
  const f=x||{kind:E.f.kind,name:E.f.name,for:null};if(!f.name&&f.kind==="other")return {o:null,s:null};
  const d=x?x.date:E.f.date||"9999",b=sameKind(x?x.id:"",f).filter(y=>y.date<d).pop()||null;return {o:b,s:b?pair({oid:b.id}).s:null};
}
function draft(k,x){   // → the boxes, from what was spent
  const B=basis(k,x),R=B.o||B.s?spent(B.o,B.s):null,g=G(),F={k,x:x?x.id:"",rows:[],act:"",extra:"",base:B};
  const has=x&&g?gid=>g.num(g.plan(x.id,"g_"+gid).budget):()=>null;
  const mk=(id,name,sp,guess,np,b)=>{const h=has(id);return {id,name,spent:sp,budget:b,np,guess,val:h!=null?String(h):ceil(sp+guess)?String(ceil(sp+guess)):""};};
  if(g&&(k!=="same"||O()))g.groups().forEach(gr=>{const r=R&&R.groups.find(y=>y.id===gr.id);
    if(r||(!R||!B.o)&&g.people().some(p=>(p.group||"other")===gr.id))F.rows.push(mk(gr.id,(gr.emoji||"")+" "+gr.name,r?r.spent:0,r?r.guess:0,r?r.np:0,r?r.budget:null));});
  const xa=x?num(x.act):null,nb=R?R.extra+Math.max(0,R.nobody):0;F.act=xa!=null?String(xa):R&&ceil(R.act+R.outs)?String(ceil(R.act+R.outs)):"";{const xb=x?num(x.budget):null,over=xb!=null?Math.round((xb-F.rows.reduce((a,r)=>a+(has(r.id)||0),0))*100)/100:0;F.extra=xb!=null?(over>0?String(over):""):ceil(nb)?String(ceil(nb)):"";}   // its own budget: what isn’t any group’s
  F.lastAct=R?R.act+R.outs:0;F.lastExtra=nb;F.from=R?title(B.o,B.s):"";F.had=!!(x&&(num(x.budget)!=null||F.rows.some(r=>has(r.id)!=null)));
  return F;
}
function setNext(k){
  const o=O(),s=P_(),C=choices().find(c=>c[0]===k)||choices()[0],x=C[2];E.f=E.f||{};const f=E.f;
  if(k==="new"){if(f.k!=="new"){f.kind=o&&o.kind==="easter"?"christmas":"easter";newKind(f);}}
  else if(x){f.name=x.name;f.date=x.date;f.kind=x.kind;}
  else if(k==="same"){f.name=C[1];f.date=o?nextYear(o.kind,o.name,o.date):s?S().cpYear(s.start||s.end):"";f.kind=o?o.kind:"other";}
  f.k=k;Object.assign(f,draft(k,x));f.by=saveBy(f.kind,f.date);if(f.ask==null)f.ask=true;
}
function newKind(f){const t=today(),y=+t.slice(0,4);if(f.kind==="easter"){f.date=easter(y)>t?easter(y):easter(y+1);f.name="Easter "+f.date.slice(0,4);}else if(f.kind==="christmas"){f.date=(t.slice(5)<"12-25"?y:y+1)+"-12-25";f.name="Christmas "+f.date.slice(0,4);}else{f.name="";f.date="";}}
window.coNext=k=>{keepNotes();E.msg="";setNext(k);draw();};
window.coKind=k=>{E.f.kind=k;newKind(E.f);Object.assign(E.f,draft("new",null),{k:"new"});E.f.by=saveBy(k,E.f.date);draw();};
window.coF=(k,v)=>{const f=E.f;E.msg="";f[k]=v;if(k==="date"){f.by=saveBy(f.kind,v);if(f.k==="same"&&isIso(v))f.name=nextName(f.name,v);}
  if(f.k==="new"&&k==="name")Object.assign(f,draft("new",null));draw();};
window.coR=(id,v)=>{const f=E.f;if(id==="act"||id==="extra")f[id]=v;else{const r=f.rows.find(x=>x.id===id);if(r)r.val=v;}sums();};
window.coTog=k=>{E.f[k]=!E.f[k];draw();};
function total(f){return f.rows.reduce((a,r)=>a+(num(r.val)||0),0)+(num(f.act)||0)+(num(f.extra)||0);}
function hsv(){try{return typeof hsvReady==="function"&&hsvReady()&&window.hsvSum&&window.hsvIn();}catch(e){return false;}}
function saving(f){   // {html} of the savings lines
  const t=total(f);if(!t)return "";if(!hsv())return '<div class="co-s">'+usd(t)+' in all.</div>';
  const H0=P_()&&f.k==="same"?heirs(null,P_()).s:null,B0=H0&&H0.id,Q=isIso(f.by)?window.hsvSum(t,f.by):null,L=window.hsvLive(),b=o=>'<b class="co-big">'+o+'</b>';let h="";
  if(Q&&Q.n>0)h+=b(usd(Q.auto)+" a month")+'<div class="co-s">'+usd(t)+' over '+n(Q.n,"month")+', '+(Q.n===1?"in "+MOL[+Q.months[0].slice(5)-1]:MOL[+Q.months[0].slice(5)-1]+" to "+MOL[+Q.months[Q.n-1].slice(5)-1])+'.</div>';
  else h+=b(usd(t))+'<div class="co-s">It’s too close to spread out over months.</div>';
  const mine=L&&(L.occ?L.occ===f.x||!!B0&&L.occ==="s:"+B0:f.kind==="christmas"&&L.what==="Christmas");
  if(L&&mine)h+=L.goal===t?'<div class="co-s">✓ Your savings goal is already '+usd(t)+'.</div>':check("raise",f.raise,"Change your savings goal from "+usd(L.goal)+" to "+usd(t));
  else if(L)h+='<div class="co-s">Your monthly savings question is on '+esc(L.what)+' right now, so this one isn’t added to it.</div>';
  else if(Q&&Q.n>0)h+=check("ask",f.ask,"Ask me each month if it’s set aside");
  return h;
}
function check(k,on,l){return '<label class="co-ck"><input type="checkbox"'+(on?" checked":"")+' onchange="coTog(\''+k+'\')"> '+l+'</label>';}
function sums(){const f=E.f,a=document.getElementById("co-sum"),b=document.getElementById("co-save");if(a)a.innerHTML=usd(total(f));if(b)b.innerHTML=saving(f);}
function brings(){   // what comes along to the same plan next year: saved, unanswered, and done with 🔁 Do again on
  const s=P_();if(!s||E.f.k!=="same")return null;const H=heirs(null,s).s,old=H?acts(H):[],c={did:[],keep:[],nx:nexts(O(),s).filter(x=>!old.some(y=>y.was===x.id)),sec:0};   // not the ones already there
  acts(s).forEach(it=>{const m=mark(it);if(m==="gone"||(m==="did"&&it.once)||old.some(x=>x.was===it.id))return;if(S().hideOf(it))c.sec++;else c[m==="did"?"did":"keep"].push(it);});return c;
}
function step3(){
  if(!E.f)setNext("same");const f=E.f,o=O(),s=P_(),C=choices();let h='<h2>'+(E.only?"Budget the next one":"What’s next?")+'</h2><div class="co-ps">'+C.map(c=>pick(f.k===c[0],"coNext('"+esc(c[0])+"')",esc(c[1]))).join("")+'</div>';
  if(f.k==="none")return h+(nexts(o,s).length&&!E.only?'<div class="co-s">🌱 Your '+n(nexts(o,s).length,"new idea")+(nexts(o,s).length===1?" waits":" wait")+' here for next year.</div>':"")+'<div class="co-s">'+(E.only?"Pick one when you’re ready.":esc(title(o,s))+' closes and keeps everything. When you’re ready, tap “Budget the next one” on it.')+'</div>';
  if(f.k==="new")h+='<div class="co-ps">'+[["christmas","🎄 Christmas"],["easter","🐣 Easter"],["other","🎁 Another"]].map(k=>pick(f.kind===k[0],"coKind('"+k[0]+"')",k[1])).join("")+'</div>'+(f.kind==="other"?'<label class="co-ta"><span>What is it?</span><input id="co-name" maxlength="60" value="'+esc(f.name)+'" placeholder="Like Valentine’s Day" onchange="coF(\'name\',this.value)"></label>':"");
  h+='<label class="co-ta"><span>'+(f.k==="new"||(f.k==="same"&&!f.x)?esc(f.name||"The day")+(O()||f.k==="new"?" is on":" starts"):"Date")+'</span>'+(f.x?'<b>'+day(f.date)+", "+f.date.slice(0,4)+'</b>':'<input type="date" id="co-date" value="'+esc(f.date)+'" onchange="coF(\'date\',this.value)">')+'</label>';
  h+='<h3>A first budget</h3><div class="co-s">'+(f.had?esc(f.name)+" already has a budget, so these are its amounts. ":"")+(f.from?(f.had?"":"Worked out from what you spent on "+esc(f.from)+", each rounded up to the next $5. "):"There’s no earlier one to go by, so these start empty. ")+'Change any of them.</div>';
  const row=(id,name,v,sub)=>'<label class="co-m"><span>'+name+(sub?'<small>'+sub+'</small>':"")+'</span><i>$</i><input id="co-r-'+esc(id)+'" inputmode="decimal" autocomplete="off" value="'+esc(v)+'" placeholder="0" oninput="coR(\''+esc(id)+'\',this.value)"></label>';
  h+=f.rows.map(r=>row(r.id,esc(r.name),r.val,f.from?(r.spent||r.budget!=null||r.np?"spent "+usd(r.spent)+(r.budget!=null?" of "+usd(r.budget):"")+(r.np?" · "+(r.guess?"+ "+usd(r.guess)+" planned, no price typed":n(r.np,"present")+" had no price"):""):"nothing last time"):"")).join("")+
    row("act","🎉 Activities",f.act,f.from?(f.lastAct?"spent "+usd(f.lastAct):"nothing typed last time"):"")+(f.lastExtra||num(f.extra)?row("extra","🧾 Extras",f.extra,f.lastExtra?"spent "+usd(f.lastExtra):""):"");
  h+='<div class="co-l sum"><span>'+esc(f.name||"In all")+'</span><b id="co-sum">'+usd(total(f))+'</b></div>';
  if(G())h+='<h3>Set it aside bit by bit</h3><label class="co-ta"><span>Have it all by'+(f.kind==="christmas"&&f.by===saveBy("christmas",f.date)?" (Cyber Monday)":"")+'</span><input type="date" id="co-by" value="'+esc(f.by)+'" onchange="coF(\'by\',this.value)"></label><div id="co-save">'+saving(f)+'</div>';
  const B=brings();
  if(B&&(B.keep.length||B.did.length||B.nx.length||didList(true).length)){const nm=L=>L.map(it=>esc((it.emoji?it.emoji+" ":"")+it.t)).join(", "),k=B.keep.length+B.did.length+B.nx.length;
    h+='<h3>In the plan for '+esc(planName(f))+'</h3><div class="co-s">'+(k?n(k,"activity starts","activities start")+" there as ideas with no day yet. You pick the days when you’re ready.":"No activities come along.")+'</div>'+(B.keep.length?'<div class="co-s"><b>💾 Saved:</b> '+nm(B.keep)+'</div>':"")+(B.did.length?'<div class="co-s"><b>🔁 Do again:</b> '+nm(B.did)+'</div>':"")+(B.nx.length?'<div class="co-s"><b>🌱 New:</b> '+nm(B.nx)+'</div>':"")+
      (E.pickDid?didRows(didList(true)):didList(true).length?'<button class="co-b" onclick="coPickDid()">Change what you’d do again</button>':"")+(B.sec?'<div class="co-s">🤫 '+n(B.sec,"surprise")+(B.sec===1?" stays":" stay")+' on this year’s plan.</div>':"");}
  else if(f.k==="same"&&!s&&nexts(o,null).length)h+='<h3>🌱 New ideas</h3><div class="co-s">'+nexts(o,null).map(x=>esc(x.t)).join(", ")+'. They’ll be listed on '+esc(f.name)+'.</div>';
  else if(f.k!=="same"&&s)h+='<div class="co-s">What you saved stays with '+esc(title(o,s))+' and comes along when you start the next one.</div>';
  return h;
}
window.coPickDid=()=>{E.pickDid=true;draw();};
function planName(f){const s=P_(),H=heirs(null,s).s;return H?H.name:s?nextName(s.name,S().cpYear(s.start||s.end)||f.date):f.name;}
function goLabel(){const f=E.f,a=title(O(),P_());if(E.only)return f.k==="none"?"Done":(f.x?"Save the budget for ":"Start ")+esc(f.name||"it");return "Close "+esc(a)+(f.k==="none"?"":(f.x?" and save the budget":" and start "+esc(f.name||"the next one")));}

// ── the last button ──
window.coDone=()=>{
  const f=E.f,o=O(),s=P_(),g=G(),sn=S(),w=wrap(o,s),t=today(),gu={},su={},U={g:{},s:{},hsv:undefined};let nid="",nsid="",made=[];
  if(E.only&&f.k==="none"){window.coClose();return;}
  if(f.k!=="none"){
    if(f.k==="new"&&!String(f.name||"").trim()){E.msg="Type what it is first.";draw();return;}
    if(!isIso(f.date)&&(f.k==="new"||(f.k==="same"&&o))){E.msg="Pick the date first.";draw();return;}
    if(f.rows.map(r=>r.val).concat(f.act,f.extra).some(v=>String(v||"").trim()&&num(v)==null)){E.msg="Each amount should be a number, like 250.";draw();return;}
  }
  if(f.k==="new"&&!/\b20\d\d\b/.test(f.name))f.name=String(f.name).trim().slice(0,55)+" "+f.date.slice(0,4);   // so next year's has its own name
  const T=f.k==="none"?0:total(f),pres=T-(num(f.act)||0);
  // the plan in Seasons & Events
  if(s&&f.k==="same"){const H=heirs(null,s).s,ok={},old=H?S().ideasOf(H.id):[],have={};
    acts(s).forEach(it=>{const m=mark(it);if((m==="did"?!it.once:m!=="gone")&&!old.some(x=>x.was===it.id)){ok[it.id]=1;if(m!=="did"&&supOk(it)==="have")have[it.id]=it.supOk==="have"?"all":sn.lines(s.id,"sup").filter(L=>L.iid===it.id&&sn.supState(L)==="have").map(L=>String(L.r.name||"").trim().slice(0,80));}});
    const at=o?o.date:s.start||s.end,mv=d=>!isIso(d)?"":isIso(at)&&isIso(f.date)?shift(d,at,f.date):sn.cpYear(d),yr=isIso(at)&&f.date===sn.cpYear(at),st=yr?sn.cpYear(s.start):mv(s.start),en=yr?sn.cpYear(s.end):mv(s.end);   // the same days a year on, or as far from the holiday as this year when its day moves
    const P=sn.cpPlan(s.id,{name:nextName(s.name,st||en||f.date),start:st,end:en,ideas:true,sup:!H,todo:!H,pick:it=>!!ok[it.id],next:x=>!old.some(y=>y.was===x.id),mark:(it,x)=>{x.was=it.id;if(isIso(it.did))x.note=((x.note?x.note+"\n":"")+"Last done "+day(it.did)+", "+it.did.slice(0,4)+".").slice(0,400);const k=have[it.id];
      if(k){if(x.sup)Object.keys(x.sup).forEach(i=>{if(k==="all"||k.indexOf(x.sup[i].name)>=0)x.sup[i].have=true;});else x.sup={[uid("u")]:{name:"Supplies for it",have:true}};}}});
    if(P.msg){E.msg=P.msg;draw();return;}
    nsid=H?H.id:P.nid;Object.keys(P.up).forEach(p=>{if(!H){su[p]=P.up[p];return;}if(/^seasons\/ideas\//.test(p))su[p.replace("seasons/ideas/"+P.nid+"/","seasons/ideas/"+H.id+"/")]=P.up[p];});
    left(w,"have").forEach(x=>{const nm=x.t;if(H&&sn.lines(H.id,"sup").some(L=>L.r.name===nm))return;   // on hand: the copied line is marked, or a new one
      const p=Object.keys(su).find(k=>k.indexOf("seasons/extra/"+nsid+"/sup/")===0&&su[k].name===nm);if(p)su[p].have=true;else su["seasons/extra/"+nsid+"/sup/"+uid("u")]={name:nm,have:true};});
    made.push(n(Object.keys(su).filter(p=>/^seasons\/ideas\//.test(p)).length,"activity","activities"));
    if(!o&&num(f.act))su["seasons/extra/"+nsid+"/bud"]=num(f.act);
  }
  // food and supplies to use up → her own list, today
  if(sn&&!E.only)left(w,"soon").map(x=>x.t).concat(acts(s).filter(it=>mark(it)==="keep"&&supOk(it)==="soon"&&!sn.hideOf(it)).map(it=>"supplies for "+it.t)).forEach((x,i)=>{
    su["momday/"+t+"/todos/sn"+uid("co")+i]={text:("Use up: "+x).slice(0,120),done:false,ts:Date.now()+i,src:"season"};});
  // the holiday in Gifts
  if(g&&f.k!=="none"&&(o||f.k!=="same")){const x=f.x?g.occ(f.x):null,B=f.base.o;
    if(x){nid=x.id;gu["occasions/"+nid+"/budget"]=pres||null;gu["occasions/"+nid+"/act"]=num(f.act)||null;if(o&&f.k==="same"&&!x.from)gu["occasions/"+nid+"/from"]=o.id;if(nsid&&!x.season)gu["occasions/"+nid+"/season"]=nsid;}
    else{nid=g.newId(f.name);const r={name:String(f.name).trim().slice(0,60),kind:f.kind||"other",date:f.date,secs:g.secs(B)||g.secs({secs:KIND[f.kind]||KIND.other}),ts:Date.now()};
      if(B&&B.for)r.for=B.for;if(B)r.from=B.id;if(pres)r.budget=pres;if(num(f.act))r.act=num(f.act);if(nsid)r.season=nsid;gu["occasions/"+nid]=r;made.unshift("a budget of "+usd(T));}
    f.rows.forEach(r=>{const v=num(r.val),k="plan/"+nid+"/g_"+r.id,b=B?g.plan(B.id,"g_"+r.id):{};
      if(x)gu[k+"/budget"]=v||null;else{const p={};if(v)p.budget=v;if(b.secEach)p.secEach=J(b.secEach);if(Object.keys(p).length)gu[k]=p;}
      if(x||!B)return;const L=g.people().filter(p=>(p.group||"other")===r.id),own=L.map(p=>g.num(g.plan(B.id,p.id).budget)),sum=own.reduce((a,z)=>a+(z||0),0),all=v&&sum>0&&own.every(z=>z!=null);
      L.forEach((p,i)=>{const pl=g.plan(B.id,p.id),q={};if(own[i]!=null)q.budget=all?Math.floor(own[i]*v/sum):own[i];if(pl.sec)q.sec=J(pl.sec);if(Object.keys(q).length)gu["plan/"+nid+"/"+p.id]=q;});});
  }
  if(!E.only){if(o){gu["occasions/"+o.id+"/closed"]=true;gu["occasions/"+o.id+"/wrap/at"]=Date.now();if(s&&o.season!==s.id)gu["occasions/"+o.id+"/season"]=s.id;}
    if(s){su["seasons/list/"+s.id+"/closed"]=true;if(!o)su["seasons/extra/"+s.id+"/wrap/at"]=Date.now();}}
  Object.keys(gu).forEach(p=>{const v=g.get(p);U.g[p]=v==null?null:J(v);});Object.keys(su).forEach(p=>{const v=sn.get(p);U.s[p]=v==null?null:J(v);});
  if(Object.keys(su).length&&!sn.apply(su)){E.msg="That didn’t save. Nothing was closed.";draw();return;}
  if(Object.keys(gu).length){g.put(gu);g.log((E.only?"🏁 Budgeted ":"🏁 Closed "+title(o,s)+(f.k==="none"?"":", budgeted "))+(f.k==="none"?"":f.name));}
  let monthly=0;
  if(T&&g&&hsv()&&isIso(f.by)){const L=window.hsvLive(),Q=window.hsvSum(T,f.by);
    if(L){if(f.raise){U.hsv=window.hsvRaise(T);monthly=1;}}
    else if(f.ask&&Q&&Q.n>0){U.hsv=window.hsvGoal({goal:T,by:f.by,name:bare(f.name)||"the holiday",emoji:{christmas:"🎄",easter:"🐣",birthday:"🎂"}[f.kind]||"🎁",occ:nid||"s:"+nsid});monthly=Q.auto;}}
  E.undo=U;E.end={name:title(o,s),next:f.k==="none"?"":f.name,total:T,made,monthly,nid,nsid,old:!!f.x};E.step=9;E.msg="";draw(true);
};
const KIND={christmas:{special:{emoji:"⭐",name:"Special",order:0},parents:{emoji:"🎁",name:"From Mom & Dad",order:1},stocking:{emoji:"🧦",name:"Stocking",order:2},eve:{emoji:"🌙",name:"Christmas Eve box",order:3}},easter:{basket:{emoji:"🧺",name:"Basket",order:0},main:{emoji:"🎁",name:"Gift",order:1}},other:{gifts:{emoji:"🎁",name:"Gifts",order:0}}};
function shift(d,a,b){return add(d,Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5));}   // as many days from the holiday as this year
function end(){
  const x=E.end;let h='<div style="text-align:center;padding:14px 0"><div style="font-size:44px">🎉</div><h2 style="margin:4px 0 8px">'+(E.only?esc(x.next)+" has a budget":esc(x.name)+" is closed")+'</h2>';
  if(x.next)h+='<div class="co-s">'+(x.old?esc(x.next)+' has a budget of '+usd(x.total)+'.':esc(x.next)+' is started'+(x.made.length?" with "+x.made.filter(m=>!/^0 /.test(m)).join(" and "):"")+'.')+(x.monthly>1?' I’ll ask about '+usd(x.monthly)+' a month.':x.monthly?' Your savings goal is changed too.':"")+'</div>';
  else h+='<div class="co-s">Everything is still there, under Past.</div>';
  return h+'<div class="co-row" style="justify-content:center">'+(x.nid||x.nsid?'<button class="co-b go" onclick="coGo('+(x.nid?"'g','"+esc(x.nid):"'s','"+esc(x.nsid))+'\')">Open '+esc(x.next)+'</button>':"")+'<button class="co-b" onclick="coUndo()">↩ Undo</button><button class="co-b" onclick="coClose()">Done</button></div></div>';
}
window.coUndo=()=>{const U=E&&E.undo;if(!U)return;if(Object.keys(U.g).length){G().put(U.g);G().log("↩ Took back closing "+E.end.name);}if(Object.keys(U.s).length)S().apply(U.s);if(U.hsv!==undefined)window.hsvBack(U.hsv);E.undo=null;E.step=3;toast("↩ Taken back. Nothing is closed.");draw(true);};
window.coReopen=(oid,sid)=>{const o=oid&&G()?G().occ(oid):null,s=sid&&S()?S().season(sid):null;if(o&&o.closed)G().put({["occasions/"+oid+"/closed"]:null});if(s&&s.closed)S().apply({["seasons/list/"+sid+"/closed"]:null});toast("Open again. Nothing else changed.");again();};

// ── 🕰 past years ──
function pastOf(o,s){   // this one and the ones before it, newest first
  if(o&&G())return sameKind("",o).filter(x=>x.closed||x.id===o.id&&over(o,s)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,PAST).map(x=>({o:x,s:x.id===o.id?s:pair({oid:x.id}).s}));
  if(s&&S())return plans().filter(x=>key(x.name)===key(s.name)&&(x.closed||x.id===s.id&&over(o,s))).sort((a,b)=>String(b.end||b.start||"").localeCompare(String(a.end||a.start||""))).slice(0,PAST).map(x=>({o:null,s:x}));
  return [];
}
window.coPast=(oid,sid)=>{E={oid,sid,step:8,g:{}};tryDraw();};
function past(){
  const L=pastOf(O(),P_()).slice(0,2),R=L.map(x=>spent(x.o,x.s)),ids=[];R.forEach(r=>r.groups.forEach(g=>{if(!ids.some(i=>i.id===g.id))ids.push(g);}));
  const tr=(a,f,c)=>'<tr'+(c?' class="'+c+'"':"")+'><th>'+a+'</th>'+R.map((r,i)=>'<td>'+f(r,L[i])+'</td>').join("")+'</tr>',v=x=>x?usd(x):"–";
  return '<h2>🕰 Past years</h2><table class="co-pt"><tr><th></th>'+L.map(x=>'<th>'+esc(title(x.o,x.s))+'</th>').join("")+'</tr>'+ids.map(g=>tr(esc(g.emoji+" "+g.name),r=>v((r.groups.find(x=>x.id===g.id)||{}).spent))).join("")+
    tr("🎉 Activities",r=>v(r.act+r.outs))+(R.some(r=>r.extra+r.nobody>0)?tr("🧾 Extras",r=>v(r.extra+Math.max(0,r.nobody))):"")+tr("Everything",r=>usd(r.all),"sum")+(R.some(r=>r.plan!=null)?tr("Budget",r=>v(r.plan)):"")+tr("Presents",r=>r.count||"–")+tr("Activities done",(r,x)=>actCount(x.s).did||"–")+'</table>'+
    L.map(x=>{const w=wrap(x.o,x.s);return w.again||w.change?'<h3>'+esc(title(x.o,x.s))+'</h3>'+noteLines(w):"";}).join("");
}

// ── drawing ──
function draw(top){
  if(!E)return;const o=O(),s=P_(),k=E.step;let b="",foot="";
  if(E.ask){const x=E.ask;b='<h2>Is this the same holiday?</h2><div class="co-s">You have '+(x.length===1?"one":"these")+' in 🎁 Gifts and in 🎉 Seasons &amp; Events. If they go together, they close together. I only ask once.</div>'+x.map((p,i)=>'<button class="co-b go wide" onclick="coSame('+i+',1)">Yes, '+esc(p.o.name)+' and '+esc(p.s.name)+'</button>').join("")+'<button class="co-b wide" onclick="coSame(0,0)">No, just '+esc(E.oid?x[0].o.name:x[0].s.name)+'</button>';paint(b,"",top);return;}
  if(!o&&!s){paint('<div class="co-s">That one is gone.</div>',"",top);return;}
  if(k===1){b=step1();foot='<button class="co-b go wide" onclick="coStep(2)">Next: what it cost</button>';}
  else if(k===2){b=step2();foot=E.look?'<button class="co-b go wide" onclick="coClose()">Done</button>':'<button class="co-b" onclick="coStep(1)">Back</button><button class="co-b go wide" onclick="coStep(3)">Next: the next one</button>';}
  else if(k===3){b=step3();foot=(E.only?"":'<button class="co-b" onclick="coStep(2)">Back</button>')+'<button class="co-b go wide" onclick="coDone()">'+goLabel()+'</button>';}
  else if(k===8)b=past();else b=end();
  paint((k<4&&!E.only&&!E.look?'<div class="co-dots" aria-label="Step '+k+' of 3">'+[1,2,3].map(i=>'<i class="'+(i<=k?"on":"")+'"></i>').join("")+'<span>'+esc(title(o,s))+'</span></div>':"")+b,(E.msg?'<div class="co-msg" role="alert">'+esc(E.msg)+'</div>':"")+(foot?'<div class="co-row">'+foot+'</div>':""),top);
}
function paint(b,foot,top){
  css();let w=document.getElementById("co-wrap"),y=0,fid="";if(!w){w=document.createElement("div");w.id="co-wrap";document.body.appendChild(w);}
  try{const m=w.querySelector(".co-bd");y=m&&!top?m.scrollTop:0;fid=document.activeElement&&w.contains(document.activeElement)?document.activeElement.id:"";}catch(e){}
  const typed=document.getElementById("co-left"),keep=typed&&typed.value;
  w.innerHTML='<div class="co-sh" role="dialog" aria-modal="true"><button class="co-x" aria-label="Close" onclick="coClose()">✕</button><div class="co-bd">'+b+'</div>'+(foot?'<div class="co-ft">'+foot+'</div>':"")+'</div>';
  try{const m=w.querySelector(".co-bd");if(m)m.scrollTop=y;const e=fid&&document.getElementById(fid);if(e&&e.focus&&!top)e.focus();const l=document.getElementById("co-left");if(l&&keep&&E&&E.msg)l.value=keep;}catch(e){}
}
function css(){
  if(document.getElementById("co-style"))return;const s=document.createElement("style");s.id="co-style";s.textContent=CSS;document.head.appendChild(s);
}
const CSS=`
.co-card{background:#f0fdf4;border:2px solid #86efac;border-radius:12px;padding:10px 14px 12px;margin:0 0 10px;font-family:'DM Sans',sans-serif;color:#0f172a}
.co-card.in{margin:10px 0 0}
.co-t{font-weight:800;font-size:14.5px}
.co-s{font-size:13px;line-height:1.45;color:#475569;margin:4px 0 6px}
.co-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}
.co-b{border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:10px;padding:9px 12px;min-height:40px;font:800 13px 'DM Sans',sans-serif;cursor:pointer}
.co-b.go{background:#166534;border-color:#166534;color:#fff}.co-b.sm{margin-left:auto;border:none;background:none;color:#475569;padding:9px 4px}
.co-b.wide{flex:1 1 180px}
#co-wrap{position:fixed;inset:0;z-index:400;background:rgba(15,23,42,.5);display:flex;align-items:flex-end;justify-content:center;font-family:'DM Sans',sans-serif;color:#0f172a}
.co-sh{position:relative;background:#fff;width:100%;max-width:640px;height:94vh;height:94dvh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;overflow:hidden}
.co-x{position:absolute;right:10px;top:10px;z-index:2;border:none;background:#f1f5f9;border-radius:99px;width:40px;height:40px;font-size:16px;cursor:pointer}
.co-bd{flex:1;overflow:auto;padding:18px 16px 24px}
.co-ft{border-top:1px solid #e2e8f0;padding:4px 16px calc(12px + env(safe-area-inset-bottom));background:#fff}
.co-bd h2{font:700 22px 'Fraunces',serif;margin:4px 40px 8px 0}.co-bd h3{font-size:14.5px;font-weight:800;margin:20px 0 6px}.co-bd h3 small{font-weight:600;color:#64748b;margin-left:6px}
.co-dots{display:flex;align-items:center;gap:5px;margin:4px 48px 8px 0;font-size:12px;font-weight:700;color:#64748b}.co-dots i{width:22px;height:5px;border-radius:9px;background:#e2e8f0}.co-dots i.on{background:#166534}.co-dots span{margin-left:6px}
.co-i{border:1.5px solid #e2e8f0;border-radius:12px;padding:9px 10px;margin:6px 0}.co-i.line{display:flex;align-items:center;gap:8px}.co-i.line .co-n{flex:1}
.co-n{font-size:14px;font-weight:700;line-height:1.35}.co-n small,.co-m small,.co-l small{display:block;font-size:12px;font-weight:500;color:#64748b}
.co-did .co-l{align-items:center;padding:5px 0}.co-did .no{color:#64748b;text-decoration:line-through}.co-did .co-p{flex:none}
.co-hd{display:flex;align-items:center;gap:8px}.co-hd .co-n{flex:1;min-width:0}.co-n s{color:#64748b}
.co-d{flex:none;width:40px;height:40px;margin:-5px -6px -5px 0;border:none;background:none;font-size:16px;opacity:.65;cursor:pointer}
.co-ask{background:#fffbeb;border-radius:10px;padding:9px 10px;margin-top:8px;font-size:13.5px}
.co-ps{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;align-items:center}.co-ps.sub{padding-top:7px;border-top:1px dashed #e2e8f0}.co-ps.sub .co-p{padding:8px 10px}.co-ps span{font-size:12px;color:#475569}
.co-p{border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:99px;padding:8px 12px;min-height:38px;font:700 12.5px 'DM Sans',sans-serif;cursor:pointer}.co-p.on{background:#166534;border-color:#166534;color:#fff}
.co-nx{display:flex;gap:6px}.co-nx input{flex:1;min-width:0}.co-nx .co-b{flex:none}
.co-add{margin-top:8px}.co-add input,.co-ta input,.co-ta textarea{width:100%;box-sizing:border-box;padding:10px;border:1.5px solid #cbd5e1;border-radius:10px;font:500 16px 'DM Sans',sans-serif;background:#fff;color:#0f172a}
.co-ta{display:block;margin:8px 0}.co-ta span{display:block;font-size:12.5px;font-weight:700;color:#475569;margin-bottom:4px}
.co-ok{background:#f0fdf4;border-radius:10px;padding:10px;font-weight:700;font-size:14px}
.co-l{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid #f1f5f9;font-size:14px;align-items:baseline}.co-l>span{flex:1;min-width:0}.co-l.sum{border-top:2px solid #0f172a;font-weight:800;font-size:16px}.co-l .over{color:#b91c1c}
.co-m{display:flex;align-items:center;gap:6px;padding:7px 0;border-top:1px solid #f1f5f9;font-size:14px;font-weight:700}.co-m>span{flex:1;min-width:0}.co-m i{font-style:normal;color:#64748b}
.co-m input{width:92px;box-sizing:border-box;padding:9px 10px;border:1.5px solid #cbd5e1;border-radius:10px;font:700 16px 'DM Sans',sans-serif;text-align:right;background:#fff;color:#0f172a}
.co-big{display:block;font:700 24px 'Fraunces',serif;color:#166534;margin-top:6px}
.co-ck{display:flex;gap:9px;align-items:center;font-size:14px;font-weight:600;padding:8px 0;min-height:28px;cursor:pointer}.co-ck input{width:20px;height:20px;flex:none}
.co-msg{color:#b91c1c;font-size:13.5px;font-weight:700;padding-top:8px}
.co-pt{width:100%;border-collapse:collapse;font-size:13.5px}.co-pt th{text-align:left;font-weight:600;padding:8px 4px;border-bottom:1px solid #f1f5f9}.co-pt td{text-align:right;padding:8px 4px;border-bottom:1px solid #f1f5f9}.co-pt tr:first-child th+th{text-align:right;font-weight:800}.co-pt .sum th,.co-pt .sum td{font-weight:800;border-top:2px solid #0f172a}
`;
window._coTest={pair,spent,draft:(k,x)=>draft(k,x),E:()=>E,easter,thu4,saveBy,nextYear,ceil,total:()=>total(E.f),pastOf};
})();

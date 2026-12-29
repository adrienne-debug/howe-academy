/* eslint-disable */
// setup.js — 🧭 ONE SET-UP for school and home (lazy). index.html's ONESETUP block loads it (haLazyLoad("setup")) when Mom opens it.
// Adrienne 2026-12-27: "I feel like this is setting up notebooks and units, but I don't feel like it's setting up curriculum … they should be
// able to add all of their classes that they have for each kid and do the settings of those … if there's any family classes … a person could
// walk in and do all of that, or they could just do their curriculum, or they could just do their notebooks … waves of what the mom is ready
// for"; "almost making a plan by the questionnaire of what a mom wants … 3 good weeks … or … I'm ready for the next thing".
//  • THE PLAN: three parts of school (curriculum · drills · notebooks), then chores and meals. Three questions put them in order. A part
//    that is already going in the app says so: nothing is asked twice.
//  • CURRICULUM: each child's classes (tap a subject, type the book's name and lessons if there are any), family classes, the school week.
//    WRITES only through the doors that were already there: ceAddSave (one subject), famWrite (Family time), pwGo (the school weeks),
//    cbApply (a book's lessons on the days), nbSetGradeOverride. Its own writes: settings/setup/plan/* (the plan), the row a child's own
//    book answers (notebookSettings/<kid>/setup/subjects/<row> = "own"), and config/rules/schoolDay/defaultStart · defaultEnd.
//  • NOTHING IS WRITTEN before Save. What she typed is kept on this device (ha_wv_draft) so a closed page loses nothing.
//  • The words for what each part is for are WV_SAY, one place, so they read the same everywhere.
const WV_PARTS={
  curriculum:{ic:"\u{1F4D6}",name:"Curriculum",does:"Curriculum teaches it",say:"The books and classes you already love.",how:"You teach",sub:"Your books, classes and family classes, on the schedule."},
  drills:{ic:"\u{1F0CF}",name:"Drills",does:"Drills help it stick",say:"Quick cards on the facts and words they are learning.",how:"About 15 minutes a day or more, on a tablet",sub:"Quick cards that help lessons stick."},
  notebooks:{ic:"\u{1F4D3}",name:"Notebooks",does:"Notebooks practice it",say:"Short practice they can learn to do more of on their own.",how:"You teach it first, then look over the page together",sub:"Short practice they can learn to do more of on their own."},
  chores:{ic:"\u{1F9FA}",name:"Chores",sub:"Lists that fit each child\u2019s age and time."},
  meals:{ic:"\u{1F372}",name:"Meals",sub:"A week of dinners and the shopping list."}};
const WV_ORDER=["curriculum","notebooks","drills","chores","meals"];
function wvMine(a){ return a.filter(wvcPart); }   // 🧩 only the parts this family has (index.html FAMPARTS): what is off is never asked about or offered. Everyone else has them all
const WV_SAY={any:"Start with any one.",together:"Each one backs up the others, so all three give your curriculum the most help. You can add one any time.",
  // how the two work, in Adrienne's words (approved 2026-12-27). True since the look back box and the No drills choice went live (2026-12-28)
  why:[["Together","drills find what your child missed, and the notebook brings it back on paper until it sticks.",["drills","notebooks"]],
    ["Just notebooks","a few review questions come back every so often, so old skills stay fresh.",["notebooks"]],
    ["Just drills","missed cards come back sooner, and known ones come back later and later.",["drills"]]],
  notebook:"A practice tool. Many pages ask your child to remember, figure something out or write.",
  teach:"You teach it first. Then look over the page together, so mistakes get fixed early.",
  alone:"Start with just the notebooks if that fits your life. Add lessons, a math program and real books, because notebooks aren\u2019t meant to be all of school."};   // the notebook words are from the check of the pages (Dec 27, 2026): each one is true of the notebooks today. "Grows independence" is Adrienne\u2019s idea and no study was found for it, so it is not claimed here
const WV_WANTS=[["lessons","\u{1F5D3}","Keeping our lessons planned and on track","curriculum"],["forget","\u{1F501}","They forget what we already learned","drills"],
  ["own","\u{1F331}","I need them working on their own more","notebooks"],["house","\u{1F9FA}","The house and the chores","chores"],["food","\u{1F372}","Dinners and groceries","meals"]];
const WV_HAVE=[["books","Our own books and classes"],["some","Some, with gaps"],["none","Nothing yet"],["school","They go to school"]];
const WV_PACE=[[1,"One part","recommended"],[2,"Two parts",""],[5,"All of it",""]];
// key, picture, name, the set-up row it answers, minutes, device
const WV_SUBJ=[["reading","\u{1F4D6}","Reading","reading",30,"book"],["spelling","\u{1F524}","Spelling","",20,"paper"],["grammar","\u{1F4AC}","Grammar","language",20,"paper"],["writing","\u270D\uFE0F","Writing","writing",20,"paper"],
  ["math","\u{1F522}","Math","math",40,"paper"],["science","\u{1F52C}","Science","science",30,"paper"],["history","\u{1F30D}","History","world",30,"book"],["art","\u{1F3A8}","Art","arts",30,"paper"],["music","\u{1F3B9}","Music","arts",20,"paper"],
  ["bible","\u{1F4DC}","Bible","",15,"book"],["typing","\u{1F4BB}","Typing","",15,"computer"],["pe","\u{1F3C3}","PE","",30,"paper"],["other","\uFF0B","Other","",30,"paper"]];
const WV_FAM=["Morning time","Read-aloud","History","Science","Bible","Art","Music","Other"];
const WV_DAYS=["Mon","Tue","Wed","Thu","Fri","Sat"], WV_MINS=[5,10,15,20,30,45,60];
let _wv=null;
// ── what the app already knows ──
function wvKids(){ return svyKids(); }
function wvPlan(){ const p=svyFam&&svyFam.plan; return (p&&typeof p==="object")?p:{}; }
function wvGradeKey(k){ const d=_wv&&_wv.kids[k]; if(d&&d.grade) return d.grade; try{ const l=nbLevelGrade(k); return (l&&l.from!=="before")?l.key:""; }catch(e){ return ""; } }
function wvYoung(k){ const g=wvGradeKey(k); return g==="PreK"||g==="K"||g==="1"||g==="2"; }
function wvBooks(k){ return svbFind(k).filter(svbLive); }
function wvHas(part){   // is this part going already, however it was set up?
  try{
    if(part==="curriculum") return wvKids().some(function(k){ return wvBooks(k).length>0; });
    if(part==="notebooks") return wvKids().some(function(k){ return nbowHas(k); });
    if(part==="drills") return wvKids().some(wvDrills);
    if(part==="chores") return hhLiveRows().length>0;
    if(part==="meals") return Object.keys(kitMeals||{}).length>=3||Object.keys(kitPlan||{}).some(function(d){ return d>=_todayStr(); });
  }catch(e){} return false;
}
function wvLive(k){ return svyOnNow(k).filter(function(u){ return u.id!=="all_about_spelling"; }); }   // the card sets a child is on. All About Spelling follows her own book, so it has its own line and never answers for Reading
function wvPaper(k){ try{ return nbPaperMode(k)==="paper"; }catch(e){ return false; } }   // "No drills": the notebook runs the child's cards by itself (index.html NBPAPER)
function wvDrills(k){ return wvDrOnWeek(k)||(wvLive(k).length>0&&!wvPaper(k)); }
function wvOn(part){ const p=(wvPlan().part||{})[part]; return !!(p&&p.st==="on")||wvHas(part); }
function wvSkipped(part){ const p=(wvPlan().part||{})[part]; return !!(p&&p.st==="skip")&&!wvHas(part); }
function wvAnswers(){ return (_wv&&_wv.ans)||wvPlan(); }
// the order: what she asked for first, then the rest. A family with no books yet starts with what the app can give today.
function wvRank(a){
  const want=a.want||{}, asked=WV_WANTS.filter(function(w){ return want[w[0]]; }).map(function(w){ return w[3]; });
  const base=wvMine((a.have==="none"||a.have==="school")?["notebooks","drills","curriculum","chores","meals"]:WV_ORDER);
  return base.filter(function(p){ return asked.indexOf(p)>=0; }).concat(base.filter(function(p){ return asked.indexOf(p)<0; }));
}
function wvOrder(){ const a=wvAnswers(), o=a.order&&typeof a.order==="object"&&!(_wv&&_wv.ans)?Object.values(a.order).filter(function(p){ return WV_PARTS[p]&&wvcPart(p); }):null; const r=(o&&o.length)?o:wvRank(a); return r.concat(wvMine(WV_ORDER).filter(function(p){ return r.indexOf(p)<0; })); }
function wvGroups(){
  const o=wvOrder(), on=o.filter(wvOn), skip=o.filter(function(p){ return !wvOn(p)&&wvSkipped(p); }), open=o.filter(function(p){ return on.indexOf(p)<0&&skip.indexOf(p)<0; });
  const n=Math.max(on.length?0:1,(parseInt(wvAnswers().pace,10)||1)-on.length);
  return {on:on,now:open.slice(0,n),next:open.slice(n,n+1),later:open.slice(n+1),skip:skip};
}
// ── the draft ──
function wvNew(){
  const pl=wvPlan(), kids={}; wvKids().forEach(function(k){ kids[k]={grade:"",rows:[]}; });
  let days=["Mon","Tue","Wed","Thu","Fri"]; try{ const r=(currData&&currData.plainWeeks&&currData.plainWeeks.days)||null; if(r&&r.length) days=PW_DAYS.filter(function(d){ return r.indexOf(d)>=0; }).map(function(d){ return PW_DAY_NAME[d]; }); }catch(e){}
  const sd=((typeof rulesData!=="undefined"&&rulesData)||{}).schoolDay||{};
  const S={scr:"",ans:{want:Object.assign({},pl.want||{}),have:pl.have||"",pace:pl.pace||1},kid:wvKids()[0]||"",kids:kids,fam:[],famAt:"lunch",famTime:"1:00 PM",days:days,start:"",s:sd.defaultStart||"10:00 AM",e:sd.defaultEnd||"4:15 PM",open:"",n:1,saved:null};
  try{ const d=JSON.parse(HA_LS.getItem("ha_wv_draft")||"null"); if(d&&d.v===1&&Date.now()-d.ts<14*86400000){ wvKids().forEach(function(k){ if((d.kids||{})[k]) S.kids[k]=d.kids[k]; }); S.fam=(d.fam||[]).filter(function(f){ return (f.kids||[]).every(function(k){ return S.kids[k]; }); }); ["days","start","s","e","famAt","famTime","n","progs","pask","pg","wk"].forEach(function(f){ if(d[f]) S[f]=d[f]; }); if(d.ans) S.ans=d.ans; } }catch(e){}
  return S;
}
function wvKeep(){ try{ if(!_wv||_wv.saved) return; HA_LS.setItem("ha_wv_draft",JSON.stringify({v:1,ts:Date.now(),kids:_wv.kids,fam:_wv.fam,days:_wv.days,start:_wv.start,s:_wv.s,e:_wv.e,famAt:_wv.famAt,famTime:_wv.famTime,n:_wv.n,progs:_wv.progs,pask:_wv.pask,pg:_wv.pg,wk:_wv.wk,ans:_wv.ans})); }catch(e){} }
function wvForget(){ try{ HA_LS.removeItem("ha_wv_draft"); }catch(e){} }
// ── the sheet ──
function wvShow(part){
  if(!(momHere()||(wvMay()&&(part==="change"||part==="back")))||typeof document==="undefined") return false;   // CHGDAD: his link opens this one part
  if(!_wv||_wv.saved) _wv=wvNew();
  let el=document.getElementById("wv-sheet");
  if(!el){ el=document.createElement("div"); el.id="wv-sheet"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","Set up");
    el.style.cssText="position:fixed;inset:0;z-index:8990;background:rgba(23,37,42,.55);display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box";
    if(typeof homeSiteOn==="function"&&homeSiteOn()){ el.className="ha-eve"; el.style.background="#111827"; el.style.padding="0"; }
    document.body.appendChild(el); }
  if(part==="change"||part==="back"){ wvcOpen(part==="back"?"back":""); return true; }
  if(_wv.part==="change"){ _wv.part=""; _wv.scr=""; _wv.nb=null; }
  if(part&&WV_PARTS[part]&&wvcPart(part)){ wvPart(part); return true; }
  wvGo(_wv.scr||(wvPlan().at||wvMine(WV_ORDER).some(wvHas)?"plan":"hello")); return true;
}
function wvClose(){ try{ const el=document.getElementById("wv-sheet"); if(el&&el.parentNode) el.parentNode.removeChild(el); }catch(e){} if(_wv&&_wv.saved) _wv=null; else wvKeep(); try{ renderAll(); }catch(e){} }
function wvGo(s){ if(!_wv) return; _wv.scr=s; _wv.msg=""; wvDraw(); try{ document.getElementById("wv-body").scrollTop=0; }catch(e){} }
function wvDraw(){ const el=(typeof document!=="undefined")&&document.getElementById("wv-sheet"); if(!el||!_wv) return; keepScroll("#wv-body",function(){ let h=wvHtml(); if(el.className==="ha-eve"&&typeof homeEve==="function") h=homeEve(h); el.innerHTML=h; }); wvKeep(); }
// ── small pieces (svy* colors only, so the Evening look swaps them) ──
const WV_F="font-family:\'DM Sans\',sans-serif;";
function wvBtn(click,lbl,main,off){ return '<button onclick="'+click+'"'+(off?' disabled':'')+' style="min-height:46px;padding:10px 18px;border-radius:12px;border:'+(main?'none':'1.5px solid #d1d5db')+';background:'+(main?'#2B7A78':'#fff')+';color:'+(main?'#fff':'#374151')+';'+WV_F+'font-size:14px;font-weight:800;cursor:pointer">'+lbl+'</button>'; }
function wvLink(click,lbl,col){ return '<button onclick="'+click+'" style="background:none;border:none;color:'+(col||'#2B7A78')+';'+WV_F+'font-size:12.5px;font-weight:800;text-decoration:underline;cursor:pointer;padding:6px 0;min-height:44px;text-align:left">'+lbl+'</button>'; }
function wvChip(on,click,lbl){ return '<button aria-pressed="'+(on?'true':'false')+'" onclick="'+click+'" style="min-height:44px;padding:7px 13px;border-radius:22px;border:1.5px solid '+(on?'#2B7A78':'#d1d5db')+';background:'+(on?'#2B7A78':'#fff')+';color:'+(on?'#fff':'#374151')+';'+WV_F+'font-size:13px;font-weight:800;cursor:pointer">'+lbl+'</button>'; }
function wvChips(a){ return '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+a.join("")+'</div>'; }
function wvBox(inner,on){ return '<div style="margin-top:10px;border:1.5px solid '+(on?'#2B7A78':'#e5e7eb')+';border-radius:12px;padding:10px 12px;background:'+(on?'#DEF2F1':'#fff')+'">'+inner+'</div>'; }
function wvP(t){ return '<div style="font-size:12.5px;color:#6b7280;line-height:1.45;margin-top:3px">'+t+'</div>'; }
function wvT(t){ return '<div style="font-size:14px;font-weight:800;color:#1f2937">'+t+'</div>'; }
function wvNote(t){ return '<div style="margin-top:12px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:10px 12px;font-size:12.5px;color:#374151;line-height:1.45">'+t+'</div>'; }
function wvIcon(ic){ return '<div aria-hidden="true" style="flex:0 0 36px;height:36px;border-radius:50%;background:#DEF2F1;display:flex;align-items:center;justify-content:center;font-size:18px">'+ic+'</div>'; }
function wvIn(id,val,set,ph,num){ return '<input id="'+id+'"'+(num?' type="text" inputmode="numeric" pattern="[0-9]*"':' type="text"')+' value="'+esc(val==null?"":val)+'" placeholder="'+esc(ph||"")+'" aria-label="'+esc(ph||"")+'" autocomplete="off" oninput="'+set+'" style="width:100%;box-sizing:border-box;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px;font-weight:600">'; }
function wvList(a){ return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1]; }
function wvDayWords(ds){ const i=ds.map(function(d){ return WV_DAYS.indexOf(d); }), run=i.every(function(x,n){ return !n||x===i[n-1]+1; }); return ds.length>2&&run?ds[0]+" to "+ds[ds.length-1]:ds.join(" "); }
function wvHtml(){
  const s=_wv.scr, C={prog:1,cls:1,c1:1,c2:1,c3:1,c4:1,fam:2,week:3,each:4,busy:5,co1:6,co3:7,co4:8}, cu=(_wv.part||"curriculum")==="curriculum", n=cu?C[s]:0, life=wvAskWeek()?wvLifePages():[], at=life.indexOf(wvLifeAt()), tot=2+life.length, V=WV_VIEW[s]||WV_LIFE_VIEW[s]||WV_VIEW.plan, v=V();
  const step=n?(at>=0?3+at:Math.min(n,tot))+" of "+tot:(v.step||"");
  return '<div style="background:#fff;width:100%;max-width:560px;max-height:100%;border-radius:16px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.25)">'+
    '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #e5e7eb"><div style="font-size:13px;font-weight:800;color:#2B7A78">\u{1F9ED} '+esc(v.top||"Set up")+'</div><span style="font-size:11px;color:#6b7280">'+step+'</span>'+
      '<button onclick="wvClose()" aria-label="Close" style="min-width:44px;min-height:44px;border:none;background:none;font-size:20px;color:#6b7280;cursor:pointer">\u2715</button></div>'+
    '<div id="wv-body" style="flex:1 1 auto;overflow-y:auto;padding:16px 14px;-webkit-overflow-scrolling:touch">'+v.body+'</div>'+
    (_wv.msg?'<div role="alert" style="padding:8px 14px 0;font-size:12.5px;font-weight:700;color:#b45309;line-height:1.4">'+esc(_wv.msg)+'</div>':'')+
    ((v.back||v.go)?'<div style="display:flex;justify-content:space-between;gap:8px;padding:12px 14px;border-top:1px solid #e5e7eb">'+(v.back||'<span></span>')+(v.go||'<span></span>')+'</div>':'')+'</div>';
}
const WV_VIEW={
  // ── what the parts are for ──
  hello:function(){ const L=wvMine(["curriculum","drills","notebooks"]), home=wvMine(["chores","meals"]), one=L.length+home.length<2, both=["drills","notebooks"].every(wvcPart);
    return {body:svyH(L.length>1?(L.length>2?"Three":"Two")+" parts. Use what fits.":one?"Let\u2019s set this up.":"Use what fits.",one?"":WV_SAY.any)+(L.length?L:home).map(function(p){ const x=WV_PARTS[p];
        return wvBox('<div style="display:flex;gap:12px;align-items:center">'+wvIcon(x.ic)+'<div style="flex:1 1 auto;min-width:0">'+wvT(x.does||x.name)+wvP(x.say||x.sub)+(x.how?'<div style="font-size:12px;font-weight:700;color:#2B7A78;margin-top:3px">'+x.how+'</div>':'')+'</div></div>'); }).join("")+
      (both?wvBox(wvT("Better together")+(L.length>2?wvP(WV_SAY.together):"")+wvWhy()):"")+(L.length&&home.length?wvNote(home.length>1?"Chores and meals are here too. You can start with those instead.":WV_PARTS[home[0]].name+" are here too. You can start there instead."):""),
      go:one?wvBtn("wvPlanGo()","Start",true):wvBtn("wvGo('ask')","Make my plan",true)};
  },
  // ── the three questions ──
  ask:function(){ const a=_wv.ans, W=WV_WANTS.filter(function(w){ return wvcPart(w[3]); }), P=WV_PACE.filter(function(p){ return p[0]===1||(p[0]===2?W.length>2:W.length>1); });
    return {body:svyH("What would help most right now?","Pick any. This only sets what comes first.")+'<div style="display:grid;gap:8px;margin-top:12px">'+W.map(function(w){ const on=!!a.want[w[0]];
        return svyPill(on,"wvWant('"+w[0]+"')",'<div style="display:flex;gap:10px;align-items:center;text-align:left"><span style="font-size:20px">'+w[1]+'</span><span style="flex:1 1 auto">'+esc(w[2])+'</span>'+(on?'<span>\u2713</span>':'')+'</div>',';padding:10px 12px'); }).join("")+'</div>'+
      (wvcSchool()?svyLabel("What do you have for school now?")+wvChips(WV_HAVE.map(function(h){ return wvChip(a.have===h[0],"wvHave('"+h[0]+"')",esc(h[1])); })):"")+
      svyLabel("How much feels good to start?")+svyRow3(P.map(function(p){ return svyChoice(+a.pace===p[0],"wvPace("+p[0]+")",p[1],p[2]); })),
      back:wvBtn("wvGo('hello')","Back"),go:wvBtn("wvPlanGo()","See my plan",true)};
  },
  // ── the plan: the hub every part comes back to ──
  plan:function(){
    const g=wvGroups(), a=wvAnswers(), left=g.now.concat(g.next,g.later), first=left[0]||"", M=wvMine(WV_ORDER), home=["chores","meals"].some(wvcPart)&&wvcSchool();
    const row=function(p,st,why){ const x=WV_PARTS[p];
      return '<div class="wv-part" style="margin-top:8px;border:1.5px solid '+(st==="now"?'#2B7A78':'#e5e7eb')+';border-radius:12px;padding:10px 12px;background:'+(st==="now"?'#DEF2F1':'#fff')+'"><div style="display:flex;gap:12px;align-items:center">'+wvIcon(x.ic)+'<div style="flex:1 1 auto;min-width:0">'+wvT(x.name)+wvP(why||x.sub)+'</div>'+
        (st==="on"?wvLink("wvPart('"+p+"')","Change"):st==="skip"?wvLink("wvSkip('"+p+"',false)","Bring back"):wvLink("wvPart('"+p+"')","Start"))+'</div>'+((_wv.skip&&st!=="on"&&st!=="skip")?wvLink("wvSkip('"+p+"',true)","We don\u2019t need this",'#6b7280'):'')+'</div>'; };
    let h=svyH("Your plan",g.on.length?"Tap any part to change it or start it.":M.length>1?"This is the order we suggest. Start with any part you like.":"");
    if(a.have==="none"&&wvcPart("curriculum")&&!wvHas("curriculum")) h+='<div id="wv-add">'+wvNote("<b>What to add beside the app:</b> "+WV_SAY.alone+" For a child who is learning to read, that means a reading or phonics program too. When you pick one, tap Curriculum to put it on the schedule.")+'</div>';
    if(g.on.length) h+=svyLabel("Going")+g.on.map(function(p){ return row(p,"on",wvOnWords(p)); }).join("");
    if(g.now.length) h+=svyLabel("Now")+g.now.map(function(p){ return row(p,"now"); }).join("");
    if(g.next.length) h+=svyLabel("Next")+g.next.map(function(p){ return row(p,"next",wvNextWords(p)); }).join("");
    if(g.later.length) h+=svyLabel("Later")+g.later.map(function(p){ return row(p,"later"); }).join("");
    if(g.skip.length) h+=svyLabel("Not for us")+g.skip.map(function(p){ return row(p,"skip"); }).join("");
    if(left.length&&M.length>1) h+=wvNote("The order is yours. "+(home?wvList(wvMine(["chores","meals"])).replace(" and "," or ").replace(/^./,function(c){ return c.toUpperCase(); })+" can come first, and you":"You")+" can leave any part out.");
    h+='<div style="display:flex;gap:18px;flex-wrap:wrap">'+(left.length&&M.length>1?wvLink("wvSkipShow()",_wv.skip?"Done":"Leave a part out"):"")+(M.length>1?wvLink("wvGo('ask')","Answer the questions again"):"")+(g.on.length?wvLink("wvcOpen()","Something changed?"):"")+'</div>';
    return {body:h,back:wvBtn("wvClose()","Close"),go:first?wvBtn("wvPart('"+first+"')",g.on.length?"\u{1F331} I\u2019m ready for the next thing":"Start "+WV_PARTS[first].name.toLowerCase(),true):""};
  },
  // ── curriculum 1: each child's classes ──
  cls:function(){
    const ks=wvKids(), k=_wv.kid, i=ks.indexOf(k), d=_wv.kids[k]; if(!d) return {top:"Curriculum",body:svyH("Your children","Add your children first: Mom\u2019s Day, School, Settings, Family."),back:wvBtn("wvGo('plan')","Back")};
    const nm=esc(cap(k)), have=wvBooks(k).filter(function(b){ return !b.fam; }), g=wvGradeKey(k);
    let h=svyH("What does "+nm+" do for school?","Tap each one. Add the book\u2019s name if you like.");
    if(ks.length>1) h+='<div id="wv-together">'+wvNote("Leave out anything your children do <b>together</b>. "+(i===ks.length-1?"The next page asks":"A page after this asks")+" for it once, for everyone.")+'</div>';
    if(ks.length>1) h+=wvChips(ks.map(function(c,x){ const gg=wvGradeKey(c); return wvChip(c===k,"wvKid("+x+")",esc(cap(c))+(gg?" \u00B7 "+esc(nbLvShort(gg)):"")); }));
    if(!g||d.grade) h+=svyLabel("Grade")+'<select aria-label="'+nm+'\u2019s grade" onchange="wvGrade(this.value)" style="margin-top:6px;width:100%;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;'+WV_F+'font-size:14px;font-weight:700;background:#fff;color:#1f2937"><option value="">Pick a grade</option>'+NB_LEVEL_CHOICES.map(function(c){ return '<option value="'+c+'"'+(g===c?' selected':'')+'>'+esc(nbLvLabel(c))+'</option>'; }).join("")+'</select>';
    if(have.length) h+=svyLabel("Already in the app")+wvBox(have.map(function(b){ return '<div style="font-size:12.5px;color:#374151;line-height:1.6"><b>'+esc(b.name)+'</b> \u00B7 '+svbWhere(b)+'</div>'; }).join("")+wvP("Nothing to type again. Change one any time on the Curriculum page."));
    h+=wvPgBoxes(k)+(wvPgBoxes(k)?svyLabel("What else?"):"")+wvChips(WV_SUBJ.map(function(s){ const n=d.rows.filter(function(r){ return r.s===s[0]&&!r.prog; }).length; return wvChip(n>0&&s[0]!=="other","wvTap('"+s[0]+"')",s[1]+" "+s[2]); }));
    const mine=d.rows.filter(function(r){ return !r.prog; }), pr=d.rows.filter(function(r){ return r.prog; });
    h+=mine.map(function(r,x){ return wvRowHtml(k,r,x); }).join("");
    if(pr.length) h+=wvLink("wvPgShow()",_wv.pshow?"Hide the program\u2019s classes":"See "+nm+"\u2019s "+wvPl(pr.length,"class")+" from it")+(_wv.pshow||pr.some(function(r){ return wvRowBad(k,r); })?pr.map(function(r,x){ return wvRowHtml(k,r,x); }).join(""):"");
    if(_wv.pask!=null||mine.length||pr.length) h+='<div>'+wvLink("wvPgAdd()",(_wv.progs||[]).length?"Another program for lots of subjects":"One program for lots of subjects?",'#6b7280')+'</div>';
    const from=ks.filter(function(c){ return c!==k&&_wv.kids[c].rows.length; })[0];
    if(from&&!d.rows.length) h+=wvLink("wvCopy('"+from+"')","Copy "+esc(cap(from))+"\u2019s list to "+nm);
    const nx=ks[i+1];
    return {top:"Curriculum",body:h,back:i>0?wvBtn("wvKid("+(i-1)+")","Back"):wvBtn(_wv.pask!=null?"wvGo('prog')":"wvGo('plan')","Back"),go:nx?wvBtn("wvKid("+(i+1)+")","Next: "+esc(cap(nx)),true):wvBtn("wvGo('fam')","Next",true)};
  },
  // ── curriculum 2: together ──
  fam:function(){
    const ks=wvKids(), blocks=(function(){ try{ return Object.values(famDefs()).filter(function(b){ return b&&!b.off; }); }catch(e){ return []; } })(), had=[];
    blocks.forEach(function(b){ famList(b.items).forEach(function(it){ if(it&&it.name) had.push('<b>'+esc(it.name)+'</b> \u00B7 '+wvList(famItemKids(b,it).map(function(c){ return esc(cap(c)); }))); }); });
    let h=svyH("Anything you do all together?","A family class goes on everyone\u2019s day at the same time. None is fine too.");
    if(had.length) h+=svyLabel("Already in the app")+wvBox(had.map(function(t){ return '<div style="font-size:12.5px;color:#374151;line-height:1.6">'+t+'</div>'; }).join(""));
    wvSame().forEach(function(s,x){ h+='<div class="wv-same">'+wvBox(wvT(esc(wvList(s.kids.map(cap)))+(s.kids.length===2?" both":" all")+" have "+esc(s.name)+".")+wvP("Do they do it together?")+'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'+wvBtn("wvJoin("+x+")","Yes, make it one family class",true)+wvBtn("wvApart("+x+")","No, keep them apart")+'</div>',true)+'</div>'; });
    h+=wvChips(WV_FAM.map(function(n){ return wvChip(n!=="Other"&&_wv.fam.some(function(f){ return f.base===n; }),"wvFamTap('"+n+"')",(n==="Other"?"\uFF0B ":"")+n); }));
    h+=_wv.fam.map(function(f,x){ const id="f"+x, open=_wv.open===id, bad=wvFamBad(f);
      let c='<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvIn("wv-fn"+x,f.name,"wvFamSet("+x+",'name',this.value)","Name")+'</div>'+wvLink("wvOpenRow('"+id+"')",open?"Done":"Change")+'</div>'+
        '<div id="wv-fs'+x+'" style="font-size:12.5px;color:'+(bad?'#b45309':'#6b7280')+';line-height:1.45;margin-top:3px">'+(bad||wvFamWords(f))+'</div>';
      if(open) c+=(ks.length>2?svyLabel("Who")+wvChips(ks.map(function(k,y){ return wvChip(f.kids.indexOf(k)>=0,"wvFamKid("+x+","+y+")",esc(cap(k))); })):'')+wvDaysHtml(f.days||_wv.days,"wvFamDay("+x+",")+wvMinsHtml(f.min,"wvFamSet("+x+",'min',")+(f.bk?"":wvLessonsHtml(f,"wvFamSet("+x+",","We are on lesson","wv-f"+x))+wvLink("wvFamOff("+x+")","Take it off",'#6b7280');
      return wvBox(c,open); }).join("");
    if(_wv.fam.length&&!blocks.length) h+=svyLabel("When?")+svyRow3([wvPages()||_wv.famAt==="first"?svyChoice(_wv.famAt==="first","wvFamAt('first')","First thing",""):svyChoice(_wv.famAt==="auto","wvFamAt('auto')","In the morning",""),svyChoice(_wv.famAt==="lunch","wvFamAt('lunch')","After lunch",""),svyChoice(_wv.famAt==="time","wvFamAt('time')","A set time","")])+
      (_wv.famAt==="time"?'<input type="time" aria-label="Family time starts" value="'+esc(ampmTo24(_wv.famTime))+'" onchange="wvTime(\'famTime\',this.value)" style="margin-top:8px;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px">':'');
    if(_wv.fam.length&&!blocks.length&&wvPages()&&_wv.famAt!=="first") h+=wvP("Their own pages may come before the lesson this way. First thing keeps them after it.");
    return {top:"Curriculum",body:h,back:wvBtn("wvKid("+(ks.length-1)+")","Back"),go:wvAskWeek()?wvBtn("wvGo('week')","Next",true):wvBtn("wvSave()","Save",true,_wv.busy)};
  },
  // ── curriculum 3: the week ──
  week:function(){
    const a=wvFirstMonday(), b=pwAddDays(a,7), st=_wv.start||a, f=function(iso){ const d=pwDate(iso); return d.toLocaleDateString("en-US",{month:"short",day:"numeric"}); };
    let h=svyH("Your school week","Then we lay it all out for you.")+svyLabel("First school week")+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+svyPill(st===a,"wvStart('"+a+"')","Mon, "+f(a))+svyPill(st===b,"wvStart('"+b+"')","Mon, "+f(b))+'</div>'+
      '<label style="display:flex;align-items:center;gap:10px;font-size:12.5px;color:#374151;margin-top:8px">Another week <input type="date" aria-label="Another first week" value="'+esc(st)+'" onchange="wvStart(this.value)" style="min-height:44px;flex:1;min-width:0;padding:6px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px"></label>'+
      svyLabel("School days")+wvChips(WV_DAYS.map(function(d){ return wvChip(_wv.days.indexOf(d)>=0,"wvSchoolDay('"+d+"')",d); }))+
      '<div style="display:flex;gap:10px;margin-top:16px">'+wvTimeIn("School starts",_wv.s,"wvTime('s',this.value)")+wvTimeIn("School ends",_wv.e,"wvTime('e',this.value)")+'</div>'+
      '<div style="display:flex;gap:10px;margin-top:12px">'+wvTimeIn("Lunch",wvWk().ls,"wvWkSet('ls',this.value)")+'<label style="flex:1 1 0;min-width:0;font-size:12px;font-weight:700;color:#374151">For<select onchange="wvWkSet(\'lm\',+this.value)" style="display:block;margin-top:4px;width:100%;box-sizing:border-box;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px">'+[15,30,45,60,75,90].concat([15,30,45,60,75,90].indexOf(wvWk().lm)<0?[wvWk().lm]:[]).map(function(m){ return '<option value="'+m+'"'+(m===wvWk().lm?' selected':'')+'>'+m+' min</option>'; }).join("")+'</select></label></div>'+
      wvWeekMore()+wvDayLook()+(wvWk().on.mom?"":wvMomFit());
    const cu=(_wv.part||"curriculum")==="curriculum"; return Object.assign({top:WV_PARTS[_wv.part||"curriculum"].name,step:cu?"":"Last one",body:h},wvLifeFoot("week"));
  },
  // ── curriculum is set ──
  done:function(){
    const S=_wv.saved||{}, g=wvGroups(), nx=(g.now.concat(g.next))[0];
    let h=svyH(S.dry?"Practice run":WV_PARTS[S.part||"curriculum"].name+(S.part==="curriculum"||!S.part?" is set.":" are set."),S.dry?"Nothing was saved.":S.start?"Your first week starts "+esc(pwNice(S.start))+".":(S.part==="chores"||S.part==="meals")?"":"On your schedule now.");
    h+=wvBox((S.lines||[]).map(function(t){ return '<div style="font-size:13px;color:#1f2937;line-height:1.7">\u2713 '+t+'</div>'; }).join("")+(S.bad||[]).map(function(t){ return '<div style="font-size:12.5px;color:#b45309;line-height:1.5">'+t+'</div>'; }).join(""));
    if(nx){ const x=WV_PARTS[nx]; h+=svyLabel("That is enough to start.")+wvP("Live with it for a bit. After "+wvWeeksN()+" good weeks we\u2019ll offer "+x.name.toLowerCase()+".")+
      wvBox('<div style="display:flex;gap:12px;align-items:center">'+wvIcon(x.ic)+'<div style="flex:1 1 auto;min-width:0">'+wvT("Ready for more? Add "+x.name.toLowerCase()+" now")+wvP(x.sub)+'</div>'+wvLink("wvPart('"+nx+"')","Start")+'</div>'); }
    if(typeof homeSiteOn==="function"&&homeSiteOn()&&typeof hrAddress==="function") h+=wvBox(wvT("\u{1F4F1} The kids\u2019 devices")+wvP("On each one, open this address and sign in the way you did:")+'<div style="font-size:14px;font-weight:700;color:#17252A;margin-top:6px;overflow-wrap:anywhere">'+esc(hrAddress())+'</div>');
    if(S.part==="notebooks") h+=wvLink("wvPrint()","\u{1F5A8} Print the pages");
    return {top:WV_PARTS[S.part||"curriculum"].name,body:h,back:wvBtn("wvGo('plan')","My plan"),go:wvBtn("wvClose()","Done for now",true)};
  }
};
function wvWhy(){ const L=WV_SAY.why.filter(function(w){ return w[2].every(wvcPart); }); return L.length?'<div id="wv-why">'+svyLabel(wvMine(["drills","notebooks"]).join(" and ").replace(/^./,function(c){ return c.toUpperCase(); }))+L.map(function(w){ return '<div style="font-size:13px;color:#374151;line-height:1.5;margin-top:4px"><b>'+w[0]+':</b> '+w[1]+'</div>'; }).join("")+'</div>':""; }
function wvOnWords(p){
  try{
    if(p==="curriculum"){ let n=0, fam={}; wvKids().forEach(function(k){ wvBooks(k).forEach(function(b){ if(b.fam) fam[b.sk]=1; else n++; }); }); const f=Object.keys(fam).length; return n+" class"+(n===1?"":"es")+(f?" and "+f+" family class"+(f===1?"":"es"):"")+" on the schedule."; }
    if(p==="notebooks") return wvList(wvKids().filter(nbowHas).map(function(k){ return esc(cap(k)); }))+", on the schedule.";
    if(p==="drills") return wvList(wvKids().filter(wvDrills).map(function(k){ return esc(cap(k)); }))+", with cards to practice.";
    if(p==="chores") return "Your lists are going.";
    if(p==="meals") return "Your kitchen is going.";
  }catch(e){} return "";
}
function wvWeeksN(){ return (typeof wvGoodNeed==="function")?wvGoodNeed():3; }
function wvNextWords(p){ const w=WV_WANTS.filter(function(x){ return x[3]===p&&(wvAnswers().want||{})[x[0]]; })[0]; return (w?"You asked for this. ":"")+"We\u2019ll offer it after "+wvWeeksN()+" good weeks."; }
// ── taps on the questions and the plan ──
function wvPrint(){ wvClose(); try{ showTab("notebook"); }catch(e){} }
function wvWant(k){ const w=_wv.ans.want; if(w[k]) delete w[k]; else w[k]=true; wvDraw(); }
function wvHave(v){ _wv.ans.have=(_wv.ans.have===v)?"":v; wvDraw(); }
function wvPace(n){ _wv.ans.pace=n; wvDraw(); }
function wvSet(p){ svyApplyLocal(p); try{ if(typeof db!=="undefined"&&db&&!_dryRun()) db.ref().update(p); }catch(e){} }   // leaves under settings/setup/plan and the children's set-up answers only
function wvPlanPaths(){ const a=_wv.ans, p={}, R="settings/setup/plan/"; p[R+"v"]=1; p[R+"at"]=Date.now(); p[R+"pace"]=+a.pace||1; p[R+"have"]=a.have||null; p[R+"order"]=wvRank(a); WV_WANTS.forEach(function(w){ p[R+"want/"+w[0]]=a.want[w[0]]?true:null; });
  wvMine(WV_ORDER).forEach(function(x){ if(wvHas(x)&&!((wvPlan().part||{})[x]||{}).st) p[R+"part/"+x]={st:"on",at:Date.now()}; }); return p; }   // what is going already counts as started
function wvPlanGo(){ if(!momHere()) return; const p=wvPlanPaths(); _wv.ans={want:Object.assign({},_wv.ans.want),have:_wv.ans.have,pace:_wv.ans.pace}; wvSet(p); wvGo("plan"); }
function wvSkipShow(){ _wv.skip=!_wv.skip; wvDraw(); }
function wvSkip(part,on){ if(!momHere()||!WV_PARTS[part]) return; const p={}; p["settings/setup/plan/part/"+part]=on?{st:"skip",at:Date.now()}:null; wvSet(p); wvDraw(); }
function wvMark(part){ const p={}; p["settings/setup/plan/part/"+part]={st:"on",at:Date.now()}; p["settings/setup/plan/not"]=null; return p; }
function wvPart(part){
  if(!momHere()||!WV_PARTS[part]||!wvcPart(part)) return;
  if(!_wv||_wv.saved){ const a=_wv&&_wv.ans; _wv=wvNew(); if(a) _wv.ans=a; }
  _wv.part=part;
  if(part==="curriculum"){ _wv.kid=wvKids()[0]||""; wvGo(wvPgAsk()?"prog":"cls"); return; }
  if(WV_OPEN[part]) WV_OPEN[part]();
}
// ── curriculum: one child's rows ──
// a row: {i, s:<subject key>, name, tot, at, days:null = the school days, min, mom, kind:"" | "class", time}
function wvSub(s){ return WV_SUBJ.filter(function(x){ return x[0]===s; })[0]||WV_SUBJ[WV_SUBJ.length-1]; }
function wvMin(k,s){ const m=wvSub(s)[4]; return wvYoung(k)?Math.min(m,s==="math"||s==="reading"?20:15):m; }
function wvKid(i){ const k=wvKids()[i]; if(!_wv||!k) return; _wv.kid=k; _wv.open=""; wvGo("cls"); }
function wvGrade(v){ if(!_wv||(v&&NB_LEVEL_CHOICES.indexOf(v)<0)) return; const d=_wv.kids[_wv.kid]; d.grade=v; d.rows.forEach(function(r){ if(!r.minSet) r.min=wvMin(_wv.kid,r.s); if(!r.momSet) r.mom=wvMom(_wv.kid,r.s); }); wvDraw(); }
function wvMom(k,s){ return (wvYoung(k)&&["reading","spelling","writing","math"].indexOf(s)>=0)?"required":"maybe"; }
function wvTap(s){
  const d=_wv&&_wv.kids[_wv.kid]; if(!d) return; const on=d.rows.map(function(r){ return r.prog?"":r.s; }).lastIndexOf(s);
  if(s!=="other"&&on>=0){ const r=d.rows[on]; if(r.name||r.tot||r.at||r.bk){ _wv.msg="Tap Change, then Take it off, to remove "+(r.name||wvSub(s)[2])+"."; wvDraw(); return; } d.rows.splice(on,1); _wv.open=""; wvDraw(); return; }   // a second tap takes back an empty one, never one she typed in
  _wv.msg=""; d.rows.push({i:_wv.n++,s:s,name:"",tot:"",at:"",days:null,min:wvMin(_wv.kid,s),mom:wvMom(_wv.kid,s),kind:"",time:""}); wvDraw();
}
function wvRow(i){ if(i===-7&&_wv&&_wv.nb) return _wv.nb; const d=_wv&&_wv.kids[_wv.kid]; return d?d.rows.filter(function(r){ return r.i===i; })[0]:null; }
function wvRowName(r){ return String(r.name||"").trim()||(r.s==="other"?"":wvSub(r.s)[2]); }
function wvNum(v){ const n=parseInt(String(v||"").replace(/\D/g,""),10); return n>0?Math.min(500,n):0; }
function wvKeyOf(n){ return String(n||"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,""); }
function wvRowBad(k,r){   // what stops this row from being saved, in plain words, or ""
  const n=wvRowName(r), key=wvKeyOf(n), d=_wv.kids[k]; if(!n||!key) return "Give it a name.";
  if((((currData||{}).subjects||{})[k]||{})[key]||(typeof subjTwin==="function"&&subjTwin(k,key,n))) return "\u201C"+n+"\u201D is already in the app for "+cap(k)+". Use another name, or take this one off.";
  if(d.rows.some(function(x){ return x!==r&&x.i<r.i&&wvKeyOf(wvRowName(x))===key; })) return "Two on this list are called \u201C"+n+"\u201D. Give one its book\u2019s name.";
  if(wvBkOn(r)){ if(!wvBkSeq(r.bk).length) return "How many lessons does it have in all?"; }
  else if(wvKind(r)!=="same"&&wvNum(r.at)&&!wvNum(r.tot)) return "How many lessons does it have in all?";
  else if(wvKind(r)!=="same"&&wvNum(r.at)>wvNum(r.tot)) return "It has "+wvNum(r.tot)+" lessons, so "+cap(k)+" can\u2019t be on "+wvNum(r.at)+".";
  if(!(r.days||_wv.days).length) return "Pick at least one day.";
  if(r.kind==="class"&&!r.time) return "What time does it start?";
  return "";
}
function wvRowDays(r){ const k=_wv.wk&&_wv.wk.on.kid?wvKidOf(r):"", home=k?wvKidDays(k):_wv.days; if(!r.days) return home; const a=k?r.days.filter(function(d){ return home.indexOf(d)>=0||_wv.days.indexOf(d)<0; }):r.days; return a.length?a:home; }   // WVLIFE: a child home some days only
function wvRowWords(k,r){
  const K=wvKind(r), on=wvBkOn(r), tot=K==="same"?0:wvNum(r.tot), at=wvNum(r.at)||1, ds=wvRowDays(r), out=[], b=on?r.bk:null, m=on&&wvBkMomDays(r);
  if(K==="class") out.push("Class at "+r.time);
  if(on){ out.push(wvBkSay(b)); if(b.at){ const L=wvBkAll(b).filter(function(x){ return x.k==="lesson"; }), l=L[Math.min(b.at,L.length-1)]; if(l) out.push("on "+l.x); } const d=wvBkMax(b); if(d>1) out.push(b.vary?"up to "+d+" days each":d+" days each"); }
  else if(tot) out.push("on lesson "+at+" of "+tot+", one a day");
  out.push(wvDayWords(ds)); out.push(m?wvMm(r)+" min with you, "+wvOm(r)+" alone":r.min+" min"); if(!m) out.push(r.mom==="required"?(r.ps?"you start it":"with you"):r.mom==="none"?"on their own":"you help if they\u2019re stuck");
  if(on||tot){ const e=wvEndWords(k,r); if(e) out.push(e); }
  const t=out.join(" \u00B7 "); return esc(t.charAt(0).toUpperCase()+t.slice(1));
}
function wvSaySync(id,bad,words){ try{ const e=document.getElementById(id); if(e){ e.textContent=bad||words.replace(/&amp;/g,"&"); e.style.color=bad?"#b45309":""; } }catch(x){} }
function wvType(i,f,v){ const r=wvRow(i); if(!r) return; r[f]=(f==="name")?String(v).slice(0,60):String(v).replace(/\D/g,"").slice(0,3); const k=_wv.kid; wvSaySync("wv-s"+i,wvRowBad(k,r),wvRowWords(k,r)); if(_wv.msg){ _wv.msg=""; } wvKeep(); }   // no redraw: the cursor stays where she is typing
function wvField(i,f,v){ const r=wvRow(i); if(!r) return; if(f==="min"){ r.min=Math.max(5,Math.min(240,parseInt(v,10)||r.min)); r.minSet=true; } else if(f==="mom"){ r.mom=v; r.momSet=true; } else if(f==="kind"){ r.kind=v; if(v==="class"&&!r.time) r.time="10:00 AM"; } else if(f==="time"){ r.time=to12h(v)||r.time; } wvDraw(); }
function wvRowDay(i,x){ const r=wvRow(i), d=WV_DAYS[x]; if(!r||!d) return; const a=wvRowDays(r).slice(), n=a.indexOf(d); if(n>=0){ if(a.length<2) return; a.splice(n,1); } else a.push(d); r.days=WV_DAYS.filter(function(y){ return a.indexOf(y)>=0; }); wvWeekDays(r.bk,r.days); wvDraw(); }
function wvWeekDays(b,ds){ if(!b||b.by!=="weeks"||b.list) return; const all=(b.md||[]).length>=b.d; b.d=Math.max(1,Math.min(5,ds.length)); b.md=all?[1,2,3,4,5].slice(0,b.d):(b.md||[]).filter(function(x){ return x<=b.d; }); if(!b.md.length) b.md=[1]; }   // a week's work fills the days it has
function wvRowOff(i){ const d=_wv.kids[_wv.kid]; d.rows=d.rows.filter(function(r){ return r.i!==i; }); _wv.open=""; wvDraw(); }
function wvOpenRow(id){ _wv.open=_wv.open===id?"":id; wvDraw(); }
function wvCopy(from){ const a=_wv.kids[from], b=_wv.kids[_wv.kid]; if(!a||!b) return; a.rows.forEach(function(r){ b.rows.push({i:_wv.n++,s:r.s,name:r.s==="other"?r.name:"",tot:"",at:"",days:r.days?r.days.slice():null,min:wvMin(_wv.kid,r.s),mom:wvMom(_wv.kid,r.s),kind:r.kind,time:r.time}); }); wvDraw(); }   // the subjects and days, never her sister's book
function wvDaysHtml(ds,fn){ return svyLabel("Days")+wvChips(WV_DAYS.map(function(d,x){ return wvChip(ds.indexOf(d)>=0,fn+x+")",d); })); }
function wvMinsHtml(m,fn){ const L=WV_MINS.indexOf(m)<0?WV_MINS.concat([m]).sort(function(a,b){ return a-b; }):WV_MINS; return svyLabel("How long?")+wvChips(L.map(function(x){ return wvChip(m===x,fn+x+")",x+" min"); })); }
function wvLessonsHtml(r,fn,on,id){ return '<div style="display:flex;gap:10px;margin-top:8px"><div style="flex:1 1 0;min-width:0">'+wvP("How many lessons?")+wvIn(id+"t",r.tot,fn+"'tot',this.value)","Lessons",true)+'</div><div style="flex:1 1 0;min-width:0">'+wvP(on)+wvIn(id+"a",r.at,fn+"'at',this.value)","On lesson",true)+'</div></div>'; }
function wvRowHtml(k,r,x){
  const s=wvSub(r.s), open=_wv.open==="r"+r.i, bad=wvRowBad(k,r);   // open = the one Save stopped at
  let h='<div style="display:flex;gap:8px;align-items:center"><span aria-hidden="true" style="font-size:18px">'+(r.s==="other"?"\u{1F4CC}":s[1])+'</span><div style="flex:1 1 auto;min-width:0">'+wvIn("wv-n"+r.i,r.name,"wvType("+r.i+",'name',this.value)",r.s==="other"?"What is it called?":s[2]+": book name, if any")+'</div>'+wvLink("wvClsOpen("+r.i+")","Change")+'</div>';
  const K=wvKind(r), on=wvBkOn(r);
  if(K==="book"&&!on) h+=wvLessonsHtml(r,"wvType("+r.i+",",esc(cap(k))+" is on lesson","wv-r"+r.i);
  h+='<div id="wv-s'+r.i+'" style="font-size:12.5px;color:'+(bad?'#b45309':'#6b7280')+';line-height:1.45;margin-top:6px">'+(bad?esc(bad):wvRowWords(k,r))+'</div>';
  if(K==="book"&&!on) h+=wvLink("wvClsOpen("+r.i+");wvGo('c2')",wvBkCan()?"\u{1F4F7} Picture of the contents, tests and days for each lesson":"Tests, and more than one day for a lesson?");
  return wvBox(h,open);
}
// WVBOOK_START — how long a book really takes (Adrienne 2026-12-27: "the AI and the take the picture of the book contents to calculate how
//   many lessons as well, and then like how many days do you work on a lesson"; "prompt questions that would take away things that maybe she
//   doesn't need to see"). Before this, set-up saved one day for every lesson, so a book meant for 28 weeks finished in 7.
//   Four short pages for one class: what kind it is (c1) → how the book is set up (c2) → did we read it right (c3, after a picture) → how long
//   a lesson takes, which days need Mom, tests, and the finish date (c4). A class that isn't a book stops after the first page.
//   Row r.bk = {set, by, n, word, units, per, pg, tst(where typed tests go), list:[{k:"lesson"|"test"|"review",u,x,t}]|null, ut:[unit names],
//   at, d(days a lesson), du:{unit:days}, md:[days with Mom], mm, om, tm("own"|"same"|"skip"), goal}. NOTHING is written here: Save hands the
//   finished list to ceAddSave, and the few fields its form has no box for go on the same class right after (wvExtra).
//   The finish date is the app's own lay-out (_cbEngine) on a class that is never saved, so days off and co-op count the way they really will.
const WV_BY=[["lessons","Lessons"],["units","Units with lessons"],["weeks","Weeks"],["pages","Pages"],["own","Our own word"]];
const WV_SAME=["art","music","bible","typing","pe","other"];
function wvCls(){ return _wv&&wvRow(_wv.row); }
function wvClsOpen(i){ _wv.row=i; wvGo("c1"); }
function wvKind(r){ return r.k||(r.kind==="class"?"class":(wvNum(r.tot)||r.bk)?"book":WV_SAME.indexOf(r.s)>=0?"same":"book"); }
function wvKindSet(v){ const r=wvCls(); if(!r) return; r.k=v; r.kind=v==="class"?"class":""; if(v==="class"&&!r.time) r.time="10:00 AM"; wvDraw(); }
function wvMomSet(v){ const r=wvCls(); if(!r) return; r.mom=v==="start"?"required":v; r.ps=v==="start"; r.momSet=true; wvDraw(); }
function wvDevSet(v){ const r=wvCls(); if(!r) return; r.dev=v; wvDraw(); }
function wvDev(r){ return r.dev||wvSub(r.s)[5]; }
function wvStartMin(r){ return Math.min(10,Math.max(5,(r.min||0)-5)); }
function wvBk(r){ if(!r.bk) r.bk={set:false,by:"lessons",n:r.tot||"",word:"",units:"",per:"",pg:"",tst:"",list:null,ut:[],at:Math.max(0,(wvNum(r.at)||1)-1),d:1,du:{},md:[1],mm:0,om:0,tm:"own",goal:""}; return r.bk; }
function wvBkOn(r){ return !!(r&&r.bk&&r.bk.set&&wvKind(r)==="book"); }
function wvBkEach(b){ const a=String(b.per||"").split(/[^0-9]+/).map(wvNum).filter(Boolean), n=Math.min(100,wvNum(b.units)); const out=[]; for(let i=0;i<n;i++) out.push(a[i]||a[a.length-1]||0); return out; }
// every line of the book, in order, before days: [{k,u,x}]
function wvBkAll(b){
  if(b.list) return b.list;
  const out=[], every=b.tst==="unit"?0:wvNum(b.tst);
  if(b.by==="units"){ wvBkEach(b).forEach(function(c,u){ for(let i=1;i<=c;i++) out.push({k:"lesson",u:u,x:"Unit "+(u+1)+" Lesson "+i}); if(b.tst==="unit"&&c) out.push({k:"test",u:u,x:"Unit "+(u+1)+" Test"}); }); return out; }
  if(b.by==="pages"){ const p=wvNum9(b.n), g=Math.max(1,wvNum(b.pg)||0); if(!wvNum(b.pg)) return out; for(let a=1;a<=p&&out.length<999;a+=g){ const z=Math.min(p,a+g-1); out.push({k:"lesson",u:0,x:a===z?"p. "+a:"pp. "+a+"\u2013"+z}); } return out; }
  const w=b.by==="weeks"?"Week":b.by==="own"?(String(b.word||"").trim().slice(0,24)||"Part"):"Lesson", n=wvNum(b.n); let t=0;
  for(let i=1;i<=n;i++){ out.push({k:"lesson",u:0,x:w+" "+i}); if(every&&b.by!=="weeks"&&i%every===0) out.push({k:"test",u:0,x:"Test "+(++t)}); } return out;
}
function wvNum9(v){ const n=parseInt(String(v||"").replace(/\D/g,""),10); return n>0?Math.min(3000,n):0; }
function wvBkCount(L){ const n=function(k){ return L.filter(function(x){ return x.k===k; }).length; }; return {lesson:n("lesson"),test:n("test"),review:n("review")}; }
function wvBkWhat(b,one){ return b.list?"lesson":b.by==="weeks"?"week":b.by==="pages"?"day of reading":b.by==="own"?(String(b.word||"").trim().toLowerCase()||"part"):"lesson"; }
function wvPl(n,w){ if(n===1) return n+" "+w; const m=/^(\w+) of (.+)$/.exec(w); return n+" "+(m?m[1]+"s of "+m[2]:/(s|x|ch|sh)$/.test(w)?w+"es":w+"s"); }
function wvBkSay(b){ const c=wvBkCount(wvBkAll(b)), a=[]; if(b.by==="pages"&&!b.list) return c.lesson?wvPl(wvNum9(b.n),"page")+", "+wvNum(b.pg)+" a day":"";
  if(c.lesson) a.push(wvPl(c.lesson,wvBkWhat(b))); if(c.test) a.push(wvPl(c.test,"test")); if(c.review) a.push(wvPl(c.review,"review")); return wvList(a); }
function wvBkDays(b,u){ return Math.max(1,Math.min(5,(b.du&&b.du[u])||b.d||1)); }
function wvBkMax(b){ return wvBkAll(b).reduce(function(m,x){ return x.k==="lesson"?Math.max(m,wvBkDays(b,x.u)):m; },1); }
// the list that is saved: from where the child is, one line for each school day
function wvBkSeq(b){
  const L=wvBkAll(b), les=L.filter(function(x){ return x.k==="lesson"; }), from=les[Math.min(b.at||0,Math.max(0,les.length-1))], i0=from?L.indexOf(from):0, rows=[];
  L.slice(i0).forEach(function(x){ if(x.k==="lesson"){ rows.push({x:x.x,n:wvBkDays(b,x.u)}); return; } if(b.tm==="skip") return; if(b.tm==="same"&&rows.length&&!rows[rows.length-1].own){ rows[rows.length-1].x+=" + "+x.x; return; } rows.push({x:x.x,n:1,own:true}); });
  const out=[]; rows.forEach(function(r){ if(r.n<2){ out.push(r.x); return; } for(let i=1;i<=r.n;i++) out.push(r.x+" \u00B7 day "+i+" of "+r.n); }); return out;
}
// which days of a lesson need her: null when it is every day, or never
function wvBkMomDays(r){ const b=r.bk, m=wvBkMax(b); if(r.mom!=="required"||m<2) return null; const d=(b.md||[]).filter(function(x){ return x<=m; }); return d.length&&d.length<m?d:null; }
function wvMm(r){ return r.bk.mm||r.min; }   // on a day with Mom; until she picks, the class's own minutes
function wvOm(r){ return r.bk.om||Math.max(5,Math.min(15,r.min)); }
function wvBkMin(r){ return wvBkMomDays(r)?{base:wvOm(r),mom:wvMm(r)}:{base:r.min,mom:0}; }
function wvRowTop(r){ return wvBkOn(r)&&wvBkMomDays(r)?Math.max(wvMm(r),wvOm(r)):r.min; }
// the fields the Add form has no box for
function wvExtra(r){ const o={}, _ck=_wv.wk&&_wv.wk.on.chk&&_wv.wk.chk[wvKidOf(r)]; if(_ck) o.momVerify=true; if(_wv.wk&&wvCoSkips(r)) o.coopDay="skip"; if(r.mom==="required"&&r.ps&&wvStartMin(r)<(wvBkOn(r)?(wvBkMin(r).mom||r.min):r.min)){ o.momPartMins=wvStartMin(r); o.momPartStart=true; }
  if(wvBkOn(r)){ const d=wvBkMomDays(r); if(d){ o.momDays=d; o.momDayMin=wvMm(r); } } return o; }
// ── the finish date ──
function wvBkFrom(){ return wvAskWeek()?(_wv.start||wvFirstMonday()):_todayStr(); }
function wvEnd(k,r,seq,goal){   // {n, last, week} from the app's own lay-out; null when it can't say
  if(!seq.length) return null; const ds=wvRowDays(r), from=wvBkFrom(), key=JSON.stringify([k,ds,seq.length,seq[0],seq[seq.length-1],goal||"",from,r.min]);
  if(!_wv.ends) _wv.ends={}; if(key in _wv.ends) return _wv.ends[key];
  const S=currData&&currData.subjects, had=S&&S[k], keep=[cbKid,cbSubjKey,cbForm,cbPreviewRes], T="wv_try"; let out=null;
  try{ if(!S) throw 0; if(!S[k]) S[k]={}; const id=_lidAlign(null,null,seq,1,null,true);
    S[k][T]={display:"Try",device:"paper",mom:"none",minutes:r.min,days:ds.join(" "),allowedDays:ds.slice(),rules:"sequential",total:seq.length,priority:"normal",carryoverCap:2,lessonSeq:seq,lessonIds:id.ids,nextLid:id.nextLid,timesPerWeek:ds.length,planId:planIdFor(k,T),doneImportedAt:"x"};
    cbKid=k; cbSubjKey=T; cbForm=cbDefaultForm(k,T); cbForm.startDate=from; if(goal){ cbForm.mode="targetDate"; cbForm.targetDate=goal; }
    const p=_cbEngine(); if(p&&!p.error&&p.stats&&p.stats.lastDate) out={n:p.stats.placed,last:p.stats.lastDate,tpw:p.stats.tpwUsed,all:p.stats.placed>=seq.length}; }catch(e){}
  finally{ try{ if(S&&S[k]){ delete S[k][T]; if(!had) delete S[k]; } }catch(e){} cbKid=keep[0]; cbSubjKey=keep[1]; cbForm=keep[2]; cbPreviewRes=keep[3]; }
  _wv.ends[key]=out; return out;
}
function wvDay(iso,wd){ try{ const d=pwDate(iso), y=d.getFullYear()!==pwDate(_todayStr()).getFullYear(); return d.toLocaleDateString("en-US",Object.assign({month:"long",day:"numeric"},wd?{weekday:"long"}:{},y?{year:"numeric"}:{})); }catch(e){ return iso; } }
function wvSeqOf(r){ if(wvKind(r)==="same") return []; if(wvBkOn(r)) return wvBkSeq(r.bk); const t=wvNum(r.tot), o=[]; for(let i=wvNum(r.at)||1;i<=t;i++) o.push("Lesson "+i); return o; }
function wvEndWords(k,r){ const e=wvEnd(k,r,wvSeqOf(r),wvBkOn(r)?r.bk.goal:""); return e&&e.all?"done about "+wvDay(e.last):""; }
function wvBkFit(k,r){ const b=r.bk; if(b.by==="pages"&&!b.list) return " More pages a day would finish sooner."; for(let n=(b.vary?6:b.d||1)-1;n>=1;n--){ const x=wvEnd(k,r,wvBkSeq(Object.assign({},b,{d:n,du:{}})),""); if(x&&x.all&&x.last<=b.goal) return " "+wvPl(n,"day")+" a "+esc(wvBkWhat(b))+" would finish "+esc(wvDay(x.last))+"."; } return " Even one day each finishes later, so it would take more school days a week."; }
// ── the taps ──
function wvBkSet(f,v){ const r=wvCls(); if(!r) return; const b=wvBk(r);
  if(f==="by"){ b.by=v; b.list=null; b.at=0; b.tst=""; if(v==="weeks"){ b.d=Math.max(1,Math.min(5,wvRowDays(r).length)); b.md=[1,2,3,4,5].slice(0,b.d); } else if(v==="pages") b.d=1; }
  else if(f==="d"){ b.d=v; b.du={}; b.vary=false; b.md=b.md.filter(function(x){ return x<=v; }); if(!b.md.length) b.md=[1]; }
  else if(f==="md"){ const i=b.md.indexOf(v); if(i>=0){ if(b.md.length>1) b.md.splice(i,1); } else b.md=b.md.concat([v]).sort(); }
  else b[f]=v; wvDraw(); }
function wvBkType(f,v){ const r=wvCls(); if(!r) return; const b=wvBk(r); b[f]=f==="word"?String(v).slice(0,24):f==="per"?String(v).replace(/[^0-9, ]/g,"").slice(0,200):String(v).replace(/\D/g,"").slice(0,4); wvBkSync(r); if(_wv.msg) _wv.msg=""; wvKeep(); }   // no redraw: the cursor stays where she is typing
function wvBkSync(r){ try{ const e=document.getElementById("wv-bsum"), s=document.getElementById("wv-bat"), w=document.getElementById("wv-batw"); if(e) e.innerHTML=wvBkSumHtml(r.bk); if(s) s.innerHTML=wvBkAtOpts(r.bk); if(w) w.style.display=wvBkCount(wvBkAll(r.bk)).lesson>1?"":"none"; }catch(x){} }
function wvBkSumHtml(b){ const s=wvBkSay(b); return s?"<b>"+esc(s)+"</b>":""; }
function wvBkAtOpts(b){ const L=wvBkAll(b).filter(function(x){ return x.k==="lesson"; }), at=Math.min(b.at||0,Math.max(0,L.length-1)); return L.map(function(x,i){ return '<option value="'+i+'"'+(i===at?' selected':'')+'>'+esc(x.x)+(i?'':' (the start)')+'</option>'; }).join(""); }
function wvBkVary(){ const r=wvCls(), b=wvBk(r); b.vary=!b.vary; if(!b.vary) b.du={}; wvDraw(); }
function wvBkUnit(u,n){ const b=wvBk(wvCls()); if(!b.du) b.du={}; b.du[u]=Math.max(1,Math.min(5,wvBkDays(b,u)+n)); wvDraw(); }
function wvBkGoal(v){ const b=wvBk(wvCls()); b.goal=/^\d{4}-\d\d-\d\d$/.test(v||"")&&v>wvBkFrom()?v:""; b.goalOn=true; wvDraw(); }
function wvBkGoalOn(v){ const b=wvBk(wvCls()); b.goalOn=v; if(!v) b.goal=""; wvDraw(); }
function wvBkNext(){ const r=wvCls(), b=wvBk(r); if(!wvBkCount(wvBkAll(b)).lesson){ _wv.msg=b.by==="pages"?"How many pages, and how many a day?":b.by==="units"?"How many units, and how many lessons in each?":"How many "+(b.by==="own"?"in all":b.by)+"? Or take a picture."; wvDraw(); return; } b.set=true; r.tot=""; r.at=""; wvGo("c4"); }
function wvBkSkip(){ const r=wvCls(); if(r.bk) r.bk.set=false; r.k="book"; _wv.open=""; wvGo("cls"); }
function wvClsDone(){ if(wvcNbOn()){ wvGo("nb3"); return; } _wv.open=""; wvGo("cls"); }
function wvBkToo(k){ const r=wvCls(), d=_wv.kids[k]; if(!r||!d) return; const c=JSON.parse(JSON.stringify(r)); c.i=_wv.n++; if(c.bk) c.bk.at=0; d.rows=d.rows.filter(function(x){ return x.s!==r.s||x.name||x.tot||x.bk||r.s==="other"; }); d.rows.push(c); _wv.msg="Added for "+cap(k)+" too, from the start of the book."; wvDraw(); }
function wvBkShort(){ const r=wvCls(), d=_wv.kids[_wv.kid]; d.rows.push({i:_wv.n++,s:"other",name:(r.s==="other"?wvRowName(r):wvSub(r.s)[2])+" practice",tot:"",at:"",days:r.days?r.days.slice():null,min:10,minSet:true,mom:"none",momSet:true,kind:"",k:"same",time:""}); wvClsOpen(_wv.n-1); }
// ── the picture of the contents ──
function wvBkCan(){ try{ return !!((typeof kitCapKey==="function"&&kitCapKey())||(typeof haSvcOn==="function"&&haSvcOn("book-contents"))); }catch(e){ return false; } }
const WV_READ="These photos show the contents pages of one school book, in order. Write one line for each entry, in book order, and nothing else:\nkind|number|title|page\n"+
  "- kind: unit (a unit, chapter or part that has lessons listed under it), lesson, test (tests and quizzes), review, chapter (only when the page lists chapters with no lessons under them), or skip (front matter, supplies, glossary, answers).\n"+
  "- number: as printed (12, or 3.4). When lesson numbers start over in each chapter, write chapter.number, like 3.4.\n- title: as printed. page: the printed page number, or blank when there is none.\n"+
  "- If you can\u2019t read something, write ? for that part. Never guess and never fill in from a pattern.";
async function wvBkPhotos(input,more){
  const r=wvCls(), files=[].slice.call((input&&input.files)||[]); try{ input.value=""; }catch(e){} if(!r||!files.length||_wv.reading) return false; const b=wvBk(r), W=_wv;
  const say=function(m){ if(_wv!==W) return; W.reading=m; wvDraw(); };
  try{ const all=[]; let cut=false; for(let i=0;i<files.length;i+=6){ say("Reading "+(files.length>6?"pictures "+(i+1)+" to "+Math.min(files.length,i+6)+" of "+files.length:wvPl(files.length,"picture"))+"\u2026");
      const im=await Promise.all(files.slice(i,i+6).map(_cbShrinkImage)), a=await kitCapAsk(im.map(function(x){ return {type:"image",source:{type:"base64",media_type:"image/jpeg",data:x}}; }).concat([{type:"text",text:WV_READ}]),null,{raw:true,withStop:true,maxTokens:8000,job:"book-contents"});
      if(a.stop==="max_tokens") cut=true; all.push(a.text); }
    if(_wv!==W) return false; const got=wvBkRead(all.join("\n"),more&&b.list?b.raw:null);
    if(!got.list.some(function(x){ return x.k==="lesson"; })) throw new Error("We couldn\u2019t find any lessons in that picture. Try one closer up, or type it.");
    b.list=got.list; b.ut=got.ut; b.raw=got.raw; b.odd=got.odd; b.pics=(more?(b.pics||0):0)+files.length; if(!more) b.at=0; b.fix=null; W.reading=""; W.bopen=null; wvGo("c3"); if(cut){ W.msg="That was a lot at once, so the end may be missing. Check the last lesson, or add that page again."; wvDraw(); } return true; }
  catch(e){ if(_wv===W){ W.reading=""; W.msg=(e&&e.message)||"We couldn\u2019t read that one. Typing it always works."; wvDraw(); } return false; }
}
// the reader's lines → the book. Numbers stay as printed; the unit's name goes in front only when two lessons would share a name.
function wvBkRead(text,before){
  const raw=(before||[]).slice(), seen={}; raw.forEach(function(x){ seen[x.join("|")]=1; });
  String(text||"").split("\n").forEach(function(l){ const a=l.split("|").map(function(s){ return s.replace(/[\u0000-\u001f<>]/g,"").trim(); }); if(a.length<3||["unit","lesson","test","review","chapter"].indexOf(a[0].toLowerCase())<0) return; const x=[a[0].toLowerCase(),(a[1]||"").slice(0,12),(a[2]||"").slice(0,80),(a[3]||"").slice(0,8)], k=x.join("|"); if(seen[k]) return; seen[k]=1; raw.push(x); });   // the same line on two pictures counts once
  const only=!raw.some(function(x){ return x[0]==="lesson"; }), list=[], ut=[]; let u=-1; const odd=[];
  raw.forEach(function(x){ if(x[0]==="unit"){ ut.push(((/^\d/.test(x[1])?"Unit "+x[1]:"")+(x[2]&&x[2]!=="?"?(x[1]?" \u00B7 ":"")+x[2]:""))||"Unit "+(ut.length+1)); u++; return; } const k=x[0]==="chapter"?(only?"lesson":""):x[0]; if(!k) return; const w=x[0]==="chapter"?"Chapter ":k==="lesson"?"Lesson ":k==="test"?"Test ":"Review ";
    const e={k:k,u:Math.max(0,u),x:(x[1]&&x[1]!=="?")?(/^[\d.]+[a-z]?$/i.test(x[1])?w+x[1]:x[1]):(x[2]&&x[2]!=="?"?x[2].slice(0,30):w.trim()+" ?"),t:x[2]}; if(x[1]==="?"||x[2]==="?") e.q=1; list.push(e); });
  const by={}; list.forEach(function(e){ by[e.x]=(by[e.x]||0)+1; }); list.forEach(function(e){ if(by[e.x]>1&&ut.length>1) e.x="Unit "+(e.u+1)+" "+e.x; });
  const c={}; list.forEach(function(e){ c[e.x]=(c[e.x]||0)+1; if(c[e.x]>1) e.x+=" ("+c[e.x]+")"; });
  const N=raw.filter(function(x){ return x[0]==="lesson"&&/^\d+$/.test(x[1]); }).map(function(x){ return +x[1]; }); for(let i=1;i<N.length;i++) if(N[i]>N[i-1]+1&&N[i]-N[i-1]<60) for(let j=N[i-1]+1;j<N[i]&&odd.length<12;j++) if(N.indexOf(j)<0) odd.push(j);
  return {list:list,ut:ut,raw:raw,odd:odd};
}
function wvBkGroups(b){ const G=[]; b.list.forEach(function(e,i){ const u=b.ut.length?e.u:Math.floor(i/10); if(!G[u]) G[u]={u:u,rows:[]}; G[u].rows.push(i); }); return G.filter(Boolean); }
function wvBkOpen(u){ _wv.bopen=_wv.bopen===u?null:u; wvBk(wvCls()).fix=null; wvDraw(); }
function wvBkFix(i){ const b=wvBk(wvCls()); b.fix=b.fix===i?null:i; wvDraw(); }
function wvBkEdit(i,f,v){ const e=wvBk(wvCls()).list[i]; if(!e) return; if(f==="x"){ e.x=String(v).replace(/[\u0000-\u001f<>]/g,"").slice(0,40)||e.x; delete e.q; wvKeep(); return; } e.k=v; delete e.q; wvDraw(); }
function wvBkCut(i){ const b=wvBk(wvCls()); b.list.splice(i,1); b.fix=null; if(!b.list.length) b.list=null; if(!b.list){ wvGo("c2"); return; } wvDraw(); }
function wvBkClear(){ const b=wvBk(wvCls()); b.list=null; b.ut=[]; b.raw=null; b.at=0; b.odd=[]; wvGo("c2"); }
function wvPicBtn(lbl,more,main){ const off=!!_wv.reading; return '<label style="display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:10px;padding:8px 14px;border-radius:12px;box-sizing:border-box;cursor:pointer;'+WV_F+'font-size:14px;font-weight:800;'+(main?'background:#2B7A78;color:#fff':'border:1.5px solid #d1d5db;background:#fff;color:#374151')+'">'+lbl+'<input type="file" accept="image/*" multiple aria-label="'+lbl+'"'+(off?' disabled':'')+' onchange="wvBkPhotos(this,'+(more?'true':'false')+')" style="position:absolute;opacity:0;width:1px;height:1px"></label>'; }
// ── the four pages ──
function wvClsTop(r,extra){ return esc(cap(_wv.kid))+" \u00B7 "+esc(extra||wvSub(r.s)[2]); }
WV_VIEW.c1=function(){ const r=wvCls(); if(!r) return WV_VIEW.cls(); const K=wvKind(r), nm=esc(cap(_wv.kid)), m=r.mom==="none"?"none":"me";
  const how=r.mom==="required"?(r.ps?"start":"required"):r.mom;
  let h=svyH(esc(wvRowName(r)||"This class"),wvClsTop(r))+svyLabel("What kind is it?")+svyRow3([["book","A book","lessons in order"],["same","The same","each time"],["class","A class","at a set time"]].map(function(x){ return svyChoice(K===x[0],"wvKindSet('"+x[0]+"')",x[1],x[2]); }))+
    svyLabel("Who does it with "+nm+"?")+wvChips([wvChip(m==="me","wvMomSet('"+(m==="me"?r.ps?"start":r.mom:"required")+"')","Me"),wvChip(m==="none","wvMomSet('none')","On their own")]);
  if(m==="me") h+=wvBox(wvT("Do you need to be there?")+wvP("Your time is only held when you say so.")+[["required","The whole time","No other child gets you then"],["start","Just to start",wvStartMin(r)+" minutes, then you\u2019re free"],["maybe","Only if they\u2019re stuck","You can be with someone else"]].map(function(x){ return '<div style="margin-top:8px">'+svyPill(how===x[0],"wvMomSet('"+x[0]+"')",'<div style="text-align:left">'+x[1]+'<div style="font-size:12px;font-weight:500;opacity:.85">'+x[2]+'</div></div>',';width:100%;padding:10px 12px')+'</div>'; }).join(""),true);
  const d=wvDev(r), scr=d==="computer"?"computer":/ipad|phone/.test(d)?"ipad/phone":"no"; h+=svyLabel("Does it use a screen?")+svyRow3([["no","No"],["ipad/phone","Tablet"],["computer","Computer"]].map(function(x){ return svyChoice(scr===x[0],"wvDevSet('"+(x[0]==="no"?(/ipad|phone|computer/.test(wvSub(r.s)[5])?"paper":wvSub(r.s)[5]):x[0])+"')",x[1],""); }));
  if(K!=="book"){ h+=wvDaysHtml(wvRowDays(r),"wvRowDay("+r.i+",");
    if(K==="class") h+=svyLabel("Starts at")+'<input type="time" aria-label="Starts at" value="'+esc(ampmTo24(r.time))+'" onchange="wvField('+r.i+",'time',this.value)"+'" style="margin-top:8px;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px">';
    h+=wvMinsHtml(r.min,"wvField("+r.i+",'min',"); }
  h+='<div>'+wvLink("wvRowOff("+r.i+");wvGo('cls')","Take this class off",'#6b7280')+'</div>';
  return {top:"Curriculum",body:h,back:wvBtn("wvClsDone()","Back"),go:K==="book"?wvBtn("wvGo('c2')","Next",true):wvBtn("wvClsDone()","Done",true)}; };
WV_VIEW.c2=function(){ const r=wvCls(); if(!r) return WV_VIEW.cls(); const b=wvBk(r), nm=esc(cap(_wv.kid)), can=wvBkCan(), one=b.by==="own"?"in all":b.by;
  const box=function(id,lbl,f,ph){ return '<div style="flex:1 1 0;min-width:0">'+wvP(lbl)+wvIn(id,b[f],"wvBkType('"+f+"',this.value)",ph,f!=="word"&&f!=="per")+'</div>'; };
  let h=svyH("How is the book set up?",wvClsTop(r,wvRowName(r)));
  if(b.list) h+=wvBox(wvT(esc(wvBkSay(b)))+wvP("From "+wvPl(b.pics||1,"picture")+".")+'<div style="display:flex;gap:18px;flex-wrap:wrap">'+wvLink("wvGo('c3')","Look it over")+wvLink("wvBkClear()","Type it instead")+'</div>',true);
  else{ h+=wvBox('<div style="display:flex;gap:12px;align-items:center">'+wvIcon("\u{1F4F7}")+'<div style="flex:1 1 auto;min-width:0">'+wvT("Take a picture of the contents")+wvP(can?"We count the lessons, tests and reviews for you. More than one page is fine.":"Reading a picture isn\u2019t turned on for your family yet. Typing it works today.")+'</div></div>'+(can?(_wv.reading?'<div role="status" style="margin-top:10px;font-size:13px;font-weight:800;color:#2B7A78">'+esc(_wv.reading)+'</div>':wvPicBtn("Take a picture",false,true)):''),can);
    h+=svyLabel(can?"Or type it. It goes by":"It goes by")+wvChips(WV_BY.map(function(x){ return wvChip(b.by===x[0],"wvBkSet('by','"+x[0]+"')",x[1]); }));
    h+='<div style="display:flex;gap:10px;margin-top:8px">'+(b.by==="units"?box("wv-bu","How many units?","units","Units")+box("wv-bp","Lessons in each","per","7, or 7, 8, 6"):b.by==="pages"?box("wv-bn","How many pages?","n","Pages")+box("wv-bg","Pages a day","pg","A day"):b.by==="own"?box("wv-bw","What do you call one?","word","Chapter")+box("wv-bn","How many?","n","How many"):box("wv-bn","How many "+one+"?","n",one.charAt(0).toUpperCase()+one.slice(1)))+'</div>';
    if(b.by!=="weeks"&&b.by!=="pages"){ const U=b.by==="units", o=!U&&b.tst&&["5","10"].indexOf(String(b.tst))<0; h+=svyLabel("Is there a test?")+wvChips((U?[["","No"],["unit","After each unit"]]:[["","No"],["5","After every 5"],["10","After every 10"]]).map(function(x){ return wvChip(String(b.tst)===x[0]&&!b.oth,"wvBk(wvCls()).oth=false;wvBkSet('tst','"+x[0]+"')",x[1]); }).concat(U?[]:[wvChip(!!b.oth||o,"wvBk(wvCls()).oth=true;wvBkSet('tst','')","Other")]))+((b.oth||o)&&!U?'<div style="margin-top:8px">'+wvIn("wv-bt",b.tst,"wvBkType('tst',this.value)","After every how many?",true)+'</div>':''); } }
  h+='<div id="wv-bsum" style="font-size:13px;color:#2B7A78;margin-top:10px;min-height:18px">'+(b.list?"":wvBkSumHtml(b))+'</div>';
  h+='<div id="wv-batw"'+(wvBkCount(wvBkAll(b)).lesson>1?'':' style="display:none"')+'>'+svyLabel(nm+" is on")+'<select id="wv-bat" aria-label="'+nm+' is on" onchange="wvBk(wvCls()).at=+this.value;wvKeep()" style="margin-top:6px;width:100%;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;'+WV_F+'font-size:16px;font-weight:600;background:#fff;color:#1f2937">'+wvBkAtOpts(b)+'</select></div>';
  if(!wvcNbOn()) h+=wvLink("wvBkSkip()","I don\u2019t know yet. Just put it on the days",'#6b7280');
  return {top:"Curriculum",body:h,back:wvBtn("wvGo('"+(wvcNbOn()?"nb2":"c1")+"')","Back"),go:wvBtn("wvBkNext()","Next",true,!!_wv.reading)}; };
WV_VIEW.c3=function(){ const r=wvCls(), b=r&&wvBk(r); if(!b||!b.list) return WV_VIEW.c2(); const G=wvBkGroups(b), q=b.list.filter(function(e){ return e.q; }).length, last=b.list.filter(function(e){ return e.k==="lesson"; }).pop();
  let h=svyH("Did we read it right?","Nothing is saved until you say so.")+wvBox('<div style="font-family:\'Fraunces\',serif;font-size:18px;font-weight:700;color:#17252A">'+esc(wvBkSay(b))+'</div>'+wvP((b.ut.length>1?"In "+b.ut.length+" units, from ":"From ")+wvPl(b.pics||1,"picture")),true);
  if(b.odd&&b.odd.length) h+='<div role="alert" style="margin-top:10px;font-size:12.5px;font-weight:700;color:#b45309;line-height:1.45">We didn\u2019t see lesson '+esc(wvList(b.odd.map(String)))+'. Was a page left out?</div>';
  if(q) h+='<div style="margin-top:10px;font-size:12.5px;font-weight:700;color:#b45309;line-height:1.45">'+(q===1?"One line was":q+" lines were")+' hard to read. Look for the \u2753.</div>';
  h+=G.map(function(g){ const L=g.rows.map(function(i){ return b.list[i]; }), les=L.filter(function(e){ return e.k==="lesson"; }), rest=L.filter(function(e){ return e.k!=="lesson"; }), on=_wv.bopen===g.u||(G.length===1&&_wv.bopen==null), hard=L.some(function(e){ return e.q; });
    let c='<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT((hard?"\u2753 ":"")+esc(b.ut.length?b.ut[g.u]||"Before the first unit":les.length?les[0].x+" to "+les[les.length-1].x:"More"))+wvP((les.length?wvPl(les.length,"lesson"):"")+(les.length&&rest.length?", then ":"")+(rest.length?esc(wvBkSay({list:rest})):""))+'</div>'+wvLink("wvBkOpen("+g.u+")",on?"Close":"Open")+'</div>';
    if(on) c+=g.rows.map(function(i){ const e=b.list[i], f=b.fix===i; return '<div style="border-top:1px solid #e5e7eb;padding:2px 0"><div style="display:flex;gap:8px;align-items:center"><span style="flex:1 1 auto;min-width:0;font-size:13px;color:#374151">'+(e.q?"\u2753 ":"")+esc(e.x)+(e.t&&e.t!=="?"&&e.x.indexOf(e.t.slice(0,12))<0?" \u00B7 "+esc(e.t):"")+'</span>'+wvLink("wvBkFix("+i+")",f?"Done":"Fix")+'</div>'+
      (f?'<div style="padding-bottom:8px">'+wvIn("wv-bx"+i,e.x,"wvBkEdit("+i+",'x',this.value)","Name")+wvChips([["lesson","Lesson"],["test","Test"],["review","Review"]].map(function(x){ return wvChip(e.k===x[0],"wvBkEdit("+i+",'k','"+x[0]+"')",x[1]); }))+wvLink("wvBkCut("+i+")","Take this line off",'#6b7280')+'</div>':'')+'</div>'; }).join("");
    return wvBox(c,on); }).join("");
  if(last) h+=wvNote("The last lesson we found is <b>"+esc(last.x)+"</b>. Is that the end of the book?");
  h+=(_wv.reading?'<div role="status" style="margin-top:10px;font-size:13px;font-weight:800;color:#2B7A78">'+esc(_wv.reading)+'</div>':wvPicBtn("Add a page we missed",true))+wvLink("wvBkClear()","Type it instead",'#6b7280');
  return {top:"Curriculum",body:h,back:wvBtn("wvGo('c2')","Back"),go:wvBtn("wvBkNext()","Yes, that\u2019s it",true,!!_wv.reading)}; };
WV_VIEW.c4=function(){ const r=wvCls(), b=r&&wvBk(r); if(!b) return WV_VIEW.cls(); const k=_wv.kid, nm=esc(cap(k)), L=wvBkAll(b), c=wvBkCount(L), w=wvBkWhat(b), m=wvBkMax(b), us=[]; L.forEach(function(x){ if(x.k==="lesson"&&us.indexOf(x.u)<0) us.push(x.u); });
  let h=svyH(w==="week"?"How many days is a week\u2019s work?":w==="day of reading"?"How does it fit your week?":"How long does a "+esc(w)+" take?",wvClsTop(r,wvRowName(r))+" \u00B7 "+esc(wvBkSay(b)));
  if(b.by!=="pages"||b.list){ h+=svyLabel("Days for one "+esc(w))+wvChips([1,2,3,4,5].map(function(n){ return wvChip(!b.vary&&(b.d||1)===n,"wvBkSet('d',"+n+")",String(n)); }).concat(us.length>1?[wvChip(!!b.vary,"wvBkVary()","It changes")]:[]));
    if(b.vary) h+=wvBox(us.map(function(u){ return '<div style="display:flex;gap:8px;align-items:center"><span style="flex:1 1 auto;min-width:0;font-size:13px;font-weight:700;color:#374151">'+esc((b.list&&b.ut[u])||"Unit "+(u+1))+'</span>'+wvStepBtn("wvBkUnit("+u+",-1)","\u2212","Fewer days")+'<b style="min-width:52px;text-align:center;font-size:13px;color:#1f2937">'+wvPl(wvBkDays(b,u),"day")+'</b>'+wvStepBtn("wvBkUnit("+u+",1)","+","More days")+'</div>'; }).join("")); }
  const split=r.mom==="required"&&m>1;
  if(split){ const all=[]; for(let i=1;i<=m;i++) all.push(i); const part=!!wvBkMomDays(r); h+=wvBox(wvT("Which of those days need you?")+wvChips(all.map(function(n){ return wvChip(b.md.indexOf(n)>=0,"wvBkSet('md',"+n+")","Day "+n); }))+wvP(part?esc("Day "+wvList(b.md.filter(function(x){ return x<=m; }).map(String)))+" with you. The rest on their own.":"You\u2019re there every day of it.")); }
  h+=wvDaysHtml(wvRowDays(r),"wvRowDay("+r.i+",");
  if(split&&wvBkMomDays(r)) h+=wvMinsHtml(wvMm(r),"wvBkSet('mm',").replace("How long?","How long on a day with you?")+wvMinsHtml(wvOm(r),"wvBkSet('om',").replace("How long?","How long on the other days?"); else h+=wvMinsHtml(r.min,"wvField("+r.i+",'min',");
  if(c.test||c.review) h+=svyLabel(c.test&&c.review?"Tests and reviews":c.test?"Tests":"Reviews")+svyRow3([["own","On their own day"],["same","Same day as the "+(w==="week"?"work":"lesson")],["skip","Skip them"]].map(function(x){ return svyChoice(b.tm===x[0],"wvBkSet('tm','"+x[0]+"')",x[1],""); }));
  const seq=wvBkSeq(b), e=wvEnd(k,r,seq,b.goal), wk=Math.ceil(seq.length/Math.max(1,wvRowDays(r).filter(function(d){ return d!=="Sat"; }).length));
  let t='<div style="font-family:\'Fraunces\',serif;font-size:20px;font-weight:700;color:#17252A">'+wvPl(seq.length,"school day")+'</div>';
  if(e&&e.all) t+=wvP((b.goal?"":"About "+wvPl(wk,"week")+" of school. ")+nm+" would finish <b>"+esc(wvDay(e.last,true))+"</b>."+(b.goal&&e.last>b.goal?" That is after "+esc(wvDay(b.goal))+"."+wvBkFit(k,r):""));
  else t+=wvP("About "+wvPl(wk,"week")+" of school."+(e?" That is more than two years of days, so we can\u2019t give a date.":""));
  if(!b.goal&&!b.vary&&(b.by!=="pages"||b.list)) [b.d-1,b.d+1].forEach(function(n){ if(n<1||n>5) return; const s=wvBkSeq(Object.assign({},b,{d:n,du:{}})), x=wvEnd(k,r,s,""); if(x&&x.all) t+='<div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:#374151;padding:4px 0"><span>'+wvPl(n,"day")+' a '+esc(w)+'</span><b>'+esc(wvDay(x.last))+'</b></div>'; });
  t+=b.goalOn?'<label style="display:flex;align-items:center;gap:10px;font-size:12.5px;font-weight:700;color:#374151;margin-top:8px">Finish by <input type="date" value="'+esc(b.goal)+'" onchange="wvBkGoal(this.value)" style="min-height:44px;flex:1;min-width:0;padding:6px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px"></label>'+(b.goal&&e&&e.last<=b.goal?wvP("That is about "+esc(wvPl(e.tpw||wvRowDays(r).length,"day"))+" of it a week."):'')+wvLink("wvBkGoalOn(false)","No finish date",'#6b7280'):wvLink("wvBkGoalOn(true)","I want to finish by a date");
  h+=wvBox(t,true);
  const oth=wvKids().filter(function(x){ return x!==k&&!_wv.kids[x].rows.some(function(y){ return y.s===r.s&&wvRowName(y)===wvRowName(r); }); });
  if(!wvcNbOn()) h+='<div style="display:flex;flex-direction:column;align-items:flex-start;margin-top:6px">'+oth.slice(0,3).map(function(x){ return wvLink("wvBkToo('"+x+"')",esc(cap(x))+" uses this book too"); }).join("")+wvLink("wvBkShort()","Add a short daily part, like facts or flash cards")+'</div>';
  return {top:"Curriculum",body:h,back:wvBtn("wvGo('"+(b.list?"c3":"c2")+"')","Back"),go:wvBtn("wvClsDone()","Done",true)}; };
// WVBOOK_END
// WVPROG_START — one program for lots of subjects, set up once (Adrienne 2026-12-27, her go "Build in that order", part 2). Ten of the thirteen
//   programs tried on paper cover several subjects for several children; adding each one by hand took a class page for every child and subject.
//   One page: its name, what it covers, who does it, how they do it, and how it is counted. Next turns that into the same rows and family
//   classes the rest of set-up uses, so each can still be changed on its own page, and only what the program leaves out is left to ask.
//   how: "all" = one family lesson · "pages" = the family lesson, then each child's own pages on the same days (they carry no lesson number of
//   their own, so they can't drift from the lesson) · "each" = every child at their own place in the book.
//   _wv.progs = [{id,name,subs:[…],kids:[…],how,by:"weeks"|"lessons"|"none",n,at}]; a row or family class made here carries prog:<id> and ps:<subject>.
const WV_PSUB=[["bible","Bible"],["history","History"],["readaloud","Read-alouds"],["science","Science"],["reading","Reading"],["spelling","Spelling"],["grammar","Grammar"],["writing","Writing"],["math","Math"],["art","Art"],["music","Music"]];
function wvPg(){ return (_wv.progs||[]).filter(function(p){ return p.id===_wv.pg; })[0]||null; }
function wvPgAsk(){ return _wv.pask==null&&!(_wv.progs||[]).length&&!wvHas("curriculum")&&!wvKids().some(function(k){ return _wv.kids[k].rows.length; })&&!_wv.fam.length; }
function wvPgYes(v){ _wv.pask=v; if(v&&!wvPg()) wvPgAdd(); else if(v) wvDraw(); else wvPgNext(); }   // No goes straight on: nothing else is asked here
function wvPgAdd(){ if(!_wv.progs) _wv.progs=[]; const id="p"+(_wv.n++); _wv.progs.push({id:id,name:"",subs:[],kids:wvKids(),how:wvKids().length>1?"pages":"each",by:"weeks",n:"36",at:""}); _wv.pg=id; _wv.pask=true; wvGo("prog"); }
function wvPgShow(){ _wv.pshow=!_wv.pshow; wvDraw(); }
function wvPgOpen(id){ _wv.pg=id; wvGo("prog"); }
function wvPgSet(f,v){ const p=wvPg(); if(!p) return; if(f==="by"){ p.by=v; p.n=v==="weeks"?"36":""; p.at=""; } else p[f]=v; wvDraw(); }
function wvPgType(f,v){ const p=wvPg(); if(!p) return; p[f]=f==="name"?String(v).slice(0,40):String(v).replace(/\D/g,"").slice(0,3); if(_wv.msg) _wv.msg=""; wvKeep(); }
function wvPgSub(x){ const p=wvPg(); if(!p) return; const i=p.subs.indexOf(x); if(i>=0) p.subs.splice(i,1); else p.subs.push(x); wvDraw(); }
function wvPgKid(i){ const p=wvPg(), k=wvKids()[i]; if(!p||!k) return; const n=p.kids.indexOf(k); if(n>=0){ if(p.kids.length<2) return; p.kids.splice(n,1); } else p.kids=wvKids().filter(function(c){ return c===k||p.kids.indexOf(c)>=0; }); if(p.kids.length<2) p.how="each"; wvDraw(); }
function wvPgOff(){ const p=wvPg(); if(!p) return; wvPgClear(p,function(){ return false; }); _wv.progs=_wv.progs.filter(function(x){ return x!==p; }); _wv.pg=""; if(!_wv.progs.length) _wv.pask=null; wvGo("cls"); }
function wvPgClear(p,keep){ wvKids().forEach(function(k){ _wv.kids[k].rows=_wv.kids[k].rows.filter(function(r){ return r.prog!==p.id||keep(r,k); }); }); _wv.fam=_wv.fam.filter(function(f){ return f.prog!==p.id||keep(f,""); }); }
function wvPgBad(p){ if(!String(p.name||"").trim()) return "What is it called?"; if(!p.subs.length) return "Tap what it covers."; if(p.by!=="none"&&!wvNum(p.n)) return "How many "+p.by+"?"; if(wvNum(p.at)>wvNum(p.n)&&p.by!=="none") return "It has "+wvNum(p.n)+" "+p.by+", so you can\u2019t be on "+wvNum(p.at)+"."; return ""; }
function wvPgBk(p,ds){ if(p.by==="none") return null; const w=p.by==="weeks", d=w?Math.max(1,Math.min(5,ds.length)):1; return {set:true,by:p.by,n:String(wvNum(p.n)),word:"",units:"",per:"",pg:"",tst:"",list:null,ut:[],at:Math.max(0,(wvNum(p.at)||1)-1),d:d,du:{},md:[1,2,3,4,5].slice(0,d),mm:0,om:0,tm:"own",goal:""}; }
function wvPgName(p,x,own){ const w=WV_PSUB.filter(function(y){ return y[0]===x; })[0][1]; return (String(p.name).trim()+" "+(x==="readaloud"?"read-aloud":w)+(own?" pages":"")).slice(0,60); }
// the program → rows and family classes. Its own answers win; what she changed on a class's page (days, minutes, who) stays.
function wvPgNext(){
  if(!_wv.pask){ wvGo("cls"); return; } const p=wvPg(); if(!p){ wvGo("cls"); return; } const bad=wvPgBad(p); if(bad){ _wv.msg=bad; wvDraw(); return; }
  const two=p.kids.length>1, how=two?p.how:"each", fam=how!=="each", want={}; p.subs.forEach(function(x){ if(fam) want["|"+x]=1; if(how!=="all") p.kids.forEach(function(k){ if(!(how==="pages"&&x==="readaloud")) want[k+"|"+x]=1; }); });
  wvPgClear(p,function(r,k){ return !!want[k+"|"+r.px]&&r.phow===how; });
  p.subs.forEach(function(x){ const sk=WV_SUBJ.some(function(y){ return y[0]===x; })?x:"other";
    if(fam){ let f=_wv.fam.filter(function(y){ return y.prog===p.id&&y.px===x; })[0]; if(!f){ f={base:"Other",days:null,min:sk==="other"?30:wvSub(sk)[4],tot:"",at:"",prog:p.id,px:x,phow:how}; _wv.fam.push(f); } f.name=wvPgName(p,x); f.kids=p.kids.slice(); f.bk=wvPgBk(p,f.days||_wv.days); }
    if(how!=="all") p.kids.forEach(function(k){ if(!want[k+"|"+x]) return; const d=_wv.kids[k]; let r=d.rows.filter(function(y){ return y.prog===p.id&&y.px===x; })[0];
      if(!r){ r={i:_wv.n++,s:sk,name:"",tot:"",at:"",days:null,min:how==="pages"?15:sk==="other"?20:wvMin(k,sk),mom:how==="pages"?(wvYoung(k)?"required":"maybe"):wvMom(k,sk),kind:"",time:"",prog:p.id,px:x,phow:how}; if(how==="pages"){ r.k="same"; r.minSet=true; } d.rows=d.rows.filter(function(y){ return y.s!==sk||y.name||y.tot||y.bk||y.prog||sk==="other"; }); d.rows.push(r); }
      r.name=wvPgName(p,x,how==="pages"); if(how==="each"){ const old=r.bk; r.bk=wvPgBk(p,wvRowDays(r)); if(r.bk&&old&&old.by===r.bk.by&&old.at) r.bk.at=old.at; } }); });
  if(how==="pages"&&_wv.famAt==="lunch"&&!_wv.famSet) _wv.famAt="first";   // the lesson before the pages
  _wv.kid=wvKids()[0]||""; _wv.open=""; wvGo("cls");
}
function wvPages(){ return _wv.fam.some(function(f){ return f.phow==="pages"; }); }
function wvPgWords(p){ const a=p.subs.map(function(x){ return WV_PSUB.filter(function(y){ return y[0]===x; })[0][1]; }), two=p.kids.length>1; return wvList(a)+(p.by==="none"?"":" \u00B7 "+wvPl(wvNum(p.n),p.by.slice(0,-1)))+(two?" \u00B7 "+(p.how==="all"?"all together":p.how==="pages"?"together, then their own pages":"each at their own place"):""); }
function wvPgBoxes(k){ return (_wv.progs||[]).filter(function(p){ return p.subs.length&&p.kids.indexOf(k)>=0; }).map(function(p){ return '<div class="wv-prog">'+wvBox('<div style="display:flex;gap:12px;align-items:center">'+wvIcon("\u{1F4DA}")+'<div style="flex:1 1 auto;min-width:0">'+wvT(esc(p.name))+wvP(esc(wvPgWords(p)))+'</div>'+wvLink("wvPgOpen('"+p.id+"')","Change")+'</div>',true)+'</div>'; }).join(""); }
WV_VIEW.prog=function(){ const yes=_wv.pask===true, p=yes&&wvPg(), ks=wvKids();
  let h=svyH("One program for lots of subjects?","Then you only set it up once.")+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'+svyPill(_wv.pask===false,"wvPgYes(false)","No, one at a time")+svyPill(yes,"wvPgYes(true)","Yes")+'</div>';
  if(p){ h+=svyLabel("Which one?")+'<div style="margin-top:6px">'+wvIn("wv-pn",p.name,"wvPgType('name',this.value)","Type its name")+'</div>'+
    svyLabel("What does it cover?")+wvChips(WV_PSUB.map(function(x){ return wvChip(p.subs.indexOf(x[0])>=0,"wvPgSub('"+x[0]+"')",x[1]); }));
    if(ks.length>1) h+=svyLabel("Who does it?")+wvChips(ks.map(function(k,i){ return wvChip(p.kids.indexOf(k)>=0,"wvPgKid("+i+")",esc(cap(k))); }));
    if(p.kids.length>1) h+=svyLabel("How do they do it?")+[["all","All together","One lesson for everyone"],["pages","Together, then their own pages","Everyone stays on the same lesson"],["each","Each on their own","Their own place in the book"]].map(function(x){ return '<div style="margin-top:8px">'+svyPill(p.how===x[0],"wvPgSet('how','"+x[0]+"')",'<div style="text-align:left">'+x[1]+'<div style="font-size:12px;font-weight:500;opacity:.85">'+x[2]+'</div></div>',';width:100%;padding:10px 12px')+'</div>'; }).join("");
    h+=svyLabel("It goes by")+svyRow3([["weeks","Weeks","36 is usual"],["lessons","Lessons","the same count each"],["none","No count","just the days"]].map(function(x){ return svyChoice(p.by===x[0],"wvPgSet('by','"+x[0]+"')",x[1],x[2]); }));
    if(p.by!=="none") h+='<div style="display:flex;gap:10px;margin-top:8px"><div style="flex:1 1 0;min-width:0">'+wvP("How many "+p.by+"?")+wvIn("wv-pc",p.n,"wvPgType('n',this.value)","How many",true)+'</div><div style="flex:1 1 0;min-width:0">'+wvP("You are on "+p.by.slice(0,-1))+wvIn("wv-pa",p.at,"wvPgType('at',this.value)","1",true)+'</div></div>';
    h+=wvNote("Next we only ask about what it leaves out, like math.")+(p.subs.length?wvLink("wvPgOff()","Take this program off",'#6b7280'):''); }
  return {top:"Curriculum",body:h,back:wvBtn("wvGo('plan')","Back"),go:_wv.pask==null?"":wvBtn("wvPgNext()","Next",true)}; };
// WVPROG_END
// WVLIFE_START — each child's week (Adrienne 2026-12-27, her go "Build in that order", part 3; drawing 13). The school week asks what
// everyone has: days, hours, lunch. Everything else is behind "Does any of this fit you?": a page or a line shows only for what she taps,
// so a family with one plain week answers nothing more. Every answer lands in a store the planner already reads:
//   lunch, one shorter day → config/rules/schoolDay · work left over → config/rules/saturdayOverflow (a new family starts on "next week": Adrienne 2026-12-28, "Do it Saturday" surprised a mom) · longest day → curriculum/dayCap/<kid>
//   Mom busy, a child's own hours or days, soccer, speech → config/rules/schoolDay/away/<id> (MOMAWAY) · who teaches then → config/helpers/<id>
//   checks their work → curriculum/momVerifyKid/<kid> + the class's momVerify · who goes first → config/momLoop/order, startMode
const WV_FULL={Mon:"Monday",Tue:"Tuesday",Wed:"Wednesday",Thu:"Thursday",Fri:"Friday",Sat:"Saturday"};
const WV_BUSY=[["work","I work","mom"],["nap","Baby\u2019s nap","mom"],["sport","Sports","act"],["lesson","Lessons","act"],["therapy","Therapy","act"],["other","Other",""]];
function wvWk(){ if(_wv.wk) return _wv.wk; const sd=(((typeof rulesData!=="undefined"&&rulesData)||{}).schoolDay)||{}, ls=sd.lunchStart||"1:00 PM", n=toMin(sd.lunchEnd||"2:00 PM")-toMin(ls);
  return _wv.wk={ls:ls,lm:n>0?n:60,on:{},one:{day:"",end:"12:00 PM"},left:(((typeof rulesData!=="undefined"&&rulesData)||{}).saturdayOverflow===true)?"sat":"next",kids:{},busy:[],chk:{},order:mlOrder().slice(),mode:"carry"}; }
function wvWkSet(f,v){ const w=wvWk(); if(f==="ls"){ const t=to12h(v); if(!t) return; w.ls=t; } else if(f==="lm") w.lm=v; else w[f]=v; wvDraw(); }
function wvWkOn(x){ const w=wvWk(), ks=wvKids(); if(w.on[x]) delete w.on[x]; else w.on[x]=1;
  if(x==="one"&&w.on.one&&!w.one.day) w.one.day=_wv.days[_wv.days.length-1];
  if(x==="mom"){ if(w.on.mom){ if(!w.busy.some(function(b){ return b.mom; })) wvBzAdd("work",true); } else w.busy=w.busy.filter(function(b){ return !b.mom||b.kids.length&&b.act; }); }
  if(x==="act"){ if(w.on.act){ if(!w.busy.some(function(b){ return b.act; })) wvBzAdd("sport",true); } else w.busy=w.busy.filter(function(b){ return !b.act; }); }
  if(x==="co"&&w.on.co&&!(w.co||[]).length) wvCoNew();
  if(x==="kid"&&w.on.kid&&!Object.keys(w.kids).length&&ks.length) _wv.open="k0";
  wvDraw(); }
function wvOne(f,v){ const o=wvWk().one; if(f==="day") o.day=v; else { const t=to12h(v); if(t) o.end=t; } wvDraw(); }
function wvChk(i){ const k=wvKids()[i], c=wvWk().chk; if(!k) return; if(c[k]) delete c[k]; else c[k]=1; wvDraw(); }
function wvFirst(i){ const o=wvWk().order; if(i>0&&o[i]){ const k=o.splice(i,1)[0]; o.splice(i-1,0,k); wvDraw(); } }
// ── one child's own days and hours ──
function wvKw(k){ const w=wvWk(), x=w.kids[k]; return (w.on.kid&&x)?x:null; }
function wvKwOpen(i){ const k=wvKids()[i], w=wvWk(), id="k"+i; if(!k) return; if(_wv.open!==id&&!w.kids[k]) w.kids[k]={days:null,s:"",e:"",cap:0}; _wv.open=_wv.open===id?"":id; wvDraw(); }
function wvKwDay(i,x){ const k=wvKids()[i], d=WV_DAYS[x]; if(!k||!d||_wv.days.indexOf(d)<0) return; const w=wvWk(); if(!w.kids[k]) w.kids[k]={days:null,s:"",e:"",cap:0}; const o=w.kids[k], a=wvKidDays(k).slice(), n=a.indexOf(d); if(n>=0){ if(a.length<2) return; a.splice(n,1); } else a.push(d);
  o.days=a.length===_wv.days.length?null:WV_DAYS.filter(function(y){ return a.indexOf(y)>=0; }); _wv.kids[k].rows.forEach(function(r){ if(!r.days) wvWeekDays(r.bk,wvKidDays(k)); }); wvDraw(); }
function wvKwSet(i,f,v){ const k=wvKids()[i], w=wvWk(); if(!k) return; if(!w.kids[k]) w.kids[k]={days:null,s:"",e:"",cap:0}; const o=w.kids[k]; if(f==="cap") o.cap=o.cap===v?0:v; else { const t=to12h(v); if(!t) return; o[f]=t===(f==="s"?_wv.s:_wv.e)?"":t; } wvDraw(); }
function wvKidDays(k){ const o=wvKw(k), a=o&&o.days?_wv.days.filter(function(d){ return o.days.indexOf(d)>=0; }):[]; return a.length?a:_wv.days; }
function wvKidOf(r){ return wvKids().filter(function(k){ return _wv.kids[k].rows.indexOf(r)>=0; })[0]||""; }
function wvKwWords(k){ const o=wvKw(k), a=[]; if(!o) return "Same as everyone"; if(o.days) a.push(wvDayWords(wvKidDays(k))); if(o.s||o.e) a.push((o.s||_wv.s)+" to "+(o.e||_wv.e)); if(o.cap) a.push("up to "+wvHm(o.cap)+" a day"); return a.length?a.join(" \u00B7 "):"Same as everyone"; }
// ── something every week: Mom's job, a nap, soccer, speech ──
function wvBz(){ return wvWk().busy; }
function wvBzAdd(t,quiet){ const w=wvWk(), x=WV_BUSY.filter(function(b){ return b[0]===t; })[0]; if(!x) return; const mom=x[2]==="mom", ks=wvKids();
  const b={i:_wv.n++,t:t,mom:mom,act:x[2]==="act",label:t==="work"?"Work":t==="other"?"":x[1],days:[],s:mom?"1:00 PM":"3:30 PM",e:mom?"4:00 PM":"4:30 PM",kids:(!mom&&ks.length===1)?ks.slice():[],teach:""}; w.busy.push(b); if(quiet!==true){ _wv.open="b"+b.i; wvDraw(); } else _wv.open="b"+b.i; }
function wvBzOf(i){ return wvBz().filter(function(b){ return b.i===i; })[0]||null; }
function wvBzSet(i,f,v){ const b=wvBzOf(i); if(!b) return; if(f==="label"){ b.label=String(v).slice(0,40); if(_wv.msg){ _wv.msg=""; wvDraw(); } return; } if(f==="teach"){ b.teach=String(v).slice(0,40); return; }
  if(f==="s"||f==="e"){ const t=to12h(v); if(!t) return; b[f]=t; } else b[f]=v; if(f==="brk"&&!v) b.kids=[]; if(f==="can"&&!v) b.teach=""; wvDraw(); }
function wvBzDay(i,x){ const b=wvBzOf(i), d=WV_DAYS[x]; if(!b||!d) return; const n=b.days.indexOf(d); if(n>=0) b.days.splice(n,1); else b.days.push(d); b.days=WV_DAYS.filter(function(y){ return b.days.indexOf(y)>=0; }); wvDraw(); }
function wvBzKid(i,x){ const b=wvBzOf(i), k=wvKids()[x]; if(!b||!k) return; const n=b.kids.indexOf(k); if(n>=0) b.kids.splice(n,1); else b.kids.push(k); b.kids=wvKids().filter(function(c){ return b.kids.indexOf(c)>=0; }); wvDraw(); }
function wvBzOff(i){ const w=wvWk(); w.busy=w.busy.filter(function(b){ return b.i!==i; }); _wv.open=""; wvDraw(); }
function wvBzBad(b){ return !String(b.label||"").trim()?"What is it called?":!b.days.length?"Which days?":toMin(b.e)<=toMin(b.s)?"The end needs to be after the start.":(!b.mom&&!b.kids.length)?"Who goes?":""; }
function wvBzWords(b){ const who=b.mom&&!b.act?(b.t==="nap"?"":"You"):wvList(b.kids.map(cap).concat(b.mom?["you"]:[])); return (who?esc(who)+" \u00B7 ":"")+wvBzDays(b.days)+", "+esc(b.s)+" to "+esc(b.e); }
function wvBzDays(ds){ const t=wvDayWords(ds); return t===ds.join(" ")?wvList(ds):t; }
function wvBzAfter(b){ return toMin(b.s)>=toMin(_wv.e)||toMin(b.e)<=toMin(_wv.s); }
function wvBzLive(){ const w=wvWk(); return w.busy.filter(function(b){ return (w.on.mom||w.on.act)&&!wvBzBad(b); }); }
// ── the pages: only the ones she tapped ──
function wvLifePages(){ const w=wvWk(), a=["week"]; if(w.on.kid&&wvKids().length>1) a.push("each"); if(w.on.mom||w.on.act) a.push("busy"); return a.concat(wvCoPages()); }
function wvLifeFoot(s){ const P=wvLifePages(), i=P.indexOf(s), nx=P[i+1], cu=(_wv.part||"curriculum")==="curriculum";
  return {back:i>0?wvBtn("wvLifeGo('"+P[i-1]+"')","Back"):cu?wvBtn("wvGo('fam')","Back"):wvBtn("wvKidPart("+(wvKids().length-1)+")","Back"),go:nx?wvBtn("wvLifeNext('"+nx+"')","Next",true):wvBtn("wvLifeNext('')",_wv.busy?"Laying it out\u2026":"Save and start",true,_wv.busy)}; }
function wvLifeBad(){ if(!wvAskWeek()||!_wv.wk) return null; const w=wvWk(); if(toMin(_wv.e)<=toMin(_wv.s)) return {scr:"week",msg:"School needs to end after it starts."};
  if(w.on.one&&w.one.day&&toMin(w.one.end)<=toMin(_wv.s)) return {scr:"week",msg:WV_FULL[w.one.day]+" needs to end after school starts."};
  if(w.on.kid){ let out=null; wvKids().forEach(function(k,i){ const o=wvKw(k); if(!out&&o&&toMin(o.e||_wv.e)<=toMin(o.s||_wv.s)) out={scr:"each",id:"k"+i,msg:cap(k)+"\u2019s day needs to end after it starts."}; }); if(out) return out; }
  if(w.on.mom||w.on.act){ const b=w.busy.filter(wvBzBad)[0]; if(b) return {scr:"busy",id:"b"+b.i,msg:wvBzBad(b)}; } let cb=null; wvCos().forEach(function(c,x){ const q=cb?null:wvCoBad(c); if(q) cb={scr:q.p+":"+x,id:q.id,msg:q.m}; }); return cb; }
function wvLifeAt(){ return /^co[134]$/.test(_wv.scr)?_wv.scr+":"+(_wv.co||0):_wv.scr; }
function wvLifeGo(p){ const q=String(p).split(":"); if(q[1]!=null){ _wv.co=+q[1]; _wv.cd=null; } wvGo(q[0]); }
function wvLifeTo(b){ if(b.id) _wv.open=b.id; const q=String(b.scr).split(":"); if(q[1]!=null) _wv.co=+q[1]; _wv.scr=q[0]; _wv.msg=b.msg; wvDraw(); }
function wvLifeNext(nx){ const P=wvLifePages(), b=wvLifeBad(); if(b&&(P.indexOf(b.scr)<=P.indexOf(wvLifeAt()))){ wvLifeTo(b); return; } _wv.open=""; if(nx){ if(nx==="busy"){ const f=wvBz().filter(wvBzBad)[0]; if(f) _wv.open="b"+f.i; } wvLifeGo(nx); if(_wv.scr==="co4"){ const p=wvCo().bills.filter(wvBlBad)[0]; if(p){ _wv.open="p"+p.i; wvDraw(); } } } else wvSave(); }
function wvTimeIn(lbl,val,set){ return '<label style="flex:1 1 0;min-width:0;font-size:12px;font-weight:700;color:#374151">'+lbl+'<input type="time" value="'+esc(ampmTo24(val))+'" onchange="'+set+'" style="display:block;margin-top:4px;width:100%;box-sizing:border-box;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px"></label>'; }
function wvTwo(a,b){ return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+a+b+'</div>'; }
function wvWeekMore(){   // under the hours: what fits this family, and a line for each one that needs no page of its own
  const w=wvWk(), ks=wvKids(), many=ks.length>1, sat=_wv.days.indexOf("Sat")>=0, last=_wv.days[_wv.days.length-1];
  const Q=[["one","One day ends early"],["mom",wvParentWord()],["act","Someone has sports, lessons or therapy"]].concat(many?[["kid","A child has a different week"],["go","Who goes with me first"]]:[]).concat([["chk","I check their work before it counts"],["co","We go to a co-op"]]);
  let h=sat?"":svyLabel("Work left over on "+WV_FULL[last])+wvTwo(svyPill(w.left==="sat","wvWkSet('left','sat')","Do it Saturday"),svyPill(w.left==="next","wvWkSet('left','next')","Move it to next week"));
  h+=wvOffHtml()+svyLabel("Does any of this fit you?")+wvP("Tap what does. Leave the rest.")+wvChips(Q.map(function(q){ return wvChip(!!w.on[q[0]],"wvWkOn('"+q[0]+"')",q[1]); }));
  if(w.on.one) h+=wvBox(wvT("Which day ends early?")+wvChips(_wv.days.map(function(d){ return wvChip(w.one.day===d,"wvOne('day','"+d+"')",d); }))+'<div style="display:flex;gap:10px;margin-top:10px">'+wvTimeIn("School ends at",w.one.end,"wvOne('end',this.value)")+'</div>',true);
  if(w.on.go&&many) h+=wvBox(wvT("Who goes with you first?")+w.order.map(function(k,i){ return '<div style="display:flex;align-items:center;gap:10px;margin-top:6px"><div style="flex:1 1 auto;font-size:14px;font-weight:700;color:#1f2937">'+(i+1)+". "+esc(cap(k))+'</div>'+(i?wvBtn("wvFirst("+i+")","\u2191 Sooner"):'')+'</div>'; }).join("")+
    svyLabel("Each morning")+wvTwo(svyPill(w.mode==="carry","wvWkSet('mode','carry')","Pick up where we stopped"),svyPill(w.mode==="first","wvWkSet('mode','first')",esc(cap(w.order[0]||""))+" first every day"))+wvP("A child who is behind on work with you is offered first."),true);
  if(w.on.chk) h+=wvBox(wvT("Whose work do you check?")+wvChips(ks.map(function(k,i){ return wvChip(!!w.chk[k],"wvChk("+i+")",esc(cap(k))); }))+wvP("It counts as done once you say so."),true);
  return h; }
function wvParentWord(){ return "I work, or I\u2019m busy some hours"; }
const WV_LIFE_VIEW={
  // ── a child on a different week ──
  each:function(){ const w=wvWk(); let h=svyH("Who has a different week?","Leave the others alone. They follow the family\u2019s week.");
    wvKids().forEach(function(k,i){ const id="k"+i, open=_wv.open===id, o=wvKw(k)||{};
      let c='<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT(esc(cap(k)))+wvP(esc(wvKwWords(k)))+'</div>'+wvLink("wvKwOpen("+i+")",open?"Done":"Change")+'</div>';
      if(open) c+=svyLabel("Home for school")+wvChips(WV_DAYS.map(function(d,x){ return _wv.days.indexOf(d)<0?"":wvChip(wvKidDays(k).indexOf(d)>=0,"wvKwDay("+i+","+x+")",d); }))+
        '<div style="display:flex;gap:10px;margin-top:12px">'+wvTimeIn("Starts",o.s||_wv.s,"wvKwSet("+i+",'s',this.value)")+wvTimeIn("Ends",o.e||_wv.e,"wvKwSet("+i+",'e',this.value)")+'</div>'+
        svyLabel("Most school in one day")+wvChips([60,120,180,240].map(function(m){ return wvChip(o.cap===m,"wvKwSet("+i+",'cap',"+m+")",m===60?"1 hour":m/60+" hours"); }))+wvP("Leave it blank for no limit.");
      h+=wvBox(c,open); });
    return Object.assign({top:"Your school week",body:h},wvLifeFoot("each")); },
  // ── busy every week ──
  busy:function(){ const w=wvWk(), ks=wvKids(), m=w.on.mom, a=w.on.act; let h=svyH(m&&a?"What happens every week?":m?"When are you not free?":"What do they go to?",m&&a?"School is planned around it.":m?"We never plan a lesson with you then. Everyone else keeps working.":"No school is planned for them then.");
    w.busy.forEach(function(b){ const id="b"+b.i, open=_wv.open===id, bad=wvBzBad(b);
      let c='<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+(open?wvIn("wv-b"+b.i,b.label,"wvBzSet("+b.i+",'label',this.value)","What is it? Soccer, speech\u2026"):wvT(esc(b.label||"Something every week")))+'</div>'+wvLink("wvOpenRow('"+id+"')",open?"Done":"Change")+'</div>';
      if(!open) c+='<div style="font-size:12.5px;color:'+(bad?'#b45309':'#6b7280')+';line-height:1.45;margin-top:3px">'+(bad?esc(bad):wvBzWords(b))+'</div>';
      else { if(!(b.mom&&!b.act)) c+=svyLabel("Who goes?")+wvChips(ks.map(function(k,x){ return wvChip(b.kids.indexOf(k)>=0,"wvBzKid("+b.i+","+x+")",esc(cap(k))); }));
        c+=svyLabel("Days")+wvChips(WV_DAYS.map(function(d,x){ return wvChip(b.days.indexOf(d)>=0,"wvBzDay("+b.i+","+x+")",d); }))+'<div style="display:flex;gap:10px;margin-top:12px">'+wvTimeIn("From",b.s,"wvBzSet("+b.i+",'s',this.value)")+wvTimeIn("Until",b.e,"wvBzSet("+b.i+",'e',this.value)")+'</div>';
        if(b.days.length&&wvBzAfter(b)) c+=wvP("That is outside school hours, so your lessons stay as they are.");
        else { if(b.mom&&!b.act&&b.t!=="nap") c+=svyLabel("Do the children do school then?")+wvTwo(svyPill(!b.brk,"wvBzSet("+b.i+",'brk',false)","Yes, on their own"),svyPill(!!b.brk,"wvBzSet("+b.i+",'brk',true)",ks.length>1?"Some take a break":"No, a break"))+
            (b.brk?(ks.length>1?wvP("Who takes a break?"):"")+wvChips(ks.map(function(k,x){ return wvChip(b.kids.indexOf(k)>=0,"wvBzKid("+b.i+","+x+")",esc(cap(k))); })):"")+
            svyLabel("Can someone else teach then?")+wvTwo(svyPill(!b.can,"wvBzSet("+b.i+",'can',false)","No"),svyPill(!!b.can,"wvBzSet("+b.i+",'can',true)","Yes"))+
            (b.can?'<div style="margin-top:8px">'+wvIn("wv-t"+b.i,b.teach,"wvBzSet("+b.i+",'teach',this.value)","Dad, Grandma, a sitter\u2026")+'</div>'+wvP("Lessons that need you can go to them then. They tap \u201CI\u2019m here\u201D when they come."):"");
          if(b.act) c+=svyLabel("Are you with them?")+wvTwo(svyPill(b.mom,"wvBzSet("+b.i+",'mom',true)","Yes, I take them"),svyPill(!b.mom,"wvBzSet("+b.i+",'mom',false)","No")); }
        c+='<div style="margin-top:8px">'+wvLink("wvBzOff("+b.i+")","Take it off","#6b7280")+'</div>'; }
      h+=wvBox(c,open); });
    h+=svyLabel(w.busy.length?"Anything else?":"Tap one")+wvChips(WV_BUSY.filter(function(x){ return x[2]===""||(x[2]==="mom"?m:a); }).map(function(x){ return wvChip(false,"wvBzAdd('"+x[0]+"')","\uFF0B "+x[1]); }))+wvMomFit();
    return Object.assign({top:"Your school week",body:h},wvLifeFoot("busy")); }
};
// ── does it fit? minutes free between two times, with lunch and what is busy taken out ──
function wvFree(day,who){ const w=wvWk(), k=who!=="mom"?wvKw(who):null, on=w.on.mom||w.on.act; let s=toMin(_wv.s), e=toMin(_wv.e); if(w.on.one&&w.one.day===day) e=Math.min(e,toMin(w.one.end)); if(k){ if(k.s) s=Math.max(s,toMin(k.s)); if(k.e) e=Math.min(e,toMin(k.e)); }
  const ls=toMin(w.ls), cut=[[ls,ls+w.lm]]; if(on) w.busy.forEach(function(b){ if(!wvBzBad(b)&&b.days.indexOf(day)>=0&&(who==="mom"?b.mom:b.kids.indexOf(who)>=0)) cut.push([toMin(b.s),toMin(b.e)]); });
  let n=0; for(let t=s;t<e;t+=5) if(!cut.some(function(c){ return t>=c[0]&&t<c[1]; })) n+=5; return (k&&k.cap)?Math.min(n,k.cap):n; }
function wvMomMin(r){ if(r.mom!=="required") return 0; return r.ps?Math.min(r.min,wvStartMin(r)):wvBkOn(r)?(wvBkMin(r).mom||r.min):r.min; }
function wvMomFit(){ let worst=null; _wv.days.forEach(function(d){ let need=0; wvKids().forEach(function(k){ _wv.kids[k].rows.forEach(function(r){ if(wvRowDays(r).indexOf(d)>=0) need+=wvMomMin(r); }); }); const free=wvFree(d,"mom"); if(need>free&&(!worst||need-free>worst.need-worst.free)) worst={d:d,need:need,free:free}; });
  if(!worst) return ""; const help=wvBzLive().some(function(b){ return b.mom&&b.can&&b.teach&&b.days.indexOf(worst.d)>=0; }); if(help) return "";
  return '<div style="font-size:12.5px;color:#b45309;line-height:1.45;margin-top:12px">On '+WV_FULL[worst.d]+', lessons that need you come to '+wvHm(worst.need)+' and you have '+(worst.free>0?wvHm(worst.free):"no time")+' free. Some won\u2019t fit that day. You can shorten one, say you\u2019re needed \u201COnly if they\u2019re stuck\u201D, or have someone else teach.</div>'; }
// ── what it writes ──
function wvLifeAway(){ const w=wvWk(), out=[], full=function(ds){ return ds.map(function(d){ return WV_FULL[d].toLowerCase(); }); };
  wvBzLive().forEach(function(b){ const who=(b.mom?["mom"]:[]).concat(b.kids); if(who.length) out.push({who:who,days:full(b.days),start:b.s,end:b.e,label:String(b.label).trim()}); });
  if(w.on.kid&&wvKids().length>1) wvKids().forEach(function(k){ const o=wvKw(k); if(!o) return; const home=wvKidDays(k), off=_wv.days.filter(function(d){ return home.indexOf(d)<0; });
    if(off.length) out.push({who:[k],days:full(off),start:_wv.s,end:_wv.e,label:cap(k)+" is not home"});
    if(o.s&&toMin(o.s)>toMin(_wv.s)) out.push({who:[k],days:full(home),start:_wv.s,end:o.s,label:cap(k)+" starts later"});
    if(o.e&&toMin(o.e)<toMin(_wv.e)) out.push({who:[k],days:full(home),start:o.e,end:_wv.e,label:cap(k)+" is done early"}); });
  return out; }
function wvSaveLife(){ wvSaveCal(); if(!_wv.wk) return; const w=wvWk(), sd=rulesData.schoolDay, up={}, le=fromMin(toMin(w.ls)+w.lm);
  if(w.ls!==(sd.lunchStart||"1:00 PM")||le!==(sd.lunchEnd||"2:00 PM")){ sd.lunchStart=up.lunchStart=w.ls; sd.lunchEnd=up.lunchEnd=le; }
  if(w.on.one&&w.one.day){ const d=WV_FULL[w.one.day].toLowerCase(); if(!sd.overrides) sd.overrides={}; const o=sd.overrides[d]=Object.assign({},sd.overrides[d],{start:(sd.overrides[d]||{}).start||_wv.s,end:w.one.end}); up["overrides/"+d+"/start"]=o.start; up["overrides/"+d+"/end"]=o.end; }
  const A=wvLifeAway(); if(A.length){ if(!sd.away) sd.away={}; let n=1; A.forEach(function(r){ while(sd.away["a"+n]) n++; sd.away["a"+n]=r; up["away/a"+n]=r; }); }
  if(Object.keys(up).length) db.ref("config/rules/schoolDay").update(up);
  if(_wv.days.indexOf("Sat")<0&&(rulesData.saturdayOverflow!==false)!==(w.left==="sat")){ rulesData.saturdayOverflow=w.left==="sat"; db.ref("config/rules/saturdayOverflow").set(rulesData.saturdayOverflow); }
  wvKids().forEach(function(k){ const o=wvKw(k); if(o&&o.cap){ if(!currData.dayCap) currData.dayCap={}; currData.dayCap[k]=o.cap; db.ref("curriculum/dayCap/"+k).set(o.cap); }
    if(w.on.chk&&w.chk[k]){ if(!currData.momVerifyKid) currData.momVerifyKid={}; currData.momVerifyKid[k]=true; db.ref("curriculum/momVerifyKid/"+k).set(true); } });
  if(w.on.go&&w.order.length>1){ momLoop=Object.assign({},momLoop,{order:w.order.slice(),startMode:w.mode}); db.ref("config/momLoop/order").set(w.order.slice()); db.ref("config/momLoop/startMode").set(w.mode); } }
// who teaches while she is out: the app's own helper record, with every class that needs her, for the children who keep working
function wvSaveTeach(){ const L=wvBzLive().filter(function(b){ return b.mom&&!b.act&&b.can&&String(b.teach||"").trim()&&!wvBzAfter(b); }); if(!L.length) return ""; const by={};
  L.forEach(function(b){ const nm=String(b.teach).trim(), key=nm.toLowerCase(), h=by[key]=by[key]||{name:nm,days:{},kids:{}}; b.days.forEach(function(d){ h.days[WV_FULL[d].toLowerCase()]={start:b.s,end:b.e}; }); wvKids().forEach(function(k){ if(b.kids.indexOf(k)<0) h.kids[k]=1; }); });
  let n=0; const names=[]; Object.values(by).forEach(function(h){ const help={}; Object.keys(h.kids).forEach(function(k){ const S=(currData.subjects||{})[k]||{}; Object.keys(S).forEach(function(sk){ if(S[sk]&&S[sk].mom==="required"&&!S[sk].paused){ if(!help[k]) help[k]={}; help[k][sk]=true; } }); }); if(!Object.keys(help).length) return;
    const id="h"+Date.now().toString(36)+n, rec=(names.push(h.name),{name:h.name,icon:"\u{1F64B}",pick:false,cover:true,createdAt:Date.now(),days:h.days,help:help}); helpersData[id]=rec; db.ref("config/helpers/"+id).set(rec); n++; });
  if(n&&!pageOn("helpers")){ PAGES.helpers=true; db.ref("settings/pages/helpers").set(true); } return names.length?wvList(names.map(esc))+(names.length>1?" teach":" teaches")+" while you\u2019re out":""; }
// WVLIFE_END
// WVCOOP_START — days off and co-ops (Adrienne 2026-12-27, part 4: "they need to know when holidays are, and there should be some suggested
// ones", "it could need a adjust dates maybe easter messes up the typical every other", "Mom teaching or helping there, supplies or lunch
// to pack, dues, and make-up days. all could be useful and when dues are due and are they paid", "a snack thats not shared", "overall coop
// dues and individual class dues and maybe fees"; drawings 8 and 12). Behind the same "Does any of this fit you?": no co-op, no page.
//   days off → calendar/holidays/<id> · a co-op → calendar/coops/<id> (its dates filled in, days off left out) + COOPMORE's role, bring,
//   classes, at · "Light" → a class's coopDay "skip" · work sent home → that child's own class on the other days · what to pay → bills/<id>
const WV_BIG=["labor","thanks","xmas","memorial","july4"];
function wvIsoOf(y,m,d){ return y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0"); }
function wvNth(y,m,wd,n){ if(n>0){ const f=new Date(y,m-1,1,12).getDay(); return wvIsoOf(y,m,1+((wd-f+7)%7)+7*(n-1)); } const L=new Date(y,m,0,12); return wvIsoOf(y,m,L.getDate()-((L.getDay()-wd+7)%7)); }
function wvEaster(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114; return wvIsoOf(y,Math.floor(n/31),n%31+1); }
const WV_HOL=[["labor","Labor Day",function(y){ return [wvNth(y,9,1,1)]; }],["columbus","Columbus Day",function(y){ return [wvNth(y,10,1,2)]; }],["veterans","Veterans Day",function(y){ return [wvIsoOf(y,11,11)]; }],["thanks","Thanksgiving",function(y){ const t=wvNth(y,11,4,4); return [t,pwAddDays(t,1)]; }],["xmas","Christmas break",function(y){ return [wvIsoOf(y,12,24),wvIsoOf(y+1,1,1)]; }],
  ["mlk","Martin Luther King Jr. Day",function(y){ return [wvNth(y,1,1,3)]; }],["pres","Presidents\u2019 Day",function(y){ return [wvNth(y,2,1,3)]; }],["friday","Good Friday",function(y){ return [pwAddDays(wvEaster(y),-2)]; }],["emonday","Easter Monday",function(y){ return [pwAddDays(wvEaster(y),1)]; }],["memorial","Memorial Day",function(y){ return [wvNth(y,5,1,-1)]; }],["june","Juneteenth",function(y){ return [wvIsoOf(y,6,19)]; }],["july4","Independence Day",function(y){ return [wvIsoOf(y,7,4)]; }]];
function wvWdOf(iso){ return ["Sun"].concat(WV_DAYS)[pwDate(iso).getDay()]; }
function wvSpan(a,b){ const o=[]; for(let d=a,n=0;d<=b&&n<120;d=pwAddDays(d,1),n++) o.push(d); return o; }
function wvHols(){   // the next one of each, from the first school week on, when it takes a school day; soonest first
  const st=_wv.start||wvFirstMonday(), y=+st.slice(0,4), have=Object.values((typeof calendarData!=="undefined"&&calendarData&&calendarData.holidays)||{}); return WV_HOL.map(function(h){ let r=null; for(let k=y-1;k<=y+1&&!r;k++){ const p=h[2](k), e=p[1]||p[0]; if(e>=st) r={k:h[0],n:h[1],s:p[0],e:e}; } return r; })
    .filter(function(r){ return r&&wvSpan(r.s,r.e).some(function(d){ return _wv.days.indexOf(wvWdOf(d))>=0; })&&!have.some(function(x){ return x&&(x.start||"")<=r.e&&(x.end||x.start||"")>=r.s; }); }).sort(function(a,b){ return a.s<b.s?-1:1; }); }
function wvOffOn(k){ const o=wvWk().off||{}; return o[k]==null?WV_BIG.indexOf(k)>=0:!!o[k]; }
function wvOffTap(k){ const w=wvWk(), was=wvOffOn(k); if(!w.off) w.off={}; w.off[k]=!was; wvDraw(); }
function wvOwnOff(){ const w=wvWk(); return (w.own||[]).filter(function(o){ return String(o.n||"").trim()&&o.s; }).map(function(o){ return {k:"own",n:String(o.n).trim(),s:o.s,e:o.e&&o.e>=o.s?o.e:o.s}; }); }
function wvOffs(){ return wvHols().filter(function(h){ return wvOffOn(h.k); }).concat(wvOwnOff()); }
function wvOffAdd(){ const w=wvWk(); if(!w.own) w.own=[]; w.own.push({n:"",s:"",e:""}); wvDraw(); }
function wvOffOwn(x,f,v){ const o=(wvWk().own||[])[x]; if(!o) return; o[f]=f==="n"?String(v).slice(0,40):v; if(f!=="n") wvDraw(); }
function wvOffDrop(x){ wvWk().own.splice(x,1); wvDraw(); }
function wvShort(iso){ return pwDate(iso).toLocaleDateString("en-US",{month:"short",day:"numeric"}); }
function wvLong(iso){ return pwDate(iso).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}); }
function wvDateIn(lbl,val,set){ return '<label style="flex:1 1 0;min-width:0;font-size:12px;font-weight:700;color:#374151">'+lbl+'<input type="date" value="'+esc(val||"")+'" onchange="'+set+'" style="display:block;margin-top:4px;width:100%;box-sizing:border-box;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px"></label>'; }
function wvRow2(a,b){ return '<div style="display:flex;gap:10px;margin-top:12px">'+a+b+'</div>'; }
function wvOffHtml(){ const w=wvWk(), L=wvOffs(), open=_wv.open==="off";
  let c='<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT("Days off")+wvP(L.length?esc(wvList(L.map(function(h){ return h.n; }))):"None yet")+'</div>'+wvLink("wvOpenRow('off')",open?"Done":"Change")+'</div>';
  if(open) c+=wvP("Tap a day to take it off or do school.")+wvChips(wvHols().map(function(h){ return wvChip(wvOffOn(h.k),"wvOffTap('"+h.k+"')",h.n+" \u00B7 "+wvShort(h.s)); }))+(w.own||[]).map(function(o,x){ return '<div style="border-top:1px solid #d1d5db;margin-top:12px;padding-top:10px">'+wvIn("wv-off"+x,o.n,"wvOffOwn("+x+",'n',this.value)","Spring break, a trip, a birthday\u2026")+wvRow2(wvDateIn("From",o.s,"wvOffOwn("+x+",'s',this.value)"),wvDateIn("To",o.e,"wvOffOwn("+x+",'e',this.value)"))+wvLink("wvOffDrop("+x+")","Take it off","#6b7280")+'</div>'; }).join("")+
    '<div style="margin-top:8px">'+wvLink("wvOffAdd()","\uFF0B Our own days off")+'</div>'+wvP("Lessons move past a day off by themselves. Chores keep going.");
  return wvBox(c,open); }
// ── a co-op ──
function wvCos(){ const w=wvWk(); return w.on.co?(w.co||[]):[]; }
function wvCo(){ return wvCos()[_wv.co||0]||null; }
function wvCoNew(){ const w=wvWk(), st=_wv.start||wvFirstMonday(), m=+st.slice(5,7), y=+st.slice(0,4), e=wvIsoOf(m>=6?y+1:y,5,15); if(!w.co) w.co=[]; w.co.push({i:_wv.n++,name:"",kids:wvKids().slice(),day:"",ev:1,s:"9:00 AM",e:"12:30 PM",first:st,last:e>pwAddDays(st,28)?e:pwAddDays(st,84),list:null,skip:{},home:"",work:{},role:"",prep:"",cls:{},pack:{},ownp:{},pay:"",bills:[]}); }
function wvCoAdd(){ wvCoNew(); _wv.co=wvWk().co.length-1; _wv.open=""; wvGo("co1"); }
function wvCoOff(){ const w=wvWk(); w.co.splice(_wv.co||0,1); _wv.co=0; _wv.open=""; if(!w.co.length) delete w.on.co; wvGo("week"); }
function wvCoSet(f,v){ const c=wvCo(); if(!c) return; if(f==="s"||f==="e"){ v=to12h(v); if(!v) return; } if((f==="first"||f==="last")&&!v) return; c[f]=v; if(f==="day"||f==="ev"||f==="first"||f==="last"){ c.list=f==="ev"&&v===0?[]:null; c.skip={}; c.at={}; } wvDraw(); }
function wvCoType(f,v,k){ const c=wvCo(); if(!c) return; v=String(v).slice(0,f==="ownp"||f==="cls"?120:60); if(k) c[f][k]=v; else c[f]=v; if(_wv.msg){ _wv.msg=""; wvDraw(); } }
function wvCoKid(i){ const c=wvCo(), k=wvKids()[i]; if(!c||!k) return; const n=c.kids.indexOf(k); if(n>=0){ if(c.kids.length<2) return; c.kids.splice(n,1); } else c.kids.push(k); c.kids=wvKids().filter(function(x){ return c.kids.indexOf(x)>=0; }); wvDraw(); }
function wvCoLate(c){ return toMin(c.s)-toMin(_wv.s)>=30; }
function wvCoHome(c){ return c.home||(wvCoLate(c)?"full":"alone"); }
function wvCoWork(i){ const c=wvCo(), k=wvKids()[i]; if(!c||!k) return; if(c.work[k]) delete c.work[k]; else c.work[k]=1; wvDraw(); }
function wvCoKeep(k,i){ const c=wvCo(); if(!c) return; if(!c.keep) c.keep={}; const id=k+"|"+i; if(c.keep[id]) delete c.keep[id]; else c.keep[id]=1; wvDraw(); }
// the dates: every week or every other from the first, her days off left out and said so; once she changes one, the list is hers
function wvCoList(c){ if(c.list) return c.list.slice().sort(function(a,b){ return a.d<b.d?-1:1; }); if(!c.day||!c.ev) return []; const out=[], off=wvOffs(); let d=c.first, n=0; while(wvWdOf(d)!==c.day&&n++<7) d=pwAddDays(d,1); c.auto={};
  for(;d<=c.last&&out.length<80;d=pwAddDays(d,7*c.ev)){ const h=off.filter(function(o){ return o.s<=d&&d<=o.e; })[0]; if(h) c.auto[d]=h.n; else out.push({d:d}); } return out; }
function wvCoMine(c){ if(!c.list){ c.list=wvCoList(c); c.skip=Object.assign({},c.auto,c.skip); } return c.list; }
function wvCoPick(d){ const c=wvCo(); _wv.cd=_wv.cd&&_wv.cd.d===d?null:{d:d,what:"",to:pwAddDays(d,7),rest:false,s:c.s,e:c.e}; wvDraw(); }
function wvCoWhat(f,v){ const x=_wv.cd; if(!x) return; if(f==="s"||f==="e"){ v=to12h(v); if(!v) return; } if(f==="to"&&!v) return; x[f]=v; wvDraw(); }
function wvCoAfter(c,x){ const gap=Math.round((pwDate(x.to)-pwDate(x.d))/86400000); return wvCoList(c).map(function(y){ return y.d; }).concat(wvCoHol(c)).filter(function(d){ return d>x.d; }).sort().map(function(d){ return [d,pwAddDays(d,gap)]; }); }
// dates her days off took: they move with the rest, and one that lands on a day off is left out the same way
function wvOffAt(d){ return wvOffs().filter(function(o){ return o.s<=d&&d<=o.e; })[0]||null; }
function wvCoHol(c){ const S=c.list?c.skip:(c.auto||{}); return Object.keys(S).filter(function(d){ const o=wvOffAt(d); return o&&o.n===S[d]; }); }
function wvCoDo(){ const c=wvCo(), x=_wv.cd; if(!c||!x||!x.what) return; const L=wvCoMine(c), at=L.filter(function(y){ return y.d===x.d; })[0]; if(!at) return;
  if(x.what==="off"){ c.list=L.filter(function(y){ return y!==at; }); c.skip[x.d]=c.skip[x.d]||"Not meeting"; }
  else if(x.what==="hours"){ if(toMin(x.e)<=toMin(x.s)){ _wv.msg="The end needs to be after the start."; wvDraw(); return; } at.s=x.s; at.e=x.e; }
  else { if(x.to===x.d){ _wv.msg="Pick the new day."; wvDraw(); return; } const A=x.rest?wvCoAfter(c,x):[]; if(!x.rest&&L.some(function(y){ return y.d===x.to; })){ _wv.msg="Co-op already meets that day."; wvDraw(); return; }
    A.forEach(function(p){ let y=L.filter(function(z){ return z.d===p[0]&&!z._m; })[0]; if(!y){ y={d:p[0]}; L.push(y); delete c.skip[p[0]]; } y._to=p[1]; y._m=1; }); L.forEach(function(y){ if(y._to){ y.d=y._to; delete y._to; delete y._m; } }); at.from=at.from||x.d; at.d=x.to; if(x.rest) c.list=L.filter(function(y){ const h=y!==at&&wvOffAt(y.d); if(h) c.skip[y.d]=h.n; return !h; }); }
  _wv.cd=null; _wv.msg=""; wvDraw(); }
function wvCoBack(d){ const c=wvCo(); if(!c) return; wvCoMine(c); delete c.skip[d]; if(!c.list.some(function(y){ return y.d===d; })) c.list.push({d:d}); wvDraw(); }
function wvCoDate(v){ const c=wvCo(); if(!c||!/^\d{4}-\d\d-\d\d$/.test(v||"")) return; wvCoMine(c); if(!c.list.some(function(y){ return y.d===v; })) c.list.push({d:v,add:c.ev?1:0}); delete c.skip[v]; wvDraw(); }
function wvCoRead(inp){ const c=wvCo(); if(!c||typeof coopScanSchedule!=="function") return; const was=coopForm; coopForm={dates:[],mode:"timed",start:"",end:""}; const f=coopForm; _wv.reading="Reading your dates\u2026"; wvDraw();
  coopScanSchedule(inp).then(function(){ _wv.reading=""; coopForm=was; if(f.dates.length){ wvCoMine(c); f.dates.forEach(function(d){ if(!c.list.some(function(y){ return y.d===d; })) c.list.push({d:d}); }); _wv.msg=""; } else _wv.msg="That picture didn\u2019t read. Try a clearer one, or add the dates here."; wvDraw(); }); }
// ── what to pack, what to pay ──
const WV_PACK=["Lunch","Their own snack","A snack to share","Supplies"];
function wvCoPack(x){ const p=wvCo().pack; if(p[x]) delete p[x]; else p[x]=1; wvDraw(); }
function wvCoCls(c){ const out=[]; c.kids.forEach(function(k){ String(c.cls[k]||"").split(",").map(function(x){ return x.trim(); }).filter(Boolean).forEach(function(n){ out.push({k:k,n:n}); }); }); return out; }
function wvCoPay(v){ const c=wvCo(); c.pay=v; if(v==="yes"&&!c.bills.length) wvBlAdd(true); wvDraw(); }
function wvBlAdd(q){ const c=wvCo(), first=(wvCoList(c)[0]||{}).d||_todayStr(), b={i:_wv.n++,w:c.bills.some(function(x){ return x.w==="dues"; })?"class":"dues",c:"",n:"",amt:"",due:first,ev:"once",two:pwAddDays(first,126),more:[],paid:false}; c.bills.push(b); _wv.open="p"+b.i; if(q!==true) wvDraw(); }
function wvBl(i){ return wvCo().bills.filter(function(b){ return b.i===i; })[0]; }
function wvBlSet(i,f,v){ const b=wvBl(i); if(!b) return; if((f==="due"||f==="two")&&!v) return; if(f==="amt"){ b.amt=String(v).replace(/[^0-9.]/g,"").slice(0,8); return; } if(f==="n"){ b.n=String(v).slice(0,40); return; } if(f==="more"){ if(v&&b.more.indexOf(v)<0) b.more.push(v); } else b[f]=v; wvDraw(); }
function wvBlOff(i){ const c=wvCo(); c.bills=c.bills.filter(function(b){ return b.i!==i; }); if(!c.bills.length) c.pay=""; _wv.open=""; wvDraw(); }
function wvBlName(c,b){ const x=wvCoCls(c)[+b.c]; return b.w==="dues"?"Co-op dues":b.w==="fee"?(String(b.n||"").trim()||"A fee"):b.c!==""&&x?x.n+" class \u00B7 "+cap(x.k):(String(b.n||"").trim()||"A class"); }
function wvBlDates(c,b){ if(b.ev==="twice") return [b.due,b.two].sort(); if(b.ev==="dates") return [b.due].concat(b.more).sort(); if(b.ev==="month"){ const out=[], d0=+b.due.slice(8), end=(wvCoList(c).slice(-1)[0]||{}).d||c.last; for(let n=0;n<24;n++){ const y=+b.due.slice(0,4)+Math.floor((+b.due.slice(5,7)-1+n)/12), m=(+b.due.slice(5,7)-1+n)%12+1, x=wvIsoOf(y,m,Math.min(d0,new Date(y,m,0).getDate())); if(n&&x>end) break; out.push(x); } return out; } return [b.due]; }
function wvBlWords(c,b){ const D=wvBlDates(c,b); return "$"+esc(b.amt||"0")+" \u00B7 "+(b.ev==="month"?"every month, "+D.length+" times, first on "+wvShort(D[0]):wvList(D.map(wvShort))); }
function wvBlBad(b){ return !(+b.amt>0)?"How much is it?":""; }
function wvCoBad(c){ if(!String(c.name||"").trim()) return {p:"co1",m:"What is it called?"}; if(c.ev&&!c.day) return {p:"co1",m:"Which day is it?"}; if(toMin(c.e)<=toMin(c.s)) return {p:"co1",m:"You need to be home after you leave."}; if(!wvCoList(c).length) return {p:"co1",m:"Add at least one date."};
  if(c.pay==="yes"){ const b=c.bills.filter(wvBlBad)[0]; if(b) return {p:"co4",id:"p"+b.i,m:wvBlBad(b)}; } return null; }
function wvCoPages(){ const out=[]; wvCos().forEach(function(c,x){ out.push("co1:"+x,"co3:"+x); if(c.pay==="yes") out.push("co4:"+x); }); return out; }
Object.assign(WV_LIFE_VIEW,{
  co1:function(){ const c=wvCo(); if(!c) return WV_VIEW.week(); const ks=wvKids(), L=wvCoList(c), H=wvCoHome(c), nD=c.skip&&c.list?Object.keys(c.skip).length:Object.keys(c.auto||{}).length;
    let h=svyH("Your co-op","We plan home school around it.")+'<div style="margin-top:10px">'+wvIn("wv-coname",c.name,"wvCoType('name',this.value)","What\u2019s it called?")+'</div>';
    if(ks.length>1) h+=svyLabel("Who goes?")+wvChips(ks.map(function(k,i){ return wvChip(c.kids.indexOf(k)>=0,"wvCoKid("+i+")",esc(cap(k))); }));
    h+=svyLabel("How often?")+svyRow3([[1,"Every week"],[2,"Every other week"],[0,"Certain dates"]].map(function(o){ return svyPill(c.ev===o[0],"wvCoSet('ev',"+o[0]+")",o[1]); }));
    if(c.ev) h+=svyLabel("Which day?")+wvChips(WV_DAYS.map(function(d){ return wvChip(c.day===d,"wvCoSet('day','"+d+"')",d); }));
    h+=wvRow2(wvTimeIn("Leave at",c.s,"wvCoSet('s',this.value)"),wvTimeIn("Home by",c.e,"wvCoSet('e',this.value)"));
    if(c.ev) h+=wvRow2(wvDateIn("First day",c.first,"wvCoSet('first',this.value)"),wvDateIn("Last day",c.last,"wvCoSet('last',this.value)"));
    if(!c.ev||c.day) h+=wvBox('<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT(L.length?L.length+(c.ev&&!c.list?" dates, filled in for you":L.length===1?" date":" dates"):"No dates yet")+wvP(L.length?(nD?nD+(nD===1?" is":" are")+" off for a holiday or not meeting. ":"")+"Move or take off any one.":"Add them, or take a picture of the list.")+'</div>'+wvLink("wvGo('co2')",L.length?"See them":"Add them")+'</div>');
    h+=svyLabel("School at home that day?")+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+[["none","None"],["light","Only a few classes"],["alone","What they can do alone"],["full","A full day"]].map(function(o){ return svyPill(H===o[0],"wvCoSet('home','"+o[0]+"')",o[1]); }).join("")+'</div>';
    if(H==="light") h+=c.kids.map(function(k){ const R=_wv.kids[k].rows; return R.length?wvBox(wvT("What does "+esc(cap(k))+" still do?")+wvChips(R.map(function(r){ return wvChip(!!(c.keep||{})[k+"|"+r.i],"wvCoKeep('"+k+"',"+r.i+")",esc(wvRowName(r))); }))):""; }).join("");
    h+=svyLabel("Does it send work home?")+wvChips(c.kids.map(function(k){ return wvChip(!!c.work[k],"wvCoWork("+ks.indexOf(k)+")",c.kids.length>1?"With "+esc(cap(k)):"Yes"); }))+(Object.keys(c.work).length?wvP("It gets its own spot on the other school days, so it\u2019s done by the next co-op."):"");
    h+='<div style="margin-top:12px">'+wvLink("wvCoOff()","Take this co-op off","#6b7280")+'</div>'; return Object.assign({top:"Co-op",body:h},wvLifeFoot("co1:"+(_wv.co||0))); },
  co2:function(){ const c=wvCo(); if(!c) return WV_VIEW.week(); const L=wvCoList(c), x=_wv.cd, S=c.list?c.skip:Object.assign({},c.auto,c.skip), sk=Object.keys(S).sort(), can=typeof haSvcOn==="function"&&haSvcOn("class-dates")||(typeof kitCapKey==="function"&&!!kitCapKey());
    const tag=function(t){ return '<span style="flex:0 0 auto;background:#DEF2F1;color:#2B7A78;font-size:11px;font-weight:800;padding:3px 9px;border-radius:12px">'+t+'</span>'; };
    let h=svyH("Co-op dates",L.length?"Tap any date to move it or take it off.":"Add the days you meet.")+L.map(function(y){ const on=x&&x.d===y.d;
      let t='<button onclick="wvCoPick(\''+y.d+'\')" aria-expanded="'+(on?"true":"false")+'" style="display:flex;gap:8px;align-items:center;width:100%;text-align:left;background:none;border:none;padding:0;cursor:pointer;'+WV_F+'"><span style="flex:1 1 auto;min-width:0">'+wvT(wvLong(y.d))+wvP((y.s||c.s)+" to "+(y.e||c.e)+(y.from?" \u00B7 moved from "+wvShort(y.from):""))+'</span>'+(y.from?tag("Moved"):y.s?tag("Other hours"):y.add?tag("Added"):'<span aria-hidden="true" style="color:#6b7280">\u203A</span>')+'</button>';
      if(on){ t+=svyLabel("What changed?")+svyRow3([["move","Another day"],["off","Not meeting"],["hours","Other hours"]].map(function(o){ return svyPill(x.what===o[0],"wvCoWhat('what','"+o[0]+"')",o[1]); }));
        if(x.what==="move"){ const A=wvCoAfter(c,x); t+='<div style="margin-top:12px">'+wvDateIn("New day",x.to,"wvCoWhat('to',this.value)")+'</div>'+(A.length?svyLabel("Change")+wvTwo(svyPill(!x.rest,"wvCoWhat('rest',false)","Only this date"),svyPill(x.rest,"wvCoWhat('rest',true)","Every date after it too"))+(x.rest?wvP(A.slice(0,2).map(function(p){ return wvShort(p[0])+" becomes "+wvShort(p[1]); }).join(", ")+(A.length>2?", and so on.":".")):""):""); }
        if(x.what==="hours") t+=wvRow2(wvTimeIn("Leave at",x.s,"wvCoWhat('s',this.value)"),wvTimeIn("Home by",x.e,"wvCoWhat('e',this.value)"));
        if(x.what) t+='<div style="margin-top:12px">'+wvBtn("wvCoDo()",x.what==="move"?"Move it":x.what==="off"?"Take it off":"Save the hours",true)+'</div>'; }
      return wvBox(t,on); }).join("");
    if(sk.length) h+=svyLabel("Not meeting")+sk.map(function(d){ return wvBox('<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT(wvLong(d))+wvP(esc(S[d]))+'</div>'+wvLink("wvCoBack('"+d+"')","Put back")+'</div>'); }).join("");
    h+='<div style="margin-top:14px">'+wvDateIn("Add a date, like a make-up day","","wvCoDate(this.value)")+'</div>'+(can?(_wv.reading?'<div role="status" style="margin-top:10px;font-size:13px;font-weight:800;color:#2B7A78">'+esc(_wv.reading)+'</div>':'<label style="display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:10px;border-radius:12px;border:1.5px solid #d1d5db;cursor:pointer;'+WV_F+'font-size:14px;font-weight:800;color:#374151">\u{1F4F7} Read them from a picture<input type="file" accept="image/*" multiple style="display:none" onchange="wvCoRead(this)"></label>'):"");
    return {top:"Co-op",body:h,back:"",go:wvBtn("wvGo('co1')","Looks right",true)}; },
  co3:function(){ const c=wvCo(); if(!c) return WV_VIEW.week(); const ks=c.kids; let h=svyH("About "+esc(String(c.name||"").trim()||"co-op"),"Tap only what fits. The rest stays away.")+svyLabel("Where are you that day?")+svyRow3([["","At home"],["stay","I stay and help"],["teach","I teach"]].map(function(o){ return svyPill(c.role===o[0],"wvCoSet('role','"+o[0]+"')",o[1]); }));
    if(c.role) h+=wvP("You\u2019re not free for lessons until "+esc(c.e)+". "+(ks.length<wvKids().length?"Children at home keep working on their own.":""))+'<div style="margin-top:8px">'+wvIn("wv-coprep",c.prep,"wvCoType('prep',this.value)",c.role==="teach"?"Anything you get ready? Art supplies\u2026":"Anything you bring?")+'</div>';
    h+=svyLabel("What do they take there?")+ks.map(function(k){ return '<div style="display:flex;gap:10px;align-items:center;margin-top:8px"><span style="flex:0 0 64px;font-size:13px;font-weight:800;color:#1f2937">'+esc(cap(k))+'</span>'+wvIn("wv-cocls-"+k,c.cls[k]||"","wvCoType('cls',this.value,'"+k+"')","Art, Nature study")+'</div>'; }).join("");
    h+=svyLabel("Anything to pack?")+wvChips(WV_PACK.map(function(x){ return wvChip(!!c.pack[x],"wvCoPack('"+x+"')",x); }));
    if(Object.keys(c.pack).length){ h+=ks.length>1?(c.diff?ks.map(function(k){ return '<div style="display:flex;gap:10px;align-items:center;margin-top:8px"><span style="flex:0 0 64px;font-size:13px;font-weight:800;color:#1f2937">'+esc(cap(k))+'</span>'+wvIn("wv-coown-"+k,c.ownp[k]||"","wvCoType('ownp',this.value,'"+k+"')","Anything just for "+esc(cap(k))+"?")+'</div>'; }).join(""):'<div style="margin-top:6px">'+wvLink("wvCoSet('diff',1)","One child takes something more")+'</div>'):""; h+=wvP("They see boxes to tick the night before and before you leave."); }
    h+=svyLabel("Anything to pay?")+wvTwo(svyPill(c.pay!=="yes","wvCoPay('')","No"),svyPill(c.pay==="yes","wvCoPay('yes')","Yes"));
    if((_wv.co||0)===wvCos().length-1&&c.pay!=="yes") h+='<div style="margin-top:12px">'+wvLink("wvCoAdd()","\uFF0B Another co-op")+'</div>';
    return Object.assign({top:"Co-op",body:h},wvLifeFoot("co3:"+(_wv.co||0))); },
  co4:function(){ const c=wvCo(); if(!c) return WV_VIEW.week(); const C=wvCoCls(c); let h=svyH("What do you pay?","One line is fine. Add more only if you need them.");
    h+=c.bills.map(function(b){ const id="p"+b.i, open=_wv.open===id, bad=wvBlBad(b); let t='<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT(esc(wvBlName(c,b)))+(open?"":wvP(bad?'<span style="color:#b45309">'+bad+'</span>':wvBlWords(c,b)+(b.paid?" \u00B7 "+(wvBlDates(c,b).length>1?wvShort(wvBlDates(c,b)[0])+" is paid":"paid"):"")))+'</div>'+wvLink("wvOpenRow('"+id+"')",open?"Done":"Change")+'</div>';
      if(open){ t+=svyRow3([["dues","Co-op dues"],["class","A class"],["fee","A fee"]].map(function(o){ return svyPill(b.w===o[0],"wvBlSet("+b.i+",'w','"+o[0]+"')",o[1]); }));
        if(b.w==="class"&&C.length) t+=svyLabel("Which class?")+wvChips(C.map(function(x,n){ return wvChip(b.c!==""&&+b.c===n,"wvBlSet("+b.i+",'c','"+n+"')",esc(x.n)+(c.kids.length>1?" \u00B7 "+esc(cap(x.k)):"")); }));
        else if(b.w!=="dues") t+='<div style="margin-top:8px">'+wvIn("wv-bn"+b.i,b.n,"wvBlSet("+b.i+",'n',this.value)",b.w==="fee"?"Building fee, supply fee\u2026":"Which class?")+'</div>';
        t+='<div style="display:flex;gap:10px;margin-top:12px"><label style="flex:1 1 0;min-width:0;font-size:12px;font-weight:700;color:#374151">How much? ($)<div style="margin-top:4px">'+wvIn("wv-ba"+b.i,b.amt,"wvBlSet("+b.i+",'amt',this.value)","85")+'</div></label>'+wvDateIn(b.ev==="once"?"Due":"First due",b.due,"wvBlSet("+b.i+",'due',this.value)")+'</div>'+
          svyLabel("How often?")+wvChips([["once","Once"],["twice","Twice a year"],["month","Every month"],["dates","Dates I pick"]].map(function(o){ return wvChip(b.ev===o[0],"wvBlSet("+b.i+",'ev','"+o[0]+"')",o[1]); }))+(b.ev==="twice"?'<div style="margin-top:12px">'+wvDateIn("Due again",b.two,"wvBlSet("+b.i+",'two',this.value)")+'</div>':b.ev==="dates"?wvP(wvList(wvBlDates(c,b).map(wvShort)))+'<div style="margin-top:8px">'+wvDateIn("Add a date","","wvBlSet("+b.i+",'more',this.value)")+'</div>':"")+
          svyLabel(b.ev==="once"?"Is it paid?":"Is the first one paid?")+wvTwo(svyPill(!b.paid,"wvBlSet("+b.i+",'paid',false)","Not yet"),svyPill(!!b.paid,"wvBlSet("+b.i+",'paid',true)","Paid"))+'<div style="margin-top:8px">'+wvLink("wvBlOff("+b.i+")","Take it off","#6b7280")+'</div>'; }
      return wvBox(t,open); }).join("")+'<div style="margin-top:12px">'+wvLink("wvBlAdd()","\uFF0B Another class or fee")+'</div>'+wvNote("Each one is on your bills, and reminds you when it\u2019s due. Tick it paid there.");
    if((_wv.co||0)===wvCos().length-1) h+='<div style="margin-top:12px">'+wvLink("wvCoAdd()","\uFF0B Another co-op")+'</div>';
    return Object.assign({top:"Co-op",body:h},wvLifeFoot("co4:"+(_wv.co||0))); }
});
// ── what it writes ──
function wvCoRec(c,x){ const L=wvCoList(c), H=wvCoHome(c), o={name:String(c.name).trim(),color:COOP_COLORS[x%COOP_COLORS.length],kids:c.kids.slice(),mode:H==="none"?"fullDay":"timed",start:c.s,end:c.e,dates:L.map(function(y){ return y.d; }),created:Date.now(),noMomBase:H!=="full"&&H!=="light"}, at={}, mv={}, sk=c.list?c.skip:Object.assign({},c.auto,c.skip), cl={}, ex={};
  L.forEach(function(y){ if(y.s) at[y.d]={start:y.s,end:y.e}; if(y.from) mv[y.d]=y.from; }); if(Object.keys(at).length) o.at=at; if(Object.keys(mv).length) o.moved=mv; if(Object.keys(sk).length) o.skip=sk; if(c.role) o.role=c.role;
  c.kids.forEach(function(k){ const t=String(c.cls[k]||"").trim(), p=c.diff?String(c.ownp[k]||"").trim():""; if(t) cl[k]=t; if(p) ex[k]=p; }); if(c.role&&String(c.prep||"").trim()) ex.mom=String(c.prep).trim(); if(Object.keys(cl).length) o.classes=cl;
  const all=WV_PACK.filter(function(p){ return c.pack[p]; }).join("\n"); if(all||Object.keys(ex).length){ o.bring={}; if(all) o.bring.all=all; if(Object.keys(ex).length) o.bring.extra=ex; } return o; }
function wvCoRows(){   // work a co-op sends home: that child's own class, on the school days that aren't co-op
  wvCos().forEach(function(c){ Object.keys(c.work).forEach(function(k){ if(c.kids.indexOf(k)<0||_wv.kids[k].rows.some(function(r){ return r.cw===c.i; })) return; const wd=c.ev?[c.day]:wvCoList(c).map(function(y){ return wvWdOf(y.d); }), ds=wvKidDays(k).filter(function(d){ return wd.indexOf(d)<0; }); if(!ds.length) return;
    const cs=String(c.cls[k]||"").split(",")[0].trim(); _wv.kids[k].rows.push({i:_wv.n++,s:"other",name:(cs&&String(c.cls[k]).indexOf(",")<0?cs:String(c.name).trim())+" work",tot:"",at:"",days:ds,min:20,mom:"maybe",kind:"",time:"",cw:c.i}); }); }); }
function wvCoSkips(r){ const k=wvKidOf(r); return !r.cw&&wvCos().some(function(c){ return wvCoHome(c)==="light"&&c.kids.indexOf(k)>=0&&!(c.keep||{})[k+"|"+r.i]; }); }
function wvSaveCal(){ if(typeof calendarData==="undefined"||!calendarData) return; const now=new Date().toISOString();
  wvOffs().forEach(function(h){ const id=calGenId(h.n), e={name:h.n,start:h.s,end:h.e,pause:"school",laundry:"on",createdAt:now}; if(!calendarData.holidays) calendarData.holidays={}; calendarData.holidays[id]=e; db.ref("calendar/holidays/"+id).set(e); });
  wvCos().forEach(function(c,x){ const id="coop_"+Date.now()+x, o=wvCoRec(c,x); if(!calendarData.coops) calendarData.coops={}; calendarData.coops[id]=o; db.ref("calendar/coops/"+id).set(o);
    if(c.pay==="yes") c.bills.filter(function(b){ return !wvBlBad(b); }).forEach(function(b,n){ const D=wvBlDates(c,b), r={name:wvBlName(c,b)+(b.w==="dues"&&wvCos().length>1?" \u00B7 "+o.name:""),amt:"$"+b.amt,freq:"dates",dates:D,lead:7,ts:Date.now(),coop:id,what:b.w}; if(b.paid){ r.paid={}; r.paid[D[0]]=true; } const bid="b"+Date.now().toString(36)+x+n; billsData[bid]=r; db.ref("bills/"+bid).set(r); }); }); }
// WVCOOP_END
// ── curriculum: family classes ──
// the same class typed for two children: offered once as one family class. Reading and math with no book named are two separate lessons, so never those.
function wvSame(){ const by={}, out=[]; wvKids().forEach(function(k){ _wv.kids[k].rows.forEach(function(r){ const n=wvRowName(r), key=wvKeyOf(n); if(!key||r.kind==="class"||r.prog) return; if(!String(r.name||"").trim()&&["science","history","art","music","bible","pe"].indexOf(r.s)<0) return; const o=by[key]||(by[key]={key:key,name:n,kids:[],rows:[]}); if(o.kids.indexOf(k)<0){ o.kids.push(k); o.rows.push(r); } }); });
  Object.keys(by).forEach(function(x){ const o=by[x]; if(o.kids.length>1&&!((_wv.apart||{})[x])) out.push(o); }); return out; }
function wvJoin(x){ const o=wvSame()[x]; if(!o) return; const a=o.rows[0], same=_wv.fam.filter(function(f){ return wvKeyOf(f.name)===o.key; })[0];
  if(!same) _wv.fam.push({base:WV_FAM.indexOf(o.name)>=0?o.name:"Other",name:o.name,kids:o.kids.slice(),days:a.days?a.days.slice():null,min:Math.max.apply(null,o.rows.map(wvRowTop)),tot:a.tot,at:a.at,bk:wvBkOn(a)?a.bk:null});
  o.kids.forEach(function(k){ _wv.kids[k].rows=_wv.kids[k].rows.filter(function(r){ return o.rows.indexOf(r)<0; }); }); _wv.open=""; wvDraw(); }
function wvApart(x){ const o=wvSame()[x]; if(!o) return; if(!_wv.apart) _wv.apart={}; _wv.apart[o.key]=1; wvDraw(); }
function wvFamTap(n){ if(n!=="Other"){ const x=_wv.fam.map(function(f){ return f.base; }).indexOf(n); if(x>=0){ if(_wv.fam[x].tot||_wv.fam[x].name!==n){ _wv.open="f"+x; wvDraw(); return; } _wv.fam.splice(x,1); _wv.open=""; wvDraw(); return; } }
  _wv.fam.push({base:n,name:n==="Other"?"":n,kids:wvKids(),days:null,min:30,tot:"",at:""}); if(n==="Other") _wv.open="f"+(_wv.fam.length-1); wvDraw(); }
function wvFamSet(x,f,v){ const r=_wv.fam[x]; if(!r) return; if(f==="min"){ r.min=Math.max(5,Math.min(240,parseInt(v,10)||r.min)); wvDraw(); return; } r[f]=(f==="name")?String(v).slice(0,60):String(v).replace(/\D/g,"").slice(0,3); wvSaySync("wv-fs"+x,wvFamBad(r),wvFamWords(r)); wvKeep(); }
function wvFamKid(x,y){ const r=_wv.fam[x], k=wvKids()[y]; if(!r||!k) return; const n=r.kids.indexOf(k); if(n>=0){ if(r.kids.length<3) return; r.kids.splice(n,1); } else r.kids=wvKids().filter(function(c){ return c===k||r.kids.indexOf(c)>=0; }); wvDraw(); }   // together = two or more
function wvFamDay(x,i){ const r=_wv.fam[x], d=WV_DAYS[i]; if(!r||!d) return; const a=(r.days||_wv.days).slice(), n=a.indexOf(d); if(n>=0){ if(a.length<2) return; a.splice(n,1); } else a.push(d); r.days=WV_DAYS.filter(function(y){ return a.indexOf(y)>=0; }); wvWeekDays(r.bk,r.days); wvDraw(); }
function wvFamOff(x){ _wv.fam.splice(x,1); _wv.open=""; wvDraw(); }
function wvFamAt(v){ _wv.famAt=v; _wv.famSet=true; wvDraw(); }
function wvFamBad(f){ if(!String(f.name||"").trim()) return "Give it a name."; if(wvNum(f.at)&&!wvNum(f.tot)) return "How many lessons does it have in all?"; if(wvNum(f.at)>wvNum(f.tot)) return "It has "+wvNum(f.tot)+" lessons, so you can\u2019t be on "+wvNum(f.at)+"."; return ""; }
function wvFamWords(f){ const all=f.kids.length===wvKids().length; return (all?"Everyone":esc(wvList(f.kids.map(cap))))+" \u00B7 "+wvDayWords(f.days||_wv.days)+" \u00B7 "+f.min+" min"+(f.bk?" \u00B7 "+esc(wvBkSay(f.bk))+", "+wvPl(wvBkSeq(f.bk).length,"school day"):wvNum(f.tot)?" \u00B7 on lesson "+(wvNum(f.at)||1)+" of "+wvNum(f.tot):""); }
// ── curriculum: the week ──
function wvAskWeek(){ try{ return pwShow(); }catch(e){ return false; } }
function wvFirstMonday(){ const t=_todayStr(), g=pwDate(t).getDay(); let m=pwMonday(t); if(g>1) m=pwAddDays(m,7); for(let n=0;n<3&&wvWeekGone(m);n++) m=pwAddDays(m,7); return m; }
// A week with no school day left in it (Christmas break, or a break already on her calendar) is not a first week: the next one is. She can still pick it by its date.
function wvWeekGone(m){ const y=+m.slice(0,4), off=[]; WV_HOL.forEach(function(h){ if(WV_BIG.indexOf(h[0])>=0) [y-1,y].forEach(function(k){ const p=h[2](k); off.push([p[0],p[1]||p[0]]); }); });
  const D=(_wv&&_wv.days&&_wv.days.length)?_wv.days:["Mon","Tue","Wed","Thu","Fri"]; return D.every(function(d){ const i=pwAddDays(m,WV_DAYS.indexOf(d)); return off.some(function(o){ return o[0]<=i&&o[1]>=i; })||(typeof smapIsOff==="function"&&!!smapIsOff(i)); }); }
function wvStart(v){ const m=pwMonday(v); if(m){ _wv.start=m; wvDraw(); } }
function wvSchoolDay(d){ const a=_wv.days, i=a.indexOf(d); if(i>=0){ if(a.length<2) return; a.splice(i,1); } else a.push(d); _wv.days=WV_DAYS.filter(function(x){ return a.indexOf(x)>=0; }); wvKids().forEach(function(k){ _wv.kids[k].rows.forEach(function(r){ if(!r.days) wvWeekDays(r.bk,_wv.days); }); }); _wv.fam.forEach(function(f){ if(!f.days) wvWeekDays(f.bk,_wv.days); }); wvDraw(); }
function wvTime(f,v){ const t=to12h(v); if(t){ _wv[f]=t; wvDraw(); } }
function wvHm(m){ const h=Math.floor(m/60), r=m%60; return (h?h+" hr"+(r?" ":""):"")+(r||!h?r+" min":""); }
function wvDayLook(){   // the fullest day, in words: what each child has and how long it takes
  let best=_wv.days[0], top=-1; const sum=function(k,d){ return _wv.kids[k].rows.filter(function(r){ return wvRowDays(r).indexOf(d)>=0; }).reduce(function(a,r){ return a+wvRowTop(r); },0)+_wv.fam.filter(function(f){ return f.kids.indexOf(k)>=0&&(f.days||_wv.days).indexOf(d)>=0; }).reduce(function(a,f){ return a+f.min; },0); };
  _wv.days.forEach(function(d){ const t=wvKids().reduce(function(a,k){ return a+sum(k,d); },0); if(t>top){ top=t; best=d; } }); if(top<=0) return "";
  const full={Mon:"Monday",Tue:"Tuesday",Wed:"Wednesday",Thu:"Thursday",Fri:"Friday",Sat:"Saturday"}, cap0=function(k){ return wvFree(best,k); }; let tight=false;
  const h=svyLabel("Your fullest day, "+full[best])+wvKids().map(function(k){ const m=sum(k,best); if(!m) return ""; if(m>cap0(k)) tight=true;
    return wvBox(wvT(esc(cap(k))+" \u00B7 "+wvHm(m))+wvP(_wv.kids[k].rows.filter(function(r){ return wvRowDays(r).indexOf(best)>=0; }).map(function(r){ return esc(wvRowName(r)); }).concat(_wv.fam.filter(function(f){ return f.kids.indexOf(k)>=0&&(f.days||_wv.days).indexOf(best)>=0; }).map(function(f){ return esc(f.name)+" together"; })).join(" \u00B7 "))); }).join("");
  return h+(tight?'<div style="font-size:12.5px;color:#b45309;line-height:1.45;margin-top:8px">That is more than the day holds once lunch is out. What doesn\u2019t fit moves to another day. You can shorten a class or start earlier.</div>':'');
}
// ── Save ──
function wvFirstBad(){ let out=null; wvKids().some(function(k){ return _wv.kids[k].rows.some(function(r){ const b=wvRowBad(k,r); if(b){ out={kid:k,id:"r"+r.i,msg:b}; return true; } return false; }); }); if(out) return out; _wv.fam.some(function(f,x){ const b=wvFamBad(f); if(b){ out={fam:true,id:"f"+x,msg:b}; return true; } return false; }); return out; }
function wvSave(){
  if(_wv&&_wv.part&&_wv.part!=="curriculum") return wvSavePart();
  if(!_wv||_wv.busy||_wv.saved||!momHere()) return false;
  const bad=wvFirstBad(); if(bad){ if(bad.kid) _wv.kid=bad.kid; _wv.open=bad.id; _wv.scr=bad.kid?"cls":"fam"; _wv.msg=bad.msg; wvDraw(); return false; }
  const lb=wvLifeBad(); if(lb){ wvLifeTo(lb); return false; }
  if(!wvKids().some(function(k){ return _wv.kids[k].rows.length||_wv.kids[k].grade; })&&!_wv.fam.length){ if(wvHas("curriculum")){ wvGo("plan"); return true; } _wv.msg="Nothing to save yet. Tap a subject first."; _wv.scr="cls"; wvDraw(); return false; }
  if(typeof fbCurrLoaded==="undefined"||!fbCurrLoaded||!currData){ _wv.msg="Still loading your school. Try again in a moment."; wvDraw(); return false; }
  if(!db||_dryRun()){ _wv.saved={dry:true,lines:[]}; wvGo("done"); return true; }
  _wv.busy=true; wvDraw(); setTimeout(wvSaveNow,30); return true;
}
function wvForm(k,r){ const ds=wvRowDays(r), K=wvKind(r), L=wvBkOn(r)?wvBkSeq(r.bk):null, tot=L?L.length:K==="same"?0:wvNum(r.tot);
  return {who:[k],name:wvRowName(r),device:wvDev(r),mom:r.mom,minutes:L?wvBkMin(r).base:r.min,days:ds.join(" "),rules:tot?"sequential":"",total:tot||1,startAt:L?1:Math.max(1,wvNum(r.at)||1),lessonSource:L?"list":"auto",prefix:"Lesson",manualLessons:L?L.join("\n"):"",daysPerLesson:1,allowedDays:[],priority:"normal",carryoverCap:2,stickyWith:"",stickyOrder:"after",
    tracking:tot?"sequenced":"daily",timesPerWeek:ds.length,fixedTime:r.kind==="class"?r.time:"",fixedDates:[],joinUrl:""}; }
function wvSaveNow(){
  const S={lines:[],bad:[],start:""}, start=_wv.start||wvFirstMonday(), ask=wvAskWeek(), later=ask&&start>_todayStr();
  const keep={kid:ceAddKid,form:ceAddForm,step:afStep,saved:afSaved,draw:renderAll}, books=[]; let n=0, nf=0, ng=0;
  try{
    renderAll=function(){}; afSaved=function(){ return true; }; afStep=0;   // ceAddSave's own writes, without its sheet; one redraw at the end
    wvKids().forEach(function(k){ const g=_wv.kids[k].grade; if(g){ nbSetGradeOverride(k,g); ng++; } });
    if(ask){ S.off=wvOffs(); wvSaveTimes(); }
    nf=wvSaveFam(); if(ask) wvCoRows();
    if(!currData.subjects) currData.subjects={};
    wvKids().forEach(function(k){ _wv.kids[k].rows.forEach(function(r){ const was=Object.keys(currData.subjects[k]||{});
      try{ ceAddKid=k; ceAddForm=wvForm(k,r); ceAddSave(); }catch(e){ try{ dbg("set-up: "+wvRowName(r)+" "+e.message); }catch(x){} }
      const key=Object.keys(currData.subjects[k]||{}).filter(function(x){ return was.indexOf(x)<0; })[0];   // the key it was given (a new book can get its own, NEWBOOK)
      if(key){ n++; const more=wvExtra(r); if(Object.keys(more).length){ Object.assign(currData.subjects[k][key],more); db.ref("curriculum/subjects/"+k+"/"+key).update(more); } if((currData.subjects[k][key].lessonSeq||[]).length) books.push([k,key,wvBkOn(r)?r.bk.goal:""]); } else S.bad.push(esc(wvRowName(r))+" for "+esc(cap(k))+" did not save. Add it on the Curriculum page."); }); });
    if(ask){ const t=wvSaveTeach(); wvSaveWeeks(S); if(t) S.tch=t; }
    books.forEach(function(b){ cbKid=b[0]; cbSubjKey=b[1]; cbForm=cbDefaultForm(b[0],b[1]); if(later) cbForm.startDate=start; if(b[2]){ cbForm.mode="targetDate"; cbForm.targetDate=b[2]; } let ok=false;
      try{ cbPreviewRes=_cbEngine(); if(cbPreviewRes&&!cbPreviewRes.error){ cbApply(); ok=true; } }catch(e){ try{ dbg("set-up lay: "+e.message); }catch(x){} }
      if(!ok) S.bad.push(esc((currData.subjects[b[0]][b[1]]||{}).display||b[1])+" for "+esc(cap(b[0]))+" is saved but not on the days yet. Open it on the Curriculum page and tap Put it on the schedule."); });
  } finally { renderAll=keep.draw; afSaved=keep.saved; ceAddKid=keep.kid; ceAddForm=keep.form; afStep=keep.step; cbKid=null; cbSubjKey=null; cbForm=null; cbPreviewRes=null; }
  const p={}; wvKids().forEach(function(k){ const sv=svyKidSaved(k).subjects||{}; _wv.kids[k].rows.forEach(function(r){ const row=wvSub(r.s)[3]; if(row&&!sv[row]&&!svyOnNow(k).some(function(u){ return u.row===row; })) p["notebookSettings/"+k+"/setup/subjects/"+row]="own"; }); });   // her own class answers that subject: nothing of ours starts there by itself
  if(Object.keys(p).length) wvSet(p);
  if(n) S.lines.push(n+" class"+(n===1?"":"es")+" on the schedule"); if(nf) S.lines.push(nf+" family class"+(nf===1?"":"es")); if(ng) S.lines.push("Grades saved"); if(S.tch) S.lines.push(S.tch); if(ask){ const off=S.off||[]; wvCos().forEach(function(c){ S.lines.push(esc(String(c.name).trim())+": "+wvPl(wvCoList(c).length,"date")); }); if(off.length) S.lines.push("Days off: "+esc(wvList(off.map(function(h){ return h.n; })))); }
  wvFinish(S,"curriculum"); return true;
}
function wvSaveFam(){   // joins the family time those children already share, else one new family time for them all
  let n=0; const mk=function(f,x){ const it={key:"i"+(Date.now()+x).toString(36),name:String(f.name).trim(),minutes:f.min}, tot=wvNum(f.tot), L=f.bk?wvBkSeq(f.bk):[]; if(L.length) it.track=famBoTrackDefault({mode:"seq",list:L}); else if(tot) it.track=famBoTrackDefault({mode:"seq",list:famWhoLessons({tracking:"sequenced",lessonSource:"auto",prefix:"Lesson",startAt:wvNum(f.at)||1,total:tot})}); return it; }, left=[];
  _wv.fam.forEach(function(f,x){ const it=mk(f,x), ds=f.days||_wv.days, id=famWhoBlockFor(f.kids); if(id){ const b=famDefs()[id], its=famItems(id); if(famList(b.days).join()!==ds.join()) it.days=ds; its.push(it); if(famWrite(id+"/items",its)) n++; } else left.push([f,it,ds]); });
  if(left.length){ const kids=wvKids().filter(function(k){ return left.some(function(l){ return l[0].kids.indexOf(k)>=0; }); }), days=WV_DAYS.filter(function(d){ return left.some(function(l){ return l[2].indexOf(d)>=0; }); });
    left.forEach(function(l){ if(l[0].kids.length<kids.length) l[1].kids=l[0].kids; if(l[2].length<days.length) l[1].days=l[2]; });
    if(famWrite("fb"+Date.now().toString(36),{name:"Family time",kids:kids,days:days,at:_wv.famAt==="time"?_wv.famTime:_wv.famAt==="first"?_wv.s:_wv.famAt,items:left.map(function(l){ return l[1]; })})) n+=left.length; }
  return n;
}
// ── what every school part shares: the grade, the school weeks, the last screen ──
function wvGradeSel(k){ const g=wvGradeKey(k), d=_wv.kids[k]; if(g&&!(d&&d.grade)) return "";
  return svyLabel(esc(cap(k))+"\u2019s grade")+'<select aria-label="'+esc(cap(k))+'\u2019s grade" onchange="wvGradeOf('+wvKids().indexOf(k)+',this.value)" style="margin-top:6px;width:100%;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;'+WV_F+'font-size:14px;font-weight:700;background:#fff;color:#1f2937"><option value="">Pick a grade</option>'+NB_LEVEL_CHOICES.map(function(c){ return '<option value="'+c+'"'+(g===c?' selected':'')+'>'+esc(nbLvLabel(c))+'</option>'; }).join("")+'</select>'; }
function wvGradeOf(i,v){ const k=wvKids()[i]; if(!_wv||!k||(v&&NB_LEVEL_CHOICES.indexOf(v)<0)) return; _wv.kids[k].grade=v; if(_wv.dr) delete _wv.dr[k]; if(_wv.nb) delete _wv.nb[k]; _wv.chRows=null; wvDraw(); }
function wvNoKids(){ return {top:WV_PARTS[_wv.part||"curriculum"].name,body:svyH("Your children","Add your children first: Mom\u2019s Day, School, Settings, Family."),back:wvBtn("wvGo('plan')","Back")}; }
function wvKidTabs(k){ const ks=wvKids(); return ks.length>1?wvChips(ks.map(function(c,x){ const gg=wvGradeKey(c); return wvChip(c===k,"wvKidPart("+x+")",esc(cap(c))+(gg?" \u00B7 "+esc(nbLvShort(gg)):"")); })):""; }
function wvKidPart(i){ const k=wvKids()[i]; if(!_wv||!k) return; _wv.kid=k; _wv.open=""; wvGo(_wv.part==="drills"?"drill":_wv.part==="notebooks"?"note":"cls"); }
// Back and the main button under one child's screen: the next child, then the week if there is none yet, then Save
function wvKidFoot(k){ const ks=wvKids(), i=ks.indexOf(k), nx=ks[i+1];
  return {back:i>0?wvBtn("wvKidPart("+(i-1)+")","Back"):wvBtn("wvGo('plan')","Back"),go:nx?wvBtn("wvKidPart("+(i+1)+")","Next: "+esc(cap(nx)),true):wvAskWeek()?wvBtn("wvGo('week')","Next",true):wvBtn("wvSave()",_wv.busy?"Getting it ready\u2026":"Save",true,_wv.busy)}; }
function wvSaveTimes(){ if(!rulesData) rulesData={}; if(!rulesData.schoolDay) rulesData.schoolDay={}; const sd=rulesData.schoolDay, up={}; if(_wv.s!==(sd.defaultStart||"10:00 AM")) up.defaultStart=_wv.s; if(_wv.e!==(sd.defaultEnd||"4:15 PM")) up.defaultEnd=_wv.e;
  if(Object.keys(up).length&&toMin(_wv.e)>toMin(_wv.s)){ Object.assign(sd,up); db.ref("config/rules/schoolDay").update(up); } wvSaveLife(); }
function wvSaveWeeks(S){ const start=_wv.start||wvFirstMonday(), d0=pwHasDaily; pwStartPick=start; pwDaysPick=_wv.days.map(function(d){ return d.toLowerCase(); });
  try{ pwHasDaily=function(){ return true; }; if(pwGo()){ S.start=start; const d=pwDate(pwAddDays(start,PW_WEEKS*7-3)); S.wk="School weeks through "+d.toLocaleDateString("en-US",{month:"long",day:"numeric"})+", and more add themselves"; } else S.bad.push("The school weeks did not start. Tap Start our weeks on Mom\u2019s Day."); } finally { pwHasDaily=d0; } }
// one quiet run of the app's own doors: no sheets, no toasts, one redraw at the end
function wvQuiet(fn){ const r=renderAll, a=afSaved, t=(typeof gwShowToast==="function")?gwShowToast:null; try{ renderAll=function(){}; afSaved=function(){ return true; }; if(t) gwShowToast=function(){}; return fn(); } finally { renderAll=r; afSaved=a; if(t) gwShowToast=t; } }
function wvFinish(S,part){ const p=Object.assign({},(wvPlan().at?{}:wvPlanPaths()),wvMark(part)); if(part==="curriculum"||part==="drills"||part==="notebooks") p["settings/setup/doneAt"]=Date.now(); wvSet(p);
  if(S.wk) S.lines.push(S.wk); S.part=part; _wv.busy=false; _wv.saved=S; wvForget(); wvGo("done"); try{ renderAll(); }catch(e){} }

// ── DRILLS: how much, which subjects, which days ──
// Cards help the books stick, so a subject with a book of hers CAN have our cards beside it: that row is saved as ours plus "both", the
// survey's own pair for "a book and use yours". A subject left off is "own", with the notebook questions a child gets today kept.
function wvSpell(k){ const all=wvBooks(k).filter(function(b){ return !b.fam&&/all about spelling|\baas\b/i.test(b.name); }), b=all[0]; if(!b) return null; const m=/([1-7])\D*$/.exec(b.name); return {b:b,lv:m?+m[1]:0,ok:!!(m&&+m[1]<=4)}; }
function wvSpellOn(k){ const u=(unitStudies||{}).all_about_spelling; return !!(u&&((u.enrolled||{})[k]||(u.kidStage||{})[k])); }
function wvBookIn(k,row){ return wvBooks(k).filter(function(b){ const r=svyKidSaved(k).book||{}, m=r[b.sk]?{row:r[b.sk]}:svbMatch(b.name); return m.row===row&&!m.part; }); }
function wvDr(k){ if(!_wv.dr) _wv.dr={}; const D=_wv.dr; if(D[k]) return D[k];
  const g=wvGradeKey(k), c=svyDrillChoices(g), dial=(function(){ try{ return mldDial(k); }catch(e){ return {}; } })(), on={}, live={}; wvLive(k).forEach(function(u){ if(u.row) live[u.row]=(live[u.row]||[]).concat([u.name]); });
  const rows=g?svmRowsFor(g).filter(function(r){ return live[r.key]||r.units.length; }):[];
  const sp=wvSpell(k), any=Object.keys(live).length>0; rows.forEach(function(r){ on[r.key]=!!live[r.key]||(!any&&(r.key==="math"||(r.key==="reading"&&!(sp&&sp.ok)))); });
  if(sp&&sp.ok) on.spell=(wvSpellOn(k)&&wvDrOnWeek(k))||!any;
  return D[k]={off:false,min:dial.stored?dial.minutes:(c[0]||10),had:dial.stored?dial.minutes:null,rows:rows,live:live,on:on,days:["Mon","Tue","Wed","Thu","Fri"].filter(function(d){ return _wv.days.indexOf(d)>=0; })}; }
function wvDrMin(m){ wvDr(_wv.kid).min=m; wvDraw(); }
function wvDrRow(r){ const d=wvDr(_wv.kid); if(d.live[r]||(r==="spell"&&wvSpellOn(_wv.kid)&&wvDrOnWeek(_wv.kid))){ _wv.msg="Those cards are going already. To stop one, open it on the Units page."; wvDraw(); return; } _wv.msg=""; d.on[r]=!d.on[r]; wvDraw(); }
function wvDrDay(x){ const d=wvDr(_wv.kid), y=WV_DAYS[x], i=d.days.indexOf(y); if(i>=0){ if(d.days.length<2) return; d.days.splice(i,1); } else d.days.push(y); d.days=WV_DAYS.filter(function(z){ return d.days.indexOf(z)>=0; }); wvDraw(); }
function wvDrOff(v){ wvDr(_wv.kid).off=v; wvDraw(); }
function wvDrOnWeek(k){ try{ return !!daInfo(k).has.drill||daOldDrills(k); }catch(e){ return false; } }
WV_VIEW.drill=function(){
  const k=_wv.kid; if(!_wv.kids[k]) return wvNoKids(); const nm=esc(cap(k)), g=wvGradeKey(k), d=wvDr(k), f=wvKidFoot(k), top="Drills";
  let h=svyH(nm+"\u2019s drills","Quick cards that help lessons stick.")+wvKidTabs(k)+wvGradeSel(k);
  if(!g) return {top:top,body:h+wvP("Pick a grade to see the cards."),back:f.back,go:f.go};
  if(d.off) return {top:top,body:h+wvNote("No drills for "+nm+" right now.")+wvLink("wvDrOff(false)","Add drills for "+nm),back:f.back,go:f.go};
  const c=svyDrillChoices(g); h+=svyLabel("Minutes a day")+svyRow3(c.map(function(m,x){ return svyChoice(d.min===m,"wvDrMin("+m+")",SVY_LEVELS[x],"about "+m+" min"); }));
  if(c.indexOf(d.min)<0) h+=wvP("Now: about "+d.min+" minutes a day.");
  h+=svyLabel("What should "+nm+" practice?")+'<div style="display:grid;gap:8px;margin-top:8px">';
  const line=function(key,ic,name,sub){ const on=!!d.on[key]; return svyPill(on,"wvDrRow('"+key+"')",'<div style="display:flex;gap:10px;align-items:center;text-align:left"><span style="font-size:20px">'+ic+'</span><span style="flex:1 1 auto"><span style="display:block">'+esc(name)+'</span><span style="display:block;font-size:11.5px;font-weight:600;color:#6b7280;margin-top:2px">'+sub+'</span></span>'+(on?'<span>\u2713</span>':'')+'</div>',';padding:10px 12px'); };
  const sp=wvSpell(k); if(sp) h+=sp.ok?line("spell","\u{1F524}","Spelling","Words from "+esc(sp.b.name)+", as "+nm+" reaches each lesson"):"";
  d.rows.forEach(function(r){ const live=d.live[r.key], names=(live||r.units.map(function(u){ return u.name; })); h+=line(r.key,r.pic,r.label,(live?"<b>On now:</b> ":"")+esc(names.slice(0,3).join(", "))+(names.length>3?" and "+(names.length-3)+" more":"")); });
  h+='</div>'+(sp&&!sp.ok?wvP(sp.lv?"Cards for "+esc(sp.b.name)+" aren\u2019t made yet.":"To drill your spelling book\u2019s words, put its level number in the book\u2019s name on the Curriculum page."):"");
  h+=wvDrOnWeek(k)?svyLabel("On the schedule")+wvP("Already on "+nm+"\u2019s week. Change the days on the Curriculum page."):svyLabel("On the schedule")+wvChips(WV_DAYS.slice(0,5).map(function(x,y){ return wvChip(d.days.indexOf(x)>=0,"wvDrDay("+y+")",x); }))+wvP("Fitted around "+nm+"\u2019s other work, inside your school day.");
  if(!Object.keys(d.live).length) h+=wvLink("wvDrOff(true)","No drills for "+nm+" right now",'#6b7280');
  return {top:top,body:h,back:f.back,go:f.go};
};
function wvDrillWeek(k,days){   // the same one write the "Card practice" sheet makes, for the days on the screen
  try{ if(wvDrOnWeek(k)) return 0; const w1=retrWeek(k), w2=retrWeek2(k), w3=retrWeek3(k), key={Mon:"mon",Tue:"tue",Wed:"wed",Thu:"thu",Fri:"fri"}, ids=Object.keys(DR_DAY_SHORT), want=days.map(function(d){ return ids.filter(function(i){ return i.slice(0,3)===key[d]; })[0]; }).filter(Boolean);
    const p=daPlan(w1,w2,"drill",want,w3); if(!p.on.length||!p.changed) return 0; const pl={week:p.week,week2:p.week2}; if(typeof drThreeIn==="function"&&drThreeIn(k,p.week3)) pl.week3=p.week3;
    let none=false; try{ none=_maxPlanWeek()===0&&_activeWeekEmpty(); }catch(e){} return drPlanWrite(k,pl,{rhythm:!none})?p.on.length:0; }catch(e){ try{ dbg("set-up drill week: "+e.message); }catch(x){} return 0; } }
function wvUnitIn(id,then){   // the family's own copy of a ready-made unit: made once, never written over
  if((unitStudies||{})[id]){ then(true); return; } const mk=STARTER_UNITS[id], u=mk&&mk(); if(!u||u._shell){ then(false); return; } u.addedTs=Date.now();
  db.ref("unitStudies/"+id).transaction(function(cur){ return cur?undefined:(typeof haUnitOut==="function"?haUnitOut(u):u); }).then(function(r){ if(r&&r.committed) unitStudies[id]=u; then(!!(unitStudies||{})[id]); }).catch(function(){ then(false); }); }
function wvSpellStart(k,then){ const sp=wvSpell(k), id="all_about_spelling"; if(!sp||!sp.ok||wvSpellOn(k)){ then(false); return; }
  wvUnitIn(id,function(ok){ const u=(unitStudies||{})[id]; if(!ok||!u){ then(false); return; } const nx=stParseLesson(sp.b.next), last=nx?nx.lesson-1:sp.b.done, knows=last>0?"Lesson "+last:"", w=_ustApply(u,k,sp.lv,knows,sp.b.sk,""); if(!w){ then(false); return; }
    const rec={stage:sp.lv,knows:knows,subject:sp.b.sk,map:"",ts:Date.now()}; _ustWrite(id,k,w,rec); if(!u.enrolled) u.enrolled={}; u.enrolled[k]=true; if(!u.kidStage) u.kidStage={}; u.kidStage[k]=rec; then(true); }); }
function wvUnitsStart(k,rows,then){   // our units for the rows that are ours now, by the one tap the Notebooks page has (one child at a time)
  const g0=gruPlan, p0=pkuPlan, mine=function(L){ return (L||[]).filter(function(x){ try{ const u=(unitStudies||{})[x.id]||STARTER_UNITS[x.id](); return rows.indexOf(svmRowOf(u,x.id))>=0; }catch(e){ return false; } }); };   // only the subjects she just picked, never everything the child could start
  gruPlan=function(c){ return mine(g0(c)); }; pkuPlan=function(c){ return mine(p0(c)); };
  let plan=[], door=null, msg=null; try{ if(gruGrade(k)){ plan=gruPlan(k)||[]; door=gruGo; msg=function(){ return gruMsg[k]; }; } else { plan=pkuPlan(k)||[]; door=pkuGo; msg=function(){ return pkuMsg[k]; }; } }catch(e){ plan=[]; }
  const got=function(){ return plan.filter(function(x){ const u=(unitStudies||{})[x.id]; return !!(u&&((u.enrolled||{})[k]||(u.kidStage||{})[k])); }).map(function(x){ return String(x.name||x.id); }); };
  if(!plan.length||!door){ gruPlan=g0; pkuPlan=p0; then([],0); return; } const keep=nbowAdd; let ok=false; try{ nbowAdd=function(){ return false; }; ok=door(k); }catch(e){ ok=false; } finally { nbowAdd=keep; gruPlan=g0; pkuPlan=p0; }   // drills alone never put a notebook on the week
  let n=0; const wait=function(){ if(ok&&msg()==="Starting\u2026"&&n++<80){ setTimeout(wait,250); return; } then(got(),plan.length); }; wait(); }
function wvSaveDrills(S){
  if(!svyLibReady()&&!_wv.lib){ _wv.lib=true; svyLibAsk(function(){ wvSaveDrills(S); }); return; }   // the notebook builder holds the list of what each grade starts
  const ks=wvKids().filter(function(k){ return wvGradeKey(k)&&!wvDr(k).off; }); if(!ks.length){ _wv.busy=false; _wv.msg="Pick a grade, or go back to your plan."; wvDraw(); return; }
  const p={}; ks.forEach(function(k){ const d=wvDr(k), sv=svyKidSaved(k), R="notebookSettings/"+k+"/setup/"; if(_wv.kids[k].grade) nbSetGradeOverride(k,_wv.kids[k].grade);
    const going=Object.keys(d.live).length>0;   // a child with cards already: a subject left alone stays as it is
    d.rows.forEach(function(r){ if(d.live[r.key]) return; const was=(sv.subjects||{})[r.key];
      if(d.on[r.key]){ if(was) p[R+"subjects/"+r.key]=null; if((sv.ownPractice||{})[r.key]) p[R+"ownPractice/"+r.key]=null; if(wvBookIn(k,r.key).length) p[R+"both/"+r.key]=true; }
      else if(!was&&!going){ p[R+"subjects/"+r.key]="own"; if(SVY_NB_ROWS[r.key]&&nbowHas(k)) p[R+"ownPractice/"+r.key]=true; } });
    if(!going) SVM_ROWS.forEach(function(r){ if(!d.rows.some(function(x){ return x.key===r[0]; })&&!(sv.subjects||{})[r[0]]) p[R+"subjects/"+r[0]]="own"; });   // a subject with nothing ready stays hers
    if(d.min!==d.had) try{ mldSet(k,d.min,mldDial(k).sittings); }catch(e){} });
  if(Object.keys(p).length) wvSet(p); ks.forEach(function(k){ if(wvPaper(k)) nbSetLookBack(k,""); });   // drills find what was missed from now on
  const q=ks.slice(), next=function(){ const k=q.shift(); if(!k){ wvFinish(S,"drills"); return; } const d=wvDr(k);
    const end=function(names,want){ wvQuiet(function(){ const n=wvDrillWeek(k,d.days), all=(d.on.spell&&wvSpellOn(k)?["Spelling words"]:[]).concat(names); if(!all.length&&!Object.keys(d.live).length){ S.bad.push("No new cards started for "+esc(cap(k))+". The Units page has more to pick from."); return; } S.lines.push("<b>"+esc(cap(k))+":</b> "+(all.length?esc(wvList(all)):esc(wvList(d.rows.filter(function(r){ return d.live[r.key]; }).map(function(r){ return r.label.toLowerCase(); })))+" cards, going already")+(n?", "+wvDayWords(d.days):"")+", about "+d.min+" min a day"); });
      if(names.length<want) S.bad.push((want-names.length)+" of "+want+" card sets did not start for "+esc(cap(k))+". Start them on the Units page."); next(); };
    const units=function(){ wvQuiet(function(){ wvUnitsStart(k,d.rows.filter(function(r){ return d.on[r.key]&&!d.live[r.key]; }).map(function(r){ return r.key; }),end); }); }; if(d.on.spell) wvSpellStart(k,units); else units(); };
  next();
}

// ── NOTEBOOKS: pages a day, subject by subject, paper or tablet ──
// The questions a notebook asks follow three of the survey's rows (reading, math, words). "Grade pages" on a subject with no cards of ours
// = the survey's own answer "We have our own" + "Yes, a little": the pages, and no cards. Pages that follow a book exist only for All About
// Spelling 1 to 4 today, and the screen says so for every other book. Pages of her own are a PDF on the Notebooks page (My pages).
function wvNb(k){ if(!_wv.nb) _wv.nb={}; const N=_wv.nb; if(N[k]) return N[k]; const g=wvGradeKey(k), b=svyBand(g), sv=svyKidSaved(k), has=nbowHas(k), pick={}, live={}; wvLive(k).forEach(function(u){ if(u.row) live[u.row]=true; });
  ["reading","math","language"].forEach(function(r){ const was=(sv.subjects||{})[r]; pick[r]=(live[r]||!was||(sv.ownPractice||{})[r])?"grade":(has?"none":"grade"); });
  const sp=wvSpell(k); pick.spell=(sp&&sp.ok)?((has&&wvSpellOn(k)&&!((((unitStudies||{}).all_about_spelling||{}).kidStage||{})[k]||{}).nbWords)?"none":"book"):"none";
  let pages=null, short=false; try{ short=nbShortOf(k); const p=ptwOf(k); if(p.from==="saved") pages=p.perDay; }catch(e){}
  return N[k]={off:false,has:has,live:live,pick:pick,pages:pages||(b?(wvBooks(k).length?b.pages-1:b.pages):3),was:pages,short:short,wasShort:short,mode:nbtMode(k)}; }
function wvNbPages(n){ const d=wvNb(_wv.kid); d.pages=n; d.short=false; wvDraw(); }
function wvNbShort(v){ wvNb(_wv.kid).short=v; wvDraw(); }
function wvNbPick(r,v){ wvNb(_wv.kid).pick[r]=v; wvDraw(); }
function wvNbMode(v){ wvNb(_wv.kid).mode=v; wvDraw(); }
function wvNbOff(v){ wvNb(_wv.kid).off=v; wvDraw(); }
// Notebooks and nothing else: what are they for? Her words for the main-school answer, word for word (2026-12-27); it never stops her.
const WV_MAIN="Our notebooks give your child steady daily practice. For a full school year, add a math program and good books to read together. We\u2019ll help you fit them in.";
function wvOnlyNb(){ return !wvHas("curriculum")&&!wvKids().some(function(k){ return _wv.kids[k].rows.length; })&&!_wv.fam.length; }
function wvUseHtml(){ if(!wvOnlyNb()) return ""; const u=_wv.use||svyUse(); return svyLabel("How will you use them?")+wvTwo(svyPill(u==="main","wvUse('main')","This is our main school"),svyPill(u==="extra","wvUse('extra')","Extra practice"))+(u==="main"?wvNote(WV_MAIN):""); }
function wvUse(v){ _wv.use=v; wvDraw(); }
WV_VIEW.note=function(){
  const k=_wv.kid; if(!_wv.kids[k]) return wvNoKids(); const nm=esc(cap(k)), g=wvGradeKey(k), d=wvNb(k), f=wvKidFoot(k), top="Notebooks", gw=g?esc(svyGradeWords(g)):"";
  let h=svyH(nm+"\u2019s notebook",WV_SAY.notebook+" It doesn\u2019t have to match your books.")+wvKidTabs(k)+wvGradeSel(k);
  if(!g) return {top:top,body:h+wvP("Pick a grade to see the pages."),back:f.back,go:f.go};
  if(d.off) return {top:top,body:h+wvNote("No notebook for "+nm+" right now.")+wvLink("wvNbOff(false)","Add a notebook for "+nm),back:f.back,go:f.go};
  if(d.short) h+=svyLabel("Pages a day")+wvBox(wvT("One page a day")+wvP("About 10 to 15 minutes."),true)+wvLink("wvNbShort(false)","Use the full notebook");
  else h+=svyLabel("Pages a day")+svyRow3(svyPageChoices(g).map(function(n){ return svyChoice(d.pages===n,"wvNbPages("+n+")",String(n),"about "+svyNbMin(g,n)+" min"); }))+wvLink("wvNbShort(true)","Just one page a day");
  // (a place for one more question here, for a child who gets a notebook: "Will this child do drills on a screen?" It waits for the
  // Notebooks page's own three choices, From the drills / No drills / Off, and is never asked of a family who already said.)
  if(k===wvKids()[0]) h+=wvUseHtml();
  h+=svyLabel("Subject by subject");
  const badge=function(t,ok){ return '<span style="flex:0 0 auto;background:'+(ok?'#DEF2F1':'#fde68a')+';color:'+(ok?'#2B7A78':'#78350f')+';font-size:11px;font-weight:800;padding:3px 9px;border-radius:12px">'+t+'</span>'; };
  const card=function(name,book,bd,opts,note){ return wvBox('<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT(name)+wvP(book)+'</div>'+bd+'</div>'+opts+(note?wvP(note):'')); };
  const two=function(r,a,b){ return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+[a,b].map(function(o){ return svyPill(d.pick[r]===o[0],"wvNbPick('"+r+"','"+o[0]+"')",o[1],';min-height:44px'); }).join("")+'</div>'; };
  const sp=wvSpell(k); if(sp) h+=sp.ok?card("Spelling",esc(sp.b.name),badge("Pages ready",true),two("spell",["book","Follow my book"],["none","None"]),"Each week\u2019s words, from the lesson "+nm+" is on."+(wvDrOnWeek(k)?"":" The word cards wait until you add drills.")):card("Spelling",esc(sp.b.name),badge("Not made yet",false),"",sp.lv?"Pages that follow this level aren\u2019t made yet.":"Put the level number in the book\u2019s name on the Curriculum page, and pages for Levels 1 to 4 can follow it.");
  let anyBook=!!sp;
  [["reading","Reading"],["math","Math"],["language","Words and grammar"]].forEach(function(r){ const bk=wvBookIn(k,r[0]).filter(function(b){ return !WV_SUBJ.some(function(s){ return s[2]===b.name; })&&WV_FAM.indexOf(b.name)<0; }); if(bk.length) anyBook=true;
    h+=card(r[1],bk.length?bk.map(function(b){ return esc(b.name); }).join(", "):"No book picked",bk.length?badge("Book pages not made yet",false):"",d.live[r[0]]?"":two(r[0],["grade","Ready-made, "+gw],["none","None"]),d.live[r[0]]?"Its pages come with the cards "+nm+" is on.":bk.length?"Pages that follow this book aren\u2019t made yet. The ready-made ones practice "+gw+" work in their own order.":""); });
  h+=wvP("Science, history and the rest get pages from their drill cards. Add those in Drills.")+(anyBook?"":wvNote("No books in yet? Start with the ready-made pages. When you add a book, come back here to match it. Nothing gets redone."));
  h+='<div id="wv-own-pages">'+wvNote("Have pages of your own? Once this is saved, add them as a PDF on the Notebooks page, under My pages. One prints each school day.")+'</div>';   // WVOWNPAGES: what a mom does when her book's pages aren't made waits for Adrienne's answer (2026-12-27)
  h+=svyLabel("How will "+nm+" do them?")+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+svyPill(d.mode!=="tablet","wvNbMode('print')","On paper",';min-height:44px')+svyPill(d.mode==="tablet","wvNbMode('tablet')","On a tablet",';min-height:44px')+'</div>';
  h+=svyLabel("Growing into it")+wvP(WV_SAY.teach+" When a week goes well, let "+nm+" do one page alone, then two.");
  if(!d.has) h+=wvLink("wvNbOff(true)","No notebook for "+nm+" right now",'#6b7280');
  return {top:top,body:h,back:f.back,go:f.go};
};
// A child who does no drills: the notebook brings old skills back by itself (the Notebooks page's "No drills"). It asks from the grade's own
// cards, so the subjects she picked ready-made pages for get their cards, as Drills would give them, and nothing goes on the week for it.
// Not a child with drills or cards going, one who chose already, or Pre-K and K (their daily boxes mix old and new). Drills later turn it back.
function wvNbSelf(k){ const d=wvNb(k); try{ if(d.has||wvDrOnWeek(k)||wvLive(k).length||((notebookSettings||{})[k]||{}).lookBack||["PreK","K"].indexOf(wvGradeKey(k))>=0) return null; const rows=svmRowsFor(wvGradeKey(k)).filter(function(r){ return r.units.length; }).map(function(r){ return r.key; }), L=["reading","math","language"].filter(function(r){ return d.pick[r]==="grade"&&rows.indexOf(r)>=0; }); return L.length?L:null; }catch(e){ return null; } }
function wvSaveNotebooks(S){
  if(!svyLibReady()&&!_wv.lib){ _wv.lib=true; svyLibAsk(function(){ wvSaveNotebooks(S); }); return; }   // the notebook builder, once
  const ks=wvKids().filter(function(k){ return wvGradeKey(k)&&!wvNb(k).off; }); if(!ks.length){ _wv.busy=false; _wv.msg="Pick a grade, or go back to your plan."; wvDraw(); return; }
  const p={}; ks.forEach(function(k){ const d=wvNb(k), sv=svyKidSaved(k), R="notebookSettings/"+k+"/setup/"; if(_wv.kids[k].grade) nbSetGradeOverride(k,_wv.kids[k].grade);
    ["reading","math","language"].forEach(function(r){ if(d.live[r]) return; const on=d.pick[r]==="grade", was=(sv.subjects||{})[r]; if(d.has&&on&&!was) return; if(was!=="own") p[R+"subjects/"+r]="own"; if(((sv.ownPractice||{})[r]===true)!==on) p[R+"ownPractice/"+r]=on?true:null; });
    d.self=wvNbSelf(k); if(d.self) d.self.forEach(function(r){ const was=(sv.subjects||{})[r]; delete p[R+"subjects/"+r]; delete p[R+"ownPractice/"+r]; if(was) p[R+"subjects/"+r]=null; if((sv.ownPractice||{})[r]) p[R+"ownPractice/"+r]=null; if(wvBookIn(k,r).length) p[R+"both/"+r]=true; });
    if(!d.has) SVM_ROWS.forEach(function(r){ if(SVY_NB_ROWS[r[0]]||(sv.subjects||{})[r[0]]||d.live[r[0]]) return; p[R+"subjects/"+r[0]]="own"; }); });   // no pages of ours in these: no cards
  if(_wv.use&&_wv.use!==svyUse()) p["settings/setup/use"]=_wv.use;
  wvSet(p);
  const q=ks.slice(), next=function(){ const k=q.shift(); if(!k){ wvFinish(S,"notebooks"); return; } const d=wvNb(k); if(d.self){ const rows=d.self; d.self=null; wvQuiet(function(){ nbSetLookBack(k,"paper"); wvUnitsStart(k,rows,function(names){ if(!names.length){ nbSetLookBack(k,""); rows.forEach(function(r){ const o={}; o["notebookSettings/"+k+"/setup/subjects/"+r]="own"; o["notebookSettings/"+k+"/setup/ownPractice/"+r]=true; wvSet(o); }); } one(k,d); }); }); } else one(k,d); }, one=function(k,d){ let on=false;
    wvQuiet(function(){ try{ if(d.short!==d.wasShort) nbSetShort(k,d.short); if(!d.short&&d.pages!==d.was) ptwSet(k,"perDay",d.pages); if(d.mode!==nbtMode(k)) nbtSetMode(k,d.mode); nbSetupGo(k); if(!nbowHas(k)) nbowAdd(k); on=nbowHas(k); }catch(e){ try{ dbg("set-up notebook: "+e.message); }catch(x){} } });
    const end=function(sp){ if(on) S.lines.push("<b>"+esc(cap(k))+":</b> "+(d.short?"1 page":d.pages+" pages")+" a day, "+(d.mode==="tablet"?"on a tablet":"on paper")+(sp?", with "+esc(wvSpell(k).b.name)+" words":"")+(wvPaper(k)?". Old skills come back by themselves":"")); else S.bad.push(esc(cap(k))+"\u2019s notebook did not go on the week. Add it on the Curriculum page."); next(); };
    if(d.pick.spell==="book"&&wvSpell(k)&&wvSpell(k).ok){ const words=function(){ wvQuiet(function(){ if(wvSpellOn(k)) nbsSet("all_about_spelling",k,"nbWords","all"); }); end(wvSpellOn(k)); }; if(wvSpellOn(k)) words(); else wvSpellStart(k,words); } else { if(wvSpellOn(k)&&d.pick.spell==="none") wvQuiet(function(){ nbsSet("all_about_spelling",k,"nbWords",""); }); end(false); } };
  next();
}

// ── CHORES: one page of questions, one list to look over ──
// The Household page already has a full set-up (floors, rooms, chores by age, getting ready, pets, minutes, Turn it on). Here it is run
// for her on a COPY of the household, room by room, with its own picks: who is old enough, who has the least so far, the lightest day.
// She sees one list. Save runs it once more with her ticks and puts it all in one write, then the same "Turn it on". Nothing of its rules
// is copied here, so a change there is a change here.
const WV_ROOMS=[["kitchen","Kitchen"],["living","Living room"],["bath","Bathroom"],["bed","Kids\u2019 rooms"],["dining","Dining room"],["laundry","Laundry"],["entry","Entry"],["playroom","Playroom"],["school","School room"],["porch","Yard and porch"]];
function wvCh(){ if(_wv.ch) return _wv.ch; const pets={}; return _wv.ch={own:false,rooms:{kitchen:1,living:1,bath:1,bed:1},share:false,pets:pets,care:true,min:{},dec:{},mine:{}}; }
function wvChGate(){ try{ return hhRoomsOwn()&&!((hhSetupRec()||{}).doneAt); }catch(e){ return false; } }
function wvBand(k){ const g=wvGradeKey(k), n=g==="PreK"?-1:g==="K"?0:parseInt(g,10); return !isFinite(n)?null:n<=0?0:n<=2?1:n<=5?2:n<=8?3:4; }
function wvChMin(k){ const c=wvCh(); if(c.min[k]!=null) return c.min[k]; const b=wvBand(k); return b==null?15:NF_BAND_LIM[b][0]; }
function wvChTap(f,v){ const c=wvCh(); if(c[f][v]) delete c[f][v]; else c[f][v]=1; _wv.chRows=null; wvDraw(); }
function wvChSet(f,v){ wvCh()[f]=v; _wv.chRows=null; wvDraw(); }
function wvChStep(i,n){ const k=wvKids()[i], c=wvCh(); c.min[k]=Math.max(5,Math.min(120,wvChMin(k)+n)); _wv.chRows=null; wvDraw(); }
function wvPetName(k,v){ const c=wvCh(); if(!c.petn) c.petn={}; c.petn[k]=String(v).slice(0,80); _wv.chRows=null; }
function wvChMine(w,v){ wvCh().mine[w]=String(v).slice(0,400); }
function wvChWho(){ return wvKids().concat(wgAdults()); }
function wvWho(w){ return esc(hhWhoName(w)); }
WV_VIEW.chores=function(){
  const c=wvCh(), ks=wvKids(), need=ks.filter(function(k){ return !wvGradeKey(k)||_wv.kids[k].grade; });
  let h=svyH("Chores that fit your family","We pick by age and keep each child inside their minutes.");
  h+=need.map(wvGradeSel).join("");
  h+=svyLabel("Do you have a chore list already?")+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+svyPill(!c.own,"wvChSet('own',false)","Help me build one",';min-height:44px')+svyPill(c.own,"wvChSet('own',true)","Yes, I\u2019ll put ours in",';min-height:44px')+'</div>';
  if(c.own) h+=wvP("Type each person\u2019s chores with a comma between. They start as every day. You can change any one after.")+wvChWho().map(function(w){ return svyLabel(wvWho(w))+'<div style="margin-top:6px">'+wvIn("wv-m-"+w,c.mine[w]||"","wvChMine('"+w+"',this.value)","Dishes, feed the dog")+'</div>'; }).join("");
  else { h+=svyLabel("Which rooms?")+wvChips(WV_ROOMS.map(function(r){ return wvChip(!!c.rooms[r[0]],"wvChTap('rooms','"+r[0]+"')",r[1]); }));
    if(c.rooms.bed&&ks.length>1) h+=svyLabel("Do the kids share a room?")+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+svyPill(!c.share,"wvChSet('share',false)","Each has their own",';min-height:44px')+svyPill(c.share,"wvChSet('share',true)","They share one",';min-height:44px')+'</div>';
    h+=svyLabel("Pets")+wvChips(PET_KINDS.map(function(p){ return wvChip(!!c.pets[p[0]],"wvChTap('pets','"+p[0]+"')",p[1]+" "+esc(p[2])); }))+PET_KINDS.filter(function(p){ return c.pets[p[0]]; }).map(function(p){ return '<div style="margin-top:8px">'+wvIn("wv-pet-"+p[0],(c.petn||{})[p[0]]||"","wvPetName('"+p[0]+"',this.value)","Name of the "+p[3]+", if you like")+'</div>'; }).join(""); }
  if(ks.length) h+=svyLabel("Minutes of chores a day")+wvBox(ks.map(function(k,i){ const g=wvGradeKey(k); return '<div style="display:flex;align-items:center;gap:8px;min-height:46px"><div style="flex:1 1 auto;min-width:0">'+wvT(esc(cap(k))+(g?" \u00B7 "+esc(nbLvShort(g)):""))+'</div>'+wvStepBtn("wvChStep("+i+",-5)","\u2212","Less for "+cap(k))+'<b style="min-width:52px;text-align:center;font-size:13.5px;color:#1f2937">'+wvChMin(k)+' min</b>'+wvStepBtn("wvChStep("+i+",5)","+","More for "+cap(k))+'</div>'; }).join(""));
  h+=wvNote("Next you see every chore, who has it and when. Untick what you don\u2019t want.");
  return {top:"Chores",step:"1 of 3",body:h,back:wvBtn("wvGo('plan')","Back"),go:wvBtn("wvChNext()","Next",true)};
};
function wvStepBtn(click,t,lab){ return '<button onclick="'+click+'" aria-label="'+esc(lab)+'" style="min-width:44px;min-height:44px;border-radius:12px;border:1.5px solid #d1d5db;background:#fff;color:#374151;'+WV_F+'font-size:18px;font-weight:800;cursor:pointer">'+t+'</button>'; }
// run fn on a copy of the household; every write it makes is caught and folded into one → {up, out}
function wvSim(fn){
  const keep={h:householdData,a:_hsApply,r:hhRender,g:wcGradeOf,t:mwToast,n:renderAll}, up={}; let out=null;
  const put=function(root,path,v){ const p=path.split("/"); let o=root; for(let i=0;i<p.length-1;i++){ if(!o[p[i]]||typeof o[p[i]]!=="object") o[p[i]]={}; o=o[p[i]]; } if(v===null) delete o[p[p.length-1]]; else o[p[p.length-1]]=(v&&typeof v==="object")?JSON.parse(JSON.stringify(v)):v; };
  householdData=JSON.parse(JSON.stringify(householdData||{}));
  _hsApply=function(u){ Object.keys(u).forEach(function(k){ put(householdData,k.slice(10),u[k]); Object.keys(up).forEach(function(x){ if(x.indexOf(k+"/")===0) delete up[x]; });
      const over=Object.keys(up).filter(function(x){ return k.indexOf(x+"/")===0&&up[x]&&typeof up[x]==="object"; })[0]; if(over) put(up[over],k.slice(over.length+1),u[k]); else up[k]=(u[k]&&typeof u[k]==="object")?JSON.parse(JSON.stringify(u[k])):u[k]; }); return u; };
  hhRender=function(){}; renderAll=function(){}; mwToast=function(){}; wcGradeOf=function(k){ const g=wvGradeKey(k); return g==="PreK"?-1:g==="K"?0:(parseInt(g,10)>=1?parseInt(g,10):null); };
  try{ out=fn(); } finally { householdData=keep.h; _hsApply=keep.a; hhRender=keep.r; wcGradeOf=keep.g; mwToast=keep.t; renderAll=keep.n; hsOpen=wcOpen=wcpOpen=wgOpen=nfOpen=false; hsDraft=wcDraft=wcpDraft=wcpPets=wgDraft=nfDraft=null; }
  return {up:up,out:out};
}
function wvChRun(){   // the Household page's own steps, in its own order
  const c=wvCh(), ks=wvKids(), rows=[], cares=[], extra={}, dadD=wvDad()?wvDadIs():null, ready=wvCare(); let care=0, dn=0;
  const apply=function(D,who){ (D||[]).forEach(function(r,i){ const x=c.dec[r.id]; if(!x) return; if(x.who&&x.who!==r.who) who(i,x.who); if(x.on!=null) r.on=x.on; }); if(dadD) (D||[]).forEach(function(r){ if(r.who==="dad"&&/^wk:\d$/.test(r.cad)&&dadD.indexOf(+r.cad.slice(3))<0) r.cad="wk:"+dadD[dn++%dadD.length]; }); };
  return wvSim(function(){
    if(!hhSetupRec()) hsStart();
    if(!wcRooms().length){ hsGo("floors"); hsDraft={main:true}; hsSave(); hsDraft={main:1}; hsSave(); hsDraft=[];
      if(!c.own) WV_ROOMS.forEach(function(r){ if(!c.rooms[r[0]]) return; if(r[0]!=="bed"){ hsOptTap(r[0],1); return; } if(!ks.length) return; if(c.share||ks.length===1){ hsOptTap("bed",1); hsDraft[hsDraft.length-1].name=ks.length===1?cap(ks[0])+"\u2019s room":"Kids\u2019 room"; } else ks.forEach(function(k){ hsOptTap("bed",1); hsDraft[hsDraft.length-1].name=cap(k)+"\u2019s room"; }); });
      hsSave(); if(hsScr==="beds"){ const B=hsBeds(); B.forEach(function(r,i){ hsDraft[r[0]]=(c.share||ks.length===1)?ks.slice():[ks[i]]; }); hsSave(); } }
    if(!c.own) wcRooms().forEach(function(id){ wcGo("room:"+id); apply(wcDraft,wcSetWho); (wcDraft||[]).forEach(function(r){ rows.push({id:r.id,emoji:r.emoji,label:r.label,who:r.who,cad:r.cad,min:r.minutes,on:r.on,at:hhRoomName(id)}); }); wcSave(); });
    ks.forEach(function(k){ wcpGo("care:"+k); if(!ready) wcpDraft.forEach(function(r){ if(!r.saved) r.on=false; }); else { wcpDraft.forEach(function(r){ if((c.cdec||{})[r.id]!=null) r.on=c.cdec[r.id]; });
      ["morning","evening"].forEach(function(sl){ String((c.cown||{})[k+"|"+sl]||"").split(/[,\n]+/).map(function(t){ return t.trim().slice(0,80); }).filter(Boolean).forEach(function(t){ if(wcpOwnAdd(t.charAt(0).toUpperCase()+t.slice(1))){ const o=wcpDraft[wcpDraft.length-1]; o.slot=sl; o.typed=true; } }); }); wcpDraft.forEach(function(r){ cares.push({id:r.id,who:k,slot:r.slot,label:r.label,emoji:r.emoji,on:!!r.on,typed:!!r.typed}); }); } care+=wcpDraft.filter(function(r){ return r.on; }).length; wcpSave(); });
    wcpGo("pets"); if(!c.own) PET_KINDS.forEach(function(p){ if(c.pets[p[0]]&&!wcpPets[p[0]]) wcpPetKind(p[0]); if(c.pets[p[0]]&&(c.petn||{})[p[0]]) wcpPetNames(p[0],c.petn[p[0]]); }); apply(wcpDraft,wcpSetWho); wcpDraft.forEach(function(r){ rows.push({id:r.id,emoji:r.emoji,label:r.label,who:r.who,cad:r.cad,min:r.minutes,on:r.on,at:"Pets",pet:true}); }); wcpSave();
    wgGo(); wgSave();
    if(c.own){ const u={}, day=_hhIsoLocal(Date.now()), seen={}; let n=0; wvChWho().forEach(function(w){ String(c.mine[w]||"").split(/[,\n]+/).map(function(s){ return s.trim().slice(0,80); }).map(function(s){ return s.charAt(0).toUpperCase()+s.slice(1); }).filter(Boolean).forEach(function(t){ const kid=wcIsKid(w), id="wt_own_"+hhSlug(t).slice(0,48)+"_"+w; if(seen[id]) return; seen[id]=1; const x=c.dec[id]||{}; const cad=x.cad||"daily"; rows.push({id:id,emoji:"\u{1F9F9}",label:t,who:w,cad:cad,min:10,on:x.on!==false,at:"",mine:true}); if(x.on===false) return;
        const area=hhGuessArea(t,"",""), b=wcBand(w); u["household/jobs/"+id]={label:t,cad:cad,slot:kid?"chores":"",pts:kid?[5,5,10,15,15][b==null?0:b]:0,who:w,src:kid?{kind:"new"}:{kind:w==="dad"?"dadChore":"momChore",id:id},source:"walkthrough "+day,area:area,floor:"",room:"any",level:1,status:"active",verdict:"",note:"",order:_hhNextOrder(w,kid?"chores":"")+(n++),ts:Date.now(),emoji:"\u{1F9F9}",minutes:10}; }); }); if(n) _hsApply(u); }
    nfGo("limits"); nfDraft.forEach(function(r){ if(ks.indexOf(r.who)>=0){ const was=r.school||1; r.school=wvChMin(r.who); r.weekend=Math.max(r.school,Math.round(r.weekend*r.school/was/5)*5); } else if(r.who==="dad"&&dadD){ r.school=c.dad==="eve"?20:Math.min(r.school,30); r.weekend=Math.max(r.weekend,120); } }); nfSave();
    wvTurnSave(rows,extra);
    return {rows:rows,care:care,cares:cares,extra:extra};
  });
}
function wvChNext(){ const c=wvCh(), miss=wvKids().filter(function(k){ return !wvGradeKey(k); }); if(miss.length&&!c.own){ _wv.msg="Pick a grade for "+wvList(miss.map(cap))+" first, so we can pick by age."; wvDraw(); return; }
  if(c.own&&!Object.keys(c.mine).some(function(w){ return String(c.mine[w]).trim(); })){ _wv.msg="Type a chore for someone first."; wvDraw(); return; } _wv.chRows=null; wvGo("chlist"); }
// The room lists hold more than a child can do, so only what fits the minutes starts ticked: every-day jobs first (up to four fifths of the
// time), a job from each room in turn, then the weekly ones. The rest wait under "more to add". What she ticks or moves herself always stands.
function wvChTrim(rows){ const c=wvCh(); wvKids().forEach(function(k){ const lim=wvChMin(k); let used=0; const mine=rows.filter(function(r){ return r.who===k&&r.on&&!r.pet&&!r.mine; });
    const turn=function(L){ const by={}, ord=[]; L.forEach(function(r){ if(!by[r.at]){ by[r.at]=[]; ord.push(r.at); } by[r.at].push(r); }); ord.sort(function(a,b){ return (/room$/.test(b)&&b.indexOf(cap(k))===0?1:0)-(/room$/.test(a)&&a.indexOf(cap(k))===0?1:0); }); const out=[]; for(let n=0;out.length<L.length;n++) ord.forEach(function(a){ if(by[a][n]) out.push(by[a][n]); }); return out; };
    const day=function(r){ return r.min*wcWeekly(r.cad)/7; }, daily=mine.filter(function(r){ return r.cad==="daily"; }), other=mine.filter(function(r){ return r.cad!=="daily"; });
    [[turn(daily),lim*.8],[turn(other),lim]].forEach(function(z){ z[0].forEach(function(r){ const x=c.dec[r.id]; if(x&&!x.auto&&x.on){ used+=day(r); return; } if(used+day(r)<=z[1]+.01) used+=day(r); else { c.dec[r.id]={on:false,who:k,auto:true}; r.on=false; } }); }); }); }
function wvChRows(){ if(!_wv.chRows){ const c=wvCh(); Object.keys(c.dec).forEach(function(id){ if(c.dec[id].auto) delete c.dec[id]; }); _wv.chRows=wvChRun().out; if(!c.own) wvChTrim(_wv.chRows.rows); } return _wv.chRows; }
function wvChMore(w){ _wv.more=w; wvDraw(); }
function wvChTick(i){ const r=wvChRows().rows[i], c=wvCh(); if(!r) return; const d=c.dec[r.id]=Object.assign({},c.dec[r.id]); d.on=!r.on; d.who=r.who; r.on=!r.on; wvDraw(); }
function wvChGive(i,w){ const r=wvChRows().rows[i], c=wvCh(); if(!r) return; c.dec[r.id]={on:true,who:w}; r.who=w; r.on=true; wvDraw(); }
function wvChCad(i,v){ const r=wvChRows().rows[i], c=wvCh(); if(!r) return; c.dec[r.id]=Object.assign({on:true},c.dec[r.id],{cad:v}); r.cad=v; wvDraw(); }
WV_VIEW.chlist=function(){
  const R=wvChRows(), who=wvChWho(), day=function(r){ return r.cad==="daily"?r.min:r.min*wcWeekly(r.cad)/7; };
  let h=svyH("Here is your list",(wvCh().own?"":"This is what fits each child\u2019s minutes. ")+"Tap a chore to untick it. Tap Move to give it to someone else.");
  who.forEach(function(w){ const mine=R.rows.map(function(r,i){ return [r,i]; }).filter(function(x){ return x[0].who===w; }); if(!mine.length) return; const kid=wvKids().indexOf(w)>=0, m=Math.round(mine.reduce(function(a,x){ return a+((x[0].on&&!x[0].pet)?day(x[0]):0); },0)), lim=kid?wvChMin(w):0;
    h+=wvBox(wvT(wvWho(w)+(kid?" \u00B7 about "+m+" of "+lim+" min a day":""))+(kid&&m>lim?wvP("That is over. The plan does what fits each day, and the rest waits its turn."):!kid&&!mine.some(function(x){ return x[0].on; })?wvP("Too big for the kids yet. Tick any you want on your list."):"")+mine.filter(function(x){ return x[0].on||!kid||_wv.more===w||_wv.open==="c"+x[1]; }).map(function(x){ const r=x[0], i=x[1], op=_wv.open==="c"+i;
      return '<div style="display:flex;align-items:center;gap:6px;border-top:1px solid #e5e7eb;margin-top:6px;padding-top:4px"><button onclick="wvChTick('+i+')" aria-pressed="'+(r.on?'true':'false')+'" style="flex:1 1 auto;min-width:0;min-height:44px;background:none;border:none;text-align:left;cursor:pointer;'+WV_F+'font-size:13.5px;font-weight:700;color:'+(r.on?'#1f2937':'#6b7280')+';display:flex;gap:8px;align-items:center;padding:4px 0"><span style="font-size:18px">'+(r.on?'\u2611':'\u2610')+'</span><span>'+r.emoji+' '+esc(r.label)+'<span style="display:block;font-size:11.5px;font-weight:600;color:#6b7280">'+(r.at?esc(r.at)+" \u00B7 ":"")+esc(wcpCadWord(r.cad))+' \u00B7 '+r.min+' min'+(wvTurnOf(r).length?' \u00B7 turns with '+wvList(wvTurnOf(r).map(function(k){ return esc(cap(k)); })):'')+'</span></span></button>'+wvLink("wvOpenRow('c"+i+"')",op?"Done":"Move")+'</div>'+(op?wvChips(who.map(function(p){ return wvChip(p===w,"wvChGive("+i+",'"+p+"')",wvWho(p)); }))+(wvTurnOk(r)&&r.on&&!r.pet?svyLabel("Take turns, a week each, with")+wvChips(wvKids().filter(function(k){ return k!==w; }).map(function(k){ return wvChip(wvTurnOf(r).indexOf(k)>=0,"wvTurn("+i+",'"+k+"')",esc(cap(k))); })):"")+(r.mine?wvChips([["daily","Every day"],["wk:5","Saturdays"],["wk:0,2,4","Mon, Wed, Fri"]].map(function(z){ return wvChip(r.cad===z[0],"wvChCad("+i+",'"+z[0]+"')",z[1]); })):""):''); }).join("")+(kid&&_wv.more!==w&&mine.some(function(x){ return !x[0].on; })?wvLink("wvChMore('"+w+"')",mine.filter(function(x){ return !x[0].on; }).length+" more to add when "+esc(cap(w))+" is ready"):"")); });
  h+=wvNote((wvCh().own?"They all start now.":"Daily chores start now. Weekly jobs start after two weeks, so the first weeks stay light. Pet jobs don\u2019t count in the minutes.")+" Change any of it on the Household page.");
  return {top:"Chores",step:"2 of 3",body:h,back:wvBtn("wvGo('chores')","Back"),go:wvBtn("wvGo('chmore')","Next",true)};
};
function wvSaveChores(S){
  if(typeof rlHistReady==="function"&&!rlHistReady()&&(_wv.hw=(_wv.hw||0)+1)<60){ setTimeout(function(){ if(_wv) wvSaveChores(S); },150); return; }   // the switch needs the chore history; it is on its way (asked for when the part opened)
  const R=wvChRun(), on=R.out.rows.filter(function(r){ return r.on; }); if(!on.length&&!R.out.care){ _wv.busy=false; _wv.msg="Nothing is ticked yet."; wvDraw(); return; }
  wvKids().forEach(function(k){ if(_wv.kids[k].grade) nbSetGradeOverride(k,_wv.kids[k].grade); });
  wvPetNames(R.up); wvQuiet(function(){ _hsApply(R.up); }); Object.keys(R.out.extra).forEach(function(p){ const k=p.split("/").pop(); if(typeof rotationPeriod!=="undefined"&&rotationPeriod) rotationPeriod[k]=R.out.extra[p]; db.ref(p).set(R.out.extra[p]); }); S.lines.push(on.length+" chore"+(on.length===1?"":"s")+(R.out.care?" and "+R.out.care+" getting-ready steps":"")); wvSaveHouse(S); wvChores=function(ok,why){ if(ok) S.lines.push("Everyone\u2019s lists are on"); else S.bad.push((why||"The lists are saved, but not on yet.")+" The Household page keeps a Finish button for you."); wvFinish(S,"chores"); };
  let why=""; const c0=window.confirm, t0=(typeof hpTell==="function")?hpTell:null, r0=hhRender; let r=null; nfScr="done"; nfOpen=true; nfMsg=""; const off0=nfrOff; nfrOff=wvCh().own;   // her own chores all start now; ours start light
  try{ window.confirm=function(){ return true; }; if(t0) hpTell=function(m){ why=String(m||""); }; hhRender=function(){}; r=nfTurnOn(); }catch(e){ why="Turning it on stopped part way."; r=null; } finally { window.confirm=c0; hhRender=r0; nfrOff=off0; }   // her "Save and turn it on" is the yes the two questions ask for
  const fin=function(ok){ if(t0) hpTell=t0; nfOpen=false; wvChores(ok===true||nfAllOn(),nfMsg); };
  if(r&&typeof r.then==="function") r.then(fin,function(){ fin(false); }); else fin(r);
}
let wvChores=null;

// WVHOME_START — how the house runs (Adrienne 2026-12-27, part 5 of "Build in that order": getting ready lists, laundry, stars or check marks,
// foods to avoid, when Dad is home; drawings 14 and 16). One page after the chore list, four closed boxes with the guess already in words, so
// a mom who likes the guesses taps once. Inside each, only what follows from what she picked.
//   getting ready → the same steps the Household walkthrough saves · stars → settings/stars, config/rewards, storeCfg, choreVerify, spotCheck
//   · school waits → config/routineRules/schoolWaits · laundry → laundryLine · Dad's days → his weekly jobs and his minutes
//   · turns → the chore card's own 🔁 · pets by name → household/animals, so they are never typed twice
const WV_BUY=[["screen","\u{1F4FA}","Screen time",60],["treat","\u{1F368}","A treat",20],["late","\u{1F319}","Stay up late",50],["dinner","\u{1F355}","Pick dinner",40],["trip","\u{1F3DE}\uFE0F","A trip out",300]];
const WV_D7=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
function wvCare(){ const c=wvCh(); return c.careSet?c.care:!c.own; }
function wvCareSet(v){ const c=wvCh(); c.care=v; c.careSet=1; _wv.chRows=null; wvDraw(); }
function wvStar(){ const c=wvCh(); if(!c.star) c.star={marks:false,buy:{},own:"",spin:false,look:false,extra:false,wait:false}; return c.star; }
function wvStarSet(f,v){ wvStar()[f]=v; wvDraw(); }
function wvStarBuy(k){ const b=wvStar().buy; if(b[k]) delete b[k]; else b[k]=1; wvDraw(); }
function wvStarOwn(v){ wvStar().own=String(v).slice(0,40); }
function wvHasShop(){ return Array.isArray(rewardCatalog)&&rewardCatalog.length>0; }
function wvStarBuys(){ const s=wvStar(), out=WV_BUY.filter(function(b){ return s.buy[b[0]]; }).map(function(b){ return {emoji:b[1],label:b[2],cost:b[3]}; }); if(s.own.trim()) out.push({emoji:"\u{1F381}",label:s.own.trim(),cost:50}); return out; }
function wvStarWords(){ const s=wvStar(), B=wvStarBuys(); return s.marks?"Just check marks":"Stars as soon as they tick"+(s.look?", after you look":"")+". "+(wvHasShop()?"Your store stays as it is.":B.length?"For sale: "+wvList(B.map(function(b){ return esc(b.label.charAt(0).toLowerCase()+b.label.slice(1)); }))+".":"Nothing to buy yet."); }
// Dad, or whoever the family calls the second grown-up
function wvDad(){ return wgAdults().indexOf("dad")>=0; }
function wvDadIs(){ const c=wvCh(); return c.dad==="eve"?[5,6]:c.dad==="days"&&Object.keys(c.dadOn||{}).length?Object.keys(c.dadOn).map(Number).sort():null; }
function wvDadSet(v){ const c=wvCh(); c.dad=v; if(v==="days"&&!c.dadOn) c.dadOn={5:1,6:1}; _wv.chRows=null; wvDraw(); }
function wvDadDay(i){ const c=wvCh(); if(c.dadOn[i]){ if(Object.keys(c.dadOn).length>1) delete c.dadOn[i]; } else c.dadOn[i]=1; _wv.chRows=null; wvDraw(); }
function wvDadWords(){ const c=wvCh(), D=wvDadIs(); return !D?"Any day":c.dad==="eve"?"Evenings and weekends":wvList(D.map(function(i){ return WV_D7[i]; })); }
// ── laundry: the loads this family has, guessed ──
function wvLau(){ const c=wvCh(); if(!c.lau) c.lau={on:false,at:"1",n:1,when:"afternoon",mat:5,ed:{},off:{}}; return c.lau; }
function wvLauHas(){ return typeof laundryLine!=="undefined"&&laundryLine&&Object.keys(laundryLine).length>0; }
function wvLauSet(f,v){ const L=wvLau(); L[f]=v; if(f!=="when") Object.keys(L.ed).forEach(function(k){ delete L.ed[k].home; }); wvDraw(); }
function wvLauEd(id,f,v){ const L=wvLau(); if(!L.ed[id]) L.ed[id]={}; L.ed[id][f]=v; wvDraw(); }
function wvLauOff(id){ const L=wvLau(); if(L.off[id]) delete L.off[id]; else L.off[id]=1; wvDraw(); }
function wvCoopDays(){ const o={}; try{ Object.values((calendarData&&calendarData.coops)||{}).forEach(function(c){ (Array.isArray(c&&c.dates)?c.dates:Object.values((c&&c.dates)||{})).forEach(function(d){ if(d>=_todayStr()) o[(pwDate(d).getDay()+6)%7]=1; }); }); }catch(e){} return o; }
// washed on: a load a day (or what she says), on days without co-op, the kids' own first; a child from about 3rd grade does their own
function wvLauRows(){ const L=wvLau(), D=llDefaultItems(), co=wvCoopDays(), used={}, days=[0,1,2,3,4,5].filter(function(d){ return !co[d]; }), out=[]; let at=0;
  Object.keys(D).filter(function(id){ return id!=="momdad"||wvDad(); }).concat(wvDad()?[]:["mom"]).forEach(function(id){ const kid=wvKids().indexOf(id)>=0, x=D[id]||{label:"Your clothes",emoji:"\u{1F45A}"}, e=L.ed[id]||{}, b=kid?wvBand(id):null; let h=e.home;
    if(L.off[id]){ out.push({id:id,label:x.label,emoji:x.emoji,off:true}); return; }
    if(h==null){ if(L.at==="mat") h=L.mat; else { while(at<days.length-1&&(used[days[at]]||0)>=L.n) at++; h=days[at]; } } used[h]=(used[h]||0)+1;
    out.push({id:id,label:x.label,emoji:x.emoji,home:h,doer:e.doer||(kid&&b!=null&&b>=2?id:"mom"),kid:kid}); }); return out; }
function wvLauWords(){ const L=wvLau(); if(wvLauHas()) return "Planned already. Change it on the Household page."; if(!L.on) return "Not planned"; const R=wvLauRows().filter(function(r){ return !r.off; }); return R.length+" loads a week, "+(L.at==="mat"?"all on "+WV_DAYS_LONG[L.mat]:"in the "+L.when); }
const WV_DAYS_LONG=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
// ── turns ──
function wvTurnOk(r){ return wvKids().length>1&&wvKids().indexOf(r.who)>=0&&!r.mine&&r.cad!=="asneeded"&&(r.cad==="daily"||/^wk:/.test(r.cad)); }
function wvTurn(i,k){ const r=wvChRows().rows[i], c=wvCh(); if(!r||k===r.who) return; if(!c.turn) c.turn={}; const T=c.turn[r.id]||{}; if(T[k]) delete T[k]; else T[k]=1; if(Object.keys(T).length) c.turn[r.id]=T; else delete c.turn[r.id]; wvDraw(); }
function wvTurnOf(r){ const T=(wvCh().turn||{})[r.id]; return T&&wvTurnOk(r)?wvKids().filter(function(k){ return T[k]&&k!==r.who; }):[]; }
// ── the getting ready lists ──
function wvCareTick(id){ const R=wvChRows().cares, r=R.filter(function(x){ return x.id===id; })[0], c=wvCh(); if(!r) return; if(!c.cdec) c.cdec={}; c.cdec[id]=!r.on; r.on=!r.on; wvDraw(); }
function wvCareOwn(k,slot,v){ const c=wvCh(); if(!c.cown) c.cown={}; c.cown[k+"|"+slot]=String(v).slice(0,160); c.careNew=1; }
function wvCareKid(i){ _wv.kid=wvKids()[i]||_wv.kid; wvDraw(); }
function wvCareOut(){ if(wvCh().careNew){ delete wvCh().careNew; _wv.chRows=null; } wvGo("chmore"); }
WV_VIEW.care=function(){ const ks=wvKids(), k=ks.indexOf(_wv.kid)>=0?_wv.kid:(_wv.kid=ks[0]), R=wvChRows().cares.filter(function(r){ return r.who===k&&!r.typed; }), c=wvCh();
  let h=svyH("Getting ready lists","Short ones, for morning and night. Tap a step to take it off."); if(ks.length>1) h+=wvChips(ks.map(function(x,i){ return wvChip(x===k,"wvCareKid("+i+")",esc(cap(x))); }));
  [["morning","Morning"],["evening","Bedtime"]].forEach(function(s){ h+=svyLabel(s[1])+wvChips(R.filter(function(r){ return r.slot===s[0]; }).map(function(r){ return wvChip(r.on,"wvCareTick('"+r.id+"')",r.emoji+" "+esc(r.label.replace(/^(Brush|Wash|Take|Put on) your /,"$1 ").replace(/^Take your /,"Take "))); }))+
    '<div style="margin-top:8px">'+wvIn("wv-care-"+s[0],(c.cown||{})[k+"|"+s[0]]||"","wvCareOwn('"+k+"','"+s[0]+"',this.value)",s[0]==="morning"?"Our own, like Make the bed, Eat breakfast":"Our own, like Pick up toys, Read a book")+'</div>'; });
  return {top:"Chores",body:h,back:"",go:wvBtn("wvCareOut()","Looks right",true)}; };
// ── how the house runs ──
function wvMoreBox(id,title,words,inner,lab){ const open=_wv.open===id; return wvBox('<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT(title)+(open?"":wvP(words))+'</div>'+wvLink("wvOpenRow('"+id+"')",open?"Done":lab||"Change")+'</div>'+(open?inner():""),open); }
WV_VIEW.chmore=function(){ const c=wvCh(), s=wvStar(), L=wvLau(), R=wvChRows(), ks=wvKids(); let h=svyH("How your house runs","These are our guesses. Change only what doesn\u2019t fit.");
  if(ks.length){ const on=R.cares.filter(function(r){ return r.on; }), n=function(sl){ return on.filter(function(r){ return r.slot===sl; }).length; };
    h+=wvBox('<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT("Getting ready lists")+wvP(wvCare()&&on.length?(ks.length>1?"A short one for each child":"A short one")+(n("morning")&&n("evening")?", morning and bedtime":n("morning")?", for the morning":", for bedtime"):"None")+'</div>'+wvLink(wvCare()?"wvGo('care')":"wvCareSet(true)",wvCare()?"See them":"Add them")+'</div>'+
      (wvCare()?svyLabel("Must the morning list be done before school opens?")+wvTwo(svyPill(!s.wait,"wvStarSet('wait',false)","No"),svyPill(s.wait,"wvStarSet('wait',true)","Yes")):""));
    h+=wvMoreBox("star","Stars, or just check marks?",wvStarWords(),function(){ let t='<div style="margin-top:8px">'+wvTwo(svyPill(!s.marks,"wvStarSet('marks',false)","Stars"),svyPill(s.marks,"wvStarSet('marks',true)","Just check marks"))+'</div>'; if(s.marks) return t+wvP("They tick, and that\u2019s it. No stars, prizes or spins.");
      if(!wvHasShop()) t+=svyLabel("What can stars buy?")+wvChips(WV_BUY.map(function(b){ return wvChip(!!s.buy[b[0]],"wvStarBuy('"+b[0]+"')",b[1]+" "+b[2]+" \u00B7 "+b[3]); }))+'<div style="margin-top:8px">'+wvIn("wv-buy",s.own,"wvStarOwn(this.value)","Our own prize, for 50 stars")+'</div>'+wvP("Nothing is for sale until you tap it. Change a price any time.");
      return t+svyLabel("A spin on the prize machine when school work is done?")+wvTwo(svyPill(!s.spin,"wvStarSet('spin',false)","No"),svyPill(s.spin,"wvStarSet('spin',true)","Yes"))+svyLabel("When do stars count?")+wvTwo(svyPill(!s.look,"wvStarSet('look',false)","As soon as they tick"),svyPill(s.look,"wvStarSet('look',true)","After you look"))+
        svyLabel("If a job wasn\u2019t really done")+wvTwo(svyPill(!s.extra,"wvStarSet('extra',false)","The stars come back off"),svyPill(s.extra,"wvStarSet('extra',true)","Take 100 extra"))+wvP("It\u2019s the same for every child now. You can change one child later."); }); }
  if(wvLauHas()) h+=wvBox(wvT("Laundry")+wvP(wvLauWords())); else h+=wvMoreBox("lau","Laundry",wvLauWords(),function(){ let t='<div style="margin-top:8px">'+wvTwo(svyPill(!L.on,"wvLauSet('on',false)","Not now"),svyPill(L.on,"wvLauSet('on',true)","Yes, plan it"))+'</div>'; if(!L.on) return t;
      t+=svyLabel("Where do you wash?")+svyRow3([["1","1 washer"],["2","2 washers"],["mat","A laundromat"]].map(function(o){ return svyPill(L.at===o[0],"wvLauSet('at','"+o[0]+"')",o[1]); }));
      if(L.at==="mat") t+=svyLabel("Which day do you go?")+wvChips(WV_D7.map(function(d,i){ return wvChip(L.mat===i,"wvLauSet('mat',"+i+")",d); }));
      else t+=svyLabel("Loads you like to do in a day")+svyRow3([1,2,3].map(function(n){ return svyPill(L.n===n,"wvLauSet('n',"+n+")",String(n)); }))+svyLabel("When?")+wvTwo(svyPill(L.when==="morning","wvLauSet('when','morning')","Morning"),svyPill(L.when==="afternoon","wvLauSet('when','afternoon')","Afternoon"));
      const who=wvKids().concat(wgAdults()); return t+svyLabel("Our guess")+wvLauRows().map(function(r){ const op=_wv.lau===r.id; return '<div style="border-top:1px solid #d1d5db;margin-top:8px;padding-top:6px"><div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT(esc(r.label))+wvP(r.off?"Left out":WV_DAYS_LONG[r.home]+" \u00B7 "+(r.doer==="mom"?"you do it":wvWho(r.doer)+" does it"))+'</div>'+(r.off?wvLink("wvLauOff('"+r.id+"')","Put back"):wvLink("wvLauOpen('"+r.id+"')",op?"Done":"Change"))+'</div>'+
        (op&&!r.off?(L.at==="mat"?"":wvChips(WV_D7.map(function(d,i){ return wvChip(r.home===i,"wvLauEd('"+r.id+"','home',"+i+")",d); })))+wvChips(who.map(function(w){ return wvChip(r.doer===w,"wvLauEd('"+r.id+"','doer','"+w+"')",w==="mom"?"You":wvWho(w)); }))+wvLink("wvLauOff('"+r.id+"')","Leave this one out","#6b7280"):"")+'</div>'; }).join(""); },L.on?"Change":"Plan it");
  if(wvDad()) h+=wvMoreBox("dad","When is "+wvWho("dad")+" home for chores?",wvDadWords(),function(){ return '<div style="margin-top:8px">'+svyRow3([["","Any day"],["eve","Evenings and weekends"],["days","Some days"]].map(function(o){ return svyPill((c.dad||"")===o[0],"wvDadSet('"+o[0]+"')",o[1]); }))+'</div>'+(c.dad==="days"?wvChips(WV_D7.map(function(d,i){ return wvChip(!!c.dadOn[i],"wvDadDay("+i+")",d); })):"")+wvP("The weekly jobs go on those days, and work days stay short."); });
  return {top:"Chores",step:"3 of 3",body:h,back:wvBtn("wvGo('chlist')","Back"),go:wvBtn("wvSave()",_wv.busy?"Turning it on\u2026":"Save and turn it on",true,_wv.busy)}; };
// "takes turns with": the chore card's own rotation, week about, made on the copy; what it keeps outside the household goes back in extra
function wvTurnSave(rows,extra){ if(!wvCh().turn||typeof hhRotSave!=="function") return; const k0=_hhRotCommit, p0=typeof rotationPeriod!=="undefined"&&rotationPeriod?JSON.parse(JSON.stringify(rotationPeriod)):null, m0=mwToast;
  try{ mwToast=function(){}; _hhRotCommit=function(u){ const h={}; Object.keys(u).forEach(function(p){ if(p.indexOf("household/")===0) h[p]=u[p]; else extra[p]=u[p]; }); _hsApply(h); return u; };
    rows.forEach(function(r){ const T=r.on?wvTurnOf(r):[], j=hhJobs()[r.id]; if(!T.length||!j||SL_SLOTS.indexOf(j.slot)<0) return; hhRot={id:r.id,kids:{},period:"weekly"}; hhRot.kids[r.who]=true; T.forEach(function(k){ hhRot.kids[k]=true; }); hhRotSave(); });
  } finally { _hhRotCommit=k0; mwToast=m0; if(p0) rotationPeriod=p0; hhRot={id:"",kids:{},period:"daily"}; } }
function wvLauOpen(id){ _wv.lau=_wv.lau===id?"":id; wvDraw(); }
// ── what it writes, after the lists are saved ──
function wvSaveHouse(S){ const s=wvStar(), c=wvCh(), L=wvLau(), put=function(p,v){ db.ref(p).set(v); };
  if(wvKids().length){
    if(s.marks){ if(typeof starCfg!=="undefined") starCfg.use="marks"; put("settings/stars/use","marks"); }
    else { if(!s.spin){ if(typeof starCfg!=="undefined") starCfg.spin=false; put("settings/stars/spin",false); }
      if(!wvHasShop()){ const B=wvStarBuys(); if(B.length){ rewardCatalog=B; put("config/rewards",B); } else { storeCfg=Object.assign({},storeCfg,{open:false}); put("config/storeCfg/open",false); } }
      if(s.look) wvKids().forEach(function(k){ if(typeof choreVerify!=="undefined") choreVerify[k]=true; put("config/choreVerify/"+k,true); });
      if(!s.extra&&typeof spotSet!=="undefined"){ spotSet=Object.assign({},spotSet); spotSet.penalty=Object.assign({},spotSet.penalty,{on:false}); put("settings/spotCheck/penalty/on",false); } }
    if(!s.wait){ routineRules=Object.assign({},routineRules,{schoolWaits:false}); put("config/routineRules/schoolWaits",false); }
    S.lines.push(s.marks?"Check marks, no stars":"Stars"+(wvStarBuys().length?" they can spend on "+wvStarBuys().length+" prize"+(wvStarBuys().length===1?"":"s"):", with nothing for sale yet")); }
  if(L.on&&!wvLauHas()){ const R=wvLauRows().filter(function(r){ return !r.off; }), u={mode:"home"}, caps={}, t=llToday(); R.forEach(function(r,i){ const it={label:r.label,emoji:r.emoji,order:i,home:r.home,doer:r.doer}; if(L.at==="mat"||L.when==="afternoon") it.when="afternoon"; u["items/"+r.id]=it; caps[r.home]=(caps[r.home]||0)+1; });
    for(let d=0;d<7;d++) u["caps/"+d]=Math.min(LL_CAP_MAX,Math.max(caps[d]||0,L.at==="mat"||d===6?0:L.n)); u.asOf=t; u.homeFrom=t;
    const line={mode:"home",items:{},caps:{},asOf:t,homeFrom:t}; R.forEach(function(r){ line.items[r.id]=u["items/"+r.id]; }); for(let d=0;d<7;d++) line.caps[d]=u["caps/"+d]; if(R.length){ laundryLine=line; llStore(); llWrite(u); S.lines.push(R.length+" loads of laundry on the week"); } }
}
// the pets she named: their own page is made here, and their chores point at it
function wvPetNames(up){ const c=wvCh(), J=(householdData&&householdData.jobs)||{}; let n=0; PET_KINDS.forEach(function(p){ const t=String((c.petn||{})[p[0]]||"").trim(); if(!c.pets[p[0]]||!t||c.own) return; const ids=[]; t.split(/\s*,\s*|\s+and\s+/).filter(Boolean).slice(0,6).forEach(function(nm){ const have=Object.keys((householdData&&householdData.animals)||{}).filter(function(a){ return String(householdData.animals[a].name).toLowerCase()===nm.toLowerCase(); })[0]; if(have){ ids.push(have); return; }
      const id="an"+Date.now().toString(36)+(n++).toString(36); up["household/animals/"+id]={name:nm.slice(0,40),emoji:p[1]==="\u{1F43E}"?"\u{1F43E}":p[1],order:n,ts:Date.now()}; ids.push(id); });
    Object.keys(J).concat(Object.keys(up).map(function(k){ return k.replace("household/jobs/",""); })).filter(function(id,i,a){ return id.indexOf("wt_pets_"+p[0]+"_")===0&&id.indexOf("/")<0&&a.indexOf(id)===i; }).forEach(function(id){ const row=up["household/jobs/"+id]; if(ids.length===1){ if(row) row.animal=ids[0]; else up["household/jobs/"+id+"/animal"]=ids[0]; } else ids.forEach(function(a){ if(row){ row.animals=row.animals||{}; row.animals[a]=true; } else up["household/jobs/"+id+"/animals/"+a]=true; }); }); }); return up; }
// WVHOME_END

// ── MEALS: dinners they like, where they shop, one week ──
// name, picture, what to buy, how to make it: ten plain dinners a new family can start from. Hers are typed by name and work the same way.
const WV_DINNERS=[["Tacos","\u{1F32E}","1 lb ground beef\n1 packet taco seasoning\n8 tortillas\n1 head lettuce\n1 bag shredded cheese\n1 jar salsa","Brown the beef and drain it.\nStir in the seasoning and a little water.\nWarm the tortillas and set out the toppings."],
  ["Spaghetti","\u{1F35D}","1 lb spaghetti\n1 lb ground beef\n1 jar pasta sauce\n1 loaf garlic bread","Boil the spaghetti.\nBrown the beef, drain it, add the sauce and simmer 10 minutes.\nWarm the bread."],
  ["Chicken and rice","\u{1F357}","2 lb chicken thighs\n2 cups rice\n1 carton chicken broth\n1 bag frozen broccoli","Brown the chicken in a deep pan.\nAdd the rice and broth, cover and cook until the chicken is done all the way through.\nSteam the broccoli."],
  ["Breakfast for dinner","\u{1F95E}","1 box pancake mix\n12 eggs\n1 pack bacon\n1 bottle syrup\n1 bag oranges","Cook the bacon.\nMake the pancakes and scramble the eggs.\nSlice the oranges."],
  ["Chili","\u{1F336}\uFE0F","1 lb ground beef\n2 cans beans\n2 cans diced tomatoes\n1 onion\n1 packet chili seasoning","Brown the beef and onion.\nAdd everything else and simmer 30 minutes."],
  ["Sheet pan sausage","\u{1F954}","1 pack smoked sausage\n2 lb potatoes\n1 bag green beans\nOlive oil","Cut it all up and toss with oil and salt.\nBake at 425 for about 35 minutes, turning once."],
  ["Homemade pizza","\u{1F355}","2 balls pizza dough\n1 jar pizza sauce\n1 bag mozzarella\n1 pack pepperoni","Stretch the dough and add the toppings.\nBake at 450 until the crust is brown."],
  ["Baked potatoes","\u{1F9C0}","6 potatoes\n1 bag shredded cheese\n1 pack bacon\n1 tub sour cream\n1 bag frozen broccoli","Bake the potatoes at 400 for about an hour.\nSet out the toppings."],
  ["Quesadillas","\u{1FAD3}","8 tortillas\n1 bag shredded cheese\n1 can black beans\n1 jar salsa\n1 bag baby carrots","Fill the tortillas with cheese and beans.\nBrown both sides in a dry pan."],
  ["Soup and grilled cheese","\u{1F963}","2 cans tomato soup\n1 loaf bread\n1 pack sliced cheese\nButter","Warm the soup.\nButter the bread and brown the sandwiches."]];
const WV_SHOPS=["walmart","aldi","costco","target","kroger","sams"];
function wvMe(){ if(_wv.me) return _wv.me; const st={}; try{ grActiveStores().forEach(function(s){ st[s]=1; }); }catch(e){} return _wv.me={ideas:{},own:["","",""],shops:st,shop:"",day:(typeof kitSettings!=="undefined"&&kitSettings&&kitSettings.orderDay)||"",week:null}; }
function wvMeIdea(i){ const m=wvMe(); if(m.ideas[i]) delete m.ideas[i]; else m.ideas[i]=1; m.week=null; wvDraw(); }
function wvMeOwn(i,v){ const m=wvMe(); m.own[i]=String(v).slice(0,60); m.week=null; if(i===m.own.length-1&&v&&m.own.length<14&&document.getElementById("wv-d-more")) document.getElementById("wv-d-more").style.display=""; }
function wvMeMore(){ wvMe().own.push(""); wvDraw(); }
function wvMeShop(s){ const m=wvMe(); if(m.shops[s]) delete m.shops[s]; else m.shops[s]=1; wvDraw(); }
function wvMeOther(v){ wvMe().shop=String(v).slice(0,40); }
function wvMeDay(d){ const m=wvMe(); m.day=m.day===d?"":d; wvDraw(); }
function wvMeHave(){ return Object.keys(kitMeals||{}).filter(function(id){ const m=kitMeals[id]; return m&&m.name&&!(m.tags||[]).some(function(t){ return KIT_FILL_NOT.indexOf(t)>=0; }); }); }
function wvMeList(){ const m=wvMe(), have={}, out=[]; wvMeHave().forEach(function(id){ have[kitSlug(kitMeals[id].name)]=id; });
  const add=function(o){ const s=kitSlug(o.name); if(!s||out.some(function(x){ return kitSlug(x.name)===s; })) return; if(have[s]) o.id=have[s]; out.push(o); };
  m.own.forEach(function(n){ n=String(n).trim(); if(n) add({name:n}); }); Object.keys(m.ideas).forEach(function(i){ const d=WV_DINNERS[i]; add({name:d[0],idea:+i}); }); wvMeHave().forEach(function(id){ add({name:kitMeals[id].name,id:id}); }); return out; }
// WVFOOD_START — foods someone can't have, dinner or supper, nights she won't cook (part 5; drawing 14). The foods are the Kitchen's own record and
//   its own word-by-word check (KITAVOID), so what she says here is what every planner in the app goes by. It sorts recipes; it never promises a food is safe.
function wvAv(){ const m=wvMe(); if(!m.av){ m.av={}; m.avOwn=""; m.none=false; try{ kitAvoidList().forEach(function(x){ if(x.k.indexOf("own:")===0) m.avOwn+=(m.avOwn?", ":"")+x.n; else m.av[x.k]=1; }); m.none=!!kitSettings.avoidNone; }catch(e){} } return m; }
function wvAvTap(k){ const m=wvAv(); if(k==="none"){ m.none=!m.none; if(m.none){ m.av={}; m.avOwn=""; } } else { if(m.av[k]) delete m.av[k]; else m.av[k]=1; m.none=false; } wvAvIdeas(); wvDraw(); }
function wvAvType(v){ const m=wvAv(); m.avOwn=String(v).slice(0,120); if(m.avOwn.trim()) m.none=false; wvAvIdeas(); }
function wvAvList(){ const m=wvAv(), out=KIT_AV.filter(function(x){ return m.av[x[0]]; }).map(function(x){ return {k:x[0],n:x[1]}; }); m.avOwn.split(",").map(function(t){ return t.trim(); }).filter(Boolean).forEach(function(t){ const q=KIT_AV_SAME.filter(function(x){ return x[0].test(t); })[0]; (q?q[1].map(function(k){ return {k:k,n:KIT_AV.filter(function(x){ return x[0]===k; })[0][1]}; }):[{k:"own:"+kitSlug(t),n:t}]).forEach(function(o){ if(!out.some(function(x){ return x.k===o.k; })) out.push(o); }); }); return out; }
function wvAvBad(i){ const L=wvAvList(), d=WV_DINNERS[i]; return L.length>0&&kitAvoidMeal({name:d[0],ing:d[2],steps:d[3]},L,true).no.length>0; }
function wvAvAsk(i){ const L=wvAvList(), d=WV_DINNERS[i]; return L.length>0&&kitAvoidMeal({name:d[0],ing:d[2],steps:d[3]},L,true).ask.length>0; }
function wvAvIdeas(){ const m=wvMe(); Object.keys(m.ideas).forEach(function(i){ if(wvAvBad(+i)) delete m.ideas[i]; }); m.week=null; }
function wvWord(){ const m=wvMe(); return m.word||kitDinnerWord(); }
function wvWordSet(w){ wvMe().word=w; wvDraw(); }
function wvOutTap(iso){ const m=wvMe(); if(!m.out) m.out={}; if(m.out[iso]) delete m.out[iso]; else m.out[iso]=1; m.week=null; wvDraw(); }
function wvFoodHtml(){ const m=wvAv(), n=WV_DINNERS.filter(function(d,i){ return wvAvBad(i); }).length; return svyLabel("Any food someone can\u2019t have?")+wvChips([wvChip(m.none,"wvAvTap('none')","None")].concat(KIT_AV.map(function(x){ return wvChip(!!m.av[x[0]],"wvAvTap('"+x[0]+"')",x[2]||x[1]); })))+'<div style="margin-top:8px">'+wvIn("wv-avown",m.avOwn,"wvAvType(this.value)","Another food")+'</div>'+
  (wvAvList().length?wvP((n?"We took "+n+" idea"+(n===1?"":"s")+" off the list below. ":"")+"Every planner in the app leaves these out. Always read the label too."):""); }
function wvSaveFood(S){ const m=wvAv(), L=wvAvList(), up={}, was=kitAvoidList(); L.forEach(function(x){ if(was.some(function(y){ return y.k===x.k; })) return; if(x.k.indexOf("own:")===0) up["avoidOwn/"+x.k.slice(4)]=x.n.charAt(0).toUpperCase()+x.n.slice(1); else up["avoid/"+x.k]=true; });
  was.forEach(function(y){ if(!L.some(function(x){ return x.k===y.k; })) up[y.k.indexOf("own:")===0?"avoidOwn/"+y.k.slice(4):"avoid/"+y.k]=null; }); if(L.length&&kitSettings.avoidNone) up.avoidNone=null; if(!L.length&&m.none&&!kitSettings.avoidNone) up.avoidNone=Date.now();
  if(Object.keys(up).length) kitAvoidSave(up); if(L.length) S.lines.push("Left out of every dinner idea: "+L.map(function(x){ return x.n.toLowerCase(); }).join(", ")); if(m.word&&m.word!==kitDinnerWord()) wvQuiet(function(){ kitDinnerWordSet(m.word); }); }
// WVFOOD_END
// WVCHG_START — "Something changed?" (Adrienne 2026-12-27, part 6 of "Build in that order"; drawing 15): tap one, answer two or three
//   questions, and the plan is fixed. Every write is one the app already reads, so nothing new has to understand it:
//   sick → calendar/kidOverrides/<kid>/<day> (note "Sick") · everyone or Mom, no school → calendar/vacations/<id> · Mom, they go on without
//   her → held all-day calendar/events with kids:"go" (MOMAWAY), and laundryLine/momSick · a break → calendar/vacations/<id> with open:true
//   when she doesn't know the end (it holds 28 days; the card on Mom's Day asks "We're back") · back → that record's end, and a gentle start
//   as that day's own finish time (config/rules/schoolDay/byDate, DAYTIMES), which ends by itself · a new book → a new class with the old
//   one's settings; the old one is paused, never deleted, so its check marks stay with it · joined or left → settings/family · hours →
//   config/rules/schoolDay · new year or summer → grades, and Keep / New book / Done for each class. Nothing is saved until the last tap.
const WVC_LIST=[["sick","\u{1F912}","Someone\u2019s sick","Today, until a day, or until you say.","sick"],["rest","\u{1F343}","We need a break","You don\u2019t need to know when it ends.","brk"],
  ["back","\u{1F44B}","We\u2019re back","Start gently, a little more each week.","back"],["book","\u{1F4DA}","A new book, or a book is done","Everything else about the class carries over.","nb"],
  ["who","\u{1F476}","Someone joined or left","A baby, a child, a helper, a pet.","who"],["hrs","\u{1F552}","Our hours changed","Yours, Dad\u2019s or a child\u2019s.","hrs"],["yr","\u{1F31E}","New year or summer","Everyone up a grade. Keep, change or drop each class.","yr"]];
function wvcPart(p){ try{ return typeof partOn!=="function"||partOn(p); }catch(e){ return true; } }
function wvcSchool(){ return wvcPart("curriculum")||wvcPart("notebooks")||wvcPart("drills"); }
function wvcChores(){ return wvcPart("chores")&&wvHas("chores"); }
function wvC(){ return _wv.ch||(_wv.ch={}); }
// CHGDAD (her "Yes, Dad\u2019s page too", 2026-12-28): Dad answers the same questions on his own link, with his controls on. The same screens and the same
// saves, so what he marks is what she sees. Mom only: a new book, a new year, who is in the family, a fresh start for chores, and her own weekly
// times (not shown to him, never touched). wvcD() = he is the one reading, so "you" is him and "Me" is Mom.
const WVC_DADS=["chg","chgdone","sick","brk","back","hrs"];
function wvcD(){ return !momHere(); }
function wvcMayGo(s){ return momHere()||(wvMay()&&WVC_DADS.indexOf(s)>=0); }
function wvcOpen(s){ if(!wvcMayGo(s||"chg")) return false; _wv.part="change"; _wv.nb=null; _wv.ch={}; wvGo(s||"chg"); return true; }
function wvcSet(f,v){ wvC()[f]=v; _wv.msg=""; wvDraw(); }
function wvcDay(iso){ return iso===_todayStr()?"today":iso===pwAddDays(_todayStr(),1)?"tomorrow":wvDay(iso,true); }
function wvcIso(v){ return /^\d{4}-\d\d-\d\d$/.test(v||""); }
function wvcDays(a,b){ const o=[]; for(let d=a,i=0;d<=b&&i<60;d=pwAddDays(d,1),i++) if(pwDate(d).getDay()!==0) o.push(d); return o; }
// the next days school could start: today when it is a school day, then the two after, and Monday
function wvcIsDay(d){ const x=pwDate(d).getDay(); return !!x&&(((_wv&&_wv.days)||[]).indexOf(WV_DAYS[x-1])>=0); }
function wvcStarts(){ const t=_todayStr(), m=wvcMon(), out=[]; for(let d=t,i=0;i<8&&out.length<2;d=pwAddDays(d,1),i++) if(wvcIsDay(d)) out.push(d); if(out.indexOf(m)<0) out.push(m); return out.map(function(d){ const w=wvcDay(d); return [d,w==="today"?"Today":w==="tomorrow"?"Tomorrow":pwDate(d).toLocaleDateString("en-US",{weekday:"long"})]; }); }
function wvcMon(){ let d=pwAddDays(_todayStr(),1); while(pwDate(d).getDay()!==1) d=pwAddDays(d,1); return d; }
function wvcVacs(){ const V=(typeof calendarData!=="undefined"&&calendarData&&calendarData.vacations)||{}; return Object.keys(V).map(function(id){ const v=V[id]; return v&&v.pause!=="trip"&&wvcIso(v.start)?{id:id,s:v.start,e:v.end||v.start,v:v}:null; }).filter(Boolean); }
function wvcBreak(){ const t=_todayStr(); return wvcVacs().filter(function(b){ return b.s<=t&&b.e>=t; }).sort(function(a,b){ return (b.v.open?1:0)-(a.v.open?1:0)||(a.s<b.s?1:-1); })[0]||null; }
function wvcSickNow(){ const t=_todayStr(), K=((typeof calendarData!=="undefined"&&calendarData)||{}).kidOverrides||{}; return wvKids().map(function(k){ const L=Object.keys(K[k]||{}).filter(function(d){ const o=K[k][d]; return d>=t&&o&&o.school===false&&o.note==="Sick"; }).sort(); return L.length?{k:k,to:L[L.length-1],d:L}:null; }).filter(Boolean); }
// the writes: this device's copy first, then one update
function wvcCal(up,label,s,e,why){   // up: {"calendar/…":value|null}. One re-lay for this week, with the calendar's own Undo.
  const undo=[]; Object.keys(up).forEach(function(p){ const a=p.split("/"); let o=calendarData; for(let i=1;i<a.length-1;i++){ if(!o[a[i]]||typeof o[a[i]]!=="object") o[a[i]]={}; o=o[a[i]]; } const l=a[a.length-1], was=o[l]; undo.push(was==null?{p:p,gone:true}:{p:p,was:JSON.parse(JSON.stringify(was))}); if(up[p]===null) delete o[l]; else o[l]=up[p]; });
  if(db&&!_dryRun()) db.ref().update(up); try{ if(_rlwOnBoard(s,e)&&typeof relayWeek==="function") relayWeek(why||"calendar",{label:label,undo:undo}); }catch(x){} }
function wvcEnd(S){ _wv.busy=false; _wv.nb=null; _wv.ch={done:S}; try{ renderAll(); }catch(e){} wvGo("chgdone"); return true; }
function wvcGo(fn){ if(!_wv||!wvcMayGo(_wv.scr)||_wv.busy) return false; if(!db||_dryRun()) return wvcEnd({dry:true,t:"Practice run",lines:["Nothing was saved."]}); if(_wv.msg) _wv.msg=""; const S={t:"",lines:[]}; let r=null; try{ r=wvQuiet(function(){ return wvDadSave(function(){ return fn(S); }); }); }catch(e){ try{ dbg("something changed: "+e.message); }catch(x){} _wv.msg="That didn\u2019t save. Try again in a moment."; wvDraw(); return false; } return r===false?(wvDraw(),false):wvcEnd(S); }
function wvcNo(m){ _wv.msg=m; return false; }
// ── the list ──
WV_VIEW.chg=function(){ const b=wvcBreak(), sick=wvcSickNow(), school=wvcSchool();
  let h=svyH("Something changed?","Tap one. Two or three questions, and we fix the plan.");
  sick.forEach(function(x){ h+=wvBox('<div style="display:flex;gap:12px;align-items:center">'+wvIcon("\u{1F912}")+'<div style="flex:1 1 auto;min-width:0">'+wvT(esc(cap(x.k))+" is home sick")+wvP(x.to===_todayStr()?"Just today.":"Through "+esc(wvDay(x.to,true))+".")+'</div>'+wvLink("wvcBetter("+wvKids().indexOf(x.k)+")","Feeling better")+'</div>',true); });
  if(b) h+=wvBox('<div style="display:flex;gap:12px;align-items:center">'+wvIcon("\u{1F343}")+'<div style="flex:1 1 auto;min-width:0">'+wvT(esc(b.v.name||"A break"))+wvP("Since "+esc(wvDay(b.s,true))+(b.v.open?".":", through "+esc(wvDay(b.e,true))+"."))+'</div>'+wvLink("wvcOpen('back')","We\u2019re back")+'</div>',true);
  h+='<div style="display:grid;gap:8px;margin-top:12px">'+WVC_LIST.filter(function(x){ if((x[0]==="back"&&b)||!wvcMayGo(x[4])) return false; if(["sick","rest","back","yr"].indexOf(x[0])>=0) return school; return x[0]!=="book"||wvcPart("curriculum"); }).map(function(x){
    return svyPill(false,"wvcOpen('"+x[4]+"')",'<div style="display:flex;gap:12px;align-items:center;text-align:left;width:100%">'+wvIcon(x[1])+'<div style="flex:1 1 auto;min-width:0">'+x[2]+'<div style="font-size:12.5px;font-weight:500;color:#6b7280;line-height:1.4;margin-top:1px">'+(x[0]==="hrs"&&wvcD()?"The school day, yours, or a child\u2019s.":x[3])+'</div></div></div>',';width:100%;padding:9px 12px'); }).join("")+'</div>';
  if(wvcD()&&school) h+=wvP("A new book, a new school year, or someone joining the family is on Mom\u2019s page.");
  return {top:"Something changed",body:h,back:wvBtn("wvClose()","Close")}; };
WV_VIEW.chgdone=function(){ const S=wvC().done||{lines:[]};
  return {top:"Something changed",body:svyH(S.t||"Done",S.s||"")+(S.lines.length?wvBox(S.lines.map(function(t){ return '<div style="font-size:13px;color:#1f2937;line-height:1.7">\u2713 '+t+'</div>'; }).join("")):"")+(S.more||""),back:wvBtn("wvcOpen()","Something else"),go:wvBtn("wvClose()","Done",true)}; };
// ── how long: Today · Until a day · Until I say ──
function wvcLong(c,say){ const t=_todayStr(); return svyLabel("How long?")+svyRow3([["today","Just today"],["day","Until a day"],["say",say]].map(function(x){ return svyChoice((c.long||"today")===x[0],"wvcSet('long','"+x[0]+"')",x[1],""); }))+(c.long==="day"?'<div style="display:flex;margin-top:10px">'+wvDateIn("The last day",c.to||pwAddDays(t,1),"wvcSet('to',this.value)")+'</div>':""); }
function wvcTill(c,say){ const t=_todayStr(); return c.long==="day"?(wvcIso(c.to)?c.to:pwAddDays(t,1)):c.long==="say"?pwAddDays(t,say):t; }
function wvcStopHtml(c){ if(!wvcChores()) return ""; return svyLabel("How much stops?")+'<div style="display:grid;gap:8px;margin-top:8px">'+[["school","Just school","Chores go on as they are."],["short","School and most chores","Getting ready, pets and medicine stay."],["all","Everything","Nothing is on anyone\u2019s list, not even the pets. Medicine reminders stay on."]].map(function(x){
    return svyPill((c.stop||"short")===x[0],"wvcSet('stop','"+x[0]+"')",'<div style="text-align:left;width:100%">'+x[1]+'<div style="font-size:12px;font-weight:500;opacity:.85">'+x[2]+'</div></div>',';width:100%;padding:10px 12px'); }).join("")+'</div>'; }
// a break record, and (for "most chores") the short holiday list the app already has: hers when she picked one, else getting ready + pets + medicine
function wvcRec(name,s,e,c,up,S){ const stop=wvcChores()?(c.stop||"short"):"school", r={name:name,start:s,end:e,pause:stop==="all"?"all":"school",laundry:stop==="all"?"off":"on",stars:"earn",createdAt:new Date().toISOString()};
  if(stop==="all"&&wvcMeds()){ r.pause="school"; r.lists="short"; r.only="med"; }   // a medicine is a row on someone's list: the short list, with nothing on it but medicine (index.html ONLYMED). None → the app's own "Everything"
  if(stop==="short"){ r.lists="short"; if(!holListN()){ const J=hhJobs(); Object.keys(J).forEach(function(id){ const j=J[id]; if(!j||j.status==="retired"||j.hol===true||!wvcKeep(id,j)) return; j.hol=true; up["household/jobs/"+id+"/hol"]=true; }); } }
  return r; }
function wvcMeds(){ if(typeof omRow!=="function") return false; const J=hhJobs(); return Object.keys(J).some(function(id){ return J[id]&&J[id].status!=="retired"&&omRow(J[id]); }); }
function wvcAll(r){ return r.pause==="all"||r.only==="med"; }
function wvcKeep(id,j){ return j.area==="animals"||!!j.animal||/^wt_care_/.test(id)||/medicine|vitamin|meds\b|brush (your )?teeth|get dressed|feed\b/i.test(j.label||""); }
// ── someone's sick ──
function wvcSickTap(w){ const c=wvC(); if(!c.who) c.who={}; if(c.who[w]) delete c.who[w]; else c.who[w]=true; _wv.msg=""; wvDraw(); }
WV_VIEW.sick=function(){ const c=wvC(), ks=wvKids(), w=c.who||{}, all=ks.length>1&&ks.every(function(k){ return w[k]; }), t=_todayStr();
  let h=svyH("Feel better soon.","Who is it?")+wvChips(ks.map(function(k){ return wvChip(!!w[k],"wvcSickTap('"+k+"')",esc(cap(k))); }).concat([wvChip(!!w.mom,"wvcSickTap('mom')",wvcD()?"Mom":"Me")]));
  if(Object.keys(w).length){ h+=svyLabel("Since when?")+wvTwo(svyPill(!c.from||c.from===t,"wvcSet('from','')","Today"),svyPill(!!c.from&&c.from!==t,"wvcSet('from','"+pwAddDays(t,-1)+"')","Before today"))+(c.from&&c.from!==t?'<div style="display:flex;margin-top:10px">'+wvDateIn("The first day",c.from,"wvcSet('from',this.value)")+'</div>':"")+wvcLong(c,"Until I say");
    if(w.mom&&!all) h+=svyLabel("What should school look like?")+'<div style="display:grid;gap:8px;margin-top:8px">'+[["none","No school","Everyone rests."],["go","They do what they can without "+(wvcD()?"Mom":"me"),"Anything that needs "+(wvcD()?"Mom":"you")+" waits."]].map(function(x){ return svyPill((c.mom||"none")===x[0],"wvcSet('mom','"+x[0]+"')",'<div style="text-align:left;width:100%">'+x[1]+'<div style="font-size:12px;font-weight:500;opacity:.85">'+x[2]+'</div></div>',';width:100%;padding:10px 12px'); }).join("")+'</div>';
    if(all||(w.mom&&(c.mom||"none")==="none")) h+=wvcStopHtml(c);
    h+=wvP("Missed lessons move to the days that are left. Nothing counts against anyone."); }
  return {top:"Someone\u2019s sick",body:h,back:wvBtn("wvcOpen()","Back"),go:wvBtn("wvcSickSave()","Fix our plan",true)}; };
function wvcSickSave(){ return wvcGo(function(S){ const c=wvC(), w=c.who||{}, ks=wvKids().filter(function(k){ return w[k]; }), t=_todayStr(), a=wvcIso(c.from)&&c.from<=t?c.from:t, z=wvcTill(c,14), up={};
  if(!ks.length&&!w.mom) return wvcNo("Tap who is sick."); if(z<t) return wvcNo("The last day has gone by already. Pick today or later."); if(a<pwAddDays(t,-21)) return wvcNo("That is more than three weeks back. Pick a later first day.");
  const all=ks.length>1&&ks.length===wvKids().length, none=all||(w.mom&&(c.mom||"none")==="none"), upto=z===t?"today":c.long==="say"?"until you say":"through "+esc(wvDay(z,true));
  if(none){ const nm=all?"Sick days":"Mom is sick", r=wvcRec(nm,a,z,c,up,S); if(c.long==="say") r.open=true; up["calendar/vacations/"+calGenId(nm)]=r; S.t="No school "+upto+"."; S.lines.push(wvcAll(r)?"Chores stop too. Medicine reminders stay on":r.lists?"Only getting ready, pets and medicine stay on their lists":"Chores go on as they are"); }
  else{ wvcDays(a,z).forEach(function(d){ ks.forEach(function(k){ up["calendar/kidOverrides/"+k+"/"+d]={school:false,note:"Sick"}; });
      if(w.mom&&d>=t) up["calendar/events/ev_sick_"+d.replace(/-/g,"")]={title:"Mom is sick",emoji:"\u{1F912}",date:d,time:"6:00 AM",mins:900,hold:true,who:"mom",kids:"go",addedAt:new Date().toISOString()}; });
    if(ks.length){ S.t=wvList(ks.map(function(k){ return esc(cap(k)); }))+(ks.length>1?" are":" is")+" off school "+upto+"."; S.lines.push("Their lessons move to the days that are left"); } else S.t=wvcD()?"Mom can rest.":"Rest up."; if(w.mom) S.lines.push("Anything that needs "+(wvcD()?"Mom":"you")+" waits, "+upto); }
  const J={}; Object.keys(up).forEach(function(p){ if(/^household\//.test(p)){ J[p]=up[p]; delete up[p]; } });
  wvcCal(up,"\u{1F912} "+(none?(all?"Everyone":"Mom"):wvList(ks.map(cap).concat(w.mom?["Mom"]:[])))+" sick",a,z,none||w.mom?"calendar":"kidoff"); if(Object.keys(J).length) db.ref().update(J);
  if(w.mom&&wvLauHas()){ const m={}; laundryLine.momSick=laundryLine.momSick||{}; wvcDays(t,z).forEach(function(d){ laundryLine.momSick[d]=true; m["laundryLine/momSick/"+d]=true; }); llStore(); db.ref().update(m); S.lines.push("Someone else is asked to do "+(wvcD()?"Mom\u2019s":"your")+" laundry loads"); }
  if(c.long==="say") S.s="Tap Something changed when it\u2019s over."; }); }
function wvcBetter(i){ const k=wvKids()[i], x=wvcSickNow().filter(function(s){ return s.k===k; })[0]; if(!x) return false; return wvcGo(function(S){ const up={}; x.d.forEach(function(d){ up["calendar/kidOverrides/"+k+"/"+d]=null; }); wvcCal(up,"\u{1F912} "+cap(k)+" is better",_todayStr(),x.to,"calendar"); S.t=esc(cap(k))+" is back in school today."; S.lines.push("The days that were left off stay excused"); }); }
// ── we need a break ──
WV_VIEW.brk=function(){ const c=wvC(), t=_todayStr(), a=c.at||t, m=wvcMon(); if(!c.long) c.long="say";
  let h=svyH("Take the time you need.","Your place in every book is kept.")+svyLabel("Starting")+wvChips([[t,"Today"],[pwAddDays(t,1),"Tomorrow"],[m,"Monday"]].filter(function(x,i,L){ return !L.slice(0,i).some(function(y){ return y[0]===x[0]; }); }).map(function(x){ return wvChip(a===x[0],"wvcSet('at','"+x[0]+"')",x[1]); }))+
    svyLabel("For how long?")+wvTwo(svyPill(c.long==="say","wvcSet('long','say')","I don\u2019t know yet"),svyPill(c.long==="day","wvcSet('long','day')","Until a day"))+(c.long==="day"?'<div style="display:flex;margin-top:10px">'+wvDateIn("The last day off",c.to||pwAddDays(a,6),"wvcSet('to',this.value)")+'</div>':wvP((wvcD()?"Your page and Mom\u2019s":"Mom\u2019s Day")+" will have a button that says We\u2019re back."))+wvcStopHtml(c);
  return {top:"We need a break",body:h,back:wvBtn("wvcOpen()","Back"),go:wvBtn("wvcBrkSave()","Start our break",true)}; };
function wvcBrkSave(){ return wvcGo(function(S){ const c=wvC(), t=_todayStr(), a=c.at||t, z=c.long==="day"?(wvcIso(c.to)?c.to:pwAddDays(a,6)):pwAddDays(a,27), up={}; if(z<a) return wvcNo("The last day is before the first one."); if(z>pwAddDays(a,200)) return wvcNo("That is a long one. Use New year or summer for it.");
  const r=wvcRec("A break",a,z,c,up,S); if(c.long!=="day") r.open=true; const id=calGenId("A break"), J={}; Object.keys(up).forEach(function(p){ J[p]=up[p]; }); const one={}; one["calendar/vacations/"+id]=r; wvcCal(one,"\u{1F343} A break",a,z); if(Object.keys(J).length) db.ref().update(J);
  S.t=a===t?"Your break has started.":"Your break starts "+esc(wvcDay(a))+"."; S.lines.push(r.open?"School waits until you say you\u2019re back":"School starts again after "+esc(wvDay(z,true))); if(wvcChores()) S.lines.push(wvcAll(r)?(r.only?"Only medicine is on anyone\u2019s list":"Nothing is on anyone\u2019s list")+". Medicine reminders stay on. Someone still needs to feed the pets":r.lists?"Getting ready, pets and medicine stay on their lists":"Chores go on as they are"); }); }
function wvcStay(){ if(!wvMay()) return; const b=wvcBreak(); if(!b||!b.v.open) return; const p="calendar/vacations/"+b.id+"/end", e=pwAddDays(_todayStr(),21); b.v.end=e; if(db&&!_dryRun()) db.ref(p).set(e); try{ if(typeof _rlwAfterCalendar==="function") _rlwAfterCalendar("\u{1F343} Still on a break",p,b.e,b.e,e); }catch(x){} try{ renderAll(); }catch(x){} }
// ── we're back ──
function wvcEase(a){   // {iso: finish} for ten school days: half the day, then three quarters. A day with its own time is left alone.
  const sd=((typeof rulesData!=="undefined"&&rulesData)||{}).schoolDay||{}, by=sd.byDate||{}, out={}, days=((_wv&&_wv.days)||[]); let n=0; for(let d=a,i=0;n<10&&i<28;d=pwAddDays(d,1),i++){ const x=pwDate(d).getDay(), nm=x?WV_DAYS[x-1]:""; if(!nm||days.indexOf(nm)<0||wvOffDay(d)) continue; const ov=(sd.overrides||{})[WV_FULL[nm].toLowerCase()]||{}, s=toMin(ov.start||sd.defaultStart||"10:00 AM"), e=toMin(ov.end||sd.defaultEnd||"4:15 PM"), f=s+Math.round((e-s)*(n<5?.5:.75)/15)*15; n++; if(!by[d]&&f<e) out[d]=fromMin(f); } return out; }
function wvOffDay(d){ const b=wvC().b; const C=(typeof calendarData!=="undefined"&&calendarData)||{}; return [C.holidays,C.vacations].some(function(c){ return Object.keys(c||{}).some(function(id){ const v=c[id]; if(!v||(b&&b.id===id)) return false; const s=v.start||v.date; return s&&d>=s&&d<=(v.end||s); }); }); }
WV_VIEW.back=function(){ const c=wvC(), t=_todayStr(), b=c.b||(c.b=wvcBreak()), a=c.at||(c.at=wvcStarts()[0][0]), z=wvcEase(a), E=Object.keys(z).sort(), ez=c.ease!==false;
  let h=svyH("Welcome back.","Every book opens where you stopped.");
  if(!b) h+=svyLabel("When did you stop?")+'<div style="display:flex;margin-top:4px">'+wvDateIn("The first day you missed",c.st||pwAddDays(t,-7),"wvcSet('st',this.value)")+'</div>'+wvP("We\u2019ll mark those days off, so nothing in them counts as missed.");
  h+=svyLabel("School starts again")+wvChips(wvcStarts().map(function(x){ return wvChip(a===x[0],"wvcSet('at','"+x[0]+"')",x[1]); }))+
    svyLabel("How do you want to start?")+'<div style="display:grid;gap:8px;margin-top:8px">'+[[true,"Gently",E.length?"School is done by "+z[E[0]]+" the first week"+(E.length>5?", "+z[E[E.length-1]]+" the next":"")+", then your usual day.":"Shorter days at first."],[false,"All of it","Your usual day from the start."]].map(function(x){ return svyPill(ez===x[0],"wvcSet('ease',"+x[0]+")",'<div style="text-align:left;width:100%">'+x[1]+'<div style="font-size:12px;font-weight:500;opacity:.85">'+x[2]+'</div></div>',';width:100%;padding:10px 12px'); }).join("")+'</div>';
  return {top:"We\u2019re back",body:h,back:wvBtn("wvcOpen()","Back"),go:wvBtn("wvcBackSave()","Start again",true)}; };
function wvcBackSave(){ return wvcGo(function(S){ const c=wvC(), t=_todayStr(), a=c.at||wvcStarts()[0][0], b=c.b||(c.b=wvcBreak()), z=pwAddDays(a,-1), up={}; let p="", s="", e="";
  if(b){ p="calendar/vacations/"+b.id; s=b.s; e=b.e; if(z<b.s) up[p]=null; else{ const r=Object.assign({},b.v,{end:z,updatedAt:new Date().toISOString()}); delete r.open; up[p]=r; } }
  else{ s=wvcIso(c.st)?c.st:pwAddDays(t,-7); e=z; if(s>z) return wvcNo("The day you stopped is after the day you start."); if(s<pwAddDays(t,-120)) return wvcNo("That is more than four months back. Pick a later day."); up["calendar/vacations/"+calGenId("A break")]={name:"A break",start:s,end:z,pause:"all",laundry:"off",stars:"earn",createdAt:new Date().toISOString()}; }
  const ez=c.ease!==false?wvcEase(a):{}; if(Object.keys(ez).length){ const w={}; Object.keys(ez).forEach(function(d){ w["config/rules/schoolDay/byDate/"+d]={end:ez[d]}; }); if(!stWrite(w)) return wvcNo("The shorter days didn\u2019t save. Try again in a moment."); S.lines.push("Shorter days for the first "+wvPl(Object.keys(ez).length,"school day")); }
  wvcCal(up,"\u{1F44B} We\u2019re back",b?a:s,e>pwAddDays(a,13)?e:pwAddDays(a,13));
  S.t=a===t?"School is on today.":"School starts "+esc(wvcDay(a))+"."; S.lines.unshift("Every book opens where you stopped");
  try{ if(momHere()&&wvcChores()&&typeof fsCount==="function"){ const f=fsCount(); if((f.plan?f.late:f.go)>0) S.more=wvBox(wvT("Chores piled up too?")+wvP("A fresh start lets the missed ones go. Pets, medicine and trash always stay.")+wvLink("wvcFresh()","Give us a fresh start")); } }catch(x){} }); }
function wvcFresh(){ const S=wvC().done; if(!S||!momHere()) return; S.more=""; S.lines.push("The missed chores are gone from today"); try{ fsGo(); }catch(e){} wvDraw(); }
// ── a new book, or a book is done ──
function wvcBooks(k){ return svbFind(k).filter(function(b){ const s=(((currData||{}).subjects||{})[k]||{})[b.sk]; return !b.fam&&!!s&&!s.pausedFor; }); }
function wvcSub(k,sk){ return (((typeof currData!=="undefined"&&currData)||{}).subjects||{})[k][sk]; }
function wvcAt(b){ return b.state==="paused"?"Set aside. Its check marks are kept.":b.total?(b.next?(b.total-b.done)+" left, now on "+b.next:"All "+b.total+" done"):"Goes on every day"; }
function wvcKid(i){ const k=wvKids()[i]; if(k){ _wv.kid=k; wvC().sk=""; _wv.nb=null; wvDraw(); } }
WV_VIEW.nb=function(){ const c=wvC(), ks=wvKids(), k=_wv.kids[_wv.kid]?_wv.kid:ks[0]; if(!k) return wvNoKids(); const L=wvcBooks(k), on=L.filter(function(b){ return b.state!=="paused"; }), off=L.filter(function(b){ return b.state==="paused"; });
  let h=svyH("Which class?","Tap the one that changed.")+(ks.length>1?wvChips(ks.map(function(x,i){ return wvChip(x===k,"wvcKid("+i+")",esc(cap(x))); })):"");
  const row=function(b){ const open=c.sk===b.sk, i=L.indexOf(b); return wvBox('<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT(esc(b.name))+wvP(esc(wvcAt(b)))+'</div>'+(b.state==="paused"?wvLink("wvcBring("+i+")","Bring back"):wvLink("wvcSet('sk','"+(open?"":esc(b.sk))+"')",open?"Close":"Change"))+'</div>'+
    (open?'<div style="display:grid;gap:8px;margin-top:10px">'+[["wvcNew("+i+")","Start a new book","Same days, minutes and settings."],["wvcStop("+i+")",b.total&&!b.next?"We\u2019re done with it":"Set it aside","It comes off the schedule. Bring it back any time."]].map(function(x){ return svyPill(false,x[0],'<div style="text-align:left;width:100%">'+x[1]+'<div style="font-size:12px;font-weight:500;opacity:.85">'+x[2]+'</div></div>',';width:100%;padding:10px 12px'); }).join("")+'</div>':""),open); };
  h+=on.map(row).join("")||wvNote("No classes yet."); if(off.length) h+=svyLabel("Set aside")+off.map(row).join("");
  h+=wvLink("wvPart('curriculum')","Add a class that isn\u2019t here");
  return {top:"A new book",body:h,back:wvBtn("wvcOpen()","Back")}; };
// off the schedule or back on it, never deleted: the class card's own Pause, one child and one class at a time
function wvcPause(k,sk,on){ const s=wvcSub(k,sk); if(!s||!!s.paused===on) return; const p="curriculum/subjects/"+k+"/"+sk+"/", u={}; s.paused=on; u[p+"paused"]=on; if(on){ s.pausedSince=new Date().toISOString(); u[p+"pausedSince"]=s.pausedSince; } else { delete s.pausedSince; u[p+"pausedSince"]=null; if(s.planAnchor&&typeof planBacked==="function"&&planBacked(k,sk)){ s.planAnchor=cbTodayISO(); u[p+"planAnchor"]=s.planAnchor; } }
  db.ref().update(u); try{ if(planBacked(k,sk)) lnPauseRelay(k,sk,on); else if(_rlwDailyOk(k,sk)||on) relayWeek("curriculum",{label:(on?"\u23F8 ":"\u25B6 ")+(s.display||sk),subjects:[{kid:k,sk:sk}],undo:[{p:p+"paused",was:!on}]}); }catch(e){} }
function wvcStop(i){ const k=_wv.kids[_wv.kid]?_wv.kid:wvKids()[0], b=wvcBooks(k)[i]; if(!b) return false; return wvcGo(function(S){ wvcPause(k,b.sk,true); S.t=esc(b.name)+(b.total&&!b.next?" is done.":" is set aside."); S.lines.push("It is off "+esc(cap(k))+"\u2019s schedule","Its check marks are kept"); }); }
function wvcBring(i){ const k=_wv.kids[_wv.kid]?_wv.kid:wvKids()[0], b=wvcBooks(k)[i]; if(!b) return false; return wvcGo(function(S){ wvcPause(k,b.sk,false); S.t=esc(b.name)+" is back."; S.lines.push("It picks up where "+esc(cap(k))+" stopped"); }); }
// the new book borrows part 1's own pages (c2 how it is set up, c3 the picture, c4 how long it takes) on a row that belongs to no draft
function wvcRow(k,sk){ const s=wvcSub(k,sk), d=fbArr(s.allowedDays)||[], days=(d.length?d:String(s.days||"").split(/[\s,]+/)).map(function(x){ return String(x).slice(0,3); }), m=svbMatch(String(s.display||sk)), w=WV_SUBJ.filter(function(x){ return m.row&&x[3]===m.row; })[0];
  return {i:-7,s:w?w[0]:"other",name:"",tot:"",at:"",days:WV_DAYS.filter(function(x){ return days.indexOf(x)>=0; }),min:parseInt(s.minutes,10)||30,minSet:true,mom:s.mom||"none",momSet:true,ps:!!s.momPartStart,kind:"",k:"book",dev:s.device||"paper",time:"",old:sk,was:String(s.display||sk)}; }
function wvcNew(i){ const k=_wv.kids[_wv.kid]?_wv.kid:wvKids()[0], b=wvcBooks(k)[i]; if(!b) return; _wv.kid=k; _wv.nb=wvcRow(k,b.sk); if(!_wv.nb.days.length) _wv.nb.days=null; _wv.row=-7; wvGo("nb2"); }
function wvcNbOn(){ return !!(_wv&&_wv.nb&&_wv.row===-7); }
WV_VIEW.nb2=function(){ const r=_wv.nb; if(!r) return WV_VIEW.nb();
  return {top:"A new book",body:svyH("What\u2019s the new book called?",esc(cap(_wv.kid))+" \u00B7 after "+esc(r.was))+'<div style="margin-top:12px">'+wvIn("wv-nbn",r.name,"_wv.nb.name=this.value","Like "+r.was)+'</div>'+wvNote("The days, minutes, and whether you\u2019re needed carry over from "+esc(r.was)+". So does its place in the day. "+esc(r.was)+" keeps its own check marks."),back:wvBtn("wvcOpen('nb')","Back"),go:wvBtn("wvcNbNext()","Next",true)}; };
function wvcNbNext(){ if(!String(_wv.nb.name||"").trim()){ _wv.msg="Type the book\u2019s name first."; wvDraw(); return; } wvGo("c2"); }
WV_VIEW.nb3=function(){ const r=_wv.nb, k=_wv.kid; if(!r||!wvBkOn(r)) return WV_VIEW.nb(); const s=wvcSub(k,r.old), b=wvcBooks(k).filter(function(x){ return x.sk===r.old; })[0], e=wvEndWords(k,r);
  return {top:"A new book",body:svyH("Ready to switch?",esc(cap(k)))+wvBox(wvT(esc(wvRowName(r)))+wvP(esc(wvBkSay(r.bk)))+(e?wvP(esc(e.charAt(0).toUpperCase()+e.slice(1)))+"":""),true)+wvBox(wvT(esc(r.was))+wvP(b&&b.total&&b.next?(b.total-b.done)+" not done yet. It comes off the schedule, and you can bring it back.":(b&&b.total?"Finished. It":"It")+" comes off the schedule.")+wvP("Its check marks stay with it."))+(s&&s.stickyWith?wvP("It still goes right "+(s.stickyOrder==="before"?"before":"after")+" "+esc((wvcSub(k,s.stickyWith)||{}).display||s.stickyWith)+"."):""),back:wvBtn("wvGo('c4')","Back"),go:wvBtn("wvcNbSave()","Start the new book",true,_wv.busy)}; };
const WVC_CARRY=["priority","carryoverCap","stickyWith","stickyOrder","coopDay","noCoopDays","momVerify","momPartMins","momPartStart","minLock","split","splitMins","gradeIt","study","fixedTime","joinUrl","color","icon"];
function wvcBookIn(k,old,r,S){   // → the new class's key. Its record is the Add form's own; what the old class had set goes on it after.
  const s=wvcSub(k,old), name=wvRowName(r), was=Object.keys(currData.subjects[k]); let nm=name, n=2; const taken=function(x){ const key=x.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,""); return !!currData.subjects[k][key]||Object.values(currData.subjects[k]).some(function(y){ return y&&String(y.display||"").trim().toLowerCase()===x.toLowerCase(); }); };
  while(taken(nm)) nm=name+" "+(n++); r.name=nm; const f=wvForm(k,r); f.priority=s.priority||f.priority; f.carryoverCap=s.carryoverCap==null?f.carryoverCap:s.carryoverCap; if(s.stickyWith){ f.stickyWith=s.stickyWith; f.stickyOrder=s.stickyOrder||"after"; }
  wvcPause(k,old,true); const K=[ceAddKid,ceAddForm,afStep]; try{ afStep=0; ceAddKid=k; ceAddForm=f; ceAddSave(); } finally { ceAddKid=K[0]; ceAddForm=K[1]; afStep=K[2]; }
  const key=Object.keys(currData.subjects[k]).filter(function(x){ return was.indexOf(x)<0; })[0]; if(!key){ wvcPause(k,old,false); return ""; }
  const N=currData.subjects[k][key], more={after:old}; WVC_CARRY.forEach(function(x){ if(s[x]!==undefined&&s[x]!==null&&N[x]===undefined) more[x]=JSON.parse(JSON.stringify(s[x])); }); const ex=wvExtra(r); Object.assign(more,ex); Object.assign(N,more); db.ref("curriculum/subjects/"+k+"/"+key).update(more);
  Object.keys(currData.subjects[k]).forEach(function(x){ const y=currData.subjects[k][x]; if(x!==key&&y&&y.stickyWith===old){ y.stickyWith=key; db.ref("curriculum/subjects/"+k+"/"+x+"/stickyWith").set(key); } });
  try{ const W=((rulesData||{}).workflow||{})[k]; if(W){ const R=JSON.parse(JSON.stringify(rulesData)); let hit=false; ["normal","babysitter"].forEach(function(m){ (fbArr(R.workflow[k][m])||[]).forEach(function(st){ const a=st&&fbArr(st.subjects); if(a&&a.indexOf(old)>=0){ a.splice(a.indexOf(old),1,key); st.subjects=a; hit=true; } }); }); if(hit) saveRules(R); } }catch(e){}   // its place in the day
  try{ Object.keys(helpersData||{}).forEach(function(h){ if((((helpersData[h]||{}).help||{})[k]||{})[old]) _hlpWrite(h,"help/"+k+"/"+key,true); }); }catch(e){}   // who helps with it
  const c=[cbKid,cbSubjKey,cbForm,cbPreviewRes]; try{ cbKid=k; cbSubjKey=key; cbForm=cbDefaultForm(k,key); if(S.start&&S.start>_todayStr()) cbForm.startDate=S.start; if(wvBkOn(r)&&r.bk.goal){ cbForm.mode="targetDate"; cbForm.targetDate=r.bk.goal; } cbPreviewRes=_cbEngine(); if(cbPreviewRes&&!cbPreviewRes.error) cbApply(); else S.bad=1; }catch(e){ S.bad=1; } finally { cbKid=c[0]; cbSubjKey=c[1]; cbForm=c[2]; cbPreviewRes=c[3]; }
  return key; }
function wvcNbSave(){ return wvcGo(function(S){ const k=_wv.kid, r=_wv.nb, key=wvcBookIn(k,r.old,r,S); if(!key) return wvcNo("The new book did not save. Try again in a moment."); S.t=esc(r.name)+" is on "+esc(cap(k))+"\u2019s schedule."; S.lines.push("Same days, minutes and settings as "+esc(r.was),esc(r.was)+" is set aside with its check marks"); if(S.bad) S.lines.push("Open it on the Curriculum page and tap Put it on the schedule"); }); }
// ── someone joined or left ──
WV_VIEW.who=function(){ const c=wvC(), b=c.j||"";
  let h=svyH("Who?","")+'<div style="display:grid;gap:8px;margin-top:8px">'+[["kid","A child joined us","A baby counts too."],["gone","A child won\u2019t be here","Hidden everywhere. Their work is kept."],["help","A helper started or stopped","A sitter, a grandparent, a tutor."],["pet","A pet came or went",""]].filter(function(x){ return x[0]!=="pet"||wvcPart("chores"); }).map(function(x){ return svyPill(b===x[0],"wvcSet('j','"+x[0]+"')",'<div style="text-align:left;width:100%">'+x[1]+(x[2]?'<div style="font-size:12px;font-weight:500;opacity:.85">'+x[2]+'</div>':'')+'</div>',';width:100%;padding:10px 12px'); }).join("")+'</div>';
  if(b==="kid") h+=svyLabel("Name")+'<div style="margin-top:6px">'+wvIn("wv-newkid",c.name,"wvC().name=this.value","First name")+'</div>'+svyLabel("Grade")+wvChips([["","Too little for school"]].concat(NB_LEVEL_CHOICES.map(function(g){ return [g,nbLvShort(g)]; })).map(function(g){ return wvChip((c.grade||"")===g[0],"wvcSet('grade','"+g[0]+"')",esc(g[1])); }));
  if(b==="gone") h+=svyLabel("Who won\u2019t be here?")+wvChips(ROSTER_DEF.map(function(k,i){ return wvChip(c.gone===i,"wvcSet('gone',"+i+")",esc(k.name)); }));
  const go=b==="kid"||b==="gone"?wvBtn("wvcWhoSave()","Save",true):b==="help"?wvBtn("wvcDoor('helper')","Open the helper page",true):b==="pet"?wvBtn("wvcDoor('pet')","Open the animals page",true):"";
  return {top:"Someone joined or left",body:h,back:wvBtn("wvcOpen()","Back"),go:go}; };
function wvcWhoSave(){ const c=wvC(), join=c.j==="kid", nm=String(c.name||"").trim().slice(0,24), L=JSON.parse(JSON.stringify(ROSTER_DEF)); if(!momHere()||_wv.busy) return false;
  if(join){ if(!nm){ _wv.msg="Type the name first."; wvDraw(); return false; } if(L.some(function(k){ return famSlug(k.name)===famSlug(nm); })){ _wv.msg="There is a "+nm+" already."; wvDraw(); return false; } }
  else if(c.gone==null||!L[c.gone]){ _wv.msg="Tap who won\u2019t be here."; wvDraw(); return false; } else if(L.length<2){ _wv.msg="You need at least one child."; wvDraw(); return false; }
  if(!db||_dryRun()) return wvcEnd({dry:true,t:"Practice run",lines:["Nothing was saved."]});
  const used=L.map(function(k){ return String(k.color||"").toLowerCase(); }), col=["#1e3a5f","#c45e1a","#15803d","#7c3aed","#be185d","#0e7490","#a16207","#475569"].filter(function(x){ return used.indexOf(x)<0; })[0]||"#6b7280";
  if(join) L.push({id:null,name:nm,emoji:"",color:col,badge:famTint(col),schoolAge:!!c.grade&&c.grade!=="PreK",grade:c.grade||""}); else L.splice(c.gone,1);
  familyEdit=L; _wv.busy=true; wvDraw(); wvKeep(); famSave(); return true; }   // Settings, Family's own save: it reloads the app with the new list
function wvcDoor(w){ const q=function(fn){ try{ fn(); }catch(e){} }; wvClose(); if(w==="pet"){ q(function(){ mpGoto("animals"); }); } else q(function(){ showTab("rules"); }); }
// ── our hours changed ──
WV_VIEW.hrs=function(){ const c=wvC(), sd=((typeof rulesData!=="undefined"&&rulesData)||{}).schoolDay||{}, s=c.s||sd.defaultStart||"10:00 AM", e=c.e||sd.defaultEnd||"4:15 PM", M=momAwayMap(), D=wvcD(), ids=Object.keys(M).filter(function(i){ return !(c.off||{})[i]&&!(D&&maArr((M[i]||{}).who).indexOf("mom")>=0); }), a=c.add;
  let h=svyH("Our hours changed","Change only what is different now.");
  if(wvcSchool()) h+=svyLabel("The school day")+'<div style="display:flex;gap:10px;margin-top:6px">'+wvTimeIn("School starts",s,"wvcSet('s',to12h(this.value))")+wvTimeIn("School ends",e,"wvcSet('e',to12h(this.value))")+'</div>';
  h+=svyLabel(D?"A child is busy every week":"Busy every week")+(ids.length?"":wvP(D?"None yet. A nap, soccer or speech goes here.":"Nobody has a set time yet. A job, a nap, soccer or speech goes here."))+(D?wvP("Mom\u2019s own times are on her page."):"");
  ids.forEach(function(i){ const r=M[i]; h+=wvBox('<div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT(esc(r.label||"Busy"))+wvP(esc(wvList(maArr(r.who).map(function(w){ return w==="mom"?"You":cap(w); }))+", "+wvDayWords(maArr(r.days).map(function(d){ return d.charAt(0).toUpperCase()+d.slice(1,3); }))+", "+r.start+" to "+r.end))+'</div>'+wvLink("wvcHrOff('"+esc(i)+"')","It stopped",'#6b7280')+'</div>'); });
  if(a) h+=wvBox('<div style="margin-top:2px">'+wvIn("wv-hrn",a.label,"wvC().add.label=this.value","What is it?")+'</div>'+svyLabel("Who?")+wvChips((D?[]:[["mom","Me"]]).concat(wvKids().map(function(k){ return [k,cap(k)]; })).map(function(w){ return wvChip(a.who.indexOf(w[0])>=0,"wvcHr('who','"+w[0]+"')",esc(w[1])); }))+svyLabel("Which days?")+wvChips(MA_DAYS.map(function(d){ return wvChip(a.days.indexOf(d)>=0,"wvcHr('days','"+d+"')",d.charAt(0).toUpperCase()+d.slice(1,3)); }))+'<div style="display:flex;gap:10px;margin-top:12px">'+wvTimeIn("From",a.start,"wvcHr('start',to12h(this.value))")+wvTimeIn("Until",a.end,"wvcHr('end',to12h(this.value))")+'</div>'+wvP(a.who.indexOf("mom")>=0?"They keep working. Lessons that need you wait until you\u2019re back.":"No school for that child then.")+wvLink("wvcSet('add',null)","Never mind",'#6b7280'),true);
  else h+=wvLink("wvcSet('add',{label:'',who:["+(D?"":"'mom'")+"],days:[],start:'1:00 PM',end:'5:00 PM'})","\uFF0B Add a time");
  if(wvcChores()&&wvcDad()) h+=svyLabel(D?"When are you home?":"When is Dad home?")+wvChips([["days","During the day too"],["eve","Evenings and weekends"]].map(function(x){ return wvChip(c.dad===x[0],"wvcSet('dad','"+x[0]+"')",x[1]); }))+wvP("This sets how much "+(D?"you are":"he is")+" handed on work days.");
  return {top:"Our hours changed",body:h,back:wvBtn("wvcOpen()","Back"),go:wvBtn("wvcHrsSave()","Fix our plan",true)}; };
function wvcDad(){ const p=typeof householdData!=="undefined"&&householdData&&householdData.people; return (p&&p.dad&&typeof p.dad==="object")?p.dad:null; }
function wvcHrOff(i){ const c=wvC(); if(!c.off) c.off={}; c.off[i]=true; wvDraw(); }
function wvcHr(f,v){ const a=wvC().add; if(!a) return; if(f==="who"||f==="days"){ const i=a[f].indexOf(v); if(i>=0) a[f].splice(i,1); else a[f].push(v); } else if(v) a[f]=v; _wv.msg=""; wvDraw(); }
function wvcHrsSave(){ return wvcGo(function(S){ const c=wvC(), sd=((rulesData||{}).schoolDay)||{}, s=c.s||sd.defaultStart||"10:00 AM", e=c.e||sd.defaultEnd||"4:15 PM", a=c.add, up={}, undo=[];
  if(toMin(e)<=toMin(s)) return wvcNo("School ends before it starts."); if(a){ if(!a.days.length) return wvcNo("Tap the days for the new time."); if(!a.who.length) return wvcNo("Tap who is busy then."); if(toMin(a.end)<=toMin(a.start)) return wvcNo("That time ends before it starts."); }
  if(s!==(sd.defaultStart||"10:00 AM")){ up.defaultStart=s; } if(e!==(sd.defaultEnd||"4:15 PM")){ up.defaultEnd=e; }
  if(Object.keys(up).length){ if(!rulesData) rulesData={}; if(!rulesData.schoolDay) rulesData.schoolDay={}; Object.keys(up).forEach(function(f){ const w=rulesData.schoolDay[f]; undo.push(w==null?{p:"config/rules/schoolDay/"+f,gone:true}:{p:"config/rules/schoolDay/"+f,was:w}); }); Object.assign(rulesData.schoolDay,up); db.ref("config/rules/schoolDay").update(up); relayWeek("settings",{label:"\u{1F552} School "+s+" to "+e,undo:undo}); S.lines.push("School is "+esc(s)+" to "+esc(e)); }
  Object.keys(c.off||{}).forEach(function(i){ const r=momAwayMap()[i]; if(r&&!(wvcD()&&maArr(r.who).indexOf("mom")>=0)&&momAwaySet(i,null)) S.lines.push(esc(r.label||"That time")+" is open again"); });
  if(a){ let n=1; while(momAwayMap()["a"+n]) n++; momAwaySet("a"+n,{who:a.who,days:MA_DAYS.filter(function(d){ return a.days.indexOf(d)>=0; }),start:a.start,end:a.end,label:String(a.label||"").trim().slice(0,40)||"Busy"}); S.lines.push(esc(String(a.label||"").trim()||"The new time")+" is kept free every week"); }
  if(c.dad){ const m=WVC_DAD[c.dad], p=wvcDad()||{}, u={}; Object.keys(m).forEach(function(f){ if(p[f]!==m[f]){ p[f]=m[f]; u["household/people/dad/"+f]=m[f]; } }); if(Object.keys(u).length) db.ref().update(u); const who=wvcD()?"You":"Dad"; S.lines.push(c.dad==="eve"?who+(wvcD()?" get":" gets")+" short jobs on work days, more on weekends":who+" can be handed jobs any day"); }
  if(!S.lines.length) return wvcNo("Nothing is different yet."); S.t="Your plan is fixed."; }); }
// ── new year or summer ──
const WVC_DAD={days:{school:45,weekend:90},eve:{school:20,weekend:120}};   // the same minutes the chores part saves
const WVC_GR=["PreK","K","1","2","3","4","5","6","7","8","9","10","11","12"];
function wvcUp(k){ const g=wvGradeKey(k), i=WVC_GR.indexOf(g), n=i>=0?WVC_GR[i+1]:""; return n&&NB_LEVEL_CHOICES.indexOf(n)>=0?n:""; }
function wvcYrOf(k,b){ const c=wvC(), id=k+"|"+b.sk; if(!c.cls) c.cls={}; return c.cls[id]||(c.cls[id]={d:c.kind==="summer"?"rest":b.total&&!b.next?"done":"keep",name:"",tot:""}); }
function wvcYr(ki,bi,f,v){ const k=wvKids()[ki], b=wvcBooks(k).filter(function(x){ return x.state!=="paused"; })[bi]; if(!b) return; wvcYrOf(k,b)[f]=v; _wv.msg=""; if(f==="d") wvDraw(); }
function wvcKind(v){ const c=wvC(); c.kind=v; c.cls=null; wvDraw(); }
WV_VIEW.yr=function(){ const c=wvC(), ks=wvKids(), t=_todayStr(), y=+t.slice(0,4), su=c.kind==="summer"; if(!c.up) c.up={};
  let h=svyH("What\u2019s next?","")+wvTwo(svyPill(c.kind==="year","wvcKind('year')","A new school year"),svyPill(su,"wvcKind('summer')","Summer"));
  if(c.kind==="year"){ h+=svyLabel("Everyone up a grade?")+wvP("Tap a child to keep them where they are.")+ks.map(function(k){ const g=wvGradeKey(k), n=wvcUp(k), stay=!!c.up[k]||!n; return '<div style="margin-top:8px">'+svyPill(!stay,"wvcStayG('"+k+"')",'<div style="display:flex;justify-content:space-between;gap:10px;text-align:left;width:100%"><span>'+esc(cap(k))+'</span><span>'+esc(g?(stay?nbLvLabel(g)+(n?", again":""):nbLvLabel(g)+" to "+nbLvLabel(n)):"No grade yet")+'</span></div>',';width:100%;padding:10px 12px')+'</div>'; }).join("")+
      '<div style="display:flex;margin-top:16px">'+wvDateIn("First day of the new year",c.at||wvcMon(),"wvcSet('at',this.value)")+'</div>'; }
  if(su) h+=svyLabel("What kind of summer?")+'<div style="display:grid;gap:8px;margin-top:8px">'+[["off","No school","A long break, with an end date."],["light","A lighter summer","Pick what keeps going. The rest is set aside."]].map(function(x){ return svyPill((c.sum||"off")===x[0],"wvcSet('sum','"+x[0]+"')",'<div style="text-align:left;width:100%">'+x[1]+'<div style="font-size:12px;font-weight:500;opacity:.85">'+x[2]+'</div></div>',';width:100%;padding:10px 12px'); }).join("")+'</div>'+((c.sum||"off")==="off"?'<div style="display:flex;gap:10px;margin-top:12px">'+wvDateIn("First day off",c.a||t,"wvcSet('a',this.value)")+wvDateIn("Last day off",c.z||pwAddDays(t,70),"wvcSet('z',this.value)")+'</div>'+wvcStopHtml(c):"");
  const go=!c.kind?"":su&&(c.sum||"off")==="off"?wvBtn("wvcSumSave()","Save our summer",true):wvBtn("wvGo('yr2')","Next",true);
  return {top:"New year or summer",body:h,back:wvBtn("wvcOpen()","Back"),go:go}; };
function wvcStayG(k){ const c=wvC(); if(c.up[k]) delete c.up[k]; else if(wvcUp(k)) c.up[k]=true; wvDraw(); }
WV_VIEW.yr2=function(){ const c=wvC(), su=c.kind==="summer", ks=wvKids(); let n=0;
  let h=svyH(su?"What keeps going this summer?":"Each class","Finished books are marked for you. Tap only what\u2019s different."); if(su) h=svyH("What keeps going this summer?","The rest is set aside, with your place kept.");
  ks.forEach(function(k,ki){ const L=wvcBooks(k).filter(function(b){ return b.state!=="paused"; }); if(!L.length) return; n+=L.length; h+=svyLabel(esc(cap(k)))+wvBox(L.map(function(b,bi){ const v=wvcYrOf(k,b), o=su?[["keep","Keep"],["rest","Set aside"]]:b.total?[["keep","Keep"],["new","New book"],["done","Done"]]:[["keep","Keep"],["done","Done"]];
      const id=k+"|"+b.sk, open=c.op===id||v.d==="new", say={keep:"Keeps going",rest:"Set aside",done:"Done",new:"New book"}[v.d];
      return '<div style="padding:8px 0;'+(bi?'border-top:1px solid #e5e7eb':'')+'"><div style="display:flex;gap:8px;align-items:center"><div style="flex:1 1 auto;min-width:0">'+wvT(esc(b.name))+wvP(esc(wvcAt(b)))+'</div><span style="font-size:12.5px;font-weight:700;color:#374151">'+(open?"":say)+'</span>'+(open&&v.d==="new"?"":wvLink("wvcSet('op','"+(open?"":esc(id))+"')",open?"OK":"Change"))+'</div>'+(open?wvChips(o.map(function(x){ return wvChip(v.d===x[0],"wvcYr("+ki+","+bi+",'d','"+x[0]+"')",x[1]); })):"")+(v.d==="new"?'<div style="display:flex;gap:10px;margin-top:8px"><div style="flex:2 1 0;min-width:0">'+wvIn("wv-y"+ki+"-"+bi,v.name,"wvcYr("+ki+","+bi+",'name',this.value)","Its name")+'</div><div style="flex:1 1 0;min-width:0">'+wvIn("wv-yt"+ki+"-"+bi,v.tot,"wvcYr("+ki+","+bi+",'tot',this.value)","Lessons",true)+'</div></div>':"")+'</div>'; }).join("")); });
  if(!n) h+=wvNote("No classes to go through."); else if(!su) h+=wvP("A class you change comes off the schedule when you save, and its new book starts on the first day of the new year.")+wvP("Same days, minutes and settings. For a picture of the contents, or days for each lesson, use A new book instead.");
  return {top:"New year or summer",body:h,back:wvBtn("wvGo('yr')","Back"),go:wvBtn("wvcYrSave()","Save",true,_wv.busy)}; };
function wvcSumSave(){ return wvcGo(function(S){ const c=wvC(), t=_todayStr(), a=wvcIso(c.a)?c.a:t, z=wvcIso(c.z)?c.z:pwAddDays(t,70), up={}; if(z<a) return wvcNo("The last day off is before the first one."); if(z>pwAddDays(a,200)) return wvcNo("That is more than six months. Pick an earlier last day.");
  const r=wvcRec("Summer",a,z,c,up,S), one={}; one["calendar/vacations/"+calGenId("Summer")]=r; if(Object.keys(up).length) db.ref().update(up); wvcCal(one,"\u{1F31E} Summer",a,z); S.t="Have a good summer."; S.lines.push("No school "+esc(wvDay(a))+" through "+esc(wvDay(z)),"When it\u2019s over, come back here for the new year"); }); }
function wvcYrSave(){ return wvcGo(function(S){ const c=wvC(), su=c.kind==="summer", ks=wvKids(), jobs=[]; let bad=""; if(typeof fbCurrLoaded==="undefined"||!fbCurrLoaded||!currData) return wvcNo("Still loading your school. Try again in a moment.");
  ks.forEach(function(k){ wvcBooks(k).filter(function(b){ return b.state!=="paused"; }).forEach(function(b){ const v=wvcYrOf(k,b); if(v.d==="keep") return; if(v.d==="new"&&(!String(v.name).trim()||!wvNum(v.tot))) bad=bad||b.name; jobs.push([k,b,v]); }); });
  if(bad) return wvcNo("Type a name and how many lessons for the book after "+bad+"."); const at=wvcIso(c.at)?c.at:wvcMon(); if(!su&&at<_todayStr()) return wvcNo("Pick a first day that is today or later."); if(!su) S.start=at; let up=0, nb=0, off=0;
  if(!su) ks.forEach(function(k){ const g=wvcUp(k); if(g&&!(c.up||{})[k]){ nbSetGradeOverride(k,g); up++; } });
  jobs.forEach(function(j){ if(j[2].d==="new"){ const r=wvcRow(j[0],j[1].sk); if(!r.days.length) r.days=null; r.name=String(j[2].name).trim(); r.tot=String(wvNum(j[2].tot)); r.at="1"; if(wvcBookIn(j[0],j[1].sk,r,S)) nb++; } else { wvcPause(j[0],j[1].sk,true); off++; } });
  if(!su){ const b=wvcVacs().filter(function(v){ return v.v.name==="Summer"&&v.s<=at&&v.e>=at; })[0]; if(b){ const o={}; o["calendar/vacations/"+b.id]=pwAddDays(at,-1)<b.s?null:Object.assign({},b.v,{end:pwAddDays(at,-1)}); wvcCal(o,"\u{1F31E} Summer ends",b.s,b.e); } }
  S.t=su?"Your lighter summer is set.":"Ready for the new year."; if(up) S.lines.push(wvPl(up,"child").replace("childs","children")+" up a grade"); if(nb) S.lines.push(wvPl(nb,"new book")); if(off) S.lines.push(wvPl(off,"class")+(su?" set aside for now":" finished, with the check marks kept")); if(!S.lines.length) S.lines.push("Every class goes on as it is"); if(su) S.s="When it\u2019s over, come back here for the new year."; }); }
// WVCHG_END
const WV_WD=[["Mon","Mon"],["Tue","Tue"],["Wed","Wed"],["Thu","Thu"],["Fri","Fri"],["Sat","Sat"],["Sun","Sun"]];
WV_VIEW.meals=function(){
  const m=wvMe(), have=wvMeHave(), S=(typeof grStores==="function")?grStores():{}, shops=WV_SHOPS.concat(Object.keys(S).filter(function(s){ return S[s]&&S[s].name&&WV_SHOPS.indexOf(s)<0; }));
  let h=svyH("What does your family eat?","Seven dinners is plenty. Names are fine for now.")+wvFoodHtml();
  if(have.length) h+=svyLabel("Already in the app")+wvBox('<div style="font-size:12.5px;color:#374151;line-height:1.6">'+have.slice(0,12).map(function(id){ return esc(kitMeals[id].name); }).join(" \u00B7 ")+(have.length>12?" and "+(have.length-12)+" more":"")+'</div>');
  h+=svyLabel("Type yours")+'<div style="display:grid;gap:8px;margin-top:8px">'+m.own.map(function(v,i){ return wvIn("wv-d"+i,v,"wvMeOwn("+i+",this.value)","A dinner you make"); }).join("")+'</div>'+wvLink("wvMeMore()","\uFF0B Another dinner");
  h+=svyLabel("Or start from ideas")+wvP("These come with what to buy and how to make them."+(WV_DINNERS.some(function(d,i){ return !wvAvBad(i)&&wvAvAsk(i); })?" A star means one thing in it can hide a food you leave out, so read that label.":""))+wvChips(WV_DINNERS.map(function(d,i){ return wvAvBad(i)?"":wvChip(!!m.ideas[i],"wvMeIdea("+i+")",d[1]+" "+esc(d[0])+(wvAvAsk(i)?" *":"")); }));
  h+=svyLabel("Where do you shop?")+wvChips(shops.map(function(s){ const c=GR_CHAINS.filter(function(x){ return x[0]===s; })[0]; return wvChip(!!m.shops[s],"wvMeShop('"+s+"')",esc(S[s]&&S[s].name||(c&&c[1])||s)); }))+'<div style="margin-top:8px">'+wvIn("wv-shop",m.shop,"wvMeOther(this.value)","Another store")+'</div>';
  h+=svyLabel("Any night you won\u2019t cook this week?")+wvChips(kitFillNights().map(function(iso){ return wvChip(!!(m.out||{})[iso],"wvOutTap('"+iso+"')",pwDate(iso).toLocaleDateString("en-US",{weekday:"short"})); }));
  h+=svyLabel("What do you call it?")+wvTwo(svyPill(wvWord()==="Dinner","wvWordSet('Dinner')","Dinner"),svyPill(wvWord()==="Supper","wvWordSet('Supper')","Supper"));
  h+=svyLabel("Shopping day")+wvChips(WV_WD.map(function(d){ return wvChip(m.day===wvMeDayKey(d[0]),"wvMeDay('"+wvMeDayKey(d[0])+"')",d[1]); }));
  return {top:"Meals",step:"1 of 2",body:h,back:wvBtn("wvGo('plan')","Back"),go:wvBtn("wvMeNext()","Fill my week",true)};
};
function wvMeDayKey(d){ return {Mon:"monday",Tue:"tuesday",Wed:"wednesday",Thu:"thursday",Fri:"friday",Sat:"saturday",Sun:"sunday"}[d]; }
function wvMeNext(){ if(!wvMeList().length){ _wv.msg="Type a dinner or tap an idea first."; wvDraw(); return; } wvMeFill(); wvGo("mealweek"); }
function wvMeFill(){ const m=wvMe(); if(m.week) return; const L=wvMeList(); m.week=kitFillNights().filter(function(iso){ return !(m.out||{})[iso]; }).map(function(iso,i){ return {iso:iso,n:i<L.length?i:-1}; }); }   // each dinner once; the rest stay open
function wvMeSwap(x){ const m=wvMe(), w=m.week[x], L=wvMeList(), used=m.week.filter(function(o,i){ return i!==x; }).map(function(o){ return o.n; }); let n=w.n; for(let i=0;i<=L.length;i++){ n=n+1>=L.length?-1:n+1; if(n===-1||used.indexOf(n)<0) break; }
  if(n===w.n||(n===-1&&w.n>=0&&used.length>=L.length-1&&m.week.length>1)){ const o=m.week[(x+1)%m.week.length], t=o.n; o.n=w.n; w.n=t; } else w.n=n; wvDraw(); }
WV_VIEW.mealweek=function(){
  wvMeFill(); const m=wvMe(), L=wvMeList(), named=L.filter(function(d){ return d.idea==null&&!(d.id&&kitMeals[d.id]&&kitMeals[d.id].ing); });
  let h=svyH("Your week of dinners","Tap Swap to change a night. Nights you planned before stay as they are.");
  h+=m.week.length?wvBox(m.week.map(function(w,x){ const d=L[w.n]; return '<div style="display:flex;align-items:center;gap:8px;min-height:46px;'+(x?'border-top:1px solid #e5e7eb':'')+'"><span style="flex:0 0 44px;font-size:12px;font-weight:800;color:#6b7280">'+pwDate(w.iso).toLocaleDateString("en-US",{weekday:"short"})+'</span><span style="flex:1 1 auto;min-width:0;font-size:14px;font-weight:700;color:'+(d?'#1f2937':'#6b7280')+'">'+(d?(d.idea!=null?WV_DINNERS[d.idea][1]+" ":"")+esc(d.name):"Open night")+'</span>'+wvLink("wvMeSwap("+x+")","Swap")+'</div>'; }).join("")):wvNote("Every night this week has a plan already.");
  if(named.length) h+=wvNote("\u{1F6D2} "+wvList(named.slice(0,3).map(function(d){ return esc(d.name); }))+(named.length>3?" and "+(named.length-3)+" more":"")+(named.length===1?" has":" have")+" no recipe in the app yet, so nothing from "+(named.length===1?"it":"them")+" goes on the shopping list. Add what to buy in the Kitchen when you get to it.");
  return {top:"Meals",step:"2 of 2",body:h,back:wvBtn("wvGo('meals')","Back"),go:wvBtn("wvSave()",_wv.busy?"Saving\u2026":"Save my week",true,_wv.busy)};
};
function wvSaveMeals(S){
  const m=wvMe(), L=wvMeList(), up={}, pl={}, open=kitFillNights(); let n=0, nights=0; const now=Date.now();
  L.forEach(function(d,i){ if(d.id) return; d.id="m"+(now+i).toString(36); const x=d.idea!=null?WV_DINNERS[d.idea]:null, r={name:d.name,ing:x?x[2]:"",steps:x?x[3]:"",ts:now+i}; if(x) r.emoji=x[1]; kitMeals[d.id]=r; up[d.id]=r; n++; });
  (m.week||[]).forEach(function(w){ const d=L[w.n]; if(!d||open.indexOf(w.iso)<0) return; kitPlan[w.iso]=Object.assign({},kitPlan[w.iso],{mid:d.id}); pl[w.iso+"/mid"]=d.id; nights++; });
  if(n){ kitMealsLSSave(); db.ref("kitchen/meals").update(up); } if(nights){ try{ HA_LS.setItem("ha_kit_plan",JSON.stringify(kitPlan)); }catch(e){} db.ref("kitchen/plan").update(pl); }
  wvSaveFood(S); { const po={}; Object.keys(m.out||{}).forEach(function(iso){ if(open.indexOf(iso)<0) return; kitPlan[iso]=Object.assign({},kitPlan[iso],{d:Object.assign({},(kitPlan[iso]||{}).d,{out:true})}); po[iso+"/d/out"]=true; }); if(Object.keys(po).length){ try{ HA_LS.setItem("ha_kit_plan",JSON.stringify(kitPlan)); }catch(e){} db.ref("kitchen/plan").update(po); S.lines.push(Object.keys(po).length+" night"+(Object.keys(po).length===1?"":"s")+" off from cooking"); } }
  const have=grStores(); let sn=0; Object.keys(m.shops).forEach(function(s){ const c=GR_CHAINS.filter(function(x){ return x[0]===s; })[0]; if(c&&!have[s]){ grStorePut(s,{name:c[1],color:c[2],ts:now}); sn++; } }); if(m.shop.trim()){ grStorePut("c"+now.toString(36),{name:m.shop.trim(),color:"#475569",ts:now}); sn++; }
  wvQuiet(function(){ if(m.day&&m.day!==kitSettings.orderDay) kitSetOrderDay(m.day); });
  if(n) S.lines.push(n+" dinner"+(n===1?"":"s")+" in your kitchen"); if(nights) S.lines.push(nights+" night"+(nights===1?"":"s")+" planned"); if(sn) S.lines.push(sn+" store"+(sn===1?"":"s")+" on your shopping list"); if(m.day) S.lines.push("Shopping day: "+m.day.charAt(0).toUpperCase()+m.day.slice(1)); if(!S.lines.length) S.lines.push("Nothing new to save"); _wv.me=null; wvFinish(S,"meals");
}
const WV_SAVERS={drills:wvSaveDrills,notebooks:wvSaveNotebooks,chores:wvSaveChores,meals:wvSaveMeals};
function wvSavePart(){
  if(!momHere()||!_wv||_wv.busy||_wv.saved) return false; const part=_wv.part;
  if(!db||_dryRun()){ _wv.saved={dry:true,part:part,lines:[],bad:[]}; wvGo("done"); return true; }
  if((part==="drills"||part==="notebooks")&&(typeof fbCurrLoaded==="undefined"||!fbCurrLoaded||!currData)){ _wv.msg="Still loading your school. Try again in a moment."; wvDraw(); return false; }
  if(part==="drills"&&typeof _haMastReady!=="undefined"&&!_haMastReady){ _wv.msg="Still loading the cards. Try again in a moment."; wvDraw(); return false; }
  _wv.busy=true; wvDraw(); setTimeout(function(){ const S={lines:[],bad:[],start:""}; if(part==="drills"||part==="notebooks"){ if(wvAskWeek()) wvQuiet(function(){ wvSaveTimes(); wvSaveWeeks(S); }); } WV_SAVERS[part](S); },30); return true;
}
// where a part is set up. Chores and meals that are going already open their own page.
const WV_OPEN={
  drills:function(){ _wv.kid=wvKids()[0]||""; if(!svyLibReady()) svyLibAsk(function(){}); wvGo("drill"); },
  notebooks:function(){ _wv.kid=wvKids()[0]||""; if(!svyLibReady()) svyLibAsk(function(){ wvDraw(); }); wvGo("note"); },
  chores:function(){ haLazyLoad("house").then(function(){ if(!_wv) return; if(wvChGate()&&!wvHas("chores")){ if(typeof rlHistReady==="function") rlHistReady(); wvGo("chores"); } else wvLeave("house"); },function(){ _wv.msg="The Household page did not load. Check the connection and tap again."; wvDraw(); }); },
  meals:function(){ if(wvHas("meals")) wvLeave("kitchen"); else wvGo("meals"); }
};
// WVASK_START — 💬 the notebook, one question at a time (Adrienne 2026-12-28, about a child who has a notebook already: "almost like a setup thing
// just for the notebook that we have … it could ask the questions and I could decide if I would like to add it or not add it as well").
// The same sheet as the rest of set-up. For a child who has a notebook it opens from the Notebooks page, with today's answers already picked; for a
// new family it is offered on the last page after Notebooks. What is asked, the words and the pictures come from the one list on the Notebooks page
// (nbpage.js nbcItems), so a page added there is asked about here by itself. A page usually for other ages is not asked about, unless it is on.
//  • One question a screen: a picture of the real page, two answers. An answer moves on. Back, and "See my answers", are always there.
//  • NOTHING IS WRITTEN until Save on the last screen, which lists only what is different. Save goes through each page's own writer
//    (nbcApply), and "Put it back" on the Notebooks page undoes all of it in one tap.
function wvAsk(kid){
  if(!momHere()||ROSTER.indexOf(kid)<0) return false;
  const go=function(){ const had=_wv&&_wv.ask, sheet=document.getElementById("wv-sheet"); if(!sheet){ if(!_wv) _wv=wvNew(); _wv.msg=""; }
    if(!had||had.kid!==kid||had.saved) _wv.ask={kid:kid,i:0,qs:[],ans:{}}; _wv.ask.qs=wvAskList(kid); /* read again each time: she may have used a switch since */ _wv.scr="ask"; if(!sheet) wvShow(); wvGo("ask"); };
  Promise.all([haLazyLoad("nbpage"),haLoadNotebooksLib(),(typeof nbLadderLoad==="function"&&nbLadderLib()?nbLadderLoad("number"):Promise.resolve()).catch(function(){})]).then(go).catch(function(){ try{ gwShowToast("The questions did not load. Check the connection and tap again."); }catch(e){} }); return true;
}
function wvAskList(kid){ const out=[], nm=cap(kid), g=(nbLevelGrade(kid)||{}).key, just=!!(_wv&&_wv.saved&&_wv.saved.part==="notebooks");   // just answered in set-up: pages a day and paper or tablet are not asked twice
  if(!just) try{ const p=ptwOf(kid), c=svyPageChoices(g); if(p.on&&c.length&&!nbShortOf(kid)) out.push({id:"pages",kind:"pages",name:"Pages a day",ask:"How many pages a day?",say:"My week and the quick daily sheets don\u2019t count.",now:p.perDay,opts:(c.indexOf(p.perDay)<0?c.concat([p.perDay]).sort():c).slice(0,4)}); }catch(e){}
  if(!just) out.push({id:"mode",kind:"mode",name:"Paper or tablet",ask:"How will "+nm+" do the pages?",say:"You can print from either one.",now:nbtMode(kid)==="tablet"?"tablet":"print"});
  const me=nbcMe(kid);
  nbcItems(kid).forEach(function(x){ const now=x.now(); if(x.id==="lad-number"&&!now&&nbLadderData("number")&&!nbcPic(kid,x)) return; /* some notebooks have no place for it: no use asking */ if(me&&x.id==="aboutme") return; if(me&&x.id==="xp-allAboutMe"){ const m=me.now(); out.push({id:"me",kind:"pick",name:"Name, address and phone",ask:"How should "+nm+" learn name, address and phone?",say:"The page has all of it each week. The steps teach one part at a time.",now:m,opts:[["page","The whole page"],["steps","One step at a time"]].concat(m==="both"?[["both","Both"]]:[],[["no","No"]])}); return; } if(x.usual||now) out.push({id:x.id,kind:"yn",name:x.name,ask:x.ask.replace(/^(Keep|Add) /,now?"Keep ":"Add "),say:x.say,ic:x.ic,now:now}); });
  return out; }
function wvAskQ(){ const a=_wv&&_wv.ask; return a?a.qs[a.i]:null; }
function wvAskVal(q){ const a=_wv.ask; return a.ans[q.id]===undefined?q.now:a.ans[q.id]; }
function wvAskSay(v){ const a=_wv.ask, q=wvAskQ(); if(!q) return; a.ans[q.id]=v; wvAskGo(a.i+1); }
function wvAskGo(i){ const a=_wv.ask; a.i=Math.max(0,Math.min(a.qs.length,i)); wvGo("ask"); }
function wvAskDiff(){ const a=_wv.ask; return a.qs.filter(function(q){ return wvAskVal(q)!==q.now; }); }
function wvAskWords(q,v){ return q.kind==="pages"?v+" pages a day":q.kind==="mode"?(v==="tablet"?"on the tablet":"on paper"):q.kind==="pick"?({page:"the whole page",steps:"one step at a time",both:"both",no:"left out"}[v]):(v?"in":"out"); }
function wvAskSave(){ const a=_wv&&_wv.ask; if(!a||!momHere()) return; const ch=wvAskDiff().map(function(q){ return {id:q.id,name:q.name,was:q.now,to:wvAskVal(q),set:nbcAskable(a.kid,q.id).set}; });
  if(ch.length) nbcApply(a.kid,ch); a.saved=true; if(_wv.saved){ _wv.saved.lines.push("<b>"+esc(cap(a.kid))+":</b> "+(ch.length?ch.length+(ch.length===1?" change":" changes")+" to the pages":"the pages stay as they are")); _wv.saved.asked=(_wv.saved.asked||[]).concat([a.kid]); wvGo("done"); return; }
  _wv.scr=""; _wv.ask=null; wvClose(); }
function wvAskNo(){ const back=_wv&&_wv.saved; if(back&&_wv.ask&&!wvAskDiff().length) back.asked=(back.asked||[]).concat([_wv.ask.kid]); _wv.ask=null; if(back){ wvGo("done"); return; } _wv.scr=""; wvClose(); }
function wvAskBtns(q,a){ const one=function(v,t){ const on=wvAskVal(q)===v; return '<button aria-pressed="'+on+'" onclick="wvAskSay('+(typeof v==="string"?"'"+v+"'":v)+')" style="flex:1 1 0;min-width:0;min-height:56px;padding:8px 6px;border-radius:14px;border:2px solid '+(on?'#2B7A78':'#d1d5db')+';background:'+(on?'#DEF2F1':'#fff')+';color:#17252A;'+WV_F+'font-size:15px;font-weight:800;cursor:pointer;line-height:1.2">'+t+(q.now===v?'<span style="display:block;font-size:11px;font-weight:600;color:#6b7280;margin-top:2px">now</span>':'')+'</button>'; };
  return '<div style="display:flex;gap:8px">'+a.map(function(x){ return one(x[0],x[1]); }).join("")+'</div>'; }
WV_VIEW.ask=function(){
  const a=_wv.ask; if(!a) return {top:"Notebook",body:wvP("Close this and tap the questions again."),go:wvBtn("wvClose()","Close",true)}; const nm=esc(cap(a.kid)), n=a.qs.length, top=cap(a.kid)+"\u2019s notebook", q=a.qs[a.i];
  const foot=function(x){ return '<div style="flex:1 1 100%;min-width:0">'+x+'</div>'; }, links='<div style="display:flex;justify-content:space-between;margin-top:4px">'+(a.i?wvLink("wvAskGo("+(a.i-1)+")","Back"):'<span></span>')+(q?wvLink("wvAskGo("+n+")","See my answers"):'<span></span>')+'</div>';
  if(!q){ const D=wvAskDiff(), mk=function(q){ const v=wvAskVal(q), on=q.kind==="yn"; return '<div style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid #e5e7eb"><span style="flex:0 0 24px;font-size:17px;font-weight:800;color:'+(on&&!v?'#b45309':'#2B7A78')+'">'+(on?(v?"+":"\u2212"):"\u2713")+'</span><span style="flex:1;font-size:14px;color:#1f2937;line-height:1.45"><b>'+esc(q.name)+'</b><br><span style="color:#6b7280;font-size:12.5px">'+(on?(v?"Added":"Left out"):esc(wvAskWords(q,v)).replace(/^./,function(c){ return c.toUpperCase(); })+", was "+esc(wvAskWords(q,q.now)))+'</span></span>'+wvLink("wvAskGo("+a.qs.indexOf(q)+")","Change")+'</div>'; };
    return {top:top,step:"",body:svyH(D.length?"Here is what changes":"Nothing changes",D.length?"From the next notebook on. Pages already printed stay as they are.":nm+"\u2019s notebook stays just the way it is.")+(D.length?'<div style="margin-top:12px">'+D.map(mk).join("")+'</div>':"")+'<div style="margin-top:6px">'+wvLink("wvAskGo(0)","Go through the questions again")+'</div>',
      back:D.length?wvBtn("wvAskNo()","Don\u2019t save"):"",go:D.length?wvBtn("wvAskSave()","Save",true):wvBtn("wvAskNo()","Done",true)}; }
  const bar='<div aria-hidden="true" style="height:6px;border-radius:4px;background:#e5e7eb;margin-bottom:14px"><div style="height:6px;border-radius:4px;background:#2B7A78;width:'+Math.round((a.i+1)/n*100)+'%"></div></div>';
  let pic="", b="";
  if(q.kind==="pages") b=wvAskBtns(q,q.opts.map(function(v){ return [v,String(v)]; }));
  else if(q.kind==="mode") b=wvAskBtns(q,[["print","On paper"],["tablet","On a tablet"]]);
  else if(q.kind==="pick"){ b=wvAskBtns(q,q.opts); const m=nbcMe(a.kid); if(m){ const one=function(id,t){ return '<div style="flex:1 1 0;min-width:0;text-align:center;font-size:12px;font-weight:700;color:#6b7280">'+nbcFrame(id,142,0,id==="wva-p1"?m.a.id:m.b.id)+'<div style="margin-top:6px">'+t+'</div></div>'; }; pic='<div style="display:flex;gap:10px;margin-top:14px">'+one("wva-p1","The whole page")+one("wva-p2","One step at a time")+'</div>'; nbcFill("wva-p1",a.kid,m.a); nbcFill("wva-p2",a.kid,m.b); } }
  else { b=wvAskBtns(q,q.now?[[true,"Yes, keep it"],[false,"No, leave it out"]]:[[true,"Yes, add it"],[false,"No"]]); const h=(typeof innerHeight==="number"?innerHeight:800)-390, w=Math.max(150,Math.min(300,Math.round(h/1056*816))); pic='<div style="margin-top:14px">'+nbcFrame("wva-pic",w,0,q.id)+'</div>'; nbcFill("wva-pic",a.kid,nbcItem(a.kid,q.id)); }
  return {top:top,step:(a.i+1)+" of "+n,body:bar+svyH(esc(q.ask),esc(q.say))+(a.i===0?wvP("Nothing changes until you save at the end."):"")+pic,back:foot(b+links),go:'<span style="display:none"></span>'};
};
const wvAskDone0=WV_VIEW.done;
WV_VIEW.done=function(){ const v=wvAskDone0(), S=_wv.saved||{}; if(S.part!=="notebooks"||S.dry) return v; const L=wvKids().filter(function(k){ return nbowHas(k)&&(S.asked||[]).indexOf(k)<0; }); if(L.length) v.body+=wvBox(wvT("\u{1F4AC} Pick the extra pages")+wvP("One question at a time, with a picture of each page. Now, or any day from the Notebooks page.")+wvChips(L.map(function(k){ return wvChip(false,"wvAsk('"+k+"')",esc(cap(k))); }))); return v; };
// WVASK_END
function wvLeave(sub){ wvClose(); try{ showTab("moms-plan"); mpGoto(sub); }catch(e){} }
try{ window._haLazy_setup=true; }catch(e){}

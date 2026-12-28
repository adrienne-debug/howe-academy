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
  notebooks:{ic:"\u{1F4D3}",name:"Notebooks",does:"Notebooks grow independence",say:"Short review pages they learn to do on their own.",how:"With you at first, then by themselves",sub:"Short review pages they learn to do on their own."},
  chores:{ic:"\u{1F9FA}",name:"Chores",sub:"Lists that fit each child\u2019s age and time."},
  meals:{ic:"\u{1F372}",name:"Meals",sub:"A week of dinners and the shopping list."}};
const WV_ORDER=["curriculum","notebooks","drills","chores","meals"];
const WV_SAY={any:"Start with any one.",together:"Each one backs up the others, so all three give your curriculum the most help. You can add one any time.",
  notebook:"A tool beside your lessons: short review they learn to do alone."};   // the notebook line is a stand-in until the page check gives the final words (Adrienne 2026-12-27)
const WV_WANTS=[["lessons","\u{1F5D3}","Keeping our lessons planned and on track","curriculum"],["forget","\u{1F501}","They forget what we already learned","drills"],
  ["own","\u{1F331}","I need them working on their own more","notebooks"],["house","\u{1F9FA}","The house and the chores","chores"],["food","\u{1F372}","Dinners and groceries","meals"]];
const WV_HAVE=[["books","Our own books and classes"],["some","Some, with gaps"],["none","Nothing yet"],["school","They go to school"]];
const WV_PACE=[[1,"One part","recommended"],[2,"Two parts",""],[5,"All of it",""]];
// key, picture, name, the set-up row it answers, minutes, device
const WV_SUBJ=[["reading","\u{1F4D6}","Reading","reading",30,"book"],["spelling","\u{1F524}","Spelling","",20,"paper"],["grammar","\u{1F4AC}","Grammar","language",20,"paper"],["writing","\u270D\uFE0F","Writing","writing",20,"paper"],
  ["math","\u{1F522}","Math","math",40,"paper"],["science","\u{1F52C}","Science","science",30,"paper"],["history","\u{1F30D}","History","world",30,"book"],["art","\u{1F3A8}","Art","arts",30,"paper"],["music","\u{1F3B9}","Music","arts",20,"paper"],
  ["bible","\u{1F4DC}","Bible","",15,"book"],["typing","\u{1F4BB}","Typing","",15,"computer"],["pe","\u{1F3C3}","PE","",30,"paper"],["other","\uFF0B","Other","",30,"paper"]];
const WV_FAM=["Morning time","Read-aloud","History","Science","Bible","Art","Music","Other"];
const WV_DAYS=["Mon","Tue","Wed","Thu","Fri","Sat"], WV_MINS=[15,20,30,40,60];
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
    if(part==="drills") return wvKids().some(function(k){ return svyOnNow(k).length>0; });
    if(part==="chores") return hhLiveRows().length>0;
    if(part==="meals") return Object.keys(kitMeals||{}).length>=3||Object.keys(kitPlan||{}).some(function(d){ return d>=_todayStr(); });
  }catch(e){} return false;
}
function wvOn(part){ const p=(wvPlan().part||{})[part]; return !!(p&&p.st==="on")||wvHas(part); }
function wvSkipped(part){ const p=(wvPlan().part||{})[part]; return !!(p&&p.st==="skip")&&!wvHas(part); }
function wvAnswers(){ return (_wv&&_wv.ans)||wvPlan(); }
// the order: what she asked for first, then the rest. A family with no books yet starts with what the app can give today.
function wvRank(a){
  const want=a.want||{}, asked=WV_WANTS.filter(function(w){ return want[w[0]]; }).map(function(w){ return w[3]; });
  const base=(a.have==="none"||a.have==="school")?["notebooks","drills","curriculum","chores","meals"]:WV_ORDER;
  return base.filter(function(p){ return asked.indexOf(p)>=0; }).concat(base.filter(function(p){ return asked.indexOf(p)<0; }));
}
function wvOrder(){ const a=wvAnswers(), o=a.order&&typeof a.order==="object"&&!(_wv&&_wv.ans)?Object.values(a.order).filter(function(p){ return WV_PARTS[p]; }):null; const r=(o&&o.length)?o:wvRank(a); return r.concat(WV_ORDER.filter(function(p){ return r.indexOf(p)<0; })); }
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
  try{ const d=JSON.parse(HA_LS.getItem("ha_wv_draft")||"null"); if(d&&d.v===1&&Date.now()-d.ts<14*86400000){ wvKids().forEach(function(k){ if((d.kids||{})[k]) S.kids[k]=d.kids[k]; }); S.fam=(d.fam||[]).filter(function(f){ return (f.kids||[]).every(function(k){ return S.kids[k]; }); }); ["days","start","s","e","famAt","famTime","n"].forEach(function(f){ if(d[f]) S[f]=d[f]; }); if(d.ans) S.ans=d.ans; } }catch(e){}
  return S;
}
function wvKeep(){ try{ if(!_wv||_wv.saved) return; HA_LS.setItem("ha_wv_draft",JSON.stringify({v:1,ts:Date.now(),kids:_wv.kids,fam:_wv.fam,days:_wv.days,start:_wv.start,s:_wv.s,e:_wv.e,famAt:_wv.famAt,famTime:_wv.famTime,n:_wv.n,ans:_wv.ans})); }catch(e){} }
function wvForget(){ try{ HA_LS.removeItem("ha_wv_draft"); }catch(e){} }
// ── the sheet ──
function wvShow(part){
  if(!momHere()||typeof document==="undefined") return false;
  if(!_wv||_wv.saved) _wv=wvNew();
  let el=document.getElementById("wv-sheet");
  if(!el){ el=document.createElement("div"); el.id="wv-sheet"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","Set up");
    el.style.cssText="position:fixed;inset:0;z-index:8990;background:rgba(23,37,42,.55);display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box";
    if(typeof homeSiteOn==="function"&&homeSiteOn()){ el.className="ha-eve"; el.style.background="#111827"; el.style.padding="0"; }
    document.body.appendChild(el); }
  if(part&&WV_PARTS[part]){ wvPart(part); return true; }
  wvGo(_wv.scr||(wvPlan().at||WV_ORDER.some(wvHas)?"plan":"hello")); return true;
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
  const s=_wv.scr, C={cls:1,fam:2,week:3}, n=C[s], tot=wvAskWeek()?3:2, V=WV_VIEW[s]||WV_VIEW.plan, v=V();
  const step=n?Math.min(n,tot)+" of "+tot:(v.step||"");
  return '<div style="background:#fff;width:100%;max-width:560px;max-height:100%;border-radius:16px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.25)">'+
    '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #e5e7eb"><div style="font-size:13px;font-weight:800;color:#2B7A78">\u{1F9ED} '+esc(v.top||"Set up")+'</div><span style="font-size:11px;color:#6b7280">'+step+'</span>'+
      '<button onclick="wvClose()" aria-label="Close" style="min-width:44px;min-height:44px;border:none;background:none;font-size:20px;color:#6b7280;cursor:pointer">\u2715</button></div>'+
    '<div id="wv-body" style="flex:1 1 auto;overflow-y:auto;padding:16px 14px;-webkit-overflow-scrolling:touch">'+v.body+'</div>'+
    (_wv.msg?'<div role="alert" style="padding:8px 14px 0;font-size:12.5px;font-weight:700;color:#b45309;line-height:1.4">'+esc(_wv.msg)+'</div>':'')+
    ((v.back||v.go)?'<div style="display:flex;justify-content:space-between;gap:8px;padding:12px 14px;border-top:1px solid #e5e7eb">'+(v.back||'<span></span>')+(v.go||'<span></span>')+'</div>':'')+'</div>';
}
const WV_VIEW={
  // ── what the parts are for ──
  hello:function(){
    return {body:svyH("Three parts. Use what fits.",WV_SAY.any)+["curriculum","drills","notebooks"].map(function(p){ const x=WV_PARTS[p];
        return wvBox('<div style="display:flex;gap:12px;align-items:center">'+wvIcon(x.ic)+'<div style="flex:1 1 auto;min-width:0">'+wvT(x.does)+wvP(x.say)+'<div style="font-size:12px;font-weight:700;color:#2B7A78;margin-top:3px">'+x.how+'</div></div></div>'); }).join("")+
      wvBox(wvT("Better together")+wvP(WV_SAY.together))+wvNote("Chores and meals are here too. You can start with those instead."),go:wvBtn("wvGo('ask')","Make my plan",true)};
  },
  // ── the three questions ──
  ask:function(){ const a=_wv.ans;
    return {body:svyH("What would help most right now?","Pick any. This only sets what comes first.")+'<div style="display:grid;gap:8px;margin-top:12px">'+WV_WANTS.map(function(w){ const on=!!a.want[w[0]];
        return svyPill(on,"wvWant('"+w[0]+"')",'<div style="display:flex;gap:10px;align-items:center;text-align:left"><span style="font-size:20px">'+w[1]+'</span><span style="flex:1 1 auto">'+esc(w[2])+'</span>'+(on?'<span>\u2713</span>':'')+'</div>',';padding:10px 12px'); }).join("")+'</div>'+
      svyLabel("What do you have for school now?")+wvChips(WV_HAVE.map(function(h){ return wvChip(a.have===h[0],"wvHave('"+h[0]+"')",esc(h[1])); }))+
      svyLabel("How much feels good to start?")+svyRow3(WV_PACE.map(function(p){ return svyChoice(+a.pace===p[0],"wvPace("+p[0]+")",p[1],p[2]); })),
      back:wvBtn("wvGo('hello')","Back"),go:wvBtn("wvPlanGo()","See my plan",true)};
  },
  // ── the plan: the hub every part comes back to ──
  plan:function(){
    const g=wvGroups(), a=wvAnswers(), left=g.now.concat(g.next,g.later), first=left[0]||"";
    const row=function(p,st,why){ const x=WV_PARTS[p];
      return '<div class="wv-part" style="margin-top:8px;border:1.5px solid '+(st==="now"?'#2B7A78':'#e5e7eb')+';border-radius:12px;padding:10px 12px;background:'+(st==="now"?'#DEF2F1':'#fff')+'"><div style="display:flex;gap:12px;align-items:center">'+wvIcon(x.ic)+'<div style="flex:1 1 auto;min-width:0">'+wvT(x.name)+wvP(why||x.sub)+'</div>'+
        (st==="on"?wvLink("wvPart('"+p+"')","Change"):st==="skip"?wvLink("wvSkip('"+p+"',false)","Bring back"):wvLink("wvPart('"+p+"')","Start"))+'</div>'+((st==="now"||st==="next"||st==="later")?wvLink("wvSkip('"+p+"',true)","We don\u2019t need this",'#6b7280'):'')+'</div>'; };
    let h=svyH("Your plan",g.on.length?"Tap any part to change it or start it.":"This is the order we suggest. Start with any part you like.");
    if(a.have==="none"&&!wvHas("curriculum")) h+='<div id="wv-add">'+wvNote("<b>What to add beside the app:</b> drills and notebooks practice what a child has already met. New things still need teaching, so plan on a reading or phonics program, a math program, and good books to read together. When you pick one, tap Curriculum to put it on the schedule.")+'</div>';
    if(g.on.length) h+=svyLabel("Going")+g.on.map(function(p){ return row(p,"on",wvOnWords(p)); }).join("");
    if(g.now.length) h+=svyLabel("Now")+g.now.map(function(p){ return row(p,"now"); }).join("");
    if(g.next.length) h+=svyLabel("Next")+g.next.map(function(p){ return row(p,"next",wvNextWords(p)); }).join("");
    if(g.later.length) h+=svyLabel("Later")+g.later.map(function(p){ return row(p,"later"); }).join("");
    if(g.skip.length) h+=svyLabel("Not for us")+g.skip.map(function(p){ return row(p,"skip"); }).join("");
    if(left.length) h+=wvNote("The order is yours. Chores or meals can come first, and you can leave any part out.");
    h+=wvLink("wvGo('ask')","Answer the questions again");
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
    h+=wvChips(WV_SUBJ.map(function(s){ const n=d.rows.filter(function(r){ return r.s===s[0]; }).length; return wvChip(n>0&&s[0]!=="other","wvTap('"+s[0]+"')",s[1]+" "+s[2]); }));
    h+=d.rows.map(function(r,x){ return wvRowHtml(k,r,x); }).join("");
    const from=ks.filter(function(c){ return c!==k&&_wv.kids[c].rows.length; })[0];
    if(from&&!d.rows.length) h+=wvLink("wvCopy('"+from+"')","Copy "+esc(cap(from))+"\u2019s list to "+nm);
    const nx=ks[i+1];
    return {top:"Curriculum",body:h,back:i>0?wvBtn("wvKid("+(i-1)+")","Back"):wvBtn("wvGo('plan')","Back"),go:nx?wvBtn("wvKid("+(i+1)+")","Next: "+esc(cap(nx)),true):wvBtn("wvGo('fam')","Next",true)};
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
      if(open) c+=(ks.length>2?svyLabel("Who")+wvChips(ks.map(function(k,y){ return wvChip(f.kids.indexOf(k)>=0,"wvFamKid("+x+","+y+")",esc(cap(k))); })):'')+wvDaysHtml(f.days||_wv.days,"wvFamDay("+x+",")+wvMinsHtml(f.min,"wvFamSet("+x+",'min',")+wvLessonsHtml(f,"wvFamSet("+x+",","We are on lesson","wv-f"+x)+wvLink("wvFamOff("+x+")","Take it off",'#b45309');
      return wvBox(c,open); }).join("");
    if(_wv.fam.length&&!blocks.length) h+=svyLabel("When?")+svyRow3([svyChoice(_wv.famAt==="auto","wvFamAt('auto')","In the morning",""),svyChoice(_wv.famAt==="lunch","wvFamAt('lunch')","After lunch",""),svyChoice(_wv.famAt==="time","wvFamAt('time')","A set time","")])+
      (_wv.famAt==="time"?'<input type="time" aria-label="Family time starts" value="'+esc(ampmTo24(_wv.famTime))+'" onchange="wvTime(\'famTime\',this.value)" style="margin-top:8px;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px">':'');
    return {top:"Curriculum",body:h,back:wvBtn("wvKid("+(ks.length-1)+")","Back"),go:wvAskWeek()?wvBtn("wvGo('week')","Next",true):wvBtn("wvSave()","Save",true,_wv.busy)};
  },
  // ── curriculum 3: the week ──
  week:function(){
    const a=wvFirstMonday(), b=pwAddDays(a,7), st=_wv.start||a, f=function(iso){ const d=pwDate(iso); return d.toLocaleDateString("en-US",{month:"short",day:"numeric"}); };
    const t=function(k,l){ return '<label style="flex:1 1 0;min-width:0;font-size:12px;font-weight:700;color:#374151">'+l+'<input type="time" value="'+esc(ampmTo24(_wv[k]))+'" onchange="wvTime(\''+k+'\',this.value)" style="display:block;margin-top:4px;width:100%;box-sizing:border-box;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px"></label>'; };
    let h=svyH("Your school week","Then we lay it all out for you.")+svyLabel("First school week")+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+svyPill(st===a,"wvStart('"+a+"')","Mon, "+f(a))+svyPill(st===b,"wvStart('"+b+"')","Mon, "+f(b))+'</div>'+
      '<label style="display:flex;align-items:center;gap:10px;font-size:12.5px;color:#374151;margin-top:8px">Another week <input type="date" aria-label="Another first week" value="'+esc(st)+'" onchange="wvStart(this.value)" style="min-height:44px;flex:1;min-width:0;padding:6px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px"></label>'+
      svyLabel("School days")+wvChips(WV_DAYS.map(function(d){ return wvChip(_wv.days.indexOf(d)>=0,"wvSchoolDay('"+d+"')",d); }))+
      '<div style="display:flex;gap:10px;margin-top:16px">'+t("s","School starts")+t("e","School ends")+'</div>'+wvDayLook();
    return {top:"Curriculum",body:h,back:wvBtn("wvGo('fam')","Back"),go:wvBtn("wvSave()",_wv.busy?"Laying it out\u2026":"Save and start",true,_wv.busy)};
  },
  // ── curriculum is set ──
  done:function(){
    const S=_wv.saved||{}, g=wvGroups(), nx=(g.now.concat(g.next))[0];
    let h=svyH(S.dry?"Practice run":"Curriculum is set.",S.dry?"Nothing was saved.":S.start?"Your first week starts "+esc(pwNice(S.start))+".":"It is on your schedule now.");
    h+=wvBox((S.lines||[]).map(function(t){ return '<div style="font-size:13px;color:#1f2937;line-height:1.7">\u2713 '+t+'</div>'; }).join("")+(S.bad||[]).map(function(t){ return '<div style="font-size:12.5px;color:#b45309;line-height:1.5">'+t+'</div>'; }).join(""));
    if(nx){ const x=WV_PARTS[nx]; h+=svyLabel("That is enough to start.")+wvP("Live with it for a bit. After "+wvWeeksN()+" good weeks we\u2019ll offer "+x.name.toLowerCase()+".")+
      wvBox('<div style="display:flex;gap:12px;align-items:center">'+wvIcon(x.ic)+'<div style="flex:1 1 auto;min-width:0">'+wvT("Ready for more? Add "+x.name.toLowerCase()+" now")+wvP(x.sub)+'</div>'+wvLink("wvPart('"+nx+"')","Start")+'</div>'); }
    if(typeof homeSiteOn==="function"&&homeSiteOn()&&typeof hrAddress==="function") h+=wvBox(wvT("\u{1F4F1} The kids\u2019 devices")+wvP("On each one, open this address and sign in the way you did:")+'<div style="font-size:14px;font-weight:700;color:#17252A;margin-top:6px;overflow-wrap:anywhere">'+esc(hrAddress())+'</div>');
    return {top:"Curriculum",body:h,back:wvBtn("wvGo('plan')","My plan"),go:wvBtn("wvClose()","Done for now",true)};
  }
};
function wvOnWords(p){
  try{
    if(p==="curriculum"){ let n=0, fam={}; wvKids().forEach(function(k){ wvBooks(k).forEach(function(b){ if(b.fam) fam[b.sk]=1; else n++; }); }); const f=Object.keys(fam).length; return n+" class"+(n===1?"":"es")+(f?" and "+f+" family class"+(f===1?"":"es"):"")+" on the schedule."; }
    if(p==="notebooks") return wvList(wvKids().filter(nbowHas).map(function(k){ return esc(cap(k)); }))+", on the schedule.";
    if(p==="drills") return wvList(wvKids().filter(function(k){ return svyOnNow(k).length; }).map(function(k){ return esc(cap(k)); }))+", with cards to practice.";
    if(p==="chores") return "Your lists are going.";
    if(p==="meals") return "Your kitchen is going.";
  }catch(e){} return "";
}
function wvWeeksN(){ return (typeof wvGoodNeed==="function")?wvGoodNeed():3; }
function wvNextWords(p){ const w=WV_WANTS.filter(function(x){ return x[3]===p&&(wvAnswers().want||{})[x[0]]; })[0]; return (w?"You asked for this. ":"")+"We\u2019ll offer it after "+wvWeeksN()+" good weeks."; }
// ── taps on the questions and the plan ──
function wvWant(k){ const w=_wv.ans.want; if(w[k]) delete w[k]; else w[k]=true; wvDraw(); }
function wvHave(v){ _wv.ans.have=(_wv.ans.have===v)?"":v; wvDraw(); }
function wvPace(n){ _wv.ans.pace=n; wvDraw(); }
function wvSet(p){ svyApplyLocal(p); try{ if(typeof db!=="undefined"&&db&&!_dryRun()) db.ref().update(p); }catch(e){} }   // leaves under settings/setup/plan and the children's set-up answers only
function wvPlanPaths(){ const a=_wv.ans, p={}, R="settings/setup/plan/"; p[R+"v"]=1; p[R+"at"]=Date.now(); p[R+"pace"]=+a.pace||1; p[R+"have"]=a.have||null; p[R+"order"]=wvRank(a); WV_WANTS.forEach(function(w){ p[R+"want/"+w[0]]=a.want[w[0]]?true:null; }); return p; }
function wvPlanGo(){ if(!momHere()) return; const p=wvPlanPaths(); _wv.ans={want:Object.assign({},_wv.ans.want),have:_wv.ans.have,pace:_wv.ans.pace}; wvSet(p); wvGo("plan"); }
function wvSkip(part,on){ if(!momHere()||!WV_PARTS[part]) return; const p={}; p["settings/setup/plan/part/"+part]=on?{st:"skip",at:Date.now()}:null; wvSet(p); wvDraw(); }
function wvMark(part){ const p={}; p["settings/setup/plan/part/"+part]={st:"on",at:Date.now()}; p["settings/setup/plan/not"]=null; return p; }
function wvPart(part){
  if(!momHere()||!WV_PARTS[part]) return;
  if(!_wv||_wv.saved){ const a=_wv&&_wv.ans; _wv=wvNew(); if(a) _wv.ans=a; }
  if(part==="curriculum"){ _wv.kid=wvKids()[0]||""; wvGo("cls"); return; }
  if(typeof WV_OPEN!=="undefined"&&WV_OPEN[part]){ WV_OPEN[part](); return; }
}
// ── curriculum: one child's rows ──
// a row: {i, s:<subject key>, name, tot, at, days:null = the school days, min, mom, kind:"" | "class", time}
function wvSub(s){ return WV_SUBJ.filter(function(x){ return x[0]===s; })[0]||WV_SUBJ[WV_SUBJ.length-1]; }
function wvMin(k,s){ const m=wvSub(s)[4]; return wvYoung(k)?Math.min(m,s==="math"||s==="reading"?20:15):m; }
function wvKid(i){ const k=wvKids()[i]; if(!_wv||!k) return; _wv.kid=k; _wv.open=""; wvGo("cls"); }
function wvGrade(v){ if(!_wv||(v&&NB_LEVEL_CHOICES.indexOf(v)<0)) return; const d=_wv.kids[_wv.kid]; d.grade=v; d.rows.forEach(function(r){ if(!r.minSet) r.min=wvMin(_wv.kid,r.s); if(!r.momSet) r.mom=wvMom(_wv.kid,r.s); }); wvDraw(); }
function wvMom(k,s){ return (wvYoung(k)&&["reading","spelling","writing","math"].indexOf(s)>=0)?"required":"maybe"; }
function wvTap(s){
  const d=_wv&&_wv.kids[_wv.kid]; if(!d) return; const on=d.rows.map(function(r){ return r.s; }).lastIndexOf(s);
  if(s!=="other"&&on>=0){ const r=d.rows[on]; if(r.name||r.tot||r.at){ _wv.msg="Tap Change, then Take it off, to remove "+(r.name||wvSub(s)[2])+"."; wvDraw(); return; } d.rows.splice(on,1); _wv.open=""; wvDraw(); return; }   // a second tap takes back an empty one, never one she typed in
  _wv.msg=""; d.rows.push({i:_wv.n++,s:s,name:"",tot:"",at:"",days:null,min:wvMin(_wv.kid,s),mom:wvMom(_wv.kid,s),kind:"",time:""}); if(s==="other") _wv.open="r"+(_wv.n-1); wvDraw();
}
function wvRow(i){ const d=_wv&&_wv.kids[_wv.kid]; return d?d.rows.filter(function(r){ return r.i===i; })[0]:null; }
function wvRowName(r){ return String(r.name||"").trim()||(r.s==="other"?"":wvSub(r.s)[2]); }
function wvNum(v){ const n=parseInt(String(v||"").replace(/\D/g,""),10); return n>0?Math.min(500,n):0; }
function wvKeyOf(n){ return String(n||"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,""); }
function wvRowBad(k,r){   // what stops this row from being saved, in plain words, or ""
  const n=wvRowName(r), key=wvKeyOf(n), d=_wv.kids[k]; if(!n||!key) return "Give it a name.";
  if((((currData||{}).subjects||{})[k]||{})[key]) return "\u201C"+n+"\u201D is already in the app for "+cap(k)+". Use another name, or take this one off.";
  if(d.rows.some(function(x){ return x!==r&&x.i<r.i&&wvKeyOf(wvRowName(x))===key; })) return "Two on this list are called \u201C"+n+"\u201D. Give one its book\u2019s name.";
  if(wvNum(r.at)&&!wvNum(r.tot)) return "How many lessons does it have in all?";
  if(wvNum(r.at)>wvNum(r.tot)) return "It has "+wvNum(r.tot)+" lessons, so "+cap(k)+" can\u2019t be on "+wvNum(r.at)+".";
  if(!(r.days||_wv.days).length) return "Pick at least one day.";
  if(r.kind==="class"&&!r.time) return "What time does it start?";
  return "";
}
function wvRowDays(r){ return r.days||_wv.days; }
function wvRowWords(k,r){
  const tot=wvNum(r.tot), at=wvNum(r.at)||1, ds=wvRowDays(r), out=[];
  if(r.kind==="class") out.push("Class at "+r.time);
  if(tot) out.push("on lesson "+at+" of "+tot);
  out.push(wvDayWords(ds)); out.push(r.min+" min"); out.push(r.mom==="required"?"with you":r.mom==="none"?"on their own":"some with you");
  const t=out.join(" \u00B7 "); return esc(t.charAt(0).toUpperCase()+t.slice(1));
}
function wvSaySync(id,bad,words){ try{ const e=document.getElementById(id); if(e){ e.textContent=bad||words.replace(/&amp;/g,"&"); e.style.color=bad?"#b45309":""; } }catch(x){} }
function wvType(i,f,v){ const r=wvRow(i); if(!r) return; r[f]=(f==="name")?String(v).slice(0,60):String(v).replace(/\D/g,"").slice(0,3); const k=_wv.kid; wvSaySync("wv-s"+i,wvRowBad(k,r),wvRowWords(k,r)); if(_wv.msg){ _wv.msg=""; } wvKeep(); }   // no redraw: the cursor stays where she is typing
function wvField(i,f,v){ const r=wvRow(i); if(!r) return; if(f==="min"){ r.min=Math.max(5,Math.min(240,parseInt(v,10)||r.min)); r.minSet=true; } else if(f==="mom"){ r.mom=v; r.momSet=true; } else if(f==="kind"){ r.kind=v; if(v==="class"&&!r.time) r.time="10:00 AM"; } else if(f==="time"){ r.time=to12h(v)||r.time; } wvDraw(); }
function wvRowDay(i,x){ const r=wvRow(i), d=WV_DAYS[x]; if(!r||!d) return; const a=wvRowDays(r).slice(), n=a.indexOf(d); if(n>=0){ if(a.length<2) return; a.splice(n,1); } else a.push(d); r.days=WV_DAYS.filter(function(y){ return a.indexOf(y)>=0; }); wvDraw(); }
function wvRowOff(i){ const d=_wv.kids[_wv.kid]; d.rows=d.rows.filter(function(r){ return r.i!==i; }); _wv.open=""; wvDraw(); }
function wvOpenRow(id){ _wv.open=_wv.open===id?"":id; wvDraw(); }
function wvCopy(from){ const a=_wv.kids[from], b=_wv.kids[_wv.kid]; if(!a||!b) return; a.rows.forEach(function(r){ b.rows.push({i:_wv.n++,s:r.s,name:r.s==="other"?r.name:"",tot:"",at:"",days:r.days?r.days.slice():null,min:wvMin(_wv.kid,r.s),mom:wvMom(_wv.kid,r.s),kind:r.kind,time:r.time}); }); wvDraw(); }   // the subjects and days, never her sister's book
function wvDaysHtml(ds,fn){ return svyLabel("Days")+wvChips(WV_DAYS.map(function(d,x){ return wvChip(ds.indexOf(d)>=0,fn+x+")",d); })); }
function wvMinsHtml(m,fn){ const L=WV_MINS.indexOf(m)<0?WV_MINS.concat([m]).sort(function(a,b){ return a-b; }):WV_MINS; return svyLabel("How long?")+wvChips(L.map(function(x){ return wvChip(m===x,fn+x+")",x+" min"); })); }
function wvLessonsHtml(r,fn,on,id){ return '<div style="display:flex;gap:10px;margin-top:8px"><div style="flex:1 1 0;min-width:0">'+wvP("How many lessons?")+wvIn(id+"t",r.tot,fn+"'tot',this.value)","Lessons",true)+'</div><div style="flex:1 1 0;min-width:0">'+wvP(on)+wvIn(id+"a",r.at,fn+"'at',this.value)","On lesson",true)+'</div></div>'; }
function wvRowHtml(k,r,x){
  const s=wvSub(r.s), id="r"+r.i, open=_wv.open===id, bad=wvRowBad(k,r);
  let h='<div style="display:flex;gap:8px;align-items:center"><span aria-hidden="true" style="font-size:18px">'+(r.s==="other"?"\u{1F4CC}":s[1])+'</span><div style="flex:1 1 auto;min-width:0">'+wvIn("wv-n"+r.i,r.name,"wvType("+r.i+",'name',this.value)",r.s==="other"?"What is it called?":s[2]+": book name, if any")+'</div>'+wvLink("wvOpenRow('"+id+"')",open?"Done":"Change")+'</div>';
  if(r.kind!=="class"||open) h+=wvLessonsHtml(r,"wvType("+r.i+",",esc(cap(k))+" is on lesson","wv-r"+r.i);
  h+='<div id="wv-s'+r.i+'" style="font-size:12.5px;color:'+(bad?'#b45309':'#6b7280')+';line-height:1.45;margin-top:6px">'+(bad?esc(bad):wvRowWords(k,r))+'</div>';
  if(open) h+=wvP("No lessons typed? It shows on those days with no lesson count.")+wvDaysHtml(wvRowDays(r),"wvRowDay("+r.i+",")+wvMinsHtml(r.min,"wvField("+r.i+",'min',")+
    svyLabel("Who does it?")+svyRow3([["required","With me"],["none","On their own"],["maybe","Some of both"]].map(function(m){ return svyChoice(r.mom===m[0],"wvField("+r.i+",'mom','"+m[0]+"')",m[1],""); }))+
    svyLabel("When?")+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+svyPill(r.kind!=="class","wvField("+r.i+",'kind','')","Fit it in the day")+svyPill(r.kind==="class","wvField("+r.i+",'kind','class')","A set time")+'</div>'+
    (r.kind==="class"?'<input type="time" aria-label="Starts at" value="'+esc(ampmTo24(r.time))+'" onchange="wvField('+r.i+",'time',this.value)"+'" style="margin-top:8px;min-height:44px;padding:8px 10px;border-radius:10px;border:1.5px solid #d1d5db;background:#fff;color:#1f2937;'+WV_F+'font-size:16px">':'')+
    wvP("Finish dates, page counts, lesson names and class links are on the Curriculum page, once it is saved.")+wvLink("wvRowOff("+r.i+")","Take it off",'#b45309');
  return wvBox(h,open);
}
// ── curriculum: family classes ──
// the same class typed for two children: offered once as one family class. Reading and math with no book named are two separate lessons, so never those.
function wvSame(){ const by={}, out=[]; wvKids().forEach(function(k){ _wv.kids[k].rows.forEach(function(r){ const n=wvRowName(r), key=wvKeyOf(n); if(!key||r.kind==="class") return; if(!String(r.name||"").trim()&&["science","history","art","music","bible","pe"].indexOf(r.s)<0) return; const o=by[key]||(by[key]={key:key,name:n,kids:[],rows:[]}); if(o.kids.indexOf(k)<0){ o.kids.push(k); o.rows.push(r); } }); });
  Object.keys(by).forEach(function(x){ const o=by[x]; if(o.kids.length>1&&!((_wv.apart||{})[x])) out.push(o); }); return out; }
function wvJoin(x){ const o=wvSame()[x]; if(!o) return; const a=o.rows[0], same=_wv.fam.filter(function(f){ return wvKeyOf(f.name)===o.key; })[0];
  if(!same) _wv.fam.push({base:WV_FAM.indexOf(o.name)>=0?o.name:"Other",name:o.name,kids:o.kids.slice(),days:a.days?a.days.slice():null,min:Math.max.apply(null,o.rows.map(function(r){ return r.min; })),tot:a.tot,at:a.at});
  o.kids.forEach(function(k){ _wv.kids[k].rows=_wv.kids[k].rows.filter(function(r){ return o.rows.indexOf(r)<0; }); }); _wv.open=""; wvDraw(); }
function wvApart(x){ const o=wvSame()[x]; if(!o) return; if(!_wv.apart) _wv.apart={}; _wv.apart[o.key]=1; wvDraw(); }
function wvFamTap(n){ if(n!=="Other"){ const x=_wv.fam.map(function(f){ return f.base; }).indexOf(n); if(x>=0){ if(_wv.fam[x].tot||_wv.fam[x].name!==n){ _wv.open="f"+x; wvDraw(); return; } _wv.fam.splice(x,1); _wv.open=""; wvDraw(); return; } }
  _wv.fam.push({base:n,name:n==="Other"?"":n,kids:wvKids(),days:null,min:30,tot:"",at:""}); if(n==="Other") _wv.open="f"+(_wv.fam.length-1); wvDraw(); }
function wvFamSet(x,f,v){ const r=_wv.fam[x]; if(!r) return; if(f==="min"){ r.min=Math.max(5,Math.min(240,parseInt(v,10)||r.min)); wvDraw(); return; } r[f]=(f==="name")?String(v).slice(0,60):String(v).replace(/\D/g,"").slice(0,3); wvSaySync("wv-fs"+x,wvFamBad(r),wvFamWords(r)); wvKeep(); }
function wvFamKid(x,y){ const r=_wv.fam[x], k=wvKids()[y]; if(!r||!k) return; const n=r.kids.indexOf(k); if(n>=0){ if(r.kids.length<3) return; r.kids.splice(n,1); } else r.kids=wvKids().filter(function(c){ return c===k||r.kids.indexOf(c)>=0; }); wvDraw(); }   // together = two or more
function wvFamDay(x,i){ const r=_wv.fam[x], d=WV_DAYS[i]; if(!r||!d) return; const a=(r.days||_wv.days).slice(), n=a.indexOf(d); if(n>=0){ if(a.length<2) return; a.splice(n,1); } else a.push(d); r.days=WV_DAYS.filter(function(y){ return a.indexOf(y)>=0; }); wvDraw(); }
function wvFamOff(x){ _wv.fam.splice(x,1); _wv.open=""; wvDraw(); }
function wvFamAt(v){ _wv.famAt=v; wvDraw(); }
function wvFamBad(f){ if(!String(f.name||"").trim()) return "Give it a name."; if(wvNum(f.at)&&!wvNum(f.tot)) return "How many lessons does it have in all?"; if(wvNum(f.at)>wvNum(f.tot)) return "It has "+wvNum(f.tot)+" lessons, so you can\u2019t be on "+wvNum(f.at)+"."; return ""; }
function wvFamWords(f){ const all=f.kids.length===wvKids().length; return (all?"Everyone":esc(wvList(f.kids.map(cap))))+" \u00B7 "+wvDayWords(f.days||_wv.days)+" \u00B7 "+f.min+" min"+(wvNum(f.tot)?" \u00B7 on lesson "+(wvNum(f.at)||1)+" of "+wvNum(f.tot):""); }
// ── curriculum: the week ──
function wvAskWeek(){ try{ return pwShow(); }catch(e){ return false; } }
function wvFirstMonday(){ const t=_todayStr(), g=pwDate(t).getDay(), m=pwMonday(t); return (g===0||g===1)?m:pwAddDays(m,7); }
function wvStart(v){ const m=pwMonday(v); if(m){ _wv.start=m; wvDraw(); } }
function wvSchoolDay(d){ const a=_wv.days, i=a.indexOf(d); if(i>=0){ if(a.length<2) return; a.splice(i,1); } else a.push(d); _wv.days=WV_DAYS.filter(function(x){ return a.indexOf(x)>=0; }); wvDraw(); }
function wvTime(f,v){ const t=to12h(v); if(t){ _wv[f]=t; wvDraw(); } }
function wvHm(m){ const h=Math.floor(m/60), r=m%60; return (h?h+" hr"+(r?" ":""):"")+(r||!h?r+" min":""); }
function wvDayLook(){   // the fullest day, in words: what each child has and how long it takes
  let best=_wv.days[0], top=-1; const sum=function(k,d){ return _wv.kids[k].rows.filter(function(r){ return wvRowDays(r).indexOf(d)>=0; }).reduce(function(a,r){ return a+r.min; },0)+_wv.fam.filter(function(f){ return f.kids.indexOf(k)>=0&&(f.days||_wv.days).indexOf(d)>=0; }).reduce(function(a,f){ return a+f.min; },0); };
  _wv.days.forEach(function(d){ const t=wvKids().reduce(function(a,k){ return a+sum(k,d); },0); if(t>top){ top=t; best=d; } }); if(top<=0) return "";
  const full={Mon:"Monday",Tue:"Tuesday",Wed:"Wednesday",Thu:"Thursday",Fri:"Friday",Sat:"Saturday"}, room=toMin(_wv.e)-toMin(_wv.s)-60; let tight=false;
  const h=svyLabel("Your fullest day, "+full[best])+wvKids().map(function(k){ const m=sum(k,best); if(!m) return ""; if(m>room) tight=true;
    return wvBox(wvT(esc(cap(k))+" \u00B7 "+wvHm(m))+wvP(_wv.kids[k].rows.filter(function(r){ return wvRowDays(r).indexOf(best)>=0; }).map(function(r){ return esc(wvRowName(r)); }).concat(_wv.fam.filter(function(f){ return f.kids.indexOf(k)>=0&&(f.days||_wv.days).indexOf(best)>=0; }).map(function(f){ return esc(f.name)+" together"; })).join(" \u00B7 "))); }).join("");
  return h+(tight?'<div style="font-size:12.5px;color:#b45309;line-height:1.45;margin-top:8px">That is more than your school day holds with an hour for lunch. What doesn\u2019t fit moves to another day. You can shorten a class or start earlier.</div>':'');
}
// ── Save ──
function wvFirstBad(){ let out=null; wvKids().some(function(k){ return _wv.kids[k].rows.some(function(r){ const b=wvRowBad(k,r); if(b){ out={kid:k,id:"r"+r.i,msg:b}; return true; } return false; }); }); if(out) return out; _wv.fam.some(function(f,x){ const b=wvFamBad(f); if(b){ out={fam:true,id:"f"+x,msg:b}; return true; } return false; }); return out; }
function wvSave(){
  if(!_wv||_wv.busy||_wv.saved||!momHere()) return false;
  const bad=wvFirstBad(); if(bad){ if(bad.kid) _wv.kid=bad.kid; _wv.open=bad.id; _wv.scr=bad.kid?"cls":"fam"; _wv.msg=bad.msg; wvDraw(); return false; }
  if(!wvKids().some(function(k){ return _wv.kids[k].rows.length; })&&!_wv.fam.length){ _wv.msg="Nothing to save yet. Tap a subject first."; _wv.scr="cls"; wvDraw(); return false; }
  if(typeof fbCurrLoaded==="undefined"||!fbCurrLoaded||!currData){ _wv.msg="Still loading your school. Try again in a moment."; wvDraw(); return false; }
  if(!db||_dryRun()){ _wv.saved={dry:true,lines:[]}; wvGo("done"); return true; }
  _wv.busy=true; wvDraw(); setTimeout(wvSaveNow,30); return true;
}
function wvForm(k,r){ const ds=wvRowDays(r), tot=wvNum(r.tot), s=wvSub(r.s);
  return {who:[k],name:wvRowName(r),device:s[5],mom:r.mom,minutes:r.min,days:ds.join(" "),rules:tot?"sequential":"",total:tot||1,startAt:Math.max(1,wvNum(r.at)||1),lessonSource:"auto",prefix:"Lesson",manualLessons:"",daysPerLesson:1,allowedDays:[],priority:"normal",carryoverCap:2,stickyWith:"",stickyOrder:"after",
    tracking:tot?"sequenced":"daily",timesPerWeek:ds.length,fixedTime:r.kind==="class"?r.time:"",fixedDates:[],joinUrl:""}; }
function wvSaveNow(){
  const S={lines:[],bad:[],start:""}, start=_wv.start||wvFirstMonday(), ask=wvAskWeek(), later=ask&&start>_todayStr();
  const keep={kid:ceAddKid,form:ceAddForm,step:afStep,saved:afSaved,draw:renderAll,daily:pwHasDaily}, books=[]; let n=0, nf=0;
  try{
    renderAll=function(){}; afSaved=function(){ return true; }; afStep=0;   // ceAddSave's own writes, without its sheet; one redraw at the end
    wvKids().forEach(function(k){ const g=_wv.kids[k].grade; if(g) nbSetGradeOverride(k,g); });
    if(ask){ const sd=(rulesData||{}).schoolDay||{}, up={}; if(_wv.s!==(sd.defaultStart||"10:00 AM")) up.defaultStart=_wv.s; if(_wv.e!==(sd.defaultEnd||"4:15 PM")) up.defaultEnd=_wv.e;
      if(Object.keys(up).length&&toMin(_wv.e)>toMin(_wv.s)){ if(!rulesData) rulesData={}; if(!rulesData.schoolDay) rulesData.schoolDay={}; Object.assign(rulesData.schoolDay,up); db.ref("config/rules/schoolDay").update(up); } }
    nf=wvSaveFam();
    if(!currData.subjects) currData.subjects={};
    wvKids().forEach(function(k){ _wv.kids[k].rows.forEach(function(r){ const key=wvKeyOf(wvRowName(r));
      try{ ceAddKid=k; ceAddForm=wvForm(k,r); ceAddSave(); }catch(e){ try{ dbg("set-up: "+key+" "+e.message); }catch(x){} }
      if(((currData.subjects[k]||{})[key])){ n++; if(wvNum(r.tot)) books.push([k,key]); } else S.bad.push(esc(wvRowName(r))+" for "+esc(cap(k))+" did not save. Add it on the Curriculum page."); }); });
    if(ask){ pwStartPick=start; pwDaysPick=_wv.days.map(function(d){ return d.toLowerCase(); }); pwHasDaily=function(){ return true; }; if(pwGo()){ S.start=start; } else S.bad.push("The school weeks did not start. Tap Start our weeks on Mom\u2019s Day."); }
    books.forEach(function(b){ cbKid=b[0]; cbSubjKey=b[1]; cbForm=cbDefaultForm(b[0],b[1]); if(later) cbForm.startDate=start; let ok=false;
      try{ cbPreviewRes=_cbEngine(); if(cbPreviewRes&&!cbPreviewRes.error){ cbApply(); ok=true; } }catch(e){ try{ dbg("set-up lay: "+e.message); }catch(x){} }
      if(!ok) S.bad.push(esc((currData.subjects[b[0]][b[1]]||{}).display||b[1])+" for "+esc(cap(b[0]))+" is saved but not on the days yet. Open it on the Curriculum page and tap Put it on the schedule."); });
  } finally { renderAll=keep.draw; afSaved=keep.saved; pwHasDaily=keep.daily; ceAddKid=keep.kid; ceAddForm=keep.form; afStep=keep.step; cbKid=null; cbSubjKey=null; cbForm=null; cbPreviewRes=null; }
  const p=Object.assign({},(wvPlan().at?{}:wvPlanPaths()),wvMark("curriculum")); p["settings/setup/doneAt"]=Date.now();
  wvKids().forEach(function(k){ const sv=svyKidSaved(k).subjects||{}; _wv.kids[k].rows.forEach(function(r){ const row=wvSub(r.s)[3]; if(row&&!sv[row]&&!svyOnNow(k).some(function(u){ return u.row===row; })) p["notebookSettings/"+k+"/setup/subjects/"+row]="own"; }); });   // her own class answers that subject: nothing of ours starts there by itself
  wvSet(p);
  if(n) S.lines.push(n+" class"+(n===1?"":"es")+" on the schedule"); if(nf) S.lines.push(nf+" family class"+(nf===1?"":"es"));
  if(S.start){ const d=pwDate(pwAddDays(S.start,PW_WEEKS*7-3)); S.lines.push("School weeks through "+d.toLocaleDateString("en-US",{month:"long",day:"numeric"})+", and more add themselves"); }
  _wv.busy=false; _wv.saved=S; wvForget(); wvGo("done"); try{ renderAll(); }catch(e){} return true;
}
function wvSaveFam(){   // joins the family time those children already share, else one new family time for them all
  let n=0; const mk=function(f,x){ const it={key:"i"+(Date.now()+x).toString(36),name:String(f.name).trim(),minutes:f.min}, tot=wvNum(f.tot); if(tot) it.track=famBoTrackDefault({mode:"seq",list:famWhoLessons({tracking:"sequenced",lessonSource:"auto",prefix:"Lesson",startAt:wvNum(f.at)||1,total:tot})}); return it; }, left=[];
  _wv.fam.forEach(function(f,x){ const it=mk(f,x), ds=f.days||_wv.days, id=famWhoBlockFor(f.kids); if(id){ const b=famDefs()[id], its=famItems(id); if(famList(b.days).join()!==ds.join()) it.days=ds; its.push(it); if(famWrite(id+"/items",its)) n++; } else left.push([f,it,ds]); });
  if(left.length){ const kids=wvKids().filter(function(k){ return left.some(function(l){ return l[0].kids.indexOf(k)>=0; }); }), days=WV_DAYS.filter(function(d){ return left.some(function(l){ return l[2].indexOf(d)>=0; }); });
    left.forEach(function(l){ if(l[0].kids.length<kids.length) l[1].kids=l[0].kids; if(l[2].length<days.length) l[1].days=l[2]; });
    if(famWrite("fb"+Date.now().toString(36),{name:"Family time",kids:kids,days:days,at:_wv.famAt==="time"?_wv.famTime:_wv.famAt,items:left.map(function(l){ return l[1]; })})) n+=left.length; }
  return n;
}
try{ window._haLazy_setup=true; }catch(e){}

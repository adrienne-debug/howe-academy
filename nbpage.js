/* eslint-disable */
// nbpage.js — 📓 NBCALM: the Notebooks page in Mom's Day, made calm (lazy). index.html's NBCALM block opens it.
// Adrienne 2026-12-28: "there is still a very mass amount of information there. And it's really confusing for me, and I built it … Is
// there a way we could organize all that information in a way that it's not so overwhelming, and also almost like a setup thing just for the
// notebook … it could ask the questions and I could decide if I would like to add it or not add it".
//  • THE PAGE opens with this week only: print, the parent guide, a quick look, or Send for a tablet child, and a line for each thing that is
//    waiting this week. Then three doors: How it looks · What's in it · More settings.
//  • ONE THING AT A TIME: a door opens a short list, a row opens one card. Every card is the one that was on the long page, drawn by its own
//    function and saving through its own taps. Nothing was taken away. A card a later change hangs on one of those functions gets a row of
//    its own by itself (nbcPieces), so nothing can go missing.
//  • THE LIST OF PAGES (nbcItems) is one place: what each page is in plain words, whether it is in, and how it is switched. The questions
//    (setup.js WVASK) read the same list. The picture of a page is made by building the child's notebook with it and without it.
// WRITES: none of its own. Each switch calls the page's own writer (one small field, Mom only, never on a dry run). What is open is this
// screen's memory only.
// NBCALM_START
let nbcV={kid:"",v:"",s:""};   // "" | print | look | in | more, and the one row that is open
const NBC_F="font-family:'DM Sans',sans-serif;", NBC_INK="#1f2937", NBC_SUB="#5b6472", NBC_LINE="#e8e4de", NBC_IN="#f1ede6";
// each child's chip is in their own color, as on the Units page
function nbcColor(kid){ try{ return utsColor(kid)||"#64748b"; }catch(e){ return "#64748b"; } }
// On a phone the ⚙️ button would sit on a row's switch, so while this page shows it moves up beside "Mom's Day", as on the Units page.
const NBC_CSS='<style>.nbc-list{display:block}.nbc-list>div{break-inside:avoid;padding-top:.1px}@media(min-width:820px){.nbc-list{columns:2;column-gap:16px}}'+
  '@media(max-width:600px){body:has(.nbc) #admin-btn{position:absolute;top:calc(var(--hdr-h,64px) + var(--nav-h,36px) + 14px);bottom:auto;z-index:1}}</style>';
function nbcAt(kid){ if(nbcV.kid!==kid) nbcV={kid:kid,v:"",s:""}; return nbcV; }
function nbcGo(v,s){ if(!momHere()) return; nbcV.v=v||""; nbcV.s=s||""; const el=document.getElementById("content"); if(tab!=="notebook"||!el) return; renderNotebook(el); try{ const t=document.getElementById("nbc-top"); if(t) t.scrollIntoView({block:"start"}); }catch(e){} }
// ── small pieces ──
function nbcTxt(t){ return esc(String(t==null?"":t)); }
function nbcCard(inner,id){ return '<div'+(id?' id="'+id+'"':'')+' style="background:#fff;border:1px solid '+NBC_LINE+';border-radius:18px;overflow:hidden;margin-bottom:14px">'+inner+'</div>'; }
function nbcBtn(click,label,main,title){ return '<button onclick="'+click+'"'+(title?' title="'+title+'"':'')+' style="flex:1 1 0;min-width:0;min-height:'+(main?54:46)+'px;padding:10px 12px;border-radius:14px;border:'+(main?'none':'1.5px solid #e5dccf')+';background:'+(main?'#ea580c':'#fff')+';color:'+(main?'#fff':'#7c2d12')+';'+NBC_F+'font-size:'+(main?17:14)+'px;font-weight:800;cursor:pointer">'+label+'</button>'; }
function nbcRow(click,ic,name,say,right,first){ return '<div style="display:flex;align-items:center;border-top:'+(first?'none':'1px solid '+NBC_IN)+'"><button onclick="'+click+'" style="flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:10px;min-height:54px;padding:7px 4px 7px 14px;border:none;background:none;text-align:left;cursor:pointer;'+NBC_F+'">'+
  (ic?'<span aria-hidden="true" style="flex:0 0 26px;font-size:20px;text-align:center">'+ic+'</span>':'')+'<span style="flex:1 1 auto;min-width:0"><span style="display:block;font-size:14px;font-weight:700;color:'+NBC_INK+';line-height:1.3">'+name+'</span>'+(say?'<span style="display:block;font-size:12.5px;color:'+NBC_SUB+';line-height:1.4;margin-top:1px">'+say+'</span>':'')+'</span>'+
  (right===undefined?'<span aria-hidden="true" style="flex:0 0 auto;color:#b0a99e;font-size:20px;padding:0 14px 0 4px">›</span>':'')+'</button>'+(right||'')+'</div>'; }
function nbcSwitch(on,click,name){ return '<button role="switch" aria-checked="'+(on?'true':'false')+'" aria-label="'+name+'" onclick="'+click+'" style="flex:0 0 auto;min-width:72px;min-height:54px;border:none;background:none;cursor:pointer;padding:0 14px 0 8px"><span style="display:block;position:relative;width:50px;height:30px;border-radius:20px;background:'+(on?'#15803d':'#cfc9c0')+'"><span style="position:absolute;top:3px;'+(on?'right:3px':'left:3px')+';width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25)"></span></span></button>'; }
function nbcGroup(t,rows){ return rows?nbcCard('<div style="font-size:11.5px;font-weight:800;color:#6b6358;padding:9px 14px 3px;letter-spacing:.2px">'+t+'</div>'+rows):""; }
function nbcBackBar(click,where,title,say){ return '<button onclick="'+click+'" style="min-height:44px;border:none;background:none;padding:4px 8px 4px 0;color:#9a3412;'+NBC_F+'font-size:14px;font-weight:800;cursor:pointer">‹ '+where+'</button><div style="font-family:\'Fraunces\',serif;font-size:22px;font-weight:700;color:'+NBC_INK+';line-height:1.2;margin:2px 0 '+(say?4:12)+'px">'+title+'</div>'+(say?'<div style="font-size:13px;color:'+NBC_SUB+';line-height:1.45;margin-bottom:12px">'+say+'</div>':''); }
// One composed string → its separate cards: [{id, html, text}]. That is how a card another feature hung on still gets a row.
function nbcPieces(h){ if(!h) return []; try{ const t=document.createElement("template"); t.innerHTML=h; return Array.from(t.content.children).filter(function(x){ return x.tagName!=="STYLE"; }).map(function(x){ return {id:x.id||"",html:x.outerHTML,text:String(x.textContent||"").replace(/\s+/g," ").trim()}; }).filter(function(x){ return x.text; }); }catch(e){ return [{id:"",html:h,text:""}]; } }
function nbcSay(f){ try{ const h=f(); return typeof h==="string"?h:""; }catch(e){ return ""; } }
// ── WHAT CAN BE IN A NOTEBOOK: one list, in plain words ──
const NBC_XP={months:["Months of the year","Say, read and write the months in order.","Keep a months of the year page?"],thisMonth:["This month","A calendar of this month to fill in and read.","Keep a calendar page for this month?"],
  allAboutMe:["All about me","Full name, address and phone number, to learn by heart.","Practice name, address and phone number?"],myWords:["My words","A page to keep the words they are learning.","Keep a page for their own words?"],
  moneyLife:["Money and life skills","Counting money, chores and everyday know-how.","Practice money and life skills?"],memoryCivics:["Memory and civics","Facts about our country to learn by heart.","Learn facts about our country?"],
  wilderness:["Outdoor skills","Staying safe and finding the way outside.","Practice outdoor skills?"],notes:["Notes","An empty page with lines, for anything.","Add an empty page for notes?"],
  brainBreaks:["Brain breaks","A maze, a puzzle or a code between school pages.","Add a puzzle page between school pages?"],creative:["Creative page","A page to draw, color and make things up.","Add a page to draw and create?"],
  mathPlay:["Math play","Number games on paper, at their level.","Add number games on paper?"],abc:["ABC practice","The alphabet song page.","Keep the ABC page?"],daysSeasons:["Days and seasons","The days of the week and the four seasons.","Keep the days and seasons page?"]};
const NBC_LAD={reading:["📖","Read and answer","A short story with questions, a level at a time.","Add short stories with questions?"],number:["🔢","Number thinking","A few number questions to think about.","Add number questions to think about?"]};
function nbcNum(kid){ try{ const k=(nbLevelGrade(kid)||{}).key||(isPreK(kid)?"PreK":""); return k==="PreK"?-1:k==="K"?0:parseInt(k,10); }catch(e){ return NaN; } }
// {id, ic, name, say, ask, group, now(), put(ns,on), set(on), card() | days, usual} — put changes a COPY of the child's settings (for the
// picture), set is the page's own writer.
function nbcItems(kid){
  const out=[], g=nbcNum(kid), nm=cap(kid), lo=(function(){ try{ return nbLookOpts(kid); }catch(e){ return null; } })();
  const xps=(lo&&lo.extraPages)||(((window.HoweNotebooks||{}).extraPageCatalog||{})[kid])||[];
  xps.forEach(function(p){ const w=NBC_XP[p.key]||[p.label,"One more page in the week.","Add "+p.label+"?"]; out.push({id:"xp-"+p.key,ic:p.emoji,name:w[0],say:w[1],ask:w[2],group:"Pages each week",usual:true,xp:p.key,
    now:function(){ return nbXpCfg(kid,p.key).on; }, put:function(ns,on){ if(!ns.extraPages) ns.extraPages={}; ns.extraPages[p.key]={on:on,days:nbXpCfg(kid,p.key).days}; }, set:function(on){ if(nbXpCfg(kid,p.key).on!==on) nbXpToggle(kid,p.key); } }); });
  if(typeof nbPaperMode==="function"&&!(g<1)) out.push({id:"lookback",inside:true,none:"These start once "+nm+" has learned some cards. They sit in the daily pages, so no page is added.",ic:"🔁",name:"Look back questions",say:"A few quick ones a day from what "+nm+" already learned.",ask:"Add a few look back questions a day?",group:"A little each day",usual:true,
    now:function(){ return nbPaperMode(kid)!=="off"; }, put:function(ns,on){ if(on){ if(ns.lookBack==="off") delete ns.lookBack; } else ns.lookBack="off"; }, set:function(on){ nbSetLookBack(kid,on?"":"off"); }, card:function(){ return nbPaperRowHtml(kid); } });
  Object.keys(NBC_LAD).forEach(function(k){ let ok=false; try{ ok=!!nbLadderLevelOf(kid,k).lv||nbLadderSaved(kid,k).on===true; }catch(e){} if(!ok) return; const w=NBC_LAD[k]; out.push({id:"lad-"+k,none:"Nothing prints from this one in this notebook this week.",ic:w[0],name:w[1],say:w[2],ask:w[3],group:"A little each day",usual:true,want:k,
    now:function(){ return nbLadderSaved(kid,k).on===true; }, put:function(ns,on){ nbcLad(ns,k,on); }, set:function(on){ nbLadderSetOn(kid,k,on); }, card:function(){ return nbLadderRowHtml(kid,k); } }); });
  if(typeof tpState==="function"&&tpState(kid).kinds.length) out.push({id:"testprep",ic:"📝",name:"Test prep",say:"Practice in the style of the yearly tests.",ask:"Practice for the yearly tests?",group:"A little each day",usual:true,wants:tpState(kid).kinds,
    now:function(){ return tpState(kid).all; }, put:function(ns,on){ tpState(kid).kinds.forEach(function(k){ nbcLad(ns,k,on); }); }, set:function(on){ tpSet(kid,on); }, card:function(){ return tpRowHtml(kid); } });
  const path=function(id,ic,name,say,ask,key,isOn,setOn,card,usual){ if(typeof isOn!=="function"||typeof setOn!=="function") return; out.push({id:id,ic:ic,name:name,say:say,ask:ask,group:"Learned one step at a time",usual:usual,path:true,
    now:function(){ return isOn(kid)===true; }, put:function(ns,on){ ns[key]=Object.assign({},ns[key]||{},{on:on}); if(!on) delete ns[key].on; }, set:function(on){ setOn(kid,on); }, card:card }); };
  const one=function(id){ return function(){ const p=nbcPieces(nbcSay(function(){ return nbLadderCardHtml(kid); })+nbcSay(function(){ return nbAmPathCardHtml(kid); })).filter(function(x){ return x.id===id; })[0]; return p?p.html:""; }; };
  path("writing","✏️","Writing","From one good sentence up to a story, one step at a time.","Add writing, one step at a time?","writingPath",typeof nbWrPathOn==="function"&&nbWrPathOn,typeof nbWrPathSetOn==="function"&&nbWrPathSetOn,one("nbwrpath-card"),g>=1);
  path("cursive","✍️","Cursive","A few letters at a time, then words. Most start in 2nd or 3rd grade.","Add cursive?","cursivePath",typeof nbCursiveOn==="function"&&nbCursiveOn,typeof nbCursiveSetOn==="function"&&nbCursiveSetOn,one("nbcursive-card"),g>=2);
  path("aboutme","🙋","Name, address and phone","Learned by heart, one step at a time, a page a week.","Learn name, address and phone by heart?","aboutMePath",typeof nbAmPathOn==="function"&&nbAmPathOn,typeof nbAmPathSetOn==="function"&&nbAmPathSetOn,one("nbampath-card"),g>=0&&g<=2);
  // the pages print only with a poem picked or the memory practice on, so a first yes turns the practice on too; picking poems is on its own page here
  if(typeof memwOn==="function"&&typeof memwWrite==="function"){ const bare=function(){ return !memwList(kid).length; }; out.push({id:"memory",ic:"🎤",name:"Learning by heart",say:"A little memory practice each week. You can pick poems to learn, too.",ask:"Add memory practice, and poems if you like?",group:"Learned one step at a time",usual:true,path:true,
    now:function(){ return memwOn(kid)===true; }, put:function(ns,on){ ns.memPath=Object.assign({},ns.memPath||{},{on:on}); if(!on) delete ns.memPath.on; else if(bare()) ns.memPath.skOn=true; }, set:function(on){ if(on&&bare()&&memwSaved(kid).skOn!==true) memwWrite(kid,"skOn",true); if(!on&&bare()&&memwSaved(kid).skOn===true) memwWrite(kid,"skOn",false); memwSetOn(kid,on); }, card:one("memw-card") }); }
  path("planning","🗓️","Planning and study skills","A week list, due dates and taking notes. Best from 3rd grade.","Add planning and study skills?","planPath",typeof nbPlanPathOn==="function"&&nbPlanPathOn,typeof nbPlanPathSetOn==="function"&&nbPlanPathSetOn,one("nbplanpath-card"),g>=3);
  if(typeof ugpCardHtml==="function"&&nbcPieces(nbcSay(function(){ return ugpCardHtml(kid); })).some(function(x){ return x.id==="ugp-card"; })) out.push({id:"games",inside:true,none:"A game shows up once "+nm+" has learned a few of a unit’s cards.",ic:"🎲",name:"Unit games",say:"One small paper game on each unit’s page.",ask:"Add a small game on the unit pages?",group:"Pages each week",usual:true,
    now:function(){ return ugpAllOn(kid); }, put:function(ns,on){ ns.unitGames=Object.assign({},ns.unitGames||{}); if(on) delete ns.unitGames.off; else ns.unitGames.off=true; }, set:function(on){ if(ugpAllOn(kid)!==on) ugpToggle(kid,"all"); }, card:function(){ const p=nbcPieces(ugpCardHtml(kid)).filter(function(x){ return x.id==="ugp-card"; })[0]; return p?p.html:""; } });
  return out;
}
function nbcLad(ns,k,on){ ns.ladders=Object.assign({},ns.ladders||{}); ns.ladders[k]=Object.assign({},ns.ladders[k]||{},{on:on}); if(!on) delete ns.ladders[k].on; }
function nbcItem(kid,id){ return nbcItems(kid).filter(function(x){ return x.id===id; })[0]||null; }
// ── the picture of one page: the notebook built with it, less the notebook built without it. Nothing is saved. ──
let nbcPics={};
function nbcBuild(kid,item,on){ const had=Object.prototype.hasOwnProperty.call(notebookSettings,kid), was=notebookSettings[kid]; try{ const ns=JSON.parse(JSON.stringify(was||{})); item.put(ns,on); notebookSettings[kid]=ns; return String((window.HoweNotebooks.generate(kid,Object.assign({},haNbContext(kid),{pageTurns:{on:false},bindingMargin:false,nbPageTags:true}))||{}).student||""); } finally { if(had) notebookSettings[kid]=was; else delete notebookSettings[kid]; } }
function nbcPic(kid,item){   // → {doc, more} | null; more = how many pages it adds in the week
  if(!item||!window.HoweNotebooks) return null; const key=kid+"|"+item.id+"|"+nbTargetWk()+"|"+JSON.stringify((notebookSettings||{})[kid]||{})+"|"+(item.want?!!nbLadderData(item.want):"")+(item.wants?item.wants.map(function(k){ return !!nbLadderData(k); }).join():"");
  if(nbcPics[key]!==undefined) return nbcPics[key]; let out=null;
  try{ [].concat(item.want||[],item.wants||[]).forEach(nbLadderWant);
    const A=nbcBuild(kid,item,true), Z=nbcBuild(kid,item,false), b=A.indexOf("<body"), head=A.slice(0,A.indexOf(">",b)+1), bare=function(p){ return p.outerHTML.replace(/ data-nb-[a-z]+="[^"]*"/g,"").replace(/page \d+ of \d+/gi,"").replace(/\s+/g," "); };
    const a=nbcPages(A), y=nbcPages(Z), z={}, names={}; y.forEach(function(p){ z[bare(p)]=1; names[nbcLabel(p)]=1; }); const add=a.filter(function(p){ return !z[bare(p)]; }), n=a.length-y.length, own=add.filter(function(p){ return nbcLabel(p)&&!names[nbcLabel(p)]; });
    const p=own[0]||(n>0||item.inside?add[0]:null);   // a page of its own first; a box inside a page shows that page; a page that only LISTS it is not its picture
    if(p) out={doc:nbcDoc(head,p.outerHTML),more:n,label:nbcLabel(p)}; }catch(e){ out=null; }
  if(Object.keys(nbcPics).length>40) nbcPics={};
  return nbcPics[key]=out; }
function nbcPages(h){ const t=document.createElement("template"); t.innerHTML=h.slice(h.indexOf(">",h.indexOf("<body"))+1); return Array.from(t.content.querySelectorAll(".page")).filter(function(p){ return !p.parentElement||!p.parentElement.closest(".page"); }); }
function nbcLabel(p){ return p.getAttribute("data-nb-name")||""; }
function nbcDoc(head,p){ const noJs=function(h){ return h.replace(/<script[\s\S]*?<\/script>/gi,""); }; return noJs(head)+'<style>html,body{margin:0!important;padding:0!important;background:#fff!important;overflow:hidden}.page{margin:0!important;box-shadow:none!important}</style>'+noJs(p)+"</body></html>"; }
function nbcFrame(id,w,h,itemId){ const sc=w/816, t=Math.round(1056*sc); return '<span style="display:block;position:relative;width:'+w+'px;max-width:100%;height:'+Math.min(h||t,t)+'px;margin:0 auto;border-radius:8px;overflow:hidden;background:#fff;border:1px solid '+NBC_LINE+';box-shadow:0 2px 10px rgba(60,45,25,.13)"><iframe id="'+id+'"'+(itemId?' data-item="'+itemId+'"':"")+' title="A picture of the page" tabindex="-1" scrolling="no" style="border:none;width:816px;height:1056px;transform:scale('+sc.toFixed(4)+');transform-origin:0 0;pointer-events:none"></iframe></span>'; }
// a fast tapper can be on the next question before this one's picture is ready: each fill belongs to the frame it was asked for, never to the next one
function nbcFill(id,kid,item,tries,fr0){ setTimeout(function(){ const fr=document.getElementById(id); if(!fr||fr.dataset.done||(fr0&&fr0!==fr)||(fr.dataset.item&&fr.dataset.item!==item.id)) return; fr.dataset.item=item.id; const p=nbcPic(kid,item); if(p){ fr.dataset.done="1"; fr.srcdoc=p.doc; return; } const wait=[].concat(item.want||[],item.wants||[]).some(function(k){ return !nbLadderData(k); }); if(wait&&(tries||0)<20) nbcFill(id,kid,item,(tries||0)+1,fr); else { const s=fr.parentNode; s.style.height="auto"; s.innerHTML='<span style="display:block;padding:16px;font-size:13px;color:'+NBC_SUB+';line-height:1.5">'+(item.none||NBC_NOPIC)+'</span>'; } },tries?300:30); }
const NBC_NOPIC="This one has no page in this week’s notebook. It takes its turn in a later week.";
// ── the page ──
function nbcKidsHtml(sel){ return '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">'+NB_KIDS.map(function(x){ const on=x.k===sel, c=nbcColor(x.k); return '<button aria-pressed="'+on+'" onclick="nbSelectKid(\''+x.k+'\')" style="display:flex;align-items:center;gap:7px;min-height:44px;padding:8px 14px;border-radius:24px;border:1.5px solid '+(on?c:'#e5dccf')+';background:'+(on?c:'#fff')+';color:'+(on?'#fff':NBC_INK)+';'+NBC_F+'font-size:14px;font-weight:800;cursor:pointer"><span aria-hidden="true" style="width:9px;height:9px;border-radius:50%;background:'+(on?'#fff':c)+'"></span>'+nbcTxt(cap(x.k))+'</button>'; }).join("")+'</div>'; }
function nbcLookWords(kid,L){ try{ const v=nbDesignOf(kid); if(v&&nbDesCan(kid)){ const w=nbDesWords(nbDesClean(v,kid),nbDesLook(kid,v)); if(w) return nbcTxt(w); } }catch(e){} try{ const o=nbLookOpts(kid), l=o.looks.filter(function(x){ return x.key===o.current; })[0]; return l?nbcTxt(l.label.replace(/^\S+\s/,"")):""; }catch(e){ return ""; } }
function nbcGradeWords(kid){ try{ const l=nbLevelGrade(kid); if(!l) return isPreK(kid)?"Pre-K":""; return l?(l.key==="PreK"?"Pre-K":l.key==="K"?"Kindergarten":l.short+" grade"):""; }catch(e){ return ""; } }
// what waits this week: only what is there. A new child's set-up notes come here too.
const NBC_QUIET={"tp-row":1,"unitfeed-row":1};
function nbcWaiting(kid,P){
  const out=[], rd=nbcSay(rsPaperHTML), tests=nbcSay(nbsTestsBtnHtml), S=nbcPieces(nbcSay(function(){ return nbSetupRowHtml(kid); })).filter(function(x){ return x.id&&!NBC_QUIET[x.id]; });
  if(S.length) out.push('<div class="nbc-notes" style="margin-bottom:4px">'+S.map(function(x){ return x.html; }).join("")+'</div>');
  if(rd) out.push(rd); if(tests) out.push(tests.replace("margin-bottom:16px","margin-bottom:0")); return out; }
function nbcMain(kid,P){
  const nm=nbcTxt(cap(kid)), tab_=nbtMode(kid)==="tablet", wk=nbTargetWk(), b=tab_?nbtBuilt(kid,wk):null, w=P.wkLabel;
  let top='<div style="padding:16px 16px 14px"><div style="display:flex;align-items:baseline;gap:8px;margin-bottom:12px"><span style="font-family:\'Fraunces\',serif;font-size:21px;font-weight:700;color:'+NBC_INK+'">'+nm+'’s notebook</span><span style="font-size:13px;color:'+NBC_SUB+'">'+nbcTxt(w)+'</span></div>';
  if(tab_){ if(!b&&wk===WK&&typeof nbtAutoSoon==="function") nbtAutoSoon(kid);
    top+='<div style="display:flex">'+nbcBtn("nbtSend('"+kid+"')","📱 Send to the tablet",true)+'</div><div style="font-size:12.5px;color:'+(b?'#166534':NBC_SUB)+';margin:8px 2px 0;line-height:1.4">'+(b?'✓ On the tablet, '+b.pages+' pages, sent '+nbtWhen(b.ts)+'. Sending again keeps what '+nm+' wrote.':'Not on the tablet yet. It builds itself once the week is planned, or tap Send.')+'</div>'+nbcSay(function(){ return nbtBmTabHtml(kid); });
    top+='<div style="display:flex;gap:8px;margin-top:10px">'+(b?nbcBtn("nbtOpen('"+kid+"','"+wk+"')","Open it"):"")+nbcBtn("haNbPdf('"+kid+"','student')","🖨 Print")+nbcBtn("haNbPdf('"+kid+"','parent')","Parent guide")+'</div>'; }
  else top+='<div style="display:flex">'+nbcBtn("haNbPdf('"+kid+"','student')","🖨 Print the notebook",true,"Makes a letter-size PDF")+'</div><div style="display:flex;gap:8px;margin-top:8px">'+nbcBtn("haNbPdf('"+kid+"','parent')","🖨 Parent guide")+nbcBtn("haNbOpen('"+kid+"','student')","👁 Look first")+'</div>';
  top+=(NB_WB_KIDS[kid]?'<div style="display:flex;margin-top:8px">'+nbcBtn("nbChkOpen('"+kid+"')","✅ Check today’s answers")+'</div>':'')+'</div>';
  const items=nbcItems(kid), on=items.filter(function(x){ return x.now(); }).length, wait=nbcWaiting(kid,P);
  return nbcCard(top+nbcRow("nbcGo('print')","","More ways to print","A few days, weeks ahead"+(P.combined?", every child’s guide":""))) +
    (wait.length?wait.map(function(h){ return '<div style="margin-bottom:12px">'+h+'</div>'; }).join(""):"")+
    nbcCard(nbcRow("nbcGo('look')","🎨","How it looks",nbcLookWords(kid,P.look),undefined,true)+
      nbcRow("nbcGo('in')","📄","What’s in it",on+" extra pages in, "+(items.length-on)+" you could add")+
      nbcRow("nbcGo('more')","⚙️","More settings",[nbcGradeWords(kid),tab_?"on the tablet":"on paper","units","levels"].filter(Boolean).join(", ")),"nbc-doors")+
    '<button onclick="nbcAsk(\''+kid+'\')" style="width:100%;min-height:64px;padding:12px 16px;border-radius:18px;border:1.5px dashed #d9a066;background:#fffaf3;color:#7c2d12;text-align:left;cursor:pointer;'+NBC_F+'"><span style="display:block;font-size:15px;font-weight:800">💬 Ask me about '+nm+'’s notebook</span><span style="display:block;font-size:12.5px;color:'+NBC_SUB+';margin-top:1px;line-height:1.4">One question at a time, with a picture. Say yes or no to each page.</span></button>'+nbcUndoHtml(kid);
}
function nbcPrint(kid,P){ const nm=nbcTxt(cap(kid));
  return nbcBackBar("nbcGo('')",nm+"’s notebook","More ways to print")+nbcCard(
    nbcRow("nbPdOpen('"+kid+"')","📅","A few days","Pick the school days to print.",undefined,true)+nbcRow("nbWkOpen('"+kid+"')","🗓","Weeks ahead","Up to the rest of the school year, in one file.")+
    (P.combined?nbcRow("haNbCombinedParent()","📚","Every child’s parent guide","All of them in one file."):"")+(nbtMode(kid)==="tablet"?nbcRow("haNbOpen('"+kid+"','student')","👁","Look at the notebook first","On the screen."):"")+nbcRow("haNbOpen('"+kid+"','parent')","👁","Look at the parent guide first","On the screen."))+
    (P.bind?nbcCard(nbcRow("nbBindingToggle()","📎","Room for folder holes","Half an inch on the side, for a 3-prong folder. For every child.",nbcSwitch((notebookSettings||{}).bindingMargin===true,"nbBindingToggle()","Room for folder holes"),true)):"")+
    '<div style="font-size:12.5px;color:'+NBC_SUB+';line-height:1.5;margin:0 4px">On an iPad the PDF lands in Files. Open it, tap Share, then Print. Look first is only for looking. Printing from it comes out right only in Chrome.</div>'; }
function nbcLook(kid,P){ const L=P.look, nm=nbcTxt(cap(kid)); return nbcBackBar("nbcGo('')",nm+"’s notebook","How it looks",L?L.hint:"")+(L?nbcCard('<div style="padding:14px 16px">'+L.pick+'</div>')+[L.name,L.countPic,L.ticks].filter(Boolean).join(""):'<div style="font-size:13px;color:'+NBC_SUB+'">This notebook has one look for now.</div>'); }
function nbcFlip(kid,id){ if(!momHere()) return; const x=nbcItem(kid,id); if(!x) return; const was=x.now(), draw=function(){ const el=document.getElementById("content"); if(tab==="notebook"&&el) keepScroll("#content",function(){ renderNotebook(el); }); }; x.set(!was); draw();
  if(typeof toastUndo==="function") toastUndo((was?"Left out: ":"Added: ")+x.name,function(){ const y=nbcItem(kid,id); if(y&&y.now()!==was){ y.set(was); draw(); } }); }
function nbcDayWords(kid,key){ const D={monday:"Mon",tuesday:"Tue",wednesday:"Wed",thursday:"Thu",friday:"Fri"}, d=nbXpCfg(kid,key).days, a=Object.keys(D).filter(function(k){ return d[k]; }).map(function(k){ return D[k]; }); return a.join(", "); }
function nbcInSay(kid,x){ const d=x.xp?nbcDayWords(kid,x.xp):""; return nbcTxt(x.say)+(d?' <b style="color:#9a3412">'+d+'</b>':''); }
function nbcIn(kid,P){ const nm=nbcTxt(cap(kid)), L=nbcItems(kid), s=nbcV.s, x=s&&s!=="older"?nbcItem(kid,s):null; if(x) return nbcOne(kid,x);
  const sw=function(x,i){ return nbcRow("nbcGo('in','"+x.id+"')",x.ic,nbcTxt(x.name),nbcInSay(kid,x),nbcSwitch(x.now(),"nbcFlip('"+kid+"','"+x.id+"')",nbcTxt(x.name)),i===0); };
  const now=L.filter(function(x){ return x.usual||x.now(); }), old=L.filter(function(x){ return now.indexOf(x)<0; }), G=[]; now.forEach(function(x){ if(G.indexOf(x.group)<0) G.push(x.group); });
  return nbcBackBar("nbcGo('')",nm+"’s notebook","What’s in it","Turn a page on or off. Tap its name to see it. Printed pages don’t change, only the next notebook.")+
    '<div style="display:flex;margin-bottom:12px">'+nbcBtn("nbcAsk('"+kid+"')","💬 Ask me one at a time")+'</div>'+
    '<div class="nbc-list">'+G.map(function(g){ return '<div>'+nbcGroup(g,now.filter(function(x){ return x.group===g; }).map(sw).join(""))+'</div>'; }).join("")+
    (old.length?'<div>'+nbcGroup("Usually for other ages",s==="older"?old.map(sw).join(""):nbcRow("nbcGo('in','older')","","Show "+old.length+" more",old.map(function(x){ return nbcTxt(x.name); }).join(", "),undefined,true))+'</div>':"")+
    '<div>'+nbcGroup("Yours to add",nbcRow("nbcGo('more','own')","📎","My own pages","A PDF of yours, one page each school day.",undefined,true)+(P.coloring?nbcRow("nbcGo('more','books')","🖍","Coloring and activity books","Your PDFs, taking turns each week."):"")+nbcRow("nbcGo('more','units')","🧩","Pages from units",nbcUnitCount(kid)))+'</div></div>'; }
function nbcOne(kid,x){ const on=x.now(), w=Math.min(300,(typeof innerWidth==="number"?innerWidth:390)-90); nbcFill("nbc-pic",kid,x);
  let days=""; if(x.xp) days=nbcCard('<div style="padding:14px 16px"><div style="font-size:14px;font-weight:800;color:'+NBC_INK+'">Do it on a certain day?</div><div style="font-size:12.5px;color:'+NBC_SUB+';line-height:1.4;margin-top:2px">That day’s page gets a reminder. With no day picked, it just prints.</div>'+nbcDayBtns(nbXpCfg(kid,x.xp).days,"nbXpDay('"+kid+"','"+x.xp+"'",!on)+'</div>');
  return nbcBackBar("nbcGo('in')","What’s in it",x.ic+" "+nbcTxt(x.name),nbcTxt(x.say))+nbcCard(nbcRow("nbcFlip('"+kid+"','"+x.id+"')","",on?"In "+nbcTxt(cap(kid))+"’s notebook":"Not in the notebook",on?"Tap to leave it out.":"Tap to add it.",nbcSwitch(on,"nbcFlip('"+kid+"','"+x.id+"')",nbcTxt(x.name)),true))+'<div style="margin-bottom:16px">'+nbcFrame("nbc-pic",w,0,x.id)+'</div>'+days+(x.card&&(on||!x.path)?nbcSay(x.card):""); }
// ── More settings: each row is one card of the long page ──
function nbcUnits(kid){ try{ return haKidUnits(kid); }catch(e){ return []; } }
function nbcUnitCount(kid){ const n=nbcUnits(kid).length; return n?n+(n===1?" unit":" units"):"No units yet."; }
function nbcUnitCard(kid,u){ const h=nbcSay(function(){ return _renderUnitCard(kid,u); }); if(!h) return ""; try{ const t=document.createElement("template"); t.innerHTML=h; const r=t.content.firstElementChild, k=Array.from(r.children), i=k.findIndex(function(x){ return /text-transform:\s*uppercase/.test(x.getAttribute("style")||""); }); if(i<0) return h; const d=document.createElement("details"), s=document.createElement("summary"); s.textContent="See every card"; s.setAttribute("style","cursor:pointer;min-height:44px;display:flex;align-items:center;font-size:14px;font-weight:800;color:#9a3412"); d.appendChild(s); k.slice(i).forEach(function(x){ d.appendChild(x); }); r.appendChild(d); return r.outerHTML; }catch(e){ return h; } }
function nbcUnitsHtml(kid,P,open){
  const D={monday:"Mon",tuesday:"Tue",wednesday:"Wed",thursday:"Thu",friday:"Fri"}, U=nbcUnits(kid), u=open&&U.filter(function(x){ return x.id===open; })[0];
  if(u) return nbcUnitCard(kid,u)+'<div style="display:flex;margin-top:12px">'+nbcBtn("showTab('units');openUnit('"+utsJ(u.id)+"')","Open this unit")+'</div>';
  const rows=U.map(function(u,i){ const ds=nbUnitDays(kid,u.id), d=Object.keys(D).filter(function(k){ return ds[k]; }).map(function(k){ return D[k]; }).join(", "), card=u.nbInsert!==false; const say=card?"A page a week"+(d?", "+d:""):((typeof nflOwnPages==="function"&&nflOwnPages(u))?"Its practice is on the daily pages":"No pages in the notebook");
    return nbcRow(card?"nbcGo('more','units."+utsJ(u.id)+"')":"showTab('units');openUnit('"+utsJ(u.id)+"')",u.emoji||"📘",nbcTxt(u.title||"Unit"),say,undefined,i===0); }).join("");
  const extra=nbcPieces(nbcSay(function(){ return nbCustomUnitsHtml(kid); })).filter(function(x){ return /Spelling page/.test(x.text); }).map(function(x){ return x.html; }).join("");
  return (rows?nbcCard(rows):'<div style="font-size:13px;color:'+NBC_SUB+';margin-bottom:12px">'+nbcTxt(cap(kid))+' isn’t in a unit yet.</div>')+(extra?nbcCard('<div style="padding:8px 16px">'+extra+'</div>'):"")+'<div style="display:flex;margin-bottom:14px">'+nbcBtn("showTab('units')","Open Units")+'</div>'; }
// which day each weekly page and unit page gets done: every page the week prints, so it is worked out only when this row is open
function nbcDayBtns(days,call,off){ return '<div style="display:flex;gap:6px;margin-top:10px">'+[["monday","Mon"],["tuesday","Tue"],["wednesday","Wed"],["thursday","Thu"],["friday","Fri"]].map(function(d){ const a=!!days[d[0]]; return '<button aria-pressed="'+a+'" '+(off?'disabled ':'')+'onclick="'+call+',\''+d[0]+'\')" style="flex:1 1 0;min-height:44px;border-radius:12px;border:1.5px solid '+(a?'#9a3412':'#e5dccf')+';background:'+(a?'#9a3412':'#fff')+';color:'+(a?'#fff':NBC_INK)+';opacity:'+(off?.45:1)+';'+NBC_F+'font-size:13px;font-weight:800;cursor:pointer;padding:0">'+d[1]+'</button>'; }).join("")+'</div>'; }
function nbcDaysHtml(kid){ const was=nbCustomOpen, us=nbUxpUnits(kid); let wp=[]; try{ nbCustomOpen=function(){ return true; }; wp=nbWpdList(kid); }catch(e){} finally { nbCustomOpen=was; }
  const row=function(name,note,days,call,i){ return '<div style="padding:12px 14px;border-top:'+(i?'1px solid '+NBC_IN:'none')+'"><div style="font-size:14px;font-weight:700;color:'+NBC_INK+'">'+nbcTxt(name)+(note?' <span style="font-weight:500;font-size:12px;color:'+NBC_SUB+'">'+note+'</span>':'')+'</div>'+nbcDayBtns(days,call)+'</div>'; };
  const R=us.map(function(u){ return [(u.emoji||"📘")+" "+(u.title||"Unit"),"",nbUnitDays(kid,u.id),"nbUnitDayToggle('"+utsJ(kid)+"','"+utsJ(u.id)+"'"]; }).concat(wp.map(function(p){ return [(p.emoji||"📄")+" "+p.label,p.away?"not in this week’s notebook":"",nbWpdDays(kid,p.key),"nbWpdToggle('"+utsJ(kid)+"','"+utsJ(p.key)+"'"]; }));
  return R.length?nbcCard(R.map(function(x,i){ return row(x[0],x[1],x[2],x[3],i); }).join("")):'<div style="font-size:13px;color:'+NBC_SUB+'">No weekly pages in this notebook yet.</div>'; }
// [key, icon, name, what it says, html] — a row shows only when its card has something in it
function nbcMoreRows(kid,P){
  const nm=cap(kid), SR=nbcPieces(nbcSay(function(){ return nbSetupRowHtml(kid); })), SP=nbcPieces(nbcSay(function(){ return ugpCardHtml(kid); })), AP=nbcPieces(nbcSay(function(){ return nbAmPathCardHtml(kid); })), LP=nbcPieces(nbcSay(function(){ return nbLadderCardHtml(kid); }));
  const has=function(A,id){ const p=A.filter(function(x){ return x.id===id; })[0]; return p?p.html:""; }, L=P.look, lv=L&&L.levels?nbcCard('<div style="padding:12px 16px">'+L.levels+'</div>'):"", box=function(h){ return h?nbcCard('<div style="padding:12px 16px">'+h+'</div>'):""; }, f=function(n){ return nbcSay(function(){ return n(kid); }); };
  const R=[], GN={Level:"Level and practice"}, add=function(g,k,ic,name,say,html){ if(html) R.push({g:GN[g]||g,k:k,ic:ic,name:name,say:say,html:html}); };
  add("Level","level","📏","Grade and reading level",nbcGradeWords(kid),box(f(nbLevelCardHtml)+SR.filter(function(x){ return !x.id||x.id==="unitfeed-row"; }).map(function(x){ return x.html; }).join("")+f(nbTypeRowHtml)+f(nbSubLvCardHtml)+f(nbShortRowHtml)+f(nbShortDaysRowHtml))+lv);
  add("Level","daily","📚","Daily questions","Their levels, and where "+nm+" is in each.",has(LP,"nbladder-card"));
  add("Level","back","🔁","Cards that give trouble","What comes back for more practice.",nbcSay(function(){ return nbNeedsCardHtml(kid); })+P.review);
  if(nbcNum(kid)<1&&typeof nbPaperRowHtml==="function") add("Level","paper","🃏","Drills or no drills","Where review comes from.",box(f(nbPaperRowHtml)));   // Pre-K and K daily pages have no look back box, so it is no page to turn on there
  add("Level","lines","✏️","Size of the writing lines",(function(){ try{ return WRITELINES.filter(function(o){ return o[0]===nbWriteLinesOf(kid); })[0][1]; }catch(e){ return ""; } })(),has(AP,"nbwritelines-card"));
  add("Level","plan","🗓","This week, day by day","Pick what goes on each day.",P.plan);
  add("Level","days","📆","A day for each weekly page","They print either way.",nbcXpOn(P)?function(){ return nbcDaysHtml(kid); }:"");
  add("Level","mode","📱","Paper or tablet",nbtMode(kid)==="tablet"?"On the tablet. Big writing and coloring are in here.":"On paper",box('<div style="display:flex;gap:8px;flex-wrap:wrap">'+nbtSegHtml(kid)+'</div>'+(typeof nbtColorSayHtml==="function"?nbtColorSayHtml(kid):"")));
  add("Units","units","🧩","Units in this notebook",nbcUnitCount(kid),nbcUnitsHtml(kid,P,""));
  add("Units","choice","👀","A parent’s choice","Topics that wait for you to read them.",has(SP,"pcg-card"));
  add("Units","rnext","📖","Which reading unit comes next","They start by themselves when "+nm+" is ready.",has(SP,"rf-card"));
  add("Units","unext","🧭","Which other unit comes next","The order, and what waits.",has(SP,"ufl-card"));
  add("Your own","own","📎","My own pages","A PDF of yours, one page each school day.",f(typeof mywCardHtml==="function"?mywCardHtml:Boolean));
  add("Your own","books","🖍","Coloring and activity books","Your PDFs, taking turns each week.",P.coloring);
  add("Your own","grams","📝","Daily workbook pages","Which day it is on.",P.dg);
  add("Your own","banks","🗃","My question lists","Your own words and questions.",P.banks);
  add("Your own","story","📖","Reading story","Made new for the week.",P.story);
  add("Your own","info",nbcAam(P)?"🔒":"",nm+"’s name, address and phone","For the All about me page. Private to your family.",nbcAam(P)?P.form:"");
  add("Your own","copy","👯","Same as another child","Copy the settings, never the work.",nbcSay(function(){ return nbCopyBtnHtml(kid); })?'<div style="margin-bottom:12px">'+nbCopyBtnHtml(kid)+nbCopyPanelHtml(kid)+'</div>':"");
  const known={"nbladder-card":1,"nbcursive-card":1,"nbampath-card":1,"memw-card":1,"nbwrpath-card":1,"nbwritelines-card":1,"nbplanpath-card":1,"pcg-card":1,"rf-card":1,"ugp-card":1,"ufl-card":1};   // anything a later change hangs on comes out here by itself
  LP.concat(AP,SP).filter(function(x){ return !known[x.id]; }).forEach(function(x,i){ add("More","x"+i,"✨",nbcTxt(x.text.slice(0,46)),"",x.html); });
  return R; }
function nbcXpOn(P){ return !!P.xp; }
function nbcAam(P){ return /onclick="nbSavePersonal/.test(P.form); }
function nbcMore(kid,P){ const nm=nbcTxt(cap(kid)), R=nbcMoreRows(kid,P), s=nbcV.s.split("."), r=s[0]&&R.filter(function(x){ return x.k===s[0]; })[0];
  if(r&&r.k==="units"&&s[1]) return nbcBackBar("nbcGo('more','units')","Units in this notebook","One unit’s pages")+nbcUnitsHtml(kid,P,s.slice(1).join("."));
  if(r) return nbcBackBar("nbcGo('more')","More settings",nbcTxt(r.name),nbcTxt(r.say))+(typeof r.html==="function"?nbcSay(r.html):r.html);
  const G=[]; R.forEach(function(x){ if(G.indexOf(x.g)<0) G.push(x.g); });
  return nbcBackBar("nbcGo('')",nm+"’s notebook","More settings")+'<div class="nbc-list">'+G.map(function(g){ return '<div>'+nbcGroup(g,R.filter(function(x){ return x.g===g; }).map(function(x,i){ return nbcRow("nbcGo('more','"+x.k+"')",x.ic,nbcTxt(x.name),nbcTxt(x.say),undefined,i===0); }).join(""))+'</div>'; }).join("")+'</div>'; }
// ── the questions (setup.js WVASK) and their one tap back ──
function nbcAsk(kid){ if(!momHere()) return; haLazyLoad("setup").then(function(){ wvAsk(kid); }).catch(function(){ try{ gwShowToast("The questions did not load. Check the connection and tap again."); }catch(e){} }); }
function nbcQuiet(fn){ const r=renderAll, n=renderNotebook, t=(typeof gwShowToast==="function")?gwShowToast:null; try{ renderAll=function(){}; renderNotebook=function(){}; if(t) gwShowToast=function(){}; return fn(); } finally { renderAll=r; renderNotebook=n; if(t) gwShowToast=t; } }
let nbcWas={};   // kid → [{id, was}]: what Save changed, for "Put it back"; this screen's memory
function nbcApply(kid,ch){ if(!momHere()||!ch.length) return 0; nbcWas[kid]=[]; nbcQuiet(function(){ ch.forEach(function(c){ nbcWas[kid].push({id:c.id,was:c.was,name:c.name}); c.set(c.to); }); }); nbcPics={}; return ch.length; }
function nbcPutBack(kid){ if(!momHere()||!nbcWas[kid]) return; const L=nbcWas[kid]; delete nbcWas[kid]; nbcQuiet(function(){ L.forEach(function(c){ const x=nbcAskable(kid,c.id); if(x) x.set(c.was); }); }); nbcPics={}; renderAll(); try{ toastSeen("Put back the way it was."); }catch(e){} }
function nbcUndoHtml(kid){ const L=nbcWas[kid]; return L&&L.length?'<div id="nbc-undo" style="display:flex;align-items:center;gap:10px;margin-top:12px;padding:10px 14px;border-radius:14px;background:#f0fdf4;border:1px solid #bbf7d0"><span style="flex:1;font-size:13px;color:#14532d;line-height:1.4">✓ Saved '+L.length+(L.length===1?" change":" changes")+' to '+nbcTxt(cap(kid))+'’s notebook.</span><button onclick="nbcPutBack(\''+kid+'\')" style="min-height:44px;padding:8px 14px;border-radius:12px;border:1.5px solid #86efac;background:#fff;color:#166534;'+NBC_F+'font-size:13px;font-weight:800;cursor:pointer">Put it back</button></div>':""; }
// the two that are a choice, not a yes or no: pages a day (the Pace page's own setting) and paper or tablet
// The All about me page and the steps teach the same three things, so the questions ask once. On the page each keeps its own switch.
function nbcMe(kid){ const a=nbcItem(kid,"xp-allAboutMe"), b=nbcItem(kid,"aboutme"); if(!a||!b||(!b.usual&&!b.now())) return null;
  return {id:"me",a:a,b:b,now:function(){ return a.now()?(b.now()?"both":"page"):(b.now()?"steps":"no"); }, set:function(v){ const p=v==="page"||v==="both", q=v==="steps"||v==="both"; if(a.now()!==p) a.set(p); if(b.now()!==q) b.set(q); } }; }
function nbcAskable(kid,id){ if(id==="me") return nbcMe(kid); if(id==="pages") return {id:id,set:function(v){ ptwSet(kid,"perDay",v); }}; if(id==="mode") return {id:id,set:function(v){ if(nbtMode(kid)!==v) nbtSetMode(kid,v); }}; return nbcItem(kid,id); }
function nbcTipSeen(){ try{ return firstTipSeen("notebook"); }catch(e){ return true; } }
function nbcTip(){ return nbcSay(function(){ return firstTipBox("notebook","How notebooks work",["Each child gets a notebook for the week, one page a day and a few extras.","Tap <b>Print the notebook</b> before Monday. The <b>parent guide</b> is one page for you.","To change what is inside, open <b>What\u2019s in it</b>, or let me ask you one question at a time."]); }); }
function nbcPage(kid,P){ nbcAt(kid); const v=nbcV.v, body=v==="print"?nbcPrint(kid,P):v==="look"?nbcLook(kid,P):v==="in"?nbcIn(kid,P):v==="more"?nbcMore(kid,P):nbcMain(kid,P), say=nbcWords(body);
  const wide=(v==="in"&&(!nbcV.s||nbcV.s==="older"))||(v==="more"&&!nbcV.s);
  return NBC_CSS+'<div class="nbc" style="max-width:'+(wide?980:620)+'px;margin:0 auto;padding:16px 14px 60px;'+NBC_F+'"><div id="nbc-top" style="scroll-margin-top:190px"></div>'+(v?say:(nbcTipSeen()?"":nbcTip())+nbcKidsHtml(kid)+P.wkPick+say+(nbcTipSeen()?'<div style="text-align:center;margin-top:16px">'+nbcTip()+'</div>':""))+'</div>'; }
// NBCALM_END
try{ window._haLazy_nbpage=1; }catch(e){}

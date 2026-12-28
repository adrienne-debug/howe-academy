// spellphoto.js — 📸 a family adds its OWN spelling cards by photo, linked to the lessons in its book (Adrienne's ask 2026-12-27:
// "take a picture on this page and it will upload it for you kind of thing and link it up to the lessons in the book … this would
// need to work and be accurate"). Mom only. Loaded the first time she taps 📸 (HA_LAZY_FILES.spellphoto; the door is SPELLPHOTOBTN
// in index.html), so it weighs on no device that never opens it.
//   · test_src.js puts the block back at its marker in index.html (`// ⇢ spellphoto.js: SPELLPHOTO`) for the tests.
// ── end of header ──
// SPELLPHOTO_START — 📸 my own spelling cards. Level → what to photograph → Claude reads → she checks → the cards join the unit.
//   · NOTHING of the publisher's is in this file: no word, sentence, rule, sound list or picture. The guide is our own words and only
//     says where to look (page numbers are from the publisher's own sample contents pages). What a mom photographs stays in her own
//     family's database (unitStudies/all_about_spelling) and is never sent to another family.
//   · Two ways, one question picks ("is a lesson number beside each word?"): the lists at the back of the teacher's manual (about 10
//     pictures) or the cards (about 35). Pages go 2 to a request, cards 6 (the add-cards sheet's own limit).
//   · The reader is the app's one request path (ubFilesContent → kitCapAsk, the family's key). Only the pictures and the level number go.
//     Its rule: copy, never fill in, say "not sure". The app then checks the answer itself (spcCheck) before she sees it:
//     no lesson number · a lesson the level doesn't have · a lesson out of step with the card numbers around it · the same word with two
//     lessons · a card from another level · fewer cards read than are in the picture · card numbers that never showed up.
//   · A lesson is never guessed: a card without one waits, and she picks it (one tap for a whole picture).
//   · Writes only when she taps Add: a family without the unit gets one holding only her cards (create-only); a family with it gets
//     new cards appended (never an existing card, back or child's progress changed — except a sentence added to a card SHE made that
//     had none). A child already on that level gets the new cards the way enrolling gives them (_ustApply). db && !_dryRun() only.
//   · Cards still waiting are kept on this device (ha_spc_<level>), without the pictures.
const SPC_UNIT="all_about_spelling", SPC_PAGE_SET=2, SPC_CARD_SET=6, SPC_MAX_PICS=60;
// where to look: lessons in the level, and the first page of each list (Color Edition for 1–4, the older edition for 5)
const SPC_BOOK={1:{n:25,words:275,sounds:237,rules:241},2:{n:31,words:305,breakers:273,sounds:267,rules:271},3:{n:30,words:319,breakers:285,sounds:277,rules:281},
  4:{n:38,words:359,breakers:321,sounds:313,rules:317},5:{n:28,words:151,sounds:147,old:true},6:{n:0,old:true},7:{n:0,old:true}};
const SPC_DECK={word:"AAS Words",phonogram:"Phonograms",rule:"Spelling Rules",sound:"Sound Spellings"};
const SPC_KIND={word:"word",phonogram:"letter sound",rule:"rule",sound:"ways to spell"};
let _spS=null, _spSeq=0;
const spcEsc=v=>String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const spcPl=(n,w)=>n+" "+w+(n===1?"":"s");
const spcStr=(v,n)=>String(v==null?"":v).replace(/\s+/g," ").trim().slice(0,n);
function spcSafe(s){ return String(s).replace(/\./g,"\u2024").replace(/[#$\[\]\/]/g,"").replace(/\s+/g," ").trim(); }   // a card's name is a database key: "Mr." → "Mr․", as the unit has always done
function spcNorm(s){ return spcSafe(String(s||"").replace(/[\u2018\u2019]/g,"'")).toLowerCase(); }
function spcBook(l){ return SPC_BOOK[l]||{n:0}; }

// ── the request ──
function spcPrompt(level){
  return 'These photos show flash cards, or list pages from the back of a teacher\'s manual, from a spelling program this family owns: All About Spelling, Level '+level+'. Copy down exactly what is printed so the family can practice it. Return ONLY strict JSON, no commentary: {"photos":[{"p":1,"seen":8}],"rows":[{"p":1,"k":"word","n":12,"t":"","s":"","v":'+level+',"l":7,"b":false,"ok":true,"why":""}]}.\n'
  +'photos: one entry for each photo. seen = how many cards (or list lines) are in it, counting any you could not read.\n'
  +'rows: one row for each card or list line, photo by photo, left to right and then top to bottom.\n'
  +'p = the photo\'s number. k = word, phonogram (letters whose back says their sounds), sound (a sound whose back lists its spellings) or rule. n = the card\'s own number, or null.\n'
  +'t = the front: the word, the letters, the sound or the rule\'s name, copied letter for letter with its capitals and apostrophes. A rule with no name: its question or first words.\n'
  +'s = on a word card, the sentence printed under the word, or "" when there is none. On the other kinds, the back of the card.\n'
  +'Cards may be photographed from the front and then turned over in the same places for the next photo. Match a front to its back by its place and its card number, and make ONE row from the two, with p = the photo of the front.\n'
  +'v = the level printed on the card or the page, or null. l = the lesson (or step) number printed on that card, beside that line, or in the heading above it, or null. Never work a lesson out from the cards around it.\n'
  +'b = true only when the card or the page calls the word a Rule Breaker.\n'
  +'ok = false when any part of the row is blurred, covered, cut off or uncertain, and why says which part in a few words. Copy what you can see and leave the rest empty or null.\n'
  +'On a page that lists several levels, give only the lines for Level '+level+'. On cards, give every card, whatever its level.\n'
  +'Use only what you can see. Never fill a gap from what you know of the program, never correct the spelling, and never add a card that is not in the photo.'; }
// the answer → rows. pics = the photos of this request, in order. Anything malformed is dropped, never repaired by a guess.
function spcParse(txt,pics){
  const s=String(txt||""), a=s.indexOf("{"), z=s.lastIndexOf("}"); if(a<0||z<=a) throw new Error("no list"); const j=JSON.parse(s.slice(a,z+1));
  const int=v=>{ const n=typeof v==="number"?v:(/^\s*\d+\s*$/.test(String(v==null?"":v))?parseInt(v,10):NaN); return Number.isInteger(n)&&n>0&&n<1000?n:null; };
  const seen={}; (Array.isArray(j.photos)?j.photos:[]).forEach(x=>{ const i=x&&int(x.p); if(i&&pics[i-1]) seen[pics[i-1].id]=int(x.seen)||0; });
  const rows=(Array.isArray(j.rows)?j.rows:[]).map(x=>{ if(!x||!SPC_DECK[x.k]) return null; const t=spcStr(x.t,120); if(!t) return null; const pi=int(x.p), pic=pi&&pics[pi-1];
    return {id:"s"+(++_spSeq),p:pic?pic.id:null,k:x.k,n:int(x.n),t,s:spcStr(x.s,400),l:int(x.l),v:int(x.v),b:x.k==="word"&&x.b===true,ok:x.ok!==false,why:x.ok===false?spcStr(x.why,90).replace(/[\s;:,.]+$/,""):""}; }).filter(Boolean);
  return {rows,seen}; }

// ── the app's own checks, after the reader and before Mom ──
// Marks each row: q = [reasons she should look], out = "why it's left out" (she can put it back). A row she passed or fixed (r.fine) keeps no reasons
// except a missing lesson. Same card read twice (two photos, or the word list and the Rule Breaker list) → one row, the fuller one.
function spcSame(a,b){ return a.k===b.k&&spcNorm(a.t)===spcNorm(b.t)&&!(a.n!=null&&b.n!=null&&a.n!==b.n&&spcSafe(a.t)!==spcSafe(b.t)); }   // "may" and "May" are two cards
function spcMerge(rows){
  const out=[]; let dup=0;
  rows.forEach(r=>{ const m=out.find(x=>spcSame(x,r)&&(x.v==null||r.v==null||x.v===r.v)&&(x.l==null||r.l==null||x.l===r.l));
    if(!m){ out.push(r); return; } dup++;
    if(!m.ok&&r.ok&&(r.l!=null||m.l==null)){ m.ok=true; m.why=""; m.t=r.t; m.p=r.p; } if(m.l==null&&r.l!=null) m.l=r.l; if(m.v==null) m.v=r.v; if(m.n==null) m.n=r.n; if(!m.s) m.s=r.s; if(r.b) m.b=true; if(r.fine) m.fine=true; });
  return {rows:out,dup}; }
function spcSpellings(s){ return String(s||"").replace(/\(.*?\)/g,"").split(/[,;\/·]+|\s{2,}/).map(x=>x.trim()).filter(Boolean).length; }
function spcOnlyLesson(r){ return !r.ok&&/lesson|level|step/i.test(r.why)&&!/word|front|back|sentence|letter|sound|rule|text|cut/i.test(r.why); }   // "lesson number covered": the rest of the card read fine
function spcCheck(S){
  const M=spcMerge(S.rows); S.rows=M.rows; S.dup=(S.dup||0)+M.dup; const max=spcBook(S.level).n, W={};
  S.rows.forEach(r=>{ r.q=[]; r.out=r.cut?"left out":"";
    if(!r.cut&&!r.keep&&r.v!=null&&r.v!==S.level) r.out="from Level "+r.v;
    if(!r.cut&&!r.keep&&!r.out&&r.k==="sound"&&r.s&&spcSpellings(r.s)<2) r.out="only one spelling, so the letter card already covers it";
    if(r.out) return;
    if(r.l==null) r.q.push("Which lesson? No number showed.");
    if(r.fine) return;
    if(!r.ok&&!spcOnlyLesson(r)) r.q.push("Hard to read"+(r.why?": "+r.why:"")+".");
    if(r.l!=null&&max&&r.l>max) r.q.push("Level "+S.level+" has "+max+" lessons, and this says "+r.l+".");
    if(r.k!=="word"&&!r.s) r.q.push("The back of this card didn\u2019t come through.");
    if(r.k==="word"){ if(/[^A-Za-z\u00C0-\u024F'\u2019.\- ]/.test(r.t)) r.q.push("There\u2019s something in this that isn\u2019t a letter."); const k=spcNorm(r.t); (W[k]=W[k]||[]).push(r); } });
  Object.keys(W).forEach(k=>{ if(W[k].length>1) W[k].forEach(r=>r.q.push("Read twice with different lessons ("+W[k].map(x=>x.l).join(" and ")+").")); });
  ["word","phonogram","rule","sound"].forEach(k=>{ const L=S.rows.filter(r=>r.k===k&&!r.out&&r.n!=null&&r.l!=null).sort((a,b)=>a.n-b.n);   // the cards are numbered in lesson order
    L.forEach((r,i)=>{ const a=L[i-1], b=L[i+1]; if(r.fine||!(a||b)) return; const lo=a?a.l:0, hi=b?b.l:1e9; if(lo<=hi&&(r.l<lo||r.l>hi)&&(a&&b||Math.abs(r.l-(a||b).l)>5)) r.q.push("Lesson "+r.l+" is out of step with the cards numbered beside it."); }); });
  const w=S.rows.filter(r=>r.k==="word"&&!r.out), no=w.filter(r=>r.l==null); S.noLesson=no.length>20&&no.length>w.length*0.5?no.length:0;   // a word list that turned out to have no lesson numbers
  return S; }
// card numbers between the first and last word card that no photo showed ("44, 45, 61"), only when nearly all came through
function spcGaps(S){ const N=S.rows.filter(r=>r.k==="word"&&r.n!=null&&(r.v==null||r.v===S.level)).map(r=>r.n); if(N.length<8) return []; const h=new Set(N), a=Math.min(...N), b=Math.max(...N), g=[]; for(let i=a;i<=b;i++) if(!h.has(i)) g.push(i); return g.length<=Math.max(12,N.length*0.2)?g:[]; }
function spcShort(S){ return S.pics.filter(p=>p.way==="cards"&&p.st==="ok"&&p.seen>p.got).map(p=>({p,n:p.seen-p.got})); }
function spcLook(S){ return S.rows.filter(r=>!r.out&&r.q&&r.q.length); }
function spcGood(S){ return S.rows.filter(r=>!r.out&&!(r.q&&r.q.length)); }

// ── rows → cards → what is written ──
function spcCard(r,level){
  if(r.k==="sound"){ const f=spcSafe(r.t.replace(/^ways to spell\s*/i,"").replace(/\s*\u00B7\s*level \d+\s*$/i,"")); return {name:"Ways to spell "+f+" \u00B7 Level "+level,def:r.s,family:"Lesson "+r.l,stage:level,lesson:r.l}; }
  const c={name:spcSafe(r.t.replace(/[\u2018\u2019]/g,"'")),family:"Lesson "+r.l,stage:level,lesson:r.l}; if(r.k==="word"){ if(r.s) c.sentence=r.s; if(r.b) c.rb=true; } else c.def=r.s; return c; }
function spcEmptyUnit(){ const mk=(key,mode,cap,x)=>Object.assign({key,mode,introCap:cap,groupBy:"family",cards:[]},x);
  return {id:SPC_UNIT,ownCards:true,title:"All About Spelling",emoji:"\u{1F4D8}",nbInsert:false,cardLessons:true,famSort:true,subject:"Spelling",
    desc:"Your own All About Spelling cards, from your pictures. Letter sounds and rules open a few at a time as each lesson is reached. Words wait for a spelling test, a check-up or a problem word.",
    stages:[1,2,3,4,5,6,7].map(n=>({n,label:"Level "+n,weeklyFrom:0})),
    decks:[mk("AAS Words","spell",3,{bankOnly:true}),mk("Phonograms","flip",3,{defsOnBank:true}),mk("Spelling Rules","flip",2,{defsOnBank:true}),mk("Sound Spellings","flip",2,{defsOnBank:true})]}; }
const spcList=v=>(Array.isArray(v)?v.map((x,i)=>[i,x]):Object.keys(v||{}).map(k=>[Number(k),v[k]])).filter(e=>e[1]&&Number.isInteger(e[0]));
// pure: {unit (a new record) | up (multi-path writes under unitStudies/<id>/), added, had, sentences}
function spcPlan(u,level,rows){
  const P={unit:null,up:{},added:0,had:0,sentences:0,cards:[]}, byLesson=rows.slice().sort((a,b)=>(a.l-b.l)||((a.n||0)-(b.n||0)));
  const base=u||spcEmptyUnit(), rec=JSON.parse(JSON.stringify(base)), D=spcList(rec.decks);
  let nextDeck=D.reduce((m,e)=>Math.max(m,e[0]),-1)+1;
  Object.keys(SPC_DECK).forEach(k=>{ const key=SPC_DECK[k], R=byLesson.filter(r=>r.k===k); if(!R.length) return;
    let e=D.find(x=>x[1].key===key), fresh=false; if(!e){ e=[nextDeck++,spcEmptyUnit().decks.find(d=>d.key===key)]; D.push(e); fresh=true; }
    const C=spcList(e[1].cards), have={}; C.forEach(([i,c])=>{ have[c.name]=[i,c]; }); let at=C.reduce((m,x)=>Math.max(m,x[0]),-1)+1, ord=C.reduce((m,x)=>Math.max(m,x[1].order||0),0); const add=[];
    R.forEach(r=>{ const c=spcCard(r,level); if(!c.name) return; const h=have[c.name];
      if(h){ P.had++; if(base.ownCards&&k==="word"&&c.sentence&&!h[1].sentence&&h[0]>=0){ P.up["decks/"+e[0]+"/cards/"+h[0]+"/sentence"]=c.sentence; h[1].sentence=c.sentence; P.sentences++; } return; }
      c.order=++ord; have[c.name]=[-1,c]; add.push([at++,c]); P.added++; P.cards.push({dk:key,c}); });
    if(fresh) P.up["decks/"+e[0]]=Object.assign({},e[1],{cards:add.map(x=>x[1])}); else add.forEach(([i,c])=>{ P.up["decks/"+e[0]+"/cards/"+i]=c; });
    e[1].cards=C.map(x=>x[1]).concat(add.map(x=>x[1])); });
  if(!u){ rec.decks=D.map(e=>e[1]); P.unit=rec; P.up={}; }
  return P; }

// ── reading ──
function spcCanAsk(){ return typeof ubCanAsk==="function"&&ubCanAsk(); }
function spcSets(pics){ const out=[]; ["pages","cards","backs"].forEach(w=>{ const L=pics.filter(p=>p.way===w), n=w==="pages"?SPC_PAGE_SET:SPC_CARD_SET; for(let i=0;i<L.length;i+=n) out.push(L.slice(i,i+n)); }); return out; }
function spcPick(way,input){
  const S=_spS, files=[...((input&&input.files)||[])].filter(f=>/^image\//i.test(f.type||"")||/\.(jpe?g|png|heic|heif|webp)$/i.test(f.name||"")); if(input) input.value=""; files.sort((a,b)=>(a.lastModified||0)-(b.lastModified||0));   // in the order they were taken: a front, then its back
  if(!S||!momHere()||!files.length) return 0;
  if(!spcCanAsk()){ S.msg="Reading pictures needs Claude turned on. Settings \u25B8 \u2728 AI key. You can type the cards in on the unit instead."; spcRender(); return 0; }
  const room=SPC_MAX_PICS-S.pics.length; if(files.length>room) S.msg="That\u2019s more than "+SPC_MAX_PICS+" pictures. The first "+room+" are in; add the rest after these."; else S.msg="";
  files.slice(0,room).forEach(f=>S.pics.push({id:"p"+(++_spSeq),way,file:f,url:spcUrl(f),st:"wait",seen:0,got:0,err:""}));
  return spcRead(); }
function spcUrl(f){ try{ return URL.createObjectURL(f); }catch(e){ return ""; } }
async function spcRead(){
  const S=_spS; if(!S||S.busy) return 0; S.busy=true; S.step="read"; let sets;
  try{ while((sets=spcSets(S.pics.filter(p=>p.st==="wait"))).length){ await spcReadSet(S,sets[0]); if(_spS!==S) return 0; } } finally{ S.busy=false; }
  spcCheck(S); S.step="check"; spcKeep(S); spcRender(); return S.rows.length; }
async function spcReadSet(S,set){
  set.forEach(p=>{ p.st="reading"; p.err=""; }); spcRender();
  const bad=m=>{ set.forEach(p=>{ p.st="err"; p.err=m; }); };
  try{
    const content=await ubFilesContent(set.map(p=>p.file),[]);
    const res=await kitCapAsk(content.concat([{type:"text",text:spcPrompt(S.level)}]),null,{raw:true,withStop:true,maxTokens:16000});
    if(_spS!==S) return;
    if(res.stop==="max_tokens") return bad("There was too much in these for one go. Try them again one at a time.");
    const R=spcParse(res.text,set);
    set.forEach(p=>{ p.st="ok"; p.seen=R.seen[p.id]||0; p.got=R.rows.filter(r=>r.p===p.id).length; });
    if(!R.rows.length&&!(set[0].way==="pages"&&set.some(p=>p.seen))) return bad("I couldn\u2019t find any cards in this.");   // a chart page with only other levels on it is fine
    S.rows=S.rows.concat(R.rows);
  }catch(e){ const m=String(e&&e.message||e); bad(/declined/i.test(m)?"Claude declined this one. You can type these in instead.":/Couldn.t read/.test(m)?"This file wouldn\u2019t open. Try taking it again.":"This didn\u2019t go through. Check the internet and try again."); } }
function spcRetry(){ const S=_spS; if(!S||S.busy) return; S.pics.forEach(p=>{ if(p.st==="err") p.st="wait"; }); return spcRead(); }
function spcDropBad(){ const S=_spS; if(!S) return; S.pics=S.pics.filter(p=>p.st!=="err"); spcRender(); }

// ── cards still waiting for her, kept on this device ──
function spcKey(l){ return "ha_spc_"+l; }
function spcKeep(S){ try{ const L=S.rows.filter(r=>!r.out); if(L.length) HA_LS.setItem(spcKey(S.level),JSON.stringify(L.map(r=>({k:r.k,n:r.n,t:r.t,s:r.s,l:r.l,v:r.v,b:r.b,ok:r.ok,why:r.why,fine:!!r.fine,keep:!!r.keep})))); else HA_LS.removeItem(spcKey(S.level)); }catch(e){} }
function spcKept(l){ try{ const L=JSON.parse(HA_LS.getItem(spcKey(l))||"[]"); return Array.isArray(L)?L.filter(r=>r&&SPC_DECK[r.k]&&r.t).map(r=>Object.assign(r,{id:"s"+(++_spSeq),p:null})):[]; }catch(e){ return []; } }

// ── her taps on the check page ──
function spcRow(id){ return _spS&&_spS.rows.find(r=>r.id===id); }
function spcAgain(){ const S=_spS; if(!S) return; spcCheck(S); spcKeep(S); spcRender(); }
function spcSet(id,f,v){ const r=spcRow(id); if(!r||!momHere()) return; if(f==="l"){ const n=parseInt(v,10); r.l=n>0&&n<100?n:null; r.lm=true; } else if(f==="t") r.t=spcStr(v,120)||r.t; else if(f==="s") r.s=spcStr(v,400); else if(f==="b") r.b=!!v; if(f==="l"&&r.l!=null&&(r.ok||spcOnlyLesson(r))){ r.ok=true; r.why=""; } spcAgain(); }
function spcFine(id){ const r=spcRow(id); if(!r||!momHere()) return; r.fine=true; r.open=false; spcAgain(); }
function spcCut(id,on){ const r=spcRow(id); if(!r||!momHere()) return; r.cut=!!on; if(!on) r.keep=true; spcAgain(); }
function spcOpenRow(id){ const r=spcRow(id); if(!r) return; r.open=!r.open; spcRender(); }
function spcLessonAll(pid,v){ const S=_spS, n=parseInt(v,10); if(!S||!momHere()||!(n>0)) return; S.rows.forEach(r=>{ if((r.p||"")===pid&&!r.out&&r.l==null){ r.l=n; if(spcOnlyLesson(r)){ r.ok=true; r.why=""; } } }); spcAgain(); }

// ── Add ──
function spcSave(){
  const S=_spS; if(!S||!momHere()||S.saving) return false; const rows=spcGood(S); if(!rows.length) return false;
  const us=(typeof unitStudies!=="undefined"&&unitStudies)||{}, u=us[SPC_UNIT]||null, P=spcPlan(u,S.level,rows);
  const finish=()=>{ S.saving=false; const ids=new Set(rows.map(r=>r.id)); S.rows=S.rows.filter(r=>!ids.has(r.id)); spcKeep(S); S.done={added:P.added,had:P.had,sentences:P.sentences,left:spcLook(S).length,kids:spcCatchUp(S.level,P.cards)}; S.step="done"; spcRender();
    try{ const el=document.getElementById("content"); if(el&&typeof renderUnits==="function"&&typeof curView!=="undefined"&&curView==="units") renderUnits(el); }catch(e){} return true; };
  if(!db||_dryRun()){ S.msg="\u{1F9EA} Dry run: nothing was saved."; spcRender(); return false; }
  S.saving=true; S.msg=""; spcRender(); const fail=()=>{ S.saving=false; S.msg="That didn\u2019t save. Your cards are still here. Check the internet and tap Add again."; spcRender(); return false; };
  if(P.unit){ P.unit.addedTs=Date.now();
    return db.ref("unitStudies/"+SPC_UNIT).transaction(cur=>cur?undefined:(typeof haUnitOut==="function"?haUnitOut(P.unit):P.unit)).then(r=>{ if(!r||!r.committed) return fail(); us[SPC_UNIT]=P.unit; return finish(); }).catch(fail); }
  if(!Object.keys(P.up).length) return finish();
  const up={}; Object.keys(P.up).forEach(k=>{ up["unitStudies/"+SPC_UNIT+"/"+k]=P.up[k]; });
  return db.ref().update(up).then(()=>{ Object.keys(up).forEach(k=>_wrSetLocal(k,up[k])); return finish(); }).catch(fail); }
// A child already on this level gets the cards that just came in, the way enrolling gives them. Their own way of drilling a deck stays.
// Only the cards that came in now: a card Mom once took off a child's list never comes back through here.
function spcCatchUp(level,cards){
  const U=(unitStudies||{})[SPC_UNIT], out=[]; if(!U||!cards||!cards.length) return out;
  const u=Object.assign({},U,{decks:spcList(U.decks).map(e=>Object.assign({},e[1],{cards:cards.filter(x=>x.dk===e[1].key).map(x=>x.c)})).filter(d=>d.cards.length)}), num=f=>+(/\d+/.exec(f||"")||[0])[0], fams=_ustFamilies(u,level);
  Object.keys(u.kidStage||{}).forEach(k=>{ const ks=u.kidStage[k]; if(!ks||ks.stage!==level||!(u.enrolled||{})[k]) return;
    const st=masteryData[k+"_settings"]||{}, was=Object.assign({},st.cat_modes||{}), knows=ks.knows?fams.filter(f=>num(f)<=num(ks.knows)).pop()||"":"", w=_ustApply(u,k,level,knows,ks.subject||"",ks.map||""); if(!w) return;
    Object.keys(w.modes).forEach(d=>{ if(was[d]!=null){ masteryData[k+"_settings"].cat_modes[d]=was[d]; delete w.modes[d]; } });
    if(Object.keys(w.iu).length||Object.keys(w.bu).length){ _ustWrite(SPC_UNIT,k,w,ks); out.push(k); } });
  if(out.length) try{ HA_LS.setItem("ha_mastery",JSON.stringify(masteryData)); }catch(e){}
  return out; }
// The spelling book on a child's schedule, and the lesson they're on: {sk,name,level,at}
function spcBookOf(k){
  const subs=(((typeof currData!=="undefined"&&currData)||{}).subjects||{})[k]||{}; let hit=null;
  Object.keys(subs).forEach(sk=>{ const s=subs[sk]||{}, nm=String(s.display||s.name||sk); if(hit||!/all about spelling|\baas\b/i.test(nm+" "+sk)) return; const m=/([1-7])\D*$/.exec(nm);
    let at=null; try{ at=typeof mastGateChapter==="function"?mastGateChapter(k,sk):null; }catch(e){} hit={sk,name:nm,level:m?+m[1]:0,at:at>100?at%100:at}; });
  return hit; }
function spcStartKid(k){
  const S=_spS, u=(unitStudies||{})[SPC_UNIT]; if(!S||!u||!momHere()||(u.enrolled||{})[k]||!db||_dryRun()) return false; const b=spcBookOf(k); if(!b) return false;
  const fams=_ustFamilies(u,S.level).map(f=>+(/\d+/.exec(f)||[0])[0]), done=b.at>1?fams.filter(n=>n>0&&n<b.at).pop():0, knows=done?"Lesson "+done:"";
  const w=_ustApply(u,k,S.level,knows,b.sk,""); if(!w) return false; const rec={stage:S.level,knows,subject:b.sk,map:"",ts:Date.now()}; _ustWrite(SPC_UNIT,k,w,rec);
  if(!u.enrolled) u.enrolled={}; u.enrolled[k]=true; if(!u.kidStage) u.kidStage={}; u.kidStage[k]=rec; try{ HA_LS.setItem("ha_mastery",JSON.stringify(masteryData)); }catch(e){}
  S.started=(S.started||[]).concat(k); spcRender(); return true; }

// ── the sheet ──
function spcOpen(level,kid){
  if(!momHere()) return false; spcClose(true); let l=+level||0; if(!l&&kid){ const b=spcBookOf(kid); if(b) l=b.level; }
  _spS={level:0,kid:kid||"",step:"level",way:"",pics:[],rows:[],dup:0,msg:"",busy:false};
  const ov=document.createElement("div"); ov.id="spc-sheet"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label","Add my spelling cards");
  ov.style.cssText="position:fixed;inset:0;z-index:10045;background:#faf8f5;font-family:'DM Sans',sans-serif;color:#1f2937"; ov.style.overflowY="auto";
  document.body.appendChild(ov); if(l>=1&&l<=7) spcLevel(l); else spcRender(); return true; }
function spcClose(quiet){ const S=_spS; if(S&&!quiet&&S.busy&&typeof confirm==="function"&&!confirm("Your pictures are still being read. Close anyway?")) return; if(S) S.pics.forEach(p=>{ try{ if(p.url) URL.revokeObjectURL(p.url); }catch(e){} }); ["spc-big","spc-sheet"].forEach(i=>{ const e=document.getElementById(i); if(e) e.remove(); }); _spS=null; }
function spcLevel(l){ const S=_spS; if(!S) return; S.level=l; S.pics=[]; S.rows=spcKept(l); S.dup=0; S.msg=""; if(S.rows.length){ spcCheck(S); S.step="check"; S.kept=true; } else S.step="way"; spcRender(); }
function spcGo(step,way){ const S=_spS; if(!S) return; S.step=step; if(way!=null) S.way=way; S.msg=""; spcRender(); const e=document.getElementById("spc-sheet"); if(e) e.scrollTop=0; }
function spcBig(id){ const p=_spS&&_spS.pics.find(x=>x.id===id); if(!p||!p.url) return; const o=document.createElement("div"); o.id="spc-big"; o.style.cssText="position:fixed;inset:0;z-index:10046;background:rgba(0,0,0,.9)"; o.style.overflow="auto"; o.onclick=()=>o.remove(); o.innerHTML='<img alt="Your picture, larger" src="'+spcEsc(p.url)+'" style="display:block;width:100%;min-width:760px;max-width:1200px;margin:auto">'; document.body.appendChild(o); }
function spcHas(l){ const u=((typeof unitStudies!=="undefined"&&unitStudies)||{})[SPC_UNIT]; return u?spcList(u.decks).reduce((s,e)=>s+spcList(e[1].cards).filter(c=>c[1].stage===l).length,0):0; }
const spcB=(t,on,main,x)=>'<button type="button" onclick="'+on+'" '+(x||"")+' style="min-height:44px;padding:10px 16px;border-radius:12px;border:1.5px solid '+(main?"#2d6a4f":"#d6d3cd")+';background:'+(main?"#2d6a4f":"#fff")+';color:'+(main?"#fff":"#1f2937")+';font-size:15px;font-weight:700;cursor:pointer;font-family:inherit">'+t+'</button>';
const spcFile=(t,way,main)=>'<label style="display:inline-block;box-sizing:border-box;min-height:44px;padding:11px 16px;border-radius:12px;border:1.5px solid #2d6a4f;background:'+(main?"#2d6a4f":"#fff")+';color:'+(main?"#fff":"#2d6a4f")+';font-size:15px;font-weight:700;cursor:pointer"><input type="file" accept="image/*" multiple onchange="spcPick(\''+way+'\',this)" style="display:none">'+t+'</label>';
const spcH=t=>'<div style="font-family:\'Fraunces\',serif;font-size:22px;font-weight:700;line-height:1.25;margin:0 0 6px">'+t+'</div>', spcP=t=>'<div style="font-size:14px;line-height:1.5;color:#4b5563;margin:0 0 12px">'+t+'</div>';
const spcBox=(h,c)=>'<div style="background:#fff;border:1.5px solid '+(c||"#e7e2da")+';border-radius:14px;padding:13px 14px;margin-bottom:11px">'+h+'</div>';
function spcRender(){ const el=(typeof document!=="undefined")&&document.getElementById("spc-sheet"); if(!el||!_spS) return; const draw=()=>{ el.innerHTML=spcHTML(_spS); }; if(typeof keepScroll==="function") keepScroll("#spc-sheet",draw); else draw(); }
function spcHTML(S){
  const back=S.step==="way"?"level":S.step==="guide"&&!S.rows.length?"way":"";
  let h='<div style="max-width:640px;margin:0 auto;padding:12px 16px 60px;box-sizing:border-box"><div style="display:flex;align-items:center;justify-content:space-between;min-height:44px;margin-bottom:8px">'+
    (back?'<button type="button" onclick="spcGo(\''+back+'\')" style="border:none;background:none;font:inherit;font-size:15px;font-weight:700;color:#4b5563;min-height:44px;padding:0 10px 0 0;cursor:pointer">\u2190 Back</button>':'<span style="font-size:14px;font-weight:700;color:#6b7280">\u{1F4D8} All About Spelling'+(S.level?' \u00B7 Level '+S.level:'')+'</span>')+
    '<button type="button" onclick="spcClose()" aria-label="Close" style="border:none;background:none;font-size:22px;min-width:44px;min-height:44px;cursor:pointer;color:#6b7280">\u2715</button></div>';
  if(S.msg) h+='<div role="status" style="background:#fffbeb;border:1.5px solid #fcd34d;border-radius:12px;padding:10px 13px;font-size:14px;line-height:1.45;color:#92400e;margin-bottom:11px">'+spcEsc(S.msg)+'</div>';
  h+=({level:spcLevelHTML,way:spcWayHTML,guide:spcGuideHTML,read:spcReadHTML,check:spcCheckHTML,done:spcDoneHTML}[S.step]||spcLevelHTML)(S);
  return h+'</div>'; }
function spcLevelHTML(S){
  let h=spcH("Which level are you using?")+spcP("Your pictures become practice cards that open as your child reaches each lesson. They stay in your family\u2019s app.");
  for(let l=1;l<=7;l++){ const n=spcHas(l), w=spcKept(l).length; h+='<button type="button" onclick="spcLevel('+l+')" style="display:flex;width:100%;box-sizing:border-box;align-items:center;justify-content:space-between;gap:10px;min-height:52px;padding:10px 15px;margin-bottom:8px;border-radius:13px;border:1.5px solid #e7e2da;background:#fff;font:inherit;font-size:16px;font-weight:700;color:#1f2937;cursor:pointer;text-align:left"><span>Level '+l+'</span><span style="font-size:13px;font-weight:600;color:'+(w?"#b45309":"#6b7280")+'">'+(w?spcPl(w,"card")+' waiting for you':n?spcPl(n,"card")+' in':'')+'</span></button>'; }
  return h; }
function spcWayHTML(S){ const b=spcBook(S.level), n=spcHas(S.level);
  return (spcCanAsk()?"":spcBox('<div style="font-size:14px;line-height:1.5"><b>Turn Claude on first.</b> It reads the pictures. Go to Settings \u25B8 \u2728 AI key, then come back here.</div>',"#fcd34d"))+(n?spcBox('<div style="font-size:14px;line-height:1.5"><b>Level '+S.level+' has '+spcPl(n,"card")+' already.</b> Anything you add is checked against them, so nothing comes in twice.</div>'):"")+
    spcH("Look at the word list in the back of your teacher\u2019s manual.")+
    spcP((b.words?"It starts around <b>page "+b.words+"</b>"+(b.old?" in the older edition":" in the Color Edition")+". If yours is different, find the list of words taught in the Contents.":"Find the list of words taught in the Contents."))+
    '<div style="font-size:16px;font-weight:700;margin:14px 0 9px">Is there a lesson or step number with each word?</div><div style="display:flex;gap:9px;flex-wrap:wrap">'+spcB("Yes, there is","spcGo('guide','pages')",true)+spcB("No, or I\u2019m not sure","spcGo('guide','cards')")+'</div>'+
    '<div style="font-size:13px;color:#6b7280;line-height:1.5;margin-top:13px">With numbers, about 10 pictures of the book do nearly the whole level. Without them, we\u2019ll use the cards, about 30 to 45 pictures.</div>'; }
function spcStep(n,t,s){ return '<div style="display:flex;gap:12px;align-items:flex-start;padding:9px 0;border-top:'+(n>1?"1px solid #f0ece5":"none")+'"><span style="flex:0 0 28px;height:28px;border-radius:50%;background:#e3f0e8;color:#2d6a4f;font-weight:800;text-align:center;line-height:28px;font-size:14px">'+n+'</span><div style="flex:1"><div style="font-size:15px;font-weight:700;line-height:1.35">'+t+'</div><div style="font-size:13.5px;color:#4b5563;line-height:1.5">'+s+'</div></div></div>'; }
const SPC_TIP='<div style="font-size:13.5px;line-height:1.5;color:#4b5563"><b style="color:#1f2937">Take them all first,</b> with your phone\u2019s camera. Then tap the green button and choose them together. Lay things flat by a window, and stand so your shadow stays off.</div>';
function spcGuideHTML(S){ return (S.rows.length?'<div style="margin-bottom:12px">'+spcB("\u2190 Back to my "+spcPl(S.rows.filter(r=>!r.out).length,"card"),"spcAgain2()")+'</div>':"")+spcGuideBody(S); }
function spcGuideBody(S){ const b=spcBook(S.level), pg=n=>n?"Starts around page "+n+". ":""; let n=0, h;
  if(S.way==="pages"){
    h=spcH("Photograph these pages")+spcP("One page to a picture, with the whole page showing."+(b.old?"":" Page numbers are for the Color Edition."));
    h+=spcBox(spcStep(++n,"The list of words taught",pg(b.words)+"Every page of it.")+(S.level>1?spcStep(++n,"The list of Rule Breakers",pg(b.breakers)+"Words that don\u2019t follow the rules."+(b.breakers?"":" Skip it if your book has none.")):"")+
      spcStep(++n,"The chart of letter sounds",pg(b.sounds)+"Every page. "+(b.old?"":"It covers all the levels, and the app keeps only Level "+S.level+"."))+
      spcStep(++n,"The list of spelling rules",pg(b.rules)+(b.rules?"Every page.":"Skip it if your book has none.")))+spcBox(SPC_TIP,"#cfe3d7")+spcFile("\u{1F4F7} Choose my pictures","pages",true);
    return h+'<div style="font-size:13px;color:#6b7280;line-height:1.5;margin-top:13px">Some word cards also have a sentence on them, and this list won\u2019t. You can add those cards any time.</div>'; }
  h=spcH("Photograph your cards")+spcP("Only the new Level "+S.level+" cards. Skip dividers and review cards from earlier levels.");
  h+=spcBox('<div style="font-size:16px;font-weight:800;margin-bottom:3px"><span style="display:inline-block;width:13px;height:13px;border-radius:4px;background:#3a8c54;margin-right:7px"></span>Green word cards</div>'+spcStep(++n,"Lay out 8: two across, four down","Leave a little space between them, and keep your fingers clear so each lesson number shows.")+spcStep(++n,"Take one picture. Swap in the next 8.","Fronts only. The order doesn\u2019t matter.")+'<div style="margin-top:9px">'+spcFile("\u{1F4F7} Choose word card pictures","cards",true)+'</div>');
  n=0; h+=spcBox('<div style="font-size:16px;font-weight:800;margin-bottom:3px"><span style="display:inline-block;width:13px;height:13px;border-radius:4px;background:#f0be28;margin-right:5px"></span><span style="display:inline-block;width:13px;height:13px;border-radius:4px;background:#3264af;margin-right:7px"></span>Yellow and blue cards</div>'+spcStep(++n,"Lay out 8 and take a picture of the fronts","These are the letter sounds and the rules. Add any red card that lists more than one spelling.")+spcStep(++n,"Turn each one over where it is. Take the backs.","Same places, so the app can match front to back.")+'<div style="margin-top:9px">'+spcFile("\u{1F4F7} Choose yellow and blue pictures","backs",false)+'</div>');
  return h+spcBox(SPC_TIP,"#cfe3d7")+'<div style="font-size:13px;color:#6b7280;line-height:1.5">You don\u2019t have to do the whole level today. A few lessons at a time works.</div>'; }
function spcBadPics(S){ const bad=S.pics.filter(p=>p.st==="err"); if(!bad.length) return ""; const m=[...new Set(bad.map(p=>p.err))];
  return spcBox('<div style="font-size:15px;font-weight:700;margin-bottom:4px">'+spcPl(bad.length,"picture")+' didn\u2019t get read</div><div style="font-size:14px;color:#4b5563;line-height:1.5;margin-bottom:8px">'+m.map(spcEsc).join(" ")+'</div><div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:9px">'+bad.map(p=>spcThumb(p,64)).join("")+'</div>'+(S.busy?"":'<div style="display:flex;gap:8px;flex-wrap:wrap">'+spcB("Try again","spcRetry()",true)+spcB("Go on without "+(bad.length>1?"them":"it"),"spcDropBad()")+'</div>'),"#fcd34d"); }
function spcThumb(p,w){ return p&&p.url?'<button type="button" onclick="spcBig(\''+p.id+'\')" aria-label="See your picture larger" style="border:none;padding:0;background:none;cursor:zoom-in;flex:0 0 auto'+(typeof w==="number"?"":";display:block;width:100%")+'"><img alt="Your picture" src="'+spcEsc(p.url)+'" style="display:block;width:'+w+(typeof w==="number"?"px":"")+';border-radius:9px;border:1px solid #d6d3cd"></button>':""; }
function spcReadHTML(S){ const T=S.pics.length, d=S.pics.filter(p=>p.st==="ok"||p.st==="err").length;
  return spcH("Reading your pictures")+spcP("Picture "+Math.min(T,d+1)+" of "+T+". "+(S.rows.length?spcPl(S.rows.length,"card")+" so far. ":"")+"Keep this page open.")+'<div role="progressbar" aria-valuemin="0" aria-valuemax="'+T+'" aria-valuenow="'+d+'" style="height:10px;border-radius:6px;background:#e7e2da;overflow:hidden;margin-bottom:14px"><div style="height:100%;width:'+Math.round(d/T*100)+'%;background:#2d6a4f"></div></div><div style="display:flex;gap:7px;flex-wrap:wrap">'+S.pics.map(p=>'<span style="opacity:'+(p.st==="ok"?1:.45)+'">'+spcThumb(p,64)+'</span>').join("")+'</div>'; }
function spcLessonSel(S,cur,on){ const max=spcBook(S.level).n||50; let o='<option value="">Lesson?</option>'; for(let i=1;i<=max;i++) o+='<option value="'+i+'"'+(cur===i?" selected":"")+'>Lesson '+i+'</option>'; return '<select aria-label="Lesson" onchange="'+on+'" style="min-height:44px;padding:6px 8px;border-radius:10px;border:1.5px solid '+(cur?"#d6d3cd":"#f59e0b")+';font:inherit;font-size:16px;background:#fff">'+o+'</select>'; }
function spcRowEdit(S,r){ const inp='min-height:44px;box-sizing:border-box;padding:6px 10px;border-radius:10px;border:1.5px solid #d6d3cd;font:inherit;font-size:16px;background:#fff';
  return '<div data-spc-row="'+r.id+'" style="border-top:1px solid #f0ece5;padding:10px 0">'+(r.q&&r.q.length?'<div style="font-size:13.5px;font-weight:600;color:#92400e;line-height:1.4;margin-bottom:6px">'+r.q.map(spcEsc).join(" ")+'</div>':"")+
    '<div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center"><input aria-label="'+(r.k==="word"?"Word":"Front")+'" value="'+spcEsc(r.t)+'" onchange="spcSet(\''+r.id+'\',\'t\',this.value)" style="'+inp+';flex:1 1 130px;min-width:0;font-weight:700">'+spcLessonSel(S,r.l,"spcSet('"+r.id+"','l',this.value)")+'</div>'+
    (r.k!=="word"||r.s||r.open?'<input aria-label="'+(r.k==="word"?"Sentence":"Back")+'" placeholder="'+(r.k==="word"?"Sentence on the card, if it has one":"What the back says")+'" value="'+spcEsc(r.s)+'" onchange="spcSet(\''+r.id+'\',\'s\',this.value)" style="'+inp+';width:100%;margin-top:7px">':"")+
    (r.k==="word"&&(r.open||!r.ok&&!spcOnlyLesson(r))?'<label style="display:flex;align-items:center;gap:8px;min-height:44px;font-size:14px;font-weight:600"><input type="checkbox" '+(r.b?"checked ":"")+'onchange="spcSet(\''+r.id+'\',\'b\',this.checked)" style="width:20px;height:20px"> Rule Breaker</label>':"")+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:7px">'+(r.l!=null?spcB("\u2713 Looks right","spcFine('"+r.id+"')",r.q&&r.q.length>0):"")+spcB("Leave it out","spcCut('"+r.id+"',1)")+'</div></div>'; }
function spcRowLine(r){ return '<button type="button" onclick="spcOpenRow(\''+r.id+'\')" title="Change this one" style="display:block;width:100%;text-align:left;border:none;border-top:1px solid #f0ece5;background:none;font:inherit;padding:7px 0;min-height:36px;cursor:pointer;color:inherit"><span style="display:flex;gap:2px 8px;align-items:baseline;flex-wrap:wrap"><b style="font-size:16px">'+spcEsc(r.t)+'</b>'+(r.b?'<span style="font-size:11.5px;font-weight:700;color:#9a3412;background:#ffedd5;border-radius:7px;padding:1px 7px">Rule Breaker</span>':"")+'<span style="margin-left:auto;font-size:13px;color:#6b7280;white-space:nowrap">Lesson '+r.l+'</span></span>'+(r.s?'<span style="display:block;font-size:13px;color:#4b5563;line-height:1.4">'+spcEsc(r.s)+'</span>':"")+'</button>'; }
function spcCheckHTML(S){
  const look=spcLook(S), good=spcGood(S), out=S.rows.filter(r=>r.out), gaps=spcGaps(S), sh=spcShort(S), byPic=(L)=>{ const m=new Map(); L.forEach(r=>{ const k=r.p||""; if(!m.has(k)) m.set(k,[]); m.get(k).push(r); }); return m; };
  if(!S.rows.length) return spcBadPics(S)+spcH("No cards came through")+spcP("Try a closer picture in brighter light.")+spcB("Take them again","spcGo('guide')",true);
  if(S.noLesson) return spcBadPics(S)+spcH("This list has no lesson numbers")+spcP("The words came through fine, but I can\u2019t tell which lesson each one is from, and I won\u2019t guess. The cards show it.")+'<div style="display:flex;gap:9px;flex-wrap:wrap">'+spcB("Use my cards instead","spcUseCards()",true)+'</div>';
  let h=spcBadPics(S)+spcH(look.length?spcPl(good.length,"card")+" read, "+look.length+" to look at":"All "+spcPl(good.length,"card")+" read")+spcP(look.length?"Start with "+(look.length>1?"these":"this one")+". Nothing goes to your child until you tap Add.":"Look them over beside your pictures. Nothing goes to your child until you tap Add.");
  if(S.kept&&!S.pics.length) h+=spcBox('<div style="font-size:14px;line-height:1.5">These are from last time. The pictures aren\u2019t kept, so check them against your cards.</div>');
  if(S.pics.some(p=>p.way==="cards")&&!S.pics.some(p=>p.way==="backs")) h+=spcBox('<div style="font-size:14.5px;line-height:1.5;margin-bottom:9px"><b>Next, the yellow and blue cards.</b> Pictures of the fronts, then each one turned over in place.</div>'+spcFile("\u{1F4F7} Choose yellow and blue pictures","backs",false),"#cfe3d7");
  byPic(look).forEach((L,pid)=>{ const p=S.pics.find(x=>x.id===pid), no=L.filter(r=>r.l==null);
    h+=spcBox((p?spcThumb(p,"100%"):"")+(no.length>1?'<div style="display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:10px 0;font-size:14.5px;font-weight:700"><span>'+no.length+' here show no lesson. All the same one?</span>'+spcLessonSel(S,null,"spcLessonAll('"+pid+"',this.value)")+'</div>':"")+L.map(r=>spcRowEdit(S,r)).join(""),"#fcd34d"); });
  if(sh.length) h+=spcBox('<div style="font-size:14.5px;font-weight:700;margin-bottom:6px">'+(sh.length>1?"Some pictures have":"One picture has")+' a card I couldn\u2019t read at all</div><div style="display:flex;gap:7px;flex-wrap:wrap">'+sh.map(x=>spcThumb(x.p,90)).join("")+'</div>',"#fcd34d");
  if(gaps.length) h+=spcBox('<div style="font-size:14.5px;line-height:1.5"><b>'+(gaps.length>1?"Word cards ":"Word card ")+gaps.join(", ")+'</b> '+(gaps.length>1?"aren\u2019t":"isn\u2019t")+' in your pictures. Add one more picture if you have '+(gaps.length>1?"them":"it")+'.</div><div style="margin-top:9px">'+spcFile("\u{1F4F7} Add pictures","cards",false)+'</div>');
  if(good.length){ h+='<div style="font-size:16px;font-weight:800;margin:18px 0 8px">Read and ready</div>';
    byPic(good).forEach((L,pid)=>{ const p=S.pics.find(x=>x.id===pid), wide=L.length>12; h+=spcBox('<div style="display:'+(wide?"block":"flex")+';gap:12px;align-items:flex-start">'+(p?spcThumb(p,wide?"100%":118):"")+'<div style="flex:1;min-width:0">'+L.map(r=>r.open?spcRowEdit(S,r):spcRowLine(r)).join("")+'</div></div>'); }); }
  if(out.length) h+='<details style="margin:4px 0 14px"><summary style="font-size:14px;font-weight:700;color:#4b5563;min-height:44px;line-height:44px;cursor:pointer">'+spcPl(out.length,"card")+' left out</summary>'+spcBox(out.map(r=>'<div style="display:flex;align-items:center;gap:10px;border-top:1px solid #f0ece5;padding:6px 0;font-size:14px"><span style="flex:1"><b>'+spcEsc(r.t)+'</b> <span style="color:#6b7280">'+spcEsc(r.out)+'</span></span>'+spcB("Put back","spcCut('"+r.id+"',0)")+'</div>').join(""))+'</details>';
  if(S.dup) h+='<div style="font-size:13px;color:#6b7280;margin-bottom:10px">'+spcPl(S.dup,"card")+' showed up twice and went in once.</div>';
  h+='<div style="position:sticky;bottom:0;background:#faf8f5;padding:12px 0 14px;border-top:1px solid #e7e2da;display:flex;gap:9px;align-items:center;flex-wrap:wrap">'+(good.length?spcB(S.saving?"Adding\u2026":"They look right, add "+good.length,"spcSave()",true,S.saving?"disabled":""):"")+(look.length&&good.length?'<span style="font-size:13px;color:#92400e;font-weight:600">'+look.length+' will wait here for you</span>':"")+'<span style="flex:1"></span>'+(S.saving?"":'<button type="button" onclick="spcGo(\'guide\',_spS.way||\'cards\')" style="border:none;background:none;font:inherit;font-size:14px;font-weight:700;color:#2d6a4f;min-height:44px;cursor:pointer">Add more pictures</button>')+'</div>';
  return h; }
function spcDoneHTML(S){ const D=S.done||{}, u=(unitStudies||{})[SPC_UNIT]||{}, roster=(typeof ROSTER!=="undefined"?ROSTER:[]), nm=k=>spcEsc(typeof cap==="function"?cap(k):k);
  const can=roster.filter(k=>!(u.enrolled||{})[k]).map(k=>({k,b:spcBookOf(k)})).filter(x=>x.b&&(!x.b.level||x.b.level===S.level)), st=S.started||[];
  let h=spcH("\u2713 "+(D.added?spcPl(D.added,"card")+" added to Level "+S.level:"Level "+S.level+" is up to date"))+spcP([D.had?spcPl(D.had,"card")+" "+(D.had>1?"were":"was")+" already there.":"",D.sentences?spcPl(D.sentences,"sentence")+" added.":"",(D.kids||[]).length?(D.kids.map(nm).join(" and "))+" will get them lesson by lesson.":""].filter(Boolean).join(" "));
  if(D.left) h+=spcBox('<div style="font-size:15px;font-weight:700;margin-bottom:7px">'+spcPl(D.left,"card")+' still need'+(D.left===1?"s":"")+' you</div>'+spcB("Look at "+(D.left>1?"them":"it"),"spcAgain2()",true),"#fcd34d");
  if(st.length) h+=spcBox('<div style="font-size:15px;line-height:1.5">'+st.map(k=>"<b>"+nm(k)+"</b> is on Level "+S.level+". Cards open with each lesson in the spelling book.").join("<br>")+'</div>',"#cfe3d7");
  if(can.length) h+=spcBox('<div style="font-size:16px;font-weight:800;margin-bottom:4px">Who\u2019s on Level '+S.level+'?</div><div style="font-size:14px;color:#4b5563;line-height:1.5;margin-bottom:9px">Cards open as they reach each lesson in their spelling book.</div><div style="display:flex;gap:8px;flex-wrap:wrap">'+can.map(x=>spcB("Start "+nm(x.k)+(x.b.at?", now on Lesson "+x.b.at:""),"spcStartKid('"+spcEsc(x.k)+"')",true)).join("")+'</div>');
  else if(!st.length&&!Object.keys(u.enrolled||{}).length) h+=spcBox('<div style="font-size:14.5px;line-height:1.5">To have cards open lesson by lesson, add your child\u2019s spelling book on the Curriculum page. Then start them on the Units page.</div>');
  return h+'<div style="display:flex;gap:9px;flex-wrap:wrap">'+spcB("Done","spcClose()",!can.length&&!D.left)+spcB("Add more pictures","spcGo('guide',_spS.way||'cards')")+'</div>'; }
function spcUseCards(){ const S=_spS; if(!S) return; S.rows=S.rows.filter(r=>r.l!=null); S.pics=S.pics.filter(p=>p.way!=="pages"); spcKeep(S); spcGo("guide","cards"); }
function spcAgain2(){ const S=_spS; if(!S) return; spcCheck(S); S.step="check"; spcRender(); }
// SPELLPHOTO_END
// ── end of spellphoto.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_spellphoto=true;

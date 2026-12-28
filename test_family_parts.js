/*
 * Node tests — 🧩 FAMPARTS: which parts of the app a family has. Adrienne 2026-12-27: "There should also be settings on which I could click for
 * a new family. Maybe they don't have access to household. Maybe they don't have access to notebooks … those would not be asked and those would
 * not be set up."
 *   · Howe, DeWalt, Burris, the class site → partOn is true for everything, the database is handed back untouched, no hook is laid.
 *   · The home edition with no record → everything on. With a record → only what it says; a key it leaves out is off.
 *   · An off part: reads come back empty, saves do nothing, one save over several places keeps the open ones, nothing saved is erased.
 *   · The menus, the pages Mom can switch, the curriculum rows and this week's cards follow the record.
 *   · The first sign-in on a device brings the record with the family; a change is followed at once and never restarts a page in use.
 * The lock itself (database rules) is tested on Firebase's own local copy in howe-academy-service/families.      run: node test_family_parts.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0;
const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  "+JSON.stringify(x).slice(0,400):"")); } };
const cut=(s,a,b)=>{ const i=s.indexOf(a), j=s.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return s.slice(i,j+b.length); };
const BLOCK=cut(src,"// FAMPARTS_START","// FAMPARTS_END"), SITE=cut(src,"// HOMESITE_START","// HOMESITE_END");
const line=a=>{ const i=src.indexOf(a); if(i<0) throw new Error("missing "+a); return src.slice(i,src.indexOf("\n",i)); };

// A small database with the same shape as the real library's: ref() hands out a new object each time, child() and set() live on it.
function DB(tree){ const w=[], L=[]; const P=p=>String(p||"").split("/").filter(Boolean);
  const get=ps=>{ let n=tree; for(const k of ps){ if(n==null||typeof n!=="object") return null; n=n[k]; } return n===undefined?null:n; };
  const put=(ps,v)=>{ w.push(ps.join("/")); let n=tree; ps.slice(0,-1).forEach(k=>{ n=n[k]=(n[k]&&typeof n[k]==="object")?n[k]:{}; }); if(v===null) delete n[ps[ps.length-1]]; else n[ps[ps.length-1]]=v; L.forEach(l=>{ if(l.p[0]===ps[0]) l.cb({val:()=>get(l.p)}); }); };
  class Ref{ constructor(ps){ this.ps=ps; this.key=ps[ps.length-1]||null; } child(p){ return new Ref(this.ps.concat(P(p))); } set(v){ put(this.ps,v); return Promise.resolve(); } remove(){ return this.set(null); }
    update(o){ Object.keys(o).forEach(k=>put(this.ps.concat(P(k)),o[k])); return Promise.resolve(); } push(v){ const r=new Ref(this.ps.concat("k"+w.length)); if(v!==undefined) put(r.ps,v); r.then=f=>Promise.resolve().then(()=>f&&f(r)); return r; }   // as the real library: its push never goes through child() or set()
   
    once(){ return Promise.resolve({val:()=>get(this.ps)}); } on(t,cb){ L.push({p:this.ps,cb}); cb({val:()=>get(this.ps)}); return cb; } transaction(fn){ const v=fn(get(this.ps)); put(this.ps,v); return Promise.resolve({committed:true,snapshot:{val:()=>v}}); } }
  return {tree,w,ref(p){ return new Ref(P(p)); }}; }
function app(family,extra){ const ctx=Object.assign({ window:{HA_FAMILY:family}, console, setTimeout, clearTimeout, JSON, Promise }, extra||{}); ctx.window.window=ctx.window; vm.createContext(ctx); vm.runInContext(BLOCK,ctx); ctx.run=s=>vm.runInContext(s,ctx); return ctx; }
const KEYS=["curriculum","drills","notebooks","units","activities","chores","meals","holidays","health","trips","garden"];
const HOME=p=>({edition:"home",homeRemembered:true,familyId:"fam-abc234",dbUrl:"https://fam-abc234.firebaseio.com",parts:p||null});
const only=(...k)=>{ const o={}; KEYS.forEach(x=>o[x]=k.includes(x)); return o; };

(async()=>{
console.log("── the record ──");
for(const [n,f] of [["Howe",{familyId:"howe"}],["DeWalt",{familyId:"dewalt",parts:only()}],["Burris",{familyId:"burris"}],["the class site",{edition:"envirothon"}],["no family file",undefined]]){
  const a=app(f), d=DB({}), r=d.ref; ok(n+" → every part on, the database is handed back untouched, no hook laid", a.run("partsList().length")===11&&(a.d=d,a.run("famPartsDb(d)"))===d&&d.ref===r&&a.run("famPartsHooks()")===false);
}
{ const a=app(HOME(null)); ok("home edition, no record → everything on, nothing new", a.run("partsList().length")===11&&a.run("partNew('meals')")===false); }
{ const a=app(HOME({drills:true,meals:"yes",chores:1})); ok("only a real true is on; a key left out is off", a.run("partsList().join()")==="drills"); ok("a word that is not a part is never off", a.run("partOn('schedule')")===true); }
{ const a=app(HOME(Object.assign(only("drills","meals"),{since:{meals:5}})),{svyFam:null}); ok("switched on later → new to start; on from the first day → not", a.run("partNew('meals')")===true&&a.run("partNew('drills')")===false);
  a.svyFam={plan:{part:{meals:{st:"on"}}}}; ok("…until their set-up plan has it", a.run("partNew('meals')")===false); }
{ const N=JSON.parse(app({}).run("JSON.stringify(PART_NODES)")), f=Object.keys(N).sort().map(n=>n+"="+N[n].slice().sort().join("+")).join(" ");
  ok("the list of places is the lock's own (the Add a family page's test holds the same fingerprint)", require("crypto").createHash("sha1").update(f).digest("hex")==="bc450dbb757ee0b0d34a4f802b7881db9a8c13d4"); }
ok("the 11 keys are the contract's", app({}).run("PART_KEYS.join()")===KEYS.join());

console.log("── the database with parts closed ──");
{ const d=DB({kitchen:{meals:{a:1}},bank:{k:5},mastery:{x:1},unitStudies:{u:1},parts:only("drills")}), before=JSON.stringify(d.tree), a=app(HOME(only("drills")),{d}); a.run("famPartsDb(d)");
  const v=async p=>(await d.ref(p).once("value")).val();
  ok("an open place reads as always, a closed one reads empty", (await v("bank/k"))===5&&(await v("kitchen"))===null&&(await v("kitchen/meals/a"))===null);
  ok("closed however it is reached: child of a child, child of the top, a leading slash", (await d.ref("kitchen").child("meals").child("a").once("value")).val()===null&&(await d.ref().child("kitchen/meals").once("value")).val()===null&&(await v("/kitchen/meals"))===null);
  let heard="no"; d.ref("kitchen/meals").on("value",s=>{ heard=s.val(); }); ok("a listener on it hears empty, so a page settles", heard===null);
  let cb=0; await d.ref("kitchen/meals/a").set(9,()=>cb++); await d.ref("kitchen").update({x:1}); await d.ref("kitchen/meals").remove(); const pk=d.ref("kitchen/plan").push({z:1}).key; d.ref("kitchen/plan").push().set(4); const t=await d.ref("kitchen/n").transaction(x=>(x||0)+1);
  await new Promise(r=>setTimeout(r,5));
  ok("set, update, remove, push and a count-up change nothing and still answer", JSON.stringify(d.tree)===before&&d.w.length===0&&cb===1&&t.committed===false&&!!pk, d.w);
  await d.ref().update({"kitchen/plan/x":1,"/laundry/l":{a:1},"bank/k":6}); ok("one save over several places: the open ones are kept", d.tree.bank.k===6&&d.w.join()==="bank/k"&&!d.tree.laundry, d.w);
  await d.ref().update({"kitchen/plan/x":1}); ok("…and with nothing open left it is not sent at all", d.w.length===1);
  ok("shared data stays open while one of its parts is on", (await v("mastery/x"))===1&&(await v("unitStudies/u"))===1);
  a.window.HA_FAMILY.parts=only("meals"); ok("a change is followed at once: meals opens with all that was saved, drills closes", (await v("kitchen/meals/a"))===1&&(await v("mastery"))===null);
  a.window.HA_FAMILY.parts=null; ok("no record any more → all open", (await v("mastery/x"))===1); const r=d.ref; a.run("famPartsDb(d)"); ok("closed once, not twice", d.ref===r);
}
{ const nodes=Object.keys(app({}).run("PART_NODES")), used=nodes.filter(n=>!new RegExp('["\'`/]'+n+'["\'`/]').test(src)&&!fs.readdirSync(__dirname).some(f=>/\.js$/.test(f)&&!/^(test_|vendor-)/.test(f)&&new RegExp('["\'`/]'+n+'["\'`/]').test(fs.readFileSync(path.join(__dirname,f),"utf8"))));
  ok("every place in the list is one the app really uses", used.length===0, used);
  ok("nothing the whole app stands on is in it", ["settings","config","calendar","bank","archive","archiveCore","messages","routineLog","students","notebookSettings","curriculum","week","momday","dadday","parts"].every(n=>nodes.indexOf(n)<0)); }

console.log("── menus, rows and this week's cards ──");
{ const PAGES0=line("const PAGE_KEYS=")+"\n"+cut(src,"const AREA_KEYS=","let PAGES=(function(){"); // the app's own lists and questions
  const mk=(rec,saved)=>{ const ctx={HA_LS:{getItem:k=>saved&&k==="ha_pages"?JSON.stringify(saved):null,setItem(){}},HA_IS_HOWE:false,document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}}},db:null,momHere:()=>true};
    const a=app(HOME(rec),ctx); a.run(PAGES0.replace(/let PAGES=\(function\(\)\{$/,"")+"\nconst PAGE_LABEL={}; let PAGES=Object.assign({},PAGE_DEFAULT,"+JSON.stringify(saved||{})+");\n"+line("function pageOn(k)")+"\nfunction pagesApply(){}\nlet asked=[]; function pagesToggle(k){ asked.push(k); }\nfunction renderPagesCard(){ return PAGE_KEYS.join(); }\n"
      +"const MP_SCHOOL=['notebook','mastery','units','curriculum','settings','history','wins','scores','mhq'];\nfunction mpSchoolRow(){ return MP_SCHOOL.map(t=>'<button onclick=\"mpSchoolOpen(\\''+t+'\\')\" x>'+t+'</button>').join(''); }\nlet lastT='mastery', went=null; function mpSchoolLast(){ return lastT; } function mpSchoolOpen(t){ went=t; }\n"
      +"let seen=null; function currOnValue(v){ seen=v; } function famDefs(){ return {f:1}; } function retrWeek(){ return {mon:'drill'}; } function retrWeek2(){ return {}; } function retrWeek3(){ return {}; }\n"
      +"const MDW_IDS=['chores','ongoing','todo','shop','laundry'], MDW_DEFAULT=[['chores','ongoing'],['todo','shop'],['laundry']]; function mdwCols(){ return MDW_DEFAULT.map(c=>c.slice()); } function mdwIsDefault(){ return true; }\nfunction ssLayout(w,h){ return h; } function calDaySheetHTML(i,L){ return L; } function dsRetime(t){ return t; } let shown=null; function showTab(t){ shown=t; } function mdCardKidsToday(){ return ''; } function renderMomHQ(){}");
    a.run("window.retrWeek=retrWeek; famPartsHooks()"); return a; };
  let a=mk(null); ok("no record: a page the family has not switched on stays off, as today", a.run("pageOn('notebook')")===false&&a.run("areaOn('kitchen')")===true&&a.run("areaOn('garden')")===false&&a.run("renderPagesCard().split(',').length")===10&&a.run("mdwIsDefault()")===true);
  a=mk(only("notebooks","garden")); ok("a part she turned on shows its page without another tap", a.run("pageOn('notebook')")===true&&a.run("areaOn('garden')")===true&&a.run("areaOn('school')")===true);
  ok("a part that is off takes its page and area with it", ["mastery","units","play","purchases","workbooks","eic"].every(k=>a.run("pageOn('"+k+"')")===false)&&["household","chores","kitchen","budget","seasons","health","trips"].every(k=>a.run("areaOn('"+k+"')")===false));
  ok("Settings ▸ Pages lists only what she has, and the app's own list is whole again after", a.run("renderPagesCard()")==="notebook,moms-plan,kids,helpers"&&a.run("PAGE_KEYS.length")===10);
  a.run("pagesToggle('mastery');pagesToggle('notebook')"); ok("Mom can hide a page she has; she can't switch on one she doesn't", a.run("asked.join()")==="notebook");
  a=mk(only("notebooks"),{notebook:false,mastery:true}); ok("a page she hid stays hidden; an old 'on' never beats the record", a.run("pageOn('notebook')")===false&&a.run("pageOn('mastery')")===false);
  a=mk(only("notebooks")); ok("School's row keeps the pages that are left", a.run("mpSchoolRow().replace(/<[^>]*>/g,' ').trim().split(/\\s+/).join()")==="notebook,curriculum,settings,history,wins,scores"); a.run("mpSchoolOpen('mastery')"); ok("an old way into a closed page lands on one she has", a.run("went")==="notebook"); a.run("showTab('units')"); ok("…from anywhere", a.run("shown")==="schedule");
  a.C={subjects:{k1:{math:{display:"Math"},morning_notebook:{display:"Morning Notebook"},drills:{display:"Drills"}}},lastEdit:"x"}; const c0=JSON.stringify(a.C); a.run("currOnValue(C)");
  ok("curriculum rows: only the notebook's row is drawn; what came from the database is not changed", a.run("Object.keys(seen.subjects.k1).join()")==="morning_notebook"&&a.run("seen.lastEdit")==="x"&&JSON.stringify(a.C)===c0);
  ok("family classes and card practice rest", a.run("Object.keys(famDefs()).length")===0&&a.run("Object.keys(window.retrWeek('k1')).length")===0);
  a.T=[{subjectKey:"math",title:"➕ Math"},{subjectKey:"retrieval",title:"🃏 Daily Drill"},{subjectKey:"morning_notebook",title:"📖 Morning Notebook"},{title:"Dentist"},{subjectKey:"review",title:"Look back"}]; ok("this week's cards: an off part's cards leave the day, Mom's own stay", a.run("dsRetime(T).map(t=>t.title).join('|')")==="📖 Morning Notebook|Dentist|Look back"&&a.T.length===5);
  ok("🏡 My day keeps the to-do box, and reads as the usual layout", a.run("JSON.stringify(mdwCols('mom'))")==='[[],["todo"],[]]'&&a.run("mdwIsDefault('mom')")===true);
  ok("Home Base sections: an off part's section is empty, the others whole", a.run("ssLayout('mom','<!--ss:jump:--><!--ss:win:W-->win<!--ss:dinner:D-->eat<!--ss:bills:B-->pay<!--ss:end:-->')")==='<!--ss:jump:--><!--ss:win:W-->win<!--ss:dinner:D--><!--ss:bills:B--><!--ss:end:-->');
  ok("no dinner line on a day sheet", a.run("calDaySheetHTML('x',{meals:true,events:true}).meals")===false);
  a=mk(only(...KEYS)); ok("every part on: nothing is taken away", a.run("mpSchoolRow().split('<button').length")===10&&a.run("currOnValue(C=({subjects:{a:{drills:{}}}}));seen===C")===true&&a.run("showTab('units');shown")==="units");
}

console.log("── how the record reaches a device ──");
{ const rec=cut(src,"function haHomeRecOk(r){","\n(function(){ try{"), boot=cut(src,"// HOMEBOOT_START","// HOMEBOOT_END");
  ok("the early script hands the kept record to the app", /f\.parts=\(ok&&r\.parts&&typeof r\.parts==="object"\)\?r\.parts:null;/.test(boot));
  const go=async(parts,opt)=>{ opt=opt||{}; const ls={}, dir=DB({homes:{u1:{familyId:"fam-abc234"}},families:{"fam-abc234":{name:"Marsh Family",dbUrl:"https://fam-abc234.firebaseio.com"}}}), fam=DB(parts?{parts}:{}); let loads=0, msg=null;
    if(opt.deny) fam.ref=()=>({once:()=>Promise.reject(new Error("PERMISSION_DENIED"))});
    const ctx={ window:{HA_FAMILY:{edition:"home",familyId:"_home"}}, localStorage:{getItem:k=>k in ls?ls[k]:null,setItem(k,v){ ls[k]=String(v); },removeItem(k){ delete ls[k]; }}, sessionStorage:{setItem(){}}, location:{reload(){ loads++; }}, setTimeout, clearTimeout, console, Promise, JSON,
      firebase:{ database:()=>dir, app:()=>({database:u=>u==="https://fam-abc234.firebaseio.com"?fam:null}) }, haAuthHide(){}, document:{getElementById:()=>({}),createElement:()=>({style:{}}),body:{appendChild(){}}} };
    vm.createContext(ctx); vm.runInContext(rec.slice(0,rec.lastIndexOf("(function(){"))+"\n"+SITE+"\n"+BLOCK+"\nconst _msg=homeSiteMsg; homeSiteMsg=function(k){ said=k; }; var said=null;",ctx); vm.runInContext("homeSiteRoute({uid:'u1'})",ctx); await new Promise(r=>setTimeout(r,20)); return {ls:ls.ha_home_family?JSON.parse(ls.ha_home_family):null,loads,said:ctx.said}; };
  let g=await go(only("drills")); ok("first sign-in: family and record are saved together, one restart", g.loads===1&&g.ls.parts.drills===true&&g.ls.parts.meals===false, g);
  g=await go(null); ok("a family with no record: saved as before, no parts on it", g.loads===1&&g.ls&&!("parts" in g.ls), g);
  g=await go(null,{deny:true}); ok("the record can't be read → say so and stop, never open with parts guessed", g.loads===0&&g.ls===null&&g.said==="error", g);
}
{ const d=DB({parts:only("drills")}); let loads=0, busy="tap in the last 5 minutes", kept=[]; const a=app(HOME(only("drills")),{d,sessionStorage:{setItem(){}},location:{reload(){ loads++; }},haCvInUse:()=>busy,PAGE_DEFAULT:{},PAGES:{},document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}}},keep:p=>{ kept.push(p); return true; }});
  a.run("famPartsDb(d); famPartsWatch(d,keep)"); ok("the same record again → nothing happens", loads===0&&kept.length===0);
  d.tree.parts=only("drills","meals"); d.ref("parts/meals").set(true); ok("she switches a part on → kept on the device and followed at once; a page in use is not restarted", a.run("partOn('meals')")===true&&kept.length===1&&loads===0, {loads,kept});
  busy=""; a.run("famPartsRestart()"); ok("…and restarts when nobody is using it", loads===1); a.run("clearTimeout(_famPartsT)");
}
{ const u=BLOCK.replace(/\/\/.*$/gm,""); ok("this block never writes the record or anything else to the database", !/\.(set|update|push|remove)\(/.test(u.replace(/up\.call\(/g,"").replace(/clearTimeout\([^)]*\)/g,"")));
  ok("no child's name, no web address, no 🔀", !/lincoln|ellis|lucy|julian/i.test(BLOCK)&&!/https?:\/\//.test(BLOCK)&&BLOCK.indexOf("\u{1F500}")<0);
  const HB=line("function homeDb(){"); ok("the family's database is always handed out through it", /famPartsDb\(d\):d/.test(HB)&&src.indexOf("famPartsHooks();   // 🧩 FAMPARTS")<src.lastIndexOf("\ninitFb();")&&src.indexOf("famPartsHooks();   // 🧩 FAMPARTS")>src.lastIndexOf("\nfunction ")); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})().catch(e=>{ console.log("CRASH "+e.stack); process.exit(1); });

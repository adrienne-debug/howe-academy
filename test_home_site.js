/*
 * Node tests — 🏠 HOMEBOOT + HOMESITE, slice S2 of DESIGN_family_setup_2026-11-19.md (§4.1): the "home edition" boot.
 * Her ask 2026-11-19: stop setting every family up by hand ("whats your thoughts on fixing this" → "Yes, write it");
 * "start the build" 2026-12-15 → this slice only.
 *   · No edition:"home" (Howe, DeWalt, Burris, the class site) → the early script leaves window.HA_FAMILY exactly as it was, and every
 *     HOMESITE function returns false/null at once: no read, no element, no storage touched, initFb's db is firebase.database() as before.
 *     Taking the two blocks and the four hook lines out gives back the lines that were there before (the boot is unchanged).
 *   · The home edition against a FAKE directory (no real Firebase project exists for this yet): first sign-in on a device (route →
 *     save → reload once), a remembered family (boots as that family: its prefix, not Howe, its own database), a changed dbUrl / name
 *     (save + reload), sign-out (forgets the family), a login with no family (a plain card, no crash), and the never-strand cases.
 * Runs the real blocks sliced from index.html in a vm.                                                     run: node test_home_site.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const RAW=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
const src=require("./test_src.js")(path.join(__dirname,"index.html"));
let pass=0, fail=0;
const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  "+JSON.stringify(x).slice(0,400):"")); } };
const count=(s,t)=>s.split(t).length-1;
function slice(s,a,b){ const i=s.indexOf(a), j=s.indexOf(b,i); if(i<0||j<0) throw new Error("slice missing "+a); return s.slice(i,j+b.length); }
const BOOT=slice(src,"// HOMEBOOT_START","// HOMEBOOT_END"), SITE=slice(src,"// HOMESITE_START","// HOMESITE_END");
const F0=src.indexOf("function initFb() {"), F1=src.indexOf("\n}\n",F0), INITFB=src.slice(F0,F1);
const HOOKS=src.split("\n").filter(l=>/🏠 HOMESITE/.test(l));
const INIT_HOOKS=INITFB.split("\n").filter(l=>/🏠 HOMESITE/.test(l));
const SIGNOUT=src.split("\n").filter(l=>l.indexOf("function haSignOut(){")===0)[0]||"";
const LS_IIFE=slice(src,"window.HA_LS=(function(){","\n})();");
const IS_HOWE=src.split("\n").filter(l=>l.indexOf("const HA_IS_HOWE")===0)[0]||"";

console.log("── the blocks, where they sit, how they are hooked ──");
{ const hb=src.indexOf("// HOMEBOOT_START"), eh=src.indexOf("// ENVBOOTHIDE_END"), fb=src.indexOf("const FB_CFG"), ag=src.indexOf("// AUTH_GATE_END"), hs=src.indexOf("// HOMESITE_START");
  ok("each block once", count(src,"// HOMEBOOT_START")===1&&count(src,"// HOMEBOOT_END")===1&&count(src,"// HOMESITE_START")===1&&count(src,"// HOMESITE_END")===1);
  ok("HOMEBOOT is its own early <script>, after the family file's guard + ENVBOOTHIDE and BEFORE FB_CFG / HA_LS / HA_IS_HOWE are worked out",
    hb>eh&&hb<fb&&hb<src.indexOf("window.HA_LS=(function(){")&&hb<src.indexOf("const HA_IS_HOWE")&&/<\/script>\n<script>\n\/\/ HOMEBOOT_START/.test(src)&&/\/\/ HOMEBOOT_END\n<\/script>/.test(src));
  ok("HOMESITE sits right after AUTH_GATE_END", hs>ag&&src.slice(ag,hs).trim()==="// AUTH_GATE_END");
  ok("both live in index.html itself (not a lazy file), so the boot never waits on a download", RAW.indexOf("// HOMEBOOT_START")>0&&RAW.indexOf("// HOMESITE_START")>0);
  const decl=l=>!l.trim()||/^(\/\/|function |const |let |var | |})/.test(l);
  ok("HOMESITE only declares (nothing runs at boot)", SITE.split("\n").every(decl));
  ok("HOMEBOOT runs ONE guarded IIFE and declares one function", BOOT.split("\n").filter(l=>!/^(\/\/|function |  |\(function\(\)\{ try\{|\}catch\(e\)\{\} \}\)\(\);)/.test(l)&&l.trim()).length===0&&count(BOOT,"(function(){")===1&&/var f=window\.HA_FAMILY; if\(!f\|\|f\.edition!=="home"\) return;/.test(BOOT));
  ok("no Firebase write and no listener in either block", !/\.(set|update|push|remove|transaction)\(|\.on\(/.test((BOOT+SITE).replace(/localStorage\.removeItem\(/g,"")));
  ok("no Howe kid name, no project name, no web address in either block", !/["'`](lincoln|ellis|lucy|julian)["'`]/i.test(BOOT+SITE)&&!/howe-academy-home|github\.io|howeacademy|howe-envirothon/.test(BOOT+SITE));
  ok("no 🔀 in index.html", src.indexOf("\u{1F500}")<0);
  ok("exactly 4 hook lines outside the blocks (3 in initFb + haSignOut), each typeof-guarded", HOOKS.length===4&&INIT_HOOKS.length===3&&HOOKS.every(l=>/typeof home\w+==="function"/.test(l))&&/🏠 HOMESITE/.test(SIGNOUT), HOOKS.length);
  ok("initFb order: hold right after the FAMCFG guard; recheck after initializeApp; homeDb on the db line between envSiteDb and the default",
    /if\(window\.HA_NO_FAMILY\) return;[^\n]*\n  if\(typeof homeSiteHold==="function"&&homeSiteHold\(\)\) return;/.test(INITFB)&&
    /firebase\.initializeApp\(FB_CFG\);[^\n]*\n    if\(typeof homeSiteRecheck==="function"\) homeSiteRecheck\(\);[^\n]*\n    db = \(typeof envSiteDb==="function"&&envSiteDb\(\)\)\|\|\(typeof homeDb==="function"&&homeDb\(\)\)\|\|firebase\.database\(\);/.test(INITFB));
  // the change taken out = the lines as they were (origin/main 36b80678)
  let base=RAW.replace("<script>\n"+slice(RAW,"// HOMEBOOT_START","// HOMEBOOT_END")+"\n</script>\n","").replace(slice(RAW,"// HOMESITE_START","// HOMESITE_END")+"\n","").replace(slice(RAW,"// HOMEFIRST_START","// HOMEFIRST_END")+"\n","").replace(slice(RAW,"// HOMELOOK_START","// HOMELOOK_END")+"\n","").replace(slice(RAW,"// HOMEREADY_START","// HOMEREADY_END")+"\n","");   // HOMEFIRST (12/27) has its own test: test_home_first.js
  base=base.split("\n").filter(l=>!/^\s*if\(typeof homeSite(Hold|Recheck)==="function"/.test(l)).join("\n")
    .replace('||(typeof homeDb==="function"&&homeDb())||firebase.database();','||firebase.database();').replace(" · 🏠 HOMESITE: homeDb = the home edition's family database","")
    .replace('function haSignOut(){ try{ if(typeof homeSiteForget==="function") homeSiteForget(); }catch(e){} ','function haSignOut(){ ').replace(" · 🏠 HOMESITE: on the home edition it also forgets the family (homeSiteForget; false everywhere else)","");
  ok("taken out, nothing of it is left and the old lines are back exactly", !/HOMEBOOT|HOMESITE|homeSite|homeDb|haHomeRecOk|ha_home_family/.test(base)&&
    base.indexOf('    db = (typeof envSiteDb==="function"&&envSiteDb())||firebase.database();   // 🌿 ENVSITE: a kid or parent on the Envirothon site studies in the family\'s own instance; null for every other family\n')>0&&
    base.indexOf('function haSignOut(){ try{ sessionStorage.setItem("ha_reload_why","signout"); }catch(e){} try{ firebase.auth().signOut().then(function(){ location.reload(); }); }catch(e){ location.reload(); } }   // ⏱ CDBOOTS label\n// AUTH_GATE_END\n')>0&&
    base.indexOf('// ENVBOOTHIDE_END\n</script>\n<script>\n// 🏷 Family name')>0);
  let main=null; try{ main=require("child_process").execFileSync("git",["show","origin/main:index.html"],{cwd:__dirname,encoding:"utf8",maxBuffer:1<<28,stdio:["ignore","pipe","ignore"]}); }catch(e){ main=null; }
  if(main&&main.indexOf("HOMESITE_START")<0&&main.length===base.length) ok("…and byte-identical to origin/main", main===base);
  else console.log("  (origin/main differs elsewhere or already holds this — the byte-for-byte compare with it is skipped)");
}

// ── HOMEBOOT in a vm: the family file + this device's storage → window.HA_FAMILY, then FB_CFG / HA_LS / HA_IS_HOWE as the app works them out ──
function fakeLS(init,opt){ const s=Object.assign({},init||{}); opt=opt||{}; return { s, get length(){ return Object.keys(s).length; }, key(i){ return Object.keys(s)[i]; },
  getItem(k){ return (k in s)?s[k]:null; }, setItem(k,v){ if(opt.full) { const e=new Error("full"); e.name="QuotaExceededError"; throw e; } s[k]=String(v); }, removeItem(k){ delete s[k]; } }; }
function boot(fam,ls){
  const window={HA_FAMILY:fam===undefined?undefined:JSON.parse(JSON.stringify(fam)),localStorage:ls};
  const ctx={window,localStorage:ls,JSON}; vm.createContext(ctx);
  vm.runInContext(BOOT,ctx);
  vm.runInContext(LS_IIFE+"\n"+IS_HOWE.replace("const HA_IS_HOWE","var HA_IS_HOWE")+"\nvar FB_CFG=(window.HA_FAMILY&&window.HA_FAMILY.firebase)||{projectId:'howeacademy-fallback'};",ctx);
  return {fam:window.HA_FAMILY, HA_LS:window.HA_LS, isHowe:ctx.HA_IS_HOWE, FB_CFG:ctx.FB_CFG, haHomeRecOk:ctx.haHomeRecOk};
}
const PROJ={apiKey:"k",authDomain:"proj.firebaseapp.com",databaseURL:"https://proj-default-rtdb.firebaseio.com",projectId:"proj",appId:"1:2:web:3"};
const HOME={edition:"home",firebase:PROJ};
const SMITH={familyId:"smith",name:"The Smith Family",dbUrl:"https://proj-smith.firebaseio.com",roster:[{id:"amy",name:"Amy",color:"#123456",badge:"#eee",schoolAge:true}]};
const REM={ha_home_family:JSON.stringify(SMITH)};
console.log("\n── HOMEBOOT: every family that is not the home edition is left exactly as it was ──");
{ const HOWE={familyId:"howe",familyName:"Howe Academy",firebase:{databaseURL:"https://howeacademy-default-rtdb.firebaseio.com"},roster:[]};
  const DEW={familyId:"dewalt",familyName:"Dewalt Family",firebase:{databaseURL:"https://dewalt.firebaseio.com"},roster:[{id:"t",name:"T",color:"#111"}]};
  const ENV={familyId:"howe",edition:"envirothon",firebase:{databaseURL:"https://howe-envirothon-default-rtdb.firebaseio.com"}};
  for(const [n,f] of [["Howe",HOWE],["DeWalt / Burris",DEW],["the class site",ENV],["no family file at all",undefined]]){
    const ls=fakeLS(REM), b=boot(f,ls);   // even with a home family remembered on this origin
    ok(n+": HA_FAMILY unchanged, storage untouched", JSON.stringify(b.fam)===JSON.stringify(f)&&ls.s.ha_home_family===REM.ha_home_family&&Object.keys(ls.s).length===1);
  }
  ok("Howe still bare keys + Howe; DeWalt still prefixed + not Howe", (()=>{ const la=fakeLS(), lb=fakeLS(), a=boot(HOWE,la), b=boot(DEW,lb); a.HA_LS.setItem("x","1"); b.HA_LS.setItem("x","2");
    return a.isHowe===true&&b.isHowe===false&&la.s.x==="1"&&lb.s["dewalt:x"]==="2"; })());
}
console.log("\n── HOMEBOOT: the home edition ──");
{ const ls=fakeLS(), b=boot(HOME,ls);
  ok("nothing remembered → placeholder family _home: never Howe, its own prefix, one nameless child behind the card (never the built-in four)", b.fam.familyId==="_home"&&b.fam.homeRemembered===false&&b.fam.dbUrl===""&&b.isHowe===false&&b.fam.noKids===true&&b.fam.roster.length===1&&b.fam.roster[0].name==="Your child");
  b.HA_LS.setItem("ha_active_wk","week9"); ok("…so a cached Howe key on the shared origin is never read (\"_home:\" prefix)", ls.s["_home:ha_active_wk"]==="week9"&&b.HA_LS.getItem("ha_active_wk")==="week9"&&(()=>{ const l2=fakeLS({ha_active_wk:"week31"}); return boot(HOME,l2).HA_LS.getItem("ha_active_wk")===null; })());
  ok("FB_CFG is the project's own web config (the directory), from family-config.js only", b.FB_CFG.projectId==="proj");
}
{ const ls=fakeLS(REM), b=boot(HOME,ls);
  ok("remembered family → HA_FAMILY filled as if it were the family's own file", b.fam.familyId==="smith"&&b.fam.familyName==="The Smith Family"&&b.fam.dbUrl===SMITH.dbUrl&&b.fam.homeRemembered===true&&b.fam.roster[0].id==="amy");
  b.HA_LS.setItem("ha_active_wk","week2"); ok("…its storage is prefixed smith: and it is not Howe", ls.s["smith:ha_active_wk"]==="week2"&&b.isHowe===false);
  ok("…edition and project config kept", b.fam.edition==="home"&&b.FB_CFG.databaseURL===PROJ.databaseURL);
}
for(const [n,bad] of [["familyId howe",Object.assign({},SMITH,{familyId:"howe"})],["no dbUrl",Object.assign({},SMITH,{dbUrl:""})],["a dbUrl that isn't Firebase",Object.assign({},SMITH,{dbUrl:"https://evil.example.com"})],["an http dbUrl",Object.assign({},SMITH,{dbUrl:"http://proj-smith.firebaseio.com"})],["a bad id",Object.assign({},SMITH,{familyId:"../x"})]]){
  const b=boot(HOME,fakeLS({ha_home_family:JSON.stringify(bad)})); ok("remembered "+n+" → refused, placeholder instead", b.fam.familyId==="_home"&&!b.fam.homeRemembered);
}
{ const b=boot(HOME,fakeLS({ha_home_family:"{not json"})); ok("unreadable memory → placeholder, no throw", b.fam.familyId==="_home"); }
{ const b=boot(HOME,fakeLS({ha_home_family:JSON.stringify(Object.assign({},SMITH,{dbUrl:"https://proj-smith.europe-west1.firebasedatabase.app"}))}));
  ok("a regional database address (firebasedatabase.app) is accepted", b.fam.familyId==="smith"); }

// ── HOMESITE in a fake world: a FAKE directory, fake auth, fake storage ──
function world(o){
  o=o||{}; const G={reads:[],famUrl:null,reloads:0,why:[],shown:[],els:{},authShown:0,hidden:0,signOuts:0,dir:o.dir||{},failRead:o.failRead||null};
  const ls=o.ls||fakeLS(o.store), ss=fakeLS();
  const ref=(base,p)=>({ once(){ G.reads.push(base+":"+p); if(G.failRead&&p.indexOf(G.failRead)===0) return Promise.reject(new Error("permission_denied")); const v=(p in G.dir)?G.dir[p]:null; return Promise.resolve({val:()=>v}); },
    on(){ G.listen=(G.listen||0)+1; }, set(){ G.write=true; }, update(){ G.write=true; }, remove(){ G.write=true; } });
  const dirDb={tag:"directory",ref:p=>ref("dir",p)};
  const firebase={ apps:[{}], initializeApp(){}, database(){ return dirDb; }, app(){ return {database(url){ G.famUrl=url; return {tag:"family:"+url,ref:p=>ref("fam",p)}; }}; },
    auth:o.noAuth?undefined:function(){ return {currentUser:o.user||null,signOut(){ G.signOuts++; return Promise.resolve(); }}; } };
  const mk=id=>({id,style:{},innerHTML:"",textContent:"",parentNode:{removeChild(){}}});
  const document={ getElementById:id=>G.els[id]||null, createElement:()=>mk(""), body:{appendChild(e){ G.els[e.id]=e; G.shown.push(e.id); }} };
  const ctx={ window:{HA_FAMILY:JSON.parse(JSON.stringify(o.fam))}, localStorage:ls, sessionStorage:{setItem(k,v){ if(k==="ha_reload_why") G.why.push(v); },getItem(){ return null; }},
    location:{reload(){ G.reloads++; }}, document, firebase, JSON, Promise, String, Array, console:{log(){},error(){},warn(){}},
    haAuthShow(m){ G.authShown++; }, haAuthHide(){ G.hidden++; }, _haAuthUser:o.user||null, _haAuthOk:true, _db:null };
  vm.createContext(ctx);
  vm.runInContext(BOOT,ctx);
  vm.runInContext(SITE.replace("const HOME_KEY","var HOME_KEY").replace("let _home=","var _home=").replace("const HOME_MSG","var HOME_MSG")+"\n"+SIGNOUT+
    "\nvar db=null; function _dryRun(){ return false; }\nfunction initFb() {\n  if(window.HA_NO_FAMILY) return;\n"+INIT_HOOKS[0]+"\n    if(!(firebase.apps&&firebase.apps.length)) firebase.initializeApp(FB_CFG);\n"+INIT_HOOKS[1]+"\n"+INIT_HOOKS[2]+"\n  G_connected=true;\n}\nvar G_connected=false;",ctx);
  return {G,ctx,ls,fam:ctx.window.HA_FAMILY,run:c=>vm.runInContext(c,ctx),flush:async()=>{ for(let i=0;i<40;i++) await Promise.resolve(); }};
}
const U={uid:"u1",email:"mom@example.com"};
const DIR={"homes/u1":{familyId:"smith",role:"mom"},"families/smith":{name:"The Smith Family",dbUrl:SMITH.dbUrl,roster:SMITH.roster,channel:"stable"}};
const HOWE_FAM={familyId:"howe",firebase:{databaseURL:"https://howeacademy-default-rtdb.firebaseio.com"}};
const DEW_FAM={familyId:"dewalt",firebase:{databaseURL:"https://dewalt.firebaseio.com"}};
const ENV_FAM={familyId:"howe",edition:"envirothon",firebase:{databaseURL:"https://howe-envirothon-default-rtdb.firebaseio.com"}};

(async()=>{
console.log("\n── HOMESITE: not the home edition → inert ──");
for(const [n,f] of [["Howe",HOWE_FAM],["DeWalt / Burris",DEW_FAM],["the class site",ENV_FAM]]){
  const w=world({fam:f,user:U,dir:DIR,store:REM});
  const r=w.run('[homeSiteOn(),homeDb(),homeSiteHold(),homeSiteRecheck(),homeSiteForget(),homeSiteRoute({uid:"u1"}),homeSiteMsg("nofamily")]');
  ok(n+": every function returns false/null at once", JSON.stringify(r)==="[false,null,false,false,false,false,false]", r);
  w.run("initFb()"); await w.flush();
  ok(n+": initFb connects to firebase.database() as before, with no read, element, storage change or reload", w.run("G_connected&&db&&db.tag")==="directory"&&w.G.reads.length===0&&w.G.shown.length===0&&w.G.authShown===0&&w.G.reloads===0&&w.ls.s.ha_home_family===REM.ha_home_family&&!w.G.famUrl);
  w.run("haSignOut()"); await w.flush();
  ok(n+": sign-out is the old sign-out (a home family remembered on this origin is left alone)", w.G.signOuts===1&&w.G.reloads===1&&w.G.why[0]==="signout"&&w.ls.s.ha_home_family===REM.ha_home_family);
}

console.log("\n── first time on a device: sign in → route → save → reload once ──");
{ const w=world({fam:HOME,user:null,dir:DIR});
  w.run("initFb()"); await w.flush();
  ok("nobody signed in → the app's own 🔒 card, nothing read, nothing connected", w.G.authShown===1&&w.G.reads.length===0&&!w.run("G_connected"));
}
{ const w=world({fam:HOME,user:U,dir:DIR});
  w.run("initFb()"); await w.flush();
  ok("signed in → homes/<uid> then families/<fid>, from the directory (the project's default database)", JSON.stringify(w.G.reads)==='["dir:homes/u1","dir:families/smith"]', w.G.reads);
  const saved=JSON.parse(w.ls.s.ha_home_family||"null");
  ok("ha_home_family saved = {familyId,name,dbUrl,roster}", saved&&saved.familyId==="smith"&&saved.name==="The Smith Family"&&saved.dbUrl===SMITH.dbUrl&&saved.roster[0].id==="amy"&&Object.keys(saved).join()==="familyId,name,dbUrl,roster");
  ok("…one reload, labelled home-route; the app never connected to the directory as if it were family data", w.G.reloads===1&&w.G.why.join()==="home-route"&&!w.run("G_connected")&&!w.G.famUrl);
  ok("a 'Finding your family…' screen while it reads", w.G.shown.indexOf("ha-home")>=0);
  w.run("homeSiteHold()"); await w.flush(); ok("routes once per page, however often boot asks", w.G.reads.length===2);
  // the reload: HOMEBOOT now finds it
  const w2=world({fam:HOME,user:U,dir:DIR,ls:w.ls});
  ok("after the reload HOMEBOOT boots as Smith", w2.fam.familyId==="smith"&&w2.fam.homeRemembered===true);
}
{ const w=world({fam:HOME,user:U,dir:Object.assign({},DIR,{"families/smith":{name:"The Smith Family",dbUrl:SMITH.dbUrl}})});
  w.run("initFb()"); await w.flush(); ok("no roster in the directory → [] (the family's settings/family takes over once it has one)", JSON.parse(w.ls.s.ha_home_family).roster.length===0); }

console.log("\n── a remembered family ──");
{ const w=world({fam:HOME,user:U,dir:DIR,store:REM});
  w.run("initFb()"); await w.flush();
  ok("connects: db is the family's own database by its dbUrl", w.run("G_connected&&db&&db.tag")==="family:"+SMITH.dbUrl&&w.G.famUrl===SMITH.dbUrl);
  ok("re-reads families/<fid> from the directory once (no listener, no write)", JSON.stringify(w.G.reads)==='["dir:families/smith"]'&&!w.G.listen&&!w.G.write);
  ok("nothing changed → no reload, nothing saved again", w.G.reloads===0&&w.ls.s.ha_home_family===REM.ha_home_family);
  w.run("homeSiteRecheck()"); await w.flush(); ok("the re-read happens once per page", w.G.reads.length===1);
}
{ const w=world({fam:HOME,user:null,dir:DIR,store:REM});
  w.run("initFb()"); await w.flush(); ok("remembered but signed out (session lost) → the 🔒 card, never an unsigned connect", w.G.authShown===1&&!w.run("G_connected")&&w.G.reads.length===0); }

console.log("\n── the directory changed ──");
for(const [n,F,want] of [["a new dbUrl",{name:"The Smith Family",dbUrl:"https://proj-smith2.firebaseio.com"},1],["a new name",{name:"Smith Homeschool",dbUrl:SMITH.dbUrl},1],
  ["only the roster",{name:"The Smith Family",dbUrl:SMITH.dbUrl,roster:[]},0],["the entry gone",null,0],["a broken entry",{name:"x",dbUrl:"nope"},0]]){
  const w=world({fam:HOME,user:U,dir:Object.assign({},DIR,{"families/smith":F}),store:REM});
  w.run("initFb()"); await w.flush();
  const saved=JSON.parse(w.ls.s.ha_home_family);
  ok(n+" → "+(want?"saved + one reload (home-changed)":"keeps going as it was (never stranded)"), w.G.reloads===want&&(want?w.G.why.join()==="home-changed"&&saved.dbUrl===F.dbUrl&&saved.name===F.name:w.ls.s.ha_home_family===REM.ha_home_family)&&w.run("G_connected"));
}
{ const w=world({fam:HOME,user:U,dir:DIR,store:REM,failRead:"families/"}); w.run("initFb()"); await w.flush();
  ok("the re-read refused / offline → keeps going, no reload, no card", w.G.reloads===0&&w.G.shown.length===0&&w.run("G_connected")); }

console.log("\n── sign-out ──");
{ const w=world({fam:HOME,user:U,dir:DIR,store:Object.assign({"smith:ha_active_wk":"week2"},REM)});
  w.run("haSignOut()"); await w.flush();
  ok("clears ha_home_family (only that), signs out, reloads", !("ha_home_family" in w.ls.s)&&w.ls.s["smith:ha_active_wk"]==="week2"&&w.G.signOuts===1&&w.G.reloads===1&&w.G.why.join()==="signout");
  const w2=world({fam:HOME,user:null,dir:DIR,ls:w.ls}); ok("…the next boot is the placeholder again (the next login is routed fresh)", w2.fam.familyId==="_home"); }

console.log("\n── a login with no family, and the never-strand cases ──");
for(const [n,dir,fr] of [["no homes/<uid>",{}],["homes/<uid> without a familyId",{"homes/u1":{role:"mom"}}],["homes/<uid> naming howe",{"homes/u1":{familyId:"howe"},"families/howe":{name:"H",dbUrl:"https://h.firebaseio.com"}}]]){
  const w=world({fam:HOME,user:U,dir}); w.run("initFb()"); await w.flush();
  const o=w.G.els["ha-home"];
  ok(n+" → the plain 'not linked to a family yet' card with Try again + Sign out; nothing saved, no reload", o&&/isn't linked to a family yet/.test(o.innerHTML)&&/Try again/.test(o.innerHTML)&&/haSignOut\(\)/.test(o.innerHTML)&&!("ha_home_family" in w.ls.s)&&w.G.reloads===0&&!w.run("G_connected"));
}
{ const w=world({fam:HOME,user:U,dir:{"homes/u1":{familyId:"smith"}}}); w.run("initFb()"); await w.flush();
  ok("family listed but not made yet → 'isn't ready yet', no reload", /isn't ready yet/.test(w.G.els["ha-home"].innerHTML)&&w.G.reloads===0); }
{ const w=world({fam:HOME,user:U,dir:DIR,failRead:"homes/"}); w.run("initFb()"); await w.flush();
  ok("directory read refused / offline → 'Couldn't open your family' with Try again, no reload", /Couldn't open your family/.test(w.G.els["ha-home"].innerHTML)&&/Try again/.test(w.G.els["ha-home"].innerHTML)&&w.G.reloads===0&&!w.run("G_connected")); }
{ const w=world({fam:HOME,user:U,dir:DIR,ls:fakeLS({},{full:true})}); w.run("initFb()"); await w.flush();
  ok("a full device can't keep the family → no reload loop, an error card instead", w.G.reloads===0&&/Couldn't open your family/.test(w.G.els["ha-home"].innerHTML)); }
{ const w=world({fam:HOME,user:null,noAuth:true,dir:DIR}); let threw=false; try{ w.run("initFb()"); await w.flush(); }catch(e){ threw=true; }
  ok("auth SDK missing → a card, not a crash or an unsigned connect", !threw&&w.G.els["ha-home"]&&!w.run("G_connected")); }
{ const w=world({fam:HOME,user:U,dir:{"homes/u1":{familyId:"smith"},"families/smith":{name:"<img src=x onerror=alert(1)>",dbUrl:SMITH.dbUrl}}}); w.run("initFb()"); await w.flush();
  ok("the family name is stored as text, never put into the page by the router", w.G.reloads===1&&!/<img/.test((w.G.els["ha-home"]||{}).innerHTML||"")); }

console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);
})();

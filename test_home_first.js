/* Node tests — 🏠 HOMEFIRST: a new family's first screen on the home edition (2026-12-27, the first real sign-in as the pretend family opened on
 * the four built-in children, behind a Mom code nobody had). Fake database, fake storage, fake page.   run:  node test_home_first.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x)+")":"")); } };
const src=fs.readFileSync(process.env.HA_SRC||path.join(__dirname,"index.html"),"utf8");
const cut=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); return i<0||j<0?"":src.slice(i,j+b.length); };
const BOOT=cut("// HOMEBOOT_START","// HOMEBOOT_END"), SITE=cut("// HOMESITE_START","// HOMESITE_END"), FIRST=cut("// HOMEFIRST_START","// HOMEFIRST_END");
const HELP=src.match(/^function famTint\(.*$/m)[0]+"\n"+src.match(/^function famSlug\(.*$/m)[0];
const REM=JSON.stringify({familyId:"smith",name:"Smith Family",dbUrl:"https://proj-smith.firebaseio.com",roster:[]});
function world(o){
  o=o||{}; const G={reads:[],writes:[],reloads:[],els:{},tabs:[],svy:0,timers:[]}, s=Object.assign({ha_home_family:REM},o.store||{});
  const LS={getItem:k=>k in s?s[k]:null,setItem(k,v){ if(o.full) throw new Error("quota"); s[k]=String(v); },removeItem(k){ delete s[k]; }};
  const HA={getItem:k=>LS.getItem("smith:"+k),setItem:(k,v)=>LS.setItem("smith:"+k,v),removeItem:k=>LS.removeItem("smith:"+k)};
  const data=o.data||{};
  const fdb={ref:p=>({once(){ G.reads.push(p); return o.readFail?Promise.reject(new Error("permission_denied")):Promise.resolve({val:()=>p in data?data[p]:null}); },update(u){ G.writes.push(JSON.parse(JSON.stringify(u))); return o.writeFail?Promise.reject(new Error("offline")):Promise.resolve(); }})};
  const ctx={window:{HA_FAMILY:Object.assign({},o.fam||{edition:"home",firebase:{}})},localStorage:LS,HA_LS:HA,sessionStorage:{setItem(k,v){ if(k==="ha_reload_why") G.why=v; }},location:{reload(){ G.reloads.push(G.why); }},
    document:{getElementById:id=>G.els[id]||null,createElement:()=>({style:{},innerHTML:""}),body:{appendChild(e){ G.els[e.id]=e; }},querySelectorAll:()=>[]},
    firebase:{app:()=>({database:()=>fdb}),auth:()=>({currentUser:{uid:"u"}})},_haAuthUser:{uid:"u"},haAuthShow(){},haAuthHide(){},console:{warn(){},log(){}},
    setTimeout(f,ms){ if(ms===500) G.timers.push(f); return 0; },clearTimeout(){},setInterval(){ G.interval=true; return 1; },clearInterval(){ G.cleared=true; },_haFbLive:true,svyOpen(){ if(G.tabs.length) G.svy++; },momHereReal:()=>true,momHere:()=>G.tabs.length>0,showTab(t){ G.tabs.push(t); }};
  vm.createContext(ctx); vm.runInContext(BOOT+"\n"+HELP+"\n"+SITE.replace("let _home=","var _home=")+"\n"+FIRST.replace("let _homeFirst=","var _homeFirst="),ctx);
  return {G,s,run:c=>vm.runInContext(c,ctx),flush:async()=>{ for(let i=0;i<30;i++) await Promise.resolve(); },html:()=>(G.els["ha-home"]||{}).innerHTML||""};
}
(async()=>{
  ok("the block is there once, after HOMESITE", src.split("// HOMEFIRST_START").length===2&&src.indexOf("// HOMEFIRST_START")>src.indexOf("// HOMESITE_END"));
  ok("no child's name of the Howe family in it", !/lincoln|ellis|lucy|julian/i.test(FIRST));
  for(const [n,f] of [["Howe",{familyId:"howe"}],["another family's own copy",{familyId:"dewalt",roster:[]}],["the class site",{familyId:"howe",edition:"envirothon"}]]){
    const w=world({fam:f}); ok(n+": returns false, reads and draws nothing", w.run("homeFirstHold()")===false&&!w.G.reads.length&&!w.html()); }
  { const w=world(); ok("no children anywhere → the app is held back", w.run("homeSiteHold()")===true); await w.flush();
    ok("…only the three settings are read", w.G.reads.join()==="settings/family,settings/pin,settings/starterPin", w.G.reads);
    ok("…and the card asks for children and a code", /Who’s in your class/.test(w.html())&&/4-digit code/.test(w.html())&&!w.G.writes.length);
    w.run("initAgain=homeSiteHold()"); ok("asked again while the card is up → still held, no second read", w.run("initAgain")===true&&w.G.reads.length===3);
    const m={textContent:""}; w.G.els["ha-first-m"]=m; const go=()=>w.run("homeFirstSave()");
    go(); ok("nothing typed → says so, writes nothing", /at least one child/.test(m.textContent)&&!w.G.writes.length);
    w.run('_homeFirst.kids[0].name=" Ada "'); go(); ok("no grade → names the child", m.textContent==="Pick a grade for Ada.");
    w.run('_homeFirst.kids[0].grade="2"; homeFirstMore(); _homeFirst.kids[1].grade="PreK"'); go(); ok("a grade without a name → asks", /needs a name/.test(m.textContent));
    w.run('_homeFirst.kids[1].name="Ada"; homeFirstMore()'); go(); ok("no code → asks for 4 digits", /4 digits/.test(m.textContent));
    w.run('_homeFirst.pin="124"'); go(); ok("letters in the code → asks again", /4 digits/.test(m.textContent)&&!w.G.writes.length);
    w.run('_homeFirst.pin="4821"'); go(); go(); await w.flush();
    const u=w.G.writes[0]||{}; ok("Start → ONE targeted write of the two settings, even on a double tap", w.G.writes.length===1&&Object.keys(u).join()==="settings/family,settings/pin", w.G.writes);
    const k=u["settings/family"]||[]; ok("same-named children get different ids; the empty third row is left out", k.length===2&&k[0].id==="ada"&&k[1].id==="ada2"&&k[0].name==="Ada");
    ok("Pre-K is not school-age; every child has what the Kids editor saves", k[0].schoolAge===true&&k[1].schoolAge===false&&k.every(x=>x.id&&x.name&&x.color&&x.badge&&x.grade));
    ok("kept on this device, Mom mode on, one reload", JSON.parse(w.s["smith:ha_family"]).length===2&&w.s["smith:ha_app_pin"]==="4821"&&w.s["smith:ha_mom_on"]==="1"&&w.G.reloads.join()==="home-first"); }
  { const w=world({data:{"settings/family":[{id:"a",name:"Ada",color:"#111111"}],"settings/pin":"1"}}); w.run("homeSiteHold()"); await w.flush();
    ok("a second device: the family's children are kept and the app reloads, no card, no write", /Ada/.test(w.s["smith:ha_family"])&&w.G.reloads.join()==="home-kids"&&!/Who’s in your class/.test(w.html())&&!w.G.writes.length); }
  { const w=world({data:{"settings/starterPin":"9"}}); w.run("homeSiteHold()"); await w.flush(); ok("a code is already saved → not asked for one", /Who’s in your class/.test(w.html())&&!/4-digit code/.test(w.html()));
    w.run('_homeFirst.kids[0]={name:"Bo",grade:"K"}; homeFirstSave()'); await w.flush(); ok("…and the saved code is left alone", Object.keys(w.G.writes[0]).join()==="settings/family"&&!w.s["smith:ha_mom_on"]); }
  { const w=world({readFail:true}); w.run("homeSiteHold()"); await w.flush(); ok("can't read → Try again, never the card, never a write", /Try again/.test(w.html())&&!/Who’s in your class/.test(w.html())&&!w.G.writes.length); }
  { const w=world({writeFail:true}); w.run("homeSiteHold()"); await w.flush(); const m={textContent:""}; w.G.els["ha-first-m"]=m; w.run('_homeFirst.kids[0]={name:"Bo",grade:"K"}; _homeFirst.pin="1234"; homeFirstSave()'); await w.flush();
    ok("the save fails → says so, stays, keeps what was typed", /Couldn't save/.test(m.textContent)&&!w.G.reloads.length&&w.run("_homeFirst.kids[0].name")==="Bo"&&w.run("_homeFirst.busy")===false); }
  { const w=world({store:{"smith:ha_family":JSON.stringify([{id:"a",name:"Ada",color:"#111"}]),"smith:ha_first_open":"1"}}); ok("children on this device → the app opens, nothing read", w.run("homeSiteHold()")===false&&!w.G.reads.length);
    for(let i=0;i<5;i++){ const f=w.G.timers.shift(); if(f) f(); } ok("…without a repeating timer, and it stops looking once it has opened", !w.G.interval&&w.G.timers.length===0); ok("right after Start: Mom's Day and Set up school open, and the note is cleared", w.G.tabs[0]==="moms-plan"&&w.G.svy>0&&!("smith:ha_first_open" in w.s)); }
  { const w=world({store:{"smith:ha_family":JSON.stringify([{id:"a",name:"Ada",color:"#111"}])}}); w.run("homeSiteHold()"); ok("any later start opens nothing by itself", w.G.timers.length===0); }
  { const w=world(); w.run("homeSiteHold()"); await w.flush(); w.run('_homeFirst.kids[0].name=\'"><img src=x>\'; homeFirstDraw()'); ok("a typed name can't become page code", !/<img/.test(w.html())); }
  { const w=world(); w.run("homeSiteHold()"); await w.flush(); const el={value:"1a2 34567"}; w.ctx=el; w.run("var pinEl={value:'1a2 34567'}; homeFirstPin(pinEl)"); ok("the code keeps digits only, four at most", w.run("_homeFirst.pin")==="1234"&&w.run("pinEl.value")==="1234"); }
  // ── HOMELOOK: the Evening look ──
  const LOOK=cut("// HOMELOOK_START","// HOMELOOK_END");
  ok("HOMELOOK once, after the survey, before the boot", src.split("// HOMELOOK_START").length===2&&src.indexOf("// HOMELOOK_START")>src.indexOf("// SETUPSURVEY_END"));
  const look=(fam)=>{ const c={homeSiteOn:()=>fam==="home",document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild(){ c.css=(c.css||0)+1; }},documentElement:{}},haAuthShow(){ c.old=(c.old||0)+1; },svyHtml:()=>'<b style="background:#fff;color:#1f2937">x</b><i style="background:#bfdbfe;color:#1e3a8a">Now</i><button style="background:#2B7A78;color:#fff">Save</button>',haAppName:()=>"Howe Academy",homeEveBrand:()=>""}; vm.createContext(c); vm.runInContext(LOOK,c); return c; };
  { const c=look("other"); ok("any other family: no style added, the sign-in card and the survey are the same functions, unchanged", !c.css&&/background:#fff;color:#1f2937/.test(c.svyHtml())&&(c.haAuthShow(),c.old===1)); }
  { const c=look("home"), h=c.svyHtml(); ok("home edition: the survey's light colors turn evening, tags stay readable", h==='<b style="background:#1f2937;color:#fff">x</b><i style="background:#9fd8d4;color:#0f3a38">Now</i><button style="background:#a5b4fc;color:#111827">Save</button>', h);
    ok("the sign-in card keeps its three ids, so signing in works as before", /id="ha-auth-e"/.test(c.homeSignInHtml())&&/id="ha-auth-p"/.test(c.homeSignInHtml())&&/id="ha-auth-b"/.test(c.homeSignInHtml())&&/id="ha-auth-m"/.test(c.homeSignInHtml())); }
  { const lum=h=>{ const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)); return .2126*c[0]+.7152*c[1]+.0722*c[2]; }, cr=(a,b)=>{ const x=lum(a),y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
    const pairs=[["#ffffff","#111827"],["#c7d2fe","#111827"],["#c7d2fe","#1f2937"],["#a5b4fc","#111827"],["#a5b4fc","#1f2937"],["#111827","#a5b4fc"],["#9ca3af","#1f2937"],["#fca5a5","#111827"],["#ffffff","#312e81"],["#c7d2fe","#312e81"],["#0f3a38","#9fd8d4"],["#1e1b4b","#a5b4fc"],["#c7d2fe","#273449"],["#a5b4fc","#1e2a4a"],["#e0e7ff","#1f2937"]];
    ok("every text color reads on its background (4.5 to 1 or better)", pairs.every(p=>cr(p[0],p[1])>=4.5), pairs.map(p=>p.join("/")+" "+cr(p[0],p[1]).toFixed(1)).filter(s=>+s.split(" ")[1]<4.5)); }
  console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
})();

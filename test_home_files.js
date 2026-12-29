/*
 * Node tests — 🗂 HOMEFILES (inside HOMESITE): on the shared families' project every file goes in the family's own folder.
 * Her ask 2026-12-27 ("a new family gets its own space, with its photos kept apart from everyone else's" → "okay go on those too").
 *   · Off the home edition (Howe, DeWalt, Burris, the class site, no family file) → returns false and Storage is not even asked for:
 *     every file already saved, and every new one, stays on the path it has today.
 *   · On it → families/<fid>/ in front of every path, once, whoever asks; links (refFromURL) are left alone.
 *   · Every place in the app that writes, lists or deletes a file goes through firebase.storage().ref(…), so none can slip past.
 * The lock itself (Storage rules) is tested against Firebase's own local copy in howe-academy-service/families.     run: node test_home_files.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0;
const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  "+JSON.stringify(x).slice(0,300):"")); } };
const cut=(s,a,b)=>{ const i=s.indexOf(a), j=s.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return s.slice(i,j+b.length); };
const BLOCK=cut(src,"// HOMEFILES_START","// HOMEFILES_END"), ON=cut(src,"function homeSiteOn(){","\n");

function run(family, opt){
  opt=opt||{}; const G={asked:0, paths:[], urls:[]};
  class Store{ constructor(){ this.tag="svc"; } ref(p){ if(this.tag!=="svc") throw new Error("lost this"); if(/^[a-z]+:\/\//i.test(String(p))) throw new Error("use refFromURL"); G.paths.push(p); return {fullPath:p}; } refFromURL(u){ G.urls.push(u); return {u}; } }
  const one=new Store();
  const ctx={ window:{HA_FAMILY:family}, firebase:{ storage(){ G.asked++; if(opt.noBucket) throw new Error("no default bucket"); return one; } } };
  vm.createContext(ctx); vm.runInContext(ON+"\n"+BLOCK, ctx); G.ret=vm.runInContext("homeFiles()",ctx); G.st=()=>ctx.firebase.storage(); G.again=()=>vm.runInContext("homeFiles()",ctx); return G;
}
const HOME={edition:"home",homeRemembered:true,familyId:"fam-abc234"};

console.log("── every other family: nothing changes ──");
for(const [n,f] of [["Howe",{familyId:"howe"}],["DeWalt",{familyId:"dewalt"}],["Burris",{familyId:"burris"}],["the class site",{edition:"envirothon",familyId:"x"}],["no family file",undefined],["the home edition before the family is known",{edition:"home",homeRemembered:false,familyId:"_home"}]]){
  const G=run(f); ok(n+" → false, Storage never asked for", G.ret===false&&G.asked===0);
  G.st().ref("pictures/a.jpg"); ok(n+" → a file keeps its plain path", G.paths[0]==="pictures/a.jpg");
}
console.log("── the home edition ──");
{ const G=run(HOME); ok("on", G.ret===true);
  for(const p of ["pictures/units/x_1.jpg","workbooks/b1/p1.jpg","workbooks/b1","songs/1_a.mp3","kidArt/k1/9.jpg","notebookActivities/math/b2"]) G.st().ref(p);
  ok("every path sits in this family's folder", G.paths.length===6&&G.paths.every(p=>p.indexOf("families/fam-abc234/")===0)&&G.paths[2]==="families/fam-abc234/workbooks/b1", G.paths);
  G.paths.length=0; G.again(); G.again(); G.st().ref("a.jpg"); ok("called again: still one folder, not two", G.paths[0]==="families/fam-abc234/a.jpg", G.paths);
  G.paths.length=0; G.st().ref("/a.jpg"); G.st().ref(); G.st().ref(""); ok("a leading slash or no path stays inside the folder", JSON.stringify(G.paths)===JSON.stringify(["families/fam-abc234/a.jpg","families/fam-abc234/","families/fam-abc234/"]), G.paths);
  G.st().refFromURL("https://firebasestorage.googleapis.com/v0/b/x/o/y"); ok("a saved link is used as it is", G.urls.length===1&&G.urls[0].endsWith("/o/y")); }
{ const G=run(HOME,{noBucket:true}); ok("no file storage on the project yet → false, no crash (pictures fall back the way they do today)", G.ret===false); }
console.log("── nothing slips past ──");
{ const HD=cut(src,"function homeDb(){","\n"), init=cut(src,"function initFb() {","\n}\n"), a=init.indexOf("homeDb()"), c=init.indexOf(".on(");
  ok("set in homeDb, once the family is known and before its database opens; initFb opens that before any listener", HD.indexOf("homeFiles();")>HD.indexOf("return null; const f")&&HD.indexOf("homeFiles();")<HD.indexOf(".database(f.dbUrl)")&&a>0&&c>a);
  const files=fs.readdirSync(__dirname).filter(f=>/\.(js|html)$/.test(f)&&!/^(test_|vendor-)/.test(f)), odd=[];
  for(const f of files) for(const [i,l] of fs.readFileSync(path.join(__dirname,f),"utf8").split("\n").entries()){
    const s=l.replace(/\/\/.*$/,""); if(/\.storage\(/.test(s)&&!/firebase\.storage\(\)(\.ref\(|\.refFromURL\(|[;,}\s])/.test(s)&&f!=="classes.js") odd.push(f+":"+(i+1));
    if(/new firebase\.storage|ref\(["'`]gs:/.test(s)) odd.push(f+":"+(i+1)); }
  ok("every use of Storage goes through firebase.storage() (the class platform has its own project)", odd.length===0, odd); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

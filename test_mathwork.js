// test_mathwork.js — ✏️ MATHWORK's own file (mathwork.js), with no app round it: which card is worked out on paper, the problems it makes and
// their answers (each checked a second way where that can be done), and the rules: three right days, a miss, checkups, one skill coming back.
//   Made 2026-12-28 with MATHWORK ("Yes, build the math"). The app is test_mathwork_app.js, the notebooks test_mathwork_nb.js.
"use strict";
const A=require("assert"),fs=require("fs"),path=require("path"),vm=require("vm");
const M=(()=>{const w={};new Function("window","module",fs.readFileSync(path.join(__dirname,"mathwork.js"),"utf8"))(w,undefined);return w.HoweMathWork})();
const day=i=>M.addD("2027-01-04",i),row=(s,k,ok,c)=>[s,k,c||0,ok?1:0].join("|");
let n=0,fails=0;const T=(nm,f)=>{try{f();n++;console.log("  ✓ "+nm)}catch(e){fails++;console.log("  ✗ "+nm+": "+String(e.message).slice(0,600))}};
// ── which card goes where ──
const S=require("./test_fixtures/demo_week_sandbox.js"),clock=S.makeClock(Date.parse("2027-01-04T09:00:00-05:00"));clock.boot=clock.now;const sched=S.makeScheduler(clock);
const dev=S.bootDevice({name:"t",dev:"t",clock,sched,db:S.makeDb({},clock,sched),indexPath:path.join(__dirname,"index.html"),family:{familyId:"demo",familyName:"Demo",firebase:{apiKey:"d",databaseURL:"https://demo.local",projectId:"d"},roster:[{id:"nora",name:"Nora",color:"#111",badge:"#eee",schoolAge:true,grade:"2"}]}});
const ST=dev.get("STARTER_UNITS"),have={};let total=0,paper=0;const wrong=[];
Object.keys(M.UNITS).forEach(id=>{const u=ST[id]();(u.decks||[]).forEach(d=>(d.cards||[]).forEach(c=>{total++;have[d.key+"|"+c.name]=1;const k=M.skillsOf(d.key,c.name);if(k){paper++;if(k.indexOf(id+":"+c.stage)<0)wrong.push(id+":"+c.stage+" "+c.name)}}))});
T("every card in the table is a card of its unit, at its stage",()=>{A.deepEqual(wrong.slice(0,5),[]);const gone=[];Object.keys(M.CARDS).forEach(d=>Object.keys(M.CARDS[d]).forEach(k=>String(M.CARDS[d][k]).split("¦").forEach(w=>{if(!have[d+"|"+w])gone.push(d+" "+w)})));A.deepEqual(gone.slice(0,5),[])});
T("the sort she saw: how many are worked out on paper",()=>{A.equal(paper,2233);A(total-paper>2300,total)});
T("facts and definitions stay in the drills",()=>[["Math Facts","7×8"],["Math Facts","4+2"],["Before Algebra","What is the order of operations?"],["Add and Subtract","20 + 10"],["Money","How much is a dime worth?"]].forEach(c=>A.equal(M.skillsOf(c[0],c[1]),null,c.join(" "))));
T("a mom's own deck is never sorted",()=>{A.equal(M.skillsOf("My sums","342 + 215"),null)});
// ── the problems ──
let bad=0,N=0;const KT={};
for(const k in M.SK)M.SK[k].kinds.forEach((kd,i)=>{const seen=new Set();for(let s=0;s<60;s++){let p;try{p=kd.m(M.rng(k+i+"|"+s))}catch(e){if(bad++<25)console.log("ERR",k,kd.n,e.message);break}N++;
 if(!p||!p.q||p.a==null||/NaN|undefined|null|Infinity/.test(kd.n==="what kind of slope"?"":p.q+p.a+(p.h||"")+(p.pic||""))){if(bad++<25)console.log("BAD",k,kd.n,p&&p.q,p&&p.a,p&&p.h);break}
 if(!M.check(p,p.t==="c"?p.a:M.plain(p.a))){if(bad++<25)console.log("CHK",k,kd.n,p.t,p.q,"=>",p.a);break}
 if(p.opts&&(p.opts.indexOf(p.a)<0||new Set(p.opts).size!==p.opts.length)){if(bad++<25)console.log("OPTS",k,kd.n,p.q,p.opts,p.a);break}
 seen.add(p.q+p.a+(p.pic||""));KT[p.t]=1}
 if(seen.size<3)bad++});
T("every kind of problem is whole, and its own answer is taken as right",()=>{A.equal(bad,0);A(N>20000,N)});
function ev(s){ s=M.plain(s).replace(/(\d) (\d+)\/(\d+)/g,"($1+$2/$3)").replace(/(\d+)\/(\d+)/g,"($1/$2)").replace(/(\d),(?=\d{3})/g,"$1").replace(/[−–]/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/√(\d+)/g,"Math.sqrt($1)").replace(/π/g,"Math.PI");
 s=s.replace(/([\d.)])([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(m,a,b)=>a+"**("+b.replace(/⁻/g,"-").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>"⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c))+")").replace(/(\d)\(/g,"$1*(").replace(/-(\(?[\d.]+\)?)\*\*/g,"-1*$1**");
 if(!/^[\d.+\-*/() Mathsqr.PI]+$/.test(s)||!/\d/.test(s))return NaN;try{return Function("return ("+s+")")()}catch(e){return NaN}}
{const near=(a,b)=>Math.abs(a-b)<1e-6*Math.max(1,Math.abs(b));let c={expr:0,solve:0,how:0,none:0,blank:0};const none={},bad=[];
for(const k in M.SK)M.SK[k].kinds.forEach((kd,i)=>{for(let s=0;s<60;s++){const p=kd.m(M.rng("v"+k+i+s));let done=0;const A=M.toNum(p.a);
 let v=ev(p.q.replace(/ = $/,""));if(!isNaN(v)&&/[+−×÷√⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(p.q)){done=1;c.expr++;let a=p.t==="r"?(()=>{const q=p.a.match(/\d+/g).map(Number);const [x,y]=p.q.replace(/,/g,"").split(" ÷ ").map(Number);return q[0]*y+q[1]===x&&q[1]<y?v:NaN})():(isNaN(A)?ev(p.a):A);if(!near(a,v))bad.push([k,kd.n,p.q,p.a,v])}
 let m=/^Solve ([^:]+)$/.exec(p.q);if(!done&&m&&/ = /.test(p.a)&&!/ and /.test(p.q)){const L=p.a[0],[l,r]=m[1].split(" = ").map(z=>ev(z.replace(new RegExp("(\\d)"+L,"g"),"$1×"+L).replace(new RegExp(L,"g"),"("+p.a.split("= ")[1]+")")));done=1;c.solve++;if(!near(l,r))bad.push([k,kd.n,p.q,p.a,l,r])}
 m=/^Solve (.+) and (.+)$/.exec(p.q);if(!done&&m){const x=ev(/x = ([^,]+)/.exec(p.a)[1]),y=ev(/y = (.+)/.exec(p.a)[1]);[m[1],m[2]].forEach(e=>{const[l,r]=e.split(" = ").map(z=>ev(z.replace(/(\d)([xy])/g,"$1×$2").replace(/x/g,"("+x+")").replace(/y/g,"("+y+")")));if(!near(l,r))bad.push([k,kd.n,p.q,p.a])});done=1;c.solve++}
 if(!done&&/▢/.test(p.q)&&/ = /.test(p.q)&&!isNaN(A)){const e=p.q.split(/, so | is /).pop().split(" = ").map(z=>ev(z.replace(/▢/g,"("+A+")")));if(e.length===2&&!e.some(isNaN)){done=1;c.blank++;if(!near(e[0],e[1]))bad.push([k,kd.n,p.q,p.a])}}
 if(!done&&p.h&&!isNaN(A)){const hv=ev(p.h.replace(/^first /,"").replace(/ = .*/,""));if(!isNaN(hv)&&/[+−×÷]/.test(p.h)){done=1;const full=ev(p.h);c.how++;if(!near(hv,A)&&!/ = |, then/.test(p.h)&&!/percent|%/.test(p.a))bad.push(["HOW",k,kd.n,p.q,p.a,p.h,hv]);}}
 if(!done){c.none++;(none[k+" "+kd.n]=none[k+" "+kd.n]||p.q+" => "+p.a+(p.h?"  ["+p.h+"]":""))}}});

T("worked a second way, the answers agree",()=>{const b=bad.filter(x=>x[0]!=="HOW");A.equal(b.length,0,b.slice(0,3).join(" ; "));A(c.expr+c.solve+c.how+c.blank>10000,JSON.stringify(c))})}
// ── the rules ──
const F="fractions_path:12",G="ratio_path:2",nk=M.SK[F].kinds.length;const all=ok=>M.SK[F].kinds.map((x,i)=>row(F,i,ok));
T("nothing marked, nothing counts",()=>{A.deepEqual(M.fold({weeks:{20:{on:"x",d:{"2027-01-04":["a"]}}}}),{})});
T("three right days",()=>{const m={};for(let i=0;i<3;i++){m[day(i)]={r:all(1)};A.equal(M.fold({marks:m})[F].st,i<2?"new":"learned")}});
T("a miss starts the count over",()=>{const m={[day(0)]:{r:all(1)},[day(1)]:{r:all(1)},[day(2)]:{r:[row(F,0,1),row(F,1,0)]},[day(3)]:{r:all(1)},[day(4)]:{r:all(1)}};const s=M.fold({marks:m})[F];A.equal(s.st,"new");A.equal(s.run,2);m[day(7)]={r:all(1)};A.equal(M.fold({marks:m})[F].st,"learned")});
T("missed kind asked first",()=>{const m={[day(0)]:{r:[row(F,0,1),row(F,2,0)]}};const p=M.plan({kid:"k",days:[day(1)],n:4,open:[F,G],st:M.fold({marks:m})});A(p[day(1)].some(x=>x.s===F&&x.k===2))});
const L={};for(let i=0;i<3;i++)L[day(i)]={r:all(1)};
T("checkup dates 7 14 28 56",()=>{const m=Object.assign({},L);let s=M.fold({marks:m})[F],d=[];for(let i=0;i<4;i++){d.push((Date.parse(s.due)-Date.parse(s.at))/864e5);const x=s.due;m[x]={r:[row(F,0,1,1)]};s=M.fold({marks:m})[F]}A.deepEqual(d,[7,21,49,105])});
T("a missed checkup brings back only that skill",()=>{const m=Object.assign({},L),b={[G]:"2026-12-01","muldiv_path:14":"2026-12-01"};m[day(9)]={r:[row(F,1,0,1),row(G,0,1,1)]};const s=M.fold({marks:m,base:b});A.equal(s[F].st,"again");A.equal(s[G].st,"learned");A.equal(s["muldiv_path:14"].st,"learned");m[day(10)]={r:[row(F,1,1,2)]};A.equal(M.fold({marks:m,base:b})[F].st,"again");m[day(11)]={r:[row(F,1,1,2)]};const z=M.fold({marks:m,base:b})[F];A.equal(z.st,"learned");A.equal(z.due,day(18))});
T("stuck at ten",()=>{const m={};for(let i=0;i<10;i++){A(!(M.fold({marks:m})[F]||{}).stuck);m[day(i)]={r:[row(F,0,i%2)]}}A(M.fold({marks:m})[F].stuck);const z=M.fold({marks:m,moved:{[F]:day(11)}})[F];A.equal(z.st,"learned");A(!z.stuck);A(!M.holds({[F]:z},F))});
T("only what is asked",()=>{for(const n0 of [3,4,5,6]){const st=M.fold({base:{"muldiv_path:14":"2026-11-01","fractions_path:8":"2026-11-02"}});const p=M.plan({kid:"z"+n0,days:[0,1,2,3,4].map(day),n:n0,open:[F,G,"measure_path:16"],st});for(const d in p){A.equal(p[d].length,n0);A(p[d].some(x=>x.c===0))}const q=[].concat(...Object.values(p)).map(M.keyOf);A.equal(new Set(q).size,q.length)}});
T("new numbers next week",()=>{const st=M.fold({}),a=M.plan({kid:"z",days:[day(0)],n:6,open:[F],st}),b=M.plan({kid:"z",days:[day(7)],n:6,open:[F],st,avoid:a[day(0)].map(M.keyOf)});A(!a[day(0)].some(x=>b[day(7)].some(y=>M.keyOf(x)===M.keyOf(y))))});
T("nothing open: checkups only",()=>{const p=M.plan({kid:"z",days:[day(0)],n:4,open:[],st:M.fold({base:{[F]:"2026-01-01"}})});A(p[day(0)].length===1&&p[day(0)][0].s===F&&p[day(0)][0].c===1)});
T("nothing at all",()=>{A.deepEqual(M.plan({kid:"z",days:[day(0)],n:4,open:[],st:{}})[day(0)],[])});
T("pack",()=>{for(const k in M.SK){const p=M.make("a"+k,k,0,1);const u=M.unpack(M.pack(p));A.equal(u.s,k);A.equal(u.c,1);A(u.q&&u.a)}});
T("a kind missed last has to be right before the skill is learned",()=>{const m={[day(0)]:{r:all(1)},[day(1)]:{r:[row(F,2,0)]}};for(let i=2;i<6;i++)m[day(i)]={r:[row(F,0,1),row(F,1,1)]};A.equal(M.fold({marks:m})[F].st,"new");m[day(6)]={r:[row(F,2,1)]};A.equal(M.fold({marks:m})[F].st,"learned")});
T("a page printed again is the same page",()=>{let b=0;for(let t=0;t<30;t++){const ks=Object.keys(M.SK),op=[0,1,2,3,4].map(i=>ks[(t*7+i*31)%ks.length]),p=M.plan({kid:"r"+t,days:[day(0),day(1),day(2)],n:3+t%4,open:op,st:{}});for(const d in p)p[d].forEach(x=>{const y=M.again("r"+t,d,M.pack(x));if(y.q!==x.q||y.a!==x.a||y.pic!==x.pic)b++})}A.equal(b,0)});
T("seven topics open: each one gets its turn in a week",()=>{const ks=["fractions_path:12","ratio_path:2","before_algebra_path:6","measure_path:16","muldiv_path:14","money_path:13","shapes_path:9"],p=M.plan({kid:"many",days:[0,1,2,3,4].map(day),n:6,open:ks,st:{}}),c={};for(const d in p)p[d].forEach(x=>c[x.s]=(c[x.s]||0)+1);ks.forEach(k=>A(c[k]>=3,k))});
console.log("\n"+n+" passed, "+fails+" failed");process.exit(fails?1:0);

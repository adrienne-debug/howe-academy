// test_mathwork_nb.js — ✏️ MATHWORK in the notebooks (notebooks.js MATHWORK): the sheet goes in every notebook, right after the first sheet, every
// day's strip names it, the boxes that print a drill card leave the paper cards out, and with nothing handed over every byte is as before.
"use strict";
const A=require("assert"),fs=require("fs"),path=require("path"),R=f=>fs.readFileSync(path.join(__dirname,f),"utf8"),NBS=R("notebooks.js"),IX=R("index.html"),FX=require("./test_fixtures/mathwork_out.js");
let n=0,bad=0;const T=(nm,f)=>{try{f();n++;console.log("  ✓ "+nm)}catch(e){bad++;console.log("  ✗ "+nm+": "+String(e.message).slice(0,500))}};
const TYPES={ben:"lib12",cy:"lib34",dee:"lib56",sam:"lib78",kay:"libk",zara:"g4"};
const load=(src,lib)=>{const w={haNbTypeOf:k=>TYPES[k]||""};if(lib)new Function("window","module",R("mathwork.js"))(w,undefined);new Function("window","document",src)(w,undefined);return w};
const W=load(NBS,1),NB=W.HoweNotebooks,M=W.HoweMathWork,OLD=load(FX.nb(NBS)).HoweNotebooks;
const DN=["monday","tuesday","wednesday","thursday","friday"],DATES={};DN.forEach((d,i)=>{DATES[d]="January "+(11+i)});const isos=DN.map((d,i)=>"2027-01-"+(11+i));
const cards=[["Add and Subtract","342 + 215","557"],["Before Algebra","30 − 4 × 7","2"],["State Capitals","Utah","Salt Lake City"],["Science","seed","it grows into a plant"]].map((c,i)=>({id:"c"+i,subject:c[0],prompt:c[1],answer:c[2],status:"active",tier:"weekly",drop_count:0}));
const ctx=(k,g,o)=>Object.assign({kidName:"Rosie",nbKidName:"Rosie",grade:g,weekNum:"week20",weekDates:"January 11–15, 2027",weekData:{dates:DATES,tasks:DN.map(d=>({who:k,day:d,title:"🧮 Math",time:"8:00 AM"}))},extraPages:{},units:[],masteryItems:cards.map(c=>Object.assign({},c)),letterSounds:{}},o||{});
const work=(k,per,open,young)=>({kid:k,wk:"week20",name:"Rosie",week:20,dates:"January 11–15, 2027",days:M.plan({kid:k,days:isos,n:per,open,st:{}}),young,label:x=>M.NAMES[x]||"Math",dayName:i=>[["Mon","Tue","Wed","Thu","Fri"][isos.indexOf(i)],"Jan "+i.slice(8)]});
const KIDS=[["lucy","1st Grade",4,["addsub_path:3","math_fluency_path:6"],1],["ellis","4th Grade",5,["math_fluency_path:7","fractions_path:8"],0],["lincoln","6th Grade",6,["before_algebra_path:3","ratio_path:1"],0],["julian","Pre-K",2,["math_fluency_path:4"],1],["ben","2nd Grade",4,["addsub_path:5","money_path:7"],1],["cy","3rd Grade",5,["muldiv_path:14"],0],["dee","5th Grade",6,["fractions_path:12","ratio_path:2"],0],["sam","8th Grade",6,["before_algebra_path:6"],0]];
T("the take-it-out helper takes out all of it, and leaves a tree without it alone",()=>{const o=FX.out(IX),b=FX.nb(NBS);A(!/MATHWORK|mathwork|mwLib|mwNowHTML|mwUnitRowHtml/.test(o));A(!/MATHWORK|mathWork/.test(b));A.equal(FX.out(o),o);A.equal(FX.nb(b),b);A(!/mathwork/.test(FX.sw(R("sw.js"))))});
KIDS.forEach(([k,g,per,open,y])=>{
  T(k+", "+g+": nothing handed over, every byte as before",()=>A(JSON.stringify(NB.generate(k,ctx(k,g)))===JSON.stringify(OLD.generate(k,ctx(k,g)))));
  T(k+": one sheet, after the first sheet, on every day's strip, answers for the grown-up only",()=>{const m=work(k,per,open,y),o=NB.generate(k,ctx(k,g,{mathWork:m})),h=o.student,pg=(h.match(/data-mw-page="1"/g)||[]).length;A(pg===1||pg===2,"pages "+pg);
    const at=[...h.matchAll(/<div class="page[" ][^>]*>/g)].findIndex(x=>/data-mw-page/.test(x[0]));A.equal(at,2,"it is page "+(at+1));A((h.match(/✏️ ?(?:<[^>]+>)*Math practice/g)||[]).length>=5||(h.match(/Math practice/g)||[]).length>=7,"strips");
    A(!/data-mw-page="key"/.test(h));A(/data-mw-page="key"/.test(o.parent));const nq=(h.match(/class="mw-c"/g)||[]).length;A.equal(nq,isos.reduce((a,d)=>a+m.days[d].length,0));
    A(JSON.stringify(NB.generate(k,ctx(k,g,{mathWork:m})))===JSON.stringify(o),"printed again it is the same")})});
T("a card that is worked out on paper is on its weekly page, and in no Look back or Today's math box",()=>{const Q=[];for(let i=0;i<14;i++)Q.push({id:"q"+i,subject:"Multiply and Divide",prompt:(20+i)+" × 7",answer:String(140+7*i),status:"active",tier:"weekly",drop_count:0});
  [["dee","5th Grade"],["cy","3rd Grade"],["ellis","4th Grade"],["lincoln","6th Grade"]].forEach(([k,g])=>{const on=p=>NB.generate(k,ctx(k,g,{masteryItems:Q.map(c=>Object.assign({},c,p?{mwPaper:true}:{}))})).student.split(/<div class="page[" ]/).filter(x=>/\d\d × 7/.test(x)).length;A(on(0)>3,k+" control "+on(0));A.equal(on(1),1,k)})});
console.log("\n"+n+" passed, "+bad+" failed");process.exit(bad?1:0);

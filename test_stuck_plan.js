/*
 * 🎯 Stuck-card practice plan (STUCKPLAN, Andrew's ask 2026-12-14). Pulls the block out of index.html and checks:
 *   · it finds the same cards the 🩹 Stuck Cards report does (✗ ≥4, below weekly, active/introduction)
 *   · the level steps up with the miss count (4–5 → 1, 6–7 → 2, 8+ → 3) and the method fits the deck
 *   · no more than 5 cards planned at once; the rest wait, worst first
 *   · look-alike twins (6×8 / 7×8, was / saw) are named
 *   · the kid's printed page never shows the answer or a spelling word; Mom's guide may
 *   · ✨ hook ideas: the prompt sends no names, the reply is read safely, hooks show on Mom's guide only
 *   · Mom-only, and the block writes nothing (no db, no storage; its one request goes to Claude)
 *   run:  node test_stuck_plan.js
 */
const fs=require("fs"), path=require("path");
let pass=0, fail=0;
function ok(n,c,x){ if(c){pass++;console.log("  ok  - "+n);} else {fail++;console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x)+")":""));} }
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
const A=src.indexOf("// STUCKPLAN_START"), Z=src.indexOf("// STUCKPLAN_END");
ok("the STUCKPLAN block is there",A>0&&Z>A);
const block=src.slice(A,Z);
let mom=true;
const esc=s=>String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const cap=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
const S=new Function("esc","cap","momHere","masteryData",block+"\nreturn {stpStuckList,stpLevel,stpKind,stpTwin,stpPrereq,stpBuildPlan,stpPrintHtml,stpKidLine,stpBtnHtml,stpHookPrompt,stpReadHooks,stpHookHtml,STP_MAX};")(esc,cap,()=>mom,{});

const it=(id,subject,prompt,x)=>Object.assign({id,subject,prompt,tier:"daily",status:"active"},x||{});
const sess=(misses)=>{ const out=[]; Object.keys(misses).forEach(id=>{ for(let k=0;k<misses[id];k++) out.push({items:[{id,result:"m"},{id:"zz",result:"c"}]}); }); return out; };

console.log("finds the same cards as the 🩹 report");
{ const items=[it("a","Math Facts","7×8"),it("b","Math Facts","6×9",{tier:"weekly"}),it("c","Math Facts","9×9",{status:"graduated"}),it("d","Math Facts","8×9"),it("e","Spelling","receive",{status:"introduction"})];
  const L=S.stpStuckList(items,sess({a:5,b:9,c:9,d:3,e:4}));
  ok("✗ ≥4, below weekly, active or introduction",JSON.stringify(L.map(x=>x.it.id))==='["a","e"]',L.map(x=>x.it.id));
  ok("worst first",L[0].n===5); }
{ // the report's own filter, sliced out of mastAdminStuckHtml, agrees
  const rep=src.slice(src.indexOf("function mastAdminStuckHtml(){"),A);
  ok("report still uses ≥4 misses and the same ladder cut",/_miss\[i\.id\]>=4&&\(_rank\[i\.tier\|\|"daily"\]\|\|0\)<3&&\(i\.status==="active"\|\|i\.status==="introduction"\)/.test(rep));
  ok("the report shows the 🎯 button",/stpBtnHtml\(masteryKid\)/.test(rep)); }

console.log("levels and methods");
ok("4,5 → 1; 6,7 → 2; 8,12 → 3",[4,5,6,7,8,12].map(S.stpLevel).join("")==="112233");
ok("deck → kind",[["Math Facts","math"],["Sight Words","seesay"],["Letters","seesay"],["Spelling","spell"],["Vocabulary","link"],["State Capitals","link"],["Greek & Latin Roots","link"],["Science","explain"],["Grammar","explain"],["U.S. History","explain"]]
  .every(([s,k])=>S.stpKind({subject:s})===k));
{ const items=[it("a","Math Facts","7×8"),it("b","Sight Words","was"),it("c","Science","photosynthesis"),it("d","Spelling","necessary"),it("e","Vocabulary","ambiguous")];
  const P=S.stpBuildPlan(items,sess({a:9,b:6,c:7,d:4,e:5}));
  const by=id=>P.cards.find(c=>c.id===id);
  ok("level 3 math: stop drilling, teach it, the skill it leans on",by("a").level===3&&/Stop drilling/.test(by("a").steps.join(" "))&&/8 × 6/.test(by("a").steps.join(" ")),by("a").steps);
  ok("level 2 sight word: incremental rehearsal",by("b").level===2&&/Incremental rehearsal/.test(by("b").steps[0]));
  ok("level 2 concept: explain / example / picture",by("c").level===2&&/Explain/.test(by("c").steps[0]));
  ok("level 1 spelling: a hook + three short rounds on different days",by("d").level===1&&/tricky part/.test(by("d").steps[0])&&/three different days/.test(by("d").steps[1]));
  ok("level 1 vocabulary: keyword picture",/keyword picture/.test(by("e").steps[0])); }

console.log("no more than 5 at once");
{ const items=[], m={}; for(let k=0;k<8;k++){ items.push(it("x"+k,"Math Facts",(k+2)+"+"+(k+3))); m["x"+k]=4+k; }
  const P=S.stpBuildPlan(items,sess(m));
  ok("5 planned",P.cards.length===S.STP_MAX&&S.STP_MAX===5);
  ok("3 waiting, and the planned ones are the most-missed",P.waiting.length===3&&P.cards[0].n===11&&P.waiting.every(w=>w.n<=P.cards[4].n)); }

console.log("look-alikes");
{ const items=[it("a","Math Facts","7×8"),it("b","Math Facts","6×8"),it("c","Sight Words","was"),it("d","Sight Words","saw"),it("e","Math Facts","8×6",{status:"graduated"}),it("f","Math Facts","2×3")];
  ok("7×8 ↔ 6×8",S.stpTwin(items[0],items)==="6×8");
  ok("was ↔ saw",S.stpTwin(items[2],items)==="saw");
  ok("no twin for 2×3",S.stpTwin(items[5],items)==="");
  const P=S.stpBuildPlan(items,sess({a:4}));
  ok("named in the plan, practise alone first",/Look-alike: "6×8"/.test(P.cards[0].steps.join(" "))); }

console.log("the kid's page never supplies the answer");
{ const items=[it("a","Spelling","necessary"),it("b","Math Facts","7×8",{answer:"56"}),it("c","Vocabulary","ambiguous",{answer:"open to more than one meaning"})];
  const P=S.stpBuildPlan(items,sess({a:6,b:6,c:6}));
  const html=S.stpPrintHtml("ellis",P), kidPage=html.slice(html.indexOf("practice page"));
  ok("Mom's guide shows answers",/answer: 56/.test(html)&&/open to more than one meaning/.test(html));
  ok("kid page: no spelling word",!/necessary/.test(kidPage),kidPage);
  ok("kid page: no math answer",!/56/.test(kidPage));
  ok("kid page: no meaning",!/open to more than one/.test(kidPage));
  ok("kid page: a blank for the math",/7×8 = ______/.test(kidPage)); }
{ const P=S.stpBuildPlan([it("a","Spelling","<b>")],sess({a:4})); ok("text is escaped",!/<b>/.test(S.stpPrintHtml("x",P).replace(/<\/?b>/g,""))); }

console.log("Mom only, and nothing written");
mom=false; ok("no button off Mom mode",S.stpBtnHtml("ellis")==="");
mom=true; ok("button in Mom mode",/Make a practice plan/.test(S.stpBtnHtml("ellis")));
ok("stpOpen / stpPrint check momHere",/function stpOpen\(kid\)\{\s*if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return;/.test(block)&&/function stpPrint\(kid\)\{\s*if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return;/.test(block));
{ const code=block.replace(/^\s*\/\/.*$/mg,"");
  ok("no database or storage in the block",!/\bdb\b|firebase|localStorage|HA_LS|\bref\(|\.set\(|\.update\(|\bsv\(/i.test(code));
  ok("one request, only to Claude (✨ Hook ideas)",(code.match(/fetch\(/g)||[]).length===1&&(code.match(/https?:\/\/[^\s"'`]+/g)||[]).every(u=>u==="https://api.anthropic.com/v1/messages"));
  ok("stpHooks checks momHere",/async function stpHooks\(kid\)\{\s*if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return;/.test(block));
  ok("hooks fill each card's slot in place — the sheet isn't redrawn",/querySelectorAll\("#stp-dlg \.stp-hook"\)/.test(block)&&!/stp-dlg"\)\.innerHTML|ov\.innerHTML=h;[^\n]*stpHooks/.test(code)); }

console.log("✨ hook ideas");
{ const cards=[{id:"ell_7x8",subject:"Math Facts",prompt:"7×8",answer:"56"},{id:"ell_rec",subject:"Spelling",prompt:"receive"}];
  const pr=S.stpHookPrompt(cards);
  ok("prompt lists each card by id, deck and prompt",/ell_7x8 \| deck: Math Facts \| card: 7×8 \| answer: 56/.test(pr)&&/ell_rec \| deck: Spelling \| card: receive/.test(pr));
  ok("prompt carries no kid name",!/lincoln|ellis|lucy|julian/i.test(pr));
  const got=S.stpReadHooks('Sure! {"cards":[{"id":"ell_7x8","hook":"5,6,7,8: 56 = 7×8","example":"7×7=49, one more 7","prereq":"7×7"},{"id":"nope","hook":"x"}]} thanks',cards);
  ok("reads the JSON, keeps only cards that were asked",Object.keys(got).join()==="ell_7x8"&&got.ell_7x8.prereq==="7×7");
  ok("bad text → nothing, no throw",Object.keys(S.stpReadHooks("no json here",cards)).length===0&&Object.keys(S.stpReadHooks("{oops}",cards)).length===0);
  const P=S.stpBuildPlan([Object.assign(it("ell_7x8","Math Facts","7×8"),{answer:"56"})],sess({ell_7x8:6})); P.cards[0].hook=got.ell_7x8;
  const html=S.stpPrintHtml("ellis",P), kidPage=html.slice(html.indexOf("practice page"));
  ok("Mom's guide prints the hook",/Hook: 5,6,7,8/.test(html)&&/Builds on: 7×7/.test(html));
  ok("the kid page doesn't",!/5,6,7,8|Builds on|Hook:/.test(kidPage));
  ok("the sheet shows the hook under the card",/5,6,7,8/.test(S.stpHookHtml(got.ell_7x8))&&S.stpHookHtml(null)===""); }

console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);

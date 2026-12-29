/*
 * test_fixtures/sprint_stage_out.js — SPRINTSTAGE (every speed round can open, 2026-12-28) taken out of index.html, for the control tests (control_chain.js).
 * Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "// SPRINTSTAGE_START \u2014 \u23f1 a unit's speed rounds ask only for cards the kid can have (found 2026-12-29 on a pretend family). A card group can run\n// across stages (\"My five senses\": 5 Pre-K cards and 6 1st-grade cards), and a kid can start past the first stages, so a round could wait\n// forever on cards that kid is never given. Two rules, for a kid on a stage only: (1) a round keeps the stages the kid holds cards from and the\n// stage they're on; when it has none of those, the next stage ahead; (2) on a unit whose stages run straight, stages the kid started past leave\n// every round, and a round left empty is not listed. Units with side stages, or a kid on their own route, get rule 1 only. The keys and\n// labels stay, so best times stay. The same array when nothing changes; never an empty list. Writes nothing. Test: test_sprint_stages.js.\nfunction sprintStageRounds(u,kid,dk,rounds){\n  if(!Array.isArray(rounds)||!rounds.length||!u||!Array.isArray(u.stages)||u.stages.length<2) return rounds;\n  const ks=(u.kidStage||{})[kid], cur=ks?Number(ks.stage):NaN; if(!ks||ks.stage==null||ks.stage===\"\"||!isFinite(cur)) return rounds;\n  let items=masteryData[kid]; if(!Array.isArray(items)) items=Object.values(items||{});\n  const mine=new Set(); items.forEach(i=>{ if(i&&i.subject===dk) mine.add(i.prompt); });\n  const n=c=>(c&&c.stage!=null&&isFinite(Number(c.stage)))?Number(c.stage):null, held=new Set([cur]);\n  rounds.forEach(r=>((r&&r.cards)||[]).forEach(c=>{ if(n(c)!=null&&mine.has(c.name)) held.add(n(c)); }));\n  const straight=!u.stages.some(s=>s&&(s.openFrom!=null||s.sideOnly))&&!(typeof rbHas===\"function\"&&rbHas(u,kid));\n  let ch=false; const out=[];\n  rounds.forEach(r=>{ const cs=(r&&r.cards)||[]; let c=cs;\n    if(straight) c=c.filter(x=>n(x)==null||n(x)>=cur||held.has(n(x)));\n    if(!r.whole&&r.group!=null&&new Set(c.map(n)).size>1){\n      const got=c.filter(x=>n(x)==null||held.has(n(x)));\n      if(got.length) c=got; else { const up=c.map(n).filter(x=>x>cur); if(up.length){ const nx=Math.min.apply(null,up); c=c.filter(x=>n(x)===nx); } }\n    }\n    if(c.length===cs.length){ out.push(r); return; } ch=true; if(c.length) out.push(Object.assign({},r,{cards:c})); });\n  return (!ch||!out.length)?rounds:out;\n}\n// SPRINTSTAGE_END\n",
  ""
 ],
 [
  "    rounds.push({label:\"All \"+d.key,group:null,cards,whole:true});\n    if(typeof sprintStageRounds===\"function\") rounds.splice(0,rounds.length,...sprintStageRounds(u,kid,d.key,rounds));   // \u23f1 SPRINTSTAGE\n",
  "    rounds.push({label:\"All \"+d.key,group:null,cards,whole:true});\n"
 ],
 [
  "      gs.forEach(g=>rounds.push({key:u.id+\"|\"+d.key+\"|\"+g,group:g,cards:byG[g]})); }\n    rounds.push({key:u.id+\"|\"+d.key+\"|*\",group:null,whole:true,cards});\n    if(typeof sprintStageRounds===\"function\") rounds.splice(0,rounds.length,...sprintStageRounds(u,kid,d.key,rounds));   // \u23f1 SPRINTSTAGE\n",
  "      gs.forEach(g=>rounds.push({key:u.id+\"|\"+d.key+\"|\"+g,cards:byG[g]})); }\n    rounds.push({key:u.id+\"|\"+d.key+\"|*\",cards});\n"
 ]
];
function out(s) {
  if (s.indexOf("SPRINTSTAGE") < 0) return s;
  INDEX.forEach(([now, was], i) => { const at = s.indexOf(now); if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("sprint_stage_out: change " + i + " not found once: " + now.slice(0, 80)); s = s.slice(0, at) + was + s.slice(at + now.length); });
  if (s.indexOf("SPRINTSTAGE") >= 0) throw new Error("sprint_stage_out: a SPRINTSTAGE line is left"); return s;
}
module.exports = { out, controlChain: "2026-12-28s" };

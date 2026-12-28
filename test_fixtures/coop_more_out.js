/*
 * test_fixtures/coop_more_out.js — COOPMORE + BILLDATES (what else goes with a co-op day; bills due on certain dates, 2026-12-28) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself: the one block, and the lines outside it. A tree without COOPMORE_START is returned as it is;
 * a change not found exactly once throws.   require("./test_fixtures/coop_more_out.js").out(indexSrc)
 */
"use strict";
const A = "// COOPMORE_START", B = "// COOPMORE_END\n";
const LINES = [
  ["n(iso,ROSTER.indexOf(kid)>=0?kid:\"all\").concat((typeof coopEvs===\"function\")?coopEvs(iso,kid):[]).forEach(e=>{ const ls=evGoList(e,kid), b", "n(iso,ROSTER.indexOf(kid)>=0?kid:\"all\").forEach(e=>{ const ls=evGoList(e,kid), b"],
  ["function evGoTick(id,kid,key){ if(/^coop__/.test(id)&&typeof coopGoTick===\"function\") return coopGoTick(id,kid,key);   // 🏫 COOPMORE\n  const e=calEvents()[id]; if(!e||!_evGoId(id)||!_evGoPerson(kid)) return;\n", "function evGoTick(id,kid,key){ const e=calEvents()[id]; if(!e||!_evGoId(id)||!_evGoPerson(kid)) return;\n"],
  ["  return h+((typeof coopNightHTML===\"function\")?coopNightHTML(nx,k):''); }   // 🏫 COOPMORE\n", "  return h; }\n"],
  ["  if(typeof coopMomWins===\"function\") coopMomWins(iso).forEach(w=>out.push(w));   // 🏫 COOPMORE: she stays or teaches there\n", ""],
  ["function coopLateWin(c,ds){ c=coopAt(c,ds); if(!c||c.mode!==\"timed\"||!c.start) retur", "function coopLateWin(c,ds){ if(!c||c.mode!==\"timed\"||!c.start) retur"],
  ["// BILLDATES_START — 📅 a bill due on certain dates (co-op dues twice a year, one class fee): bills/<id>.freq = \"dates\",\n// dates:[\"<iso>\"…], paid:{<iso>:true}. The next unpaid date is what's due; all paid → it says so and never pops up again.\nfunction billDatesNext(b){ return (Array.isArray(b.dates)?b.dates:Object.values(b.dates||{})).filter(d=>/^\\d{4}-\\d{2}-\\d{2}$/.test(d)&&!(b.paid||{})[d]).sort()[0]||\"\"; }\nfunction billDatesPaid(id,b){ const d=billDatesNext(b); if(!d) return; (b.paid=b.paid||{})[d]=true; try{ HA_LS.setItem('ha_bills',JSON.stringify(billsData)); }catch(e){} if(typeof db!=='undefined'&&db&&!_dryRun()) db.ref('bills/'+id+'/paid/'+d).set(true); }\n// BILLDATES_END\n", ""],
  ["  if(b.freq===\"dates\"){ const d=billDatesNext(b); return {due:d||\"9999-12-31\",cycleKey:d}; }   // 📅 BILLDATES\n", ""],
  ["  const info=billDueInfo(b,todayIso); if(b.freq===\"dates\"&&!info.cycleKey) return {due:info.due,cycleKey:\"\",days:99999,state:\"paid\"};   // 📅 BILLDATES\n", "  const info=billDueInfo(b,todayIso);\n"],
  ["  if(b.freq===\"dates\") billDatesPaid(id,b); else {   // 📅 BILLDATES\n", ""],
  ["  if(typeof db!=='undefined'&&db) db.ref('bills/'+id+'/paidThrough').set(b.paidThrough); }\n", "  if(typeof db!=='undefined'&&db) db.ref('bills/'+id+'/paidThrough').set(b.paidThrough);\n"],
  ["  if(st.state===\"paid\") return \"✓ all paid\";   // 📅 BILLDATES\n", ""],
  ["        +(st.state===\"paid\"?'':'<button onclick=\"billMarkPaid(\\''+id+'\\')\" style=\"padding:4px 10px;border-radius:8px;border:1.5px solid #16a34a;background:#fff;color:#15803d;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap\">✓ Paid</button>')\n", "        +'<button onclick=\"billMarkPaid(\\''+id+'\\')\" style=\"padding:4px 10px;border-radius:8px;border:1.5px solid #16a34a;background:#fff;color:#15803d;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap\">✓ Paid</button>'\n"],
  ["    if(b.freq===\"dates\"){ const D=(Array.isArray(b.dates)?b.dates:Object.values(b.dates||{})).filter(d=>String(d).slice(0,7)===ym), m=_budAmt(b.amt); D.forEach(d=>{ r.n++; if(!m) r.noAmt++; if((b.paid||{})[d]){ r.nPaid++; r.paid+=m; } else { r.nDue++; r.due+=m; } }); return; }   // 📅 BILLDATES\n", ""],
  ["  for(const id in m){ const c=coopAt(m[id],ds); if(c&&c.mode===\"timed\"&&(c.kids||[]).i", "  for(const id in m){ const c=m[id]; if(c&&c.mode===\"timed\"&&(c.kids||[]).i"],
  ["nst id in m){ if(_coopHasDate(m[id],ds)){ const c=coopAt(m[id],ds); out.push(c===m[id]?c:Object.assign(c,{id:id})); } } return out; }   // 🏫 COOPMORE: that date's own hours\n", "nst id in m){ if(_coopHasDate(m[id],ds)) out.push(m[id]); } return out; }\n"],
  ["  coopKeep(_prev,obj);   // 🏫 COOPMORE: what the form doesn't show stays\n", ""],
  ["  if(typeof coopMoreForm===\"function\") h+=coopMoreForm(f);   // 🏫 COOPMORE\n", ""],
  ["  const m=coopsMap(); const id=Object.keys(m).find(function(k){ return m[k]===c||(!!c.id&&c.id===k); }); if(!id) return '';\n", "  const m=coopsMap(); const id=Object.keys(m).find(function(k){ return m[k]===c; }); if(!id) return '';\n"]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("coop_more_out: the COOPMORE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  LINES.forEach(l => { if (s.split(l[0]).length !== 2) throw new Error("coop_more_out: not found once: " + l[0].slice(0, 80)); s = s.replace(l[0], () => l[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-31d" };

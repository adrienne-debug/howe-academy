/*
 * test_fixtures/mom_away_out.js — MOMAWAY (times someone is busy every week, 2026-12-28) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself: the one block, and the lines outside it. A tree without MOMAWAY_START is returned as it is;
 * a change not found exactly once throws.   require("./test_fixtures/mom_away_out.js").out(indexSrc)
 */
"use strict";
const A = "// MOMAWAY_START", B = "// MOMAWAY_END\n";
const LINES = [
  ["      return p.cover?{id:ids[i],s:s,e:e,cover:true}:{id:ids[i],s:s,e:e};   // 👩 MOMAWAY: cover = only while Mom is out\n", "      return {id:ids[i],s:s,e:e};\n"],
  ["{ const e=all[id]; if(e&&e.hold===true&&!(typeof maKidsGo===\"function\"&&maKidsGo(e))&&e.date===iso&&(!e.who||e.who===\"family\"||e.who===kid||e.who===\"mom\"||e.who===\"dad\")){ const w=evHeld(e); if(w) out.push(w); } } if(iso&&typeof momAwayKid===\"function\") momAwayKid(kid,iso).forEach(w=>out.push(w)); return out; }   // 👩 MOMAWAY: a child's own weekly time\n", "{ const e=all[id]; if(e&&e.hold===true&&e.date===iso&&(!e.who||e.who===\"family\"||e.who===kid||e.who===\"mom\"||e.who===\"dad\")){ const w=evHeld(e); if(w) out.push(w); } } return out; }\n"],
  [" an end like 2:30 PM and 4:00 PM.</div>'+((typeof maFormRow===\"function\")?maFormRow(ex):\"\"); }   // 👩 MOMAWAY\n", " an end like 2:30 PM and 4:00 PM.</div>'; }\n"],
  ["(was&&was.hold===true) entry.hold=true; if(typeof maEntry===\"function\") maEntry(entry,was); return true; }   // 👩 MOMAWAY\n", "(was&&was.hold===true) entry.hold=true; return true; }\n"],
  ["  if(n!=null) entry.mins=n; if(hEl.checked) entry.hold=true; if(typeof maEntry===\"function\") maEntry(entry,was); return true; }\n", "  if(n!=null) entry.mins=n; if(hEl.checked) entry.hold=true; return true; }\n"],
  ["was.who||\"family\")===(now.who||\"family\")&&(was.kids||\"\")===(now.kids||\"\")) return false;   // the block itself is", "was.who||\"family\")===(now.who||\"family\")) return false;   // the block itself is"],
  ["    const now=(typeof mlNow===\"function\")?mlNow():null; if(now&&now.away) return false;   // 👩 MOMAWAY\n", "    const now=(typeof mlNow===\"function\")?mlNow():null;\n"],
  ["  if(ds&&typeof momAwayOut===\"function\"&&momAwayOut(kid,ds,startMin)) return false;   // 👩 MOMAWAY: away then, so the others don't wait\n", ""],
  ["    '<div class=\"gcal-form-row\"><label>Who</label><select id=\"cal-ev-who\" onchange=\"if(typeof maFormWho===\\'function\\')maFormWho(this.value)\">'+\n", "    '<div class=\"gcal-form-row\"><label>Who</label><select id=\"cal-ev-who\">'+\n"],
  ["  { const _ma=(typeof momAwayNow===\"function\")?momAwayNow():null; if(_ma) return {kid:null,cursorKid:cursorKid,away:true,why:\"Mom is back at \"+fromMin(_ma[1])}; }   // 👩 MOMAWAY\n", ""],
  ["    try{ if(typeof momAwayWins===\"function\"&&typeof routineDateISO===\"function\") momAwayWins(routineDateISO(_todayDay)).forEach(function(w){ _blkIv.push(w); }); }catch(e){}   // 👩 MOMAWAY\n", ""],
  ["  if(typeof momAwayCardHTML===\"function\") h+=momAwayCardHTML();   // 👩 MOMAWAY\n", ""],
  ["  // 👩 MOMAWAY: while Mom is out (ctx.momAway), a card that needs her and would have to wait for her return lets the same\n  // child's next cards go first; it is tried again after each one, and it stays ahead of what ends the day. No hours → the\n  // list in the order it was given.\n  const _q = (items || []).slice(), _aw = (ctx.momAway || []).filter(w => w && w.e > w.s);\n  // A helper who only fills in for her (helper.cover) takes a card when her own turn would land in those hours, never one she can do sooner.\n  const _awWaits = it => {\n    const hw = it.helper;\n    if(!it.momRequired || (hw && !hw.cover) || !_awHit(it)) return false;\n    if(!hw) return true;\n    const ks = (it.participants && it.participants.length) ? it.participants : [it.who], d = it.durMin || 20; let k0 = dayStart; for(const k of ks) k0 = Math.max(k0, kidFree[k] || 0, (ctx.kidStart && ctx.kidStart[k]) || 0);\n    const w = _windows(ks, false), hs = _walk(w, Math.max(k0, hw.s, helperFree[hw.id] || 0), d); return hs + d > hw.e || hs > _walk(w, k0, d);\n  };\n  const _awHit = it => {\n    const ks = (it.participants && it.participants.length) ? it.participants : [it.who], d = it.durMin || 20;\n    const p = (it.momPart && it.momPart.n > 0 && it.momPart.n < d) ? it.momPart : null, o = p ? (p.start ? 0 : d - p.n) : 0, n = p ? p.n : d;\n    let f = Math.max(dayStart, momFree - o); for(const k of ks) f = Math.max(f, kidFree[k] || 0, (ctx.kidStart && ctx.kidStart[k]) || 0);\n    f = _walk(_windows(ks, false), f, d);\n    return _aw.some(w => f + o < w.e && f + o + n > w.s);\n  };\n  const _next = () => {\n    if(!_aw.length) return _q.shift();\n    const held = {};\n    for(let i = 0; i < _q.length; i++){\n      const it = _q[i], ks = (it.participants && it.participants.length) ? it.participants : [it.who];\n      const h = ks.map(k => held[k]).filter(Boolean);\n      if(h.length && (it.momRequired || (it.seq && h.some(x => x.seq[it.seq])) || it.tail)) continue;\n      if(_awWaits(it)){ ks.forEach(k => { const x = held[k] = held[k] || {seq:{}}; if(it.seq) x.seq[it.seq] = 1; }); continue; }\n      return _q.splice(i, 1)[0];\n    }\n    return _q.shift();\n  };\n  while(_q.length){\n    const it = _next();\n", "  for(const it of (items || [])){\n"],
  ["    const hw = (it.helper && it.helper.cover && _aw.length && !_awHit(it)) ? null : it.helper;   // 👩 MOMAWAY: she can do it before she goes\n", "    const hw = it.helper;\n"],
  ["  if(ctx&&ctx.fxDate&&typeof momAwayCtx===\"function\") ctx=momAwayCtx(ctx,ctx.fxDate);   // 👩 MOMAWAY\n", ""],
  ["    if(ctx.momAway){ const ai=(ctx.awInfo&&ctx.awInfo(t))||{key:t.subjectKey,last:t.subjectKey===\"closing_nb\"||/closing notebook/i.test(t.title||\"\")}; if(ai.key) it.seq=ai.key; if(ai.last) it.tail=true; }   // 👩 MOMAWAY: a later lesson never goes ahead of its own subject's earlier one, and what ends the day still ends it\n", ""],
  ["    busy:ctx.busy,momBusy:ctx.momBusy,laneBusy:ctx.laneBusy,momAway:ctx.momAway,\n", "    busy:ctx.busy,momBusy:ctx.momBusy,laneBusy:ctx.laneBusy,\n"],
  ["  const _maW=(dayConfig.dateStr&&typeof momAwayWins===\"function\")?momAwayWins(dayConfig.dateStr).map(function(w){ return {s:w[0],e:w[1]}; }):[];   // 👩 MOMAWAY\n  _maW.forEach(function(w){ fxMomBusy.push(w); });\n", ""],
  ["  if(_maW.length){ _packCtx.momAway=_maW; _packCtx.awInfo=function(it){ const mm=meta[it.id]; return mm?{key:mm.key,last:String((mm.s&&mm.s.rules)||\"\").indexOf(\"last\")>=0}:null; }; }   // 👩 MOMAWAY\n", ""],
  ["      const _A=(o.momHolds&&o.momHolds(day))||[];   // 👩 MOMAWAY\n", ""],
  ["        if(_A.length&&mov.some(t=>momAwayHits(t,tm(t.time),dur(t),_A))) stacked=true;   // 👩 MOMAWAY: nor a card that needs Mom while she is out\n        if(_A.length&&!stacked&&mov.some(t=>momAwayWaits(t)&&momAwayHits(t,tm(t.time),dur(t),momAwayOthers(tasks.filter(x=>!skip(x)&&x.who!==kid&&dIx(x)===di),tm,dur)))) stacked=true;   // …and on a day her hours squeeze, nor one laid on another child's turn with her\n", ""],
  ["          (_A.length?momAwayOrder(list,S0,_A,{dur:dur,busy:busy,last:isClose}):list).forEach(t=>{ const d=dur(t), _mb=(_A.length&&momAwayWaits(t))?momBusy.concat(_A):momBusy; let B=(t.mom===\"required\")?busy.concat((typeof mlMomStepWins===\"function\")?mlMomStepWins(t,d,_mb):_mb):busy;   /* 👩 MOMPART3 */ const _ln=lan", "          list.forEach(t=>{ const d=dur(t); let B=(t.mom===\"required\")?busy.concat((typeof mlMomStepWins===\"function\")?mlMomStepWins(t,d,momBusy):momBusy):busy;   /* 👩 MOMPART3 */ const _ln=lan"],
  ["    momHolds:day=>{ try{ const ds=iso(day); return (ds&&typeof momAwayWins===\"function\")?momAwayWins(ds):[]; }catch(e){ return []; } },   // 👩 MOMAWAY\n", ""],
  ["      if(o.momHolds) o.momHolds(day).forEach(w=>momBusy.push(w));   // 👩 MOMAWAY\n", ""]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("mom_away_out: the MOMAWAY block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  LINES.forEach(l => { if (s.split(l[0]).length !== 2) throw new Error("mom_away_out: not found once: " + l[0].slice(0, 80)); s = s.replace(l[0], () => l[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-31a" };

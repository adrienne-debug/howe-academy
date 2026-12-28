/*
 * test_fixtures/read_steps_out.js — READSTEP (🪜 small steps inside a grade for the reading passages, 2026-12-27) taken out of notebooks.js
 * and index.html (one marked block in each, and the lines that use it), for the control tests that rebuild "the app before" from the tree
 * itself; and out of ladders/read_and_answer.json, for the older tests that pin the passages a level had before.
 * A tree without READSTEP is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/read_steps_out.js").out(indexSrc)   ·   .nb(notebooksSrc)   ·   .data(passageFile)
 */
"use strict";
const NB = [
 [
  "    return { kind: track.kind, order: track.order.slice(0, top + 1), levels: track.levels, round: true, up: rsUp(track, track.order[top], nx || null) };   // 🪜 READSTEP: up = { lv, label, at? }\n",
  "    return { kind: track.kind, order: track.order.slice(0, top + 1), levels: track.levels, round: true, up: nx || null };\n"
 ],
 [
  "    return ag ? \"Your child has finished \" + ladEsc(rsName(x)) + \" and is going through it again.\" + more\n      : \"This finishes \" + ladEsc(rsName(x)) + \". Next week starts it again.\" + more;\n",
  "    return ag ? \"Your child has finished \" + ladEsc(x.label) + \" and is going through it again.\" + more\n      : \"This finishes \" + ladEsc(x.label) + \". Next week starts it again.\" + more;\n"
 ],
 [
  "        if ((levels[k] || {}).steps > 0) lv[k].steps = levels[k].steps;   // 🪜 READSTEP\n",
  ""
 ],
 [
  "    var cs = ladInt(cur.st); if (cs > 0) r.st = cs;   // 🪜 READSTEP\n",
  ""
 ],
 [
  "    var rv = rsView(track, state, null); track = rv.track; state = rv.state;   // 🪜 READSTEP\n",
  ""
 ],
 [
  "    if (rd && !r.stop && !r.end) { r.again = rd; r.up = track.up || null; }   // 🪜 LADSTAY\n",
  "    if (rd && !r.stop && !r.end) { r.again = rd; r.up = track.up ? { lv: track.up, label: track.levels[track.up].label } : null; }   // 🪜 LADSTAY\n"
 ],
 [
  "    var pl = { lv: p.lv, label: track.levels[p.lv].label, i: p.i, num: p.i + 1, of: n, started: started }, pL = track.levels[p.lv];\n    if (pL.st) { pl.st = pL.st; pl.steps = pL.steps; }   // 🪜 READSTEP\n    return pl;\n",
  "    return { lv: p.lv, label: track.levels[p.lv].label, i: p.i, num: p.i + 1, of: n, started: started };\n"
 ],
 [
  "    if (!track) return out;\n",
  "    if (!track) return out;\n    track = ladStay(track, state);   // 🪜 LADSTAY\n"
 ],
 [
  "    var rv = rsView(track, state, wk); track = rv.track; state = rv.state;   // 🪜 READSTEP\n    track = ladStay(track, state);   // 🪜 LADSTAY\n",
  ""
 ],
 [
  "    var rd = !c ? 0 : wk > c.week ? ladRounds(track, c, p) : (c.rd || 0), upL = track.up ? track.up.label : null;   // 🪜 LADSTAY\n",
  "    var rd = !c ? 0 : wk > c.week ? ladRounds(track, c, p) : (c.rd || 0), upL = track.up ? track.levels[track.up].label : null;   // 🪜 LADSTAY\n"
 ],
 [
  "      if (list && out.items.length < n) out.items.push(Object.assign({ lv: q.lv, label: track.levels[q.lv].label, i: q.i, num: q.i + 1, of: list.length, id: list[q.i].id, item: list[q.i] }, track.levels[q.lv].st ? { st: track.levels[q.lv].st, steps: track.levels[q.lv].steps } : null));\n",
  "      if (list && out.items.length < n) out.items.push({ lv: q.lv, label: track.levels[q.lv].label, i: q.i, num: q.i + 1, of: list.length, id: list[q.i].id, item: list[q.i] });\n"
 ],
 [
  "      if (L.st) { it.st = L.st; it.steps = L.steps; }   // 🪜 READSTEP\n",
  ""
 ],
 [
  "    if (!start.stop && track.levels[start.lv].st) out.cursor.st = track.levels[start.lv].st;   // 🪜 READSTEP\n",
  ""
 ],
 [
  "      var ps = lvs.map(function (k) { var I = track.levels[k].items; return { lv: k, p: I.filter(function (it) { return it.o0 === 1; })[0] || I[0] }; });   // 🪜 READSTEP: o0 1 = the same passage as before the steps\n",
  "      var ps = lvs.map(function (k) { return { lv: k, p: track.levels[k].items[0] }; });\n"
 ],
 [
  "    placementDoc: ladderPlacementDoc,\n    view: function (track, state, wk) { return rsView(track, state || {}, wk == null ? null : ladInt(String(wk).replace(/\\D/g, \"\"))).track; } };   // 🪜 READSTEP: the lists as that week walks them\n",
  "    placementDoc: ladderPlacementDoc };\n"
 ],
 [
  "    for (var i = 0; i < n; i++) pages.push({ day: on[i], x: (items[i].st && ctx.nbPageTags && !ctx.nbDayOrder) ? Object.assign({}, items[i], { tab: true }) : items[i] });   // 🪜 READSTEP: tab = the tablet copy (🖨 Print days asks for the tags too, and for day order: that is paper)\n",
  "    for (var i = 0; i < n; i++) pages.push({ day: on[i], x: items[i] });\n"
 ],
 [
  "  function lrChoices(cs, t, st) {\n",
  "  function lrChoices(cs, t) {\n"
 ],
 [
  "    var row = mx <= 22 && cs.join(\"\").length <= 48, grid = !row && cs.length > 2 && mx <= ((st && RS_GRID[t]) || LR_GRID_MAX[t] || 34);   // 🪜 READSTEP: a passage of a step\n",
  "    var row = mx <= 22 && cs.join(\"\").length <= 48, grid = !row && cs.length > 2 && mx <= (LR_GRID_MAX[t] || 34);\n"
 ],
 [
  "      '  <div class=\"lr-qs\"' + rsAttr(x) + '>' + qs.map(function (q, i) {\n        return '<div class=\"lr-q\"><div class=\"lr-stem\"><span class=\"lr-n\">' + (i + 1) + '</span><span>' + lrEsc(q && q.text) + '</span></div>' + lrChoices(q && q.c, t, x.st) + '</div>';\n      }).join(\"\\n\") + '</div>\\n' + rsStrip(x, \"lu\") +\n      '</div>\\n' + luFooter(\"Read and Answer\", \"Week \" + wn + \" · \" + lrEsc(x.label || \"\") + rsFoot(x) + \" · passage \" + x.num + \" of \" + x.of) + '\\n</div>';\n",
  "      '  <div class=\"lr-qs\">' + qs.map(function (q, i) {\n        return '<div class=\"lr-q\"><div class=\"lr-stem\"><span class=\"lr-n\">' + (i + 1) + '</span><span>' + lrEsc(q && q.text) + '</span></div>' + lrChoices(q && q.c, t) + '</div>';\n      }).join(\"\\n\") + '</div>\\n' +\n      '</div>\\n' + luFooter(\"Read and Answer\", \"Week \" + wn + \" · \" + lrEsc(x.label || \"\") + \" · passage \" + x.num + \" of \" + x.of) + '\\n</div>';\n"
 ],
 [
  "      return '  <div class=\"key-section\" style=\"flex-shrink:0;\">\\n    <div class=\"key-head\">' + cap(pg.day) + ' — “' + lrEsc(p.title) + '” · ' + lrEsc(pg.x.label) + rsFoot(pg.x) + ' · passage ' + pg.x.num + ' of ' + pg.x.of + '</div>\\n' +\n",
  "      return '  <div class=\"key-section\" style=\"flex-shrink:0;\">\\n    <div class=\"key-head\">' + cap(pg.day) + ' — “' + lrEsc(p.title) + '” · ' + lrEsc(pg.x.label) + ' · passage ' + pg.x.num + ' of ' + pg.x.of + '</div>\\n' +\n"
 ],
 [
  "      'If an answer is off, read the words in the “why” line together and let your child find the answer again, rather than giving it.' + rsHow(week) + '</div>\\n' +\n",
  "      'If an answer is off, read the words in the “why” line together and let your child find the answer again, rather than giving it.</div>\\n' +\n"
 ],
 [
  "  function lr3Body(p, t, mode, x, k) {\n",
  "  function lr3Body(p, t, mode) {\n"
 ],
 [
  "      '  <div class=\"lr-qs\"' + rsAttr(x) + '>' + qs.map(function (q, i) { return lr3Flagged(q) ? '<div class=\"lr-q\">' + lr3Stem(i, q) + lrChoices(q.c, t, x.st) + '</div>' : \"\"; }).filter(Boolean).join(\"\\n\") + '</div>\\n' + rsStrip(x, k, true);   // 🪜 READSTEP\n",
  "      '  <div class=\"lr-qs\">' + qs.map(function (q, i) { return lr3Flagged(q) ? '<div class=\"lr-q\">' + lr3Stem(i, q) + lrChoices(q.c, t) + '</div>' : \"\"; }).filter(Boolean).join(\"\\n\") + '</div>\\n';\n"
 ],
 [
  "      '  <div class=\"lr-qs\"' + rsAttr(x) + '>' + qs.map(function (q, i) {\n        return '<div class=\"lr-q\">' + lr3Stem(i, q) + ((wf && lr3Flagged(q)) ? '<div class=\"lr-lines\"><div class=\"lr-wl\"></div><div class=\"lr-wl\"></div><div class=\"lr-wl\"></div></div>' : lrChoices(q && q.c, t, x.st)) + '</div>';\n      }).join(\"\\n\") + '</div>\\n' + (wf ? \"\" : rsStrip(x, k));   // 🪜 READSTEP\n",
  "      '  <div class=\"lr-qs\">' + qs.map(function (q, i) {\n        return '<div class=\"lr-q\">' + lr3Stem(i, q) + ((wf && lr3Flagged(q)) ? '<div class=\"lr-lines\"><div class=\"lr-wl\"></div><div class=\"lr-wl\"></div><div class=\"lr-wl\"></div></div>' : lrChoices(q && q.c, t)) + '</div>';\n      }).join(\"\\n\") + '</div>\\n';\n"
 ],
 [
  "    var p = x.item || {}, t = rsTier(x, lrTier(x.lv || p.lv || \"\", p), mode), lab = lrEsc(x.label || \"\");\n",
  "    var p = x.item || {}, t = lrTier(x.lv || p.lv || \"\", p), lab = lrEsc(x.label || \"\");\n"
 ],
 [
  "      body: lr3Body(p, t, mode, x, look.k), foot: \"Week \" + look.wn + \" · \" + lab + rsFoot(x) + \" · passage \" + x.num + \" of \" + x.of });\n",
  "      body: lr3Body(p, t, mode), foot: \"Week \" + look.wn + \" · \" + lab + \" · passage \" + x.num + \" of \" + x.of });\n"
 ],
 [
  "      return '  <div style=\"flex-shrink:0;\">\\n    <div class=\"lr-khead\">' + cap(pg.day) + ' — “' + lrEsc(p.title) + '” · ' + lrEsc(pg.x.label) + rsFoot(pg.x) + ' · passage ' + pg.x.num + ' of ' + pg.x.of +\n",
  "      return '  <div style=\"flex-shrink:0;\">\\n    <div class=\"lr-khead\">' + cap(pg.day) + ' — “' + lrEsc(p.title) + '” · ' + lrEsc(pg.x.label) + ' · passage ' + pg.x.num + ' of ' + pg.x.of +\n"
 ],
 [
  "      'If an answer is off, read the words in the “why” line together and let your child find the answer again, rather than giving it.' + rsHow(w) + '</div>\\n';\n",
  "      'If an answer is off, read the words in the “why” line together and let your child find the answer again, rather than giving it.</div>\\n';\n"
 ]
];
const IX = [
 [
  "  let _rs={n:0,html:''}; try{ if(typeof rsNowHTML===\"function\"&&on('school')) _rs=rsNowHTML(); }catch(e){} if(_rs.html) h+=sub('Reading')+_rs.html;   // 🪜 READSTEP: the same lines as Mom's 🔴 Now\n",
  ""
 ],
 [
  "  if(need.length||fresh||(!late&&!nx&&!_ck.n&&!_rs.n)) h+=sub('Needs you');\n",
  "  if(need.length||fresh||(!late&&!nx&&!_ck.n)) h+=sub('Needs you');\n"
 ],
 [
  "  else if(!need.length&&!late&&!nx&&!_ck.n&&!_rs.n) h+='<div style=\"font-size:14px;font-weight:600;color:#15803d;padding:2px 0 4px\">You\\u2019re all caught up \\u{1F389}</div>';\n",
  "  else if(!need.length&&!late&&!nx&&!_ck.n) h+='<div style=\"font-size:14px;font-weight:600;color:#15803d;padding:2px 0 4px\">You\\u2019re all caught up \\u{1F389}</div>';\n"
 ],
 [
  "  try{ if(typeof rsNowHTML===\"function\"&&((typeof areaOn!==\"function\")||areaOn(\"school\"))){ const _rs=rsNowHTML(); nowN+=_rs.n; h+=_rs.html; } }catch(e){}   // 🪜 READSTEP: have a child read one to you · ready to move up · two hard ones\n",
  ""
 ],
 [
  "function nbLadderState(kid,kind){ const s=nbLadderSaved(kid,kind), lv=nbLadderLevelOf(kid,kind), o={on:s.on===true, lv:lv.lv||null, lvFrom:lv.from||null, opt:s.opt===true, cur:(s.cur&&typeof s.cur===\"object\")?s.cur:null, days:(typeof s.days===\"string\"&&s.days)?s.days:null, wf:(s.wf===\"one\"||s.wf===\"both\")?s.wf:null}; if(s.at) o.at=String(s.at); if(s.pos&&typeof s.pos===\"object\") o.pos=s.pos; return (lv.from===\"stage\"&&typeof nsLadState===\"function\")?nsLadState(o,kid):o; }   // 📖 NBLADREAD: days = the reading pages' day ticks · ✍️ NBLADREAD3: wf = write-first days · 🧮 NSLADLVL: the place, for a path kid\n",
  "function nbLadderState(kid,kind){ const s=nbLadderSaved(kid,kind), lv=nbLadderLevelOf(kid,kind), o={on:s.on===true, lv:lv.lv||null, lvFrom:lv.from||null, opt:s.opt===true, cur:(s.cur&&typeof s.cur===\"object\")?s.cur:null, days:(typeof s.days===\"string\"&&s.days)?s.days:null, wf:(s.wf===\"one\"||s.wf===\"both\")?s.wf:null}; return (lv.from===\"stage\"&&typeof nsLadState===\"function\")?nsLadState(o,kid):o; }   // 📖 NBLADREAD: days = the reading pages' day ticks · ✍️ NBLADREAD3: wf = write-first days · 🧮 NSLADLVL: the place, for a path kid\n"
 ],
 [
  "  if(kind===\"reading\"&&s.at&&nbLadderLevelOf(kid,kind).lv!==was) rsWrite(kid,{at:null,drop:null});   // 🪜 READSTEP: … and its first step\n",
  ""
 ],
 [
  "  return (w.started?\"Up next: \":\"Starts at \")+u+\" \"+w.num+\" of \"+w.of+\" in \"+w.label+(w.st?\", step \"+w.st+\" of \"+w.steps:\"\")+(w.again?\", going through it again\":\"\")+\".\";   // 🪜 LADSTAY\n",
  "  return (w.started?\"Up next: \":\"Starts at \")+u+\" \"+w.num+\" of \"+w.of+\" in \"+w.label+(w.again?\", going through it again\":\"\")+\".\";   // 🪜 LADSTAY\n"
 ],
 [
  "function nbLadderMoveUp(kid,kind){ if(!momHere()) return; const u=nbLadderUp(kid,kind,nbLadderTrack(kind,kid),nbLadderState(kid,kind)); if(u&&u.at){ if(rsMove(kid,u.at)) nbLadderRepaint(); } else if(u) nbLadderSetLevel(kid,kind,u.lv); }   // 🪜 READSTEP: the next step of the same grade\n",
  "function nbLadderMoveUp(kid,kind){ if(!momHere()) return; const u=nbLadderUp(kid,kind,nbLadderTrack(kind,kid),nbLadderState(kid,kind)); if(u) nbLadderSetLevel(kid,kind,u.lv); }\n"
 ],
 [
  "    '<span style=\"font-size:10.5px;color:var(--muted);margin-left:6px\">This '+(u.at?'step':'level')+' is finished. It starts again until you move '+cap(kid)+' up.</span></div>';\n",
  "    '<span style=\"font-size:10.5px;color:var(--muted);margin-left:6px\">This level is finished. It starts again until you move '+cap(kid)+' up.</span></div>';\n"
 ],
 [
  "    ((kind===\"reading\"&&typeof rsPillsHTML===\"function\")?rsPillsHTML(kid):\"\")+   // 🪜 READSTEP: the step, Mom's to set\n",
  ""
 ],
 [
  "    if(oc.week===nc.week&&oc.lv===nc.lv&&oc.from===nc.from&&oc.adv===nc.adv&&oc.opt===nc.opt&&(oc.st||0)===(nc.st||0)) return;\n",
  "    if(oc.week===nc.week&&oc.lv===nc.lv&&oc.from===nc.from&&oc.adv===nc.adv&&oc.opt===nc.opt) return;\n"
 ],
 [
  "    if(typeof rsBuilt===\"function\") rsBuilt(kid,nc);   // 🪜 READSTEP\n",
  ""
 ],
 [
  "  const s1=(items||[]).find(x=>x&&x.lv===c.lv&&x.st>0); if(s1) c.st=s1.st;   // 🪜 READSTEP: i counts in that step\n",
  ""
 ],
 [
  "      const at=its[done], list=P.list(P.view?P.view(t,st,nbTargetWkNum()):t,at.lv,st.opt), lab={}, key=x=>x.lv+\"|\"+x.i;\n",
  "      const at=its[done], list=P.list(t,at.lv,st.opt), lab={}, key=x=>x.lv+\"|\"+x.i;\n"
 ],
 [
  "    if(!P||!t||!t.levels[lv]||!(i>=0)||i>=P.list(P.view?P.view(t,d0.st,wn):t,lv,d0.st.opt).length) return;\n",
  "    if(!P||!t||!t.levels[lv]||!(i>=0)||i>=P.list(t,lv,d0.st.opt).length) return;\n"
 ],
 [
  "    v.ready=true; nbtShowPage(); nbtFitAll(); nbtLoadInk(); nbtAcPrep(v); if(typeof rsArm===\"function\") rsArm(v); };   // NBT_AUTOCHK: arm the day pages' choice circles\n",
  "    v.ready=true; nbtShowPage(); nbtFitAll(); nbtLoadInk(); nbtAcPrep(v); };   // NBT_AUTOCHK: arm the day pages' choice circles\n"
 ],
 [
  "  if(typeof rsTick===\"function\") rsTick(v);   // 🪜 READSTEP: the three words over a reading page\n",
  ""
 ],
 [
  "function nbtAcRec(v,a){ if(a.rs) return rsArmRec(v,a); try{ const r=(((((notebookSettings||{})[v.kid]||{}).checks||{})[v.wk]||{})[a.day]||{})[a.slot]; return (r&&(r.pick||r.ok!=null))?r:null; }catch(e){ return null; } }\nfunction nbtAcArms(v){ const A=(v&&v.ac&&v.ac[v.page])||[], B=(v&&v.rsAc&&v.rsAc[v.page])||[], L=A.concat(B); return L.length?L:null; }   // 🪜 READSTEP: + the reading page's questions\nfunction nbtAcCanTap(v){ return !!(v&&v.ready&&(v.ac||v.rsAc)&&!wbMomEyes()); }   // the kid's device taps; Mom's device only shows the taps (her door is ✅ Grade)\n",
  "function nbtAcRec(v,a){ try{ const r=(((((notebookSettings||{})[v.kid]||{}).checks||{})[v.wk]||{})[a.day]||{})[a.slot]; return (r&&(r.pick||r.ok!=null))?r:null; }catch(e){ return null; } }\nfunction nbtAcCanTap(v){ return !!(v&&v.ready&&v.ac&&!wbMomEyes()); }   // the kid's device taps; Mom's device only shows the taps (her door is ✅ Grade)\n"
 ],
 [
  "  const v=nbtView; if(!v||!(v.ac||v.rsAc)) return; const arms=nbtAcArms(v); if(!arms) { nbtPaint(); return; }\n",
  "  const v=nbtView; if(!v||!v.ac) return; const arms=v.ac[v.page]; if(!arms) { nbtPaint(); return; }\n"
 ],
 [
  "  if(!nbtAcCanTap(v)) return null; const arms=nbtAcArms(v); if(!arms) return null;\n",
  "  if(!nbtAcCanTap(v)) return null; const arms=v.ac[v.page]; if(!arms) return null;\n"
 ],
 [
  "  const a=hit.arm; if(a.rs){ rsTapAnswer(v,hit); return; } if(nbtAcRec(v,a)) return;\n",
  "  const a=hit.arm; if(nbtAcRec(v,a)) return;\n"
 ],
 [
  "  const v=nbtView; if(!v||!(v.ac||v.rsAc)) return; const arms=nbtAcArms(v); if(!arms) return;\n",
  "  const v=nbtView; if(!v||!v.ac) return; const arms=v.ac[v.page]; if(!arms) return;\n"
 ],
 [
  "// too big for the in-browser PDF maker). Writes: nothing but which weeks are on paper (READSTEP, ladders/reading/ahead). Reads: the Daily Grams page images for the weeks ahead.\n",
  "// too big for the in-browser PDF maker). Writes: nothing. Reads: the Daily Grams page images for the weeks ahead.\n"
 ],
 [
  "      '• No place moves: the next 🖨 Print still starts from this week.</div>'+\n",
  "      '• Nothing is saved: the next 🖨 Print still starts from this week.</div>'+\n"
 ],
 [
  "    if(which!==\"parent\"&&typeof rsAheadSave===\"function\") rsAheadSave(kid,n0,m);   // 🪜 READSTEP: which weeks are on paper, for a step that changes later\n",
  ""
 ],
 [
  "      ((typeof rsPaperHTML===\"function\")?rsPaperHTML():\"\")+   // 🪜 READSTEP: \"How did reading go?\" before the next notebook is made\n",
  ""
 ]
];
function put(s, list, who, S, E) {
  const a = s.indexOf(S), b = s.indexOf(E);
  if (a < 0 || b < a || s.indexOf(S, a + 1) >= 0) throw new Error("read_steps_out (" + who + "): READSTEP is not one marked block");
  s = s.slice(0, a) + s.slice(b + E.length);
  list.forEach(([now, before]) => {
    const at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("read_steps_out (" + who + "): not there once — " + now.trim().slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  });
  if (s.indexOf("READSTEP") >= 0) throw new Error("read_steps_out (" + who + "): a trace of READSTEP is left");
  return s;
}
// READCHECK (2026-12-28) is newer and changed some of its lines: out first
function nb(s) { s = require("./reading_check_out.js").nb(s); return s.indexOf("  // READSTEP_START") < 0 ? s : put(s, NB, "notebooks.js", "  // READSTEP_START", "  // READSTEP_END\n"); }
function out(s) { s = require("./reading_check_out.js").out(s); return s.indexOf("// READSTEP_START") < 0 ? s : put(s, IX, "index.html", "// READSTEP_START", "// READSTEP_END\n"); }
function data(j) {   // the passages as they were: each stepped level back to its old ones, in their old order
  const o = JSON.parse(JSON.stringify(j));
  Object.keys(o.levels).forEach((lv) => { const L = o.levels[lv]; if (!L.steps) return; delete L.steps; L.count = 0;
    Object.keys(o.passages).forEach((id) => { const p = o.passages[id]; if (p.lv !== lv) return; if (!p.o0) { delete o.passages[id]; return; } L.count++; p.o = p.o0; delete p.o0; delete p.st; }); });
  return o;
}
module.exports = { out, nb, data, controlChain: "2026-12-31p" };

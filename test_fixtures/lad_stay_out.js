/*
 * test_fixtures/lad_stay_out.js — LADSTAY (🪜 reading and number questions stay at the child's level, Mom moves them up, 2026-12-27) taken out
 * of notebooks.js (one marked block and the engine lines that call it) and index.html (the Ladders card's words and ⬆ Move up), for the
 * control tests that rebuild "the app before" from the tree itself and for the older tests that pin the climbing ladder.
 * A tree without LADSTAY is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/lad_stay_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const NB = [
 [
  "  //    and never starts over; past the last level → `end`. Reading and number: since LADSTAY (below) they stay at the child's level.\n",
  "  //    and never starts over; past the last level → `end`.\n"
 ],
 [
  "        if (nx == null) return (track.round && nNow) ? { lv: lv, i: 0 } : { end: true, lv: lv, i: nNow };   // 🪜 LADSTAY\n",
  "        if (nx == null) return { end: true, lv: lv, i: nNow };\n"
 ],
 [
  "      if (nx == null) return (track.round && nNow) ? { lv: lv, i: (i - nOld) % nNow } : { end: true, lv: lv, i: nNow };   // 🪜 LADSTAY: the top level starts again\n",
  "      if (nx == null) return { end: true, lv: lv, i: nNow };\n"
 ],
 [
  "    var rd = ladInt(cur.rd); if (rd > 0) r.rd = rd;   // 🪜 LADSTAY\n",
  ""
 ],
 [
  "    if (!track) return null;\n    track = ladStay(track, state);   // 🪜 LADSTAY\n",
  "    if (!track) return null;\n"
 ],
 [
  "    var r = ladPlace(track, p, !!state.opt, !!c), rd = ladRounds(track, c, p);\n    if (rd && !r.stop && !r.end) { r.again = rd; r.up = track.up ? { lv: track.up, label: track.levels[track.up].label } : null; }   // 🪜 LADSTAY\n    return r;\n",
  "    return ladPlace(track, p, !!state.opt, !!c);\n"
 ],
 [
  "    if (!track) return out;\n    track = ladStay(track, state);   // 🪜 LADSTAY\n",
  "    if (!track) return out;\n"
 ],
 [
  "    var rd = !c ? 0 : wk > c.week ? ladRounds(track, c, p) : (c.rd || 0), upL = track.up ? track.levels[track.up].label : null;   // 🪜 LADSTAY\n    if (rd && c && wk < c.week && track.round) {   // an earlier week of a level gone round: back through its end, not stuck on its first item\n      var bk = c.from - n * (c.week - wk), nL = ladList(track, c.lv, c.opt).length;\n      while (bk < 0 && rd > 0 && nL) { bk += nL; rd--; }\n      p = ladSettle(track, c.lv, Math.max(0, bk), opt, c.opt);\n    }\n    var rd0 = rd;\n",
  ""
 ],
 [
  "      var it = { lv: p.lv, label: L.label, i: p.i, num: p.i + 1, of: list.length, id: list[p.i].id, item: list[p.i] }, pw = p;\n      if (track.round && p.lv === track.order[track.order.length - 1]) { if (rd) it.again = { n: rd, up: upL }; if (it.num === it.of) it.last = { up: upL }; }   // 🪜 LADSTAY\n      out.items.push(it);\n",
  "      out.items.push({ lv: p.lv, label: L.label, i: p.i, num: p.i + 1, of: list.length, id: list[p.i].id, item: list[p.i] });\n"
 ],
 [
  "      if (track.round && !p.stop && !p.end && p.lv === pw.lv && p.i <= pw.i) rd++;   // 🪜 LADSTAY: round again\n",
  ""
 ],
 [
  "    if (rd0 && !start.stop) out.cursor.rd = rd0;   // 🪜 LADSTAY\n",
  ""
 ],
 [
  "    w.items.forEach(function (x) { var r = runs[runs.length - 1]; if (r && r.lv === x.lv && x.num > r.b) r.b = x.num; else runs.push({ lv: x.lv, label: x.label, a: x.num, b: x.num, of: x.of }); });\n",
  "    w.items.forEach(function (x) { var r = runs[runs.length - 1]; if (r && r.lv === x.lv) r.b = x.num; else runs.push({ lv: x.lv, label: x.label, a: x.num, b: x.num, of: x.of }); });\n"
 ],
 [
  "    else s = ladStayTail(w.items) || s;   // 🪜 LADSTAY\n",
  ""
 ],
 [
  "      '  <div style=\"flex-shrink:0;font-size:10px;color:var(--muted);line-height:1.45;\">From the reading ladder on the Notebook tab (the Ladders card): the level and the days are set there. ' + (ladStayTail(week.pages.map(function (pg) { return pg.x; })) || \"Next week picks up right after these passages.\") + '</div>\\n' +\n",
  "      '  <div style=\"flex-shrink:0;font-size:10px;color:var(--muted);line-height:1.45;\">From the reading ladder on the Notebook tab (the Ladders card): the level and the days are set there. Next week picks up right after these passages.</div>\\n' +\n"
 ],
 [
  "      body: how + secs + '\\n  <div style=\"flex-shrink:0;font-size:9.5px;color:' + LR3_LOOKS[look.k].map[\"--muted\"] + ';line-height:1.45;\">From the reading ladder on the Notebook tab (the Ladders card): the level, the days and write-first are set there. ' + (ladStayTail(w.pages.map(function (pg) { return pg.x; })) || \"Next week picks up right after these passages.\") + '</div>\\n' });\n",
  "      body: how + secs + '\\n  <div style=\"flex-shrink:0;font-size:9.5px;color:' + LR3_LOOKS[look.k].map[\"--muted\"] + ';line-height:1.45;\">From the reading ladder on the Notebook tab (the Ladders card): the level, the days and write-first are set there. Next week picks up right after these passages.</div>\\n' });\n"
 ],
 [
  "      : w.end ? \"These are the last questions on the ladder.\" : (ladStayTail(w.items) || \"Next week picks up right after these questions.\");   // 🪜 LADSTAY\n",
  "      : w.end ? \"These are the last questions on the ladder.\" : \"Next week picks up right after these questions.\";\n"
 ]
];
const IX = [
 [
  "  return (w.started?\"Up next: \":\"Starts at \")+u+\" \"+w.num+\" of \"+w.of+\" in \"+w.label+(w.again?\", going through it again\":\"\")+\".\";   // 🪜 LADSTAY\n}\n// 🪜 LADSTAY (notebooks.js; Adrienne 2026-12-27, \"Start the fixes\"): reading and number stay at the child's level and start it again when it is\n// finished, until Mom moves them up. The button shows only then; the Level picker works any time. One write, the level (nbLadderSetLevel).\nfunction nbLadderUp(kid,kind,t,st){   // the next level, when this one is finished and Mom may pick it; else null\n  if(!st||!st.lv||st.lvFrom===\"stage\") return null;   // 🧮 a Math Fluency Path kid's level follows the stage\n  const L=nbLadderLib(), w=(L&&t)?L.where(t,st):null;\n  return (w&&w.again&&w.up)?w.up:null;\n}\nfunction nbLadderMoveUp(kid,kind){ if(!momHere()) return; const u=nbLadderUp(kid,kind,nbLadderTrack(kind,kid),nbLadderState(kid,kind)); if(u) nbLadderSetLevel(kid,kind,u.lv); }\nfunction nbLadderUpHtml(kid,kind,t,st){\n  const u=nbLadderUp(kid,kind,t,st); if(!u) return \"\";\n  return '<div style=\"margin-top:6px\"><button onclick=\"nbLadderMoveUp(\\''+kid+'\\',\\''+kind+'\\')\" style=\"padding:7px 13px;border-radius:9px;border:none;background:#4338ca;color:#fff;font-size:12px;font-weight:800;cursor:pointer;font-family:\\'DM Sans\\',sans-serif\">⬆ Move up to '+u.label+'</button>'+\n    '<span style=\"font-size:10.5px;color:var(--muted);margin-left:6px\">This level is finished. It starts again until you move '+cap(kid)+' up.</span></div>';\n",
  "  return (w.started?\"Up next: \":\"Starts at \")+u+\" \"+w.num+\" of \"+w.of+\" in \"+w.label+\".\";\n"
 ],
 [
  "    '<div style=\"font-size:11.5px;color:#374151;margin-top:5px\">'+nbLadderWhereText(kid,kind,t,st)+'</div>'+nbLadderUpHtml(kid,kind,t,st)+optHtml+\n",
  "    '<div style=\"font-size:11.5px;color:#374151;margin-top:5px\">'+nbLadderWhereText(kid,kind,t,st)+'</div>'+optHtml+\n"
 ],
 [
  "    '<div style=\"font-size:11px;color:var(--muted);line-height:1.45;margin:6px 0 4px\">Step-by-step ladders for the notebook: a reading passage with questions, number-thinking questions, and 🧠 thinking puzzles (word, number and picture reasoning). Each starts at the level you pick. Reading and number stay at that level until you move your child up; the puzzles climb on their own.</div>'+\n",
  "    '<div style=\"font-size:11px;color:var(--muted);line-height:1.45;margin:6px 0 4px\">Step-by-step ladders for the notebook: a reading passage with questions, number-thinking questions, and 🧠 thinking puzzles (word, number and picture reasoning). Each starts at the level you pick and climbs from there.</div>'+\n"
 ],
 [
  "// The level the child's next page is at, or \"\" when there is none.\n",
  "// The level the child's next page is at (the ladder moves up by itself), or \"\" when there is none.\n"
 ]
];
function put(s, list, who) {
  list.forEach(([now, before]) => {
    const at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("lad_stay_out (" + who + "): not there once — " + now.trim().slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  });
  if (s.indexOf("LADSTAY") >= 0) throw new Error("lad_stay_out (" + who + "): a trace of LADSTAY is left");
  return s;
}
const RS = require("./read_steps_out.js");   // READSTEP is built on LADSTAY: out first, for the tests that call this file by itself
function nb(s) {
  s = RS.nb(s);
  if (s.indexOf("LADSTAY") < 0) return s;
  const S = "  // LADSTAY_START", E = "  // LADSTAY_END\n", a = s.indexOf(S), b = s.indexOf(E);
  if (a < 0 || b < a || s.indexOf(S, a + 1) >= 0) throw new Error("lad_stay_out: LADSTAY is not one marked block");
  return put(s.slice(0, a) + s.slice(b + E.length), NB, "notebooks.js");
}
function out(s) { s = RS.out(s); return s.indexOf("LADSTAY") < 0 ? s : put(s, IX, "index.html"); }
module.exports = { out, nb, controlChain: "2026-12-27z" };

/*
 * test_fixtures/nb_ladstart_out.js — NBLADSTART (🚪 a ladder rung can say where a new child starts on it, 2026-12-26) taken out of
 * notebooks.js, for the older tests that rebuild "the ladder engine before" from the tree itself (test_nb_adjust.js part 4).
 * Notebooks only: one marked block and the seven engine lines that call it. index.html has nothing of it.
 * A tree without NBLADSTART is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/nb_ladstart_out.js").nb(notebooksSrc)
 */
"use strict";
const PAIRS = [
  ["          var stId = (typeof ladStartOf === \"function\") ? ladStartOf(L, its) : null; if (stId) lv[k].startId = stId;   // 🚪 NBLADSTART: where a new child starts on this rung\n", ""],
  ["    if (cur.hop === 1) r.hop = 1;   // 🚪 NBLADSTART: saved by the code that knows the rungs' start items\n", ""],
  ["    var plain = ladSettle(track, c.lv, c.from + k, opt, c.opt);\n    return (typeof ladAfterHop === \"function\") ? ladAfterHop(track, c, k, opt, plain) : plain;   // 🚪 NBLADSTART\n",
    "    return ladSettle(track, c.lv, c.from + k, opt, c.opt);\n"],
  ["p = ladSettle(track, state.lv, (typeof ladStartAt === \"function\") ? ladStartAt(track, state.lv, !!state.opt) : 0, !!state.opt);   // 🚪 NBLADSTART\n",
    "p = ladSettle(track, state.lv, 0, !!state.opt);\n"],
  ["    var hops = (typeof ladHops === \"function\") && ladHops(track);   // 🚪 NBLADSTART: this ladder has a rung with a start item\n    var hop = hops && (!c || wk !== c.week || c.hop === 1);   // the week a place was saved for, saved before this → walked the old way\n", ""],
  ["      else p = ladSettle(track, c.lv, Math.max((hops && c.hop === 1 && c.from >= ladStartAt(track, c.lv, opt)) ? ladStartAt(track, c.lv, opt) : 0, c.from - n * (c.week - wk)), opt, c.opt);   // 🚪 NBLADSTART: an earlier week never walks back into the catch-up items\n",
    "      else p = ladSettle(track, c.lv, Math.max(0, c.from - n * (c.week - wk)), opt, c.opt);\n"],
  ["p = ladSettle(track, state.lv, hops ? ladStartAt(track, state.lv, opt) : 0, opt);   // 🚪 NBLADSTART\n", "p = ladSettle(track, state.lv, 0, opt);\n"],
  ["      p = hop ? ladStepHop(track, p, opt) : ladSettle(track, p.lv, p.i + 1, opt);   // 🚪 NBLADSTART\n", "      p = ladSettle(track, p.lv, p.i + 1, opt);\n"],
  ["    if (hop) out.cursor.hop = 1;   // 🚪 NBLADSTART\n", ""]
];
function nb(s) {
  s = require("./lad_stay_out.js").nb(s);   // LADSTAY (2026-12-27) is newer and wraps the same lines: taken out first
  if (s.indexOf("NBLADSTART") < 0) return s;
  const S = "  // NBLADSTART_START", E = "  // NBLADSTART_END\n", a = s.indexOf(S), b = s.indexOf(E);
  if (a < 0 || b < a || s.indexOf(S, a + 1) >= 0) throw new Error("nb_ladstart_out: NBLADSTART is not one marked block");
  s = s.slice(0, a) + s.slice(b + E.length);
  PAIRS.forEach(([now, before]) => {
    const at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("nb_ladstart_out: not there once — " + now.trim().slice(0, 70));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  });
  if (s.indexOf("NBLADSTART") >= 0) throw new Error("nb_ladstart_out: a trace of NBLADSTART is left");
  return s;
}
module.exports = { nb };

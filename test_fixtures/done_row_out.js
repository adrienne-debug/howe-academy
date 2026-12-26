/*
 * test_fixtures/done_row_out.js — DONEROW (a chore marked done today reads done on its list too, 2026-12-25) taken out of this
 * tree, for a test that rebuilds "the app before" from the tree itself: the one block, the line in hhTakeover and the answer in
 * doneOnJob put back as they were. (house.js's one line, in hhRmCell, is not part of this chain, which strips index.html.)
 * A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/done_row_out.js").out(indexSrc)
 */
"use strict";
const A = "// DONEROW_START", B = "// DONEROW_END\n";
const SWAPS = [
  ['  if(on&&typeof rowDoneCatch==="function") rowDoneCatch(Object.keys(hhJobs()),_hhIsoLocal(Date.now()));   // DONEROW: a chore already marked done today comes onto its list as done\n', ""],
  ['  if(doneOnIso(j.lastDone)&&iso<=j.lastDone){ const c=(iso===t&&j.lastDone===t)?rowDoneCatch([id],t):null;   // DONEROW: marked done today, but its row on the list is still open\n    return c?{ok:true,msg:doneOnNext(id,iso,t,true),off:"",undo:c}:{ok:true,none:true,msg:"Already done on "+doneOnMD(j.lastDone)}; }\n',
   '  if(doneOnIso(j.lastDone)&&iso<=j.lastDone) return {ok:true,none:true,msg:"Already done on "+doneOnMD(j.lastDone)};\n']
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("done_row_out: the DONEROW block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  SWAPS.forEach(([now, was]) => { if (s.split(now).length !== 2) throw new Error("done_row_out: not found once: " + now.slice(0, 80)); s = s.replace(now, () => was); });
  return s;
}
module.exports = { out, controlChain: "2026-12-26w" };

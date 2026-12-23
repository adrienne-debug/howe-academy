/*
 * test_fixtures/read_wait_out.js — READWAIT (📖 Read and answer waits for the 📖 Story Words Path in the 1st-grade and 📚 1st–2nd
 * notebooks, 2026-12-23) taken out of notebooks.js, for the older notebook tests that build one of those notebooks with the reading
 * ladder on and no Story Words card, and check the Read and answer pages it printed then. Two cuts: the marked block and its one
 * line in generate(). index.html has nothing of it. A tree without READWAIT is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/read_wait_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // READWAIT_START", E = "  // READWAIT_END\n";
const HOOK = "    if (typeof rdwBuild === \"function\") g = rdwBuild(kid, g);   // READWAIT: Read and answer waits for the 📖 Story Words Path (the 1st-grade and 📚 1st–2nd notebooks)\n";
function nb(s) {
  if (s.indexOf(S) < 0) return s;
  const a = s.indexOf(S), b = s.indexOf(E);
  if (b < a || s.indexOf(S, a + 1) >= 0) throw new Error("read_wait_out: READWAIT is not one marked block");
  s = s.slice(0, a) + s.slice(b + E.length);
  const at = s.indexOf(HOOK);
  if (at < 0 || s.indexOf(HOOK, at + 1) >= 0) throw new Error("read_wait_out: the line in generate() is not there once");
  return s.slice(0, at) + s.slice(at + HOOK.length);
}
module.exports = { nb };

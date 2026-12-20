/*
 * test_fixtures/unit_do_out.js — UNITDO (✋ the hands-on box in each unit block, 2026-12-18) taken out of notebooks.js and index.html,
 * for the older tests that were written before the box (test_unit_pack and the tests that count what a shared unit page prints).
 * The block goes and every line ending "// UNITDO" goes. A tree without UNITDO is returned as it is.
 *   require("./test_fixtures/unit_do_out.js").nb(notebooksSrc)      .html(indexSrc)
 */
"use strict";
function out(s, A, B, tag) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a); if (b < 0) throw new Error("unit_do_out: no UNITDO_END");
  s = s.slice(0, a) + s.slice(b + B.length);
  s = s.split("\n").filter((l) => !tag.test(l)).join("\n");
  if (/UNITDO|udBox|udSet|udAttach|nbUnitDo/.test(s)) throw new Error("unit_do_out: something of UNITDO is left");
  return s;
}
const html = (s) => out(s, "// UNITDO_START", "// UNITDO_END\n", /   \/\/ (✋ )?UNITDO$/);
module.exports = {
  nb: (s) => out(s, "  // UNITDO_START", "  // UNITDO_END\n", /   \/\/ UNITDO$/),
  html: html, out: html, controlChain: "2026-12-18u"   // index.html, for the control tests (test_fixtures/control_chain.js)
};

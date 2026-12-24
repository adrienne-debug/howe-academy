/*
 * test_fixtures/ns_stage6_g2_out.js — NSLADLVL's stage 6 → 2nd grade (asked 2026-12-24) put back to the map as it stood from
 * 2026-12-01, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through control_chain.js).
 * Index only: the three dated comment lines come out and stage 6 reads "g1" again. A tree without the change is returned as it
 * is; a change found more than once, or half found, throws.
 *   require("./test_fixtures/ns_stage6_g2_out.js").out(indexSrc)
 */
"use strict";
const A = "// Stage 6 → 2nd grade: asked 2026-12-24", NEW = 'const NSLADLVL_MAP={1:"prek",2:"prek",3:"k",4:"k",5:"g1",6:"g2",7:"g3",8:"g5"};',
  OLD = 'const NSLADLVL_MAP={1:"prek",2:"prek",3:"k",4:"k",5:"g1",6:"g1",7:"g3",8:"g5"};';
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) { if (s.indexOf(NEW) >= 0) throw new Error("ns_stage6_g2_out: the new map without its dated note"); return s; }
  const b = s.indexOf(NEW, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.slice(a, b).split("\n").length !== 4) throw new Error("ns_stage6_g2_out: the stage 6 change is not found once");
  return s.slice(0, a) + OLD + s.slice(b + NEW.length);
}
module.exports = { out, controlChain: "2026-12-24r" };

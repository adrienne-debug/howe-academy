/*
 * test_fixtures/mp_beyond_out.js — NB_MP_BEYOND (the Math play page covers all of stage 8; Andrew's ask 2026-12-18) taken out
 * of index.html, for the control tests that compare this tree with the tree it grew from byte for byte. One piece: the
 * NS_STRAND_FORMS line that gives the stage 8 "beyond" and "measure" cards the notebook's forms. (The asks are in notebooks.js.)
 * A tree without the feature is returned as it is.
 */
"use strict";
const NEW = 'beyond:["say","make","place","explain","match","speed"], measure:["say","make","match"] };';
const OLD = 'beyond:["say","match","speed"], measure:["say","match"] };';
function out(s) {
  if (s.indexOf("NB_MP_BEYOND") < 0) return s;
  const a = s.indexOf(NEW), b = s.indexOf("\n", a);
  if (a < 0 || s.split(NEW).length !== 2) throw new Error("mp_beyond_out: the line was not found");
  s = s.slice(0, a) + OLD + s.slice(b);
  if (/NB_MP_BEYOND/.test(s)) throw new Error("mp_beyond_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-18b" };

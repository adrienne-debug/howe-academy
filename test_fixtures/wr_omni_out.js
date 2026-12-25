/*
 * test_fixtures/wr_omni_out.js — WROMNI (omni- joins the Word Roots unit's More roots, 2026-12-25) taken out of this tree, for
 * a test that rebuilds "the app before" from the tree itself. The feature is its comment and ONE row in WR_DATA.m (index.html),
 * found by the comment's first words and the row's own text. A tree without it is returned as it is; a change that is no
 * longer found once throws.
 *   require("./test_fixtures/wr_omni_out.js").out(indexSrc)
 */
"use strict";
const A = "// WROMNI — omni- joins More roots", B = '["How many & how much","omni-","all",["omni"],["omnivore","omnipresent","omnidirectional"]],\n';
function out(s) {
  const i = s.indexOf(A); if (i < 0) return s;
  const j = s.indexOf(B, i);
  if (j < 0 || s.indexOf(A, i + 1) >= 0 || j - i > 700) throw new Error("wr_omni_out: the comment and its row are not found once");
  return s.slice(0, i) + s.slice(j + B.length);
}
module.exports = { out, controlChain: "2026-12-25z" };

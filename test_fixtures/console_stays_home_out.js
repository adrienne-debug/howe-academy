/*
 * test_fixtures/console_stays_home_out.js — KKSIT ("Does this screen stay home?" on the General Console, her words 2026-12-28) taken out of
 * index.html: one whole marked block, right after SITTERSCREEN's. A tree without it is returned as it is.
 *   require("./test_fixtures/console_stays_home_out.js").out(indexSrc)
 */
"use strict";
function out(s) {
  if (s.indexOf("// KKSIT_START") < 0) return s;
  const re = /\/\/ KKSIT_START[^]*?\/\/ KKSIT_END\n/g, n = (s.match(re) || []).length;
  if (n !== 1) throw new Error("console_stays_home_out: block found " + n + " times");
  return s.replace(re, "");
}
module.exports = { out, controlChain: "2026-12-31t" };

/*
 * test_fixtures/ev_fam_out.js — EVFAM (a held calendar event during family time marks it Out / Missed like a blockout; Andrew's
 * report 2026-12-17) taken out of index.html, for the control tests that compare this tree with the tree it grew from byte for
 * byte. Three pieces: the block, and its tail on famBoAll and on famBoSig. A tree without the feature is returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("// EVFAM_START") < 0) return s;
  const a = s.indexOf("// EVFAM_START"), e = "// EVFAM_END\n", b = s.indexOf(e);
  if (b < a) throw new Error("ev_fam_out: the block was not found whole");
  s = s.slice(0, a) + s.slice(b + e.length);
  const sw = (x, y) => { if (s.indexOf(x) < 0) throw new Error("ev_fam_out: a changed line was not found: " + x.slice(0, 50)); s = s.split(x).join(y); };
  sw(".filter(function(bo){ return bo&&bo.day; }).concat(typeof evFamBos===\"function\"?evFamBos():[]); }   // ⏰ EVFAM: …and this week's held events\n", ".filter(function(bo){ return bo&&bo.day; }); }\n");
  sw("+JSON.stringify(_famBoMarks)+(typeof evFamBos===\"function\"?JSON.stringify(evFamBos()):\"\"); }catch(e){ return \"\"; } }   // ⏰ EVFAM: the held events too\n", "+JSON.stringify(_famBoMarks); }catch(e){ return \"\"; } }\n");
  if (/EVFAM|evFamBos/.test(s)) throw new Error("ev_fam_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-17" };

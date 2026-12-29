/*
 * test_fixtures/letter_card_out.js — LETTERCHART (the big-letter drill card is the traced letter, 2026-12-28) taken out of index.html, for the control tests (control_chain.js).
 * Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "    if(!bigVis&&cat===\"Letters\"&&/^[A-Z]$/.test(it.prompt)&&typeof mastLetterVis===\"function\") bigVis=mastLetterVis(it.prompt,cat);   // \u270d\ufe0f LETTERCHART: the same plain letter the notebooks trace (its I has bars, so it still \u2260 l)\n",
  ""
 ]
];
function out(s) {
  if (s.indexOf("LETTERCHART") < 0) return s;
  INDEX.forEach(([now, was], i) => { const at = s.indexOf(now); if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("letter_card_out: change " + i + " not found once: " + now.slice(0, 80)); s = s.slice(0, at) + was + s.slice(at + now.length); });
  if (s.indexOf("LETTERCHART") >= 0) throw new Error("letter_card_out: a LETTERCHART line is left"); return s;
}
module.exports = { out, controlChain: "2026-12-28l" };

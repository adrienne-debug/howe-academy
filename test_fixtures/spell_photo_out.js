/*
 * test_fixtures/spell_photo_out.js — SPELLPHOTO taken out of index.html, for the "control" tests (see control_chain.js).
 * A tree without the feature comes back as it is; a change no longer found once throws.
 */
"use strict";
const S = "// SPELLPHOTOBTN_START", E = "// SPELLPHOTOBTN_END\n";
function cut(s, t) {
  const at = s.indexOf(t);
  if (at < 0 || s.indexOf(t, at + 1) >= 0) throw new Error("spell_photo_out: not found once: " + t.slice(0, 80));
  return s.slice(0, at) + s.slice(at + t.length);
}
function lineWith(s, t) { const at = s.indexOf(t); if (at < 0) throw new Error("spell_photo_out: line gone: " + t); return s.slice(s.lastIndexOf("\n", at) + 1, s.indexOf("\n", at) + 1); }
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  s = s.slice(0, a) + s.slice(s.indexOf(E, a) + E.length);
  s = cut(s, 'spellphoto:"spellphoto.js",');
  s = cut(s, lineWith(s, 'if(name==="spellphoto") return'));
  s = cut(s, lineWith(s, 'spellPhotoBtn("Use my own cards")'));
  s = cut(s, lineWith(s, 'h+=spellPhotoRow(u);'));
  return s;
}
module.exports = { out, controlChain: "2026-12-27sp" };

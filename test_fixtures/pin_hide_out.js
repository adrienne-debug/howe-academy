/*
 * test_fixtures/pin_hide_out.js — PINHIDE (PIN Settings never prints Mom's own PIN, 2026-12-26) taken out of index.html, for the "control"
 * tests (see control_chain.js). A tree without it is returned as it is; a hook no longer found throws.
 */
"use strict";
const A = "// PINHIDE_START", Z = "// PINHIDE_END\n";
const HOOKS = [
  ["  if(pinLocked()) pinHtml+=PIN_LOCKED_HTML; else {   // PINHIDE\n", ""],
  [":PIN_SET_HTML)+'</div></div>';   // NFCODE: never the built-in digits · PINHIDE: nor Mom's own", ":APP_PIN)+'</div></div>';   // NFCODE: never the built-in digits"],
  ["    '<span id=\"pin-save-msg\" style=\"font-size:12px;margin-left:10px\"></span></div>';\n  }\n", "    '<span id=\"pin-save-msg\" style=\"font-size:12px;margin-left:10px\"></span></div>';\n"],
  ["function saveDadPin(){\n  if(pinLocked()) return;   // PINHIDE\n", "function saveDadPin(){\n"],
  ["function saveNewPin(){\n  if(pinLocked()) return;   // PINHIDE\n", "function saveNewPin(){\n"]
];
function out(s) {
  const i = s.indexOf(A); if (i < 0) return s;
  const j = s.indexOf(Z, i); if (j < 0) throw new Error("pin_hide_out: no end marker");
  s = s.slice(0, i) + s.slice(j + Z.length);
  HOOKS.forEach(h => { if (s.split(h[0]).length !== 2) throw new Error("pin_hide_out: not found once: " + h[0].slice(0, 90)); s = s.replace(h[0], () => h[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-26c" };

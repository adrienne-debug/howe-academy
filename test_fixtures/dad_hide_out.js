/*
 * test_fixtures/dad_hide_out.js — DADHIDE (the Dad code is never printed, 2026-12-26) taken out of index.html, for the "control" tests (see
 * control_chain.js). A tree without it is returned as it is; a hook no longer found throws.
 */
"use strict";
const HOOKS = [
  ['"none":(DAD_PIN?"set":"off"))', '"none":(DAD_PIN?DAD_PIN:"off"))'],
  [" · DADHIDE: nor Dad's own\n", "\n"],
  ["  pinHtml+='<div style=\"font-size:11px;color:var(--muted);line-height:1.45;padding:0 0 6px\">The Dad code is never shown here. Type 4 digits for a new one. Saving the box empty turns it off.</div>';   // DADHIDE\n", ""],
  ["    // DADHIDE (2026-12-26): it says the code is set, never its digits. Mom mode stays on for a device, so a child could read it here or in\n    // PIN Settings and open Dad's stars and Dad's gifts with it.\n", ""],
  ['(DAD_PIN?"set, change it in PIN Settings":"off — set it in PIN Settings")', '(DAD_PIN?esc(DAD_PIN):"off — set it in PIN Settings")']
];
function out(s) {
  if (s.indexOf("DADHIDE") < 0) return s;
  HOOKS.forEach(h => { if (s.split(h[0]).length !== 2) throw new Error("dad_hide_out: not found once: " + h[0].slice(0, 90)); s = s.replace(h[0], () => h[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-26d" };

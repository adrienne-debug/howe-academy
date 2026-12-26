/*
 * test_fixtures/season_gear_out.js — index.html without SNGEAR (gear for each child on a Seasons & Events supply, 2026-12-26):
 * the one line in hbAlertItems that counts what seasons.js left on this device, and three words in the Home Base tip.
 * The feature itself is in seasons.js. A tree without it is returned as it is; a change no longer found throws.
 */
"use strict";
const TIP = ["and reminders (bills, laundry, kitchen prep, gear to buy, the roadmap).", "and reminders (bills, laundry, kitchen prep, the roadmap)."];
function out(s) {
  const a = s.indexOf('  try{ if((typeof areaOn!=="function")||areaOn("seasons")){ const iso=_todayStr(); hbLoad("ha_sn_due")');
  if (a < 0) { if (s.indexOf("SNGEAR") >= 0) throw new Error("season_gear_out: the red-number line has changed"); return s; }
  const b = s.indexOf("\n", a);
  if (s.slice(a, b).indexOf("SNGEAR") < 0) throw new Error("season_gear_out: the red-number line has changed");
  s = s.slice(0, a) + s.slice(b + 1);
  if (s.split(TIP[0]).length !== 2) throw new Error("season_gear_out: the tip has changed");
  return s.replace(TIP[0], TIP[1]);
}
module.exports = { out, controlChain: "2026-12-26" };

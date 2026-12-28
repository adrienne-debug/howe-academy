/*
 * test_fixtures/kc_live_cal_out.js — KCLIVECAL (2026-12-27) taken out of index.html, for the control tests (control_chain.js).
 * Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "      const _kcWas=kcLiveCalSig();   // KCLIVECAL\n",
  ""
 ],
 [
  "      if(kcLiveCal(_kcWas)) renderAllSoon();   // KCLIVECAL: Kids' Corner and the Schedule show another device's change, too\n",
  ""
 ],
 [
  "// KCLIVECAL_START — a calendar item added, moved or removed on another device shows on Kids' Corner and the Schedule by itself.\n// Found 2026-12-27 on the test site with two screens side by side: a swim added on one was in the other's data at once, but\n// Kids' Corner ▸ Today kept drawing the old day until somebody tapped, because the calendar listener redrew only Mom's Day ▸ Schedule.\n// The listener draws through renderAllSoon (one combined redraw, scroll and typed text kept), and only when the calendar really changed, so\n// this device's own tap, already drawn, isn't drawn twice. It waits while a child is in a game, in study cards, adding an item or\n// typing: closing any of those draws the page with the newest calendar anyway. Display only: no listener of its own, no timer, no write.\nfunction kcLiveCalSig(){ try{ return JSON.stringify(calendarData||null); }catch(e){ return \"\"; } }\nfunction kcLiveCalBusy(){\n  if(tab!==\"kids\"&&tab!==\"schedule\") return true;\n  if(typeof kcPlay!==\"undefined\"&&kcPlay) return true;\n  if(typeof kcStudyOn===\"function\"&&kcStudyOn()) return true;\n  if(typeof kcAddIso!==\"undefined\"&&kcAddIso) return true;\n  const a=document.activeElement;\n  return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName||\"\"));\n}\nfunction kcLiveCal(was){ try{ return !kcLiveCalBusy()&&kcLiveCalSig()!==was; }catch(e){ return false; } }\n// KCLIVECAL_END\n",
  ""
 ]
];
function out(s) {
  if (s.indexOf("// KCLIVECAL_START") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("kc_live_cal_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, INDEX, controlChain: "2026-12-27" };
